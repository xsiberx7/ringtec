const nf = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 4 });
const fmt = value => nf.format(value);
const read = value => Number(String(value).trim().replace(",", "."));

export function renderRingPackageGeometryScreen(engine, app) {
  app.innerHTML = `
<section class="panel">
  <div class="panel-heading"><div><p class="eyebrow">RIETER RING · KOPS GEOMETRİSİ</p><h2>Kops zarf hacmi ve ölçülen doluluk</h2></div><span class="pill">Geometrik tahmin</span></div>
  <p class="intro">Kopsun ölçülen dış çapı, çekirdek çapı ve kullanılabilir genişliğinden halka silindir zarf hacmini hesaplayın. Paket kapasitesi ve doluluk için ayrıca kendi ölçümünüzden elde ettiğiniz görünür paket yoğunluğunu girin.</p>
  <form id="ring-package-geometry-form" novalidate>
    <fieldset><legend>Ölçülen kops boyutları</legend><div class="grid">
      <label>Dış paket çapı (mm)<input name="outerDiameterMm" inputmode="decimal" placeholder="Ölçülen dış çap" required></label>
      <label>Masura / çekirdek çapı (mm)<input name="coreDiameterMm" inputmode="decimal" placeholder="Ölçülen çekirdek çapı" required></label>
      <label>Kullanılabilir paket genişliği (mm)<input name="usableWidthMm" inputmode="decimal" placeholder="Ölçülen sarım genişliği" required></label>
    </div></fieldset>
    <fieldset><legend>Kapasite ve doluluk için ölçüm girdileri</legend><div class="grid">
      <label>Görünür paket yoğunluğu (kg/m³)<input name="apparentBulkDensityKgM3" inputmode="decimal" placeholder="Kendi ölçümünüzden" required></label>
      <label>Ölçülen net iplik kütlesi (kg)<input name="measuredNetYarnMassKg" inputmode="decimal" placeholder="Masura hariç net kütle" required></label>
    </div><p class="hint">Görünür paket yoğunluğu, iplik lif yoğunluğu değildir. Paket içindeki boşlukları da kapsayan, sizin ölçümünüzden türetilmiş değer olmalıdır.</p></fieldset>
    <button class="primary" type="submit">Kops geometrisini hesapla</button>
    <p id="ring-package-geometry-error" class="error" role="alert" hidden></p>
  </form>
  <section id="ring-package-geometry-result" class="results" aria-live="polite" hidden></section>
  <p class="disclaimer">Halka silindir hesabı yalnızca ölçülen dış/çekirdek çapı ve genişliğin oluşturduğu geometrik zarfı temsil eder. Görünür yoğunluk kullanıcı girdisidir; evrensel veya Rieter tarafından belirlenmiş sabit değildir. Sarım açısı, travers, katman yapısı, sarım uzunluğu, iplik gerilimi ve makineye özgü sarım davranışı hesaplanmaz. Doluluk %100'ü aşarsa girdileri ve yoğunluk varsayımını kontrol edin; sonuç otomatik sınırlandırılmaz.</p>
</section>`;
  const form = app.querySelector("#ring-package-geometry-form");
  const error = app.querySelector("#ring-package-geometry-error");
  const output = app.querySelector("#ring-package-geometry-result");
  form.addEventListener("submit", event => {
    event.preventDefault(); error.hidden = true; output.hidden = true;
    try {
      const values = Object.fromEntries(Object.entries(Object.fromEntries(new FormData(form).entries())).map(([key, value]) => [key, read(value)]));
      const dimensions = { outerDiameterMm: values.outerDiameterMm, coreDiameterMm: values.coreDiameterMm, usableWidthMm: values.usableWidthMm };
      const capacityInputs = { ...dimensions, apparentBulkDensityKgM3: values.apparentBulkDensityKgM3 };
      const fillInputs = { ...capacityInputs, measuredNetYarnMassKg: values.measuredNetYarnMassKg };
      const volume = engine.run("ring.package.annular-envelope-volume", dimensions).value;
      const capacity = engine.run("ring.package.apparent-capacity", capacityInputs).value;
      const fill = engine.run("ring.package.measured-fill-percent", fillInputs).value;
      output.innerHTML = `
        <div class="result-heading"><div><p class="eyebrow">HESAPLAMA SONUCU</p><h3>Kops geometrisi</h3></div><span class="pill">Ölçüm + geometri</span></div>
        <div class="results-grid">
          <article class="metric featured"><span>Ölçülen kütleye göre tahmini doluluk</span><strong>${fmt(fill)} %</strong><small>${fill > 100 ? "%100 üzerinde — ölçüm ve yoğunluk varsayımını kontrol edin" : "Girilen görünür yoğunluk varsayımına bağlı"}</small></article>
          <article class="metric"><span>Halka silindir zarf hacmi</span><strong>${fmt(volume)} m³</strong></article>
          <article class="metric"><span>Görünür yoğunlukla tahmini kapasite</span><strong>${fmt(capacity)} kg</strong></article>
          <article class="metric"><span>Ölçülen net iplik kütlesi</span><strong>${fmt(values.measuredNetYarnMassKg)} kg</strong></article>
        </div>
        <p class="hint">Formüller: V = π/4 × (Dış çap² − çekirdek çap²) × genişlik · Kapasite = V × görünür yoğunluk · Doluluk = net kütle / kapasite × 100</p>`;
      output.hidden = false;
    } catch (err) { error.textContent = err instanceof Error ? err.message : "Hesaplama yapılamadı."; error.hidden = false; }
  });
}
