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
