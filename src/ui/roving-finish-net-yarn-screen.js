/* Bağımsız fitil bitiş ve net iplik hesaplama modülü. */
import { parseLocalizedNumber } from "./roving-runtime-form.js";

const STORAGE_KEY = "ringtex_roving_finish_net_yarn_v1";
const defaults = {
  machineName: "", spindles: "1824", ne: "30", rpm: "18500", twist: "820",
  efficiency: "95", rovingKg: "2.10", wastePct: "2.0"
};
const numericFields = ["spindles", "ne", "rpm", "twist", "efficiency", "rovingKg", "wastePct"];
const fmt = value => new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 2 }).format(value);
const pad = value => String(value).padStart(2, "0");
const localDateTimeValue = date => `${date.getFullYear()}-${pad(date.getMonth()+1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
const formatDate = date => date.toLocaleString("tr-TR", {
  weekday: "long", year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", minute: "2-digit"
});
const field = (label, name, value, unit, type = "number", step = "any") => `
  <label>${label}${unit ? " (" + unit + ")" : ""}
    <input name="${name}" type="${type}" ${type === "number" ? `step="${step}" inputmode="decimal"` : ""} value="${value}" ${name === "machineName" ? 'placeholder="Örn: Ring #01"' : "required"}>
  </label>`;

function renderForm() {
  return `
  <section class="panel roving-finish-module">
    <div class="panel-heading"><div><p class="eyebrow">RINGTEX · FİTİL VE ÜRETİM</p><h2>Fitil bitiş ve net iplik hesabı</h2></div><span class="pill">Çevrim dışı</span></div>
    <p class="intro">Eşit ağırlıktaki fitil bobinleri için tahmini bitiş zamanını, net iplik miktarını ve saatlik üretimi hesaplayın.</p>
    <form id="roving-finish-form" novalidate>
      <fieldset><legend>Makine ve fitil parametreleri</legend><div class="grid">
        ${field("Makine No / Not","machineName",defaults.machineName,"","text")}
        ${field("İğ sayısı","spindles",defaults.spindles,"adet","number","1")}
        ${field("İplik numarası (Ne)","ne",defaults.ne,"Ne")}
        ${field("İğ devri","rpm",defaults.rpm,"dev/dak")}
        ${field("Büküm","twist",defaults.twist,"Tur/m")}
        ${field("Randıman","efficiency",defaults.efficiency,"%")}
        ${field("1 fitil net ağırlığı","rovingKg",defaults.rovingKg,"kg")}
        ${field("Fire / telef oranı","wastePct",defaults.wastePct,"%")}
        <label class="full">Başlangıç / ölçüm tarihi ve saati
          <input name="startTime" type="datetime-local" required>
        </label>
      </div></fieldset>
      <div class="actions"><button class="primary" type="submit">Hesapla</button><button class="secondary-button" type="button" id="roving-finish-share">WhatsApp paylaş</button><button class="secondary-button" type="button" id="roving-finish-reset">Varsayılan değerlere dön</button></div>
      <p id="roving-finish-error" class="error" role="alert" hidden></p>
    </form>
    <section id="roving-finish-results" class="results" aria-live="polite" hidden></section>
    <p class="disclaimer">Sonuçlar girilen değerlere göre teorik tahmindir. Gerçek üretim; makine duruşları, kopuşlar ve proses koşullarına göre değişebilir.</p>
  </section>`;
}

export function renderRovingFinishNetYarnScreen(app) {
  app.innerHTML = renderForm();
  const form = app.querySelector("#roving-finish-form");
  const output = app.querySelector("#roving-finish-results");
  const error = app.querySelector("#roving-finish-error");
  const load = () => {
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); } catch {}
    for (const [name, value] of Object.entries({ ...defaults, ...saved })) {
      if (form.elements[name]) form.elements[name].value = value;
    }
    if (!form.elements.startTime.value) form.elements.startTime.value = localDateTimeValue(new Date());
  };
  const persist = () => {
    const data = Object.fromEntries([...new FormData(form).entries()]);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch {}
  };
  let lastResult = null;
  const calculate = () => {
    const values = {};
    for (const name of numericFields) values[name] = parseLocalizedNumber(form.elements[name].value, name);
    const { spindles, ne, rpm, twist, efficiency, rovingKg, wastePct } = values;
    if (spindles <= 0 || !Number.isInteger(spindles) || ne <= 0 || rpm <= 0 || twist <= 0 || efficiency <= 0 || efficiency > 100 || rovingKg <= 0 || wastePct < 0 || wastePct >= 100) {
      throw new Error("İğ sayısı tam sayı ve pozitif olmalı. Diğer değerler pozitif olmalı; randıman %100'ü, fire ise %99,9'u aşmamalıdır.");
    }
    const totalRoving = spindles * rovingKg;
    const wasteKg = totalRoving * wastePct / 100;
    const netYarn = totalRoving - wasteKg;
    const hourlyKg = (rpm * 60 * spindles * (efficiency / 100)) / (twist * 1000 * 1.693 * ne);
    if (!Number.isFinite(hourlyKg) || hourlyKg <= 0) throw new Error("Saatlik üretim hesaplanamadı. Girdi değerlerini kontrol edin.");
    const totalHours = netYarn / hourlyKg;
    const totalMinutes = Math.round(totalHours * 60);
    const days = Math.floor(totalMinutes / 1440);
    const hours = Math.floor((totalMinutes % 1440) / 60);
    const minutes = totalMinutes % 60;
    const startDate = new Date(form.elements.startTime.value);
    if (!Number.isFinite(startDate.getTime())) throw new Error("Başlangıç tarihini ve saatini kontrol edin.");
    const finishDate = new Date(startDate.getTime() + totalHours * 3600000);
    const result = {
      machine: form.elements.machineName.value.trim() || "Ring Makinesi",
      ...values, totalRoving, wasteKg, netYarn, hourlyKg, totalHours,
      durationText: `${days} gün, ${hours} saat, ${minutes} dk`,
      finishText: formatDate(finishDate)
    };
    output.innerHTML = `
      <div class="result-heading"><div><p class="eyebrow">HESAPLAMA SONUCU</p><h3>${result.machine.replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]))}</h3></div><span class="pill">Teorik tahmin</span></div>
      <div class="results-grid">
        <article class="metric featured"><span>Çıkacak tahmini net iplik</span><strong>${fmt(netYarn)} kg</strong><small>Fire düşülmüş net miktar</small></article>
        <article class="metric"><span>Toplam fitil</span><strong>${fmt(totalRoving)} kg</strong><small>${spindles} iğ × ${fmt(rovingKg)} kg</small></article>
        <article class="metric"><span>Tahmini bitiş zamanı</span><strong>${result.finishText}</strong><small>${result.durationText}</small></article>
        <article class="metric"><span>Saatlik üretim hızı</span><strong>${fmt(hourlyKg)} kg/sa</strong></article>
        <article class="metric"><span>Tahmini fire / telef</span><strong>${fmt(wasteKg)} kg</strong><small>%${fmt(wastePct)}</small></article>
      </div>`;
    output.hidden = false;
    error.hidden = true;
    lastResult = result;
    return result;
  };
  const run = () => {
    persist();
    try { calculate(); }
    catch (err) { lastResult = null; output.hidden = true; error.textContent = err.message || "Hesaplama yapılamadı."; error.hidden = false; }
  };
  load();
  form.addEventListener("input", run);
  form.addEventListener("submit", event => { event.preventDefault(); run(); });
  app.querySelector("#roving-finish-reset").addEventListener("click", () => {
    for (const [name, value] of Object.entries(defaults)) form.elements[name].value = value;
    form.elements.startTime.value = localDateTimeValue(new Date());
    try { localStorage.removeItem(STORAGE_KEY); } catch {}
    run();
  });
  app.querySelector("#roving-finish-share").addEventListener("click", () => {
    if (!lastResult) { window.alert("Önce geçerli bir hesaplama yapın."); return; }
    const r = lastResult;
    const message = `*${r.machine} - Fitil Bitiş ve Net İplik Raporu*\n` +
      `• İğ / Ne / Devir / Büküm: ${r.spindles} iğ | Ne ${fmt(r.ne)} | ${fmt(r.rpm)} d/d | ${fmt(r.twist)} T/m\n` +
      `• Randıman: %${fmt(r.efficiency)} | 1 fitil: ${fmt(r.rovingKg)} kg\n` +
      `• Toplam fitil: ${fmt(r.totalRoving)} kg | Fire: ${fmt(r.wasteKg)} kg\n` +
      `• *Net çıkacak iplik: ${fmt(r.netYarn)} kg*\n` +
      `• Saatlik üretim: ${fmt(r.hourlyKg)} kg/sa\n` +
      `• Tahmini süre: ${r.durationText}\n• Tahmini bitiş: ${r.finishText}`;
    window.open("https://wa.me/?text=" + encodeURIComponent(message), "_blank", "noopener");
  });
  run();
}
