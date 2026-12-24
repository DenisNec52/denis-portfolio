import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scryptAsync = promisify(scrypt);

// Costo consigliato da OWASP per scrypt: 64 MB di memoria a tentativo
const N = 2 ** 16;
const R = 8;
const P = 2;
const KEY_LENGTH = 32;

export const PASSWORD_MIN = 12;
export const PASSWORD_MAX = 200;

const derive = (password, salt, n, r, p) =>
  scryptAsync(password.normalize("NFKC"), salt, KEY_LENGTH, { N: n, r, p, maxmem: 256 * n * r });

/** Formato: scrypt:N:r:p:sale:hash (niente "$", che nei file .env andrebbe protetto). */
export async function hashPassword(password) {
  const salt = randomBytes(16);
  const key = await derive(password, salt, N, R, P);
  return ["scrypt", N, R, P, salt.toString("base64url"), key.toString("base64url")].join(":");
}

export function parseHash(text) {
  const m = /^scrypt:(\d{4,7}):(\d{1,2}):(\d{1,2}):([\w-]{22}):([\w-]{43})$/.exec(text);
  if (!m) return null;
  const [n, r, p] = [Number(m[1]), Number(m[2]), Number(m[3])];
  // N deve essere una potenza di 2; i limiti evitano un hash sbagliato che blocca il server
  if (n < 2 ** 14 || n > 2 ** 18 || (n & (n - 1)) !== 0 || r < 1 || r > 16 || p < 1 || p > 8) return null;
  return { n, r, p, salt: Buffer.from(m[4], "base64url"), key: Buffer.from(m[5], "base64url") };
}

export async function verifyPassword(password, hashText) {
  const parsed = parseHash(hashText);
  if (!parsed) return false;
  const key = await derive(password, parsed.salt, parsed.n, parsed.r, parsed.p);
  return timingSafeEqual(key, parsed.key);
}
