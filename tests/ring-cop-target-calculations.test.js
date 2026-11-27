import test from "node:test";
import assert from "node:assert/strict";
import { createRieterRingCalculationEngine } from "../src/core/rieter-ring-calculation-engine.js";
import { requiredRingCopCountForTarget, plannedRingCopNetMassKg, ringCopTargetPlan, compareRingCopTargetCounts } from "../src/core/ring-cop-target-calculations.js";

test("target cop count rounds upward to meet net mass target", () => {
  assert.equal(requiredRingCopCountForTarget({ targetNetKg: 100, netCopGrams: 1250 }), 80);
  assert.equal(requiredRingCopCountForTarget({ targetNetKg: 100, netCopGrams: 1200 }), 84);
});

test("planned net mass is based on net cop mass and integer cop count", () => {
  assert.equal(plannedRingCopNetMassKg({ copCount: 80, netCopGrams: 1250 }), 100);
  assert.equal(plannedRingCopNetMassKg({ copCount: 84, netCopGrams: 1200 }), 100.8);
});

test("target plan reports surplus from whole-cop rounding", () => {
  const plan = ringCopTargetPlan({ targetNetKg: 100, netCopGrams: 1200 });
  assert.equal(plan.requiredCopCount, 84);
  assert.equal(plan.plannedNetKg, 100.8);
  assert.ok(Math.abs(plan.surplusNetKg - 0.8) < 1e-10);
});

test("A/B cop target comparison returns count A minus count B", () => {
  assert.equal(compareRingCopTargetCounts({ targetNetKg: 100, netCopGramsA: 1000, netCopGramsB: 2000 }), 50);
  assert.equal(compareRingCopTargetCounts({ targetNetKg: 100, netCopGramsA: 2000, netCopGramsB: 1000 }), -50);
  assert.equal(compareRingCopTargetCounts({ targetNetKg: 100, netCopGramsA: 1250, netCopGramsB: 1250 }), 0);
});

test("invalid masses and non-integer cop counts are rejected", () => {
  assert.throws(() => requiredRingCopCountForTarget({ targetNetKg: 0, netCopGrams: 1000 }));
  assert.throws(() => requiredRingCopCountForTarget({ targetNetKg: 1, netCopGrams: 0 }));
  assert.throws(() => plannedRingCopNetMassKg({ copCount: 1.5, netCopGrams: 1000 }));
  assert.throws(() => plannedRingCopNetMassKg({ copCount: 0, netCopGrams: 1000 }));
});

test("cop target calculations are registered in canonical engine", () => {
  const engine = createRieterRingCalculationEngine();
  assert.equal(engine.list().length, 111);
  assert.equal(engine.run("ring.package.required-cop-count", { targetNetKg: 100, netCopGrams: 1200 }).value, 84);
  assert.equal(engine.run("ring.package.planned-net-mass", { copCount: 84, netCopGrams: 1200 }).value, 100.8);
  assert.equal(engine.run("ring.package.compare-target-cop-counts", { targetNetKg: 100, netCopGramsA: 1000, netCopGramsB: 2000 }).value, 50);
  assert.equal(engine.run("ring.package.net-cop-weight", { grossBobbinGrams: 1280, cardboardTubeTareGrams: 80 }).value, 1200);
  assert.equal(engine.has("ring.energy.specific"), false);
});

test("cop count and planned mass reject unsafe integer and overflow boundaries", () => {
  assert.throws(() => requiredRingCopCountForTarget({ targetNetKg: Number.MAX_VALUE, netCopGrams: Number.MIN_VALUE }));
  assert.throws(() => plannedRingCopNetMassKg({ copCount: Number.MAX_SAFE_INTEGER + 1, netCopGrams: 1000 }));
  assert.throws(() => plannedRingCopNetMassKg({ copCount: Number.MAX_SAFE_INTEGER, netCopGrams: Number.MAX_VALUE }));
  assert.throws(() => ringCopTargetPlan({ targetNetKg: Number.MAX_VALUE, netCopGrams: Number.MIN_VALUE }));
});
