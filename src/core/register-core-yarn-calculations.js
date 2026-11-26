// Typed, traceable calculation definitions for Rieter RING yarn and core-yarn helpers.
import {
  coreYarnComposition, elastaneDraftContribution, elastaneDraftFromSpeeds,
  elastaneFeedSpeed, coreYarnFromComponents, ringYarnProductionKgPerHour,
  coreYarnComponentConsumption, ringTwistFromSpeed, ringDeliveryFromTwist, ringHalfCopFillYieldKg,
  elastaneConsumptionKgPerHour, elastaneBobbinLengthM, elastaneBobbinNetMassGrams, elastaneBobbinsForTargetMass, elastaneBobbinRuntimeMinutes, elastaneMassForTargetYarnKg,
  ringTravellerSpeedMPerSec, elastaneLinearDensityToTex, elastaneYarnYieldFromMass, elastanePercentFromTex,
  ringYarnCountConversion, coreYarnCompositionFromCount, coreYarnCountFromComponents
} from "./core-yarn-calculations.js";

const DOMAIN = "ring-spinning";
const VERSION = "1.0.0";
const SOURCE = "RINGTEX engineering equations mapped to the existing validated core-yarn helper functions; confirm machine-specific applicability against the exact Rieter RING model documentation.";
const ASSUMPTIONS = Object.freeze([
  "Linear density values are expressed in tex.",
  "Efficiency is an explicitly entered scenario factor, not a guaranteed machine performance value.",
  "Elastane draft is delivery speed divided by elastane feed speed and must be greater than one.",
  "No machine-specific speed, draft, diameter or operating limit is inferred."
]);
const n = (name, min = Number.MIN_VALUE, extra = {}) => ({ name, type: "number", min, ...extra });
const pct = (name) => n(name, 0, { max: 100 });
const make = (id, label, inputs, outputUnit, formula, calculate) => ({
  id, label, domain: DOMAIN, version: VERSION, source: SOURCE,
  assumptions: ASSUMPTIONS, inputs, outputUnit, formula, calculate
});

