// Single registry for calculations in the RINGTEX ring-spinning domain.
const RING_DOMAIN = "ring-spinning";
function freezeInputSpec(spec) {
  if (!spec || typeof spec !== "object" || Array.isArray(spec)) throw new Error("Input schema entries must be objects.");
  const copy = { ...spec };
  if (Array.isArray(copy.enum)) copy.enum = Object.freeze([...copy.enum]);
  return Object.freeze(copy);
}
export function createCalculationRegistry() { return new Map(); }
export function registerCalculation(registry, definition) {
  if (!(registry instanceof Map)) throw new Error("Calculation registry must be a Map.");
  if (!definition || typeof definition !== "object") throw new Error("Calculation definition is required.");
  const { id, label, domain, inputs, outputUnit, formula, version, source, assumptions, calculate } = definition;
  if (!id || typeof id !== "string") throw new Error("Calculation id is required.");
  if (domain !== RING_DOMAIN) throw new Error("Only ring-spinning calculations can be registered.");
  if (!label || !Array.isArray(inputs) || !outputUnit || !formula || !version) throw new Error("Label, input schema, output unit, formula and version are required.");
  if (typeof calculate !== "function") throw new Error("Calculation implementation is required.");
  if (registry.has(id)) throw new Error("Duplicate calculation id: " + id);
  const immutableInputs = Object.freeze(inputs.map(freezeInputSpec));
  const immutableAssumptions = Object.freeze([...(assumptions ?? [])]);
  const entry = Object.freeze({ id, label, domain, inputs: immutableInputs, outputUnit, formula, version, source: source ?? null, assumptions: immutableAssumptions, calculate });
  registry.set(id, entry);
  return entry;
}
export function getCalculation(registry, id) {
  if (!(registry instanceof Map)) throw new Error("Calculation registry must be a Map.");
  return registry.get(id) ?? null;
}
export function listCalculations(registry) {
  if (!(registry instanceof Map)) throw new Error("Calculation registry must be a Map.");
  return [...registry.values()].map(({ calculate, ...metadata }) => metadata);
}
export function runRegisteredCalculation(registry, id, inputValues) {
  const definition = getCalculation(registry, id);
  if (!definition) throw new Error("Unknown ring calculation: " + id);
  if (!inputValues || typeof inputValues !== "object" || Array.isArray(inputValues)) throw new Error("Calculation inputs must be an object.");
  const missing = definition.inputs.filter(({ name, required = true }) => required && !Object.hasOwn(inputValues, name));
  if (missing.length) throw new Error("Missing inputs: " + missing.map(({ name }) => name).join(", "));
  const value = definition.calculate(inputValues);
  if (typeof value !== "number" || !Number.isFinite(value)) throw new Error("Calculation returned a non-finite numeric result.");
  return { calculationId: definition.id, domain: definition.domain, value, unit: definition.outputUnit, formula: definition.formula, version: definition.version, source: definition.source, assumptions: [...definition.assumptions], inputs: { ...inputValues } };
}
