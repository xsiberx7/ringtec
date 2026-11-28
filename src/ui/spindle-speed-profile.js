export function spindleSpeedProfileFields() {
  return `<fieldset class="subpanel"><legend>İsteğe bağlı dinamik makine devir profili</legend>
    <p class="hint">Boş bırakırsanız sabit iğ devri kullanılır. Profil girilirse hızlanma, normal çalışma, yavaşlama ve takım alma aşamaları bir tekrarlı senaryo olarak hesaplanır.</p>
    <div class="grid">
      <label>Başlangıç devri (RPM)<input name="startSpindleRpm" inputmode="decimal" placeholder="Düşük başlangıç devri"></label>
      <label>Hızlanma süresi (dak)<input name="accelerationMinutes" inputmode="decimal" placeholder="Başlangıçtan hedef devre"></label>
      <label>Normal çalışma süresi (dak)<input name="normalRunMinutes" inputmode="decimal" placeholder="Hedef devirde süre"></label>
      <label>Yavaşlama süresi (dak)<input name="decelerationMinutes" inputmode="decimal" placeholder="Hedef devreden takım alma devrine"></label>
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
