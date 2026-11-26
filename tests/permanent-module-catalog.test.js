import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PERMANENT_CALCULATION_MODULES, renderPermanentModuleNavigation } from "../src/app/module-catalog.js";
import { renderCalculationDashboardScreen } from "../src/ui/calculation-dashboard-screen.js";

test("permanent module catalog has unique stable IDs and preserves fitil and elastan modules", () => {
  const ids = PERMANENT_CALCULATION_MODULES.map(module => module.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ["roving-runtime", "roving-calculations", "elastane", "elastane-advanced", "draft", "twist", "count", "quality", "ring-kinematics", "balloon", "kops-center", "half-cop-yield", "target-production", "yarn-target"]) {
    assert.ok(ids.includes(id), `missing permanent module: ${id}`);
  }
});

test("every catalog module is rendered in dashboard and primary navigation", async () => {
  const app = { innerHTML: "", querySelectorAll: () => [] };
  renderCalculationDashboardScreen(app, () => {});
  const nav = { children: [], replaceChildren() { this.children = []; }, append(node) { this.children.push(node); } };
  globalThis.document = { createElement: () => ({ dataset: {}, setAttribute() {}, }) };
  try {
    renderPermanentModuleNavigation(nav);
    const navIds = nav.children.slice(1).map(node => node.dataset.panel);
    assert.deepEqual(navIds, PERMANENT_CALCULATION_MODULES.map(module => module.id));
    for (const module of PERMANENT_CALCULATION_MODULES) {
      assert.ok(app.innerHTML.includes(`data-open-panel="${module.id}"`), `dashboard missing ${module.id}`);
    }
  } finally {
    delete globalThis.document;
  }
});

test("main app routes every permanent module to an implemented screen", async () => {
  const source = await readFile(new URL("../src/main.js", import.meta.url), "utf8");
  for (const module of PERMANENT_CALCULATION_MODULES) {
    assert.ok(source.includes(`b.dataset.panel==="${module.id}"`), `missing route for ${module.id}`);
  }
});
