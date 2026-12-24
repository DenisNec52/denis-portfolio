import { MongoClient } from "mongodb";

// La connessione vive quanto l'istanza della funzione e viene riusata tra una chiamata e l'altra
const connections = new Map();

async function connect({ mongoUri, dbName }) {
  const client = new MongoClient(mongoUri, {
    maxPoolSize: 5,
    maxIdleTimeMS: 60_000,
    serverSelectionTimeoutMS: 4000,
    connectTimeoutMS: 4000,
    socketTimeoutMS: 10_000,
  });
  try {
    await client.connect();
    const db = client.db(dbName);
    await Promise.all([
      db.collection("projects").createIndex({ slug: 1 }, { unique: true }),
      db.collection("login_attempts").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
      db.collection("revoked_sessions").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
      db.collection("meta").updateOne({ _id: "order" }, { $setOnInsert: { ids: [], version: 0 } }, { upsert: true }),
    ]);
    return { client, db };
  } catch (error) {
    await client.close().catch(() => {});
    throw error;
  }
}

export async function getDb(config) {
  const key = `${config.mongoUri}\n${config.dbName}`;
  if (!connections.has(key)) {
    const pending = connect(config);
    connections.set(key, pending);
    // Un collegamento fallito non va ricordato: la prossima richiesta riprova
    pending.catch(() => connections.delete(key));
  }
  return (await connections.get(key)).db;
}

/** Solo per test e demo. */
export async function closeAll() {
  const open = [...connections.values()];
  connections.clear();
  for (const pending of open) await pending.then(({ client }) => client.close(), () => {});
}
