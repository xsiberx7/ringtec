import { clearCalculationHistory, getCalculationHistoryStorage, getCalculationHistoryStorageStatus, readCalculationHistory, saveCalculationHistory } from "../core/calculation-history.js";
import { renderCalculationTraceList } from "./calculation-trace.js";

const fmt = value => new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 4 }).format(value);
const units = ["tex", "dtex", "Nm", "Ne"];
const safe = value => String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));

export function calculateYarnCountConversion(engine, { value, fromUnit, toUnit }) {
  const amount = Number(String(value ?? "").trim().replace(",", "."));
  if (!Number.isFinite(amount) || amount <= 0) throw new Error("İplik numarası sıfırdan büyük, geçerli bir sayı olmalıdır.");
  if (!units.includes(fromUnit) || !units.includes(toUnit)) throw new Error("Desteklenmeyen iplik numarası birimi.");
  const traces = [];
  const toTex = engine.run("ring.count.to-tex", { value: amount, unit: fromUnit.toLowerCase() });
  traces.push(toTex);
  let result = toTex.value;
  if (toUnit !== "tex") {
    const calculationId = { dtex: "ring.count.from-tex.dtex", Nm: "ring.count.from-tex.nm", Ne: "ring.count.from-tex.ne" }[toUnit];
    const converted = engine.run(calculationId, { tex: result });
    traces.push(converted);
    result = converted.value;
  }
  return Object.freeze({ value: result, traces: Object.freeze(traces) });
}

export function convertYarnCount(engine, values) {
  return calculateYarnCountConversion(engine, values).value;
}

function renderHistory(storage) {
  const entries = readCalculationHistory(storage, "ring.count.conversion-workflow");
  if (!entries.length) return '<p class="hint">Henüz kaydedilmiş hesaplama yok. Sonuçlar bu cihazda saklanır.</p>';
  return `<ul class="calculation-history-list">${entries.slice(0, 8).map(entry => `
    <li><span><strong>${fmt(entry.value)} ${safe(entry.outputUnit)}</strong><small>${safe(entry.inputs.value)} ${safe(entry.inputs.fromUnit)} → ${safe(entry.inputs.toUnit)} · ${safe(new Date(entry.timestamp).toLocaleString("tr-TR"))}</small></span></li>`).join("")}</ul>`;
}

export function renderYarnCountConversionScreen(engine, app) {
  const storage = getCalculationHistoryStorage();
  app.innerHTML = `
<section class="panel">
  <div class="panel-heading"><div><p class="eyebrow">RIETER RING · İPLİK NUMARASI</p><h2>İplik numarası dönüşümü</h2></div><span class="pill">Ortak hesaplama motoru</span></div>
  <p class="intro">Ne, Nm, tex ve dtex sistemleri arasında iplik doğrusal yoğunluğunu dönüştürün. Dönüşüm, seçtiğiniz giriş ve hedef birimleriyle yapılır.</p>
  <form id="count-conversion-form" novalidate>
    <fieldset><legend>Dönüşüm değerleri</legend><div class="grid">
      <label>İplik numarası<input name="value" inputmode="decimal" placeholder="İplik numarasını girin" required></label>
      <label>Giriş birimi<select name="fromUnit"><option value="tex">tex</option><option value="dtex">dtex</option><option value="Nm">Nm</option><option value="Ne">Ne</option></select></label>
      <label>Hedef birim<select name="toUnit"><option value="Ne">Ne</option><option value="Nm">Nm</option><option value="tex">tex</option><option value="dtex">dtex</option></select></label>
    </div></fieldset>
    <button class="primary" type="submit">Numarayı dönüştür</button>
    <p id="count-conversion-error" class="error" role="alert" hidden></p>
  </form>
  <section id="count-conversion-result" class="results" aria-live="polite" hidden></section>
  <section class="subpanel"><div class="panel-heading"><h3>Son hesaplamalar</h3><button class="secondary-button" id="clear-count-history" type="button">Geçmişi temizle</button></div><div id="count-history">${renderHistory(storage)}</div><p class="hint" id="count-history-status" role="status"></p></section>
  <p class="disclaimer">Dönüşümde Ne için 590,5 sabiti kullanılır. Her ara adımın formülü, sürümü ve varsayımları sonuçta gösterilir. Geçmiş yalnızca bu cihazın yerel depolamasında tutulur.</p>
</section>`;
  const form = app.querySelector("#count-conversion-form");
  const error = app.querySelector("#count-conversion-error");
  const output = app.querySelector("#count-conversion-result");
  const history = app.querySelector("#count-history");
  const historyStatus = app.querySelector("#count-history-status");
  const storageStatus = getCalculationHistoryStorageStatus(storage);
  historyStatus.textContent = storageStatus.message;
  app.querySelector("#clear-count-history").addEventListener("click", () => {
    const cleared = clearCalculationHistory(storage, "ring.count.conversion-workflow");
    historyStatus.textContent = cleared ? "" : "Geçmiş temizlenemedi. Cihaz depolama alanını kontrol edin.";
    history.innerHTML = renderHistory(storage);
  });
  form.addEventListener("submit", event => {
    event.preventDefault(); error.hidden = true; output.hidden = true;
    try {
      const values = Object.fromEntries(new FormData(form).entries());
      const calculation = calculateYarnCountConversion(engine, values);
      const input = Number(String(values.value).trim().replace(",", "."));
      output.innerHTML = `<div class="result-heading"><div><p class="eyebrow">HESAPLAMA SONUCU</p><h3>İplik numarası dönüşümü</h3></div><span class="pill">İzlenebilir hesap</span></div>
        <div class="results-grid"><article class="metric"><span>Giriş değeri</span><strong>${fmt(input)} ${safe(values.fromUnit)}</strong></article>
        <article class="metric featured"><span>Dönüştürülmüş değer</span><strong>${fmt(calculation.value)} ${safe(values.toUnit)}</strong></article></div>
        ${renderCalculationTraceList(calculation.traces)}`;
      output.hidden = false;
      const saved = saveCalculationHistory(storage, {
        calculationId: "ring.count.conversion-workflow",
        label: "İplik numarası dönüşümü",
        value: calculation.value,
        outputUnit: values.toUnit,
        inputs: { value: values.value, fromUnit: values.fromUnit, toUnit: values.toUnit },
        timestamp: new Date().toISOString()
      });
      historyStatus.textContent = saved ? "" : "Hesaplama yapıldı ancak geçmişe kaydedilemedi. Cihaz depolama alanını kontrol edin.";
      history.innerHTML = renderHistory(storage);
    } catch (err) {
      error.textContent = err instanceof Error ? err.message : "Dönüşüm yapılamadı.";
      error.hidden = false;
    }
  });
}
