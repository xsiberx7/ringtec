// Ideal annular-cylinder geometry for a measured ring cop/package envelope.
import { positiveNumber } from "./validators.js";

const positiveResult = (value, name) => {
  if (!Number.isFinite(value) || value <= 0) throw new Error(name + " sonucu sonlu ve sıfırdan büyük olmalıdır.");
  return value;
};

export function ringPackageAnnularVolumeM3({ outerDiameterMm, coreDiameterMm, usableWidthMm }) {
  const outer = positiveNumber(outerDiameterMm, "Dış paket çapı");
  const core = positiveNumber(coreDiameterMm, "Masura/çekirdek çapı");
  const width = positiveNumber(usableWidthMm, "Kullanılabilir paket genişliği");
  if (outer <= core) throw new Error("Dış paket çapı, çekirdek çapından büyük olmalıdır.");
  // Convert dimensions first and factor the difference of squares to reduce
  // avoidable intermediate overflow. This remains envelope geometry only.
  const outerM = outer / 1000;
  const coreM = core / 1000;
  const widthM = width / 1000;
  const volumeM3 = Math.PI / 4 * (outerM - coreM) * (outerM + coreM) * widthM;
  return positiveResult(volumeM3, "Kops zarf hacmi");
}

export function ringPackageCapacityKg({ outerDiameterMm, coreDiameterMm, usableWidthMm, apparentBulkDensityKgM3 }) {
  const volumeM3 = ringPackageAnnularVolumeM3({ outerDiameterMm, coreDiameterMm, usableWidthMm });
  const density = positiveNumber(apparentBulkDensityKgM3, "Girilen görünür paket yoğunluğu");
  const estimatedCapacityKg = positiveResult(volumeM3 * density, "Tahmini paket kapasitesi");
  return { volumeM3, apparentBulkDensityKgM3: density, estimatedCapacityKg };
}

export function ringPackageFillPercent({ outerDiameterMm, coreDiameterMm, usableWidthMm, apparentBulkDensityKgM3, measuredNetYarnMassKg }) {
  const mass = positiveNumber(measuredNetYarnMassKg, "Ölçülen net iplik kütlesi");
  const capacity = ringPackageCapacityKg({ outerDiameterMm, coreDiameterMm, usableWidthMm, apparentBulkDensityKgM3 });
  const estimatedFillPercent = positiveResult(mass / capacity.estimatedCapacityKg * 100, "Tahmini doluluk yüzdesi");
  return { ...capacity, measuredNetYarnMassKg: mass, estimatedFillPercent };
}
