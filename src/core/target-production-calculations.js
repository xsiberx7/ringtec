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
  if (!Number.isSafeInteger(result)) throw new Error(name + " güvenli tam sayı aralığında olmalıdır.");
  if (result <= 0) throw new Error(name + " sıfırdan büyük tam sayı olmalıdır.");
  return result;
};
function machineSpindleContext(input) {
  const machineSpindleCount = whole(input.machineSpindleCount, "Makinenin toplam iğ sayısı");
  const activeSpindleCount = whole(input.activeSpindleCount, "Aktif iğ sayısı");
  if (activeSpindleCount > machineSpindleCount) throw new Error("Aktif iğ sayısı, makinenin toplam iğ sayısını aşamaz.");
  return { machineSpindleCount, activeSpindleCount };
}
// Production-rate calculations deliberately do not require cop or target-mass inputs.
export function ringProductionRate(input) {
  const activeSpindleCount = whole(input.activeSpindleCount, "Aktif iğ sayısı");
  const yarnTex = positive(input.yarnTex, "İplik tex");
  const spindleRpm = positive(input.spindleRpm, "İğ devri");
  const twistTpm = positive(input.twistTpm, "Büküm TPM");
  const efficiencyPercent = percent(input.efficiencyPercent, "Verim senaryosu");
  if (efficiencyPercent <= 0) throw new Error("Verim senaryosu sıfırdan büyük olmalıdır.");
  const wastePercent = percent(input.wastePercent, "Fire/kayıp senaryosu");
  if (wastePercent >= 100) throw new Error("Fire/kayıp yüzde 100'den küçük olmalıdır.");
  const deliverySpeedMMin = positiveResult(ringDeliveryFromTwist(spindleRpm, twistTpm).deliverySpeedMMin, "Çıkış hızı");
  const theoreticalKgPerHour = positiveResult(ringYarnProductionKgPerHour({
    yarnTex, deliverySpeedMMin, spindleCount: activeSpindleCount, efficiencyPercent: 100
  }).theoreticalKgPerHour, "Teorik üretim");
  const scenarioGrossKgPerHour = positiveResult(theoreticalKgPerHour * efficiencyPercent / 100, "Senaryo brüt üretimi");
  const saleableKgPerHour = positiveResult(scenarioGrossKgPerHour * (1 - wastePercent / 100), "Satılabilir üretim");
  return Object.freeze({ activeSpindleCount, yarnTex, spindleRpm, twistTpm, deliverySpeedMMin,
    efficiencyPercent, wastePercent, theoreticalKgPerHour, scenarioGrossKgPerHour, saleableKgPerHour });
}
// Cop/team planning deliberately does not require spindle speed, yarn count or efficiency.
export function ringTargetTeamPlan(input) {
  const { machineSpindleCount, activeSpindleCount } = machineSpindleContext(input);
  const fullCopNetGrams = positive(input.fullCopNetGrams, "Tam kops net iplik ağırlığı");
  const targetNetKg = positive(input.targetNetKg, "Hedef net üretim");
  const currentNetKg = finiteNumber(input.currentNetKg, "Mevcut net üretim");
  if (currentNetKg < 0) throw new Error("Mevcut net üretim negatif olamaz.");
  const remainingNetKg = Math.max(0, targetNetKg - currentNetKg);
  const saleableKgPerTeam = positiveResult(activeSpindleCount * fullCopNetGrams / 1000, "Takım net kütlesi");
  const requiredCopCount = remainingNetKg === 0 ? 0 : requiredRingCopCountForTarget({ targetNetKg: remainingNetKg, netCopGrams: fullCopNetGrams });
  const requiredTeams = remainingNetKg === 0 ? 0 : Math.ceil(requiredCopCount / activeSpindleCount);
  if (!Number.isSafeInteger(requiredTeams)) throw new Error("Gerekli takım sayısı güvenli tam sayı aralığında olmalıdır.");
  const plannedTeamNetKg = finiteResult(requiredTeams * saleableKgPerTeam, "Planlanan takım net kütlesi");
  const plannedSurplusKg = finiteResult(Math.max(0, plannedTeamNetKg - remainingNetKg), "Planlanan net fazlalık");
  // Gross cop mass cannot be derived from net cop mass without an independently entered tube tare.
  return Object.freeze({ machineSpindleCount, activeSpindleCount, fullCopNetGrams, targetNetKg, currentNetKg,
    remainingNetKg, saleableKgPerTeam, requiredCopCount, requiredTeams, plannedSurplusKg });
}
// Combined helper retained for the target-production workflow and its cross-checks.
export function ringTargetProductionPlan(input) {
  const rate = ringProductionRate(input);
  const team = ringTargetTeamPlan(input);
  const runtimeMinutes = team.remainingNetKg === 0 ? 0 :
    positiveResult(team.remainingNetKg / rate.saleableKgPerHour * 60, "Tahmini çalışma süresi");
  return Object.freeze({ ...rate, ...team, runtimeMinutes });
}
