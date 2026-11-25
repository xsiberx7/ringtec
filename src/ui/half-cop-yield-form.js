import { parseLocalizedNumber } from "./roving-runtime-form.js";

export function calculateHalfCopFillYield(engine, raw) {
  const spindleCount = parseLocalizedNumber(raw.spindleCount, "Yarım kops bulunan aktif iğ sayısı");
  if (!Number.isInteger(spindleCount)) throw new Error("Aktif iğ sayısı tam sayı olmalıdır.");
  const fullCopNetGrams = parseLocalizedNumber(raw.fullCopNetGrams, "Tam kops net iplik ağırlığı");
  const currentCopNetGrams = parseLocalizedNumber(raw.currentCopNetGrams, "Mevcut yarım kops net iplik ağırlığı");
  const result = engine.run("ring.package.half-cop-fill-yield", { spindleCount, fullCopNetGrams, currentCopNetGrams });
  return Object.freeze({ ...result.inputs, additionalYarnKg: result.value, additionalGramsPerCop: fullCopNetGrams - currentCopNetGrams });
}
