import { useEffect, useState } from "react";
import { PALETTES } from "../data/palettes";
import { DEFAULTS, FONT_SIZE, parseSettings, themeVars, type ThemeSettings } from "../lib/theme";

const STORAGE_KEY = "portfolio-theme";
// Variabili già calcolate, lette da public/theme-init.js prima del primo disegno della pagina
const VARS_KEY = "portfolio-theme-vars";

const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");

function load(): ThemeSettings {
  try {
    return parseSettings(localStorage.getItem(STORAGE_KEY));
  } catch {
    return DEFAULTS; // memoria del browser bloccata
  }
}

function save(settings: ThemeSettings, vars: object) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    localStorage.setItem(VARS_KEY, JSON.stringify(vars));
  } catch {
    // memoria non disponibile: le scelte valgono solo per questa visita
  }
}

export default function useTheme() {
  const [settings, setSettings] = useState<ThemeSettings>(load);
  const [systemDark, setSystemDark] = useState(darkQuery.matches);

  useEffect(() => {
    const onChange = () => setSystemDark(darkQuery.matches);
    darkQuery.addEventListener("change", onChange);
    return () => darkQuery.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const palette = PALETTES.find((p) => p.id === settings.palette) ?? PALETTES[0];
    const vars = {
      light: themeVars(palette, "light", settings.accent),
      dark: themeVars(palette, "dark", settings.accent),
      fontSize: FONT_SIZE[settings.textSize],
    };
    const dark = settings.mode === "auto" ? systemDark : settings.mode === "dark";
    const root = document.documentElement;
    root.classList.toggle("dark", dark);
    root.classList.toggle("reduce-motion", settings.reduceMotion);
    root.style.fontSize = vars.fontSize;
    for (const [name, value] of Object.entries(vars[dark ? "dark" : "light"])) root.style.setProperty(name, value);
    save(settings, vars);
  }, [settings, systemDark]);

  return {
    settings,
    update: (change: Partial<ThemeSettings>) => setSettings((s) => ({ ...s, ...change })),
    reset: () => setSettings(DEFAULTS),
  };
}
