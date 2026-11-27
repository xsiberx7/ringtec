import test from "node:test";
import assert from "node:assert/strict";
import { createRieterRingCalculationEngine } from "../src/core/rieter-ring-calculation-engine.js";
import { elastaneLinearDensityToTex, elastaneYarnYieldFromMass, elastanePercentFromTex, elastaneInventoryYieldBalance } from "../src/core/core-yarn-calculations.js";
import { calculateElastaneBobbinYield, calculateElastaneStockYield, calculateElastaneInventoryYield } from "../src/ui/elastane-yield-form.js";

const engine = () => createRieterRingCalculationEngine();
const base = {
  elastaneCount: "40", elastaneUnit: "denier", elastaneDraftRatio: "3,5",
  yarnCount: "30", yarnUnit: "ne", elastaneLossPercent: "0"
};

test("elastane linear-density conversions and mass-yield equations are explicit", () => {
  assert.equal(elastaneLinearDensityToTex(40, "denier"), 40 / 9);
  assert.equal(elastaneLinearDensityToTex(250, "dtex"), 25);
  assert.equal(elastaneLinearDensityToTex(4, "tex"), 4);
  assert.equal(elastaneYarnYieldFromMass(1, 5, 0).theoreticalYarnKg, 20);
  assert.equal(elastanePercentFromTex(20, 1), 5);
  assert.throws(() => elastaneLinearDensityToTex(40, "unsupported"));
  assert.throws(() => elastaneYarnYieldFromMass(1, 100, 0));
});

test("bobbin calculation uses net elastane mass after tare and bobbin count", () => {
  const result = calculateElastaneBobbinYield(engine(), {
    ...base, grossBobbinGrams: "1250", emptyBobbinTareGrams: "80", bobbinCount: "2"
  });
  assert.equal(result.netPerBobbinGrams, 1170);
  assert.equal(result.elastaneMassKg, 2.34);
  assert.ok(Math.abs(result.finalYarnKg - 36.27) < 0.03);
  assert.ok(result.sheathKg > result.usableElastaneKg);
});

test("stock calculation supports loss scenario and Turkish decimal comma", () => {
  const result = calculateElastaneStockYield(engine(), {
    ...base, stockElastaneKg: "10,5", elastaneLossPercent: "2,5"
  });
  assert.equal(result.elastaneMassKg, 10.5);
  assert.ok(Math.abs(result.usableElastaneKg - 10.2375) < 1e-10);
  assert.ok(result.finalYarnKg > 0);
  assert.equal(result.elastanePercent, result.finalElastaneTex / result.yarnTex * 100);
});

test("bobbin and stock forms reject invalid inputs and impossible compositions", () => {
  assert.throws(() => calculateElastaneBobbinYield(engine(), {
    ...base, grossBobbinGrams: "50", emptyBobbinTareGrams: "80", bobbinCount: "1"
  }));
  assert.throws(() => calculateElastaneStockYield(engine(), {
    ...base, stockElastaneKg: "10", elastaneDraftRatio: "1"
  }));
  assert.throws(() => calculateElastaneStockYield(engine(), {
    ...base, stockElastaneKg: "10", elastaneLossPercent: "101"
  }));
});


test("draft can be derived from editable delivery and elastane feed speeds", () => {
  const result = calculateElastaneStockYield(engine(), {
    ...base,
    draftMethod: "speeds",
    deliverySpeedMMin: "20,0",
    elastaneFeedSpeedMMin: "5,0",
    stockElastaneKg: "2",
    elastaneLossPercent: "0"
  });
  assert.equal(result.draftRatio, 4);
  assert.ok(result.finalElastaneTex > 0);
  assert.ok(result.elastanePercent > 0 && result.elastanePercent < 100);
});


test("inventory yield is limited by the first exhausted material and reports both leftovers", () => {
  const result = elastaneInventoryYieldBalance({
    elastaneStockKg: 10, sheathStockKg: 100, finalElastanePercent: 5, elastaneLossPercent: 2
  });
  assert.equal(result.limitingComponent, "elastane");
  assert.ok(Math.abs(result.maxYarnKg - 196) < 1e-10);
  assert.ok(Math.abs(result.elastaneGrossConsumedKg - 10) < 1e-10);
  assert.ok(Math.abs(result.elastaneInYarnKg - 9.8) < 1e-10);
  assert.ok(Math.abs(result.elastaneLossKg - 0.2) < 1e-10);
  assert.ok(Math.abs(result.elastaneRemainingKg) < 1e-10);
  assert.ok(Math.abs(result.sheathConsumedKg - 186.2) < 1e-10);
  assert.ok(Math.abs(result.sheathRemainingKg - (100 - 186.2)) < 1e-10);
});

test("inventory yield switches to sheath as the limiting component and validates inputs", () => {
  const result = elastaneInventoryYieldBalance({
    elastaneStockKg: 20, sheathStockKg: 20, finalElastanePercent: 5, elastaneLossPercent: 0
  });
  assert.equal(result.limitingComponent, "sheath");
  assert.equal(result.maxYarnKg, 20 / 0.95);
  assert.ok(result.elastaneRemainingKg > 0);
  assert.equal(result.sheathRemainingKg, 0);
  assert.throws(() => elastaneInventoryYieldBalance({elastaneStockKg:0,sheathStockKg:1,finalElastanePercent:5}));
  assert.throws(() => elastaneInventoryYieldBalance({elastaneStockKg:1,sheathStockKg:1,finalElastanePercent:100}));
  assert.throws(() => elastaneInventoryYieldBalance({elastaneStockKg:1,sheathStockKg:1,finalElastanePercent:5,elastaneLossPercent:100}));
});

test("inventory yield form derives elastane share from entered count and draft", () => {
  const result = calculateElastaneInventoryYield(engine(), {
    ...base, inventoryElastaneKg: "10", sheathStockKg: "250", elastaneLossPercent: "2"
  });
  assert.ok(result.maxYarnKg > 0);
  assert.equal(result.finalElastanePercent, result.elastanePercent);
  assert.ok(result.elastaneRemainingKg >= 0);
  assert.ok(result.sheathRemainingKg >= 0);
});
