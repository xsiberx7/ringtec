import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { renderCalculationDashboardScreen } from "../src/ui/calculation-dashboard-screen.js";

test("premium home presents the three primary working entry points", () => {
  const app = { innerHTML: "", querySelector: () => null, querySelectorAll: () => [] };
  renderCalculationDashboardScreen(app, () => {});
  assert.match(app.innerHTML, /data-dashboard-feature="catalog"/);
  assert.match(app.innerHTML, /data-dashboard-feature="count"/);
  assert.match(app.innerHTML, /data-dashboard-feature="twist"/);
  assert.match(app.innerHTML, /Numara Dönüşümü/);
  assert.match(app.innerHTML, /Büküm Hesabı/);
  assert.match(app.innerHTML, /Teknik Bilgi/);
  assert.match(app.innerHTML, /Teknik hesaplama kataloğu/);
});

test("featured cards route to the catalogue, count and twist screens", () => {
  const opened = [];
  let scrolled = false;
  const feature = action => ({
    dataset: { dashboardFeature: action },
    addEventListener(type, callback) { this.callback = callback; }
  });
  const features = [feature("catalog"), feature("count"), feature("twist")];
  const app = {
    innerHTML: "",
    querySelector(selector) {
      if (selector === "#dashboard-search-input") return null;
      if (selector === "#all-calculations") return { scrollIntoView() { scrolled = true; } };
      return null;
    },
    querySelectorAll(selector) {
      if (selector === "[data-dashboard-card]") return [];
      if (selector === "[data-dashboard-feature]") return features;
      if (selector === "[data-open-panel]") return [];
      return [];
    }
  };
  renderCalculationDashboardScreen(app, name => opened.push(name));
  features.forEach(item => item.callback());
  assert.equal(scrolled, true);
  assert.deepEqual(opened, ["count", "twist"]);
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