import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { renderCalculationDashboardScreen } from "../src/ui/calculation-dashboard-screen.js";

function createDashboardApp() {
  const node = () => ({ innerHTML: "", textContent: "", hidden: false, value: "", addEventListener() {} });
  const nodes = new Map([
    ["#calculation-search", node()],
    ["#general-calculation-groups", node()],
    ["#machine-calculation-groups", node()],
    ["#calculation-search-status", node()],
    ["#calculation-search-empty", node()],
    [".machine-calculation-mode", node()],
    ['[aria-labelledby="general-calculations-title"]', node()]
  ]);
  return {
    innerHTML: "",
    querySelector(selector) { return nodes.get(selector); },
    querySelectorAll() { return []; }
  };
}

test("dashboard exposes only ring-spinning calculation groups", async () => {
  const source = await readFile(new URL("../src/ui/calculation-dashboard-screen.js", import.meta.url), "utf8");
  assert.match(source, /Hesaplama merkezi/);
  assert.match(source, /RINGTEX · RIETER RING/);
  assert.doesNotMatch(source, /Soru merkezi|yapay zekâ|sohbet/i);
  assert.match(source, /data-open-panel/);
});

test("dashboard renders grouped calculation navigation", () => {
  const app = createDashboardApp();
  renderCalculationDashboardScreen(app, () => {});
  assert.match(app.innerHTML, /Temel iplik hesapları/);
  assert.match(app.innerHTML, /Çekim ve silindirler/);
  assert.match(app.innerHTML, /KOPS hesaplama merkezi/);
  assert.match(app.innerHTML, /Çevrimdışı kullanım/);
});
