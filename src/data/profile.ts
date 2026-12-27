// Single source of truth for all portfolio content.
// Components only render this data — a future admin CMS can replace this
// module with an API fetch returning the same `Profile` shape.

export interface TimelineItem {
  period: string;
  title: string;
  description: string;
}

export interface SkillGroup {
  area: string;
  items: string[];
}

export interface MethodStep {
  title: string;
  description: string;
}

export interface Project {
  /** Usato nell'URL della pagina di dettaglio: /progetti/:slug */
  slug: string;
  name: string;
  summary: string;
  highlights: string[];
  stack: string[];
  repoUrl?: string;
  /** Repo privato: al posto del link compare "Codice privato". Toglilo quando il repo torna pubblico. */
  repoPrivate?: boolean;
  liveUrl?: string;
  /** Server della demo spento: compare "Demo in pausa" al posto del link. Toglilo per riattivarla. */
  demoPaused?: boolean;
}

export interface Profile {
  name: string;
  shortName: string;
  role: string;
  tagline: string;
  about: string[];
  location: string;
  email?: string;
  github?: string;
  linkedin?: string;
  methodIntro: string;
  method: MethodStep[];
  skills: SkillGroup[];
  education: TimelineItem[];
  experience: TimelineItem[];
  languages: string[];
  projects: Project[];
}

