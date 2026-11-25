import test from "node:test";
import assert from "node:assert/strict";
import { createRieterRingCalculationEngine } from "../src/core/rieter-ring-calculation-engine.js";
import { ringTargetProductionPlan } from "../src/core/target-production-calculations.js";

const input = {
  machineSpindleCount: 1824,
  activeSpindleCount: 1800,
  yarnTex: 20,
  spindleRpm: 18000,
  twistTpm: 900,
  fullCopNetGrams: 100,
  targetNetKg: 1000,
  currentNetKg: 100,
  efficiencyPercent: 85,
  wastePercent: 1
};

test("pre-run plan calculates delivery, production, complete teams and runtime", () => {
  const result = ringTargetProductionPlan(input);
  assert.equal(result.deliverySpeedMMin, 20);
  assert.equal(result.theoreticalKgPerHour, 43.2);
  assert.equal(result.scenarioGrossKgPerHour, 36.72);
  assert.equal(result.saleableKgPerTeam, 178.2);
  assert.equal(result.remainingNetKg, 900);
  assert.equal(result.requiredTeams, 6);
  assert.ok(Math.abs(result.plannedSurplusKg - 169.2) < 1e-10);
  assert.ok(Math.abs(result.runtimeMinutes - (900 / 36.3528 * 60)) < 1e-10);
});

test("target plan is available through the canonical Rieter RING engine", () => {
  const engine = createRieterRingCalculationEngine();
  const result = engine.run("ring.production.target-plan", input);
  assert.equal(result.value.requiredTeams, 6);
  assert.equal(result.value.activeSpindleCount, 1800);
  assert.match(result.formula, /ceil/);
});

test("completed target requires no extra teams or runtime", () => {
  const result = ringTargetProductionPlan({ ...input, currentNetKg: 1000 });
  assert.equal(result.requiredTeams, 0);
  assert.equal(result.runtimeMinutes, 0);
  assert.equal(result.remainingNetKg, 0);
});

test("rejects impossible machine counts and invalid process assumptions", () => {
  assert.throws(() => ringTargetProductionPlan({ ...input, activeSpindleCount: 1825 }), /toplam iğ/);
  assert.throws(() => ringTargetProductionPlan({ ...input, efficiencyPercent: 0 }), /sıfırdan büyük/);
  assert.throws(() => ringTargetProductionPlan({ ...input, wastePercent: 100 }), /yüzde 100/);
  assert.throws(() => ringTargetProductionPlan({ ...input, twistTpm: 0 }));
  assert.throws(() => ringTargetProductionPlan({ ...input, currentNetKg: -1 }));
});
