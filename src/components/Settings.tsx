import { RotateCcw, Settings as SettingsIcon, X } from "lucide-react";
import { useRef, type ReactNode } from "react";
import { PALETTES } from "../data/palettes";
import useTheme from "../hooks/useTheme";
import type { Mode, TextSize } from "../lib/theme";

const MODES: [Mode, string][] = [
  ["light", "Chiaro"],
  ["dark", "Scuro"],
  ["auto", "Automatico"],
];
const SIZES: [TextSize, string][] = [
  ["normal", "Normale"],
  ["large", "Grande"],
  ["larger", "Più grande"],
];

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="border-t border-line py-5">
      <legend className="float-left mb-3 w-full text-sm font-semibold text-text-main">{title}</legend>
      <div className="clear-both">{children}</div>
    </fieldset>
  );
}

// Scelta singola: radio veri, così le frecce della tastiera funzionano da sole
function Choice<T extends string>({ name, options, value, onChange }: { name: string; options: [T, string][]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {options.map(([id, label]) => (
        <label
          key={id}
          className="flex cursor-pointer items-center justify-center rounded-md border border-line px-2 py-2 text-center text-sm text-text-main has-checked:border-skin has-checked:bg-bg-soft has-checked:font-medium has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-skin"
        >
          <input type="radio" name={name} checked={value === id} onChange={() => onChange(id)} className="sr-only" />
          {label}
        </label>
      ))}
    </div>
  );
}

export default function Settings() {
  const { settings, update, reset } = useTheme();
  const dialog = useRef<HTMLDialogElement>(null);
  const palette = PALETTES.find((p) => p.id === settings.palette) ?? PALETTES[0];

  // <dialog> nativo: Esc chiude, il focus resta nel pannello e poi torna al pulsante
  return (
    <>
      <button
        onClick={() => dialog.current?.showModal()}
        aria-label="Impostazioni"
        aria-haspopup="dialog"
        className="absolute right-16 top-4 z-30 flex h-10 w-10 items-center justify-center rounded-md border border-line bg-bg-card text-text-main transition hover:border-skin lg:fixed lg:right-4"
      >
        <SettingsIcon className="h-5 w-5" aria-hidden />
      </button>

      <dialog
        ref={dialog}
        aria-labelledby="titolo-impostazioni"
        onClick={(e) => e.target === dialog.current && dialog.current.close()}
        className="fixed inset-y-0 left-auto right-0 m-0 h-dvh max-h-none w-88 max-w-full border-l border-line bg-bg-card text-text-main backdrop:bg-black/30"
      >
        <div className="min-h-full p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 id="titolo-impostazioni" className="text-lg font-semibold">
              Impostazioni
            </h2>
            <button onClick={() => dialog.current?.close()} aria-label="Chiudi impostazioni" className="-m-2 rounded-md p-2 hover:bg-bg-soft">
              <X className="h-5 w-5" aria-hidden />
            </button>
          </div>

          <Group title="Tema">
            <Choice name="tema" options={MODES} value={settings.mode} onChange={(mode) => update({ mode })} />
          </Group>

          <Group title="Palette">
            <div className="space-y-2">
              {PALETTES.map((p) => (
                <label
                  key={p.id}
                  className="flex cursor-pointer items-center gap-3 rounded-md border border-line px-3 py-2 text-sm has-checked:border-skin has-checked:bg-bg-soft has-checked:font-medium has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-skin"
                >
                  <input
                    type="radio"
                    name="palette"
                    checked={settings.palette === p.id}
                    onChange={() => update({ palette: p.id, accent: null })}
                    className="sr-only"
                  />
                  <span className="flex overflow-hidden rounded border border-line" aria-hidden>
                    {[p.light.main, p.light.soft, p.light.accent, p.dark.main].map((color) => (
                      <span key={color} className="h-6 w-5" style={{ backgroundColor: color }} />
                    ))}
                  </span>
                  {p.name}
                </label>
              ))}
            </div>
          </Group>

          <Group title="Colore d'accento">
            <div className="flex items-center justify-between gap-3">
              <label className="flex cursor-pointer items-center gap-3 text-sm">
                <input
                  type="color"
                  value={settings.accent ?? palette.light.accent}
                  onChange={(e) => update({ accent: e.target.value })}
                  className="h-9 w-12 cursor-pointer rounded border border-line bg-bg-card p-1"
                />
                Scegli un colore
              </label>
              {settings.accent && (
                <button onClick={() => update({ accent: null })} className="text-sm font-medium text-skin-text hover:underline">
                  Usa la palette
                </button>
              )}
            </div>
            <p className="mt-3 text-sm text-text-soft">Se serve, il colore viene scurito o schiarito per restare leggibile.</p>
          </Group>

          <Group title="Dimensione del testo">
            <Choice name="testo" options={SIZES} value={settings.textSize} onChange={(textSize) => update({ textSize })} />
          </Group>

          <Group title="Movimento">
            <label className="flex cursor-pointer items-center gap-3 text-sm">
              <input
                type="checkbox"
                checked={settings.reduceMotion}
                onChange={(e) => update({ reduceMotion: e.target.checked })}
                className="h-4 w-4 accent-skin-fill"
              />
              Riduci animazioni
            </label>
          </Group>

          <button
            onClick={reset}
            className="flex w-full items-center justify-center gap-2 rounded-md border border-line px-4 py-2.5 text-sm font-medium transition hover:border-skin"
          >
            <RotateCcw className="h-4 w-4" aria-hidden /> Ripristina predefinite
          </button>
        </div>
      </dialog>
    </>
  );
}
