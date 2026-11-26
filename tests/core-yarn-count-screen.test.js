import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRieterRingCalculationEngine } from "../src/core/rieter-ring-calculation-engine.js";
import { calculateCoreYarnFromFinalCount, calculateCoreYarnFromComponents } from "../src/ui/core-yarn-count-screen.js";
import { PERMANENT_CALCULATION_MODULES } from "../src/app/module-catalog.js";

test("core-yarn count screen decomposes final count into mass-balanced components", () => {
 const r=calculateCoreYarnFromFinalCount(createRieterRingCalculationEngine(),{totalCount:"50",countUnit:"Nm",elastanePercent:"4",componentUnit:"Tex"});
 assert.ok(Math.abs(r.result.totalYarnTex-20)<1e-12); assert.ok(Math.abs(r.result.sheathTex-19.2)<1e-12); assert.ok(Math.abs(r.result.elastaneTex-.8)<1e-12);
 assert.equal(r.traces[0].calculationId,"ring.count.to-tex"); assert.ok(r.traces.length>=3); assert.ok(r.traces.every(t=>t.formula && t.version));
});
test("core-yarn count screen reconstructs final count from mixed-unit components",()=>{
 const r=calculateCoreYarnFromComponents(createRieterRingCalculationEngine(),{sheathValue:"19,2",sheathUnit:"Tex",undraftedElastaneValue:"32",undraftedElastaneUnit:"dTex",elastaneDraftRatio:"4",outputUnit:"Nm"});
 assert.ok(Math.abs(r.result.totalYarnTex-20)<1e-12); assert.ok(Math.abs(r.result.finalElastaneTex-.8)<1e-12); assert.ok(Math.abs(r.result.totalYarnCount-50)<1e-12);
 assert.equal(r.traces[0].calculationId,"ring.count.to-tex"); assert.ok(r.traces.some(t=>t.calculationId==="ring.core-yarn.final-elastane-from-draft")); assert.ok(r.traces.some(t=>t.calculationId==="ring.core-yarn.total-tex-from-components"));
});
test("core-yarn count screen validates numeric values, units and elastane draft",()=>{
 const e=createRieterRingCalculationEngine();
 assert.throws(()=>calculateCoreYarnFromFinalCount(e,{totalCount:"0",countUnit:"Nm",elastanePercent:"4",componentUnit:"Tex"}));
 assert.throws(()=>calculateCoreYarnFromFinalCount(e,{totalCount:"50",countUnit:"Nm",elastanePercent:"101",componentUnit:"Tex"}));
 assert.throws(()=>calculateCoreYarnFromComponents(e,{sheathValue:"19",sheathUnit:"Tex",undraftedElastaneValue:"32",undraftedElastaneUnit:"dTex",elastaneDraftRatio:"1",outputUnit:"Nm"}));
 assert.throws(()=>calculateCoreYarnFromComponents(e,{sheathValue:"19",sheathUnit:"rotor",undraftedElastaneValue:"32",undraftedElastaneUnit:"dTex",elastaneDraftRatio:"4",outputUnit:"Nm"}));
});
test("core-yarn count screen is permanently catalogued and routed",async()=>{
 assert.ok(PERMANENT_CALCULATION_MODULES.some(x=>x.id==="core-yarn-count"));
 const main=await readFile(new URL("../src/main.js",import.meta.url),"utf8");
 const ui=await readFile(new URL("../src/ui/core-yarn-count-screen.js",import.meta.url),"utf8");
 assert.match(main,/renderCoreYarnCountScreen/); assert.match(main,/b\.dataset\.panel==="core-yarn-count"/);
 assert.match(ui,/renderCalculationTraceList/); assert.match(ui,/ring\.core-yarn\.count-workflow/);
});

import { calculateCoreYarnProcessBalance } from "../src/ui/core-yarn-count-screen.js";

