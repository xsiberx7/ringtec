import { ringTargetProductionPlan } from "./target-production-calculations.js";

const n = (name, min = Number.MIN_VALUE, extra = {}) => ({ name, type: "number", min, ...extra });
const pct = name => n(name, 0, { max: 100 });

export function createTargetProductionCalculationDefinitions() {
  return [{
    id: "ring.production.target-plan",
    label: "Makine öncesi hedef üretim ve takım planı",
    domain: "ring-spinning",
    version: "1.0.0",
    source: "RINGTEX engineering equations; verify RPM, twist, count and package assumptions against the exact Rieter RING model and yarn specification.",
    assumptions: Object.freeze([
      "Delivery speed is calculated as spindle RPM / twist TPM.",
      "Theoretical output assumes continuous operation and one twist per spindle revolution.",
      "Efficiency is an explicitly entered scenario factor; it is not a guaranteed machine performance.",
      "Waste is modeled separately as a reduction in saleable yarn mass and must not duplicate losses already included in efficiency.",
      "One complete team is one full net cop per active spindle; all cops are assumed to have equal net mass.",
      "The calculation is a planning estimate, not measured production or a machine setting recommendation."
    ]),
    inputs: [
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
    ],
    outputUnit: "plan",
    formula: "Vdelivery = RPM / TPM; theoretical kg/h = tex × Vdelivery × active spindles × 60 / 1,000,000; saleable kg/h = theoretical × efficiency × (1 − waste); saleable kg/team = active spindles × net cop g / 1000 × (1 − waste); required teams = ceil(remaining target kg / saleable kg/team).",
    calculate: input => ringTargetProductionPlan(input)
  }];
}
