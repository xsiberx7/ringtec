import test from "node:test";
import assert from "node:assert/strict";
import { createRieterRingCalculationEngine } from "../src/core/rieter-ring-calculation-engine.js";
import { ringYarnLengthFromNetMassM, ringYarnNetMassFromLengthKg, compareRingYarnLengthsAtEqualMass, compareRingYarnMassesAtEqualLength } from "../src/core/ring-yarn-mass-length-calculations.js";

test("net yarn mass and tex produce theoretical yarn length", () => {
  assert.equal(ringYarnLengthFromNetMassM({ netYarnMassKg: 1, yarnTex: 20 }), 50000);
  assert.equal(ringYarnLengthFromNetMassM({ netYarnMassKg: 0.5, yarnTex: 10 }), 50000);
});

test("yarn length and tex produce net yarn mass", () => {
  assert.equal(ringYarnNetMassFromLengthKg({ yarnLengthM: 50000, yarnTex: 20 }), 1);
  assert.equal(ringYarnNetMassFromLengthKg({ yarnLengthM: 25000, yarnTex: 10 }), 0.25);
});

test("equal mass comparison yields longer length for lower tex", () => {
  const r = compareRingYarnLengthsAtEqualMass({ netYarnMassKg: 1, yarnTexA: 20, yarnTexB: 10 });
  assert.equal(r.lengthAM, 50000);
  assert.equal(r.lengthBM, 100000);
  assert.equal(r.differenceM, -50000);
});

test("equal length comparison yields greater mass for higher tex", () => {
  const r = compareRingYarnMassesAtEqualLength({ yarnLengthM: 100000, yarnTexA: 20, yarnTexB: 10 });
  assert.equal(r.massAKg, 2);
  assert.equal(r.massBKg, 1);
  assert.equal(r.differenceKg, 1);
});

test("mass/length helpers reject zero or invalid inputs", () => {
  assert.throws(() => ringYarnLengthFromNetMassM({ netYarnMassKg: 0, yarnTex: 20 }));
  assert.throws(() => ringYarnLengthFromNetMassM({ netYarnMassKg: 1, yarnTex: 0 }));
  assert.throws(() => ringYarnNetMassFromLengthKg({ yarnLengthM: -1, yarnTex: 20 }));
  assert.throws(() => compareRingYarnLengthsAtEqualMass({ netYarnMassKg: 1, yarnTexA: 20, yarnTexB: 0 }));
});

test("four mass/length calculations are registered in the canonical engine", () => {
  const engine = createRieterRingCalculationEngine();
  assert.equal(engine.list().length, 112);
  assert.equal(engine.run("ring.package.yarn-length-from-net-mass", { netYarnMassKg: 1, yarnTex: 20 }).value, 50000);
  assert.equal(engine.run("ring.package.net-mass-from-yarn-length", { yarnLengthM: 50000, yarnTex: 20 }).value, 1);
  assert.equal(engine.run("ring.package.compare-lengths-equal-mass", { netYarnMassKg: 1, yarnTexA: 20, yarnTexB: 10 }).value, -50000);
  assert.equal(engine.run("ring.package.compare-masses-equal-length", { yarnLengthM: 100000, yarnTexA: 20, yarnTexB: 10 }).value, 1);
  assert.equal(engine.has("ring.energy.specific"), false);
});

test("mass-length calculations reject non-finite and underflowed derived results", () => {
  assert.throws(() => ringYarnLengthFromNetMassM({ netYarnMassKg: Number.MAX_VALUE, yarnTex: Number.MIN_VALUE }));
  assert.throws(() => ringYarnLengthFromNetMassM({ netYarnMassKg: Number.MIN_VALUE, yarnTex: Number.MAX_VALUE }));
  assert.throws(() => ringYarnNetMassFromLengthKg({ yarnLengthM: Number.MAX_VALUE, yarnTex: Number.MAX_VALUE }));
  assert.throws(() => ringYarnNetMassFromLengthKg({ yarnLengthM: Number.MIN_VALUE, yarnTex: Number.MIN_VALUE }));
  assert.throws(() => compareRingYarnLengthsAtEqualMass({ netYarnMassKg: 1, yarnTexA: Number.MIN_VALUE, yarnTexB: Number.MAX_VALUE }));
});
