// Il sito pubblico: dati del CMS se ci sono, altrimenti quelli statici.
import assert from "node:assert/strict";
import { test } from "node:test";
import { projectsForImport } from "../src/admin/importData.ts";
import { journey } from "../src/data/journey.ts";
import { fetchCmsProjects, journeyWith, staticProjects } from "../src/lib/projects.ts";

const cms = projectsForImport().map(({ hidden: _hidden, ...p }) => p);
const reply = (body, status = 200) => async () => (typeof body === "string" ? new Response(body, { status }) : Response.json(body, { status }));

test("ripiego sui dati statici: non configurato, vuoto, errore, risposta sbagliata", async () => {
  const cases = [
    reply({ error: "non_configurato" }, 503),
    reply({ projects: null }),
    reply("<!doctype html>"),
    reply(null),
    reply({ projects: [{ slug: "a" }] }),
    reply({ projects: [{ ...cms[0], liveUrl: "javascript:alert(1)" }] }),
    async () => Promise.reject(new TypeError("rete")),
  ];
  for (const fetchFn of cases) assert.equal(await fetchCmsProjects(500, fetchFn), null);
});

test("ripiego sui dati statici: CMS troppo lento", async () => {
  const slow = (_url, { signal }) => new Promise((_ok, fail) => signal.addEventListener("abort", () => fail(signal.reason)));
  const keepAlive = setTimeout(() => {}, 5000); // il timer di AbortSignal da solo non tiene vivo Node
  const start = Date.now();
  assert.equal(await fetchCmsProjects(100, slow), null);
  assert.ok(Date.now() - start < 2000);
  clearTimeout(keepAlive);
});

test("con i progetti importati il sito mostra esattamente i dati di oggi", async () => {
  assert.equal(cms.length, staticProjects.length);
  const loaded = await fetchCmsProjects(500, reply({ projects: cms }));
  const plain = (list) => list.map(({ detail: { slug: _slug, ...detail }, ...p }) => ({ ...p, detail }));
  assert.deepEqual(plain(loaded), plain(staticProjects));
  assert.deepEqual(journeyWith(journey, loaded), journey);
});

test("percorso: un progetto nascosto sparisce, uno modificato si aggiorna, il resto non cambia", () => {
  const [hidden, edited] = journey.flatMap((p) => p.entries).filter((e) => e.slug);
  const projects = staticProjects.filter((p) => p.slug !== hidden.slug).map((p) => (p.slug === edited.slug ? { ...p, summary: "Nuovo testo" } : p));
  const entries = journeyWith(journey, projects).flatMap((p) => p.entries);
  assert.ok(!entries.some((e) => e.slug === hidden.slug));
  assert.equal(entries.find((e) => e.slug === edited.slug).summary, "Nuovo testo");
  assert.equal(entries.length, journey.flatMap((p) => p.entries).length - 1);
  assert.equal(journeyWith(journey, []).filter((p) => !p.entries.length).length, journey.filter((p) => !p.entries.length).length);
});
