import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PERMANENT_CALCULATION_MODULES, renderPermanentModuleNavigation } from "../src/app/module-catalog.js";

test("permanent module catalog has unique stable IDs and preserves fitil, elastan and integrated production modules", () => {
  const ids = PERMANENT_CALCULATION_MODULES.map(module => module.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ["roving-runtime", "roving-calculations", "elastane", "elastane-advanced", "draft", "twist", "count", "quality", "ring-kinematics", "balloon", "kops-center", "integrated-roving-cop-simulation", "half-cop-yield", "target-production", "yarn-target", "time-loss", "spindle-curve", "core-yarn-count", "bracker-traveller"]) {
    assert.ok(ids.includes(id), `missing permanent module: ${id}`);
  }
});

test("general calculations do not require a machine and machine-specific calculations are explicitly classified", () => {
  const machineModules = PERMANENT_CALCULATION_MODULES.filter(module => module.mode === "machine");
  assert.deepEqual(machineModules.map(module => module.id), ["g37-machine-length", "g38-machine-length", "k48-machine-length", "k46-machine-reference"]);
  assert.ok(PERMANENT_CALCULATION_MODULES.filter(module => module.mode !== "machine").every(module => module.mode === "general"));
});

test("every permanent module appears exactly once in the grouped accordion menu", () => {
  const makeElement = () => ({
    children: [], dataset: {}, className: "", hidden: false, attributes: {},
    classList: { toggle() {}, add() {}, remove() {} },
    setAttribute(name, value) { this.attributes[name] = value; },
    getAttribute(name) { return this.attributes[name]; },
    addEventListener() {},
    append(...nodes) { this.children.push(...nodes); },
    querySelectorAll() { return []; }
  });
  const nav = { children: [], replaceChildren() { this.children = []; }, append(...nodes) { this.children.push(...nodes); }, querySelectorAll() { return []; } };
  globalThis.document = { createElement: makeElement };
  try {
    renderPermanentModuleNavigation(nav);
    const descendants = node => [node, ...(node.children ?? []).flatMap(descendants)];
    const allNodes = nav.children.flatMap(descendants);
    const buttons = allNodes.filter(node => node.dataset?.panel);
    const moduleIds = buttons.map(node => node.dataset.panel).filter(id => id !== "home" && id !== "about");
    assert.deepEqual([...moduleIds].sort(), PERMANENT_CALCULATION_MODULES.map(module => module.id).sort());
    assert.equal(moduleIds.length, new Set(moduleIds).size);
    assert.equal(buttons.at(-1).dataset.panel, "about");
    assert.ok(nav.children.some(node => node.className === "menu-category"));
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
