import test from "node:test";
import assert from "node:assert/strict";
import { createCalculationEngine } from "../src/core/calculation-engine.js";
const definition=(id="ring.test.output")=>({id,label:id,domain:"ring-spinning",inputs:[{name:"tex",type:"number",min:0,required:true},{name:"unit",type:"string",enum:["tex","dtex"],required:false}],outputUnit:"tex",formula:"identity",version:"1.0.0",source:"test",assumptions:[],calculate:({tex})=>tex});
test("engine validates schemas, rejects unknown inputs and preserves deterministic results",()=>{
 const engine=createCalculationEngine(); engine.register(definition()); assert.equal(engine.run("ring.test.output",{tex:42}).value,42);
 assert.throws(()=>engine.run("ring.test.output",{tex:NaN})); assert.throws(()=>engine.run("ring.test.output",{tex:42,surprise:1}),/Unknown inputs/);
 assert.throws(()=>engine.run("ring.test.output",{tex:42,unit:"kg"}),/Unsupported value/); assert.throws(()=>engine.run("ring.test.output",{}),/Missing input/);
});
test("batch registration is atomic and duplicate modules cannot partially register",()=>{
 const engine=createCalculationEngine(); engine.register(definition("ring.existing"));
 assert.throws(()=>engine.registerMany([definition("ring.new"),definition("ring.existing")])); assert.equal(engine.has("ring.new"),false); assert.equal(engine.has("ring.existing"),true);
});
test("engine prevents cross-domain registration and duplicate input names",()=>{
 const engine=createCalculationEngine(); assert.throws(()=>engine.register({...definition(),domain:"weaving"})); assert.throws(()=>engine.register({...definition(),inputs:[{name:"x"},{name:"x"}]}));
});
test("engine metadata cannot be mutated through caller or accessors",()=>{
 const engine=createCalculationEngine(), enumValues=["tex","dtex"], input={name:"unit",type:"string",enum:enumValues};
 const item={...definition("ring.test.locked"),inputs:[input,{name:"tex",type:"number",min:1}]}; engine.register(item);
 input.enum.push("kg"); item.inputs[1].min=-10;
 assert.deepEqual(engine.get("ring.test.locked").inputs[0].enum,["tex","dtex"]); assert.equal(engine.get("ring.test.locked").inputs[1].min,1);
 assert.throws(()=>engine.get("ring.test.locked").inputs[0].enum.push("kg"),TypeError);
 assert.throws(()=>{engine.get("ring.test.locked").inputs[1].min=0;},TypeError);
 assert.equal(engine.run("ring.test.locked",{unit:"tex",tex:2}).value,2);
});
test("engine rejects symbol, non-enumerable and accessor input properties",()=>{
 const engine=createCalculationEngine(); engine.register(definition());
 const symbolInput={tex:42}; symbolInput[Symbol("hidden")]=1;
 assert.throws(()=>engine.run("ring.test.output",symbolInput),/keys must be strings/);
 const hiddenInput={tex:42}; Object.defineProperty(hiddenInput,"surprise",{value:1});
 assert.throws(()=>engine.run("ring.test.output",hiddenInput),/enumerable data properties/);
 const accessorInput={}; Object.defineProperty(accessorInput,"tex",{enumerable:true,get(){throw new Error("getter executed");}});
 assert.throws(()=>engine.run("ring.test.output",accessorInput),/enumerable data properties/);
});
test("engine rejects inherited values and non-plain input containers",()=>{
 const engine=createCalculationEngine(); engine.register(definition());
 const inherited=Object.create({tex:42});
 assert.throws(()=>engine.run("ring.test.output",inherited),/plain object/);
 assert.throws(()=>engine.run("ring.test.output",new Date()),/plain object/);
 const nullPrototype=Object.assign(Object.create(null),{tex:42});
 assert.equal(engine.run("ring.test.output",nullPrototype).value,42);
});
test("engine snapshots accepted values before invoking calculation code",()=>{
 let observed;
 const engine=createCalculationEngine(); engine.register({...definition("ring.test.snapshot"),calculate:({tex})=>{observed=tex;return tex;}});
 const values={tex:42}; assert.equal(engine.run("ring.test.snapshot",values).value,42);
 values.tex=99; assert.equal(observed,42);
});


