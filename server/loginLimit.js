// Tentativi di accesso contati in MongoDB: le funzioni serverless non condividono la memoria.
import { createHmac } from "node:crypto";
import { HttpError } from "./http.js";

export const WINDOW_MS = 15 * 60 * 1000;
export const MAX_PER_IP = 5;
// Freno a chi cambia indirizzo di continuo; abbastanza alto da non chiudere fuori Denis per sbaglio
export const MAX_TOTAL = 100;

// In un solo comando atomico: finestra scaduta → riparte da 1, altrimenti +1
async function increment(db, key, now, retry = true) {
  const at = new Date(now);
  const active = { $gt: ["$expiresAt", at] };
  try {
    return await db.collection("login_attempts").findOneAndUpdate(
      { _id: key },
      [
        {
          $set: {
            count: { $cond: [active, { $add: ["$count", 1] }, 1] },
            expiresAt: { $cond: [active, "$expiresAt", new Date(now + WINDOW_MS)] },
          },
        },
      ],
      { upsert: true, returnDocument: "after" },
    );
  } catch (error) {
    // Due primi tentativi nello stesso istante: il secondo trova il documento già creato
    if (error.code === 11000 && retry) return increment(db, key, now, false);
    throw error;
  }
}

// L'indirizzo non viene salvato in chiaro
const ipKey = (config, ip) => `ip:${createHmac("sha256", config.sessionSecret).update(ip).digest("base64url")}`;

/** Va chiamata PRIMA di controllare la password: così i tentativi in parallelo non superano il limite. */
export async function countAttempt(db, config, ip, now) {
  const check = async (key, max) => {
    const doc = await increment(db, key, now);
    if (doc.count <= max) return;
    const seconds = Math.max(1, Math.ceil((doc.expiresAt.getTime() - now) / 1000));
    throw new HttpError(429, "troppi_tentativi", `Troppi tentativi. Riprova tra ${Math.ceil(seconds / 60)} minuti.`, {
      headers: { "Retry-After": String(seconds) },
    });
  };
  // Chi è già bloccato per indirizzo non consuma il limite generale
  await check(ipKey(config, ip), MAX_PER_IP);
  await check("totale", MAX_TOTAL);
}

export async function clearAttempts(db, config, ip) {
  await db.collection("login_attempts").deleteOne({ _id: ipKey(config, ip) });
  await db.collection("login_attempts").updateOne({ _id: "totale", count: { $gt: 0 } }, { $inc: { count: -1 } });
}

/** Su Vercel x-real-ip è scritto dalla piattaforma e il visitatore non può falsificarlo. */
export const clientIp = (request) => request.headers.get("x-real-ip")?.trim() || "sconosciuto";
