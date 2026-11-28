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

/**
 * Summarize a same-unit measurement series. Uses sample standard deviation (n-1).
 * Values must be positive measurements; this is arithmetic, not quality classification.
 */
/**
 * Parse one positive measurement per line. A single comma is accepted as the
 * Turkish decimal separator; line breaks avoid ambiguity with list separators.
 */
export function parseMeasurementSeriesText(text) {
  if (typeof text !== "string") throw new Error("Ölçüm serisi metin olarak girilmelidir.");
  const lines = text.split(/\\r?\\n/).map(line => line.trim()).filter(Boolean);
  if (lines.length < 2) throw new Error("Ölçüm serisi en az iki satır içermelidir.");
  return lines.map((line, index) => positiveNumber(line, `Ölçüm ${index + 1}`));
}

export function summarizeMeasurementSeries(values) {
  if (!Array.isArray(values) || values.length < 2) {
    throw new Error("Ölçüm serisi en az iki değer içermelidir.");
  }
  const sample = values.map((value, index) => positiveNumber(value, `Ölçüm ${index + 1}`));
  const mean = sample.reduce((sum, value) => sum + value, 0) / sample.length;
  const squaredDeviationSum = sample.reduce((sum, value) => sum + (value - mean) ** 2, 0);
  const standardDeviation = Math.sqrt(squaredDeviationSum / (sample.length - 1));
  const minValue = Math.min(...sample);
  const maxValue = Math.max(...sample);
  return Object.freeze({
    sampleCount: sample.length,
    mean,
    sampleStandardDeviation: standardDeviation,
    minValue,
    maxValue,
    range: maxValue - minValue,
    coefficientOfVariationPercent: standardDeviation / mean * 100
  });
}
