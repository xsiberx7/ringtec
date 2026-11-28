import { calculateSpindleSpeedProfile } from "./spindle-speed-profile.js";

const readNumber = (value, label, { min = 0, exclusive = false } = {}) => {
  const parsed = Number(String(value ?? "").trim().replace(",", "."));
  if (!Number.isFinite(parsed) || (exclusive ? parsed <= min : parsed < min)) {
    throw new Error(label + (exclusive ? " sıfırdan büyük" : " sıfır veya pozitif") + " sonlu bir sayı olmalıdır.");
  }
  return parsed;
};

export function yarnCountToTex(value, unit) {
  const count = readNumber(value, "İplik numarası", { min: 0, exclusive: true });
  if (unit === "tex") return count;
  if (unit === "dtex") return count / 10;
  if (unit === "nm") return 1000 / count;
  if (unit === "ne") return 590.5 / count;
  throw new Error("İplik numarası birimi tex, dtex, Nm veya Ne olmalıdır.");
}

const frustumVolumeMm3 = (height, bottomDiameter, topDiameter) =>
  Math.PI * height / 12 * (bottomDiameter ** 2 + bottomDiameter * topDiameter + topDiameter ** 2);

function packageVolumeCm3(heightMm, tubeDiameterMm, taperDifferenceMm, radialBuildMm) {
  const bottom = tubeDiameterMm + 2 * radialBuildMm;
  const top = bottom + taperDifferenceMm;
  const outer = frustumVolumeMm3(heightMm, bottom, top);
  const core = Math.PI * heightMm / 4 * tubeDiameterMm ** 2;
  return Math.max(0, (outer - core) / 1000);
}

