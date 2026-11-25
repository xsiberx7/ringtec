import { ringTargetProductionPlan } from "./target-production-calculations.js";

const n = (name, min = Number.MIN_VALUE, extra = {}) => ({ name, type: "number", min, ...extra });
const pct = name => n(name, 0, { max: 100 });
const inputs = () => [
  n("machineSpindleCount", 1, { integer: true }),
  n("activeSpindleCount", 1, { integer: true }),
  n("yarnTex"),
  n("spindleRpm"),
  n("twistTpm"),
  n("fullCopNetGrams"),
  n("targetNetKg"),
  n("currentNetKg", 0),
  pct("efficiencyPercent"),
  pct("wastePercent")
];
const source = "RINGTEX engineering equations; verify RPM, twist, count and package assumptions against the exact Rieter RING model and yarn specification.";
const assumptions = Object.freeze([
  "Delivery speed is calculated as spindle RPM / twist TPM.",
  "Theoretical output assumes continuous operation and one twist per spindle revolution.",
  "Efficiency is an explicitly entered scenario factor; it is not a guaranteed machine performance.",
  "Waste reduces saleable hourly output; it is not deducted again from the entered net cop mass.",
  "One complete team is one full net cop per active spindle; all cops are assumed to have equal net mass.",
  "The calculation is a planning estimate, not measured production or a machine setting recommendation."
]);
const definitions = [
  ["required-teams", "Hedef için gereken tam takım sayısı", "team", "ceil(remaining net kg / net kg per team)", result => result.requiredTeams],
  ["remaining-net-kg", "Hedefe kalan net üretim", "kg", "max(0, target net kg − current net kg)", result => result.remainingNetKg],
  ["net-kg-per-team", "Bir tam takımın net kops kütlesi", "kg", "active spindles × net cop grams / 1000", result => result.saleableKgPerTeam],
  ["planned-surplus-kg", "Takımlar tamamlandığında hedef üstü net miktar", "kg", "required teams × net kg per team − remaining net kg", result => result.plannedSurplusKg],
  ["theoretical-kg-per-hour", "Teorik ring üretimi", "kg/h", "tex × (RPM / TPM) × active spindles × 60 / 1,000,000", result => result.theoreticalKgPerHour],
  ["saleable-kg-per-hour", "Verim ve fire senaryolu net üretim hızı", "kg/h", "theoretical kg/h × efficiency × (1 − waste)", result => result.saleableKgPerHour],
  ["runtime-minutes", "Hedef için tahmini çalışma süresi", "min", "remaining net kg / saleable kg/h × 60", result => result.runtimeMinutes],
  ["delivery-speed", "RPM ve TPM'den ring çıkış hızı", "m/min", "RPM / TPM", result => result.deliverySpeedMMin]
];

export function createTargetProductionCalculationDefinitions() {
  return definitions.map(([suffix, label, outputUnit, formula, select]) => ({
    id: "ring.production.target-plan." + suffix,
    label,
    domain: "ring-spinning",
    version: "1.0.0",
    source,
    assumptions,
    inputs: inputs(),
    outputUnit,
    formula,
    calculate: input => select(ringTargetProductionPlan(input))
  }));
}
