import test from "node:test";
import assert from "node:assert/strict";
import { createRieterRingCalculationEngine } from "../src/core/rieter-ring-calculation-engine.js";
import { createCoreYarnCalculationDefinitions } from "../src/core/register-core-yarn-calculations.js";
import { coreYarnComposition, elastaneDraftContribution, ringYarnProductionKgPerHour, coreYarnComponentConsumption, ringTwistFromSpeed, ringDeliveryFromTwist, ringTravellerSpeedMPerSec } from "../src/core/core-yarn-calculations.js";

test("canonical Rieter RING engine registers all calculation modules together",()=>{
 const engine=createRieterRingCalculationEngine();
 assert.equal(engine.domain,"ring-spinning");
 assert.equal(engine.list().length, 108);
 assert.ok(engine.has("ring.roving.total-draft"));
 assert.ok(engine.has("ring.core-yarn.final-elastane-from-draft"));
 assert.ok(engine.has("ring.production.target-plan.required-teams"));
 assert.ok(engine.has("ring.draft.from-linear-density"));
 assert.ok(engine.has("ring.draft.from-roller-speeds"));
 assert.ok(engine.has("ring.draft.break-from-roller-speeds"));
 assert.ok(engine.has("ring.draft.main-from-roller-speeds"));
 assert.ok(engine.has("ring.draft.total-from-three-roller-speeds"));
 assert.ok(engine.has("ring.draft.reverse-middle-rpm"));
 assert.ok(engine.has("ring.draft.reverse-front-rpm"));
 assert.ok(engine.has("ring.draft.reverse-main-ratio"));
 assert.ok(engine.has("ring.twist.coefficient.metric"));
 assert.ok(engine.has("ring.quality.count-deviation-percent"));
 assert.ok(engine.has("ring.kinematics.reference-peripheral-speed"));
 assert.ok(engine.has("ring.balloon.diameter-height-ratio"));
 assert.ok(engine.has("ring.balloon.conical-envelope-volume"));
 assert.ok(engine.has("ring.balloon.boundary-peripheral-speed"));
 assert.ok(engine.has("ring.package.annular-envelope-volume"));
 assert.ok(engine.has("ring.package.apparent-capacity"));
 assert.ok(engine.has("ring.package.measured-fill-percent"));
 assert.ok(engine.has("ring.package.yarn-length-from-net-mass"));
 assert.ok(engine.has("ring.package.net-mass-from-yarn-length"));
 assert.ok(engine.has("ring.package.compare-lengths-equal-mass"));
 assert.ok(engine.has("ring.package.compare-masses-equal-length"));
 assert.equal(engine.has("ring.energy.specific"),false);
 assert.equal(engine.has("ring.reverse.shift-energy"),false);
});

test("core-yarn engine values match existing helper outputs",()=>{
 const engine=createRieterRingCalculationEngine();
 const comp=coreYarnComposition(20,2);
 assert.equal(engine.run("ring.core-yarn.sheath-tex",{totalYarnTex:20,elastanePercent:2}).value,comp.sheathTex);
 assert.equal(engine.run("ring.core-yarn.elastane-tex",{totalYarnTex:20,elastanePercent:2}).value,comp.elastaneTex);
 assert.equal(engine.run("ring.core-yarn.final-elastane-from-draft",{undraftedElastaneTex:2,draftRatio:4}).value,elastaneDraftContribution(2,4).finalElastaneTex);
 assert.equal(engine.run("ring.production.theoretical",{yarnTex:20,deliverySpeedMMin:20,spindleCount:1000}).value,ringYarnProductionKgPerHour({yarnTex:20,deliverySpeedMMin:20,spindleCount:1000}).theoreticalKgPerHour);
});

