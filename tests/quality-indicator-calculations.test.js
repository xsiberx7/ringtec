import test from "node:test";
import assert from "node:assert/strict";
import { createRieterRingCalculationEngine } from "../src/core/rieter-ring-calculation-engine.js";
import { measuredCountDeviationPercent, measuredTwistDeviationPercent, coefficientOfVariationPercent, endBreakRatePerThousandSpindleHours, parseMeasurementSeriesText, summarizeMeasurementSeries } from "../src/core/quality-indicator-calculations.js";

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
  assert.equal(engine.list().length, 111);
  assert.ok(Math.abs(engine.run("ring.quality.count-deviation-percent", { targetTex: 20, measuredTex: 20.4 }).value - 2) < 1e-10);
  assert.ok(Math.abs(engine.run("ring.quality.twist-deviation-percent", { targetTpm: 800, measuredTpm: 816 }).value - 2) < 1e-10);
  assert.equal(engine.run("ring.quality.coefficient-of-variation", { meanValue: 100, standardDeviation: 2 }).value, 2);
  assert.equal(engine.run("ring.quality.end-break-rate", { totalBreaks: 180, activeSpindleCount: 1800, runningHours: 10 }).value, 10);
  assert.throws(() => engine.run("ring.quality.end-break-rate", { totalBreaks: 180, activeSpindleCount: 1800, runningHours: 10, extra: 1 }), /Unknown inputs/);
});

test("measurement-series summary calculates sample statistics for entered values", async () => {
  const { summarizeMeasurementSeries } = await import("../src/core/quality-indicator-calculations.js");
  const result = summarizeMeasurementSeries([10, 12, 14]);
  assert.equal(result.sampleCount, 3);
  assert.equal(result.mean, 12);
  assert.equal(result.sampleStandardDeviation, 2);
  assert.equal(result.minValue, 10);
  assert.equal(result.maxValue, 14);
  assert.equal(result.range, 4);
  assert.ok(Math.abs(result.coefficientOfVariationPercent - (2 / 12 * 100)) < 1e-12);
  assert.ok(Object.isFrozen(result));
});

test("measurement-series summary rejects insufficient, non-array and non-positive values", async () => {
  const { summarizeMeasurementSeries } = await import("../src/core/quality-indicator-calculations.js");
  assert.throws(() => summarizeMeasurementSeries([]));
  assert.throws(() => summarizeMeasurementSeries([5]));
  assert.throws(() => summarizeMeasurementSeries("5,6"));
  assert.throws(() => summarizeMeasurementSeries([5, 0]));
  assert.throws(() => summarizeMeasurementSeries([5, -1]));
  assert.throws(() => summarizeMeasurementSeries([5, NaN]));
});

test("measurement-series text parser supports Turkish decimals and ignores blank lines", () => {
  assert.deepEqual(parseMeasurementSeriesText("19,8\\n\\n20,1\\n20,0"), [19.8, 20.1, 20]);
  assert.throws(() => parseMeasurementSeriesText("19,8"));
  assert.throws(() => parseMeasurementSeriesText("19,8\\nabc"));
  assert.throws(() => parseMeasurementSeriesText("19,8\\n0"));
  assert.throws(() => parseMeasurementSeriesText(""));
});

test("parsed measurement series feeds the immutable statistical summary", () => {
  const result = summarizeMeasurementSeries(parseMeasurementSeriesText("10,0\\n12,0\\n14,0"));
  assert.equal(result.sampleCount, 3);
  assert.equal(result.mean, 12);
  assert.equal(result.sampleStandardDeviation, 2);
});
