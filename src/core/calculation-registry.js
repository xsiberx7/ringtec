// Single registry for calculations in the RINGTEX ring-spinning domain.
const RING_DOMAIN = "ring-spinning";
function requireNonblankText(value, field) {
  if (typeof value !== "string" || !value.trim()) throw new Error(field + " must be nonblank text.");
}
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
  requireNonblankText(id, "Calculation id");
  requireNonblankText(label, "Calculation label");
  requireNonblankText(outputUnit, "Calculation output unit");
  requireNonblankText(formula, "Calculation formula");
  requireNonblankText(version, "Calculation version");
  if (domain !== RING_DOMAIN) throw new Error("Only ring-spinning calculations can be registered.");
  if (!Array.isArray(inputs)) throw new Error("Calculation input schema must be an array.");
  if (source !== undefined && source !== null) requireNonblankText(source, "Calculation source");
  if (assumptions !== undefined && !Array.isArray(assumptions)) throw new Error("Calculation assumptions must be an array.");
  const assumptionList = assumptions ?? [];
  for (const assumption of assumptionList) requireNonblankText(assumption, "Calculation assumption");
  if (typeof calculate !== "function") throw new Error("Calculation implementation is required.");
  if (registry.has(id)) throw new Error("Duplicate calculation id: " + id);
  const immutableInputs = Object.freeze(inputs.map(freezeInputSpec));
  const immutableAssumptions = Object.freeze([...assumptionList]);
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
