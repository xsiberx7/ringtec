// Generic ring geometry and spindle kinematics for the canonical Rieter RING engine.
import { ringCircumferenceM, spindleFrequencyHz, spindleAngularVelocityRadPerSec, ringDiameterReferenceSpeedMPerSec, idealCentripetalAccelerationMPerSec2, idealTravellerCentripetalForceN } from "./ring-kinematics-calculations.js";

const domain = "ring-spinning";
const version = "1.0.0";
const source = "Generic circle geometry and rotational kinematics; not a Rieter model-specific technical limit or traveller-speed source.";
const assumptions = Object.freeze([
  "Ring diameter is the user-entered nominal geometric diameter in millimetres.",
  "Spindle rotational frequency is entered in revolutions per minute and converted to hertz by division by 60.",
  "Angular velocity is calculated as 2π times rotational frequency.",
  "Reference peripheral speed is circumference multiplied by spindle rotational frequency; it is a kinematic reference at the entered diameter.",
  "The reference peripheral speed is not measured traveller speed. Traveller lag, balloon drag, friction, ring/traveller wear and operating conditions are not inferred.",
  "No Rieter machine model, ring option, permissible spindle speed or operating limit is assumed.",
  "Centripetal acceleration uses a user-entered effective radius and the idealized angular velocity; actual traveller speed, lag, contact force, friction, aerodynamic drag, yarn tension and dynamic ring interaction are not modelled.",
  "The ideal traveller force treats the entered mass as a point mass moving at spindle angular speed on the entered effective radius."
]);
const n = name => ({ name, type: "number", min: Number.MIN_VALUE });
const make = (id, label, inputs, outputUnit, formula, calculate) => ({
  id, label, domain, version, source, assumptions, inputs, outputUnit, formula, calculate
});

export function createRingKinematicsCalculationDefinitions() {
  return [
    make("ring.kinematics.circumference", "Bilezik çevresi", [n("ringDiameterMm")], "m", "Çevre = π × bilezik çapı(mm) / 1000", ({ ringDiameterMm }) => ringCircumferenceM(ringDiameterMm)),
    make("ring.kinematics.spindle-frequency", "İğ dönme frekansı", [n("spindleRpm")], "Hz", "f = iğ devri(RPM) / 60", ({ spindleRpm }) => spindleFrequencyHz(spindleRpm)),
    make("ring.kinematics.angular-velocity", "İğ açısal hızı", [n("spindleRpm")], "rad/s", "ω = 2π × RPM / 60", ({ spindleRpm }) => spindleAngularVelocityRadPerSec(spindleRpm)),
    make("ring.kinematics.reference-peripheral-speed", "Bilezik çapında referans çevresel hız", [n("ringDiameterMm"), n("spindleRpm")], "m/s", "v_ref = π × çap(m) × RPM / 60", ({ ringDiameterMm, spindleRpm }) => ringDiameterReferenceSpeedMPerSec(ringDiameterMm, spindleRpm)),
    make("ring.kinematics.centripetal-acceleration", "Etkin yarıçapta ideal merkezcil ivme", [n("effectiveRadiusMm"), n("spindleRpm")], "m/s²", "a = r[mm]/1000 × (2π × RPM / 60)²", ({ effectiveRadiusMm, spindleRpm }) => idealCentripetalAccelerationMPerSec2(effectiveRadiusMm, spindleRpm)),
    make("ring.kinematics.ideal-traveller-centripetal-force", "İdeal noktasal kütle merkezcil kuvveti", [n("travellerMassMg"), n("effectiveRadiusMm"), n("spindleRpm")], "N", "F = (m[mg]/1 000 000) × (r[mm]/1000) × (2π × RPM/60)²", ({ travellerMassMg, effectiveRadiusMm, spindleRpm }) => idealTravellerCentripetalForceN(travellerMassMg, effectiveRadiusMm, spindleRpm))
  ];
}
