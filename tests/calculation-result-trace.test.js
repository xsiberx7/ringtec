import test from "node:test";
import assert from "node:assert/strict";
import { createRieterRingCalculationEngine } from "../src/core/rieter-ring-calculation-engine.js";

test("calculation results preserve trace metadata and explicit inputs", () => {
  const engine = createRieterRingCalculationEngine();
  const id = "ring.roving.count-to-tex";
  const result = engine.run(id, { value: 20, unit: "Nm" });
  const definition = engine.get(id);
  assert.equal(result.calculationId, id);
  assert.equal(result.domain, "ring-spinning");
  assert.equal(result.unit, definition.outputUnit);
  assert.equal(result.formula, definition.formula);
  assert.equal(result.version, definition.version);
  assert.equal(result.source, definition.source);
  assert.deepEqual(result.assumptions, [...definition.assumptions]);
  assert.deepEqual(result.inputs, { value: 20, unit: "Nm" });
  assert.ok(Object.isFrozen(result));
  assert.ok(Object.isFrozen(result.inputs));
  assert.ok(Object.isFrozen(result.assumptions));
});

test("canonical metadata is carried consistently into result traces", () => {
  const engine = createRieterRingCalculationEngine();
  for (const definition of engine.list()) {
    assert.ok(Object.hasOwn(definition, "source"));
    assert.ok(Object.hasOwn(definition, "formula"));
    assert.ok(Object.hasOwn(definition, "version"));
    assert.ok(Array.isArray(definition.assumptions));
  }
});
