const nf = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 4 });
const fmt = value => nf.format(value);
import { positiveNumber } from "../core/validators.js";
import { calculateSpindleSpeedProfile } from "../core/spindle-speed-profile.js";
import { spindleSpeedProfileFields, renderSpindleSpeedProfileSummary } from "./spindle-speed-profile.js";

export function renderRingKinematicsScreen(engine, app) {
  app.innerHTML = `
<section class="panel">
  <div class="panel-heading"><div><p class="eyebrow">RIETER RING · BİLEZİK VE İĞ KİNEMATİĞİ</p><h2>Bilezik çevresi ve referans çevresel hız</h2></div><span class="pill">Geometrik hesap</span></div>
  <p class="intro">Ölçtüğünüz bilezik çapı ve makine iğ devrini girerek bilezik çevresini, iğ dönme frekansını, açısal hızı ve bilezik çapındaki teorik referans çevresel hızı hesaplayın.</p>
  <form id="ring-kinematics-form" novalidate>
    <fieldset><legend>Rieter RING makine değerleri</legend><div class="grid">
      <label>Bilezik nominal çapı (mm)<input name="ringDiameterMm" inputmode="decimal" placeholder="Ölçülen / dokümandaki çap" required></label>
      <label>İğ devri (dev/dak · RPM)<input name="spindleRpm" inputmode="decimal" placeholder="Girilen iğ devri" required></label>
    </div></fieldset>
    ${spindleSpeedProfileFields()}
    <button class="primary" type="submit">Bilezik ve iğ değerlerini hesapla</button>
    <p id="ring-kinematics-error" class="error" role="alert" hidden></p>
  </form>
  <section id="ring-kinematics-result" class="results" aria-live="polite" hidden></section>
  <p class="disclaimer">Referans çevresel hız, girilen bilezik çapı ile iğ devrinden elde edilen ideal geometrik kinematik değerdir. Gerçek kopça hızı değildir. Kopça kayması/gecikmesi, balon kuvvetleri, sürtünme, aşınma ve gerçek çalışma koşulları bu girdilerle belirlenemez. Bu hesap makine limiti veya ayar önerisi üretmez; bilezik çapı ve iğ devri kullanıcı tarafından girilmelidir.</p>
</section>`;
  const form = app.querySelector("#ring-kinematics-form");
  const error = app.querySelector("#ring-kinematics-error");
  const output = app.querySelector("#ring-kinematics-result");
  form.addEventListener("submit", event => {
    event.preventDefault();
    error.hidden = true;
    output.hidden = true;
    try {
      const raw = Object.fromEntries(new FormData(form).entries());
      const values = { ringDiameterMm: positiveNumber(raw.ringDiameterMm, "Bilezik çapı"), spindleRpm: positiveNumber(raw.spindleRpm, "İğ devri") };
      const enteredSpindleRpm = values.spindleRpm;
      const spindleProfile = calculateSpindleSpeedProfile(raw, enteredSpindleRpm);
      if (spindleProfile) values.spindleRpm = spindleProfile.averageSpindleRpm;
      const circumference = engine.run("ring.kinematics.circumference", { ringDiameterMm: values.ringDiameterMm }).value;
      const frequency = engine.run("ring.kinematics.spindle-frequency", { spindleRpm: values.spindleRpm }).value;
      const angularVelocity = engine.run("ring.kinematics.angular-velocity", { spindleRpm: values.spindleRpm }).value;
      const referenceSpeed = engine.run("ring.kinematics.reference-peripheral-speed", values).value;
      output.innerHTML = `
        <div class="result-heading"><div><p class="eyebrow">HESAPLAMA SONUCU</p><h3>Bilezik ve iğ kinematiği</h3></div><span class="pill">Teorik referans</span></div>
        ${renderSpindleSpeedProfileSummary(spindleProfile, fmt)}
        <div class="results-grid">
          <article class="metric featured"><span>Bilezik çapında referans çevresel hız</span><strong>${fmt(referenceSpeed)} m/s</strong><small>Gerçek kopça hızı değildir</small></article>
          <article class="metric"><span>Bilezik çevresi</span><strong>${fmt(circumference)} m</strong></article>
          <article class="metric"><span>İğ dönme frekansı</span><strong>${fmt(frequency)} Hz</strong></article>
          <article class="metric"><span>İğ açısal hızı</span><strong>${fmt(angularVelocity)} rad/s</strong></article>
          <article class="metric"><span>Girilen bilezik çapı</span><strong>${fmt(values.ringDiameterMm)} mm</strong></article>
          <article class="metric"><span>${spindleProfile ? "Çevrim eşdeğeri ortalama iğ devri" : "Girilen iğ devri"}</span><strong>${fmt(values.spindleRpm)} dev/dak</strong></article>
        </div>
        ${renderSpindleSpeedProfileSummary(spindleProfile, fmt)}
        <p class="hint">Formüller: C = πD · f = RPM/60 · ω = 2πf · vref = C × f</p>`;
      output.hidden = false;
    } catch (err) {
      error.textContent = err instanceof Error ? err.message : "Hesaplama yapılamadı.";
      error.hidden = false;
    }
  });
}
