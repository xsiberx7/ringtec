import test from "node:test";import assert from "node:assert/strict";import {createRieterRingCalculationEngine} from "../src/core/rieter-ring-calculation-engine.js";import {calculateYarnTargetPlan} from "../src/ui/yarn-target-planner-screen.js";
const engine=createRieterRingCalculationEngine();
const base={targetCount:"20",targetUnit:"ne",rovingCount:"1",rovingUnit:"ne",twistTpm:"800",spindleRpm:"16000",machineSpindleCount:"1000",activeSpindleCount:"900",efficiencyPercent:"85",frontDiameterMm:"",frontRpm:""};
test("integrated planner connects count, draft, delivery and production calculations",()=>{const r=calculateYarnTargetPlan(engine,base);assert.ok(r.targetTex>0);assert.ok(r.rovingTex>r.targetTex);assert.ok(r.totalDraft>1);assert.equal(r.deliverySpeedMMin,20);assert.ok(r.scenarioKgPerHour<r.theoreticalKgPerHour);assert.equal(r.frontSurfaceSpeedMPerMin,null);});
test("integrated planner accepts optional roller speed pair",()=>{const r=calculateYarnTargetPlan(engine,{...base,frontDiameterMm:"28",frontRpm:"1000"});assert.ok(r.frontSurfaceSpeedMPerMin>0);});
test("integrated planner rejects invalid spindle count or efficiency",()=>{assert.throws(()=>calculateYarnTargetPlan(engine,{...base,activeSpindleCount:"1001"}));assert.throws(()=>calculateYarnTargetPlan(engine,{...base,efficiencyPercent:"0"}));});

test("planner optionally compares roller-derived draft against count-derived draft",()=>{const z={...base,frontZoneDiameterMm:"30",frontZoneRpm:"1200",middleZoneDiameterMm:"30",middleZoneRpm:"600",backZoneDiameterMm:"30",backZoneRpm:"60"};const result=calculateYarnTargetPlan(engine,z);assert.ok(result.rollerDraft>1);});
test("planner rejects incomplete optional roller comparison",()=>{assert.throws(()=>calculateYarnTargetPlan(engine,{...base,frontZoneDiameterMm:"30"}));});

test("planner rejects incomplete optional front roller reference",()=>{assert.throws(()=>calculateYarnTargetPlan(engine,{...base,frontDiameterMm:"28"}));});
test("planner rejects nonpositive optional roller values",()=>{assert.throws(()=>calculateYarnTargetPlan(engine,{...base,frontZoneDiameterMm:"30",frontZoneRpm:"1200",middleZoneDiameterMm:"30",middleZoneRpm:"600",backZoneDiameterMm:"30",backZoneRpm:"0"}));});
test("planner rejects invalid required numeric inputs",()=>{assert.throws(()=>calculateYarnTargetPlan(engine,{...base,spindleRpm:"NaN"}));});
test("planner exposes break draft, main draft and canonical roller comparison",()=>{const z={...base,frontZoneDiameterMm:"30",frontZoneRpm:"1200",middleZoneDiameterMm:"30",middleZoneRpm:"600",backZoneDiameterMm:"30",backZoneRpm:"60"};const result=calculateYarnTargetPlan(engine,z);assert.ok(result.breakDraft>0);assert.ok(result.mainDraft>0);assert.equal(result.rollerDraft,result.breakDraft*result.mainDraft);assert.ok(Number.isFinite(result.rollerDraftDifferencePercent));});


test("integrated yarn target planner does not send cop or target placeholders to production formula", async () => {
 const { readFile } = await import("node:fs/promises");
 const source = await readFile(new URL("../src/ui/yarn-target-planner-screen.js", import.meta.url), "utf8");
 assert.match(source, /ring\.production\.target-plan\.theoretical-kg-per-hour",\{machineSpindleCount:read\(raw\.machineSpindleCount\),activeSpindleCount:read\(raw\.activeSpindleCount\),yarnTex:targetTex,spindleRpm:read\(raw\.spindleRpm\),twistTpm:read\(raw\.twistTpm\),efficiencyPercent:100,wastePercent:0\}/);
 assert.doesNotMatch(source, /fullCopNetGrams:1|targetNetKg:1|currentNetKg:0/);
});
