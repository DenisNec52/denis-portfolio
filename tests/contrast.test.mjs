import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SKINS } from "../src/data/skins.ts";

const css = readFileSync(new URL("../src/index.css", import.meta.url), "utf8");
const block = (selector) => css.slice(css.indexOf(selector), css.indexOf("}", css.indexOf(selector)));
const value = (selector, name) => block(selector).match(new RegExp(`--${name}: (#[0-9a-f]{6})`))[1];

const lum = (hex) => {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);

for (const skin of SKINS) {
  test(`colore ${skin.base}: testo leggibile in chiaro, scuro e sui pulsanti`, () => {
    for (const [mode, selector] of [["light", ":root {"], ["dark", ":root.dark {"]]) {
      for (const name of ["bg-main", "bg-card"]) {
        const r = ratio(skin[mode], value(selector, name));
        assert.ok(r >= 4.5, `${mode} su ${name}: ${r.toFixed(2)}`);
      }
    }
    assert.ok(ratio("#ffffff", skin.fill) >= 4.5, `bianco su ${skin.fill}`);
  });
}

test("i valori predefiniti nel CSS sono quelli del primo colore", () => {
  assert.equal(value(":root {", "skin-text"), SKINS[0].light);
  assert.equal(value(":root.dark {", "skin-text"), SKINS[0].dark);
  assert.equal(value(":root {", "skin-fill"), SKINS[0].fill);
});
