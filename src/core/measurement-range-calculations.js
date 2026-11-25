// Measurement-range indicators for entered ring-yarn laboratory data.
import { finiteNumber, positiveNumber } from "./validators.js";

export function measuredRange(minValue, maxValue) {
  minValue = finiteNumber(minValue, "Ölçülen minimum");
  maxValue = finiteNumber(maxValue, "Ölçülen maksimum");
  if (minValue > maxValue) throw new Error("Ölçülen minimum, maksimumdan büyük olamaz.");
  return maxValue - minValue;
}

export function relativeRangePercent(minValue, maxValue, meanValue) {
  const range = measuredRange(minValue, maxValue);
  meanValue = positiveNumber(meanValue, "Ölçüm ortalaması");
  if (meanValue < minValue || meanValue > maxValue) throw new Error("Ölçüm ortalaması, minimum ve maksimum değerler arasında olmalıdır.");
  return range / meanValue * 100;
}