test("core-yarn component consumption and ring calculations preserve helper parity",()=>{
 const engine=createRieterRingCalculationEngine(), input={sheathTex:19.6,finalElastaneTex:0.4,deliverySpeedMMin:20,spindleCount:1000,efficiencyPercent:90};
 const c=coreYarnComponentConsumption(input);
 assert.equal(engine.run("ring.core-yarn.sheath-consumption",input).value,c.sheathKgPerHour);
 assert.equal(engine.run("ring.core-yarn.elastane-consumption",input).value,c.elastaneKgPerHour);
 assert.equal(engine.run("ring.core-yarn.total-consumption",input).value,c.totalKgPerHour);
 assert.equal(engine.run("ring.twist.from-speed",{spindleRpm:18000,deliverySpeedMMin:20}).value,ringTwistFromSpeed(18000,20).twistTpm);
 assert.equal(engine.run("ring.delivery.from-twist",{spindleRpm:18000,twistTpm:900}).value,ringDeliveryFromTwist(18000,900).deliverySpeedMMin);
 assert.equal(engine.run("ring.traveller.speed",{spindleRpm:18000,ringDiameterMm:40}).value,ringTravellerSpeedMPerSec(18000,40));
 assert.match(engine.get("ring.traveller.speed").formula,/gerçek kopça hızı hesaplanmaz/);
 assert.match(engine.get("ring.traveller.speed").label,/gerçek hızı değildir/);
});

test("engine rejects invalid elastane, non-finite and undeclared inputs",()=>{
 const engine=createRieterRingCalculationEngine();
 assert.throws(()=>engine.run("ring.core-yarn.final-elastane-from-draft",{undraftedElastaneTex:2,draftRatio:1}));
 assert.throws(()=>engine.run("ring.production.theoretical",{yarnTex:20,deliverySpeedMMin:20,spindleCount:1000,extra:1}),/Unknown inputs/);
 assert.throws(()=>engine.run("ring.production.theoretical",{yarnTex:20,deliverySpeedMMin:20,spindleCount:1.5}));
 assert.throws(()=>engine.run("ring.core-yarn.sheath-tex",{totalYarnTex:20,elastanePercent:101}));
});

test("half-cop fill yield is registered in the canonical Rieter RING engine",()=>{
 const engine=createRieterRingCalculationEngine();
 const result=engine.run("ring.package.half-cop-fill-yield",{spindleCount:1824,fullCopNetGrams:100,currentCopNetGrams:50});
 assert.equal(result.value,91.2);
 assert.throws(()=>engine.run("ring.package.half-cop-fill-yield",{spindleCount:1824,fullCopNetGrams:50,currentCopNetGrams:50}));
 assert.throws(()=>engine.run("ring.package.half-cop-fill-yield",{spindleCount:1824.5,fullCopNetGrams:100,currentCopNetGrams:50}));
});


test("canonical RING inventory has unique canonical IDs and complete trace metadata", () => {
 const engine=createRieterRingCalculationEngine();
 const inventory=engine.list();
 const ids=inventory.map(({id})=>id);
 assert.equal(new Set(ids).size,ids.length);
 for(const definition of inventory){
  assert.match(definition.id,/^[a-z][a-z0-9]*(?:[.-][a-z0-9]+)*$/);
  assert.equal(definition.domain,"ring-spinning");
  for(const field of ["label","outputUnit","formula","version"]){
   assert.equal(typeof definition[field],"string",definition.id+" "+field+" must be text");
   assert.ok(definition[field].trim().length>0,definition.id+" "+field+" must be nonblank");
  }
  assert.ok(Array.isArray(definition.inputs),definition.id+" inputs must be an array");
  assert.ok(Array.isArray(definition.assumptions),definition.id+" assumptions must be an array");
  assert.ok(Object.isFrozen(definition),definition.id+" metadata must be frozen");
  assert.ok(Object.isFrozen(definition.inputs),definition.id+" input schema must be frozen");
  assert.ok(Object.isFrozen(definition.assumptions),definition.id+" assumptions must be frozen");
  assert.equal(Object.hasOwn(definition,"calculate"),false);
  if(definition.provenance!==null){
   assert.ok(Object.isFrozen(definition.provenance),definition.id+" provenance must be frozen");
  }
 }
 assert.ok(ids.includes("ring.roving.count-to-tex"));
 assert.ok(ids.includes("ring.core-yarn.final-elastane-from-draft"));
});


test("module assembly preserves declared order and returns an immutable flattened list", async () => {
 const { flattenCalculationModules } = await import("../src/core/calculation-module-assembly.js");
 const first = { id: "ring.module-a.first", marker: "a" };
 const second = { id: "ring.module-b.second", marker: "b" };
 const result = flattenCalculationModules([
  { name: "module-a", definitions: [first] },
  { name: "module-b", definitions: [second] }
 ]);
 assert.deepEqual(result, [first, second]);
 assert.ok(Object.isFrozen(result));
 assert.equal(result[0], first);
 assert.equal(result[1], second);
 assert.throws(() => result.push({ id: "ring.extra" }), TypeError);
});

