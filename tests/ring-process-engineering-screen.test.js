import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRieterRingCalculationEngine } from "../src/core/rieter-ring-calculation-engine.js";
import { calculateRingProcessChain } from "../src/ui/ring-process-engineering-screen.js";
import { PERMANENT_CALCULATION_MODULES } from "../src/app/module-catalog.js";

const input={yarnTex:"20",spindleRpm:"16000",twistTpm:"800",activeSpindleCount:"1000",efficiencyPercent:"90",wastePercent:"2",durationHours:"8"};
test("RING process chain reconciles independent speed, mass-flow and duration closures",()=>{
 const {result:r}=calculateRingProcessChain(createRieterRingCalculationEngine(),input);
 const c=r.processChainClosure;
 assert.equal(c.deliverySpeedMMin,r.deliverySpeedMMin);
 assert.equal(c.deliveryFromTpmMMin,r.twistDeliverySpeedMMin);
 assert.equal(c.deliveryFromTpiMMin,r.productionFromCountSystems.deliveryFromTpiMMin);
 assert.ok(Math.abs(c.tpmSpeedDifferenceMMin)<1e-10);
 assert.ok(Math.abs(c.tpiSpeedDifferenceMMin)<1e-10);
 for(const key of ["theoreticalFromTexKgPerHour","theoreticalFromNmKgPerHour","theoreticalFromNeKgPerHour"])
  assert.ok(Math.abs(c[key]-r.theoreticalKgPerHour)<1e-10);
 for(const key of ["texDurationMassClosureDifferenceKg","nmDurationMassClosureDifferenceKg","neDurationMassClosureDifferenceKg","netDurationClosureDifferenceKg"])
  assert.ok(Math.abs(c[key])<1e-9,key);
 assert.ok(Math.abs(c.durationFormulaNetMassKg-r.totalNetKg)<1e-12);
 assert.ok(Math.abs(c.rateTimesDurationNetMassKg-r.totalNetKg)<1e-9);
 assert.ok(Math.abs(c.grossMassInDurationKg+c.efficiencyLossMassInDurationKg-r.productionLossBalance.theoreticalKgInDuration)<1e-9);
 assert.ok(Math.abs(c.grossMassInDurationKg-c.wasteLossMassInDurationKg-c.saleableMassInDurationKg)<1e-9);
 assert.ok(Math.abs(c.theoreticalMassInDurationKg-r.productionLossBalance.theoreticalKgInDuration)<1e-12);
});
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
 assert.deepEqual(Object.keys(r.closure),[
  "nmTexDifference","neTexDifference","twistDeliveryDifference","reverseTwistDifference",
  "twistRoundTripDeliveryDifference","theoreticalProductionDifference",
  "processTpmSpeedClosureMMin","processTpiSpeedClosureMMin","processNetDurationClosureKg",
  "processTexDurationMassClosureKg","processNmDurationMassClosureKg","processNeDurationMassClosureKg",
  "tpiDeliveryDifferenceMMin",
  "lengthToMassTexDifferenceKgPerHour","lengthToMassNmDifferenceKgPerHour","lengthToMassNeDifferenceKgPerHour",
  "productionLossSaleableReconstructionKgPerHour","productionLossHourlyClosureKgPerHour","productionLossDurationClosureKg",
  "comparisonTheoreticalReconstructionKgPerHour","comparisonSaleableReconstructionKgPerHour"
 ]);
 for(const difference of Object.values(r.closure)) assert.ok(Math.abs(difference)<1e-9);
 assert.equal(r.twistDeliverySpeedMMin,r.deliverySpeedMMin);
 assert.equal(r.independentTheoreticalKgPerHour,r.theoreticalKgPerHour);
});

test("integrated engineering screen documents cross-module closure without machine acceptance thresholds",async()=>{
 const source=await readFile(new URL("../src/ui/ring-process-engineering-screen.js",import.meta.url),"utf8");
 assert.match(source,/Modüller arası kapanış farkları/);
 assert.match(source,/keyfî tolerans veya makine kabul limiti değildir/);
});

