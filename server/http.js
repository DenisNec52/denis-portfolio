/** Errore da mostrare al client: tutto il resto diventa un 500 senza dettagli. */
export class HttpError extends Error {
  constructor(status, code, message, extra = {}) {
    super(message);
    this.status = status;
    this.code = code;
    this.fields = extra.fields;
    this.headers = extra.headers;
  }
}

export const json = (body, status = 200, headers = {}) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", ...headers } });

const MAX_BODY = 256 * 1024;

/** Legge un oggetto JSON con un limite di dimensione controllato mentre arriva. */
export async function readJson(request) {
  if (!/^application\/json\s*(;|$)/i.test(request.headers.get("content-type") ?? "")) {
    throw new HttpError(415, "formato", "La richiesta deve essere in JSON.");
  }
  const tooLarge = () => new HttpError(413, "troppo_grande", "Richiesta troppo grande.");
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY) throw tooLarge();

  const chunks = [];
  let size = 0;
  for await (const chunk of request.body ?? []) {
    size += chunk.byteLength;
    if (size > MAX_BODY) throw tooLarge();
    chunks.push(chunk);
  }
  let body;
  try {
    body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new HttpError(400, "formato", "JSON non valido.");
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) throw new HttpError(400, "formato", "JSON non valido.");
  return body;
}

/** Le richieste che cambiano qualcosa devono partire da una pagina di questo stesso sito. */
export function checkOrigin(request) {
  const site = request.headers.get("sec-fetch-site");
  const host = request.headers.get("host") ?? new URL(request.url).host;
  let originHost = null;
  try {
    originHost = new URL(request.headers.get("origin") ?? "").host;
  } catch {
    // Origin assente o "null": rifiutata sotto
  }
  if (originHost !== host || (site && site !== "same-origin")) {
    throw new HttpError(403, "origine", "Richiesta non consentita da questa origine.");
  }
}
