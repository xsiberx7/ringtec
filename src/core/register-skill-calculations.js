// Typed RINGTEX skill calculations registered in the single canonical Rieter RING engine.
import { toTex, fromTex, twistConversions, twistCoefficient, copWeight, rovingPackageLength, ringRovingFeedMetrics, rovingPackageRuntimeMinutes, ringRovingMachineConsumptionKgPerHour } from "./skill-calculations.js";

const DOMAIN = "ring-spinning";
const VERSION = "1.0.0";
const SOURCE = "RINGTEX validated unit-conversion and package-mass helper equations; count-system constants and conventions are stated explicitly in each formula.";
const ASSUMPTIONS = Object.freeze([
  "Count conversions use tex, dtex, Nm and English cotton count Ne conventions.",
  "Twist coefficients use the explicitly declared metric alpha_m = TPM × sqrt(tex) / 1000 and English alpha_e = TPI / sqrt(Ne) conventions; they are not interchangeable without conversion context.",
  "The Ne conversion constant is 590.5 and must not be silently substituted with another convention.",
  "Cop net mass excludes the entered empty cardboard-tube tare only.",
  "Package calculations are arithmetic mass balances, not machine-specific operating recommendations.",
  "Roving package length uses linear density in tex (grams per 1000 metres) and entered net roving mass.",
  "Roving runtime is a continuous-running theoretical estimate derived from spindle rpm, twist TPM and the linear-density draft ratio; it excludes stops, breaks, doffing and waste.",
  "Machine roving consumption uses the explicitly entered active spindle count and does not assume all installed spindles are active."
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
    make("ring.twist.coefficient.metric", "Metrik büküm katsayısı", [n("yarnTex"), n("twistTpm")], "alpha_m", "αm = TPM × sqrt(tex) / 1000", ({ yarnTex, twistTpm }) => twistCoefficient(yarnTex, twistTpm).alphaMetric),
    make("ring.twist.coefficient.english", "İngiliz büküm katsayısı", [n("yarnTex"), n("twistTpm")], "alpha_e", "αe = TPI / sqrt(Ne); TPI = TPM / 39.3701; Ne = 590.5 / tex", ({ yarnTex, twistTpm }) => twistCoefficient(yarnTex, twistTpm).alphaEnglish),
    make("ring.package.net-cop-weight", "Kop net iplik ağırlığı", [n("grossBobbinGrams"), n("cardboardTubeTareGrams", 0)], "g", "Net kop gram = dolu bobin gram − boş karton masura darası gram", ({ grossBobbinGrams, cardboardTubeTareGrams }) => copWeight(grossBobbinGrams, cardboardTubeTareGrams, 1).netYarnPerBobbinGrams),
    make("ring.package.total-net-yarn-mass", "Bobin adedine göre toplam net iplik kütlesi", [n("grossBobbinGrams"), n("cardboardTubeTareGrams", 0), n("bobbinCount", 1, { integer: true })], "kg", "Toplam net kg = (dolu bobin gram − boş masura darası gram) × bobin adedi / 1000", ({ grossBobbinGrams, cardboardTubeTareGrams, bobbinCount }) => copWeight(grossBobbinGrams, cardboardTubeTareGrams, bobbinCount).totalKg),
    make("ring.roving.package-length", "Net fitil ağırlığından fitil bobini uzunluğu", [n("grossBobbinGrams"), n("cardboardTubeTareGrams", 0), n("rovingTex")], "m", "Net fitil gram = dolu bobin gram − masura darası gram; uzunluk m = net fitil gram × 1000 / fitil tex", ({ grossBobbinGrams, cardboardTubeTareGrams, rovingTex }) => rovingPackageLength(copWeight(grossBobbinGrams, cardboardTubeTareGrams, 1).netYarnPerBobbinGrams, rovingTex)),
    make("ring.roving.feed-speed-from-spindle", "Rieter RING fitil besleme hızı", [n("spindleRpm"), n("twistTpm"), n("rovingTex"), n("outputYarnTex")], "m/min", "İplik çıkış hızı = iğ devri / TPM; toplam çekim = fitil tex / çıkış ipliği tex; fitil besleme hızı = çıkış hızı / toplam çekim", ({ spindleRpm, twistTpm, rovingTex, outputYarnTex }) => ringRovingFeedMetrics({ spindleRpm, twistTpm, rovingTex, outputYarnTex }).rovingFeedSpeedMPerMin),
    make("ring.roving.package-runtime", "Fitil bobininin tahmini bitiş süresi", [n("grossBobbinGrams"), n("cardboardTubeTareGrams", 0), n("rovingTex"), n("spindleRpm"), n("twistTpm"), n("outputYarnTex")], "min", "Net fitil uzunluğu m = net gram × 1000 / fitil tex; bitiş süresi dakika = net fitil uzunluğu / fitil besleme hızı", ({ grossBobbinGrams, cardboardTubeTareGrams, rovingTex, spindleRpm, twistTpm, outputYarnTex }) => rovingPackageRuntimeMinutes({ netRovingGrams: copWeight(grossBobbinGrams, cardboardTubeTareGrams, 1).netYarnPerBobbinGrams, rovingTex, spindleRpm, twistTpm, outputYarnTex }).runtimeMinutes),
    make("ring.roving.remaining-runtime", "Kalan fitil ağırlığından kalan çalışma süresi", [n("remainingNetRovingGrams"), n("rovingTex"), n("spindleRpm"), n("twistTpm"), n("outputYarnTex")], "min", "Kalan fitil uzunluğu m = kalan net gram × 1000 / fitil tex; kalan süre dakika = kalan uzunluk / fitil besleme hızı", ({ remainingNetRovingGrams, rovingTex, spindleRpm, twistTpm, outputYarnTex }) => rovingPackageRuntimeMinutes({ netRovingGrams: remainingNetRovingGrams, rovingTex, spindleRpm, twistTpm, outputYarnTex }).runtimeMinutes),
    make("ring.roving.machine-consumption", "Rieter RING toplam fitil tüketimi", [n("spindleRpm"), n("twistTpm"), n("rovingTex"), n("outputYarnTex"), n("machineSpindleCount", 1, { integer: true }), n("activeSpindleCount", 1, { integer: true })], "kg/h", "Toplam fitil kg/h = fitil tex × fitil besleme m/min × aktif iğ sayısı × 0.00006", ({ spindleRpm, twistTpm, rovingTex, outputYarnTex, machineSpindleCount, activeSpindleCount }) => ringRovingMachineConsumptionKgPerHour({ spindleRpm, twistTpm, rovingTex, outputYarnTex, machineSpindleCount, activeSpindleCount }).rovingKgPerHour)
  ];
}
