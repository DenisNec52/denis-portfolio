import { useSyncExternalStore } from "react";
import { fetchCmsProjects, staticProjects, type SiteProject } from "../lib/projects";

// Scritto da vite.config.ts durante la build: falso se il CMS non è configurato
declare const __CMS_ENABLED__: boolean;

// Oltre questo tempo il sito mostra i dati statici e non li cambia più fino alla prossima visita
const TIMEOUT_MS = 2500;

interface State {
  projects: SiteProject[];
  /** In attesa del CMS: si riserva lo spazio senza mostrare testi che potrebbero cambiare */
  pending: boolean;
  fromCms: boolean;
}

let state: State = { projects: staticProjects, pending: __CMS_ENABLED__, fromCms: false };
let started = false;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (__CMS_ENABLED__ && !started) {
    started = true;
    void fetchCmsProjects(TIMEOUT_MS).then((projects) => {
      state = { projects: projects ?? staticProjects, pending: false, fromCms: projects !== null };
      listeners.forEach((notify) => notify());
    });
  }
  return () => listeners.delete(listener);
}

/** Progetti da mostrare: dal CMS se configurato e pronto, altrimenti da src/data/. */
export default function useProjects(): State {
  return useSyncExternalStore(subscribe, () => state);
}
