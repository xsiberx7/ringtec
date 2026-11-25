import { requiredRingCopCountForTarget, plannedRingCopNetMassKg, compareRingCopTargetCounts } from "./ring-cop-target-calculations.js";

const domain = "ring-spinning";
const version = "1.0.0";
const source = "RINGTEX package mass-balance arithmetic using user-entered target net mass and net yarn mass per cop; no machine-specific constants."; 
const assumptions = Object.freeze([
  "Net yarn mass per cop excludes cardboard tube tare; use the canonical gross-minus-tare calculation first when starting from gross mass.",
  "Every cop is assumed to have the same entered net yarn mass.",
  "Required cop count is rounded upward to a whole cop so the planned net mass meets or exceeds the target.",
  "This is a material quantity calculation, not production scheduling, measured output or a machine performance prediction."
]);
const n = name => ({ name, type: "number", min: Number.MIN_VALUE });
export function createRingCopTargetCalculationDefinitions() {
  return [
    { id: "ring.package.required-cop-count", label: "Hedef net kütle için gereken kops adedi", domain, version, source, assumptions, inputs: [n("targetNetKg"), n("netCopGrams")], outputUnit: "cop", formula: "Kops adedi = ceil(hedef net kg × 1000 / bir kops net gramı)", calculate: requiredRingCopCountForTarget },
    { id: "ring.package.planned-net-mass", label: "Kops adedinden toplam net iplik kütlesi", domain, version, source, assumptions, inputs: [{ name: "copCount", type: "number", min: 1, integer: true }, n("netCopGrams")], outputUnit: "kg", formula: "Toplam net kg = kops adedi × bir kops net gramı / 1000", calculate: plannedRingCopNetMassKg },
    { id: "ring.package.compare-target-cop-counts", label: "İki net kops ağırlığında hedef kops adedi farkı", domain, version, source, assumptions, inputs: [n("targetNetKg"), n("netCopGramsA"), n("netCopGramsB")], outputUnit: "cop (A − B)", formula: "Kops farkı = ceil(hedef kg × 1000 / A net gram) − ceil(hedef kg × 1000 / B net gram)", calculate: compareRingCopTargetCounts }
  ];
}
