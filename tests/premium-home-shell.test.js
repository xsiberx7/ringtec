import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { renderCalculationDashboardScreen } from "../src/ui/calculation-dashboard-screen.js";

test("home contains no duplicate calculation shortcuts or decorative feature cards", () => {
  const app = { innerHTML: "", querySelector: () => null, querySelectorAll: () => [] };
  renderCalculationDashboardScreen(app, () => {});
  assert.match(app.innerHTML, /RINGTEX TEKSTİL HESAPLAMA ARACI/);
  assert.match(app.innerHTML, /ORTALAMA AYARLANMIŞ KOPS ÇAPI/);
  assert.match(app.innerHTML, /DEVİR EĞRİSİ ORTALAMASI/);
  assert.match(app.innerHTML, /ORTALAMA İĞ DEVRİ/);
  assert.doesNotMatch(app.innerHTML, /data-dashboard-feature|data-dashboard-card|data-open-panel/);
});

test("home does not register shortcut callbacks for calculation modules", () => {
  let querySelectorAllCalls = 0;
  const app = {
    innerHTML: "",
    querySelector: () => null,
    querySelectorAll: () => { querySelectorAllCalls += 1; return []; }
  };
  renderCalculationDashboardScreen(app, () => {});
  assert.equal(querySelectorAllCalls, 0);
});

test("mobile app shell reports module boot failures instead of leaving a blank screen", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  assert.ok(html.includes('import("./src/main.js")'));
  assert.match(html, /\.catch\(error\s*=>/);
  assert.match(html, /Hesaplama modülleri hazırlanıyor/);
  assert.match(html, /Teknik hata:/);
});

test("offline cache is versioned and includes the new local hero illustration", async () => {
  const sw = await readFile(new URL("../service-worker.js", import.meta.url), "utf8");
  assert.ok(Number(sw.match(/ringtex-offline-v(\d+)/)?.[1])>=21);
  assert.match(sw, /\.\/assets\/ringtex-hero\.svg/);
});
