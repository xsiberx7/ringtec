const number = (value, label, { min = 0, allowZero = true } = {}) => {
  const parsed = Number(String(value ?? "").trim().replace(",", "."));
  if (!Number.isFinite(parsed) || (allowZero ? parsed < min : parsed <= min)) {
    throw new Error(label + (allowZero ? " sıfır veya pozitif" : " sıfırdan büyük") + " sonlu bir sayı olmalıdır.");
  }
  return parsed;
};

const PROFILE_FIELDS = Object.freeze([
  "startSpindleRpm", "accelerationMinutes", "normalRunMinutes",
  "decelerationMinutes", "doffingSpindleRpm", "doffingMinutes"
]);

export function calculateSpindleSpeedProfile(raw, operatingSpindleRpm) {
  const supplied = PROFILE_FIELDS.filter(key => String(raw[key] ?? "").trim() !== "");
  if (!supplied.length) return null;
  if (supplied.length !== PROFILE_FIELDS.length) {
    throw new Error("Dinamik devir profili için başlangıç devri, hızlanma süresi, normal çalışma süresi, yavaşlama süresi, takım alma devri ve takım alma süresinin tamamını girin.");
  }
  const startSpindleRpm = number(raw.startSpindleRpm, "Başlangıç devri");
  const targetSpindleRpm = number(operatingSpindleRpm, "Hedef çalışma devri", { allowZero: false });
  if (startSpindleRpm > targetSpindleRpm) throw new Error("Başlangıç devri hedef çalışma devrini aşamaz.");
  const accelerationMinutes = number(raw.accelerationMinutes, "Hızlanma süresi");
  const normalRunMinutes = number(raw.normalRunMinutes, "Normal çalışma süresi", { allowZero: false });
  const decelerationMinutes = number(raw.decelerationMinutes, "Yavaşlama süresi");
  const doffingSpindleRpm = number(raw.doffingSpindleRpm, "Takım alma devri");
  if (doffingSpindleRpm > targetSpindleRpm) throw new Error("Takım alma devri hedef çalışma devrini aşamaz.");
  const doffingMinutes = number(raw.doffingMinutes, "Takım alma süresi");
  const totalMinutes = accelerationMinutes + normalRunMinutes + decelerationMinutes + doffingMinutes;
  if (!Number.isFinite(totalMinutes) || totalMinutes <= 0) throw new Error("Devir profili toplam süresi sıfırdan büyük olmalıdır.");
  const accelerationRevolutions = (startSpindleRpm + targetSpindleRpm) / 2 * accelerationMinutes;
  const normalRevolutions = targetSpindleRpm * normalRunMinutes;
  const decelerationRevolutions = (targetSpindleRpm + doffingSpindleRpm) / 2 * decelerationMinutes;
  const doffingRevolutions = doffingSpindleRpm * doffingMinutes;
  const totalRevolutionsPerSpindle = accelerationRevolutions + normalRevolutions + decelerationRevolutions + doffingRevolutions;
  const averageSpindleRpm = totalRevolutionsPerSpindle / totalMinutes;
  if (![totalRevolutionsPerSpindle, averageSpindleRpm].every(Number.isFinite)) throw new Error("Devir profili hesaplanabilir sayısal aralığın dışında.");
  return Object.freeze({
    startSpindleRpm, targetSpindleRpm, accelerationMinutes, normalRunMinutes,
    decelerationMinutes, doffingSpindleRpm, doffingMinutes, totalMinutes,
    accelerationRevolutions, normalRevolutions, decelerationRevolutions,
    doffingRevolutions, totalRevolutionsPerSpindle, averageSpindleRpm,
    scope: "USER_DEFINED_REPEATING_CYCLE"
  });
}
