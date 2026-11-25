// Typed definitions for measured RING cop envelope geometry; not a winding model.
import { ringPackageAnnularVolumeM3, ringPackageCapacityKg, ringPackageFillPercent } from "./ring-package-geometry-calculations.js";

const domain = "ring-spinning";
const version = "1.0.0";
const source = "Generic right-circular-cylinder geometry and user-entered apparent bulk density; no Rieter-specific winding or package-build equation is asserted.";
const assumptions = Object.freeze([
  "Outer diameter, core diameter and usable width are user-entered measured dimensions in millimetres.",
  "The package envelope is approximated as a right circular annular cylinder with constant usable width.",
  "Capacity requires an explicitly entered apparent packed-yarn bulk density in kg/m³; it is not a universal yarn-material density.",
  "Fill percentage compares measured net yarn mass with the capacity implied by the entered apparent bulk density; values above 100% flag inconsistent inputs or assumptions and are not clamped.",
  "The calculations do not infer winding angle, traverse, package build, yarn tension, winding length, machine limits or Rieter model-specific settings."
]);
const n = name => ({ name, type: "number", min: Number.MIN_VALUE });
const make = (id, label, inputs, outputUnit, formula, calculate) => ({ id, label, domain, version, source, assumptions, inputs, outputUnit, formula, calculate });

export function createRingPackageGeometryCalculationDefinitions() {
  const dimensions = [n("outerDiameterMm"), n("coreDiameterMm"), n("usableWidthMm")];
  return [
    make("ring.package.annular-envelope-volume", "Kops halka silindir zarf hacmi", dimensions, "m³", "V = π/4 × (Dış çap² − çekirdek çap²) × kullanılabilir genişlik; tüm mm ölçüleri m³'e dönüştürülür", ringPackageAnnularVolumeM3),
    make("ring.package.apparent-capacity", "Girilen görünür yoğunlukla tahmini paket kapasitesi", [...dimensions, n("apparentBulkDensityKgM3")], "kg", "Tahmini kapasite = halka silindir zarf hacmi (m³) × kullanıcı tarafından girilen görünür paket yoğunluğu (kg/m³)", input => ringPackageCapacityKg(input).estimatedCapacityKg),
    make("ring.package.measured-fill-percent", "Ölçülen net kütleye göre paket doluluk yüzdesi", [...dimensions, n("apparentBulkDensityKgM3"), n("measuredNetYarnMassKg")], "%", "Doluluk = ölçülen net iplik kütlesi / tahmini kapasite × 100", input => ringPackageFillPercent(input).estimatedFillPercent)
  ];
}
