// Measurement-based ring-yarn quality indicators; never inferred from machine settings.
import { finiteNumber, positiveNumber } from "./validators.js";

export function measuredCountDeviationPercent(targetTex, measuredTex) {
  targetTex = positiveNumber(targetTex, "Hedef tex");
  measuredTex = positiveNumber(measuredTex, "Ölçülen tex");
  return (measuredTex - targetTex) / targetTex * 100;
}

export function measuredTwistDeviationPercent(targetTpm, measuredTpm) {
  targetTpm = positiveNumber(targetTpm, "Hedef TPM");
  measuredTpm = positiveNumber(measuredTpm, "Ölçülen TPM");
  return (measuredTpm - targetTpm) / targetTpm * 100;
}

export function coefficientOfVariationPercent(meanValue, standardDeviation) {
  meanValue = positiveNumber(meanValue, "Ölçüm ortalaması");
  standardDeviation = finiteNumber(standardDeviation, "Standart sapma");
  if (standardDeviation < 0) throw new Error("Standart sapma negatif olamaz.");
  return standardDeviation / meanValue * 100;
}

export function endBreakRatePerThousandSpindleHours(totalBreaks, activeSpindleCount, runningHours) {
  totalBreaks = finiteNumber(totalBreaks, "Toplam kopuş sayısı");
  activeSpindleCount = finiteNumber(activeSpindleCount, "Aktif iğ sayısı");
  runningHours = positiveNumber(runningHours, "Çalışma süresi");
  if (!Number.isInteger(totalBreaks) || totalBreaks < 0) throw new Error("Kopuş sayısı sıfır veya pozitif tam sayı olmalıdır.");
  if (!Number.isInteger(activeSpindleCount) || activeSpindleCount < 1) throw new Error("Aktif iğ sayısı pozitif tam sayı olmalıdır.");
  return totalBreaks / (activeSpindleCount * runningHours) * 1000;
}
