// Stable orchestration facade for every RINGTEX calculation module.
// Modules contribute definitions; this engine owns registration, validation and execution.
function publicMetadata(definition) {
  if (!definition) return null;
  const { calculate, ...metadata } = definition;
  return Object.freeze(metadata);
}

function snapshotDefinitions(definitions) {
  if (!Array.isArray(definitions)) throw new Error("Definitions must be an array.");
  const length = Object.getOwnPropertyDescriptor(definitions, "length")?.value;
  if (!Number.isSafeInteger(length) || length < 0) throw new Error("Definitions array has an invalid length.");
  for (const key of Reflect.ownKeys(definitions)) {
    if (key === "length") continue;
    if (typeof key !== "string" || !/^(0|[1-9]\d*)$/.test(key) || Number(key) >= length) {
      throw new Error("Definitions array may contain only indexed entries.");
    }
    const descriptor = Object.getOwnPropertyDescriptor(definitions, key);
    if (!descriptor?.enumerable || !Object.hasOwn(descriptor, "value")) {
      throw new Error("Definition entries must be enumerable data properties.");
    }
  }
  const snapshot = [];
  for (let index = 0; index < length; index++) {
    const descriptor = Object.getOwnPropertyDescriptor(definitions, String(index));
    if (!descriptor) throw new Error("Definitions array must not contain empty slots.");
    snapshot.push(descriptor.value);
  }
  return snapshot;
}
import { createCalculationRegistry, registerCalculation, listCalculations, runRegisteredCalculation } from "./calculation-registry.js";

export function createCalculationEngine({ domain = "ring-spinning" } = {}) {
  if (domain !== "ring-spinning") throw new Error("Only the ring-spinning engine domain is supported.");
  const registry = createCalculationRegistry();
  const engine = {
    domain,
    register(definition) {
      // The registry validates own data descriptors before reading definition fields.
      // Avoid a facade-level property read that could execute an untrusted getter.
      return publicMetadata(registerCalculation(registry, definition));
    },
    registerMany(definitions) {
      const safeDefinitions = snapshotDefinitions(definitions);
      const before = new Map(registry);
      try { return Object.freeze(safeDefinitions.map((definition) => engine.register(definition))); }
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
      return publicMetadata(definition);
    }
  };
  return Object.freeze(engine);
}
