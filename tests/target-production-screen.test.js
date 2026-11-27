import test from "node:test";
import assert from "node:assert/strict";
import { createRieterRingCalculationEngine } from "../src/core/rieter-ring-calculation-engine.js";
import { calculateTargetProductionPlan } from "../src/ui/target-production-screen.js";

const raw = {
  machineModel: "Rieter RING",
  machineSpindleCount: "1824", activeSpindleCount: "1800",
  yarnCount: "20", yarnUnit: "tex", spindleRpm: "18000", twistTpm: "900",
  fullCopNetGrams: "100", targetNetKg: "1001", currentNetKg: "100",
  efficiencyPercent: "85", wastePercent: "1"
};

test("target production workflow exposes canonical count and production traces", () => {
  const result = calculateTargetProductionPlan(createRieterRingCalculationEngine(), raw);
  assert.equal(result.requiredTeams, 6);
  assert.equal(result.traces.length, 9);
  assert.equal(result.traces[0].calculationId, "ring.count.to-tex");
  assert.deepEqual(result.traces.slice(1).map(trace => trace.calculationId), [
    "ring.production.target-plan.required-teams",
    "ring.production.target-plan.remaining-net-kg",
    "ring.production.target-plan.net-kg-per-team",
    "ring.production.target-plan.planned-surplus-kg",
    "ring.production.target-plan.theoretical-kg-per-hour",
    "ring.production.target-plan.saleable-kg-per-hour",
    "ring.production.target-plan.runtime-minutes",
    "ring.production.target-plan.delivery-speed"
  ]);
  assert.ok(result.traces.every(trace => trace.formula && trace.version && Array.isArray(trace.assumptions)));
});

test("target production workflow returns immutable explicit input snapshot", () => {
  const result = calculateTargetProductionPlan(createRieterRingCalculationEngine(), { ...raw, yarnCount: "20,5" });
  assert.equal(result.values.yarnCount, 20.5);
  assert.equal(result.values.yarnTex, 20.5);
  assert.ok(Object.isFrozen(result));
  assert.ok(Object.isFrozen(result.values));
  assert.ok(Object.isFrozen(result.traces));
});

test("target production workflow rejects invalid user-entered values", () => {
  for (const invalid of [
    { ...raw, machineSpindleCount: "0" },
    { ...raw, activeSpindleCount: "2000" },
    { ...raw, yarnCount: "" },
    { ...raw, targetNetKg: "-1" },
    { ...raw, efficiencyPercent: "0" },
    { ...raw, wastePercent: "100" }
  ]) assert.throws(() => calculateTargetProductionPlan(createRieterRingCalculationEngine(), invalid));
});

test("completed target still produces a valid zero-team scenario trace", () => {
  const result = calculateTargetProductionPlan(createRieterRingCalculationEngine(), { ...raw, currentNetKg: "1001" });
  assert.equal(result.requiredTeams, 0);
  assert.equal(result.remainingNetKg, 0);
  assert.equal(result.traces.length, 9);
});

test("target production screen includes trace and local history controls", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../src/ui/target-production-screen.js", import.meta.url), "utf8");
  assert.match(source, /renderCalculationTraceList\(result\.traces\)/);
  assert.match(source, /saveCalculationHistory/);
  assert.match(source, /clear-target-production-history/);
});


test("target production history is isolated from other calculation categories", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../src/ui/target-production-screen.js", import.meta.url), "utf8");
  assert.match(source, /readCalculationHistory\(storage, "ring\.production\.target-plan\.workflow"\)/);
  assert.match(source, /clearCalculationHistory\(storage, "ring\.production\.target-plan\.workflow"\)/);
});


test("screen reports local calculation history storage status", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../src/ui/target-production-screen.js", import.meta.url), "utf8");
  assert.match(source, /getCalculationHistoryStorageStatus/);
  assert.match(source, /id="target-production-history-status" role="status"/);
  assert.match(source, /Hesaplama yapıldı ancak geçmişe kaydedilemedi/);
});

