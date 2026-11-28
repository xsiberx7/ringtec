import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { calculateSpindleSpeedProfile } from "../src/core/spindle-speed-profile.js";
import { createRieterRingCalculationEngine } from "../src/core/rieter-ring-calculation-engine.js";
import { calculateTwistResults } from "../src/ui/twist-screen.js";
import { calculateTargetProductionPlan } from "../src/ui/target-production-screen.js";
import { calculateRovingRuntime } from "../src/ui/roving-runtime-form.js";

const profileInput = {
  startSpindleRpm: "3000",
  accelerationMinutes: "10",
  normalRunMinutes: "60",
  decelerationMinutes: "5",
  doffingSpindleRpm: "0",
  doffingMinutes: "10"
};

test("dynamic spindle profile integrates linear acceleration, steady run, deceleration and doffing", () => {
  const profile = calculateSpindleSpeedProfile(profileInput, "18000");
  assert.equal(profile.totalMinutes, 85);
  assert.equal(profile.accelerationRevolutions, 105000);
  assert.equal(profile.normalRevolutions, 1080000);
  assert.equal(profile.decelerationRevolutions, 45000);
  assert.equal(profile.doffingRevolutions, 0);
  assert.equal(profile.totalRevolutionsPerSpindle, 1230000);
  assert.equal(profile.averageSpindleRpm, 1230000 / 85);
  assert.equal(profile.scope, "USER_DEFINED_REPEATING_CYCLE");
  assert.ok(Object.isFrozen(profile));
});

test("zero-RPM startup is supported for a stopped-machine start scenario", () => {
  const profile = calculateSpindleSpeedProfile({ ...profileInput, startSpindleRpm: "0" }, 18000);
  assert.equal(profile.accelerationRevolutions, 90000);
});

test("empty profile preserves fixed spindle RPM and partial profile is rejected", () => {
  assert.equal(calculateSpindleSpeedProfile({}, 18000), null);
  assert.throws(() => calculateSpindleSpeedProfile({ startSpindleRpm: "3000" }, 18000), /tamamını girin/);
});

test("profile rejects invalid durations and negative doffing speed", () => {
  assert.throws(() => calculateSpindleSpeedProfile({ ...profileInput, normalRunMinutes: "0" }, 18000), /Normal çalışma süresi/);
  assert.throws(() => calculateSpindleSpeedProfile({ ...profileInput, doffingSpindleRpm: "-1" }, 18000), /Takım alma devri/);
  assert.throws(() => calculateSpindleSpeedProfile({ ...profileInput, startSpindleRpm: "19000" }, 18000), /Başlangıç devri hedef çalışma devrini/);
  assert.throws(() => calculateSpindleSpeedProfile({ ...profileInput, doffingSpindleRpm: "19000" }, 18000), /Takım alma devri hedef çalışma devrini/);
});

test("twist module uses cycle-equivalent spindle RPM for delivery and reverse closure", () => {
  const engine = createRieterRingCalculationEngine();
  const result = calculateTwistResults(engine, {
    yarnTex: "20", twistTpm: "800", spindleRpm: "18000", ...profileInput
  });
  assert.equal(result.effectiveSpindleRpm, 1230000 / 85);
  assert.ok(Math.abs(result.delivery - result.effectiveSpindleRpm / 800) < 1e-12);
  assert.ok(Math.abs(result.closure.spindleRpmDifference) < 1e-9);
  assert.ok(Math.abs(result.closure.deliveryMMinDifference) < 1e-12);
  assert.ok(result.spindleProfile);
});

test("target production module plans with the cycle-equivalent average spindle RPM", () => {
  const engine = createRieterRingCalculationEngine();
  const result = calculateTargetProductionPlan(engine, {
    machineSpindleCount: "1000", activeSpindleCount: "1000",
    yarnCount: "30", yarnUnit: "Ne", spindleRpm: "18000", twistTpm: "900",
    fullCopNetGrams: "100", targetNetKg: "10", currentNetKg: "0",
    efficiencyPercent: "85", wastePercent: "1", ...profileInput
  });
  assert.ok(result.spindleProfile);
  assert.equal(result.values.spindleRpm, 18000);
  assert.equal(result.values.effectiveSpindleRpm, 1230000 / 85);
  assert.ok(result.theoreticalKgPerHour > 0);
});

test("roving runtime uses the cycle-equivalent average RPM for bobbin depletion", () => {
  const engine = createRieterRingCalculationEngine();
  const result = calculateRovingRuntime(engine, {
    rovingCount: "100", rovingUnit: "tex", yarnCount: "20", yarnUnit: "tex",
    spindleRpm: "18000", twistTpm: "900", machineSpindleCount: "1000", activeSpindleCount: "1000",
    remainingMode: "remaining", remainingNetRovingGrams: "500", ...profileInput
  });
  assert.ok(result.spindleProfile);
  assert.equal(result.spindleProfile.averageSpindleRpm, 1230000 / 85);
  assert.ok(result.runtimeMinutes > 0);
});

test("twist, target production, ring kinematics and roving runtime screens expose the shared profile controls", async () => {
  for (const path of [
    "../src/ui/twist-screen.js",
    "../src/ui/target-production-screen.js",
    "../src/ui/ring-kinematics-screen.js",
    "../src/main.js"
  ]) {
    const source = await readFile(new URL(path, import.meta.url), "utf8");
    assert.match(source, /spindleSpeedProfileFields/);
    assert.match(source, /renderSpindleSpeedProfileSummary/);
  }
});
