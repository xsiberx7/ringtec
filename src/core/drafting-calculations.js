// Generic ring-yarn drafting and roller kinematics; no machine-specific settings are inferred.
import { positiveNumber } from "./validators.js";

const positive = (value, name) => positiveNumber(value, name);
const positiveResult = (value, name) => {
  if (!Number.isFinite(value) || value <= 0) throw new Error(name + " sonucu sonlu ve sıfırdan büyük olmalıdır.");
  return value;
};
const finiteResult = (value, name) => {
  if (!Number.isFinite(value)) throw new Error(name + " sonucu sonlu olmalıdır.");
  return value;
};

export function ringDraftFromLinearDensity(inputTex, outputTex) {
  inputTex = positive(inputTex, "Giriş doğrusal yoğunluğu");
  outputTex = positive(outputTex, "Çıkış doğrusal yoğunluğu");
  if (inputTex <= outputTex) throw new Error("Çekim hesabında giriş tex değeri çıkış tex değerinden büyük olmalıdır.");
  return { inputTex, outputTex, draftRatio: positiveResult(inputTex / outputTex, "Toplam çekim") };
}

export function requiredInputTexForDraft(outputTex, targetDraft) {
  outputTex = positive(outputTex, "Çıkış tex");
  targetDraft = positive(targetDraft, "Hedef çekim");
  if (targetDraft <= 1) throw new Error("Hedef toplam çekim 1'den büyük olmalıdır.");
  return positiveResult(outputTex * targetDraft, "Gerekli giriş tex");
}

export function rollerSurfaceSpeedMPerMin(diameterMm, rpm) {
  diameterMm = positive(diameterMm, "Silindir çapı");
  rpm = positive(rpm, "Silindir devri");
  return positiveResult(Math.PI * diameterMm * rpm / 1000, "Silindir çevresel hızı");
}

export function ringDraftFromRollerSpeeds({ frontRollerDiameterMm, frontRollerRpm, backRollerDiameterMm, backRollerRpm }) {
  const frontSurfaceSpeedMPerMin = rollerSurfaceSpeedMPerMin(frontRollerDiameterMm, frontRollerRpm);
  const backSurfaceSpeedMPerMin = rollerSurfaceSpeedMPerMin(backRollerDiameterMm, backRollerRpm);
  if (frontSurfaceSpeedMPerMin <= backSurfaceSpeedMPerMin) {
    throw new Error("Ön silindir çevresel hızı arka silindir hızından büyük olmalıdır.");
  }
  return {
    frontSurfaceSpeedMPerMin,
    backSurfaceSpeedMPerMin,
    rollerDraftRatio: positiveResult(frontSurfaceSpeedMPerMin / backSurfaceSpeedMPerMin, "Silindir çekimi")
  };
}

export function compareLinearDensityAndRollerDraft({ inputTex, outputTex, frontRollerDiameterMm, frontRollerRpm, backRollerDiameterMm, backRollerRpm }) {
  const linear = ringDraftFromLinearDensity(inputTex, outputTex);
  const roller = ringDraftFromRollerSpeeds({ frontRollerDiameterMm, frontRollerRpm, backRollerDiameterMm, backRollerRpm });
  return {
    ...linear,
    ...roller,
    requiredInputTexAtRollerDraft: positiveResult(outputTex * roller.rollerDraftRatio, "Silindir çekimine göre gerekli giriş tex"),
    differencePercent: finiteResult((roller.rollerDraftRatio - linear.draftRatio) / linear.draftRatio * 100, "Çekim farkı yüzdesi")
  };
}

