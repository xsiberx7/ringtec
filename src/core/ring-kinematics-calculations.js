// Generic ring-diameter and spindle kinematics. No traveller slip is inferred.
import { positiveNumber } from "./validators.js";

export function ringCircumferenceM(ringDiameterMm) {
  const diameter = positiveNumber(ringDiameterMm, "Bilezik çapı");
  return Math.PI * diameter / 1000;
}

export function spindleFrequencyHz(spindleRpm) {
  const rpm = positiveNumber(spindleRpm, "İğ devri");
  return rpm / 60;
}

export function spindleAngularVelocityRadPerSec(spindleRpm) {
  return spindleFrequencyHz(spindleRpm) * 2 * Math.PI;
}

export function ringDiameterReferenceSpeedMPerSec(ringDiameterMm, spindleRpm) {
  return ringCircumferenceM(ringDiameterMm) * spindleFrequencyHz(spindleRpm);
}
