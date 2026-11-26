import test from "node:test";
import assert from "node:assert/strict";
import { createRieterRingCalculationEngine } from "../src/core/rieter-ring-calculation-engine.js";
import {
  coreYarnComposition, elastaneDraftContribution, elastaneDraftFromSpeeds,
  elastaneFeedSpeed, coreYarnFromComponents, ringYarnProductionKgPerHour,
  coreYarnComponentConsumption, ringTwistFromSpeed, ringDeliveryFromTwist,
  ringTravellerSpeedMPerSec
} from "../src/core/core-yarn-calculations.js";

test("core yarn composition separates sheath and elastane shares", () => {
  assert.deepEqual(coreYarnComposition(20, 5), {
    totalYarnTex: 20, elastanePercent: 5, elastaneTex: 1, sheathTex: 19, sheathPercent: 95
  });
  assert.throws(() => coreYarnComposition(20, 101));
});

test("elastane draft is based on delivery/feed speed and linear density", () => {
  assert.deepEqual(elastaneDraftContribution(4, 4), {
    undraftedElastaneTex: 4, draftRatio: 4, finalElastaneTex: 1
  });
  assert.equal(elastaneDraftFromSpeeds(120, 30).draftRatio, 4);
  assert.equal(elastaneFeedSpeed(120, 4).feedSpeedMMin, 30);
  assert.throws(() => elastaneDraftContribution(4, 1));
  assert.throws(() => elastaneDraftFromSpeeds(30, 30));
});

test("core yarn count and component percentages are reconstructed", () => {
  const r = coreYarnFromComponents(19, 4, 4);
  assert.equal(r.totalYarnTex, 20);
  assert.equal(r.finalElastaneTex, 1);
  assert.equal(r.elastanePercent, 5);
  assert.equal(r.sheathPercent, 95);
});

test("ring yarn theoretical and efficiency-adjusted production", () => {
  const r = ringYarnProductionKgPerHour({
    yarnTex: 20, deliverySpeedMMin: 20, spindleCount: 1000, efficiencyPercent: 90
  });
  assert.equal(r.theoreticalKgPerHour, 24);
  assert.equal(r.scenarioKgPerHour, 21.6);
  assert.throws(() => ringYarnProductionKgPerHour({yarnTex:20,deliverySpeedMMin:20,spindleCount:0}));
});

test("core yarn component consumption sums to total production", () => {
  const r = coreYarnComponentConsumption({
    sheathTex: 19, finalElastaneTex: 1, deliverySpeedMMin: 20, spindleCount: 1000
  });
  assert.equal(r.sheathKgPerHour, 22.8);
  assert.equal(r.elastaneKgPerHour, 1.2);
  assert.equal(r.totalKgPerHour, 24);
  assert.equal(r.elastanePercent, 5);
});

test("ring twist and delivery are reciprocal", () => {
  assert.equal(ringTwistFromSpeed(12000, 20).twistTpm, 600);
  assert.equal(ringDeliveryFromTwist(12000, 600).deliverySpeedMMin, 20);
});

test("ring traveller surface speed is calculated", () => {
  assert.ok(Math.abs(ringTravellerSpeedMPerSec(18000, 45) - Math.PI * 0.045 * 300) < 1e-10);
});

import { elastaneConsumptionKgPerHour, elastaneBobbinLengthM, elastaneBobbinNetMassGrams, elastaneBobbinsForTargetMass, elastaneBobbinRuntimeMinutes, elastaneMassForTargetYarnKg } from "../src/core/core-yarn-calculations.js";
test("Lycra dtex consumption and package calculations", () => {
 assert.equal(elastaneConsumptionKgPerHour({elastaneDtex:40,feedSpeedMMin:30,spindleCount:1000}).theoreticalKgPerHour,7.2);
 assert.equal(elastaneBobbinLengthM(400,40).lengthM,100000);
 assert.equal(elastaneBobbinNetMassGrams(100000,40).netMassGrams,400);
 assert.equal(elastaneBobbinRuntimeMinutes(400,40,30).runtimeMinutes,100000/30);
 assert.equal(elastaneBobbinsForTargetMass(1,400).requiredWholeBobbinCount,3);
 assert.equal(elastaneMassForTargetYarnKg(100,5).requiredElastaneKg,5);
});

test("ring delivery and twist conversions remain reciprocal across representative inputs", () => {
 for (const [rpm, tpm] of [[12000, 600], [18000, 900], [24000, 1200]]) {
  const delivery = ringDeliveryFromTwist(rpm, tpm).deliverySpeedMMin;
  const recovered = ringTwistFromSpeed(rpm, delivery).twistTpm;
  assert.ok(Math.abs(recovered - tpm) < 1e-10);
  assert.ok(Math.abs(delivery * tpm - rpm) < 1e-10);
 }
});

