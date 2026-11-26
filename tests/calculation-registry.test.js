import test from "node:test";
import assert from "node:assert/strict";
import { createCalculationRegistry, registerCalculation, registerCalculations, getCalculation, listCalculations, hasCalculation, runRegisteredCalculation } from "../src/core/calculation-registry.js";
const definition = { id:"ring.test.linear", label:"Ring test calculation", domain:"ring-spinning", inputs:[{name:"speed"},{name:"factor"}], outputUnit:"rpm", formula:"speed × factor", version:"1.0.0", source:"Test-only fixture", assumptions:["Deterministic test inputs"], calculate:({speed,factor})=>speed*factor };
test("registry accepts only ring-spinning definitions and preserves metadata",()=>{
 const registry=createCalculationRegistry(); const added=registerCalculation(registry,definition);
 assert.deepEqual(getCalculation(registry,definition.id),added); assert.equal(Object.hasOwn(added,"calculate"),false); assert.equal(listCalculations(registry).length,1);
 assert.throws(()=>registerCalculation(registry,{...definition,id:"outside",domain:"weaving"})); assert.throws(()=>registerCalculation(registry,definition));
});
test("registered calculation returns value, unit, source and traceable inputs",()=>{
 const registry=createCalculationRegistry(); registerCalculation(registry,definition);
 assert.deepEqual(runRegisteredCalculation(registry,definition.id,{speed:100,factor:2}),{calculationId:"ring.test.linear",identity:{id:"ring.test.linear",domain:"ring-spinning",version:"1.0.0",formula:"speed × factor",outputUnit:"rpm"},domain:"ring-spinning",value:200,unit:"rpm",formula:"speed × factor",version:"1.0.0",source:"Test-only fixture",provenance:null,assumptions:["Deterministic test inputs"],inputs:Object.assign(Object.create(null),{speed:100,factor:2})});
 assert.throws(()=>runRegisteredCalculation(registry,definition.id,{speed:100})); assert.throws(()=>runRegisteredCalculation(registry,"missing",{}));
});
test("registered input schemas are isolated from caller mutation",()=>{
 const registry=createCalculationRegistry(), enumValues=["tex","dtex"], inputs=[{name:"value",type:"number",min:1},{name:"unit",type:"string",enum:enumValues}];
 const entry=registerCalculation(registry,{...definition,id:"ring.test.immutable",inputs});
 inputs[0].min=-100; inputs[1].enum.push("kg"); inputs.push({name:"unexpected"});
 assert.equal(entry.inputs.length,2); assert.equal(entry.inputs[0].min,1); assert.deepEqual(entry.inputs[1].enum,["tex","dtex"]);
 assert.ok(Object.isFrozen(entry.inputs)); assert.ok(Object.isFrozen(entry.inputs[0])); assert.ok(Object.isFrozen(entry.inputs[1].enum));
 assert.throws(()=>{entry.inputs[0].min=0;},TypeError); assert.throws(()=>entry.inputs[1].enum.push("kg"),TypeError);
});
test("registration rejects blank or non-text trace metadata",()=>{
 const registry=createCalculationRegistry();
 for (const field of ["id","label","outputUnit","formula","version"]) {
  for (const value of ["", "   ", 7, null]) assert.throws(()=>registerCalculation(registry,{...definition,id:"ring.test."+field+String(value),[field]:value}));
 }
 assert.throws(()=>registerCalculation(registry,{...definition,id:"ring.test.bad-source",source:"   "}),/source/);
 assert.throws(()=>registerCalculation(registry,{...definition,id:"ring.test.bad-source-type",source:42}),/source/);
 assert.throws(()=>registerCalculation(registry,{...definition,id:"ring.test.bad-assumptions",assumptions:"assumption"}),/assumptions/);
 assert.throws(()=>registerCalculation(registry,{...definition,id:"ring.test.blank-assumption",assumptions:["valid","  "]}),/assumption/);
 assert.throws(()=>registerCalculation(registry,{...definition,id:"ring.test.nontext-assumption",assumptions:[false]}),/assumption/);
});
test("registration preserves explicitly unknown source as null and empty assumptions as an immutable list",()=>{
 const registry=createCalculationRegistry();
 const entry=registerCalculation(registry,{...definition,id:"ring.test.unverified",source:null,assumptions:undefined});
 assert.equal(entry.source,null);
 assert.deepEqual(entry.assumptions,[]);
 assert.ok(Object.isFrozen(entry.assumptions));
});


