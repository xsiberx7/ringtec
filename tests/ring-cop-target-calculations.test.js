import test from "node:test";
import assert from "node:assert/strict";
import { createRieterRingCalculationEngine } from "../src/core/rieter-ring-calculation-engine.js";
import { requiredRingCopCountForTarget, plannedRingCopNetMassKg, ringCopTargetPlan } from "../src/core/ring-cop-target-calculations.js";

test("target cop count rounds upward to meet net mass target", () => {
  assert.equal(requiredRingCopCountForTarget({ targetNetKg: 100, netCopGrams: 1250 }), 80);
  assert.equal(requiredRingCopCountForTarget({ targetNetKg: 100, netCopGrams: 1200 }), 84);
});

test("planned net mass is based on net cop mass and integer cop count", () => {
  assert.equal(plannedRingCopNetMassKg({ copCount: 80, netCopGrams: 1250 }), 100);
  assert.equal(plannedRingCopNetMassKg({ copCount: 84, netCopGrams: 1200 }), 100.8);
});

test("target plan reports surplus from whole-cop rounding", () => {
  assert.deepEqual(ringCopTargetPlan({ targetNetKg: 100, netCopGrams: 1200 }), { requiredCopCount: 84, plannedNetKg: 100.8, surplusNetKg: 0.8 });
});

test("invalid masses and non-integer cop counts are rejected", () => {
  assert.throws(() => requiredRingCopCountForTarget({ targetNetKg: 0, netCopGrams: 1000 }));
  assert.throws(() => requiredRingCopCopCountForTarget({ targetNetKg: 1, netCopGrams: 0 }));
  assert.throws(() => plannedRingCopNetMassKg({ copCount: 1.5, netCopGrams: 1000 }));
  assert.throws(() => plannedRingCopNetMassKg({ copCount: 0, netCopGrams: 1000 }));
});

test("cop target calculations are registered in canonical engine", () => {
  const engine = createRieterRingCalculationEngine();
  assert.equal(engine.list().length, 77);
  assert.equal(engine.run("ring.package.required-cop-count", { targetNetKg: 100, netCopGrams: 1200 }).value, 84);
  assert.equal(engine.run("ring.package.planned-net-mass", { copCount: 84, netCopGrams: 1200 }).value, 100.8);
  assert.equal(engine.run("ring.package.net-cop-weight", { grossBobbinGrams: 1280, cardboardTubeTareGrams: 80 }).value, 1200);
  assert.equal(engine.has("ring.energy.specific"), false);
});
