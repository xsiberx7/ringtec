const nf = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 4 });
const fmt = value => nf.format(value);
const readNumber = value => Number(String(value).trim().replace(",", "."));

export function renderTwistScreen(engine, app) {
  app.innerHTML = `
<section class="panel">
  <div class="panel-heading"><div><p class="eyebrow">RIETER RING · BÜKÜM HESAPLAMALARI</p><h2>Büküm ve büküm katsayısı</h2></div><span class="pill">Konvansiyon açık</span></div>
  <p class="intro">İplik tex, büküm TPM ve iğ devrini girerek TPI dönüşümünü, metrik/İngiliz büküm katsayılarını ve teorik çıkış hızını hesaplayın.</p>
  <form id="twist-form" novalidate>
    <fieldset><legend>Ring iplik değerleri</legend><div class="grid">
      <label>İplik doğrusal yoğunluğu (tex)<input name="yarnTex" inputmode="decimal" placeholder="İplik tex" required></label>
      <label>Büküm (tur/metre · TPM)<input name="twistTpm" inputmode="decimal" placeholder="TPM" required></label>
      <label>İğ devri (dev/dak · RPM)<input name="spindleRpm" inputmode="decimal" placeholder="RPM" required></label>
    </div></fieldset>
    <button class="primary" type="submit">Büküm değerlerini hesapla</button>
    <p id="twist-error" class="error" role="alert" hidden></p>
  </form>
  <section id="twist-result" class="results" aria-live="polite" hidden></section>
  <p class="disclaimer">Metrik katsayı αm = TPM × √tex / 1000; İngiliz katsayı αe = TPI / √Ne olarak hesaplanır. Ne = 590,5 / tex ve TPI = TPM / 39,3701 dönüşüm kabulleri kullanılır. Katsayı sistemleri farklı konvansiyonlarla tanımlanabildiğinden sonuçlar kullanılan formül ve birimlerle birlikte değerlendirilmelidir. Bu değerler Rieter makine ayarı veya mukavemet garantisi değildir.</p>
</section>`;
  const form = app.querySelector("#twist-form");
  const error = app.querySelector("#twist-error");
  const output = app.querySelector("#twist-result");
  form.addEventListener("submit", event => {
    event.preventDefault();
    error.hidden = true;
    output.hidden = true;
    try {
      const raw = Object.fromEntries(new FormData(form).entries());
      const values = Object.fromEntries(Object.entries(raw).map(([key, value]) => [key, readNumber(value)]));
      const tpi = engine.run("ring.twist.tpm-to-tpi", { tpm: values.twistTpm }).value;
      const metricCoefficient = engine.run("ring.twist.coefficient.metric", { yarnTex: values.yarnTex, twistTpm: values.twistTpm }).value;
      const englishCoefficient = engine.run("ring.twist.coefficient.english", { yarnTex: values.yarnTex, twistTpm: values.twistTpm }).value;
      const delivery = engine.run("ring.delivery.from-twist", { spindleRpm: values.spindleRpm, twistTpm: values.twistTpm }).value;
      output.innerHTML = `
        <div class="result-heading"><div><p class="eyebrow">HESAPLAMA SONUCU</p><h3>Büküm teknik değerleri</h3></div><span class="pill">Teorik hesap</span></div>
        <div class="results-grid">
          <article class="metric featured"><span>Metrik büküm katsayısı (αm)</span><strong>${fmt(metricCoefficient)}</strong></article>
          <article class="metric"><span>İngiliz büküm katsayısı (αe)</span><strong>${fmt(englishCoefficient)}</strong></article>
          <article class="metric"><span>Büküm karşılığı</span><strong>${fmt(tpi)} TPI</strong></article>
          <article class="metric"><span>İğ devri ve TPM'den çıkış hızı</span><strong>${fmt(delivery)} m/dak</strong></article>
        </div>
        <p class="hint">Kullanılan katsayı formülleri: αm = TPM × √tex / 1000 · αe = TPI / √Ne</p>`;
      output.hidden = false;
    } catch (err) {
      error.textContent = err instanceof Error ? err.message : "Hesaplama yapılamadı.";
      error.hidden = false;
    }
  });
}
