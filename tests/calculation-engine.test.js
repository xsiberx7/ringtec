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
