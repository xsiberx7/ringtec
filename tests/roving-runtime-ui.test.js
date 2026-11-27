import test from"node:test";import assert from"node:assert/strict";
import{createRieterRingCalculationEngine}from"../src/core/rieter-ring-calculation-engine.js";
import{calculateRovingRuntime,formatDuration,parseLocalizedNumber}from"../src/ui/roving-runtime-form.js";
test("localized number parser accepts decimal comma and rejects invalid values",()=>{assert.equal(parseLocalizedNumber("12,5","Değer"),12.5);assert.throws(()=>parseLocalizedNumber("","Değer"));assert.throws(()=>parseLocalizedNumber("x","Değer"));});
test("duration formatting includes days hours and minutes",()=>{assert.equal(formatDuration(4000),"2 gün 18 saat 40 dakika");assert.equal(formatDuration(61),"1 saat 1 dakika");assert.equal(formatDuration(0),"0 dakika");});
test("full bobbin calculation uses canonical engine and 1824 active spindles",()=>{const e=createRieterRingCalculationEngine(),r=calculateRovingRuntime(e,{rovingCount:"500",rovingUnit:"tex",yarnCount:"25",yarnUnit:"tex",grossBobbinGrams:"1250",cardboardTubeTareGrams:"80",spindleRpm:"18000",twistTpm:"800",machineSpindleCount:"1824",activeSpindleCount:"1824",remainingMode:"full"});assert.equal(r.netRovingGrams,1170);assert.equal(r.packageLengthM,2340);assert.equal(r.feedSpeedMPerMin,1.125);assert.equal(r.runtimeMinutes,2080);assert.ok(r.machineConsumptionKgPerHour>0);assert.ok(r.estimatedEndAt instanceof Date);});
test("part-used bobbin calculation uses remaining net mass",()=>{const e=createRieterRingCalculationEngine(),r=calculateRovingRuntime(e,{rovingCount:"500",rovingUnit:"tex",yarnCount:"25",yarnUnit:"tex",remainingNetRovingGrams:"585",spindleRpm:"18000",twistTpm:"800",machineSpindleCount:"1824",activeSpindleCount:"1800",remainingMode:"remaining"});assert.equal(r.packageLengthM,1170);assert.equal(r.runtimeMinutes,1040);});
test("invalid gross and tare weights are rejected",()=>{const e=createRieterRingCalculationEngine();assert.throws(()=>calculateRovingRuntime(e,{rovingCount:"500",rovingUnit:"tex",yarnCount:"25",yarnUnit:"tex",grossBobbinGrams:"1000",cardboardTubeTareGrams:"1100",spindleRpm:"18000",twistTpm:"800",machineSpindleCount:"1824",activeSpindleCount:"1824",remainingMode:"full"}));});
test("active spindle count cannot exceed installed spindle count",()=>{const e=createRieterRingCalculationEngine();assert.throws(()=>calculateRovingRuntime(e,{rovingCount:"500",rovingUnit:"tex",yarnCount:"25",yarnUnit:"tex",grossBobbinGrams:"1250",cardboardTubeTareGrams:"80",spindleRpm:"18000",twistTpm:"800",machineSpindleCount:"1824",activeSpindleCount:"1825",remainingMode:"full"}));});

test("roving runtime uncertainty propagates repeated count, RPM, twist and package measurements",async()=>{
 const {calculateRovingRuntimeMeasurementUncertainty}=await import("../src/ui/roving-runtime-form.js");
 const e=createRieterRingCalculationEngine();
 const raw={rovingCount:"500",rovingUnit:"tex",yarnCount:"25",yarnUnit:"tex",grossBobbinGrams:"1250",cardboardTubeTareGrams:"80",spindleRpm:"18000",twistTpm:"800",machineSpindleCount:"1824",activeSpindleCount:"1800",remainingMode:"full",
 measurements_rovingCount:"499;500;501",measurements_yarnCount:"24,9;25;25,1",measurements_spindleRpm:"17990;18000;18010",measurements_twistTpm:"798;800;802",measurements_grossBobbinGrams:"1248;1250;1252",measurements_cardboardTubeTareGrams:"79;80;81"};
 const result=calculateRovingRuntimeMeasurementUncertainty(e,raw);
 assert.equal(result.method,"FIRST_ORDER_RSS_INDEPENDENT");
 assert.equal(result.inputs.length,6);
 assert.ok(result.inputs.some(input=>input.key==="cardboardTubeTareGrams"));
 assert.ok(result.inputEffects.some(input=>input.key==="cardboardTubeTareGrams"));
 assert.deepEqual(Object.keys(result.outputs),["totalDraft","feedSpeedMPerMin","runtimeMinutes","machineConsumptionKgPerHour","packageLengthM"]);
 for(const output of Object.values(result.outputs)){
  assert.ok(Number.isFinite(output.nominal));
  assert.ok(Number.isFinite(output.combinedStandardUncertainty));
  assert.ok(output.combinedStandardUncertainty>0);
  assert.equal(output.contributingInputCount,6);
 }
 assert.equal(result.derivativeStability.runtimeMinutes.relativeStepFactors.length,5);
 assert.ok(Object.isFrozen(result)&&Object.isFrozen(result.outputs));
});

