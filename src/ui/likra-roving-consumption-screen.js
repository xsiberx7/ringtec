/* Ayrı Likra ve fitil tüketim modülü; üç hesap bölümü aynı ekranda sunulur. */
import { parseLocalizedNumber } from "./roving-runtime-form.js";

const STORAGE_KEY = "ringtex_likra_roving_consumption_v1";
const defaults = {
  grossWeight: "480", tareWeight: "80", lycraDenier: "70", lycraDraft: "3.60",
  rovingNe: "0.80", yarnNe: "20", deliverySpeed: "18", rovingBobbinKg: "2.2"
};
const fields = Object.keys(defaults);
const fmt = value => new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 2 }).format(value);
const read = (form, name, label, optional = false) => {
  const raw = new FormData(form).get(name);
  if (optional && String(raw ?? "").trim() === "") return 0;
  return parseLocalizedNumber(raw, label);
};
const field = (label, name, value, unit, extra = "") => `
  <label>${label} (${unit})<input name="${name}" inputmode="decimal" value="${value}" required>${extra}</label>`;

function restoreAndPersistForm(form, key) {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "{}");
    for (const [name, value] of Object.entries(saved)) {
      if (form.elements[name]) form.elements[name].value = value;
    }
  } catch {}
  form.addEventListener("input", () => {
    const values = Object.fromEntries([...new FormData(form).entries()]);
    try { localStorage.setItem(key, JSON.stringify(values)); } catch {}
  });
  form.addEventListener("reset", () => {
    try { localStorage.removeItem(key); } catch {}
  });
}

function renderCurrentFitilSection() {
  return `
  <section class="likra-tab-panel" data-tab-panel="fitil">
    <p class="intro">Bobindeki kalan net Likraya göre iplik metrajını, gereken fitil miktarını ve tahmini çalışma süresini hesaplayın.</p>
    <form id="likra-roving-form" novalidate>
      <fieldset><legend>1. Likra ve bobin bilgileri</legend><div class="grid">
        ${field("Brüt bobin ağırlığı","grossWeight",defaults.grossWeight,"g")}
        ${field("Masura darası","tareWeight",defaults.tareWeight,"g")}
        ${field("Likra denyesi","lycraDenier",defaults.lycraDenier,"Den")}
        ${field("Likra çekimi","lycraDraft",defaults.lycraDraft,"kat")}
      </div></fieldset>
      <fieldset><legend>2. İplik ve makine parametreleri</legend><div class="grid">
        ${field("Fitil numarası","rovingNe",defaults.rovingNe,"Ne")}
        ${field("İplik numarası","yarnNe",defaults.yarnNe,"Ne")}
        ${field("Çıkış hızı","deliverySpeed",defaults.deliverySpeed,"m/dak")}
        ${field("1 fitil bobini net","rovingBobbinKg",defaults.rovingBobbinKg,"kg",'<span class="hint">İsteğe bağlı; bobin adedini hesaplamak için.</span>')}
      </div></fieldset>
      <div class="actions"><button class="primary" type="submit">Hesapla</button><button class="secondary-button" type="button" id="likra-roving-reset">Değerleri sıfırla</button></div>
      <p id="likra-roving-error" class="error" role="alert" hidden></p>
    </form>
    <section id="likra-roving-results" class="results" aria-live="polite" hidden></section>
    <button class="secondary-button" type="button" id="likra-roving-share">WhatsApp ile paylaş</button>
  </section>`;
}

function renderRemainingLycraSection() {
  return `
  <section class="likra-tab-panel" data-tab-panel="remaining" hidden>
    <p class="intro">Eldeki kalan Likra miktarından, seçilen iplik numarası ve çekime göre üretilebilecek teorik ürün miktarını hesaplayın.</p>
    <form id="remaining-lycra-form" novalidate>
      <fieldset><legend>Likra ve iplik bilgileri</legend><div class="grid">
        ${field("Kalan net Likra","stockKg","1","kg")}
        ${field("İplik numarası","yarnNe","20","Ne")}
        ${field("Likra denyesi","denier","70","Den")}
        ${field("Likra çekimi","draft","3.60","kat")}
        ${field("Fire oranı","waste","2","%")}
      </div></fieldset>
      <div class="actions"><button class="primary" type="submit">Üretilebilecek ürünü hesapla</button><button class="secondary-button" type="reset">Değerleri sıfırla</button></div>
      <p class="error" id="remaining-lycra-error" role="alert" hidden></p>
    </form>
    <section class="results" id="remaining-lycra-results" aria-live="polite" hidden></section>
    <p class="disclaimer">Bu hesap teoriktir. Gerçek sonuç; elastan beslemesi, proses ayarları ve üretim firesine göre değişir.</p>
  </section>`;
}

