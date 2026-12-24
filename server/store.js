// Lettura e scrittura dei progetti. L'ordine sta in un solo documento (meta/order), così
// riordinare è un'operazione unica; ogni progetto ha una versione contro le modifiche sovrapposte.
import { randomUUID } from "node:crypto";
import { HttpError } from "./http.js";
import { MAX_PROJECTS } from "./validate.js";

const projects = (db) => db.collection("projects");
const meta = (db) => db.collection("meta");

const staleError = () =>
  new HttpError(409, "versione", "Nel frattempo i dati sono stati modificati altrove. Ricarica prima di salvare.");
const slugError = () =>
  new HttpError(409, "slug", "Esiste già un progetto con questo indirizzo.", { fields: { slug: "Indirizzo già usato." } });

async function readOrdered(db) {
  const order = (await meta(db).findOne({ _id: "order" })) ?? { ids: [], version: 0 };
  const docs = await projects(db).find({}).sort({ createdAt: 1, _id: 1 }).toArray();
  const position = new Map(order.ids.map((id, i) => [id, i]));
  // Chi non è ancora nell'ordine va in fondo
  docs.sort((a, b) => (position.get(a._id) ?? Infinity) - (position.get(b._id) ?? Infinity) || 0);
  return { docs, orderVersion: order.version };
}

const toAdmin = ({ _id, createdAt, ...rest }) => ({ id: _id, ...rest });

/** Solo i campi che il sito mostra: niente id, versioni, link privati o demo spente. */
const toPublic = (d) => ({
  slug: d.slug,
  name: d.name,
  summary: d.summary,
  highlights: d.highlights,
  stack: d.stack,
  ...(d.repoPrivate ? { repoPrivate: true } : d.repoUrl && { repoUrl: d.repoUrl }),
  ...(d.demoPaused ? { demoPaused: true } : d.liveUrl && { liveUrl: d.liveUrl }),
  period: d.period,
  intro: d.intro,
  features: d.features,
  techStack: d.techStack,
  learned: d.learned,
});

/** null = CMS ancora vuoto (il sito resta sui dati statici); [] = tutti nascosti. */
export async function listPublic(db) {
  const { docs } = await readOrdered(db);
  return docs.length ? docs.filter((d) => d.hidden === false).map(toPublic) : null;
}

export async function listAdmin(db) {
  const { docs, orderVersion } = await readOrdered(db);
  return { projects: docs.map(toAdmin), orderVersion };
}

const addToOrder = (db, ids) =>
  meta(db).updateOne({ _id: "order" }, { $push: { ids: { $each: ids } }, $inc: { version: 1 } }, { upsert: true });

async function checkRoom(db, adding) {
  if ((await projects(db).countDocuments()) + adding > MAX_PROJECTS) {
    throw new HttpError(400, "limite", `Massimo ${MAX_PROJECTS} progetti.`);
  }
}

export async function createProject(db, data, now) {
  await checkRoom(db, 1);
  const at = new Date(now);
  const doc = { _id: randomUUID(), ...data, version: 1, createdAt: at, updatedAt: at };
  try {
    await projects(db).insertOne(doc);
  } catch (error) {
    throw error.code === 11000 ? slugError() : error;
  }
  await addToOrder(db, [doc._id]);
  return toAdmin(doc);
}

// Distingue "non c'è più" da "è cambiato": il client mostra due messaggi diversi
async function missingOrStale(db, id) {
  const exists = await projects(db).findOne({ _id: id }, { projection: { _id: 1 } });
  return exists ? staleError() : new HttpError(404, "non_trovato", "Il progetto non esiste più.");
}

export async function updateProject(db, id, version, data, now) {
  const { slug, ...content } = data;
  // L'indirizzo non cambia dopo la creazione: i link già condivisi restano validi
  const current = await projects(db).findOne({ _id: id }, { projection: { slug: 1 } });
  if (current && current.slug !== slug) {
    throw new HttpError(400, "dati_non_validi", "L'indirizzo non si può cambiare.", { fields: { slug: "Non si può cambiare." } });
  }
  const doc = await projects(db).findOneAndUpdate(
    { _id: id, version },
    { $set: { ...content, updatedAt: new Date(now) }, $inc: { version: 1 } },
    { returnDocument: "after" },
  );
  if (!doc) throw await missingOrStale(db, id);
  return toAdmin(doc);
}

export async function deleteProject(db, id, version) {
  const { deletedCount } = await projects(db).deleteOne({ _id: id, version });
  if (!deletedCount) throw await missingOrStale(db, id);
  await meta(db).updateOne({ _id: "order" }, { $pull: { ids: id }, $inc: { version: 1 } });
}

export async function reorderProjects(db, ids, orderVersion) {
  const existing = await projects(db).find({}, { projection: { _id: 1 } }).toArray();
  const same = ids.length === existing.length && new Set(ids).size === ids.length && existing.every((d) => ids.includes(d._id));
  if (!same) throw staleError();
  const { matchedCount } = await meta(db).updateOne({ _id: "order", version: orderVersion }, { $set: { ids }, $inc: { version: 1 } });
  if (!matchedCount) throw staleError();
}

/** Aggiunge solo i progetti che mancano: quelli già nel CMS non vengono toccati. */
export async function importProjects(db, list, now) {
  const known = await projects(db).countDocuments({ slug: { $in: list.map((p) => p.slug) } });
  await checkRoom(db, list.length - known);
  const added = [];
  for (const [i, data] of list.entries()) {
    const at = new Date(now + i);
    const _id = randomUUID();
    const { slug, ...rest } = data;
    const r = await projects(db)
      .updateOne({ slug }, { $setOnInsert: { _id, ...rest, version: 1, createdAt: at, updatedAt: at } }, { upsert: true })
      .catch((error) => {
        if (error.code === 11000) return { upsertedCount: 0 }; // creato da un'altra scheda nello stesso istante
        throw error;
      });
    if (r.upsertedCount) added.push(_id);
  }
  if (added.length) await addToOrder(db, added);
  return { imported: added.length, skipped: list.length - added.length };
}
