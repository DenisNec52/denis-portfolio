import { staticProjects, type CmsProject } from "../lib/projects.ts";

/** Dati di un progetto come li accettano le API. */
export type ProjectInput = Omit<CmsProject, "repoUrl" | "liveUrl"> & {
  repoUrl?: string | null;
  liveUrl?: string | null;
  hidden: boolean;
};

/** I progetti del codice (src/data/) nella forma delle API, per l'importazione nel CMS. */
export const projectsForImport = (): ProjectInput[] =>
  staticProjects.flatMap(({ detail, ...p }) => {
    if (!detail) return [];
    const { period, intro, features, stack: techStack, learned } = detail;
    return [{ ...p, period, intro, features, techStack, learned, hidden: false }];
  });