test("engine rejects malformed schema flags, non-finite bounds and reversed ranges",()=>{
 const engine=createCalculationEngine();
 for (const schema of [
  [{name:"x",min:NaN}], [{name:"x",max:Infinity}], [{name:"x",min:2,max:1}],
  [{name:"x",required:"yes"}], [{name:"x",integer:1}],
  [{name:"x",type:"string",min:0}], [{name:"x",type:"string",integer:true}]
 ]) assert.throws(()=>engine.register({...definition("ring.test.bad-schema-"+Math.random()),inputs:schema}));
});
test("engine requires non-empty unique type-consistent enum values",()=>{
 const engine=createCalculationEngine();
 for (const schema of [
  [{name:"x",enum:[]}], [{name:"x",enum:["tex","tex"],type:"string"}],
  [{name:"x",enum:["tex",1],type:"string"}], [{name:"x",enum:[Infinity]}],
  [{name:"x",enum:"tex",type:"string"}]
 ]) assert.throws(()=>engine.register({...definition("ring.test.bad-enum-"+Math.random()),inputs:schema}));
});
test("engine accepts valid optional flags and finite numeric boundaries",()=>{
 const engine=createCalculationEngine();
 engine.register({...definition("ring.test.valid-schema"),calculate:({amount})=>amount,inputs:[
  {name:"amount",type:"number",required:true,integer:true,min:1,max:10},
  {name:"unit",type:"string",required:false,enum:["tex","dtex"]}
 ]});
 assert.equal(engine.run("ring.test.valid-schema",{amount:5,unit:"tex"}).value,5);
});


test("engine rejects schema accessors without executing them",()=>{
 const engine=createCalculationEngine(); let executed=false;
 const schema={name:"x",type:"number"};
 Object.defineProperty(schema,"min",{enumerable:true,get(){executed=true;return 0;}});
 assert.throws(()=>engine.register({...definition("ring.test.schema-accessor"),inputs:[schema]}),/enumerable data properties/);
 assert.equal(executed,false);
});
test("engine rejects hidden, symbol and unknown schema properties",()=>{
 const engine=createCalculationEngine();
 const hidden={name:"x"}; Object.defineProperty(hidden,"required",{value:true});
 const symbol={name:"x"}; symbol[Symbol("hidden")]=true;
 const unknown={name:"x",placeholder:"example"};
 for (const [id,schema] of [
  ["ring.test.schema-hidden",hidden],
  ["ring.test.schema-symbol",symbol],
  ["ring.test.schema-unknown",unknown]
 ]) assert.throws(()=>engine.register({...definition(id),inputs:[schema]}));
});
test("engine accepts null-prototype schema records and rejects class instances",()=>{
 const engine=createCalculationEngine();
 const valid=Object.assign(Object.create(null),{name:"x",type:"number",required:true,min:1,max:10});
 engine.register({...definition("ring.test.schema-null-prototype"),inputs:[valid],calculate:({x})=>x});
 assert.equal(engine.run("ring.test.schema-null-prototype",{x:3}).value,3);
 class SchemaEntry { constructor(){this.name="x";this.type="number";} }
 assert.throws(()=>engine.register({...definition("ring.test.schema-class"),inputs:[new SchemaEntry()]}),/plain object/);
});


test("engine metadata inspection never exposes raw calculation executors",()=>{
 const engine=createCalculationEngine();
 let received;
 engine.register({...definition("ring.test.metadata-boundary"),calculate:(values)=>{received=values.tex;return values.tex;}});
 const metadata=engine.get("ring.test.metadata-boundary");
 assert.ok(Object.isFrozen(metadata));
 assert.equal(Object.hasOwn(metadata,"calculate"),false);
 assert.equal(engine.list().some((entry)=>Object.hasOwn(entry,"calculate")),false);
 assert.equal(engine.run("ring.test.metadata-boundary",{tex:17}).value,17);
 assert.equal(received,17);
 assert.equal(engine.get("missing"),null);
});

