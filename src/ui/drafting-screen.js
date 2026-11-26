import { clearCalculationHistory, getCalculationHistoryStorage, getCalculationHistoryStorageStatus, readCalculationHistory, saveCalculationHistory } from "../core/calculation-history.js";
import { renderCalculationTraceList } from "./calculation-trace.js";
import { positiveNumber } from "../core/validators.js";

const nf = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 4 });
const fmt = value => nf.format(value);
const safe = value => String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));

function parsePositiveInputs(raw, keys) {
  const values = {};
  for (const key of keys) {
    values[key] = positiveNumber(raw[key], key);
  }
  return values;
}

export function calculateDraftingResults(engine, raw) {
  const values = parsePositiveInputs(raw, ["inputTex", "outputTex", "frontRollerDiameterMm", "frontRollerRpm", "middleRollerDiameterMm", "middleRollerRpm", "backRollerDiameterMm", "backRollerRpm"]);
  const zoneInputs = {
    frontRollerDiameterMm: values.frontRollerDiameterMm, frontRollerRpm: values.frontRollerRpm,
    middleRollerDiameterMm: values.middleRollerDiameterMm, middleRollerRpm: values.middleRollerRpm,
    backRollerDiameterMm: values.backRollerDiameterMm, backRollerRpm: values.backRollerRpm
  };
  const traces = [
    engine.run("ring.draft.from-linear-density", { inputTex: values.inputTex, outputTex: values.outputTex }),
    engine.run("ring.draft.break-from-roller-speeds", zoneInputs),
    engine.run("ring.draft.main-from-roller-speeds", zoneInputs),
    engine.run("ring.draft.total-from-three-roller-speeds", zoneInputs),
    engine.run("ring.roller.surface-speed", { diameterMm: values.frontRollerDiameterMm, rpm: values.frontRollerRpm }),
    engine.run("ring.roller.surface-speed", { diameterMm: values.middleRollerDiameterMm, rpm: values.middleRollerRpm }),
    engine.run("ring.roller.surface-speed", { diameterMm: values.backRollerDiameterMm, rpm: values.backRollerRpm })
  ];
  const [linear, breakDraft, mainDraft, totalDraft, frontSpeed, middleSpeed, backSpeed] = traces.map(trace => trace.value);
  const requiredInput = engine.run("ring.draft.required-input-tex", { outputTex: values.outputTex, targetDraft: totalDraft });
  traces.push(requiredInput);
  return Object.freeze({
    values: Object.freeze(values), linear, breakDraft, mainDraft, totalDraft,
    frontSpeed, middleSpeed, backSpeed, requiredInputTex: requiredInput.value,
    difference: (totalDraft - linear) / linear * 100,
    requiredInputTexDifference: requiredInput.value - values.inputTex,
    zoneProductDifference: breakDraft * mainDraft - totalDraft,
    theoreticalOutputTex: values.inputTex / totalDraft,
    inputMassFlowKgPerHourPerEnd: values.inputTex * backSpeed * 60 / 1000000,
    outputMassFlowKgPerHourPerEnd: values.outputTex * frontSpeed * 60 / 1000000,
    massFlowDifferenceKgPerHourPerEnd: (values.outputTex * frontSpeed - values.inputTex * backSpeed) * 60 / 1000000,
    massFlowDifferencePercent: ((values.outputTex * frontSpeed - values.inputTex * backSpeed) / (values.inputTex * backSpeed)) * 100,
    traces: Object.freeze(traces)
  });
}