test("target production measurement uncertainty propagates repeated input series to continuous outputs", async () => {
  const { calculateTargetProductionMeasurementUncertainty } = await import("../src/ui/target-production-screen.js");
  const result = calculateTargetProductionMeasurementUncertainty(createRieterRingCalculationEngine(), {
    ...raw,
    measurements_yarnCount: "19,9;20;20,1",
    measurements_spindleRpm: "17990;18000;18010",
    measurements_twistTpm: "898;900;902",
    measurements_fullCopNetGrams: "99,8;100;100,2",
    measurements_efficiencyPercent: "84;85;86",
    measurements_wastePercent: "0,8;1;1,2"
  });
  assert.equal(result.method, "FIRST_ORDER_RSS_INDEPENDENT");
  assert.equal(result.inputs.length, 6);
  assert.deepEqual(Object.keys(result.outputs), [
    "saleableKgPerTeam", "theoreticalKgPerHour", "saleableKgPerHour",
    "runtimeMinutes", "deliverySpeedMMin"
  ]);
  for (const output of Object.values(result.outputs)) {
    assert.ok(Number.isFinite(output.nominal));
    assert.ok(Number.isFinite(output.combinedStandardUncertainty));
    assert.ok(Number.isFinite(output.relativePercent));
    assert.equal(output.contributingInputCount, 6);
  }
  assert.ok(result.outputs.saleableKgPerHour.combinedStandardUncertainty > 0);
  assert.ok(result.outputs.runtimeMinutes.combinedStandardUncertainty > 0);
  assert.equal(result.derivativeStability.deliverySpeedMMin.relativeStepFactors.length, 5);
  assert.ok(Object.isFrozen(result) && Object.isFrozen(result.outputs));
});

test("target production uncertainty handles efficiency and waste measurement boundaries", async () => {
  const { calculateTargetProductionMeasurementUncertainty } = await import("../src/ui/target-production-screen.js");
  const result = calculateTargetProductionMeasurementUncertainty(createRieterRingCalculationEngine(), {
    ...raw, efficiencyPercent: "100", wastePercent: "0",
    measurements_efficiencyPercent: "99;100",
    measurements_wastePercent: "0;1"
  });
  assert.ok(Number.isFinite(result.outputs.saleableKgPerHour.combinedStandardUncertainty));
  assert.ok(result.outputs.saleableKgPerHour.combinedStandardUncertainty > 0);
});

test("target production uncertainty validates repeated series and documents excluded discrete outputs", async () => {
  const { calculateTargetProductionMeasurementUncertainty } = await import("../src/ui/target-production-screen.js");
  const engine = createRieterRingCalculationEngine();
  assert.throws(() => calculateTargetProductionMeasurementUncertainty(engine, raw), /en az bir tekrarlı ölçüm serisi/);
  assert.throws(() => calculateTargetProductionMeasurementUncertainty(engine, {
    ...raw, measurements_yarnCount: "20"
  }), /en az iki/);
  assert.throws(() => calculateTargetProductionMeasurementUncertainty(engine, {
    ...raw, measurements_wastePercent: "99;100"
  }), /100'den küçük/);
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../src/ui/target-production-screen.js", import.meta.url), "utf8");
  assert.match(source, /[Tt]am takım adedi ve takım üstü miktar ayrık\/tamsayılı sonuç/);
  assert.match(source, /aktif iğ adedi sabit kabul edilir/);
});


test("target production workflow routes each canonical formula only its required input contract", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../src/ui/target-production-screen.js", import.meta.url), "utf8");
  assert.match(source, /const teamInputs = \{/);
  assert.match(source, /const rateInputs = \{/);
  assert.match(source, /const runtimeInputs = \{ \.\.\.rateInputs, targetNetKg/);
  assert.match(source, /"delivery-speed": \{ spindleRpm: values\.spindleRpm, twistTpm: values\.twistTpm \}/);
  assert.doesNotMatch(source, /engine\.run\("ring\.production\.target-plan\." \+ id, values\)/);
});
