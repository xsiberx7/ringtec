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
