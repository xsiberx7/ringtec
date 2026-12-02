import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PERMANENT_CALCULATION_MODULES, renderPermanentModuleNavigation } from "../src/app/module-catalog.js";

const removedGroups = ["büküm ve diğer hesaplar", "kops ve sarım", "fitil ve çekim", "iplik numarası", "devir ve üretim"];
const removedIds = ["count","twist","yarn-target","draft","ring-process-engineering","ring-kinematics","g37-machine-length-old","balloon","roving-runtime","roving-calculations","target-production","time-loss","kops-center","half-cop-yield","core-yarn-count","quality","spindle-curve","integrated-roving-cop-simulation"];

test("remaining module catalogue has unique IDs and keeps Elastan, machine references, Kopça and the two added modules", () => {
  const ids = PERMANENT_CALCULATION_MODULES.map(module => module.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ["elastane","elastane-advanced","likra-stock-production","g37-machine-length","g38-machine-length","k48-machine-length","k46-machine-reference","bracker-traveller","clip-simulator","fitil-finish"]) {
    assert.ok(ids.includes(id), `missing retained module: ${id}`);
  }
  for (const id of removedIds) assert.ok(!ids.includes(id), `removed module still catalogued: ${id}`);
});

test("general calculations do not require a machine and machine-specific calculations are explicitly classified", () => {
  const machineModules = PERMANENT_CALCULATION_MODULES.filter(module => module.mode === "machine");
  assert.deepEqual(machineModules.map(module => module.id), ["g37-machine-length", "g38-machine-length", "k48-machine-length", "k46-machine-reference"]);
  assert.ok(PERMANENT_CALCULATION_MODULES.filter(module => module.mode !== "machine").every(module => module.mode === "general"));
});

test("every retained module appears exactly once in the vertical accordion menu", () => {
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
    assert.equal(nav.children.filter(node => node.className === "menu-category").length, 6);
    const labels = nav.children.filter(node => node.className === "menu-category").map(node => node.children[0].innerHTML);
    const groups = nav.children.filter(node => node.className === "menu-category");
    const clipGroup = groups.find(node => node.children[0].innerHTML.includes("KLİPS SİMÜLATÖRÜ"));
    const equipmentGroup = groups.find(node => node.children[0].innerHTML.includes("KOPÇA VE RİNG EKİPMANLARI"));
    assert.deepEqual(clipGroup.children[1].children.map(node => node.dataset.panel), ["clip-simulator"]);
    assert.deepEqual(equipmentGroup.children[1].children.map(node => node.dataset.panel), ["bracker-traveller"]);
    for (const group of removedGroups) assert.ok(!labels.some(label => label.toLocaleLowerCase("tr-TR").includes(group)));
  } finally {
    delete globalThis.document;
  }
});

test("main app routes every retained module to an implemented screen and has no retired module routes", async () => {
  const source = await readFile(new URL("../src/main.js", import.meta.url), "utf8");
  for (const module of PERMANENT_CALCULATION_MODULES) {
    assert.ok(source.includes(`b.dataset.panel==="${module.id}"`), `missing route for ${module.id}`);
  }
  for (const id of removedIds) assert.ok(!source.includes(`b.dataset.panel==="${id}"`), `retired route remains: ${id}`);
});
