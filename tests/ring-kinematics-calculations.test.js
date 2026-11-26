import test from "node:test";
import assert from "node:assert/strict";
import { createRieterRingCalculationEngine } from "../src/core/rieter-ring-calculation-engine.js";
import { ringCircumferenceM, spindleFrequencyHz, spindleAngularVelocityRadPerSec, ringDiameterReferenceSpeedMPerSec, idealCentripetalAccelerationMPerSec2, idealTravellerCentripetalForceN } from "../src/core/ring-kinematics-calculations.js";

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
  assert.equal(engine.list().length, 108);
  assert.ok(Math.abs(engine.run("ring.kinematics.circumference", { ringDiameterMm: 40 }).value - Math.PI * 0.04) < 1e-12);
  assert.equal(engine.run("ring.kinematics.spindle-frequency", { spindleRpm: 18000 }).value, 300);
  assert.ok(Math.abs(engine.run("ring.kinematics.angular-velocity", { spindleRpm: 18000 }).value - 600 * Math.PI) < 1e-10);
  assert.ok(Math.abs(engine.run("ring.kinematics.reference-peripheral-speed", { ringDiameterMm: 40, spindleRpm: 18000 }).value - Math.PI * 0.04 * 300) < 1e-10);
  assert.throws(() => engine.run("ring.kinematics.reference-peripheral-speed", { ringDiameterMm: 40, spindleRpm: 18000, travellerRpm: 17900 }), /Unknown inputs/);
});

test("ring kinematics reject overflowed geometric and rotational results", () => {
 assert.ok(Number.isFinite(ringCircumferenceM(Number.MAX_VALUE)));
 assert.ok(Number.isFinite(spindleAngularVelocityRadPerSec(Number.MAX_VALUE)));
 assert.throws(() => ringDiameterReferenceSpeedMPerSec(Number.MAX_VALUE, Number.MAX_VALUE), /sonlu/);
});

test("ring kinematics screen uses strict shared numeric input validation", async () => {
 const { readFile } = await import("node:fs/promises");
 const source = await readFile(new URL("../src/ui/ring-kinematics-screen.js", import.meta.url), "utf8");
 assert.match(source, /positiveNumber/);
 assert.doesNotMatch(source, /Number\(String\(value\)/);
});

test("centripetal acceleration includes effective radius and uses SI units",()=>{
 const rpm=18000,radiusMm=20,omega=2*Math.PI*rpm/60;
 assert.ok(Math.abs(idealCentripetalAccelerationMPerSec2(radiusMm,rpm)-(radiusMm/1000)*omega**2)<1e-9);
 assert.throws(()=>idealCentripetalAccelerationMPerSec2(0,rpm));
 assert.throws(()=>idealCentripetalAccelerationMPerSec2(radiusMm,0));
});

test("ideal traveller point-mass centripetal force uses SI mass, radius and acceleration",()=>{
 const rpm=18000,massMg=10,radiusMm=20,omega=2*Math.PI*rpm/60;
 assert.ok(Math.abs(idealTravellerCentripetalForceN(massMg,radiusMm,rpm)-(massMg/1e6)*(radiusMm/1000)*omega**2)<1e-12);
 assert.throws(()=>idealTravellerCentripetalForceN(0,radiusMm,rpm));
});

test("centripetal kinematics are registered with explicit radius and speed inputs",()=>{
 const e=createRieterRingCalculationEngine();
 assert.equal(e.list().length,108);
 assert.ok(Math.abs(e.run("ring.kinematics.centripetal-acceleration",{effectiveRadiusMm:20,spindleRpm:18000}).value-(0.02*(600*Math.PI)**2))<1e-8);
 assert.throws(()=>e.run("ring.kinematics.centripetal-acceleration",{spindleRpm:18000}),/Missing required input/);
 assert.ok(e.run("ring.kinematics.ideal-traveller-centripetal-force",{travellerMassMg:10,effectiveRadiusMm:20,spindleRpm:18000}).value>0);
 assert.throws(()=>e.run("ring.kinematics.ideal-traveller-centripetal-force",{travellerMassMg:10,effectiveRadiusMm:20,spindleRpm:18000,ringDiameterMm:40}),/Unknown inputs/);
});
