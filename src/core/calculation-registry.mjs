/**
 * Extensible, immutable calculation registry (Stage 579).
 * Registry functions are trusted, explicitly registered operations—not dynamic eval.
 */
const entries = new Map();

function validateDefinition(definition) {
  if (!definition || typeof definition !== "object") throw new TypeError("Calculation definition must be an object.");
  for (const key of ["id", "version", "title", "inputs", "execute"]) {
    if (!(key in definition)) throw new TypeError(`Missing definition field: ${key}`);
  }
  if (typeof definition.id !== "string" || !definition.id.trim()) throw new TypeError("id must be a non-empty string.");
  if (typeof definition.version !== "string" || !definition.version.trim()) throw new TypeError("version must be a non-empty string.");
  if (typeof definition.title !== "string" || !definition.title.trim()) throw new TypeError("title must be a non-empty string.");
  if (!Array.isArray(definition.inputs)) throw new TypeError("inputs must be an array.");
  if (typeof definition.execute !== "function") throw new TypeError("execute must be a trusted function.");
  const seen = new Set();
  for (const input of definition.inputs) {
    if (!input || typeof input.name !== "string" || !input.name.trim() || typeof input.unit !== "string") {
      throw new TypeError("Each input must have a name and unit.");
    }
    if (seen.has(input.name)) throw new TypeError(`Duplicate input: ${input.name}`);
    seen.add(input.name);
  }
}

export function registerCalculation(definition) {
  validateDefinition(definition);
  const key = `${definition.id}@${definition.version}`;
  if (entries.has(key)) throw new Error(`Calculation already registered: ${key}`);
  const frozen = Object.freeze({
    ...definition,
    inputs: Object.freeze(definition.inputs.map(item => Object.freeze({...item}))),
    tags: Object.freeze([...(definition.tags ?? [])]),
    assumptions: Object.freeze([...(definition.assumptions ?? [])])
  });
  entries.set(key, frozen);
  return frozen;
}

export function getCalculation(id, version) {
  const definition = entries.get(`${id}@${version}`);
  if (!definition) throw new Error(`Unknown calculation: ${id}@${version}`);
  return definition;
}

export function listCalculations({tag} = {}) {
  const all = [...entries.values()];
  return Object.freeze(all.filter(def => !tag || def.tags.includes(tag)).map(def => Object.freeze({
    id: def.id, version: def.version, title: def.title,
    inputs: def.inputs, tags: def.tags
  })));
}

export function runRegisteredCalculation(id, version, input = {}) {
  const definition = getCalculation(id, version);
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new TypeError("Inputs must be an object.");
  const missing = definition.inputs.filter(spec => spec.required !== false && !(spec.name in input));
  if (missing.length) throw new Error(`Missing inputs: ${missing.map(x => x.name).join(", ")}`);
  const normalized = {};
  for (const spec of definition.inputs) {
    if (!(spec.name in input)) continue;
    const value = input[spec.name];
    if (typeof value !== "number" || !Number.isFinite(value)) throw new TypeError(`Input ${spec.name} must be a finite number.`);
    if (spec.min != null && value < spec.min) throw new RangeError(`Input ${spec.name} below minimum.`);
    if (spec.max != null && value > spec.max) throw new RangeError(`Input ${spec.name} above maximum.`);
    normalized[spec.name] = value;
  }
  const outputs = definition.execute(Object.freeze({...normalized}));
  if (!outputs || typeof outputs !== "object" || Array.isArray(outputs)) throw new TypeError("Calculation must return an output object.");
  for (const [name, value] of Object.entries(outputs)) {
    if (typeof value === "number" && !Number.isFinite(value)) throw new RangeError(`Output ${name} is not finite.`);
  }
  return Object.freeze({
    calculationId: definition.id, version: definition.version,
    inputs: Object.freeze(normalized), outputs: Object.freeze({...outputs}),
    assumptions: definition.assumptions,
    status: "educational_scenario",
    warnings: Object.freeze(["Educational scenario only; verify before real-world use."])
  });
}