test("returned inventory arrays reject mutation without altering the canonical registry",()=>{
 const engine=createCalculationEngine();
 engine.register(definition("ring.test.inventory-isolation"));
 const inventory=engine.list();
 assert.throws(()=>{inventory.length=0;},TypeError);
 assert.throws(()=>{inventory.push({id:"ring.fake.injected"});},TypeError);
 assert.equal(engine.has("ring.test.inventory-isolation"),true);
 assert.equal(engine.has("ring.fake.injected"),false);
 assert.equal(engine.list().length,1);
});


test("engine result envelope and all trace collections are immutable", () => {
 const engine=createCalculationEngine();
 engine.register({...definition("ring.test.result-immutable"),assumptions:["calibrated test fixture"]});
 const result=engine.run("ring.test.result-immutable",{tex:23});
 assert.ok(Object.isFrozen(result));
 assert.ok(Object.isFrozen(result.inputs));
 assert.ok(Object.isFrozen(result.assumptions));
 assert.equal(result.value,23);
 assert.throws(()=>{result.value=0;},TypeError);
 assert.throws(()=>{result.inputs.tex=0;},TypeError);
 assert.throws(()=>result.assumptions.push("unverified"),TypeError);
});


test("engine preserves provenance while exposing only immutable calculation metadata", () => {
 const engine=createCalculationEngine();
 engine.register({...definition("ring.test.engine-provenance"),provenance:{sourceType:"manual",reference:"Fixture reference"}});
 const result=engine.run("ring.test.engine-provenance",{tex:8});
 assert.deepEqual(result.provenance,{sourceType:"manual",reference:"Fixture reference"});
 assert.ok(Object.isFrozen(result.provenance));
 assert.ok(Object.isFrozen(result));
 assert.deepEqual(engine.get("ring.test.engine-provenance").provenance,{sourceType:"manual",reference:"Fixture reference"});
});


test("engine exposes a frozen formula identity alongside result trace",()=>{
 const engine=createCalculationEngine(); engine.register(definition("ring.test.identity"));
 const result=engine.run("ring.test.identity",{tex:19});
 assert.deepEqual(result.identity,{id:"ring.test.identity",domain:"ring-spinning",version:"1.0.0",formula:"identity",outputUnit:"tex"});
 assert.ok(Object.isFrozen(result.identity));
 assert.throws(()=>{result.identity.version="2";},TypeError);
});


test("engine facade rejects non-finite, non-numeric and throwing calculation outputs without returning a result",()=>{
 const engine=createCalculationEngine();
 for(const [id,calculate] of [
  ["ring.test.facade-nan",()=>NaN],
  ["ring.test.facade-infinity",()=>-Infinity],
  ["ring.test.facade-string",()=> "42"],
  ["ring.test.facade-object",()=>({value:42})]
 ]) {
  engine.register({...definition(id),calculate});
  assert.throws(()=>engine.run(id,{tex:1}),/non-finite numeric result/);
 }
 engine.register({...definition("ring.test.facade-throw"),calculate:()=>{throw new Error("calculation fixture failed");}});
 assert.throws(()=>engine.run("ring.test.facade-throw",{tex:1}),/calculation fixture failed/);
});

test("engine facade preserves finite signed and zero outputs without coercion",()=>{
 const engine=createCalculationEngine();
 engine.register({...definition("ring.test.facade-zero"),calculate:()=>0});
 engine.register({...definition("ring.test.facade-negative"),calculate:()=>-12.5});
 assert.equal(engine.run("ring.test.facade-zero",{tex:1}).value,0);
 assert.equal(engine.run("ring.test.facade-negative",{tex:1}).value,-12.5);
});