test("combined roving, elastane and ring process closes component mass flows", () => {
  const result = calculateCoreYarnProcessBalance(createRieterRingCalculationEngine(), {
    rovingTex: "95", sheathTex: "19", undraftedElastaneTex: "4",
    rovingTotalDraft: "5", elastaneDraftRatio: "4",
    deliverySpeedMMin: "20", spindleCount: "1000"
  });
  const r = result.result;
  assert.equal(r.rovingFeedSpeedMMin, 4);
  assert.equal(r.elastaneFeedSpeedMMin, 5);
  assert.equal(r.finalElastaneTex, 1);
  assert.ok(Math.abs(r.rovingInputKgPerHour-r.sheathOutputKgPerHour)<1e-12);
  assert.ok(Math.abs(r.elastaneInputKgPerHour-r.elastaneOutputKgPerHour)<1e-12);
  assert.ok(Math.abs(r.totalComponentOutputKgPerHour-r.independentTheoreticalKgPerHour)<1e-12);
  assert.ok(Math.abs(r.componentSumDifferenceKgPerHour)<1e-12);
  assert.equal(result.traces.length,10);
  assert.ok(Object.isFrozen(result));
  assert.ok(Object.isFrozen(result.result));
  assert.ok(Object.isFrozen(result.traces));
});

test("combined process balance exposes differences for inconsistent roving draft", () => {
  const r = calculateCoreYarnProcessBalance(createRieterRingCalculationEngine(), {
    rovingTex: "100", sheathTex: "19", undraftedElastaneTex: "4",
    rovingTotalDraft: "5", elastaneDraftRatio: "4",
    deliverySpeedMMin: "20", spindleCount: "1000"
  }).result;
  assert.ok(r.rovingMassDifferenceKgPerHour > 0);
  assert.ok(Math.abs(r.elastaneMassDifferenceKgPerHour)<1e-12);
});

test("combined process balance rejects invalid physical inputs", () => {
  const input = {rovingTex:"95",sheathTex:"19",undraftedElastaneTex:"4",rovingTotalDraft:"5",elastaneDraftRatio:"4",deliverySpeedMMin:"20",spindleCount:"1000"};
  for (const patch of [{rovingTotalDraft:"1"},{elastaneDraftRatio:"1"},{spindleCount:"2.5"},{deliverySpeedMMin:"0"}]) {
    assert.throws(() => calculateCoreYarnProcessBalance(createRieterRingCalculationEngine(), {...input,...patch}));
  }
});

test("combined core process balance is integrated into the existing permanent screen", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../src/ui/core-yarn-count-screen.js", import.meta.url), "utf8");
  assert.match(source, /core-process-balance-form/);
  assert.match(source, /renderCalculationTraceList\(calculation\.traces\)/);
});

import { calculateCoreYarnReverseDesign } from "../src/ui/core-yarn-count-screen.js";

test("reverse core-yarn design reconstructs target tex and closes production", () => {
  const calculation = calculateCoreYarnReverseDesign(createRieterRingCalculationEngine(), {
    targetTotalTex: "20", finalElastanePercent: "5", undraftedElastaneTex: "4",
    rovingTotalDraft: "5", deliverySpeedMMin: "20", spindleCount: "1000"
  });
  const r = calculation.result;
  assert.equal(r.sheathTex, 19);
  assert.equal(r.finalElastaneTex, 1);
  assert.equal(r.requiredRovingTex, 95);
  assert.equal(r.elastaneDraftRatio, 4);
  assert.equal(r.rovingFeedSpeedMMin, 4);
  assert.equal(r.elastaneFeedSpeedMMin, 5);
  assert.ok(Math.abs(r.reconstructedTotalTex - 20) < 1e-12);
  assert.ok(Math.abs(r.totalTexDifference) < 1e-12);
  assert.ok(Math.abs(r.componentProductionKgPerHour - r.independentProductionKgPerHour) < 1e-12);
  assert.ok(Math.abs(r.productionDifferenceKgPerHour) < 1e-12);
  assert.equal(calculation.traces.length, 7);
});

test("reverse core-yarn design rejects invalid composition and ratios", () => {
  const engine = createRieterRingCalculationEngine();
  const input = {targetTotalTex:"20",finalElastanePercent:"5",undraftedElastaneTex:"4",rovingTotalDraft:"5",deliverySpeedMMin:"20",spindleCount:"1000"};
  for (const patch of [{finalElastanePercent:"100"},{undraftedElastaneTex:"0"},{rovingTotalDraft:"1"},{spindleCount:"2.5"},{deliverySpeedMMin:"0"},{finalElastanePercent:"30"}]) {
    assert.throws(() => calculateCoreYarnReverseDesign(engine, {...input,...patch}));
  }
});

test("reverse design is integrated into the existing core-yarn screen", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../src/ui/core-yarn-count-screen.js", import.meta.url), "utf8");
  assert.match(source, /core-reverse-design-form/);
  assert.match(source, /calculateCoreYarnReverseDesign/);
});
