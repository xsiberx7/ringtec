// Typed, measurement-based quality indicators for the canonical Rieter RING engine.
import { measuredCountDeviationPercent, measuredTwistDeviationPercent, coefficientOfVariationPercent, endBreakRatePerThousandSpindleHours } from "./quality-indicator-calculations.js";

const domain = "ring-spinning";
const version = "1.0.0";
const source = "Direct arithmetic on user-entered laboratory or manually recorded process measurements; no machine-derived quality prediction.";
const assumptions = Object.freeze([
  "All quality inputs are measured or manually recorded values supplied by the user, not predictions from machine settings.",
  "Count deviation is signed: (measured tex − target tex) / target tex × 100.",
  "Twist deviation is signed: (measured TPM − target TPM) / target TPM × 100.",
  "CV% = standard deviation / arithmetic mean × 100; the mean must be positive and standard deviation non-negative.",
  "End-break rate is normalized per 1000 active-spindle-hours using entered break count, active spindle count and running hours.",
  "These are standalone calculations only; no quality records, production ledger or live factory connection is created."
]);
const n = (name, min = Number.MIN_VALUE, extra = {}) => ({ name, type: "number", min, ...extra });
const z = (name, extra = {}) => n(name, 0, extra);
const make = (id, label, inputs, outputUnit, formula, calculate) => ({
  id, label, domain, version, source, assumptions, inputs, outputUnit, formula, calculate
});

export function createQualityIndicatorCalculationDefinitions() {
  return [
    make("ring.quality.count-deviation-percent", "Ölçülen iplik numarası sapması", [n("targetTex"), n("measuredTex")], "%", "(ölçülen tex − hedef tex) / hedef tex × 100", ({ targetTex, measuredTex }) => measuredCountDeviationPercent(targetTex, measuredTex)),
    make("ring.quality.twist-deviation-percent", "Ölçülen büküm sapması", [n("targetTpm"), n("measuredTpm")], "%", "(ölçülen TPM − hedef TPM) / hedef TPM × 100", ({ targetTpm, measuredTpm }) => measuredTwistDeviationPercent(targetTpm, measuredTpm)),
    make("ring.quality.coefficient-of-variation", "Ölçüm değişim katsayısı CV%", [n("meanValue"), z("standardDeviation")], "%", "CV% = standart sapma / ortalama × 100", ({ meanValue, standardDeviation }) => coefficientOfVariationPercent(meanValue, standardDeviation)),
    make("ring.quality.end-break-rate", "Bin iğ-saat başına iplik kopuş oranı", [z("totalBreaks", { integer: true }), n("activeSpindleCount", Number.MIN_VALUE, { integer: true }), n("runningHours")], "breaks / 1000 spindle-hours", "Kopuş oranı = toplam kopuş / (aktif iğ × çalışma saati) × 1000", ({ totalBreaks, activeSpindleCount, runningHours }) => endBreakRatePerThousandSpindleHours(totalBreaks, activeSpindleCount, runningHours))
  ];
}
