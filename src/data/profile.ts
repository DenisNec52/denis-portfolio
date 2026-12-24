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
  roles: string[];
  tagline: string;
  about: string[];
  location: string;
  email?: string;
  github?: string;
  linkedin?: string;
  skills: SkillGroup[];
  education: TimelineItem[];
  experience: TimelineItem[];
  projects: Project[];
}

export const profile: Profile = {
  name: "Denis Alexandru Necula",
  shortName: "Denis",
  role: "Full-Stack Developer",
  roles: ["Full-Stack Developer", "React & TypeScript", "Node.js & Express", "C# e Rust", "Sviluppo con agenti AI"],
  tagline: "Dalla saldatura di precisione al codice: stessa cura per i dettagli, nuovi strumenti.",
  about: [
    "Lavoro come saldatore e carpentiere, un mestiere fatto di disegni tecnici, collaudi e tolleranze. Porto la stessa precisione nello sviluppo software.",
    "Nel 2024 ho completato il percorso Full-Stack Web Development di Epicode e da allora costruisco applicazioni complete: frontend React tipizzato, API REST con Node.js ed Express, database MongoDB e PostgreSQL, autenticazione sicura e deploy.",
    "Nel 2026 ho aggiunto app desktop in C# e Rust e un metodo di lavoro con agenti AI: scrivo le specifiche, divido i compiti tra modelli cloud e locali, controllo il codice e lo faccio passare dai test.",
  ],
  location: "Torino, Italia",
  // TODO(Denis): email pubblica e profilo LinkedIn
  email: undefined,
  github: "https://github.com/DenisNec52",
  linkedin: undefined,
  skills: [
    { area: "Frontend", items: ["React", "TypeScript", "Vite", "Tailwind CSS", "Zustand", "React Query"] },
    { area: "Backend", items: ["Node.js", "Express.js", "REST API", "JWT + httpOnly cookies", "RBAC"] },
    { area: "Database", items: ["MongoDB", "Mongoose", "PostgreSQL", "Drizzle ORM"] },
    { area: "DevOps", items: ["Docker", "Vercel", "Render", "GitHub Actions", "Git & GitHub"] },
    { area: "Desktop", items: ["C#", "WPF", "Rust", "egui", "SQLite", "PowerShell"] },
    { area: "Agenti AI", items: ["Claude Code", "Codex", "Gemini", "Ollama", "Brief e specifiche", "Benchmark dei modelli"] },
  ],
  education: [
    {
      period: "2023 — 2024",
      title: "Epicode — Full-Stack Web Developer (WDPT0523IT)",
      description:
        "Certificazione conseguita a giugno 2024. HTML, CSS, JavaScript, React, Node.js, Express, MongoDB.",
    },
  ],
  experience: [
    {
      period: "2024 — oggi",
      title: "Sviluppo software, progetti personali",
      description:
        "Applicazioni web complete e programmi desktop: vetrine per negozi, prenotazioni, gestionali, app in C# e Rust.",
    },
    {
      period: "2023 — oggi",
      title: "Saldatore e carpentiere",
      description:
        "Riscaldatori elettrici industriali e carpenteria pesante. Saldature a tenuta di pressione, lettura di disegni tecnici, collaudi.",
    },
  ],
  projects: [
    {
      slug: "vetrine-di-quartiere",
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
      slug: "gestionale-scuola-ballo",
      name: "Gestionale scuola di ballo",
      summary: "Programma Windows in Rust per soci, presenze e scadenze, con una demo web a dati inventati.",
      highlights: [
        "App nativa senza server né porte aperte, dati in SQLite",
        "Import da Excel, esportazione CSV e copia di sicurezza giornaliera",
        "Demo web in React con soci inventati, salvati solo nel browser",
      ],
      stack: ["Rust", "egui", "SQLite", "React", "Vite", "Tailwind"],
      liveUrl: "https://jds-gestionale-demo.vercel.app",
    },
    {
      slug: "winforge",
      name: "WinForge",
      summary: "App desktop per Windows 11 che riunisce prestazioni, profili di gioco e personalizzazione.",
      highlights: [
        "Ottimizzazioni reversibili, con punto di ripristino",
        "Rilevamento dell'hardware e controllo dei driver via WMI",
        "Autotest integrato: 96 controlli superati, 0 errori",
      ],
      stack: ["C#", "WPF", ".NET Framework 4.8", "PowerShell", "WMI"],
    },
    {
      slug: "pulsedeck",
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
      slug: "warehouse-pro",
      name: "Warehouse Pro",
      summary: "Gestionale di magazzino full-stack con dashboard, grafici e gestione ruoli.",
      highlights: [
        "Autenticazione JWT con cookie httpOnly e controllo accessi per ruolo (RBAC)",
        "Hardening API: helmet, rate limiting, sanitizzazione input",
        "Dashboard con grafici Recharts e stato globale con Zustand + React Query",
      ],
      stack: ["React", "Vite", "Tailwind", "Zustand", "React Query", "Node.js", "Express", "MongoDB"],
      repoUrl: "https://github.com/DenisNec52/warehouse-manager",
      repoPrivate: true,
      liveUrl: "https://warehouse-manager-ruby.vercel.app",
      demoPaused: true, // server sospeso su Render (15/12/2026)
    },
    {
      slug: "gestione-spese",
      name: "Gestione Spese Personali",
      summary: "Entrate e uscite con grafici mensili, spese per categoria e riepilogo per periodo.",
      highlights: [
        "Monorepo pnpm con contratto OpenAPI: schemi Zod e hook React Query generati con Orval",
        "PostgreSQL + Drizzle ORM, importi esatti al centesimo con aggregazioni SQL",
        "Grafici Recharts caricati in lazy: bundle iniziale ridotto del 63%",
      ],
      stack: ["React", "TypeScript", "React Query", "Tailwind", "Express 5", "PostgreSQL", "Drizzle", "OpenAPI", "Docker"],
      repoUrl: "https://github.com/DenisNec52/money-tracker",
      repoPrivate: true,
      // Link tolto il 16/12/2026: l'app ha dati personali. Quando la modalità demo
      // (dati finti) è online, mettere qui il link alla demo.
      // liveUrl: "https://money-tracker-eight-delta.vercel.app",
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
