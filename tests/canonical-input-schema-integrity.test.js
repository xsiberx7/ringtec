import test from "node:test";
import assert from "node:assert/strict";
import { createRieterRingCalculationEngine } from "../src/core/rieter-ring-calculation-engine.js";

test("canonical input schemas use supported types and explicit required flags", () => {
  const engine = createRieterRingCalculationEngine();
  for (const definition of engine.list()) {
    for (const input of definition.inputs) {
      assert.ok(input && typeof input.name === "string" && input.name.trim(), definition.id + " has an invalid input name");
      if (input.type !== undefined) assert.ok(["number", "string", "boolean"].includes(input.type), definition.id + "." + input.name + " has an unsupported type");
      if (input.required !== undefined) assert.equal(typeof input.required, "boolean", definition.id + "." + input.name + " required flag must be boolean");
      if (input.integer !== undefined) {
        assert.equal(typeof input.integer, "boolean", definition.id + "." + input.name + " integer flag must be boolean");
        assert.equal(input.type ?? "number", "number", definition.id + "." + input.name + " integer constraint requires numeric input");
      }
      if (input.min !== undefined) assert.ok(typeof input.min === "number" && Number.isFinite(input.min), definition.id + "." + input.name + " minimum must be finite");
      if (input.max !== undefined) assert.ok(typeof input.max === "number" && Number.isFinite(input.max), definition.id + "." + input.name + " maximum must be finite");
      if (input.min !== undefined && input.max !== undefined) assert.ok(input.min <= input.max, definition.id + "." + input.name + " has an inverted range");
      if (input.enum !== undefined) {
        assert.ok(Array.isArray(input.enum) && input.enum.length > 0, definition.id + "." + input.name + " enum must be non-empty");
        assert.equal(new Set(input.enum).size, input.enum.length, definition.id + "." + input.name + " enum values must be unique");
      }
    }
  }
});

test("input schema audit rejects unknown input names and missing required values", () => {
  const engine = createRieterRingCalculationEngine();
  assert.throws(() => engine.run("ring.roving.count-to-tex", { value: 20, unit: "Nm", guessedMachineSetting: 1 }), /Unknown inputs/);
  assert.throws(() => engine.run("ring.roving.count-to-tex", { value: 20 }), /Missing input: unit/);
});