function renderMachineSpeedSection() {
  return `
  <section class="likra-tab-panel" data-tab-panel="machine" hidden>
    <p class="intro">İğ sayısı, iğ devri, iplik numarası, büküm ve verimlilik değerlerinden teorik makine üretimini ve Likra tüketimini hesaplayın.</p>
    <form id="machine-speed-form" novalidate>
      <fieldset><legend>Makine ve üretim değerleri</legend><div class="grid">
        ${field("Toplam iğ sayısı","spindles","1824","adet")}
        ${field("İğ devri","rpm","16000","dev/dak")}
        ${field("İplik numarası","yarnNe","20","Ne")}
        ${field("Büküm","twist","800","tur/m")}
        ${field("Çalışma süresi","hours","8","saat")}
        ${field("Makine verimliliği","efficiency","90","%")}
      </div></fieldset>
      <fieldset><legend>Likra bilgileri</legend><div class="grid">
        ${field("Likra denyesi","denier","70","Den")}
        ${field("Likra çekimi","draft","3.60","kat")}
      </div></fieldset>
      <div class="actions"><button class="primary" type="submit">Üretim hızını hesapla</button><button class="secondary-button" type="reset">Değerleri sıfırla</button></div>
      <p class="error" id="machine-speed-error" role="alert" hidden></p>
    </form>
    <section class="results" id="machine-speed-results" aria-live="polite" hidden></section>
    <p class="disclaimer">Makine üretimi için teorik tahmindir; duruş, kopuş, takım alma ve gerçek proses kayıpları ayrıca değerlendirilmelidir.</p>
  </section>`;
}

