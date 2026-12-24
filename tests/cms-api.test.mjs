// API del pannello con un MongoDB in memoria: le stesse funzioni che girano su Vercel.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { after, before, beforeEach, test } from "node:test";
import { MongoMemoryServer } from "mongodb-memory-server";
import { createApp } from "../server/app.js";
import { closeAll, getDb } from "../server/db.js";
import { MAX_PER_IP, MAX_TOTAL, WINDOW_MS } from "../server/loginLimit.js";
import { hashPassword, parseHash, verifyPassword } from "../server/password.js";
import { COOKIE_NAME, createSession, csrfToken, SESSION_SECONDS } from "../server/session.js";
import { projectsForImport } from "../src/admin/importData.ts";

const HOST = "sito.test";
const PASSWORD = "password-di-prova";
let mongo, env, config, db, app;
let clock = Date.now();

before(async () => {
  mongo = await MongoMemoryServer.create();
  env = { MONGODB_URI: mongo.getUri(), MONGODB_DB: "test", ADMIN_PASSWORD_HASH: await hashPassword(PASSWORD), SESSION_SECRET: "s".repeat(40) };
  config = { mongoUri: env.MONGODB_URI, dbName: "test", passwordHash: env.ADMIN_PASSWORD_HASH, sessionSecret: env.SESSION_SECRET };
  db = await getDb(config);
  app = createApp({ env, now: () => clock });
});
after(async () => {
  await closeAll();
  await mongo?.stop();
});
beforeEach(async () => {
  clock = Date.now();
  for (const name of ["projects", "login_attempts", "revoked_sessions"]) await db.collection(name).deleteMany({});
  await db.collection("meta").updateOne({ _id: "order" }, { $set: { ids: [], version: 0 } });
});

const sample = (change = {}) => ({ ...structuredClone(projectsForImport()[0]), slug: "prova", name: "Prova", ...change });

async function call(route, method, { body, path = "/", ip = "1.1.1.1", ...headers } = {}) {
  const request = new Request(`https://${HOST}${path}`, {
    method,
    headers: { host: HOST, origin: `https://${HOST}`, "x-real-ip": ip, ...(body !== undefined && { "content-type": "application/json" }), ...headers },
    body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
  });
  const response = await app[route](request);
  return { status: response.status, headers: response.headers, data: await response.json() };
}
function login() {
  const { session, token } = createSession(config, clock);
  return { cookie: `${COOKIE_NAME}=${token}`, "x-csrf-token": csrfToken(config, session) };
}
const create = async (auth, change) => (await call("projects", "POST", { ...auth, body: { project: sample(change) } })).data.project;

test("password: hash scrypt con sale, verifica e formati rifiutati", async () => {
  assert.notEqual(await hashPassword(PASSWORD), env.ADMIN_PASSWORD_HASH);
  assert.equal(await verifyPassword(PASSWORD, env.ADMIN_PASSWORD_HASH), true);
  assert.equal(await verifyPassword("altra", env.ADMIN_PASSWORD_HASH), false);
  assert.equal(parseHash("scrypt:3:8:1:x:y"), null);
});

test("accesso: cookie protetto, sessione valida, uscita che la annulla davvero", async () => {
  const r = await call("session", "POST", { body: { password: PASSWORD } });
  assert.equal(r.status, 200);
  const cookie = r.headers.get("set-cookie");
  for (const part of ["__Host-", "HttpOnly", "Secure", "SameSite=Strict", "Path=/", `Max-Age=${SESSION_SECONDS}`]) assert.ok(cookie.includes(part), part);
  const auth = { cookie: cookie.split(";")[0], "x-csrf-token": r.data.csrf };
  assert.equal((await call("projects", "GET", auth)).status, 200);
  assert.equal((await call("session", "DELETE", auth)).status, 200);
  assert.equal((await call("projects", "GET", auth)).status, 401); // cookie copiato prima dell'uscita
});

