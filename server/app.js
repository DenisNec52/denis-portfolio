// Le API del CMS come funzioni (Request) → Response: le stesse usate da Vercel, dalla demo e dai test.
import { readConfig } from "./config.js";
import { getDb as connectDb } from "./db.js";
import { checkOrigin, HttpError, json, readJson } from "./http.js";
import { clearAttempts, clientIp, countAttempt } from "./loginLimit.js";
import { PASSWORD_MAX, verifyPassword } from "./password.js";
import { cookieToken, createSession, csrfToken, isCsrfValid, readSession, sessionCookie } from "./session.js";
import * as store from "./store.js";
import { MAX_PROJECTS, onlyKeys, parseId, parseProject, parseVersion } from "./validate.js";

// Il sito vede le modifiche entro pochi minuti, senza interrogare il database a ogni visita
const PUBLIC_CACHE = "public, max-age=0, s-maxage=60, stale-while-revalidate=120";

export function createApp({ env = process.env, getDb = connectDb, now = Date.now } = {}) {
  /** Parte comune: configurazione, metodo ammesso ed errori senza dettagli interni. */
  const route = (methods) => async (request) => {
    try {
      const handler = Object.hasOwn(methods, request.method) ? methods[request.method] : null;
      if (!handler) throw new HttpError(405, "metodo", "Metodo non ammesso.", { headers: { Allow: Object.keys(methods).join(", ") } });
      const config = readConfig(env);
      if (!config) throw new HttpError(503, "non_configurato", "Il pannello non è configurato.");
      const db = async () => {
        try {
          return await getDb(config);
        } catch (error) {
          console.error("Database non raggiungibile:", error.name);
          throw new HttpError(503, "database", "Database non raggiungibile. Riprova tra poco.");
        }
      };
      return await handler({ request, config, db });
    } catch (error) {
      if (error instanceof HttpError) {
        return json({ error: error.code, message: error.message, fields: error.fields }, error.status, error.headers);
      }
      // Solo nome e codice: il messaggio potrebbe contenere dati
      console.error("Errore API:", error?.name, error?.code ?? "");
      return json({ error: "interno", message: "Errore del server. Riprova." }, 500);
    }
  };

  async function currentSession({ request, config, db }) {
    const session = readSession(config, cookieToken(request), now());
    if (!session) return null;
    const revoked = await (await db()).collection("revoked_sessions").findOne({ _id: session.id });
    return revoked ? null : session;
  }

  async function requireSession(ctx) {
    const session = await currentSession(ctx);
    if (!session) throw new HttpError(401, "sessione", "Sessione scaduta. Accedi di nuovo.");
    return session;
  }

  /** Lettura: basta la sessione. Scrittura: anche origine del sito e token anti-CSRF. */
  const read = (handler) => async (ctx) => {
    await requireSession(ctx);
    return handler(ctx, await ctx.db());
  };
  const write = (handler) => async (ctx) => {
    checkOrigin(ctx.request);
    const session = await requireSession(ctx);
    if (!isCsrfValid(ctx.config, session, ctx.request.headers.get("x-csrf-token"))) {
      throw new HttpError(403, "csrf", "Richiesta non valida. Ricarica la pagina.");
    }
    return handler(ctx, await ctx.db(), session);
  };

  const publicProjects = route({
    GET: async ({ db }) => json({ projects: await store.listPublic(await db()) }, 200, { "Cache-Control": PUBLIC_CACHE }),
  });

  const session = route({
    GET: async (ctx) => {
      const current = await currentSession(ctx);
      return json(current ? { authenticated: true, csrf: csrfToken(ctx.config, current) } : { authenticated: false });
    },
    POST: async ({ request, config, db }) => {
      checkOrigin(request);
      const body = await readJson(request);
      onlyKeys(body, ["password"]);
      const { password } = body;
      if (typeof password !== "string" || !password || password.length > PASSWORD_MAX) {
        throw new HttpError(400, "dati_non_validi", "Inserisci la password.");
      }
      const database = await db();
      const ip = clientIp(request);
      await countAttempt(database, config, ip, now());
      if (!(await verifyPassword(password, config.passwordHash))) {
        throw new HttpError(401, "password", "Password sbagliata.");
      }
      await clearAttempts(database, config, ip);
      const created = createSession(config, now());
      return json({ authenticated: true, csrf: csrfToken(config, created.session) }, 200, { "Set-Cookie": sessionCookie(created.token) });
    },
    DELETE: write(async (_ctx, db, current) => {
      await db
        .collection("revoked_sessions")
        .updateOne({ _id: current.id }, { $set: { expiresAt: new Date(current.exp * 1000) } }, { upsert: true });
      return json({ authenticated: false }, 200, { "Set-Cookie": sessionCookie("", 0) });
    }),
  });

  const projects = route({
    GET: read(async (_ctx, db) => json(await store.listAdmin(db))),
    POST: write(async ({ request }, db) => {
      const body = await readJson(request);
      onlyKeys(body, ["project"]);
      return json({ project: await store.createProject(db, parseProject(body.project), now()) }, 201);
    }),
    PUT: write(async ({ request }, db) => {
      const body = await readJson(request);
      onlyKeys(body, ["id", "version", "project"]);
      const [id, version, data] = [parseId(body.id), parseVersion(body.version), parseProject(body.project)];
      return json({ project: await store.updateProject(db, id, version, data, now()) });
    }),
    DELETE: write(async ({ request }, db) => {
      const query = new URL(request.url).searchParams;
      const version = query.get("version");
      await store.deleteProject(db, parseId(query.get("id")), parseVersion(/^\d+$/.test(version ?? "") ? Number(version) : null));
      return json({ ok: true });
    }),
  });

  const order = route({
    PUT: write(async ({ request }, db) => {
      const body = await readJson(request);
      onlyKeys(body, ["ids", "orderVersion"]);
      if (!Array.isArray(body.ids) || body.ids.length > MAX_PROJECTS) {
        throw new HttpError(400, "dati_non_validi", "Elenco non valido.");
      }
      await store.reorderProjects(db, body.ids.map(parseId), parseVersion(body.orderVersion));
      return json(await store.listAdmin(db));
    }),
  });

  const importStatic = route({
    POST: write(async ({ request }, db) => {
      const body = await readJson(request);
      onlyKeys(body, ["projects"]);
      const list = body.projects;
      if (!Array.isArray(list) || !list.length || list.length > MAX_PROJECTS) {
        throw new HttpError(400, "dati_non_validi", "Elenco di progetti non valido.");
      }
      // Prima si controlla tutto, poi si scrive: un errore non lascia l'importazione a metà
      const parsed = list.map((p, i) => parseProject(p, `Progetto ${i + 1}, `));
      const result = await store.importProjects(db, parsed, now());
      return json({ ...result, ...(await store.listAdmin(db)) });
    }),
  });

  return { publicProjects, session, projects, order, importStatic };
}
