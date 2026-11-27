import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { renderCalculationDashboardScreen, filterDashboardModules } from "../src/ui/calculation-dashboard-screen.js";

test("dashboard exposes only ring-spinning calculation groups", async () => {
  const source = await readFile(new URL("../src/ui/calculation-dashboard-screen.js", import.meta.url), "utf8");
  assert.match(source, /Hesaplama merkezi/);
  assert.match(source, /RINGTEX · RIETER RING/);
  assert.doesNotMatch(source, /Soru merkezi|yapay zekâ|sohbet/i);
  assert.match(source, /data-open-panel/);
});

test("dashboard renders grouped calculation navigation", () => {
  const app = { innerHTML: "", querySelector: () => null, querySelectorAll: () => [] };
  renderCalculationDashboardScreen(app, () => {});
  assert.match(app.innerHTML, /Temel iplik hesapları/);
  assert.match(app.innerHTML, /Ring proses mühendisliği/);
  assert.match(app.innerHTML, /KOPS hesaplama merkezi/);
  assert.match(app.innerHTML, /Çevrimdışı kullanım/);
  assert.match(app.innerHTML, /dashboard-search-input/);
  assert.match(app.innerHTML, /data-dashboard-empty/);
});

test("dashboard search ignores Turkish diacritics and filters cards and empty groups", () => {
  const card = (search) => ({ dataset: { search }, hidden: false });
  const visibleDraft = card("Çekim ve silindirler");
  const hiddenTwist = card("Büküm hesapları");
  const empty = { hidden: false };
  const count = { textContent: "" };
  const groupA = {
    hidden: false,
    querySelectorAll: () => [visibleDraft]
  };
  const groupB = {
    hidden: false,
    querySelectorAll: () => [hiddenTwist]
  };
  const mode = {
    hidden: false,
    querySelectorAll: () => [visibleDraft, hiddenTwist]
  };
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


test("featured dashboard actions open their intended screens and catalog", () => {
  const opened = [];
  const scrolled = [];
  const listeners = new Map();
  const makeButton = dataset => ({
    dataset,
    addEventListener(type, callback) { listeners.set(dataset.dashboardFeature || dataset.openPanel, callback); }
  });
  const cards = [makeButton({ openPanel: "count" }), makeButton({ openPanel: "twist" })];
  const features = [
    makeButton({ dashboardFeature: "catalog" }),
    makeButton({ dashboardFeature: "count" }),
    makeButton({ dashboardFeature: "twist" })
  ];
  const searchInput = { addEventListener() {}, value: "" };
  const catalog = { scrollIntoView(options) { scrolled.push(options); } };
  const app = {
    innerHTML: "",
    querySelector(selector) {
      if (selector === "#dashboard-search-input") return searchInput;
      if (selector === "#all-calculations") return catalog;
      return null;
    },
    querySelectorAll(selector) {
      if (selector === "[data-open-panel]") return cards;
      if (selector === "[data-dashboard-feature]") return features;
      return [];
    }
  };

  renderCalculationDashboardScreen(app, panel => opened.push(panel));
  listeners.get("count")();
  listeners.get("twist")();
  listeners.get("catalog")();
  assert.deepEqual(opened, ["count", "twist"]);
  assert.deepEqual(scrolled, [{ behavior: "smooth", block: "start" }]);
  assert.match(app.innerHTML, /data-dashboard-feature="count"/);
  assert.match(app.innerHTML, /data-dashboard-feature="twist"/);
});
