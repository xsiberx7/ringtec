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
import { createCalculationRegistry, registerCalculation, registerCalculations, getCalculation, listCalculations, hasCalculation, runRegisteredCalculation } from "./calculation-registry.js";

function readEngineOptions(options) {
  if (!options || typeof options !== "object" || Array.isArray(options)) {
    throw new Error("Calculation engine options must be a plain object.");
  }
  const prototype = Object.getPrototypeOf(options);
  if (prototype !== Object.prototype && prototype !== null) {
    throw new Error("Calculation engine options must be a plain object.");
  }
  let domain = "ring-spinning";
  for (const key of Reflect.ownKeys(options)) {
    if (key !== "domain") throw new Error("Unsupported calculation engine option: " + String(key));
    const descriptor = Object.getOwnPropertyDescriptor(options, key);
    if (!descriptor?.enumerable || !Object.hasOwn(descriptor, "value")) {
      throw new Error("Calculation engine options must be enumerable data properties: " + key);
    }
    domain = descriptor.value;
  }
  return domain;
}

export function createCalculationEngine(options = {}) {
  const domain = readEngineOptions(options);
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
      return registerCalculations(registry, safeDefinitions);
    },
    run(id, values) {
      const result = runRegisteredCalculation(registry, id, values);
      return Object.freeze({ ...result, inputs: Object.freeze({ ...result.inputs }), assumptions: Object.freeze([...result.assumptions]) });
    },
    list() {
      // Return a detached, immutable inventory snapshot; never expose registry entries or executors.
      return Object.freeze(listCalculations(registry).map((metadata) => Object.freeze(metadata)));
    },
    has(id) { return hasCalculation(registry, id); },
    get(id) { return getCalculation(registry, id); }
  };
  return Object.freeze(engine);
}
