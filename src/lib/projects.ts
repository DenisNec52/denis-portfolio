// Progetti del sito: quelli scritti in src/data/ oppure quelli del CMS, nella stessa forma.
import type { JourneyPhase } from "../data/journey.ts";
import { profile, type Project, type SkillGroup } from "../data/profile.ts";
import { getProjectDetail, type ProjectDetail } from "../data/projectDetails.ts";

export type SiteProject = Project & { detail?: Omit<ProjectDetail, "slug"> };

/** Forma usata dalle API: un solo livello, con `techStack` per lo stack diviso in aree. */
export interface CmsProject extends Project {
  period: string;
  intro: string[];
  features: string[];
  techStack: SkillGroup[];
  learned: string[];
}

export const staticProjects: SiteProject[] = profile.projects.map((p) => ({ ...p, detail: getProjectDetail(p.slug) }));

const isText = (v: unknown): v is string => typeof v === "string";
const isTexts = (v: unknown) => Array.isArray(v) && v.every(isText);
const isLink = (v: unknown) => v === undefined || (isText(v) && v.startsWith("https://"));
const isFlag = (v: unknown) => v === undefined || typeof v === "boolean";

function isCmsProject(v: unknown): v is CmsProject {
  if (!v || typeof v !== "object") return false;
  const p = v as Record<string, unknown>;
  return (
    [p.slug, p.name, p.summary, p.period].every(isText) &&
    [p.highlights, p.stack, p.intro, p.features, p.learned].every(isTexts) &&
    Array.isArray(p.techStack) &&
    p.techStack.every((g) => g && isText(g.area) && isTexts(g.items)) &&
    [p.repoUrl, p.liveUrl].every(isLink) &&
    [p.repoPrivate, p.demoPaused].every(isFlag)
  );
}

/**
 * Chiede i progetti al CMS. Restituisce null (= usa i dati statici) se non è configurato,
 * è vuoto, non risponde in tempo o risponde qualcosa di sbagliato.
 */
export async function fetchCmsProjects(timeoutMs: number, fetchFn: typeof fetch = fetch): Promise<SiteProject[] | null> {
  try {
    const response = await fetchFn("/api/projects", { signal: AbortSignal.timeout(timeoutMs) });
    if (!response.ok) return null;
    const { projects } = (await response.json()) as { projects?: unknown };
    if (!Array.isArray(projects) || !projects.every(isCmsProject)) return null;
    return projects.map(({ period, intro, features, techStack, learned, ...project }) => ({
      ...project,
      detail: { period, intro, features, stack: techStack, learned },
    }));
  } catch {
    return null;
  }
}

/** Percorso con i dati del CMS: i progetti principali prendono i testi nuovi, quelli nascosti o eliminati spariscono. */
export function journeyWith(phases: JourneyPhase[], projects: SiteProject[]): JourneyPhase[] {
  const bySlug = new Map(projects.map(({ detail: _detail, ...p }) => [p.slug, p]));
  return phases.flatMap((phase) => {
    const entries = phase.entries.flatMap((entry) => {
      if (!entry.slug) return [entry];
      const project = bySlug.get(entry.slug);
      return project ? [{ ...project, period: entry.period, kind: entry.kind }] : [];
    });
    // Una fase rimasta senza progetti non va mostrata; quelle vuote dall'inizio sono traguardi
    return entries.length || !phase.entries.length ? [{ ...phase, entries }] : [];
  });
}