test("direct registry registration enforces the canonical input schema contract",()=>{
 const registry=createCalculationRegistry();
 for (const [id,inputs] of [
  ["ring.test.registry-bad-bound",[{name:"x",min:Infinity}]],
  ["ring.test.registry-bad-required",[{name:"x",required:"yes"}]],
  ["ring.test.registry-bad-enum",[ {name:"x",type:"string",enum:["tex","tex"]} ]],
  ["ring.test.registry-bad-hidden",[(()=>{const x={name:"x"};Object.defineProperty(x,"required",{value:true});return x;})()]]
 ]) assert.throws(()=>registerCalculation(registry,{...definition,id,inputs}));
});
test("direct registry registration rejects schema getters without executing them",()=>{
 const registry=createCalculationRegistry(); let executed=false;
 const schema={name:"x",type:"number"};
 Object.defineProperty(schema,"min",{enumerable:true,get(){executed=true;return 0;}});
 assert.throws(()=>registerCalculation(registry,{...definition,id:"ring.test.registry-getter",inputs:[schema]}));
 assert.equal(executed,false);
});
test("direct registry registration accepts valid schema records",()=>{
 const registry=createCalculationRegistry();
 const added=registerCalculation(registry,{...definition,id:"ring.test.registry-valid",inputs:[
  {name:"amount",type:"number",required:true,integer:true,min:1,max:10},
  {name:"unit",type:"string",required:false,enum:["tex","dtex"]}
 ]});
 assert.equal(added.inputs.length,2);
});


test("direct registry execution enforces type, range, enum and unknown-input validation",()=>{
 const registry=createCalculationRegistry();
 registerCalculation(registry,{...definition,id:"ring.test.direct-validated",inputs:[
  {name:"count",type:"number",integer:true,min:1,max:10},
  {name:"unit",type:"string",enum:["tex","dtex"]}
 ],calculate:({count})=>count});
 assert.equal(runRegisteredCalculation(registry,"ring.test.direct-validated",{count:4,unit:"tex"}).value,4);
 for (const values of [
  {count:1.5,unit:"tex"},{count:11,unit:"tex"},{count:4,unit:"kg"},
  {count:4,unit:"tex",unexpected:true},{count:NaN,unit:"tex"},{count:"4",unit:"tex"}
 ]) assert.throws(()=>runRegisteredCalculation(registry,"ring.test.direct-validated",values));
});
test("direct registry execution rejects unsafe containers and accessors without invoking getters",()=>{
 const registry=createCalculationRegistry();
 registerCalculation(registry,{...definition,id:"ring.test.direct-safe",inputs:[{name:"speed",type:"number"}],calculate:({speed})=>speed});
 const inherited=Object.create({speed:100});
 assert.throws(()=>runRegisteredCalculation(registry,"ring.test.direct-safe",inherited),/plain object/);
 const accessor={}; let executed=false;
 Object.defineProperty(accessor,"speed",{enumerable:true,get(){executed=true;return 100;}});
 assert.throws(()=>runRegisteredCalculation(registry,"ring.test.direct-safe",accessor),/data properties/);
 assert.equal(executed,false);
 const symbol={speed:100}; symbol[Symbol("hidden")]=1;
 assert.throws(()=>runRegisteredCalculation(registry,"ring.test.direct-safe",symbol),/keys must be strings/);
});
test("direct registry execution passes a validated snapshot to calculation code",()=>{
 const registry=createCalculationRegistry(); let observed;
 registerCalculation(registry,{...definition,id:"ring.test.direct-snapshot",inputs:[{name:"speed",type:"number"}],calculate:({speed})=>{observed=speed;return speed;}});
 const values={speed:25};
 assert.equal(runRegisteredCalculation(registry,"ring.test.direct-snapshot",values).value,25);
 values.speed=99;
 assert.equal(observed,25);
});


