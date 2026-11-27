import test from "node:test";
import assert from "node:assert/strict";
import { createRieterRingCalculationEngine } from "../src/core/rieter-ring-calculation-engine.js";
import { ringTargetProductionPlan, ringProductionRate, ringTargetTeamPlan } from "../src/core/target-production-calculations.js";

const input = {
  machineSpindleCount: 1824,
  activeSpindleCount: 1800,
  yarnTex: 20,
  spindleRpm: 18000,
  twistTpm: 900,
  fullCopNetGrams: 100,
  targetNetKg: 1001,
  currentNetKg: 100,
  efficiencyPercent: 85,
  wastePercent: 1
};

test("pre-run plan calculates delivery, production, complete teams and runtime", () => {
  const result = ringTargetProductionPlan(input);
  assert.equal(result.deliverySpeedMMin, 20);
  assert.equal(result.theoreticalKgPerHour, 43.2);
  assert.ok(Math.abs(result.scenarioGrossKgPerHour - 36.72) < 1e-10);
  assert.equal(result.saleableKgPerTeam, 180);
  assert.equal(Object.hasOwn(result, "grossKgPerTeam"), false);
  assert.equal(result.remainingNetKg, 901);
  assert.equal(result.requiredTeams, 6);
  assert.equal(result.plannedSurplusKg, 179);
  assert.ok(Math.abs(result.runtimeMinutes - (901 / 36.3528 * 60)) < 1e-10);
});

test("target plan is available through the canonical Rieter RING engine", () => {
  const engine = createRieterRingCalculationEngine();
  const result = engine.run("ring.production.target-plan.required-teams", { machineSpindleCount: input.machineSpindleCount, activeSpindleCount: input.activeSpindleCount, fullCopNetGrams: input.fullCopNetGrams, targetNetKg: input.targetNetKg, currentNetKg: input.currentNetKg });
  assert.equal(result.value, 6);
  assert.equal(result.inputs.activeSpindleCount, 1800);
  assert.match(result.formula, /ceil/);
});

