import test from "node:test";
import assert from "node:assert/strict";
import { createRieterRingCalculationEngine } from "../src/core/rieter-ring-calculation-engine.js";
import { measuredCountDeviationPercent, measuredTwistDeviationPercent, coefficientOfVariationPercent, endBreakRatePerThousandSpindleHours } from "../src/core/quality-indicator-calculations.js";

test("measured yarn count and twist deviations are signed percentages", () => {
  assert.ok(Math.abs(measuredCountDeviationPercent(20, 20.4) - 2) < 1e-10);
  assert.ok(Math.abs(measuredCountDeviationPercent(20, 19.6) + 2) < 1e-10);
  assert.ok(Math.abs(measuredTwistDeviationPercent(800, 816) - 2) < 1e-10);
  assert.ok(Math.abs(measuredTwistDeviationPercent(800, 784) + 2) < 1e-10);
});

test("CV percent uses entered mean and standard deviation", () => {
  assert.equal(coefficientOfVariationPercent(100, 2), 2);
  assert.equal(coefficientOfVariationPercent(100, 0), 0);
  assert.throws(() => coefficientOfVariationPercent(0, 2));
  assert.throws(() => coefficientOfVariationPercent(100, -1));
});

test("end-break rate normalizes measured breaks by active spindle hours", () => {
  assert.equal(endBreakRatePerThousandSpindleHours(180, 1800, 10), 10);
  assert.equal(endBreakRatePerThousandSpindleHours(0, 1800, 10), 0);
  assert.throws(() => endBreakRatePerThousandSpindleHours(1.5, 1800, 10));
  assert.throws(() => endBreakRatePerThousandSpindleHours(10, 0, 10));
});

test("quality indicators are registered as scalar canonical engine calculations", () => {
  const engine = createRieterRingCalculationEngine();
  assert.equal(engine.list().length, 105);
  assert.ok(Math.abs(engine.run("ring.quality.count-deviation-percent", { targetTex: 20, measuredTex: 20.4 }).value - 2) < 1e-10);
  assert.ok(Math.abs(engine.run("ring.quality.twist-deviation-percent", { targetTpm: 800, measuredTpm: 816 }).value - 2) < 1e-10);
  assert.equal(engine.run("ring.quality.coefficient-of-variation", { meanValue: 100, standardDeviation: 2 }).value, 2);
  assert.equal(engine.run("ring.quality.end-break-rate", { totalBreaks: 180, activeSpindleCount: 1800, runningHours: 10 }).value, 10);
  assert.throws(() => engine.run("ring.quality.end-break-rate", { totalBreaks: 180, activeSpindleCount: 1800, runningHours: 10, extra: 1 }), /Unknown inputs/);
});
