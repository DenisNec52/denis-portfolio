import { Plus, Trash2 } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { api, ApiError, type AdminProject } from "./api";
import type { ProjectInput } from "./importData";
import { Alert, Button, INPUT } from "./ui";

const LISTS = {
  highlights: ["Punti chiave", "Nelle card. Uno per riga, massimo 6.", 4],
  stack: ["Stack", "Una tecnologia per riga, massimo 15. Le prime 4 compaiono nelle card.", 5],
  intro: ["Il progetto", "Un paragrafo per riga, massimo 6.", 6],
  features: ["Funzionalità", "Una per riga, massimo 20.", 7],
  learned: ["Cosa ho imparato", "Una voce per riga, massimo 12.", 4],
} as const;
type ListName = keyof typeof LISTS;

type FormState = Record<"slug" | "name" | "summary" | "period" | "repoUrl" | "liveUrl" | ListName, string> &
  Record<"repoPrivate" | "demoPaused" | "hidden", boolean> & { groups: { key: number; area: string; items: string }[] };

const lines = (text: string) => text.split("\n").map((l) => l.trim()).filter(Boolean);

function toForm(p: AdminProject | null): FormState {
  const join = (list?: string[]) => (list ?? []).join("\n");
  return {
    slug: p?.slug ?? "",
    name: p?.name ?? "",
    summary: p?.summary ?? "",
    period: p?.period ?? "",
    repoUrl: p?.repoUrl ?? "",
    liveUrl: p?.liveUrl ?? "",
    highlights: join(p?.highlights),
    stack: join(p?.stack),
    intro: join(p?.intro),
    features: join(p?.features),
    learned: join(p?.learned),
    repoPrivate: p?.repoPrivate ?? false,
    demoPaused: p?.demoPaused ?? false,
    // Un progetto nuovo nasce nascosto: si pubblica quando è pronto
    hidden: p?.hidden ?? true,
    groups: (p?.techStack ?? [{ area: "", items: [] }]).map((g, key) => ({ key, area: g.area, items: join(g.items) })),
  };
}

function toInput({ groups, ...f }: FormState): ProjectInput {
  return {
    ...f,
    highlights: lines(f.highlights),
    stack: lines(f.stack),
    intro: lines(f.intro),
    features: lines(f.features),
    learned: lines(f.learned),
    techStack: groups.map((g) => ({ area: g.area, items: lines(g.items) })),
  };
}

const slugify = (name: string) =>
  name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60)
    .replace(/-$/, "");

