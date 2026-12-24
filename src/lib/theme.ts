import { PALETTES, type Palette } from "../data/palettes.ts";
import { isHex, readable } from "./color.ts";

export type Mode = "light" | "dark" | "auto";
export type TextSize = "normal" | "large" | "larger";

export interface ThemeSettings {
  mode: Mode;
  palette: string;
  /** Colore d'accento scelto a mano; null = quello della palette */
  accent: string | null;
  textSize: TextSize;
  reduceMotion: boolean;
}

export const DEFAULTS: ThemeSettings = { mode: "auto", palette: PALETTES[0].id, accent: null, textSize: "normal", reduceMotion: false };

export const FONT_SIZE: Record<TextSize, string> = { normal: "100%", large: "112.5%", larger: "125%" };

// Colore predefinito della prima versione del sito: veniva salvato anche senza una scelta.
const OLD_DEFAULT_SKIN = "#ec1839";

/** Legge le impostazioni salvate, anche nel vecchio formato {mode, skin}; ciò che non è valido torna predefinito. */
export function parseSettings(raw: string | null): ThemeSettings {
  let saved: Record<string, unknown> = {};
  try {
    const value: unknown = JSON.parse(raw ?? "");
    if (value && typeof value === "object") saved = value as Record<string, unknown>;
  } catch {
    return DEFAULTS;
  }
  const oldSkin = isHex(saved.skin) && saved.skin !== OLD_DEFAULT_SKIN ? saved.skin : null;
  return {
    mode: saved.mode === "light" || saved.mode === "dark" ? saved.mode : DEFAULTS.mode,
    palette: PALETTES.some((p) => p.id === saved.palette) ? (saved.palette as string) : DEFAULTS.palette,
    accent: isHex(saved.accent) ? saved.accent : oldSkin,
    textSize: saved.textSize === "large" || saved.textSize === "larger" ? saved.textSize : "normal",
    reduceMotion: saved.reduceMotion === true,
  };
}

/** Variabili CSS di una palette in un tema, con l'accento reso leggibile. */
export function themeVars(palette: Palette, mode: "light" | "dark", accent: string | null = null): Record<string, string> {
  const t = palette[mode];
  const base = accent ?? t.accent;
  const towards = mode === "light" ? "#000000" : "#ffffff";
  const backgrounds = [t.main, t.card, t.soft];
  return {
    "--bg-main": t.main,
    "--bg-card": t.card,
    "--bg-soft": t.soft,
    "--line": t.line,
    "--text-main": t.text,
    "--text-soft": t.textSoft,
    // Decorazioni (bordi, punti): basta 3:1. Testo e pulsanti con scritta bianca: 4,5:1.
    "--skin-color": readable(base, backgrounds, towards, 3),
    "--skin-text": readable(base, backgrounds, towards),
    "--skin-fill": readable(accent ?? palette.light.accent, ["#ffffff"], "#000000"),
  };
}
