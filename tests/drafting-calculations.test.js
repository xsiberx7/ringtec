import test from "node:test";
import assert from "node:assert/strict";
import { createRieterRingCalculationEngine } from "../src/core/rieter-ring-calculation-engine.js";
import { ringDraftFromLinearDensity, requiredInputTexForDraft, rollerSurfaceSpeedMPerMin, ringDraftFromRollerSpeeds, compareLinearDensityAndRollerDraft, ringDraftZonesFromRollerSpeeds, ringRollerSpeedsForTargetDraft } from "../src/core/drafting-calculations.js";

test("linear-density draft and reverse input tex calculations", () => {
  assert.equal(ringDraftFromLinearDensity(500, 25).draftRatio, 20);
  assert.equal(requiredInputTexForDraft(25, 20), 500);
  assert.throws(() => ringDraftFromLinearDensity(20, 25), /büyük olmalıdır/);
  assert.throws(() => requiredInputTexForDraft(25, 1), /1'den büyük/);
});

test("roller circumference speed uses entered diameter and rpm", () => {
  const speed = rollerSurfaceSpeedMPerMin(30, 1000);
  assert.ok(Math.abs(speed - Math.PI * 30) < 1e-12);
  assert.throws(() => rollerSurfaceSpeedMPerMin(0, 1000));
});

test("roller speed draft and cross-check are calculated without machine defaults", () => {
  const result = ringDraftFromRollerSpeeds({
    frontRollerDiameterMm: 30, frontRollerRpm: 1000,
    backRollerDiameterMm: 25, backRollerRpm: 240
  });
  assert.ok(Math.abs(result.rollerDraftRatio - 5) < 1e-12);
  const comparison = compareLinearDensityAndRollerDraft({
    inputTex: 500, outputTex: 100,
    frontRollerDiameterMm: 30, frontRollerRpm: 1000,
    backRollerDiameterMm: 25, backRollerRpm: 240
  });
  assert.equal(comparison.draftRatio, 5);
  assert.equal(comparison.differencePercent, 0);
  assert.equal(comparison.requiredInputTexAtRollerDraft, 500);
  assert.throws(() => ringDraftFromRollerSpeeds({
    frontRollerDiameterMm: 25, frontRollerRpm: 240,
    backRollerDiameterMm: 30, backRollerRpm: 1000
  }), /büyük olmalıdır/);
});

test("three roller speeds split drafting into break, main and total draft", () => {
  const result = ringDraftZonesFromRollerSpeeds({
    frontRollerDiameterMm: 30, frontRollerRpm: 1000,
    middleRollerDiameterMm: 25, middleRollerRpm: 300,
    backRollerDiameterMm: 20, backRollerRpm: 100
  });
  assert.ok(Math.abs(result.breakDraftRatio - 3.75) < 1e-12);
  assert.ok(Math.abs(result.mainDraftRatio - 4) < 1e-12);
  assert.ok(Math.abs(result.totalDraftRatio - 15) < 1e-12);
  assert.ok(Math.abs(result.combinedDraftRatio - 15) < 1e-12);
  assert.throws(() => ringDraftZonesFromRollerSpeeds({
    frontRollerDiameterMm: 30, frontRollerRpm: 100,
    middleRollerDiameterMm: 25, middleRollerRpm: 300,
    backRollerDiameterMm: 20, backRollerRpm: 100
  }), /Ön silindir/);
  assert.throws(() => ringDraftZonesFromRollerSpeeds({
    frontRollerDiameterMm: 30, frontRollerRpm: 1000,
    middleRollerDiameterMm: 25, middleRollerRpm: 50,
    backRollerDiameterMm: 20, backRollerRpm: 100
  }), /Orta silindir/);
});

test("target draft and reference back rpm calculate required middle and front rpm", () => {
  const result = ringRollerSpeedsForTargetDraft({
    targetTotalDraft: 20, targetBreakDraft: 1.25,
    frontRollerDiameterMm: 30, middleRollerDiameterMm: 25, backRollerDiameterMm: 20,
    backRollerRpm: 100
  });
  assert.equal(result.mainDraftRatio, 16);
  assert.ok(Math.abs(result.middleRollerRpm - 100) < 1e-12);
  assert.ok(result.frontRollerRpm > result.middleRollerRpm);
  assert.throws(() => ringRollerSpeedsForTargetDraft({
    targetTotalDraft: 1.2, targetBreakDraft: 1.3,
    frontRollerDiameterMm: 30, middleRollerDiameterMm: 25, backRollerDiameterMm: 20,
    backRollerRpm: 100
  }), /büyük olmalıdır/);
  assert.throws(() => ringRollerSpeedsForTargetDraft({
    targetTotalDraft: 20, targetBreakDraft: 1,
    frontRollerDiameterMm: 30, middleRollerDiameterMm: 25, backRollerDiameterMm: 20,
    backRollerRpm: 100
  }), /1'den büyük/);
});

test("drafting calculations are registered in the canonical Rieter RING engine", () => {
  const engine = createRieterRingCalculationEngine();
  assert.equal(engine.list().length, 111);
  assert.equal(engine.run("ring.draft.from-linear-density", { inputTex: 500, outputTex: 25 }).value, 20);
  assert.equal(engine.run("ring.draft.required-input-tex", { outputTex: 25, targetDraft: 20 }).value, 500);
  assert.ok(Math.abs(engine.run("ring.roller.surface-speed", { diameterMm: 30, rpm: 1000 }).value - Math.PI * 30) < 1e-12);
  assert.equal(engine.run("ring.draft.from-roller-speeds", {
    frontRollerDiameterMm: 30, frontRollerRpm: 1000, backRollerDiameterMm: 25, backRollerRpm: 240
  }).value, 5);
  const zoneInputs = {
    frontRollerDiameterMm: 30, frontRollerRpm: 1000,
    middleRollerDiameterMm: 25, middleRollerRpm: 300,
    backRollerDiameterMm: 20, backRollerRpm: 100
  };
  assert.ok(Math.abs(engine.run("ring.draft.break-from-roller-speeds", zoneInputs).value - 3.75) < 1e-12);
  assert.ok(Math.abs(engine.run("ring.draft.main-from-roller-speeds", zoneInputs).value - 4) < 1e-12);
  assert.ok(Math.abs(engine.run("ring.draft.total-from-three-roller-speeds", zoneInputs).value - 15) < 1e-12);
  const reverseInputs = {
    targetTotalDraft: 20, targetBreakDraft: 1.25,
    frontRollerDiameterMm: 30, middleRollerDiameterMm: 25, backRollerDiameterMm: 20,
    backRollerRpm: 100
  };
  assert.ok(Math.abs(engine.run("ring.draft.reverse-middle-rpm", reverseInputs).value - 100) < 1e-12);
  assert.ok(Math.abs(engine.run("ring.draft.reverse-main-ratio", reverseInputs).value - 16) < 1e-12);
  assert.ok(engine.run("ring.draft.reverse-front-rpm", reverseInputs).value > 0);
  assert.throws(() => engine.run("ring.draft.from-linear-density", { inputTex: 500, outputTex: 25, extra: 1 }), /Unknown inputs/);
});

test("drafting formulas reject overflowed intermediate and final results", () => {
 assert.throws(() => rollerSurfaceSpeedMPerMin(Number.MAX_VALUE, Number.MAX_VALUE), /sonlu/);
 assert.throws(() => ringDraftFromLinearDensity(Number.MAX_VALUE, Number.MIN_VALUE), /sonlu/);
 assert.throws(() => requiredInputTexForDraft(Number.MAX_VALUE, 2), /sonlu/);
 assert.throws(() => ringDraftZonesFromRollerSpeeds({
  frontRollerDiameterMm: Number.MAX_VALUE, frontRollerRpm: 1,
  middleRollerDiameterMm: 2, middleRollerRpm: 1,
  backRollerDiameterMm: 1, backRollerRpm: Number.MIN_VALUE
 }), /sonlu/);
});

test("reverse drafting rejects overflow in derived main draft and roller rpm", () => {
 assert.throws(() => ringRollerSpeedsForTargetDraft({
  targetTotalDraft: 1e10, targetBreakDraft: 1.1,
  frontRollerDiameterMm: 1, middleRollerDiameterMm: 1, backRollerDiameterMm: 1,
  backRollerRpm: Number.MAX_VALUE
 }), /sonlu/);
});

test("reverse drafting rejects a finite surface speed whose calculated roller rpm overflows", () => {
 assert.throws(() => ringRollerSpeedsForTargetDraft({
  targetTotalDraft: 1e308, targetBreakDraft: 2,
  frontRollerDiameterMm: 1, middleRollerDiameterMm: 1, backRollerDiameterMm: 1,
  backRollerRpm: 100
 }), /sonlu/);
});
