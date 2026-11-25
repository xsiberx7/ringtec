// Mass/length relationships for ring yarn expressed in tex (g per 1000 m).
import { positiveNumber } from "./validators.js";

export function ringYarnLengthFromNetMassM({ netYarnMassKg, yarnTex }) {
  const mass = positiveNumber(netYarnMassKg, "Net iplik kütlesi (kg)");
  const tex = positiveNumber(yarnTex, "İplik numarası (tex)");
  return mass * 1_000_000 / tex;
}

export function ringYarnNetMassFromLengthKg({ yarnLengthM, yarnTex }) {
  const length = positiveNumber(yarnLengthM, "İplik uzunluğu (m)");
  const tex = positiveNumber(yarnTex, "İplik numarası (tex)");
  return length * tex / 1_000_000;
}

export function compareRingYarnLengthsAtEqualMass({ netYarnMassKg, yarnTexA, yarnTexB }) {
  const mass = positiveNumber(netYarnMassKg, "Karşılaştırma net kütlesi (kg)");
  const texA = positiveNumber(yarnTexA, "A iplik numarası (tex)");
  const texB = positiveNumber(yarnTexB, "B iplik numarası (tex)");
  const lengthAM = ringYarnLengthFromNetMassM({ netYarnMassKg: mass, yarnTex: texA });
  const lengthBM = ringYarnLengthFromNetMassM({ netYarnMassKg: mass, yarnTex: texB });
  return { netYarnMassKg: mass, yarnTexA: texA, yarnTexB: texB, lengthAM, lengthBM, differenceM: lengthAM - lengthBM, ratioAtoB: lengthAM / lengthBM };
}

export function compareRingYarnMassesAtEqualLength({ yarnLengthM, yarnTexA, yarnTexB }) {
  const length = positiveNumber(yarnLengthM, "Karşılaştırma iplik uzunluğu (m)");
  const texA = positiveNumber(yarnTexA, "A iplik numarası (tex)");
  const texB = positiveNumber(yarnTexB, "B iplik numarası (tex)");
  const massAKg = ringYarnNetMassFromLengthKg({ yarnLengthM: length, yarnTex: texA });
  const massBKg = ringYarnNetMassFromLengthKg({ yarnLengthM: length, yarnTex: texB });
  return { yarnLengthM: length, yarnTexA: texA, yarnTexB: texB, massAKg, massBKg, differenceKg: massAKg - massBKg, ratioAtoB: massAKg / massBKg };
}
