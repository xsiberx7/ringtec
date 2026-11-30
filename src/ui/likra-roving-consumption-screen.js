/* Bağımsız Likra ve fitil tüketim modülü. */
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
      <fieldset id="likra-bobin-fields"><legend>1. Likra ve bobin bilgileri</legend><div class="grid">
        ${field("Brüt bobin ağırlığı","grossWeight",defaults.grossWeight,"g")}
        ${field("Masura darası","tareWeight",defaults.tareWeight,"g")}
        ${field("Likra denyesi","lycraDenier",defaults.lycraDenier,"Den")}
        ${field("Likra çekimi","lycraDraft",defaults.lycraDraft,"kat")}
      </div></fieldset>
      <fieldset id="fitil-machine-fields"><legend>2. İplik ve makine parametreleri</legend><div class="grid">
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

export function renderLikraRovingConsumptionScreen(app) {
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); } catch {}
  app.innerHTML = `
  <section class="panel likra-consumption-module">
    <div class="panel-heading"><div><p class="eyebrow">RINGTEX · ÖZEL İPLİK HESAPLARI</p><h2>Likra ve fitil tüketim hesabı</h2></div><span class="pill">Çevrim dışı</span></div>
    <nav class="likra-module-tabs" aria-label="Likra ve fitil hesaplama bağlantıları">
      <button type="button" class="secondary-button" data-jump="likra-bobin-fields">Likra / bobin hesabı</button>
      <button type="button" class="secondary-button" data-jump="fitil-machine-fields">Fitil tüketim hesabı</button>
      <button type="button" class="secondary-button" data-jump="likra-roving-results">Sonuç ve çalışma süresi</button>
    </nav>
    ${renderCurrentFitilSection()}
    <p class="disclaimer">Sonuçlar girilen değerlere dayalı teorik tahminlerdir. Üretim değerleri makine ve proses koşullarında doğrulanmalıdır.</p>
  </section>`;

  app.querySelectorAll("[data-jump]").forEach(link => link.addEventListener("click", () => {
    const target = app.querySelector("#" + link.dataset.jump);
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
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


}