test("engine facade preserves a consistent immutable result identity and provenance trace",()=>{
 const engine=createCalculationEngine();
 const provenance={sourceType:"manual",reference:"Reviewed calculation fixture",revision:"r1"};
 engine.register({...definition("ring.test.facade-trace"),source:null,provenance,assumptions:["Explicit user input"]});
 provenance.reference="mutated after registration";
 const result=engine.run("ring.test.facade-trace",{tex:31});
 assert.deepEqual(result.identity,{
  id:result.calculationId,
  domain:result.domain,
  version:result.version,
  formula:result.formula,
  outputUnit:result.unit
 });
 assert.equal(result.source,null);
 assert.deepEqual(result.provenance,{sourceType:"manual",reference:"Reviewed calculation fixture",revision:"r1"});
 assert.ok(Object.isFrozen(result));
 assert.ok(Object.isFrozen(result.identity));
 assert.ok(Object.isFrozen(result.provenance));
 assert.ok(Object.isFrozen(result.inputs));
 assert.ok(Object.isFrozen(result.assumptions));
 assert.throws(()=>{result.identity.outputUnit="kg";},TypeError);
 assert.throws(()=>{result.provenance.reference="changed";},TypeError);
});


test("engine rejects unsupported domains before creating a registry",()=>{
 assert.throws(()=>createCalculationEngine({domain:"weaving"}),/Only the ring-spinning engine domain is supported/);
 assert.throws(()=>createCalculationEngine({domain:""}),/Only the ring-spinning engine domain is supported/);
});

test("engine registration delegates descriptor validation without executing domain accessors",()=>{
 const engine=createCalculationEngine();
 let executed=false;
 const item=definition("ring.test.domain-accessor");
 Object.defineProperty(item,"domain",{enumerable:true,configurable:true,get(){executed=true;return "ring-spinning";}});
 assert.throws(()=>engine.register(item),/enumerable data properties/);
 assert.equal(executed,false);
 assert.equal(engine.has("ring.test.domain-accessor"),false);
});

test("engine batch registration remains atomic when a later domain descriptor is unsafe",()=>{
 const engine=createCalculationEngine();
 let executed=false;
 const unsafe=definition("ring.test.batch-domain-accessor");
 Object.defineProperty(unsafe,"domain",{enumerable:true,get(){executed=true;return "ring-spinning";}});
 assert.throws(()=>engine.registerMany([definition("ring.test.batch-safe-first"),unsafe]),/enumerable data properties/);
 assert.equal(executed,false);
 assert.equal(engine.has("ring.test.batch-safe-first"),false);
 assert.equal(engine.has("ring.test.batch-domain-accessor"),false);
});


test("engine inventory snapshots and every metadata record are immutable and detached",()=>{
 const engine=createCalculationEngine();
 engine.register({...definition("ring.test.immutable-inventory"),provenance:{sourceType:"manual",reference:"Inventory fixture"}});
 const first=engine.list();
 assert.ok(Object.isFrozen(first));
 assert.ok(Object.isFrozen(first[0]));
 assert.ok(Object.isFrozen(first[0].inputs));
 assert.ok(Object.isFrozen(first[0].provenance));
 assert.equal(Object.hasOwn(first[0],"calculate"),false);
 assert.throws(()=>{first.push({id:"ring.fake"});},TypeError);
 assert.throws(()=>{first[0].id="ring.fake";},TypeError);
 assert.throws(()=>{first[0].provenance.reference="changed";},TypeError);
 const second=engine.list();
 assert.notEqual(first,second);
 assert.notEqual(first[0],second[0]);
 assert.equal(second.length,1);
 assert.equal(second[0].id,"ring.test.immutable-inventory");
});


test("batch registration snapshots dense data entries and rejects accessors before execution",()=>{
 const engine=createCalculationEngine(); let executed=false;
 const accessor=[definition("ring.test.batch-accessor")];
 Object.defineProperty(accessor,"0",{enumerable:true,get(){executed=true;return definition("ring.test.injected");}});
 assert.throws(()=>engine.registerMany(accessor),/data properties/);
 assert.equal(executed,false);
 assert.equal(engine.list().length,0);
});

