# CONTINUE — denis-portfolio

Aggiornato: 27/12/2026. Sito: https://denis-portfolio-eta.vercel.app (Vercel pubblica da solo a ogni push su `main`).
Repo **pubblico**: niente dati personali o segreti nei file, questo compreso.

## Stato
- Online: stile sobrio e pannello Impostazioni, sezione "Come lavoro" (home e Chi sono), 13 progetti con dettaglio, percorso aggiornato, demo di Gestione Spese.
- Per tornare indietro: `backup/pre-merge-2026-12-24c` (prima del nuovo stile).
- Build ok, 14 test su 14.

## Stile e impostazioni, pubblicati il 24/12 (ramo `feat/stile-professionale`)
- Stile sobrio: blu e sfondi neutri, font Inter servito dal sito (niente Google Fonts, tolto anche dalla CSP), bordi sottili, home senza testo animato, card più leggere con "Demo" scritto, nuove immagini `og.png` e `docs/`.
- Impostazioni (`src/components/Settings.tsx`): tema chiaro/scuro/automatico, 5 palette complete (`src/data/palettes.ts`), accento personalizzato, dimensione del testo, riduci animazioni, ripristina.
- Le varianti leggibili dell'accento si calcolano in `src/lib/theme.ts`. `public/theme-init.js` applica il tema prima del primo disegno.
- Vecchie scelte salvate: tema e colore restano; il vecchio rosso predefinito diventa il nuovo blu.
- Verifiche: build ok, 14 test su 14, 87 controlli in Edge a 390 e 1440 px, anche con testo più grande e tema scuro.

## 27/12/2026 — dati dal CV (unito in main con l'ok di Denis)
- LinkedIn, esperienza dal 2020 con le aziende, diplomi, lingue. Uniti anche i link ai repo pubblici.
- Telefono non messo di proposito. Copia precedente: `backup/pre-merge-2026-12-27` (solo homelab).

- Ruolo: resta "Full-Stack Developer" (scelta di Denis: "junior" riguarda solo l'esperienza in azienda).
- Progetti riordinati, aggiunto Whist segnapunti; nel percorso anche WinForge Browser, Meteo, Videoteca e Mini social. Copia precedente: `backup/pre-merge-2026-12-27b` (solo homelab).
- Videoteca, Mini social e Warehouse Pro hanno una demo con dati finti in memoria e accesso con un clic (28/12). Per Warehouse Pro collegare solo `warehouse-pro-demo.onrender.com`, non l'app vera.
- Le demo su Render di helpdesk, quiz-online, blog-markdown, negozio-online e prenota-eventi non rispondono (manca `MONGODB_URI`): collegarle solo quando funzionano.

- 28/12: Whist e Meteo sono pubblici su GitHub e collegati.

## Aspetta Denis
- Moon Nails e sito JDS: aggiungerli solo con il consenso dei titolari.

## Da sapere
- I testi stanno solo in `src/data/`; ogni affermazione va verificata sul codice del progetto.
- Gestione Spese: collegare solo `money-tracker-demo-gold.vercel.app` (dati finti). `money-tracker-demo.vercel.app` **non è nostro**; l'app vera non va collegata.
- Todo App: `demoPaused` finché il server resta sospeso.
- Flusso: ramo separato → build e test → ok di Denis → ramo di backup → merge in `main`.

## 24/12/2026 sera — sicurezza e dipendenze (unito in main)
- Dipendenze npm aggiornate (versioni compatibili), audit 0, 14 test, build ok.
