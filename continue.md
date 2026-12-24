# CONTINUE — denis-portfolio

Aggiornato: 24/12/2026. Sito: https://denis-portfolio-eta.vercel.app (Vercel pubblica da solo a ogni push su `main`).
Repo **pubblico**: niente dati personali o segreti nei file, questo compreso.

## Stato
- Online: stile sobrio e pannello Impostazioni, sezione "Come lavoro" (home e Chi sono), 12 progetti con dettaglio, percorso aggiornato, demo di Gestione Spese.
- Per tornare indietro: `backup/pre-merge-2026-12-24c` (prima del nuovo stile).
- Build ok, 14 test su 14.

## Stile e impostazioni, pubblicati il 24/12 (ramo `feat/stile-professionale`)
- Stile sobrio: blu e sfondi neutri, font Inter servito dal sito (niente Google Fonts, tolto anche dalla CSP), bordi sottili, home senza testo animato, card più leggere con "Demo" scritto, nuove immagini `og.png` e `docs/`.
- Impostazioni (`src/components/Settings.tsx`): tema chiaro/scuro/automatico, 5 palette complete (`src/data/palettes.ts`), accento personalizzato, dimensione del testo, riduci animazioni, ripristina.
- Le varianti leggibili dell'accento si calcolano in `src/lib/theme.ts`. `public/theme-init.js` applica il tema prima del primo disegno.
- Vecchie scelte salvate: tema e colore restano; il vecchio rosso predefinito diventa il nuovo blu.
- Verifiche: build ok, 14 test su 14, 87 controlli in Edge a 390 e 1440 px, anche con testo più grande e tema scuro.

## Pannello admin (ramo `feat/pannello-admin`, NON unito né pubblicato)
- `/admin` con API in `api/` + `server/` (JavaScript, così Vercel non deve compilarle) e MongoDB. Prova: `npm run demo:admin`, porta 4110.
- Spento finché su Vercel non ci sono `MONGODB_URI`, `ADMIN_PASSWORD_HASH` e `SESSION_SECRET` **e** un nuovo deploy: fino ad allora il sito non chiama le API.
- Verifiche: build ok, 35 test su 35, audit 0, prova in Edge a 390 e 1366 px. Mai provato su Vercel e Atlas veri.
- Il postinstall di mongodb-memory-server è disattivato in `package.json`: scaricherebbe MongoDB a ogni build di Vercel.
- Prossimi passi: ok di Denis → ramo di backup → merge → controllare che `/api/projects` risponda 503 e il sito sia uguale → attivazione.

## Aspetta Denis
- Attivare il pannello: passi esatti in README, "Attivarlo" (Atlas, `npm run admin:hash`, variabili su Vercel, nuovo deploy, importazione).
- Contatti pubblici (email e/o LinkedIn) in `src/data/profile.ts`: oggi la pagina dice "Scrivimi!" ma mancano.
- Moon Nails e sito JDS: aggiungerli solo con il consenso dei titolari.

## Da sapere
- I testi stanno in `src/data/` (con il pannello attivo, i progetti nel database); ogni affermazione va verificata sul codice del progetto.
- Gestione Spese: collegare solo `money-tracker-demo-gold.vercel.app` (dati finti). `money-tracker-demo.vercel.app` **non è nostro**; l'app vera non va collegata.
- Todo App e Warehouse Pro: `demoPaused` finché i loro server restano sospesi.
- Flusso: ramo separato → build e test → ok di Denis → ramo di backup → merge in `main`.

## 24/12/2026 sera — sicurezza e dipendenze (unito in main)
- Dipendenze npm aggiornate (versioni compatibili), audit 0, 14 test, build ok.
