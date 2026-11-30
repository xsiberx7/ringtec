/* Bağımsız Likra ürün ve makine üretim hesaplama modülü. */
import { parseLocalizedNumber } from "./roving-runtime-form.js";

const fmt = value => new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 2 }).format(value);
const field = (label, name, value, unit) => `<label>${label} (${unit})<input name="${name}" inputmode="decimal" value="${value}" required></label>`;
const read = (form, name, label) => parseLocalizedNumber(new FormData(form).get(name), label);
function restore(form, key) {
  try { const saved = JSON.parse(localStorage.getItem(key) || "{}"); for (const [name,value] of Object.entries(saved)) if(form.elements[name]) form.elements[name].value=value; } catch {}
  form.addEventListener("input", () => { try { localStorage.setItem(key, JSON.stringify(Object.fromEntries(new FormData(form).entries()))); } catch {} });
  form.addEventListener("reset", () => { try { localStorage.removeItem(key); } catch {} });
}
function remainingPanel() { return `
<section class="likra-tab-panel" data-tab-panel="remaining">
<p class="intro">Eldeki kalan Likra miktarından seçilen iplik numarası ve çekime göre üretilebilecek teorik ürün miktarını hesaplayın.</p>
<form id="remaining-lycra-form" novalidate>
<fieldset><legend>Likra ve iplik bilgileri</legend><div class="grid">
${field("Kalan net Likra","stockKg","1","kg")}${field("İplik numarası","yarnNe","20","Ne")}${field("Likra denyesi","denier","70","Den")}${field("Likra çekimi","draft","3.60","kat")}${field("Fire oranı","waste","2","%")}
</div></fieldset><div class="actions"><button class="primary" type="submit">Üretilebilecek ürünü hesapla</button><button class="secondary-button" type="reset">Değerleri sıfırla</button></div><p class="error" id="remaining-lycra-error" role="alert" hidden></p></form>
<section class="results" id="remaining-lycra-results" aria-live="polite" hidden></section>
<p class="disclaimer">Bu hesap teoriktir. Gerçek sonuç; elastan beslemesi, proses ayarları ve üretim firesine göre değişir.</p></section>`; }
function machinePanel() { return `
<section class="likra-tab-panel" data-tab-panel="machine" hidden>
<p class="intro">İğ sayısı, iğ devri, iplik numarası, büküm ve verimlilik değerlerinden teorik makine üretimini ve Likra tüketimini hesaplayın.</p>
<form id="machine-speed-form" novalidate>
<fieldset><legend>Makine ve üretim değerleri</legend><div class="grid">
${field("Toplam iğ sayısı","spindles","1824","adet")}${field("İğ devri","rpm","16000","dev/dak")}${field("İplik numarası","yarnNe","20","Ne")}${field("Büküm","twist","800","tur/m")}${field("Çalışma süresi","hours","8","saat")}${field("Makine verimliliği","efficiency","90","%")}
</div></fieldset><fieldset><legend>Likra bilgileri</legend><div class="grid">${field("Likra denyesi","denier","70","Den")}${field("Likra çekimi","draft","3.60","kat")}</div></fieldset>
<div class="actions"><button class="primary" type="submit">Üretim hızını hesapla</button><button class="secondary-button" type="reset">Değerleri sıfırla</button></div><p class="error" id="machine-speed-error" role="alert" hidden></p></form>
<section class="results" id="machine-speed-results" aria-live="polite" hidden></section><p class="disclaimer">Makine üretimi teorik tahmindir; duruş, kopuş, takım alma ve gerçek proses kayıpları ayrıca değerlendirilmelidir.</p></section>`; }
export function renderLikraProductMachineScreen(app) {
app.innerHTML = `<section class="panel likra-consumption-module"><div class="panel-heading"><div><p class="eyebrow">RINGTEX · BAĞIMSIZ HESAPLAMA MODÜLÜ</p><h2>Likra ürün ve makine üretim hesabı</h2></div><span class="pill">Çevrim dışı</span></div>
<div class="likra-module-tabs" role="tablist" aria-label="Likra ürün ve makine hesapları"><button type="button" class="secondary-button active" role="tab" aria-selected="true" data-tab="remaining">Kalan Likradan ürün</button><button type="button" class="secondary-button" role="tab" aria-selected="false" data-tab="machine">Makine üretim hızı</button></div>
${remainingPanel()}${machinePanel()}<p class="disclaimer">Bu modül, Likra ve fitil tüketim hesabından bağımsız çalışır. Girilen değerler bu modülün kendi cihaz kayıtlarında saklanır.</p></section>`;
const tabs=[...app.querySelectorAll(".likra-module-tabs [data-tab]")],panels=[...app.querySelectorAll("[data-tab-panel]")];
tabs.forEach(tab=>tab.addEventListener("click",()=>{
  tabs.forEach(t=>{const active=t===tab;t.classList.toggle("active",active);t.setAttribute("aria-selected",String(active));});
  panels.forEach(p=>p.hidden=p.dataset.tabPanel!==tab.dataset.tab);
  app.querySelector('[data-tab-panel="'+tab.dataset.tab+'"]')?.scrollIntoView({behavior:"smooth",block:"start"});
}));
const rf=app.querySelector("#remaining-lycra-form"); restore(rf,"ringtex_likra_remaining_product_v1");
rf.addEventListener("submit",e=>{e.preventDefault();const out=app.querySelector("#remaining-lycra-results"),err=app.querySelector("#remaining-lycra-error");try{
const stock=read(rf,"stockKg","Kalan net Likra"),ne=read(rf,"yarnNe","İplik numarası"),denier=read(rf,"denier","Likra denyesi"),draft=read(rf,"draft","Likra çekimi"),waste=read(rf,"waste","Fire oranı");
if(stock<0||ne<=0||denier<=0||draft<=0||waste<0||waste>=100)throw new Error("Değerleri kontrol edin. Fire %0 ile %100 arasında olmalıdır.");
const ratio=(denier/draft)/(5315/ne),theoretical=stock/ratio,net=theoretical*(1-waste/100),used=net*ratio,roving=Math.max(0,net-used);
out.innerHTML=`<div class="result-heading"><div><p class="eyebrow">HESAPLAMA SONUCU</p><h3>Kalan Likradan üretim</h3></div><span class="pill">Teorik</span></div><div class="results-grid"><article class="metric featured"><span>Üretilebilecek net ürün</span><strong>${fmt(net)} kg</strong><small>Fire düşüldükten sonra</small></article><article class="metric"><span>Teorik ürün (fire öncesi)</span><strong>${fmt(theoretical)} kg</strong></article><article class="metric"><span>Üründe kullanılacak Likra</span><strong>${fmt(used)} kg</strong></article><article class="metric"><span>Gereken pamuk / fitil</span><strong>${fmt(roving)} kg</strong></article><article class="metric"><span>Likra oranı</span><strong>${fmt(ratio*100)} %</strong></article></div>`;out.hidden=false;err.hidden=true;
}catch(e){out.hidden=true;err.textContent=e.message;err.hidden=false;}});
rf.addEventListener("input",()=>rf.dispatchEvent(new Event("submit",{bubbles:true,cancelable:true})));rf.dispatchEvent(new Event("submit",{bubbles:true,cancelable:true}));
const mf=app.querySelector("#machine-speed-form");restore(mf,"ringtex_likra_machine_speed_v1");
mf.addEventListener("submit",e=>{e.preventDefault();const out=app.querySelector("#machine-speed-results"),err=app.querySelector("#machine-speed-error");try{
const spindles=read(mf,"spindles","Toplam iğ sayısı"),rpm=read(mf,"rpm","İğ devri"),ne=read(mf,"yarnNe","İplik numarası"),twist=read(mf,"twist","Büküm"),hours=read(mf,"hours","Çalışma süresi"),eff=read(mf,"efficiency","Makine verimliliği"),denier=read(mf,"denier","Likra denyesi"),draft=read(mf,"draft","Likra çekimi");
if(spindles<=0||rpm<=0||ne<=0||twist<=0||hours<=0||eff<=0||eff>100||denier<=0||draft<=0)throw new Error("Tüm değerler pozitif olmalı; verimlilik %100'ü aşamaz.");
const hourly=(rpm*60*spindles*(eff/100))/(twist*1693*ne),total=hourly*hours,ratio=(denier/draft)/(5315/ne),lycraHourly=hourly*ratio,lycraTotal=total*ratio;
out.innerHTML=`<div class="result-heading"><div><p class="eyebrow">HESAPLAMA SONUCU</p><h3>Makine üretim hızı</h3></div><span class="pill">Teorik</span></div><div class="results-grid"><article class="metric featured"><span>Saatlik iplik üretimi</span><strong>${fmt(hourly)} kg/saat</strong></article><article class="metric"><span>${fmt(hours)} saatte üretim</span><strong>${fmt(total)} kg</strong></article><article class="metric"><span>Saatlik Likra tüketimi</span><strong>${fmt(lycraHourly)} kg/saat</strong></article><article class="metric"><span>Toplam Likra tüketimi</span><strong>${fmt(lycraTotal)} kg</strong></article><article class="metric"><span>Toplam iğ sayısı</span><strong>${fmt(spindles)}</strong></article></div>`;out.hidden=false;err.hidden=true;
}catch(e){out.hidden=true;err.textContent=e.message;err.hidden=false;}});
mf.addEventListener("input",()=>mf.dispatchEvent(new Event("submit",{bubbles:true,cancelable:true})));mf.dispatchEvent(new Event("submit",{bubbles:true,cancelable:true}));
}