test("module assembly reports both owners of a duplicate calculation ID", async () => {
 const { flattenCalculationModules } = await import("../src/core/calculation-module-assembly.js");
 assert.throws(
  () => flattenCalculationModules([
   { name: "roving", definitions: [{ id: "ring.shared.calculation" }] },
   { name: "drafting", definitions: [{ id: "ring.shared.calculation" }] }
  ]),
  /Duplicate calculation id "ring.shared.calculation" in modules "roving" and "drafting"/
 );
});

test("module assembly rejects duplicate module names and noncanonical IDs", async () => {
 const { flattenCalculationModules } = await import("../src/core/calculation-module-assembly.js");
 assert.throws(() => flattenCalculationModules([
  { name: "roving", definitions: [] },
  { name: "roving", definitions: [] }
 ]), /Duplicate calculation module name/);
 assert.throws(() => flattenCalculationModules([
  { name: "roving", definitions: [{ id: "Ring.Invalid" }] }
 ]), /Invalid calculation id/);
});


test("module assembly rejects accessors without invoking getters", async () => {
 const { flattenCalculationModules } = await import("../src/core/calculation-module-assembly.js");
 let moduleGetterCalled = false;
 const accessorModule = { definitions: [] };
 Object.defineProperty(accessorModule, "name", { enumerable: true, get() { moduleGetterCalled = true; return "unsafe"; } });
 assert.throws(() => flattenCalculationModules([accessorModule]), /enumerable data properties/);
 assert.equal(moduleGetterCalled, false);

 let idGetterCalled = false;
 const accessorDefinition = {};
 Object.defineProperty(accessorDefinition, "id", { enumerable: true, get() { idGetterCalled = true; return "ring.unsafe"; } });
 assert.throws(() => flattenCalculationModules([{ name: "unsafe", definitions: [accessorDefinition] }]), /ID must be an enumerable data property/);
 assert.equal(idGetterCalled, false);
});

test("module assembly rejects sparse and decorated module arrays before flattening", async () => {
 const { flattenCalculationModules } = await import("../src/core/calculation-module-assembly.js");
 const sparseModules = [];
 sparseModules.length = 1;
 assert.throws(() => flattenCalculationModules(sparseModules), /must not contain empty slots/);

 const sparseDefinitions = [];
 sparseDefinitions.length = 1;
 assert.throws(() => flattenCalculationModules([{ name: "sparse", definitions: sparseDefinitions }]), /must not contain empty slots/);

 const decorated = [{ name: "valid", definitions: [] }];
 decorated.extra = true;
 assert.throws(() => flattenCalculationModules(decorated), /only indexed entries/);

 const decoratedDefinitions = [{ id: "ring.valid" }];
 decoratedDefinitions.extra = true;
 assert.throws(() => flattenCalculationModules([{ name: "decorated", definitions: decoratedDefinitions }]), /only indexed entries/);
});


test("module assembly validates declared dependencies while preserving topological order", async () => {
 const { flattenCalculationModules } = await import("../src/core/calculation-module-assembly.js");
 const base = { id: "ring.base.value" };
 const derived = { id: "ring.derived.value" };
 const result = flattenCalculationModules([
  { name: "base", definitions: [base] },
  { name: "derived", dependsOn: ["base"], definitions: [derived] }
 ]);
 assert.deepEqual(result, [base, derived]);
 assert.ok(Object.isFrozen(result));
});

test("module assembly rejects missing, repeated, self and out-of-order dependencies", async () => {
 const { flattenCalculationModules } = await import("../src/core/calculation-module-assembly.js");
 assert.throws(() => flattenCalculationModules([
  { name: "derived", dependsOn: ["base"], definitions: [] }
 ]), /Unknown calculation module dependency: base/);
 assert.throws(() => flattenCalculationModules([
  { name: "base", definitions: [] },
  { name: "derived", dependsOn: ["base", "base"], definitions: [] }
 ]), /Duplicate calculation module dependency/);
 assert.throws(() => flattenCalculationModules([
  { name: "base", definitions: [] , dependsOn: ["base"] }
 ]), /cannot depend on itself/);
 assert.throws(() => flattenCalculationModules([
  { name: "derived", dependsOn: ["base"], definitions: [] },
  { name: "base", definitions: [] }
 ]), /must be declared before dependent module/);
});

