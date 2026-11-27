import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRieterRingCalculationEngine } from "../src/core/rieter-ring-calculation-engine.js";
import { calculateRovingRuntime } from "../src/ui/roving-runtime-form.js";
import { calculateHalfCopFillYield } from "../src/ui/half-cop-yield-form.js";
import { calculateTargetProductionPlan } from "../src/ui/target-production-screen.js";

test("application document declares Turkish as its interface language", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  assert.match(html, /<html lang="tr">/);
});

test("Rieter installed machine calculators default to editable 1,824 spindles and 70 mm", async () => {
  const checks = [
    ["../src/main.js", /name="(?:machineSpindleCount|activeSpindleCount)"[^>]*value="\d+"/],
    ["../src/ui/ring-process-engineering-screen.js", /name="activeSpindleCount"[^>]*value="\d+"/],
    ["../src/ui/g38-machine-length-screen.js", /name="(?:spindleCount|spindleGaugeMm)"[^>]*(?:value="\d+"|selected)/],
    ["../src/ui/target-production-screen.js", /name="(?:machineSpindleCount|activeSpindleCount)"[^>]*value="\d+"/]
  ];
  for (const [path, assumedValuePattern] of checks) {
    const source = await readFile(new URL(path, import.meta.url), "utf8");
    assert.match(source, assumedValuePattern, path);
    assert.doesNotMatch(source, /(?:machineSpindleCount|activeSpindleCount|spindleCount)[^>]*(?:readonly|disabled)/i, path);
  }
  for (const path of ["../src/ui/g37-machine-length-screen.js", "../src/ui/g38-machine-length-screen.js", "../src/ui/k48-machine-length-screen.js"]) {
    const source = await readFile(new URL(path, import.meta.url), "utf8");
    assert.match(source, /name="spindleGaugeMm"[^>]*>[\\s\\S]*?<option value="70" selected/);
    assert.doesNotMatch(source, /name="spindleCount"[^>]*(?:readonly|disabled)/i);
  }
  for (const path of ["../src/ui/g37-machine-length-screen.js", "../src/ui/g38-machine-length-screen.js", "../src/ui/k48-machine-length-screen.js"]) {
    const source = await readFile(new URL(path, import.meta.url), "utf8");
    assert.match(source, /name="spindleGaugeMm"[^>]*>[\\s\\S]*?<option value="70" selected/);
    assert.doesNotMatch(source, /name="spindleCount"[^>]*(?:readonly|disabled)/i);
  }
  const unrelated = await readFile(new URL("../src/ui/half-cop-yield-screen.js", import.meta.url), "utf8");
  assert.doesNotMatch(unrelated, /value=["']1824["']/);
});

test("roving runtime requires entered machine and active spindle counts", () => {
  const engine = createRieterRingCalculationEngine();
  assert.throws(() => calculateRovingRuntime(engine, {
    rovingCount: "500", rovingUnit: "tex", yarnCount: "25", yarnUnit: "tex",
    grossBobbinGrams: "1250", cardboardTubeTareGrams: "80",
    spindleRpm: "18000", twistTpm: "800",
    machineSpindleCount: "", activeSpindleCount: "1800", remainingMode: "full"
  }), /Makine iğ sayısı/);
});

test("half-cop and target production calculations require explicit spindle inputs", () => {
  const engine = createRieterRingCalculationEngine();
  assert.throws(() => calculateHalfCopFillYield(engine, {
    spindleCount: "", fullCopNetGrams: "100", currentCopNetGrams: "50"
  }), /aktif iğ sayısı/i);
  assert.throws(() => calculateTargetProductionPlan(engine, {
    machineSpindleCount: "", activeSpindleCount: "1800",
    yarnCount: "20", yarnUnit: "tex", spindleRpm: "18000", twistTpm: "900",
    fullCopNetGrams: "100", targetNetKg: "1000", currentNetKg: "0",
    efficiencyPercent: "85", wastePercent: "1"
  }), /Makinenin toplam iğ sayısı/);
});
