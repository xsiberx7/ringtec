// Idealized ring-spinning balloon envelope geometry; not a yarn-path or tension model.
import { positiveNumber } from "./validators.js";
export function balloonDiameterHeightRatio(maxDiameterMm,heightMm){const d=positiveNumber(maxDiameterMm,"Maksimum balon çapı"),h=positiveNumber(heightMm,"Balon yüksekliği");return d/h;}
export function balloonConicalEnvelopeSlantLengthM(maxDiameterMm,heightMm){const d=positiveNumber(maxDiameterMm,"Maksimum balon çapı")/1000,h=positiveNumber(heightMm,"Balon yüksekliği")/1000;return Math.hypot(h,d/2);}
export function balloonConicalEnvelopeLateralAreaM2(maxDiameterMm,heightMm){const r=positiveNumber(maxDiameterMm,"Maksimum balon çapı")/2000;return Math.PI*r*balloonConicalEnvelopeSlantLengthM(maxDiameterMm,heightMm);}
export function balloonConicalEnvelopeVolumeM3(maxDiameterMm,heightMm){const r=positiveNumber(maxDiameterMm,"Maksimum balon çapı")/2000,h=positiveNumber(heightMm,"Balon yüksekliği")/1000;return Math.PI*r*r*h/3;}
export function balloonMaximumDiameterCircumferenceM(maxDiameterMm){return Math.PI*positiveNumber(maxDiameterMm,"Maksimum balon çapı")/1000;}
export function balloonBoundaryPeripheralSpeedMPerMin(maxDiameterMm,spindleRpm){return balloonMaximumDiameterCircumferenceM(maxDiameterMm)*positiveNumber(spindleRpm,"İğ devri");}