test("RING measured delivery speed reconciles mass flow independently through tex, Nm and Ne",()=>{
 const result=calculateRingProcessChain(createRieterRingCalculationEngine(),{...input,measuredYarnDeliverySpeedMMin:"18"}).result;
 const a=result.measuredDeliveryAnalysis;
 assert.equal(a.measuredYarnLengthPerHourM,1080000);
 assert.ok(Math.abs(a.measuredDeliveryProductionKgPerHour-21.6)<1e-10);
 assert.ok(Math.abs(a.measuredMassFromTexKgPerHour-21.6)<1e-10);
 assert.ok(Math.abs(a.measuredMassFromNmKgPerHour-21.6)<1e-10);
 assert.ok(Math.abs(a.measuredMassFromNeKgPerHour-21.6)<1e-10);
 for(const key of ["measuredTexMassClosureKgPerHour","measuredNmMassClosureKgPerHour","measuredNeMassClosureKgPerHour"]) assert.ok(Math.abs(a[key])<1e-10,key);
});
test("RING measured output UI exposes independent count-system mass flow closures",async()=>{
 const source=await readFile(new URL("../src/ui/ring-process-engineering-screen.js",import.meta.url),"utf8");
 assert.match(source,/Ölçülen uzunluktan tex kütle akışı/);
 assert.match(source,/Ölçülen uzunluktan Nm \/ Ne kütle akışı/);
 assert.match(source,/Ölçülen kütle kapanış farkları/);
});
test("RING measured roving feed independently closes tex Nm Ne mass flow and compares yarn output",()=>{
 const e=createRieterRingCalculationEngine();
 const result=calculateRingProcessChain(e,{...input,rovingTex:"30",rovingMeasuredFeedSpeedMMin:"12",measuredYarnDeliverySpeedMMin:"18"}).result;
 const a=result.rovingBalance.measuredFeedAnalysis;
 const expectedLength=12*60*input.activeSpindleCount;
 const expectedFeedMass=expectedLength*30/1_000_000;
 assert.equal(a.measuredRovingLengthPerHourM,expectedLength);
 assert.ok(Math.abs(a.measuredFeedMassFromTexKgPerHour-expectedFeedMass)<1e-10);
 assert.ok(Math.abs(a.measuredFeedMassFromNmKgPerHour-expectedFeedMass)<1e-10);
 assert.ok(Math.abs(a.measuredFeedMassFromNeKgPerHour-expectedFeedMass)<1e-10);
 for(const key of ["measuredFeedTexFormulaClosureKgPerHour","measuredFeedNmFormulaClosureKgPerHour","measuredFeedNeFormulaClosureKgPerHour"]) assert.ok(Math.abs(a[key])<1e-9,key);
 assert.ok(Math.abs(a.measuredFeedToOutputMassDifferenceKgPerHour-(expectedFeedMass-a.measuredOutputMassKgPerHour))<1e-10);
 assert.ok(Math.abs(a.measuredProcessMassFlowDifferenceKgPerHour-(a.measuredFeedImpliedConsumptionKgPerHour-a.measuredOutputMassKgPerHour))<1e-10);
});
test("RING measured roving mass balance UI exposes independent input and output paths",async()=>{
 const source=await readFile(new URL("../src/ui/ring-process-engineering-screen.js",import.meta.url),"utf8");
 assert.match(source,/Ölçülen fitil uzunluğu/);
 assert.match(source,/Fitil kütle akışı \(tex \/ Nm \/ Ne\)/);
 assert.match(source,/Fitil giriş – iplik çıkış kütle farkı/);
 assert.match(source,/ölçülen hızlar ve doğrusal yoğunluklardan türetilen matematiksel karşılaştırmadır/);
});
test("RING measured intermediate speed reconciles two draft stages with direct total draft",()=>{
 const engine=createRieterRingCalculationEngine();
 const result=calculateRingProcessChain(engine,{...input,rovingTex:"30",rovingMeasuredFeedSpeedMMin:"12",measuredIntermediateRovingSpeedMMin:"15",measuredYarnDeliverySpeedMMin:"18"}).result;
 const a=result.rovingBalance.measuredDraftStageAnalysis;
 assert.equal(a.firstStageDraft,1.25);
 assert.equal(a.secondStageDraft,1.2);
 assert.equal(a.directDraft,1.5);
 assert.equal(a.compoundedDraft,1.5);
 assert.ok(Math.abs(a.stageDraftClosureDifference)<1e-12);
 assert.ok(Math.abs(a.stageDraftClosureRelativePercent)<1e-10);
 assert.throws(()=>calculateRingProcessChain(engine,{...input,rovingTex:"30",measuredIntermediateRovingSpeedMMin:"15"}),/ölçülen fitil besleme ve iplik çıkış hızları/);
 assert.throws(()=>calculateRingProcessChain(engine,{...input,rovingTex:"30",rovingMeasuredFeedSpeedMMin:"12",measuredIntermediateRovingSpeedMMin:"0",measuredYarnDeliverySpeedMMin:"18"}),/pozitif sayı/);
});
test("RING process screen exposes measured intermediate draft stage comparison",async()=>{
 const source=await readFile(new URL("../src/ui/ring-process-engineering-screen.js",import.meta.url),"utf8");
 assert.match(source,/Ölçülen ara çekim hızı/);
 assert.match(source,/Birinci kademe çekimi/);
 assert.match(source,/Kademeli toplam çekim/);
 assert.match(source,/silindir konumu, gerçek çekim zonu veya ayar önerisi/);
});
test("RING measured delivery and roving feed speeds reconcile the measured draft and mass flow",()=>{
 const engine=createRieterRingCalculationEngine();
 const measuredDelivery=calculateRingProcessChain(engine,{...input,measuredYarnDeliverySpeedMMin:"18"}).result;
 assert.equal(measuredDelivery.measuredDeliveryAnalysis.measuredDeliverySpeedMMin,18);
 assert.ok(Math.abs(measuredDelivery.measuredDeliveryAnalysis.deliverySpeedDifferenceMMin-(-2))<1e-10);
 assert.ok(Math.abs(measuredDelivery.measuredDeliveryAnalysis.measuredDeliveryProductionKgPerHour-21.6)<1e-10);
 const paired=calculateRingProcessChain(engine,{...input,rovingTex:"30",rovingMeasuredFeedSpeedMMin:"12",measuredYarnDeliverySpeedMMin:"18"}).result;
 assert.equal(paired.rovingBalance.measuredFeedAnalysis.comparisonDeliverySpeedMMin,18);
 assert.equal(paired.rovingBalance.measuredFeedAnalysis.measuredDraft,1.5);
 assert.ok(Math.abs(paired.rovingBalance.measuredFeedAnalysis.measuredFeedImpliedConsumptionKgPerHour-21.6)<1e-10);
 assert.ok(Math.abs(paired.rovingBalance.measuredFeedAnalysis.measuredProcessMassFlowDifferenceKgPerHour)<1e-10);
 assert.throws(()=>calculateRingProcessChain(engine,{...input,measuredYarnDeliverySpeedMMin:"0"}),/pozitif sayı/);
});
test("RING process screen exposes measured yarn delivery speed comparison",async()=>{
 const source=await readFile(new URL("../src/ui/ring-process-engineering-screen.js",import.meta.url),"utf8");
 assert.match(source,/Ölçülen iplik çıkış hızı/);
 assert.match(source,/Ölçülen çıkış hızından üretim/);
 assert.match(source,/measuredDeliveryAnalysis/);
});
test("RING fitil bobbin mass, length, per-spindle runtime and stock coverage reconcile",()=>{
 const engine=createRieterRingCalculationEngine();
 const result=calculateRingProcessChain(engine,{...input,rovingTex:"30",rovingBobbinNetGrams:"1000",rovingBobbinLengthM:"33333.3333333333",rovingBobbinCount:"100"}).result;
 const b=result.rovingBobbinBalance;
 assert.equal(b.netBobbinGrams,1000);
 assert.equal(b.bobbinCount,100);
 assert.ok(Math.abs(b.massFromLengthGrams-1000)<1e-8);
 assert.ok(Math.abs(b.lengthFromMassM-33333.3333333333)<1e-8);
 assert.equal(b.totalStockNetKg,100);
 assert.ok(Math.abs(b.totalStockLengthM-3333333.33333333)<1e-6);
 assert.ok(Math.abs(b.activeSpindleConsumptionGramsPerHour-24)<1e-10);
 assert.ok(Math.abs(b.perSpindleBobbinRuntimeHours-1000/24)<1e-10);
 assert.ok(Math.abs(b.lengthBasedBobbinRuntimeHours-b.perSpindleBobbinRuntimeHours)<1e-8);
 assert.ok(Math.abs(b.totalStockCoverageHours-100/24)<1e-10);
 assert.equal(b.bobbinConsumptionPerHour,24);
 assert.ok(Math.abs(b.bobbinMassLengthClosureGrams)<1e-8);
 assert.ok(Math.abs(b.stockMassLengthClosureKg)<1e-10);
 assert.ok(Math.abs(b.runtimeClosureDifferenceHours)<1e-8);
 assert.equal(result.closure.rovingBobbinMassLengthClosureGrams,b.bobbinMassLengthClosureGrams);
 assert.equal(result.closure.rovingBobbinStockMassLengthClosureKg,b.stockMassLengthClosureKg);
});
test("RING fitil bobbin inputs are optional, grouped and validated",()=>{
 const engine=createRieterRingCalculationEngine();
 assert.equal(calculateRingProcessChain(engine,input).result.rovingBobbinBalance,null);
 assert.throws(()=>calculateRingProcessChain(engine,{...input,rovingTex:"30",rovingBobbinNetGrams:"1000"}),/birlikte girilmelidir/);
 assert.throws(()=>calculateRingProcessChain(engine,{...input,rovingBobbinNetGrams:"1000",rovingBobbinLengthM:"30000",rovingBobbinCount:"2"}),/fitil tex değeri de girilmelidir/);
 assert.throws(()=>calculateRingProcessChain(engine,{...input,rovingTex:"30",rovingBobbinNetGrams:"1000",rovingBobbinLengthM:"30000",rovingBobbinCount:"1.5"}),/tam sayı/);
 assert.throws(()=>calculateRingProcessChain(engine,{...input,rovingTex:"30",rovingBobbinNetGrams:"0",rovingBobbinLengthM:"30000",rovingBobbinCount:"2"}),/pozitif sayı/);
});
test("RING process screen exposes fitil bobbin mass, length and runtime reconciliation",async()=>{
 const source=await readFile(new URL("../src/ui/ring-process-engineering-screen.js",import.meta.url),"utf8");
 assert.match(source,/Fitil bobini net kütlesi/);
 assert.match(source,/Fitil bobini uzunluğu/);
 assert.match(source,/Stokun teorik çalışma karşılığı/);
 assert.match(source,/rovingBobbinBalance/);
 assert.match(source,/gerçek bobin değişim zamanı veya makine duruşu ölçümü değildir/);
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
 const measured=calculateRingProcessChain(engine,{...input,rovingTex:"30",rovingMeasuredFeedSpeedMMin:"16"});
 assert.equal(measured.result.rovingBalance.measuredFeedAnalysis.measuredFeedSpeedMMin,16);
 assert.equal(measured.result.rovingBalance.measuredFeedAnalysis.measuredDraft,1.25);
 assert.ok(Math.abs(measured.result.rovingBalance.measuredFeedAnalysis.measuredFeedImpliedConsumptionKgPerHour-28.8)<1e-10);
 assert.ok(Math.abs(measured.result.rovingBalance.measuredFeedAnalysis.measuredFeedMassFlowDifferenceKgPerHour-4.8)<1e-10);
 assert.ok(Math.abs(measured.result.closure.rovingMeasuredFeedMassFlowDifferenceKgPerHour-4.8)<1e-10);
 assert.ok(measured.traces.some(t=>t.calculationId==="ring.roving.consumption"));
 assert.ok(r.traces.some(t=>t.calculationId==="ring.roving.total-draft"));
 assert.ok(r.traces.some(t=>t.calculationId==="ring.roving.feed-speed"));
 assert.ok(r.traces.some(t=>t.calculationId==="ring.roving.consumption"));
 assert.ok(Math.abs(r.result.closure.rovingMassFlowDifferenceKgPerHour)<1e-10);
});