test("registration rejects calculation-definition getters without executing them", () => {
 const registry=createCalculationRegistry(); let executed=false;
 const unsafe={...definition,id:"ring.test.definition-getter"};
 Object.defineProperty(unsafe,"label",{enumerable:true,get(){executed=true;return "unsafe";}});
 assert.throws(()=>registerCalculation(registry,unsafe),/data properties/);
 assert.equal(executed,false);
});

test("registration rejects unknown, hidden and symbol definition properties", () => {
 const registry=createCalculationRegistry();
 const hidden={...definition,id:"ring.test.definition-hidden"};
 Object.defineProperty(hidden,"privateFlag",{value:true});
 const symbol={...definition,id:"ring.test.definition-symbol"}; symbol[Symbol("metadata")]="hidden";
 const unknown={...definition,id:"ring.test.definition-unknown",unexpected:true};
 for(const item of [hidden,symbol,unknown]) assert.throws(()=>registerCalculation(registry,item));
});

test("registration rejects class-based definition records", () => {
 const registry=createCalculationRegistry();
 class Definition { constructor(){Object.assign(this,definition,{id:"ring.test.class-definition"});} }
 assert.throws(()=>registerCalculation(registry,new Definition()),/plain object/);
});

test("registration rejects sparse, accessor-backed and extended schema arrays", () => {
 const registry=createCalculationRegistry();
 const sparse=[]; sparse.length=1;
 const accessor=[]; Object.defineProperty(accessor,"0",{enumerable:true,get(){throw new Error("schema getter executed");}}); accessor.length=1;
 const extended=[{name:"x"}]; extended.extra=true;
 for(const [id,inputs] of [
  ["ring.test.sparse-inputs",sparse],
  ["ring.test.accessor-inputs",accessor],
  ["ring.test.extended-inputs",extended]
 ]) assert.throws(()=>registerCalculation(registry,{...definition,id,inputs}));
});

test("registration snapshots assumptions and rejects unsafe assumptions arrays", () => {
 const registry=createCalculationRegistry();
 const assumptions=["validated input"];
 const entry=registerCalculation(registry,{...definition,id:"ring.test.assumption-snapshot",assumptions});
 assumptions[0]="changed";
 assumptions.push("injected");
 assert.deepEqual(entry.assumptions,["validated input"]);
 const sparse=[]; sparse.length=1;
 assert.throws(()=>registerCalculation(registry,{...definition,id:"ring.test.sparse-assumptions",assumptions:sparse}));
});


test("direct registry results and trace metadata are deeply immutable snapshots", () => {
 const registry=createCalculationRegistry();
 registerCalculation(registry,definition);
 const supplied={speed:120,factor:3};
 const result=runRegisteredCalculation(registry,definition.id,supplied);
 supplied.speed=999;
 assert.equal(result.value,360);
 assert.equal(result.inputs.speed,120);
 assert.ok(Object.isFrozen(result));
 assert.ok(Object.isFrozen(result.inputs));
 assert.ok(Object.isFrozen(result.assumptions));
 assert.throws(()=>{result.value=1;},TypeError);
 assert.throws(()=>{result.inputs.speed=1;},TypeError);
 assert.throws(()=>result.assumptions.push("tampered"),TypeError);
});

