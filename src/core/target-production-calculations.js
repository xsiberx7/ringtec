import { positiveNumber, boundedNumber, integerNumber, finiteNumber } from "./validators.js";

const positive = (value, name) => positiveNumber(value, name);
const percent = (value, name) => boundedNumber(value, 0, 100, name);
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

  const deliverySpeedMMin = spindleRpm / twistTpm;
  const theoreticalKgPerHour = yarnTex * deliverySpeedMMin * activeSpindleCount * 60 / 1_000_000;
  const scenarioGrossKgPerHour = theoreticalKgPerHour * efficiencyPercent / 100;
  const saleableKgPerHour = scenarioGrossKgPerHour * (1 - wastePercent / 100);
  const remainingNetKg = Math.max(0, targetNetKg - currentNetKg);
  // A full cop net weight is already the saleable package mass; do not deduct process waste twice.\n  const saleableKgPerTeam = activeSpindleCount * fullCopNetGrams / 1000;
  const requiredTeams = remainingNetKg === 0 ? 0 : Math.ceil(remainingNetKg / saleableKgPerTeam);
  const plannedTeamNetKg = requiredTeams * saleableKgPerTeam;
  const plannedSurplusKg = Math.max(0, plannedTeamNetKg - remainingNetKg);
  const runtimeMinutes = remainingNetKg === 0 ? 0 : remainingNetKg / saleableKgPerHour * 60;

  return Object.freeze({
    machineSpindleCount, activeSpindleCount, yarnTex, spindleRpm, twistTpm,
    deliverySpeedMMin, fullCopNetGrams, targetNetKg, currentNetKg,
    remainingNetKg, efficiencyPercent, wastePercent, theoreticalKgPerHour,
    scenarioGrossKgPerHour, saleableKgPerHour, grossKgPerTeam: activeSpindleCount * fullCopNetGrams / 1000,
    saleableKgPerTeam, requiredTeams, plannedSurplusKg, runtimeMinutes
  });
}
