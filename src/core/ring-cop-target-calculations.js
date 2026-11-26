import { positiveNumber, integerNumber } from "./validators.js";

const positiveResult = (value, name) => {
  if (!Number.isFinite(value) || value <= 0) throw new Error(name + " sonucu sonlu ve sıfırdan büyük olmalıdır.");
  return value;
};
const finiteResult = (value, name) => {
  if (!Number.isFinite(value)) throw new Error(name + " sonucu sonlu olmalıdır.");
  return value;
};

export function requiredRingCopCountForTarget({ targetNetKg, netCopGrams }) {
  const target = positiveNumber(targetNetKg, "Hedef net iplik kütlesi (kg)");
  const netGrams = positiveNumber(netCopGrams, "Bir kopsun net iplik kütlesi (g)");
  const exactCount = target / (netGrams / 1000);
  if (!Number.isFinite(exactCount) || exactCount <= 0) throw new Error("Gerekli kops adedi sonlu ve sıfırdan büyük olmalıdır.");
  const requiredCount = Math.ceil(exactCount);
  if (!Number.isSafeInteger(requiredCount)) throw new Error("Gerekli kops adedi güvenli tam sayı sınırını aşmaktadır.");
  return requiredCount;
}

export function plannedRingCopNetMassKg({ copCount, netCopGrams }) {
  const count = integerNumber(copCount, "Kops adedi");
  if (!Number.isSafeInteger(count) || count <= 0) throw new Error("Kops adedi güvenli ve sıfırdan büyük tam sayı olmalıdır.");
  const netGrams = positiveNumber(netCopGrams, "Bir kopsun net iplik kütlesi (g)");
  return positiveResult(count * netGrams / 1000, "Planlanan net iplik kütlesi");
}

export function ringCopTargetPlan({ targetNetKg, netCopGrams }) {
  const target = positiveNumber(targetNetKg, "Hedef net iplik kütlesi (kg)");
  const requiredCopCount = requiredRingCopCountForTarget({ targetNetKg: target, netCopGrams });
  const plannedNetKg = plannedRingCopNetMassKg({ copCount: requiredCopCount, netCopGrams });
  const surplusNetKg = finiteResult(plannedNetKg - target, "Hedef üzeri net kütle");
  return Object.freeze({ requiredCopCount, plannedNetKg, surplusNetKg });
}

// Positive difference means scenario A requires more whole cops than scenario B.
export function compareRingCopTargetCounts({ targetNetKg, netCopGramsA, netCopGramsB }) {
  const countA = requiredRingCopCountForTarget({ targetNetKg, netCopGrams: netCopGramsA });
  const countB = requiredRingCopCountForTarget({ targetNetKg, netCopGrams: netCopGramsB });
  return countA - countB;
}
