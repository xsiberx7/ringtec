/* Bağımsız Likra stok ve üretim modülü; mevcut hesap ekranlarından ayrı çalışır. */
import { parseLocalizedNumber } from "./roving-runtime-form.js";

const fmt = value => new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 2 }).format(value);
const read = (form, name, label) => parseLocalizedNumber(new FormData(form).get(name), label);
const defaults = {
  kalanLikra:"150", neNo1:"20", likraDenye1:"70", likraDraft1:"3.5", fireOrani:"2.5",
  igSayisi:"1824", igDevri:"16500", neNo2:"20", bukumTm:"780", sureSaat:"8", randiman:"92"
};
const fieldIds = Object.keys(defaults);
const getNumber = id => Number(document.getElementById(id)?.value ?? 0);

export function renderLikraStockProductionScreen(app) {
  const saved = {};
  app.querySelectorAll("[data-jump]").forEach(link => link.addEventListener("click", () => {
    app.querySelector("#" + link.dataset.jump)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }));

  for (const id of fieldIds) {
    try { saved[id] = localStorage.getItem("ringtex_likra_stock_" + id); } catch { saved[id] = null; }
  }
  app.innerHTML = `
  <section class="panel">
    <div class="panel-heading"><div><p class="eyebrow">RINGTEX · ÖZEL İPLİK HESAPLARI</p><h2>Likra stok ve makine üretim hesabı</h2></div><span class="pill">Teorik hesap</span></div>
    <p class="intro">Kalan net Likra stokundan üretilebilecek iplik miktarını ve girilen makine değerlerine göre üretim hızını ayrı ayrı hesaplayın. Bu ekran mevcut Likra tüketim ve bobin modülünden bağımsızdır.</p>
    <nav class="likra-module-tabs" aria-label="Likra stok ve üretim hesap bölümleri">
      <button class="secondary-button" type="button" data-jump="likra-stock-yield-section">Kalan Likradan ürün</button>
      <button class="secondary-button" type="button" data-jump="likra-stock-machine-section">Makine üretim hızı</button>
      <button class="secondary-button" type="button" data-jump="likra-stock-results-section">Hesaplama sonuçları</button>
    </nav>
    <section class="subpanel" id="likra-stock-yield-section">
      <div class="panel-heading"><div><h3>1. Kalan Likradan ürün hesabı</h3></div><button class="secondary" type="button" id="likra-reset">Varsayılanlara dön</button></div>
      <form id="likra-yield-form" class="grid" novalidate>
        <label>Kalan net Likra (kg)<input id="kalanLikra" name="stock" inputmode="decimal" value="${defaults.kalanLikra}" required></label>
        <label>Nihai iplik numarası (Ne)<input id="neNo1" name="ne" inputmode="decimal" value="${defaults.neNo1}" required></label>
        <label>Likra denyesi (D)<input id="likraDenye1" name="denier" inputmode="decimal" value="${defaults.likraDenye1}" required></label>
        <label>Likra çekim oranı (Draft)<input id="likraDraft1" name="draft" inputmode="decimal" value="${defaults.likraDraft1}" required></label>
        <label>Bobin sonu ve kopuş firesi (%)<input id="fireOrani" name="loss" inputmode="decimal" value="${defaults.fireOrani}" required></label>
        <button class="primary" type="submit">Kalan Likrayı hesapla</button>
      </form>
      <div id="likra-yield-results" class="results" aria-live="polite"></div>
      <button class="secondary" type="button" id="likra-share-yield">Ürün raporunu paylaş</button>
    </section>
    <section class="subpanel" id="likra-stock-machine-section">
      <h3>2. Makine üretim hızı hesabı</h3>
      <form id="likra-production-form" class="grid" novalidate>
        <label>İğ sayısı (adet)<input id="igSayisi" name="spindles" type="number" min="1" step="1" value="${defaults.igSayisi}" required></label>
        <label>İğ devri (dev/dak)<input id="igDevri" name="rpm" inputmode="decimal" value="${defaults.igDevri}" required></label>
        <label>Nihai iplik numarası (Ne)<input id="neNo2" name="ne" inputmode="decimal" value="${defaults.neNo2}" required></label>
        <label>Büküm (T/m)<input id="bukumTm" name="twist" inputmode="decimal" value="${defaults.bukumTm}" required></label>
        <label>Çalışma süresi<select id="sureSaat" name="hours"><option value="1">1 saat</option><option value="8" selected>8 saat (1 vardiya)</option><option value="12">12 saat</option><option value="24">24 saat (1 gün)</option></select></label>
        <label>Randıman (%)<input id="randiman" name="efficiency" type="number" min="0" max="100" step="1" value="${defaults.randiman}" required></label>
        <button class="primary" type="submit">Üretim hızını hesapla</button>
      </form>
      <div id="likra-production-results" class="results" aria-live="polite"></div>
      <button class="secondary" type="button" id="likra-share-production">Üretim raporunu paylaş</button>
    </section>
    <div id="likra-stock-results-section" tabindex="-1"></div>
    <p class="disclaimer">Sonuçlar girilen değerlere dayalı teorik tahminlerdir. Gerçek üretim; duruş, kopuş, atık, makine ve proses koşullarına göre değişebilir. Bu modül makine ayarı veya çalışma limiti belirlemez.</p>
  </section>`;

  for (const id of fieldIds) {
    const input = document.getElementById(id);
    if (saved[id] !== null && saved[id] !== undefined && saved[id] !== "") input.value = saved[id];
    input.addEventListener("input", () => {
      try { localStorage.setItem("ringtex_likra_stock_" + id, input.value); } catch {}
    });
  }

  let yieldData = null;
  let productionData = null;
  const yieldForm = app.querySelector("#likra-yield-form");
  const productionForm = app.querySelector("#likra-production-form");
  const yieldOut = app.querySelector("#likra-yield-results");
  const productionOut = app.querySelector("#likra-production-results");

  const renderMetrics = (mainLabel, mainValue, items) => `
    <div class="results-grid">
      <article class="metric featured"><span>${mainLabel}</span><strong>${mainValue}</strong></article>
      ${items.map(([label, value]) => `<article class="metric"><span>${label}</span><strong>${value}</strong></article>`).join("")}
    </div>`;

  const calculateYield = () => {
    const stock = read(yieldForm, "stock", "Kalan net Likra");
    const ne = read(yieldForm, "ne", "Nihai iplik numarası");
    const denier = read(yieldForm, "denier", "Likra denyesi");
    const draft = read(yieldForm, "draft", "Likra çekim oranı");
    const loss = read(yieldForm, "loss", "Fire oranı");
    if (stock < 0 || ne <= 0 || denier <= 0 || draft <= 1 || loss < 0 || loss >= 100) throw new Error("Değerleri kontrol edin. Ne ve denye pozitif, çekim 1'den büyük, fire %0–99,99 arasında olmalıdır.");
    const finalYarnDenier = 5315 / ne;
    const drawnDenier = denier / draft;
    const share = drawnDenier / finalYarnDenier;
    if (!(share > 0 && share < 1)) throw new Error("Hesaplanan Likra oranı geçersiz. Ne, denye ve çekim değerlerini kontrol edin.");
    const theoretical = stock / share;
    const net = theoretical * (1 - loss / 100);
    const cotton = net * (1 - share);
    yieldData = { stock, ne, denier, draft, loss, share, theoretical, net, cotton, drawnDenier };
    yieldOut.innerHTML = renderMetrics("Fire sonrası net ürün", fmt(net) + " kg", [
      ["Teorik ürün", fmt(theoretical) + " kg"],
      ["İplikte Likra oranı", "%" + fmt(share * 100)],
      ["Gereken pamuk / fitil", fmt(cotton) + " kg"],
      ["Çekilmiş Likra denyesi", fmt(drawnDenier) + " D"]
    ]);
  };

  const calculateProduction = () => {
    const spindles = read(productionForm, "spindles", "İğ sayısı");
    const rpm = read(productionForm, "rpm", "İğ devri");
    const ne = read(productionForm, "ne", "Nihai iplik numarası");
    const twist = read(productionForm, "twist", "Büküm");
    const efficiency = read(productionForm, "efficiency", "Randıman");
    const hours = Number(new FormData(productionForm).get("hours"));
    if (!Number.isInteger(spindles) || spindles <= 0 || rpm <= 0 || ne <= 0 || twist <= 0 || efficiency < 0 || efficiency > 100 || ![1,8,12,24].includes(hours)) throw new Error("İğ, devir, Ne, büküm, süre ve randıman değerlerini kontrol edin.");
    const hourly = (rpm * 60 * spindles * (efficiency / 100)) / (twist * 1693 * ne);
    const total = hourly * hours;
    const exitSpeed = rpm / twist;
    const ratio = yieldData?.share ?? 0;
    const lycraKg = total * ratio;
    const lycraHourly = hourly * ratio;
    const stock = yieldData?.stock ?? 0;
    const stockHours = lycraHourly > 0 ? stock / lycraHourly : 0;
    productionData = { spindles, rpm, ne, twist, efficiency, hours, hourly, total, exitSpeed, lycraKg, stockHours };
    productionOut.innerHTML = renderMetrics("Toplam teorik üretim", fmt(total) + " kg", [
      ["Saatlik üretim", fmt(hourly) + " kg/saat"],
      ["Likra tüketimi", fmt(lycraKg) + " kg"],
      ["Mevcut Likranın yetme süresi", fmt(stockHours) + " saat"],
      ["Çıkış hızı", fmt(exitSpeed) + " m/dak"]
    ]);
    if (!yieldData) productionOut.insertAdjacentHTML("beforeend", '<p class="hint">Likra tüketimi ve stok süresi için önce 1. bölümdeki kalan Likra hesabını yapın.</p>');
  };

  yieldForm.addEventListener("submit", event => { event.preventDefault(); try { calculateYield(); } catch (error) { yieldOut.textContent = error.message; yieldData = null; } });
  productionForm.addEventListener("submit", event => { event.preventDefault(); try { calculateProduction(); } catch (error) { productionOut.textContent = error.message; productionData = null; } });
  app.querySelector("#likra-reset").addEventListener("click", () => {
    for (const id of fieldIds) { try { localStorage.removeItem("ringtex_likra_stock_" + id); } catch {} document.getElementById(id).value = defaults[id]; }
    yieldData = null; productionData = null; yieldOut.replaceChildren(); productionOut.replaceChildren();
    document.getElementById("sureSaat").value = defaults.sureSaat;
  });
  const share = (kind) => {
    const message = kind === "yield" && yieldData
      ? "RINGTEX - LİKRA STOKTAN ÜRÜN RAPORU\nKalan Likra: " + fmt(yieldData.stock) + " kg\nİplik: Ne " + fmt(yieldData.ne) + "\nLikra oranı: %" + fmt(yieldData.share * 100) + "\nFire: %" + fmt(yieldData.loss) + "\nNet ürün: " + fmt(yieldData.net) + " kg\nGereken pamuk/fitil: " + fmt(yieldData.cotton) + " kg"
      : kind === "production" && productionData
      ? "RINGTEX - MAKİNE ÜRETİM RAPORU\nİğ / devir: " + productionData.spindles + " / " + fmt(productionData.rpm) + " rpm\nİplik / büküm: Ne " + fmt(productionData.ne) + " / " + fmt(productionData.twist) + " T/m\nSüre / randıman: " + productionData.hours + " saat / %" + fmt(productionData.efficiency) + "\nToplam üretim: " + fmt(productionData.total) + " kg\nLikra tüketimi: " + fmt(productionData.lycraKg) + " kg"
      : "";
    if (!message) { window.alert("Önce ilgili bölümde hesaplama yapın."); return; }
    window.open("https://wa.me/?text=" + encodeURIComponent(message), "_blank", "noopener");
  };
  app.querySelector("#likra-share-yield").addEventListener("click", () => share("yield"));
  app.querySelector("#likra-share-production").addEventListener("click", () => share("production"));
}
