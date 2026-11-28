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
  const startSpindleRpm = number(raw.startSpindleRpm, "Başlangıç devri", { allowZero: false });
  const targetSpindleRpm = number(operatingSpindleRpm, "Hedef çalışma devri", { allowZero: false });
  const accelerationMinutes = number(raw.accelerationMinutes, "Hızlanma süresi");
  const normalRunMinutes = number(raw.normalRunMinutes, "Normal çalışma süresi", { allowZero: false });
  const decelerationMinutes = number(raw.decelerationMinutes, "Yavaşlama süresi");
  const doffingSpindleRpm = number(raw.doffingSpindleRpm, "Takım alma devri");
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

export function spindleSpeedProfileFields() {
  return `<fieldset class="subpanel"><legend>İsteğe bağlı dinamik makine devir profili</legend>
    <p class="hint">Boş bırakırsanız sabit iğ devri kullanılır. Profil girilirse hızlanma, normal çalışma, yavaşlama ve takım alma aşamaları bir tekrarlı senaryo olarak hesaplanır.</p>
    <div class="grid">
      <label>Başlangıç devri (RPM)<input name="startSpindleRpm" inputmode="decimal" placeholder="Düşük başlangıç devri"></label>
      <label>Hızlanma süresi (dak)<input name="accelerationMinutes" inputmode="decimal" placeholder="Başlangıçtan hedef devre"></label>
      <label>Normal çalışma süresi (dak)<input name="normalRunMinutes" inputmode="decimal" placeholder="Hedef devirde süre"></label>
      <label>Yavaşlama süresi (dak)<input name="decelerationMinutes" inputmode="decimal" placeholder="Hedef devirden takım alma devrine"></label>
      <label>Takım alma devri (RPM)<input name="doffingSpindleRpm" inputmode="decimal" placeholder="Makine duruyorsa 0"></label>
      <label>Takım alma süresi (dak)<input name="doffingMinutes" inputmode="decimal" placeholder="Takım alma aşaması"></label>
    </div>
    <p class="hint">Geçişlerde doğrusal devir değişimi varsayılır. Süreler kullanıcı tarafından girilir; makineye özgü hız veya süre önerilmez.</p>
  </fieldset>`;
}

export function renderSpindleSpeedProfileSummary(profile, format = value => String(value)) {
  if (!profile) return "";
  return `<div class="trace-list"><h4>Dinamik devir profili sonucu</h4>
    <div class="trace-step"><strong>Profil süresi</strong><span>${format(profile.totalMinutes)} dakika</span></div>
    <div class="trace-step"><strong>Çevrim başına iğ devri</strong><span>${format(profile.totalRevolutionsPerSpindle)} devir/iğ</span></div>
    <div class="trace-step"><strong>Çevrim eşdeğeri ortalama devir</strong><span>${format(profile.averageSpindleRpm)} RPM</span></div>
    <div class="trace-step"><strong>Takım alma aşamasındaki devir</strong><span>${format(profile.doffingSpindleRpm)} RPM · ${format(profile.doffingMinutes)} dakika</span></div>
    <p class="hint">Sonuç, girilen devir profilinin her çevrimde tekrarlandığı varsayımıyla eşdeğer ortalama devirdir. Gerçek makine kontrolü veya ölçülmüş üretim verisi değildir.</p>
  </div>`;
}
