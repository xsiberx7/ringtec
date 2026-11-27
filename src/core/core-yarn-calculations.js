// Ring-machine core-yarn calculations, including elastane/Lycra.
// Draft ratio is defined explicitly as delivery speed / elastane feed speed (> 1).
// All tex values refer to final yarn linear density unless named "undrafted".
import { positiveNumber, finiteNumber, integerNumber, boundedNumber } from "./validators.js";
import { ringDiameterReferenceSpeedMPerSec } from "./ring-kinematics-calculations.js";
import { toTex, fromTex } from "./units.js";

const positive = (v, name) => positiveNumber(v, name);
const percent = (v, name) => boundedNumber(v, 0, 100, name);
const finiteResult = (value, name) => {
  if (!Number.isFinite(value)) throw new Error(name + " sonucu sonlu olmalıdır.");
  return value;
};
const positiveResult = (value, name) => {
  if (!Number.isFinite(value) || value <= 0) throw new Error(name + " sonucu sonlu ve sıfırdan büyük olmalıdır.");
  return value;
};
const count = (v, name) => {
  const n = integerNumber(v, name);
  if (n <= 0) throw new Error(name + " sıfırdan büyük tam sayı olmalıdır.");
  return n;
};

// Splits a known final core-yarn count into sheath and elastane components by mass share.
export function coreYarnComposition(totalYarnTex, elastanePercent) {
  const totalTex = positive(totalYarnTex, "Toplam iplik tex");
  const share = percent(elastanePercent, "Elastan yüzdesi");
  const elastaneTex = finiteResult(totalTex * share / 100, "Final elastan tex");
  const sheathTex = finiteResult(totalTex - elastaneTex, "Kılıf tex");
  return {
    totalYarnTex: totalTex,
    elastanePercent: share,
    elastaneTex,
    sheathTex,
    sheathPercent: 100 - share
  };
}

// Converts undrafted filament linear density into its final-yarn contribution.
// The draft ratio is delivery speed divided by feed speed.
export function elastaneDraftContribution(undraftedElastaneTex, draftRatio) {
  const inputTex = positive(undraftedElastaneTex, "Beslenen elastan tex");
  const draft = positive(draftRatio, "Elastan çekim oranı");
  if (draft <= 1) throw new Error("Elastan çekim oranı 1'den büyük olmalıdır.");
  const finalTex = positiveResult(inputTex / draft, "Çekim sonrası elastan tex");
  return {
    undraftedElastaneTex: inputTex,
    draftRatio: draft,
    finalElastaneTex: finalTex
  };
}

export function elastaneDraftFromSpeeds(deliverySpeedMMin, feedSpeedMMin) {
  const delivery = positive(deliverySpeedMMin, "Çıkış hızı");
  const feed = positive(feedSpeedMMin, "Elastan besleme hızı");
  if (delivery <= feed) throw new Error("Çıkış hızı, tanımlanan elastan besleme hızından büyük olmalıdır.");
  return { deliverySpeedMMin: delivery, feedSpeedMMin: feed, draftRatio: positiveResult(delivery / feed, "Elastan çekim oranı") };
}

export function elastaneFeedSpeed(deliverySpeedMMin, draftRatio) {
  const delivery = positive(deliverySpeedMMin, "Çıkış hızı");
  const draft = positive(draftRatio, "Elastan çekim oranı");
  if (draft <= 1) throw new Error("Elastan çekim oranı 1'den büyük olmalıdır.");
  return { deliverySpeedMMin: delivery, draftRatio: draft, feedSpeedMMin: positiveResult(delivery / draft, "Elastan besleme hızı") };
}

