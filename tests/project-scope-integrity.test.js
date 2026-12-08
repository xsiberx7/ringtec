import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PERMANENT_CALCULATION_MODULES } from "../src/app/module-catalog.js";

test("retired question center is not an active RINGTEX feature", async () => {
  const main = await readFile(new URL("../src/main.js", import.meta.url), "utf8");
  const dashboard = await readFile(new URL("../src/ui/calculation-dashboard-screen.js", import.meta.url), "utf8");
  const ids = PERMANENT_CALCULATION_MODULES.map(module => module.id);
  assert.ok(!ids.some(id => /question|qa|academy|knowledge/i.test(id)));
  assert.doesNotMatch(main, /Soru Merkezi|Soru-Cevap|AI öğretmeni|sohbet/i);
  assert.doesNotMatch(dashboard, /Soru Merkezi|Soru-Cevap|AI öğretmeni|sohbet/i);
});

test("the five requested calculation groups and Kopça/ Klips modules are removed while Elastan remains", async () => {
  const catalog = await readFile(new URL("../src/app/module-catalog.js", import.meta.url), "utf8");
  const main = await readFile(new URL("../src/main.js", import.meta.url), "utf8");
  const removedTitles = ["BÜKÜM VE DİĞER HESAPLAR","KOPS VE SARIM","FİTİL VE ÇEKİM","İPLİK NUMARASI","DEVİR VE ÜRETİM"];
  for (const title of removedTitles) assert.ok(!catalog.includes(title), `removed menu group remains: ${title}`);
  for (const id of ["elastane","elastane-advanced","likra-stock-production"]) {
    assert.ok(catalog.includes(`id: "${id}"`));
    assert.ok(main.includes(`b.dataset.panel==="${id}"`));
  }
  for (const id of ["bracker-traveller","clip-simulator"]) {\n    assert.ok(!catalog.includes(`id: "${id}"`));\n    assert.ok(!main.includes(`b.dataset.panel==="${id}"`));\n  }\n  assert.doesNotMatch(main, /renderRovingCalculationsScreen|renderSpindleCurveEditorScreen|renderKopsCenterScreen|renderTwistScreen/);
});

test("machine references remain separate from removed calculation groups", () => {
  const ids = new Set(PERMANENT_CALCULATION_MODULES.map(module => module.id));
  for (const id of ["g37-machine-length","g38-machine-length","k48-machine-length","k46-machine-reference"]) {
    assert.ok(ids.has(id), `machine reference unexpectedly removed: ${id}`);
  }
});
