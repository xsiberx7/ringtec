const nf = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 4 });
const fmt = value => nf.format(value);
const readNumber = value => Number(String(value).trim().replace(",", "."));

export function renderDraftingScreen(engine, app) {
  app.innerHTML = `
<section class="panel">
  <div class="panel-heading"><div><p class="eyebrow">RIETER RING · ÇEKİM HESAPLAMALARI</p><h2>Fitil çekimi ve silindir hızları</h2></div><span class="pill">Teorik kinematik</span></div>
  <p class="intro">Fitil ve çıkış ipliği doğrusal yoğunluklarından toplam çekimi; girilen silindir çapı ve devirlerinden çevresel hızları ve silindir çekimini hesaplayın.</p>
  <form id="drafting-form" novalidate>
    <fieldset><legend>1. İplik doğrusal yoğunlukları</legend><div class="grid">
      <label>Giriş fitil doğrusal yoğunluğu (tex)<input name="inputTex" inputmode="decimal" placeholder="Fitil tex" required></label>
      <label>Çıkış ipliği / kılıf bileşeni (tex)<input name="outputTex" inputmode="decimal" placeholder="Çıkış tex" required></label>
    </div></fieldset>
    <fieldset><legend>2. Ön silindir değerleri</legend><div class="grid">
      <label>Ön silindir çapı (mm)<input name="frontRollerDiameterMm" inputmode="decimal" placeholder="Ölçülen çap" required></label>
      <label>Ön silindir devri (dev/dak)<input name="frontRollerRpm" inputmode="decimal" placeholder="RPM" required></label>
    </div></fieldset>
    <fieldset><legend>3. Arka silindir değerleri</legend><div class="grid">
      <label>Arka silindir çapı (mm)<input name="backRollerDiameterMm" inputmode="decimal" placeholder="Ölçülen çap" required></label>
      <label>Arka silindir devri (dev/dak)<input name="backRollerRpm" inputmode="decimal" placeholder="RPM" required></label>
    </div></fieldset>
    <button class="primary" type="submit">Çekim ve hızları hesapla</button>
    <p id="drafting-error" class="error" role="alert" hidden></p>
  </form>
  <section id="drafting-result" class="results" aria-live="polite" hidden></section>
  <p class="disclaimer">Çap ve devirler kullanıcı tarafından girilir; makineye özgü silindir düzeni veya ayar varsayılmaz. Çevresel hız hesabı teoriktir; kayma, apron etkisi, deformasyon ve ölçüm belirsizliği dahil değildir. Silindir çekimi ile tex çekimi arasındaki fark tek başına arıza veya ayar önerisi değildir. Rieter modeline özgü apron, break draft, silindir aralığı ve limitler doğrulanmış teknik doküman olmadan hesaplanmaz.</p>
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
      const roller = engine.run("ring.draft.from-roller-speeds", {
        frontRollerDiameterMm: values.frontRollerDiameterMm, frontRollerRpm: values.frontRollerRpm,
        backRollerDiameterMm: values.backRollerDiameterMm, backRollerRpm: values.backRollerRpm
      }).value;
      const frontSpeed = engine.run("ring.roller.surface-speed", { diameterMm: values.frontRollerDiameterMm, rpm: values.frontRollerRpm }).value;
      const backSpeed = engine.run("ring.roller.surface-speed", { diameterMm: values.backRollerDiameterMm, rpm: values.backRollerRpm }).value;
      const difference = engine.run("ring.draft.roller-vs-linear-density-difference", values).value;
      const requiredInputTex = engine.run("ring.draft.required-input-tex", { outputTex: values.outputTex, targetDraft: roller }).value;
      output.innerHTML = `
        <div class="result-heading"><div><p class="eyebrow">HESAPLAMA SONUCU</p><h3>Çekim ve silindir hızları</h3></div><span class="pill">Teorik sonuç</span></div>
        <div class="results-grid">
          <article class="metric featured"><span>Doğrusal yoğunluktan toplam çekim</span><strong>${fmt(linear)} kat</strong></article>
          <article class="metric"><span>Ön silindir çevresel hızı</span><strong>${fmt(frontSpeed)} m/dak</strong></article>
          <article class="metric"><span>Arka silindir çevresel hızı</span><strong>${fmt(backSpeed)} m/dak</strong></article>
          <article class="metric"><span>Silindir hızlarından çekim</span><strong>${fmt(roller)} kat</strong></article>
          <article class="metric"><span>Silindir çekimine göre gereken giriş tex</span><strong>${fmt(requiredInputTex)} tex</strong></article>
          <article class="metric"><span>İki çekim hesabı arasındaki fark</span><strong>${fmt(difference)} %</strong></article>
        </div>`;
      output.hidden = false;
    } catch (err) {
      error.textContent = err instanceof Error ? err.message : "Hesaplama yapılamadı.";
      error.hidden = false;
    }
  });
}
