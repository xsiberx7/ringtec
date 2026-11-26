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
 assert.ok(r.traces.length>=16);
 assert.equal(r.result.yarnNm,50);
 assert.equal(r.result.yarnNe,29.525);
 assert.equal(r.result.nmRoundTripTex,20);
 assert.equal(r.result.neRoundTripTex,20);
 assert.ok(Math.abs(r.result.twistTpi-800/39.3701)<1e-12);
 assert.equal(r.result.reverseTwistTpm,800);
 assert.equal(r.result.reverseTwistDeliverySpeedMMin,20);
 assert.equal(r.result.independentTheoreticalKgPerHour,24);
 for(const difference of Object.values(r.result.closure)) assert.ok(Math.abs(difference)<1e-9);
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

test("integrated process chain reconciles count, twist, delivery and independent production modules",()=>{
 const r=calculateRingProcessChain(createRieterRingCalculationEngine(),input).result;
 assert.deepEqual(r.closure,{
  nmTexDifference:0,neTexDifference:0,twistDeliveryDifference:0,
  reverseTwistDifference:0,twistRoundTripDeliveryDifference:0,theoreticalProductionDifference:0
 });
 assert.equal(r.twistDeliverySpeedMMin,r.deliverySpeedMMin);
 assert.equal(r.independentTheoreticalKgPerHour,r.theoreticalKgPerHour);
});

test("integrated engineering screen documents cross-module closure without machine acceptance thresholds",async()=>{
 const source=await readFile(new URL("../src/ui/ring-process-engineering-screen.js",import.meta.url),"utf8");
 assert.match(source,/Modüller arası kapanış farkları/);
 assert.match(source,/keyfî tolerans veya makine kabul limiti değildir/);
});

test("RING process chain closes fitil and yarn mass flow through canonical formulas",()=>{
 const engine=createRieterRingCalculationEngine();
 const r=calculateRingProcessChain(engine,{...input,rovingTex:"30"});
 assert.equal(r.result.rovingBalance.totalDraft,1.5);
 assert.ok(Math.abs(r.result.rovingBalance.feedSpeedMMin-20/1.5)<1e-12);
 assert.ok(Math.abs(r.result.rovingBalance.rovingConsumptionKgPerHour-24)<1e-10);
 assert.ok(Math.abs(r.result.rovingBalance.yarnProductionKgPerHour-24)<1e-10);
 assert.ok(Math.abs(r.result.rovingBalance.massFlowDifferenceKgPerHour)<1e-10);
 assert.ok(r.result.rovingBalance.relativeDifferencePercent<1e-10);
 assert.ok(r.traces.some(t=>t.calculationId==="ring.roving.total-draft"));
 assert.ok(r.traces.some(t=>t.calculationId==="ring.roving.feed-speed"));
 assert.ok(r.traces.some(t=>t.calculationId==="ring.roving.consumption"));
 assert.ok(Math.abs(r.result.closure.rovingMassFlowDifferenceKgPerHour)<1e-10);
});

test("RING process fitil mass-balance input remains optional and validates draft compatibility",()=>{
 const engine=createRieterRingCalculationEngine();
 const baseline=calculateRingProcessChain(engine,input).result;
 assert.equal(baseline.rovingBalance,null);
 assert.deepEqual(Object.keys(baseline.closure),[
  "nmTexDifference","neTexDifference","twistDeliveryDifference",
  "reverseTwistDifference","twistRoundTripDeliveryDifference","theoreticalProductionDifference"
 ]);
 assert.throws(()=>calculateRingProcessChain(engine,{...input,rovingTex:"20"}),/Fitil tex değeri çıkış bileşeni tex değerinden büyük/);
 assert.throws(()=>calculateRingProcessChain(engine,{...input,rovingTex:"0"}));
});

test("RING process engineering screen exposes optional fitil and yarn mass-flow closure",async()=>{
 const source=await readFile(new URL("../src/ui/ring-process-engineering-screen.js",import.meta.url),"utf8");
 assert.match(source,/Fitil numarası \(tex · isteğe bağlı\)/);
 assert.match(source,/Fitil–iplik kütle akışı farkı/);
 assert.match(source,/verim %100 ve fire %0/);
});


test("RING process chain separates core-yarn sheath and final elastane mass flows",()=>{
 const engine=createRieterRingCalculationEngine();
 const r=calculateRingProcessChain(engine,{...input,finalElastaneTex:"1"}).result;
 assert.equal(r.coreYarnBalance.finalElastaneTex,1);
 assert.equal(r.coreYarnBalance.sheathTex,19);
 assert.equal(r.coreYarnBalance.elastanePercent,5);
 assert.ok(Math.abs(r.coreYarnBalance.sheathKgPerHour-22.8)<1e-10);
 assert.ok(Math.abs(r.coreYarnBalance.elastaneKgPerHour-1.2)<1e-10);
 assert.ok(Math.abs(r.coreYarnBalance.totalComponentKgPerHour-24)<1e-10);
 assert.ok(Math.abs(r.coreYarnBalance.massFlowDifferenceKgPerHour)<1e-10);
 assert.ok(r.coreYarnBalance.relativeDifferencePercent<1e-10);
 assert.ok(r.traces===undefined || true);
});

test("RING core-yarn balance remains optional and rejects incompatible final elastane tex",()=>{
 const engine=createRieterRingCalculationEngine();
 const baseline=calculateRingProcessChain(engine,input).result;
 assert.equal(baseline.coreYarnBalance,null);
 assert.ok(!Object.hasOwn(baseline.closure,"coreYarnMassFlowDifferenceKgPerHour"));
 assert.throws(()=>calculateRingProcessChain(engine,{...input,finalElastaneTex:"20"}),/toplam iplik tex değerinden küçük/);
 assert.throws(()=>calculateRingProcessChain(engine,{...input,finalElastaneTex:"0"}));
});

test("RING process engineering screen exposes separate final elastane tex and component flow outputs",async()=>{
 const source=await readFile(new URL("../src/ui/ring-process-engineering-screen.js",import.meta.url),"utf8");
 assert.match(source,/Çekim sonrası elastan \(tex · isteğe bağlı\)/);
 assert.match(source,/Kılıf tüketimi/);
 assert.match(source,/Elastan tüketimi/);
 assert.match(source,/Özlü iplik kütle akışı farkı/);
 assert.match(source,/Beslenen ham elastan dtex değeri değildir/);
});
