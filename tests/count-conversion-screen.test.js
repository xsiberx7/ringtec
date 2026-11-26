import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRieterRingCalculationEngine } from "../src/core/rieter-ring-calculation-engine.js";
import { convertYarnCount } from "../src/ui/count-conversion-screen.js";

test("yarn count conversion uses the canonical engine for tex and derived units", () => {
  const engine = createRieterRingCalculationEngine();
  assert.equal(convertYarnCount(engine, { value: "50", fromUnit: "tex", toUnit: "dtex" }), 500);
  assert.equal(convertYarnCount(engine, { value: "50", fromUnit: "tex", toUnit: "Nm" }), 20);
  assert.equal(convertYarnCount(engine, { value: "50", fromUnit: "tex", toUnit: "Ne" }), 11.81);
});

test("yarn count conversion supports decimal commas and conversion back to tex", () => {
  const engine = createRieterRingCalculationEngine();
  assert.equal(convertYarnCount(engine, { value: "20,5", fromUnit: "Nm", toUnit: "tex" }), 1000 / 20.5);
  assert.equal(convertYarnCount(engine, { value: "500", fromUnit: "dtex", toUnit: "tex" }), 50);
});

test("yarn count conversion rejects blank, non-positive and unsupported values", () => {
  const engine = createRieterRingCalculationEngine();
  assert.throws(() => convertYarnCount(engine, { value: "", fromUnit: "tex", toUnit: "Nm" }));
  assert.throws(() => convertYarnCount(engine, { value: "0", fromUnit: "tex", toUnit: "Nm" }));
  assert.throws(() => convertYarnCount(engine, { value: "20", fromUnit: "rotor", toUnit: "Nm" }));
});

test("count and target production navigation entries are connected to their Turkish screens", async () => {
  const source = await readFile(new URL("../src/main.js", import.meta.url), "utf8");
  assert.match(source, /dataset.panel===\"count\"\)renderYarnCountConversionScreen/);
  assert.match(source, /dataset.panel===\"target-production\"\)renderTargetProductionScreen/);
});