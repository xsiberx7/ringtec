import test from "node:test";
import assert from "node:assert/strict";
import { createCalculationRegistry, registerCalculation, getCalculation, listCalculations, runRegisteredCalculation } from "../src/core/calculation-registry.js";
const definition = { id:"ring.test.linear", label:"Ring test calculation", domain:"ring-spinning", inputs:[{name:"speed"},{name:"factor"}], outputUnit:"rpm", formula:"speed × factor", version:"1.0.0", source:"Test-only fixture", assumptions:["Deterministic test inputs"], calculate:({speed,factor})=>speed*factor };
test("registry accepts only ring-spinning definitions and preserves metadata",()=>{
 const registry=createCalculationRegistry(); const added=registerCalculation(registry,definition);
 assert.equal(getCalculation(registry,definition.id),added); assert.equal(listCalculations(registry).length,1);
 assert.throws(()=>registerCalculation(registry,{...definition,id:"outside",domain:"weaving"})); assert.throws(()=>registerCalculation(registry,definition));
});
test("registered calculation returns value, unit, source and traceable inputs",()=>{
 const registry=createCalculationRegistry(); registerCalculation(registry,definition);
 assert.deepEqual(runRegisteredCalculation(registry,definition.id,{speed:100,factor:2}),{calculationId:"ring.test.linear",domain:"ring-spinning",value:200,unit:"rpm",formula:"speed × factor",version:"1.0.0",source:"Test-only fixture",assumptions:["Deterministic test inputs"],inputs:{speed:100,factor:2}});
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
