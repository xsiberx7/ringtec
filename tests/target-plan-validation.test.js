import test from "node:test";
import assert from "node:assert/strict";
import { createRieterRingCalculationEngine } from "../src/core/rieter-ring-calculation-engine.js";
import { calculateTargetProductionPlan } from "../src/ui/target-production-screen.js";

const raw = { machineSpindleCount:"1000",activeSpindleCount:"900",yarnCount:"20",yarnUnit:"tex",spindleRpm:"18000",twistTpm:"900",fullCopNetGrams:"100",targetNetKg:"1000",currentNetKg:"0",efficiencyPercent:"85",wastePercent:"1" };
test("target planner rejects active spindle count exceeding installed count", () => {
  assert.throws(() => calculateTargetProductionPlan(createRieterRingCalculationEngine(), {...raw, activeSpindleCount:"1001"}), /aşamaz/);
});
test("target planner rejects out-of-range efficiency and waste percentages", () => {
  assert.throws(() => calculateTargetProductionPlan(createRieterRingCalculationEngine(), {...raw, efficiencyPercent:"101"}), /0 ile 100/);
  assert.throws(() => calculateTargetProductionPlan(createRieterRingCalculationEngine(), {...raw, wastePercent:"-1"}), /0 ile 100/);
});
test("target planner rejects nonpositive production target", () => {
  assert.throws(() => calculateTargetProductionPlan(createRieterRingCalculationEngine(), {...raw, targetNetKg:"0"}), /sıfırdan büyük/);
});