test("module assembly detects dependency cycles with an explicit path", async () => {
 const { flattenCalculationModules } = await import("../src/core/calculation-module-assembly.js");
 assert.throws(() => flattenCalculationModules([
  { name: "alpha", dependsOn: ["beta"], definitions: [] },
  { name: "beta", dependsOn: ["alpha"], definitions: [] }
 ]), /dependency cycle: alpha -> beta -> alpha/);
});

test("module assembly rejects unsafe dependency arrays without invoking accessors", async () => {
 const { flattenCalculationModules } = await import("../src/core/calculation-module-assembly.js");
 let called = false;
 const dependencies = [];
 Object.defineProperty(dependencies, "0", { enumerable: true, configurable: true, get() { called = true; return "base"; } });
 dependencies.length = 1;
 assert.throws(() => flattenCalculationModules([
  { name: "derived", dependsOn: dependencies, definitions: [] }
 ]), /enumerable data properties/);
 assert.equal(called, false);
});


test("module inventory exposes immutable ownership metadata without calculation definitions", async () => {
 const { describeCalculationModules } = await import("../src/core/calculation-module-assembly.js");
 const inventory = describeCalculationModules([
  { name: "base", definitions: [{ id: "ring.base.a" }, { id: "ring.base.b" }] },
  { name: "derived", dependsOn: ["base"], definitions: [{ id: "ring.derived.a" }] }
 ]);
 assert.equal(inventory.moduleCount, 2);
 assert.equal(inventory.calculationCount, 3);
 assert.deepEqual(inventory.modules.map(({ name }) => name), ["base", "derived"]);
 assert.deepEqual(inventory.modules[0].calculationIds, ["ring.base.a", "ring.base.b"]);
 assert.deepEqual(inventory.modules[1].dependsOn, ["base"]);
 assert.equal(inventory.modules[0].calculationCount, 2);
 assert.equal(Object.hasOwn(inventory.modules[0], "definitions"), false);
 assert.equal(Object.hasOwn(inventory.modules[0], "calculate"), false);
 assert.ok(Object.isFrozen(inventory));
 assert.ok(Object.isFrozen(inventory.modules));
 assert.ok(Object.isFrozen(inventory.modules[0]));
 assert.ok(Object.isFrozen(inventory.modules[0].dependsOn));
 assert.ok(Object.isFrozen(inventory.modules[0].calculationIds));
 assert.throws(() => inventory.modules[0].calculationIds.push("ring.injected"), TypeError);
});

test("module inventory rejects duplicate owners and invalid dependency graphs", async () => {
 const { describeCalculationModules } = await import("../src/core/calculation-module-assembly.js");
 assert.throws(() => describeCalculationModules([
  { name: "one", definitions: [{ id: "ring.shared" }] },
  { name: "two", definitions: [{ id: "ring.shared" }] }
 ]), /Duplicate calculation id/);
 assert.throws(() => describeCalculationModules([
  { name: "one", dependsOn: ["missing"], definitions: [] }
 ]), /Unknown calculation module dependency/);
});


test("versioned module inventories identify additions, removals, ownership and dependency changes", async () => {
 const { describeCalculationModules, compareCalculationModuleInventories } = await import("../src/core/calculation-module-assembly.js");
 const previous = describeCalculationModules([
  { name: "base", definitions: [{ id: "ring.base.a" }, { id: "ring.shared.value" }] },
  { name: "derived", dependsOn: ["base"], definitions: [{ id: "ring.old.value" }] },
  { name: "legacy", definitions: [{ id: "ring.legacy.value" }] }
 ]);
 const current = describeCalculationModules([
  { name: "base", definitions: [{ id: "ring.base.a" }] },
  { name: "derived", dependsOn: ["base"], definitions: [{ id: "ring.shared.value" }, { id: "ring.new.value" }] },
  { name: "extra", definitions: [{ id: "ring.extra.value" }] }
 ]);
 assert.equal(previous.schemaVersion, 1);
 const diff = compareCalculationModuleInventories(previous, current);
 assert.deepEqual(diff.addedModules, ["extra"]);
 assert.deepEqual(diff.removedModules, ["legacy"]);
 assert.deepEqual(diff.addedCalculations, ["ring.new.value", "ring.extra.value"]);
 assert.deepEqual(diff.removedCalculations, ["ring.old.value", "ring.legacy.value"]);
 assert.deepEqual(diff.movedCalculations, [{ id: "ring.shared.value", from: "base", to: "derived" }]);
 assert.deepEqual(diff.changedDependencies, []);
 assert.equal(diff.moduleOrderChanged, false);
 assert.ok(Object.isFrozen(diff));
 assert.ok(Object.isFrozen(diff.addedCalculations));
 assert.ok(Object.isFrozen(diff.movedCalculations[0]));
});