test("twist, delivery and theoretical output reject overflowed results", () => {
 assert.throws(() => ringDeliveryFromTwist(Number.MAX_VALUE, Number.MIN_VALUE), /sonlu/);
 assert.throws(() => ringTwistFromSpeed(Number.MAX_VALUE, Number.MIN_VALUE), /sonlu/);
 assert.throws(() => ringYarnProductionKgPerHour({
  yarnTex: Number.MAX_VALUE, deliverySpeedMMin: Number.MAX_VALUE,
  spindleCount: 1000
 }), /sonlu/);
 assert.equal(ringYarnProductionKgPerHour({
  yarnTex: 20, deliverySpeedMMin: 20, spindleCount: 100, efficiencyPercent: 0
 }).scenarioKgPerHour, 0);
});


test("Lycra package and consumption calculations reject overflow, underflow and unsafe counts", () => {
  assert.throws(() => elastaneBobbinLengthM(Number.MAX_VALUE, Number.MIN_VALUE), /sonlu/);
  assert.throws(() => elastaneBobbinLengthM(Number.MIN_VALUE, Number.MAX_VALUE), /sonlu ve sıfırdan büyük/);
  assert.throws(() => elastaneBobbinNetMassGrams(Number.MAX_VALUE, Number.MAX_VALUE), /sonlu/);
  assert.throws(() => elastaneBobbinRuntimeMinutes(Number.MAX_VALUE, Number.MIN_VALUE, Number.MIN_VALUE), /sonlu/);
  assert.throws(() => elastaneConsumptionKgPerHour({elastaneDtex:Number.MAX_VALUE,feedSpeedMMin:Number.MAX_VALUE,spindleCount:1000}), /sonlu/);
  assert.throws(() => elastaneBobbinsForTargetMass(Number.MAX_VALUE, Number.MIN_VALUE), /sonlu/);
  assert.throws(() => elastaneBobbinsForTargetMass(1e16, 1), /güvenli tam sayı/);
  assert.throws(() => elastaneMassForTargetYarnKg(Number.MAX_VALUE, 50), /sonlu/);
});


test("core-yarn component mass balance reconciles count, share and hourly consumption", () => {
  for (const [sheathTex, undraftedTex, draft] of [[19, 4, 4], [28.5, 6, 3], [9.6, 2, 2.5]]) {
    const composition = coreYarnFromComponents(sheathTex, undraftedTex, draft);
    const split = coreYarnComposition(composition.totalYarnTex, composition.elastanePercent);
    assert.ok(Math.abs(split.sheathTex - sheathTex) < 1e-12);
    assert.ok(Math.abs(split.elastaneTex - composition.finalElastaneTex) < 1e-12);
    assert.ok(Math.abs(composition.sheathPercent + composition.elastanePercent - 100) < 1e-12);
    const consumption = coreYarnComponentConsumption({
      sheathTex, finalElastaneTex: composition.finalElastaneTex,
      deliverySpeedMMin: 18, spindleCount: 1200, efficiencyPercent: 87
    });
    assert.ok(Math.abs(consumption.totalKgPerHour -
      (consumption.sheathKgPerHour + consumption.elastaneKgPerHour)) < 1e-12);
    assert.ok(Math.abs(consumption.elastanePercent - composition.elastanePercent) < 1e-12);
  }
});

test("core-yarn composition and consumption reject non-finite derived results", () => {
  assert.throws(() => coreYarnComposition(Number.MAX_VALUE, 50), /sonlu/);
  assert.throws(() => elastaneDraftContribution(Number.MIN_VALUE, 2), /sonlu/);
  assert.throws(() => coreYarnFromComponents(Number.MAX_VALUE, Number.MAX_VALUE, 2), /sonlu/);
  assert.throws(() => coreYarnComponentConsumption({
    sheathTex: Number.MAX_VALUE, finalElastaneTex: 1,
    deliverySpeedMMin: Number.MAX_VALUE, spindleCount: 1000
  }), /sonlu/);
});


