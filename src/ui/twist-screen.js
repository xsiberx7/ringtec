import { clearCalculationHistory, getCalculationHistoryStorage, getCalculationHistoryStorageStatus, readCalculationHistory, saveCalculationHistory } from "../core/calculation-history.js";
import { renderCalculationTraceList } from "./calculation-trace.js";
import { positiveNumber } from "../core/validators.js";

const nf = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 4 });
const fmt = value => nf.format(value);
const safe = value => String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));

export function calculateTwistResults(engine, raw) {
  const values = Object.fromEntries([
    ["yarnTex", "İplik tex"],
    ["twistTpm", "Büküm TPM"],
    ["spindleRpm", "İğ devri RPM"]
  ].map(([key, label]) => [key, positiveNumber(raw[key], label)]));
  const traces = [
    engine.run("ring.twist.tpm-to-tpi", { tpm: values.twistTpm }),
    engine.run("ring.count.from-tex.nm", { tex: values.yarnTex }),
    engine.run("ring.count.from-tex.ne", { tex: values.yarnTex }),
    engine.run("ring.twist.coefficient.metric", { yarnTex: values.yarnTex, twistTpm: values.twistTpm }),
    engine.run("ring.twist.coefficient.english", { yarnTex: values.yarnTex, twistTpm: values.twistTpm }),
    engine.run("ring.delivery.from-twist", { spindleRpm: values.spindleRpm, twistTpm: values.twistTpm })
  ];
  const delivery = traces[5].value;
  const reverseTwist = engine.run("ring.twist.from-speed", { spindleRpm: values.spindleRpm, deliverySpeedMMin: delivery });
  const reverseDelivery = engine.run("ring.delivery.from-twist", { spindleRpm: values.spindleRpm, twistTpm: reverseTwist.value });
  const reconstructedRpm = delivery * values.twistTpm;
  const closure = Object.freeze({
    twistTpmDifference: reverseTwist.value - values.twistTpm,
    deliveryMMinDifference: reverseDelivery.value - delivery,
    spindleRpmDifference: reconstructedRpm - values.spindleRpm
  });
  return Object.freeze({
    values: Object.freeze(values),
    tpi: traces[0].value,
    nm: traces[1].value,
    ne: traces[2].value,
    metricCoefficient: traces[3].value,
    englishCoefficient: traces[4].value,
    delivery,
    reverseTwist: reverseTwist.value,
    reverseDelivery: reverseDelivery.value,
    reconstructedRpm,
    closure,
    traces: Object.freeze([...traces, reverseTwist, reverseDelivery])
  });
}

function renderHistory(storage) {
  const entries = readCalculationHistory(storage, "ring.twist.calculation-workflow");
  if (!entries.length) return '<p class="hint">Henüz kaydedilmiş büküm hesabı yok. Kayıtlar bu cihazda tutulur.</p>';
  return `<ul class="calculation-history-list">${entries.slice(0, 8).map(entry => `
    <li><span><strong>${fmt(entry.value)} ${safe(entry.outputUnit)}</strong><small>${safe(entry.inputs.yarnTex)} tex · ${safe(entry.inputs.twistTpm)} TPM · ${safe(new Date(entry.timestamp).toLocaleString("tr-TR"))}</small></span></li>`).join("")}</ul>`;
}

