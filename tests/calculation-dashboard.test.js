import test from "node:test";
import assert from "node:assert/strict";
import { renderCalculationDashboardScreen, filterDashboardModules } from "../src/ui/calculation-dashboard-screen.js";

test("dashboard keeps the RINGTEX ring-spinning scope and compact vivid card layout", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../src/ui/calculation-dashboard-screen.js", import.meta.url), "utf8");
  const css = await readFile(new URL("../src/styles.css", import.meta.url), "utf8");
  assert.match(source, /Hesaplama Merkezi/);
  assert.match(source, /RINGTEX TEKSTİL HESAPLAMA ARACI/);
  assert.doesNotMatch(source, /Soru merkezi|yapay zekâ|sohbet/i);
  assert.match(source, /data-open-panel/);
  assert.match(source, /dashboard-icon/);
  assert.match(css, /grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
  assert.match(css, /\.tone-blue/);
  assert.match(css, /\.tone-violet/);
});

test("dashboard renders every calculation module as a compact colored card", () => {
  const app = { innerHTML: "", querySelector: () => null, querySelectorAll: () => [] };
  renderCalculationDashboardScreen(app, () => {});
  assert.match(app.innerHTML, /Temel iplik hesapları/);
  assert.match(app.innerHTML, /Ring iplik eğirme süreç mühendisliği/);
  assert.match(app.innerHTML, /KOPS hesaplama merkezi/);
  assert.match(app.innerHTML, /Çevrimdışı/);
  assert.match(app.innerHTML, /AYARLANMIŞ KOPS/);
  assert.match(app.innerHTML, /data-live-summary="curveAveragePercent"/);
  assert.match(app.innerHTML, /data-live-summary="averageSpindleRpm"/);
  assert.match(app.innerHTML, /Henüz hesaplanmadı/);
  assert.match(app.innerHTML, /tone-blue/);
  assert.match(app.innerHTML, /tone-green/);
  assert.match(app.innerHTML, /Makineye özel hesaplamalar/);
});

test("dashboard search ignores Turkish diacritics and filters cards and empty groups", () => {
  const card = search => ({ dataset: { search }, hidden: false });
  const visibleDraft = card("Çekim ve silindirler");
  const hiddenTwist = card("Büküm hesapları");
  const empty = { hidden: false };
  const count = { textContent: "" };
  const groupA = { hidden: false, querySelectorAll: () => [visibleDraft] };
  const groupB = { hidden: false, querySelectorAll: () => [hiddenTwist] };
  const mode = { hidden: false, querySelectorAll: () => [visibleDraft, hiddenTwist] };
  const root = {
    querySelectorAll(selector) {
      if (selector === "[data-dashboard-card]") return [visibleDraft, hiddenTwist];
      if (selector === "[data-dashboard-group]") return [groupA, groupB];
      if (selector === "[data-calculation-mode]") return [mode];
      return [];
    },
    querySelector(selector) {
      if (selector === "[data-dashboard-empty]") return empty;
      if (selector === "[data-dashboard-count]") return count;
      return null;
    }
  };
  assert.equal(filterDashboardModules(root, "cekim"), 1);
  assert.equal(visibleDraft.hidden, false);
  assert.equal(hiddenTwist.hidden, true);
  assert.equal(groupA.hidden, false);
  assert.equal(groupB.hidden, true);
  assert.equal(mode.hidden, false);
  assert.equal(empty.hidden, true);
  assert.equal(count.textContent, "1 hesaplama bulundu");
  assert.equal(filterDashboardModules(root, "eşleşmeyen"), 0);
  assert.equal(empty.hidden, false);
  assert.equal(mode.hidden, true);
});

test("dashboard search clears filters when the query is empty", () => {
  const card = { dataset: { search: "Büküm" }, hidden: true };
  const group = { hidden: true, querySelectorAll: () => [card] };
  const mode = { hidden: true, querySelectorAll: () => [card] };
  const empty = { hidden: false };
  const count = { textContent: "" };
  const root = {
    querySelectorAll(selector) {
      if (selector === "[data-dashboard-card]") return [card];
      if (selector === "[data-dashboard-group]") return [group];
      if (selector === "[data-calculation-mode]") return [mode];
      return [];
    },
    querySelector(selector) {
      if (selector === "[data-dashboard-empty]") return empty;
      if (selector === "[data-dashboard-count]") return count;
      return null;
    }
  };
  assert.equal(filterDashboardModules(root, ""), 1);
  assert.equal(card.hidden, false);
  assert.equal(group.hidden, false);
  assert.equal(mode.hidden, false);
  assert.equal(empty.hidden, true);
  assert.equal(count.textContent, "1 hesaplama");
});

test("every calculation card opens its matching calculation panel", () => {
  const opened = [];
  const listeners = [];
  const buttons = [{ dataset: { openPanel: "count" } }, { dataset: { openPanel: "twist" } }];
  buttons.forEach(button => { button.addEventListener = (type, callback) => listeners.push(callback); });
  const app = {
    innerHTML: "",
    querySelector: () => ({ addEventListener() {} }),
    querySelectorAll: selector => selector === "[data-open-panel]" ? buttons : []
  };
  renderCalculationDashboardScreen(app, panel => opened.push(panel));
  listeners[0]();
  listeners[1]();
  assert.deepEqual(opened, ["count", "twist"]);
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
