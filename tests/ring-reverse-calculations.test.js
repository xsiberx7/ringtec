import test from "node:test";
import assert from "node:assert/strict";
import {
 targetElastaneFromSheath,requiredUndraftedElastaneTex,requiredDeliverySpeedForProduction,
 requiredSpindlesForProduction,productionForDuration,durationForTargetProduction,
 copCountForTargetMass
} from "../src/core/ring-reverse-calculations.js";
test("reverse solves elastane final share and undrafted tex",()=>{
 const a=targetElastaneFromSheath(19,5);assert.equal(a.finalElastaneTex,1);assert.equal(a.totalYarnTex,20);
 assert.equal(requiredUndraftedElastaneTex(19,5,4).undraftedElastaneTex,4);
 assert.throws(()=>targetElastaneFromSheath(19,100));
});
test("reverse solves delivery speed and spindle requirement",()=>{
 assert.equal(requiredDeliverySpeedForProduction({targetKgPerHour:24,yarnTex:20,spindleCount:1000}).deliverySpeedMMin,20);
 assert.equal(requiredSpindlesForProduction({targetKgPerHour:24,yarnTex:20,deliverySpeedMMin:20}).minimumWholeSpindles,1000);
});
test("shift production, target duration and cop count",()=>{
 assert.equal(productionForDuration(24,8).totalKg,192);
 assert.equal(durationForTargetProduction(192,24).durationHours,8);
 assert.equal(copCountForTargetMass(10,500).requiredWholeCopCount,20);
});

\ntest("reverse calculations reject overflowed and underflowed derived values", () => {
  assert.throws(() => targetElastaneFromSheath(Number.MAX_VALUE, 50), /sonlu/);
  assert.throws(() => targetElastaneFromSheath(Number.MAX_VALUE, 99), /sonlu/);
  assert.throws(() => requiredUndraftedElastaneTex(Number.MAX_VALUE, 50, 2), /sonlu/);
  assert.throws(() => requiredDeliverySpeedForProduction({
    targetKgPerHour: Number.MAX_VALUE, yarnTex: Number.MIN_VALUE, spindleCount: 1
  }), /sonlu/);
  assert.throws(() => requiredDeliverySpeedForProduction({
    targetKgPerHour: Number.MIN_VALUE, yarnTex: Number.MAX_VALUE, spindleCount: 1
  }), /sonlu ve sıfırdan büyük/);
  assert.throws(() => requiredSpindlesForProduction({
    targetKgPerHour: Number.MAX_VALUE, yarnTex: Number.MIN_VALUE, deliverySpeedMMin: 1
  }), /sonlu/);
  assert.throws(() => requiredSpindlesForProduction({
    targetKgPerHour: 1e16, yarnTex: 1, deliverySpeedMMin: 1
  }), /güvenli tam sayı/);
  assert.throws(() => productionForDuration(Number.MAX_VALUE, 2), /sonlu/);
  assert.throws(() => durationForTargetProduction(Number.MAX_VALUE, Number.MIN_VALUE), /sonlu/);
  assert.throws(() => copCountForTargetMass(Number.MAX_VALUE, Number.MIN_VALUE), /sonlu/);
  assert.throws(() => copCountForTargetMass(1e16, 1), /güvenli tam sayı/);
});
