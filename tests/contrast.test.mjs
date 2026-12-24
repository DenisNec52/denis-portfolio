import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PALETTES } from "../src/data/palettes.ts";
import { contrast } from "../src/lib/color.ts";
import { DEFAULTS, parseSettings, themeVars } from "../src/lib/theme.ts";

const BACKGROUNDS = ["--bg-main", "--bg-card", "--bg-soft"];

function checkReadable(vars, label) {
  for (const bg of BACKGROUNDS) {
    for (const text of ["--text-main", "--text-soft", "--skin-text"]) {
      const r = contrast(vars[text], vars[bg]);
      assert.ok(r >= 4.5, `${label}: ${text} su ${bg} = ${r.toFixed(2)}`);
    }
    assert.ok(contrast(vars["--skin-color"], vars[bg]) >= 3, `${label}: decorazioni su ${bg}`);
  }
  assert.ok(contrast("#ffffff", vars["--skin-fill"]) >= 4.5, `${label}: bianco sui pulsanti`);
}

test("il calcolo del contrasto dà i valori noti", () => {
  assert.equal(contrast("#000000", "#ffffff"), 21);
  assert.equal(contrast("#767676", "#ffffff").toFixed(2), "4.54");
});

for (const palette of PALETTES) {
  test(`palette ${palette.name}: testo leggibile in chiaro e scuro`, () => {
    for (const mode of ["light", "dark"]) checkReadable(themeVars(palette, mode), mode);
  });

  test(`palette ${palette.name}: leggibile con qualsiasi accento personalizzato`, () => {
    const steps = ["00", "33", "66", "99", "cc", "ff"];
    for (const r of steps) for (const g of steps) for (const b of steps) {
      for (const mode of ["light", "dark"]) checkReadable(themeVars(palette, mode, `#${r}${g}${b}`), `${mode} #${r}${g}${b}`);
    }
  });
}

test("i valori predefiniti nel CSS sono quelli della prima palette", () => {
  const css = readFileSync(new URL("../src/index.css", import.meta.url), "utf8");
  for (const [mode, selector] of [["light", ":root {"], ["dark", ":root.dark {"]]) {
    const start = css.indexOf(selector);
    const block = css.slice(start, css.indexOf("}", start));
    for (const [name, value] of Object.entries(themeVars(PALETTES[0], mode))) {
      assert.ok(block.includes(`${name}: ${value};`), `${selector} ${name} dovrebbe essere ${value}`);
    }
  }
});

test("le scelte salvate col vecchio formato restano valide", () => {
  assert.deepEqual(parseSettings('{"mode":"dark","skin":"#37b182"}'), { ...DEFAULTS, mode: "dark", accent: "#37b182" });
  // Il rosso era il predefinito e veniva salvato da solo: non è una scelta
  assert.deepEqual(parseSettings('{"mode":"light","skin":"#ec1839"}'), { ...DEFAULTS, mode: "light" });
});

test("dati salvati mancanti o rovinati: valori predefiniti", () => {
  for (const raw of [null, "", "{", "null", "3", '{"mode":"x","palette":"y","accent":"red","textSize":9}']) {
    assert.deepEqual(parseSettings(raw), DEFAULTS);
  }
});
