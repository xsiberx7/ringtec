// Roving (fitil) calculations for Rieter RING yarn production only.
// Generic linear-density and mass-balance relationships; not machine settings.
import { positiveNumber, boundedNumber, integerNumber } from './validators.js';
const positive = (v, n) => positiveNumber(v, n);
const positiveResult = (v, n) => {
  if (!Number.isFinite(v) || v <= 0) throw new Error(n + ' sonucu sonlu ve sıfırdan büyük olmalıdır.');
  return v;
};
const finiteResult = (v, n) => {
  if (!Number.isFinite(v) || v < 0) throw new Error(n + ' sonucu sonlu ve negatif olmayan bir değer olmalıdır.');
  return v;
};
const percent = (v, n) => boundedNumber(v, 0, 100, n);
const positiveInteger = (v, n) => { const x = integerNumber(v, n); if (x <= 0) throw new Error(n + ' sıfırdan büyük tam sayı olmalıdır.'); return x; };

export function rovingCountToTex(value, unit) {
  const count = positive(value, 'Fitil numarası');
  switch (String(unit).toLowerCase()) {
    case 'tex': return count; case 'dtex': return positiveResult(count / 10, 'Fitil tex');
    case 'nm': return positiveResult(1000 / count, 'Fitil tex'); case 'ne': return positiveResult(590.5 / count, 'Fitil tex');
    default: throw new Error('Desteklenmeyen fitil numarası birimi.');
  }
}
export function rovingTexToCounts(tex) {
  const x = positive(tex, 'Fitil tex');
  return {
    tex: x,
    dtex: positiveResult(x * 10, 'Fitil dtex'),
    nm: positiveResult(1000 / x, 'Fitil Nm'),
    ne: positiveResult(590.5 / x, 'Fitil Ne')
  };
}
// For core yarn, outputTex is sheath-component tex, not total core-yarn tex.
export function rovingDraftFromTex(rovingTex, outputTex) {
  const input = positive(rovingTex, 'Fitil tex'), output = positive(outputTex, 'Çıkış bileşeni tex');
  if (input <= output) throw new Error('Fitil tex değeri çıkış bileşeni tex değerinden büyük olmalıdır.');
  return { rovingTex: input, outputTex: output, totalDraft: positiveResult(input / output, 'Toplam fitil çekimi') };
}
export function requiredRovingTex(outputTex, totalDraft) {
  const output = positive(outputTex, 'Çıkış bileşeni tex'), draft = positive(totalDraft, 'Toplam çekim');
  if (draft <= 1) throw new Error('Toplam çekim 1’den büyük olmalıdır.');
  return { outputTex: output, totalDraft: draft, requiredRovingTex: positiveResult(output * draft, 'Gerekli fitil tex') };
}
export function rovingFeedSpeed(deliverySpeedMMin, totalDraft) {
  const delivery = positive(deliverySpeedMMin, 'Ring çıkış hızı'), draft = positive(totalDraft, 'Toplam çekim');
  if (draft <= 1) throw new Error('Toplam çekim 1’den büyük olmalıdır.');
  return { deliverySpeedMMin: delivery, totalDraft: draft, rovingFeedSpeedMMin: positiveResult(delivery / draft, 'Fitil besleme hızı') };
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
  const theoreticalRovingKgPerHour = positiveResult(tex * rovingFeedSpeedMMin * spindles * 60 / 1000000, 'Teorik fitil kütle akışı');
  const scenarioOutputKgPerHour = finiteResult(theoreticalRovingKgPerHour * efficiency / 100, 'Verim senaryolu iplik çıkışı');
  const requiredRovingKgPerHour = finiteResult(scenarioOutputKgPerHour / (1 - waste / 100), 'Kayıp dahil gerekli fitil tüketimi');
  return { rovingTex: tex, rovingFeedSpeedMMin, totalDraft: draft, spindleCount: spindles, theoreticalRovingKgPerHour, scenarioOutputKgPerHour, efficiencyPercent: efficiency, wastePercent: waste, requiredRovingKgPerHour };
}
export function rovingBobbinsForTargetMass(targetRovingKg, netRovingPerBobbinGrams) {
  const target = positive(targetRovingKg, 'Hedef fitil kg'), net = positive(netRovingPerBobbinGrams, 'Bobin net fitil gramı');
  const exactCount = positiveResult(target * 1000 / net, 'Kesin fitil bobin adedi');
  const requiredWholeBobbinCount = Math.ceil(exactCount);
  if (!Number.isSafeInteger(requiredWholeBobbinCount)) throw new Error('Gerekli fitil bobin adedi güvenli tam sayı aralığını aşıyor.');
  return { targetRovingKg: target, netRovingPerBobbinGrams: net, exactCount, requiredWholeBobbinCount };
}

