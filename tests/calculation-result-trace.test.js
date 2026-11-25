import test from "node:test";
import assert from "node:assert/strict";
import { createRieterRingCalculationEngine } from "../src/core/rieter-ring-calculation-engine.js";

test("calculation results preserve trace metadata and explicit inputs", () => {
  const engine = createRieterRingCalculationEngine();
  const entry = engine.list().find((item) => item.inputs.some((spec) => spec.type === "number" && spec.required !== false));
  assert.ok(entry, "inventory must contain a calculation with required numeric input");
  const values = Object.fromEntries(entry.inputs.map((spec) => {
    if (spec.required === false) return null;
    if (spec.type === "number") return [spec.name, spec.min !== undefined && spec.min > 0 ? spec.min : 1];
    if (spec.type === "boolean") return [spec.name, false];
    if (spec.enum) return [spec.name, spec.enum[0]];
    return [spec.name, "test"];
  }).filter(Boolean));
  // Select a known, uncomplicated calculation to keep the trace check deterministic.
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

test("result trace uses the calculation metadata without fabricating attribution", () => {
  const engine = createRieterRingCalculationEngine();
  for (const definition of engine.list()) {
    assert.ok(Object.hasOwn(definition, "source"));
    assert.ok(Object.hasOwn(definition, "formula"));
    assert.ok(Object.hasOwn(definition, "version"));
    assert.ok(Array.isArray(definition.assumptions));
  }
});
