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
  assert.deepEqual(result.inputs, Object.assign(Object.create(null), { value: 20, unit: "Nm" }));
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


test("calculation identity is an immutable descriptor consistent with result trace fields", () => {
  const engine = createRieterRingCalculationEngine();
  const result = engine.run("ring.roving.count-to-tex", { value: 20, unit: "Nm" });
  assert.deepEqual(result.identity, {
    id: result.calculationId,
    domain: result.domain,
    version: result.version,
    formula: result.formula,
    outputUnit: result.unit,
  });
  assert.ok(Object.isFrozen(result.identity));
  assert.throws(() => { result.identity.version = "changed"; }, TypeError);
  assert.throws(() => { result.identity.id = "other"; }, TypeError);
});


test("result trace envelope exposes a complete immutable and internally aligned contract", async () => {
  const { createCalculationEngine } = await import("../src/core/calculation-engine.js");
  const engine = createCalculationEngine();
  engine.register({
    id: "ring.test.trace-envelope",
    label: "Trace envelope fixture",
    domain: "ring-spinning",
    inputs: [{ name: "amount", type: "number", required: true }],
    outputUnit: "tex",
    formula: "amount × 2",
    version: "1.0.0",
    source: "trace fixture",
    provenance: { sourceType: "test", reference: "fixture-77", revision: "1" },
    assumptions: ["fixture only"],
    calculate: ({ amount }) => amount * 2,
  });

  const result = engine.run("ring.test.trace-envelope", { amount: 12 });
  assert.deepEqual(Object.keys(result), [
    "calculationId", "identity", "domain", "value", "unit", "formula",
    "version", "source", "provenance", "assumptions", "inputs",
  ]);
  assert.equal(result.calculationId, result.identity.id);
  assert.equal(result.domain, result.identity.domain);
  assert.equal(result.version, result.identity.version);
  assert.equal(result.formula, result.identity.formula);
  assert.equal(result.unit, result.identity.outputUnit);
  assert.equal(result.value, 24);
  assert.equal(Object.getPrototypeOf(result.inputs), null);
  assert.deepEqual(result.inputs, Object.assign(Object.create(null), { amount: 12 }));
  assert.deepEqual(result.provenance, {
    sourceType: "test", reference: "fixture-77", revision: "1",
  });
  for (const value of [result, result.identity, result.provenance, result.assumptions, result.inputs]) {
    assert.ok(Object.isFrozen(value));
  }
  assert.throws(() => { result.provenance.reference = "changed"; }, TypeError);
  assert.throws(() => { result.assumptions.push("changed"); }, TypeError);
  assert.throws(() => { result.inputs.amount = 99; }, TypeError);
});