// Theoretical flyer, production and package mass/length calculations; all values are explicit inputs.
export function rovingFlyerTwist(flyerRpm,deliverySpeedMMin){const rpm=positive(flyerRpm,'Flyer devri'),speed=positive(deliverySpeedMMin,'Fitil teslim hızı');return{flyerRpm:rpm,deliverySpeedMMin:speed,twistTpm:positiveResult(rpm/speed,'Fitil bükümü')};}
export function rovingDeliveryFromFlyerTwist(flyerRpm,twistTpm){const rpm=positive(flyerRpm,'Flyer devri'),twist=positive(twistTpm,'Fitil bükümü');return{flyerRpm:rpm,twistTpm:twist,deliverySpeedMMin:positiveResult(rpm/twist,'Fitil teslim hızı')};}
export function rovingProductionKgPerHour({rovingTex,deliverySpeedMMin,activeFlyerCount,efficiencyPercent=100}){const tex=positive(rovingTex,'Fitil tex'),speed=positive(deliverySpeedMMin,'Teslim hızı'),flyers=positiveInteger(activeFlyerCount,'Aktif flyer sayısı'),eff=percent(efficiencyPercent,'Verim senaryosu'),theoreticalKgPerHour=positiveResult(tex*speed*flyers*60/1000000,'Teorik fitil üretimi');return{theoreticalKgPerHour,scenarioKgPerHour:finiteResult(theoreticalKgPerHour*eff/100,'Senaryo fitil üretimi'),efficiencyPercent:eff};}
export function rovingBobbinNetMass(grossBobbinGrams,tubeTareGrams){const gross=positive(grossBobbinGrams,'Brüt bobin ağırlığı'),tare=positive(tubeTareGrams,'Masura darası');if(tare>=gross)throw Error('Masura darası brüt bobin ağırlığından küçük olmalıdır.');return{netRovingGrams:positiveResult(gross-tare,'Net fitil ağırlığı')};}
export function rovingBobbinLength(netRovingGrams,rovingTex){const mass=positive(netRovingGrams,'Net fitil ağırlığı'),tex=positive(rovingTex,'Fitil tex');return{lengthM:positiveResult(mass*1000/tex,'Fitil bobin uzunluğu')};}
export function rovingBobbinMassFromLength(lengthM,rovingTex){const length=positive(lengthM,'Fitil uzunluğu'),tex=positive(rovingTex,'Fitil tex');return{netRovingGrams:positiveResult(length*tex/1000,'Fitil net ağırlığı')};}
export function rovingYarnCountCompatibility(rovingTex,yarnComponentTex){const roving=positive(rovingTex,'Fitil tex'),yarn=positive(yarnComponentTex,'İplik bileşeni tex');if(roving<=yarn)throw Error('Fitil tex, çıkış bileşeni tex değerinden büyük olmalıdır.');return{mathematicalDraft:positiveResult(roving/yarn,'Matematiksel fitil çekimi')};}
export function rovingTargetRuntime(targetKg,productionKgPerHour){const target=positive(targetKg,'Hedef fitil kg'),rate=positive(productionKgPerHour,'Üretim kapasitesi');return{runtimeHours:positiveResult(target/rate,'Fitil hedef süresi'),runtimeMinutes:positiveResult(target/rate*60,'Fitil hedef süresi dakika')};}
