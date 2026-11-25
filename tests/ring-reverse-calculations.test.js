import test from "node:test";
import assert from "node:assert/strict";
import {
 targetElastaneFromSheath,requiredUndraftedElastaneTex,requiredDeliverySpeedForProduction,
 requiredSpindlesForProduction,productionForDuration,durationForTargetProduction,
 copCountForTargetMass,shiftEnergy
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
test("shift production, target duration, cop count and energy",()=>{
 assert.equal(productionForDuration(24,8).totalKg,192);
 assert.equal(durationForTargetProduction(192,24).durationHours,8);
 assert.equal(copCountForTargetMass(10,500).requiredWholeCopCount,20);
 assert.equal(shiftEnergy(120,8).energyKWh,960);
});
