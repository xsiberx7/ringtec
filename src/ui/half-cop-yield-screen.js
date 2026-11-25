import { calculateHalfCopFillYield } from "./half-cop-yield-form.js";

const fmt = value => new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 3 }).format(value);

export function renderHalfCopYieldScreen(engine, app) {
  app.innerHTML = `
<section class="panel">
  <div class="panel-heading"><div><p class="eyebrow">RIETER RING · KOPS HESABI</p><h2>Yarım kopslar dolana kadar çıkacak iplik</h2></div><span class="pill">İlave net iplik</span></div>
  <p class="intro">Yarım kopsların, girilen tam kops net ağırlığına ulaşması için gereken ilave iplik miktarını hesaplar.</p>
  <form id="half-cop-yield-form" novalidate>
    <fieldset><legend>Hesaplama girişleri</legend><div class="grid">
      <label>Yarım kops bulunan aktif iğ sayısı<input name="spindleCount" type="number" min="1" step="1" placeholder="Yarım kops bulunan aktif iğ sayısı" required></label>
      <label>Tam kops net iplik ağırlığı (g)<input name="fullCopNetGrams" inputmode="decimal" placeholder="Tam kops gramı" required></label>
      <label>Mevcut yarım kops net iplik ağırlığı (g)<input name="currentCopNetGrams" inputmode="decimal" placeholder="Yarım kops gramı" required></label>
    </div></fieldset>
    <button class="primary" type="submit">İlave kilogramı hesapla</button>
    <p id="half-cop-yield-error" class="error" role="alert" hidden></p>
  </form>
  <section id="half-cop-yield-result" class="results" aria-live="polite" hidden></section>
  <p class="disclaimer">Formül: aktif iğ sayısı × (tam kops net gramı − mevcut yarım kops net gramı) / 1000. Her aktif iğde bir yarım kops bulunduğu ve yarım kopsların mevcut net ağırlıklarının eşit olduğu varsayılır. Değerler kullanıcı tarafından değiştirilebilir. Bu ekran yalnızca ilave kütleyi hesaplar; süre veya üretim hızı tahmini yapmaz.</p>
</section>`;
  const form = app.querySelector("#half-cop-yield-form");
  const error = app.querySelector("#half-cop-yield-error");
  const output = app.querySelector("#half-cop-yield-result");
  form.addEventListener("submit", event => {
    event.preventDefault(); error.hidden = true; output.hidden = true;
    try {
      const result = calculateHalfCopFillYield(engine, Object.fromEntries(new FormData(form).entries()));
      output.innerHTML = `<div class="result-heading"><div><p class="eyebrow">HESAPLAMA SONUCU</p><h3>Yarım kopslar dolana kadar gereken ilave iplik</h3></div></div>
      <div class="results-grid">
        <article class="metric featured"><span>Üretilecek ilave iplik</span><strong>${fmt(result.additionalYarnKg)} kg</strong></article>
        <article class="metric"><span>Her kops için ilave ağırlık</span><strong>${fmt(result.additionalGramsPerCop)} g</strong></article>
        <article class="metric"><span>Hesaba katılan aktif iğ</span><strong>${fmt(result.spindleCount)}</strong></article>
      </div>`;
      output.hidden = false;
    } catch (err) {
      error.textContent = err instanceof Error ? err.message : "Hesaplama yapılamadı.";
      error.hidden = false;
    }
  });
}
