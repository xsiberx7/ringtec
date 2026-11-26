import test from "node:test";
import assert from "node:assert/strict";
import {
  describeCalculationCatalogue,
  createCalculationCatalogueHistoryRecord,
  auditCalculationCatalogueHistoryContinuity
} from "../src/core/calculation-module-assembly.js";

function catalogue(label, version="1.0.0") {
  return describeCalculationCatalogue([{
    name:"ring-core",
    definitions:[{
      id:"ring.history.fixture",
      label,
      domain:"ring-spinning",
      inputs:[{name:"tex",type:"number",required:true,min:0}],
      outputUnit:"tex",
      formula:"tex",
      version,
      source:null,
      assumptions:[],
      calculate:({tex})=>tex
    }]
  }]);
}

function record(before, after) {
  return createCalculationCatalogueHistoryRecord(before, after);
}

test("history continuity audit accepts a connected catalogue sequence",()=>{
  const a=catalogue("Fixture");
  const b=catalogue("Fixture v2","1.0.1");
  const c=catalogue("Fixture v3","1.0.2");
  const result=auditCalculationCatalogueHistoryContinuity([record(a,b),record(b,c)]);
  assert.equal(result.valid,true);
  assert.equal(result.recordCount,2);
  assert.equal(result.checkedTransitions,1);
  assert.equal(result.issueCount,0);
  assert.ok(Object.isFrozen(result));
  assert.ok(Object.isFrozen(result.issues));
});

test("history continuity audit reports a broken catalogue transition",()=>{
  const a=catalogue("Fixture");
  const b=catalogue("Fixture v2","1.0.1");
  const disconnected=catalogue("Unrelated baseline");
  const c=catalogue("Fixture v3","1.0.2");
  const result=auditCalculationCatalogueHistoryContinuity([record(a,b),record(disconnected,c)]);
  assert.equal(result.valid,false);
  assert.equal(result.issueCount,1);
  assert.deepEqual(result.issues[0],{index:1,reason:"catalogue-transition-discontinuity"});
});

test("history continuity audit reports invalid records without throwing",()=>{
  const result=auditCalculationCatalogueHistoryContinuity([{}]);
  assert.equal(result.valid,false);
  assert.equal(result.issueCount,1);
  assert.equal(result.issues[0].reason,"invalid-record");
});

test("history continuity audit rejects accessor-backed record arrays without invoking getters",()=>{
  let invoked=false;
  const records=[];
  Object.defineProperty(records,"0",{enumerable:true,get(){invoked=true;return {};}});
  Object.defineProperty(records,"length",{value:1});
  assert.throws(()=>auditCalculationCatalogueHistoryContinuity(records),/data properties/);
  assert.equal(invoked,false);
});
