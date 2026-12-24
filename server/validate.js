// Controlli sui dati in arrivo: solo campi previsti, tipi e lunghezze giusti, link solo https.
// Un oggetto al posto di un testo (es. {"$ne": null}) non passa mai: ogni valore deve avere il suo tipo.
import { HttpError } from "./http.js";

export const MAX_PROJECTS = 100;

const isPlainObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
// A capo e caratteri di controllo: i testi sono tutti su una riga
const CONTROL = /[\u0000-\u001f\u007f\u2028\u2029]/;

const text = (max) => (value) => {
  if (typeof value !== "string") return { error: "Deve essere un testo." };
  const clean = value.trim();
  if (!clean) return { error: "Campo obbligatorio." };
  if (clean.length > max) return { error: `Massimo ${max} caratteri.` };
  if (CONTROL.test(clean)) return { error: "Contiene a capo o caratteri non ammessi." };
  return { value: clean };
};

const slug = (value) => {
  const r = text(60)(value);
  if (r.error) return r;
  return /^[a-z0-9]+(-[a-z0-9]+)*$/.test(r.value) ? r : { error: "Solo lettere minuscole, numeri e trattini." };
};

const flag = (value) => {
  if (value === undefined) return { value: false };
  return typeof value === "boolean" ? { value } : { error: "Deve essere vero o falso." };
};

const httpsUrl = (value) => {
  if (value === undefined || value === null || value === "") return { value: null };
  const r = text(300)(value);
  if (r.error) return r;
  let url;
  try {
    url = new URL(r.value);
  } catch {
    return { error: "Link non valido." };
  }
  if (url.protocol !== "https:" || !/^https:\/\//i.test(r.value)) return { error: "Il link deve iniziare con https://" };
  if (url.username || url.password) return { error: "Il link non può contenere credenziali." };
  return { value: url.href };
};

const list = (item, { min = 1, max, key = (v) => v }) => (value) => {
  if (!Array.isArray(value)) return { error: "Deve essere un elenco." };
  if (value.length < min) return { error: min === 1 ? "Serve almeno una voce." : `Servono almeno ${min} voci.` };
  if (value.length > max) return { error: `Massimo ${max} voci.` };
  const out = [];
  const seen = new Set();
  for (const [i, entry] of value.entries()) {
    const r = item(entry);
    if (r.error) return { error: `Voce ${i + 1}: ${r.error}` };
    if (seen.has(key(r.value))) return { error: `Voce ${i + 1}: è ripetuta.` };
    seen.add(key(r.value));
    out.push(r.value);
  }
  return { value: out };
};

function fields(input, schema) {
  if (!isPlainObject(input)) return { error: "Dati non validi.", fields: { progetto: "Dati non validi." } };
  const errors = {};
  const value = {};
  for (const name of Object.keys(input)) {
    if (!Object.hasOwn(schema, name)) errors[name.slice(0, 40)] = "Campo non previsto.";
  }
  for (const [name, check] of Object.entries(schema)) {
    const r = check(Object.hasOwn(input, name) ? input[name] : undefined);
    if (r.error) errors[name] = r.error;
    else value[name] = r.value;
  }
  const first = Object.entries(errors)[0];
  return first ? { error: `${first[0]}: ${first[1]}`, fields: errors } : { value };
}

const stackGroup = (value) => fields(value, { area: text(60), items: list(text(60), { max: 20 }) });

const PROJECT = {
  slug,
  name: text(80),
  summary: text(300),
  highlights: list(text(200), { max: 6 }),
  stack: list(text(40), { max: 15 }),
  repoUrl: httpsUrl,
  repoPrivate: flag,
  liveUrl: httpsUrl,
  demoPaused: flag,
  period: text(60),
  intro: list(text(1000), { max: 6 }),
  features: list(text(300), { max: 20 }),
  techStack: list(stackGroup, { max: 10, key: (g) => g.area }),
  learned: list(text(300), { max: 12 }),
  // Obbligatorio: dimenticarlo non deve pubblicare un progetto nascosto
  hidden: (value) => (value === undefined ? { error: "Campo obbligatorio." } : flag(value)),
};

function unwrap(result, prefix = "") {
  if (result.error) {
    throw new HttpError(400, "dati_non_validi", `${prefix}${result.error}`, { fields: result.fields });
  }
  return result.value;
}

export const parseProject = (input, prefix) => unwrap(fields(input, PROJECT), prefix);

export function parseId(value) {
  if (typeof value === "string" && /^[0-9a-f-]{36}$/.test(value)) return value;
  throw new HttpError(400, "dati_non_validi", "Identificativo non valido.");
}

export function parseVersion(value) {
  if (Number.isSafeInteger(value) && value >= 0) return value;
  throw new HttpError(400, "dati_non_validi", "Versione non valida.");
}

/** Accetta solo le chiavi elencate nel corpo della richiesta. */
export function onlyKeys(body, keys) {
  if (Object.keys(body).some((k) => !keys.includes(k)) || keys.some((k) => !Object.hasOwn(body, k))) {
    throw new HttpError(400, "dati_non_validi", `Campi attesi: ${keys.join(", ")}.`);
  }
}