test("completed target requires no extra teams or runtime", () => {
  const result = ringTargetProductionPlan({ ...input, currentNetKg: 1001 });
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

test("target plan reuses the shared delivery, production and cop-count calculation paths", () => {
  const engine = createRieterRingCalculationEngine();
  const result = ringTargetProductionPlan(input);
  const sharedSpeed = engine.run("ring.delivery.from-twist", { spindleRpm: input.spindleRpm, twistTpm: input.twistTpm }).value;
  const sharedProduction = engine.run("ring.production.theoretical", { yarnTex: input.yarnTex, deliverySpeedMMin: sharedSpeed, spindleCount: input.activeSpindleCount }).value;
  const sharedCopCount = engine.run("ring.package.required-cop-count", { targetNetKg: result.remainingNetKg, netCopGrams: input.fullCopNetGrams }).value;
  assert.equal(result.deliverySpeedMMin, sharedSpeed);
  assert.equal(result.theoreticalKgPerHour, sharedProduction);
  assert.equal(result.requiredCopCount, sharedCopCount);
  assert.equal(result.requiredTeams, Math.ceil(sharedCopCount / input.activeSpindleCount));
});

test("target production cross-checks RPM, twist, delivery and theoretical yarn mass", () => {
  const result = ringTargetProductionPlan(input);
  assert.ok(Math.abs(result.spindleRpm / result.twistTpm - result.deliverySpeedMMin) < 1e-12);
  const independentlyCalculated = result.yarnTex * result.deliverySpeedMMin
    * result.activeSpindleCount * 60 / 1_000_000;
  assert.ok(Math.abs(result.theoreticalKgPerHour - independentlyCalculated) < 1e-12);
});

test("target production rejects overflowed theoretical and scenario results", () => {
  assert.throws(() => ringTargetProductionPlan({
    ...input, yarnTex: Number.MAX_VALUE, spindleRpm: Number.MAX_VALUE,
    twistTpm: 1, fullCopNetGrams: Number.MAX_VALUE
  }), /sonlu/);
  assert.throws(() => ringTargetProductionPlan({
    ...input, efficiencyPercent: Number.MIN_VALUE
  }), /sonlu|sıfırdan büyük/);
});

test("target production rejects unsafe whole-team counts and overflowed team mass", () => {
  assert.throws(() => ringTargetProductionPlan({
    ...input, targetNetKg: Number.MAX_VALUE, currentNetKg: 0
  }), /güvenli|sonlu/);
  assert.throws(() => ringTargetProductionPlan({
    ...input, fullCopNetGrams: Number.MAX_VALUE
  }), /sonlu/);
});


test("canonical target production calculations accept only their required inputs", () => {
  const engine = createRieterRingCalculationEngine();
  const delivery = engine.run("ring.production.target-plan.delivery-speed", { spindleRpm: input.spindleRpm, twistTpm: input.twistTpm });
  const theoretical = engine.run("ring.production.target-plan.theoretical-kg-per-hour", {
    activeSpindleCount: input.activeSpindleCount,
    yarnTex: input.yarnTex, spindleRpm: input.spindleRpm, twistTpm: input.twistTpm,
    efficiencyPercent: input.efficiencyPercent, wastePercent: input.wastePercent
  });
  assert.equal(delivery.value, 20);
  assert.equal(theoretical.value, 43.2);
  assert.throws(() => engine.run("ring.production.target-plan.theoretical-kg-per-hour", {
    machineSpindleCount: input.machineSpindleCount, activeSpindleCount: input.activeSpindleCount,
    yarnTex: input.yarnTex, spindleRpm: input.spindleRpm, twistTpm: input.twistTpm,
    efficiencyPercent: input.efficiencyPercent, wastePercent: input.wastePercent
  }), /Unknown inputs/);
  assert.throws(() => engine.run("ring.production.target-plan.delivery-speed", {
    spindleRpm: input.spindleRpm, twistTpm: input.twistTpm, fullCopNetGrams: 1
  }), /Unknown inputs/);
  assert.throws(() => engine.run("ring.production.target-plan.theoretical-kg-per-hour", {
    activeSpindleCount: input.activeSpindleCount,
    yarnTex: input.yarnTex, spindleRpm: input.spindleRpm, twistTpm: input.twistTpm,
    efficiencyPercent: input.efficiencyPercent, wastePercent: input.wastePercent, targetNetKg: 1
  }), /Unknown inputs/);
});

test("production-rate calculation needs no cop or target-plan placeholders", () => {
  const rate = ringProductionRate({
    activeSpindleCount: input.activeSpindleCount,
    yarnTex: input.yarnTex,
    spindleRpm: input.spindleRpm,
    twistTpm: input.twistTpm,
    efficiencyPercent: input.efficiencyPercent,
    wastePercent: input.wastePercent
  });
  assert.equal(rate.deliverySpeedMMin, 20);
  assert.equal(rate.theoreticalKgPerHour, 43.2);
  assert.ok(Math.abs(rate.scenarioGrossKgPerHour - 36.72) < 1e-10);
  assert.ok(Math.abs(rate.saleableKgPerHour - 36.3528) < 1e-10);
});

test("cop and team planning needs no yarn, spindle-speed or efficiency placeholders", () => {
  const plan = ringTargetTeamPlan({
    machineSpindleCount: input.machineSpindleCount,
    activeSpindleCount: input.activeSpindleCount,
    fullCopNetGrams: input.fullCopNetGrams,
    targetNetKg: input.targetNetKg,
    currentNetKg: input.currentNetKg
  });
  assert.equal(plan.remainingNetKg, 901);
  assert.equal(plan.saleableKgPerTeam, 180);
  assert.equal(plan.requiredCopCount, 9010);
  assert.equal(plan.requiredTeams, 6);
  assert.equal(plan.plannedSurplusKg, 179);
});


test("net cop mass is never mislabeled as gross team mass without tube tare", () => {
  const team = ringTargetTeamPlan({
    machineSpindleCount: input.machineSpindleCount,
    activeSpindleCount: input.activeSpindleCount,
    fullCopNetGrams: input.fullCopNetGrams,
    targetNetKg: input.targetNetKg,
    currentNetKg: input.currentNetKg
  });
  assert.equal(team.saleableKgPerTeam, 180);
  assert.equal(Object.hasOwn(team, "grossKgPerTeam"), false);
  const combined = ringTargetProductionPlan(input);
  assert.equal(combined.saleableKgPerTeam, 180);
  assert.equal(Object.hasOwn(combined, "grossKgPerTeam"), false);
});


test("target production rejects spindle counts outside the safe integer range", () => {
  const unsafeCount = Number.MAX_SAFE_INTEGER + 1;
  assert.throws(() => ringTargetTeamPlan({
    machineSpindleCount: unsafeCount,
    activeSpindleCount: 1800,
    fullCopNetGrams: input.fullCopNetGrams,
    targetNetKg: input.targetNetKg,
    currentNetKg: input.currentNetKg
  }), /güvenli tam sayı/);
  assert.throws(() => ringTargetTeamPlan({
    machineSpindleCount: unsafeCount,
    activeSpindleCount: unsafeCount,
    fullCopNetGrams: input.fullCopNetGrams,
    targetNetKg: input.targetNetKg,
    currentNetKg: input.currentNetKg
  }), /güvenli tam sayı/);
  assert.throws(() => ringProductionRate({
    activeSpindleCount: unsafeCount,
    yarnTex: input.yarnTex,
    spindleRpm: input.spindleRpm,
    twistTpm: input.twistTpm,
    efficiencyPercent: input.efficiencyPercent,
    wastePercent: input.wastePercent
  }), /güvenli tam sayı/);
});


test("canonical team-mass calculation rejects spindle counts outside the safe integer range", () => {
  const engine = createRieterRingCalculationEngine();
  assert.throws(() => engine.run("ring.production.target-plan.net-kg-per-team", {
    activeSpindleCount: Number.MAX_SAFE_INTEGER + 1,
    fullCopNetGrams: input.fullCopNetGrams
  }), /exceeds its maximum/);
});