test("inventory comparison detects dependency declaration changes", async () => {
 const { describeCalculationModules, compareCalculationModuleInventories } = await import("../src/core/calculation-module-assembly.js");
 const before = describeCalculationModules([
  { name: "foundation", definitions: [] },
  { name: "feature", dependsOn: ["foundation"], definitions: [] }
 ]);
 const after = describeCalculationModules([
  { name: "foundation", definitions: [] },
  { name: "feature", dependsOn: [], definitions: [] }
 ]);
 const diff = compareCalculationModuleInventories(before, after);
 assert.deepEqual(diff.changedDependencies, [{ module: "feature", previous: ["foundation"], current: [] }]);
 assert.equal(diff.moduleOrderChanged, false);
});

test("inventory comparison rejects malformed and accessor-backed snapshots", async () => {
 const { describeCalculationModules, compareCalculationModuleInventories } = await import("../src/core/calculation-module-assembly.js");
 const valid = describeCalculationModules([{ name: "base", definitions: [{ id: "ring.base" }] }]);
 const invalid = { ...valid, calculationCount: 99 };
 assert.throws(() => compareCalculationModuleInventories(valid, invalid), /calculation count is inconsistent/);
 let invoked = false;
 const accessor = {};
 Object.defineProperty(accessor, "schemaVersion", { enumerable: true, get() { invoked = true; return 1; } });
 assert.throws(() => compareCalculationModuleInventories(accessor, valid), /enumerable data property/);
 assert.equal(invoked, false);
});


test("inventory comparison detects relative order changes among retained modules", async () => {
 const { describeCalculationModules, compareCalculationModuleInventories } = await import("../src/core/calculation-module-assembly.js");
 const before = describeCalculationModules([
  { name: "alpha", definitions: [] },
  { name: "beta", definitions: [] },
  { name: "gamma", definitions: [] }
 ]);
 const after = describeCalculationModules([
  { name: "beta", definitions: [] },
  { name: "alpha", definitions: [] },
  { name: "gamma", definitions: [] }
 ]);
 assert.equal(compareCalculationModuleInventories(before, after).moduleOrderChanged, true);
});


test("catalogue snapshots track immutable calculation metadata and compatibility changes", async () => {
 const {describeCalculationCatalogue,compareCalculationCatalogues}=await import("../src/core/calculation-module-assembly.js");
 const make=(label,min,formula,version)=>describeCalculationCatalogue([{name:"base",definitions:[{
  id:"ring.catalogue.sample",label,domain:"ring-spinning",inputs:[{name:"value",type:"number",min}],
  outputUnit:"tex",formula,version,source:"reference A",assumptions:["Assumption A"],calculate:()=>1
 }]}]);
 const before=make("Sample",0,"output = value","1.0.0");
 const after=make("Sample updated",1,"output = value + 1","1.1.0");
 assert.ok(Object.isFrozen(before.calculations));
 assert.ok(Object.isFrozen(before.calculations[0].inputs[0]));
 const diff=compareCalculationCatalogues(before,after);
 assert.deepEqual(diff.changedCalculations,[{id:"ring.catalogue.sample",changedFields:["label","inputs","formula","version"],compatibility:"potentially-breaking"}]);
 assert.equal(diff.compatibilityRisk,"potentially-breaking");
});

test("catalogue comparison excludes executors and flags formula-only changes for review", async () => {
 const {describeCalculationCatalogue,compareCalculationCatalogues}=await import("../src/core/calculation-module-assembly.js");
 const make=(formula)=>describeCalculationCatalogue([{name:"base",definitions:[{
  id:"ring.catalogue.formula",label:"Formula",domain:"ring-spinning",inputs:[],outputUnit:"tex",formula,version:"1.0.0",calculate:()=>1
 }]}]);
 const before=make("result = input"),after=make("result = input * 2");
 assert.equal(Object.hasOwn(before.calculations[0],"calculate"),false);
 const diff=compareCalculationCatalogues(before,after);
 assert.deepEqual(diff.changedCalculations[0].changedFields,["formula"]);
 assert.equal(diff.changedCalculations[0].compatibility,"review-required");
});