test("limite accessi: bloccato dopo i tentativi permessi, anche con la password giusta, poi si sblocca", async () => {
  for (let i = 0; i < MAX_PER_IP; i++) assert.equal((await call("session", "POST", { body: { password: "sbagliata" } })).status, 401);
  const blocked = await call("session", "POST", { body: { password: PASSWORD } });
  assert.equal(blocked.status, 429);
  assert.ok(Number(blocked.headers.get("retry-after")) > 0);
  assert.equal((await call("session", "POST", { body: { password: PASSWORD }, ip: "2.2.2.2" })).status, 200);
  assert.ok(!JSON.stringify(await db.collection("login_attempts").find().toArray()).includes("1.1.1.1"));
  clock += WINDOW_MS + 1000;
  assert.equal((await call("session", "POST", { body: { password: PASSWORD } })).status, 200);
});

test("limite accessi: i tentativi in parallelo non lo superano", async () => {
  const results = await Promise.all(Array.from({ length: 12 }, () => call("session", "POST", { body: { password: "sbagliata" } })));
  assert.equal(results.filter((r) => r.status === 401).length, MAX_PER_IP);
  assert.equal(results.filter((r) => r.status === 429).length, 12 - MAX_PER_IP);
});

test("limite accessi: c'è anche un tetto generale per chi cambia indirizzo", async () => {
  await db.collection("login_attempts").insertOne({ _id: "totale", count: MAX_TOTAL, expiresAt: new Date(clock + 60_000) });
  assert.equal((await call("session", "POST", { body: { password: PASSWORD }, ip: "9.9.9.9" })).status, 429);
});

test("sessione: falsificata, firmata con altra chiave o scaduta viene rifiutata", async () => {
  const status = async (token) => (await call("projects", "GET", { cookie: `${COOKIE_NAME}=${token}` })).status;
  const { token } = createSession(config, clock);
  assert.equal(await status(token), 200);

  const [payload, signature] = token.split(".");
  const forged = Buffer.from(JSON.stringify({ id: "x", exp: 9_999_999_999 })).toString("base64url");
  for (const bad of ["", "x", payload, `${payload}.`, `${forged}.${signature}`, `${token}.x`]) assert.equal(await status(bad), 401, bad);
  assert.equal(await status(createSession({ ...config, sessionSecret: "a".repeat(40) }, clock).token), 401);
  // Cambiare la password chiude le sessioni aperte
  assert.equal(await status(createSession({ ...config, passwordHash: "altro" }, clock).token), 401);

  clock += SESSION_SECONDS * 1000 + 1000;
  assert.equal(await status(token), 401);
});

test("CSRF: servono origine del sito e token della propria sessione", async () => {
  const auth = login();
  const body = { project: sample() };
  const attempt = async (headers) => (await call("projects", "POST", { ...auth, body, ...headers })).status;
  assert.equal(await attempt({ origin: "https://cattivo.test" }), 403);
  assert.equal(await attempt({ origin: "null" }), 403);
  assert.equal(await attempt({ origin: "" }), 403);
  assert.equal(await attempt({ "sec-fetch-site": "cross-site" }), 403);
  assert.equal(await attempt({ "x-csrf-token": "" }), 403);
  assert.equal(await attempt({ "x-csrf-token": login()["x-csrf-token"] }), 403);
  assert.equal(await db.collection("projects").countDocuments(), 0);
  assert.equal(await attempt({}), 201);
  // Anche l'accesso controlla l'origine
  assert.equal((await call("session", "POST", { body: { password: PASSWORD }, origin: "https://cattivo.test" })).status, 403);
});

test("senza sessione nessuna rotta del pannello risponde", async () => {
  const routes = [["projects", "GET"], ["projects", "POST"], ["projects", "PUT"], ["projects", "DELETE"], ["order", "PUT"], ["importStatic", "POST"], ["session", "DELETE"]];
  for (const [route, method] of routes) {
    assert.equal((await call(route, method, method === "GET" ? {} : { body: {} })).status, 401, `${method} ${route}`);
  }
});

