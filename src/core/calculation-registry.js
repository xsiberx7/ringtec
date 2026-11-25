// Single registry for calculations in the RINGTEX ring-spinning domain.
const RING_DOMAIN = "ring-spinning";
function requireNonblankText(value, field) {
  if (typeof value !== "string" || !value.trim()) throw new Error(field + " must be nonblank text.");
}
export function validateInputSchema(inputs) {
  if (!Array.isArray(inputs)) throw new Error("Calculation inputs must be an array.");
  const names = new Set();
  for (const input of inputs) {
    if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("Every input schema entry must be an object.");
    const prototype = Object.getPrototypeOf(input);
    if (prototype !== Object.prototype && prototype !== null) throw new Error("Input schema entries must be plain objects.");
    const allowedKeys = new Set(["name", "type", "required", "integer", "min", "max", "enum"]);
    for (const key of Reflect.ownKeys(input)) {
      if (typeof key !== "string" || !allowedKeys.has(key)) throw new Error("Unsupported input schema property: " + String(key));
      const descriptor = Object.getOwnPropertyDescriptor(input, key);
      if (!descriptor?.enumerable || !Object.hasOwn(descriptor, "value")) {
        throw new Error("Input schema properties must be enumerable data properties: " + key);
      }
    }
    if (typeof input.name !== "string" || !input.name.trim()) throw new Error("Every input needs a name.");
    if (names.has(input.name)) throw new Error("Duplicate input name: " + input.name);
    names.add(input.name);
    if (input.type !== undefined && !["number", "string", "boolean"].includes(input.type)) throw new Error("Unsupported input type: " + input.type);
    if (input.required !== undefined && typeof input.required !== "boolean") throw new Error("Input required flag must be boolean: " + input.name);
    if (input.integer !== undefined && typeof input.integer !== "boolean") throw new Error("Input integer flag must be boolean: " + input.name);
    for (const bound of ["min", "max"]) {
      if (input[bound] !== undefined && (typeof input[bound] !== "number" || !Number.isFinite(input[bound]))) {
        throw new Error("Input " + bound + " bound must be finite: " + input.name);
      }
      if (input[bound] !== undefined && (input.type ?? "number") !== "number") {
        throw new Error("Numeric bounds require a number input: " + input.name);
      }
    }
    if (input.min !== undefined && input.max !== undefined && input.min > input.max) throw new Error("Invalid input range: " + input.name);
    if (input.integer === true && (input.type ?? "number") !== "number") throw new Error("Integer flag requires a number input: " + input.name);
    if (input.enum !== undefined) {
      if (!Array.isArray(input.enum) || input.enum.length === 0) throw new Error("Input enum must be a non-empty array: " + input.name);
      const enumValues = new Set();
      for (const value of input.enum) {
        if (!["string", "number", "boolean"].includes(typeof value) || (typeof value === "number" && !Number.isFinite(value))) {
          throw new Error("Input enum values must be finite primitive values: " + input.name);
        }
        if (enumValues.has(value)) throw new Error("Input enum values must be unique: " + input.name);
        enumValues.add(value);
        if (typeof value !== (input.type ?? "number")) throw new Error("Input enum value type mismatch: " + input.name);
      }
    }
  }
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
  validateInputSchema(inputs);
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
export function validateCalculationInputs(definition, values) {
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
export function runRegisteredCalculation(registry, id, inputValues) {
  const definition = getCalculation(registry, id);
  if (!definition) throw new Error("Unknown ring calculation: " + id);
  const safeValues = validateCalculationInputs(definition, inputValues);
  const value = definition.calculate(Object.freeze(safeValues));
  if (typeof value !== "number" || !Number.isFinite(value)) throw new Error("Calculation returned a non-finite numeric result.");
  return { calculationId: definition.id, domain: definition.domain, value, unit: definition.outputUnit, formula: definition.formula, version: definition.version, source: definition.source, assumptions: [...definition.assumptions], inputs: { ...safeValues } };
}
