import { parseLocalizedNumber, formatDuration } from "./roving-runtime-form.js";
import { renderCalculationTraceList } from "./calculation-trace.js";
import { validateSpindleCounts, validatePercentRange } from "./input-validation.js";
import { clearCalculationHistory, getCalculationHistoryStorage, getCalculationHistoryStorageStatus, readCalculationHistory, saveCalculationHistory } from "../core/calculation-history.js";

const fmt = value => new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 3 }).format(value);
const planIds = ["required-teams", "remaining-net-kg", "net-kg-per-team", "planned-surplus-kg", "theoretical-kg-per-hour", "saleable-kg-per-hour", "runtime-minutes", "delivery-speed"];

export function calculateTargetProductionPlan(engine, raw) {
  const countTrace = engine.run("ring.count.to-tex", {
    value: parseLocalizedNumber(raw.yarnCount, "İplik numarası"),
    unit: raw.yarnUnit
  });
  const yarnTex = countTrace.value;
  const values = {
    machineSpindleCount: parseLocalizedNumber(raw.machineSpindleCount, "Makinenin toplam iğ sayısı"),
    activeSpindleCount: parseLocalizedNumber(raw.activeSpindleCount, "Aktif iğ sayısı"),
    yarnTex,
    spindleRpm: parseLocalizedNumber(raw.spindleRpm, "İğ devri"),
    twistTpm: parseLocalizedNumber(raw.twistTpm, "Büküm TPM"),
    fullCopNetGrams: parseLocalizedNumber(raw.fullCopNetGrams, "Tam kops net ağırlığı"),
    targetNetKg: parseLocalizedNumber(raw.targetNetKg, "Hedef net üretim"),
    currentNetKg: parseLocalizedNumber(raw.currentNetKg, "Mevcut net üretim"),
    efficiencyPercent: parseLocalizedNumber(raw.efficiencyPercent, "Verim senaryosu"),
    wastePercent: parseLocalizedNumber(raw.wastePercent, "Fire/kayıp senaryosu")
  };
  validateSpindleCounts(values.machineSpindleCount, values.activeSpindleCount);
  validatePercentRange(values.efficiencyPercent, "Verim senaryosu");
  validatePercentRange(values.wastePercent, "Fire/kayıp senaryosu");
  if (values.targetNetKg <= 0) throw new Error("Hedef net üretim sıfırdan büyük olmalıdır.");
  if (values.currentNetKg < 0) throw new Error("Mevcut net üretim negatif olamaz.");
  const traces = [countTrace];
  const result = {};
  const teamInputs = {
    machineSpindleCount: values.machineSpindleCount, activeSpindleCount: values.activeSpindleCount,
    fullCopNetGrams: values.fullCopNetGrams, targetNetKg: values.targetNetKg, currentNetKg: values.currentNetKg
  };
  const remainingInputs = { targetNetKg: values.targetNetKg, currentNetKg: values.currentNetKg };
  const perTeamInputs = { activeSpindleCount: values.activeSpindleCount, fullCopNetGrams: values.fullCopNetGrams };
  const rateInputs = {
    machineSpindleCount: values.machineSpindleCount, activeSpindleCount: values.activeSpindleCount,
    yarnTex: values.yarnTex, spindleRpm: values.spindleRpm, twistTpm: values.twistTpm,
    efficiencyPercent: values.efficiencyPercent, wastePercent: values.wastePercent
  };
  const runtimeInputs = { ...rateInputs, targetNetKg: values.targetNetKg, currentNetKg: values.currentNetKg };
  const inputsById = {
    "required-teams": teamInputs, "remaining-net-kg": remainingInputs,
    "net-kg-per-team": perTeamInputs, "planned-surplus-kg": teamInputs,
    "theoretical-kg-per-hour": rateInputs, "saleable-kg-per-hour": rateInputs,
    "runtime-minutes": runtimeInputs,
    "delivery-speed": { spindleRpm: values.spindleRpm, twistTpm: values.twistTpm }
  };
  for (const id of planIds) {
    const trace = engine.run("ring.production.target-plan." + id, inputsById[id]);
    traces.push(trace);
    result[id] = trace.value;
  }
  return Object.freeze({
    requiredTeams: result["required-teams"],
    remainingNetKg: result["remaining-net-kg"],
    saleableKgPerTeam: result["net-kg-per-team"],
    plannedSurplusKg: result["planned-surplus-kg"],
    theoreticalKgPerHour: result["theoretical-kg-per-hour"],
    saleableKgPerHour: result["saleable-kg-per-hour"],
    runtimeMinutes: result["runtime-minutes"],
    deliverySpeedMMin: result["delivery-speed"],
    activeSpindleCount: values.activeSpindleCount,
    values: Object.freeze({ ...values, yarnCount: parseLocalizedNumber(raw.yarnCount, "İplik numarası"), yarnUnit: raw.yarnUnit }),
    traces: Object.freeze(traces)
  });
}