test("validazione: dati sbagliati rifiutati con il campo da correggere", async () => {
  const auth = login();
  const cases = {
    name: [{ $ne: null }, "", "   ", 5, null, "x".repeat(81), "a\nb"],
    slug: ["Maiuscole", "con spazi", "../admin", "-a", "a--b", { $gt: "" }],
    summary: ["x".repeat(301)],
    liveUrl: ["http://esempio.it", "javascript:alert(1)", "https://u:p@esempio.it", "//esempio.it", "https:esempio.it", { $ne: null }],
    repoUrl: ["data:text/html,x"],
    highlights: ["testo", [], [{ $ne: null }], ["a", "a"], Array(7).fill("a")],
    techStack: [[{ area: "A", items: ["x"], altro: 1 }], [{ area: "A" }], ["x"]],
    hidden: ["false", 0, undefined],
    demoPaused: ["si"],
    _id: ["x"],
    version: [9],
  };
  for (const [field, values] of Object.entries(cases)) {
    for (const value of values) {
      const r = await call("projects", "POST", { ...auth, body: { project: sample({ [field]: value }) } });
      assert.equal(r.status, 400, `${field}: ${JSON.stringify(value)}`);
      assert.ok(r.data.fields[field], field);
    }
  }
  const raw = (body, headers = {}) => call("projects", "POST", { ...auth, body, ...headers });
  assert.equal((await raw(`{"project":{"__proto__":{"hidden":false}}}`)).status, 400);
  assert.equal((await raw("[]")).status, 400);
  assert.equal((await raw("{")).status, 400);
  assert.equal((await raw({ project: sample(), extra: 1 })).status, 400);
  assert.equal((await raw("{}", { "content-type": "text/plain" })).status, 415);
  assert.equal((await raw(`"${"x".repeat(300_000)}"`)).status, 413);
  assert.equal(await db.collection("projects").countDocuments(), 0);

  assert.equal((await call("projects", "PUT", { ...auth, body: { id: { $ne: null }, version: 1, project: sample() } })).status, 400);
  assert.equal((await call("projects", "PUT", { ...auth, body: { id: crypto.randomUUID(), version: { $gt: 0 }, project: sample() } })).status, 400);
  assert.equal((await call("session", "POST", { body: { password: { $ne: null } } })).status, 400);
  assert.equal((await call("projects", "DELETE", { ...auth, path: "/?id[$ne]=x&version=1" })).status, 400);
});

test("indirizzo unico, e non modificabile dopo la creazione", async () => {
  const auth = login();
  const project = await create(auth);
  const twin = await call("projects", "POST", { ...auth, body: { project: sample() } });
  assert.equal(twin.status, 409);
  assert.equal(twin.data.error, "slug");
  const renamed = await call("projects", "PUT", { ...auth, body: { id: project.id, version: 1, project: sample({ slug: "altro" }) } });
  assert.equal(renamed.status, 400);
});

test("modifiche sovrapposte: la versione vecchia riceve 409 e non sovrascrive", async () => {
  const auth = login();
  const { id } = await create(auth);
  const put = (version, name) => call("projects", "PUT", { ...auth, body: { id, version, project: sample({ name }) } });
  const both = await Promise.all([put(1, "Uno"), put(1, "Due")]);
  assert.deepEqual(both.map((r) => r.status).sort(), [200, 409]);
  const winner = both.find((r) => r.status === 200).data.project;
  assert.equal((await call("projects", "DELETE", { ...auth, path: `/?id=${id}&version=1` })).status, 409);
  assert.equal((await call("projects", "GET", auth)).data.projects[0].name, winner.name);
  assert.equal((await call("projects", "DELETE", { ...auth, path: `/?id=${id}&version=2` })).status, 200);
  assert.equal((await put(2, "Tre")).status, 404);
});

test("ordine: salvato, e 409 se nel frattempo l'elenco è cambiato", async () => {
  const auth = login();
  const a = await create(auth, { slug: "a" });
  const b = await create(auth, { slug: "b" });
  const { orderVersion } = (await call("projects", "GET", auth)).data;
  const put = (ids, version) => call("order", "PUT", { ...auth, body: { ids, orderVersion: version } });
  const saved = await put([b.id, a.id], orderVersion);
  assert.deepEqual(saved.data.projects.map((p) => p.slug), ["b", "a"]);
  assert.deepEqual((await call("publicProjects", "GET")).data.projects.map((p) => p.slug), ["b", "a"]);
  assert.equal((await put([a.id, b.id], orderVersion)).status, 409);
  assert.equal((await put([a.id], saved.data.orderVersion)).status, 409);
  assert.equal((await put([a.id, a.id], saved.data.orderVersion)).status, 409);
  assert.equal((await put([a.id, { $ne: null }], saved.data.orderVersion)).status, 400);
});

