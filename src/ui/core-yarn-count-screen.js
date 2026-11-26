import { clearCalculationHistory, getCalculationHistoryStorage, getCalculationHistoryStorageStatus, readCalculationHistory, saveCalculationHistory } from "../core/calculation-history.js";
import { renderCalculationTraceList } from "./calculation-trace.js";

const units = ["Nm", "Ne", "Tex", "dTex"];
const fmt = value => new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 4 }).format(value);
const esc = value => String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const number = (value, label, allowZero = false) => {
  const n = Number(String(value ?? "").trim().replace(",", "."));
  if (!Number.isFinite(n) || (allowZero ? n < 0 || n > 100 : n <= 0)) throw new Error(allowZero ? label + " 0–100 arasında olmalıdır." : label + " sıfırdan büyük, geçerli bir sayı olmalıdır.");
  return n;
};

function toTexTrace(engine, value, unit) {
  return engine.run("ring.count.to-tex", { value, unit: unit.toLowerCase() });
}
function fromTexTrace(engine, tex, unit) {
  if (unit === "Tex") return null;
  const id = { dTex:"ring.count.from-tex.dtex", Nm:"ring.count.from-tex.nm", Ne:"ring.count.from-tex.ne" }[unit];
  return engine.run(id, { tex });
}

export function calculateCoreYarnFromFinalCount(engine, input) {
  if (!units.includes(input.countUnit) || !units.includes(input.componentUnit)) throw new Error("Numara birimi seçimi geçersiz.");
  const totalCount = number(input.totalCount, "Nihai iplik numarası");
  const elastanePercent = number(input.elastanePercent, "Nihai elastan yüzdesi");
  if (elastanePercent >= 100) throw new Error("Özlü iplikte elastan oranı 100% değerinden küçük olmalıdır.");
  const traces = [];
  const totalTrace = toTexTrace(engine, totalCount, input.countUnit);
  traces.push(totalTrace);
  const sheathTrace = engine.run("ring.core-yarn.sheath-tex", { totalYarnTex: totalTrace.value, elastanePercent });
  const elastaneTrace = engine.run("ring.core-yarn.elastane-tex", { totalYarnTex: totalTrace.value, elastanePercent });
  traces.push(sheathTrace, elastaneTrace);
  const sheathCountTrace = fromTexTrace(engine, sheathTrace.value, input.componentUnit);
  const elastaneCountTrace = fromTexTrace(engine, elastaneTrace.value, input.componentUnit);
  if (sheathCountTrace) traces.push(sheathCountTrace);
  if (elastaneCountTrace) traces.push(elastaneCountTrace);
  const result = Object.freeze({
    totalCount, countUnit:input.countUnit, totalYarnTex:totalTrace.value,
    elastanePercent, sheathPercent:100-elastanePercent,
    sheathTex:sheathTrace.value, elastaneTex:elastaneTrace.value,
    componentUnit:input.componentUnit,
    sheathCountEquivalent:sheathCountTrace?.value ?? sheathTrace.value,
    elastaneCountEquivalent:elastaneCountTrace?.value ?? elastaneTrace.value
  });
  return Object.freeze({ result, traces:Object.freeze(traces) });
}

export function calculateCoreYarnFromComponents(engine, input) {
  if (!units.includes(input.sheathUnit) || !units.includes(input.undraftedElastaneUnit) || !units.includes(input.outputUnit)) throw new Error("Numara birimi seçimi geçersiz.");
  const sheathValue = number(input.sheathValue, "Kılıf numarası");
  const undraftedElastaneValue = number(input.undraftedElastaneValue, "Beslenen elastan numarası");
  const elastaneDraftRatio = number(input.elastaneDraftRatio, "Elastan çekim oranı");
  if (elastaneDraftRatio <= 1) throw new Error("Elastan çekim oranı 1'den büyük olmalıdır.");
  const traces = [];
  const sheathTrace = toTexTrace(engine, sheathValue, input.sheathUnit);
  const undraftedTrace = toTexTrace(engine, undraftedElastaneValue, input.undraftedElastaneUnit);
  const finalElastaneTrace = engine.run("ring.core-yarn.final-elastane-from-draft", {
    undraftedElastaneTex:undraftedTrace.value, draftRatio:elastaneDraftRatio
  });
  const totalTrace = engine.run("ring.core-yarn.total-tex-from-components", {
    sheathTex:sheathTrace.value, undraftedElastaneTex:undraftedTrace.value, elastaneDraftRatio
  });
  const percentTrace = engine.run("ring.core-yarn.elastane-percent-from-tex", {
    totalYarnTex:totalTrace.value, finalElastaneTex:finalElastaneTrace.value
  });
  const outputTrace = fromTexTrace(engine, totalTrace.value, input.outputUnit);
  traces.push(sheathTrace, undraftedTrace, finalElastaneTrace, totalTrace, percentTrace);
  if (outputTrace) traces.push(outputTrace);
  const result = Object.freeze({
    sheathTex:sheathTrace.value, undraftedElastaneTex:undraftedTrace.value,
    elastaneDraftRatio, finalElastaneTex:finalElastaneTrace.value,
    totalYarnTex:totalTrace.value, elastanePercent:percentTrace.value,
    sheathPercent:100-percentTrace.value, outputUnit:input.outputUnit,
    totalYarnCount:outputTrace?.value ?? totalTrace.value
  });
  return Object.freeze({ result, traces:Object.freeze(traces) });
}

