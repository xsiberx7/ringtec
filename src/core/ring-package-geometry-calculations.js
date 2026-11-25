// Ideal annular-cylinder geometry for a measured ring cop/package envelope.
import { positiveNumber } from "./validators.js";

export function ringPackageAnnularVolumeM3({ outerDiameterMm, coreDiameterMm, usableWidthMm }) {
  const outer = positiveNumber(outerDiameterMm, "Dış paket çapı");
  const core = positiveNumber(coreDiameterMm, "Masura/çekirdek çapı");
  const width = positiveNumber(usableWidthMm, "Kullanılabilir paket genişliği");
  if (outer <= core) throw new Error("Dış paket çapı, çekirdek çapından büyük olmalıdır.");
  // Volume of a right circular annular cylinder; this is envelope geometry only.
  return Math.PI / 4 * (outer ** 2 - core ** 2) * width / 1_000_000_000;
}

export function ringPackageCapacityKg({ outerDiameterMm, coreDiameterMm, usableWidthMm, apparentBulkDensityKgM3 }) {
  const volumeM3 = ringPackageAnnularVolumeM3({ outerDiameterMm, coreDiameterMm, usableWidthMm });
  const density = positiveNumber(apparentBulkDensityKgM3, "Girilen görünür paket yoğunluğu");
  return { volumeM3, apparentBulkDensityKgM3: density, estimatedCapacityKg: volumeM3 * density };
}

export function ringPackageFillPercent({ outerDiameterMm, coreDiameterMm, usableWidthMm, apparentBulkDensityKgM3, measuredNetYarnMassKg }) {
  const mass = positiveNumber(measuredNetYarnMassKg, "Ölçülen net iplik kütlesi");
  const capacity = ringPackageCapacityKg({ outerDiameterMm, coreDiameterMm, usableWidthMm, apparentBulkDensityKgM3 });
  return { ...capacity, measuredNetYarnMassKg: mass, estimatedFillPercent: mass / capacity.estimatedCapacityKg * 100 };
}
