// Prova locale del pannello: sito compilato, le stesse funzioni di api/ e un MongoDB in memoria.
// Alla chiusura non resta nulla. Uso: npm run demo:admin → http://localhost:4110/admin
import { randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { MongoMemoryServer } from "mongodb-memory-server";
import { build } from "vite";
import { closeAll } from "../server/db.js";
import { hashPassword } from "../server/password.js";

const PORT = 4110;
const DEMO_PASSWORD = "demo-pannello-2026"; // vale solo qui, sul database in memoria
const root = fileURLToPath(new URL("..", import.meta.url));
const dist = join(root, "dist-demo");

const mongo = await MongoMemoryServer.create();
Object.assign(process.env, {
  MONGODB_URI: mongo.getUri(),
  MONGODB_DB: "demo",
  ADMIN_PASSWORD_HASH: await hashPassword(DEMO_PASSWORD),
  SESSION_SECRET: randomBytes(48).toString("base64url"),
});
await build({ root, logLevel: "warn", build: { outDir: dist, emptyOutDir: true } });

const routes = Object.fromEntries(
  await Promise.all(
    ["projects", "admin/session", "admin/projects", "admin/order", "admin/import"].map(async (name) => [
      `/api/${name}`,
      (await import(`../api/${name}.js`)).default,
    ]),
  ),
);

// Intestazioni e rewrite letti da vercel.json, per provare la stessa CSP del sito vero
const vercel = JSON.parse(await readFile(join(root, "vercel.json"), "utf8"));
const matches = (source, path) => new RegExp(`^${source}$`).test(path);
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2" };

async function handleApi(req, url) {
  const route = routes[url.pathname];
  if (!route) return new Response("Not found", { status: 404 });
  const hasBody = !["GET", "HEAD"].includes(req.method);
  const headers = new Headers(Object.entries(req.headers).filter(([, v]) => typeof v === "string"));
  headers.set("x-real-ip", req.socket.remoteAddress);
  return route.fetch(new Request(url, { method: req.method, headers, ...(hasBody && { body: req, duplex: "half" }) }));
}

async function handleStatic(url) {
  const file = normalize(join(dist, decodeURIComponent(url.pathname)));
  if (file.startsWith(dist + sep) && extname(file)) {
    const body = await readFile(file).catch(() => null);
    if (body) return new Response(body, { headers: { "Content-Type": TYPES[extname(file)] ?? "application/octet-stream" } });
  }
  if (!vercel.rewrites.some((r) => matches(r.source, url.pathname))) return new Response("Not found", { status: 404 });
  return new Response(await readFile(join(dist, "index.html")), { headers: { "Content-Type": TYPES[".html"] } });
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host ?? "localhost"}`);
    const response = await (/^\/api(\/|$)/.test(url.pathname) ? handleApi(req, url) : handleStatic(url));
    for (const rule of vercel.headers) {
      if (matches(rule.source, url.pathname)) for (const { key, value } of rule.headers) res.setHeader(key, value);
    }
    for (const [key, value] of response.headers) res.setHeader(key, value);
    res.writeHead(response.status).end(Buffer.from(await response.arrayBuffer()));
  } catch (error) {
    console.error("Errore demo:", error.message);
    if (!res.headersSent) res.writeHead(400);
    res.end();
  }
});

async function stop() {
  server.close();
  server.closeAllConnections();
  await closeAll();
  await mongo.stop();
  process.exit();
}
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
server.on("error", async (error) => {
  console.error(error.code === "EADDRINUSE" ? `La porta ${PORT} è già occupata.` : error.message);
  await mongo.stop();
  process.exit(1);
});
server.listen(PORT, "localhost", () => {
  console.log(`Pannello: http://localhost:${PORT}/admin\nPassword della demo: ${DEMO_PASSWORD}\nCtrl+C per chiudere.`);
});
