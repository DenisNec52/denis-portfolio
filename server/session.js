// Sessione firmata (HMAC-SHA256) nel cookie: nessuna memoria condivisa tra le funzioni.
// Nel database finiscono solo le sessioni chiuse con "Esci", fino alla loro scadenza.
import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";

export const SESSION_SECONDS = 8 * 60 * 60;
// Il prefisso __Host- obbliga il browser a pretendere Secure, Path=/ e nessun Domain
export const COOKIE_NAME = "__Host-admin";

// La chiave dipende anche dall'hash della password: cambiarla chiude tutte le sessioni aperte
const sign = (config, purpose, text) =>
  createHmac("sha256", config.sessionSecret).update(`${purpose}\n${config.passwordHash}\n${text}`).digest("base64url");

function safeEqual(a, b) {
  const [x, y] = [Buffer.from(a), Buffer.from(b)];
  return x.length === y.length && timingSafeEqual(x, y);
}

export function createSession(config, now) {
  const session = { id: randomUUID(), exp: Math.floor(now / 1000) + SESSION_SECONDS };
  const payload = Buffer.from(JSON.stringify(session)).toString("base64url");
  return { session, token: `${payload}.${sign(config, "sessione", payload)}` };
}

/** Restituisce la sessione solo se la firma è giusta e non è scaduta, altrimenti null. */
export function readSession(config, token, now) {
  const [payload, signature, ...rest] = (token ?? "").split(".");
  if (!payload || !signature || rest.length || !safeEqual(signature, sign(config, "sessione", payload))) return null;
  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (typeof session.id !== "string" || typeof session.exp !== "number") return null;
    return session.exp * 1000 > now ? session : null;
  } catch {
    return null;
  }
}

export const csrfToken = (config, session) => sign(config, "csrf", session.id);
export const isCsrfValid = (config, session, token) => typeof token === "string" && safeEqual(token, csrfToken(config, session));

export const sessionCookie = (token, maxAge = SESSION_SECONDS) =>
  `${COOKIE_NAME}=${token}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Strict`;

export function cookieToken(request) {
  for (const part of (request.headers.get("cookie") ?? "").split(";")) {
    const [name, ...value] = part.trim().split("=");
    if (name === COOKIE_NAME) return value.join("=");
  }
  return null;
}