test("catalogue comparison rejects inconsistent metadata and accessor-backed fields", async () => {
 const {describeCalculationCatalogue,compareCalculationCatalogues}=await import("../src/core/calculation-module-assembly.js");
 const valid=describeCalculationCatalogue([{name:"base",definitions:[{
  id:"ring.catalogue.safe",label:"Safe",domain:"ring-spinning",inputs:[],outputUnit:"tex",formula:"result = 1",version:"1.0.0",calculate:()=>1
 }]}]);
 assert.throws(()=>compareCalculationCatalogues(valid,{...valid,calculations:[]}),/metadata count is inconsistent/);
 let invoked=false;
 const unsafe={};
 Object.defineProperty(unsafe,"id",{enumerable:true,get(){invoked=true;return "ring.catalogue.safe";}});
 assert.throws(()=>compareCalculationCatalogues(valid,{...valid,calculations:[unsafe]}),/enumerable data properties/);
 assert.equal(invoked,false);
});


test("catalogue release gate blocks unreviewed risks and accepts explicit review", async () => {
 const {describeCalculationCatalogue,compareCalculationCatalogues,evaluateCalculationCatalogueRelease}=await import("../src/core/calculation-module-assembly.js");
 const make=(formula,min)=>describeCalculationCatalogue([{name:"base",definitions:[{
  id:"ring.release.gate",label:"Gate",domain:"ring-spinning",inputs:[{name:"value",type:"number",min}],
  outputUnit:"tex",formula,version:"1.0.0",calculate:()=>1
 }]}]);
 const diff=compareCalculationCatalogues(make("result = value",0),make("result = value * 2",1));
 assert.equal(evaluateCalculationCatalogueRelease(diff).status,"blocked");
 const approved=evaluateCalculationCatalogueRelease(diff,{decision:"approve",reviewer:"Engineering reviewer",rationale:"Input and formula changes checked against the approved engineering reference."});
 assert.equal(approved.status,"ready");
 assert.equal(approved.review.decision,"approve");
 assert.ok(Object.isFrozen(approved.review));
 const rejected=evaluateCalculationCatalogueRelease(diff,{decision:"reject",reviewer:"Engineering reviewer",rationale:"Compatibility evidence is incomplete."});
 assert.equal(rejected.status,"blocked");
});

test("catalogue release gate permits metadata-only changes without review", async () => {
 const {describeCalculationCatalogue,compareCalculationCatalogues,evaluateCalculationCatalogueRelease}=await import("../src/core/calculation-module-assembly.js");
 const make=(label)=>describeCalculationCatalogue([{name:"base",definitions:[{
  id:"ring.release.metadata",label,domain:"ring-spinning",inputs:[],outputUnit:"tex",formula:"result = 1",version:"1.0.0",calculate:()=>1
 }]}]);
 const diff=compareCalculationCatalogues(make("Old label"),make("New label"));
 const result=evaluateCalculationCatalogueRelease(diff);
 assert.equal(result.status,"ready");
 assert.equal(result.requiresReview,false);
});

test("catalogue release gate rejects forged classifications and accessor-backed review", async () => {
 const {evaluateCalculationCatalogueRelease}=await import("../src/core/calculation-module-assembly.js");
 const forged={schemaVersion:1,compatibilityRisk:"no-detected-breaking-change",changedCalculations:[{id:"ring.release.forged",changedFields:["outputUnit"],compatibility:"metadata-only"}]};
 assert.throws(()=>evaluateCalculationCatalogueRelease(forged),/classification is inconsistent/);
 let invoked=false;
 const review={decision:"approve",reviewer:"Reviewer",rationale:"Reviewed"};
 Object.defineProperty(review,"decision",{enumerable:true,get(){invoked=true;return "approve";}});
 const risky={schemaVersion:1,compatibilityRisk:"review-required",changedCalculations:[{id:"ring.release.formula",changedFields:["formula"],compatibility:"review-required"}]};
 assert.throws(()=>evaluateCalculationCatalogueRelease(risky,review),/enumerable data properties/);
 assert.equal(invoked,false);
});


