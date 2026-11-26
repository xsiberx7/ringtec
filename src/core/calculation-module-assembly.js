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
    schemaVersion: 1,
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
    schemaVersion: 1,
    modules: assembly.modules,
    moduleCount: assembly.moduleCount,
    calculationCount: assembly.calculationCount
  });
}


function readInventoryField(object, key, label) {
  if (!object || typeof object !== "object" || Array.isArray(object)) throw new Error(label + " must be an object.");
  const prototype = Object.getPrototypeOf(object);
  if (prototype !== Object.prototype && prototype !== null) throw new Error(label + " must be a plain object.");
  const descriptor = Object.getOwnPropertyDescriptor(object, key);
  if (!descriptor?.enumerable || !Object.hasOwn(descriptor, "value")) throw new Error(label + " field must be an enumerable data property: " + key);
  return descriptor.value;
}

function snapshotInventory(inventory, label) {
  const schemaVersion = readInventoryField(inventory, "schemaVersion", label);
  const modulesValue = readInventoryField(inventory, "modules", label);
  const moduleCount = readInventoryField(inventory, "moduleCount", label);
  const calculationCount = readInventoryField(inventory, "calculationCount", label);
  if (schemaVersion !== 1) throw new Error(label + " has an unsupported schema version.");
  const rawModules = snapshotArray(modulesValue, label + " modules");
  const names = new Set();
  const owners = new Map();
  const modules = rawModules.map((rawModule) => {
    const name = readInventoryField(rawModule, "name", label + " module");
    const dependencies = snapshotArray(readInventoryField(rawModule, "dependsOn", label + " module"), label + " dependencies");
    const ids = snapshotArray(readInventoryField(rawModule, "calculationIds", label + " module"), label + " calculation IDs");
    const count = readInventoryField(rawModule, "calculationCount", label + " module");
    if (typeof name !== "string" || !name.trim() || name !== name.trim() || names.has(name)) throw new Error(label + " contains an invalid or duplicate module name.");
    names.add(name);
    if (!Number.isSafeInteger(count) || count !== ids.length) throw new Error(label + " module calculation count is inconsistent: " + name);
    const seenDependencies = new Set();
    for (const dependency of dependencies) {
      if (typeof dependency !== "string" || !dependency.trim() || dependency !== dependency.trim() || seenDependencies.has(dependency) || dependency === name) {
        throw new Error(label + " contains invalid dependencies for module: " + name);
      }
      seenDependencies.add(dependency);
    }
    const seenIds = new Set();
    for (const id of ids) {
      if (typeof id !== "string" || !CALCULATION_ID.test(id) || seenIds.has(id) || owners.has(id)) throw new Error(label + " contains an invalid or duplicate calculation ID: " + id);
      seenIds.add(id);
      owners.set(id, name);
    }
    return { name, dependsOn: dependencies, calculationIds: ids };
  });
  if (!Number.isSafeInteger(moduleCount) || moduleCount !== modules.length) throw new Error(label + " module count is inconsistent.");
  if (!Number.isSafeInteger(calculationCount) || calculationCount !== owners.size) throw new Error(label + " calculation count is inconsistent.");
  const positions = new Map(modules.map((module, index) => [module.name, index]));
  for (let index = 0; index < modules.length; index++) {
    for (const dependency of modules[index].dependsOn) {
      if (!positions.has(dependency) || positions.get(dependency) >= index) throw new Error(label + " contains an unknown or out-of-order dependency: " + dependency);
    }
  }
  return { modules, owners };
}

export function compareCalculationModuleInventories(previousInventory, currentInventory) {
  const previous = snapshotInventory(previousInventory, "Previous calculation inventory");
  const current = snapshotInventory(currentInventory, "Current calculation inventory");
  const previousNames = new Set(previous.modules.map((module) => module.name));
  const currentNames = new Set(current.modules.map((module) => module.name));
  const addedModules = current.modules.filter((module) => !previousNames.has(module.name)).map((module) => module.name);
  const removedModules = previous.modules.filter((module) => !currentNames.has(module.name)).map((module) => module.name);
  const previousIds = new Set(previous.owners.keys());
  const currentIds = new Set(current.owners.keys());
  const addedCalculations = [...current.owners.keys()].filter((id) => !previousIds.has(id));
  const removedCalculations = [...previous.owners.keys()].filter((id) => !currentIds.has(id));
  const movedCalculations = [...current.owners.entries()]
    .filter(([id, owner]) => previous.owners.has(id) && previous.owners.get(id) !== owner)
    .map(([id, to]) => Object.freeze({ id, from: previous.owners.get(id), to }));
  const changedDependencies = current.modules
    .filter((module) => previousNames.has(module.name))
    .filter((module) => {
      const oldModule = previous.modules.find((entry) => entry.name === module.name);
      return oldModule.dependsOn.length !== module.dependsOn.length ||
        oldModule.dependsOn.some((dependency, index) => dependency !== module.dependsOn[index]);
    })
    .map((module) => {
      const oldModule = previous.modules.find((entry) => entry.name === module.name);
      return Object.freeze({ module: module.name, previous: Object.freeze([...oldModule.dependsOn]), current: Object.freeze([...module.dependsOn]) });
    });
  const previousCommonOrder = previous.modules.map((module) => module.name).filter((name) => currentNames.has(name));
  const currentCommonOrder = current.modules.map((module) => module.name).filter((name) => previousNames.has(name));
  const moduleOrderChanged = previousCommonOrder.some((name, index) => name !== currentCommonOrder[index]);
  return Object.freeze({
    schemaVersion: 1,
    addedModules: Object.freeze(addedModules),
    removedModules: Object.freeze(removedModules),
    addedCalculations: Object.freeze(addedCalculations),
    removedCalculations: Object.freeze(removedCalculations),
    movedCalculations: Object.freeze(movedCalculations),
    changedDependencies: Object.freeze(changedDependencies),
    moduleOrderChanged
  });
}
