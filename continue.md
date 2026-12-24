# CONTINUE — denis-portfolio

Aggiornato: 24/12/2026. Sito: https://denis-portfolio-eta.vercel.app (Vercel pubblica da solo a ogni push su `main`).
Repo **pubblico**: niente dati personali o segreti nei file, questo compreso.

## Stato
- Online (`f5de108`): sezione "Come lavoro" (home e Chi sono), 12 progetti con dettaglio, percorso aggiornato, demo di Gestione Spese.
- Per tornare indietro: `backup/pre-merge-2026-12-24b`.
- Build ok, 6 test su 6, 16 pagine controllate a 390 e 1440 px.

## Da fare (richieste di Denis del 24/12, non iniziate)

### 1. Stile più professionale
Oggi: font Poppins, rosso acceso predefinito, angoli molto tondi, titolo "Ciao, sono…" con ruoli che si scrivono da soli.
Proposta, da mostrare a Denis prima di pubblicare:
- [ ] Colore predefinito sobrio (blu o grafite) e colore d'accento usato poco: link, pulsante principale, voce attiva.
- [ ] Sfondi neutri al posto del lilla, in chiaro e scuro (`src/index.css`).
- [ ] Font più sobrio (es. Inter), meglio se servito dal sito e non da Google Fonts.
- [ ] Angoli meno tondi, bordi sottili al posto delle ombre, niente salto delle card al passaggio del mouse.
- [ ] Home: nome, ruolo e una frase chiara, senza testo che si scrive da solo; i due pulsanti restano.
- [ ] Card dei progetti più leggere: meno etichette, link "Demo" scritto e non solo icona.
- [ ] Rifare `public/og.png` e le immagini in `docs/` con il nuovo stile.

### 2. Impostazioni con palette di colori
Oggi: `StyleSwitcher.tsx` ha due pulsanti, tema chiaro/scuro e cinque colori senza nome (`src/data/skins.ts`).
- [ ] Un solo pulsante "Impostazioni" che apre un pannello ordinato.
- [ ] Palette complete con nome (sfondo, card, testo, accento), non solo l'accento. Idee: Blu professionale, Grafite, Verde bosco, Bordeaux, Sabbia.
- [ ] Colore d'accento personalizzato con selettore; le varianti per testo e pulsanti si calcolano da sole per restare leggibili.
- [ ] Tema: chiaro, scuro o automatico (segue il dispositivo).
- [ ] Dimensione del testo e "riduci animazioni".
- [ ] Pulsante "Ripristina predefinite".
- [ ] Le scelte già salvate in `localStorage` (`portfolio-theme`) non devono rompersi.
- [ ] Uso da tastiera: Esc chiude, il focus torna al pulsante, nomi leggibili al posto dei codici colore.

### Criteri di accettazione
- Contrasto almeno 4,5:1 per ogni palette, in chiaro e scuro: estendere `tests/contrast.test.mjs`.
- `npm run build` e `npm test` verdi; nessuno scorrimento orizzontale a 390 e 1440 px; nessun errore in console.
- Nessun lampo del tema sbagliato al caricamento.

## Aspetta Denis
- Contatti pubblici (email e/o LinkedIn) in `src/data/profile.ts`: oggi la pagina dice "Scrivimi!" ma mancano.
- Moon Nails e sito JDS: aggiungerli solo con il consenso dei titolari.

## Da sapere
- I testi stanno solo in `src/data/`; ogni affermazione va verificata sul codice del progetto.
- Gestione Spese: collegare solo `money-tracker-demo-gold.vercel.app` (dati finti). `money-tracker-demo.vercel.app` **non è nostro**; l'app vera non va collegata.
- Todo App e Warehouse Pro: `demoPaused` finché i loro server restano sospesi.
- Flusso: ramo separato → build e test → ok di Denis → ramo di backup → merge in `main`.