test("direct registry rejects non-finite and non-numeric calculation outputs", () => {
 const registry=createCalculationRegistry();
 for (const [id,calculate] of [
  ["ring.test.nan-output",()=>NaN],
  ["ring.test.infinity-output",()=>Infinity],
  ["ring.test.string-output",()=>"120"],
  ["ring.test.object-output",()=>({value:120})]
 ]) {
  registerCalculation(registry,{...definition,id,calculate});
  assert.throws(()=>runRegisteredCalculation(registry,id,{speed:1,factor:1}),/non-finite numeric result/);
 }
});


test("provenance metadata is validated, snapshotted and returned in results", () => {
 const registry=createCalculationRegistry();
 const provenance={sourceType:"manual",reference:"Technical handbook chapter 4",revision:"rev-2",accessedAt:"2026-11-26",notes:"Verified fixture"};
 const entry=registerCalculation(registry,{...definition,id:"ring.test.provenance",provenance});
 provenance.notes="tampered";
 assert.equal(entry.provenance.notes,"Verified fixture");
 assert.ok(Object.isFrozen(entry.provenance));
 const result=runRegisteredCalculation(registry,entry.id,{speed:2,factor:5});
 assert.deepEqual(result.provenance,entry.provenance);
 assert.ok(Object.isFrozen(result));
 assert.ok(Object.isFrozen(result.provenance));
});

test("provenance accepts null and rejects malformed records", () => {
 const registry=createCalculationRegistry();
 assert.equal(registerCalculation(registry,{...definition,id:"ring.test.provenance-null",provenance:null}).provenance,null);
 for(const provenance of [
  {reference:"ref",unexpected:true},
  {sourceType:""},
  {revision:2},
  (()=>{const p={reference:"ref"};Object.defineProperty(p,"notes",{enumerable:true,get(){throw Error("getter");}});return p;})(),
  Object.assign(Object.create({notes:"inherited"}),{reference:"ref"})
 ]) assert.throws(()=>registerCalculation(registry,{...definition,id:"ring.test.provenance-invalid-"+Math.random(),provenance}));
});


test("registry result exposes immutable identity fields",()=>{
 const registry=createCalculationRegistry(); registerCalculation(registry,definition);
 const result=runRegisteredCalculation(registry,definition.id,{speed:4,factor:2});
 assert.deepEqual(result.identity,{id:definition.id,domain:"ring-spinning",version:"1.0.0",formula:"speed × factor",outputUnit:"rpm"});
 assert.ok(Object.isFrozen(result.identity));
});


test("registry handle is opaque and cannot be mutated or treated as a Map",()=>{
 const registry=createCalculationRegistry();
 assert.ok(Object.isFrozen(registry));
 assert.equal(Object.getPrototypeOf(registry),null);
 assert.equal(registry instanceof Map,false);
 assert.equal(Reflect.ownKeys(registry).length,0);
 assert.equal(typeof registry.set,"undefined");
 assert.equal(typeof registry.clear,"undefined");
 assert.throws(()=>registerCalculation(new Map(),definition),/handle is invalid/);
});

test("registry inspection never exposes calculation executors",()=>{
 const registry=createCalculationRegistry();
 const added=registerCalculation(registry,definition);
 assert.equal(Object.hasOwn(added,"calculate"),false);
 assert.equal(Object.hasOwn(getCalculation(registry,definition.id),"calculate"),false);
 assert.equal(Object.hasOwn(listCalculations(registry)[0],"calculate"),false);
 assert.ok(Object.isFrozen(added));
});


