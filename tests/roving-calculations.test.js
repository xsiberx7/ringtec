import test from 'node:test'; import assert from 'node:assert/strict';
import { coreYarnFromComponents, coreYarnComponentConsumption, ringYarnProductionKgPerHour, elastaneConsumptionKgPerHour } from '../src/core/core-yarn-calculations.js';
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


test('fitil hesapları tex, çekim, tüketim ve üretim kütle dengesini korur',()=>{
 for(const [rovingTex,outputTex,draft,delivery,spindles] of [[190,19,10,20,1000],[300,25,12,24,800],[525,35,15,30,1200]]){
  const derived=rovingDraftFromTex(rovingTex,outputTex);
  assert.ok(Math.abs(derived.totalDraft-draft)<1e-12);
  const feed=rovingFeedSpeed(delivery,draft);
  assert.ok(Math.abs(rovingTex*feed.rovingFeedSpeedMMin-outputTex*delivery)<1e-10);
  const usage=rovingConsumptionKgPerHour({rovingTex,deliverySpeedMMin:delivery,totalDraft:draft,spindleCount:spindles});
  const outputKgPerHour=outputTex*delivery*spindles*60/1000000;
  assert.ok(Math.abs(usage.theoreticalRovingKgPerHour-outputKgPerHour)<1e-10);
  assert.ok(Math.abs(usage.requiredRovingKgPerHour-outputKgPerHour)<1e-10);
 }
});

test('fitil verim ve kayıp ayrı uygulanır; kayıp yalnız gerekli besleme kütlesini artırır',()=>{
 const base=rovingConsumptionKgPerHour({rovingTex:190,deliverySpeedMMin:20,totalDraft:10,spindleCount:1000});
 const scenario=rovingConsumptionKgPerHour({rovingTex:190,deliverySpeedMMin:20,totalDraft:10,spindleCount:1000,efficiencyPercent:80,wastePercent:10});
 assert.equal(base.theoreticalRovingKgPerHour,22.8);
 assert.equal(scenario.scenarioOutputKgPerHour,18.24);
 assert.ok(Math.abs(scenario.requiredRovingKgPerHour-20.266666666666666)<1e-10);
});

test('fitil dönüşüm ve ters hesaplar farklı birimlerde karşılıklı tutarlıdır',()=>{
 for(const tex of [12.5,190,590.5,1200]){
  const counts=rovingTexToCounts(tex);
  assert.ok(Math.abs(rovingCountToTex(counts.ne,'ne')-tex)<1e-10);
  assert.ok(Math.abs(rovingCountToTex(counts.nm,'nm')-tex)<1e-10);
  assert.ok(Math.abs(rovingCountToTex(counts.dtex,'dtex')-tex)<1e-10);
 }
 for(const [rpm,twist] of [[600,20],[900,30],[1200,40]]){
  const delivery=rovingDeliveryFromFlyerTwist(rpm,twist).deliverySpeedMMin;
  assert.ok(Math.abs(rovingFlyerTwist(rpm,delivery).twistTpm-twist)<1e-12);
 }
});

test('fitil türetilmiş sayısal sonuçlarda taşma, sıfıra yuvarlanma ve güvensiz bobin sayısını reddeder',()=>{
 assert.throws(()=>rovingCountToTex(Number.MIN_VALUE,'nm'),/sonlu/);
 assert.throws(()=>rovingTexToCounts(Number.MAX_VALUE),/sonlu/);
 assert.throws(()=>rovingDraftFromTex(Number.MAX_VALUE,Number.MIN_VALUE),/sonlu/);
 assert.throws(()=>requiredRovingTex(Number.MAX_VALUE,2),/sonlu/);
 assert.throws(()=>rovingFeedSpeed(Number.MIN_VALUE,Number.MAX_VALUE),/sonlu ve sıfırdan büyük/);
 assert.throws(()=>rovingConsumptionKgPerHour({rovingTex:Number.MAX_VALUE,deliverySpeedMMin:Number.MAX_VALUE,totalDraft:2,spindleCount:1000}),/sonlu/);
 assert.throws(()=>rovingProductionKgPerHour({rovingTex:Number.MAX_VALUE,deliverySpeedMMin:Number.MAX_VALUE,activeFlyerCount:1000}),/sonlu/);
 assert.throws(()=>rovingBobbinLength(Number.MAX_VALUE,Number.MIN_VALUE),/sonlu/);
 assert.throws(()=>rovingBobbinMassFromLength(Number.MAX_VALUE,Number.MAX_VALUE),/sonlu/);
 assert.throws(()=>rovingTargetRuntime(Number.MAX_VALUE,Number.MIN_VALUE),/sonlu/);
 assert.throws(()=>rovingBobbinsForTargetMass(1e16,1),/güvenli tam sayı/);
});


