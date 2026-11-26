import test from 'node:test'; import assert from 'node:assert/strict';
import { createRieterRingCalculationEngine } from '../src/core/rieter-ring-calculation-engine.js';
import { createCalculationRegistry, listCalculations, runRegisteredCalculation } from '../src/core/calculation-registry.js';
import { createCalculationEngine } from '../src/core/calculation-engine.js';
import { createRovingCalculationDefinitions, registerRovingCalculations } from '../src/core/register-roving-calculations.js';
import { rovingCountToTex, rovingTexToCounts, rovingDraftFromTex, requiredRovingTex, rovingFeedSpeed, rovingConsumptionKgPerHour, rovingBobbinsForTargetMass } from '../src/core/roving-calculations.js';
test('fitil numarası birim dönüşümleri', () => {
  assert.equal(rovingCountToTex(1,'Ne'),590.5); assert.equal(rovingCountToTex(2,'Nm'),500); assert.equal(rovingCountToTex(5000,'dtex'),500);
  assert.deepEqual(rovingTexToCounts(500),{tex:500,dtex:5000,nm:2,ne:1.181}); assert.throws(()=>rovingCountToTex(1,'unsupported'));
});
test('fitil çekimi ve gerekli fitil tex hesabı', () => {
  assert.equal(rovingDraftFromTex(590.5,19).totalDraft,590.5/19); assert.equal(requiredRovingTex(19,10).requiredRovingTex,190);
  assert.equal(rovingFeedSpeed(20,10).rovingFeedSpeedMMin,2); assert.throws(()=>rovingDraftFromTex(19,590.5)); assert.throws(()=>requiredRovingTex(19,1));
});
test('verim ve kayıp senaryolu saatlik fitil tüketimi', () => {
  const r=rovingConsumptionKgPerHour({rovingTex:190,deliverySpeedMMin:20,totalDraft:10,spindleCount:1000,efficiencyPercent:90,wastePercent:5});
  assert.equal(r.theoreticalRovingKgPerHour,22.8); assert.equal(r.scenarioOutputKgPerHour,20.52); assert.ok(Math.abs(r.requiredRovingKgPerHour-21.6)<1e-10);
  assert.throws(()=>rovingConsumptionKgPerHour({rovingTex:190,deliverySpeedMMin:20,totalDraft:10,spindleCount:1000,wastePercent:100}));
});
test('fitil bobin adedi yukarı yuvarlanır',()=>assert.equal(rovingBobbinsForTargetMass(10,2500).requiredWholeBobbinCount,4));
test('fitil hesapları mevcut ortak registry ile geriye uyumlu',()=>{
  const registry=createCalculationRegistry(); registerRovingCalculations(registry); assert.equal(listCalculations(registry).length,15);
  const r=runRegisteredCalculation(registry,'ring.roving.total-draft',{rovingTex:590,outputTex:20});
  assert.equal(r.value,29.5); assert.equal(r.unit,'fold'); assert.equal(r.domain,'ring-spinning'); assert.ok(r.source.includes('Rieter RING'));
});
test('fitil modülü yeni hesaplama motoruna tipli tanımlarla kaydedilir',()=>{
  const engine=createCalculationEngine(); engine.registerMany(createRovingCalculationDefinitions());
  assert.equal(engine.list().length,15);
  assert.equal(engine.run('ring.roving.count-to-tex',{value:2,unit:'Nm'}).value,500);
  assert.equal(engine.run('ring.roving.total-draft',{rovingTex:590,outputTex:20}).value,29.5);
  assert.throws(()=>engine.run('ring.roving.count-to-tex',{value:2,unit:'unsupported'}),/Unsupported value/);
  assert.throws(()=>engine.run('ring.roving.count-to-tex',{value:2,unit:2}),/Invalid input type/);
});

import {rovingFlyerTwist,rovingDeliveryFromFlyerTwist,rovingProductionKgPerHour,rovingBobbinNetMass,rovingBobbinLength,rovingBobbinMassFromLength,rovingYarnCountCompatibility,rovingTargetRuntime} from '../src/core/roving-calculations.js';
test('flyer büküm ve ters teslim hızı hesapları',()=>{assert.equal(rovingFlyerTwist(900,30).twistTpm,30);assert.equal(rovingDeliveryFromFlyerTwist(900,30).deliverySpeedMMin,30);assert.throws(()=>rovingFlyerTwist(900,0));});
test('fitil kapasitesi açık flyer sayısı ve verim senaryosuyla hesaplanır',()=>{const r=rovingProductionKgPerHour({rovingTex:500,deliverySpeedMMin:20,activeFlyerCount:100,efficiencyPercent:80});assert.equal(r.theoreticalKgPerHour,60);assert.equal(r.scenarioKgPerHour,48);});
test('fitil bobini net kütle ve uzunluk dönüşümleri',()=>{const m=rovingBobbinNetMass(2500,300);assert.equal(m.netRovingGrams,2200);const l=rovingBobbinLength(m.netRovingGrams,500);assert.equal(l.lengthM,4400);assert.equal(rovingBobbinMassFromLength(l.lengthM,500).netRovingGrams,2200);assert.throws(()=>rovingBobbinNetMass(200,200));});
test('fitil ve iplik bileşeni ilişkisi yalnız matematiksel çekim döndürür',()=>{assert.equal(rovingYarnCountCompatibility(500,20).mathematicalDraft,25);assert.throws(()=>rovingYarnCountCompatibility(20,500));});
test('fitil hedefi için teorik üretim süresi',()=>{const r=rovingTargetRuntime(120,30);assert.equal(r.runtimeHours,4);assert.equal(r.runtimeMinutes,240);});
test('sekiz fitil hesap grubunun canonical engine kayıtları',()=>{const ids=createRieterRingCalculationEngine().list().map(x=>x.id);for(const id of ['ring.roving.count-to-tex','ring.roving.total-draft','ring.roving.flyer-twist','ring.roving.production-capacity','ring.roving.bobbin-length','ring.roving.consumption','ring.roving.yarn-count-compatibility','ring.roving.target-runtime'])assert.ok(ids.includes(id),id);});
