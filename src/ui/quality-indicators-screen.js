const nf = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 4 });
const fmt = value => nf.format(value);
const readNumber = value => Number(String(value).trim().replace(",", "."));

export function renderQualityIndicatorsScreen(engine, app) {
  app.innerHTML = `
<section class="panel">
  <div class="panel-heading"><div><p class="eyebrow">RIETER RING · ÖLÇÜM HESAPLAMALARI</p><h2>İplik kalite ölçüm göstergeleri</h2></div><span class="pill">Ölçüm girdisi</span></div>
  <p class="intro">Laboratuvar veya manuel ölçüm sonuçlarını girerek iplik numarası/büküm sapmasını, CV% değerini ve bin iğ-saat başına kopuş oranını hesaplayın.</p>
  <form id="quality-form" novalidate>
    <fieldset><legend>1. İplik numarası ve büküm ölçümleri</legend><div class="grid">
      <label>Hedef iplik numarası (tex)<input name="targetTex" inputmode="decimal" placeholder="Hedef tex" required></label>
      <label>Ölçülen iplik numarası (tex)<input name="measuredTex" inputmode="decimal" placeholder="Laboratuvar tex" required></label>
      <label>Hedef büküm (TPM)<input name="targetTpm" inputmode="decimal" placeholder="Hedef TPM" required></label>
      <label>Ölçülen büküm (TPM)<input name="measuredTpm" inputmode="decimal" placeholder="Ölçülen TPM" required></label>
    </div></fieldset>
    <fieldset><legend>2. Ölçüm dağılımı</legend><div class="grid">
      <label>Ölçüm ortalaması<input name="meanValue" inputmode="decimal" placeholder="Pozitif ortalama" required></label>
      <label>Standart sapma<input name="standardDeviation" inputmode="decimal" placeholder="0 veya pozitif değer" required></label>
    </div><p class="hint">Ortalama ve standart sapma aynı ölçüm serisine ve aynı birime ait olmalıdır.</p></fieldset>
    <fieldset><legend>3. Kopuş ölçüm girdileri</legend><div class="grid">
      <label>Toplam ölçülen kopuş sayısı<input name="totalBreaks" inputmode="numeric" placeholder="Tam sayı" required></label>
      <label>Aktif iğ sayısı<input name="activeSpindleCount" inputmode="numeric" placeholder="Aktif iğ" required></label>
      <label>Ölçülen çalışma süresi (saat)<input name="runningHours" inputmode="decimal" placeholder="Saat" required></label>
    </div></fieldset>
    <button class="primary" type="submit">Ölçüm göstergelerini hesapla</button>
    <p id="quality-error" class="error" role="alert" hidden></p>
  </form>
  <section id="quality-result" class="results" aria-live="polite" hidden></section>
  <p class="disclaimer">Sonuçlar yalnızca girilen ölçüm verilerinin matematiksel değerlendirmesidir. Makine ayarlarından kalite tahmini yapılmaz. CV% için ortalama ve standart sapma aynı ölçüm setinden gelmelidir. Kopuş oranı, girilen aktif iğ-saat üzerinden normalize edilir; kopuş türleri veya duruş nedenleri sınıflandırılmaz. Bu ekran kayıt/kalite yönetim sistemi değildir.</p>
</section>`;
  const form = app.querySelector("#quality-form");
  const error = app.querySelector("#quality-error");
  const output = app.querySelector("#quality-result");
  form.addEventListener("submit", event => {
    event.preventDefault();
    error.hidden = true;
    output.hidden = true;
    try {
      const raw = Object.fromEntries(new FormData(form).entries());
      const values = Object.fromEntries(Object.entries(raw).map(([key, value]) => [key, readNumber(value)]));
      const countDeviation = engine.run("ring.quality.count-deviation-percent", { targetTex: values.targetTex, measuredTex: values.measuredTex }).value;
      const twistDeviation = engine.run("ring.quality.twist-deviation-percent", { targetTpm: values.targetTpm, measuredTpm: values.measuredTpm }).value;
      const cv = engine.run("ring.quality.coefficient-of-variation", { meanValue: values.meanValue, standardDeviation: values.standardDeviation }).value;
      const breakRate = engine.run("ring.quality.end-break-rate", { totalBreaks: values.totalBreaks, activeSpindleCount: values.activeSpindleCount, runningHours: values.runningHours }).value;
      output.innerHTML = `
        <div class="result-heading"><div><p class="eyebrow">HESAPLAMA SONUCU</p><h3>Ölçüm göstergeleri</h3></div><span class="pill">Ölçüm bazlı</span></div>
        <div class="results-grid">
          <article class="metric featured"><span>İplik numarası sapması</span><strong>${fmt(countDeviation)} %</strong><small>İşaret, ölçümün hedefin üstünde/altında olduğunu gösterir</small></article>
          <article class="metric"><span>Büküm sapması</span><strong>${fmt(twistDeviation)} %</strong></article>
          <article class="metric"><span>Değişim katsayısı</span><strong>${fmt(cv)} CV%</strong></article>
          <article class="metric"><span>Bin iğ-saat başına kopuş</span><strong>${fmt(breakRate)}</strong></article>
        </div>`;
      output.hidden = false;
    } catch (err) {
      error.textContent = err instanceof Error ? err.message : "Hesaplama yapılamadı.";
      error.hidden = false;
    }
  });
}