export function calculateReverseDraftingResults(engine, raw) {
  const inputs = parsePositiveInputs(raw, ["targetTotalDraft", "targetBreakDraft", "frontRollerDiameterMm", "middleRollerDiameterMm", "backRollerDiameterMm", "backRollerRpm"]);
  if (inputs.targetBreakDraft >= inputs.targetTotalDraft) throw new Error("Hedef koparma çekimi, hedef toplam çekimden küçük olmalıdır.");
  const traces = [
    engine.run("ring.draft.reverse-middle-rpm", inputs),
    engine.run("ring.draft.reverse-front-rpm", inputs),
    engine.run("ring.draft.reverse-main-ratio", inputs),
    engine.run("ring.roller.surface-speed", { diameterMm: inputs.backRollerDiameterMm, rpm: inputs.backRollerRpm })
  ];
  const middleRpm = traces[0].value;
  const frontRpm = traces[1].value;
  const mainDraft = traces[2].value;
  const middleSpeed = engine.run("ring.roller.surface-speed", { diameterMm: inputs.middleRollerDiameterMm, rpm: middleRpm });
  const frontSpeed = engine.run("ring.roller.surface-speed", { diameterMm: inputs.frontRollerDiameterMm, rpm: frontRpm });
  traces.push(middleSpeed, frontSpeed);
  const roundTripInputs = {
    frontRollerDiameterMm: inputs.frontRollerDiameterMm, frontRollerRpm: frontRpm,
    middleRollerDiameterMm: inputs.middleRollerDiameterMm, middleRollerRpm: middleRpm,
    backRollerDiameterMm: inputs.backRollerDiameterMm, backRollerRpm: inputs.backRollerRpm
  };
  const roundTripBreak = engine.run("ring.draft.break-from-roller-speeds", roundTripInputs);
  const roundTripMain = engine.run("ring.draft.main-from-roller-speeds", roundTripInputs);
  const roundTripTotal = engine.run("ring.draft.total-from-three-roller-speeds", roundTripInputs);
  traces.push(roundTripBreak, roundTripMain, roundTripTotal);
  return Object.freeze({
    inputs: Object.freeze(inputs), middleRpm, frontRpm, mainDraft,
    backSpeed: traces[3].value, middleSpeed: middleSpeed.value, frontSpeed: frontSpeed.value,
    roundTripBreakDraft: roundTripBreak.value, roundTripMainDraft: roundTripMain.value,
    roundTripTotalDraft: roundTripTotal.value,
    roundTripTotalDifference: roundTripTotal.value - inputs.targetTotalDraft,
    roundTripBreakDifference: roundTripBreak.value - inputs.targetBreakDraft,
    traces: Object.freeze(traces)
  });
}

function renderHistory(storage) {
  const entries = readCalculationHistory(storage, "ring.draft.*");
  if (!entries.length) return '<p class="hint">Henüz kaydedilmiş çekim hesabı yok. Kayıtlar bu cihazda tutulur.</p>';
  return `<ul class="calculation-history-list">${entries.slice(0, 8).map(entry => `
    <li><span><strong>${fmt(entry.value)} ${safe(entry.outputUnit)}</strong><small>${safe(entry.label)} · ${safe(new Date(entry.timestamp).toLocaleString("tr-TR"))}</small></span></li>`).join("")}</ul>`;
}

