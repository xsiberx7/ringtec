const fmt = value => new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 3 }).format(value);
const number = value => Number(String(value).trim().replace(",", "."));

export function renderRingCopTargetScreen(engine, app) {
  app.innerHTML = `
<section class="panel">
  <div class="panel-heading"><div><p class="eyebrow">RIETER RING · KOPS HEDEF PLANI</p><h2>Net kops ağırlığı ve hedef kops adedi</h2></div><span class="pill">Net kütle hesabı</span></div>
  <p class="intro">Brüt kops ağırlığından boş masura darasını çıkarın. Hedef net iplik kütlesi için gereken tam kops adedini veya iki farklı kops ağırlığının hedefe etkisini hesaplayın.</p>
  <form id="ring-cop-target-form" novalidate>
    <fieldset><legend>Tek kops hedef hesabı</legend><div class="grid">
      <label>Dolu kops brüt ağırlığı (g)<input name="grossBobbinGrams" inputmode="decimal" placeholder="Kops + masura" required></label>
      <label>Boş masura darası (g)<input name="cardboardTubeTareGrams" inputmode="decimal" placeholder="Boş masura" required></label>
      <label>Hedef net iplik kütlesi (kg)<input name="targetNetKg" inputmode="decimal" placeholder="Hedef kg" required></label>
    </div></fieldset>
    <button class="primary" type="submit">Kops hedefini hesapla</button><p id="ring-cop-target-error" class="error" role="alert" hidden></p>
  </form>
  <section id="ring-cop-target-result" class="results" aria-live="polite" hidden></section>
  <hr>
  <form id="ring-cop-compare-form" novalidate>
    <fieldset><legend>İki farklı kops ağırlığını karşılaştır</legend>
      <label>Ortak hedef net iplik kütlesi (kg)<input name="targetNetKg" inputmode="decimal" placeholder="Hedef kg" required></label>
      <div class="grid"><div><h3>Senaryo A</h3>
        <label>Dolu kops brüt ağırlığı (g)<input name="grossA" inputmode="decimal" placeholder="Kops + masura" required></label>
        <label>Boş masura darası (g)<input name="tareA" inputmode="decimal" placeholder="Boş masura" required></label>
      </div><div><h3>Senaryo B</h3>
        <label>Dolu kops brüt ağırlığı (g)<input name="grossB" inputmode="decimal" placeholder="Kops + masura" required></label>
        <label>Boş masura darası (g)<input name="tareB" inputmode="decimal" placeholder="Boş masura" required></label>
      </div></div>
    </fieldset>
    <button class="primary" type="submit">A / B senaryolarını karşılaştır</button><p id="ring-cop-compare-error" class="error" role="alert" hidden></p>
  </form>
  <section id="ring-cop-compare-result" class="results" aria-live="polite" hidden></section>
  <p class="disclaimer">Formüller: net kops gramı = brüt kops gramı − boş masura darası; gereken kops = yukarı yuvarla(hedef net kg × 1000 / net kops gramı); planlanan net kg = tam kops adedi × net kops gramı / 1000. Bütün değişkenler kullanıcı tarafından girilir. Her senaryoda kopsların aynı net ağırlıkta olduğu varsayılır. Karşılaştırma yalnızca kütle/adet hesabıdır; üretim, fire, nem, makine performansı veya stok takibi değildir.</p>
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
  const compareForm = app.querySelector("#ring-cop-compare-form");
  const compareError = app.querySelector("#ring-cop-compare-error");
  const compareOutput = app.querySelector("#ring-cop-compare-result");
  compareForm.addEventListener("submit", event => {
    event.preventDefault(); compareError.hidden = true; compareOutput.hidden = true;
    try {
      const raw = Object.fromEntries(new FormData(compareForm).entries());
      const targetNetKg = number(raw.targetNetKg);
      const netA = engine.run("ring.package.net-cop-weight", { grossBobbinGrams: number(raw.grossA), cardboardTubeTareGrams: number(raw.tareA) }).value;
      const netB = engine.run("ring.package.net-cop-weight", { grossBobbinGrams: number(raw.grossB), cardboardTubeTareGrams: number(raw.tareB) }).value;
      const countA = engine.run("ring.package.required-cop-count", { targetNetKg, netCopGrams: netA }).value;
      const countB = engine.run("ring.package.required-cop-count", { targetNetKg, netCopGrams: netB }).value;
      const plannedA = engine.run("ring.package.planned-net-mass", { copCount: countA, netCopGrams: netA }).value;
      const plannedB = engine.run("ring.package.planned-net-mass", { copCount: countB, netCopGrams: netB }).value;
      const countDifference = engine.run("ring.package.compare-target-cop-counts", { targetNetKg, netCopGramsA: netA, netCopGramsB: netB }).value;
      compareOutput.innerHTML = `<div class="results-grid">
        <article class="metric"><span>A · net kops</span><strong>${fmt(netA)} g</strong></article>
        <article class="metric"><span>A · gereken adet</span><strong>${fmt(countA)}</strong></article>
        <article class="metric"><span>A · planlanan net</span><strong>${fmt(plannedA)} kg</strong></article>
        <article class="metric"><span>A · hedef fazlası</span><strong>${fmt(plannedA - targetNetKg)} kg</strong></article>
        <article class="metric"><span>B · net kops</span><strong>${fmt(netB)} g</strong></article>
        <article class="metric"><span>B · gereken adet</span><strong>${fmt(countB)}</strong></article>
        <article class="metric"><span>B · planlanan net</span><strong>${fmt(plannedB)} kg</strong></article>
        <article class="metric"><span>B · hedef fazlası</span><strong>${fmt(plannedB - targetNetKg)} kg</strong></article>
        <article class="metric featured"><span>Kops adedi farkı (A − B)</span><strong>${fmt(countDifference)} adet</strong></article>
      </div><p>${countDifference > 0 ? "A senaryosu hedef için daha fazla kops gerektirir." : countDifference < 0 ? "B senaryosu hedef için daha fazla kops gerektirir." : "İki senaryoda gereken kops adedi aynıdır."}</p>`;
      compareOutput.hidden = false;
    } catch (err) { compareError.textContent = err instanceof Error ? err.message : "Karşılaştırma yapılamadı."; compareError.hidden = false; }
  });
}
