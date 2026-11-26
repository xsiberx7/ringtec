import { parseLocalizedNumber, formatDuration } from "./roving-runtime-form.js";
import { validateSpindleCounts, validatePercentRange } from "./input-validation.js";
import { clearCalculationHistory, getCalculationHistoryStorage, readCalculationHistory, saveCalculationHistory } from "../core/calculation-history.js";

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
  for (const id of planIds) {
    const trace = engine.run("ring.production.target-plan." + id, values);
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

function safe(value) { return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }

function renderProductionTraceList(traces) {
  return `<div class="trace-list"><h4>Formül ve hesaplama izi</h4>${traces.map((trace, index) => `<article class="trace-step"><strong>${index + 1}. ${safe(trace.calculationId)}</strong><span>Formül: ${safe(trace.formula)}</span><span>Sürüm: ${safe(trace.version)} · Çıktı birimi: ${safe(trace.unit)}</span><span>Girdiler: ${safe(JSON.stringify(trace.inputs))}</span><span>Kaynak: ${trace.source ? safe(trace.source) : "Tanımlı kaynak yok"}</span><span>Varsayımlar: ${trace.assumptions.length ? safe(trace.assumptions.join("; ")) : "Ek varsayım belirtilmemiş"}</span></article>`).join("")}</div>`;
}

function renderProductionHistory(storage) {
  const entries = readCalculationHistory(storage).filter(entry => entry.calculationId === "ring.production.target-plan.workflow");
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
    <button class="primary" type="submit">Hedef üretim planını hesapla</button>
    <p id="target-production-error" class="error" role="alert" hidden></p>
  </form>
  <section id="target-production-result" class="results" aria-live="polite" hidden></section>
  <section class="subpanel"><div class="panel-heading"><h3>Son hedef üretim hesaplamaları</h3><button class="secondary-button" id="clear-target-production-history" type="button">Geçmişi temizle</button></div><div id="target-production-history">${renderProductionHistory(storage)}</div></section>
  <p class="disclaimer">Ön üretim planlama tahminidir; ölçülmüş gerçek üretim veya makine ayarı önerisi değildir. Çıkış hızı RPM / TPM bağıntısından hesaplanır. Süre kesintisiz senaryo üretim hızına göre tahmindir. Takım, aktif her iğde bir tam kops ve eşit net kops gramajı varsayar. Rieter modelinin teknik sınırları ve proses uygunluğu ayrıca doğrulanmalıdır.</p>
</section>`;
  const form = app.querySelector("#target-production-form");
  const error = app.querySelector("#target-production-error");
  const output = app.querySelector("#target-production-result");
  const history = app.querySelector("#target-production-history");
  app.querySelector("#clear-target-production-history").addEventListener("click", () => {
    if (readCalculationHistory(storage).some(entry => entry.calculationId === "ring.production.target-plan.workflow")) clearCalculationHistory(storage);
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
        ${renderProductionTraceList(result.traces)}`;
      output.hidden = false;
      saveCalculationHistory(storage, { calculationId: "ring.production.target-plan.workflow", label: "Hedef üretim ve takım planı", value: result.requiredTeams, outputUnit: "takım", inputs: result.values, timestamp: new Date().toISOString() });
      history.innerHTML = renderProductionHistory(storage);
    } catch (err) {
      error.textContent = err instanceof Error ? err.message : "Hesaplama yapılamadı.";
      error.hidden = false;
    }
  });
}
