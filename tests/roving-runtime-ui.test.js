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
 measurements_rovingCount:"499;500;501",measurements_yarnCount:"24,9;25;25,1",measurements_spindleRpm:"17990;18000;18010",measurements_twistTpm:"798;800;802",measurements_grossBobbinGrams:"1248;1250;1252"};
 const result=calculateRovingRuntimeMeasurementUncertainty(e,raw);
 assert.equal(result.method,"FIRST_ORDER_RSS_INDEPENDENT");
 assert.equal(result.inputs.length,5);
 assert.deepEqual(Object.keys(result.outputs),["totalDraft","feedSpeedMPerMin","runtimeMinutes","machineConsumptionKgPerHour","packageLengthM"]);
 for(const output of Object.values(result.outputs)){
  assert.ok(Number.isFinite(output.nominal));
  assert.ok(Number.isFinite(output.combinedStandardUncertainty));
  assert.ok(output.combinedStandardUncertainty>0);
  assert.equal(output.contributingInputCount,5);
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

test("roving capacity efficiency field is optional when the UI promises a 100 percent default",async()=>{
 const {renderRovingCalculationsScreen}=await import("../src/ui/roving-calculations-screen.js");
 const app={innerHTML:"",querySelectorAll:()=>[]};
 renderRovingCalculationsScreen(createRieterRingCalculationEngine(),app);
 const field=app.innerHTML.match(/<input name="efficiencyPercent"[^>]*>/);
 assert.ok(field,"efficiency field should render");
 assert.equal(field[0].includes(" required"),false);
 assert.match(app.innerHTML,/Verim senaryosu/);
});

test("roving calculation center summary matches its nine visible cards", async () => {
 const { readFile } = await import("node:fs/promises");
 const source = await readFile(new URL("../src/ui/roving-calculations-screen.js", import.meta.url), "utf8");
 assert.match(source, /Dokuz hesaplama grubu/);
 assert.equal((source.match(/\$\{card\(/g) || []).length, 9);
});
