// Typed mass/length calculations for Rieter RING yarn and net cop mass.
import { ringYarnLengthFromNetMassM, ringYarnNetMassFromLengthKg, compareRingYarnLengthsAtEqualMass, compareRingYarnMassesAtEqualLength } from "./ring-yarn-mass-length-calculations.js";

const domain = "ring-spinning";
const version = "1.0.0";
const source = "Definition of tex (grams per 1000 metres) and dimensional mass/length arithmetic; no Rieter machine constant or winding model is used.";
const assumptions = Object.freeze([
  "Yarn linear density is entered as tex (g/1000 m); convert any other count system to tex before using this module.",
  "Mass means net yarn mass only; cardboard tube/tare is excluded and must be subtracted from gross mass before entry.",
  "The calculation assumes uniform linear density over the entered yarn length.",
  "Results are theoretical mass-length equivalents and do not predict package build, winding losses, yarn breaks, moisture variation or machine output.",
  "All masses and lengths are user-entered; no default machine, package or yarn values are applied."
]);
const n = name => ({ name, type: "number", min: Number.MIN_VALUE });
const make = (id, label, inputs, outputUnit, formula, calculate) => ({ id, label, domain, version, source, assumptions, inputs, outputUnit, formula, calculate });

export function createRingYarnMassLengthCalculationDefinitions() {
  return [
    make("ring.package.yarn-length-from-net-mass", "Net kops kütlesinden teorik iplik uzunluğu", [n("netYarnMassKg"), n("yarnTex")], "m", "L (m) = net iplik kütlesi (kg) × 1.000.000 / tex", input => ringYarnLengthFromNetMassM(input)),
    make("ring.package.net-mass-from-yarn-length", "İplik uzunluğundan teorik net kütle", [n("yarnLengthM"), n("yarnTex")], "kg", "m (kg) = iplik uzunluğu (m) × tex / 1.000.000", input => ringYarnNetMassFromLengthKg(input)),
    make("ring.package.compare-lengths-equal-mass", "Eşit net kütlede iki iplik numarasının uzunluk karşılaştırması", [n("netYarnMassKg"), n("yarnTexA"), n("yarnTexB")], "m", "Her iplik için L (m) = net kütle (kg) × 1.000.000 / ilgili tex", input => compareRingYarnLengthsAtEqualMass(input).differenceM),
    make("ring.package.compare-masses-equal-length", "Eşit uzunlukta iki iplik numarasının kütle karşılaştırması", [n("yarnLengthM"), n("yarnTexA"), n("yarnTexB")], "kg", "Her iplik için m (kg) = uzunluk (m) × ilgili tex / 1.000.000", input => compareRingYarnMassesAtEqualLength(input).differenceKg)
  ];
}