// Reconstructs final core-yarn count and component mass percentages from component inputs.
export function coreYarnFromComponents(sheathTex, undraftedElastaneTex, elastaneDraftRatio) {
  const sheath = positive(sheathTex, "Kılıf ipliği tex");
  const elastane = elastaneDraftContribution(undraftedElastaneTex, elastaneDraftRatio);
  const total = positiveResult(sheath + elastane.finalElastaneTex, "Özlü iplik toplam tex");
  return {
    sheathTex: sheath,
    undraftedElastaneTex: elastane.undraftedElastaneTex,
    elastaneDraftRatio: elastane.draftRatio,
    finalElastaneTex: elastane.finalElastaneTex,
    totalYarnTex: total,
    elastanePercent: finiteResult(elastane.finalElastaneTex / total * 100, "Elastan kütle yüzdesi"),
    sheathPercent: finiteResult(sheath / total * 100, "Kılıf kütle yüzdesi")
  };
}


// Converts between the canonical ring-yarn count units without duplicating formulas.
export function ringYarnCountConversion(value, fromUnit, toUnit) {
  const tex = toTex(value, fromUnit);
  return { value, fromUnit, tex, toUnit, convertedValue: fromTex(tex, toUnit) };
}

// Splits a final yarn count into mass-balanced component linear densities.
// Component count values are tex-equivalent labels, not independently spun yarn counts.
export function coreYarnCompositionFromCount(totalCount, countUnit, elastanePercent, componentUnit = countUnit) {
  const totalTex = toTex(totalCount, countUnit);
  const composition = coreYarnComposition(totalTex, elastanePercent);
  return {
    ...composition,
    totalCount,
    countUnit,
    componentUnit,
    sheathCountEquivalent: fromTex(composition.sheathTex, componentUnit),
    elastaneCountEquivalent: fromTex(composition.elastaneTex, componentUnit)
  };
}

// Reconstructs the final yarn count from entered sheath and undrafted elastane labels.
export function coreYarnCountFromComponents({
  sheathValue, sheathUnit, undraftedElastaneValue, undraftedElastaneUnit,
  elastaneDraftRatio, outputUnit
}) {
  const sheathTex = toTex(sheathValue, sheathUnit);
  const undraftedElastaneTex = toTex(undraftedElastaneValue, undraftedElastaneUnit);
  const result = coreYarnFromComponents(sheathTex, undraftedElastaneTex, elastaneDraftRatio);
  return {
    ...result,
    sheathValue, sheathUnit, undraftedElastaneValue, undraftedElastaneUnit,
    outputUnit,
    totalYarnCount: fromTex(result.totalYarnTex, outputUnit),
    sheathCountEquivalent: fromTex(result.sheathTex, outputUnit),
    finalElastaneCountEquivalent: fromTex(result.finalElastaneTex, outputUnit)
  };
}

// Theoretical mass output. Tex is g/km; delivery is m/min.
// Efficiency is an optional scenario factor, not a machine guarantee.
export function ringYarnProductionKgPerHour({ yarnTex, deliverySpeedMMin, spindleCount, efficiencyPercent = 100 }) {
  const tex = positive(yarnTex, "İplik tex");
  const speed = positive(deliverySpeedMMin, "Çıkış hızı");
  const spindles = count(spindleCount, "İğ sayısı");
  const efficiency = percent(efficiencyPercent, "Verim");
  const theoreticalKgPerHour = positiveResult(tex * speed * spindles * 60 / 1_000_000, "Teorik üretim");
  return {
    theoreticalKgPerHour,
    scenarioKgPerHour: finiteResult(theoreticalKgPerHour * efficiency / 100, "Senaryo üretimi"),
    efficiencyPercent: efficiency
  };
}

