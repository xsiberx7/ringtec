import { ringProductionRate, ringTargetTeamPlan } from "./target-production-calculations.js";
import { ringDeliveryFromTwist } from "./core-yarn-calculations.js";
const n = (name, min = Number.MIN_VALUE, extra = {}) => ({ name, type: "number", min, ...extra });
const pct = name => n(name, 0, { max: 100 });
const spindleCount = name => n(name, 1, { integer: true, max: Number.MAX_SAFE_INTEGER });
const machineInputs = () => [spindleCount("machineSpindleCount"), spindleCount("activeSpindleCount")];
const teamInputs = () => [...machineInputs(), n("fullCopNetGrams"), n("targetNetKg"), n("currentNetKg", 0)];
const remainingInputs = () => [n("targetNetKg"), n("currentNetKg", 0)];
const perTeamInputs = () => [spindleCount("activeSpindleCount"), n("fullCopNetGrams")];
const rateInputs = () => [spindleCount("activeSpindleCount"), n("yarnTex"), n("spindleRpm"), n("twistTpm"), pct("efficiencyPercent"), pct("wastePercent")];
const runtimeInputs = () => [...rateInputs(), ...remainingInputs()];
const deliveryInputs = () => [n("spindleRpm"), n("twistTpm")];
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
  ["required-teams", "Gerekli tam takım sayısı", "team", "ceil(remaining net kg / net kg per team)", teamInputs, input => ringTargetTeamPlan(input).requiredTeams],
  ["remaining-net-kg", "Hedefe kalan net üretim", "kg", "max(0, target net kg − current net kg)", remainingInputs, input => Math.max(0, input.targetNetKg - input.currentNetKg)],
  ["net-kg-per-team", "Bir tam takımın net kops kütlesi", "kg", "active spindles × net cop grams / 1000", perTeamInputs, input => input.activeSpindleCount * input.fullCopNetGrams / 1000],
  ["planned-surplus-kg", "Takımlar tamamlandığında hedef üstü net miktar", "kg", "required teams × net kg per team − remaining net kg", teamInputs, input => ringTargetTeamPlan(input).plannedSurplusKg],
  ["theoretical-kg-per-hour", "Teorik ring üretimi", "kg/h", "tex × (RPM / TPM) × active spindles × 60 / 1,000,000", rateInputs, input => ringProductionRate(input).theoreticalKgPerHour],
  ["saleable-kg-per-hour", "Verim ve fire senaryolu net üretim hızı", "kg/h", "theoretical kg/h × efficiency × (1 − waste)", rateInputs, input => ringProductionRate(input).saleableKgPerHour],
  ["runtime-minutes", "Hedef için tahmini çalışma süresi", "min", "remaining net kg / saleable kg/h × 60", runtimeInputs, input => {
    const rate = ringProductionRate(input);
    const remaining = Math.max(0, input.targetNetKg - input.currentNetKg);
    return remaining === 0 ? 0 : remaining / rate.saleableKgPerHour * 60;
  }],
  ["delivery-speed", "RPM ve TPM'den ring çıkış hızı", "m/min", "RPM / TPM", deliveryInputs, input => ringDeliveryFromTwist(input.spindleRpm, input.twistTpm).deliverySpeedMMin]
];
export function createTargetProductionCalculationDefinitions() {
  return definitions.map(([suffix, label, outputUnit, formula, inputFactory, calculate]) => ({
    id: "ring.production.target-plan." + suffix, label, domain: "ring-spinning", version: "1.0.0",
    source, assumptions, inputs: inputFactory(), outputUnit, formula, calculate: input => calculate(input)
  }));
}
