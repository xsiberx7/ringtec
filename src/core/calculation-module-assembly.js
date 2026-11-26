// Validates module ownership and preserves the declared registration order.
const CALCULATION_ID = /^[a-z][a-z0-9]*(?:[.-][a-z0-9]+)*$/;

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

function snapshotModule(module) {
  if (!module || typeof module !== "object" || Array.isArray(module)) {
    throw new Error("Each calculation module must be a plain descriptor object.");
  }
  const prototype = Object.getPrototypeOf(module);
  if (prototype !== Object.prototype && prototype !== null) {
    throw new Error("Calculation module descriptors must be plain objects.");
  }
  const descriptors = Object.create(null);
  for (const key of Reflect.ownKeys(module)) {
    if (key !== "name" && key !== "definitions" && key !== "dependsOn") {
      throw new Error("Unsupported calculation module property: " + String(key));
    }
    const descriptor = Object.getOwnPropertyDescriptor(module, key);
    if (!descriptor?.enumerable || !Object.hasOwn(descriptor, "value")) {
      throw new Error("Calculation module properties must be enumerable data properties: " + key);
    }
    descriptors[key] = descriptor.value;
  }
  return descriptors;
}

function readDefinitionId(definition, moduleName) {
  if (!definition || typeof definition !== "object" || Array.isArray(definition)) {
    throw new Error("Invalid calculation definition in module: " + moduleName);
  }
  const prototype = Object.getPrototypeOf(definition);
  if (prototype !== Object.prototype && prototype !== null) {
    throw new Error("Calculation definitions must be plain objects in module: " + moduleName);
  }
  const descriptor = Object.getOwnPropertyDescriptor(definition, "id");
  if (!descriptor?.enumerable || !Object.hasOwn(descriptor, "value")) {
    throw new Error("Calculation definition ID must be an enumerable data property in module: " + moduleName);
  }
  return descriptor.value;
}

function validateDependencies(modules) {
  const byName = new Map(modules.map((module) => [module.name, module]));
  const visiting = new Set();
  const visited = new Set();
  const path = [];

  function visit(name) {
    if (visiting.has(name)) {
      const start = path.indexOf(name);
      throw new Error("Calculation module dependency cycle: " + [...path.slice(start), name].join(" -> "));
    }
    if (visited.has(name)) return;
    const module = byName.get(name);
    if (!module) throw new Error("Unknown calculation module dependency: " + name);
    visiting.add(name);
    path.push(name);
    for (const dependency of module.dependsOn) visit(dependency);
    path.pop();
    visiting.delete(name);
    visited.add(name);
  }

  for (const module of modules) visit(module.name);
  const positions = new Map(modules.map((module, index) => [module.name, index]));
  for (const module of modules) {
    for (const dependency of module.dependsOn) {
      if (positions.get(dependency) >= positions.get(module.name)) {
        throw new Error('Calculation module dependency "' + dependency + '" must be declared before dependent module "' + module.name + '".');
      }
    }
  }
}

function assembleCalculationModules(modules) {
  const moduleEntries = snapshotArray(modules, "Calculation modules");
  const moduleNames = new Set();
  const preparedModules = moduleEntries.map((rawModule) => {
    const module = snapshotModule(rawModule);
    const { name, definitions: rawDefinitions } = module;
    if (typeof name !== "string" || !name.trim() || name !== name.trim()) {
      throw new Error("Calculation module names must be nonblank trimmed text.");
    }
    if (moduleNames.has(name)) throw new Error("Duplicate calculation module name: " + name);
    moduleNames.add(name);
    const rawDependencies = module.dependsOn === undefined ? [] : snapshotArray(module.dependsOn, "Calculation module dependencies for " + name);
    const dependencies = [];
    const seenDependencies = new Set();
    for (const dependency of rawDependencies) {
      if (typeof dependency !== "string" || !dependency.trim() || dependency !== dependency.trim()) {
        throw new Error("Calculation module dependencies must be nonblank trimmed names: " + name);
      }
      if (seenDependencies.has(dependency)) throw new Error("Duplicate calculation module dependency: " + name + " -> " + dependency);
      if (dependency === name) throw new Error("Calculation module cannot depend on itself: " + name);
      seenDependencies.add(dependency);
      dependencies.push(dependency);
    }
    return { name, rawDefinitions, dependsOn: dependencies };
  });
  validateDependencies(preparedModules);
  const owners = new Map();
  const definitions = [];
  const inventory = [];

  for (const module of preparedModules) {
    const { name, rawDefinitions } = module;
    const entries = snapshotArray(rawDefinitions, "Calculation module definitions for " + name);
    const calculationIds = [];

    for (const definition of entries) {
      const id = readDefinitionId(definition, name);
      if (typeof id !== "string" || !CALCULATION_ID.test(id)) {
        throw new Error("Invalid calculation id in module: " + name);
      }
      const previousOwner = owners.get(id);
      if (previousOwner !== undefined) {
        throw new Error('Duplicate calculation id "' + id + '" in modules "' + previousOwner + '" and "' + name + '".');
      }
      owners.set(id, name);
      calculationIds.push(id);
      definitions.push(definition);
    }
    inventory.push(Object.freeze({
      name,
      dependsOn: Object.freeze([...module.dependsOn]),
      calculationIds: Object.freeze(calculationIds),
      calculationCount: calculationIds.length
    }));
  }
  return Object.freeze({
    modules: Object.freeze(inventory),
    definitions: Object.freeze(definitions),
    moduleCount: inventory.length,
    calculationCount: definitions.length
  });
}

export function flattenCalculationModules(modules) {
  return assembleCalculationModules(modules).definitions;
}

export function describeCalculationModules(modules) {
  const assembly = assembleCalculationModules(modules);
  return Object.freeze({
    modules: assembly.modules,
    moduleCount: assembly.moduleCount,
    calculationCount: assembly.calculationCount
  });
}
