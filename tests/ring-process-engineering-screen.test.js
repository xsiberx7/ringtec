import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRieterRingCalculationEngine } from "../src/core/rieter-ring-calculation-engine.js";
import { calculateRingProcessChain } from "../src/ui/ring-process-engineering-screen.js";
import { PERMANENT_CALCULATION_MODULES } from "../src/app/module-catalog.js";

const input={yarnTex:"20",spindleRpm:"16000",twistTpm:"800",activeSpindleCount:"1000",efficiencyPercent:"90",wastePercent:"2",durationHours:"8"};
test("ring process chain connects spindle, twist, delivery and production",()=>{
 const r=calculateRingProcessChain(createRieterRingCalculationEngine(),input);
 assert.equal(r.result.deliverySpeedMMin,20);
 assert.equal(r.result.theoreticalKgPerHour,24);
 assert.ok(Math.abs(r.result.saleableKgPerHour-21.168)<1e-10);
 assert.ok(Math.abs(r.result.totalNetKg-169.344)<1e-9);
 assert.ok(r.result.consistencyRelativePercent<1e-10);
 assert.ok(r.traces.length>=7);
});
test("ring process chain validates physical inputs and scenario percentages",()=>{
 const e=createRieterRingCalculationEngine();
 for(const patch of [{spindleRpm:"0"},{twistTpm:"0"},{yarnTex:"-2"},{activeSpindleCount:"1.5"},{efficiencyPercent:"101"},{wastePercent:"100"},{durationHours:"0"}]) assert.throws(()=>calculateRingProcessChain(e,{...input,...patch}));
});
test("ring process engineering is a permanent routed module",async()=>{
 assert.ok(PERMANENT_CALCULATION_MODULES.some(m=>m.id==="ring-process-engineering"));
 const main=await readFile(new URL("../src/main.js",import.meta.url),"utf8");
 const ui=await readFile(new URL("../src/ui/ring-process-engineering-screen.js",import.meta.url),"utf8");
 assert.match(main,/renderRingProcessEngineeringScreen/);
 assert.match(main,/b\.dataset\.panel==="ring-process-engineering"/);
 assert.match(ui,/renderCalculationTraceList/);
});
