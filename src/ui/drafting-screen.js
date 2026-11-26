const nf = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 4 });
const fmt = value => nf.format(value);
const readNumber = value => Number(String(value).trim().replace(",", "."));

export function renderDraftingScreen(engine, app) {
  app.innerHTML = `
<section class="panel">
  <div class="panel-heading"><div><p class="eyebrow">RIETER RING · ÇEKİM HESAPLAMALARI</p><h2>Fitil çekimi ve silindir hızları</h2></div><span class="pill">Teorik hesap</span></div>
  <p class="intro">Fitil ve çıkış ipliği doğrusal yoğunluklarından toplam çekimi; arka, orta ve ön silindir değerlerinden koparma, ana ve toplam çekimi hesaplayın.</p>
  <form id="drafting-form" novalidate>
    <fieldset><legend>1. İplik doğrusal yoğunlukları</legend><div class="grid">
      <label>Giriş fitil doğrusal yoğunluğu (tex)<input name="inputTex" inputmode="decimal" placeholder="Fitil tex" required></label>
      <label>Çıkış ipliği / kılıf bileşeni (tex)<input name="outputTex" inputmode="decimal" placeholder="Çıkış tex" required></label>
    </div></fieldset>
    <fieldset><legend>2. Ön silindir değerleri</legend><div class="grid">
      <label>Ön silindir çapı (mm)<input name="frontRollerDiameterMm" inputmode="decimal" placeholder="Ölçülen çap" required></label>
      <label>Ön silindir devri (dev/dak)<input name="frontRollerRpm" inputmode="decimal" placeholder="RPM" required></label>
    </div></fieldset>
    <fieldset><legend>3. Orta silindir değerleri</legend><div class="grid">
      <label>Orta silindir çapı (mm)<input name="middleRollerDiameterMm" inputmode="decimal" placeholder="Ölçülen çap" required></label>
      <label>Orta silindir devri (dev/dak)<input name="middleRollerRpm" inputmode="decimal" placeholder="RPM" required></label>
    </div></fieldset>
    <fieldset><legend>4. Arka silindir değerleri</legend><div class="grid">
      <label>Arka silindir çapı (mm)<input name="backRollerDiameterMm" inputmode="decimal" placeholder="Ölçülen çap" required></label>
      <label>Arka silindir devri (dev/dak)<input name="backRollerRpm" inputmode="decimal" placeholder="RPM" required></label>
    </div></fieldset>
    <button class="primary" type="submit">Çekim ve hızları hesapla</button>
    <p id="drafting-error" class="error" role="alert" hidden></p>
  </form>
  <section id="drafting-result" class="results" aria-live="polite" hidden></section>
  <p class="disclaimer">Koparma çekimi = orta/arka silindir çevresel hız oranı; ana çekim = ön/orta silindir çevresel hız oranı. Toplam çekim bu iki oranın çarpımına eşittir. Çap ve devirler kullanıcı tarafından girilir; makineye özgü ayar veya limit varsayılmaz. Hesaplar teoriktir; kayma, apron etkisi, deformasyon ve ölçüm belirsizliği dahil değildir. Makinenizin çekim düzeni üç silindir hızına bu şekilde karşılık gelmiyorsa bu bölgesel hesap uygulanmamalıdır.</p>
</section>`;
  const form = app.querySelector("#drafting-form");
  const error = app.querySelector("#drafting-error");
  const output = app.querySelector("#drafting-result");
  form.addEventListener("submit", event => {
    event.preventDefault();
    error.hidden = true;
    output.hidden = true;
    try {
      const raw = Object.fromEntries(new FormData(form).entries());
      const values = Object.fromEntries(Object.entries(raw).map(([key, value]) => [key, readNumber(value)]));
      const linear = engine.run("ring.draft.from-linear-density", { inputTex: values.inputTex, outputTex: values.outputTex }).value;
      const zones = engine.run("ring.draft.zone-break-main-total", {
        frontRollerDiameterMm: values.frontRollerDiameterMm, frontRollerRpm: values.frontRollerRpm,
        middleRollerDiameterMm: values.middleRollerDiameterMm, middleRollerRpm: values.middleRollerRpm,
        backRollerDiameterMm: values.backRollerDiameterMm, backRollerRpm: values.backRollerRpm
      }).value;
      const requiredInputTex = engine.run("ring.draft.required-input-tex", { outputTex: values.outputTex, targetDraft: zones.totalDraftRatio }).value;
      const difference = (zones.totalDraftRatio - linear) / linear * 100;
      const theoreticalOutputTex = values.inputTex / zones.totalDraftRatio;
      output.innerHTML = `
        <div class="result-heading"><div><p class="eyebrow">HESAPLAMA SONUCU</p><h3>Çekim ve silindir hızları</h3></div><span class="pill">Teorik sonuç</span></div>
        <div class="results-grid">
          <article class="metric featured"><span>Toplam çekim (silindir hızları)</span><strong>${fmt(zones.totalDraftRatio)} kat</strong></article>
          <article class="metric"><span>Koparma / break draft</span><strong>${fmt(zones.breakDraftRatio)} kat</strong></article>
          <article class="metric"><span>Ana / main draft</span><strong>${fmt(zones.mainDraftRatio)} kat</strong></article>
          <article class="metric"><span>Doğrusal yoğunluktan toplam çekim</span><strong>${fmt(linear)} kat</strong></article>
          <article class="metric"><span>Ön silindir çevresel hızı</span><strong>${fmt(zones.frontSurfaceSpeedMPerMin)} m/dak</strong></article>
          <article class="metric"><span>Orta silindir çevresel hızı</span><strong>${fmt(zones.middleSurfaceSpeedMPerMin)} m/dak</strong></article>
          <article class="metric"><span>Arka silindir çevresel hızı</span><strong>${fmt(zones.backSurfaceSpeedMPerMin)} m/dak</strong></article>
          <article class="metric"><span>Silindir çekimine göre teorik çıkış tex</span><strong>${fmt(theoreticalOutputTex)} tex</strong></article>
          <article class="metric"><span>Hedef çıkış tex için gereken giriş</span><strong>${fmt(requiredInputTex)} tex</strong></article>
          <article class="metric"><span>Silindir ve tex toplam çekim farkı</span><strong>${fmt(difference)} %</strong></article>
        </div>
        <p class="hint">Kontrol: koparma çekimi × ana çekim = ${fmt(zones.combinedDraftRatio)} kat. Hesaplanan toplam çekim = ${fmt(zones.totalDraftRatio)} kat.</p>`;
      output.hidden = false;
    } catch (err) {
      error.textContent = err instanceof Error ? err.message : "Hesaplama yapılamadı.";
      error.hidden = false;
    }
  });
}