test("batch registration rejects sparse and decorated arrays without partial registration",()=>{
 const engine=createCalculationEngine();
 const sparse=[]; sparse.length=1;
 assert.throws(()=>engine.registerMany(sparse),/empty slots/);
 const decorated=[definition("ring.test.batch-decorated")]; decorated.label="not allowed";
 assert.throws(()=>engine.registerMany(decorated),/only indexed entries/);
 assert.equal(engine.list().length,0);
});

test("batch registration uses a detached entry snapshot even if the caller mutates the source array",()=>{
 const engine=createCalculationEngine();
 const entries=[definition("ring.test.batch-snapshot")];
 const result=engine.registerMany(entries);
 entries[0]=definition("ring.test.batch-replaced"); entries.push(definition("ring.test.batch-added"));
 assert.equal(result.length,1);
 assert.equal(engine.has("ring.test.batch-snapshot"),true);
 assert.equal(engine.has("ring.test.batch-replaced"),false);
 assert.equal(engine.has("ring.test.batch-added"),false);
});


test("single registration returns frozen public metadata without the executor",()=>{
 const engine=createCalculationEngine();
 const calculate=({tex})=>tex*2;
 const returned=engine.register({...definition("ring.test.register-public"),calculate});
 assert.ok(Object.isFrozen(returned));
 assert.equal(Object.hasOwn(returned,"calculate"),false);
 assert.equal(returned.id,"ring.test.register-public");
 assert.equal(engine.run(returned.id,{tex:6}).value,12);
});

test("batch registration returns only public metadata and never exposes executors",()=>{
 const engine=createCalculationEngine();
 const results=engine.registerMany([
  {...definition("ring.test.batch-public-a"),calculate:({tex})=>tex+1},
  {...definition("ring.test.batch-public-b"),calculate:({tex})=>tex+2}
 ]);
 assert.ok(Object.isFrozen(results));
 assert.equal(results.length,2);
 for(const item of results){
  assert.ok(Object.isFrozen(item));
  assert.equal(Object.hasOwn(item,"calculate"),false);
 }
 assert.equal(engine.run("ring.test.batch-public-a",{tex:3}).value,4);
 assert.equal(engine.run("ring.test.batch-public-b",{tex:3}).value,5);
});


test("engine options reject accessors without executing them",()=>{
 let executed=false;
 const options={};
 Object.defineProperty(options,"domain",{enumerable:true,get(){executed=true;return "ring-spinning";}});
 assert.throws(()=>createCalculationEngine(options),/enumerable data properties/);
 assert.equal(executed,false);
});

test("engine options reject inherited, hidden, symbol and unknown properties",()=>{
 const inherited=Object.create({domain:"ring-spinning"});
 const hidden={}; Object.defineProperty(hidden,"domain",{value:"ring-spinning"});
 const symbol={domain:"ring-spinning"}; symbol[Symbol("extra")]=true;
 const unknown={domain:"ring-spinning",debug:true};
 for(const options of [inherited,hidden,symbol,unknown]) assert.throws(()=>createCalculationEngine(options));
});

test("engine options accept only plain records and the supported own domain value",()=>{
 assert.equal(createCalculationEngine().domain,"ring-spinning");
 assert.equal(createCalculationEngine({domain:"ring-spinning"}).domain,"ring-spinning");
 const nullPrototype=Object.assign(Object.create(null),{domain:"ring-spinning"});
 assert.equal(createCalculationEngine(nullPrototype).domain,"ring-spinning");
 assert.throws(()=>createCalculationEngine(null),/plain object/);
 assert.throws(()=>createCalculationEngine([]),/plain object/);
 assert.throws(()=>createCalculationEngine(new (class Options {constructor(){this.domain="ring-spinning";}})()),/plain object/);
 assert.throws(()=>createCalculationEngine({domain:"weaving"}),/Only the ring-spinning engine domain/);
});


