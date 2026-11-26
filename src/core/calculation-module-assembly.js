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


const CATALOGUE_FIELDS = ["id","label","domain","inputs","outputUnit","formula","version","source","provenance","assumptions"];
const INPUT_FIELDS = ["name","type","required","integer","min","max","enum"];
const PROVENANCE_FIELDS = ["sourceType","reference","revision","accessedAt","notes"];
function safeMetadataRecord(value, fields, label) {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error(label + " must be a plain object.");
  const proto = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null) throw new Error(label + " must be a plain object.");
  const result = Object.create(null);
  for (const key of Reflect.ownKeys(value)) {
    if (typeof key !== "string" || !fields.includes(key)) throw new Error("Unsupported " + label + " property: " + String(key));
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    if (!descriptor?.enumerable || !Object.hasOwn(descriptor, "value")) throw new Error(label + " properties must be enumerable data properties: " + key);
    result[key] = descriptor.value;
  }
  return result;
}
function catalogueMetadata(definition, moduleName) {
  const raw = safeMetadataRecord(definition, [...CATALOGUE_FIELDS, "calculate"], "Calculation definition");
  for (const field of ["id","label","domain","outputUnit","formula","version"]) {
    if (typeof raw[field] !== "string" || !raw[field].trim()) throw new Error("Calculation metadata " + field + " must be nonblank text in module: " + moduleName);
  }
  if (!CALCULATION_ID.test(raw.id) || raw.domain !== "ring-spinning") throw new Error("Invalid calculation metadata identity in module: " + moduleName);
  const inputs = snapshotArray(raw.inputs, "Catalogue inputs").map((entry) => {
    const item = safeMetadataRecord(entry, INPUT_FIELDS, "Calculation input metadata");
    if (typeof item.name !== "string" || !item.name.trim()) throw new Error("Calculation input metadata needs a name: " + raw.id);
    if (item.enum !== undefined) item.enum = Object.freeze(snapshotArray(item.enum, "Catalogue input enum"));
    return Object.freeze(Object.fromEntries(INPUT_FIELDS.filter((key) => Object.hasOwn(item,key)).map((key) => [key,item[key]])));
  });
  const assumptions = raw.assumptions === undefined ? [] : snapshotArray(raw.assumptions, "Catalogue assumptions");
  if (assumptions.some((value) => typeof value !== "string" || !value.trim())) throw new Error("Invalid catalogue assumptions: " + raw.id);
  let provenance = null;
  if (raw.provenance !== undefined && raw.provenance !== null) {
    const item = safeMetadataRecord(raw.provenance, PROVENANCE_FIELDS, "Calculation provenance");
    for (const value of Object.values(item)) if (typeof value !== "string" || !value.trim()) throw new Error("Invalid catalogue provenance: " + raw.id);
    provenance = Object.freeze(Object.fromEntries(PROVENANCE_FIELDS.filter((key) => Object.hasOwn(item,key)).map((key) => [key,item[key]])));
  }
  if (raw.source != null && (typeof raw.source !== "string" || !raw.source.trim())) throw new Error("Invalid catalogue source: " + raw.id);
  return Object.freeze({id:raw.id,label:raw.label,domain:raw.domain,inputs:Object.freeze(inputs),outputUnit:raw.outputUnit,formula:raw.formula,version:raw.version,source:raw.source ?? null,provenance,assumptions:Object.freeze([...assumptions])});
}
function changedMetadataFields(before, after) {
  return ["label","domain","inputs","outputUnit","formula","version","source","provenance","assumptions"]
    .filter((field) => JSON.stringify(before[field]) !== JSON.stringify(after[field]));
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

export function describeCalculationCatalogue(modules) {
  const assembly = assembleCalculationModules(modules);
  const calculations = assembly.definitions.map((definition) => {
    const id = readDefinitionId(definition, "catalogue");
    const owner = assembly.modules.find((module) => module.calculationIds.includes(id));
    return catalogueMetadata(definition, owner?.name ?? "catalogue");
  });
  return Object.freeze({schemaVersion:1,modules:assembly.modules,calculations:Object.freeze(calculations),moduleCount:assembly.moduleCount,calculationCount:assembly.calculationCount});
}
export function compareCalculationCatalogues(beforeCatalogue, afterCatalogue) {
  function validate(catalogue,label) {
    const inventory = Object.freeze({
      schemaVersion:readInventoryField(catalogue,"schemaVersion",label),
      modules:readInventoryField(catalogue,"modules",label),
      moduleCount:readInventoryField(catalogue,"moduleCount",label),
      calculationCount:readInventoryField(catalogue,"calculationCount",label)
    });
    const entries = snapshotArray(readInventoryField(catalogue,"calculations",label),label+" calculations").map((entry)=>catalogueMetadata(entry,label));
    const ids = new Set(entries.map((entry)=>entry.id));
    if (ids.size !== entries.length || ids.size !== inventory.calculationCount) throw new Error(label+" calculation metadata count is inconsistent.");
    const owned = new Set(snapshotInventory(inventory,label).owners.keys());
    if (owned.size !== ids.size || [...owned].some((id)=>!ids.has(id))) throw new Error(label+" calculation metadata does not match module ownership inventory.");
    return {inventory,entries:new Map(entries.map((entry)=>[entry.id,entry]))};
  }
  const before = validate(beforeCatalogue,"Previous catalogue");
  const after = validate(afterCatalogue,"Current catalogue");
  const structural = compareCalculationModuleInventories(before.inventory,after.inventory);
  const changedCalculations = [];
  for (const [id,current] of after.entries) {
    const previous = before.entries.get(id);
    if (!previous) continue;
    const changedFields = changedMetadataFields(previous,current);
    if (!changedFields.length) continue;
    const compatibility = changedFields.some((field)=>["domain","inputs","outputUnit"].includes(field))
      ? "potentially-breaking" : changedFields.includes("formula") ? "review-required" : "metadata-only";
    changedCalculations.push(Object.freeze({id,changedFields:Object.freeze(changedFields),compatibility}));
  }
  const compatibilityRisk = changedCalculations.some((entry)=>entry.compatibility==="potentially-breaking")
    ? "potentially-breaking" : changedCalculations.some((entry)=>entry.compatibility==="review-required") ? "review-required" : "no-detected-breaking-change";
  return Object.freeze({...structural,schemaVersion:1,changedCalculations:Object.freeze(changedCalculations),compatibilityRisk});
}


function readApprovalRecord(value, allowedKeys, label) {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error(label + " must be a plain object.");
  const prototype = Object.getPrototypeOf(value);
  if (prototype !== Object.prototype && prototype !== null) throw new Error(label + " must be a plain object.");
  const result = Object.create(null);
  for (const key of Reflect.ownKeys(value)) {
    if (typeof key !== "string" || !allowedKeys.includes(key)) throw new Error("Unsupported " + label + " property: " + String(key));
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    if (!descriptor?.enumerable || !Object.hasOwn(descriptor, "value")) throw new Error(label + " fields must be enumerable data properties: " + key);
    result[key] = descriptor.value;
  }
  return result;
}

export function evaluateCalculationCatalogueRelease(catalogueDiff, review) {
  const diff = readApprovalRecord(catalogueDiff, ["schemaVersion","addedModules","removedModules","addedCalculations","removedCalculations","movedCalculations","changedDependencies","moduleOrderChanged","changedCalculations","compatibilityRisk"], "Catalogue diff");
  if (diff.schemaVersion !== 1) throw new Error("Catalogue diff has an unsupported schema version.");
  const entries = snapshotArray(diff.changedCalculations, "Catalogue diff changed calculations");
  let derivedRisk = "no-detected-breaking-change";
  const changedIds = [];
  for (const entry of entries) {
    const item = readApprovalRecord(entry, ["id", "changedFields", "compatibility"], "Changed calculation");
    if (typeof item.id !== "string" || !CALCULATION_ID.test(item.id) || changedIds.includes(item.id)) throw new Error("Catalogue diff contains an invalid or duplicate changed calculation ID.");
    changedIds.push(item.id);
    const fields = snapshotArray(item.changedFields, "Changed calculation fields");
    if (fields.length === 0 || fields.some((field) => typeof field !== "string" || !["label","domain","inputs","outputUnit","formula","version","source","provenance","assumptions"].includes(field))) {
      throw new Error("Catalogue diff contains invalid changed fields: " + item.id);
    }
    const potentiallyBreaking = fields.some((field) => ["domain","inputs","outputUnit"].includes(field));
    const formulaReview = fields.includes("formula");
    const expected = potentiallyBreaking ? "potentially-breaking" : formulaReview ? "review-required" : "metadata-only";
    if (item.compatibility !== expected) throw new Error("Catalogue diff compatibility classification is inconsistent: " + item.id);
    if (expected === "potentially-breaking") derivedRisk = "potentially-breaking";
    else if (expected === "review-required" && derivedRisk !== "potentially-breaking") derivedRisk = "review-required";
  }
  if (diff.compatibilityRisk !== derivedRisk) throw new Error("Catalogue diff aggregate compatibility risk is inconsistent.");
  const requiresReview = derivedRisk === "potentially-breaking" || derivedRisk === "review-required";
  if (!requiresReview) {
    if (review !== undefined && review !== null) throw new Error("A review decision is not applicable when no review is required.");
    return Object.freeze({status:"ready",compatibilityRisk:derivedRisk,requiresReview:false,changedCalculationIds:Object.freeze(changedIds),review:null});
  }
  if (review === undefined || review === null) return Object.freeze({
    status:"blocked",compatibilityRisk:derivedRisk,requiresReview:true,changedCalculationIds:Object.freeze(changedIds),review:null
  });
  const decision = readApprovalRecord(review, ["decision","reviewer","rationale"], "Catalogue review");
  if (!["approve","reject"].includes(decision.decision)) throw new Error("Catalogue review decision must be approve or reject.");
  for (const key of ["reviewer","rationale"]) {
    if (typeof decision[key] !== "string" || !decision[key].trim() || decision[key] !== decision[key].trim()) throw new Error("Catalogue review " + key + " must be nonblank trimmed text.");
  }
  const receipt = Object.freeze({decision:decision.decision,reviewer:decision.reviewer,rationale:decision.rationale});
  return Object.freeze({status:decision.decision === "approve" ? "ready" : "blocked",compatibilityRisk:derivedRisk,requiresReview:true,changedCalculationIds:Object.freeze(changedIds),review:receipt});
}


export function createCalculationCatalogueHistoryRecord(previousCatalogue,currentCatalogue,review) {
  const comparison = compareCalculationCatalogues(previousCatalogue,currentCatalogue);
  const release = evaluateCalculationCatalogueRelease(comparison,review);
  const current = catalogueMetadataSnapshot(currentCatalogue);
  const previous = catalogueMetadataSnapshot(previousCatalogue);
  const body={schemaVersion:1,previousCatalogue:previous,currentCatalogue:current,comparison,release};
  const integrity=Object.freeze({algorithm:"fnv1a-32-canonical-json",fingerprint:catalogueIntegrityFingerprint(body)});
  return Object.freeze({...body,integrity});
}

function catalogueMetadataSnapshot(catalogue) {
  const snapshot = readApprovalRecord(catalogue,["schemaVersion","modules","calculations","moduleCount","calculationCount"],"Catalogue snapshot");
  if (snapshot.schemaVersion !== 1) throw new Error("Catalogue snapshot has an unsupported schema version.");
  const modules = snapshotArray(snapshot.modules,"Catalogue modules").map((module)=>{
    const item=readApprovalRecord(module,["name","dependsOn","calculationIds","calculationCount"],"Catalogue module");
    const dependsOn=snapshotArray(item.dependsOn,"Catalogue module dependencies");
    const calculationIds=snapshotArray(item.calculationIds,"Catalogue module IDs");
    return Object.freeze({name:item.name,dependsOn:Object.freeze([...dependsOn]),calculationIds:Object.freeze([...calculationIds]),calculationCount:item.calculationCount});
  });
  const calculations=snapshotArray(snapshot.calculations,"Catalogue calculations").map((entry)=>catalogueMetadata(entry,"history snapshot"));
  if (calculations.length!==snapshot.calculationCount || modules.length!==snapshot.moduleCount) throw new Error("Catalogue history snapshot counts are inconsistent.");
  return Object.freeze({schemaVersion:1,modules:Object.freeze(modules),calculations:Object.freeze(calculations),moduleCount:modules.length,calculationCount:calculations.length});
}


function stableCatalogueSerialize(value) {
  if (Array.isArray(value)) return "["+value.map(stableCatalogueSerialize).join(",")+"]";
  if (value && typeof value==="object") {
    const keys=Object.keys(value).sort();
    return "{"+keys.map((key)=>JSON.stringify(key)+":"+stableCatalogueSerialize(value[key])).join(",")+"}";
  }
  return JSON.stringify(value);
}

function catalogueIntegrityFingerprint(value) {
  const serialized=stableCatalogueSerialize(value);
  let hash=2166136261;
  for(let i=0;i<serialized.length;i++){
    hash^=serialized.charCodeAt(i);
    hash=Math.imul(hash,16777619);
  }
  return (hash>>>0).toString(16).padStart(8,"0");
}

export function verifyCalculationCatalogueHistoryRecord(record) {
  const candidate=readApprovalRecord(record,["schemaVersion","previousCatalogue","currentCatalogue","comparison","release","integrity"],"History record");
  if(candidate.schemaVersion!==1) throw new Error("History record schema version is unsupported.");
  const integrity=readApprovalRecord(candidate.integrity,["algorithm","fingerprint"],"History integrity");
  if(integrity.algorithm!=="fnv1a-32-canonical-json") throw new Error("History integrity algorithm is unsupported.");
  const body={schemaVersion:1,previousCatalogue:candidate.previousCatalogue,currentCatalogue:candidate.currentCatalogue,comparison:candidate.comparison,release:candidate.release};
  const actual=catalogueIntegrityFingerprint(body);
  return Object.freeze({valid:actual===integrity.fingerprint,algorithm:integrity.algorithm,expected:integrity.fingerprint,actual});
}


export function createCalculationCatalogueHistoryChain(records) {
  const entries=snapshotArray(records,"Catalogue history chain records");
  let previousFingerprint=null;
  const chain=entries.map((record,index)=>{
    const verified=verifyCalculationCatalogueHistoryRecord(record);
    if(!verified.valid) throw new Error("History chain includes an invalid record at index "+index+".");
    const linkBody={schemaVersion:1,index,previousFingerprint,recordFingerprint:verified.actual};
    const link=Object.freeze({...linkBody,fingerprint:catalogueIntegrityFingerprint(linkBody)});
    previousFingerprint=link.fingerprint;
    return link;
  });
  return Object.freeze({schemaVersion:1,count:chain.length,links:Object.freeze(chain),headFingerprint:previousFingerprint});
}

export function verifyCalculationCatalogueHistoryChain(chain) {
  const candidate=readApprovalRecord(chain,["schemaVersion","count","links","headFingerprint"],"History chain");
  if(candidate.schemaVersion!==1) throw new Error("History chain schema version is unsupported.");
  const links=snapshotArray(candidate.links,"History chain links");
  if(candidate.count!==links.length) throw new Error("History chain count is inconsistent.");
  let previousFingerprint=null;
  for(let index=0;index<links.length;index++){
    const link=readApprovalRecord(links[index],["schemaVersion","index","previousFingerprint","recordFingerprint","fingerprint"],"History chain link");
    const body={schemaVersion:1,index,previousFingerprint:link.previousFingerprint,recordFingerprint:link.recordFingerprint};
    if(link.schemaVersion!==1||link.index!==index||link.previousFingerprint!==previousFingerprint||typeof link.recordFingerprint!=="string"||catalogueIntegrityFingerprint(body)!==link.fingerprint) return Object.freeze({valid:false,index,reason:"link-integrity-mismatch"});
    previousFingerprint=link.fingerprint;
  }
  return Object.freeze({valid:previousFingerprint===candidate.headFingerprint,headFingerprint:previousFingerprint,reason:previousFingerprint===candidate.headFingerprint?"valid":"head-mismatch"});
}

export function verifyCalculationCatalogueHistoryChainRecords(chain,records) {
  const chainCheck=verifyCalculationCatalogueHistoryChain(chain);
  if(!chainCheck.valid) return Object.freeze({...chainCheck,recordsValid:false,reason:"chain-invalid"});
  const links=snapshotArray(readApprovalRecord(chain,["schemaVersion","count","links","headFingerprint"],"History chain").links,"History chain links");
  const entries=snapshotArray(records,"Catalogue history chain records");
  if(entries.length!==links.length) return Object.freeze({valid:false,recordsValid:false,reason:"record-count-mismatch"});
  for(let index=0;index<entries.length;index++){
    const verified=verifyCalculationCatalogueHistoryRecord(entries[index]);
    if(!verified.valid||verified.actual!==links[index].recordFingerprint) return Object.freeze({valid:false,recordsValid:false,index,reason:"record-fingerprint-mismatch"});
  }
  return Object.freeze({valid:true,recordsValid:true,count:entries.length,headFingerprint:chainCheck.headFingerprint,reason:"valid"});
}


export function auditCalculationCatalogueHistoryContinuity(records) {
  const entries = snapshotArray(records, "Catalogue history continuity records");
  const issues = [];
  for (let index = 0; index < entries.length; index++) {
    let verified;
    try {
      verified = verifyCalculationCatalogueHistoryRecord(entries[index]);
      if (!verified.valid) {
        issues.push(Object.freeze({index, reason:"record-integrity-mismatch"}));
        continue;
      }
      const historyEntry = readApprovalRecord(entries[index], ["schemaVersion","previousCatalogue","currentCatalogue","comparison","release","integrity"], "History record");
      const previous = catalogueMetadataSnapshot(historyEntry.previousCatalogue);
      const current = catalogueMetadataSnapshot(historyEntry.currentCatalogue);
      if (index > 0) {
        const priorRecord = readApprovalRecord(entries[index - 1], ["schemaVersion","previousCatalogue","currentCatalogue","comparison","release","integrity"], "Previous history record");
        const priorCurrent = catalogueMetadataSnapshot(priorRecord.currentCatalogue);
        if (stableCatalogueSerialize(priorCurrent) !== stableCatalogueSerialize(previous)) {
          issues.push(Object.freeze({index, reason:"catalogue-transition-discontinuity"}));
        }
      }
      if (historyEntry.schemaVersion !== 1) issues.push(Object.freeze({index, reason:"unsupported-record-schema"}));
      // Ensure each record carries a valid, internally consistent catalogue transition.
      compareCalculationCatalogues(previous, current);
    } catch (error) {
      issues.push(Object.freeze({index, reason:"invalid-record", message:error.message}));
    }
  }
  const frozenIssues = Object.freeze(issues);
  return Object.freeze({
    valid: frozenIssues.length === 0,
    recordCount: entries.length,
    checkedTransitions: Math.max(0, entries.length - 1),
    issueCount: frozenIssues.length,
    issues: frozenIssues
  });
}


export function auditCalculationCatalogueHistory(records, chain) {
  const entries = snapshotArray(records, "Catalogue history audit records");
  const chainBinding = verifyCalculationCatalogueHistoryChainRecords(chain, entries);
  const continuity = auditCalculationCatalogueHistoryContinuity(entries);
  const issues = [];
  if (!chainBinding.valid) {
    issues.push(Object.freeze({
      scope:"chain",
      reason:chainBinding.reason,
      ...(Number.isInteger(chainBinding.index) ? {index:chainBinding.index} : {})
    }));
  }
  for (const issue of continuity.issues) {
    issues.push(Object.freeze({scope:"continuity", ...issue}));
  }
  const frozenIssues = Object.freeze(issues);
  return Object.freeze({
    schemaVersion:1,
    valid:chainBinding.valid && continuity.valid,
    recordCount:entries.length,
    chainValid:chainBinding.valid,
    recordsBound:chainBinding.recordsValid === true,
    continuityValid:continuity.valid,
    checkedTransitions:continuity.checkedTransitions,
    headFingerprint:chainBinding.valid ? chainBinding.headFingerprint : null,
    issueCount:frozenIssues.length,
    issues:frozenIssues
  });
}


export function summarizeCalculationCatalogueHistory(records) {
  const entries = snapshotArray(records, "Catalogue history summary records");
  const changes = [];
  const totals = {
    addedModules:0,
    removedModules:0,
    addedCalculations:0,
    removedCalculations:0,
    movedCalculations:0,
    changedCalculations:0,
    potentiallyBreaking:0,
    reviewRequired:0,
    metadataOnly:0
  };
  for (let index=0; index<entries.length; index++) {
    const verification=verifyCalculationCatalogueHistoryRecord(entries[index]);
    if (!verification.valid) throw new Error("History summary includes an invalid record at index "+index+".");
    const item=readApprovalRecord(entries[index],["schemaVersion","previousCatalogue","currentCatalogue","comparison","release","integrity"],"History record");
    const before=catalogueMetadataSnapshot(item.previousCatalogue);
    const after=catalogueMetadataSnapshot(item.currentCatalogue);
    const diff=compareCalculationCatalogues(before,after);
    const changed=diff.changedCalculations.map((entry)=>Object.freeze({
      id:entry.id,
      changedFields:Object.freeze([...entry.changedFields]),
      compatibility:entry.compatibility
    }));
    const summary={
      index,
      previousCalculationCount:before.calculationCount,
      currentCalculationCount:after.calculationCount,
      addedModules:diff.addedModules.length,
      removedModules:diff.removedModules.length,
      addedCalculations:diff.addedCalculations.length,
      removedCalculations:diff.removedCalculations.length,
      movedCalculations:diff.movedCalculations.length,
      changedCalculations:changed.length,
      compatibilityRisk:diff.compatibilityRisk,
      addedModuleNames:Object.freeze([...diff.addedModules]),
      removedModuleNames:Object.freeze([...diff.removedModules]),
      addedCalculationIds:Object.freeze([...diff.addedCalculations]),
      removedCalculationIds:Object.freeze([...diff.removedCalculations]),
      movedCalculationIds:Object.freeze([...diff.movedCalculations]),
      changed
    };
    totals.addedModules+=summary.addedModules;
    totals.removedModules+=summary.removedModules;
    totals.addedCalculations+=summary.addedCalculations;
    totals.removedCalculations+=summary.removedCalculations;
    totals.movedCalculations+=summary.movedCalculations;
    totals.changedCalculations+=summary.changedCalculations;
    for(const change of changed){
      if(change.compatibility==="potentially-breaking") totals.potentiallyBreaking++;
      else if(change.compatibility==="review-required") totals.reviewRequired++;
      else if(change.compatibility==="metadata-only") totals.metadataOnly++;
    }
    changes.push(Object.freeze(summary));
  }
  return Object.freeze({
    schemaVersion:1,
    recordCount:entries.length,
    totals:Object.freeze(totals),
    changes:Object.freeze(changes)
  });
}


export function analyzeCalculationCatalogueCompatibilityHistory(records) {
  const entries=snapshotArray(records,"Catalogue compatibility history records");
  const events=[];
  const totals={none:0,reviewRequired:0,potentiallyBreaking:0,blocked:0,approved:0,rejected:0,escalations:0,deescalations:0};
  let previousSeverity=0;
  let consecutiveReviewRequired=0;
  let peakSeverity=0;
  for(let index=0;index<entries.length;index++){
    const verification=verifyCalculationCatalogueHistoryRecord(entries[index]);
    if(!verification.valid) throw new Error("Compatibility history includes an invalid record at index "+index+".");
    const item=readApprovalRecord(entries[index],["schemaVersion","previousCatalogue","currentCatalogue","comparison","release","integrity"],"History record");
    const before=catalogueMetadataSnapshot(item.previousCatalogue);
    const after=catalogueMetadataSnapshot(item.currentCatalogue);
    const diff=compareCalculationCatalogues(before,after);
    const release=readApprovalRecord(item.release,["status","compatibilityRisk","requiresReview","changedCalculationIds","review"],"Catalogue release");
    const severity=diff.compatibilityRisk==="potentially-breaking"?2:diff.compatibilityRisk==="review-required"?1:0;
    const escalation=index>0&&severity>previousSeverity;
    const deescalation=index>0&&severity<previousSeverity;
    if(escalation) totals.escalations++;
    if(deescalation) totals.deescalations++;
    if(severity===2) totals.potentiallyBreaking++;
    else if(severity===1) totals.reviewRequired++;
    else totals.none++;
    if(release.status==="blocked") totals.blocked++;
    else if(release.status==="ready"&&release.requiresReview) totals.approved++;
    else if(release.status==="ready") totals.approved+=0;
    if(release.review?.decision==="reject") totals.rejected++;
    consecutiveReviewRequired=severity>0?consecutiveReviewRequired+1:0;
    peakSeverity=Math.max(peakSeverity,severity);
    events.push(Object.freeze({
      index,
      compatibilityRisk:diff.compatibilityRisk,
      severity,
      requiresReview:severity>0,
      releaseStatus:release.status,
      reviewDecision:release.review?.decision??null,
      changedCalculationCount:diff.changedCalculations.length,
      potentiallyBreakingCount:diff.changedCalculations.filter((entry)=>entry.compatibility==="potentially-breaking").length,
      reviewRequiredCount:diff.changedCalculations.filter((entry)=>entry.compatibility==="review-required").length,
      escalation,
      deescalation,
      consecutiveReviewRequired
    }));
    previousSeverity=severity;
  }
  return Object.freeze({
    schemaVersion:1,
    recordCount:entries.length,
    peakSeverity,
    totals:Object.freeze(totals),
    events:Object.freeze(events)
  });
}


export function auditCalculationCatalogueHistorySemantics(records) {
  const entries=snapshotArray(records,"Catalogue semantic audit records");
  const issues=[];
  for(let index=0;index<entries.length;index++){
    try{
      const verified=verifyCalculationCatalogueHistoryRecord(entries[index]);
      if(!verified.valid){
        issues.push(Object.freeze({index,reason:"record-integrity-mismatch"}));
        continue;
      }
      const item=readApprovalRecord(entries[index],["schemaVersion","previousCatalogue","currentCatalogue","comparison","release","integrity"],"History record");
      const before=catalogueMetadataSnapshot(item.previousCatalogue);
      const after=catalogueMetadataSnapshot(item.currentCatalogue);
      const expectedDiff=compareCalculationCatalogues(before,after);
      const suppliedDiff=readApprovalRecord(item.comparison,["schemaVersion","addedModules","removedModules","addedCalculations","removedCalculations","movedCalculations","changedDependencies","moduleOrderChanged","changedCalculations","compatibilityRisk"],"Stored catalogue comparison");
      if(stableCatalogueSerialize(expectedDiff)!==stableCatalogueSerialize(suppliedDiff)){
        issues.push(Object.freeze({index,reason:"comparison-semantic-mismatch"}));
      }
      const suppliedRelease=readApprovalRecord(item.release,["status","compatibilityRisk","requiresReview","changedCalculationIds","review"],"Stored catalogue release");
      const review=suppliedRelease.review;
      const expectedRelease=evaluateCalculationCatalogueRelease(expectedDiff,review);
      if(stableCatalogueSerialize(expectedRelease)!==stableCatalogueSerialize(suppliedRelease)){
        issues.push(Object.freeze({index,reason:"release-semantic-mismatch"}));
      }
    }catch(error){
      issues.push(Object.freeze({index,reason:"invalid-record",message:error.message}));
    }
  }
  const frozenIssues=Object.freeze(issues);
  return Object.freeze({
    schemaVersion:1,
    valid:frozenIssues.length===0,
    recordCount:entries.length,
    checkedRecords:entries.length,
    issueCount:frozenIssues.length,
    issues:frozenIssues
  });
}


export function auditCalculationCatalogueHistoryIntegrity(records,chain) {
  const entries=snapshotArray(records,"Catalogue history integrity records");
  const chainAudit=auditCalculationCatalogueHistory(entries,chain);
  const semanticAudit=auditCalculationCatalogueHistorySemantics(entries);
  const issues=[
    ...chainAudit.issues.map(issue=>Object.freeze({category:"chain-or-continuity",...issue})),
    ...semanticAudit.issues.map(issue=>Object.freeze({category:"semantic",...issue}))
  ];
  const frozenIssues=Object.freeze(issues);
  return Object.freeze({
    schemaVersion:1,
    valid:chainAudit.valid&&semanticAudit.valid,
    recordCount:entries.length,
    chainValid:chainAudit.chainValid,
    recordsBound:chainAudit.recordsBound,
    continuityValid:chainAudit.continuityValid,
    semanticsValid:semanticAudit.valid,
    checkedTransitions:chainAudit.checkedTransitions,
    checkedSemanticRecords:semanticAudit.checkedRecords,
    headFingerprint:chainAudit.headFingerprint,
    issueCount:frozenIssues.length,
    issues:frozenIssues
  });
}


const MAX_CATALOGUE_HISTORY_AUDIT_RECORDS=10000;

export function auditCalculationCatalogueHistoryDefensively(records,chain) {
  let entries=[];
  const issues=[];
  let recordsReadable=true;
  try {
    if(!Array.isArray(records)) throw new Error("Catalogue history defensive audit records must be an array.");
    const lengthDescriptor=Object.getOwnPropertyDescriptor(records,"length");
    const declaredLength=lengthDescriptor?.value;
    if(!Number.isSafeInteger(declaredLength)||declaredLength<0) throw new Error("Catalogue history record count is invalid.");
    if(declaredLength>MAX_CATALOGUE_HISTORY_AUDIT_RECORDS) {
      recordsReadable=false;
      issues.push(Object.freeze({category:"input",reason:"history-limit-exceeded",maximumRecords:MAX_CATALOGUE_HISTORY_AUDIT_RECORDS,receivedRecords:declaredLength}));
    } else {
      entries=snapshotArray(records,"Catalogue history defensive audit records");
    }
  } catch(error) {
    recordsReadable=false;
    issues.push(Object.freeze({category:"input",reason:"invalid-record-collection",message:error.message}));
  }
  let chainAudit=null;
  if(recordsReadable) {
    try {
      chainAudit=auditCalculationCatalogueHistory(entries,chain);
      for(const issue of chainAudit.issues) issues.push(Object.freeze({category:"chain-or-continuity",...issue}));
    } catch(error) {
      issues.push(Object.freeze({category:"chain-or-continuity",reason:"invalid-chain-input",message:error.message}));
    }
  }
  let semanticAudit=null;
  if(recordsReadable) {
    try {
      semanticAudit=auditCalculationCatalogueHistorySemantics(entries);
      for(const issue of semanticAudit.issues) issues.push(Object.freeze({category:"semantic",...issue}));
    } catch(error) {
      issues.push(Object.freeze({category:"semantic",reason:"semantic-audit-input-error",message:error.message}));
    }
  }
  const frozenIssues=Object.freeze(issues);
  const chainValid=chainAudit?.chainValid===true;
  const recordsBound=chainAudit?.recordsBound===true;
  const continuityValid=chainAudit?.continuityValid===true;
  const semanticsValid=semanticAudit?.valid===true;
  return Object.freeze({
    schemaVersion:1,
    valid:recordsReadable&&chainAudit?.valid===true&&semanticsValid,
    inputValid:recordsReadable,
    recordCount:recordsReadable?entries.length:null,
    chainValid,recordsBound,continuityValid,semanticsValid,
    checkedTransitions:chainAudit?.checkedTransitions??0,
    checkedSemanticRecords:semanticAudit?.checkedRecords??0,
    headFingerprint:chainAudit?.headFingerprint??null,
    issueCount:frozenIssues.length,
    issues:frozenIssues
  });
}


const MAX_CATALOGUE_HISTORY_SEGMENTS=1000;

export function auditCalculationCatalogueHistorySegments(segments) {
  const issues=[];
  let segmentEntries;
  try {
    segmentEntries=snapshotArray(segments,"Catalogue history segments");
    if(segmentEntries.length>MAX_CATALOGUE_HISTORY_SEGMENTS) {
      throw new Error("Catalogue history segment count exceeds the maximum of "+MAX_CATALOGUE_HISTORY_SEGMENTS+".");
    }
  } catch(error) {
    const frozenIssues=Object.freeze([Object.freeze({category:"input",reason:"invalid-segment-collection",message:error.message})]);
    return Object.freeze({schemaVersion:1,valid:false,inputValid:false,segmentCount:null,recordCount:0,validSegmentCount:0,boundariesChecked:0,issueCount:1,issues:frozenIssues});
  }

  let totalRecords=0;
  const prepared=[];
  for(let index=0;index<segmentEntries.length;index++) {
    try {
      const descriptor=readApprovalRecord(segmentEntries[index],["records","chain"],"Catalogue history segment");
      const records=snapshotArray(descriptor.records,"Catalogue history segment records");
      totalRecords+=records.length;
      if(totalRecords>MAX_CATALOGUE_HISTORY_AUDIT_RECORDS) {
        issues.push(Object.freeze({category:"input",segmentIndex:index,reason:"history-limit-exceeded",maximumRecords:MAX_CATALOGUE_HISTORY_AUDIT_RECORDS,receivedRecords:totalRecords}));
        break;
      }
      const report=auditCalculationCatalogueHistoryDefensively(records,descriptor.chain);
      prepared.push({index,records,report});
      for(const issue of report.issues) issues.push(Object.freeze({category:"segment",segmentIndex:index,...issue}));
    } catch(error) {
      issues.push(Object.freeze({category:"segment",segmentIndex:index,reason:"invalid-segment",message:error.message}));
      prepared.push({index,records:null,report:null});
    }
  }

  let boundariesChecked=0;
  let previousLast=null;
  for(const segment of prepared) {
    if(!segment.records?.length) continue;
    const first=segment.records[0];
    if(previousLast) {
      boundariesChecked++;
      try {
        const prior=readApprovalRecord(previousLast,["schemaVersion","previousCatalogue","currentCatalogue","comparison","release","integrity"],"Previous segment history record");
        const next=readApprovalRecord(first,["schemaVersion","previousCatalogue","currentCatalogue","comparison","release","integrity"],"Next segment history record");
        const priorCurrent=catalogueMetadataSnapshot(prior.currentCatalogue);
        const nextPrevious=catalogueMetadataSnapshot(next.previousCatalogue);
        if(stableCatalogueSerialize(priorCurrent)!==stableCatalogueSerialize(nextPrevious)) {
          issues.push(Object.freeze({category:"boundary",segmentIndex:segment.index,reason:"segment-transition-discontinuity"}));
        }
      } catch(error) {
        issues.push(Object.freeze({category:"boundary",segmentIndex:segment.index,reason:"invalid-segment-boundary",message:error.message}));
      }
    }
    previousLast=segment.records[segment.records.length-1];
  }

  const validSegmentCount=prepared.filter(segment=>segment.report?.valid===true).length;
  const inputValid=issues.every(issue=>issue.category!=="input");
  const frozenIssues=Object.freeze(issues);
  return Object.freeze({
    schemaVersion:1,
    valid:inputValid&&prepared.length===segmentEntries.length&&validSegmentCount===segmentEntries.length&&
      !issues.some(issue=>issue.category==="boundary"),
    inputValid,
    segmentCount:segmentEntries.length,
    recordCount:totalRecords,
    validSegmentCount,
    boundariesChecked,
    issueCount:frozenIssues.length,
    issues:frozenIssues
  });
}


export function assembleCalculationCatalogueHistorySegments(segments) {
  let entries;
  try {
    entries=snapshotArray(segments,"Catalogue history assembly segments");
    if(entries.length>MAX_CATALOGUE_HISTORY_SEGMENTS) throw new Error("Catalogue history segment count exceeds the maximum of "+MAX_CATALOGUE_HISTORY_SEGMENTS+".");
  } catch(error) {
    const issues=Object.freeze([Object.freeze({reason:"invalid-segment-collection",message:error.message})]);
    return Object.freeze({schemaVersion:1,valid:false,segmentCount:null,recordCount:0,missingSegmentIndexes:Object.freeze([]),issues,records:null});
  }

  const issues=[];
  const normalized=[];
  let expectedTotal=null;
  let totalRecords=0;
  for(let position=0;position<entries.length;position++) {
    try {
      const item=readApprovalRecord(entries[position],["segmentIndex","totalSegments","records","chain"],"Catalogue history assembly segment");
      if(!Number.isSafeInteger(item.segmentIndex)||item.segmentIndex<0||
         !Number.isSafeInteger(item.totalSegments)||item.totalSegments<1||
         item.segmentIndex>=item.totalSegments) {
        throw new Error("Segment index and total segment count are invalid.");
      }
      if(expectedTotal===null) expectedTotal=item.totalSegments;
      else if(expectedTotal!==item.totalSegments) throw new Error("Segments disagree about total segment count.");
      const records=snapshotArray(item.records,"Catalogue history assembly records");
      totalRecords+=records.length;
      if(totalRecords>MAX_CATALOGUE_HISTORY_AUDIT_RECORDS) throw new Error("Catalogue history assembly exceeds the maximum of "+MAX_CATALOGUE_HISTORY_AUDIT_RECORDS+" records.");
      const audit=auditCalculationCatalogueHistoryDefensively(records,item.chain);
      if(!audit.valid) issues.push(Object.freeze({reason:"segment-integrity-invalid",segmentIndex:item.segmentIndex,findings:audit.issues}));
      normalized.push({segmentIndex:item.segmentIndex,records});
    } catch(error) {
      issues.push(Object.freeze({reason:"invalid-segment",position,message:error.message}));
    }
  }

  const seen=new Set();
  for(const segment of normalized) {
    if(seen.has(segment.segmentIndex)) issues.push(Object.freeze({reason:"duplicate-segment-index",segmentIndex:segment.segmentIndex}));
    seen.add(segment.segmentIndex);
  }
  const missing=[];
  if(expectedTotal!==null) {
    for(let index=0;index<expectedTotal;index++) if(!seen.has(index)) missing.push(index);
  }
  if(missing.length) issues.push(Object.freeze({reason:"missing-segments",missingSegmentIndexes:Object.freeze(missing)}));

  const ordered=[...normalized].sort((a,b)=>a.segmentIndex-b.segmentIndex);
  const flattened=[];
  for(const segment of ordered) flattened.push(...segment.records);
  for(let index=1;index<ordered.length;index++) {
    const previous=ordered[index-1].records;
    const current=ordered[index].records;
    if(!previous.length||!current.length) continue;
    try {
      const prior=readApprovalRecord(previous[previous.length-1],["schemaVersion","previousCatalogue","currentCatalogue","comparison","release","integrity"],"Previous segment record");
      const next=readApprovalRecord(current[0],["schemaVersion","previousCatalogue","currentCatalogue","comparison","release","integrity"],"Next segment record");
      if(stableCatalogueSerialize(catalogueMetadataSnapshot(prior.currentCatalogue))!==stableCatalogueSerialize(catalogueMetadataSnapshot(next.previousCatalogue))) {
        issues.push(Object.freeze({reason:"segment-transition-discontinuity",previousSegmentIndex:ordered[index-1].segmentIndex,segmentIndex:ordered[index].segmentIndex}));
      }
    } catch(error) {
      issues.push(Object.freeze({reason:"invalid-segment-boundary",segmentIndex:ordered[index].segmentIndex,message:error.message}));
    }
  }

  const frozenIssues=Object.freeze(issues);
  const valid=issues.length===0&&expectedTotal===entries.length&&normalized.length===entries.length&&seen.size===entries.length;
  return Object.freeze({
    schemaVersion:1,
    valid,
    segmentCount:entries.length,
    expectedSegmentCount:expectedTotal,
    recordCount:totalRecords,
    missingSegmentIndexes:Object.freeze(missing),
    orderedSegmentIndexes:Object.freeze(ordered.map(segment=>segment.segmentIndex)),
    orderedSegmentRecordCounts:Object.freeze(ordered.map(segment=>segment.records.length)),
    issueCount:frozenIssues.length,
    issues:frozenIssues,
    records:valid?Object.freeze(flattened):null
  });
}


/**
 * Builds a review report for independently chained catalogue history segments.
 * Segment chains remain independently scoped; this does not create a global chain.
 */
export function reviewAssembledCalculationCatalogueHistorySegments(segments) {
  const assembly=assembleCalculationCatalogueHistorySegments(segments);
  if(!assembly.valid) {
    const findings=assembly.issues.map(issue=>Object.freeze({
      category:"assembly",
      ...issue
    }));
    if(findings.length===0) findings.push(Object.freeze({
      category:"assembly",
      reason:assembly.segmentCount===0?"empty-segment-collection":"assembly-incomplete"
    }));
    const issues=Object.freeze(findings);
    return Object.freeze({
      schemaVersion:1,
      valid:false,
      assemblyValid:false,
      summaryValid:false,
      compatibilityValid:false,
      segmentCount:assembly.segmentCount,
      expectedSegmentCount:assembly.expectedSegmentCount??null,
      recordCount:assembly.recordCount,
      orderedSegmentIndexes:assembly.orderedSegmentIndexes??Object.freeze([]),
      segmentReviews:null,
      summary:null,
      compatibility:null,
      issueCount:issues.length,
      issues
    });
  }

  try {
    const summary=summarizeCalculationCatalogueHistory(assembly.records);
    const compatibility=analyzeCalculationCatalogueCompatibilityHistory(assembly.records);
    const segmentReviews=[];
    let offset=0;
    for(let index=0;index<assembly.orderedSegmentIndexes.length;index++) {
      const recordCount=assembly.orderedSegmentRecordCounts[index];
      const startRecordIndex=offset;
      const endRecordIndex=offset+recordCount;
      const records=assembly.records.slice(startRecordIndex,endRecordIndex);
      segmentReviews.push(Object.freeze({
        segmentIndex:assembly.orderedSegmentIndexes[index],
        startRecordIndex,
        endRecordIndex,
        recordCount,
        summary:summarizeCalculationCatalogueHistory(records),
        compatibility:analyzeCalculationCatalogueCompatibilityHistory(records)
      }));
      offset=endRecordIndex;
    }
    const frozenSegmentReviews=Object.freeze(segmentReviews);
    const provisional=Object.freeze({
      schemaVersion:1,
      valid:true,
      recordCount:assembly.recordCount,
      summary,
      compatibility,
      segmentReviews:frozenSegmentReviews
    });
    const consistency=auditCalculationCatalogueHistorySegmentReviewConsistency(provisional);
    const issues=Object.freeze(consistency.issues.map(issue=>Object.freeze({
      category:"consistency",
      ...issue
    })));
    return Object.freeze({
      schemaVersion:1,
      valid:consistency.valid,
      assemblyValid:true,
      summaryValid:true,
      compatibilityValid:true,
      consistencyValid:consistency.valid,
      consistency,
      segmentCount:assembly.segmentCount,
      expectedSegmentCount:assembly.expectedSegmentCount,
      recordCount:assembly.recordCount,
      orderedSegmentIndexes:assembly.orderedSegmentIndexes,
      segmentReviews:frozenSegmentReviews,
      summary:consistency.valid?summary:null,
      compatibility:consistency.valid?compatibility:null,
      issueCount:issues.length,
      issues
    });
  } catch(error) {
    const issues=Object.freeze([Object.freeze({
      category:"review",
      reason:"assembled-history-review-failed",
      message:error.message
    })]);
    return Object.freeze({
      schemaVersion:1,
      valid:false,
      assemblyValid:true,
      summaryValid:false,
      compatibilityValid:false,
      segmentCount:assembly.segmentCount,
      expectedSegmentCount:assembly.expectedSegmentCount,
      recordCount:assembly.recordCount,
      orderedSegmentIndexes:assembly.orderedSegmentIndexes,
      segmentReviews:null,
      summary:null,
      compatibility:null,
      issueCount:issues.length,
      issues
    });
  }
}


/**
 * Checks whether segment-local review metrics reconcile with the assembled totals.
 * Cross-segment escalation transitions are intentionally not additive to local transitions.
 */
export function auditCalculationCatalogueHistorySegmentReviewConsistency(report) {
  const issues=[];
  try {
    const item=readApprovalRecord(report,["schemaVersion","valid","assemblyValid","summaryValid","compatibilityValid","consistencyValid","consistency","segmentCount","expectedSegmentCount","recordCount","orderedSegmentIndexes","segmentReviews","summary","compatibility","issueCount","issues"],"Assembled catalogue review");
    if(item.schemaVersion!==1||item.valid!==true) throw new Error("A valid assembled catalogue review is required.");
    const summary=readApprovalRecord(item.summary,["schemaVersion","recordCount","totals","changes"],"Assembled catalogue summary");
    const compatibility=readApprovalRecord(item.compatibility,["schemaVersion","recordCount","peakSeverity","totals","events"],"Assembled compatibility review");
    const segments=snapshotArray(item.segmentReviews,"Assembled segment reviews");
    if(summary.recordCount!==item.recordCount||compatibility.recordCount!==item.recordCount) {
      issues.push(Object.freeze({reason:"global-record-count-mismatch"}));
    }
    if(summary.changes.length!==item.recordCount||compatibility.events.length!==item.recordCount) {
      issues.push(Object.freeze({reason:"global-detail-count-mismatch"}));
    }
    let expectedStart=0;
    let segmentRecordTotal=0;
    const summaryKeys=["addedModules","removedModules","addedCalculations","removedCalculations","movedCalculations","changedCalculations","potentiallyBreaking","reviewRequired","metadataOnly"];
    const compatibilityKeys=["none","reviewRequired","potentiallyBreaking","blocked","approved","rejected"];
    const summaryTotals=Object.fromEntries(summaryKeys.map(key=>[key,0]));
    const compatibilityTotals=Object.fromEntries(compatibilityKeys.map(key=>[key,0]));
    let peakSeverity=0;
    let summaryDetailCount=0;
    let compatibilityDetailCount=0;
    for(let index=0;index<segments.length;index++) {
      const segment=readApprovalRecord(segments[index],["segmentIndex","startRecordIndex","endRecordIndex","recordCount","summary","compatibility"],"Segment review");
      const localSummary=readApprovalRecord(segment.summary,["schemaVersion","recordCount","totals","changes"],"Segment summary");
      const localCompatibility=readApprovalRecord(segment.compatibility,["schemaVersion","recordCount","peakSeverity","totals","events"],"Segment compatibility review");
      if(!Number.isSafeInteger(segment.startRecordIndex)||!Number.isSafeInteger(segment.endRecordIndex)||
         segment.startRecordIndex!==expectedStart||segment.endRecordIndex-segment.startRecordIndex!==segment.recordCount||
         localSummary.recordCount!==segment.recordCount||localCompatibility.recordCount!==segment.recordCount) {
        issues.push(Object.freeze({reason:"segment-range-or-count-mismatch",segmentIndex:segment.segmentIndex}));
      }
      if(localSummary.changes.length!==segment.recordCount||localCompatibility.events.length!==segment.recordCount) {
        issues.push(Object.freeze({reason:"segment-detail-count-mismatch",segmentIndex:segment.segmentIndex}));
      }
      expectedStart=segment.endRecordIndex;
      segmentRecordTotal+=segment.recordCount;
      summaryDetailCount+=localSummary.changes.length;
      compatibilityDetailCount+=localCompatibility.events.length;
      peakSeverity=Math.max(peakSeverity,localCompatibility.peakSeverity);
      for(const key of summaryKeys) summaryTotals[key]+=localSummary.totals[key];
      for(const key of compatibilityKeys) compatibilityTotals[key]+=localCompatibility.totals[key];
    }
    if(segmentRecordTotal!==item.recordCount||expectedStart!==item.recordCount||
       summaryDetailCount!==item.recordCount||compatibilityDetailCount!==item.recordCount) {
      issues.push(Object.freeze({reason:"segment-coverage-mismatch"}));
    }
    for(const key of summaryKeys) {
      if(summary.totals[key]!==summaryTotals[key]) issues.push(Object.freeze({reason:"summary-total-mismatch",field:key,expected:summaryTotals[key],actual:summary.totals[key]}));
    }
    for(const key of compatibilityKeys) {
      if(compatibility.totals[key]!==compatibilityTotals[key]) issues.push(Object.freeze({reason:"compatibility-total-mismatch",field:key,expected:compatibilityTotals[key],actual:compatibility.totals[key]}));
    }
    if(compatibility.peakSeverity!==peakSeverity) issues.push(Object.freeze({reason:"compatibility-peak-severity-mismatch",expected:peakSeverity,actual:compatibility.peakSeverity}));
  } catch(error) {
    issues.push(Object.freeze({reason:"invalid-review-report",message:error.message}));
  }
  const frozenIssues=Object.freeze(issues);
  return Object.freeze({
    schemaVersion:1,
    valid:frozenIssues.length===0,
    issueCount:frozenIssues.length,
    issues:frozenIssues
  });
}


const MAX_CATALOGUE_HISTORY_ARCHIVE_CHARS=8*1024*1024;
const CATALOGUE_HISTORY_ARCHIVE_FORMAT="ringtex-catalogue-history-archive";

function freezeParsedArchiveValue(value) {
  if(value&&typeof value==="object"&&!Object.isFrozen(value)) {
    for(const key of Object.keys(value)) freezeParsedArchiveValue(value[key]);
    Object.freeze(value);
  }
  return value;
}

/**
 * Serializes a fully audited catalogue history and its independently scoped chain.
 * The archive fingerprint is an accidental-corruption check, not cryptographic authentication.
 */
export function exportCalculationCatalogueHistoryArchive(records,chain) {
  const entries=snapshotArray(records,"Catalogue history archive records");
  const audit=auditCalculationCatalogueHistoryDefensively(entries,chain);
  if(!audit.valid) throw new Error("Cannot export an invalid catalogue history archive.");
  const body={
    schemaVersion:1,
    format:CATALOGUE_HISTORY_ARCHIVE_FORMAT,
    records:entries,
    chain
  };
  const archive={
    ...body,
    integrity:{
      algorithm:"fnv1a-32-canonical-json",
      fingerprint:catalogueIntegrityFingerprint(body)
    }
  };
  const serialized=stableCatalogueSerialize(archive);
  if(serialized.length>MAX_CATALOGUE_HISTORY_ARCHIVE_CHARS) {
    throw new Error("Catalogue history archive exceeds the maximum serialized size.");
  }
  return serialized;
}

/**
 * Imports a bounded JSON archive, verifies its fingerprint and complete history audit,
 * and returns a deeply frozen snapshot without executing imported code.
 */
export function importCalculationCatalogueHistoryArchive(serialized) {
  if(typeof serialized!=="string") throw new Error("Catalogue history archive must be a JSON string.");
  if(serialized.length===0||serialized.length>MAX_CATALOGUE_HISTORY_ARCHIVE_CHARS) {
    throw new Error("Catalogue history archive has an invalid serialized size.");
  }
  let parsed;
  try {
    parsed=JSON.parse(serialized);
  } catch(error) {
    throw new Error("Catalogue history archive contains invalid JSON.");
  }
  const archive=readApprovalRecord(parsed,["schemaVersion","format","records","chain","integrity"],"Catalogue history archive");
  if(archive.schemaVersion!==1||archive.format!==CATALOGUE_HISTORY_ARCHIVE_FORMAT) {
    throw new Error("Catalogue history archive format or schema version is unsupported.");
  }
  const integrity=readApprovalRecord(archive.integrity,["algorithm","fingerprint"],"Catalogue history archive integrity");
  if(integrity.algorithm!=="fnv1a-32-canonical-json"||typeof integrity.fingerprint!=="string") {
    throw new Error("Catalogue history archive integrity metadata is invalid.");
  }
  const body={
    schemaVersion:archive.schemaVersion,
    format:archive.format,
    records:archive.records,
    chain:archive.chain
  };
  const actual=catalogueIntegrityFingerprint(body);
  if(actual!==integrity.fingerprint) throw new Error("Catalogue history archive fingerprint mismatch.");
  const records=snapshotArray(archive.records,"Catalogue history archive records");
  const audit=auditCalculationCatalogueHistoryDefensively(records,archive.chain);
  if(!audit.valid) throw new Error("Catalogue history archive failed integrity or semantic validation.");
  const frozenRecords=freezeParsedArchiveValue(records);
  const frozenChain=freezeParsedArchiveValue(archive.chain);
  return Object.freeze({
    schemaVersion:1,
    valid:true,
    format:CATALOGUE_HISTORY_ARCHIVE_FORMAT,
    recordCount:frozenRecords.length,
    records:Object.freeze(frozenRecords),
    chain:frozenChain,
    integrity:Object.freeze({algorithm:integrity.algorithm,fingerprint:integrity.fingerprint}),
    audit
  });
}


/**
 * Provides a non-throwing, version-aware import assessment.
 * Only schema version 1 is currently supported; unknown versions are never guessed or coerced.
 */
export function assessCalculationCatalogueHistoryArchive(serialized) {
  let sourceSchemaVersion=null;
  let phase="input";
  try {
    if(typeof serialized!=="string") throw new Error("Catalogue history archive must be a JSON string.");
    if(serialized.length===0||serialized.length>MAX_CATALOGUE_HISTORY_ARCHIVE_CHARS) {
      throw new Error("Catalogue history archive has an invalid serialized size.");
    }
    phase="parse";
    let parsed;
    try {
      parsed=JSON.parse(serialized);
    } catch(error) {
      throw new Error("Catalogue history archive contains invalid JSON.");
    }
    if(parsed&&typeof parsed==="object"&&!Array.isArray(parsed)) {
      const descriptor=Object.getOwnPropertyDescriptor(parsed,"schemaVersion");
      if(descriptor&&Object.hasOwn(descriptor,"value")) sourceSchemaVersion=descriptor.value;
    }
    phase="compatibility";
    if(sourceSchemaVersion!==1) {
      const reason=Number.isSafeInteger(sourceSchemaVersion)&&sourceSchemaVersion<1
        ?"unsupported-legacy-schema"
        :"unsupported-schema-version";
      return Object.freeze({
        schemaVersion:1,
        ok:false,
        compatibility:"unsupported",
        phase,
        sourceSchemaVersion,
        targetSchemaVersion:1,
        migrationApplied:false,
        issues:Object.freeze([Object.freeze({code:reason,message:"No explicit migration is registered for this archive schema version."})]),
        archive:null
      });
    }
    phase="validation";
    const archive=importCalculationCatalogueHistoryArchive(serialized);
    return Object.freeze({
      schemaVersion:1,
      ok:true,
      compatibility:"current",
      phase:"complete",
      sourceSchemaVersion:1,
      targetSchemaVersion:1,
      migrationApplied:false,
      issues:Object.freeze([]),
      archive
    });
  } catch(error) {
    const message=error.message;
    let code="invalid-archive";
    if(message.includes("JSON string")) code="invalid-input-type";
    else if(message.includes("serialized size")) code="archive-size-invalid";
    else if(message.includes("invalid JSON")) code="json-parse-failed";
    else if(message.includes("fingerprint")) code="fingerprint-mismatch";
    else if(message.includes("integrity or semantic validation")) code="history-validation-failed";
    else if(message.includes("integrity metadata")||message.includes("plain object")) code="invalid-envelope";
    return Object.freeze({
      schemaVersion:1,
      ok:false,
      compatibility:sourceSchemaVersion===null?"unknown":"invalid",
      phase,
      sourceSchemaVersion,
      targetSchemaVersion:1,
      migrationApplied:false,
      issues:Object.freeze([Object.freeze({code,message})]),
      archive:null
    });
  }
}


/**
 * Builds a non-mutating restore preflight. A valid incoming archive is not applied;
 * callers must preserve a separate backup before any destructive replacement.
 */
export function planCalculationCatalogueHistoryArchiveRestore(serialized,currentRecords,currentChain) {
  const assessment=assessCalculationCatalogueHistoryArchive(serialized);
  if(!assessment.ok) {
    return Object.freeze({
      schemaVersion:1,
      ready:false,
      action:"none",
      backupRequired:false,
      incomingArchive:null,
      currentHistory:null,
      issues:Object.freeze([Object.freeze({code:"incoming-archive-invalid",details:assessment.issues})])
    });
  }
  let records;
  let currentAudit;
  try {
    records=snapshotArray(currentRecords,"Current catalogue history records");
    currentAudit=auditCalculationCatalogueHistoryDefensively(records,currentChain);
  } catch(error) {
    return Object.freeze({
      schemaVersion:1,
      ready:false,
      action:"none",
      backupRequired:false,
      incomingArchive:null,
      currentHistory:null,
      issues:Object.freeze([Object.freeze({code:"current-history-invalid",message:error.message})])
    });
  }
  if(!currentAudit.valid) {
    return Object.freeze({
      schemaVersion:1,
      ready:false,
      action:"none",
      backupRequired:false,
      incomingArchive:null,
      currentHistory:null,
      issues:Object.freeze([Object.freeze({code:"current-history-audit-failed",details:currentAudit.issues})])
    });
  }
  const backupRequired=records.length>0;
  return Object.freeze({
    schemaVersion:1,
    ready:true,
    action:"replace-history-snapshot",
    backupRequired,
    backupStatus:backupRequired?"required-before-restore":"not-required-for-empty-current-history",
    incomingArchive:assessment.archive,
    currentHistory:Object.freeze({
      recordCount:records.length,
      audit:currentAudit
    }),
    incomingRecordCount:assessment.archive.recordCount,
    warnings:Object.freeze([
      "This is a preflight plan only; no data is written or replaced.",
      "Archive fingerprints detect accidental changes but do not authenticate authorship."
    ]),
    issues:Object.freeze([])
  });
}


const MAX_CATALOGUE_HISTORY_ARCHIVE_SET_SIZE=1000;

/**
 * Audits a bounded archive collection and groups byte-independent identical,
 * successfully verified archive fingerprints. Fingerprints are not signatures.
 */
export function analyzeCalculationCatalogueHistoryArchiveSet(serializedArchives) {
  let entries;
  try {
    entries=snapshotArray(serializedArchives,"Catalogue history archive set");
  } catch(error) {
    return Object.freeze({
      schemaVersion:1,
      valid:false,
      archiveCount:0,
      validArchiveCount:0,
      invalidArchiveCount:0,
      duplicateArchiveCount:0,
      items:Object.freeze([]),
      duplicateGroups:Object.freeze([]),
      issues:Object.freeze([Object.freeze({code:"invalid-archive-set",message:error.message})])
    });
  }
  if(entries.length>MAX_CATALOGUE_HISTORY_ARCHIVE_SET_SIZE) {
    return Object.freeze({
      schemaVersion:1,
      valid:false,
      archiveCount:entries.length,
      validArchiveCount:0,
      invalidArchiveCount:entries.length,
      duplicateArchiveCount:0,
      items:Object.freeze([]),
      duplicateGroups:Object.freeze([]),
      issues:Object.freeze([Object.freeze({code:"archive-set-limit-exceeded",maximum:MAX_CATALOGUE_HISTORY_ARCHIVE_SET_SIZE})])
    });
  }
  const groups=new Map();
  const items=[];
  let validArchiveCount=0;
  let invalidArchiveCount=0;
  for(let index=0;index<entries.length;index+=1) {
    const assessment=assessCalculationCatalogueHistoryArchive(entries[index]);
    if(!assessment.ok) {
      invalidArchiveCount+=1;
      items.push(Object.freeze({
        index,
        valid:false,
        fingerprint:null,
        recordCount:null,
        issueCodes:Object.freeze(assessment.issues.map(issue=>issue.code))
      }));
      continue;
    }
    validArchiveCount+=1;
    const fingerprint=assessment.archive.integrity.fingerprint;
    const item=Object.freeze({
      index,
      valid:true,
      fingerprint,
      recordCount:assessment.archive.recordCount,
      issueCodes:Object.freeze([])
    });
    items.push(item);
    if(!groups.has(fingerprint)) groups.set(fingerprint,[]);
    groups.get(fingerprint).push(index);
  }
  const duplicateGroups=[];
  let duplicateArchiveCount=0;
  for(const [fingerprint,indexes] of groups) {
    if(indexes.length<2) continue;
    duplicateArchiveCount+=indexes.length-1;
    duplicateGroups.push(Object.freeze({
      fingerprint,
      archiveIndexes:Object.freeze([...indexes]),
      duplicateCount:indexes.length-1
    }));
  }
  return Object.freeze({
    schemaVersion:1,
    valid:invalidArchiveCount===0,
    archiveCount:entries.length,
    validArchiveCount,
    invalidArchiveCount,
    duplicateArchiveCount,
    items:Object.freeze(items),
    duplicateGroups:Object.freeze(duplicateGroups),
    issues:Object.freeze([])
  });
}

/**
 * Creates a traceable record of a restore preflight decision only.
 * It does not attest that a backup was made or that data was restored.
 */
export function createCalculationCatalogueHistoryRestorePreflightReceipt(plan,operationId) {
  if(typeof operationId!=="string"||operationId.trim().length===0||operationId.length>128) {
    throw new Error("Restore preflight operation identifier must be a non-empty string of at most 128 characters.");
  }
  const snapshot=readApprovalRecord(plan,[
    "schemaVersion","ready","action","backupRequired","backupStatus",
    "incomingArchive","currentHistory","incomingRecordCount","warnings","issues"
  ],"Catalogue history restore plan");
  if(snapshot.schemaVersion!==1||typeof snapshot.ready!=="boolean"||!Array.isArray(snapshot.issues)) {
    throw new Error("Catalogue history restore plan is invalid.");
  }
  let incomingFingerprint=null;
  if(snapshot.ready) {
    const incoming=readApprovalRecord(snapshot.incomingArchive,["schemaVersion","valid","format","recordCount","records","chain","integrity","audit"],"Incoming catalogue history archive");
    const integrity=readApprovalRecord(incoming.integrity,["algorithm","fingerprint"],"Incoming archive integrity");
    if(integrity.algorithm!=="fnv1a-32-canonical-json"||typeof integrity.fingerprint!=="string"||
       !Number.isSafeInteger(incoming.recordCount)||incoming.recordCount<0||
       incoming.recordCount!==snapshot.incomingRecordCount) {
      throw new Error("Catalogue history restore plan archive metadata is invalid.");
    }
    incomingFingerprint=integrity.fingerprint;
  }
  return Object.freeze({
    schemaVersion:1,
    operationId:operationId.trim(),
    eventType:"restore-preflight",
    decision:snapshot.ready?"ready-for-external-restore-workflow":"blocked",
    restoreApplied:false,
    backupRequired:snapshot.backupRequired===true,
    backupStatus:typeof snapshot.backupStatus==="string"?snapshot.backupStatus:"not-applicable",
    incomingFingerprint,
    incomingRecordCount:Number.isSafeInteger(snapshot.incomingRecordCount)?snapshot.incomingRecordCount:null,
    currentRecordCount:snapshot.currentHistory&&Number.isSafeInteger(snapshot.currentHistory.recordCount)
      ?snapshot.currentHistory.recordCount:null,
    issueCount:snapshot.issues.length,
    issueCodes:Object.freeze(snapshot.issues.map(issue=>issue&&typeof issue.code==="string"?issue.code:"unknown-issue"))
  });
}


/**
 * Verifies that a separately exported archive is an exact snapshot of the
 * caller-supplied current history before it is treated as a usable backup.
 * This is a comparison, not proof of durable storage or trusted authorship.
 */
export function verifyCalculationCatalogueHistoryBackup(serialized,expectedRecords,expectedChain) {
  try {
    const records=snapshotArray(expectedRecords,"Expected backup history records");
    const expectedAudit=auditCalculationCatalogueHistoryDefensively(records,expectedChain);
    if(!expectedAudit.valid) return Object.freeze({schemaVersion:1,valid:false,matched:false,phase:"expected-history",recordCount:null,backupFingerprint:null,issues:Object.freeze([Object.freeze({code:"expected-history-invalid"})])});
    const assessment=assessCalculationCatalogueHistoryArchive(serialized);
    if(!assessment.ok) return Object.freeze({schemaVersion:1,valid:false,matched:false,phase:"backup-import",recordCount:null,backupFingerprint:null,issues:Object.freeze(assessment.issues.map(issue=>Object.freeze({code:issue.code})))});
    const matches=stableCatalogueSerialize(assessment.archive.records)===stableCatalogueSerialize(records)&&stableCatalogueSerialize(assessment.archive.chain)===stableCatalogueSerialize(expectedChain);
    return Object.freeze({schemaVersion:1,valid:true,matched:matches,phase:"complete",recordCount:assessment.archive.recordCount,backupFingerprint:assessment.archive.integrity.fingerprint,issues:Object.freeze(matches?[]:[Object.freeze({code:"backup-snapshot-mismatch"})])});
  } catch(error) {
    return Object.freeze({schemaVersion:1,valid:false,matched:false,phase:"validation",recordCount:null,backupFingerprint:null,issues:Object.freeze([Object.freeze({code:"backup-verification-failed",message:error.message})])});
  }
}


/**
 * Produces a conservative, read-only recovery candidate assessment.
 * It never restores data or treats structural history comparisons as proof of loss.
 */
export function assessCalculationCatalogueHistoryBackupRecovery(backups,referenceTime,maxAgeMs) {
  const schedule=auditCalculationCatalogueHistoryBackupSchedule(backups,referenceTime,maxAgeMs);
  const series=compareCalculationCatalogueHistoryBackupSeries(backups);
  const issues=[];
  if(!schedule.valid) issues.push(Object.freeze({code:"backup-schedule-invalid"}));
  if(!series.valid) issues.push(Object.freeze({code:"backup-series-invalid"}));
  const eligible=schedule.items.filter(item=>item.valid&&item.fresh);
  if(eligible.length===0) issues.push(Object.freeze({code:"no-fresh-valid-backup"}));
  const newestTime=eligible.reduce((latest,item)=>latest===null||item.capturedAt>latest?item.capturedAt:latest,null);
  const newest= newestTime===null?[]:eligible.filter(item=>item.capturedAt===newestTime);
  if(newest.length>1) issues.push(Object.freeze({code:"newest-backup-timestamp-ambiguous",indexes:Object.freeze(newest.map(item=>item.index))}));
  const candidate=newest.length===1?newest[0]:null;
  const comparisons=series.comparisons.filter(item=>candidate&&
    (item.fromIndex===candidate.index||item.toIndex===candidate.index));
  const concerning=comparisons.filter(item=>["shorter-prefix","prefix-divergence","same-timestamp"].includes(item.relation));
  if(concerning.length) issues.push(Object.freeze({code:"candidate-history-needs-review",comparisonIndexes:Object.freeze(concerning.map(item=>Object.freeze({fromIndex:item.fromIndex,toIndex:item.toIndex,relation:item.relation}))) }));
  if(candidate&&series.invalidBackupCount>0) issues.push(Object.freeze({code:"invalid-snapshots-in-series",count:series.invalidBackupCount}));
  const reviewable=Boolean(candidate)&&newest.length===1&&schedule.valid&&series.valid&&concerning.length===0;
  return Object.freeze({
    schemaVersion:1,
    reviewable,
    decision:reviewable?"candidate-for-manual-review":"manual-review-required",
    restorePerformed:false,
    candidate:candidate?Object.freeze({
      index:candidate.index,capturedAt:candidate.capturedAt,ageMs:candidate.ageMs,
      recordCount:candidate.recordCount,fingerprint:candidate.fingerprint
    }):null,
    eligibleBackupCount:eligible.length,
    ambiguousNewestCandidateCount:newest.length>1?newest.length:0,
    scheduleSummary:Object.freeze({
      valid:schedule.valid,freshBackupCount:schedule.freshBackupCount,
      staleBackupCount:schedule.staleBackupCount,invalidBackupCount:schedule.invalidBackupCount
    }),
    seriesSummary:Object.freeze({
      valid:series.valid,comparisonCount:series.comparisons.length,
      invalidBackupCount:series.invalidBackupCount
    }),
    issues:Object.freeze(issues),
    warnings:Object.freeze([
      "This assessment selects a candidate for human review only; it does not restore or write data.",
      "Freshness and archive fingerprints do not prove storage durability, authenticity or completeness.",
      "History divergence and shorter prefixes require external context and do not prove record loss."
    ])
  });
}


const MAX_CATALOGUE_HISTORY_BACKUP_SERIES_ENTRIES=1000;

/**
 * Compares verified archive snapshots in capture-time order. Prefix changes are
 * classified as observations only; this audit cannot prove that records were lost.
 */
export function compareCalculationCatalogueHistoryBackupSeries(backups) {
  let entries;
  try {
    entries=snapshotArray(backups,"Catalogue history backup series");
  } catch(error) {
    return Object.freeze({
      schemaVersion:1,valid:false,backupCount:0,validBackupCount:0,invalidBackupCount:0,
      items:Object.freeze([]),comparisons:Object.freeze([]),
      issues:Object.freeze([Object.freeze({code:"invalid-backup-series",message:error.message})])
    });
  }
  if(entries.length>MAX_CATALOGUE_HISTORY_BACKUP_SERIES_ENTRIES) {
    return Object.freeze({
      schemaVersion:1,valid:false,backupCount:entries.length,validBackupCount:0,invalidBackupCount:entries.length,
      items:Object.freeze([]),comparisons:Object.freeze([]),
      issues:Object.freeze([Object.freeze({code:"backup-series-limit-exceeded",maximum:MAX_CATALOGUE_HISTORY_BACKUP_SERIES_ENTRIES})])
    });
  }
  const items=[];
  let validBackupCount=0,invalidBackupCount=0;
  for(let index=0;index<entries.length;index+=1) {
    try {
      const entry=readApprovalRecord(entries[index],["capturedAt","serialized"],"Catalogue history backup series entry");
      if(!Number.isFinite(entry.capturedAt)||entry.capturedAt<0||typeof entry.serialized!=="string") {
        throw new Error("Backup timestamp or serialized archive is invalid.");
      }
      const assessment=assessCalculationCatalogueHistoryArchive(entry.serialized);
      if(!assessment.ok) {
        invalidBackupCount+=1;
        items.push(Object.freeze({index,valid:false,capturedAt:entry.capturedAt,recordCount:null,fingerprint:null,issueCodes:Object.freeze(assessment.issues.map(issue=>issue.code))}));
        continue;
      }
      validBackupCount+=1;
      items.push(Object.freeze({
        index,valid:true,capturedAt:entry.capturedAt,
        recordCount:assessment.archive.recordCount,
        fingerprint:assessment.archive.integrity.fingerprint,
        records:assessment.archive.records,
        issueCodes:Object.freeze([])
      }));
    } catch(error) {
      invalidBackupCount+=1;
      items.push(Object.freeze({index,valid:false,capturedAt:null,recordCount:null,fingerprint:null,issueCodes:Object.freeze(["invalid-backup-entry"])}));
    }
  }
  const ordered=items.filter(item=>item.valid).sort((a,b)=>a.capturedAt-b.capturedAt||a.index-b.index);
  const comparisons=[];
  for(let index=1;index<ordered.length;index+=1) {
    const previous=ordered[index-1],current=ordered[index];
    let relation;
    if(previous.capturedAt===current.capturedAt) relation="same-timestamp";
    else {
      const previousRecords=previous.records,currentRecords=current.records;
      const previousSerialized=stableCatalogueSerialize(previousRecords);
      const currentSerialized=stableCatalogueSerialize(currentRecords);
      if(previousSerialized===currentSerialized) relation="unchanged";
      else if(currentRecords.length>previousRecords.length&&
        stableCatalogueSerialize(currentRecords.slice(0,previousRecords.length))===previousSerialized) relation="append-only-extension";
      else if(currentRecords.length<previousRecords.length&&
        stableCatalogueSerialize(previousRecords.slice(0,currentRecords.length))===currentSerialized) relation="shorter-prefix";
      else relation="prefix-divergence";
    }
    const skippedInvalidBetween=items.filter(item=>!item.valid&&item.index>Math.min(previous.index,current.index)&&item.index<Math.max(previous.index,current.index)).length;
    comparisons.push(Object.freeze({
      fromIndex:previous.index,toIndex:current.index,
      fromCapturedAt:previous.capturedAt,toCapturedAt:current.capturedAt,
      fromRecordCount:previous.recordCount,toRecordCount:current.recordCount,
      relation,skippedInvalidBetween
    }));
  }
  const publicItems=items.map(({records,...item})=>item);
  return Object.freeze({
    schemaVersion:1,
    valid:invalidBackupCount===0,
    backupCount:entries.length,
    validBackupCount,
    invalidBackupCount,
    orderedIndexes:Object.freeze(ordered.map(item=>item.index)),
    items:Object.freeze(publicItems),
    comparisons:Object.freeze(comparisons),
    issues:Object.freeze(invalidBackupCount?[Object.freeze({code:"invalid-backup-snapshots-present",count:invalidBackupCount})]:[])
  });
}


const MAX_CATALOGUE_HISTORY_BACKUP_SCHEDULE_ENTRIES=1000;

/**
 * Audits timestamped backup snapshots against a caller-supplied reference time
 * and maximum age. This is a report only; it does not schedule or persist work.
 */
export function auditCalculationCatalogueHistoryBackupSchedule(backups,referenceTime,maxAgeMs) {
  let entries;
  try {
    entries=snapshotArray(backups,"Catalogue history backup schedule");
  } catch(error) {
    return Object.freeze({schemaVersion:1,valid:false,referenceTime,maxAgeMs,backupCount:0,validBackupCount:0,invalidBackupCount:0,freshBackupCount:0,staleBackupCount:0,latestBackupTime:null,items:Object.freeze([]),issues:Object.freeze([Object.freeze({code:"invalid-backup-schedule",message:error.message})])});
  }
  if(entries.length>MAX_CATALOGUE_HISTORY_BACKUP_SCHEDULE_ENTRIES) {
    return Object.freeze({schemaVersion:1,valid:false,referenceTime,maxAgeMs,backupCount:entries.length,validBackupCount:0,invalidBackupCount:entries.length,freshBackupCount:0,staleBackupCount:0,latestBackupTime:null,items:Object.freeze([]),issues:Object.freeze([Object.freeze({code:"backup-schedule-limit-exceeded",maximum:MAX_CATALOGUE_HISTORY_BACKUP_SCHEDULE_ENTRIES})])});
  }
  if(!Number.isFinite(referenceTime)||referenceTime<0||!Number.isFinite(maxAgeMs)||maxAgeMs<0) {
    return Object.freeze({schemaVersion:1,valid:false,referenceTime,maxAgeMs,backupCount:entries.length,validBackupCount:0,invalidBackupCount:entries.length,freshBackupCount:0,staleBackupCount:0,latestBackupTime:null,items:Object.freeze([]),issues:Object.freeze([Object.freeze({code:"invalid-backup-schedule-policy"})])});
  }
  const items=[];
  let validBackupCount=0,invalidBackupCount=0,freshBackupCount=0,staleBackupCount=0,latestBackupTime=null;
  for(let index=0;index<entries.length;index+=1) {
    try {
      const entry=readApprovalRecord(entries[index],["capturedAt","serialized"],"Catalogue history backup schedule entry");
      if(!Number.isFinite(entry.capturedAt)||entry.capturedAt<0||typeof entry.serialized!=="string") throw new Error("Backup timestamp or serialized archive is invalid.");
      const assessment=assessCalculationCatalogueHistoryArchive(entry.serialized);
      if(!assessment.ok) {
        invalidBackupCount+=1;
        items.push(Object.freeze({index,valid:false,capturedAt:entry.capturedAt,ageMs:null,fresh:false,recordCount:null,fingerprint:null,issueCodes:Object.freeze(assessment.issues.map(issue=>issue.code))}));
        continue;
      }
      if(entry.capturedAt>referenceTime) throw new Error("Backup timestamp is later than the reference time.");
      validBackupCount+=1;
      const ageMs=referenceTime-entry.capturedAt, fresh=ageMs<=maxAgeMs;
      if(fresh) freshBackupCount+=1; else staleBackupCount+=1;
      if(latestBackupTime===null||entry.capturedAt>latestBackupTime) latestBackupTime=entry.capturedAt;
      items.push(Object.freeze({index,valid:true,capturedAt:entry.capturedAt,ageMs,fresh,recordCount:assessment.archive.recordCount,fingerprint:assessment.archive.integrity.fingerprint,issueCodes:Object.freeze([])}));
    } catch(error) {
      invalidBackupCount+=1;
      items.push(Object.freeze({index,valid:false,capturedAt:null,ageMs:null,fresh:false,recordCount:null,fingerprint:null,issueCodes:Object.freeze([error.message.includes("later than")?"backup-timestamp-in-future":"invalid-backup-entry"])}));
    }
  }
  return Object.freeze({
    schemaVersion:1,
    valid:invalidBackupCount===0,
    referenceTime,
    maxAgeMs,
    backupCount:entries.length,
    validBackupCount,
    invalidBackupCount,
    freshBackupCount,
    staleBackupCount,
    latestBackupTime,
    items:Object.freeze(items),
    issues:Object.freeze([])
  });
}


/**
 * Builds one immutable, read-only report from a single defensive snapshot of
 * timestamped catalogue-history backups. No archive payloads are returned.
 */
export function createCalculationCatalogueHistoryBackupAuditReport(backups,referenceTime,maxAgeMs) {
  let entries;
  try {
    entries=snapshotArray(backups,"Catalogue history backup audit");
  } catch(error) {
    return Object.freeze({
      schemaVersion:1,valid:false,referenceTime,maxAgeMs,backupCount:0,
      summary:Object.freeze({validBackupCount:0,invalidBackupCount:0,freshBackupCount:0,staleBackupCount:0,duplicateArchiveCount:0,comparisonCount:0}),
      schedule:null,continuity:null,recovery:null,archiveSet:null,
      issueCodes:Object.freeze(["invalid-backup-audit-input"]),
      issues:Object.freeze([Object.freeze({code:"invalid-backup-audit-input",message:error.message})]),
      restorePerformed:false
    });
  }
  if(entries.length>MAX_CATALOGUE_HISTORY_BACKUP_SCHEDULE_ENTRIES) {
    return Object.freeze({
      schemaVersion:1,valid:false,referenceTime,maxAgeMs,backupCount:entries.length,
      summary:Object.freeze({validBackupCount:0,invalidBackupCount:entries.length,freshBackupCount:0,staleBackupCount:0,duplicateArchiveCount:0,comparisonCount:0}),
      schedule:null,continuity:null,recovery:null,archiveSet:null,
      issueCodes:Object.freeze(["backup-audit-limit-exceeded"]),
      issues:Object.freeze([Object.freeze({code:"backup-audit-limit-exceeded",maximum:MAX_CATALOGUE_HISTORY_BACKUP_SCHEDULE_ENTRIES})]),
      restorePerformed:false
    });
  }
  const normalized=[];
  const normalizationIssues=[];
  for(let index=0;index<entries.length;index+=1) {
    try {
      const entry=readApprovalRecord(entries[index],["capturedAt","serialized"],"Catalogue history backup audit entry");
      normalized.push(Object.freeze({capturedAt:entry.capturedAt,serialized:entry.serialized}));
    } catch(error) {
      normalized.push(Object.freeze({capturedAt:null,serialized:null}));
      normalizationIssues.push(Object.freeze({code:"invalid-backup-entry",index}));
    }
  }
  const stableEntries=Object.freeze(normalized);
  const serializedArchives=Object.freeze(stableEntries.map(entry=>entry.serialized));
  const schedule=auditCalculationCatalogueHistoryBackupSchedule(stableEntries,referenceTime,maxAgeMs);
  const continuity=compareCalculationCatalogueHistoryBackupSeries(stableEntries);
  const recovery=assessCalculationCatalogueHistoryBackupRecovery(stableEntries,referenceTime,maxAgeMs);
  const archiveSet=analyzeCalculationCatalogueHistoryArchiveSet(serializedArchives);
  const issueCodes=new Set(normalizationIssues.map(issue=>issue.code));
  for(const report of [schedule,continuity,recovery,archiveSet]) {
    for(const issue of report.issues??[]) issueCodes.add(issue.code);
  }
  const relationCounts={};
  for(const comparison of continuity.comparisons??[]) {
    relationCounts[comparison.relation]=(relationCounts[comparison.relation]??0)+1;
  }
  const summary=Object.freeze({
    validBackupCount:schedule.validBackupCount,
    invalidBackupCount:schedule.invalidBackupCount,
    freshBackupCount:schedule.freshBackupCount,
    staleBackupCount:schedule.staleBackupCount,
    duplicateArchiveCount:archiveSet.duplicateArchiveCount,
    comparisonCount:continuity.comparisons.length,
    relationCounts:Object.freeze(relationCounts),
    recoveryReviewable:recovery.reviewable
  });
  const valid=schedule.valid&&continuity.valid&&archiveSet.valid&&normalizationIssues.length===0;
  return Object.freeze({
    schemaVersion:1,valid,referenceTime,maxAgeMs,backupCount:stableEntries.length,
    summary,schedule,continuity,recovery,archiveSet,
    issueCodes:Object.freeze([...issueCodes]),
    issues:Object.freeze(normalizationIssues),
    restorePerformed:false,
    warnings:Object.freeze([
      "This consolidated report is read-only and never restores or writes catalogue history.",
      "Duplicate fingerprints identify matching archive content; they are not cryptographic authentication.",
      "Freshness and structural continuity do not prove durable storage, trusted authorship or completeness.",
      "Shorter-prefix and divergent histories require external context and do not prove data loss."
    ])
  });
}


const MAX_CATALOGUE_HISTORY_AUDIT_REPORTS=1000;

/**
 * Compares an ordered series of immutable backup audit reports. This is a
 * structural trend view only; it does not re-open archives or perform writes.
 */
export function compareCalculationCatalogueHistoryBackupAuditReports(reports) {
  let entries;
  try {
    entries=snapshotArray(reports,"Catalogue history audit report series");
  } catch(error) {
    return Object.freeze({
      schemaVersion:1,valid:false,reportCount:0,items:Object.freeze([]),
      comparisons:Object.freeze([]),
      issues:Object.freeze([Object.freeze({code:"invalid-audit-report-series",message:error.message})])
    });
  }
  if(entries.length>MAX_CATALOGUE_HISTORY_AUDIT_REPORTS) {
    return Object.freeze({
      schemaVersion:1,valid:false,reportCount:entries.length,items:Object.freeze([]),
      comparisons:Object.freeze([]),
      issues:Object.freeze([Object.freeze({code:"audit-report-series-limit-exceeded",maximum:MAX_CATALOGUE_HISTORY_AUDIT_REPORTS})])
    });
  }
  const items=[];
  const issues=[];
  for(let index=0;index<entries.length;index+=1) {
    try {
      const report=readApprovalRecord(entries[index],[
        "schemaVersion","valid","referenceTime","maxAgeMs","backupCount","summary",
        "schedule","continuity","recovery","archiveSet","issueCodes","issues","restorePerformed","warnings"
      ],"Catalogue history audit report");
      const summary=readApprovalRecord(report.summary,[
        "validBackupCount","invalidBackupCount","freshBackupCount","staleBackupCount",
        "duplicateArchiveCount","comparisonCount","relationCounts","recoveryReviewable"
      ],"Catalogue history audit summary");
      const recovery=readApprovalRecord(report.recovery,[
        "schemaVersion","reviewable","decision","restorePerformed","candidate",
        "eligibleBackupCount","ambiguousNewestCandidateCount","scheduleSummary","seriesSummary","issues","warnings"
      ],"Catalogue history recovery summary");
      const relationCounts=readApprovalRecord(summary.relationCounts,[
        "unchanged","append-only-extension","shorter-prefix","prefix-divergence","same-timestamp"
      ],"Catalogue history relation counts");
      const issueCodes=snapshotArray(report.issueCodes,"Catalogue history audit issue codes");
      if(report.schemaVersion!==1||typeof report.valid!=="boolean"||
        !Number.isFinite(report.referenceTime)||report.referenceTime<0||
        !Number.isFinite(report.maxAgeMs)||report.maxAgeMs<0||
        !Number.isSafeInteger(report.backupCount)||report.backupCount<0||
        report.restorePerformed!==false||recovery.restorePerformed!==false||
        typeof recovery.reviewable!=="boolean"||
        typeof summary.recoveryReviewable!=="boolean"||
        summary.recoveryReviewable!==recovery.reviewable||
        !issueCodes.every(code=>typeof code==="string"&&code.length>0)||
        !["candidate-for-manual-review","manual-review-required"].includes(recovery.decision)||
        !["validBackupCount","invalidBackupCount","freshBackupCount","staleBackupCount","duplicateArchiveCount","comparisonCount"].every(key=>Number.isSafeInteger(summary[key])&&summary[key]>=0)||
        !Object.values(relationCounts).every(value=>Number.isSafeInteger(value)&&value>=0)) {
        throw new Error("Audit report fields do not match the supported summary contract.");
      }
      const normalized=Object.freeze({
        index,valid:report.valid,referenceTime:report.referenceTime,maxAgeMs:report.maxAgeMs,
        backupCount:report.backupCount,
        validBackupCount:summary.validBackupCount,invalidBackupCount:summary.invalidBackupCount,
        freshBackupCount:summary.freshBackupCount,staleBackupCount:summary.staleBackupCount,
        duplicateArchiveCount:summary.duplicateArchiveCount,comparisonCount:summary.comparisonCount,
        relationCounts:Object.freeze({...relationCounts}),
        recoveryReviewable:recovery.reviewable,
        issueCodes:Object.freeze([...new Set(issueCodes)].sort())
      });
      if(items.length&&normalized.referenceTime<items[items.length-1].referenceTime) {
        throw new Error("Audit report reference times must be in nondecreasing order.");
      }
      items.push(normalized);
    } catch(error) {
      issues.push(Object.freeze({code:"invalid-audit-report",index,message:error.message}));
    }
  }
  const comparisons=[];
  for(let index=1;index<items.length;index+=1) {
    const previous=items[index-1],current=items[index];
    const changedFields=[];
    for(const key of [
      "valid","maxAgeMs","backupCount","validBackupCount","invalidBackupCount",
      "freshBackupCount","staleBackupCount","duplicateArchiveCount","comparisonCount","recoveryReviewable"
    ]) if(previous[key]!==current[key]) changedFields.push(key);
    if(JSON.stringify(previous.relationCounts)!==JSON.stringify(current.relationCounts)) changedFields.push("relationCounts");
    const addedIssueCodes=current.issueCodes.filter(code=>!previous.issueCodes.includes(code));
    const resolvedIssueCodes=previous.issueCodes.filter(code=>!current.issueCodes.includes(code));
    if(addedIssueCodes.length||resolvedIssueCodes.length) changedFields.push("issueCodes");
    const policyChanged=previous.maxAgeMs!==current.maxAgeMs;
    comparisons.push(Object.freeze({
      fromIndex:previous.index,toIndex:current.index,
      fromReferenceTime:previous.referenceTime,toReferenceTime:current.referenceTime,
      relation:changedFields.length===0?"unchanged":"report-changed",
      policyChanged,changedFields:Object.freeze(changedFields),
      addedIssueCodes:Object.freeze(addedIssueCodes),
      resolvedIssueCodes:Object.freeze(resolvedIssueCodes)
    }));
  }
  return Object.freeze({
    schemaVersion:1,valid:issues.length===0,reportCount:entries.length,
    validReportCount:items.length,invalidReportCount:issues.length,
    items:Object.freeze(items),comparisons:Object.freeze(comparisons),
    issues:Object.freeze(issues),
    warnings:Object.freeze([
      "This comparison tracks changes in audit summaries; it does not prove that backup files were retained or unchanged.",
      "A changed freshness policy is reported separately and can affect counts without any archive-content change.",
      "Audit report comparisons do not authenticate source reports or trigger restore operations."
    ])
  });
}


const MAX_CATALOGUE_HISTORY_AUDIT_CHAIN_ENTRIES=1000;

function snapshotBackupAuditReportPayload(value,index) {
  const report=readApprovalRecord(value,[
    "schemaVersion","valid","referenceTime","maxAgeMs","backupCount","summary",
    "schedule","continuity","recovery","archiveSet","issueCodes","issues","restorePerformed","warnings"
  ],"Catalogue history backup audit report");
  const summary=readApprovalRecord(report.summary,[
    "validBackupCount","invalidBackupCount","freshBackupCount","staleBackupCount",
    "duplicateArchiveCount","comparisonCount","relationCounts","recoveryReviewable"
  ],"Catalogue history backup audit summary");
  const relationCounts=readApprovalRecord(summary.relationCounts,[
    "unchanged","append-only-extension","shorter-prefix","prefix-divergence","same-timestamp"
  ],"Catalogue history relation counts");
  const issueCodes=snapshotArray(report.issueCodes,"Catalogue history audit issue codes");
  if(report.schemaVersion!==1||typeof report.valid!=="boolean"||
    !Number.isFinite(report.referenceTime)||report.referenceTime<0||
    !Number.isFinite(report.maxAgeMs)||report.maxAgeMs<0||
    !Number.isSafeInteger(report.backupCount)||report.backupCount<0||
    report.restorePerformed!==false||typeof summary.recoveryReviewable!=="boolean"||
    !issueCodes.every(code=>typeof code==="string"&&code.length>0)||
    !["validBackupCount","invalidBackupCount","freshBackupCount","staleBackupCount","duplicateArchiveCount","comparisonCount"].every(key=>Number.isSafeInteger(summary[key])&&summary[key]>=0)||
    !Object.values(relationCounts).every(value=>Number.isSafeInteger(value)&&value>=0)) {
    throw new Error("Audit report does not match the supported chain payload contract at index "+index+".");
  }
  return Object.freeze({
    schemaVersion:1,index,valid:report.valid,referenceTime:report.referenceTime,
    maxAgeMs:report.maxAgeMs,backupCount:report.backupCount,
    validBackupCount:summary.validBackupCount,invalidBackupCount:summary.invalidBackupCount,
    freshBackupCount:summary.freshBackupCount,staleBackupCount:summary.staleBackupCount,
    duplicateArchiveCount:summary.duplicateArchiveCount,comparisonCount:summary.comparisonCount,
    relationCounts:Object.freeze({...relationCounts}),
    recoveryReviewable:summary.recoveryReviewable,
    issueCodes:Object.freeze([...new Set(issueCodes)].sort())
  });
}

/**
 * Links ordered audit-report summaries into a tamper-evident structural chain.
 * FNV-1a is a non-cryptographic fingerprint, not authentication.
 */
export function createCalculationCatalogueHistoryBackupAuditReportChain(reports) {
  const entries=snapshotArray(reports,"Catalogue history backup audit reports");
  if(entries.length>MAX_CATALOGUE_HISTORY_AUDIT_CHAIN_ENTRIES) {
    throw new Error("Catalogue history backup audit report chain exceeds the 1,000 report limit.");
  }
  const payloads=entries.map((report,index)=>snapshotBackupAuditReportPayload(report,index));
  for(let index=1;index<payloads.length;index++) {
    if(payloads[index].referenceTime<payloads[index-1].referenceTime) {
      throw new Error("Catalogue history backup audit reports must be ordered by nondecreasing reference time.");
    }
  }
  let previousFingerprint=null;
  const links=payloads.map((payload,index)=>{
    const reportFingerprint=catalogueIntegrityFingerprint(payload);
    const linkBody={schemaVersion:1,index,previousFingerprint,reportFingerprint,referenceTime:payload.referenceTime};
    const link=Object.freeze({...linkBody,fingerprint:catalogueIntegrityFingerprint(linkBody)});
    previousFingerprint=link.fingerprint;
    return link;
  });
  return Object.freeze({
    schemaVersion:1,count:links.length,links:Object.freeze(links),
    headFingerprint:previousFingerprint,
    algorithm:"fnv1a-32-canonical-json"
  });
}

/** Verifies both link continuity and exact binding to the supplied report series. */
export function verifyCalculationCatalogueHistoryBackupAuditReportChain(chain,reports) {
  try {
    const candidate=readApprovalRecord(chain,["schemaVersion","count","links","headFingerprint","algorithm"],"Catalogue history backup audit report chain");
    if(candidate.schemaVersion!==1||candidate.algorithm!=="fnv1a-32-canonical-json") {
      return Object.freeze({valid:false,recordsValid:false,reason:"unsupported-chain-schema"});
    }
    const links=snapshotArray(candidate.links,"Catalogue history backup audit report chain links");
    const entries=snapshotArray(reports,"Catalogue history backup audit reports");
    if(entries.length>MAX_CATALOGUE_HISTORY_AUDIT_CHAIN_ENTRIES||candidate.count!==links.length||entries.length!==links.length) {
      return Object.freeze({valid:false,recordsValid:false,reason:"report-count-mismatch"});
    }
    let previousFingerprint=null;
    let previousReferenceTime=null;
    for(let index=0;index<links.length;index++) {
      const link=readApprovalRecord(links[index],[
        "schemaVersion","index","previousFingerprint","reportFingerprint","referenceTime","fingerprint"
      ],"Catalogue history backup audit report chain link");
      const payload=snapshotBackupAuditReportPayload(entries[index],index);
      const reportFingerprint=catalogueIntegrityFingerprint(payload);
      const linkBody={schemaVersion:1,index,previousFingerprint,reportFingerprint:link.reportFingerprint,referenceTime:link.referenceTime};
      if(link.schemaVersion!==1||link.index!==index||
        link.previousFingerprint!==previousFingerprint||
        link.reportFingerprint!==reportFingerprint||
        link.referenceTime!==payload.referenceTime||
        catalogueIntegrityFingerprint(linkBody)!==link.fingerprint) {
        return Object.freeze({valid:false,recordsValid:false,index,reason:"report-link-integrity-mismatch"});
      }
      if(index>0&&payload.referenceTime<previousReferenceTime) {
        return Object.freeze({valid:false,recordsValid:false,index,reason:"report-time-order-invalid"});
      }
      previousFingerprint=link.fingerprint;
      previousReferenceTime=payload.referenceTime;
    }
    const valid=previousFingerprint===candidate.headFingerprint;
    return Object.freeze({
      valid,recordsValid:valid,count:links.length,headFingerprint:previousFingerprint,
      reason:valid?"valid":"head-mismatch"
    });
  } catch(error) {
    return Object.freeze({valid:false,recordsValid:false,reason:"invalid-chain-input",message:error.message});
  }
}


const BACKUP_AUDIT_CHAIN_ARCHIVE_FORMAT="ringtex-backup-audit-report-chain";
const MAX_BACKUP_AUDIT_CHAIN_ARCHIVE_CHARS=1024*1024;

function snapshotBackupAuditReportProjection(value,index) {
  const item=readApprovalRecord(value,[
    "schemaVersion","index","valid","referenceTime","maxAgeMs","backupCount",
    "validBackupCount","invalidBackupCount","freshBackupCount","staleBackupCount",
    "duplicateArchiveCount","comparisonCount","relationCounts","recoveryReviewable","issueCodes"
  ],"Backup audit report archive projection");
  const relationCounts=readApprovalRecord(item.relationCounts,[
    "unchanged","append-only-extension","shorter-prefix","prefix-divergence","same-timestamp"
  ],"Backup audit report archive relation counts");
  const countFields=["backupCount","validBackupCount","invalidBackupCount","freshBackupCount","staleBackupCount","duplicateArchiveCount","comparisonCount"];
  if(item.schemaVersion!==1||item.index!==index||typeof item.valid!=="boolean"||
    !Number.isFinite(item.referenceTime)||item.referenceTime<0||
    !Number.isFinite(item.maxAgeMs)||item.maxAgeMs<0||
    countFields.some(key=>!Number.isSafeInteger(item[key])||item[key]<0)||
    typeof item.recoveryReviewable!=="boolean"||
    Object.values(relationCounts).some(value=>!Number.isSafeInteger(value)||value<0)) {
    throw new Error("Backup audit report archive projection is invalid at index "+index+".");
  }
  const issueCodes=snapshotArray(item.issueCodes,"Backup audit report archive issue codes");
  if(!issueCodes.every(code=>typeof code==="string"&&code.length>0)) {
    throw new Error("Backup audit report archive issue codes are invalid.");
  }
  return Object.freeze({
    schemaVersion:1,index,valid:item.valid,referenceTime:item.referenceTime,maxAgeMs:item.maxAgeMs,
    backupCount:item.backupCount,validBackupCount:item.validBackupCount,
    invalidBackupCount:item.invalidBackupCount,freshBackupCount:item.freshBackupCount,
    staleBackupCount:item.staleBackupCount,duplicateArchiveCount:item.duplicateArchiveCount,
    comparisonCount:item.comparisonCount,relationCounts:Object.freeze({...relationCounts}),
    recoveryReviewable:item.recoveryReviewable,issueCodes:Object.freeze([...new Set(issueCodes)].sort())
  });
}

function verifyBackupAuditReportProjectionChain(chain,projections) {
  const candidate=readApprovalRecord(chain,["schemaVersion","count","links","headFingerprint","algorithm"],"Backup audit report chain archive");
  if(candidate.schemaVersion!==1||candidate.algorithm!=="fnv1a-32-canonical-json") {
    throw new Error("Backup audit report chain archive schema is unsupported.");
  }
  const links=snapshotArray(candidate.links,"Backup audit report chain archive links");
  if(candidate.count!==links.length||projections.length!==links.length||links.length>MAX_CATALOGUE_HISTORY_AUDIT_CHAIN_ENTRIES) {
    throw new Error("Backup audit report chain archive count is inconsistent.");
  }
  let previousFingerprint=null,previousReferenceTime=null;
  for(let index=0;index<links.length;index++) {
    const link=readApprovalRecord(links[index],["schemaVersion","index","previousFingerprint","reportFingerprint","referenceTime","fingerprint"],"Backup audit report chain archive link");
    const projection=snapshotBackupAuditReportProjection(projections[index],index);
    const reportFingerprint=catalogueIntegrityFingerprint(projection);
    const body={schemaVersion:1,index,previousFingerprint,reportFingerprint:link.reportFingerprint,referenceTime:link.referenceTime};
    if(link.schemaVersion!==1||link.index!==index||link.previousFingerprint!==previousFingerprint||
      link.reportFingerprint!==reportFingerprint||link.referenceTime!==projection.referenceTime||
      catalogueIntegrityFingerprint(body)!==link.fingerprint) {
      throw new Error("Backup audit report chain archive link verification failed at index "+index+".");
    }
    if(index>0&&projection.referenceTime<previousReferenceTime) throw new Error("Backup audit report chain archive timestamps are out of order.");
    previousFingerprint=link.fingerprint;
    previousReferenceTime=projection.referenceTime;
  }
  if(previousFingerprint!==candidate.headFingerprint) throw new Error("Backup audit report chain archive head fingerprint mismatch.");
  return true;
}

/** Exports only summary projections; no serialized backup archives are included. */
export function exportCalculationCatalogueHistoryBackupAuditReportChainArchive(chain,reports) {
  const verification=verifyCalculationCatalogueHistoryBackupAuditReportChain(chain,reports);
  if(!verification.valid) throw new Error("Cannot export an invalid backup audit report chain.");
  const projections=snapshotArray(reports,"Backup audit report chain archive reports")
    .map((report,index)=>snapshotBackupAuditReportPayload(report,index));
  const body={schemaVersion:1,format:BACKUP_AUDIT_CHAIN_ARCHIVE_FORMAT,chain,reports:projections};
  const archive={...body,integrity:{
    algorithm:"fnv1a-32-canonical-json",
    fingerprint:catalogueIntegrityFingerprint(body)
  }};
  const serialized=stableCatalogueSerialize(archive);
  if(serialized.length>MAX_BACKUP_AUDIT_CHAIN_ARCHIVE_CHARS) {
    throw new Error("Backup audit report chain archive exceeds the 1 MiB limit.");
  }
  return serialized;
}

/** Imports and validates a bounded summary-only report-chain archive. */
export function importCalculationCatalogueHistoryBackupAuditReportChainArchive(serialized) {
  if(typeof serialized!=="string"||serialized.length===0||serialized.length>MAX_BACKUP_AUDIT_CHAIN_ARCHIVE_CHARS) {
    throw new Error("Backup audit report chain archive has an invalid serialized size.");
  }
  let parsed;
  try { parsed=JSON.parse(serialized); }
  catch(error) { throw new Error("Backup audit report chain archive contains invalid JSON."); }
  const archive=readApprovalRecord(parsed,["schemaVersion","format","chain","reports","integrity"],"Backup audit report chain archive");
  if(archive.schemaVersion!==1||archive.format!==BACKUP_AUDIT_CHAIN_ARCHIVE_FORMAT) {
    throw new Error("Backup audit report chain archive format or schema is unsupported.");
  }
  const integrity=readApprovalRecord(archive.integrity,["algorithm","fingerprint"],"Backup audit report chain archive integrity");
  const body={schemaVersion:archive.schemaVersion,format:archive.format,chain:archive.chain,reports:archive.reports};
  if(integrity.algorithm!=="fnv1a-32-canonical-json"||
    catalogueIntegrityFingerprint(body)!==integrity.fingerprint) {
    throw new Error("Backup audit report chain archive fingerprint mismatch.");
  }
  const projections=snapshotArray(archive.reports,"Backup audit report chain archive reports")
    .map((entry,index)=>snapshotBackupAuditReportProjection(entry,index));
  verifyBackupAuditReportProjectionChain(archive.chain,projections);
  const frozenChain=freezeParsedArchiveValue(archive.chain);
  return Object.freeze({
    schemaVersion:1,valid:true,format:BACKUP_AUDIT_CHAIN_ARCHIVE_FORMAT,
    reportCount:projections.length,reports:Object.freeze(projections),chain:frozenChain,
    integrity:Object.freeze({algorithm:integrity.algorithm,fingerprint:integrity.fingerprint})
  });
}

/** Non-mutating restore preflight. A separate backup is required before replacing a non-empty current chain. */
export function planCalculationCatalogueHistoryBackupAuditReportChainRestore(serialized,currentChain,currentReports) {
  let incoming;
  try { incoming=importCalculationCatalogueHistoryBackupAuditReportChainArchive(serialized); }
  catch(error) {
    return Object.freeze({
      schemaVersion:1,valid:false,replaceAllowed:false,backupRequired:false,
      decision:"reject-incoming-archive",restoreApplied:false,
      issues:Object.freeze([Object.freeze({code:"incoming-archive-invalid",message:error.message})])
    });
  }
  let currentValid=false,currentCount=0;
  try {
    const verification=verifyCalculationCatalogueHistoryBackupAuditReportChain(currentChain,currentReports);
    currentValid=verification.valid;
    currentCount=verification.count??0;
  } catch(error) {
    return Object.freeze({
      schemaVersion:1,valid:false,replaceAllowed:false,backupRequired:false,
      decision:"reject-current-history",restoreApplied:false,
      issues:Object.freeze([Object.freeze({code:"current-history-invalid",message:error.message})])
    });
  }
  if(!currentValid) return Object.freeze({
    schemaVersion:1,valid:false,replaceAllowed:false,backupRequired:false,
    decision:"reject-current-history",restoreApplied:false,
    issues:Object.freeze([Object.freeze({code:"current-history-invalid"})])
  });
  const backupRequired=currentCount>0;
  return Object.freeze({
    schemaVersion:1,valid:true,replaceAllowed:true,backupRequired,
    decision:backupRequired?"replacement-after-separate-backup":"replacement-eligible",
    incomingReportCount:incoming.reportCount,currentReportCount:currentCount,
    incomingHeadFingerprint:incoming.chain.headFingerprint,
    currentHeadFingerprint:currentChain.headFingerprint??null,
    restoreApplied:false,
    issues:Object.freeze([])
  });
}


/** Creates a caller-identified, immutable receipt for a validated preflight decision. */
export function createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceipt(plan,operationId,reviewedAt) {
  const candidate=readApprovalRecord(plan,[
    "schemaVersion","valid","replaceAllowed","backupRequired","decision",
    "incomingReportCount","currentReportCount","incomingHeadFingerprint",
    "currentHeadFingerprint","restoreApplied","issues"
  ],"Backup audit report chain restore preflight plan");
  if(candidate.schemaVersion!==1||candidate.valid!==true||candidate.replaceAllowed!==true||
    candidate.restoreApplied!==false||typeof candidate.backupRequired!=="boolean"||
    !["replacement-after-separate-backup","replacement-eligible"].includes(candidate.decision)||
    !Number.isSafeInteger(candidate.incomingReportCount)||candidate.incomingReportCount<0||
    !Number.isSafeInteger(candidate.currentReportCount)||candidate.currentReportCount<0||
    candidate.backupRequired!==(candidate.currentReportCount>0)||
    typeof candidate.incomingHeadFingerprint!=="string"||
    (candidate.currentHeadFingerprint!==null&&typeof candidate.currentHeadFingerprint!=="string")||
    !Array.isArray(candidate.issues)||candidate.issues.length!==0) {
    throw new Error("Only a valid, non-mutating restore preflight plan can produce a receipt.");
  }
  if(typeof operationId!=="string"||!operationId.trim()||operationId!==operationId.trim()||operationId.length>200) {
    throw new Error("Restore preflight receipt operation ID must be nonblank trimmed text up to 200 characters.");
  }
  if(!Number.isFinite(reviewedAt)||reviewedAt<0) throw new Error("Restore preflight receipt review time must be a nonnegative finite number.");
  const body={
    schemaVersion:1,operationId,reviewedAt,decision:candidate.decision,
    incomingHeadFingerprint:candidate.incomingHeadFingerprint,
    currentHeadFingerprint:candidate.currentHeadFingerprint,
    incomingReportCount:candidate.incomingReportCount,
    currentReportCount:candidate.currentReportCount,
    backupRequired:candidate.backupRequired,restoreApplied:false
  };
  return Object.freeze({...body,integrity:Object.freeze({
    algorithm:"fnv1a-32-canonical-json",fingerprint:catalogueIntegrityFingerprint(body)
  })});
}

/** Verifies receipt integrity and its explicit non-execution status. */
export function verifyCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceipt(receipt) {
  try {
    const candidate=readApprovalRecord(receipt,[
      "schemaVersion","operationId","reviewedAt","decision","incomingHeadFingerprint",
      "currentHeadFingerprint","incomingReportCount","currentReportCount","backupRequired",
      "restoreApplied","integrity"
    ],"Backup audit report chain restore preflight receipt");
    const integrity=readApprovalRecord(candidate.integrity,["algorithm","fingerprint"],"Restore preflight receipt integrity");
    const body={
      schemaVersion:candidate.schemaVersion,operationId:candidate.operationId,reviewedAt:candidate.reviewedAt,
      decision:candidate.decision,incomingHeadFingerprint:candidate.incomingHeadFingerprint,
      currentHeadFingerprint:candidate.currentHeadFingerprint,incomingReportCount:candidate.incomingReportCount,
      currentReportCount:candidate.currentReportCount,backupRequired:candidate.backupRequired,
      restoreApplied:candidate.restoreApplied
    };
    const valid=candidate.schemaVersion===1&&typeof candidate.operationId==="string"&&
      candidate.operationId.trim().length>0&&Number.isFinite(candidate.reviewedAt)&&candidate.reviewedAt>=0&&
      ["replacement-after-separate-backup","replacement-eligible"].includes(candidate.decision)&&
      Number.isSafeInteger(candidate.incomingReportCount)&&candidate.incomingReportCount>=0&&
      Number.isSafeInteger(candidate.currentReportCount)&&candidate.currentReportCount>=0&&
      typeof candidate.backupRequired==="boolean"&&candidate.backupRequired===(candidate.currentReportCount>0)&&
      candidate.restoreApplied===false&&integrity.algorithm==="fnv1a-32-canonical-json"&&
      catalogueIntegrityFingerprint(body)===integrity.fingerprint;
    return Object.freeze({valid,reason:valid?"valid":"receipt-integrity-mismatch",restoreApplied:false});
  } catch(error) {
    return Object.freeze({valid:false,reason:"invalid-receipt",restoreApplied:false});
  }
}


const MAX_BACKUP_AUDIT_PREFLIGHT_RECEIPT_HISTORY=1000;

/** Builds an ordered, immutable integrity chain over Stage 116 preflight receipts. */
export function createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistory(receipts) {
  const entries=snapshotArray(receipts,"Backup audit restore preflight receipt history");
  if(entries.length>MAX_BACKUP_AUDIT_PREFLIGHT_RECEIPT_HISTORY) {
    throw new Error("Backup audit restore preflight receipt history exceeds 1,000 entries.");
  }
  let previousFingerprint=null;
  let previousReviewedAt=null;
  const operationIds=new Set();
  const links=entries.map((receipt,index)=>{
    const verified=verifyCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceipt(receipt);
    if(!verified.valid) throw new Error("Restore preflight receipt history contains an invalid receipt at index "+index+".");
    const item=readApprovalRecord(receipt,[
      "schemaVersion","operationId","reviewedAt","decision","incomingHeadFingerprint",
      "currentHeadFingerprint","incomingReportCount","currentReportCount","backupRequired",
      "restoreApplied","integrity"
    ],"Backup audit restore preflight receipt history entry");
    if(index>0&&item.reviewedAt<previousReviewedAt) {
      throw new Error("Restore preflight receipt review times must be nondecreasing.");
    }
    if(operationIds.has(item.operationId)) {
      throw new Error("Restore preflight receipt operation IDs must be unique within a history.");
    }
    operationIds.add(item.operationId);
    const receiptFingerprint=catalogueIntegrityFingerprint(receipt);
    const body={schemaVersion:1,index,previousFingerprint,receiptFingerprint,operationId:item.operationId,reviewedAt:item.reviewedAt};
    const link=Object.freeze({...body,fingerprint:catalogueIntegrityFingerprint(body)});
    previousFingerprint=link.fingerprint;
    previousReviewedAt=item.reviewedAt;
    return link;
  });
  return Object.freeze({
    schemaVersion:1,algorithm:"fnv1a-32-canonical-json",count:links.length,
    links:Object.freeze(links),headFingerprint:previousFingerprint
  });
}

/** Verifies link continuity and exact correspondence to the supplied Stage 116 receipt sequence. */
export function verifyCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistory(history,receipts) {
  try {
    const candidate=readApprovalRecord(history,[
      "schemaVersion","algorithm","count","links","headFingerprint"
    ],"Backup audit restore preflight receipt history");
    if(candidate.schemaVersion!==1||candidate.algorithm!=="fnv1a-32-canonical-json") {
      return Object.freeze({valid:false,receiptsValid:false,reason:"unsupported-history-schema"});
    }
    const links=snapshotArray(candidate.links,"Backup audit restore preflight receipt history links");
    const entries=snapshotArray(receipts,"Backup audit restore preflight receipts");
    if(entries.length>MAX_BACKUP_AUDIT_PREFLIGHT_RECEIPT_HISTORY||
      candidate.count!==links.length||entries.length!==links.length) {
      return Object.freeze({valid:false,receiptsValid:false,reason:"receipt-count-mismatch"});
    }
    let previousFingerprint=null;
    let previousReviewedAt=null;
    const operationIds=new Set();
    for(let index=0;index<links.length;index++) {
      const verified=verifyCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceipt(entries[index]);
      if(!verified.valid) return Object.freeze({valid:false,receiptsValid:false,index,reason:"receipt-invalid"});
      const item=readApprovalRecord(entries[index],[
        "schemaVersion","operationId","reviewedAt","decision","incomingHeadFingerprint",
        "currentHeadFingerprint","incomingReportCount","currentReportCount","backupRequired",
        "restoreApplied","integrity"
      ],"Backup audit restore preflight receipt history entry");
      const link=readApprovalRecord(links[index],[
        "schemaVersion","index","previousFingerprint","receiptFingerprint","operationId","reviewedAt","fingerprint"
      ],"Backup audit restore preflight receipt history link");
      const receiptFingerprint=catalogueIntegrityFingerprint(entries[index]);
      const body={schemaVersion:1,index,previousFingerprint,receiptFingerprint:link.receiptFingerprint,operationId:link.operationId,reviewedAt:link.reviewedAt};
      if(link.schemaVersion!==1||link.index!==index||link.previousFingerprint!==previousFingerprint||
        link.receiptFingerprint!==receiptFingerprint||link.operationId!==item.operationId||
        link.reviewedAt!==item.reviewedAt||catalogueIntegrityFingerprint(body)!==link.fingerprint) {
        return Object.freeze({valid:false,receiptsValid:false,index,reason:"receipt-link-integrity-mismatch"});
      }
      if(index>0&&item.reviewedAt<previousReviewedAt) {
        return Object.freeze({valid:false,receiptsValid:false,index,reason:"review-time-order-invalid"});
      }
      if(operationIds.has(item.operationId)) {
        return Object.freeze({valid:false,receiptsValid:false,index,reason:"duplicate-operation-id"});
      }
      operationIds.add(item.operationId);
      previousFingerprint=link.fingerprint;
      previousReviewedAt=item.reviewedAt;
    }
    const valid=previousFingerprint===candidate.headFingerprint;
    return Object.freeze({
      valid,receiptsValid:valid,count:links.length,headFingerprint:previousFingerprint,
      reason:valid?"valid":"head-mismatch"
    });
  } catch(error) {
    return Object.freeze({valid:false,receiptsValid:false,reason:"invalid-history-input",message:error.message});
  }
}


const BACKUP_AUDIT_PREFLIGHT_RECEIPT_HISTORY_ARCHIVE_FORMAT="ringtex-restore-preflight-receipt-history";
const MAX_BACKUP_AUDIT_PREFLIGHT_RECEIPT_HISTORY_ARCHIVE_CHARS=1024*1024;

/** Exports a validated receipt history and its receipts as a bounded JSON archive. */
export function exportCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchive(history,receipts) {
  const verification=verifyCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistory(history,receipts);
  if(!verification.valid) throw new Error("Cannot export an invalid restore preflight receipt history.");
  const entries=snapshotArray(receipts,"Restore preflight receipt history archive receipts");
  const body={
    schemaVersion:1,format:BACKUP_AUDIT_PREFLIGHT_RECEIPT_HISTORY_ARCHIVE_FORMAT,
    history,receipts:entries
  };
  const archive={...body,integrity:{
    algorithm:"fnv1a-32-canonical-json",fingerprint:catalogueIntegrityFingerprint(body)
  }};
  const serialized=stableCatalogueSerialize(archive);
  if(serialized.length>MAX_BACKUP_AUDIT_PREFLIGHT_RECEIPT_HISTORY_ARCHIVE_CHARS) {
    throw new Error("Restore preflight receipt history archive exceeds the 1 MiB limit.");
  }
  return serialized;
}

/** Imports and verifies a bounded receipt-history archive without executing or persisting it. */
export function importCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchive(serialized) {
  if(typeof serialized!=="string"||serialized.length===0||
    serialized.length>MAX_BACKUP_AUDIT_PREFLIGHT_RECEIPT_HISTORY_ARCHIVE_CHARS) {
    throw new Error("Restore preflight receipt history archive has an invalid serialized size.");
  }
  let parsed;
  try { parsed=JSON.parse(serialized); }
  catch(error) { throw new Error("Restore preflight receipt history archive contains invalid JSON."); }
  const archive=readApprovalRecord(parsed,["schemaVersion","format","history","receipts","integrity"],"Restore preflight receipt history archive");
  if(archive.schemaVersion!==1||archive.format!==BACKUP_AUDIT_PREFLIGHT_RECEIPT_HISTORY_ARCHIVE_FORMAT) {
    throw new Error("Restore preflight receipt history archive format or schema is unsupported.");
  }
  const integrity=readApprovalRecord(archive.integrity,["algorithm","fingerprint"],"Restore preflight receipt history archive integrity");
  const body={schemaVersion:archive.schemaVersion,format:archive.format,history:archive.history,receipts:archive.receipts};
  if(integrity.algorithm!=="fnv1a-32-canonical-json"||
    catalogueIntegrityFingerprint(body)!==integrity.fingerprint) {
    throw new Error("Restore preflight receipt history archive fingerprint mismatch.");
  }
  const receipts=snapshotArray(archive.receipts,"Restore preflight receipt history archive receipts");
  const verification=verifyCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistory(archive.history,receipts);
  if(!verification.valid) throw new Error("Restore preflight receipt history archive chain verification failed: "+verification.reason);
  const frozenReceipts=Object.freeze(receipts.map(receipt=>freezeParsedArchiveValue(receipt)));
  const frozenHistory=freezeParsedArchiveValue(archive.history);
  return Object.freeze({
    schemaVersion:1,valid:true,format:BACKUP_AUDIT_PREFLIGHT_RECEIPT_HISTORY_ARCHIVE_FORMAT,
    receiptCount:frozenReceipts.length,history:frozenHistory,receipts:frozenReceipts,
    integrity:Object.freeze({algorithm:integrity.algorithm,fingerprint:integrity.fingerprint})
  });
}


/** Non-mutating restore preflight for an archived receipt history. */
export function planCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchive(serialized,currentHistory,currentReceipts) {
  let incoming;
  try {
    incoming=importCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchive(serialized);
  } catch(error) {
    return Object.freeze({
      schemaVersion:1,valid:false,replaceAllowed:false,backupRequired:false,
      decision:"reject-incoming-receipt-history",restoreApplied:false,
      issues:Object.freeze([Object.freeze({code:"incoming-receipt-history-invalid",message:error.message})])
    });
  }
  const currentCheck=verifyCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistory(currentHistory,currentReceipts);
  if(!currentCheck.valid) {
    return Object.freeze({
      schemaVersion:1,valid:false,replaceAllowed:false,backupRequired:false,
      decision:"reject-current-receipt-history",restoreApplied:false,
      issues:Object.freeze([Object.freeze({code:"current-receipt-history-invalid",reason:currentCheck.reason})])
    });
  }
  const backupRequired=currentCheck.count>0;
  return Object.freeze({
    schemaVersion:1,valid:true,replaceAllowed:true,backupRequired,
    decision:backupRequired?"replacement-after-separate-backup":"replacement-eligible",
    incomingReceiptCount:incoming.receiptCount,currentReceiptCount:currentCheck.count,
    incomingHeadFingerprint:incoming.history.headFingerprint,
    currentHeadFingerprint:currentCheck.headFingerprint,
    restoreApplied:false,issues:Object.freeze([])
  });
}


/** Creates an immutable receipt for a validated Stage 119 receipt-history archive preflight. */
export function createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceipt(plan,operationId,reviewedAt) {
  const candidate=readApprovalRecord(plan,[
    "schemaVersion","valid","replaceAllowed","backupRequired","decision",
    "incomingReceiptCount","currentReceiptCount","incomingHeadFingerprint",
    "currentHeadFingerprint","restoreApplied","issues"
  ],"Receipt-history archive restore preflight plan");
  if(candidate.schemaVersion!==1||candidate.valid!==true||candidate.replaceAllowed!==true||
    candidate.restoreApplied!==false||typeof candidate.backupRequired!=="boolean"||
    !["replacement-after-separate-backup","replacement-eligible"].includes(candidate.decision)||
    !Number.isSafeInteger(candidate.incomingReceiptCount)||candidate.incomingReceiptCount<0||
    !Number.isSafeInteger(candidate.currentReceiptCount)||candidate.currentReceiptCount<0||
    candidate.backupRequired!==(candidate.currentReceiptCount>0)||
    (candidate.backupRequired&&candidate.decision!=="replacement-after-separate-backup")||
    (!candidate.backupRequired&&candidate.decision!=="replacement-eligible")||
    (candidate.incomingHeadFingerprint!==null&&typeof candidate.incomingHeadFingerprint!=="string")||
    (candidate.currentHeadFingerprint!==null&&typeof candidate.currentHeadFingerprint!=="string")||
    !Array.isArray(candidate.issues)||candidate.issues.length!==0) {
    throw new Error("Only a valid, non-mutating receipt-history archive preflight plan can produce a receipt.");
  }
  if(typeof operationId!=="string"||!operationId.trim()||operationId!==operationId.trim()||operationId.length>200) {
    throw new Error("Receipt-history archive preflight operation ID must be nonblank trimmed text up to 200 characters.");
  }
  if(!Number.isFinite(reviewedAt)||reviewedAt<0) throw new Error("Receipt-history archive preflight review time must be a nonnegative finite number.");
  const body={
    schemaVersion:1,operationId,reviewedAt,decision:candidate.decision,
    incomingHeadFingerprint:candidate.incomingHeadFingerprint,
    currentHeadFingerprint:candidate.currentHeadFingerprint,
    incomingReceiptCount:candidate.incomingReceiptCount,
    currentReceiptCount:candidate.currentReceiptCount,
    backupRequired:candidate.backupRequired,restoreApplied:false
  };
  return Object.freeze({...body,integrity:Object.freeze({
    algorithm:"fnv1a-32-canonical-json",fingerprint:catalogueIntegrityFingerprint(body)
  })});
}

/** Verifies receipt-history archive preflight receipt integrity; it does not authorize or execute restoration. */
export function verifyCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceipt(receipt) {
  try {
    const candidate=readApprovalRecord(receipt,[
      "schemaVersion","operationId","reviewedAt","decision","incomingHeadFingerprint",
      "currentHeadFingerprint","incomingReceiptCount","currentReceiptCount","backupRequired",
      "restoreApplied","integrity"
    ],"Receipt-history archive restore preflight receipt");
    const integrity=readApprovalRecord(candidate.integrity,["algorithm","fingerprint"],"Receipt-history archive preflight receipt integrity");
    const body={
      schemaVersion:candidate.schemaVersion,operationId:candidate.operationId,reviewedAt:candidate.reviewedAt,
      decision:candidate.decision,incomingHeadFingerprint:candidate.incomingHeadFingerprint,
      currentHeadFingerprint:candidate.currentHeadFingerprint,incomingReceiptCount:candidate.incomingReceiptCount,
      currentReceiptCount:candidate.currentReceiptCount,backupRequired:candidate.backupRequired,
      restoreApplied:candidate.restoreApplied
    };
    const valid=candidate.schemaVersion===1&&typeof candidate.operationId==="string"&&
      candidate.operationId.trim().length>0&&candidate.operationId.length<=200&&candidate.operationId===candidate.operationId.trim()&&
      Number.isFinite(candidate.reviewedAt)&&candidate.reviewedAt>=0&&
      ["replacement-after-separate-backup","replacement-eligible"].includes(candidate.decision)&&
      Number.isSafeInteger(candidate.incomingReceiptCount)&&candidate.incomingReceiptCount>=0&&
      Number.isSafeInteger(candidate.currentReceiptCount)&&candidate.currentReceiptCount>=0&&
      typeof candidate.backupRequired==="boolean"&&candidate.backupRequired===(candidate.currentReceiptCount>0)&&
      candidate.decision===(candidate.backupRequired?"replacement-after-separate-backup":"replacement-eligible")&&
      (candidate.incomingHeadFingerprint===null||typeof candidate.incomingHeadFingerprint==="string")&&
      (candidate.currentHeadFingerprint===null||typeof candidate.currentHeadFingerprint==="string")&&
      candidate.restoreApplied===false&&integrity.algorithm==="fnv1a-32-canonical-json"&&
      typeof integrity.fingerprint==="string"&&catalogueIntegrityFingerprint(body)===integrity.fingerprint;
    return Object.freeze({valid,reason:valid?"valid":"receipt-integrity-mismatch",restoreApplied:false});
  } catch(error) {
    return Object.freeze({valid:false,reason:"invalid-receipt",restoreApplied:false});
  }
}


const MAX_BACKUP_AUDIT_PREFLIGHT_ARCHIVE_PLAN_RECEIPT_HISTORY=1000;

/** Builds an ordered, bounded integrity chain over Stage 120 archive-plan decision receipts. */
export function createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceiptHistory(receipts) {
  const entries=snapshotArray(receipts,"Receipt-history archive preflight plan receipts");
  if(entries.length>MAX_BACKUP_AUDIT_PREFLIGHT_ARCHIVE_PLAN_RECEIPT_HISTORY) {
    throw new Error("Receipt-history archive preflight plan receipt history exceeds the 1000-entry limit.");
  }
  let previousFingerprint=null;
  let previousReviewedAt=null;
  const operationIds=new Set();
  const links=entries.map((receipt,index)=>{
    const verified=verifyCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceipt(receipt);
    if(!verified.valid) throw new Error("Receipt-history archive preflight plan receipt is invalid at index "+index+".");
    const item=readApprovalRecord(receipt,[
      "schemaVersion","operationId","reviewedAt","decision","incomingHeadFingerprint",
      "currentHeadFingerprint","incomingReceiptCount","currentReceiptCount","backupRequired",
      "restoreApplied","integrity"
    ],"Receipt-history archive preflight plan receipt history entry");
    if(index>0&&item.reviewedAt<previousReviewedAt) {
      throw new Error("Receipt-history archive preflight review times must be nondecreasing.");
    }
    if(operationIds.has(item.operationId)) {
      throw new Error("Receipt-history archive preflight operation IDs must be unique within a history.");
    }
    operationIds.add(item.operationId);
    const receiptFingerprint=catalogueIntegrityFingerprint(receipt);
    const body={schemaVersion:1,index,previousFingerprint,receiptFingerprint,operationId:item.operationId,reviewedAt:item.reviewedAt};
    const link=Object.freeze({...body,fingerprint:catalogueIntegrityFingerprint(body)});
    previousFingerprint=link.fingerprint;
    previousReviewedAt=item.reviewedAt;
    return link;
  });
  return Object.freeze({
    schemaVersion:1,algorithm:"fnv1a-32-canonical-json",count:links.length,
    links:Object.freeze(links),headFingerprint:previousFingerprint
  });
}

/** Verifies Stage 120 receipt validity, sequence order, exact binding and chain continuity. */
export function verifyCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceiptHistory(history,receipts) {
  try {
    const candidate=readApprovalRecord(history,[
      "schemaVersion","algorithm","count","links","headFingerprint"
    ],"Receipt-history archive preflight plan receipt history");
    if(candidate.schemaVersion!==1||candidate.algorithm!=="fnv1a-32-canonical-json") {
      return Object.freeze({valid:false,receiptsValid:false,reason:"unsupported-history-schema"});
    }
    const links=snapshotArray(candidate.links,"Receipt-history archive preflight plan receipt history links");
    const entries=snapshotArray(receipts,"Receipt-history archive preflight plan receipts");
    if(entries.length>MAX_BACKUP_AUDIT_PREFLIGHT_ARCHIVE_PLAN_RECEIPT_HISTORY||
      candidate.count!==links.length||entries.length!==links.length) {
      return Object.freeze({valid:false,receiptsValid:false,reason:"receipt-count-mismatch"});
    }
    let previousFingerprint=null;
    let previousReviewedAt=null;
    const operationIds=new Set();
    for(let index=0;index<links.length;index++) {
      const verified=verifyCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceipt(entries[index]);
      if(!verified.valid) return Object.freeze({valid:false,receiptsValid:false,index,reason:"receipt-invalid"});
      const item=readApprovalRecord(entries[index],[
        "schemaVersion","operationId","reviewedAt","decision","incomingHeadFingerprint",
        "currentHeadFingerprint","incomingReceiptCount","currentReceiptCount","backupRequired",
        "restoreApplied","integrity"
      ],"Receipt-history archive preflight plan receipt history entry");
      const link=readApprovalRecord(links[index],[
        "schemaVersion","index","previousFingerprint","receiptFingerprint","operationId","reviewedAt","fingerprint"
      ],"Receipt-history archive preflight plan receipt history link");
      const receiptFingerprint=catalogueIntegrityFingerprint(entries[index]);
      const body={schemaVersion:1,index,previousFingerprint,receiptFingerprint:link.receiptFingerprint,operationId:link.operationId,reviewedAt:link.reviewedAt};
      if(link.schemaVersion!==1||link.index!==index||link.previousFingerprint!==previousFingerprint||
        link.receiptFingerprint!==receiptFingerprint||link.operationId!==item.operationId||
        link.reviewedAt!==item.reviewedAt||catalogueIntegrityFingerprint(body)!==link.fingerprint) {
        return Object.freeze({valid:false,receiptsValid:false,index,reason:"receipt-link-integrity-mismatch"});
      }
      if(index>0&&item.reviewedAt<previousReviewedAt) {
        return Object.freeze({valid:false,receiptsValid:false,index,reason:"review-time-order-invalid"});
      }
      if(operationIds.has(item.operationId)) {
        return Object.freeze({valid:false,receiptsValid:false,index,reason:"duplicate-operation-id"});
      }
      operationIds.add(item.operationId);
      previousFingerprint=link.fingerprint;
      previousReviewedAt=item.reviewedAt;
    }
    const valid=previousFingerprint===candidate.headFingerprint;
    return Object.freeze({
      valid,receiptsValid:valid,count:links.length,headFingerprint:previousFingerprint,
      reason:valid?"valid":"head-mismatch"
    });
  } catch(error) {
    return Object.freeze({valid:false,receiptsValid:false,reason:"invalid-history-input",message:error.message});
  }
}

const MAX_BACKUP_AUDIT_PREFLIGHT_RECEIPT_HISTORY_ARCHIVE_PLAN_RECEIPT_HISTORY=1000;

/** Creates an ordered integrity chain over Stage 120 archive-plan decision receipts. */
export function createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceiptHistory(receipts) {
  const entries=snapshotArray(receipts,"Receipt-history archive preflight decision receipts");
  if(entries.length>MAX_BACKUP_AUDIT_PREFLIGHT_RECEIPT_HISTORY_ARCHIVE_PLAN_RECEIPT_HISTORY) throw new Error("Receipt-history archive preflight decision history exceeds 1,000 entries.");
  let previousFingerprint=null;
  let previousReviewedAt=null;
  const operationIds=new Set();
  const links=entries.map((receipt,index)=>{
    const verified=verifyCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceipt(receipt);
    if(!verified.valid) throw new Error("Receipt-history archive preflight decision history contains an invalid receipt at index "+index+".");
    const item=readApprovalRecord(receipt,[
      "schemaVersion","operationId","reviewedAt","decision","incomingHeadFingerprint",
      "currentHeadFingerprint","incomingReceiptCount","currentReceiptCount","backupRequired",
      "restoreApplied","integrity"
    ],"Receipt-history archive preflight decision receipt history entry");
    if(index>0&&item.reviewedAt<previousReviewedAt) throw new Error("Receipt-history archive preflight review times must be nondecreasing.");
    if(operationIds.has(item.operationId)) throw new Error("Receipt-history archive preflight operation IDs must be unique.");
    operationIds.add(item.operationId);
    const receiptFingerprint=catalogueIntegrityFingerprint(receipt);
    const body={schemaVersion:1,index,previousFingerprint,receiptFingerprint,operationId:item.operationId,reviewedAt:item.reviewedAt};
    const link=Object.freeze({...body,fingerprint:catalogueIntegrityFingerprint(body)});
    previousFingerprint=link.fingerprint;
    previousReviewedAt=item.reviewedAt;
    return link;
  });
  return Object.freeze({
    schemaVersion:1,algorithm:"fnv1a-32-canonical-json",count:links.length,
    links:Object.freeze(links),headFingerprint:previousFingerprint
  });
}

/** Verifies continuity and exact correspondence to the supplied Stage 120 decision receipts. */
export function verifyCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceiptHistory(history,receipts) {
  try {
    const candidate=readApprovalRecord(history,["schemaVersion","algorithm","count","links","headFingerprint"],"Receipt-history archive preflight decision receipt history");
    if(candidate.schemaVersion!==1||candidate.algorithm!=="fnv1a-32-canonical-json") return Object.freeze({valid:false,receiptsValid:false,reason:"unsupported-history-schema"});
    const links=snapshotArray(candidate.links,"Receipt-history archive preflight decision receipt links");
    const entries=snapshotArray(receipts,"Receipt-history archive preflight decision receipts");
    if(entries.length>MAX_BACKUP_AUDIT_PREFLIGHT_RECEIPT_HISTORY_ARCHIVE_PLAN_RECEIPT_HISTORY||candidate.count!==links.length||entries.length!==links.length) return Object.freeze({valid:false,receiptsValid:false,reason:"receipt-count-mismatch"});
    let previousFingerprint=null;
    let previousReviewedAt=null;
    const operationIds=new Set();
    for(let index=0;index<links.length;index++) {
      const verified=verifyCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceipt(entries[index]);
      if(!verified.valid) return Object.freeze({valid:false,receiptsValid:false,index,reason:"receipt-invalid"});
      const item=readApprovalRecord(entries[index],["schemaVersion","operationId","reviewedAt","decision","incomingHeadFingerprint","currentHeadFingerprint","incomingReceiptCount","currentReceiptCount","backupRequired","restoreApplied","integrity"],"Receipt-history archive preflight decision receipt history entry");
      const link=readApprovalRecord(links[index],["schemaVersion","index","previousFingerprint","receiptFingerprint","operationId","reviewedAt","fingerprint"],"Receipt-history archive preflight decision receipt history link");
      const receiptFingerprint=catalogueIntegrityFingerprint(entries[index]);
      const body={schemaVersion:1,index,previousFingerprint,receiptFingerprint:link.receiptFingerprint,operationId:link.operationId,reviewedAt:link.reviewedAt};
      if(link.schemaVersion!==1||link.index!==index||link.previousFingerprint!==previousFingerprint||link.receiptFingerprint!==receiptFingerprint||link.operationId!==item.operationId||link.reviewedAt!==item.reviewedAt||catalogueIntegrityFingerprint(body)!==link.fingerprint) return Object.freeze({valid:false,receiptsValid:false,index,reason:"receipt-link-integrity-mismatch"});
      if(index>0&&item.reviewedAt<previousReviewedAt) return Object.freeze({valid:false,receiptsValid:false,index,reason:"review-time-order-invalid"});
      if(operationIds.has(item.operationId)) return Object.freeze({valid:false,receiptsValid:false,index,reason:"duplicate-operation-id"});
      operationIds.add(item.operationId);
      previousFingerprint=link.fingerprint;
      previousReviewedAt=item.reviewedAt;
    }
    const valid=previousFingerprint===candidate.headFingerprint;
    return Object.freeze({valid,receiptsValid:valid,count:links.length,headFingerprint:previousFingerprint,reason:valid?"valid":"head-mismatch"});
  } catch(error) {
    return Object.freeze({valid:false,receiptsValid:false,reason:"invalid-history-input",message:error.message});
  }
}