test("registry lookup and execution require primitive nonblank calculation IDs without coercion", () => {
 const registry=createCalculationRegistry();
 registerCalculation(registry,definition);
 let coerced=false;
 const hostileId={toString(){coerced=true;throw new Error("ID coercion executed");}};
 for(const operation of [
  ()=>getCalculation(registry,hostileId),
  ()=>hasCalculation(registry,hostileId),
  ()=>runRegisteredCalculation(registry,hostileId,{speed:1,factor:1})
 ]) assert.throws(operation,/Calculation id must/);
 assert.equal(coerced,false);
 for(const invalid of ["", "   ", 7, null, undefined, Symbol("id")]) {
  assert.throws(()=>getCalculation(registry,invalid),/Calculation id must/);
  assert.throws(()=>hasCalculation(registry,invalid),/Calculation id must/);
  assert.throws(()=>runRegisteredCalculation(registry,invalid,{speed:1,factor:1}),/Calculation id must/);
 }
 assert.equal(getCalculation(registry,definition.id).id,definition.id);
 assert.equal(hasCalculation(registry,definition.id),true);
 assert.equal(hasCalculation(registry,"ring.test.missing"),false);
});


test("registration accepts only canonical lowercase segmented calculation IDs", () => {
 const registry=createCalculationRegistry();
 for(const id of [
  "Ring.test.uppercase",
  "ring..double-dot",
  "ring.-leading-separator",
  "ring.trailing-",
  " ring.test.space",
  "ring/test/slash",
  "ring_test_underscore",
  "ring.test\ncontrol"
 ]) assert.throws(()=>registerCalculation(registry,{...definition,id}),/lowercase/);
 for(const id of ["ring.valid","ring.roving.count-to-tex","ring.v2.metric-alpha"]) {
  const added=registerCalculation(registry,{...definition,id});
  assert.equal(added.id,id);
 }
});


test("optional input snapshots do not inherit Object prototype properties", () => {
 const registry=createCalculationRegistry();
 let observed;
 registerCalculation(registry,{
  ...definition,
  id:"ring.test.prototype-safe-inputs",
  inputs:[
   {name:"toString",type:"string",required:false},
   {name:"constructor",type:"string",required:false},
   {name:"__proto__",type:"string",required:false}
  ],
  calculate(values){
   observed={prototype:Object.getPrototypeOf(values),toString:values.toString,constructor:values.constructor,protoValue:values.__proto__};
   return values.toString===undefined&&values.constructor===undefined&&values.__proto__===undefined?1:0;
  }
 });
 const result=runRegisteredCalculation(registry,"ring.test.prototype-safe-inputs",{});
 assert.equal(result.value,1);
 assert.equal(observed.prototype,null);
 assert.equal(observed.toString,undefined);
 assert.equal(observed.constructor,undefined);
 assert.equal(observed.protoValue,undefined);
 const supplied=Object.create(null);
 Object.defineProperty(supplied,"__proto__",{value:"plain-text",enumerable:true});
 const second=runRegisteredCalculation(registry,"ring.test.prototype-safe-inputs",supplied);
 assert.equal(second.value,0);
 assert.equal(observed.protoValue,"plain-text");
});


test("executor receives one frozen isolated snapshot and trace preserves special own keys", () => {
 const registry=createCalculationRegistry();
 let observed;
 registerCalculation(registry,{
  ...definition,
  id:"ring.test.executor-snapshot",
  inputs:[{name:"__proto__",type:"string",required:false}],
  calculate(values){
   observed=values;
   assert.equal(Object.getPrototypeOf(values),null);
   assert.equal(Object.isFrozen(values),true);
   assert.deepEqual(Reflect.ownKeys(values),["__proto__"]);
   assert.throws(()=>{values.__proto__="changed";},TypeError);
   return values.__proto__==="trace-value"?1:0;
  }
 });
 const input=Object.create(null);
 Object.defineProperty(input,"__proto__",{value:"trace-value",enumerable:true});
 const result=runRegisteredCalculation(registry,"ring.test.executor-snapshot",input);
 assert.equal(result.value,1);
 assert.equal(observed.__proto__,"trace-value");
 assert.equal(Object.getPrototypeOf(result.inputs),null);
 assert.equal(Object.hasOwn(result.inputs,"__proto__"),true);
 assert.equal(result.inputs.__proto__,"trace-value");
 assert.equal(Object.isFrozen(result.inputs),true);
 assert.equal(result.inputs.toString,undefined);
});


