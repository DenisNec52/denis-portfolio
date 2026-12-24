import { ArrowRight, ExternalLink, Lock } from "lucide-react";
import { Link } from "react-router";
import { GithubIcon } from "./BrandIcons";

export interface ProjectCardData {
  name: string;
  summary: string;
  highlights?: string[];
  stack: string[];
  repoUrl?: string;
  repoPrivate?: boolean;
  liveUrl?: string;
  demoPaused?: boolean;
  period?: string;
  /** Se presente, la card porta alla pagina di dettaglio /progetti/:slug */
  slug?: string;
}

// Card condivisa tra home, /progetti e /percorso
export default function ProjectCard({
  project,
  headingLevel: Heading = "h3",
  compact = false,
  pending = false,
}: {
  project: ProjectCardData;
  headingLevel?: "h2" | "h3";
  /** Senza punti chiave: basta il riassunto (home) */
  compact?: boolean;
  /** Dati in arrivo: la card occupa il suo spazio ma non mostra testi che potrebbero cambiare */
  pending?: boolean;
}) {
  // Lo stack completo sta nella pagina di dettaglio, quando c'è
  const stack = project.slug ? project.stack.slice(0, 4) : project.stack;

  return (
    <article
      inert={pending}
      className={`flex flex-col rounded-lg border border-line bg-bg-card p-6 transition hover:border-skin ${pending ? "invisible" : ""}`}
    >
      {project.period && <p className="mb-1 text-sm text-text-soft">{project.period}</p>}
      <Heading className="text-xl font-semibold text-text-main">{project.name}</Heading>
      <p className="mt-2 text-text-soft">{project.summary}</p>
      {!compact && project.highlights && (
        <ul className="mt-4 space-y-2">
          {project.highlights.map((h) => (
            <li key={h} className="flex gap-2 text-sm text-text-soft">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-skin" />
              {h}
            </li>
          ))}
        </ul>
      )}
      <div className="mt-auto flex flex-wrap gap-2 pt-6">
        {stack.map((tech) => (
          <span key={tech} className="rounded bg-bg-soft px-3 py-1 text-xs text-text-main">
            {tech}
          </span>
        ))}
      </div>
      <ProjectStatus project={project} className="mt-4" />
      {(project.slug || publicRepoUrl(project) || activeLiveUrl(project)) && (
        <div className="mt-4 flex items-center justify-between gap-4">
          <ProjectLinks project={project} />
          {project.slug && (
            <Link
              to={`/progetti/${project.slug}`}
              className="ml-auto inline-flex items-center gap-1 text-sm font-medium text-skin-text hover:underline"
              aria-label={`Dettagli di ${project.name}`}
            >
              Dettagli <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      )}
    </article>
  );
}

/** Link al codice solo se il repo è pubblico. */
export const publicRepoUrl = (p: ProjectCardData) => (p.repoPrivate ? undefined : p.repoUrl);
/** Link alla demo solo se il server è acceso. */
export const activeLiveUrl = (p: ProjectCardData) => (p.demoPaused ? undefined : p.liveUrl);

/** Diciture al posto dei link non disponibili. */
export function ProjectStatus({ project, className = "" }: { project: ProjectCardData; className?: string }) {
  if (!project.repoPrivate && !project.demoPaused) return null;
  return (
    <p className={`flex flex-wrap items-center gap-2 text-xs text-text-soft ${className}`}>
      {project.demoPaused && (
        <span className="rounded border border-line px-3 py-1 font-medium text-text-main">Demo in pausa</span>
      )}
      {project.repoPrivate && (
        <span className="inline-flex items-center gap-1">
          <Lock className="h-3.5 w-3.5" aria-hidden /> Codice privato, disponibile su richiesta
        </span>
      )}
    </p>
  );
}

export function ProjectLinks({ project, className = "" }: { project: ProjectCardData; className?: string }) {
  const repoUrl = publicRepoUrl(project);
  const liveUrl = activeLiveUrl(project);
  if (!repoUrl && !liveUrl) return null;
  return (
    <div className={`flex gap-4 text-sm font-medium text-skin-text ${className}`}>
      {repoUrl && (
        <a className="-m-2 inline-flex items-center gap-1.5 p-2 hover:underline" href={repoUrl} target="_blank" rel="noreferrer" aria-label={`Codice di ${project.name}`}>
          <GithubIcon className="h-4 w-4" /> Codice
        </a>
      )}
      {liveUrl && (
        <a className="-m-2 inline-flex items-center gap-1.5 p-2 hover:underline" href={liveUrl} target="_blank" rel="noreferrer" aria-label={`Demo di ${project.name}`}>
          <ExternalLink className="h-4 w-4" aria-hidden /> Demo
        </a>
      )}
    </div>
  );
}
