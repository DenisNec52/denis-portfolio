# Denis Necula — Portfolio

Portfolio personale di **Denis Alexandru Necula**, Junior Full-Stack Developer.

**Online:** https://denis-portfolio-eta.vercel.app

![Home](docs/screenshot-home.png)

## Pagine

| Percorso | Contenuto |
|---|---|
| `/` | Presentazione, progetti in evidenza, metodo di lavoro e contatti |
| `/chi-sono` | Bio, metodo di lavoro, competenze e formazione |
| `/progetti` | Progetti principali con stack, punti chiave e demo live |
| `/progetti/:slug` | Dettaglio di un progetto |
| `/percorso` | Timeline dei progetti, dal bootcamp a oggi |

Impostazioni salvate nel browser: tema chiaro, scuro o automatico, 5 palette, colore d'accento personalizzato, dimensione del testo e meno animazioni.

![Progetti](docs/screenshot-progetti.png)

## Stack

React 19 · TypeScript · Vite · Tailwind CSS v4 · React Router · lucide-react · deploy su Vercel

## Struttura

```
src/
├── data/          contenuti tipizzati: profile.ts, journey.ts, projectDetails.ts, palettes.ts
├── components/    sezioni e card riutilizzabili
├── pages/         una pagina per route
├── lib/           calcolo dei colori e lettura delle impostazioni
└── hooks/         tema, titolo pagina
```

Testi e progetti si modificano solo in `src/data/`: nessun componente da toccare.

## Avvio in locale

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # build di produzione in dist/
npm test          # contrasto delle palette e lettura delle impostazioni (Node 23.6 o più recente)
```

## Nota sui link al codice

I repository dei progetti sono privati (resta pubblico solo questo): al posto del link compare
"Codice privato, disponibile su richiesta". Stato dei progetti in `src/data/profile.ts` e `src/data/journey.ts`:

- `repoPrivate: true` — nasconde il link a `repoUrl`; toglilo quando il repo torna pubblico.
- `demoPaused: true` — il server della demo è spento: compare "Demo in pausa"; toglilo per riattivare `liveUrl`.

L'immagine di anteprima per i social è `public/og.png` (1200×630).
