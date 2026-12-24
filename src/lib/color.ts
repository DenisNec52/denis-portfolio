// Funzioni pure sui colori (#rrggbb), usate dal tema e dai test.
const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

export const isHex = (value: unknown): value is string => typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);

function luminance(hex: string) {
  const [r, g, b] = channels(hex)
    .map((v) => v / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Contrasto WCAG tra due colori, da 1 a 21. */
export function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

function mix(from: string, to: string, amount: number) {
  const target = channels(to);
  return `#${channels(from)
    .map((v, i) => Math.round(v + (target[i] - v) * amount).toString(16).padStart(2, "0"))
    .join("")}`;
}

/** Avvicina `color` a `towards` (bianco o nero) solo quanto serve per il contrasto minimo su tutti gli sfondi. */
export function readable(color: string, backgrounds: string[], towards: string, min = 4.5) {
  for (let step = 0; step <= 50; step++) {
    const candidate = mix(color, towards, step / 50);
    if (backgrounds.every((bg) => contrast(candidate, bg) >= min)) return candidate;
  }
  return towards;
}