export function calculateTargetProductionMeasurementUncertainty(engine, raw) {
  const fields = [
    ["yarnCount", "İplik numarası", raw.yarnUnit],
    ["spindleRpm", "İğ devri", "RPM"],
    ["twistTpm", "Büküm", "TPM"],
    ["fullCopNetGrams", "Tam kops net ağırlığı", "g"],
    ["efficiencyPercent", "Verim senaryosu", "%"],
    ["wastePercent", "Fire/kayıp senaryosu", "%"]
  ];
  const inputs = [];
  for (const [key, label, unit] of fields) {
    const source = String(raw["measurements_" + key] ?? "").trim();
    if (!source) continue;
    const tokens = source.split(";");
    if (tokens.length < 2 || tokens.some(token => !token.trim())) {
      throw new Error(label + " ölçüm serisi en az iki noktalı virgülle ayrılmış ölçüm içermelidir.");
    }
    const values = tokens.map((token, index) => {
      const value = parseLocalizedNumber(token.trim(), label + " ölçüm " + (index + 1));
      if (key === "efficiencyPercent") {
        if (value <= 0 || value > 100) throw new Error(label + " ölçümleri 0'dan büyük ve 100 veya daha küçük olmalıdır.");
      } else if (key === "wastePercent") {
        if (value < 0 || value >= 100) throw new Error(label + " ölçümleri 0 veya daha büyük ve 100'den küçük olmalıdır.");
      } else if (value <= 0) throw new Error(label + " ölçümleri sıfırdan büyük olmalıdır.");
      return value;
    });
    const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
    const sampleStandardDeviation = Math.sqrt(values.reduce((sum, value) =>
      sum + (value - mean) ** 2, 0) / (values.length - 1));
    inputs.push(Object.freeze({ key, label, unit, count: values.length, mean, sampleStandardDeviation }));
  }
  if (!inputs.length) throw new Error("Belirsizlik analizi için en az bir tekrarlı ölçüm serisi girilmelidir.");
  const base = Object.fromEntries(fields.map(([key]) =>
    [key, parseLocalizedNumber(raw[key], fields.find(item => item[0] === key)[1])]));
  const evaluate = sample => {
    const result = calculateTargetProductionPlan(engine, { ...raw, ...sample });
    return {
      saleableKgPerTeam: result.saleableKgPerTeam,
      theoreticalKgPerHour: result.theoreticalKgPerHour,
      saleableKgPerHour: result.saleableKgPerHour,
      runtimeMinutes: result.runtimeMinutes,
      deliverySpeedMMin: result.deliverySpeedMMin
    };
  };
  const nominal = evaluate(base);
  const relativeStepFactors = Object.freeze([1e-3, 3e-4, 1e-4, 3e-5, 1e-5]);
  const derivatives = Object.fromEntries(Object.keys(nominal).map(key => [key, []]));
  const inputEffects = inputs.map(input => {
    const outputEffects = {};
    for (const key of Object.keys(nominal)) {
      const series = relativeStepFactors.map(factor => {
        const step = Math.max(Math.abs(base[input.key]) * factor, 1e-8);
        const lowValue = base[input.key] - step;
        const highValue = base[input.key] + step;
        const lowerAllowed = input.key === "wastePercent" ? lowValue >= 0 :
          input.key === "efficiencyPercent" ? lowValue > 0 : lowValue > 0;
        const upperAllowed = input.key === "wastePercent" ? highValue < 100 :
          input.key === "efficiencyPercent" ? highValue <= 100 : true;
        let derivative;
        if (lowerAllowed && upperAllowed) {
          const low = evaluate({ [input.key]: lowValue })[key];
          const high = evaluate({ [input.key]: highValue })[key];
          derivative = (high - low) / (2 * step);
        } else if (upperAllowed) {
          const high = evaluate({ [input.key]: highValue })[key];
          derivative = (high - nominal[key]) / step;
        } else if (lowerAllowed) {
          const low = evaluate({ [input.key]: lowValue })[key];
          derivative = (nominal[key] - low) / step;
        } else throw new Error(input.label + " türev adımı geçerli giriş aralığında oluşturulamadı.");
        if (!Number.isFinite(derivative)) throw new Error("Üretim belirsizlik analizi sonlu türev üretemedi.");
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
  const derivativeStability = {};
  const outputs = Object.fromEntries(Object.keys(nominal).map(key => {
    const variance = inputs.reduce((sum, input, index) =>
      sum + (derivatives[key][index] * input.sampleStandardDeviation) ** 2, 0);
    const combinedStandardUncertainty = Math.sqrt(variance);
    const relativePercent = nominal[key] === 0 ? null :
      combinedStandardUncertainty / Math.abs(nominal[key]) * 100;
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

function safe(value) { return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }

function renderProductionHistory(storage) {
  const entries = readCalculationHistory(storage, "ring.production.target-plan.workflow");
  if (!entries.length) return '<p class="hint">Henüz kaydedilmiş hedef üretim hesabı yok. Kayıtlar bu cihazda tutulur.</p>';
  return `<ul class="calculation-history-list">${entries.slice(0, 8).map(entry => `<li><span><strong>${fmt(entry.value)} ${safe(entry.outputUnit)}</strong><small>${safe(entry.label)} · ${safe(new Date(entry.timestamp).toLocaleString("tr-TR"))}</small></span></li>`).join("")}</ul>`;
}

export function renderTargetProductionScreen(engine, app) {
  const storage = getCalculationHistoryStorage();
  app.innerHTML = `
<section class="panel">
  <div class="panel-heading"><div><p class="eyebrow">RIETER RING · ÜRETİM PLANLAMA</p><h2>Makine öncesi hedef üretim ve takım planı</h2></div><span class="pill">Teorik senaryo</span></div>
  <p class="intro">Makineyi çalıştırmadan; makine, iplik, kops ve üretim varsayımlarını girerek hedef net kilogram için gereken takım sayısını ve tahmini süreyi hesaplayın.</p>
  <form id="target-production-form" novalidate>
    <fieldset><legend>1. Makine değerleri</legend><div class="grid">
      <label>Makine modeli / konfigürasyon (isteğe bağlı)<input name="machineModel" placeholder="Rieter RING modelini yazın"></label>
      <label>Makinenin toplam iğ sayısı<input name="machineSpindleCount" type="number" min="1" step="1" placeholder="Toplam iğ sayısı" required></label>
      <label>Aktif iğ sayısı<input name="activeSpindleCount" type="number" min="1" step="1" placeholder="Aktif iğ sayısı" required></label>
      <label>İğ devri (dev/dak)<input name="spindleRpm" inputmode="decimal" placeholder="RPM" required></label>
      <label>Büküm (TPM)<input name="twistTpm" inputmode="decimal" placeholder="Tur/metre" required></label>
    </div><p class="hint">Makinenizin teknik dokümanında belirtilen toplam iğ sayısını ve hesaplamada kullanılacak aktif iğ sayısını girin. Aktif iğ sayısı toplam iğ sayısını aşamaz.</p></fieldset>
    <fieldset><legend>2. İplik ve kops değerleri</legend><div class="grid">
      <label>İplik numarası<div class="pair"><input name="yarnCount" inputmode="decimal" placeholder="İplik numarası" required><select name="yarnUnit"><option value="ne">Ne</option><option value="nm">Nm</option><option value="tex">tex</option><option value="dtex">dtex</option></select></div></label>
      <label>Bir tam kops net iplik ağırlığı (g)<input name="fullCopNetGrams" inputmode="decimal" placeholder="Masura hariç gram" required></label>
    </div></fieldset>
    <fieldset><legend>3. Hedef ve senaryo değerleri</legend><div class="grid">
      <label>Hedef net üretim (kg)<input name="targetNetKg" inputmode="decimal" placeholder="Hedef kilogram" required></label>
      <label>Mevcut net üretim (kg)<input name="currentNetKg" inputmode="decimal" placeholder="Yoksa 0 girin" required></label>
      <label>Çalışma verimi senaryosu (%)<input name="efficiencyPercent" inputmode="decimal" placeholder="Örnek: 85" required></label>
      <label>Fire / kayıp senaryosu (%)<input name="wastePercent" inputmode="decimal" placeholder="Örnek: 1" required></label>
    </div><p class="hint">Verim; duruş ve çalışma kayıpları için senaryo faktörüdür. Fire net saatlik üretimi azaltır; tam kops net ağırlığından ikinci kez düşülmez.</p></fieldset>
    <fieldset><legend>4. İsteğe bağlı tekrarlı ölçümler</legend><div class="grid">
      <label>İplik numarası ölçümleri<input name="measurements_yarnCount" inputmode="decimal" placeholder="Örn. 19,9; 20; 20,1"></label>
      <label>İğ devri ölçümleri (RPM)<input name="measurements_spindleRpm" inputmode="decimal" placeholder="Örn. 17990; 18000; 18010"></label>
      <label>Büküm ölçümleri (TPM)<input name="measurements_twistTpm" inputmode="decimal" placeholder="Örn. 898; 900; 902"></label>
      <label>Tam kops net ağırlığı ölçümleri (g)<input name="measurements_fullCopNetGrams" inputmode="decimal" placeholder="Örn. 99,8; 100; 100,2"></label>
      <label>Verim senaryosu ölçümleri (%)<input name="measurements_efficiencyPercent" inputmode="decimal" placeholder="Örn. 84; 85; 86"></label>
      <label>Fire/kayıp ölçümleri (%)<input name="measurements_wastePercent" inputmode="decimal" placeholder="Örn. 0,8; 1; 1,2"></label>
    </div><p class="hint">Her girilen seride en az iki ölçüm gerekir. İplik numarası serisi seçilen Ne/Nm/tex/dtex birimindedir. Boş alanlar analize katılmaz.</p></fieldset>
    <button class="primary" type="submit">Hedef üretim planını hesapla</button>
    <p id="target-production-error" class="error" role="alert" hidden></p>
  </form>
  <section id="target-production-result" class="results" aria-live="polite" hidden></section>
  <section class="subpanel"><div class="panel-heading"><h3>Son hedef üretim hesaplamaları</h3><button class="secondary-button" id="clear-target-production-history" type="button">Geçmişi temizle</button></div><div id="target-production-history">${renderProductionHistory(storage)}</div><p class="hint" id="target-production-history-status" role="status"></p></section>
  <p class="disclaimer">Ön üretim planlama tahminidir; ölçülmüş gerçek üretim veya makine ayarı önerisi değildir. Çıkış hızı RPM / TPM bağıntısından hesaplanır. Süre kesintisiz senaryo üretim hızına göre tahmindir. Takım, aktif her iğde bir tam kops ve eşit net kops gramajı varsayar. Rieter modelinin teknik sınırları ve proses uygunluğu ayrıca doğrulanmalıdır.</p>
</section>`;
  const form = app.querySelector("#target-production-form");
  const error = app.querySelector("#target-production-error");
  const output = app.querySelector("#target-production-result");
  const history = app.querySelector("#target-production-history");
  const historyStatus = app.querySelector("#target-production-history-status");
  const storageStatus = getCalculationHistoryStorageStatus(storage);
  historyStatus.textContent = storageStatus.message;
  app.querySelector("#clear-target-production-history").addEventListener("click", () => {
    const cleared = clearCalculationHistory(storage, "ring.production.target-plan.workflow");
    historyStatus.textContent = cleared ? "" : "Geçmiş temizlenemedi. Cihaz depolama alanını kontrol edin.";
    history.innerHTML = renderProductionHistory(storage);
  });
  form.addEventListener("submit", event => {
    event.preventDefault(); error.hidden = true; output.hidden = true;
    if (!form.checkValidity()) { form.reportValidity(); return; }
    try {
      const raw = Object.fromEntries(new FormData(form).entries());
      const result = calculateTargetProductionPlan(engine, raw);
      const model = raw.machineModel.trim();
      output.innerHTML = `
        <div class="result-heading"><div><p class="eyebrow">HESAPLAMA SONUCU</p><h3>Hedef üretim planı</h3></div><span class="pill">Ön üretim tahmini</span></div>
        ${model ? `<p class="hint">Makine: ${model.replace(/[&<>"']/g, "")}</p>` : ""}
        <div class="results-grid">
          <article class="metric featured"><span>Hedefe ulaşmak için gereken takım</span><strong>${fmt(result.requiredTeams)} takım</strong><small>Bir takım = aktif iğlerin tamamında bir dolu kops</small></article>
          <article class="metric"><span>Hedefe kalan net üretim</span><strong>${fmt(result.remainingNetKg)} kg</strong></article>
          <article class="metric"><span>Bir takımın net kops üretimi</span><strong>${fmt(result.saleableKgPerTeam)} kg</strong></article>
          <article class="metric"><span>Takım sayısına göre tahmini fazla</span><strong>${fmt(result.plannedSurplusKg)} kg</strong></article>
          <article class="metric"><span>Teorik üretim</span><strong>${fmt(result.theoreticalKgPerHour)} kg/saat</strong></article>
          <article class="metric"><span>Senaryo net üretim hızı</span><strong>${fmt(result.saleableKgPerHour)} kg/saat</strong></article>
          <article class="metric"><span>Hedef için tahmini süre</span><strong>${fmt(result.runtimeMinutes)} dakika</strong><small>${formatDuration(result.runtimeMinutes)}</small></article>
          <article class="metric"><span>Hesaplanan çıkış hızı</span><strong>${fmt(result.deliverySpeedMMin)} m/dak</strong></article>
          <article class="metric"><span>Bir takımda kops adedi</span><strong>${fmt(result.activeSpindleCount)}</strong></article>
        </div>
        ${renderCalculationTraceList(result.traces)}
        ${(() => {
          const measured = ["yarnCount", "spindleRpm", "twistTpm", "fullCopNetGrams", "efficiencyPercent", "wastePercent"]
            .some(key => String(raw["measurements_" + key] ?? "").trim());
          if (!measured) return "";
          const uncertainty = calculateTargetProductionMeasurementUncertainty(engine, raw);
          const labels = {
            saleableKgPerTeam: ["Bir takım net kütlesi", "kg"],
            theoreticalKgPerHour: ["Teorik üretim hızı", "kg/saat"],
            saleableKgPerHour: ["Senaryo net üretim hızı", "kg/saat"],
            runtimeMinutes: ["Hedef için tahmini süre", "dakika"],
            deliverySpeedMMin: ["Ring çıkış hızı", "m/dak"]
          };
          return `<h3>Tekrarlı ölçümlerin üretim planına belirsizlik yayılımı</h3>
            <p class="hint">Sadece girilen tekrarlı seriler kullanılır. Sayısal türevler ve bağımsız girdiler için birinci derece RSS uygulanır. Tam takım adedi ve takım üstü miktar ayrık/tamsayılı sonuç olduğundan bu tabloda belirsizlik hesabına alınmaz.</p>
            <div class="table-wrap"><table><thead><tr><th>Çıktı</th><th>Nominal</th><th>Birleşik std. belirsizlik</th><th>Bağıl etki</th><th>Seri sayısı</th><th>Türev adım farkı (maks. %)</th></tr></thead><tbody>
            ${Object.entries(uncertainty.outputs).map(([key, item]) => {
              const [label, unit] = labels[key];
              return `<tr><td>${label}</td><td>${fmt(item.nominal)} ${unit}</td><td>${fmt(item.combinedStandardUncertainty)} ${unit}</td><td>${item.relativePercent === null ? "Tanımsız (sıfır sonuç)" : "%" + fmt(item.relativePercent)}</td><td>${item.contributingInputCount}</td><td>${fmt(uncertainty.derivativeStability[key].maxAdjacentChangePercent)}</td></tr>`;
            }).join("")}
            </tbody></table></div>
            <p class="hint">Ölçüm serilerinin bağımsız olduğu varsayılır. Bu yaklaşık analiz; sistematik hata, korelasyon, kalibrasyon belirsizliği, güven aralığı veya Rieter makine kabul limiti değildir. Hedef/mevcut kg değerleri ve aktif iğ adedi sabit kabul edilir.</p>`;
        })()}`;
      output.hidden = false;
      const saved = saveCalculationHistory(storage, { calculationId: "ring.production.target-plan.workflow", label: "Hedef üretim ve takım planı", value: result.requiredTeams, outputUnit: "takım", inputs: result.values, timestamp: new Date().toISOString() });
      historyStatus.textContent = saved ? "" : "Hesaplama yapıldı ancak geçmişe kaydedilemedi. Cihaz depolama alanını kontrol edin.";
      history.innerHTML = renderProductionHistory(storage);
    } catch (err) {
      error.textContent = err instanceof Error ? err.message : "Hesaplama yapılamadı.";
      error.hidden = false;
    }
  });
}
