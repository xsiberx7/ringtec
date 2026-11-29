import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { renderCalculationDashboardScreen } from "../src/ui/calculation-dashboard-screen.js";

test("home screen keeps the RINGTEX identity and simple offline ring-spinning scope", async () => {
  const source = await readFile(new URL("../src/ui/calculation-dashboard-screen.js", import.meta.url), "utf8");
  const css = await readFile(new URL("../src/styles.css", import.meta.url), "utf8");
  assert.match(source, /RINGTEX TEKSTİL HESAPLAMA ARACI/);
  assert.match(source, /Çevrimdışı ring iplik hesaplama merkezi/);
  assert.doesNotMatch(source, /Soru merkezi|yapay zekâ|sohbet/i);
  assert.match(css, /\.menu-category-toggle/);
  assert.match(css, /\.menu-submodule/);
  assert.match(css, /\.tone-blue/);
  assert.match(css, /\.tone-violet/);
});

test("home screen does not duplicate calculation links or add a search field", () => {
  const app = { innerHTML: "" };
  renderCalculationDashboardScreen(app);
  assert.match(app.innerHTML, /RINGTEX TEKSTİL HESAPLAMA ARACI/);
  assert.match(app.innerHTML, /sol taraftaki açılır menü/);
  assert.doesNotMatch(app.innerHTML, /data-open-panel|dashboard-card|dashboard-search-input|data-dashboard-feature/);
});