test("catalogue history records link immutable metadata snapshots and release evaluations", async () => {
 const {describeCalculationCatalogue,createCalculationCatalogueHistoryRecord}=await import("../src/core/calculation-module-assembly.js");
 const make=(label)=>describeCalculationCatalogue([{name:"base",definitions:[{
  id:"ring.history.sample",label,domain:"ring-spinning",inputs:[],outputUnit:"tex",formula:"result = 1",version:"1.0.0",source:"ref",calculate:()=>1
 }]}]);
 const before=make("Old"),after=make("New");
 const record=createCalculationCatalogueHistoryRecord(before,after);
 assert.equal(record.schemaVersion,1);
 assert.equal(record.release.status,"ready");
 assert.equal(record.comparison.changedCalculations[0].compatibility,"metadata-only");
 assert.ok(Object.isFrozen(record));
 assert.ok(Object.isFrozen(record.previousCatalogue));
 assert.ok(Object.isFrozen(record.currentCatalogue.calculations[0]));
 assert.equal(Object.hasOwn(record.currentCatalogue.calculations[0],"calculate"),false);
});


test("catalogue history integrity detects record mutation or tampering", async () => {
 const {describeCalculationCatalogue,createCalculationCatalogueHistoryRecord,verifyCalculationCatalogueHistoryRecord}=await import("../src/core/calculation-module-assembly.js");
 const make=(label)=>describeCalculationCatalogue([{name:"base",definitions:[{
  id:"ring.history.integrity",label,domain:"ring-spinning",inputs:[],outputUnit:"tex",formula:"result = 1",version:"1.0.0",calculate:()=>1
 }]}]);
 const record=createCalculationCatalogueHistoryRecord(make("Old"),make("New"));
 const check=verifyCalculationCatalogueHistoryRecord(record);
 assert.equal(check.valid,true);
 assert.equal(check.algorithm,"fnv1a-32-canonical-json");
 const forged={...record,release:{...record.release,status:"blocked"}};
 assert.equal(verifyCalculationCatalogueHistoryRecord(forged).valid,false);
});


test("catalogue history chain links sequential records and detects altered links", async () => {
 const {describeCalculationCatalogue,createCalculationCatalogueHistoryRecord,createCalculationCatalogueHistoryChain,verifyCalculationCatalogueHistoryChain}=await import("../src/core/calculation-module-assembly.js");
 const make=(label)=>describeCalculationCatalogue([{name:"base",definitions:[{id:"ring.chain.sample",label,domain:"ring-spinning",inputs:[],outputUnit:"tex",formula:"result=1",version:"1",calculate:()=>1}]}]);
 const one=createCalculationCatalogueHistoryRecord(make("One"),make("Two"));
 const two=createCalculationCatalogueHistoryRecord(make("Two"),make("Three"));
 const chain=createCalculationCatalogueHistoryChain([one,two]);
 assert.equal(chain.count,2);
 assert.equal(verifyCalculationCatalogueHistoryChain(chain).valid,true);
 const altered={...chain,links:chain.links.map((link,index)=>index===1?{...link,previousFingerprint:"altered"}:link)};
 assert.equal(verifyCalculationCatalogueHistoryChain(altered).valid,false);
 assert.throws(()=>createCalculationCatalogueHistoryChain([one,{...two,release:{status:"tampered"}}]),/invalid record/);
});

test("catalogue chain validation binds supplied records to their chain links", async () => {
 const {describeCalculationCatalogue,createCalculationCatalogueHistoryRecord,createCalculationCatalogueHistoryChain,verifyCalculationCatalogueHistoryChainRecords}=await import("../src/core/calculation-module-assembly.js");
 const make=(label)=>describeCalculationCatalogue([{name:"base",definitions:[{id:"ring.chain.bind",label,domain:"ring-spinning",inputs:[],outputUnit:"tex",formula:"result=1",version:"1",calculate:()=>1}]}]);
 const a=createCalculationCatalogueHistoryRecord(make("A"),make("B"));
 const b=createCalculationCatalogueHistoryRecord(make("B"),make("C"));
 const chain=createCalculationCatalogueHistoryChain([a,b]);
 assert.equal(verifyCalculationCatalogueHistoryChainRecords(chain,[a,b]).valid,true);
 assert.equal(verifyCalculationCatalogueHistoryChainRecords(chain,[a]).reason,"record-count-mismatch");
 const substitute=createCalculationCatalogueHistoryRecord(make("A"),make("D"));
 assert.equal(verifyCalculationCatalogueHistoryChainRecords(chain,[a,substitute]).reason,"record-fingerprint-mismatch");
});