// Calculates component consumption using final yarn tex and actual delivery length.
export function coreYarnComponentConsumption({ sheathTex, finalElastaneTex, deliverySpeedMMin, spindleCount, efficiencyPercent = 100 }) {
  const sheath = finiteNumber(sheathTex, "Kılıf tex");
  const elastane = finiteNumber(finalElastaneTex, "Final elastan tex");
  if (sheath < 0 || elastane < 0 || sheath + elastane <= 0) {
    throw new Error("Bileşen tex değerleri negatif olamaz ve toplamları sıfırdan büyük olmalıdır.");
  }
  const speed = positive(deliverySpeedMMin, "Çıkış hızı");
  const spindles = count(spindleCount, "İğ sayısı");
  const efficiency = percent(efficiencyPercent, "Verim");
  const factor = speed * spindles * 60 / 1_000_000 * efficiency / 100;
  const sheathKgPerHour = finiteResult(sheath * factor, "Kılıf tüketimi");
  const elastaneKgPerHour = finiteResult(elastane * factor, "Elastan tüketimi");
  const totalKgPerHour = finiteResult(sheathKgPerHour + elastaneKgPerHour, "Toplam bileşen tüketimi");
  return {
    sheathKgPerHour,
    elastaneKgPerHour,
    totalKgPerHour,
    elastanePercent: totalKgPerHour === 0 ? 0 : finiteResult(elastaneKgPerHour / totalKgPerHour * 100, "Tüketim elastan yüzdesi"),
    efficiencyPercent: efficiency
  };
}

// Nominal ring twist estimate: spindle RPM divided by yarn delivery metres per minute. Actual twist is inserted by the traveller; its small speed lag is omitted here.
export function ringTwistFromSpeed(spindleRpm, deliverySpeedMMin) {
  const rpm = positive(spindleRpm, "İğ devri");
  const delivery = positive(deliverySpeedMMin, "Çıkış hızı");
  return { spindleRpm: rpm, deliverySpeedMMin: delivery, twistTpm: positiveResult(rpm / delivery, "Büküm TPM") };
}

export function ringDeliveryFromTwist(spindleRpm, twistTpm) {
  const rpm = positive(spindleRpm, "İğ devri");
  const twist = positive(twistTpm, "Büküm TPM");
  return { spindleRpm: rpm, twistTpm: twist, deliverySpeedMMin: positiveResult(rpm / twist, "Çıkış hızı") };
}

export function ringTravellerSpeedMPerSec(spindleRpm, ringDiameterMm) {
  // Geometric reference speed only; no traveller slip or operating setting is inferred.
  return ringDiameterReferenceSpeedMPerSec(ringDiameterMm, spindleRpm);
}



// Converts an elastane filament linear-density label into tex.
export function elastaneLinearDensityToTex(value, unit) {
  const amount = positive(value, "Elastan numarası");
  if (unit === "denier") return amount / 9;
  if (unit === "dtex") return amount / 10;
  if (unit === "tex") return amount;
  throw new Error("Elastan birimi denye, dtex veya tex olmalıdır.");
}

// Theoretical final-yarn yield from available elastane mass and its final mass share.
// Loss is the fraction of the available elastane that is unavailable for incorporation.
export function elastaneYarnYieldFromMass(elastaneMassKg, finalElastanePercent, elastaneLossPercent = 0) {
  const mass = positive(elastaneMassKg, "Kullanılabilir elastan miktarı");
  const share = percent(finalElastanePercent, "Nihai elastan yüzdesi");
  const loss = percent(elastaneLossPercent, "Elastan kayıp yüzdesi");
  if (loss >= 100) throw new Error("Elastan kayıp yüzdesi yüzde 100’den küçük olmalıdır.");
  if (share <= 0) throw new Error("Nihai elastan yüzdesi sıfırdan büyük olmalıdır.");
  if (share >= 100) throw new Error("Nihai elastan yüzdesi yüzde 100'den küçük olmalıdır.");
  const usableElastaneKg = finiteResult(mass * (1 - loss / 100), "Kullanılabilir elastan kg");
  const theoreticalYarnKg = positiveResult(usableElastaneKg / (share / 100), "Teorik nihai iplik kg");
  return { elastaneMassKg: mass, usableElastaneKg, finalElastanePercent: share, elastaneLossPercent: loss, theoreticalYarnKg };
}