test('özlü iplikte fitil ve elastan beslemeleri nihai bileşen tüketimiyle uzlaşır',()=>{
 const cases=[
  {sheathTex:19,rovingDraft:10,undraftedElastaneTex:4,elastaneDraft:4,delivery:20,spindles:1000,efficiency:90,waste:0},
  {sheathTex:28.5,rovingDraft:12,undraftedElastaneTex:6,elastaneDraft:3,delivery:24,spindles:800,efficiency:87,waste:5},
  {sheathTex:9.6,rovingDraft:15,undraftedElastaneTex:2,elastaneDraft:2.5,delivery:30,spindles:1200,efficiency:95,waste:8}
 ];
 for(const c of cases){
  const rovingTex=c.sheathTex*c.rovingDraft;
  const final=coreYarnFromComponents(c.sheathTex,c.undraftedElastaneTex,c.elastaneDraft);
  const component=coreYarnComponentConsumption({
   sheathTex:c.sheathTex,finalElastaneTex:final.finalElastaneTex,
   deliverySpeedMMin:c.delivery,spindleCount:c.spindles,efficiencyPercent:c.efficiency
  });
  const roving=rovingConsumptionKgPerHour({
   rovingTex,deliverySpeedMMin:c.delivery,totalDraft:c.rovingDraft,
   spindleCount:c.spindles,efficiencyPercent:c.efficiency,wastePercent:c.waste
  });
  const elastaneFeedSpeed=c.delivery/c.elastaneDraft;
  const elastaneFeed=elastaneConsumptionKgPerHour({
   elastaneDtex:c.undraftedElastaneTex*10,feedSpeedMMin:elastaneFeedSpeed,
   spindleCount:c.spindles,efficiencyPercent:c.efficiency
  });
  const total=ringYarnProductionKgPerHour({
   yarnTex:final.totalYarnTex,deliverySpeedMMin:c.delivery,
   spindleCount:c.spindles,efficiencyPercent:c.efficiency
  });
  assert.ok(Math.abs(roving.scenarioOutputKgPerHour-component.sheathKgPerHour)<1e-10);
  assert.ok(Math.abs(roving.requiredRovingKgPerHour-component.sheathKgPerHour/(1-c.waste/100))<1e-10);
  assert.ok(Math.abs(elastaneFeed.scenarioKgPerHour-component.elastaneKgPerHour)<1e-10);
  assert.ok(Math.abs(component.totalKgPerHour-total.scenarioKgPerHour)<1e-10);
  assert.ok(Math.abs(component.sheathKgPerHour+component.elastaneKgPerHour-total.scenarioKgPerHour)<1e-10);
  assert.ok(Math.abs(final.sheathPercent+final.elastanePercent-100)<1e-10);
 }
});

test('fitil ve elastan kütle dengesi kayıp ve verim sınırlarında tutarlı kalır',()=>{
 const common={rovingTex:190,deliverySpeedMMin:20,totalDraft:10,spindleCount:1000};
 const noLoss=rovingConsumptionKgPerHour({...common,efficiencyPercent:100,wastePercent:0});
 const fullEfficiency=coreYarnComponentConsumption({sheathTex:19,finalElastaneTex:1,deliverySpeedMMin:20,spindleCount:1000,efficiencyPercent:100});
 assert.ok(Math.abs(noLoss.requiredRovingKgPerHour-fullEfficiency.sheathKgPerHour)<1e-12);
 const noProduction=rovingConsumptionKgPerHour({...common,efficiencyPercent:0,wastePercent:15});
 assert.equal(noProduction.scenarioOutputKgPerHour,0);
 assert.equal(noProduction.requiredRovingKgPerHour,0);
});