test("direct registry inventory is a frozen detached metadata snapshot", () => {
 const registry=createCalculationRegistry();
 registerCalculation(registry,{...definition,id:"ring.test.inventory-one"});
 const first=listCalculations(registry);
 assert.ok(Object.isFrozen(first));
 assert.ok(Object.isFrozen(first[0]));
 assert.equal(first[0].id,"ring.test.inventory-one");
 assert.throws(()=>first.push({id:"ring.fake"}),TypeError);
 assert.throws(()=>{first[0].id="ring.changed";},TypeError);
 registerCalculation(registry,{...definition,id:"ring.test.inventory-two"});
 assert.equal(first.length,1);
 assert.equal(listCalculations(registry).length,2);
 assert.equal(getCalculation(registry,"ring.test.inventory-one").id,"ring.test.inventory-one");
});


test("batch registration rolls back every partial addition on invalid later definition", () => {
 const registry=createCalculationRegistry();
 const original=registerCalculation(registry,{...definition,id:"ring.test.batch-original"});
 const before=listCalculations(registry);
 assert.throws(()=>registerCalculations(registry,[
  {...definition,id:"ring.test.batch-first"},
  {...definition,id:"Ring.test.batch-invalid"}
 ]),/lowercase/);
 assert.deepEqual(listCalculations(registry),before);
 assert.equal(hasCalculation(registry,"ring.test.batch-original"),true);
 assert.equal(hasCalculation(registry,"ring.test.batch-first"),false);
 assert.equal(getCalculation(registry,original.id).id,original.id);
});

test("batch registration rolls back duplicate conflicts and preserves preexisting entries", () => {
 const registry=createCalculationRegistry();
 registerCalculation(registry,{...definition,id:"ring.test.batch-existing"});
 const before=listCalculations(registry);
 assert.throws(()=>registerCalculations(registry,[
  {...definition,id:"ring.test.batch-added"},
  {...definition,id:"ring.test.batch-existing"}
 ]),/Duplicate calculation id/);
 assert.deepEqual(listCalculations(registry),before);
 assert.equal(hasCalculation(registry,"ring.test.batch-added"),false);
 assert.equal(hasCalculation(registry,"ring.test.batch-existing"),true);
});

test("successful batch registration returns a frozen ordered metadata snapshot", () => {
 const registry=createCalculationRegistry();
 const added=registerCalculations(registry,[
  {...definition,id:"ring.test.batch-one"},
  {...definition,id:"ring.test.batch-two"}
 ]);
 assert.ok(Object.isFrozen(added));
 assert.equal(added.length,2);
 assert.deepEqual(added.map(item=>item.id),["ring.test.batch-one","ring.test.batch-two"]);
 for(const item of added){
  assert.ok(Object.isFrozen(item));
  assert.equal(Object.hasOwn(item,"calculate"),false);
  assert.throws(()=>{item.id="ring.changed";},TypeError);
 }
 assert.equal(listCalculations(registry).length,2);
});


test("input schema names reject surrounding whitespace without normalization",()=>{
 const registry=createCalculationRegistry();
 for(const [id,name] of [
  ["ring.test.input-leading-space"," speed"],
  ["ring.test.input-trailing-space","speed "],
  ["ring.test.input-both-space"," speed "],
  ["ring.test.input-tab","speed\t"]
 ]){
  assert.throws(
   ()=>registerCalculation(registry,{...definition,id,inputs:[{name}]}),
   /without surrounding whitespace/
  );
  assert.equal(hasCalculation(registry,id),false);
 }
 const exact=registerCalculation(registry,{
  ...definition,
  id:"ring.test.input-exact-name",
  inputs:[{name:"speed"}]
 });
 assert.equal(exact.inputs[0].name,"speed");
});
