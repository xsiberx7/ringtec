// Single registry for calculations in the RINGTEX ring-spinning domain.
const RING_DOMAIN = "ring-spinning";
const DEFINITION_KEYS = new Set(["id", "label", "domain", "inputs", "outputUnit", "formula", "version", "source", "provenance", "assumptions", "calculate"]);
const PROVENANCE_KEYS = new Set(["sourceType", "reference", "revision", "accessedAt", "notes"]);
const INPUT_KEYS = new Set(["name", "type", "required", "integer", "min", "max", "enum"]);
const REGISTRY_STATE = new WeakMap();

function stateFor(registry) {
  const state = REGISTRY_STATE.get(registry);
  if (!state) throw new Error("Calculation registry handle is invalid.");
  return state;
}

function publicMetadata(entry) {
  if (!entry) return null;
  const { calculate, ...metadata } = entry;
  return Object.freeze(metadata);
}

function snapshotRecord(record, field, allowedKeys) {
  if (!record || typeof record !== "object" || Array.isArray(record)) throw new Error(field + " must be a plain object.");
  const prototype = Object.getPrototypeOf(record);
  if (prototype !== Object.prototype && prototype !== null) throw new Error(field + " must be a plain object.");
  const snapshot = Object.create(null);
  for (const key of Reflect.ownKeys(record)) {
    if (typeof key !== "string" || !allowedKeys.has(key)) throw new Error("Unsupported " + field + " property: " + String(key));
    const descriptor = Object.getOwnPropertyDescriptor(record, key);
    if (!descriptor?.enumerable || !Object.hasOwn(descriptor, "value")) {
      throw new Error(field + " properties must be enumerable data properties: " + key);
    }
    Object.defineProperty(snapshot, key, { value: descriptor.value, enumerable: true, writable: false, configurable: false });
  }
  return snapshot;
}

function snapshotArray(array, field) {
  if (!Array.isArray(array)) throw new Error(field + " must be an array.");
  const lengthDescriptor = Object.getOwnPropertyDescriptor(array, "length");
  const length = lengthDescriptor?.value;
  if (!Number.isSafeInteger(length) || length < 0) throw new Error(field + " has an invalid length.");
  const values = [];
  for (const key of Reflect.ownKeys(array)) {
    if (key === "length") continue;
    if (typeof key !== "string" || !/^(0|[1-9]\d*)$/.test(key) || Number(key) >= length) {
      throw new Error(field + " may contain only indexed entries.");
    }
    const descriptor = Object.getOwnPropertyDescriptor(array, key);
    if (!descriptor?.enumerable || !Object.hasOwn(descriptor, "value")) {
      throw new Error(field + " entries must be enumerable data properties.");
    }
  }
  for (let index = 0; index < length; index++) {
    const descriptor = Object.getOwnPropertyDescriptor(array, String(index));
    if (!descriptor) throw new Error(field + " must not contain empty slots.");
    values.push(descriptor.value);
  }
  return values;
}

function requireNonblankText(value, field) {
  if (typeof value !== "string" || !value.trim()) throw new Error(field + " must be nonblank text.");
}

function requireCalculationId(id) {
  if (typeof id !== "string" || !/^[a-z][a-z0-9]*(?:[.-][a-z0-9]+)*$/.test(id)) {
    throw new Error("Calculation id must use lowercase dot/hyphen-separated identifier segments.");
  }
}

export function validateInputSchema(inputs) {
  const entries = snapshotArray(inputs, "Calculation inputs");
  const names = new Set();
  for (const rawInput of entries) {
    const input = snapshotRecord(rawInput, "Input schema entry", INPUT_KEYS);
    if (typeof input.name !== "string" || !input.name.trim() || input.name !== input.name.trim()) throw new Error("Every input needs a nonblank name without surrounding whitespace.");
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
      const enumValues = snapshotArray(input.enum, "Input enum");
      if (enumValues.length === 0) throw new Error("Input enum must be a non-empty array: " + input.name);
      const seen = new Set();
      for (const value of enumValues) {
        if (!["string", "number", "boolean"].includes(typeof value) || (typeof value === "number" && !Number.isFinite(value))) {
          throw new Error("Input enum values must be finite primitive values: " + input.name);
        }
        if (seen.has(value)) throw new Error("Input enum values must be unique: " + input.name);
        seen.add(value);
        if (typeof value !== (input.type ?? "number")) throw new Error("Input enum value type mismatch: " + input.name);
      }
    }
  }
}

