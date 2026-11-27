// Idealized ring-spinning balloon envelope geometry; not a yarn-path or tension model.
import { positiveNumber } from "./validators.js";

const positiveResult = (value, name) => {
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(name + " sonucu sonlu ve sıfırdan büyük olmalıdır.");
  }
  return value;
};

export function balloonDiameterHeightRatio(maxDiameterMm, heightMm) {
  const d = positiveNumber(maxDiameterMm, "Maksimum balon çapı");
  const h = positiveNumber(heightMm, "Balon yüksekliği");
  return positiveResult(d / h, "Balon çapı/yükseklik oranı");
}

export function balloonConicalEnvelopeSlantLengthM(maxDiameterMm, heightMm) {
  const d = positiveNumber(maxDiameterMm, "Maksimum balon çapı") / 1000;
  const h = positiveNumber(heightMm, "Balon yüksekliği") / 1000;
  return positiveResult(Math.hypot(h, d / 2), "Konik zarf eğik uzunluğu");
}

export function balloonConicalEnvelopeLateralAreaM2(maxDiameterMm, heightMm) {
  const r = positiveNumber(maxDiameterMm, "Maksimum balon çapı") / 2000;
  const area = Math.PI * r * balloonConicalEnvelopeSlantLengthM(maxDiameterMm, heightMm);
  return positiveResult(area, "Konik zarf yan alanı");
}

export function balloonConicalEnvelopeVolumeM3(maxDiameterMm, heightMm) {
  const r = positiveNumber(maxDiameterMm, "Maksimum balon çapı") / 2000;
  const h = positiveNumber(heightMm, "Balon yüksekliği") / 1000;
  return positiveResult(Math.PI * r * r * h / 3, "Konik zarf hacmi");
}

export function balloonMaximumDiameterCircumferenceM(maxDiameterMm) {
  return positiveResult(
    Math.PI * positiveNumber(maxDiameterMm, "Maksimum balon çapı") / 1000,
    "Maksimum çap çevresi"
  );
}

export function balloonBoundaryPeripheralSpeedMPerMin(maxDiameterMm, spindleRpm) {
  return positiveResult(
    balloonMaximumDiameterCircumferenceM(maxDiameterMm) * positiveNumber(spindleRpm, "İğ devri"),
    "Balon sınır çevresel hızı"
  );
}
