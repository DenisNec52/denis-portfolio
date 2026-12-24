import { useEffect, useState } from "react";
import { SKINS } from "../data/skins";

export const SKIN_COLORS = SKINS.map((s) => s.base);

export type Mode = "light" | "dark";

export interface ThemeState {
  mode: Mode;
  skin: string;
}

const STORAGE_KEY = "portfolio-theme";

/**
 * Decides the theme on first load.
 * Available inputs:
 *  - a previously saved choice: localStorage.getItem(STORAGE_KEY) -> JSON string of ThemeState, or null
 *    (access can throw in private mode / blocked storage)
 *  - the OS preference: window.matchMedia("(prefers-color-scheme: dark)").matches
 *  - the defaults: mode "light", skin SKIN_COLORS[0]
 */
function getInitialTheme(): ThemeState {
  const defaultSkin: string = SKINS[0].base;

  // 1. Saved choice wins. Storage access can throw (private mode) and the value can be corrupt JSON.
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const saved = JSON.parse(raw) as Partial<ThemeState>;
      if (saved.mode === "light" || saved.mode === "dark") {
        const skin = (SKIN_COLORS as string[]).includes(saved.skin ?? "") ? saved.skin! : defaultSkin;
        return { mode: saved.mode, skin };
      }
    }
  } catch {
    // fall through to OS preference
  }

  // 2. Nothing valid saved: the OS knows light/dark, not the accent color.
  const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
  return { mode: prefersDark ? "dark" : "light", skin: defaultSkin };
}

export default function useTheme() {
  const [theme, setTheme] = useState<ThemeState>(getInitialTheme);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme.mode === "dark");
    const skin = SKINS.find((s) => s.base === theme.skin) ?? SKINS[0];
    root.style.setProperty("--skin-color", skin.base);
    root.style.setProperty("--skin-text", skin[theme.mode]);
    root.style.setProperty("--skin-fill", skin.fill);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(theme));
    } catch {
      // storage unavailable: theme still works for this visit
    }
  }, [theme]);

  return {
    theme,
    toggleMode: () => setTheme((t) => ({ ...t, mode: t.mode === "dark" ? "light" : "dark" })),
    setSkin: (skin: string) => setTheme((t) => ({ ...t, skin })),
  };
}