export function renderLikraRovingConsumptionScreen(app) {
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); } catch {}
  app.innerHTML = `
  <section class="panel likra-consumption-module">
    <div class="panel-heading"><div><p class="eyebrow">RINGTEX · ÖZEL İPLİK HESAPLARI</p><h2>Likra ve fitil tüketim hesabı</h2></div><span class="pill">Çevrim dışı</span></div>
    <div class="likra-module-tabs" role="tablist" aria-label="Likra hesap bölümleri">
      <button type="button" class="secondary-button active" role="tab" aria-selected="true" data-tab="fitil">Likra ve fitil</button>
      <button type="button" class="secondary-button" role="tab" aria-selected="false" data-tab="remaining">Kalan Likradan ürün</button>
      <button type="button" class="secondary-button" role="tab" aria-selected="false" data-tab="machine">Makine üretim hızı</button>
    </div>
    ${renderCurrentFitilSection()}
    ${renderRemainingLycraSection()}
    ${renderMachineSpeedSection()}
    <p class="disclaimer">Sonuçlar girilen değerlere dayalı teorik tahminlerdir. Üretim değerleri makine ve proses koşullarında doğrulanmalıdır.</p>
  </section>`;

  const tabs = [...app.querySelectorAll("[data-tab]")];
  const panels = [...app.querySelectorAll("[data-tab-panel]")];
  tabs.forEach(tab => tab.addEventListener("click", () => {
    tabs.forEach(item => {
      const active = item === tab;
      item.classList.toggle("active", active);
      item.setAttribute("aria-selected", String(active));
    });
    panels.forEach(panel => { panel.hidden = panel.dataset.tabPanel !== tab.dataset.tab; });
  }));

  const form = app.querySelector("#likra-roving-form");
  const output = app.querySelector("#likra-roving-results");
  const error = app.querySelector("#likra-roving-error");
  const setDefaults = values => { for (const name of fields) form.elements[name].value = values[name] ?? ""; };
  setDefaults({ ...defaults, ...saved });
  let lastResult = null;

  const calculateFitil = () => {
    const gross = read(form, "grossWeight", "Brüt bobin ağırlığı");
    const tare = read(form, "tareWeight", "Masura darası");
    const denier = read(form, "lycraDenier", "Likra denyesi");
    const lycraDraft = read(form, "lycraDraft", "Likra çekimi");
    const rovingNe = read(form, "rovingNe", "Fitil numarası");
    const yarnNe = read(form, "yarnNe", "İplik numarası");
    const speed = read(form, "deliverySpeed", "Çıkış hızı");
    const rovingBobbinKg = read(form, "rovingBobbinKg", "Fitil bobini net ağırlığı", true);
    if (gross < 0 || tare < 0 || tare > gross || denier <= 0 || lycraDraft <= 0 || rovingNe <= 0 || yarnNe <= 0 || speed <= 0 || rovingBobbinKg < 0) {
      throw new Error("Değerleri kontrol edin. Dara brüt ağırlığı aşamaz; numara, denye, çekim ve hız pozitif olmalıdır.");
    }
    const netLycraGr = gross - tare;
    const netLycraKg = netLycraGr / 1000;
    const lycraMeters = (netLycraGr * 9000) / denier;
    const yarnMeters = lycraMeters * lycraDraft;
    const totalDraft = yarnNe / rovingNe;
    const rovingKg = netLycraKg * (5315 / (denier * rovingNe)) * (lycraDraft / totalDraft);
    const rovingCount = rovingBobbinKg > 0 ? rovingKg / rovingBobbinKg : null;
    const hours = yarnMeters / (speed * 60);
    const shifts = hours / 8;
    lastResult = { netLycraGr, lycraMeters, yarnMeters, totalDraft, rovingKg, rovingCount, hours, shifts, denier, lycraDraft, yarnNe, rovingNe, speed };
    output.innerHTML = `
      <div class="result-heading"><div><p class="eyebrow">HESAPLAMA SONUCU</p><h3>İğ başına tahmini tüketim</h3></div><span class="pill">Teorik</span></div>
      <div class="results-grid">
        <article class="metric"><span>Net kalan Likra</span><strong>${fmt(netLycraGr)} g</strong><small>${fmt(Math.round(lycraMeters))} metre Likra</small></article>
        <article class="metric featured"><span>Gidecek fitil miktarı</span><strong>${fmt(rovingKg)} kg</strong><small>${rovingCount === null ? "Fitil bobin ağırlığı girilmedi" : "≈ " + fmt(rovingCount) + " adet fitil bobini"}</small></article>
        <article class="metric"><span>Tahmini çalışma süresi</span><strong>${fmt(hours)} saat</strong><small>≈ ${fmt(shifts)} vardiya (8 saat)</small></article>
        <article class="metric"><span>Toplam çekim / iplik</span><strong>${fmt(totalDraft)} kat</strong><small>${fmt(yarnMeters / 1000)} km iplik</small></article>
      </div>`;
    output.hidden = false;
    error.hidden = true;
  };

  const persist = () => {
    const data = Object.fromEntries(fields.map(name => [name, form.elements[name].value]));
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch {}
  };
  form.addEventListener("input", () => {
    persist();
    try { calculateFitil(); } catch (err) { lastResult = null; output.hidden = true; error.textContent = err.message; error.hidden = false; }
  });
  form.addEventListener("submit", event => {
    event.preventDefault();
    try { calculateFitil(); } catch (err) { lastResult = null; output.hidden = true; error.textContent = err.message; error.hidden = false; }
  });
  app.querySelector("#likra-roving-reset").addEventListener("click", () => {
    setDefaults(defaults);
    try { localStorage.removeItem(STORAGE_KEY); } catch {}
    lastResult = null; output.replaceChildren(); output.hidden = true; error.hidden = true;
  });
  try { calculateFitil(); } catch (err) { error.textContent = err.message; error.hidden = false; }
  app.querySelector("#likra-roving-share").addEventListener("click", () => {
    if (!lastResult) { window.alert("Önce hesaplama yapın."); return; }
    const r = lastResult;
    const message = "RINGTEX - LİKRA VE FİTİL TÜKETİM HESABI\n" +
      "İplik / Fitil: Ne " + fmt(r.yarnNe) + " / Ne " + fmt(r.rovingNe) + "\n" +
      "Likra: " + fmt(r.denier) + " Den (çekim: " + fmt(r.lycraDraft) + ")\n" +
      "Net kalan Likra: " + fmt(r.netLycraGr) + " g (" + fmt(r.lycraMeters) + " m)\n" +
      "Gidecek fitil: " + fmt(r.rovingKg) + " kg\n" +
      "Tahmini süre: " + fmt(r.hours) + " saat (" + fmt(r.shifts) + " vardiya)";
    window.open("https://wa.me/?text=" + encodeURIComponent(message), "_blank", "noopener");
  });

  const remainingForm = app.querySelector("#remaining-lycra-form");
  restoreAndPersistForm(remainingForm, "ringtex_likra_remaining_product_v1");
  remainingForm.addEventListener("submit", event => {
    event.preventDefault();
    const out = app.querySelector("#remaining-lycra-results"), err = app.querySelector("#remaining-lycra-error");
    try {
      const stock = read(remainingForm,"stockKg","Kalan net Likra");
      const ne = read(remainingForm,"yarnNe","İplik numarası");
      const denier = read(remainingForm,"denier","Likra denyesi");
      const draft = read(remainingForm,"draft","Likra çekimi");
      const waste = read(remainingForm,"waste","Fire oranı");
      if (stock < 0 || ne <= 0 || denier <= 0 || draft <= 0 || waste < 0 || waste >= 100) throw new Error("Likra ve fire değerlerini kontrol edin. Fire %0 ile %100 arasında olmalıdır.");
      const ratio = (denier / draft) / (5315 / ne);
      const theoretical = stock / ratio;
      const netProduct = theoretical * (1 - waste / 100);
      const lycraUsed = netProduct * ratio;
      const rovingKg = Math.max(0, netProduct - lycraUsed);
      out.innerHTML = `<div class="result-heading"><div><p class="eyebrow">HESAPLAMA SONUCU</p><h3>Kalan Likradan üretim</h3></div><span class="pill">Teorik</span></div>
        <div class="results-grid">
          <article class="metric featured"><span>Üretilebilecek net ürün</span><strong>${fmt(netProduct)} kg</strong><small>Fire düşüldükten sonra</small></article>
          <article class="metric"><span>Teorik ürün (fire öncesi)</span><strong>${fmt(theoretical)} kg</strong></article>
          <article class="metric"><span>Üründe kullanılacak Likra</span><strong>${fmt(lycraUsed)} kg</strong></article>
          <article class="metric"><span>Gereken pamuk / fitil</span><strong>${fmt(rovingKg)} kg</strong></article>
          <article class="metric"><span>Likra oranı</span><strong>${fmt(ratio * 100)} %</strong></article>
        </div>`;
      out.hidden = false; err.hidden = true;
    } catch (e) { out.hidden = true; err.textContent = e.message; err.hidden = false; }
  });
  remainingForm.addEventListener("input", () => remainingForm.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })));
  remainingForm.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
  remainingForm.addEventListener("reset", () => { app.querySelector("#remaining-lycra-results").hidden = true; app.querySelector("#remaining-lycra-error").hidden = true; });

  const machineForm = app.querySelector("#machine-speed-form");
  restoreAndPersistForm(machineForm, "ringtex_likra_machine_speed_v1");
  machineForm.addEventListener("submit", event => {
    event.preventDefault();
    const out = app.querySelector("#machine-speed-results"), err = app.querySelector("#machine-speed-error");
    try {
      const spindles = read(machineForm,"spindles","Toplam iğ sayısı");
      const rpm = read(machineForm,"rpm","İğ devri");
      const ne = read(machineForm,"yarnNe","İplik numarası");
      const twist = read(machineForm,"twist","Büküm");
      const hours = read(machineForm,"hours","Çalışma süresi");
      const efficiency = read(machineForm,"efficiency","Makine verimliliği");
      const denier = read(machineForm,"denier","Likra denyesi");
      const draft = read(machineForm,"draft","Likra çekimi");
      if (spindles <= 0 || rpm <= 0 || ne <= 0 || twist <= 0 || hours <= 0 || efficiency <= 0 || efficiency > 100 || denier <= 0 || draft <= 0) throw new Error("Tüm değerler pozitif olmalı; verimlilik %100'ü aşamaz.");
      const hourlyKg = (rpm * 60 * spindles * (efficiency / 100)) / (twist * 1693 * ne);
      const totalKg = hourlyKg * hours;
      const lycraRatio = (denier / draft) / (5315 / ne);
      const lycraHourlyKg = hourlyKg * lycraRatio;
      const lycraTotalKg = totalKg * lycraRatio;
      out.innerHTML = `<div class="result-heading"><div><p class="eyebrow">HESAPLAMA SONUCU</p><h3>Makine üretim hızı</h3></div><span class="pill">Teorik</span></div>
        <div class="results-grid">
          <article class="metric featured"><span>Saatlik iplik üretimi</span><strong>${fmt(hourlyKg)} kg/saat</strong></article>
          <article class="metric"><span>${fmt(hours)} saatte üretim</span><strong>${fmt(totalKg)} kg</strong></article>
          <article class="metric"><span>Saatlik Likra tüketimi</span><strong>${fmt(lycraHourlyKg)} kg/saat</strong></article>
          <article class="metric"><span>Toplam Likra tüketimi</span><strong>${fmt(lycraTotalKg)} kg</strong></article>
          <article class="metric"><span>Toplam iğ sayısı</span><strong>${fmt(spindles)}</strong></article>
        </div>`;
      out.hidden = false; err.hidden = true;
    } catch (e) { out.hidden = true; err.textContent = e.message; err.hidden = false; }
  });
  machineForm.addEventListener("input", () => machineForm.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })));
  machineForm.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
  machineForm.addEventListener("reset", () => { app.querySelector("#machine-speed-results").hidden = true; app.querySelector("#machine-speed-error").hidden = true; });
}
