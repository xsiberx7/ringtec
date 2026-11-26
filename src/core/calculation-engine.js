// Stable orchestration facade for every RINGTEX calculation module.
// Modules contribute definitions; this engine owns registration, validation and execution.
import { createCalculationRegistry, registerCalculation, listCalculations, runRegisteredCalculation } from "./calculation-registry.js";

export function createCalculationEngine({ domain = "ring-spinning" } = {}) {
  if (domain !== "ring-spinning") throw new Error("Only the ring-spinning engine domain is supported.");
  const registry = createCalculationRegistry();
  const engine = {
    domain,
    register(definition) {
      // The registry validates own data descriptors before reading definition fields.
      // Avoid a facade-level property read that could execute an untrusted getter.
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
    list() {
      // Return a detached, immutable inventory snapshot; never expose registry entries or executors.
      return Object.freeze(listCalculations(registry).map((metadata) => Object.freeze(metadata)));
    },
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
