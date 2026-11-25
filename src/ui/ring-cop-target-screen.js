const fmt = value => new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 3 }).format(value);
const number = value => Number(String(value).trim().replace(",", "."));

export function renderRingCopTargetScreen(engine, app) {
  app.innerHTML = `
<section class="panel">
  <div class="panel-heading"><div><p class="eyebrow">RIETER RING · KOPS HEDEF PLANI</p><h2>Net kops ağırlığı ve hedef kops adedi</h2></div><span class="pill">Net kütle hesabı</span></div>
  <p class="intro">Dolu kopsun brüt ağırlığından masura darasını çıkarın; ardından hedef net iplik kütlesi için gereken tam kops adedini hesaplayın.</p>
  <form id="ring-cop-target-form" novalidate>
    <fieldset><legend>1. Bir kopsun ağırlığı</legend><div class="grid">
      <label>Dolu kops brüt ağırlığı (g)<input name="grossBobbinGrams" inputmode="decimal" placeholder="Kops + masura" required></label>
      <label>Boş masura darası (g)<input name="cardboardTubeTareGrams" inputmode="decimal" placeholder="Boş masura" required></label>
      <label>Hedef net iplik kütlesi (kg)<input name="targetNetKg" inputmode="decimal" placeholder="Hedef kg" required></label>
    </div></fieldset>
    <button class="primary" type="submit">Kops hedefini hesapla</button><p id="ring-cop-target-error" class="error" role="alert" hidden></p>
  </form>
  <section id="ring-cop-target-result" class="results" aria-live="polite" hidden></section>
  <p class="disclaimer">Formüller: net kops gramı = brüt kops gramı − boş masura darası; gereken kops = yukarı yuvarla(hedef net kg × 1000 / net kops gramı); planlanan net kg = tam kops adedi × net kops gramı / 1000. Tüm değerler kullanıcı girişidir. Kopsların eşit net ağırlıkta olduğu varsayılır; paketler arası gramaj farkı, fire, nem ve üretim süresi tahmini yapılmaz.</p>
</section>`;
  const form = app.querySelector("#ring-cop-target-form");
  const error = app.querySelector("#ring-cop-target-error");
  const output = app.querySelector("#ring-cop-target-result");
  form.addEventListener("submit", event => {
    event.preventDefault(); error.hidden = true; output.hidden = true;
    try {
      const raw = Object.fromEntries(new FormData(form).entries());
      const massInputs = { grossBobbinGrams: number(raw.grossBobbinGrams), cardboardTubeTareGrams: number(raw.cardboardTubeTareGrams) };
      const targetNetKg = number(raw.targetNetKg);
      const netCopGrams = engine.run("ring.package.net-cop-weight", massInputs).value;
      const requiredCopCount = engine.run("ring.package.required-cop-count", { targetNetKg, netCopGrams }).value;
      const plannedNetKg = engine.run("ring.package.planned-net-mass", { copCount: requiredCopCount, netCopGrams }).value;
      output.innerHTML = `<div class="results-grid">
        <article class="metric"><span>Bir kops net iplik ağırlığı</span><strong>${fmt(netCopGrams)} g</strong></article>
        <article class="metric featured"><span>Hedef için gereken kops</span><strong>${fmt(requiredCopCount)} adet</strong></article>
        <article class="metric"><span>Planlanan toplam net iplik</span><strong>${fmt(plannedNetKg)} kg</strong></article>
        <article class="metric"><span>Hedef üzerindeki fark</span><strong>${fmt(plannedNetKg - targetNetKg)} kg</strong></article>
      </div>`;
      output.hidden = false;
    } catch (err) { error.textContent = err instanceof Error ? err.message : "Hesaplama yapılamadı."; error.hidden = false; }
  });
}
