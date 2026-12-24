import type { ProjectInput } from "./importData";

export type AdminProject = ProjectInput & { id: string; version: number; updatedAt: string };

export interface ProjectList {
  projects: AdminProject[];
  orderVersion: number;
}

export class ApiError extends Error {
  status: number;
  code: string;
  fields: Record<string, string>;
  constructor(status: number, code: string, message: string, fields: Record<string, string> = {}) {
    super(message);
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

// Solo in memoria: il cookie della sessione non è leggibile da JavaScript
let csrf = "";
let onExpired = () => {};
export const setExpiredHandler = (handler: () => void) => {
  onExpired = handler;
};

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  let response: Response;
  let data: { error?: string; message?: string; fields?: Record<string, string>; csrf?: string };
  try {
    response = await fetch(`/api/admin/${path}`, {
      method,
      headers: { ...(body !== undefined && { "Content-Type": "application/json" }), ...(csrf && { "X-CSRF-Token": csrf }) },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(20_000),
    });
    data = await response.json();
  } catch {
    throw new ApiError(0, "rete", "Il server non risponde. Controlla la connessione e riprova.");
  }
  if (data.csrf) csrf = data.csrf;
  if (!response.ok) {
    if (data.error === "sessione") onExpired();
    throw new ApiError(response.status, data.error ?? "interno", data.message ?? "Errore del server.", data.fields);
  }
  return data as T;
}

/** Solo i campi modificabili, senza id, versione e date. */
export function toInput({ id: _id, version: _version, updatedAt: _updatedAt, ...project }: AdminProject): ProjectInput {
  return project;
}

export const api = {
  session: () => request<{ authenticated: boolean }>("GET", "session"),
  login: (password: string) => request("POST", "session", { password }),
  logout: () => request("DELETE", "session"),
  list: () => request<ProjectList>("GET", "projects"),
  create: (project: ProjectInput) => request("POST", "projects", { project }),
  update: (id: string, version: number, project: ProjectInput) => request("PUT", "projects", { id, version, project }),
  remove: (id: string, version: number) => request("DELETE", `projects?id=${id}&version=${version}`),
  reorder: (ids: string[], orderVersion: number) => request<ProjectList>("PUT", "order", { ids, orderVersion }),
  import: (projects: ProjectInput[]) => request<ProjectList & { imported: number; skipped: number }>("POST", "import", { projects }),
};
