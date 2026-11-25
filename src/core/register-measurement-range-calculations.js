// Typed measurement-range indicators in the canonical Rieter RING engine.
import { measuredRange, relativeRangePercent } from "./measurement-range-calculations.js";

const domain = "ring-spinning";
const version = "1.0.0";
const source = "Direct arithmetic on user-entered minimum, maximum and mean laboratory measurements; this is a range indicator, not CV% or a machine prediction.";
const assumptions = Object.freeze([
  "Minimum, maximum and mean are taken from the same measurement series and use the same unit.",
  "The minimum cannot exceed the maximum; the entered mean must lie within the measured range.",
  "Relative range (%) = (maximum − minimum) / arithmetic mean × 100.",
  "Range and relative range describe only the entered observations; they do not replace standard deviation, CV%, Uster statistics or a laboratory quality assessment.",
  "No quality records or live factory data are stored."
]);
const n = name => ({ name, type: "number" });
const make = (id, label, inputs, outputUnit, formula, calculate) => ({ id, label, domain, version, source, assumptions, inputs, outputUnit, formula, calculate });

export function createMeasurementRangeCalculationDefinitions() {
  return [
    make("ring.quality.measurement-range", "Ölçüm aralığı", [n("minValue"), n("maxValue")], "same as input", "Aralık = ölçülen maksimum − ölçülen minimum", ({ minValue, maxValue }) => measuredRange(minValue, maxValue)),
    make("ring.quality.relative-range-percent", "Ortalama değere göre bağıl ölçüm aralığı", [n("minValue"), n("maxValue"), n("meanValue")], "%", "Bağıl aralık = (maksimum − minimum) / ortalama × 100", ({ minValue, maxValue, meanValue }) => relativeRangePercent(minValue, maxValue, meanValue))
  ];
}
