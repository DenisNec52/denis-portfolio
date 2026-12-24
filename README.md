# Denis Necula — Portfolio

Portfolio personale di **Denis Alexandru Necula**, Full-Stack Developer.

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
| `/admin` | Pannello per gestire i progetti (spento finché non si configura) |

Impostazioni salvate nel browser: tema chiaro, scuro o automatico, 5 palette, colore d'accento personalizzato, dimensione del testo e meno animazioni.

![Progetti](docs/screenshot-progetti.png)

## Stack

React 19 · TypeScript · Vite · Tailwind CSS v4 · React Router · lucide-react · Vercel Functions e MongoDB per il pannello · deploy su Vercel

## Struttura

```
src/
├── data/          contenuti tipizzati: profile.ts, journey.ts, projectDetails.ts, palettes.ts
├── components/    sezioni e card riutilizzabili
├── pages/         una pagina per route
├── lib/           calcolo dei colori e lettura delle impostazioni
├── hooks/         tema, titolo pagina, progetti
└── admin/         pannello, scaricato solo aprendo /admin
api/               una Vercel Function per rotta (poche righe ciascuna)
server/            logica delle API: accesso, sessione, controlli, database
scripts/           demo locale del pannello e hash della password
```

Testi e progetti stanno in `src/data/`: nessun componente da toccare. Con il pannello attivo i progetti arrivano dal database e quelli in
`src/data/` restano come riserva.

## Avvio in locale

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # build di produzione in dist/
npm test          # palette, impostazioni e API del pannello, con MongoDB in memoria (Node 23.6 o più recente)
npm run demo:admin  # pannello di prova su http://localhost:4110/admin, dati in memoria
```

## Pannello dei progetti

Da `/admin` si creano, modificano, nascondono, riordinano ed eliminano i progetti. Senza variabili d'ambiente è **spento**: il sito non
chiama nessuna API, usa `src/data/` e `/admin` dice che non è configurato.

### Attivarlo

1. **MongoDB Atlas**: crea un cluster gratuito (M0).
   - *Database Access*: un utente dedicato, con password generata e permesso `readWrite` solo sul database `portfolio`.
   - *Network Access*: `0.0.0.0/0`, perché le funzioni Vercel non hanno un indirizzo fisso. A proteggere i dati è la password dell'utente.
   - *Connect → Drivers*: copia la stringa `mongodb+srv://…` e metti utente e password.
2. **Password del pannello**: `npm run admin:hash`, scrivi la password e copia le due righe stampate.
3. **Vercel → Settings → Environment Variables**, solo per *Production* e segnate come *Sensitive*: `MONGODB_URI`, `ADMIN_PASSWORD_HASH`,
   `SESSION_SECRET` (nomi in `.env.example`). In *Settings → General* la versione di Node dev'essere 24.x (il driver chiede almeno 22.24).
4. **Nuovo deploy** (*Deployments → Redeploy*): il sito decide durante la build se interrogare il CMS.
5. Apri `/admin`, accedi e premi **Importa i progetti attuali**.

Per spegnerlo: togli le variabili e rifai il deploy. Cambiare `ADMIN_PASSWORD_HASH` chiude anche le sessioni aperte.

### Da sapere

- Se il CMS è vuoto, lento (oltre 2,5 secondi) o irraggiungibile, il sito mostra `src/data/`, **compresi i progetti nascosti dal pannello**.
  Per togliere qualcosa del tutto va rimosso anche da lì.
- Le modifiche arrivano sul sito in circa 1–3 minuti (cache di Vercel).
- `/percorso` segue il CMS per i progetti già presenti; quelli nuovi creati dal pannello non vi compaiono.
- Accesso: 5 tentativi ogni 15 minuti per indirizzo e 100 in totale, sessione di 8 ore. Due schede che salvano lo stesso progetto: la seconda
  riceve un avviso e non sovrascrive.

## Nota sui link al codice

I repository dei progetti sono privati (resta pubblico solo questo): al posto del link compare
"Codice privato, disponibile su richiesta". Stato dei progetti in `src/data/profile.ts` e `src/data/journey.ts`:

- `repoPrivate: true` — nasconde il link a `repoUrl`; toglilo quando il repo torna pubblico.
- `demoPaused: true` — il server della demo è spento: compare "Demo in pausa"; toglilo per riattivare `liveUrl`.

L'immagine di anteprima per i social è `public/og.png` (1200×630).
