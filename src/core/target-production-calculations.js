import { positiveNumber, boundedNumber, integerNumber, finiteNumber } from "./validators.js";
import { ringYarnProductionKgPerHour, ringDeliveryFromTwist } from "./core-yarn-calculations.js";
import { requiredRingCopCountForTarget } from "./ring-cop-target-calculations.js";

const positive = (value, name) => positiveNumber(value, name);
const percent = (value, name) => boundedNumber(value, 0, 100, name);
const positiveResult = (value, name) => {
  if (!Number.isFinite(value) || value <= 0) throw new Error(name + " sonucu sonlu ve sıfırdan büyük olmalıdır.");
  return value;
};
const finiteResult = (value, name) => {
  if (!Number.isFinite(value)) throw new Error(name + " sonucu sonlu olmalıdır.");
  return value;
};
const whole = (value, name) => {
  const result = integerNumber(value, name);
  if (result <= 0) throw new Error(name + " sıfırdan büyük tam sayı olmalıdır.");
  return result;
};

// Pre-run Rieter RING target plan. Waste is treated separately from machine
// efficiency: efficiency models runtime losses; waste reduces saleable mass.
export function ringTargetProductionPlan(input) {
  const machineSpindleCount = whole(input.machineSpindleCount, "Makinenin toplam iğ sayısı");
  const activeSpindleCount = whole(input.activeSpindleCount, "Aktif iğ sayısı");
  if (activeSpindleCount > machineSpindleCount) {
    throw new Error("Aktif iğ sayısı, makinenin toplam iğ sayısını aşamaz.");
  }
  const yarnTex = positive(input.yarnTex, "İplik tex");
  const spindleRpm = positive(input.spindleRpm, "İğ devri");
  const twistTpm = positive(input.twistTpm, "Büküm TPM");
  const fullCopNetGrams = positive(input.fullCopNetGrams, "Tam kops net iplik ağırlığı");
  const targetNetKg = positive(input.targetNetKg, "Hedef net üretim");
  const currentNetKg = finiteNumber(input.currentNetKg, "Mevcut net üretim");
  if (currentNetKg < 0) throw new Error("Mevcut net üretim negatif olamaz.");
  const efficiencyPercent = percent(input.efficiencyPercent, "Verim senaryosu");
  if (efficiencyPercent <= 0) throw new Error("Verim senaryosu sıfırdan büyük olmalıdır.");
  const wastePercent = percent(input.wastePercent, "Fire/kayıp senaryosu");
  if (wastePercent >= 100) throw new Error("Fire/kayıp yüzde 100'den küçük olmalıdır.");

  const deliverySpeedMMin = positiveResult(
    ringDeliveryFromTwist(spindleRpm, twistTpm).deliverySpeedMMin,
    "Çıkış hızı"
  );
  const theoreticalKgPerHour = positiveResult(
    ringYarnProductionKgPerHour({
      yarnTex, deliverySpeedMMin, spindleCount: activeSpindleCount, efficiencyPercent: 100
    }).theoreticalKgPerHour,
    "Teorik üretim"
  );
  const scenarioGrossKgPerHour = positiveResult(
    theoreticalKgPerHour * efficiencyPercent / 100,
    "Senaryo brüt üretimi"
  );
  const saleableKgPerHour = positiveResult(
    scenarioGrossKgPerHour * (1 - wastePercent / 100),
    "Satılabilir üretim"
  );
  const remainingNetKg = Math.max(0, targetNetKg - currentNetKg);
  // A full cop net weight is already the saleable package mass; do not deduct process waste twice.
  const saleableKgPerTeam = positiveResult(
    activeSpindleCount * fullCopNetGrams / 1000,
    "Takım net kütlesi"
  );
  const requiredCopCount = remainingNetKg === 0 ? 0 : requiredRingCopCountForTarget({
    targetNetKg: remainingNetKg, netCopGrams: fullCopNetGrams
  });
  const requiredTeams = remainingNetKg === 0 ? 0 : Math.ceil(requiredCopCount / activeSpindleCount);
  if (!Number.isSafeInteger(requiredTeams)) {
    throw new Error("Gerekli takım sayısı güvenli tam sayı aralığında olmalıdır.");
  }
  const plannedTeamNetKg = finiteResult(requiredTeams * saleableKgPerTeam, "Planlanan takım net kütlesi");
  const plannedSurplusKg = finiteResult(Math.max(0, plannedTeamNetKg - remainingNetKg), "Planlanan net fazlalık");
  const runtimeMinutes = remainingNetKg === 0
    ? 0
    : positiveResult(remainingNetKg / saleableKgPerHour * 60, "Tahmini çalışma süresi");
  const grossKgPerTeam = positiveResult(
    activeSpindleCount * fullCopNetGrams / 1000,
    "Takım brüt kütlesi"
  );

  return Object.freeze({
    machineSpindleCount, activeSpindleCount, yarnTex, spindleRpm, twistTpm,
    deliverySpeedMMin, fullCopNetGrams, targetNetKg, currentNetKg,
    remainingNetKg, efficiencyPercent, wastePercent, theoreticalKgPerHour,
    scenarioGrossKgPerHour, saleableKgPerHour, grossKgPerTeam,
    saleableKgPerTeam, requiredCopCount, requiredTeams, plannedSurplusKg, runtimeMinutes
  });
}
