// Generic ring-diameter and spindle kinematics. No traveller slip is inferred.
import { positiveNumber } from "./validators.js";

const positiveResult = (value, name) => {
  if (!Number.isFinite(value) || value <= 0) throw new Error(name + " sonucu sonlu ve sıfırdan büyük olmalıdır.");
  return value;
};

export function ringCircumferenceM(ringDiameterMm) {
  const diameter = positiveNumber(ringDiameterMm, "Bilezik çapı");
  return positiveResult(Math.PI * (diameter / 1000), "Bilezik çevresi");
}

export function spindleFrequencyHz(spindleRpm) {
  const rpm = positiveNumber(spindleRpm, "İğ devri");
  return positiveResult(rpm / 60, "İğ frekansı");
}

export function spindleAngularVelocityRadPerSec(spindleRpm) {
  return positiveResult(spindleFrequencyHz(spindleRpm) * 2 * Math.PI, "İğ açısal hızı");
}

export function ringDiameterReferenceSpeedMPerSec(ringDiameterMm, spindleRpm) {
  return positiveResult(ringCircumferenceM(ringDiameterMm) * spindleFrequencyHz(spindleRpm), "Referans çevresel hız");
}


// Ideal point-mass centripetal force from user-entered traveller mass and effective radius.
export function idealCentripetalAccelerationMPerSec2(spindleRpm) {
  const rpm = positiveNumber(spindleRpm, "İğ devri");
  return positiveResult((rpm * 2 * Math.PI / 60) ** 2, "Merkezcil ivme");
}
export function idealTravellerCentripetalForceN(travellerMassMg, effectiveRadiusMm, spindleRpm) {
  const massKg = positiveNumber(travellerMassMg, "Kopça kütlesi") / 1_000_000;
  const radiusM = positiveNumber(effectiveRadiusMm, "Etkin dönme yarıçapı") / 1000;
  return positiveResult(massKg * radiusM * idealCentripetalAccelerationMPerSec2(spindleRpm), "İdeal merkezcil kuvvet");
}
