// Pagine di dettaglio (/progetti/:slug) dei progetti in evidenza.
// Ogni punto corrisponde a qualcosa che il codice del progetto fa davvero:
// niente funzionalità "in arrivo" o descritte a memoria.
import type { SkillGroup } from "./profile";

export interface ProjectDetail {
  slug: string;
  period: string;
  /** Paragrafi introduttivi: cos'è e a cosa serve */
  intro: string[];
  features: string[];
  stack: SkillGroup[];
  learned: string[];
}

export const projectDetails: ProjectDetail[] = [
  {
    slug: "vetrine-di-quartiere",
    period: "Ottobre 2026 — oggi",
    intro: [
      "Progetto personale: una piattaforma pensata per macellerie, panetterie e altri negozi di quartiere che vogliono mostrare prodotti, orari e offerte senza gestire un sito complicato.",
      "La stessa applicazione può servire più negozi: ognuno ha la propria pagina pubblica e la propria area riservata.",
    ],
    features: [
      "Catalogo, orari, chiusure, offerte e guide gestiti dal pannello",
      "Ordini per il ritiro con fasce orarie e quote separate per telefono e web",
      "Modifica di un ordine in una sola transazione: se la quota non basta, non cambia niente",
      "Locandina A4 con QR code da stampare per il negozio",
      "Dati dei clienti cancellati 90 giorni dopo il ritiro",
    ],
    stack: [
      { area: "Frontend", items: ["React", "TypeScript", "Vite", "Tailwind CSS", "Zustand"] },
      { area: "Backend", items: ["Node.js", "Express 5", "Zod", "Mongoose"] },
      { area: "Database e immagini", items: ["MongoDB", "Cloudinary"] },
      { area: "Deploy", items: ["Vercel", "Render"] },
    ],
    learned: [
      "Separare i dati di più negozi nella stessa applicazione, con i controlli sul server",
      "Gestire disponibilità limitate senza vendere due volte la stessa quota",
      "Rendere leggibile ai motori di ricerca un'app React",
    ],
  },
  {
    slug: "prenotazioni",
    period: "Dicembre 2026",
    intro: [
      "Progetto personale per le prenotazioni online: il cliente sceglie servizi, persona e orario, il titolare gestisce agenda, clienti e contenuti del sito.",
      "L'ho sviluppata dirigendo agenti AI: ho definito la specifica, diviso il lavoro tra API e sito e controllato il risultato dal vivo e con i test.",
    ],
    features: [
      "Prenotazione con durata e prezzo calcolati sulla somma dei servizi scelti",
      "Conferma con file .ics da aggiungere al calendario",
      "Due famiglie grafiche, salone e barbiere, in versione chiara e scura",
      "Disconnessione da tutti i dispositivi ed eliminazione dell'account",
      "Backup e ripristino dei dati",
    ],
    stack: [
      { area: "Frontend", items: ["React 19", "TypeScript", "Vite", "Tailwind CSS"] },
      { area: "Backend", items: ["Express 5", "Zod", "Luxon", "web-push"] },
      { area: "Database e sicurezza", items: ["MongoDB", "argon2", "JWT", "helmet", "rate limiting"] },
      { area: "Qualità", items: ["126 test API", "36 test web", "npm audit"] },
    ],
    learned: [
      "Scrivere una specifica abbastanza precisa da poterla affidare a più agenti in parallelo",
      "Limitare le richieste per cliente reale quando l'app sta dietro più proxy",
      "Gestire sessioni revocabili e cancellazione dei dati personali",
    ],
  },
  {
    slug: "gestionale-scuola-ballo",
    period: "2025 — dicembre 2026",
    intro: [
      "Progetto personale pensato per una scuola di ballo: soci, presenze, compleanni, certificati medici e rinnovi dei corsi.",
      "È nato in Python con Flask ed è stato riscritto in Rust come programma con finestra propria.",
    ],
    features: [
      "Ricerca dei soci e scadenze in evidenza",
      "Soci eliminati recuperabili e registro delle modifiche",
      "Vecchie password convertite ad argon2 al primo accesso",
      "Import da Excel ed esportazione CSV",
    ],
    stack: [
      { area: "Desktop", items: ["Rust", "eframe / egui", "rusqlite"] },
      { area: "Demo web", items: ["React", "Vite", "Tailwind CSS"] },
      { area: "Qualità", items: ["23 test Rust", "16 test web", "clippy", "GitHub Actions"] },
    ],
    learned: [
      "Riscrivere un'app esistente mantenendo compatibili i dati e le password",
      "Tenere la logica separata dalle schermate, così si può provare da sola",
      "Provare in automatico anche un'interfaccia desktop",
    ],
  },
  {
    slug: "winforge",
    period: "Dicembre 2026 — oggi",
    intro: [
      "App per configurare Windows 11 da un solo posto: prestazioni, giochi, aggiornamenti ed estetica.",
      "Progetto ancora in corso, sviluppato con agenti AI che scrivono il codice su specifiche mie.",
    ],
    features: [
      "Profili di gioco e Game Boost",
      "Rimozione reversibile delle app preinstallate",
      "Controllo dei file scaricati con SHA-256, Authenticode e AMSI",
      "Licenze con firma digitale e installer per altri PC",
    ],
    stack: [
      { area: "Applicazione", items: ["C# 7.3", "WPF", ".NET Framework 4.8"] },
      { area: "Sistema", items: ["WMI", "Registro di Windows", "AMSI"] },
      { area: "Build", items: ["PowerShell", "Roslyn", "IExpress"] },
    ],
    learned: [
      "Modificare impostazioni di sistema lasciando sempre una via di ritorno",
      "Costruire un autotest che gira nel programma finito",
      "Separare la chiave che firma le licenze dal programma distribuito",
    ],
  },
  {
    slug: "pulsedeck",
    period: "Dicembre 2026",
    intro: [
      "App per mixare musica scritta in Rust, costruita in otto tappe: dal lettore base fino a effetti, libreria e MIDI.",
      "Sviluppata con agenti AI e documentata tappa per tappa. I test automatici passano; la prova d'ascolto con brani veri e controller fisici è ancora da fare.",
    ],
    features: [
      "Due deck con equalizzatore a tre bande, filtro e limiter",
      "Loop, hot cue e salto a battute",
      "Tre slot effetti per deck e sampler a otto pad",
      "Preascolto in cuffia e impostazioni persistenti",
    ],
    stack: [
      { area: "Audio", items: ["cpal", "Symphonia", "realfft"] },
      { area: "Interfaccia", items: ["egui / eframe"] },
      { area: "Dati e controller", items: ["SQLite", "midir", "TOML"] },
    ],
    learned: [
      "Tenere l'audio in tempo reale separato da interfaccia e disco",
      "Come funzionano rilevamento del tempo, filtri e time-stretching (WSOLA)",
      "Dividere un progetto Rust in moduli indipendenti",
    ],
  },
  {
    slug: "orchestrazione-agenti-ai",
    period: "Dicembre 2026 — oggi",
    intro: [
      "Il metodo che uso per sviluppare: un agente pianifica e controlla, altri scrivono il codice, i test decidono se il lavoro è accettato.",
    ],
    features: [
      "Tabella che assegna ogni tipo di lavoro al modello più adatto, con ripieghi",
      "Script che danno il compito a un modello locale, lanciano il test e riprovano con l'errore",
      "Commenti al codice generati in locale, con verifica che il codice non cambi",
      "Consiglio automatico su quale modello usare in base ai limiti rimasti",
    ],
    stack: [
      { area: "Modelli", items: ["Claude", "Gemini", "Codex", "Ollama"] },
      { area: "Strumenti", items: ["Node.js", "Modelfile", "Git"] },
    ],
    learned: [
      "Scrivere brief brevi con criteri di accettazione verificabili",
      "Misurare i modelli sui propri compiti prima di sceglierli",
      "Non fidarsi di un \"fatto\": contano i test e il controllo delle modifiche",
    ],
  },
  {
    slug: "warehouse-pro",
    period: "Aprile 2026 — oggi",
    intro: [
      "Gestionale di magazzino e produzione pensato per un reparto di saldatura: prodotti, entrate e uscite di materiale, tempi di lavorazione e pulizia 5S, con permessi diversi per admin, supervisori e operatori.",
      "Parte delle funzioni nasce dai moduli cartacei usati in reparto, come la tabella dei tempi standard e il foglio Andon Board.",
    ],
    features: [
      "Tre ruoli (admin, supervisore, operatore) controllati dal server su ogni rotta, reparti con visibilità per gruppi di utenti",
      "Login con JWT in cookie httpOnly e, in alternativa, con badge QR o NFC",
      "Entrate e uscite salvate in transazioni MongoDB: la giacenza resta coerente anche quando l'admin corregge un movimento",
      "Andon Board per reparto: tempo atteso dalla tabella dei tempi standard confrontato con il tempo impiegato",
      "Checklist 5S per turno e reparto con punteggio",
      "Migrazioni del database eseguite in automatico all'avvio del server",
    ],
    stack: [
      { area: "Frontend", items: ["React", "Vite", "Tailwind CSS", "React Query", "Zustand", "Recharts"] },
      { area: "Backend", items: ["Node.js", "Express", "Mongoose", "JWT", "express-validator"] },
      { area: "Sicurezza", items: ["helmet", "rate limiting", "express-mongo-sanitize", "bcrypt"] },
      { area: "Qualità e deploy", items: ["Jest", "Supertest", "GitHub Actions", "Vercel", "Render"] },
    ],
    learned: [
      "Applicare i permessi per ruolo sul server, senza affidarsi solo a ciò che il frontend nasconde",
      "Usare le transazioni per tenere allineati movimenti e giacenze",
      "Modificare lo schema di un database già in produzione con migrazioni automatiche e testate",
      "Scrivere test di integrazione (82 test su MongoDB in memoria) e farli girare in CI a ogni push",
    ],
  },
  {
    slug: "gestione-spese",
    period: "Settembre 2026",
    intro: [
      "App per registrare entrate e uscite personali e vedere dove vanno i soldi: riepilogo del periodo, andamento mese per mese e spese divise per categoria.",
      "Il contratto delle API è scritto una volta sola in OpenAPI; da lì vengono generati sia i controlli sugli input sia il codice che il frontend usa per chiamare il server.",
    ],
    features: [
      "Inserimento ed eliminazione di entrate e uscite con categoria e data",
      "Riepilogo di entrate, uscite e saldo per il periodo scelto, con filtro per mese e anno",
      "Grafico a barre mensile e grafico a torta delle spese per categoria",
      "Importi salvati come numeric(12,2) in PostgreSQL, somme e raggruppamenti calcolati in SQL",
      "Input non validi rifiutati con errore 400, ad esempio importi a zero o negativi",
    ],
    stack: [
      { area: "Frontend", items: ["React 19", "TypeScript", "Vite", "Tailwind CSS", "React Query", "Recharts"] },
      { area: "Backend", items: ["Express 5", "Zod", "OpenAPI 3.1", "Orval"] },
      { area: "Database", items: ["PostgreSQL", "Drizzle ORM"] },
      { area: "Infrastruttura", items: ["pnpm workspace", "Docker Compose", "Vercel", "Render"] },
    ],
    learned: [
      "Partire dal contratto OpenAPI e generare da lì schemi Zod e hook React Query",
      "Organizzare database, API e frontend in un monorepo pnpm con pacchetti condivisi",
      "Trattare gli importi con tipi decimali e far fare le aggregazioni al database",
      "Caricare i grafici solo quando servono: bundle iniziale da 637 kB a 237 kB",
    ],
  },
  {
    slug: "todo-app",
    period: "Novembre 2025",
    intro: [
      "Gestione delle attività personali: ogni utente si registra, accede e vede solo le proprie attività, con scadenze e tag per organizzarle.",
    ],
    features: [
      "Registrazione, login e profilo utente con token JWT",
      "Attività con titolo, descrizione, scadenza, tag e stato completata",
      "Ricerca per titolo, descrizione o tag e filtri per stato e per tag",
      "Recupero password via email: il token casuale viene salvato nel database solo come hash SHA-256",
      "Il server non parte se manca il segreto JWT, invece di usare un valore di riserva",
    ],
    stack: [
      { area: "Frontend", items: ["React", "Vite", "React Bootstrap", "React Router", "Axios"] },
      { area: "Backend", items: ["Node.js", "Express", "express-validator", "Nodemailer"] },
      { area: "Database e sicurezza", items: ["MongoDB", "Mongoose", "bcrypt", "JWT"] },
      { area: "Deploy", items: ["Vercel", "Render"] },
    ],
    learned: [
      "Costruire un flusso di autenticazione completo: registrazione, login, rotte protette e recupero password",
      "Validare ogni input sul server con express-validator",
      "Non salvare mai in chiaro i token di recupero password e non usare segreti di riserva nel codice",
    ],
  },
];

export const getProjectDetail = (slug: string) => projectDetails.find((d) => d.slug === slug);
