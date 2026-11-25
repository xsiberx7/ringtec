import {test} from "node:test";
import assert from "node:assert/strict";
import {registerCalculation, getCalculation, listCalculations, runRegisteredCalculation} from "../src/core/calculation-registry.mjs";

test("registry registers and executes versioned calculations with immutable input/output envelopes",()=>{
  registerCalculation({id:"test-ring-demo",version:"1.0.0",title:"Ring scenario demo",tags:["ring"],inputs:[{name:"tex",unit:"tex",min:0}],assumptions:["Demo only"],execute:({tex})=>({kgPerKm:tex})});
  const result=runRegisteredCalculation("test-ring-demo","1.0.0",{tex:20});
  assert.equal(result.outputs.kgPerKm,20);
  assert.equal(result.status,"educational_scenario");
  assert.ok(Object.isFrozen(result.outputs));
  assert.equal(listCalculations({tag:"ring"}).length,1);
  assert.equal(getCalculation("test-ring-demo","1.0.0").version,"1.0.0");
});
test("registry rejects duplicate versions, missing inputs, and invalid numbers",()=>{
  assert.throws(()=>registerCalculation({id:"test-ring-demo",version:"1.0.0",title:"Duplicate",inputs:[],execute:()=>({})}),/already registered/);
  assert.throws(()=>runRegisteredCalculation("test-ring-demo","1.0.0",{}),/Missing inputs/);
  assert.throws(()=>runRegisteredCalculation("test-ring-demo","1.0.0",{tex:Infinity}),/finite number/);
  assert.throws(()=>runRegisteredCalculation("test-ring-demo","1.0.0",{tex:-1}),/below minimum/);
});