test("API pubblica: mai i progetti nascosti, né link privati, demo spente o dati interni", async () => {
  const auth = login();
  assert.equal((await call("publicProjects", "GET")).data.projects, null); // vuoto: il sito usa i dati statici
  await create(auth, { slug: "segreto", name: "Segreto", hidden: true });
  assert.deepEqual((await call("publicProjects", "GET")).data.projects, []);
  await create(auth, { repoUrl: "https://esempio.it/privato", repoPrivate: true, liveUrl: "https://esempio.it/spenta", demoPaused: true });
  const r = await call("publicProjects", "GET");
  const text = JSON.stringify(r.data);
  assert.equal(r.data.projects.length, 1);
  for (const word of ["egreto", "privato", "spenta", "hidden", "version", "_id", "createdAt"]) assert.ok(!text.includes(word), word);
  assert.match(r.headers.get("cache-control"), /s-maxage/);
  assert.equal((await call("projects", "GET", auth)).headers.get("cache-control"), "no-store");
});

test("importazione: tutti i progetti attuali, nell'ordine giusto, senza toccare quelli già presenti", async () => {
  const auth = login();
  const projects = projectsForImport();
  await create(auth, { slug: projects[2].slug, name: "Modificato a mano" });
  const first = await call("importStatic", "POST", { ...auth, body: { projects } });
  assert.deepEqual([first.data.imported, first.data.skipped], [projects.length - 1, 1]);
  assert.equal(first.data.projects[0].name, "Modificato a mano");
  assert.deepEqual(first.data.projects.slice(1).map((p) => p.slug), projects.filter((_, i) => i !== 2).map((p) => p.slug));
  const again = await call("importStatic", "POST", { ...auth, body: { projects } });
  assert.equal(again.data.imported, 0);
  // Un solo progetto sbagliato: non si importa niente
  await db.collection("projects").deleteMany({});
  const bad = await call("importStatic", "POST", { ...auth, body: { projects: [projects[0], { ...projects[1], name: "" }] } });
  assert.equal(bad.status, 400);
  assert.equal(await db.collection("projects").countDocuments(), 0);
});

test("senza variabili, o con valori sbagliati, tutte le API rispondono 503", async () => {
  for (const broken of [{}, { ...env, SESSION_SECRET: "corto" }, { ...env, ADMIN_PASSWORD_HASH: "password in chiaro" }, { ...env, MONGODB_URI: "" }]) {
    const off = createApp({ env: broken, getDb: () => assert.fail("non deve collegarsi") });
    for (const [name, handler] of Object.entries(off)) {
      const method = { order: "PUT", importStatic: "POST" }[name] ?? "GET";
      const r = await handler(new Request(`https://${HOST}/`, { method }));
      assert.equal(r.status, 503, name);
      assert.equal((await r.json()).error, "non_configurato");
      assert.equal(r.headers.get("cache-control"), "no-store");
    }
  }
});

test("database irraggiungibile: 503 senza dettagli interni", async (t) => {
  t.mock.method(console, "error", () => {});
  const down = createApp({ env, getDb: async () => Promise.reject(new Error("mongodb://utente:segreto@host")) });
  const r = await down.publicProjects(new Request(`https://${HOST}/`));
  assert.equal(r.status, 503);
  assert.ok(!(await r.text()).includes("segreto"));
});

test("i file in api/ esportano le funzioni e vercel.json non manda /api alla pagina del sito", async () => {
  for (const file of ["projects", "admin/session", "admin/projects", "admin/order", "admin/import"]) {
    assert.equal(typeof (await import(`../api/${file}.js`)).default.fetch, "function", file);
  }
  const { rewrites } = JSON.parse(readFileSync(new URL("../vercel.json", import.meta.url), "utf8"));
  const toPage = (path) => rewrites.some((r) => new RegExp(`^${r.source}$`).test(path));
  for (const path of ["/", "/admin", "/progetti/winforge", "/percorso", "/apicoltura"]) assert.equal(toPage(path), true, path);
  for (const path of ["/api", "/api/projects", "/api/admin/session"]) assert.equal(toPage(path), false, path);
});