function freezeInputSpec(spec) {
  const copy = { ...snapshotRecord(spec, "Input schema entry", INPUT_KEYS) };
  if (copy.enum !== undefined) copy.enum = Object.freeze(snapshotArray(copy.enum, "Input enum"));
  return Object.freeze(copy);
}

export function createCalculationRegistry() { const handle = Object.freeze(Object.create(null)); REGISTRY_STATE.set(handle, new Map()); return handle; }

export function registerCalculation(registry, definition) {
  const state = stateFor(registry);
  const safeDefinition = snapshotRecord(definition, "Calculation definition", DEFINITION_KEYS);
  const { id, label, domain, inputs, outputUnit, formula, version, source, assumptions, calculate } = safeDefinition;
  requireCalculationId(id);
  requireNonblankText(label, "Calculation label");
  requireNonblankText(outputUnit, "Calculation output unit");
  requireNonblankText(formula, "Calculation formula");
  requireNonblankText(version, "Calculation version");
  if (domain !== RING_DOMAIN) throw new Error("Only ring-spinning calculations can be registered.");
  validateInputSchema(inputs);
  if (source !== undefined && source !== null) requireNonblankText(source, "Calculation source");
  let provenance = null;
  if (safeDefinition.provenance !== undefined && safeDefinition.provenance !== null) {
    const rawProvenance = snapshotRecord(safeDefinition.provenance, "Calculation provenance", PROVENANCE_KEYS);
    for (const [key, value] of Object.entries(rawProvenance)) requireNonblankText(value, "Calculation provenance " + key);
    provenance = Object.freeze({ ...rawProvenance });
  }
  const assumptionList = assumptions === undefined ? [] : snapshotArray(assumptions, "Calculation assumptions");
  for (const assumption of assumptionList) requireNonblankText(assumption, "Calculation assumption");
  if (typeof calculate !== "function") throw new Error("Calculation implementation is required.");
  if (state.has(id)) throw new Error("Duplicate calculation id: " + id);
  const immutableInputs = Object.freeze(snapshotArray(inputs, "Calculation inputs").map(freezeInputSpec));
  const immutableAssumptions = Object.freeze([...assumptionList]);
  const entry = Object.freeze({ id, label, domain, inputs: immutableInputs, outputUnit, formula, version, source: source ?? null, provenance, assumptions: immutableAssumptions, calculate });
  state.set(id, entry);
  return publicMetadata(entry);
}

export function getCalculation(registry, id) {
  const state = stateFor(registry);
  requireCalculationId(id);
  return publicMetadata(state.get(id) ?? null);
}

export function listCalculations(registry) {
  return Object.freeze([...stateFor(registry).values()].map(publicMetadata));
}

export function validateCalculationInputs(definition, values) {
  if (!values || typeof values !== "object" || Array.isArray(values)) throw new Error("Calculation inputs must be an object.");
  const prototype = Object.getPrototypeOf(values);
  if (prototype !== Object.prototype && prototype !== null) throw new Error("Calculation inputs must be a plain object.");
  const allowed = new Set(definition.inputs.map(({ name }) => name));
  const safeValues = Object.create(null);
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
  const state = stateFor(registry);
  requireCalculationId(id);
  const definition = state.get(id);
  if (!definition) throw new Error("Unknown ring calculation: " + id);
  const safeValues = validateCalculationInputs(definition, inputValues);
  const calculationInputs = Object.freeze(safeValues);
  const value = definition.calculate(calculationInputs);
  if (typeof value !== "number" || !Number.isFinite(value)) throw new Error("Calculation returned a non-finite numeric result.");
  const assumptions = Object.freeze([...definition.assumptions]);
  const inputs = Object.freeze(Object.assign(Object.create(null), calculationInputs));
  const identity = Object.freeze({ id: definition.id, domain: definition.domain, version: definition.version, formula: definition.formula, outputUnit: definition.outputUnit });
  return Object.freeze({
    calculationId: definition.id,
    identity,
    domain: definition.domain,
    value,
    unit: definition.outputUnit,
    formula: definition.formula,
    version: definition.version,
    source: definition.source,
    provenance: definition.provenance,
    assumptions,
    inputs
  });
}


export function hasCalculation(registry, id) {
  const state = stateFor(registry);
  requireCalculationId(id);
  return state.has(id);
}

export function registerCalculations(registry, definitions) {
  const state = stateFor(registry);
  const entries = snapshotArray(definitions, "Calculation definitions");
  const before = new Map(state);
  try {
    return Object.freeze(entries.map((definition) => registerCalculation(registry, definition)));
  } catch (error) {
    state.clear();
    for (const [id, entry] of before) state.set(id, entry);
    throw error;
  }
}
