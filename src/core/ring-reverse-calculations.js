// Reverse calculations for Rieter RING ring-yarn engineering only.
import { positiveNumber, boundedNumber, integerNumber } from "./validators.js";

const pos = (value, name) => positiveNumber(value, name);
const pct = (value, name) => boundedNumber(value, 0, 100, name);
const whole = (value, name) => {
  const result = integerNumber(value, name);
  if (result <= 0) throw new Error(name + " pozitif tam sayı olmalıdır.");
  return result;
};
const positiveResult = (value, name) => {
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(name + " sonucu sonlu ve sıfırdan büyük olmalıdır.");
  }
  return value;
};
const safeWholeResult = (value, name) => {
  const rounded = Math.ceil(positiveResult(value, name));
  if (!Number.isSafeInteger(rounded)) {
    throw new Error(name + " güvenli tam sayı aralığını aşıyor.");
  }
  return rounded;
};

export function targetElastaneFromSheath(sheathTex, targetElastanePercent) {
  const sheath = pos(sheathTex, "Kılıf tex");
  const share = pct(targetElastanePercent, "Hedef elastan yüzdesi");
  if (share <= 0 || share >= 100) {
    throw new Error("Hedef elastan yüzdesi 0 ile 100 arasında olmalıdır.");
  }
  const finalElastaneTex = positiveResult(
    sheath * share / (100 - share),
    "Final elastan tex"
  );
  const totalYarnTex = positiveResult(
    sheath + finalElastaneTex,
    "Toplam iplik tex"
  );
  return { sheathTex: sheath, targetElastanePercent: share, finalElastaneTex, totalYarnTex };
}

export function requiredUndraftedElastaneTex(sheathTex, targetElastanePercent, draftRatio) {
  const result = targetElastaneFromSheath(sheathTex, targetElastanePercent);
  const draft = pos(draftRatio, "Elastan çekim oranı");
  if (draft <= 1) throw new Error("Elastan çekim oranı 1'den büyük olmalıdır.");
  const undraftedElastaneTex = positiveResult(
    result.finalElastaneTex * draft,
    "Çekim öncesi elastan tex"
  );
  return { ...result, draftRatio: draft, undraftedElastaneTex };
}

export function requiredDeliverySpeedForProduction({
  targetKgPerHour, yarnTex, spindleCount, efficiencyPercent = 100
}) {
  const target = pos(targetKgPerHour, "Hedef üretim");
  const tex = pos(yarnTex, "İplik tex");
  const spindles = whole(spindleCount, "Aktif iğ sayısı");
  const efficiency = pct(efficiencyPercent, "Verim");
  if (efficiency === 0) throw new Error("Verim sıfır olamaz.");
  const deliverySpeedMMin = positiveResult(
    target * 1_000_000 / (tex * spindles * 60 * efficiency / 100),
    "Gerekli çıkış hızı"
  );
  return {
    targetKgPerHour: target, yarnTex: tex, spindleCount: spindles,
    efficiencyPercent: efficiency, deliverySpeedMMin
  };
}

export function requiredSpindlesForProduction({
  targetKgPerHour, yarnTex, deliverySpeedMMin, efficiencyPercent = 100
}) {
  const target = pos(targetKgPerHour, "Hedef üretim");
  const tex = pos(yarnTex, "İplik tex");
  const speed = pos(deliverySpeedMMin, "Çıkış hızı");
  const efficiency = pct(efficiencyPercent, "Verim");
  if (efficiency === 0) throw new Error("Verim sıfır olamaz.");
  const exactSpindles = positiveResult(
    target * 1_000_000 / (tex * speed * 60 * efficiency / 100),
    "Kesin iğ ihtiyacı"
  );
  return {
    exactSpindles,
    minimumWholeSpindles: safeWholeResult(exactSpindles, "Gerekli tam iğ sayısı")
  };
}

export function productionForDuration(kgPerHour, durationHours) {
  const rate = pos(kgPerHour, "Üretim kg/saat");
  const hours = pos(durationHours, "Süre saat");
  return {
    kgPerHour: rate,
    durationHours: hours,
    totalKg: positiveResult(rate * hours, "Toplam üretim kg")
  };
}

export function durationForTargetProduction(targetKg, kgPerHour) {
  const target = pos(targetKg, "Hedef kg");
  const rate = pos(kgPerHour, "Üretim kg/saat");
  return {
    targetKg: target,
    kgPerHour: rate,
    durationHours: positiveResult(target / rate, "Gerekli süre saat")
  };
}

export function copCountForTargetMass(targetNetKg, netCopGrams) {
  const target = pos(targetNetKg, "Hedef net kg");
  const net = pos(netCopGrams, "Net kop gram");
  const exactCount = positiveResult(target * 1000 / net, "Kesin kops adedi");
  return {
    exactCount,
    requiredWholeCopCount: safeWholeResult(exactCount, "Gerekli tam kops adedi")
  };
}
