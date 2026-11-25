import test from "node:test";
import assert from "node:assert/strict";
import { createRieterRingCalculationEngine } from "../src/core/rieter-ring-calculation-engine.js";
import {
 targetElastaneFromSheath, requiredUndraftedElastaneTex,
 requiredDeliverySpeedForProduction, requiredSpindlesForProduction,
 productionForDuration, durationForTargetProduction, copCountForTargetMass, shiftEnergy
} from "../src/core/ring-reverse-calculations.js";

test("canonical Rieter RING engine registers reverse calculations with existing modules",()=>{
 const engine=createRieterRingCalculationEngine();
 assert.equal(engine.list().length,29);
 assert.ok(engine.has("ring.roving.total-draft"));
 assert.ok(engine.has("ring.core-yarn.total-consumption"));
 assert.ok(engine.has("ring.reverse.shift-energy"));
});

test("reverse elastane calculations preserve existing helper parity",()=>{
 const engine=createRieterRingCalculationEngine();
 assert.equal(engine.run("ring.reverse.final-elastane-tex",{sheathTex:19.6,targetElastanePercent:2}).value,targetElastaneFromSheath(19.6,2).finalElastaneTex);
 assert.equal(engine.run("ring.reverse.undrafted-elastane-tex",{sheathTex:19.6,targetElastanePercent:2,draftRatio:4}).value,requiredUndraftedElastaneTex(19.6,2,4).undraftedElastaneTex);
});

test("reverse production and count calculations preserve helper parity",()=>{
 const engine=createRieterRingCalculationEngine();
 const delivery={targetKgPerHour:30,yarnTex:20,spindleCount:1200,efficiencyPercent:90};
 assert.equal(engine.run("ring.reverse.required-delivery-speed",delivery).value,requiredDeliverySpeedForProduction(delivery).deliverySpeedMMin);
 const spindles={targetKgPerHour:30,yarnTex:20,deliverySpeedMMin:20,efficiencyPercent:90};
 assert.equal(engine.run("ring.reverse.required-spindles",spindles).value,requiredSpindlesForProduction(spindles).minimumWholeSpindles);
 assert.equal(engine.run("ring.reverse.production-for-duration",{kgPerHour:25,durationHours:7.5}).value,productionForDuration(25,7.5).totalKg);
 assert.equal(engine.run("ring.reverse.duration-for-target",{targetKg:500,kgPerHour:25}).value,durationForTargetProduction(500,25).durationHours);
 assert.equal(engine.run("ring.reverse.cop-count",{targetNetKg:100,netCopGrams:2500}).value,copCountForTargetMass(100,2500).requiredWholeCopCount);
 assert.equal(engine.run("ring.reverse.shift-energy",{powerKw:80,runtimeHours:8}).value,shiftEnergy(80,8).energyKWh);
});

test("reverse calculations enforce positive, bounded and integer inputs",()=>{
 const engine=createRieterRingCalculationEngine();
 assert.throws(()=>engine.run("ring.reverse.final-elastane-tex",{sheathTex:20,targetElastanePercent:100}));
 assert.throws(()=>engine.run("ring.reverse.undrafted-elastane-tex",{sheathTex:20,targetElastanePercent:2,draftRatio:1}));
 assert.throws(()=>engine.run("ring.reverse.required-spindles",{targetKgPerHour:20,yarnTex:20,deliverySpeedMMin:20,efficiencyPercent:0}));
 assert.throws(()=>engine.run("ring.reverse.cop-count",{targetNetKg:10,netCopGrams:0}));
 assert.throws(()=>engine.run("ring.reverse.shift-energy",{powerKw:10,runtimeHours:-1}));
});
