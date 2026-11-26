// Mass/length relationships for ring yarn expressed in tex (g per 1000 m).
import { positiveNumber } from "./validators.js";

const positiveResult = (value, name) => {
  if (!Number.isFinite(value) || value <= 0) throw new Error(name + " sonucu sonlu ve sıfırdan büyük olmalıdır.");
  return value;
};
const finiteResult = (value, name) => {
  if (!Number.isFinite(value)) throw new Error(name + " sonucu sonlu olmalıdır.");
  return value;
};

export function ringYarnLengthFromNetMassM({ netYarnMassKg, yarnTex }) {
  const mass = positiveNumber(netYarnMassKg, "Net iplik kütlesi (kg)");
  const tex = positiveNumber(yarnTex, "İplik numarası (tex)");
  return positiveResult(mass * 1_000_000 / tex, "Teorik iplik uzunluğu");
}

export function ringYarnNetMassFromLengthKg({ yarnLengthM, yarnTex }) {
  const length = positiveNumber(yarnLengthM, "İplik uzunluğu (m)");
  const tex = positiveNumber(yarnTex, "İplik numarası (tex)");
  return positiveResult(length * tex / 1_000_000, "Teorik net iplik kütlesi");
}

export function compareRingYarnLengthsAtEqualMass({ netYarnMassKg, yarnTexA, yarnTexB }) {
  const mass = positiveNumber(netYarnMassKg, "Karşılaştırma net kütlesi (kg)");
  const texA = positiveNumber(yarnTexA, "A iplik numarası (tex)");
  const texB = positiveNumber(yarnTexB, "B iplik numarası (tex)");
  const lengthAM = ringYarnLengthFromNetMassM({ netYarnMassKg: mass, yarnTex: texA });
  const lengthBM = ringYarnLengthFromNetMassM({ netYarnMassKg: mass, yarnTex: texB });
  const differenceM = finiteResult(lengthAM - lengthBM, "İplik uzunluğu farkı");
  const ratioAtoB = positiveResult(lengthAM / lengthBM, "İplik uzunluğu oranı");
  return { netYarnMassKg: mass, yarnTexA: texA, yarnTexB: texB, lengthAM, lengthBM, differenceM, ratioAtoB };
}

export function compareRingYarnMassesAtEqualLength({ yarnLengthM, yarnTexA, yarnTexB }) {
  const length = positiveNumber(yarnLengthM, "Karşılaştırma iplik uzunluğu (m)");
  const texA = positiveNumber(yarnTexA, "A iplik numarası (tex)");
  const texB = positiveNumber(yarnTexB, "B iplik numarası (tex)");
  const massAKg = ringYarnNetMassFromLengthKg({ yarnLengthM: length, yarnTex: texA });
  const massBKg = ringYarnNetMassFromLengthKg({ yarnLengthM: length, yarnTex: texB });
  const differenceKg = finiteResult(massAKg - massBKg, "İplik kütlesi farkı");
  const ratioAtoB = positiveResult(massAKg / massBKg, "İplik kütlesi oranı");
  return { yarnLengthM: length, yarnTexA: texA, yarnTexB: texB, massAKg, massBKg, differenceKg, ratioAtoB };
}
