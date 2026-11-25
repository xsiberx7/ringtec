// Stable orchestration facade for every RINGTEX calculation module.
// Modules contribute definitions; this engine owns registration, validation and execution.
import { createCalculationRegistry, registerCalculation, listCalculations, runRegisteredCalculation } from "./calculation-registry.js";

function validateSchema(inputs) {
  if (!Array.isArray(inputs)) throw new Error("Calculation inputs must be an array.");
  const names = new Set();
  for (const input of inputs) {
    if (!input || typeof input.name !== "string" || !input.name.trim()) throw new Error("Every input needs a name.");
    if (names.has(input.name)) throw new Error("Duplicate input name: " + input.name);
    names.add(input.name);
    if (input.type && !["number", "string", "boolean"].includes(input.type)) throw new Error("Unsupported input type: " + input.type);
    if (input.min !== undefined && input.max !== undefined && input.min > input.max) throw new Error("Invalid input range: " + input.name);
  }
}
function validateInputs(definition, values) {
  if (!values || typeof values !== "object" || Array.isArray(values)) throw new Error("Calculation inputs must be an object.");
  const prototype = Object.getPrototypeOf(values);
  if (prototype !== Object.prototype && prototype !== null) throw new Error("Calculation inputs must be a plain object.");
  const allowed = new Set(definition.inputs.map(({ name }) => name));
  const safeValues = {};
  for (const key of Reflect.ownKeys(values)) {
    if (typeof key !== "string") throw new Error("Calculation input keys must be strings.");
    const descriptor = Object.getOwnPropertyDescriptor(values, key);
    if (!descriptor?.enumerable || !Object.hasOwn(descriptor, "value")) throw new Error("Calculation inputs must be enumerable data properties.");
    if (!allowed.has(key)) throw new Error("Unknown inputs: " + key);
    Object.defineProperty(safeValues, key, { value: descriptor.value, enumerable: true, writable: true, configurable: true });
  }
  for (const spec of definition.inputs) {
    const value = Object.hasOwn(safeValues, spec.name) ? safeValues[spec.name] : undefined;
    if (value === undefined) {
      if (spec.required !== false) throw new Error("Missing input: " + spec.name);
      continue;
    }
    const type = spec.type ?? "number";
    if (typeof value !== type || (type === "number" && !Number.isFinite(value))) throw new Error("Invalid input type/value: " + spec.name);
    if (type === "number" && spec.integer && !Number.isInteger(value)) throw new Error(spec.name + " must be an integer.");
    if (type === "number" && spec.min !== undefined && value < spec.min) throw new Error(spec.name + " is below its minimum.");
    if (type === "number" && spec.max !== undefined && value > spec.max) throw new Error(spec.name + " exceeds its maximum.");
    if (spec.enum && !spec.enum.includes(value)) throw new Error("Unsupported value for " + spec.name);
  }
  return safeValues;
}

export function createCalculationEngine({ domain = "ring-spinning" } = {}) {
  const registry = createCalculationRegistry();
  const engine = {
    domain,
    register(definition) {
      if (definition.domain !== domain) throw new Error("Calculation belongs to another engine domain.");
      validateSchema(definition.inputs);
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
      const safeValues = validateInputs(definition, values);
      const result = runRegisteredCalculation(registry, id, Object.freeze(safeValues));
      return Object.freeze({ ...result, inputs: Object.freeze({ ...result.inputs }), assumptions: Object.freeze([...result.assumptions]) });
    },
    list() { return listCalculations(registry); },
    has(id) { return registry.has(id); },
    get(id) { return registry.get(id) ?? null; }
  };
  return Object.freeze(engine);
}