export default function ProjectForm({
  project,
  onDone,
  onReload,
}: {
  /** null = progetto nuovo */
  project: AdminProject | null;
  /** Senza messaggio = annullato */
  onDone: (message?: string) => void;
  onReload: () => void;
}) {
  const [initial] = useState(() => toForm(project));
  const [form, setForm] = useState(initial);
  const [slugTouched, setSlugTouched] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [busy, setBusy] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const dirty = form !== initial && JSON.stringify(form) !== JSON.stringify(initial);

  useEffect(() => titleRef.current?.focus(), []);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  // Dopo un errore il focus va sul primo campo da correggere
  useEffect(() => {
    if (error) formRef.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [error]);

  const set = (change: Partial<FormState>) => setForm((f) => ({ ...f, ...change }));
  const setGroup = (key: number, change: { area?: string; items?: string }) =>
    setForm((f) => ({ ...f, groups: f.groups.map((g) => (g.key === key ? { ...g, ...change } : g)) }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const input = toInput(form);
      if (project) await api.update(project.id, project.version, input);
      else await api.create(input);
      onDone(project ? `"${input.name}" salvato.` : `"${input.name}" creato${input.hidden ? " (nascosto)" : ""}.`);
    } catch (err) {
      setError(err as ApiError);
      setBusy(false);
    }
  }

  const errorOf = (name: string) => error?.fields[name];
  const describe = (name: string, hint?: string) => ({
    id: `campo-${name}`,
    "aria-invalid": errorOf(name) ? true : undefined,
    "aria-describedby": errorOf(name) || hint ? `nota-${name}` : undefined,
  });
  const note = (name: string, hint?: string) =>
    (errorOf(name) || hint) && (
      <p id={`nota-${name}`} className={`mt-1 text-sm ${errorOf(name) ? "font-semibold text-text-main" : "text-text-soft"}`}>
        {errorOf(name) ? `Errore: ${errorOf(name)}` : hint}
      </p>
    );

  const input = (name: "slug" | "name" | "summary" | "period" | "repoUrl" | "liveUrl", label: string, max: number, hint?: string, extra = {}) => (
    <div>
      <label htmlFor={`campo-${name}`} className="text-sm font-medium">
        {label}
      </label>
      <input {...describe(name, hint)} value={form[name]} maxLength={max} onChange={(e) => set({ [name]: e.target.value })} className={INPUT} {...extra} />
      {note(name, hint)}
    </div>
  );
  const list = (name: ListName) => {
    const [label, hint, rows] = LISTS[name];
    return (
      <div>
        <label htmlFor={`campo-${name}`} className="text-sm font-medium">
          {label}
        </label>
        <textarea {...describe(name, hint)} rows={rows} value={form[name]} onChange={(e) => set({ [name]: e.target.value })} className={INPUT} />
        {note(name, hint)}
      </div>
    );
  };
  const check = (name: "repoPrivate" | "demoPaused" | "hidden", label: string) => (
    <label className="flex min-h-11 cursor-pointer items-center gap-3">
      <input type="checkbox" checked={form[name]} onChange={(e) => set({ [name]: e.target.checked })} className="h-5 w-5 shrink-0 accent-skin-fill" />
      {label}
    </label>
  );

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="space-y-6">
      <h2 ref={titleRef} tabIndex={-1} className="text-2xl font-semibold outline-none">
        {project ? `Modifica: ${project.name}` : "Nuovo progetto"}
      </h2>

      <section className="space-y-5 rounded-lg border border-line bg-bg-card p-4 sm:p-6">
        <h3 className="text-lg font-semibold">Card</h3>
        {input("name", "Nome", 80, undefined, {
          onChange: (e: { target: { value: string } }) =>
            set({ name: e.target.value, ...(!project && !slugTouched && { slug: slugify(e.target.value) }) }),
        })}
        {input("slug", "Indirizzo della pagina", 60, project ? "Non si cambia dopo la creazione, così i link restano validi." : `Sarà /progetti/${form.slug || "…"}`, {
          readOnly: Boolean(project),
          autoCapitalize: "none",
          spellCheck: false,
          onChange: (e: { target: { value: string } }) => {
            setSlugTouched(true);
            set({ slug: e.target.value });
          },
        })}
        {input("summary", "Riassunto", 300)}
        {list("highlights")}
        {list("stack")}
      </section>

      <section className="space-y-5 rounded-lg border border-line bg-bg-card p-4 sm:p-6">
        <h3 className="text-lg font-semibold">Link e stato</h3>
        {input("liveUrl", "Link alla demo", 300, "Facoltativo, solo https.", { type: "url", inputMode: "url" })}
        {check("demoPaused", "Demo in pausa (il link non compare)")}
        {input("repoUrl", "Link al codice", 300, "Facoltativo, solo https.", { type: "url", inputMode: "url" })}
        {check("repoPrivate", "Codice privato (il link non compare)")}
        {check("hidden", "Nascosto dal sito")}
      </section>

      <section className="space-y-5 rounded-lg border border-line bg-bg-card p-4 sm:p-6">
        <h3 className="text-lg font-semibold">Pagina di dettaglio</h3>
        {input("period", "Periodo", 60, 'Per esempio "Dicembre 2026".')}
        {list("intro")}
        {list("features")}
        <fieldset {...describe("techStack")} tabIndex={-1} className="outline-none">
          <legend className="text-sm font-medium">Stack per area</legend>
          {note("techStack")}
          <div className="mt-2 space-y-3">
            {form.groups.map((g, i) => (
              <div key={g.key} className="rounded-md border border-line p-3">
                <div className="flex items-end gap-2">
                  <label className="min-w-0 flex-1 text-sm font-medium">
                    Area {i + 1}
                    <input value={g.area} maxLength={60} onChange={(e) => setGroup(g.key, { area: e.target.value })} className={INPUT} />
                  </label>
                  <Button
                    aria-label={`Togli area ${i + 1}`}
                    className="px-2"
                    disabled={form.groups.length === 1}
                    onClick={() => set({ groups: form.groups.filter((x) => x.key !== g.key) })}
                  >
                    <Trash2 className="h-5 w-5" aria-hidden />
                  </Button>
                </div>
                <label className="mt-3 block text-sm font-medium">
                  Tecnologie, una per riga
                  <textarea rows={3} value={g.items} onChange={(e) => setGroup(g.key, { items: e.target.value })} className={INPUT} />
                </label>
              </div>
            ))}
          </div>
          <Button
            className="mt-3"
            disabled={form.groups.length >= 10}
            onClick={() => set({ groups: [...form.groups, { key: Math.max(...form.groups.map((g) => g.key)) + 1, area: "", items: "" }] })}
          >
            <Plus className="h-5 w-5" aria-hidden /> Aggiungi area
          </Button>
        </fieldset>
        {list("learned")}
      </section>

      {error && (
        <Alert>
          <p>{error.code === "dati_non_validi" ? "Alcuni campi sono da correggere." : error.message}</p>
          {error.code === "versione" && (
            <>
              <p className="mt-2 text-sm">Ricaricando perdi le modifiche scritte qui: copia prima i testi che vuoi tenere.</p>
              <Button className="mt-3" onClick={onReload}>
                Ricarica l'elenco
              </Button>
            </>
          )}
        </Alert>
      )}
      <div className="sticky bottom-0 -mx-4 flex gap-3 border-t border-line bg-bg-main px-4 py-3">
        <Button type="submit" variant="primary" disabled={busy} className="flex-1 sm:flex-none">
          {busy ? "Salvataggio…" : "Salva"}
        </Button>
        <Button className="flex-1 sm:flex-none" onClick={() => (!dirty || window.confirm("Uscire senza salvare le modifiche?")) && onDone()}>
          Annulla
        </Button>
      </div>
    </form>
  );
}