export function elastanePercentFromTex(totalYarnTex, finalElastaneTex) {
  const total = positive(totalYarnTex, "Toplam nihai iplik tex");
  const elastane = positive(finalElastaneTex, "Final elastan tex");
  if (elastane >= total) throw new Error("Final elastan tex, toplam iplik tex değerinden küçük olmalıdır.");
  return finiteResult(elastane / total * 100, "Elastan yüzdesi");
}


// Additional yarn mass required to bring one half-cop on each active spindle
// up to the entered full-cop net mass. All masses are net yarn grams.
export function ringHalfCopFillYieldKg({ spindleCount, fullCopNetGrams, currentCopNetGrams }) {
  const spindles = count(spindleCount, "Yarım kops bulunan aktif iğ sayısı");
  const full = positive(fullCopNetGrams, "Tam kops net iplik ağırlığı");
  const current = positive(currentCopNetGrams, "Mevcut yarım kops net iplik ağırlığı");
  if (current >= full) throw new Error("Yarım kopsun mevcut net ağırlığı, tam kops net ağırlığından küçük olmalıdır.");
  const additionalGramsPerCop = full - current;
  return {
    spindleCount: spindles,
    fullCopNetGrams: full,
    currentCopNetGrams: current,
    additionalGramsPerCop,
    additionalYarnKg: finiteResult(spindles * additionalGramsPerCop / 1000, "İlave iplik kg")
  };
}


// Theoretical Lycra dtex consumption and package calculations; dtex = g / 10,000 m.
const elastanePositiveResult = (value, label) => {
 if (!Number.isFinite(value) || value <= 0) throw new Error(label + " sonucu sonlu ve sıfırdan büyük olmalıdır.");
 return value;
};
const elastaneFiniteResult = (value, label) => {
 if (!Number.isFinite(value) || value < 0) throw new Error(label + " sonucu sonlu ve negatif olmayan bir değer olmalıdır.");
 return value;
};
export function elastaneConsumptionKgPerHour({elastaneDtex,feedSpeedMMin,spindleCount,efficiencyPercent=100}) {
 const d=positive(elastaneDtex,"Likra dtex"),s=positive(feedSpeedMMin,"Likra besleme hızı"),c=count(spindleCount,"Aktif iğ sayısı"),e=percent(efficiencyPercent,"Verim");
 const theoreticalKgPerHour=elastanePositiveResult(d*s*c*60/10_000_000,"Teorik Likra tüketimi");
 const scenarioKgPerHour=elastaneFiniteResult(theoreticalKgPerHour*e/100,"Senaryo Likra tüketimi");
 return {theoreticalKgPerHour,scenarioKgPerHour,efficiencyPercent:e};
}
export function elastaneBobbinLengthM(netMassGrams,elastaneDtex){
 const lengthM=elastanePositiveResult(positive(netMassGrams,"Net Likra gramı")*10_000/positive(elastaneDtex,"Likra dtex"),"Likra bobin uzunluğu");
 return {lengthM};
}
export function elastaneBobbinNetMassGrams(lengthM,elastaneDtex){
 const netMassGrams=elastanePositiveResult(positive(lengthM,"Likra uzunluğu")*positive(elastaneDtex,"Likra dtex")/10_000,"Likra net bobin ağırlığı");
 return {netMassGrams};
}
export function elastaneBobbinsForTargetMass(targetKg,netBobbinGrams){
 const exactBobbinCount=elastanePositiveResult(positive(targetKg,"Hedef Likra kg")*1000/positive(netBobbinGrams,"Bobin net gramı"),"Kesin bobin ihtiyacı");
 const requiredWholeBobbinCount=Math.ceil(exactBobbinCount);
 if(!Number.isSafeInteger(requiredWholeBobbinCount)) throw new Error("Gerekli tam bobin adedi güvenli tam sayı aralığını aşıyor.");
 const surplusGrams=elastaneFiniteResult(requiredWholeBobbinCount*netBobbinGrams-targetKg*1000,"Fazla Likra miktarı");
 return {exactBobbinCount,requiredWholeBobbinCount,surplusGrams};
}
export function elastaneBobbinRuntimeMinutes(netMassGrams,elastaneDtex,feedSpeedMMin){
 const runtimeMinutes=elastanePositiveResult(positive(netMassGrams,"Bobin net gramı")*10_000/(positive(elastaneDtex,"Likra dtex")*positive(feedSpeedMMin,"Likra besleme hızı")),"Likra bobin çalışma süresi");
 return {runtimeMinutes};
}
export function elastaneMassForTargetYarnKg(targetYarnKg,finalElastanePercent){
 const yarn=positive(targetYarnKg,"Hedef nihai iplik kg"),share=percent(finalElastanePercent,"Likra oranı");
 if(share<=0||share>=100) throw new Error("Likra oranı yüzde 0 ile 100 arasında olmalıdır.");
 const requiredElastaneKg=elastanePositiveResult(yarn*share/100,"Gerekli Likra miktarı");
 const sheathKg=elastanePositiveResult(yarn*(1-share/100),"Gerekli kılıf miktarı");
 return {requiredElastaneKg,sheathKg};
}