export const profile: Profile = {
  name: "Denis Alexandru Necula",
  shortName: "Denis Necula",
  role: "Full-Stack Developer",
  tagline: "Sviluppo applicazioni web con React e Node.js e programmi desktop in C# e Rust, con la precisione imparata in officina.",
  about: [
    "Dal 2020 lavoro come saldatore e carpentiere, un mestiere fatto di disegni tecnici, collaudi e tolleranze. Porto la stessa precisione nello sviluppo software.",
    "Nel 2024 ho completato il percorso Full-Stack Web Development di Epicode e da allora costruisco applicazioni complete: frontend React tipizzato, API REST con Node.js ed Express, database MongoDB e PostgreSQL, autenticazione sicura e deploy. Seguo tutto il ciclo, dal database alla pubblicazione e agli aggiornamenti.",
    "Nel 2026 ho aggiunto app desktop in C# e Rust, un'app Android in Kotlin e un metodo di lavoro con agenti AI: scrivo le specifiche, divido i compiti tra modelli cloud e locali, controllo il codice e lo faccio passare dai test.",
  ],
  location: "Moncalieri (Torino), Italia",
  email: "denis.necula7@gmail.com",
  github: "https://github.com/DenisNec52",
  linkedin: "https://www.linkedin.com/in/denis-necula-0b2690309",
  methodIntro:
    "In officina un pezzo si consegna dopo il collaudo. Con il software faccio lo stesso: prima il disegno, poi il lavoro, poi la verifica.",
  method: [
    {
      title: "Prima la specifica",
      description: "Scrivo obiettivo, file coinvolti, criteri di accettazione e comando di test prima di toccare il codice.",
    },
    {
      title: "Dirigo gli agenti AI",
      description: "Divido il lavoro tra modelli cloud e locali, scelti con benchmark sui miei compiti. Le decisioni restano mie.",
    },
    {
      title: "Contano le prove",
      description: "Un \"fatto\" non basta: controllo le modifiche e faccio passare tipi, build e test automatici.",
    },
    {
      title: "Pubblico con una via di ritorno",
      description: "Le modifiche nascono in un ramo separato e, prima di unirle, salvo una copia della versione precedente.",
    },
    {
      title: "Sicurezza e dati",
      description: "Tengo aggiornate le dipendenze, non passo password o chiavi agli agenti e nelle demo uso solo dati inventati.",
    },
    {
      title: "Lascio traccia",
      description: "Nei progetti attivi annoto stato, scelte fatte e prossimi passi, così il lavoro riparte senza ricominciare.",
    },
  ],
  skills: [
    { area: "Frontend", items: ["React", "TypeScript", "Vite", "Tailwind CSS", "Zustand", "React Query"] },
    { area: "Backend", items: ["Node.js", "Express.js", "REST API", "JWT + httpOnly cookies", "RBAC"] },
    { area: "Database", items: ["MongoDB", "Mongoose", "PostgreSQL", "Drizzle ORM"] },
    { area: "DevOps", items: ["Docker", "Vercel", "Render", "GitHub Actions", "Git & GitHub"] },
    { area: "Desktop e mobile", items: ["C#", "WPF", "Rust", "egui", "Tauri", "Electron", "SQLite", "Kotlin", "Jetpack Compose"] },
    { area: "Agenti AI", items: ["Claude Code", "Codex", "Gemini", "Ollama", "Brief e specifiche", "Benchmark dei modelli"] },
  ],
  education: [
    {
      period: "ott 2023 — giu 2024",
      title: "Epicode — Full-Stack Web Developer (WDPT0523IT)",
      description:
        "Certificazione conseguita a giugno 2024. HTML, CSS, JavaScript, React, Node.js, Express, MongoDB.",
    },
    {
      period: "2021 — 2022",
      title: "Galilei Ferrari, Torino — Diploma in Manutenzione e Assistenza Tecnica",
      description: "Corso serale. Voto 86/100.",
    },
    {
      period: "2017 — 2020",
      title: "CNOS-FAP Agnelli, Torino — Qualifica di Operatore Meccanico, Saldocarpenteria",
      description: "Voto 95/100.",
    },
  ],
  experience: [
    {
      period: "2024 — oggi",
      title: "Sviluppo software, progetti personali",
      description:
        "Applicazioni web complete, programmi desktop e un'app Android: vetrine per negozi, prenotazioni, gestionali, app in C# e Rust.",
    },
    {
      period: "mag 2025 — oggi",
      title: "Masterwatt S.r.l., Pianezza — Saldatore di tubi e carpentiere",
      description:
        "Riscaldatori elettrici industriali. Saldatura TIG su inox, acciaio al carbonio e leghe di nichel, a tenuta di pressione e con collaudi fino a 316 bar.",
    },
    {
      period: "ago 2023 — mag 2025",
      title: "Armo S.p.A., None — Saldatore carpentiere",
      description:
        "Saldatura a filo continuo e assemblaggio completo di sollevatori per carichi da 500 kg fino a 60 tonnellate.",
    },
    {
      period: "2020 — 2023",
      title: "Col S.p.A., Trofarello — Saldatore TIG",
      description:
        "Componenti inox per interruttori elettrici di media e alta tensione, prove di tenuta in pressione e controllo visivo.",
    },
  ],
  languages: ["Italiano: madrelingua", "Rumeno: madrelingua", "Inglese: B2 (scrittura B1)"],
  projects: [
    {
      slug: "vetrine-di-quartiere",
      repoUrl: "https://github.com/DenisNec52/vetrine-di-quartiere",
      liveUrl: "https://macelleria-vetrine-web.vercel.app/negozio/macelleria-demo",
      name: "Vetrine di quartiere",
      summary: "Piattaforma multi-negozio per le attività locali: vetrina online, ordini per il ritiro e pannello del negoziante.",
      highlights: [
        "Ordini telefonici e online con quote giornaliere aggiornate in transazione",
        "Pannelli separati per amministratore e proprietario, ognuno vede solo il proprio negozio",
        "SEO con sitemap, dati strutturati e statistiche senza cookie",
      ],
      stack: ["React", "TypeScript", "Tailwind", "Node.js", "Express 5", "MongoDB", "Zod"],
    },
    {
      slug: "prenotazioni",
      repoUrl: "https://github.com/DenisNec52/prenotazioni-app",
      name: "Prenotazioni",
      summary: "App per prenotare appuntamenti da saloni e barbieri, con agenda e gestione per il titolare.",
      highlights: [
        "Prenotazione guidata con più servizi nello stesso appuntamento",
        "Agenda, listino, orari e grafica modificabili dal titolare",
        "Notifiche push, password argon2 e limiti sui tentativi di accesso",
      ],
      stack: ["React", "TypeScript", "Tailwind", "Express 5", "MongoDB", "Zod", "Web Push"],
      liveUrl: "https://prenotazioni-salone.vercel.app",
    },
    {
      slug: "gestione-spese",
      name: "Gestione Spese Personali",
      summary: "Entrate, uscite, scadenze e investimenti in un solo posto, con import degli estratti conto e lettura degli scontrini.",
      highlights: [
        "Monorepo pnpm con contratto OpenAPI: schemi Zod e hook React Query generati con Orval",
        "Estratti conto in PDF, CSV ed Excel letti nel browser, senza mandare il file al server",
        "Accesso con codice a due fattori o impronta e oltre 640 controlli automatici",
      ],
      stack: ["React", "TypeScript", "React Query", "Tailwind", "Express 5", "MongoDB", "OpenAPI"],
      repoUrl: "https://github.com/DenisNec52/money-tracker",
      repoPrivate: true,
      // Solo la demo con dati finti: l'app vera contiene dati personali e non va linkata.
      liveUrl: "https://money-tracker-demo-gold.vercel.app",
    },
    {
      slug: "whist-segnapunti",
      name: "Whist segnapunti",
      summary: "Segnapunti per il whist romeno: app Android e webapp con la stessa interfaccia e partite condivise in tempo reale.",
      highlights: [
        "Regole scritte una volta in Rust e usate nel browser (WebAssembly), nell'app e nel server",
        "Numeri scritti a penna riconosciuti sul dispositivo da una piccola rete neurale di 13 KB",
        "Partita visibile dal vivo sugli altri telefoni tramite WebSocket",
      ],
      stack: ["Rust", "WebAssembly", "Axum", "WebSocket", "React", "TypeScript", "Tauri", "Docker"],
      liveUrl: "https://whist-segnapunti.vercel.app",
    },
    {
      slug: "winforge",
      name: "WinForge",
      summary: "App desktop per Windows 11 che riunisce prestazioni, profili di gioco e personalizzazione.",
      highlights: [
        "Ottimizzazioni reversibili, con punto di ripristino",
        "Rilevamento dell'hardware e controllo dei driver via WMI",
        "Autotest integrato: 105 controlli superati, 0 errori",
      ],
      stack: ["C#", "WPF", ".NET Framework 4.8", "PowerShell", "WMI"],
    },
    {
      slug: "pulsedeck",
      repoUrl: "https://github.com/DenisNec52/pulsedeck",
      name: "PulseDeck",
      summary: "App DJ nativa per Windows con due deck, mixer, effetti e analisi dei brani.",
      highlights: [
        "Rilevamento di BPM e tonalità, sync e keylock",
        "Libreria SQLite, registrazione WAV e controller MIDI",
        "91 test automatici",
      ],
      stack: ["Rust", "egui", "cpal", "Symphonia", "SQLite", "MIDI"],
    },
    {
      slug: "warehouse-pro",
      name: "Warehouse Pro",
      summary: "Gestionale di magazzino full-stack con dashboard, grafici e gestione ruoli.",
      highlights: [
        "Autenticazione JWT con cookie httpOnly e controllo accessi per ruolo (RBAC)",
        "Hardening API: helmet, rate limiting, sanitizzazione input",
        "Sito web e app Android nativa sulle stesse API, 243 test sul backend",
      ],
      stack: ["React", "Vite", "Tailwind", "React Query", "Node.js", "Express", "MongoDB", "Kotlin"],
      repoUrl: "https://github.com/DenisNec52/warehouse-manager",
      repoPrivate: true,
      liveUrl: "https://warehouse-manager-ruby.vercel.app",
      demoPaused: true, // server sospeso su Render (15/12/2026)
    },
    {
      slug: "gestionale-scuola-ballo",
      name: "Gestionale scuola di ballo",
      summary: "Programma Windows in Rust per soci, presenze e scadenze, con una demo web a dati inventati.",
      highlights: [
        "App nativa senza server né porte aperte, dati in SQLite",
        "Import da Excel, esportazione CSV e copia di sicurezza giornaliera e prima di ogni aggiornamento del database",
        "Demo web in React con soci inventati, salvati solo nel browser",
      ],
      stack: ["Rust", "egui", "SQLite", "React", "Vite", "Tailwind"],
      liveUrl: "https://jds-gestionale-demo.vercel.app",
    },
    {
      slug: "foto-visualizer",
      name: "Foto Visualizer",
      summary: "App per Windows che sfoglia grandi raccolte di foto, aiuta a scegliere le migliori e prepara i post.",
      highlights: [
        "Ricerca per persone, luoghi, qualità e contenuto, con i modelli eseguiti sul PC",
        "Le foto si sfogliano e si ritoccano senza modificare gli originali",
        "Esportazione senza GPS né altri metadati",
      ],
      stack: ["Rust", "Tauri", "React", "TypeScript", "SQLite", "ONNX Runtime"],
    },
    {
      slug: "orchestrazione-agenti-ai",
      name: "Orchestrazione di agenti AI",
      summary: "Regole e script per far collaborare modelli cloud e locali sullo stesso lavoro, scegliendo in base ai risultati.",
      highlights: [
        "Benchmark con verifica automatica per assegnare i compiti ai modelli",
        "Modelli locali con Ollama, test e nuovo tentativo automatici",
        "Controllo dei limiti d'uso e brief in formato fisso",
      ],
      stack: ["Node.js", "Claude Code", "Gemini", "Codex", "Ollama"],
    },
    {
      slug: "quiz-studio",
      name: "Quiz Studio",
      summary: "Trasforma documenti e foto degli appunti in una guida di studio e in un quiz con le spiegazioni.",
      highlights: [
        "Più servizi AI in parallelo: se uno è al limite, il lavoro passa a un altro",
        "Legge PDF, DOCX, foto e scansioni; il testo si corregge prima di continuare",
        "Nessun database: guide e quiz restano nel browser",
      ],
      stack: ["React", "TypeScript", "Vite", "Tailwind", "Express 5", "Vercel Functions"],
      // Niente link: il sito chiede una password.
    },
    {
      slug: "anime-hub",
      name: "Anime Hub",
      summary: "Sito per scoprire anime, con i link alle piattaforme ufficiali dove guardarli.",
      highlights: [
        "Ricerca con filtri per genere, stagione e anno, calendario delle uscite",
        "Coda, cache e nuovi tentativi per rispettare i limiti delle API AniList",
        "JavaScript senza librerie, interfaccia in italiano e inglese",
      ],
      stack: ["JavaScript", "GraphQL", "HTML", "CSS"],
      liveUrl: "https://anime-hub-sigma-hazel.vercel.app",
    },
    {
      slug: "todo-app",
      name: "Todo App",
      summary: "Gestione attività con registrazione e login, API REST protetta.",
      highlights: [
        "CRUD completo delle attività per utente autenticato",
        "Password hashate con bcrypt, validazione con express-validator",
      ],
      stack: ["React", "React Bootstrap", "Node.js", "Express", "MongoDB", "JWT"],
      repoUrl: "https://github.com/DenisNec52/todo-app",
      repoPrivate: true,
      liveUrl: "https://todo-app-six-rho-53.vercel.app",
      demoPaused: true, // server sospeso su Render (15/12/2026)
    },
  ],
};
