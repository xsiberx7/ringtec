import test from "node:test";
import assert from "node:assert/strict";
import { renderCalculationDashboardScreen } from "../src/ui/calculation-dashboard-screen.js";

test("dashboard keeps the RINGTEX offline ring-spinning identity and readable summary", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../src/ui/calculation-dashboard-screen.js", import.meta.url), "utf8");
  assert.match(source, /RINGTEX TEKSTİL HESAPLAMA ARACI/);
  assert.match(source, /Çevrimdışı tekstil hesaplamaları/);
  assert.doesNotMatch(source, /Soru merkezi|yapay zekâ|sohbet/i);
});

test("home shows only the title and three live calculation summaries", () => {
  const app = { innerHTML: "", querySelector: () => null, querySelectorAll: () => [] };
  renderCalculationDashboardScreen(app, () => {});
  assert.match(app.innerHTML, /RINGTEX TEKSTİL HESAPLAMA ARACI/);
  assert.match(app.innerHTML, /ORTALAMA AYARLANMIŞ KOPS ÇAPI/);
  assert.match(app.innerHTML, /DEVİR EĞRİSİ ORTALAMASI/);
  assert.match(app.innerHTML, /ORTALAMA İĞ DEVRİ/);
  assert.match(app.innerHTML, /Henüz hesaplanmadı/);
  assert.doesNotMatch(app.innerHTML, /data-open-panel|data-dashboard-card|data-dashboard-feature|dashboard-search-input|data-dashboard-search/i);
  assert.doesNotMatch(app.innerHTML, /Temel iplik hesapları|Makineye özel hesaplamalar/);
});

test("live summary values are formatted with Turkish number formatting", () => {
  const app = { innerHTML: "" };
  renderCalculationDashboardScreen(app, () => {}, {
    adjustedKops: 42.5,
    curveAveragePercent: 96.25,
    averageSpindleRpm: 18400
  });
  assert.match(app.innerHTML, /42,5 mm/);
  assert.match(app.innerHTML, /96,25 %/);
  assert.match(app.innerHTML, /18\.400/);
});

test("technical explanations use Turkish wording instead of English final and doffing terms", async () => {
  const { readFile } = await import("node:fs/promises");
  const coreYarn = await readFile(new URL("../src/ui/core-yarn-count-screen.js", import.meta.url), "utf8");
  const ringProcess = await readFile(new URL("../src/ui/ring-process-engineering-screen.js", import.meta.url), "utf8");
  const catalog = await readFile(new URL("../src/app/module-catalog.js", import.meta.url), "utf8");
  assert.doesNotMatch(coreYarn, /(?:Final|final) elastan(?: yüzdesi| oranı| inceliği| çıkış| tex)/);
  assert.doesNotMatch(ringProcess, /(?:Final|final) (?:tex|elastan)|doffing|Stage 202/);
  assert.match(catalog, /Ring iplik eğirme süreç mühendisliği/);
  assert.match(catalog, /Elastan \/ Likra/);
});