test('özlü iplik toplam üretimi kılıf ve elastan tüketiminin toplamına eşittir',()=>{
 for(const input of [
  {sheathTex:19,finalElastaneTex:1,deliverySpeedMMin:20,spindleCount:1000,efficiencyPercent:90},
  {sheathTex:28.5,finalElastaneTex:2,deliverySpeedMMin:24,spindleCount:800,efficiencyPercent:87},
  {sheathTex:9.6,finalElastaneTex:0.8,deliverySpeedMMin:30,spindleCount:1200,efficiencyPercent:95}
 ]){
  const result=coreYarnComponentConsumption(input);
  const production=ringYarnProductionKgPerHour({
   yarnTex:input.sheathTex+input.finalElastaneTex,
   deliverySpeedMMin:input.deliverySpeedMMin,spindleCount:input.spindleCount,
   efficiencyPercent:input.efficiencyPercent
  });
  assert.ok(Math.abs(result.totalKgPerHour-production.scenarioKgPerHour)<1e-10);
  assert.ok(Math.abs(result.sheathKgPerHour+result.elastaneKgPerHour-result.totalKgPerHour)<1e-12);
 }
});


import { toTex, fromTex } from "../src/core/units.js";
import {
  ringYarnCountConversion, coreYarnCompositionFromCount, coreYarnCountFromComponents
} from "../src/core/core-yarn-calculations.js";

test("ring yarn count conversions use the canonical Nm Ne Tex and dTex definitions", () => {
  for (const unit of ["Nm", "Ne", "Tex", "dTex"]) {
    const start = unit === "Nm" ? 30 : unit === "Ne" ? 20 : unit === "Tex" ? 25 : 250;
    const tex = toTex(start, unit);
    const roundTrip = ringYarnCountConversion(start, unit, unit);
    assert.ok(Math.abs(roundTrip.convertedValue - start) < 1e-12);
    for (const target of ["Nm", "Ne", "Tex", "dTex"]) {
      const converted = ringYarnCountConversion(start, unit, target);
      assert.ok(Math.abs(toTex(converted.convertedValue, target) - tex) < 1e-10);
      assert.ok(Math.abs(fromTex(tex, target) - converted.convertedValue) < 1e-10);
    }
  }
  assert.throws(() => ringYarnCountConversion(20, "Nm", "unsupported"));
  assert.throws(() => ringYarnCountConversion(0, "Tex", "Nm"));
});

test("core-yarn composition from final count preserves component mass shares", () => {
  const result = coreYarnCompositionFromCount(50, "Nm", 4, "Ne");
  assert.ok(Math.abs(result.totalYarnTex - 20) < 1e-12);
  assert.ok(Math.abs(result.elastaneTex - 0.8) < 1e-12);
  assert.ok(Math.abs(result.sheathTex - 19.2) < 1e-12);
  assert.ok(Math.abs(toTex(result.sheathCountEquivalent, "Ne") - result.sheathTex) < 1e-12);
  assert.ok(Math.abs(toTex(result.elastaneCountEquivalent, "Ne") - result.elastaneTex) < 1e-12);
  assert.throws(() => coreYarnCompositionFromCount(50, "Nm", 100));
});

test("core-yarn final count is reconstructed from mixed-unit sheath and elastane inputs", () => {
  const result = coreYarnCountFromComponents({
    sheathValue: 19.2, sheathUnit: "Tex",
    undraftedElastaneValue: 32, undraftedElastaneUnit: "dTex",
    elastaneDraftRatio: 4, outputUnit: "Nm"
  });
  assert.ok(Math.abs(result.totalYarnTex - 20) < 1e-12);
  assert.ok(Math.abs(result.finalElastaneTex - 0.8) < 1e-12);
  assert.ok(Math.abs(result.totalYarnCount - 50) < 1e-12);
  assert.ok(Math.abs(toTex(result.totalYarnCount, "Nm") - result.totalYarnTex) < 1e-12);
  assert.throws(() => coreYarnCountFromComponents({
    sheathValue: 19, sheathUnit: "Tex", undraftedElastaneValue: 8,
    undraftedElastaneUnit: "dTex", elastaneDraftRatio: 1, outputUnit: "Nm"
  }));
});

test("core-yarn count conversion rejects overflow and underflow through canonical guards", () => {
  assert.throws(() => ringYarnCountConversion(Number.MIN_VALUE, "Nm", "Tex"));
  assert.throws(() => ringYarnCountConversion(Number.MAX_VALUE, "Tex", "dTex"));
});

test("spindle-speed twist calculation is explicitly identified as a nominal approximation",()=>{
 const definition=createRieterRingCalculationEngine().list().find(item=>item.id==="ring.twist.from-speed");
 assert.match(definition.label,/Nominal/);
 assert.match(definition.formula,/kopça gecikmesi.*ihmal/i);
});
