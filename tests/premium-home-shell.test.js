import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { renderCalculationDashboardScreen } from "../src/ui/calculation-dashboard-screen.js";

test("home screen stays minimal and leaves calculation access to the single accordion menu", () => {
  const app = { innerHTML: "" };
  renderCalculationDashboardScreen(app);
  assert.match(app.innerHTML, /RINGTEX TEKSTİL HESAPLAMA ARACI/);
  assert.match(app.innerHTML, /ÇEVRİMDIŞI/);
  assert.match(app.innerHTML, /Her hesaplama menüde yalnızca bir kez bulunur/);
  assert.doesNotMatch(app.innerHTML, /data-dashboard-feature|data-open-panel|dashboard-search-input/);
});

test("module navigation uses bottom home and back controls without duplicate dashboard shortcuts", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  assert.match(html, /data-bottom-home/);
  assert.match(html, /data-bottom-back/);
  assert.doesNotMatch(html, /data-dashboard-feature|dashboard-search-input/);
});

test("mobile app shell reports module boot failures instead of leaving a blank screen", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  assert.ok(html.includes('import("./src/main.js")'));
  assert.match(html, /\.catch\(error\s*=>/);
  assert.match(html, /Hesaplama modülleri hazırlanıyor/);
  assert.match(html, /Teknik hata:/);
});

test("offline cache is versioned and includes the local hero illustration", async () => {
  const sw = await readFile(new URL("../service-worker.js", import.meta.url), "utf8");
  assert.ok(Number(sw.match(/ringtex-offline-v(\\d+)/)?.[1])>=21);
  assert.match(sw, /\.\/assets\/ringtex-hero\.svg/);
});
