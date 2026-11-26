import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRieterRingCalculationEngine } from "../src/core/rieter-ring-calculation-engine.js";
import { calculateYarnCountConversion, convertYarnCount } from "../src/ui/count-conversion-screen.js";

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
test("count conversion exposes canonical formula traces for each calculation step", () => {
  const engine = createRieterRingCalculationEngine();
  const result = calculateYarnCountConversion(engine, { value: "20", fromUnit: "Nm", toUnit: "Ne" });
  assert.equal(result.traces.length, 2);
  assert.equal(result.traces[0].calculationId, "ring.count.to-tex");
  assert.equal(result.traces[1].calculationId, "ring.count.from-tex.ne");
  assert.ok(result.traces.every(trace => typeof trace.formula === "string" && trace.version));
  assert.ok(Object.isFrozen(result));
  assert.ok(Object.isFrozen(result.traces));
});

test("conversion to tex returns one canonical trace and preserves legacy numeric API", () => {
  const engine = createRieterRingCalculationEngine();
  const result = calculateYarnCountConversion(engine, { value: "500", fromUnit: "dtex", toUnit: "tex" });
  assert.equal(result.value, 50);
  assert.equal(result.traces.length, 1);
  assert.equal(convertYarnCount(engine, { value: "500", fromUnit: "dtex", toUnit: "tex" }), 50);
});


test("count conversion history is isolated from other calculation categories", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../src/ui/count-conversion-screen.js", import.meta.url), "utf8");
  assert.match(source, /readCalculationHistory\(storage, "ring\.count\.conversion-workflow"\)/);
  assert.match(source, /clearCalculationHistory\(storage, "ring\.count\.conversion-workflow"\)/);
});


test("screen reports local calculation history storage status", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../src/ui/count-conversion-screen.js", import.meta.url), "utf8");
  assert.match(source, /getCalculationHistoryStorageStatus/);
  assert.match(source, /id="count-history-status" role="status"/);
  assert.match(source, /Hesaplama yapıldı ancak geçmişe kaydedilemedi/);
});
