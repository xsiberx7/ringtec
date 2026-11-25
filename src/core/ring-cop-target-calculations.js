import { positiveNumber, integerNumber } from "./validators.js";

export function requiredRingCopCountForTarget({ targetNetKg, netCopGrams }) {
  const target = positiveNumber(targetNetKg, "Hedef net iplik kütlesi (kg)");
  const netGrams = positiveNumber(netCopGrams, "Bir kopsun net iplik kütlesi (g)");
  return Math.ceil(target * 1000 / netGrams);
}

export function plannedRingCopNetMassKg({ copCount, netCopGrams }) {
  const count = integerNumber(copCount, "Kops adedi");
  if (count <= 0) throw new Error("Kops adedi sıfırdan büyük tam sayı olmalıdır.");
  const netGrams = positiveNumber(netCopGrams, "Bir kopsun net iplik kütlesi (g)");
  return count * netGrams / 1000;
}

export function ringCopTargetPlan({ targetNetKg, netCopGrams }) {
  const requiredCopCount = requiredRingCopCountForTarget({ targetNetKg, netCopGrams });
  const plannedNetKg = plannedRingCopNetMassKg({ copCount: requiredCopCount, netCopGrams });
  return Object.freeze({ requiredCopCount, plannedNetKg, surplusNetKg: plannedNetKg - positiveNumber(targetNetKg, "Hedef net iplik kütlesi (kg)") });
}


// Positive difference means scenario A requires more whole cops than scenario B.
export function compareRingCopTargetCounts({ targetNetKg, netCopGramsA, netCopGramsB }) {
  const countA = requiredRingCopCountForTarget({ targetNetKg, netCopGrams: netCopGramsA });
  const countB = requiredRingCopCountForTarget({ targetNetKg, netCopGrams: netCopGramsB });
  return countA - countB;
}