test("engine lookup and execution reject invalid calculation IDs before coercion",()=>{
 const engine=createCalculationEngine(); engine.register(definition("ring.test.id-boundary"));
 let coerced=false;
 const hostileId={toString(){coerced=true;throw new Error("ID coercion executed");}};
 for(const operation of [
  ()=>engine.get(hostileId),
  ()=>engine.has(hostileId),
  ()=>engine.run(hostileId,{tex:1})
 ]) assert.throws(operation,/Calculation id must/);
 assert.equal(coerced,false);
 for(const invalid of ["", "   ", 7, null, undefined, Symbol("id")]) {
  assert.throws(()=>engine.get(invalid),/Calculation id must/);
  assert.throws(()=>engine.has(invalid),/Calculation id must/);
  assert.throws(()=>engine.run(invalid,{tex:1}),/Calculation id must/);
 }
 assert.equal(engine.get("ring.test.id-boundary").id,"ring.test.id-boundary");
 assert.equal(engine.has("ring.test.id-boundary"),true);
 assert.equal(engine.has("ring.test.missing"),false);
});


test("engine identifier APIs enforce canonical lowercase segmented IDs",()=>{
 const engine=createCalculationEngine();
 assert.throws(()=>engine.register(definition("Ring.test.uppercase")),/lowercase/);
 assert.throws(()=>engine.get("ring..invalid"),/lowercase/);
 assert.throws(()=>engine.has("ring/invalid"),/lowercase/);
 assert.throws(()=>engine.run("ring_test_invalid",{tex:1}),/lowercase/);
 engine.register(definition("ring.valid-id.v2"));
 assert.equal(engine.has("ring.valid-id.v2"),true);
});


test("engine calculation receives prototype-isolated optional input snapshots",()=>{
 const engine=createCalculationEngine();
 let observed;
 engine.register({
  ...definition("ring.test.engine-prototype-safe"),
  inputs:[{name:"toString",type:"string",required:false},{name:"constructor",type:"string",required:false}],
  calculate(values){
   observed=Object.getPrototypeOf(values);
   return values.toString===undefined&&values.constructor===undefined?1:0;
  }
 });
 assert.equal(engine.run("ring.test.engine-prototype-safe",{}).value,1);
 assert.equal(observed,null);
});


test("engine preserves frozen executor snapshot and detached immutable trace inputs",()=>{
 const engine=createCalculationEngine();
 let executorInput;
 engine.register({
  ...definition("ring.test.engine-executor-snapshot"),
  inputs:[{name:"__proto__",type:"string",required:false}],
  calculate(values){
   executorInput=values;
   assert.equal(Object.getPrototypeOf(values),null);
   assert.equal(Object.isFrozen(values),true);
   assert.throws(()=>{values.__proto__="mutated";},TypeError);
   return values.__proto__==="kept"?1:0;
  }
 });
 const input=Object.create(null);
 Object.defineProperty(input,"__proto__",{value:"kept",enumerable:true});
 const result=engine.run("ring.test.engine-executor-snapshot",input);
 assert.equal(result.value,1);
 assert.equal(executorInput.__proto__,"kept");
 assert.equal(Object.getPrototypeOf(result.inputs),null);
 assert.equal(Object.hasOwn(result.inputs,"__proto__"),true);
 assert.equal(result.inputs.__proto__,"kept");
 assert.equal(Object.isFrozen(result.inputs),true);
 assert.equal(result.inputs.constructor,undefined);
});


test("engine batch registration rejects accessor arrays without invoking getters or partial writes",()=>{
 const engine=createCalculationEngine();
 engine.register(definition("ring.test.facade-existing"));
 let invoked=false;
 const batch=[definition("ring.test.facade-first")];
 Object.defineProperty(batch,"1",{enumerable:true,configurable:true,get(){invoked=true;return definition("ring.test.facade-second");}});
 Object.defineProperty(batch,"length",{value:2});
 assert.throws(()=>engine.registerMany(batch),/enumerable data properties/);
 assert.equal(invoked,false);
 assert.equal(engine.has("ring.test.facade-first"),false);
 assert.equal(engine.has("ring.test.facade-existing"),true);
});

