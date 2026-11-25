import test from "node:test";
import assert from "node:assert/strict";
import { createRieterRingCalculationEngine } from "../src/core/rieter-ring-calculation-engine.js";
import { calculateHalfCopFillYield } from "../src/ui/half-cop-yield-form.js";

test("calculates additional yarn kilograms for 1824 equal half-cops", () => {
  const engine = createRieterRingCalculationEngine();
  const result = calculateHalfCopFillYield(engine, {
    spindleCount: "1824",
    fullCopNetGrams: "100",
    currentCopNetGrams: "50"
  });
  assert.equal(result.additionalYarnKg, 91.2);
  assert.equal(result.additionalGramsPerCop, 50);
});

test("accepts Turkish decimal commas and editable spindle count", () => {
  const result = calculateHalfCopFillYield(createRieterRingCalculationEngine(), {
    spindleCount: "1000",
    fullCopNetGrams: "125,5",
    currentCopNetGrams: "25,5"
  });
  assert.equal(result.additionalYarnKg, 100);
});

test("rejects equal or heavier current half-cop mass and fractional spindle counts", () => {
  const engine = createRieterRingCalculationEngine();
  assert.throws(() => calculateHalfCopFillYield(engine, { spindleCount: "1824", fullCopNetGrams: "50", currentCopNetGrams: "50" }));
  assert.throws(() => calculateHalfCopFillYield(engine, { spindleCount: "1824,5", fullCopNetGrams: "100", currentCopNetGrams: "50" }));
});