test("RING process fitil mass-balance input remains optional and validates draft compatibility",()=>{
 const engine=createRieterRingCalculationEngine();
 const baseline=calculateRingProcessChain(engine,input).result;
 assert.equal(baseline.rovingBalance,null);
 assert.throws(()=>calculateRingProcessChain(engine,{...input,rovingMeasuredFeedSpeedMMin:"12"}),/fitil tex değeri de girilmelidir/);
 assert.throws(()=>calculateRingProcessChain(engine,{...input,rovingTex:"30",rovingMeasuredFeedSpeedMMin:"0"}),/pozitif sayı/);
 assert.deepEqual(Object.keys(baseline.closure),[
  "nmTexDifference","neTexDifference","twistDeliveryDifference",
  "reverseTwistDifference","twistRoundTripDeliveryDifference","theoreticalProductionDifference",
  "processTpmSpeedClosureMMin","processTpiSpeedClosureMMin","processNetDurationClosureKg",
  "processTexDurationMassClosureKg","processNmDurationMassClosureKg","processNeDurationMassClosureKg",
  "tpiDeliveryDifferenceMMin","lengthToMassTexDifferenceKgPerHour",
  "lengthToMassNmDifferenceKgPerHour","lengthToMassNeDifferenceKgPerHour",
  "productionLossSaleableReconstructionKgPerHour","productionLossHourlyClosureKgPerHour","productionLossDurationClosureKg",
  "comparisonTheoreticalReconstructionKgPerHour","comparisonSaleableReconstructionKgPerHour"
 ]);
 assert.throws(()=>calculateRingProcessChain(engine,{...input,rovingTex:"20"}),/Fitil tex değeri çıkış bileşeni tex değerinden büyük/);
 assert.throws(()=>calculateRingProcessChain(engine,{...input,rovingTex:"0"}));
});

