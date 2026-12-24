// Legge la configurazione dalle variabili d'ambiente. Se manca o è sbagliata anche una sola
// variabile il CMS resta spento (null): le API rispondono 503 e il sito usa i dati in src/data/.
import { parseHash } from "./password.js";

export function readConfig(env) {
  const mongoUri = env.MONGODB_URI?.trim() ?? "";
  const passwordHash = env.ADMIN_PASSWORD_HASH?.trim() ?? "";
  const sessionSecret = env.SESSION_SECRET?.trim() ?? "";
  if (!/^mongodb(\+srv)?:\/\//.test(mongoUri)) return null;
  if (!parseHash(passwordHash)) return null;
  if (sessionSecret.length < 32) return null;
  return { mongoUri, passwordHash, sessionSecret, dbName: env.MONGODB_DB?.trim() || "portfolio" };
}
