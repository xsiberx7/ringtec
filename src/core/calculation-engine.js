// Stable orchestration facade for every RINGTEX calculation module.
// Modules contribute definitions; this engine owns registration, validation and execution.
import { createCalculationRegistry, registerCalculation, listCalculations, runRegisteredCalculation } from "./calculation-registry.js";

export function createCalculationEngine({ domain = "ring-spinning" } = {}) {
  const registry = createCalculationRegistry();
  const engine = {
    domain,
    register(definition) {
      if (definition.domain !== domain) throw new Error("Calculation belongs to another engine domain.");
      return registerCalculation(registry, definition);
    },
    registerMany(definitions) {
      if (!Array.isArray(definitions)) throw new Error("Definitions must be an array.");
      const before = new Map(registry);
      try { return definitions.map((definition) => engine.register(definition)); }
      catch (error) { registry.clear(); for (const [key, value] of before) registry.set(key, value); throw error; }
    },
    run(id, values) {
      const definition = registry.get(id);
      if (!definition) throw new Error("Unknown calculation: " + id);
      const result = runRegisteredCalculation(registry, id, values);
      return Object.freeze({ ...result, inputs: Object.freeze({ ...result.inputs }), assumptions: Object.freeze([...result.assumptions]) });
    },
    list() { return listCalculations(registry); },
    has(id) { return registry.has(id); },
    get(id) {
      const definition = registry.get(id);
      if (!definition) return null;
      const { calculate, ...metadata } = definition;
      return Object.freeze(metadata);
    }
  };
  return Object.freeze(engine);
}
