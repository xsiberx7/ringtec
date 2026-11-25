const fmt = value => new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 4 }).format(value);
const units = ["tex", "dtex", "Nm", "Ne"];

export function convertYarnCount(engine, { value, fromUnit, toUnit }) {
  const amount = Number(String(value ?? "").trim().replace(",", "."));
  if (!Number.isFinite(amount) || amount <= 0) throw new Error("İplik numarası sıfırdan büyük, geçerli bir sayı olmalıdır.");
  if (!units.includes(fromUnit) || !units.includes(toUnit)) throw new Error("Desteklenmeyen iplik numarası birimi.");
  const tex = engine.run("ring.count.to-tex", { value: amount, unit: fromUnit.toLowerCase() }).value;
  if (toUnit === "tex") return tex;
  const calculationId = { dtex: "ring.count.from-tex.dtex", Nm: "ring.count.from-tex.nm", Ne: "ring.count.from-tex.ne" }[toUnit];
  return engine.run(calculationId, { tex }).value;
}

export function renderYarnCountConversionScreen(engine, app) {
  app.innerHTML = `
<section class="panel">
  <div class="panel-heading"><div><p class="eyebrow">RIETER RING · İPLİK NUMARASI</p><h2>İplik numarası dönüşümü</h2></div><span class="pill">Ortak hesaplama motoru</span></div>
  <p class="intro">Ne, Nm, tex ve dtex sistemleri arasında iplik doğrusal yoğunluğunu dönüştürün. Dönüşüm, seçtiğiniz giriş ve hedef birimleriyle yapılır.</p>
  <form id="count-conversion-form" novalidate>
    <fieldset><legend>Dönüşüm değerleri</legend><div class="grid">
      <label>İplik numarası<input name="value" inputmode="decimal" placeholder="İplik numarasını girin" required></label>
      <label>Giriş birimi<select name="fromUnit"><option value="tex">tex</option><option value="dtex">dtex</option><option value="Nm">Nm</option><option value="Ne">Ne</option></select></label>
      <label>Hedef birim<select name="toUnit"><option value="Ne">Ne</option><option value="Nm">Nm</option><option value="tex">tex</option><option value="dtex">dtex</option></select></label>
    </div></fieldset>
    <button class="primary" type="submit">Numarayı dönüştür</button>
    <p id="count-conversion-error" class="error" role="alert" hidden></p>
  </form>
  <section id="count-conversion-result" class="results" aria-live="polite" hidden></section>
  <p class="disclaimer">Dönüşümde Ne için 590,5 sabiti kullanılır. Sonuç yalnızca doğrusal yoğunluk birim dönüşümüdür; iplik kalite, mukavemet veya makine ayarı tahmini değildir. Giriş ve hedef birimini her işlemde kontrol edin.</p>
</section>`;
  const form = app.querySelector("#count-conversion-form");
  const error = app.querySelector("#count-conversion-error");
  const output = app.querySelector("#count-conversion-result");
  form.addEventListener("submit", event => {
    event.preventDefault(); error.hidden = true; output.hidden = true;
    try {
      const values = Object.fromEntries(new FormData(form).entries());
      const result = convertYarnCount(engine, values);
      const input = Number(String(values.value).trim().replace(",", "."));
      output.innerHTML = `<div class="results-grid">
        <article class="metric"><span>Giriş değeri</span><strong>${fmt(input)} ${values.fromUnit}</strong></article>
        <article class="metric featured"><span>Dönüştürülmüş değer</span><strong>${fmt(result)} ${values.toUnit}</strong></article>
      </div>`;
      output.hidden = false;
    } catch (err) { error.textContent = err instanceof Error ? err.message : "Dönüşüm yapılamadı."; error.hidden = false; }
  });
}