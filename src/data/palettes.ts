// Le palette del sito. `accent` è il colore di partenza: le varianti per testo e pulsanti
// le calcola src/lib/theme.ts, così restano leggibili (vedi tests/).
export interface Tones {
  main: string;
  card: string;
  soft: string;
  line: string;
  text: string;
  textSoft: string;
  accent: string;
}

export interface Palette {
  id: string;
  name: string;
  light: Tones;
  dark: Tones;
}

// La prima è la predefinita: i suoi valori sono ripetuti in index.css (un test controlla che coincidano).
export const PALETTES: Palette[] = [
  {
    id: "blu",
    name: "Blu professionale",
    light: { main: "#f6f8fa", card: "#ffffff", soft: "#e9edf2", line: "#d5dce5", text: "#17202c", textSoft: "#4a5668", accent: "#1f4f8f" },
    dark: { main: "#10151c", card: "#171e27", soft: "#242d39", line: "#313c4b", text: "#f0f3f7", textSoft: "#b2bdcb", accent: "#7eaee8" },
  },
  {
    id: "grafite",
    name: "Grafite",
    light: { main: "#f6f6f6", card: "#ffffff", soft: "#e9e9ea", line: "#d6d6d8", text: "#1b1c1e", textSoft: "#525459", accent: "#3d4148" },
    dark: { main: "#131314", card: "#1b1c1e", soft: "#292a2d", line: "#393b3f", text: "#f3f3f4", textSoft: "#b9bbbf", accent: "#c8cbd1" },
  },
  {
    id: "bosco",
    name: "Verde bosco",
    light: { main: "#f5f8f5", card: "#ffffff", soft: "#e6ede7", line: "#d0dbd2", text: "#18231c", textSoft: "#4a5a50", accent: "#2c6246" },
    dark: { main: "#101612", card: "#17201a", soft: "#243029", line: "#324138", text: "#eff4f0", textSoft: "#b1c0b6", accent: "#7fc09c" },
  },
  {
    id: "bordeaux",
    name: "Bordeaux",
    light: { main: "#f9f6f6", card: "#ffffff", soft: "#f0e8e9", line: "#e0d3d5", text: "#28191c", textSoft: "#63504f", accent: "#7f2439" },
    dark: { main: "#171112", card: "#20181a", soft: "#312527", line: "#433336", text: "#f6f0f1", textSoft: "#c7b8ba", accent: "#e394a4" },
  },
  {
    id: "sabbia",
    name: "Sabbia",
    light: { main: "#f8f4ec", card: "#fffdf9", soft: "#eee6d8", line: "#ddd1bd", text: "#2a231a", textSoft: "#61564a", accent: "#81521f" },
    dark: { main: "#17140f", card: "#201c16", soft: "#312b22", line: "#443c30", text: "#f6f1e8", textSoft: "#c6bba9", accent: "#dcae72" },
  },
];
