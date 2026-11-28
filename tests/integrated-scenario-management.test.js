import test from "node:test";
import assert from "node:assert/strict";
import {createIntegratedScenarioSnapshot} from "../src/core/integrated-scenario-management.js";
const input={rovingCount:2,rovingUnit:"nm",rovingMassKg:100,fibres:[{name:"Pamuk",percent:60},{name:"Viskon",percent:40}],yarnCount:20,yarnUnit:"ne",elastanePercent:2,lossPercent:1,targetKg:80,referencetubeDiameterMm:35,referenceheightMm:150,referencebottomDiameterMm:70,referencetopDiameterMm:78,referenceNetYarnMassG:100,targettubeDiameterMm:35,targetheightMm:150,targetbottomDiameterMm:70,targettopDiameterMm:78};
const result={packageModel:{calibration:{effectiveDensity:0.42,yarnVolumeCm3:119.04},targetVolumeCm3:238.08,estimatedNetCopMassG:100},scenarios:[
 {type:"elastansız",finalYarnMassKg:98,sheathMassKg:98,elastaneMassKg:0,yarnLengthKm:4900,netCopMassG:100,copCountAvailable:980,requiredCopCount:800,targetDifferenceKg:18,targetCanBeMet:true,totalDraftRatio:2.5},
 {type:"elastanlı",finalYarnMassKg:100,sheathMassKg:98,elastaneMassKg:2,yarnLengthKm:5000,netCopMassG:100,copCountAvailable:1000,requiredCopCount:800,targetDifferenceKg:20,targetCanBeMet:true,totalDraftRatio:2.55}
]};
const manualResult={...result,packageModel:null};
test("snapshot retains inputs, blend, both scenarios and measured geometry",()=>{
 const snapshot=createIntegratedScenarioSnapshot({name:"Deneme A",input,result});
 assert.equal(snapshot.name,"Deneme A");
 assert.deepEqual(snapshot.inputs.fibreMix,[{name:"Pamuk",percent:60},{name:"Viskon",percent:40}]);
 assert.equal(snapshot.results.elastaneFree.finalYarnMassKg,98);
 assert.equal(snapshot.results.elastaneIncluded.finalYarnMassKg,100);
 assert.equal(snapshot.results.elastaneIncluded.elastaneMassKg,2);
 assert.equal(snapshot.packageModel.effectiveDensity,0.42);
 assert.deepEqual(snapshot.packageModel.referenceGeometry,{tubeDiameterMm:35,heightMm:150,bottomDiameterMm:70,topDiameterMm:78});
 assert.deepEqual(snapshot.packageModel.targetGeometry,{tubeDiameterMm:35,heightMm:150,bottomDiameterMm:70,topDiameterMm:78});
 assert.ok(Object.isFrozen(snapshot)&&Object.isFrozen(snapshot.inputs)&&Object.isFrozen(snapshot.results.elastaneFree)&&Object.isFrozen(snapshot.inputs.fibreMix)&&Object.isFrozen(snapshot.packageModel.referenceGeometry));
});
test("manual package-mass snapshots remain supported",()=>{
 const snapshot=createIntegratedScenarioSnapshot({name:"Manuel",input:{...input,referencetubeDiameterMm:"",referenceheightMm:"",referencebottomDiameterMm:"",referencetopDiameterMm:"",referenceNetYarnMassG:"",targettubeDiameterMm:"",targetheightMm:"",targetbottomDiameterMm:"",targettopDiameterMm:""},result:manualResult});
 assert.equal(snapshot.packageModel,null);
});
test("scenario name is required and limited",()=>{
 assert.throws(()=>createIntegratedScenarioSnapshot({name:" ",input,result}),/adı girilmelidir/);
 assert.throws(()=>createIntegratedScenarioSnapshot({name:"x".repeat(49),input,result}),/48 karakter/);
});
test("incomplete calculation output is rejected",()=>{
 assert.throws(()=>createIntegratedScenarioSnapshot({name:"A",input,result:{scenarios:[]}}),/Geçerli bir simülasyon sonucu/);
 assert.throws(()=>createIntegratedScenarioSnapshot({name:"A",input,result:{scenarios:[result.scenarios[0]]}}),/birlikte bulunmalıdır/);
});
test("required numeric inputs and fibre composition are checked",()=>{
 assert.throws(()=>createIntegratedScenarioSnapshot({name:"A",input:{...input,yarnCount:0},result}),/Nihai iplik numarası/);
 assert.throws(()=>createIntegratedScenarioSnapshot({name:"A",input:{...input,fibres:[]},result}),/elyaf karışımı/);
 assert.throws(()=>createIntegratedScenarioSnapshot({name:"A",input:{...input,fibres:[{name:"Pamuk",percent:70}]},result}),/toplamı %100/);
 assert.throws(()=>createIntegratedScenarioSnapshot({name:"A",input:{...input,elastanePercent:101},result}),/0 ile 100/);
});
test("partial measured geometry is rejected rather than silently omitted",()=>{
 assert.throws(()=>createIntegratedScenarioSnapshot({name:"A",input:{...input,targettopDiameterMm:""},result}),/geometri ölçülerinin tamamı/);
 assert.throws(()=>createIntegratedScenarioSnapshot({name:"A",input:{...input,referencetubeDiameterMm:""},result}),/geometrileri birlikte/);
});
test("invalid scenario metrics are rejected",()=>{
 const invalid={...result,scenarios:[result.scenarios[0],{...result.scenarios[1],requiredCopCount:1.5}]};
 assert.throws(()=>createIntegratedScenarioSnapshot({name:"A",input,result:invalid}),/tam sayı/);
});