export function createCoreYarnCalculationDefinitions() {
  return [
    make("ring.core-yarn.elastane-tex-from-linear-density", "Elastan denye/dtex/tex değerini tex'e dönüştür", [n("value"), {name:"unit",type:"string",enum:["denier","dtex","tex"]}], "tex", "Denye / 9; dtex / 10; tex doğrudan", ({value,unit}) => elastaneLinearDensityToTex(value,unit)),
    make("ring.core-yarn.elastane-feed-consumption", "Likra saatlik tüketimi", [n("elastaneDtex"), n("feedSpeedMMin"), n("spindleCount",1,{integer:true}), pct("efficiencyPercent")], "kg/h", "dtex × besleme m/dak × aktif iğ × 60 / 10.000.000 × verim", v => elastaneConsumptionKgPerHour(v).scenarioKgPerHour),
    make("ring.core-yarn.elastane-bobbin-length", "Likra bobin uzunluğu", [n("netMassGrams"), n("elastaneDtex")], "m", "Net gram × 10.000 / dtex", v => elastaneBobbinLengthM(v.netMassGrams,v.elastaneDtex).lengthM),
    make("ring.core-yarn.elastane-bobbin-mass", "Likra uzunluğundan net ağırlık", [n("lengthM"), n("elastaneDtex")], "g", "Uzunluk × dtex / 10.000", v => elastaneBobbinNetMassGrams(v.lengthM,v.elastaneDtex).netMassGrams),
    make("ring.core-yarn.elastane-bobbin-count", "Hedef için Likra bobin adedi", [n("targetKg"), n("netBobbinGrams")], "bobbin", "Yukarı yuvarla(hedef kg × 1.000 / net bobin gramı)", v => elastaneBobbinsForTargetMass(v.targetKg,v.netBobbinGrams).requiredWholeBobbinCount),
    make("ring.core-yarn.elastane-bobbin-runtime", "Likra bobini teorik çalışma süresi", [n("netMassGrams"), n("elastaneDtex"), n("feedSpeedMMin")], "min", "Net gram × 10.000 / (dtex × besleme hızı)", v => elastaneBobbinRuntimeMinutes(v.netMassGrams,v.elastaneDtex,v.feedSpeedMMin).runtimeMinutes),
    make("ring.core-yarn.elastane-for-target-yarn", "Hedef iplik için Likra ihtiyacı", [n("targetYarnKg"), pct("finalElastanePercent")], "kg", "Hedef iplik kg × Likra oranı / 100", v => elastaneMassForTargetYarnKg(v.targetYarnKg,v.finalElastanePercent).requiredElastaneKg),
    make("ring.core-yarn.elastane-percent-from-tex", "Nihai iplikte elastan oranı", [n("totalYarnTex"), n("finalElastaneTex")], "%", "Elastan yüzdesi = final elastan tex / toplam nihai iplik tex × 100", ({totalYarnTex,finalElastaneTex}) => elastanePercentFromTex(totalYarnTex,finalElastaneTex)),
    make("ring.core-yarn.elastane-yield-from-mass", "Mevcut elastan kütlesinden nihai iplik miktarı", [n("elastaneMassKg"), n("finalElastanePercent", 0, {max:100}), pct("elastaneLossPercent")], "kg", "Kullanılabilir elastan kg = mevcut kg × (1 − kayıp / 100); nihai iplik kg = kullanılabilir elastan kg / (nihai elastan yüzdesi / 100)", ({elastaneMassKg,finalElastanePercent,elastaneLossPercent}) => elastaneYarnYieldFromMass(elastaneMassKg,finalElastanePercent,elastaneLossPercent).theoreticalYarnKg),
    make("ring.count.convert", "İplik numarası birim dönüşümü (Nm/Ne/tex/dtex)", [n("value"), {name:"fromUnit",type:"string",enum:["Nm","Ne","Tex","dTex"]}, {name:"toUnit",type:"string",enum:["Nm","Ne","Tex","dTex"]}], "count", "Önce kanonik tex dönüşümü, ardından hedef birime dönüşüm", ({value,fromUnit,toUnit}) => ringYarnCountConversion(value,fromUnit,toUnit).convertedValue),
    make("ring.core-yarn.composition-from-count", "Özlü iplik numarasından bileşen tex ve numara eşdeğerleri", [n("totalCount"), {name:"countUnit",type:"string",enum:["Nm","Ne","Tex","dTex"]}, pct("elastanePercent"), {name:"componentUnit",type:"string",enum:["Nm","Ne","Tex","dTex"]}], "tex", "Toplam numarayı tex'e çevir; bileşen tex değerlerini kütle oranına göre ayır ve istenen birimde eşdeğerlerini göster", ({totalCount,countUnit,elastanePercent,componentUnit}) => coreYarnCompositionFromCount(totalCount,countUnit,elastanePercent,componentUnit)),
    make("ring.core-yarn.count-from-components", "Kılıf ve elastan girdilerinden nihai özlü iplik numarası", [n("sheathValue"), {name:"sheathUnit",type:"string",enum:["Nm","Ne","Tex","dTex"]}, n("undraftedElastaneValue"), {name:"undraftedElastaneUnit",type:"string",enum:["Nm","Ne","Tex","dTex"]}, n("elastaneDraftRatio",1), {name:"outputUnit",type:"string",enum:["Nm","Ne","Tex","dTex"]}], "count", "Bileşenleri tex'e çevir; final elastan tex = beslenen elastan tex / çekim; toplam tex = kılıf tex + final elastan tex; sonucu hedef numara birimine dönüştür", input => coreYarnCountFromComponents(input)),
    make("ring.core-yarn.sheath-tex", "Özlü iplik kılıf tex hesabı", [n("totalYarnTex"), pct("elastanePercent")], "tex", "Kılıf tex = toplam iplik tex × (1 − elastan oranı)", ({totalYarnTex,elastanePercent}) => coreYarnComposition(totalYarnTex,elastanePercent).sheathTex),
    make("ring.core-yarn.elastane-tex", "Özlü iplik final elastan tex hesabı", [n("totalYarnTex"), pct("elastanePercent")], "tex", "Final elastan tex = toplam iplik tex × elastan oranı", ({totalYarnTex,elastanePercent}) => coreYarnComposition(totalYarnTex,elastanePercent).elastaneTex),
    make("ring.core-yarn.final-elastane-from-draft", "Çekim sonrası elastan tex", [n("undraftedElastaneTex"), n("draftRatio", 1)], "tex", "Final elastan tex = beslenen elastan tex / çekim oranı", ({undraftedElastaneTex,draftRatio}) => elastaneDraftContribution(undraftedElastaneTex,draftRatio).finalElastaneTex),
    make("ring.core-yarn.draft-from-speeds", "Elastan çekim oranı", [n("deliverySpeedMMin"), n("feedSpeedMMin")], "fold", "Elastan çekim oranı = ring çıkış hızı / elastan besleme hızı", ({deliverySpeedMMin,feedSpeedMMin}) => elastaneDraftFromSpeeds(deliverySpeedMMin,feedSpeedMMin).draftRatio),
    make("ring.core-yarn.feed-speed", "Elastan besleme hızı", [n("deliverySpeedMMin"), n("draftRatio", 1)], "m/min", "Elastan besleme hızı = ring çıkış hızı / çekim oranı", ({deliverySpeedMMin,draftRatio}) => elastaneFeedSpeed(deliverySpeedMMin,draftRatio).feedSpeedMMin),
    make("ring.core-yarn.total-tex-from-components", "Bileşenlerden özlü iplik toplam tex", [n("sheathTex"), n("undraftedElastaneTex"), n("elastaneDraftRatio", 1)], "tex", "Toplam tex = kılıf tex + (beslenen elastan tex / elastan çekim oranı)", ({sheathTex,undraftedElastaneTex,elastaneDraftRatio}) => coreYarnFromComponents(sheathTex,undraftedElastaneTex,elastaneDraftRatio).totalYarnTex),
    make("ring.package.half-cop-fill-yield", "Yarım kopsları tam kops ağırlığına tamamlama için ilave iplik miktarı", [n("spindleCount", 1, {integer:true}), n("fullCopNetGrams"), n("currentCopNetGrams")], "kg", "İlave iplik kg = yarım kops bulunan aktif iğ sayısı × (tam kops net gram − mevcut yarım kops net gram) / 1000; her aktif iğde bir yarım kops ve eşit mevcut ağırlık varsayılır", (input) => ringHalfCopFillYieldKg(input).additionalYarnKg),
    make("ring.production.theoretical", "Teorik ring üretimi", [n("yarnTex"), n("deliverySpeedMMin"), n("spindleCount", 1, {integer:true})], "kg/h", "Teorik kg/h = iplik tex × çıkış m/min × iğ sayısı × 60 / 1.000.000", (input) => ringYarnProductionKgPerHour(input).theoreticalKgPerHour),
    make("ring.production.scenario", "Verim senaryolu ring üretimi", [n("yarnTex"), n("deliverySpeedMMin"), n("spindleCount", 1, {integer:true}), pct("efficiencyPercent")], "kg/h", "Senaryo kg/h = teorik kg/h × girilen verim yüzdesi", (input) => ringYarnProductionKgPerHour(input).scenarioKgPerHour),
    make("ring.core-yarn.sheath-consumption", "Özlü iplik kılıf tüketimi", [n("sheathTex", 0), n("finalElastaneTex", 0), n("deliverySpeedMMin"), n("spindleCount", 1, {integer:true}), pct("efficiencyPercent")], "kg/h", "Kılıf kg/h = kılıf tex × çıkış m/min × iğ × 60 / 1.000.000 × verim", (input) => coreYarnComponentConsumption(input).sheathKgPerHour),
    make("ring.core-yarn.elastane-consumption", "Özlü iplik elastan tüketimi", [n("sheathTex", 0), n("finalElastaneTex", 0), n("deliverySpeedMMin"), n("spindleCount", 1, {integer:true}), pct("efficiencyPercent")], "kg/h", "Elastan kg/h = final elastan tex × çıkış m/min × iğ × 60 / 1.000.000 × verim", (input) => coreYarnComponentConsumption(input).elastaneKgPerHour),
    make("ring.core-yarn.total-consumption", "Özlü iplik toplam bileşen tüketimi", [n("sheathTex", 0), n("finalElastaneTex", 0), n("deliverySpeedMMin"), n("spindleCount", 1, {integer:true}), pct("efficiencyPercent")], "kg/h", "Toplam bileşen tüketimi = kılıf tüketimi + elastan tüketimi", (input) => coreYarnComponentConsumption(input).totalKgPerHour),
    make("ring.twist.from-speed", "İğ devri ve çıkış hızından büküm", [n("spindleRpm"), n("deliverySpeedMMin")], "tpm", "Büküm TPM = iğ devri / çıkış hızı", ({spindleRpm,deliverySpeedMMin}) => ringTwistFromSpeed(spindleRpm,deliverySpeedMMin).twistTpm),
    make("ring.delivery.from-twist", "Bükümden ring çıkış hızı", [n("spindleRpm"), n("twistTpm")], "m/min", "Çıkış hızı = iğ devri / büküm TPM", ({spindleRpm,twistTpm}) => ringDeliveryFromTwist(spindleRpm,twistTpm).deliverySpeedMMin),
    make("ring.traveller.speed", "Bilezik çapında iğ devrine göre referans çevresel hız (kopça gerçek hızı değildir)", [n("spindleRpm"), n("ringDiameterMm")], "m/s", "Referans çevresel hız (m/s) = π × bilezik çapı (mm) / 1000 × iğ devri (rpm) / 60; kopça devri, kopça gecikmesi ve kayması ölçülmeden gerçek kopça hızı hesaplanmaz", ({spindleRpm,ringDiameterMm}) => ringTravellerSpeedMPerSec(spindleRpm,ringDiameterMm))
  ];
}