// Maximum theoretical core-yarn output constrained by both available elastane and sheath fibre.
// Elastane loss is applied to the gross elastane withdrawn; only the remainder is incorporated.
export function elastaneInventoryYieldBalance({ elastaneStockKg, sheathStockKg, finalElastanePercent, elastaneLossPercent = 0 }) {
  const elastaneStock = positive(elastaneStockKg, "Mevcut elastan kg");
  const sheathStock = positive(sheathStockKg, "Mevcut kılıf lifi kg");
  const share = percent(finalElastanePercent, "Nihai elastan yüzdesi");
  const loss = percent(elastaneLossPercent, "Elastan kayıp yüzdesi");
  if (share <= 0 || share >= 100) throw new Error("Nihai elastan yüzdesi yüzde 0 ile 100 arasında olmalıdır.");
  if (loss >= 100) throw new Error("Elastan kayıp yüzdesi yüzde 100’den küçük olmalıdır.");

  const usableElastane = elastaneStock * (1 - loss / 100);
  const elastaneLimitedYarnKg = positiveResult(usableElastane / (share / 100), "Elastanla sınırlı nihai iplik");
  const sheathLimitedYarnKg = positiveResult(sheathStock / (1 - share / 100), "Kılıf lifiyle sınırlı nihai iplik");
  const maxYarnKg = Math.min(elastaneLimitedYarnKg, sheathLimitedYarnKg);
  const elastaneInYarnKg = maxYarnKg * share / 100;
  const elastaneGrossConsumedKg = elastaneInYarnKg / (1 - loss / 100);
  const elastaneLossKg = elastaneGrossConsumedKg - elastaneInYarnKg;
  const sheathConsumedKg = maxYarnKg - elastaneInYarnKg;
  const epsilon = Math.max(1, elastaneStock, sheathStock) * 1e-12;
  const elastaneRemainingKg = Math.max(0, elastaneStock - elastaneGrossConsumedKg);
  const sheathRemainingKg = Math.max(0, sheathStock - sheathConsumedKg);
  const elastaneIsLimit = Math.abs(elastaneLimitedYarnKg - maxYarnKg) <= epsilon;
  const sheathIsLimit = Math.abs(sheathLimitedYarnKg - maxYarnKg) <= epsilon;

  return {
    elastaneStockKg: elastaneStock,
    sheathStockKg: sheathStock,
    finalElastanePercent: share,
    elastaneLossPercent: loss,
    maxYarnKg,
    elastaneLimitedYarnKg,
    sheathLimitedYarnKg,
    limitingComponent: elastaneIsLimit && sheathIsLimit ? "both" : elastaneIsLimit ? "elastane" : "sheath",
    elastaneGrossConsumedKg,
    elastaneInYarnKg,
    elastaneLossKg,
    elastaneRemainingKg,
    sheathConsumedKg,
    sheathRemainingKg
  };
}