export function renderTwistScreen(engine, app) {
  const storage = getCalculationHistoryStorage();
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
  <section class="subpanel"><div class="panel-heading"><h3>Son büküm hesaplamaları</h3><button class="secondary-button" id="clear-twist-history" type="button">Geçmişi temizle</button></div><div id="twist-history">${renderHistory(storage)}</div><p class="hint" id="twist-history-status" role="status"></p></section>
  <p class="disclaimer">Metrik katsayı αm = TPM × √tex / 1000; İngiliz katsayı αe = TPI / √Ne olarak hesaplanır. Ne = 590,5 / tex ve TPI = TPM / 39,3701 dönüşüm kabulleri kullanılır. Katsayı sistemleri farklı konvansiyonlarla tanımlanabildiğinden sonuçlar kullanılan formül ve birimlerle birlikte değerlendirilmelidir. Bu değerler Rieter makine ayarı veya mukavemet garantisi değildir.</p>
</section>`;
  const form = app.querySelector("#twist-form");
  const error = app.querySelector("#twist-error");
  const output = app.querySelector("#twist-result");
  const history = app.querySelector("#twist-history");
  const historyStatus = app.querySelector("#twist-history-status");
  const storageStatus = getCalculationHistoryStorageStatus(storage);
  historyStatus.textContent = storageStatus.message;
  app.querySelector("#clear-twist-history").addEventListener("click", () => {
    const cleared = clearCalculationHistory(storage, "ring.twist.calculation-workflow");
    historyStatus.textContent = cleared ? "" : "Geçmiş temizlenemedi. Cihaz depolama alanını kontrol edin.";
    history.innerHTML = renderHistory(storage);
  });
  form.addEventListener("submit", event => {
    event.preventDefault(); error.hidden = true; output.hidden = true;
    try {
      const values = Object.fromEntries(new FormData(form).entries());
      const result = calculateTwistResults(engine, values);
      output.innerHTML = `
        <div class="result-heading"><div><p class="eyebrow">HESAPLAMA SONUCU</p><h3>Büküm teknik değerleri</h3></div><span class="pill">Teorik hesap</span></div>
        <div class="results-grid">
          <article class="metric featured"><span>Metrik büküm katsayısı (αm)</span><strong>${fmt(result.metricCoefficient)}</strong></article>
          <article class="metric"><span>İngiliz büküm katsayısı (αe)</span><strong>${fmt(result.englishCoefficient)}</strong></article>
          <article class="metric"><span>Büküm karşılığı</span><strong>${fmt(result.tpi)} TPI</strong></article>
          <article class="metric"><span>İplik numarası karşılığı</span><strong>${fmt(result.nm)} Nm · ${fmt(result.ne)} Ne</strong></article>
          <article class="metric"><span>İğ devri ve TPM'den çıkış hızı</span><strong>${fmt(result.delivery)} m/dak</strong></article>
          <article class="metric"><span>Çıkış hızından geri hesaplanan büküm</span><strong>${fmt(result.reverseTwist)} TPM</strong></article>
          <article class="metric"><span>Geri hesaplanan çıkış hızı</span><strong>${fmt(result.reverseDelivery)} m/dak</strong></article>
          <article class="metric"><span>Geri kurulan iğ devri</span><strong>${fmt(result.reconstructedRpm)} RPM</strong></article>
        </div>
        ${renderCalculationTraceList(result.traces)}
        <p class="hint">Kapanış farkları: büküm ${fmt(result.closure.twistTpmDifference)} TPM · çıkış hızı ${fmt(result.closure.deliveryMMinDifference)} m/dak · iğ devri ${fmt(result.closure.spindleRpmDifference)} RPM. Sıfıra yakın farklar sayısal yuvarlama etkisi taşıyabilir; tolerans veya makine kabul limiti tanımlanmaz.</p>
        <p class="hint">Kullanılan katsayı formülleri: αm = TPM × √tex / 1000 · αe = TPI / √Ne. Nm ve Ne karşılıkları mevcut kanonik tex dönüşümlerinden alınır.</p>`;
      output.hidden = false;
      const saved = saveCalculationHistory(storage, {
        calculationId: "ring.twist.calculation-workflow",
        label: "Büküm ve büküm katsayısı",
        value: result.metricCoefficient,
        outputUnit: "αm",
        inputs: { yarnTex: result.values.yarnTex, twistTpm: result.values.twistTpm, spindleRpm: result.values.spindleRpm },
        timestamp: new Date().toISOString()
      });
      historyStatus.textContent = saved ? "" : "Hesaplama yapıldı ancak geçmişe kaydedilemedi. Cihaz depolama alanını kontrol edin.";
      history.innerHTML = renderHistory(storage);
    } catch (err) {
      error.textContent = err instanceof Error ? err.message : "Hesaplama yapılamadı.";
      error.hidden = false;
    }
  });
}