function historyMarkup(storage) {
  const entries = readCalculationHistory(storage, "ring.core-yarn.count-workflow");
  if (!entries.length) return '<p class="hint">Henüz kaydedilmiş özlü iplik numarası hesabı yok.</p>';
  return `<ul class="calculation-history-list">${entries.slice(0, 8).map(e => `<li><span><strong>${fmt(e.value)} ${esc(e.outputUnit)}</strong><small>${esc(e.label)} · ${esc(new Date(e.timestamp).toLocaleString("tr-TR"))}</small></span></li>`).join("")}</ul>`;
}

export function renderCoreYarnCountScreen(engine, app) {
  const storage = getCalculationHistoryStorage();
  app.innerHTML = `
<section class="panel">
 <div class="panel-heading"><div><p class="eyebrow">RIETER RING · ÖZLÜ İPLİK MÜHENDİSLİĞİ</p><h2>Özlü iplik numarası ve bileşen analizi</h2></div><span class="pill">Kütle dengesi</span></div>
 <p class="intro">Nihai iplik numarasından kılıf/elastan bileşenlerini ayırın veya bileşen girdilerinden nihai iplik numarasını hesaplayın. Bütün numaralar önce tex'e dönüştürülür.</p>
 <section class="subpanel"><h3>1. Nihai iplik numarasından bileşen hesabı</h3>
 <form id="core-count-final-form" novalidate><div class="grid">
 <label>Nihai iplik numarası<input name="totalCount" inputmode="decimal" required></label>
 <label>Nihai iplik birimi<select name="countUnit"><option>Nm</option><option>Ne</option><option>Tex</option><option>dTex</option></select></label>
 <label>Nihai elastan oranı (%)<input name="elastanePercent" inputmode="decimal" required></label>
 <label>Bileşen eşdeğer numara birimi<select name="componentUnit"><option>Tex</option><option>dTex</option><option>Nm</option><option>Ne</option></select></label>
 </div><button class="primary" type="submit">Bileşenleri hesapla</button><p class="error" id="core-count-final-error" role="alert" hidden></p></form>
 <section id="core-count-final-result" class="results" aria-live="polite" hidden></section></section>
 <section class="subpanel"><h3>2. Kılıf ve beslenen elastandan nihai numara</h3>
 <form id="core-count-components-form" novalidate><div class="grid">
 <label>Kılıf numarası<input name="sheathValue" inputmode="decimal" required></label>
 <label>Kılıf birimi<select name="sheathUnit"><option>Tex</option><option>dTex</option><option>Nm</option><option>Ne</option></select></label>
 <label>Beslenen (çekim öncesi) elastan numarası<input name="undraftedElastaneValue" inputmode="decimal" required></label>
 <label>Elastan birimi<select name="undraftedElastaneUnit"><option>dTex</option><option>Tex</option><option>Nm</option><option>Ne</option></select></label>
 <label>Elastan çekim oranı<input name="elastaneDraftRatio" inputmode="decimal" required></label>
 <label>Nihai numara birimi<select name="outputUnit"><option>Nm</option><option>Ne</option><option>Tex</option><option>dTex</option></select></label>
 </div><p class="hint">Çekim oranı = ring çıkış hızı / elastan besleme hızı. Oran 1'den büyük olmalıdır. Kılıf değeri nihai iplikteki kılıf bileşenini temsil eder.</p>
 <button class="primary" type="submit">Nihai iplik numarasını hesapla</button><p class="error" id="core-count-components-error" role="alert" hidden></p></form>
 <section id="core-count-components-result" class="results" aria-live="polite" hidden></section></section>
 <section class="subpanel"><div class="panel-heading"><h3>Son hesaplamalar</h3><button class="secondary-button" id="clear-core-count-history" type="button">Geçmişi temizle</button></div><div id="core-count-history">${historyMarkup(storage)}</div><p class="hint" id="core-count-history-status" role="status"></p></section>
 <p class="disclaimer">Bileşen numara eşdeğerleri doğrusal yoğunluk gösterimidir; bileşenlerin ayrı ayrı ring ipliği olarak üretildiği anlamına gelmez. Elastan çekim oranı açıkça tanımlanmıştır. Makine modeline özgü ayar veya uygunluk onayı verilmez; değerler ölçülmüş veya doğrulanmış kullanıcı girdileri olmalıdır.</p>
</section>`;
  const history = app.querySelector("#core-count-history");
  const status = app.querySelector("#core-count-history-status");
  status.textContent = getCalculationHistoryStorageStatus(storage).message;
  const refresh = () => { history.innerHTML = historyMarkup(storage); };
  app.querySelector("#clear-core-count-history").addEventListener("click", () => {
    status.textContent = clearCalculationHistory(storage, "ring.core-yarn.count-workflow") ? "" : "Geçmiş temizlenemedi. Cihaz depolama alanını kontrol edin.";
    refresh();
  });
  const bind = (formId, errorId, outputId, calculate, label, outputUnit, renderResult) => {
    const form = app.querySelector("#" + formId), error = app.querySelector("#" + errorId), output = app.querySelector("#" + outputId);
    form.addEventListener("submit", event => {
      event.preventDefault(); error.hidden = true; output.hidden = true;
      try {
        const input = Object.fromEntries(new FormData(form).entries()), calculation = calculate(engine, input);
        output.innerHTML = renderResult(calculation.result) + renderCalculationTraceList(calculation.traces);
        output.hidden = false;
        const saved = saveCalculationHistory(storage, {
          calculationId: "ring.core-yarn.count-workflow", label,
          value: calculation.result.totalYarnCount ?? calculation.result.totalYarnTex,
          outputUnit: outputUnit(input), inputs: input, timestamp: new Date().toISOString()
        });
        status.textContent = saved ? "" : "Hesaplama tamamlandı ancak geçmişe kaydedilemedi.";
        refresh();
      } catch (err) { error.textContent = err instanceof Error ? err.message : "Hesaplama yapılamadı."; error.hidden = false; }
    });
  };
  bind("core-count-final-form","core-count-final-error","core-count-final-result",calculateCoreYarnFromFinalCount,"Nihai numaradan bileşen hesabı",()=> "Tex",r=>`
   <div class="result-heading"><div><p class="eyebrow">BİLEŞEN ANALİZİ</p><h4>Nihai iplik kütle dengesi</h4></div><span class="pill">Tex temelli</span></div>
   <div class="results-grid"><article class="metric"><span>Toplam iplik</span><strong>${fmt(r.totalYarnTex)} tex</strong><small>${fmt(r.totalCount)} ${esc(r.countUnit)}</small></article>
   <article class="metric"><span>Kılıf bileşeni</span><strong>${fmt(r.sheathTex)} tex</strong><small>${fmt(r.sheathCountEquivalent)} ${esc(r.componentUnit)} eşdeğeri · ${fmt(r.sheathPercent)}%</small></article>
   <article class="metric"><span>Final elastan</span><strong>${fmt(r.elastaneTex)} tex</strong><small>${fmt(r.elastaneCountEquivalent)} ${esc(r.componentUnit)} eşdeğeri · ${fmt(r.elastanePercent)}%</small></article></div>
   <p class="hint">Kontrol: kılıf + final elastan = ${fmt(r.sheathTex+r.elastaneTex)} tex.</p>`);
  bind("core-count-components-form","core-count-components-error","core-count-components-result",calculateCoreYarnFromComponents,"Bileşenlerden nihai numara",i=>i.outputUnit,r=>`
   <div class="result-heading"><div><p class="eyebrow">NİHAİ İPLİK SONUCU</p><h4>Çekim sonrası bileşen dengesi</h4></div><span class="pill">Tex temelli</span></div>
   <div class="results-grid"><article class="metric featured"><span>Nihai iplik numarası</span><strong>${fmt(r.totalYarnCount)} ${esc(r.outputUnit)}</strong><small>${fmt(r.totalYarnTex)} tex toplam</small></article>
   <article class="metric"><span>Kılıf</span><strong>${fmt(r.sheathTex)} tex</strong><small>${fmt(r.sheathPercent)}%</small></article>
   <article class="metric"><span>Final elastan</span><strong>${fmt(r.finalElastaneTex)} tex</strong><small>${fmt(r.elastanePercent)}%</small></article>
   <article class="metric"><span>Beslenen elastan</span><strong>${fmt(r.undraftedElastaneTex)} tex</strong><small>Çekim oranı: ${fmt(r.elastaneDraftRatio)} kat</small></article></div>
   <p class="hint">Kontrol: kılıf + final elastan = ${fmt(r.sheathTex+r.finalElastaneTex)} tex.</p>`);
}
