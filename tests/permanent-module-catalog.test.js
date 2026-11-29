import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PERMANENT_CALCULATION_MODULES, renderPermanentModuleNavigation } from "../src/app/module-catalog.js";
import { renderCalculationDashboardScreen } from "../src/ui/calculation-dashboard-screen.js";

test("permanent module catalog has unique stable IDs and preserves fitil and elastan modules", () => {
  const ids = PERMANENT_CALCULATION_MODULES.map(module => module.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ["roving-runtime", "roving-calculations", "elastane", "elastane-advanced", "draft", "twist", "count", "quality", "ring-kinematics", "balloon", "kops-center", "integrated-roving-cop-simulation", "half-cop-yield", "target-production", "yarn-target", "time-loss"]) {
    assert.ok(ids.includes(id), `missing permanent module: ${id}`);
  }
});

test("general calculations do not require a machine and machine-specific calculations are explicitly classified", () => {
  const machineModules = PERMANENT_CALCULATION_MODULES.filter(module => module.mode === "machine");
  assert.deepEqual(machineModules.map(module => module.id), ["g37-machine-length", "g38-machine-length", "k48-machine-length", "k46-machine-reference"]);
  assert.ok(PERMANENT_CALCULATION_MODULES.filter(module => !["g37-machine-length", "g38-machine-length", "k48-machine-length", "k46-machine-reference"].includes(module.id)).every(module => module.mode === "general"));
});

test("home screen contains only the title and live summary, not duplicate calculation menus", () => {
  const app = { innerHTML: "", querySelectorAll: () => [] };
  renderCalculationDashboardScreen(app, () => {});
  assert.ok(app.innerHTML.includes("RINGTEX TEKSTİL HESAPLAMA ARACI"));
  assert.ok(app.innerHTML.includes("AYARLANMIŞ KOPS ÇAPI"));
  assert.ok(app.innerHTML.includes("DEVİR EĞRİSİ ORTALAMASI"));
  assert.ok(app.innerHTML.includes("ORTALAMA İĞ DEVRİ"));
  assert.doesNotMatch(app.innerHTML, /data-open-panel|data-dashboard-card|primary-feature|dashboard-grid|Genel hesaplamalar|Makineye özel hesaplamalar/);
});

test("every catalog module appears exactly once in the grouped primary navigation", () => {
  const makeElement = () => ({
    children: [], dataset: {}, className: "", hidden: false, attributes: {},
    classList: { toggle() {}, add() {} },
    setAttribute(name, value) { this.attributes[name] = value; },
    addEventListener() {},
    append(...nodes) { this.children.push(...nodes); }
  });
  const nav = { children: [], replaceChildren() { this.children = []; }, append(...nodes) { this.children.push(...nodes); } };
  globalThis.document = { createElement: makeElement };
  try {
    renderPermanentModuleNavigation(nav);
    const descendants = node => [node, ...(node.children ?? []).flatMap(descendants)];
    const navButtons = nav.children.flatMap(descendants).filter(node => node.dataset?.panel);
    const moduleIds = navButtons.map(node => node.dataset.panel).filter(id => id !== "home" && id !== "about");
    assert.equal(new Set(moduleIds).size, moduleIds.length, "duplicate calculation menu found");
    assert.deepEqual([...moduleIds].sort(), PERMANENT_CALCULATION_MODULES.map(module => module.id).sort());
    for (const module of PERMANENT_CALCULATION_MODULES) {
      const button = navButtons.find(node => node.dataset.panel === module.id);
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
