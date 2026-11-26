// Typed drafting and roller-kinematics calculations for the canonical Rieter RING engine.
import { ringDraftFromLinearDensity, requiredInputTexForDraft, rollerSurfaceSpeedMPerMin, ringDraftFromRollerSpeeds, compareLinearDensityAndRollerDraft, ringDraftZonesFromRollerSpeeds, ringRollerSpeedsForTargetDraft } from "./drafting-calculations.js";

const domain = "ring-spinning";
const version = "1.0.0";
const source = "Generic linear-density and roller-circumference equations; not a Rieter model-specific setting source.";
const assumptions = Object.freeze([
  "Linear-density draft is input tex divided by output tex; tex is mass in grams per 1000 metres.",
  "Roller surface speed is pi times entered roller diameter times entered rotational speed.",
  "Roller draft uses front-roller surface speed divided by back-roller surface speed.",
  "Entered diameters and rpm are user-supplied measured or documented values; no machine defaults or limits are inferred.",
  "Theoretical surface speed excludes slip, deformation, apron effects, eccentricity and measurement uncertainty.",
  "The three-zone calculation uses entered back, middle and front roller surface speeds; break draft is middle/back and main draft is front/middle.",
  "The three-roller arrangement is a generic calculation convention, not proof that a particular machine has this exact drafting layout.",
  "The comparison between linear-density draft and roller-speed draft is a numerical difference only, not a machine fault diagnosis or setting recommendation."
]);
const n = (name, min = Number.MIN_VALUE) => ({ name, type: "number", min });
const make = (id, label, inputs, outputUnit, formula, calculate) => ({
  id, label, domain, version, source, assumptions, inputs, outputUnit, formula, calculate
});

export function createDraftingCalculationDefinitions() {
  return [
    make("ring.draft.from-linear-density", "Doğrusal yoğunluktan toplam çekim", [n("inputTex"), n("outputTex")], "kat", "Toplam çekim = giriş tex / çıkış tex", ({ inputTex, outputTex }) => ringDraftFromLinearDensity(inputTex, outputTex).draftRatio),
    make("ring.draft.required-input-tex", "Hedef çekime göre gereken giriş tex", [n("outputTex"), n("targetDraft")], "tex", "Giriş tex = çıkış tex × hedef çekim", ({ outputTex, targetDraft }) => requiredInputTexForDraft(outputTex, targetDraft)),
    make("ring.roller.surface-speed", "Silindir çevresel hızı", [n("diameterMm"), n("rpm")], "m/min", "Çevresel hız = pi × çap(mm) × devir(dak⁻¹) / 1000", ({ diameterMm, rpm }) => rollerSurfaceSpeedMPerMin(diameterMm, rpm)),
    make("ring.draft.from-roller-speeds", "Silindir hızlarından çekim oranı", [n("frontRollerDiameterMm"), n("frontRollerRpm"), n("backRollerDiameterMm"), n("backRollerRpm")], "kat", "Çekim = ön silindir çevresel hızı / arka silindir çevresel hızı", input => ringDraftFromRollerSpeeds(input).rollerDraftRatio),
    make("ring.draft.roller-vs-linear-density-difference", "Silindir ve doğrusal yoğunluk çekim farkı", [n("inputTex"), n("outputTex"), n("frontRollerDiameterMm"), n("frontRollerRpm"), n("backRollerDiameterMm"), n("backRollerRpm")], "%", "Fark(%) = (silindir çekimi − tex çekimi) / tex çekimi × 100", input => compareLinearDensityAndRollerDraft(input).differencePercent),
    make("ring.draft.break-from-roller-speeds", "Üç silindir hızından koparma çekimi", [n("frontRollerDiameterMm"), n("frontRollerRpm"), n("middleRollerDiameterMm"), n("middleRollerRpm"), n("backRollerDiameterMm"), n("backRollerRpm")], "kat", "Koparma çekimi = orta silindir çevresel hızı / arka silindir çevresel hızı", input => ringDraftZonesFromRollerSpeeds(input).breakDraftRatio),
    make("ring.draft.main-from-roller-speeds", "Üç silindir hızından ana çekim", [n("frontRollerDiameterMm"), n("frontRollerRpm"), n("middleRollerDiameterMm"), n("middleRollerRpm"), n("backRollerDiameterMm"), n("backRollerRpm")], "kat", "Ana çekim = ön silindir çevresel hızı / orta silindir çevresel hızı", input => ringDraftZonesFromRollerSpeeds(input).mainDraftRatio),
    make("ring.draft.total-from-three-roller-speeds", "Üç silindir hızından toplam çekim", [n("frontRollerDiameterMm"), n("frontRollerRpm"), n("middleRollerDiameterMm"), n("middleRollerRpm"), n("backRollerDiameterMm"), n("backRollerRpm")], "kat", "Toplam çekim = ön silindir çevresel hızı / arka silindir çevresel hızı", input => ringDraftZonesFromRollerSpeeds(input).totalDraftRatio),
    make("ring.draft.reverse-middle-rpm", "Hedef çekimden orta silindir devri", [n("targetTotalDraft"), n("targetBreakDraft"), n("frontRollerDiameterMm"), n("middleRollerDiameterMm"), n("backRollerDiameterMm"), n("backRollerRpm")], "dev/dak", "Orta devir = arka çevresel hız × hedef koparma çekimi × 1000 / (π × orta çap)", input => ringRollerSpeedsForTargetDraft(input).middleRollerRpm),
    make("ring.draft.reverse-front-rpm", "Hedef çekimden ön silindir devri", [n("targetTotalDraft"), n("targetBreakDraft"), n("frontRollerDiameterMm"), n("middleRollerDiameterMm"), n("backRollerDiameterMm"), n("backRollerRpm")], "dev/dak", "Ön devir = arka çevresel hız × hedef toplam çekim × 1000 / (π × ön çap)", input => ringRollerSpeedsForTargetDraft(input).frontRollerRpm),
    make("ring.draft.reverse-main-ratio", "Hedef toplamdan ana çekim", [n("targetTotalDraft"), n("targetBreakDraft"), n("frontRollerDiameterMm"), n("middleRollerDiameterMm"), n("backRollerDiameterMm"), n("backRollerRpm")], "kat", "Ana çekim = hedef toplam çekim / hedef koparma çekimi", input => ringRollerSpeedsForTargetDraft(input).mainDraftRatio)
  ];
}
