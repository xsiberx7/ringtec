import test from "node:test";
import assert from "node:assert/strict";
import { createRieterRingCalculationEngine } from "../src/core/rieter-ring-calculation-engine.js";
import { measuredRange, relativeRangePercent } from "../src/core/measurement-range-calculations.js";

test("measurement range returns max minus min", () => {
  assert.equal(measuredRange(18.5, 21.5), 3);
  assert.equal(measuredRange(20, 20), 0);
  assert.throws(() => measuredRange(22, 20));
});

test("relative range is normalized to the entered positive mean", () => {
  assert.equal(relativeRangePercent(18, 22, 20), 20);
  assert.equal(relativeRangePercent(20, 20, 20), 0);
  assert.throws(() => relativeRangePercent(18, 22, 0));
  assert.throws(() => relativeRangePercent(18, 22, 23));
});

test("measurement range indicators are registered in the canonical engine", () => {
  const engine = createRieterRingCalculationEngine();
  assert.equal(engine.list().length, 106);
  assert.equal(engine.run("ring.quality.measurement-range", { minValue: 18.5, maxValue: 21.5 }).value, 3);
  assert.equal(engine.run("ring.quality.relative-range-percent", { minValue: 18, maxValue: 22, meanValue: 20 }).value, 20);
  assert.equal(engine.has("ring.energy.specific"), false);
});