// Three-roller theoretical draft-zone split: break draft = middle/back;
// main draft = front/middle; total draft = front/back.
export function ringDraftZonesFromRollerSpeeds({
  frontRollerDiameterMm, frontRollerRpm,
  middleRollerDiameterMm, middleRollerRpm,
  backRollerDiameterMm, backRollerRpm
}) {
  const frontSurfaceSpeedMPerMin = rollerSurfaceSpeedMPerMin(frontRollerDiameterMm, frontRollerRpm);
  const middleSurfaceSpeedMPerMin = rollerSurfaceSpeedMPerMin(middleRollerDiameterMm, middleRollerRpm);
  const backSurfaceSpeedMPerMin = rollerSurfaceSpeedMPerMin(backRollerDiameterMm, backRollerRpm);
  if (middleSurfaceSpeedMPerMin <= backSurfaceSpeedMPerMin) throw new Error("Orta silindir çevresel hızı arka silindir hızından büyük olmalıdır.");
  if (frontSurfaceSpeedMPerMin <= middleSurfaceSpeedMPerMin) throw new Error("Ön silindir çevresel hızı orta silindir hızından büyük olmalıdır.");
  const breakDraftRatio = positiveResult(middleSurfaceSpeedMPerMin / backSurfaceSpeedMPerMin, "Koparma çekimi");
  const mainDraftRatio = positiveResult(frontSurfaceSpeedMPerMin / middleSurfaceSpeedMPerMin, "Ana çekim");
  const totalDraftRatio = positiveResult(frontSurfaceSpeedMPerMin / backSurfaceSpeedMPerMin, "Toplam çekim");
  return { frontSurfaceSpeedMPerMin, middleSurfaceSpeedMPerMin, backSurfaceSpeedMPerMin, breakDraftRatio, mainDraftRatio, totalDraftRatio, combinedDraftRatio: positiveResult(breakDraftRatio * mainDraftRatio, "Birleşik çekim") };
}

// Reverse theoretical calculation from a target total draft and a chosen break draft.
// Back-roller rpm is the reference; required middle/front rpm follow from roller diameters.
export function ringRollerSpeedsForTargetDraft({
  targetTotalDraft, targetBreakDraft,
  frontRollerDiameterMm, middleRollerDiameterMm, backRollerDiameterMm,
  backRollerRpm
}) {
  targetTotalDraft = positive(targetTotalDraft, "Hedef toplam çekim");
  targetBreakDraft = positive(targetBreakDraft, "Hedef koparma çekimi");
  if (targetBreakDraft <= 1) throw new Error("Hedef koparma çekimi 1'den büyük olmalıdır.");
  if (targetTotalDraft <= targetBreakDraft) throw new Error("Hedef toplam çekim, hedef koparma çekiminden büyük olmalıdır.");
  const backSurfaceSpeedMPerMin = rollerSurfaceSpeedMPerMin(backRollerDiameterMm, backRollerRpm);
  const mainDraftRatio = positiveResult(targetTotalDraft / targetBreakDraft, "Ana çekim");
  const middleSurfaceSpeedMPerMin = positiveResult(backSurfaceSpeedMPerMin * targetBreakDraft, "Orta silindir çevresel hızı");
  const frontSurfaceSpeedMPerMin = positiveResult(middleSurfaceSpeedMPerMin * mainDraftRatio, "Ön silindir çevresel hızı");
  const rpmFromSurfaceSpeed = (speed, diameter) =>
    positiveResult(speed * 1000 / (Math.PI * positive(diameter, "Silindir çapı")), "Ters hesaplanan silindir devri");
  return {
    targetTotalDraft,
    targetBreakDraft,
    mainDraftRatio,
    backSurfaceSpeedMPerMin,
    middleSurfaceSpeedMPerMin,
    frontSurfaceSpeedMPerMin,
    backRollerRpm: positive(backRollerRpm, "Arka silindir devri"),
    middleRollerRpm: rpmFromSurfaceSpeed(middleSurfaceSpeedMPerMin, middleRollerDiameterMm),
    frontRollerRpm: rpmFromSurfaceSpeed(frontSurfaceSpeedMPerMin, frontRollerDiameterMm)
  };
}
