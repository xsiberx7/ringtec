import { validateQualityInputs } from "./quality-validation.js";
import { parseMeasurementSeriesText, summarizeMeasurementSeries } from "../core/quality-indicator-calculations.js";

const nf = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 4 });
const fmt = value => nf.format(value);
const readNumber = value => { const s=String(value??"").trim().replace(",", "."); if(!s) throw new Error("Bütün ölçüm alanları doldurulmalıdır."); const n=Number(s); if(!Number.isFinite(n)) throw new Error("Ölçüm alanlarında geçerli sayılar kullanın."); return n; };

export function renderQualityIndicatorsScreen(engine, app) {
  app.innerHTML = `
<section class="panel">
  <div class="panel-heading"><div><p class="eyebrow">RIETER RING · ÖLÇÜM HESAPLAMALARI</p><h2>İplik kalite ölçüm göstergeleri</h2></div><span class="pill">Ölçüm girdisi</span></div>
  <p class="intro">Laboratuvar veya manuel ölçüm sonuçlarından numara/büküm sapmasını, CV%, ölçüm aralığını ve bin iğ-saat başına kopuş oranını hesaplayın.</p>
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
      <label>Ölçülen minimum<input name="minValue" inputmode="decimal" placeholder="Serinin minimumu" required></label>
      <label>Ölçülen maksimum<input name="maxValue" inputmode="decimal" placeholder="Serinin maksimumu" required></label>
    </div><p class="hint">Ortalama, standart sapma, minimum ve maksimum aynı ölçüm serisine ve aynı birime ait olmalıdır. Aralık ve bağıl aralık CV% yerine geçmez.</p></fieldset>
    <fieldset><legend>3. Ham ölçüm serisi (isteğe bağlı)</legend>
      <label>Aynı birimde ölçüm değerleri — her satıra bir değer<textarea name="measurementSeries" rows="5" placeholder="Örn.\n19,8\n20,1\n20,0"></textarea></label>
      <p class="hint">En az iki pozitif ölçüm girin. Türkçe ondalık virgül desteklenir. Her satır tek ölçüm olmalıdır. Bu özet, aşağıdaki diğer hesaplama alanlarından bağımsız çalışır.</p>
      <button class="secondary-button" id="summarize-series" type="button">Ham ölçüm serisini özetle</button>
      <p id="series-error" class="error" role="alert" hidden></p>
      <section id="series-result" class="subpanel" aria-live="polite" hidden></section>
    </fieldset>
    <fieldset><legend>4. Kopuş ölçüm girdileri</legend><div class="grid">
      <label>Toplam ölçülen kopuş sayısı<input name="totalBreaks" inputmode="numeric" placeholder="Tam sayı" required></label>
      <label>Aktif iğ sayısı<input name="activeSpindleCount" inputmode="numeric" placeholder="Aktif iğ" required></label>
      <label>Ölçülen çalışma süresi (saat)<input name="runningHours" inputmode="decimal" placeholder="Saat" required></label>
    </div></fieldset>
    <button class="primary" type="submit">Ölçüm göstergelerini hesapla</button>
    <p id="quality-error" class="error" role="alert" hidden></p>
  </form>
  <section id="quality-result" class="results" aria-live="polite" hidden></section>
  <p class="disclaimer">Sonuçlar yalnızca girilen ölçüm verilerinin matematiksel değerlendirmesidir. Makine ayarlarından kalite tahmini yapılmaz. CV% için ortalama ve standart sapma aynı ölçüm setinden gelmelidir. Ölçüm aralığı ve bağıl aralık, CV% veya standart laboratuvar değerlendirmelerinin yerine geçmez. Kopuş oranı, girilen aktif iğ-saat üzerinden normalize edilir; bu ekran kayıt/kalite yönetim sistemi değildir.</p>
</section>`;
  const form = app.querySelector("#quality-form");
  const error = app.querySelector("#quality-error");
  const output = app.querySelector("#quality-result");
  const seriesButton = app.querySelector("#summarize-series");
  const seriesError = app.querySelector("#series-error");
  const seriesOutput = app.querySelector("#series-result");
  const seriesInput = form.elements.measurementSeries;
  seriesButton.addEventListener("click", () => {
    seriesError.hidden = true;
    seriesOutput.hidden = true;
    try {
      const values = parseMeasurementSeriesText(seriesInput.value);
      const series = summarizeMeasurementSeries(values);
      seriesOutput.innerHTML = `
        <h3>Ham ölçüm serisi özeti</h3>
        <div class="results-grid">
          <article class="metric"><span>Örnek sayısı</span><strong>${fmt(series.sampleCount)}</strong></article>
          <article class="metric"><span>Aritmetik ortalama</span><strong>${fmt(series.mean)}</strong></article>
          <article class="metric"><span>Örnek standart sapması (n−1)</span><strong>${fmt(series.sampleStandardDeviation)}</strong></article>
          <article class="metric"><span>CV%</span><strong>${fmt(series.coefficientOfVariationPercent)} %</strong></article>
          <article class="metric"><span>Minimum / maksimum</span><strong>${fmt(series.minValue)} / ${fmt(series.maxValue)}</strong></article>
          <article class="metric"><span>Ölçüm aralığı</span><strong>${fmt(series.range)}</strong></article>
        </div>
        <p class="hint">Bu özet yalnızca girilen satırları kullanır; kalite sınıflandırması veya kabul kararı üretmez.</p>`;
      seriesOutput.hidden = false;
    } catch (err) {
      seriesError.textContent = err instanceof Error ? err.message : "Ölçüm serisi özetlenemedi.";
      seriesError.hidden = false;
    }
  });
  form.addEventListener("submit", event => {
    event.preventDefault(); error.hidden = true; output.hidden = true;
    if (!form.checkValidity()) { form.reportValidity(); return; }
    try {
      const raw = Object.fromEntries(new FormData(form).entries());
      const values = Object.fromEntries(Object.entries(raw).filter(([key]) => key !== "measurementSeries").map(([key, value]) => [key, readNumber(value)]));
      validateQualityInputs(values);
      const run = (id, input) => engine.run(id, input).value;
      const countDeviation = run("ring.quality.count-deviation-percent", { targetTex: values.targetTex, measuredTex: values.measuredTex });
      const twistDeviation = run("ring.quality.twist-deviation-percent", { targetTpm: values.targetTpm, measuredTpm: values.measuredTpm });
      const cv = run("ring.quality.coefficient-of-variation", { meanValue: values.meanValue, standardDeviation: values.standardDeviation });
      const range = run("ring.quality.measurement-range", { minValue: values.minValue, maxValue: values.maxValue });
      const relativeRange = run("ring.quality.relative-range-percent", { minValue: values.minValue, maxValue: values.maxValue, meanValue: values.meanValue });
      const breakRate = run("ring.quality.end-break-rate", { totalBreaks: values.totalBreaks, activeSpindleCount: values.activeSpindleCount, runningHours: values.runningHours });
      output.innerHTML = `
        <div class="result-heading"><div><p class="eyebrow">HESAPLAMA SONUCU</p><h3>Ölçüm göstergeleri</h3></div><span class="pill">Ölçüm bazlı</span></div>
        <div class="results-grid">
          <article class="metric featured"><span>İplik numarası sapması</span><strong>${fmt(countDeviation)} %</strong><small>İşaret, ölçümün hedefin üstünde/altında olduğunu gösterir</small></article>
          <article class="metric"><span>Büküm sapması</span><strong>${fmt(twistDeviation)} %</strong></article>
          <article class="metric"><span>Değişim katsayısı</span><strong>${fmt(cv)} CV%</strong></article>
          <article class="metric"><span>Ölçüm aralığı</span><strong>${fmt(range)}</strong></article>
          <article class="metric"><span>Ortalama değere göre bağıl aralık</span><strong>${fmt(relativeRange)} %</strong></article>
          <article class="metric"><span>Bin iğ-saat başına kopuş</span><strong>${fmt(breakRate)}</strong></article>
        </div>
        </div>`;
      output.hidden = false;
    } catch (err) { error.textContent = err instanceof Error ? err.message : "Hesaplama yapılamadı."; error.hidden = false; }
  });
}