function solveRadialBuild(heightMm, tubeDiameterMm, taperDifferenceMm, yarnVolumeCm3) {
  let low = 0;
  let high = Math.max(1, Math.sqrt(yarnVolumeCm3 * 1000 / (Math.PI * heightMm)));
  while (packageVolumeCm3(heightMm, tubeDiameterMm, taperDifferenceMm, high) < yarnVolumeCm3) {
    high *= 2;
    if (!Number.isFinite(high) || high > 1e6) throw new Error("Girilen kütle ve geometri için çap çözülemedi.");
  }
  for (let i = 0; i < 90; i += 1) {
    const mid = (low + high) / 2;
    if (packageVolumeCm3(heightMm, tubeDiameterMm, taperDifferenceMm, mid) < yarnVolumeCm3) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
}

export function calculateKopsFillSimulation(raw) {
  const yarnTex = yarnCountToTex(raw.yarnCount, raw.yarnUnit);
  const twistTpm = readNumber(raw.twistTpm, "Büküm TPM", { exclusive: true });
  const operatingSpindleRpm = readNumber(raw.spindleRpm, "Çalışma iğ devri", { exclusive: true });
  const activeSpindleCount = readNumber(raw.activeSpindleCount, "Aktif iğ sayısı", { min: 1 });
  if (!Number.isInteger(activeSpindleCount)) throw new Error("Aktif iğ sayısı tam sayı olmalıdır.");
  const cycles = readNumber(raw.cycles, "Tekrarlanan çevrim sayısı", { min: 1 });
  if (!Number.isInteger(cycles)) throw new Error("Çevrim sayısı tam sayı olmalıdır.");

  const tubeDiameterMm = readNumber(raw.tubeDiameterMm, "Boş masura dış çapı", { exclusive: true });
  const windingHeightMm = readNumber(raw.windingHeightMm, "Sarım yüksekliği", { exclusive: true });
  const taperDifferenceMm = readNumber(raw.taperDifferenceMm, "Üst-alt çap farkı");
  const targetMeanDiameterMm = readNumber(raw.targetMeanDiameterMm, "Hedef ortalama kops çapı", { exclusive: true });
  const effectiveDensity = readNumber(raw.effectiveDensity, "Efektif paket yoğunluğu", { exclusive: true });
  const targetBottom = targetMeanDiameterMm - taperDifferenceMm / 2;
  const targetTop = targetMeanDiameterMm + taperDifferenceMm / 2;
  if (targetBottom <= tubeDiameterMm || targetTop <= tubeDiameterMm) {
    throw new Error("Hedef kops çapının iki ucu da masura dış çapından büyük olmalıdır.");
  }

  const profile = calculateSpindleSpeedProfile(raw, operatingSpindleRpm);
  if (!profile) throw new Error("Tam simülasyon için dinamik devir profilinin altı alanını da doldurun.");
  const activeRevolutionsPerSpindle =
    profile.accelerationRevolutions + profile.normalRevolutions + profile.decelerationRevolutions;
  if (activeRevolutionsPerSpindle <= 0) throw new Error("Sarım aşamalarında iğ devri toplamı sıfırdan büyük olmalıdır.");

  const yarnLengthPerCopM = activeRevolutionsPerSpindle * cycles / twistTpm;
  const yarnMassPerCopG = yarnTex * yarnLengthPerCopM / 1000;
  const yarnVolumePerCopCm3 = yarnMassPerCopG / effectiveDensity;
  const radialBuildMm = solveRadialBuild(windingHeightMm, tubeDiameterMm, taperDifferenceMm, yarnVolumePerCopCm3);
  const currentBottomDiameterMm = tubeDiameterMm + 2 * radialBuildMm;
  const currentTopDiameterMm = currentBottomDiameterMm + taperDifferenceMm;
  const currentMeanDiameterMm = (currentBottomDiameterMm + currentTopDiameterMm) / 2;
  const targetCapacityCm3 = packageVolumeCm3(
    windingHeightMm, tubeDiameterMm, taperDifferenceMm, (targetBottom - tubeDiameterMm) / 2
  );
  const fillPercent = yarnVolumePerCopCm3 / targetCapacityCm3 * 100;
  const totalCycleMinutes = profile.totalMinutes * cycles;
  const windingMinutes = (profile.accelerationMinutes + profile.normalRunMinutes + profile.decelerationMinutes) * cycles;
  const averageDeliveryMPerMin = activeRevolutionsPerSpindle /
    (profile.accelerationMinutes + profile.normalRunMinutes + profile.decelerationMinutes) / twistTpm;
  const totalMachineYarnKg = yarnMassPerCopG * activeSpindleCount / 1000;

  if (![yarnLengthPerCopM, yarnMassPerCopG, yarnVolumePerCopCm3, currentMeanDiameterMm, fillPercent, totalCycleMinutes].every(Number.isFinite)) {
    throw new Error("Simülasyon sonucu sayısal aralığın dışında.");
  }
  if (fillPercent > 100 + 1e-7) throw new Error("Girilen çevrim sayısı hedef kops kapasitesini aşıyor. Çevrim sayısını azaltın veya hedef çapı değiştirin.");

  return Object.freeze({
    yarnTex, twistTpm, operatingSpindleRpm, activeSpindleCount, cycles,
    tubeDiameterMm, windingHeightMm, taperDifferenceMm, targetMeanDiameterMm,
    effectiveDensity, profile, activeRevolutionsPerSpindle,
    yarnLengthPerCopM, yarnMassPerCopG, yarnVolumePerCopCm3,
    currentBottomDiameterMm, currentTopDiameterMm, currentMeanDiameterMm,
    targetCapacityCm3, fillPercent, radialBuildMm,
    totalCycleMinutes, windingMinutes, averageDeliveryMPerMin,
    totalMachineYarnKg, totalMachineYarnLengthM: yarnLengthPerCopM * activeSpindleCount
  });
}


/**
 * Calibrates effective yarn-package density from one measured, complete package.
 * Diameters and height are millimetres; net yarn mass is grams; density is g/cm³.
 */
export function calibrateEffectivePackageDensity(raw) {
  const tubeDiameterMm = readNumber(raw.tubeDiameterMm, "Boş masura dış çapı", { exclusive: true });
  const windingHeightMm = readNumber(raw.windingHeightMm, "Paket sarım yüksekliği", { exclusive: true });
  const bottomDiameterMm = readNumber(raw.bottomDiameterMm, "Ölçülen alt paket çapı", { exclusive: true });
  const topDiameterMm = readNumber(raw.topDiameterMm, "Ölçülen üst paket çapı", { exclusive: true });
  const netYarnMassG = readNumber(raw.netYarnMassG, "Ölçülen net iplik kütlesi", { exclusive: true });
  if (bottomDiameterMm <= tubeDiameterMm || topDiameterMm <= tubeDiameterMm) {
    throw new Error("Ölçülen alt ve üst paket çapları masura dış çapından büyük olmalıdır.");
  }
  const outerVolumeMm3 = frustumVolumeMm3(windingHeightMm, bottomDiameterMm, topDiameterMm);
  const tubeVolumeMm3 = Math.PI * windingHeightMm / 4 * tubeDiameterMm ** 2;
  const yarnVolumeCm3 = (outerVolumeMm3 - tubeVolumeMm3) / 1000;
  if (!Number.isFinite(yarnVolumeCm3) || yarnVolumeCm3 <= 0) {
    throw new Error("Ölçülen geometri pozitif bir iplik paket hacmi oluşturmalıdır.");
  }
  const effectiveDensity = netYarnMassG / yarnVolumeCm3;
  if (!Number.isFinite(effectiveDensity) || effectiveDensity <= 0) {
    throw new Error("Kalibre edilen efektif yoğunluk sonlu ve pozitif olmalıdır.");
  }
  return Object.freeze({
    tubeDiameterMm, windingHeightMm, bottomDiameterMm, topDiameterMm,
    netYarnMassG, yarnVolumeCm3, effectiveDensity,
    geometry: "MEASURED_TAPERED_FRUSTUM",
    note: "Tek bir ölçülmüş paketten hesaplanan ortalama efektif yoğunluk; farklı iplik, büküm, sarım ve sıkışma koşullarına otomatik genellenemez."
  });
}