export function renderDraftingScreen(engine, app) {
  const storage = getCalculationHistoryStorage();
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
  <section class="subpanel"><div class="panel-heading"><h3>Son çekim hesaplamaları</h3><button class="secondary-button" id="clear-drafting-history" type="button">Geçmişi temizle</button></div><div id="drafting-history">${renderHistory(storage)}</div><p class="hint" id="drafting-history-status" role="status"></p></section>
  </fieldset>
  <p class="disclaimer">Koparma çekimi = orta/arka silindir çevresel hız oranı; ana çekim = ön/orta silindir çevresel hız oranı. Toplam çekim bu iki oranın çarpımına eşittir. Ters hesapta arka silindir devri referans alınır; orta ve ön devirler hedef oranlardan türetilir. Çap ve devirler kullanıcı tarafından girilir; makineye özgü ayar veya limit varsayılmaz. Hesaplar teoriktir; kayma, apron etkisi, deformasyon ve ölçüm belirsizliği dahil değildir. Makinenizin çekim düzeni üç silindir hızına bu şekilde karşılık gelmiyorsa bu bölgesel hesap uygulanmamalıdır.</p>
</section>`;
  const form = app.querySelector("#drafting-form");
  const error = app.querySelector("#drafting-error");
  const output = app.querySelector("#drafting-result");
  const reverseForm = app.querySelector("#drafting-reverse-form");
  const reverseError = app.querySelector("#drafting-reverse-error");
  const reverseOutput = app.querySelector("#drafting-reverse-result");
  const history = app.querySelector("#drafting-history");
  const historyStatus = app.querySelector("#drafting-history-status");
  const storageStatus = getCalculationHistoryStorageStatus(storage);
  historyStatus.textContent = storageStatus.message;
  app.querySelector("#clear-drafting-history").addEventListener("click", () => {
    const cleared = clearCalculationHistory(storage, "ring.draft.*");
    historyStatus.textContent = cleared ? "" : "Geçmiş temizlenemedi. Cihaz depolama alanını kontrol edin.";
    history.innerHTML = renderHistory(storage);
  });

  form.addEventListener("submit", event => {
    event.preventDefault(); error.hidden = true; output.hidden = true;
    try {
      const result = calculateDraftingResults(engine, Object.fromEntries(new FormData(form).entries()));
      output.innerHTML = `
        <div class="result-heading"><div><p class="eyebrow">HESAPLAMA SONUCU</p><h3>Çekim ve silindir hızları</h3></div><span class="pill">Teorik sonuç</span></div>
        <div class="results-grid">
          <article class="metric featured"><span>Toplam çekim (silindir hızları)</span><strong>${fmt(result.totalDraft)} kat</strong></article>
          <article class="metric"><span>Koparma / break draft</span><strong>${fmt(result.breakDraft)} kat</strong></article>
          <article class="metric"><span>Ana / main draft</span><strong>${fmt(result.mainDraft)} kat</strong></article>
          <article class="metric"><span>Doğrusal yoğunluktan toplam çekim</span><strong>${fmt(result.linear)} kat</strong></article>
          <article class="metric"><span>Ön silindir çevresel hızı</span><strong>${fmt(result.frontSpeed)} m/dak</strong></article>
          <article class="metric"><span>Ters hesap yeniden toplam çekim</span><strong>${fmt(result.roundTripTotalDraft)} kat</strong></article>
          <article class="metric"><span>Yeniden hesaplanan toplam çekim farkı</span><strong>${fmt(result.roundTripTotalDifference)} kat</strong></article>
          <article class="metric"><span>Yeniden hesaplanan koparma çekimi</span><strong>${fmt(result.roundTripBreakDraft)} kat</strong></article>
          <article class="metric"><span>Orta silindir çevresel hızı</span><strong>${fmt(result.middleSpeed)} m/dak</strong></article>
          <article class="metric"><span>Arka silindir çevresel hızı</span><strong>${fmt(result.backSpeed)} m/dak</strong></article>
          <article class="metric"><span>Silindir çekimine göre teorik çıkış tex</span><strong>${fmt(result.theoreticalOutputTex)} tex</strong></article>
          <article class="metric"><span>Hedef çıkış tex için gereken giriş</span><strong>${fmt(result.requiredInputTex)} tex</strong></article>
          <article class="metric"><span>Silindir ve tex toplam çekim farkı</span><strong>${fmt(result.difference)} %</strong></article>
          <article class="metric"><span>Hedef giriş tex ile hesaplanan fark</span><strong>${fmt(result.requiredInputTexDifference)} tex</strong></article>
          <article class="metric"><span>Koparma × ana çekim − toplam çekim</span><strong>${fmt(result.zoneProductDifference)} kat</strong></article>
          <article class="metric"><span>Fitil giriş kütle akışı (tek uç)</span><strong>${fmt(result.inputMassFlowKgPerHourPerEnd)} kg/saat</strong></article>
          <article class="metric"><span>İplik çıkış kütle akışı (tek uç)</span><strong>${fmt(result.outputMassFlowKgPerHourPerEnd)} kg/saat</strong></article>
          <article class="metric"><span>Giriş/çıkış kütle akışı farkı</span><strong>${fmt(result.massFlowDifferenceKgPerHourPerEnd)} kg/saat</strong><small>Bağıl fark: ${fmt(result.massFlowDifferencePercent)}%</small></article>
        </div>
        <p class="hint">Kontrol: koparma çekimi × ana çekim = ${fmt(result.breakDraft * result.mainDraft)} kat. Hesaplanan toplam çekim = ${fmt(result.totalDraft)} kat.</p>
        <p class="hint">Kütle dengesi, tex (g/1000 m) ve silindir çevresel hızlarından tek fitil/iplik ucu için teorik kg/saat olarak hesaplanır. Giriş ve çıkış akış farkı; kayma, lif kaybı, nem, ölçüm belirsizliği veya proses etkilerini teşhis etmez. Hesap ideal ve kayıpsız akış varsayımıyla karşılaştırma içindir.</p>
        ${renderCalculationTraceList(result.traces)}`;
      output.hidden = false;
      const saved = saveCalculationHistory(storage, {
        calculationId: "ring.draft.forward-workflow", label: "İleri çekim ve silindir hızları",
        value: result.totalDraft, outputUnit: "kat",
        inputs: result.values, timestamp: new Date().toISOString()
      });
      historyStatus.textContent = saved ? "" : "Hesaplama yapıldı ancak geçmişe kaydedilemedi. Cihaz depolama alanını kontrol edin.";
      history.innerHTML = renderHistory(storage);
    } catch (err) {
      error.textContent = err instanceof Error ? err.message : "Hesaplama yapılamadı.";
      error.hidden = false;
    }
  });

  reverseForm.addEventListener("submit", event => {
    event.preventDefault(); reverseError.hidden = true; reverseOutput.hidden = true;
    try {
      const result = calculateReverseDraftingResults(engine, Object.fromEntries(new FormData(reverseForm).entries()));
      const inputs = result.inputs;
      reverseOutput.innerHTML = `
        <div class="result-heading"><div><p class="eyebrow">TERS HESAPLAMA SONUCU</p><h3>Gerekli silindir devirleri</h3></div><span class="pill">Teorik sonuç</span></div>
        <div class="results-grid">
          <article class="metric featured"><span>Gerekli ön silindir devri</span><strong>${fmt(result.frontRpm)} dev/dak</strong></article>
          <article class="metric"><span>Gerekli orta silindir devri</span><strong>${fmt(result.middleRpm)} dev/dak</strong></article>
          <article class="metric"><span>Referans arka silindir devri</span><strong>${fmt(inputs.backRollerRpm)} dev/dak</strong></article>
          <article class="metric"><span>Hedef koparma çekimi</span><strong>${fmt(inputs.targetBreakDraft)} kat</strong></article>
          <article class="metric"><span>Hesaplanan ana çekim</span><strong>${fmt(result.mainDraft)} kat</strong></article>
          <article class="metric"><span>Hedef toplam çekim</span><strong>${fmt(inputs.targetTotalDraft)} kat</strong></article>
          <article class="metric"><span>Arka silindir çevresel hızı</span><strong>${fmt(result.backSpeed)} m/dak</strong></article>
          <article class="metric"><span>Orta silindir çevresel hızı</span><strong>${fmt(result.middleSpeed)} m/dak</strong></article>
          <article class="metric"><span>Ön silindir çevresel hızı</span><strong>${fmt(result.frontSpeed)} m/dak</strong></article>
        </div>
        <p class="hint">Kontrol: ${fmt(inputs.targetBreakDraft)} × ${fmt(result.mainDraft)} = ${fmt(inputs.targetBreakDraft * result.mainDraft)} kat toplam çekim.</p>
        ${renderCalculationTraceList(result.traces)}`;
      reverseOutput.hidden = false;
      saveCalculationHistory(storage, {
        calculationId: "ring.draft.reverse-workflow", label: "Ters çekim / gerekli silindir devirleri",
        value: result.frontRpm, outputUnit: "dev/dak",
        inputs, timestamp: new Date().toISOString()
      });
      history.innerHTML = renderHistory(storage);
    } catch (err) {
      reverseError.textContent = err instanceof Error ? err.message : "Ters hesaplama yapılamadı.";
      reverseError.hidden = false;
    }
  });
}
