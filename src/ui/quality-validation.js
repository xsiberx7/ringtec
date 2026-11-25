export function validateQualityInputs(values) {
  const positive = ["targetTex", "measuredTex", "targetTpm", "measuredTpm", "meanValue", "runningHours"];
  for (const key of positive) { if (!Number.isFinite(values[key]) || values[key] <= 0) throw new Error(key + " sıfırdan büyük olmalıdır."); }
  if (!Number.isFinite(values.standardDeviation) || values.standardDeviation < 0) throw new Error("Standart sapma negatif olamaz.");
  if (!Number.isFinite(values.minValue) || !Number.isFinite(values.maxValue) || values.minValue > values.maxValue) throw new Error("Minimum değer maksimum değeri aşamaz.");
  if (!Number.isInteger(values.totalBreaks) || values.totalBreaks < 0) throw new Error("Kopuş sayısı negatif olmayan tam sayı olmalıdır.");
  if (!Number.isInteger(values.activeSpindleCount) || values.activeSpindleCount <= 0) throw new Error("Aktif iğ sayısı pozitif tam sayı olmalıdır.");
  return true;
}
