import test from "node:test";
import assert from "node:assert/strict";
import { createCalculationRegistry, registerCalculation, getCalculation, listCalculations, runRegisteredCalculation } from "../src/core/calculation-registry.js";

const definition = {
  id: "ring.test.linear",
  label: "Ring test calculation",
  domain: "ring-spinning",
  inputs: [{ name: "speed" }, { name: "factor" }],
  outputUnit: "rpm",
  formula: "speed × factor",
  version: "1.0.0",
  source: "Test-only fixture",
  assumptions: ["Deterministic test inputs"],
  calculate: ({ speed, factor }) => speed * factor
};

test("registry accepts only ring-spinning definitions and preserves metadata", () => {
  const registry = createCalculationRegistry();
  const added = registerCalculation(registry, definition);
  assert.equal(getCalculation(registry, definition.id), added);
  assert.equal(listCalculations(registry).length, 1);
  assert.throws(() => registerCalculation(registry, { ...definition, id: "outside", domain: "weaving" }));
  assert.throws(() => registerCalculation(registry, definition));
});

test("registered calculation returns value, unit, source and traceable inputs", () => {
  const registry = createCalculationRegistry();
  registerCalculation(registry, definition);
  assert.deepEqual(runRegisteredCalculation(registry, definition.id, { speed: 100, factor: 2 }), {
    calculationId: "ring.test.linear",
    domain: "ring-spinning",
    value: 200,
    unit: "rpm",
    formula: "speed × factor",
    version: "1.0.0",
    source: "Test-only fixture",
    assumptions: ["Deterministic test inputs"],
    inputs: { speed: 100, factor: 2 }
  });
  assert.throws(() => runRegisteredCalculation(registry, definition.id, { speed: 100 }));
  assert.throws(() => runRegisteredCalculation(registry, "missing", {}));
});
