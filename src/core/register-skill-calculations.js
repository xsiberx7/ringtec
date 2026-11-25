// Typed RINGTEX skill calculations registered in the single canonical Rieter RING engine.
import { toTex, fromTex, twistConversions, copWeight } from "./skill-calculations.js";

const DOMAIN = "ring-spinning";
const VERSION = "1.0.0";
const SOURCE = "RINGTEX validated unit-conversion and package-mass helper equations; count-system constants and conventions are stated explicitly in each formula.";
const ASSUMPTIONS = Object.freeze([
  "Count conversions use tex, dtex, Nm and English cotton count Ne conventions.",
  "The Ne conversion constant is 590.5 and must not be silently substituted with another convention.",
  "Cop net mass excludes the entered empty cardboard-tube tare only.",
  "Package calculations are arithmetic mass balances, not machine-specific operating recommendations."
]);
const n = (name, min = Number.MIN_VALUE, extra = {}) => ({ name, type: "number", min, ...extra });
const make = (id, label, inputs, outputUnit, formula, calculate) => ({
  id, label, domain: DOMAIN, version: VERSION, source: SOURCE,
  assumptions: ASSUMPTIONS, inputs, outputUnit, formula, calculate
});

export function createSkillCalculationDefinitions() {
  return [
    make("ring.count.to-tex", "İplik numarasını tex'e dönüştür", [
      n("value"), { name: "unit", type: "string", enum: ["tex", "dtex", "nm", "ne"] }
    ], "tex", "tex = tex; dtex / 10; Nm için 1000 / Nm; Ne için 590.5 / Ne", ({ value, unit }) => toTex(value, unit)),
    make("ring.count.from-tex.nm", "Tex değerinden Nm hesapla", [n("tex")], "Nm", "Nm = 1000 / tex", ({ tex }) => fromTex(tex).nm),
    make("ring.count.from-tex.ne", "Tex değerinden Ne hesapla", [n("tex")], "Ne", "Ne = 590.5 / tex", ({ tex }) => fromTex(tex).ne),
    make("ring.count.from-tex.dtex", "Tex değerinden dtex hesapla", [n("tex")], "dtex", "dtex = tex × 10", ({ tex }) => fromTex(tex).dtex),
    make("ring.twist.tpm-to-tpi", "Büküm TPM değerini TPI değerine dönüştür", [n("tpm")], "TPI", "TPI = TPM / 39.3701", ({ tpm }) => twistConversions(tpm).tpi),
    make("ring.package.net-cop-weight", "Kop net iplik ağırlığı", [n("grossBobbinGrams"), n("cardboardTubeTareGrams", 0)], "g", "Net kop gram = dolu bobin gram − boş karton masura darası gram", ({ grossBobbinGrams, cardboardTubeTareGrams }) => copWeight(grossBobbinGrams, cardboardTubeTareGrams, 1).netYarnPerBobbinGrams),
    make("ring.package.total-net-yarn-mass", "Bobin adedine göre toplam net iplik kütlesi", [n("grossBobbinGrams"), n("cardboardTubeTareGrams", 0), n("bobbinCount", 1, { integer: true })], "kg", "Toplam net kg = (dolu bobin gram − boş masura darası gram) × bobin adedi / 1000", ({ grossBobbinGrams, cardboardTubeTareGrams, bobbinCount }) => copWeight(grossBobbinGrams, cardboardTubeTareGrams, bobbinCount).totalKg)
  ];
}
