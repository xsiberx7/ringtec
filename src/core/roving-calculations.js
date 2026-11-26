// Roving (fitil) calculations for Rieter RING yarn production only.
// Generic linear-density and mass-balance relationships; not machine settings.
import { positiveNumber, boundedNumber, integerNumber } from './validators.js';
const positive = (v, n) => positiveNumber(v, n);
const percent = (v, n) => boundedNumber(v, 0, 100, n);
const positiveInteger = (v, n) => { const x = integerNumber(v, n); if (x <= 0) throw new Error(n + ' sıfırdan büyük tam sayı olmalıdır.'); return x; };

export function rovingCountToTex(value, unit) {
  const count = positive(value, 'Fitil numarası');
  switch (String(unit).toLowerCase()) {
    case 'tex': return count; case 'dtex': return count / 10;
    case 'nm': return 1000 / count; case 'ne': return 590.5 / count;
    default: throw new Error('Desteklenmeyen fitil numarası birimi.');
  }
}
export function rovingTexToCounts(tex) { const x = positive(tex, 'Fitil tex'); return { tex: x, dtex: x * 10, nm: 1000 / x, ne: 590.5 / x }; }
// For core yarn, outputTex is sheath-component tex, not total core-yarn tex.
export function rovingDraftFromTex(rovingTex, outputTex) {
  const input = positive(rovingTex, 'Fitil tex'), output = positive(outputTex, 'Çıkış bileşeni tex');
  if (input <= output) throw new Error('Fitil tex değeri çıkış bileşeni tex değerinden büyük olmalıdır.');
  return { rovingTex: input, outputTex: output, totalDraft: input / output };
}
export function requiredRovingTex(outputTex, totalDraft) {
  const output = positive(outputTex, 'Çıkış bileşeni tex'), draft = positive(totalDraft, 'Toplam çekim');
  if (draft <= 1) throw new Error('Toplam çekim 1’den büyük olmalıdır.');
  return { outputTex: output, totalDraft: draft, requiredRovingTex: output * draft };
}
export function rovingFeedSpeed(deliverySpeedMMin, totalDraft) {
  const delivery = positive(deliverySpeedMMin, 'Ring çıkış hızı'), draft = positive(totalDraft, 'Toplam çekim');
  if (draft <= 1) throw new Error('Toplam çekim 1’den büyük olmalıdır.');
  return { deliverySpeedMMin: delivery, totalDraft: draft, rovingFeedSpeedMMin: delivery / draft };
}
// wastePercent is an explicit scenario input: share of incoming roving lost.
// In core yarn, roving is the sheath feed; elastane is calculated separately.
export function rovingConsumptionKgPerHour({ rovingTex, deliverySpeedMMin, totalDraft, spindleCount, efficiencyPercent = 100, wastePercent = 0 }) {
  const tex = positive(rovingTex, 'Fitil tex'), delivery = positive(deliverySpeedMMin, 'Ring çıkış hızı');
  const draft = positive(totalDraft, 'Toplam çekim'); if (draft <= 1) throw new Error('Toplam çekim 1’den büyük olmalıdır.');
  const spindles = positiveInteger(spindleCount, 'Aktif iğ sayısı');
  const efficiency = percent(efficiencyPercent, 'Verim senaryosu'), waste = percent(wastePercent, 'Fitil kayıp senaryosu');
  if (waste >= 100) throw new Error('Fitil kayıp oranı %100’den küçük olmalıdır.');
  const rovingFeedSpeedMMin = delivery / draft;
  const theoreticalRovingKgPerHour = tex * rovingFeedSpeedMMin * spindles * 60 / 1000000;
  const scenarioOutputKgPerHour = theoreticalRovingKgPerHour * efficiency / 100;
  const requiredRovingKgPerHour = scenarioOutputKgPerHour / (1 - waste / 100);
  return { rovingTex: tex, rovingFeedSpeedMMin, totalDraft: draft, spindleCount: spindles, theoreticalRovingKgPerHour, scenarioOutputKgPerHour, efficiencyPercent: efficiency, wastePercent: waste, requiredRovingKgPerHour };
}
export function rovingBobbinsForTargetMass(targetRovingKg, netRovingPerBobbinGrams) {
  const target = positive(targetRovingKg, 'Hedef fitil kg'), net = positive(netRovingPerBobbinGrams, 'Bobin net fitil gramı');
  const exactCount = target * 1000 / net;
  return { targetRovingKg: target, netRovingPerBobbinGrams: net, exactCount, requiredWholeBobbinCount: Math.ceil(exactCount) };
}

// Theoretical flyer, production and package mass/length calculations; all values are explicit inputs.
export function rovingFlyerTwist(flyerRpm,deliverySpeedMMin){const rpm=positive(flyerRpm,'Flyer devri'),speed=positive(deliverySpeedMMin,'Fitil teslim hızı');return{flyerRpm:rpm,deliverySpeedMMin:speed,twistTpm:rpm/speed};}
export function rovingDeliveryFromFlyerTwist(flyerRpm,twistTpm){const rpm=positive(flyerRpm,'Flyer devri'),twist=positive(twistTpm,'Fitil bükümü');return{flyerRpm:rpm,twistTpm:twist,deliverySpeedMMin:rpm/twist};}
export function rovingProductionKgPerHour({rovingTex,deliverySpeedMMin,activeFlyerCount,efficiencyPercent=100}){const tex=positive(rovingTex,'Fitil tex'),speed=positive(deliverySpeedMMin,'Teslim hızı'),flyers=positiveInteger(activeFlyerCount,'Aktif flyer sayısı'),eff=percent(efficiencyPercent,'Verim senaryosu'),theoreticalKgPerHour=tex*speed*flyers*60/1000000;return{theoreticalKgPerHour,scenarioKgPerHour:theoreticalKgPerHour*eff/100,efficiencyPercent:eff};}
export function rovingBobbinNetMass(grossBobbinGrams,tubeTareGrams){const gross=positive(grossBobbinGrams,'Brüt bobin ağırlığı'),tare=positive(tubeTareGrams,'Masura darası');if(tare>=gross)throw Error('Masura darası brüt bobin ağırlığından küçük olmalıdır.');return{netRovingGrams:gross-tare};}
export function rovingBobbinLength(netRovingGrams,rovingTex){const mass=positive(netRovingGrams,'Net fitil ağırlığı'),tex=positive(rovingTex,'Fitil tex');return{lengthM:mass*1000/tex};}
export function rovingBobbinMassFromLength(lengthM,rovingTex){const length=positive(lengthM,'Fitil uzunluğu'),tex=positive(rovingTex,'Fitil tex');return{netRovingGrams:length*tex/1000};}
export function rovingYarnCountCompatibility(rovingTex,yarnComponentTex){const roving=positive(rovingTex,'Fitil tex'),yarn=positive(yarnComponentTex,'İplik bileşeni tex');if(roving<=yarn)throw Error('Fitil tex, çıkış bileşeni tex değerinden büyük olmalıdır.');return{mathematicalDraft:roving/yarn};}
export function rovingTargetRuntime(targetKg,productionKgPerHour){const target=positive(targetKg,'Hedef fitil kg'),rate=positive(productionKgPerHour,'Üretim kapasitesi');return{runtimeHours:target/rate,runtimeMinutes:target/rate*60};}
