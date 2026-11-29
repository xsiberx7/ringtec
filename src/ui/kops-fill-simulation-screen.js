import { calculateKopsFillSimulation, calibrateEffectivePackageDensity } from "../core/kops-fill-simulation.js";
import { analyzeKopsMeasurementSeries } from "../core/kops-measurement-analysis.js";
import { interpolateSpindleCurve } from "./spindle-curve-editor-screen.js";

const nf = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 2 });
const fmt = value => nf.format(value);

export function renderKopsFillSimulationScreen(app, getSpindleCurve = () => null, onResult = () => {}) {
  app.innerHTML = `
    <section class="subpanel">
      <h3>Efektif paket yoğunluğu kalibrasyonu</h3>
      <p class="hint">Tamamlanmış ve ölçülmüş bir kopsun net iplik kütlesi ile alt/üst çap ve sarım yüksekliğinden ortalama efektif yoğunluğu hesaplayın.</p>
      <form id="kops-density-calibration-form" novalidate>
        <div class="grid">
          <label>Boş masura dış çapı (mm)<input name="tubeDiameterMm" inputmode="decimal" required></label>
          <label>Sarım yüksekliği (mm)<input name="windingHeightMm" inputmode="decimal" required></label>
          <label>Ölçülen alt paket çapı (mm)<input name="bottomDiameterMm" inputmode="decimal" required></label>
          <label>Ölçülen üst paket çapı (mm)<input name="topDiameterMm" inputmode="decimal" required></label>
          <label>Net iplik kütlesi (g)<input name="netYarnMassG" inputmode="decimal" required></label>
        </div>
        <button class="secondary" type="submit">Yoğunluğu ölçümden hesapla</button>
        <p id="kops-density-calibration-error" class="error" role="alert" hidden></p>
      </form>
      <section id="kops-density-calibration-result" class="results" aria-live="polite" hidden></section>
      <hr>
      <h3>Kops dolum simülasyonu</h3>
      <p class="hint">Konik paket geometrisi, iplik numarası, büküm, kullanıcı tanımlı devir çevrimi ve efektif paket yoğunluğuyla teorik dolum çapını hesaplar.</p>
      <form id="kops-fill-form" novalidate>
        <fieldset><legend>1. İplik ve ring girdileri</legend><div class="grid">
          <label>İplik numarası<input name="yarnCount" inputmode="decimal" placeholder="Örn. 20" required></label>
          <label>Numara birimi<select name="yarnUnit"><option value="ne">Ne</option><option value="nm">Nm</option><option value="tex">tex</option><option value="dtex">dtex</option></select></label>
          <label>Büküm (TPM)<input name="twistTpm" inputmode="decimal" placeholder="Kullanıcı değeri" required></label>
          <label>Normal çalışma iğ devri (RPM)<input name="spindleRpm" inputmode="decimal" placeholder="Kullanıcı değeri" required></label>
          <label>Aktif iğ sayısı<input name="activeSpindleCount" inputmode="numeric" placeholder="Tam sayı" required></label>
          <label>Tekrarlanan çevrim sayısı<input name="cycles" inputmode="numeric" value="1" required></label>
        </div></fieldset>
        <fieldset><legend>2. Masura ve konik paket geometrisi</legend><div class="grid">
          <label>Boş masura dış çapı (mm)<input name="tubeDiameterMm" inputmode="decimal" placeholder="Ölçülen değer" required></label>
          <label>Sarım yüksekliği (mm)<input name="windingHeightMm" inputmode="decimal" placeholder="Ölçülen değer" required></label>
          <label>Üst-alt kops çap farkı (mm)<input name="taperDifferenceMm" inputmode="decimal" value="0" required></label>
          <label>Hedef ortalama kops çapı (mm)<input name="targetMeanDiameterMm" inputmode="decimal" placeholder="Hedef çap" required></label>
          <label>Efektif paket yoğunluğu (g/cm³)<input name="effectiveDensity" inputmode="decimal" placeholder="Ölçümden kalibre edilen değer" required></label>
        </div>
        <p class="hint">Efektif paket yoğunluğu iplik lifinin malzeme yoğunluğu değildir. Net iplik kütlesi ve gerçek paket hacminden kalibre edilmelidir.</p></fieldset>
        <section class="notice" data-winding-curve-reference aria-live="polite">
          <strong>Kops sarım devir eğrisi bağlantısı</strong>
          <p class="hint" data-winding-curve-message>Eğri henüz oluşturulmadı veya bu modül için bağlantı kapalı. “Kops sarım devir eğrisi” ekranından eğriyi oluşturup Kops dolum simülasyonu bağlantısını açın.</p>
          <p class="hint">Bu referans, girilen sarım yüksekliğindeki devir yüzdesini gösterir. Zaman/katman ilerleme modeli doğrulanmadan dolum simülasyonunun devir çevrimine otomatik uygulanmaz.</p>
        </section>
        <fieldset><legend>3. Kullanıcı tanımlı devir çevrimi</legend><div class="grid">
          <label>Başlangıç iğ devri (RPM)<input name="startSpindleRpm" inputmode="decimal" placeholder="Girdi" required></label>
          <label>Hızlanma süresi (dakika)<input name="accelerationMinutes" inputmode="decimal" placeholder="Girdi" required></label>
          <label>Normal çalışma süresi (dakika)<input name="normalRunMinutes" inputmode="decimal" placeholder="Girdi" required></label>
          <label>Yavaşlama süresi (dakika)<input name="decelerationMinutes" inputmode="decimal" placeholder="Girdi" required></label>
          <label>Takım alma iğ devri (RPM)<input name="doffingSpindleRpm" inputmode="decimal" placeholder="Girdi" required></label>
          <label>Takım alma süresi (dakika)<input name="doffingMinutes" inputmode="decimal" placeholder="Girdi" required></label>
        </div>
        <p class="hint">Hızlanma ve yavaşlama doğrusal kabul edilir. Takım alma süresi toplam çevrim süresine eklenir; bu aşamada iplik sarımı varsayılmaz.</p></fieldset>
        <button class="primary" type="submit">Kops dolumunu simüle et</button>
        <p id="kops-fill-error" class="error" role="alert" hidden></p>
      </form>
      <section id="kops-fill-results" class="results" aria-live="polite" hidden></section>
      <hr><h3>Ölçüm serisi karşılaştırması</h3><p class="hint">En az iki örnek için teorik tahmin ve ölçüm değerlerini karşılaştırın. Aynı ölçü birimini kullanın.</p><form id="kops-series-form" novalidate><div class="grid">
        <label>Örnek 1 tahmin<input name="p1" inputmode="decimal"></label><label>Örnek 1 ölçüm<input name="m1" inputmode="decimal"></label>
        <label>Örnek 2 tahmin<input name="p2" inputmode="decimal"></label><label>Örnek 2 ölçüm<input name="m2" inputmode="decimal"></label>
        <label>Örnek 3 tahmin (isteğe bağlı)<input name="p3" inputmode="decimal"></label><label>Örnek 3 ölçüm<input name="m3" inputmode="decimal"></label>
        <label>Örnek 4 tahmin (isteğe bağlı)<input name="p4" inputmode="decimal"></label><label>Örnek 4 ölçüm<input name="m4" inputmode="decimal"></label>
      </div><button class="secondary" type="submit">Ölçüm farklarını analiz et</button><p id="kops-series-error" class="error" role="alert" hidden></p></form><section id="kops-series-results" class="results" aria-live="polite" hidden></section>
      <p class="disclaimer">Teorik model: sabit büküm, çevrim boyunca doğrusal hızlanma/yavaşlama, homojen efektif paket yoğunluğu ve doğrusal konik zarf varsayar. Gerçek sarım dağılımı, iplik sıkışması, traverse profili ve bobin yüzeyindeki yerel yoğunluk farklılıkları ayrıca ölçümle kalibre edilmelidir. Makine kontrolü veya ayar önerisi değildir.</p>
    </section>`;
  const calibrationForm = app.querySelector("#kops-density-calibration-form");
  const calibrationError = app.querySelector("#kops-density-calibration-error");
  const calibrationResult = app.querySelector("#kops-density-calibration-result");
  const form = app.querySelector("#kops-fill-form");
  const error = app.querySelector("#kops-fill-error");
  const output = app.querySelector("#kops-fill-results");
  const curveMessage = app.querySelector("[data-winding-curve-message]");
  const refreshCurveReference = () => {
    const curve = getSpindleCurve();
    if (!curve || !curve.length) {
      curveMessage.textContent = "Manuel eğri henüz oluşturulmadı. Önce “Kops sarım devir eğrisi” ekranında eğriyi düzenleyin.";
      return;
    }
    const height = form.elements.windingHeightMm.value;
    const rpm = form.elements.spindleRpm.value;
    if (String(height).trim() === "") {
      curveMessage.textContent = "Eğri hazır (" + curve.length + " nokta). Referans için sarım yüksekliğini girin.";
      return;
    }
    try {
      const reference = interpolateSpindleCurve(curve, height, String(rpm).trim() === "" ? undefined : rpm);
      const rpmText = reference.referenceSpindleRpm === undefined ? "" : " · Referans iğ devri: " + fmt(reference.referenceSpindleRpm) + " dev/dak";
      curveMessage.textContent = fmt(reference.positionMm) + " mm konumunda eğri değeri: %" + fmt(reference.speedPercent) + rpmText + ". Bu değer yalnızca referanstır; simülasyon devir çevrimi ayrıca girilir.";
    } catch (cause) {
      curveMessage.textContent = cause instanceof Error ? cause.message : "Eğri referansı hesaplanamadı.";
    }
  };
  form.elements.windingHeightMm.addEventListener("input", refreshCurveReference);
  form.elements.spindleRpm.addEventListener("input", refreshCurveReference);
  refreshCurveReference();
  calibrationForm.addEventListener("submit", event => {
    event.preventDefault();
    calibrationError.hidden = true;
    calibrationResult.hidden = true;
    try {
      const result = calibrateEffectivePackageDensity(Object.fromEntries(new FormData(calibrationForm).entries()));
      form.elements.effectiveDensity.value = String(result.effectiveDensity);
      calibrationResult.innerHTML = '<article class="metric featured"><span>Ölçümden kalibre edilen efektif yoğunluk</span><strong>' + fmt(result.effectiveDensity) + ' g/cm³</strong><small>Hesaplanan iplik hacmi: ' + fmt(result.yarnVolumeCm3) + ' cm³ · Net iplik kütlesi: ' + fmt(result.netYarnMassG) + ' g</small></article><p class="hint">Yoğunluk değeri simülasyon formuna aktarıldı. ' + result.note + '</p>';
      calibrationResult.hidden = false;
    } catch (cause) {
      calibrationError.textContent = cause instanceof Error ? cause.message : "Kalibrasyon yapılamadı.";
      calibrationError.hidden = false;
    }
  });
  const seriesForm = app.querySelector("#kops-series-form");
  const seriesError = app.querySelector("#kops-series-error");
  const seriesOutput = app.querySelector("#kops-series-results");
  seriesForm.addEventListener("submit", event => { event.preventDefault(); seriesError.hidden=true; seriesOutput.hidden=true; try { const entries=new FormData(seriesForm); const samples=[]; for(let i=1;i<=4;i++){const predicted=String(entries.get("p"+i)||"").trim(), measured=String(entries.get("m"+i)||"").trim(); if(predicted||measured){if(!predicted||!measured) throw new Error("Her örnekte tahmin ve ölçüm birlikte girilmelidir."); samples.push({predicted,measured});}} const r=analyzeKopsMeasurementSeries(samples); seriesOutput.innerHTML="<div class=\"results-grid\"><article class=\"metric featured\"><span>Ortalama mutlak hata (MAE)</span><strong>"+fmt(r.mae)+"</strong></article><article class=\"metric\"><span>İşaretli ortalama fark (bias)</span><strong>"+fmt(r.bias)+"</strong></article><article class=\"metric\"><span>RMSE</span><strong>"+fmt(r.rmse)+"</strong></article><article class=\"metric\"><span>MAPE</span><strong>"+fmt(r.mape)+"%</strong></article><article class=\"metric\"><span>En büyük mutlak hata</span><strong>"+fmt(r.maxAbsoluteError)+"</strong></article></div><p class=\"hint\">"+r.sampleCount+" örnek analiz edildi. "+r.note+"</p>"; seriesOutput.hidden=false;}catch(cause){seriesError.textContent=cause instanceof Error?cause.message:"Analiz yapılamadı.";seriesError.hidden=false;} });
  form.addEventListener("submit", event => {
    event.preventDefault();
    error.hidden = true;
    output.hidden = true;
    try {
      const result = calculateKopsFillSimulation(Object.fromEntries(new FormData(form).entries()));
      onResult(result);
      app.dispatchEvent(new CustomEvent("ringtex:kops-fill-result", { bubbles: true, detail: { currentMeanDiameterMm: result.currentMeanDiameterMm, fillPercent: result.fillPercent } }));
      output.innerHTML = `
        <div class="result-heading"><div><p class="eyebrow">SİMÜLASYON SONUCU</p><h3>Teorik kops dolumu</h3></div><span class="pill">Kullanıcı girdili</span></div>
        <div class="results-grid">
          <article class="metric featured"><span>Hesaplanan ortalama kops çapı</span><strong>${fmt(result.currentMeanDiameterMm)} mm</strong><small>Alt çap ${fmt(result.currentBottomDiameterMm)} mm · Üst çap ${fmt(result.currentTopDiameterMm)} mm</small></article>
          <article class="metric"><span>Hedef çap doluluğu</span><strong>${fmt(result.fillPercent)}%</strong></article>
          <article class="metric"><span>Bir kops net iplik kütlesi</span><strong>${fmt(result.yarnMassPerCopG)} g</strong></article>
          <article class="metric"><span>Bir kops sarım uzunluğu</span><strong>${fmt(result.yarnLengthPerCopM)} m</strong></article>
          <article class="metric"><span>Bir kops iplik hacmi</span><strong>${fmt(result.yarnVolumePerCopCm3)} cm³</strong></article>
          <article class="metric"><span>Hesaplanan radyal dolum</span><strong>${fmt(result.radialBuildMm)} mm</strong></article>
          <article class="metric"><span>Ortalama teorik sevk hızı</span><strong>${fmt(result.averageDeliveryMPerMin)} m/dak</strong></article>
          <article class="metric"><span>Toplam çevrim süresi</span><strong>${fmt(result.totalCycleMinutes)} dakika</strong><small>Sarım ${fmt(result.windingMinutes)} dakika + takım alma süreleri</small></article>
          <article class="metric"><span>Aktif iğlerin toplam net ipliği</span><strong>${fmt(result.totalMachineYarnKg)} kg</strong><small>${fmt(result.totalMachineYarnLengthM)} m toplam uzunluk</small></article>
        </div>
        <p class="hint">İplik numarası: ${fmt(result.yarnTex)} tex · İğ başına aktif devir: ${fmt(result.activeRevolutionsPerSpindle)} · Efektif yoğunluk: ${fmt(result.effectiveDensity)} g/cm³</p>`;
      output.hidden = false;
    } catch (cause) {
      error.textContent = cause instanceof Error ? cause.message : "Simülasyon yapılamadı.";
      error.hidden = false;
    }
  });
}