test("roving runtime uncertainty supports remaining package mass and validates measurement series",async()=>{
 const {calculateRovingRuntimeMeasurementUncertainty}=await import("../src/ui/roving-runtime-form.js");
 const e=createRieterRingCalculationEngine();
 const raw={rovingCount:"500",rovingUnit:"tex",yarnCount:"25",yarnUnit:"tex",remainingNetRovingGrams:"585",spindleRpm:"18000",twistTpm:"800",machineSpindleCount:"1824",activeSpindleCount:"1800",remainingMode:"remaining",measurements_remainingNetRovingGrams:"584;585;586"};
 const result=calculateRovingRuntimeMeasurementUncertainty(e,raw);
 assert.equal(result.inputs[0].key,"remainingNetRovingGrams");
 assert.ok(result.outputs.runtimeMinutes.combinedStandardUncertainty>0);
 assert.throws(()=>calculateRovingRuntimeMeasurementUncertainty(e,{...raw,measurements_remainingNetRovingGrams:"585"}),/en az iki/);
 assert.throws(()=>calculateRovingRuntimeMeasurementUncertainty(e,{...raw,measurements_remainingNetRovingGrams:"585;0"}),/sıfırdan büyük/);
 assert.throws(()=>calculateRovingRuntimeMeasurementUncertainty(e,{...raw,measurements_remainingNetRovingGrams:""}),/en az bir tekrarlı/);
 const zeroTare={...raw,remainingMode:"full",grossBobbinGrams:"1250",cardboardTubeTareGrams:"0",remainingNetRovingGrams:"",measurements_remainingNetRovingGrams:"",measurements_cardboardTubeTareGrams:"0,1;0,2;0,1"};
 const zeroTareResult=calculateRovingRuntimeMeasurementUncertainty(e,zeroTare);
 assert.ok(Number.isFinite(zeroTareResult.outputs.runtimeMinutes.combinedStandardUncertainty));
});

test("fitil calculation center exposes RING runtime and repeated-measurement analysis",async()=>{
 const {readFile}=await import("node:fs/promises");
 const source=await readFile(new URL("../src/ui/roving-calculations-screen.js",import.meta.url),"utf8");
 assert.match(source,/9\. RING fitil bobini çalışma ve besleme analizi/);
 assert.match(source,/calculateRovingRuntimeMeasurementUncertainty/);
 assert.match(source,/measurements_spindleRpm/);
 assert.match(source,/Birleşik std\. belirsizlik/);
});

test("roving runtime screen requires explicit total and active spindle counts",async()=>{
 const {readFile}=await import("node:fs/promises");
 const source=await readFile(new URL("../src/main.js",import.meta.url),"utf8");
 assert.match(source,/name="machineSpindleCount"[^>]*placeholder="Örn\. doğrulanmış iğ sayısı" required/);
 assert.match(source,/name="activeSpindleCount"[^>]*placeholder="Örn\. doğrulanmış iğ sayısı" required/);
 assert.doesNotMatch(source,/name="(?:machineSpindleCount|activeSpindleCount)"[^>]*value="\d+"/);
});

test("RING fitil tüketimi uses editable spindle counts rather than a fixed machine count",()=>{
 const e=createRieterRingCalculationEngine();
 const base={rovingCount:"500",rovingUnit:"tex",yarnCount:"25",yarnUnit:"tex",grossBobbinGrams:"1250",cardboardTubeTareGrams:"80",spindleRpm:"18000",twistTpm:"800",remainingMode:"full"};
 const a=calculateRovingRuntime(e,{...base,machineSpindleCount:"1824",activeSpindleCount:"900"});
 const b=calculateRovingRuntime(e,{...base,machineSpindleCount:"1200",activeSpindleCount:"900"});
 const c=calculateRovingRuntime(e,{...base,machineSpindleCount:"1200",activeSpindleCount:"450"});
 assert.equal(a.machineConsumptionKgPerHour,b.machineConsumptionKgPerHour);
 assert.ok(Math.abs(c.machineConsumptionKgPerHour*2-b.machineConsumptionKgPerHour)<1e-10);
 assert.throws(()=>calculateRovingRuntime(e,{...base,machineSpindleCount:"900",activeSpindleCount:"901"}));
});

test("RING fitil consumption requires editable installed and active spindle counts",async()=>{
 const {readFile}=await import("node:fs/promises");
 const {validateSpindleCounts}=await import("../src/ui/input-validation.js");
 const source=await readFile(new URL("../src/ui/roving-calculations-screen.js",import.meta.url),"utf8");
 assert.match(source,/Makinenin toplam iğ sayısı/);
 assert.match(source,/Aktif iğ sayısı/);
 assert.match(source,/validateSpindleCounts\(machineSpindleCount,spindleCount\)/);
 assert.equal(validateSpindleCounts(1200,900),true);
 assert.throws(()=>validateSpindleCounts(900,901),/toplam iğ sayısını aşamaz/);
 assert.throws(()=>validateSpindleCounts(1200,900.5),/pozitif bir tam sayı/);
});
