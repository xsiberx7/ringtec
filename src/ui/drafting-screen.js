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
  <fieldset class="sub-panel"><legend>5. Hedef çekimden gerekli devirleri bul</legend>
    <p class="intro">Hedef toplam çekimi ve koparma çekimini belirleyin. Arka silindir devrini referans alarak orta ve ön silindir için teorik devirleri hesaplayın.</p>
    <form id="drafting-reverse-form" novalidate>
      <div class="grid">
        <label>Hedef toplam çekim (kat)<input name="targetTotalDraft" inputmode="decimal" placeholder="Örn. 20" required></label>
        <label>Hedef koparma çekimi (kat)<input name="targetBreakDraft" inputmode="decimal" placeholder="Örn. 1,3" required></label>
        <label>Ön silindir çapı (mm)<input name="frontRollerDiameterMm" inputmode="decimal" placeholder="Ölçülen çap" required></label>
        <label>Orta silindir çapı (mm)<input name="middleRollerDiameterMm" inputmode="decimal" placeholder="Ölçülen çap" required></label>
        <label>Arka silindir çapı (mm)<input name="backRollerDiameterMm" inputmode="decimal" placeholder="Ölçülen çap" required></label>
        <label>Referans arka silindir devri (dev/dak)<input name="backRollerRpm" inputmode="decimal" placeholder="Girilen / bilinen devir" required></label>
      </div>
      <button class="primary" type="submit">Gerekli silindir devirlerini hesapla</button>
      <p id="drafting-reverse-error" class="error" role="alert" hidden></p>
    </form>
    <section id="drafting-reverse-result" class="results" aria-live="polite" hidden></section>
  </fieldset>
  <p class="disclaimer">Koparma çekimi = orta/arka silindir çevresel hız oranı; ana çekim = ön/orta silindir çevresel hız oranı. Toplam çekim bu iki oranın çarpımına eşittir. Ters hesapta arka silindir devri referans alınır; orta ve ön devirler hedef oranlardan türetilir. Çap ve devirler kullanıcı tarafından girilir; makineye özgü ayar veya limit varsayılmaz. Hesaplar teoriktir; kayma, apron etkisi, deformasyon ve ölçüm belirsizliği dahil değildir. Makinenizin çekim düzeni üç silindir hızına bu şekilde karşılık gelmiyorsa bu bölgesel hesap uygulanmamalıdır.</p>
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
      const zoneInputs = {
        frontRollerDiameterMm: values.frontRollerDiameterMm, frontRollerRpm: values.frontRollerRpm,
        middleRollerDiameterMm: values.middleRollerDiameterMm, middleRollerRpm: values.middleRollerRpm,
        backRollerDiameterMm: values.backRollerDiameterMm, backRollerRpm: values.backRollerRpm
      };
      const breakDraft = engine.run("ring.draft.break-from-roller-speeds", zoneInputs).value;
      const mainDraft = engine.run("ring.draft.main-from-roller-speeds", zoneInputs).value;
      const totalDraft = engine.run("ring.draft.total-from-three-roller-speeds", zoneInputs).value;
      const frontSpeed = engine.run("ring.roller.surface-speed", { diameterMm: values.frontRollerDiameterMm, rpm: values.frontRollerRpm }).value;
      const middleSpeed = engine.run("ring.roller.surface-speed", { diameterMm: values.middleRollerDiameterMm, rpm: values.middleRollerRpm }).value;
      const backSpeed = engine.run("ring.roller.surface-speed", { diameterMm: values.backRollerDiameterMm, rpm: values.backRollerRpm }).value;
      const requiredInputTex = engine.run("ring.draft.required-input-tex", { outputTex: values.outputTex, targetDraft: totalDraft }).value;
      const difference = (totalDraft - linear) / linear * 100;
      const theoreticalOutputTex = values.inputTex / totalDraft;
      output.innerHTML = `
        <div class="result-heading"><div><p class="eyebrow">HESAPLAMA SONUCU</p><h3>Çekim ve silindir hızları</h3></div><span class="pill">Teorik sonuç</span></div>
        <div class="results-grid">
          <article class="metric featured"><span>Toplam çekim (silindir hızları)</span><strong>${fmt(totalDraft)} kat</strong></article>
          <article class="metric"><span>Koparma / break draft</span><strong>${fmt(breakDraft)} kat</strong></article>
          <article class="metric"><span>Ana / main draft</span><strong>${fmt(mainDraft)} kat</strong></article>
          <article class="metric"><span>Doğrusal yoğunluktan toplam çekim</span><strong>${fmt(linear)} kat</strong></article>
          <article class="metric"><span>Ön silindir çevresel hızı</span><strong>${fmt(frontSpeed)} m/dak</strong></article>
          <article class="metric"><span>Orta silindir çevresel hızı</span><strong>${fmt(middleSpeed)} m/dak</strong></article>
          <article class="metric"><span>Arka silindir çevresel hızı</span><strong>${fmt(backSpeed)} m/dak</strong></article>
          <article class="metric"><span>Silindir çekimine göre teorik çıkış tex</span><strong>${fmt(theoreticalOutputTex)} tex</strong></article>
          <article class="metric"><span>Hedef çıkış tex için gereken giriş</span><strong>${fmt(requiredInputTex)} tex</strong></article>
          <article class="metric"><span>Silindir ve tex toplam çekim farkı</span><strong>${fmt(difference)} %</strong></article>
        </div>
        <p class="hint">Kontrol: koparma çekimi × ana çekim = ${fmt(breakDraft * mainDraft)} kat. Hesaplanan toplam çekim = ${fmt(totalDraft)} kat.</p>`;
      output.hidden = false;
    } catch (err) {
      error.textContent = err instanceof Error ? err.message : "Hesaplama yapılamadı.";
      error.hidden = false;
    }
  });

  const reverseForm = app.querySelector("#drafting-reverse-form");
  const reverseError = app.querySelector("#drafting-reverse-error");
  const reverseOutput = app.querySelector("#drafting-reverse-result");
  reverseForm.addEventListener("submit", event => {
    event.preventDefault();
    reverseError.hidden = true;
    reverseOutput.hidden = true;
    try {
      const raw = Object.fromEntries(new FormData(reverseForm).entries());
      const inputs = Object.fromEntries(Object.entries(raw).map(([key, value]) => [key, readNumber(value)]));
      const middleRpm = engine.run("ring.draft.reverse-middle-rpm", inputs).value;
      const frontRpm = engine.run("ring.draft.reverse-front-rpm", inputs).value;
      const mainDraft = engine.run("ring.draft.reverse-main-ratio", inputs).value;
      const backSpeed = engine.run("ring.roller.surface-speed", { diameterMm: inputs.backRollerDiameterMm, rpm: inputs.backRollerRpm }).value;
      const middleSpeed = engine.run("ring.roller.surface-speed", { diameterMm: inputs.middleRollerDiameterMm, rpm: middleRpm }).value;
      const frontSpeed = engine.run("ring.roller.surface-speed", { diameterMm: inputs.frontRollerDiameterMm, rpm: frontRpm }).value;
      reverseOutput.innerHTML = `
        <div class="result-heading"><div><p class="eyebrow">TERS HESAPLAMA SONUCU</p><h3>Gerekli silindir devirleri</h3></div><span class="pill">Teorik sonuç</span></div>
        <div class="results-grid">
          <article class="metric featured"><span>Gerekli ön silindir devri</span><strong>${fmt(frontRpm)} dev/dak</strong></article>
          <article class="metric"><span>Gerekli orta silindir devri</span><strong>${fmt(middleRpm)} dev/dak</strong></article>
          <article class="metric"><span>Referans arka silindir devri</span><strong>${fmt(inputs.backRollerRpm)} dev/dak</strong></article>
          <article class="metric"><span>Hedef koparma çekimi</span><strong>${fmt(inputs.targetBreakDraft)} kat</strong></article>
          <article class="metric"><span>Hesaplanan ana çekim</span><strong>${fmt(mainDraft)} kat</strong></article>
          <article class="metric"><span>Hedef toplam çekim</span><strong>${fmt(inputs.targetTotalDraft)} kat</strong></article>
          <article class="metric"><span>Arka silindir çevresel hızı</span><strong>${fmt(backSpeed)} m/dak</strong></article>
          <article class="metric"><span>Orta silindir çevresel hızı</span><strong>${fmt(middleSpeed)} m/dak</strong></article>
          <article class="metric"><span>Ön silindir çevresel hızı</span><strong>${fmt(frontSpeed)} m/dak</strong></article>
        </div>
        <p class="hint">Kontrol: ${fmt(inputs.targetBreakDraft)} × ${fmt(mainDraft)} = ${fmt(inputs.targetBreakDraft * mainDraft)} kat toplam çekim.</p>`;
      reverseOutput.hidden = false;
    } catch (err) {
      reverseError.textContent = err instanceof Error ? err.message : "Ters hesaplama yapılamadı.";
      reverseError.hidden = false;
    }
  });
}
