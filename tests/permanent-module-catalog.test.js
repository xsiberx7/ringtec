import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PERMANENT_CALCULATION_MODULES, renderPermanentModuleNavigation } from "../src/app/module-catalog.js";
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

test("permanent module catalog has unique stable IDs and preserves fitil and elastan modules", () => {
  const ids = PERMANENT_CALCULATION_MODULES.map(module => module.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ["roving-runtime", "roving-calculations", "elastane", "elastane-advanced", "draft", "twist", "count", "quality", "ring-kinematics", "balloon", "kops-center", "half-cop-yield", "target-production", "yarn-target", "time-loss"]) {
    assert.ok(ids.includes(id), `missing permanent module: ${id}`);
  }
});

test("general calculations do not require a machine and machine-specific calculations are explicitly classified", () => {
  const machineModules = PERMANENT_CALCULATION_MODULES.filter(module => module.mode === "machine");
  assert.deepEqual(machineModules.map(module => module.id), ["g37-machine-length", "g38-machine-length", "k46-machine-configuration", "k48-machine-length"]);
  assert.ok(PERMANENT_CALCULATION_MODULES.filter(module => !["g37-machine-length", "g38-machine-length", "k46-machine-configuration", "k48-machine-length"].includes(module.id)).every(module => module.mode === "general"));
});

test("every catalog module is rendered in dashboard and primary navigation", async () => {
  const app = createDashboardApp();
  renderCalculationDashboardScreen(app, () => {});
  assert.ok(app.innerHTML.includes("Genel hesaplamalar"));
  assert.ok(app.innerHTML.includes("Makineye özel hesaplamalar"));
  assert.ok(app.innerHTML.includes("MAKİNE SEÇİMİ GEREKMEZ"));
  const nav = { children: [], replaceChildren() { this.children = []; }, append(node) { this.children.push(node); } };
  globalThis.document = { createElement: () => ({ dataset: {}, setAttribute() {}, }) };
  try {
    renderPermanentModuleNavigation(nav);
    const navIds = nav.children.slice(1).map(node => node.dataset.panel);
    assert.deepEqual(navIds, PERMANENT_CALCULATION_MODULES.map(module => module.id));
    for (const module of PERMANENT_CALCULATION_MODULES) {
      assert.ok(app.innerHTML.includes(`data-open-panel="${module.id}"`), `dashboard missing ${module.id}`);
      const button = nav.children.find(node => node.dataset.panel === module.id);
      assert.equal(button.dataset.calculationMode, module.mode);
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
