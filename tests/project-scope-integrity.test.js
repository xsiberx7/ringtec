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

test("Fitil and Elastan remain distinct permanent modules", () => {
  const ids = new Set(PERMANENT_CALCULATION_MODULES.map(module => module.id));
  for (const id of ["roving-runtime", "roving-calculations", "elastane", "elastane-advanced"]) {
    assert.ok(ids.has(id), `missing permanent module: ${id}`);
  }
});

test("unrecovered Filtre module is disclosed rather than replaced with invented calculations", async () => {
  const catalog = await readFile(new URL("../docs/RIETER-CALCULATION-CATALOG.md", import.meta.url), "utf8");
  const roadmap = await readFile(new URL("../docs/ROADMAP.md", import.meta.url), "utf8");
  assert.match(catalog, /Filtre modülü koruma denetimi/);
  assert.match(catalog, /işlev kodu bulunamamıştır/);
  assert.ok(roadmap.includes("Bu açık koruma/geri kazanım eksiği olarak kaydedilir"));
});

test("historical Stage 133 question-center records are marked superseded", async () => {
  const catalog = await readFile(new URL("../docs/RIETER-CALCULATION-CATALOG.md", import.meta.url), "utf8");
  const roadmap = await readFile(new URL("../docs/ROADMAP.md", import.meta.url), "utf8");
  assert.match(catalog, /Historical Stage 133.*superseded; not in current product/);
  assert.match(roadmap, /Historical Stage 133.*superseded; not in current product/);
});
