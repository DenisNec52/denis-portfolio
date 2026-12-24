// I cinque colori del tema. `base` decora (bordi, punti, linee); le altre varianti sono scurite
// o schiarite quanto basta perché il testo piccolo abbia contrasto di almeno 4,5:1 (vedi tests/).
export const SKINS = [
  { base: "#ec1839", light: "#d71634", dark: "#f1526b", fill: "#e51737" },
  { base: "#fa5b0f", light: "#be450b", dark: "#fa5b0f", fill: "#cb4a0c" },
  { base: "#37b182", light: "#267a5a", dark: "#37b182", fill: "#298360" },
  { base: "#1854b4", light: "#1854b4", dark: "#628bcc", fill: "#1854b4" },
  { base: "#f021b2", light: "#c71b94", dark: "#f23cbb", fill: "#d61d9e" },
] as const;
// light / dark: colore del testo nei due temi. fill: sfondo dei pulsanti con testo bianco.
