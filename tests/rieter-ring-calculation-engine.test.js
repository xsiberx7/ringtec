import test from "node:test";
import assert from "node:assert/strict";
import { createRieterRingCalculationEngine } from "../src/core/rieter-ring-calculation-engine.js";
import { createCoreYarnCalculationDefinitions } from "../src/core/register-core-yarn-calculations.js";
import { coreYarnComposition, elastaneDraftContribution, ringYarnProductionKgPerHour, coreYarnComponentConsumption, ringTwistFromSpeed, ringDeliveryFromTwist, ringTravellerSpeedMPerSec, specificEnergyKWhPerKg } from "../src/core/core-yarn-calculations.js";

test("canonical Rieter RING engine registers roving, core-yarn and reverse modules together",()=>{
 const engine=createRieterRingCalculationEngine();
 assert.equal(engine.domain,"ring-spinning");
 assert.equal(engine.list().length,29);
 assert.ok(engine.has("ring.roving.total-draft"));
 assert.ok(engine.has("ring.core-yarn.final-elastane-from-draft"));
 assert.ok(engine.has("ring.energy.specific"));
 assert.ok(engine.has("ring.reverse.shift-energy"));
});

test("core-yarn engine values match existing helper outputs",()=>{
 const engine=createRieterRingCalculationEngine();
 const comp=coreYarnComposition(20,2);
 assert.equal(engine.run("ring.core-yarn.sheath-tex",{totalYarnTex:20,elastanePercent:2}).value,comp.sheathTex);
 assert.equal(engine.run("ring.core-yarn.elastane-tex",{totalYarnTex:20,elastanePercent:2}).value,comp.elastaneTex);
 assert.equal(engine.run("ring.core-yarn.final-elastane-from-draft",{undraftedElastaneTex:2,draftRatio:4}).value,elastaneDraftContribution(2,4).finalElastaneTex);
 assert.equal(engine.run("ring.production.theoretical",{yarnTex:20,deliverySpeedMMin:20,spindleCount:1000}).value,ringYarnProductionKgPerHour({yarnTex:20,deliverySpeedMMin:20,spindleCount:1000}).theoreticalKgPerHour);
});

test("core-yarn component consumption and ring calculations preserve helper parity",()=>{
 const engine=createRieterRingCalculationEngine(), input={sheathTex:19.6,finalElastaneTex:0.4,deliverySpeedMMin:20,spindleCount:1000,efficiencyPercent:90};
 const c=coreYarnComponentConsumption(input);
 assert.equal(engine.run("ring.core-yarn.sheath-consumption",input).value,c.sheathKgPerHour);
 assert.equal(engine.run("ring.core-yarn.elastane-consumption",input).value,c.elastaneKgPerHour);
 assert.equal(engine.run("ring.core-yarn.total-consumption",input).value,c.totalKgPerHour);
 assert.equal(engine.run("ring.twist.from-speed",{spindleRpm:18000,deliverySpeedMMin:20}).value,ringTwistFromSpeed(18000,20).twistTpm);
 assert.equal(engine.run("ring.delivery.from-twist",{spindleRpm:18000,twistTpm:900}).value,ringDeliveryFromTwist(18000,900).deliverySpeedMMin);
 assert.equal(engine.run("ring.traveller.speed",{spindleRpm:18000,ringDiameterMm:40}).value,ringTravellerSpeedMPerSec(18000,40));
 assert.match(engine.get("ring.traveller.speed").formula,/1000/);
 assert.equal(engine.run("ring.energy.specific",{powerKw:50,productionKgPerHour:100}).value,specificEnergyKWhPerKg(50,100));
});

test("engine rejects invalid elastane, non-finite and undeclared inputs",()=>{
 const engine=createRieterRingCalculationEngine();
 assert.throws(()=>engine.run("ring.core-yarn.final-elastane-from-draft",{undraftedElastaneTex:2,draftRatio:1}));
 assert.throws(()=>engine.run("ring.production.theoretical",{yarnTex:20,deliverySpeedMMin:20,spindleCount:1000,extra:1}),/Unknown inputs/);
 assert.throws(()=>engine.run("ring.production.theoretical",{yarnTex:20,deliverySpeedMMin:20,spindleCount:1.5}));
 assert.throws(()=>engine.run("ring.core-yarn.sheath-tex",{totalYarnTex:20,elastanePercent:101}));
});
