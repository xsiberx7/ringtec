import { clearCalculationHistory, getCalculationHistoryStorage, getCalculationHistoryStorageStatus, readCalculationHistory, saveCalculationHistory } from "../core/calculation-history.js";
import { renderCalculationTraceList } from "./calculation-trace.js";
import { positiveNumber } from "../core/validators.js";
import { calculateSpindleSpeedProfile } from "../core/spindle-speed-profile.js";
import { spindleSpeedProfileFields, renderSpindleSpeedProfileSummary } from "./spindle-speed-profile.js";

const nf = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 4 });
const fmt = value => nf.format(value);
const safe = value => String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));

export function calculateTwistResults(engine, raw) {
  const values = Object.fromEntries([
    ["yarnTex", "İplik tex"],
    ["twistTpm", "Büküm TPM"],
    ["spindleRpm", "İğ devri RPM"]
  ].map(([key, label]) => [key, positiveNumber(raw[key], label)]));
  const spindleProfile = calculateSpindleSpeedProfile(raw, values.spindleRpm);
  const effectiveSpindleRpm = spindleProfile?.averageSpindleRpm ?? values.spindleRpm;
  const traces = [
    engine.run("ring.twist.tpm-to-tpi", { tpm: values.twistTpm }),
    engine.run("ring.count.from-tex.nm", { tex: values.yarnTex }),
    engine.run("ring.count.from-tex.ne", { tex: values.yarnTex }),
    engine.run("ring.twist.coefficient.metric", { yarnTex: values.yarnTex, twistTpm: values.twistTpm }),
    engine.run("ring.twist.coefficient.english", { yarnTex: values.yarnTex, twistTpm: values.twistTpm }),
    engine.run("ring.delivery.from-twist", { spindleRpm: effectiveSpindleRpm, twistTpm: values.twistTpm })
  ];
  const delivery = traces[5].value;
  const reverseTwist = engine.run("ring.twist.from-speed", { spindleRpm: effectiveSpindleRpm, deliverySpeedMMin: delivery });
  const reverseDelivery = engine.run("ring.delivery.from-twist", { spindleRpm: effectiveSpindleRpm, twistTpm: reverseTwist.value });
  const reconstructedRpm = delivery * values.twistTpm;
  const closure = Object.freeze({
    twistTpmDifference: reverseTwist.value - values.twistTpm,
    deliveryMMinDifference: reverseDelivery.value - delivery,
    spindleRpmDifference: reconstructedRpm - effectiveSpindleRpm
  });
  return Object.freeze({
    values: Object.freeze(values),
    spindleProfile, effectiveSpindleRpm,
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

export function calculateTwistMeasurementErrorPropagation(engine, raw) {
  const base = Object.fromEntries([
    ["yarnTex", "İplik tex"], ["twistTpm", "Büküm TPM"], ["spindleRpm", "İğ devri RPM"]
  ].map(([key, label]) => [key, positiveNumber(raw[key], label)]));
  const fields = [
    ["yarnTex", "İplik tex", "tex"],
    ["twistTpm", "Büküm TPM", "TPM"],
    ["spindleRpm", "İğ devri RPM", "RPM"]
  ];
  const inputs = [];
  for (const [key, label, unit] of fields) {
    const source = String(raw["measurements_" + key] ?? "").trim();
    if (!source) continue;
    const tokens = source.split(";");
    if (tokens.length < 2 || tokens.some(token => !token.trim())) {
      throw new Error(label + " ölçüm serisi en az iki noktalı virgülle ayrılmış pozitif ölçüm içermelidir.");
    }
    const values = tokens.map((token, index) => positiveNumber(token.trim(), label + " ölçüm " + (index + 1)));
    const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
    const variance = values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (values.length - 1);
    const sampleStandardDeviation = Math.sqrt(variance);
    if (!Number.isFinite(sampleStandardDeviation)) throw new Error(label + " ölçüm değişkenliği hesaplanamadı.");
    inputs.push(Object.freeze({ key, label, unit, count: values.length, mean, sampleStandardDeviation }));
  }
  if (!inputs.length) throw new Error("Belirsizlik analizi için en az bir tekrarlı ölçüm serisi girilmelidir.");
  const evaluate = sample => {
    const profile = calculateSpindleSpeedProfile(raw, sample.spindleRpm);
    const effectiveSpindleRpm = profile?.averageSpindleRpm ?? sample.spindleRpm;
    return {
    tpi: engine.run("ring.twist.tpm-to-tpi", { tpm: sample.twistTpm }).value,
    nm: engine.run("ring.count.from-tex.nm", { tex: sample.yarnTex }).value,
    ne: engine.run("ring.count.from-tex.ne", { tex: sample.yarnTex }).value,
    metricCoefficient: engine.run("ring.twist.coefficient.metric", {
      yarnTex: sample.yarnTex, twistTpm: sample.twistTpm
    }).value,
    englishCoefficient: engine.run("ring.twist.coefficient.english", {
      yarnTex: sample.yarnTex, twistTpm: sample.twistTpm
    }).value,
    delivery: engine.run("ring.delivery.from-twist", {
      spindleRpm: effectiveSpindleRpm, twistTpm: sample.twistTpm
    }).value
    };
  };
  const nominal = evaluate(base);
  const relativeStepFactors = Object.freeze([1e-3, 3e-4, 1e-4, 3e-5, 1e-5]);
  const derivatives = Object.fromEntries(Object.keys(nominal).map(key => [key, []]));
  const derivativeStability = {};
  const inputEffects = inputs.map(input => {
    const outputEffects = {};
    for (const key of Object.keys(nominal)) {
      const series = relativeStepFactors.map(factor => {
        const step = base[input.key] * factor;
        const low = evaluate({ ...base, [input.key]: base[input.key] - step });
        const high = evaluate({ ...base, [input.key]: base[input.key] + step });
        const derivative = (high[key] - low[key]) / (2 * step);
        if (!Number.isFinite(derivative)) throw new Error("Büküm belirsizlik analizi sonlu türev üretemedi.");
        return Object.freeze({ relativeStepFactor: factor, derivative });
      });
      const changes = series.slice(1).map((item, index) => {
        const previous = series[index].derivative;
        const denominator = Math.max(Math.abs(previous), Math.abs(item.derivative));
        return denominator === 0 ? 0 : Math.abs(item.derivative - previous) / denominator * 100;
      });
      const maxAdjacentChangePercent = Math.max(...changes);
      const derivative = series[series.length - 1].derivative;
      derivatives[key].push(derivative);
      outputEffects[key] = Object.freeze({
        derivative, standardContribution: derivative * input.sampleStandardDeviation,
        maxAdjacentChangePercent, relativeStepFactors: series
      });
    }
    return Object.freeze({ key: input.key, outputEffects: Object.freeze(outputEffects) });
  });
  const outputs = Object.fromEntries(Object.keys(nominal).map(key => {
    const variance = inputs.reduce((sum, input, index) =>
      sum + (derivatives[key][index] * input.sampleStandardDeviation) ** 2, 0);
    const combinedStandardUncertainty = Math.sqrt(variance);
    const relativePercent = combinedStandardUncertainty / Math.abs(nominal[key]) * 100;
    const maxAdjacentChangePercent = Math.max(...inputEffects.map(item => item.outputEffects[key].maxAdjacentChangePercent));
    derivativeStability[key] = Object.freeze({ maxAdjacentChangePercent, relativeStepFactors });
    return [key, Object.freeze({
      nominal: nominal[key], combinedStandardUncertainty, relativePercent,
      contributingInputCount: inputs.length
    })];
  }));
  return Object.freeze({
    method: "FIRST_ORDER_RSS_INDEPENDENT", inputs: Object.freeze(inputs),
    inputEffects: Object.freeze(inputEffects), outputs: Object.freeze(outputs),
    derivativeStability: Object.freeze(derivativeStability)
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
    ${spindleSpeedProfileFields()}
    <fieldset><legend>İsteğe bağlı tekrarlı ölçümler</legend><div class="grid">
      <label>İplik tex ölçümleri<input name="measurements_yarnTex" inputmode="decimal" placeholder="Örn. 19,9; 20,0; 20,1"></label>
      <label>Büküm TPM ölçümleri<input name="measurements_twistTpm" inputmode="decimal" placeholder="Örn. 798; 800; 802"></label>
      <label>İğ devri RPM ölçümleri<input name="measurements_spindleRpm" inputmode="decimal" placeholder="Örn. 15990; 16000; 16010"></label>
    </div><p class="hint">Belirsizlik hesabı için her girilen seride en az iki ölçüm gerekir. Serileri noktalı virgülle ayırın; boş bırakılan alanlar analize katılmaz.</p></fieldset>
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
        ${renderSpindleSpeedProfileSummary(result.spindleProfile, fmt)}
        ${renderCalculationTraceList(result.traces)}
        ${(() => {
          const measured = ["yarnTex", "twistTpm", "spindleRpm"].some(key => String(values["measurements_" + key] ?? "").trim());
          if (!measured) return "";
          const uncertainty = calculateTwistMeasurementErrorPropagation(engine, values);
          const labels = {
            tpi: ["TPI dönüşümü", "TPI"], nm: ["Nm karşılığı", "Nm"], ne: ["Ne karşılığı", "Ne"],
            metricCoefficient: ["Metrik büküm katsayısı", "αm"],
            englishCoefficient: ["İngiliz büküm katsayısı", "αe"],
            delivery: ["Teorik çıkış hızı", "m/dak"]
          };
          return `<h3>Tekrarlı ölçümlerin büküm sonuçlarına belirsizlik yayılımı</h3>
            <p class="hint">Yalnızca girilen tekrarlı seriler kullanılır. Bağımsız girdiler varsayımıyla birinci derece RSS ve beş adımlı merkezî fark türevleri uygulanır.</p>
            <div class="table-wrap"><table><thead><tr><th>Çıktı</th><th>Nominal</th><th>Birleşik std. belirsizlik</th><th>Bağıl etki</th><th>Katılan ölçüm serisi</th><th>Türev adım farkı (maks. %)</th></tr></thead><tbody>
            ${Object.entries(uncertainty.outputs).map(([key, item]) => {
              const [label, unit] = labels[key];
              return `<tr><td>${label}</td><td>${fmt(item.nominal)} ${unit}</td><td>${fmt(item.combinedStandardUncertainty)} ${unit}</td><td>%${fmt(item.relativePercent)}</td><td>${item.contributingInputCount}</td><td>${fmt(uncertainty.derivativeStability[key].maxAdjacentChangePercent)}</td></tr>`;
            }).join("")}
            </tbody></table></div>
            <p class="hint">Yöntem: birinci derece RSS, ölçüm serilerinin örnek standart sapmaları ve sayısal türevler. Korelasyonlar, sistematik hata, kalibrasyon belirsizliği, güven aralığı veya makine toleransı içermez; ölçüm serilerinin bağımsız olduğu varsayılır.</p>`;
        })()}
        <p class="hint">Kapanış farkları: büküm ${fmt(result.closure.twistTpmDifference)} TPM · çıkış hızı ${fmt(result.closure.deliveryMMinDifference)} m/dak · iğ devri ${fmt(result.closure.spindleRpmDifference)} RPM. Sıfıra yakın farklar sayısal yuvarlama etkisi taşıyabilir; tolerans veya makine kabul limiti tanımlanmaz.</p>
        <p class="hint">Kullanılan katsayı formülleri: αm = TPM × √tex / 1000 · αe = TPI / √Ne. Nm ve Ne karşılıkları mevcut kanonik tex dönüşümlerinden alınır.</p>`;
      output.hidden = false;
      const saved = saveCalculationHistory(storage, {
        calculationId: "ring.twist.calculation-workflow",
        label: "Büküm ve büküm katsayısı",
        value: result.metricCoefficient,
        outputUnit: "αm",
        inputs: { yarnTex: result.values.yarnTex, twistTpm: result.values.twistTpm, spindleRpm: result.values.spindleRpm, spindleProfile: result.spindleProfile },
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
