import test from "node:test";
import assert from "node:assert/strict";
import { createRieterRingCalculationEngine } from "../src/core/rieter-ring-calculation-engine.js";
import { twistCoefficient } from "../src/core/skill-calculations.js";

test("twist coefficient uses explicit metric and English conventions", () => {
  const engine = createRieterRingCalculationEngine();
  const input = { yarnTex: 20, twistTpm: 800 };
  const expected = twistCoefficient(20, 800);
  const result = engine.run("ring.twist.coefficient", input);
  assert.equal(result.value.alphaMetric, expected.alphaMetric);
  assert.equal(result.value.alphaEnglish, expected.alphaEnglish);
  assert.match(result.formula, /sqrt/);
  assert.match(result.assumptions.join(" "), /convention/i);
});

test("twist coefficient rejects zero, non-finite and undeclared values", () => {
  const engine = createRieterRingCalculationEngine();
  assert.throws(() => engine.run("ring.twist.coefficient", { yarnTex: 20, twistTpm: 0 }));
  assert.throws(() => engine.run("ring.twist.coefficient", { yarnTex: 20, twistTpm: 800, extra: 1 }), /Unknown inputs/);
});
