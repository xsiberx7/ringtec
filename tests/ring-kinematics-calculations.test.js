import test from "node:test";
import assert from "node:assert/strict";
import { createRieterRingCalculationEngine } from "../src/core/rieter-ring-calculation-engine.js";
import { ringCircumferenceM, spindleFrequencyHz, spindleAngularVelocityRadPerSec, ringDiameterReferenceSpeedMPerSec } from "../src/core/ring-kinematics-calculations.js";

test("ring circumference is calculated from the entered nominal diameter", () => {
  assert.ok(Math.abs(ringCircumferenceM(40) - Math.PI * 0.04) < 1e-12);
  assert.throws(() => ringCircumferenceM(0));
});

test("spindle rpm converts to rotational frequency and angular velocity", () => {
  assert.equal(spindleFrequencyHz(18000), 300);
  assert.ok(Math.abs(spindleAngularVelocityRadPerSec(18000) - 600 * Math.PI) < 1e-10);
  assert.throws(() => spindleFrequencyHz(-1));
});

test("reference peripheral speed is circumference times spindle frequency", () => {
  assert.ok(Math.abs(ringDiameterReferenceSpeedMPerSec(40, 18000) - Math.PI * 0.04 * 300) < 1e-10);
});

test("ring geometry and spindle kinematics are scalar calculations in the canonical engine", () => {
  const engine = createRieterRingCalculationEngine();
  assert.equal(engine.list().length, 105);
  assert.ok(Math.abs(engine.run("ring.kinematics.circumference", { ringDiameterMm: 40 }).value - Math.PI * 0.04) < 1e-12);
  assert.equal(engine.run("ring.kinematics.spindle-frequency", { spindleRpm: 18000 }).value, 300);
  assert.ok(Math.abs(engine.run("ring.kinematics.angular-velocity", { spindleRpm: 18000 }).value - 600 * Math.PI) < 1e-10);
  assert.ok(Math.abs(engine.run("ring.kinematics.reference-peripheral-speed", { ringDiameterMm: 40, spindleRpm: 18000 }).value - Math.PI * 0.04 * 300) < 1e-10);
  assert.throws(() => engine.run("ring.kinematics.reference-peripheral-speed", { ringDiameterMm: 40, spindleRpm: 18000, travellerRpm: 17900 }), /Unknown inputs/);
});

test("ring kinematics reject overflowed geometric and rotational results", () => {
 assert.throws(() => ringCircumferenceM(Number.MAX_VALUE), /sonlu/);
 assert.throws(() => spindleAngularVelocityRadPerSec(Number.MAX_VALUE), /sonlu/);
 assert.throws(() => ringDiameterReferenceSpeedMPerSec(Number.MAX_VALUE, Number.MAX_VALUE), /sonlu/);
});
