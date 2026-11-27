import test from "node:test";
import assert from "node:assert/strict";
import { ringYarnLengthFromNetMassM, ringYarnNetMassFromLengthKg, compareRingYarnLengthsAtEqualMass, compareRingYarnMassesAtEqualLength } from "../src/core/ring-yarn-mass-length-calculations.js";

test("mass-length conversions cross-check standard tex relationship", () => {
  assert.equal(ringYarnLengthFromNetMassM({netYarnMassKg:1,yarnTex:20}),50000);
  assert.equal(ringYarnNetMassFromLengthKg({yarnLengthM:50000,yarnTex:20}),1);
  assert.equal(ringYarnLengthFromNetMassM({netYarnMassKg:2,yarnTex:10}),200000);
});

test("mass-length conversions reject underflow and overflow", () => {
  assert.throws(()=>ringYarnLengthFromNetMassM({netYarnMassKg:Number.MAX_VALUE,yarnTex:Number.MIN_VALUE}),/sonlu/);
  assert.throws(()=>ringYarnNetMassFromLengthKg({yarnLengthM:Number.MAX_VALUE,yarnTex:Number.MAX_VALUE}),/sonlu/);
  assert.throws(()=>ringYarnLengthFromNetMassM({netYarnMassKg:Number.MIN_VALUE,yarnTex:Number.MAX_VALUE}),/sıfırdan büyük/);
});

test("comparison outputs reject non-finite ratios", () => {
  assert.throws(()=>compareRingYarnLengthsAtEqualMass({netYarnMassKg:Number.MAX_VALUE,yarnTexA:Number.MIN_VALUE,yarnTexB:Number.MAX_VALUE}),/sonlu/);
  assert.throws(()=>compareRingYarnMassesAtEqualLength({yarnLengthM:Number.MAX_VALUE,yarnTexA:Number.MAX_VALUE,yarnTexB:Number.MIN_VALUE}),/sonlu/);
});
