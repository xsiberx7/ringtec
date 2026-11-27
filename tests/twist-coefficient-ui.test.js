import test from "node:test";
import assert from "node:assert/strict";
import { createRieterRingCalculationEngine } from "../src/core/rieter-ring-calculation-engine.js";
import { twistCoefficient } from "../src/core/skill-calculations.js";

test("twist coefficient uses explicit metric and English conventions", () => {
  const engine = createRieterRingCalculationEngine();
  const input = { yarnTex: 20, twistTpm: 800 };
  const expected = twistCoefficient(20, 800);
  const metric = engine.run("ring.twist.coefficient.metric", input);
  const english = engine.run("ring.twist.coefficient.english", input);
  assert.equal(metric.value, expected.alphaMetric);
  assert.equal(english.value, expected.alphaEnglish);
  const expectedMetric = 800 / Math.sqrt(1000 / 20);
  const expectedEnglish = (800 / 39.3701) / Math.sqrt(590.5 / 20);
  assert.ok(Math.abs(metric.value - expectedMetric) < 1e-12);
  assert.ok(Math.abs(english.value - expectedEnglish) < 1e-12);
  assert.match(metric.formula, /TPM \/ sqrt\(Nm\)/);
  assert.match(metric.assumptions.join(" "), /convention/i);
});

test("twist coefficient rejects zero, non-finite and undeclared values", () => {
  const engine = createRieterRingCalculationEngine();
  assert.throws(() => engine.run("ring.twist.coefficient.metric", { yarnTex: 20, twistTpm: 0 }));
  assert.throws(() => engine.run("ring.twist.coefficient.english", { yarnTex: 20, twistTpm: 800, extra: 1 }), /Unknown inputs/);
});