test("engine batch registration rejects sparse and decorated arrays before registry changes",()=>{
 const engine=createCalculationEngine();
 const sparse=[];
 sparse.length=2;
 sparse[1]=definition("ring.test.facade-sparse");
 assert.throws(()=>engine.registerMany(sparse),/must not contain empty slots/);
 const decorated=[definition("ring.test.facade-decorated")];
 decorated.extra="not-an-index";
 assert.throws(()=>engine.registerMany(decorated),/only indexed entries/);
 assert.equal(engine.list().length,0);
});

test("engine successful batch returns immutable ordered metadata without executors",()=>{
 const engine=createCalculationEngine();
 const added=engine.registerMany([
  definition("ring.test.facade-batch-a"),
  definition("ring.test.facade-batch-b")
 ]);
 assert.ok(Object.isFrozen(added));
 assert.deepEqual(added.map(item=>item.id),["ring.test.facade-batch-a","ring.test.facade-batch-b"]);
 for(const item of added){
  assert.ok(Object.isFrozen(item));
  assert.equal(Object.hasOwn(item,"calculate"),false);
 }
 assert.equal(engine.list().length,2);
});


test("facade metadata snapshots isolate caller-owned nested schema and trace collections", () => {
 const engine=createCalculationEngine();
 const enumValues=["tex","dtex"];
 const inputSpec={name:"unit",type:"string",enum:enumValues,required:false};
 const inputs=[{name:"amount",type:"number",required:true},inputSpec];
 const assumptions=["fixture assumption"];
 const provenance={sourceType:"test",reference:"stage-78-fixture",revision:"1"};
 const definition={
  id:"ring.test.facade-metadata-snapshot",
  label:"Metadata snapshot fixture",
  domain:"ring-spinning",
  inputs,
  outputUnit:"tex",
  formula:"amount",
  version:"1.0.0",
  source:"fixture",
  provenance,
  assumptions,
  calculate:({amount})=>amount,
 };
 const registered=engine.register(definition);
 enumValues.push("kg");
 inputSpec.name="changed";
 inputs.push({name:"unexpected"});
 assumptions[0]="changed assumption";
 assumptions.push("injected assumption");
 provenance.reference="changed-reference";
 definition.formula="changed formula";

 const stored=engine.get("ring.test.facade-metadata-snapshot");
 const listed=engine.list()[0];
 for(const metadata of [registered,stored,listed]){
  assert.equal(metadata.formula,"amount");
  assert.equal(metadata.inputs.length,2);
  assert.equal(metadata.inputs[1].name,"unit");
  assert.deepEqual(metadata.inputs[1].enum,["tex","dtex"]);
  assert.deepEqual(metadata.assumptions,["fixture assumption"]);
  assert.equal(metadata.provenance.reference,"stage-78-fixture");
  assert.ok(Object.isFrozen(metadata));
  assert.ok(Object.isFrozen(metadata.inputs));
  assert.ok(Object.isFrozen(metadata.inputs[1]));
  assert.ok(Object.isFrozen(metadata.inputs[1].enum));
  assert.ok(Object.isFrozen(metadata.assumptions));
  assert.ok(Object.isFrozen(metadata.provenance));
  assert.throws(()=>metadata.inputs[1].enum.push("kg"),TypeError);
  assert.throws(()=>{metadata.provenance.reference="mutated";},TypeError);
 }
 const result=engine.run("ring.test.facade-metadata-snapshot",{amount:7});
 assert.equal(result.value,7);
 assert.deepEqual(result.assumptions,["fixture assumption"]);
 assert.equal(result.provenance.reference,"stage-78-fixture");
 assert.equal(result.formula,"amount");
});
