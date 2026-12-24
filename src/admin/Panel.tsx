import { ArrowDown, ArrowUp, Download, Eye, EyeOff, Pencil, Plus, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { api, toInput, type AdminProject, type ProjectList } from "./api";
import { projectsForImport } from "./importData";
import ProjectForm from "./ProjectForm";
import { Alert, Button } from "./ui";

export default function Panel() {
  const [list, setList] = useState<ProjectList | null>(null);
  /** Ordine provvisorio, finché non si salva */
  const [draft, setDraft] = useState<AdminProject[] | null>(null);
  const [editing, setEditing] = useState<AdminProject | "new" | null>(null);
  const [deleting, setDeleting] = useState<AdminProject | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const focusAfterMove = useRef<string[]>([]);

  /** Esegue un'azione, poi mostra l'elenco aggiornato (anche dopo un errore: potrebbe essere cambiato altrove). */
  async function run(action: () => Promise<unknown>, done: string | ((result: never) => string)) {
    setBusy(true);
    setError("");
    setMessage("");
    let problem = "";
    try {
      const result = await action();
      setMessage(typeof done === "string" ? done : done(result as never));
    } catch (err) {
      problem = (err as Error).message;
    }
    try {
      setList(await api.list());
      setDraft(null);
    } catch (err) {
      problem ||= (err as Error).message;
    }
    setError(problem);
    setBusy(false);
    // Gli avvisi stanno in alto: da una riga in fondo all'elenco non si vedrebbero
    if (problem) window.scrollTo({ top: 0 });
  }

  useEffect(() => void run(async () => {}, ""), []);
  useEffect(() => {
    if (deleting) dialog.current?.showModal();
  }, [deleting]);
  // Spostando la riga il browser toglie il focus: torna sulla freccia usata, o sull'altra se è a fine corsa
  useEffect(() => {
    for (const id of focusAfterMove.current) {
      const button = document.getElementById(id) as HTMLButtonElement | null;
      if (button && !button.disabled) {
        button.focus();
        break;
      }
    }
    focusAfterMove.current = [];
  }, [draft]);

  if (editing) {
    return (
      <ProjectForm
        project={editing === "new" ? null : editing}
        onDone={(text) => {
          setEditing(null);
          window.scrollTo({ top: 0 });
          if (text) void run(async () => {}, text);
        }}
        onReload={() => {
          setEditing(null);
          void run(async () => {}, "Elenco aggiornato.");
        }}
      />
    );
  }

  if (!list) {
    return error ? (
      <div className="space-y-4">
        <Alert>{error}</Alert>
        <Button onClick={() => run(async () => {}, "")} disabled={busy}>
          Riprova
        </Button>
      </div>
    ) : (
      <p role="status">Caricamento…</p>
    );
  }

  const rows = draft ?? list.projects;
  const missing = projectsForImport().filter((s) => !list.projects.some((p) => p.slug === s.slug)).length;

  function move(index: number, by: -1 | 1) {
    const next = [...rows];
    const [item] = next.splice(index, 1);
    next.splice(index + by, 0, item);
    focusAfterMove.current = by < 0 ? [`su-${item.id}`, `giu-${item.id}`] : [`giu-${item.id}`, `su-${item.id}`];
    setDraft(next);
    setMessage(`${item.name}: posizione ${index + by + 1} di ${next.length}. Ordine da salvare.`);
  }

  const importAll = () =>
    run(
      () => api.import(projectsForImport()),
      ({ imported, skipped }: { imported: number; skipped: number }) => `Importati: ${imported}. Già presenti e non toccati: ${skipped}.`,
    );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-3">
        <Button variant="primary" onClick={() => setEditing("new")} disabled={busy || !!draft}>
          <Plus className="h-5 w-5" aria-hidden /> Nuovo progetto
        </Button>
        {missing > 0 && (
          <Button onClick={importAll} disabled={busy || !!draft}>
            <Download className="h-5 w-5" aria-hidden /> Importa i progetti attuali ({missing})
          </Button>
        )}
      </div>

      <p role="status" className="min-h-6 text-text-main">
        {message}
      </p>
      {error && <Alert>{error}</Alert>}

      {rows.length === 0 ? (
        <p className="rounded-lg border border-line bg-bg-card p-6 text-text-soft">
          Il CMS è vuoto: il sito mostra i progetti scritti nel codice. Importali prima di crearne di nuovi, altrimenti il sito mostrerà solo quelli
          creati qui.
        </p>
      ) : (
        <>
          <p className="text-sm text-text-soft">
            I primi 6 visibili compaiono in home. Le modifiche arrivano sul sito in pochi minuti. Se il database non risponde, il sito mostra i
            progetti scritti nel codice, anche quelli nascosti qui.
          </p>
          <ol className="space-y-3">
            {rows.map((p, i) => (
              <li key={p.id} className="rounded-lg border border-line bg-bg-card p-4 sm:flex sm:items-center sm:gap-4">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold break-words">
                    {i + 1}. {p.name}
                  </p>
                  <p className="text-sm break-all text-text-soft">/progetti/{p.slug}</p>
                  {p.hidden && <span className="mt-2 inline-block rounded border border-line px-3 py-1 text-xs font-medium">Nascosto</span>}
                </div>
                <div className="mt-3 flex flex-wrap gap-2 sm:mt-0">
                  <Button id={`su-${p.id}`} className="px-2" aria-label={`Sposta su ${p.name}`} disabled={busy || i === 0} onClick={() => move(i, -1)}>
                    <ArrowUp className="h-5 w-5" aria-hidden />
                  </Button>
                  <Button id={`giu-${p.id}`} className="px-2" aria-label={`Sposta giù ${p.name}`} disabled={busy || i === rows.length - 1} onClick={() => move(i, 1)}>
                    <ArrowDown className="h-5 w-5" aria-hidden />
                  </Button>
                  <Button
                    className="px-2"
                    aria-label={`${p.hidden ? "Mostra" : "Nascondi"} ${p.name}`}
                    disabled={busy || !!draft}
                    onClick={() =>
                      run(() => api.update(p.id, p.version, { ...toInput(p), hidden: !p.hidden }), `"${p.name}" ora è ${p.hidden ? "visibile" : "nascosto"}.`)
                    }
                  >
                    {p.hidden ? <Eye className="h-5 w-5" aria-hidden /> : <EyeOff className="h-5 w-5" aria-hidden />}
                  </Button>
                  <Button className="px-2" aria-label={`Modifica ${p.name}`} disabled={busy || !!draft} onClick={() => setEditing(p)}>
                    <Pencil className="h-5 w-5" aria-hidden />
                  </Button>
                  <Button className="px-2" aria-label={`Elimina ${p.name}`} disabled={busy || !!draft} onClick={() => setDeleting(p)}>
                    <Trash2 className="h-5 w-5" aria-hidden />
                  </Button>
                </div>
              </li>
            ))}
          </ol>
        </>
      )}

      {draft && (
        <div className="sticky bottom-0 -mx-4 flex gap-3 border-t border-line bg-bg-main px-4 py-3">
          <Button
            variant="primary"
            className="flex-1 sm:flex-none"
            disabled={busy}
            onClick={() => run(() => api.reorder(draft.map((p) => p.id), list.orderVersion), "Ordine salvato.")}
          >
            Salva ordine
          </Button>
          <Button
            className="flex-1 sm:flex-none"
            disabled={busy}
            onClick={() => {
              setDraft(null);
              setMessage("Ordine ripristinato.");
            }}
          >
            Annulla
          </Button>
        </div>
      )}

      <dialog
        ref={dialog}
        aria-labelledby="titolo-elimina"
        onClose={() => setDeleting(null)}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-lg border border-line bg-bg-card p-6 text-text-main backdrop:bg-black/40"
      >
        <h2 id="titolo-elimina" className="text-lg font-semibold break-words">
          Eliminare "{deleting?.name}"?
        </h2>
        <p className="mt-3 text-text-soft">
          Non si può annullare. Per toglierlo solo dal sito basta nasconderlo.
          {list.projects.length === 1 && " È l'ultimo: con il CMS vuoto il sito torna a mostrare i progetti scritti nel codice."}
        </p>
        <div className="mt-6 flex gap-3">
          <Button className="flex-1" onClick={() => dialog.current?.close()}>
            Annulla
          </Button>
          <Button
            variant="primary"
            className="flex-1"
            onClick={() => {
              const target = deleting;
              dialog.current?.close();
              if (target) void run(() => api.remove(target.id, target.version), `"${target.name}" eliminato.`);
            }}
          >
            Elimina
          </Button>
        </div>
      </dialog>
    </div>
  );
}