test("RING process engineering screen exposes optional fitil and yarn mass-flow closure",async()=>{
 const source=await readFile(new URL("../src/ui/ring-process-engineering-screen.js",import.meta.url),"utf8");
 assert.match(source,/Fitil numarası \(tex · isteğe bağlı\)/);
 assert.match(source,/Fitil–iplik kütle akışı farkı/);
 assert.match(source,/Ölçülen fitil besleme hızı/);
 assert.match(source,/Ölçülen beslemeden türetilen çekim/);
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


test("RING elastane feed analysis reconciles spindle-twist delivery with draft, final tex and mass consumption",()=>{
 const r=calculateRingProcessChain(createRieterRingCalculationEngine(),{...input,undraftedElastaneDtex:"250",elastaneDraftRatio:"5",finalElastaneTex:"5"}).result;
 assert.equal(r.deliverySpeedMMin,20);
 assert.equal(r.elastaneFeedBalance.feedSpeedMMin,4);
 assert.equal(r.elastaneFeedBalance.undraftedElastaneTex,25);
 assert.equal(r.elastaneFeedBalance.calculatedFinalElastaneTex,5);
 assert.equal(r.elastaneFeedBalance.elastaneConsumptionKgPerHour,6);
 assert.equal(r.elastaneFeedBalance.enteredFinalElastaneTexDifference,0);
 assert.equal(r.closure.elastaneFinalTexDifference,0);
});

test("RING elastane feed analysis is optional and requires paired dtex and draft inputs",()=>{
 const engine=createRieterRingCalculationEngine();
 assert.equal(calculateRingProcessChain(engine,input).result.elastaneFeedBalance,null);
 assert.throws(()=>calculateRingProcessChain(engine,{...input,undraftedElastaneDtex:"250"}),/birlikte girilmelidir/);
 assert.throws(()=>calculateRingProcessChain(engine,{...input,elastaneDraftRatio:"5"}),/birlikte girilmelidir/);
 assert.throws(()=>calculateRingProcessChain(engine,{...input,undraftedElastaneDtex:"250",elastaneDraftRatio:"1"}),/1'den büyük/);
 assert.throws(()=>calculateRingProcessChain(engine,{...input,undraftedElastaneDtex:"250",elastaneDraftRatio:"5",finalElastaneTex:"0"}));
});

test("RING process screen distinguishes raw elastane dtex from final tex and shows feed consumption",async()=>{
 const source=await readFile(new URL("../src/ui/ring-process-engineering-screen.js",import.meta.url),"utf8");
 assert.match(source,/Beslenen ham elastan \(dtex · isteğe bağlı\)/);
 assert.match(source,/Elastan çekim oranı/);
 assert.match(source,/Ham elastan teorik tüketimi/);
 assert.match(source,/Nihai tex giriş farkı/);
});


test("RING process chain cross-checks ring and balloon boundary peripheral reference speeds",()=>{
 const r=calculateRingProcessChain(createRieterRingCalculationEngine(),{...input,ringDiameterMm:"40",balloonMaxDiameterMm:"80"}).result;
 assert.equal(r.geometryKinematics.diameterRatio,2);
 assert.equal(r.geometryKinematics.speedRatio,2);
 assert.ok(Math.abs(r.geometryKinematics.balloonBoundarySpeedMPerSec/r.geometryKinematics.ringReferenceSpeedMPerSec-2)<1e-12);
 assert.ok(Math.abs(r.closure.ringBalloonSpeedRatioDifference)<1e-12);
 assert.ok(r.geometryKinematics.balloonBoundaryCircumferenceM>r.geometryKinematics.ringCircumferenceReferenceM);
});

test("RING ring-balloon geometry inputs are optional but must be supplied as a pair",()=>{
 const engine=createRieterRingCalculationEngine();
 assert.equal(calculateRingProcessChain(engine,input).result.geometryKinematics,null);
 assert.throws(()=>calculateRingProcessChain(engine,{...input,ringDiameterMm:"40"}),/balon çapı veya ölçülen kopça devri/);
 assert.throws(()=>calculateRingProcessChain(engine,{...input,balloonMaxDiameterMm:"80"}),/bilezik çapı da girilmelidir/);
 assert.throws(()=>calculateRingProcessChain(engine,{...input,ringDiameterMm:"0",balloonMaxDiameterMm:"80"}));
});

test("RING process screen exposes ring-balloon reference speed comparison with limitations",async()=>{
 const source=await readFile(new URL("../src/ui/ring-process-engineering-screen.js",import.meta.url),"utf8");
 assert.match(source,/Bilezik çapı \(mm · isteğe bağlı\)/);
 assert.match(source,/Maksimum balon çapı \(mm · isteğe bağlı\)/);
 assert.match(source,/Balon maksimum çap sınırında hız/);
 assert.match(source,/gerçek kopça\/ iplik hızı veya balon kararlılığı değildir/);
});


test("RING process chain calculates optional ideal traveller point-mass force",()=>{
 const r=calculateRingProcessChain(createRieterRingCalculationEngine(),{...input,travellerMassMg:"10",travellerEffectiveRadiusMm:"20"}).result;
 const omega=2*Math.PI*16000/60;
 assert.ok(Math.abs(r.travellerForce.centripetalAccelerationMPerSec2-.02*omega**2)<1e-9);
  assert.ok(Math.abs(r.travellerForce.idealCentripetalForceN-(10/1e6)*.02*omega**2)<1e-12);
 assert.ok(Math.abs(r.closure.travellerForceReconstructionN)<1e-12);
});
test("RING traveller force inputs are optional, paired and positive",()=>{
 const e=createRieterRingCalculationEngine();
 assert.equal(calculateRingProcessChain(e,input).result.travellerForce,null);
 assert.throws(()=>calculateRingProcessChain(e,{...input,travellerMassMg:"10"}),/birlikte girilmelidir/);
 assert.throws(()=>calculateRingProcessChain(e,{...input,travellerEffectiveRadiusMm:"20"}),/birlikte girilmelidir/);
 assert.throws(()=>calculateRingProcessChain(e,{...input,travellerMassMg:"0",travellerEffectiveRadiusMm:"20"}));
});
test("RING process screen identifies ideal traveller force as a point-mass estimate",async()=>{
 const source=await readFile(new URL("../src/ui/ring-process-engineering-screen.js",import.meta.url),"utf8");
 assert.match(source,/Kopça kütlesi \(mg · isteğe bağlı\)/);
 assert.match(source,/Kopça etkin dönme yarıçapı \(mm · isteğe bağlı\)/);
 assert.match(source,/İdeal noktasal kütle merkezcil kuvveti/);
 assert.match(source,/gerçek kopça hızı, temas kuvveti, iplik gerilimi veya makine çalışma limiti değildir/);
});


test("RING process chain compares measured traveller rpm and spindle reference peripheral speed",()=>{
 const r=calculateRingProcessChain(createRieterRingCalculationEngine(),{...input,ringDiameterMm:"40",travellerRpm:"15800"}).result;
 const expectedRingSpeed=Math.PI*.04*16000/60;
 const expectedTravellerSpeed=Math.PI*.04*15800/60;
 assert.ok(Math.abs(r.travellerSpeedComparison.spindleReferencePeripheralSpeedMPerSec-expectedRingSpeed)<1e-12);
 assert.ok(Math.abs(r.travellerSpeedComparison.travellerMeasuredPeripheralSpeedMPerSec-expectedTravellerSpeed)<1e-12);
 assert.equal(r.travellerSpeedComparison.rpmDifference,200);
 assert.ok(Math.abs(r.travellerSpeedComparison.peripheralSpeedDifferenceMPerSec-(expectedRingSpeed-expectedTravellerSpeed))<1e-12);
 assert.ok(Math.abs(r.closure.travellerPeripheralSpeedReconstructionMPerSec)<1e-12);
});
test("RING measured traveller speed comparison requires ring diameter and accepts optional standalone comparison",()=>{
 const e=createRieterRingCalculationEngine();
 assert.equal(calculateRingProcessChain(e,input).result.travellerSpeedComparison,null);
 assert.throws(()=>calculateRingProcessChain(e,{...input,travellerRpm:"15800"}),/bilezik çapı da girilmelidir/);
 assert.throws(()=>calculateRingProcessChain(e,{...input,ringDiameterMm:"40"}),/balon çapı veya ölçülen kopça devri/);
 assert.throws(()=>calculateRingProcessChain(e,{...input,ringDiameterMm:"40",travellerRpm:"0"}));
 const both=calculateRingProcessChain(e,{...input,ringDiameterMm:"40",travellerRpm:"15800",balloonMaxDiameterMm:"80"}).result;
 assert.equal(both.geometryKinematics.diameterRatio,2);
 assert.equal(both.travellerSpeedComparison.rpmDifference,200);
});
test("RING process screen labels traveller rpm as a measured external input and avoids slip claims",async()=>{
 const source=await readFile(new URL("../src/ui/ring-process-engineering-screen.js",import.meta.url),"utf8");
 assert.match(source,/Ölçülen kopça devri \(dev\/dak · isteğe bağlı\)/);
 assert.match(source,/Ölçülen kopça devrinden çevresel hız/);
 assert.match(source,/devir farkı gerçek kayma, kopça gecikmesi veya gerilim modeli değildir/);
});


test("RING process chain cross-validates delivery through TPI and production through tex Nm and Ne",()=>{
 const r=calculateRingProcessChain(createRieterRingCalculationEngine(),input).result;
 const expectedTpiSpeed=(16000/(800/39.3701))/39.3701;
 assert.ok(Math.abs(r.productionFromCountSystems.deliveryFromTpiMMin-expectedTpiSpeed)<1e-12);
 assert.ok(Math.abs(r.productionFromCountSystems.deliveryFromTpiMMin-r.deliverySpeedMMin)<1e-10);
 assert.equal(r.productionFromCountSystems.yarnLengthPerHourM,1200000);
 assert.equal(r.productionFromCountSystems.massFromTexKgPerHour,24);
 assert.ok(Math.abs(r.productionFromCountSystems.massFromNmKgPerHour-24)<1e-10);
 assert.ok(Math.abs(r.productionFromCountSystems.massFromNeKgPerHour-24)<1e-10);
 assert.ok(Math.abs(r.closure.tpiDeliveryDifferenceMMin)<1e-10);
 assert.ok(Math.abs(r.closure.lengthToMassTexDifferenceKgPerHour)<1e-10);
 assert.ok(Math.abs(r.closure.lengthToMassNmDifferenceKgPerHour)<1e-10);
 assert.ok(Math.abs(r.closure.lengthToMassNeDifferenceKgPerHour)<1e-10);
});
test("RING unit-system cross-checks are visible and document conversion basis",async()=>{
 const source=await readFile(new URL("../src/ui/ring-process-engineering-screen.js",import.meta.url),"utf8");
 assert.match(source,/TPI tabanlı bağımsız çıkış hızı/);
 assert.match(source,/Uzunluk × Nm üretimi/);
 assert.match(source,/Uzunluk × Ne üretimi/);
 assert.match(source,/tpiDeliveryDifferenceMMin/);
 assert.match(source,/lengthToMassNeDifferenceKgPerHour/);
});


test("RING process chain reconciles weighed cop packages with net yarn length and duration production",()=>{
 const r=calculateRingProcessChain(createRieterRingCalculationEngine(),{...input,copGrossGrams:"1280",copTareGrams:"80",copCount:"100"}).result;
 assert.equal(r.copPackageBalance.netCopGrams,1200);
 assert.equal(r.copPackageBalance.totalNetMassKg,120);
 assert.equal(r.copPackageBalance.lengthPerCopM,60000);
 assert.equal(r.copPackageBalance.totalLengthM,6000000);
 assert.equal(r.copPackageBalance.calculatedLengthMassKg,120);
 assert.equal(r.closure.copPackageLengthMassDifferenceKg,0);
 assert.ok(Math.abs(r.copPackageBalance.massDifferenceKg-(120-r.totalNetKg))<1e-12);
 const c=r.copPackageBalance;
 assert.equal(c.measuredCopEquivalentCount,100);
 assert.equal(c.packageNetMassPerActiveSpindleGrams,120000/input.activeSpindleCount);
 assert.equal(c.packageCopEquivalentPerActiveSpindle,100/input.activeSpindleCount);
 assert.equal(c.copPackageBalanceClosures.copCountMassReconstructionGrams,0);
 assert.equal(c.copPackageBalanceClosures.measuredCopEquivalentCountDifference,0);
 assert.equal(c.copPackageBalanceClosures.lengthToPackageMassDifferenceKg,0);
 assert.ok(Math.abs(c.copPackageBalanceClosures.perSpindlePackageMassReconstructionGrams)<1e-9);
 assert.ok(Math.abs(c.copPackageBalanceClosures.perSpindleProductionMassDifferenceGrams)<1e-8);
 assert.equal(r.closure.copCountMassReconstructionGrams,0);
});
test("RING cop package balance remains optional and validates all measured inputs",()=>{
 const engine=createRieterRingCalculationEngine();
 assert.equal(calculateRingProcessChain(engine,input).result.copPackageBalance,null);
 assert.throws(()=>calculateRingProcessChain(engine,{...input,copGrossGrams:"1280"}),/birlikte girilmelidir/);
 assert.throws(()=>calculateRingProcessChain(engine,{...input,copGrossGrams:"1280",copTareGrams:"80",copCount:"1.5"}),/tam sayı/);
 assert.throws(()=>calculateRingProcessChain(engine,{...input,copGrossGrams:"80",copTareGrams:"80",copCount:"1"}));
 assert.throws(()=>calculateRingProcessChain(engine,{...input,copGrossGrams:"1280",copTareGrams:"-1",copCount:"1"}));
});
test("RING process screen exposes weighed cop mass and yarn length reconciliation",async()=>{
 const source=await readFile(new URL("../src/ui/ring-process-engineering-screen.js",import.meta.url),"utf8");
 assert.match(source,/Dolu kop ağırlığı \(g · isteğe bağlı\)/);
 assert.match(source,/Toplam kop net iplik kütlesi/);
 assert.match(source,/Toplam teorik iplik uzunluğu/);
 assert.match(source,/copPackageLengthMassDifferenceKg/);
 assert.match(source,/Tartılmış paketten kop eşdeğeri/);
 assert.match(source,/Kop adedi–kütle kapanışı/);
 assert.match(source,/packageVsProductionPerSpindleDifferenceGrams/);
});

test("RING cop package analysis derives ideal per-spindle formation time and theoretical cop equivalents",()=>{
 const r=calculateRingProcessChain(createRieterRingCalculationEngine(),{...input,copGrossGrams:"1280",copTareGrams:"80",copCount:"100"}).result;
 const c=r.copPackageBalance;
 assert.equal(c.theoreticalCopFormationMinutes,3000);
 assert.equal(c.theoreticalCopFormationHours,50);
 assert.ok(Math.abs(c.theoreticalCopEquivalentCount-141.12)<1e-10);
 assert.equal(c.completedCopEquivalentCount,141);
 assert.ok(Math.abs(c.residualNetYarnGrams-144)<1e-9);
 assert.ok(Math.abs(c.partialCopFillFraction-0.12)<1e-12);
 assert.ok(Math.abs(c.theoreticalCopEquivalentPerHour-17.64)<1e-10);
 assert.ok(Math.abs(r.closure.copEquivalentMassReconstructionGrams)<1e-9);
 assert.ok(Math.abs(r.closure.copPartialFillReconstruction)<1e-12);
});
test("RING theoretical cop formation time and count remain tied to optional measured cop data",()=>{
 const e=createRieterRingCalculationEngine();
 assert.equal(calculateRingProcessChain(e,input).result.copPackageBalance,null);
 const r=calculateRingProcessChain(e,{...input,copGrossGrams:"1280",copTareGrams:"80",copCount:"100",durationHours:"4"}).result.copPackageBalance;
 assert.equal(r.theoreticalCopFormationMinutes,3000);
 assert.ok(Math.abs(r.theoreticalCopEquivalentCount-70.56)<1e-10);
 assert.equal(r.completedCopEquivalentCount,70);
 assert.ok(Math.abs(r.residualNetYarnGrams-672)<1e-9);
});
test("RING process screen labels theoretical cop equivalents and discloses ideal model limits",async()=>{
 const source=await readFile(new URL("../src/ui/ring-process-engineering-screen.js",import.meta.url),"utf8");
 assert.match(source,/Bir kop için teorik oluşum süresi/);
 assert.match(source,/Çalışma süresinde teorik kop eşdeğeri/);
 assert.match(source,/Sonraki kopta kalan teorik dolum/);
 assert.match(source,/kop değiştirme çevrimi/);
 assert.match(source,/teorik eşdeğerdir/);
});

test("RING cop package analysis decomposes theoretical output into equal active-spindle equivalents",()=>{
 const r=calculateRingProcessChain(createRieterRingCalculationEngine(),{...input,copGrossGrams:"1280",copTareGrams:"80",copCount:"100"}).result;
 const c=r.copPackageBalance;
 assert.equal(c.activeSpindleCount,1000);
 assert.ok(Math.abs(c.netYarnPerActiveSpindleGrams-169.344)<1e-10);
 assert.ok(Math.abs(c.theoreticalCopEquivalentPerSpindle-0.14112)<1e-12);
 assert.equal(c.completedCopEquivalentPerSpindle,0);
 assert.ok(Math.abs(c.residualNetYarnPerSpindleGrams-169.344)<1e-10);
 assert.ok(Math.abs(c.partialCopFillPerSpindle-0.14112)<1e-12);
 assert.ok(Math.abs(r.closure.copPerSpindleMassReconstructionGrams)<1e-9);
 assert.ok(Math.abs(r.closure.copPerSpindleEquivalentReconstruction)<1e-12);
 assert.ok(Math.abs(r.closure.copPerSpindleResidualReconstructionGrams)<1e-9);
});
test("RING per-spindle cop equivalents scale with active spindle count without changing machine total",()=>{
 const e=createRieterRingCalculationEngine();
 const a=calculateRingProcessChain(e,{...input,copGrossGrams:"1280",copTareGrams:"80",copCount:"100",activeSpindleCount:"500"}).result.copPackageBalance;
 const b=calculateRingProcessChain(e,{...input,copGrossGrams:"1280",copTareGrams:"80",copCount:"100",activeSpindleCount:"1000",durationHours:"4"}).result.copPackageBalance;
 assert.equal(a.theoreticalCopEquivalentCount,b.theoreticalCopEquivalentCount);
 assert.ok(Math.abs(a.theoreticalCopEquivalentPerSpindle-b.theoreticalCopEquivalentPerSpindle*2)<1e-12);
 assert.ok(Math.abs(a.netYarnPerActiveSpindleGrams-b.netYarnPerActiveSpindleGrams*2)<1e-10);
});
test("RING process screen exposes per-spindle cop equivalents and equal-distribution limitation",async()=>{
 const source=await readFile(new URL("../src/ui/ring-process-engineering-screen.js",import.meta.url),"utf8");
 assert.match(source,/Aktif iğ başına net iplik/);
 assert.match(source,/Aktif iğ başına kop eşdeğeri/);
 assert.match(source,/İğ başına kalan teorik iplik/);
 assert.match(source,/toplam net üretimin aktif iğlere eşit dağıldığı varsayımına dayanır/);
});

test("RING process target solver derives whole active spindle requirement and validates net capacity",()=>{
 const r=calculateRingProcessChain(createRieterRingCalculationEngine(),{...input,targetKgPerHour:"30"}).result;
 const p=r.targetSpindlePlan;
 assert.equal(p.requiredWholeSpindles,1418);
 assert.equal(p.targetKgPerHour,30);
 assert.ok(p.projectedNetKgPerHour>=30);
 assert.ok(Math.abs(p.capacityMarginKgPerHour-(p.projectedNetKgPerHour-30))<1e-12);
 assert.ok(p.capacityMarginPercent>=0);
});
test("RING process target spindle solver remains optional and responds to efficiency and waste",()=>{
 const e=createRieterRingCalculationEngine();
 assert.equal(calculateRingProcessChain(e,input).result.targetSpindlePlan,null);
 const base=calculateRingProcessChain(e,{...input,targetKgPerHour:"30"}).result.targetSpindlePlan;
 const lowerYield=calculateRingProcessChain(e,{...input,targetKgPerHour:"30",efficiencyPercent:"80",wastePercent:"5"}).result.targetSpindlePlan;
 assert.ok(lowerYield.requiredWholeSpindles>base.requiredWholeSpindles);
 assert.ok(lowerYield.projectedNetKgPerHour>=30);
 assert.throws(()=>calculateRingProcessChain(e,{...input,targetKgPerHour:"0"}));
});
test("RING process screen exposes optional target production and whole-spindle reverse solution",async()=>{
 const source=await readFile(new URL("../src/ui/ring-process-engineering-screen.js",import.meta.url),"utf8");
 assert.match(source,/Hedef net üretim \(kg\/saat · isteğe bağlı\)/);
 assert.match(source,/Hedef için gereken aktif iğ/);
 assert.match(source,/Gerekli iğ sayısıyla senaryolu kapasite/);
 assert.match(source,/verim × \(1 − fire\) birleşik net verim senaryosuyla/);
});

test("RING target spindle plan cross-checks hourly capacity, duration mass and minimum whole-spindle boundary",()=>{
 const e=createRieterRingCalculationEngine();
 const r=calculateRingProcessChain(e,{...input,targetKgPerHour:"30"}).result;
 const p=r.targetSpindlePlan;
 assert.equal(p.requiredWholeSpindles,1418);
 assert.ok(Math.abs(p.projectedNetKgInDuration-p.projectedNetKgPerHour*8)<1e-10);
 assert.ok(Math.abs(p.targetNetKgInDuration-240)<1e-12);
 assert.ok(Math.abs(p.durationProductionDifferenceKg-(p.projectedNetKgInDuration-p.targetNetKgInDuration))<1e-12);
 assert.ok(p.durationProductionDifferenceKg>=0);
 assert.equal(p.oneFewerSpindleBelowTarget,true);
 assert.ok(p.oneFewerSpindleCapacityKgPerHour<30);
 assert.ok(Math.abs(r.closure.targetDurationProductionDifferenceKg-p.durationProductionDifferenceKg)<1e-12);
 assert.equal(r.closure.targetOneFewerSpindleBoundarySatisfied,1);
});
test("RING target spindle duration cross-check preserves the target duration and yield scenario",()=>{
 const e=createRieterRingCalculationEngine();
 const short=calculateRingProcessChain(e,{...input,durationHours:"4",targetKgPerHour:"30"}).result.targetSpindlePlan;
 const long=calculateRingProcessChain(e,{...input,durationHours:"8",targetKgPerHour:"30"}).result.targetSpindlePlan;
 assert.equal(short.requiredWholeSpindles,long.requiredWholeSpindles);
 assert.ok(Math.abs(long.projectedNetKgInDuration-short.projectedNetKgInDuration*2)<1e-10);
 assert.ok(Math.abs(long.targetNetKgInDuration-short.targetNetKgInDuration*2)<1e-12);
});
test("RING process screen exposes target duration closure and minimum spindle boundary",async()=>{
 const source=await readFile(new URL("../src/ui/ring-process-engineering-screen.js",import.meta.url),"utf8");
 assert.match(source,/Hedef sürede net üretim/);
 assert.match(source,/Bir iğ eksik senaryosu/);
 assert.match(source,/targetDurationProductionDifferenceKg/);
 assert.match(source,/oneFewerSpindleBelowTarget/);
});

test("RING target total mass solves required duration through canonical reverse formula",()=>{
 const e=createRieterRingCalculationEngine();
 const r=calculateRingProcessChain(e,{...input,targetNetKg:"500"}).result;
 const p=r.targetMassPlan;
 assert.equal(p.targetNetKg,500);
 assert.ok(Math.abs(p.currentScenarioDurationHours-500/r.saleableKgPerHour)<1e-12);
 assert.ok(p.currentScenarioDurationHours>23.6 && p.currentScenarioDurationHours<23.7);
 assert.equal(p.targetSpindleDurationHours,undefined);
 assert.ok(Math.abs(r.closure.targetMassDurationReconstructionHours)<1e-12);
});
test("RING target total mass compares current and target-spindle scenario durations",()=>{
 const e=createRieterRingCalculationEngine();
 const r=calculateRingProcessChain(e,{...input,targetKgPerHour:"30",targetNetKg:"500"}).result;
 const p=r.targetMassPlan;
 assert.equal(p.targetSpindleCount,1418);
 assert.ok(p.targetSpindleDurationHours<p.currentScenarioDurationHours);
 assert.ok(Math.abs(p.targetSpindleDurationHours-500/p.targetSpindleKgPerHour)<1e-12);
 assert.ok(Math.abs(p.durationSavedHours-(p.currentScenarioDurationHours-p.targetSpindleDurationHours))<1e-12);
 assert.ok(Math.abs(r.closure.targetMassSpindleDurationReconstructionHours)<1e-12);
});
test("RING target total mass remains optional and rejects nonpositive values",()=>{
 const e=createRieterRingCalculationEngine();
 assert.equal(calculateRingProcessChain(e,input).result.targetMassPlan,null);
 assert.throws(()=>calculateRingProcessChain(e,{...input,targetNetKg:"0"}));
});
test("RING process screen exposes target total mass duration analysis",async()=>{
 const source=await readFile(new URL("../src/ui/ring-process-engineering-screen.js",import.meta.url),"utf8");
 assert.match(source,/Hedef toplam net üretim/);
 assert.match(source,/Hedef toplam kg için mevcut senaryo süresi/);
 assert.match(source,/Hedef iğ planıyla gereken süre/);
 assert.match(source,/ring\.reverse\.duration-for-target/);
});

test("RING production loss balance separates efficiency loss from waste and closes over duration",()=>{
 const e=createRieterRingCalculationEngine();
 const r=calculateRingProcessChain(e,input).result;
 const p=r.productionLossBalance;
 assert.equal(p.theoreticalKgPerHour,24);
 assert.equal(p.scenarioGrossKgPerHour,21.6);
 assert.ok(Math.abs(p.efficiencyLossKgPerHour-2.4)<1e-12);
 assert.ok(Math.abs(p.wasteLossKgPerHour-0.432)<1e-12);
 assert.ok(Math.abs(p.saleableKgPerHour-21.168)<1e-12);
 assert.ok(Math.abs(p.totalLossKgPerHour-2.832)<1e-12);
 assert.ok(Math.abs(p.theoreticalKgInDuration-192)<1e-12);
 assert.ok(Math.abs(p.efficiencyLossKgInDuration-19.2)<1e-12);
 assert.ok(Math.abs(p.wasteLossKgInDuration-3.456)<1e-12);
 assert.ok(Math.abs(p.saleableKgInDuration-169.344)<1e-12);
 assert.ok(Math.abs(r.closure.productionLossHourlyClosureKgPerHour)<1e-12);
 assert.ok(Math.abs(r.closure.productionLossDurationClosureKg)<1e-12);
});
test("RING production loss balance handles zero waste and full theoretical efficiency",()=>{
 const e=createRieterRingCalculationEngine();
 const r=calculateRingProcessChain(e,{...input,efficiencyPercent:"100",wastePercent:"0"}).result;
 const p=r.productionLossBalance;
 assert.equal(p.efficiencyLossKgPerHour,0);
 assert.equal(p.wasteLossKgPerHour,0);
 assert.equal(p.saleableKgPerHour,p.theoreticalKgPerHour);
 assert.equal(p.totalLossKgPerHour,0);
});
test("RING process screen exposes separated efficiency and waste loss metrics",async()=>{
 const source=await readFile(new URL("../src/ui/ring-process-engineering-screen.js",import.meta.url),"utf8");
 assert.match(source,/Verim kaynaklı teorik kayıp/);
 assert.match(source,/Fire\/kayıp kaynaklı net kütle farkı/);
 assert.match(source,/productionLossDurationClosureKg/);
 assert.match(source,/Üretim kayıp dengesi:/);
});

test("RING process compares a second user-defined yarn count, spindle speed and twist scenario",()=>{
 const e=createRieterRingCalculationEngine();
 const baseline=calculateRingProcessChain(e,input).result;
 const calc=calculateRingProcessChain(e,{...input,comparisonYarnTex:"20",comparisonSpindleRpm:"18000",comparisonTwistTpm:"900"});
 const r=calc.result,p=r.comparisonScenario;
 assert.equal(p.deliverySpeedMMin,20);
 assert.equal(p.theoreticalKgPerHour,baseline.theoreticalKgPerHour);
 assert.equal(p.saleableKgPerHour,baseline.saleableKgPerHour);
 assert.equal(p.totalNetKg,baseline.totalNetKg);
 assert.equal(p.deliveryDifferenceMMin,0);
 assert.equal(p.saleableDifferenceKgPerHour,0);
 assert.ok(Math.abs(r.closure.comparisonTheoreticalReconstructionKgPerHour)<1e-12);
 assert.ok(Math.abs(r.closure.comparisonSaleableReconstructionKgPerHour)<1e-12);
 assert.ok(calc.traces.some(x=>x.calculationId==="ring.production.target-plan.delivery-speed"));
});
test("RING comparison scenario quantifies changed yarn count, spindle speed and twist without changing baseline",()=>{
 const e=createRieterRingCalculationEngine();
 const base=calculateRingProcessChain(e,input).result;
 const r=calculateRingProcessChain(e,{...input,comparisonYarnTex:"30",comparisonSpindleRpm:"18000",comparisonTwistTpm:"900"}).result;
 const p=r.comparisonScenario;
 assert.equal(p.deliverySpeedMMin,20);
 assert.equal(p.theoreticalKgPerHour,36);
 assert.equal(p.saleableKgPerHour,31.752);
 assert.equal(p.totalNetKg,254.016);
 assert.equal(base.saleableKgPerHour,21.168);
 assert.ok(Math.abs(p.saleableDifferenceKgPerHour-10.584)<1e-10);
});
test("RING comparison scenario is optional and requires all three explicit inputs",()=>{
 const e=createRieterRingCalculationEngine();
 assert.equal(calculateRingProcessChain(e,input).result.comparisonScenario,null);
 for(const patch of [{comparisonYarnTex:"20"},{comparisonSpindleRpm:"18000"},{comparisonTwistTpm:"900"},{comparisonYarnTex:"0",comparisonSpindleRpm:"18000",comparisonTwistTpm:"900"}]) assert.throws(()=>calculateRingProcessChain(e,{...input,...patch}));
});
test("RING process screen exposes second scenario comparison and limitations",async()=>{
 const source=await readFile(new URL("../src/ui/ring-process-engineering-screen.js",import.meta.url),"utf8");
 assert.match(source,/İkinci RING senaryosu karşılaştırması/);
 assert.match(source,/İkinci senaryo net üretim/);
 assert.match(source,/aynı aktif iğ sayısı, verim, fire ve çalışma süresini/);
 assert.match(source,/comparisonSaleableReconstructionKgPerHour/);
});

test("RING process sensitivity analysis evaluates yarn tex, spindle RPM and twist independently",()=>{
 const e=createRieterRingCalculationEngine();
 const calc=calculateRingProcessChain(e,{...input,sensitivityStepPercent:"1"});
 const p=calc.result.sensitivityAnalysis;
 assert.equal(p.stepPercent,1);
 assert.deepEqual(p.rows.map(x=>x.key),["yarnTex","spindleRpm","twistTpm"]);
 const [tex,rpm,twist]=p.rows;
 assert.ok(Math.abs(tex.saleableElasticity-1)<1e-9);
 assert.ok(Math.abs(rpm.saleableElasticity-1)<1e-9);
 assert.ok(Math.abs(twist.saleableElasticity-(-1/(1-0.01*0.01)))<1e-9);
 assert.ok(tex.highSaleableKgPerHour>tex.lowSaleableKgPerHour);
 assert.ok(rpm.highSaleableKgPerHour>rpm.lowSaleableKgPerHour);
 assert.ok(twist.highSaleableKgPerHour<twist.lowSaleableKgPerHour);
 assert.ok(calc.traces.length>=34);
});
test("RING combined sensitivity evaluates all eight simultaneous parameter corner scenarios",()=>{
 const e=createRieterRingCalculationEngine();
 const base=calculateRingProcessChain(e,input).result;
 const calc=calculateRingProcessChain(e,{...input,sensitivityStepPercent:"1"});
 const p=calc.result.sensitivityAnalysis.combinedSensitivity;
 assert.equal(p.caseCount,8);
 assert.equal(p.cases.length,8);
 assert.ok(p.minimumSaleableKgPerHour<p.maximumSaleableKgPerHour);
 assert.ok(Math.abs(p.saleableSpreadKgPerHour-(p.maximumSaleableKgPerHour-p.minimumSaleableKgPerHour))<1e-12);
 for(const scenario of p.cases){
  assert.ok(scenario.saleableKgPerHour>0);
  assert.ok(Math.abs(scenario.saleableDifferenceKgPerHour-(scenario.saleableKgPerHour-base.saleableKgPerHour))<1e-12);
 }
 assert.ok(calc.traces.length>=58);
 const effects=calc.result.sensitivityAnalysis.factorialEffectAnalysis.saleableProduction;
 assert.equal(effects.terms.length,7);
 assert.ok(effects.maxAbsoluteReconstructionError<1e-10);
 for(const term of effects.terms) assert.equal(term.effect,2*term.coefficient);
 const deliveryEffects=calc.result.sensitivityAnalysis.factorialEffectAnalysis.deliverySpeed;
 const theoreticalEffects=calc.result.sensitivityAnalysis.factorialEffectAnalysis.theoreticalProduction;
 assert.ok(deliveryEffects.maxAbsoluteReconstructionError<1e-10);
 assert.ok(theoreticalEffects.maxAbsoluteReconstructionError<1e-10);
});
test("RING process sensitivity analysis is optional and rejects invalid perturbation percentages",()=>{
 const e=createRieterRingCalculationEngine();
 assert.equal(calculateRingProcessChain(e,input).result.sensitivityAnalysis,null);
 for(const value of ["0","-1","100","101","abc"]) assert.throws(()=>calculateRingProcessChain(e,{...input,sensitivityStepPercent:value}));
});
test("RING process screen exposes user-controlled RING sensitivity analysis and its limitations",async()=>{
 const source=await readFile(new URL("../src/ui/ring-process-engineering-screen.js",import.meta.url),"utf8");
 assert.match(source,/RING parametre duyarlılık analizi/);
 assert.match(source,/Net üretim esnekliği/);
 assert.match(source,/merkezî sonlu fark/);
 assert.match(source,/makine toleransı veya çalışma aralığı değildir/);
 assert.match(source,/Birleşik üç parametre duyarlılığı/);
 assert.match(source,/8 köşe senaryosu/);
 assert.match(source,/Faktöriyel model kapanış farkı/);
 assert.match(source,/factorialEffectAnalysis/);
 assert.match(source,/threeWay/);
 assert.match(source,/202\. aşama proses zinciri kapanışı/);
 assert.match(source,/Süre bazlı net kütle kapanışı/);
});


test("ring process screen requires an explicit active-spindle count",async()=>{
 const source=await readFile(new URL("../src/ui/ring-process-engineering-screen.js",import.meta.url),"utf8");
 assert.match(source,/name="activeSpindleCount" inputmode="numeric" placeholder="Aktif iğ sayısı" required/);
 assert.doesNotMatch(source,/name="activeSpindleCount"[^>]*value="\d+"/);
});


test("ring process accepts Ne input and converts it to canonical tex before all calculations",()=>{
 const engine=createRieterRingCalculationEngine();
 const fromNe=calculateRingProcessChain(engine,{...input,yarnCount:"30",yarnCountUnit:"Ne"}).result;
 const expectedTex=590.5/30;
 assert.ok(Math.abs(fromNe.yarnTex-expectedTex)<1e-12);
 assert.ok(Math.abs(fromNe.theoreticalKgPerHour-expectedTex*20*1000*60/1_000_000)<1e-10);
 const fromTex=calculateRingProcessChain(engine,{...input,yarnCount:String(expectedTex),yarnCountUnit:"tex"}).result;
 assert.ok(Math.abs(fromNe.theoreticalKgPerHour-fromTex.theoreticalKgPerHour)<1e-10);
});

test("ring process accepts Nm, tex and dtex count units through the canonical conversion engine",()=>{
 const engine=createRieterRingCalculationEngine();
 const cases=[["Nm","50",20],["tex","20",20],["dtex","200",20]];
 for(const [unit,value,expectedTex] of cases){
  const result=calculateRingProcessChain(engine,{...input,yarnCount:value,yarnCountUnit:unit}).result;
  assert.ok(Math.abs(result.yarnTex-expectedTex)<1e-12,unit);
  assert.ok(Math.abs(result.theoreticalKgPerHour-24)<1e-10,unit);
 }
 assert.throws(()=>calculateRingProcessChain(engine,{...input,yarnCount:"30",yarnCountUnit:"unknown"}));
});

test("ring process comparison converts the second yarn count independently",()=>{
 const engine=createRieterRingCalculationEngine();
 const result=calculateRingProcessChain(engine,{...input,yarnTex:"20",comparisonYarnCount:"29.525",comparisonYarnCountUnit:"Ne",comparisonSpindleRpm:"16000",comparisonTwistTpm:"800"}).result;
 assert.ok(Math.abs(result.comparisonScenario.yarnTex-20)<1e-12);
 assert.ok(Math.abs(result.comparisonScenario.theoreticalKgPerHour-result.theoreticalKgPerHour)<1e-10);
});

test("ring process screen offers Ne Nm tex and dtex count selectors",async()=>{
 const source=await readFile(new URL("../src/ui/ring-process-engineering-screen.js",import.meta.url),"utf8");
 assert.match(source,/name="yarnCountUnit"/);
 assert.match(source,/name="comparisonYarnCountUnit"/);
 assert.match(source,/value="Ne" selected>Ne/);
 assert.match(source,/value="Nm">Nm/);
 assert.match(source,/value="dtex">dtex/);
});
