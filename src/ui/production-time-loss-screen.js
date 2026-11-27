import { calculateProductionTimeLossScenario } from "../core/production-time-loss-calculations.js";
const fmt=value=>new Intl.NumberFormat("tr-TR",{maximumFractionDigits:3}).format(value);
const esc=value=>String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export function renderProductionTimeLossScreen(app){
 app.innerHTML=`<section class="panel"><div class="panel-heading"><div><p class="eyebrow">RINGTEX · GENEL ÜRETİM HESABI</p><h2>Duruş süresi ve zaman kaybı senaryosu</h2></div><span class="pill">Makine seçimi gerekmez</span></div>
 <p class="intro">Planlanan süreyi ve teorik üretim hızını girin. Duruş sürelerini nedenlerine göre ayırarak kullanılabilir çalışma süresini ve duruşlardan kaynaklanan teorik üretim farkını hesaplayın.</p>
 <form id="production-time-loss-form" novalidate><fieldset><legend>1. Planlama girdileri</legend><div class="grid">
 <label>Planlanan süre (saat)<input name="plannedHours" inputmode="decimal" placeholder="Örn. 8" required></label>
 <label>Teorik üretim hızı (kg/saat)<input name="theoreticalKgPerHour" inputmode="decimal" placeholder="Teorik kg/saat" required></label></div></fieldset>
 <fieldset><legend>2. Duruş süresi dağılımı</legend><p class="hint">Süreleri dakika olarak girin. Uygulanmayan kalemleri 0 bırakın.</p><div class="grid">
 <label>İplik kopuşu bekleme (ekleme hariç, dak)<input name="endBreakMinutes" inputmode="decimal" value="0"></label>
 <label>Ekleme / yeniden başlatma (dak)<input name="piecingMinutes" inputmode="decimal" value="0"></label>
 <label>Takım çıkarma (dak)<input name="doffingMinutes" inputmode="decimal" value="0"></label>
 <label>Temizlik ve bakım arası (dak)<input name="cleaningMinutes" inputmode="decimal" value="0"></label>
 <label>Diğer duruşlar (dak)<input name="otherStoppageMinutes" inputmode="decimal" value="0"></label></div></fieldset>
 <button class="primary" type="submit">Zaman kaybını hesapla</button><p id="production-time-loss-error" class="error" role="alert" hidden></p></form>
 <section id="production-time-loss-results" class="results" aria-live="polite" hidden></section>
 <p class="disclaimer">Bu ekran yalnızca tek seferlik senaryo hesabıdır; canlı üretim takibi veya vardiya kaydı değildir. Teorik üretim hızını kullanıcı girer. Verim, fire, kalite kaybı ve makineye özgü sınırlar bu hesapta yer almaz. Duruş kategorileri birbirinden bağımsız girilmeli, aynı süre iki kez yazılmamalıdır.</p></section>`;
 const form=app.querySelector("#production-time-loss-form"),error=app.querySelector("#production-time-loss-error"),output=app.querySelector("#production-time-loss-results");
 form.addEventListener("submit",event=>{event.preventDefault();error.hidden=true;output.hidden=true;try{
 const r=calculateProductionTimeLossScenario(Object.fromEntries(new FormData(form).entries()));
 output.innerHTML=`<div class="result-heading"><div><p class="eyebrow">HESAPLAMA SONUCU</p><h3>Zaman kaybı dağılımı</h3></div><span class="pill">Tek seferlik senaryo</span></div>
 <div class="results-grid"><article class="metric featured"><span>Kullanılabilir çalışma süresi</span><strong>${fmt(r.operatingMinutes)} dakika</strong><small>Planlanan sürenin ${fmt(r.availabilityPercent)}%</small></article>
 <article class="metric"><span>Toplam duruş süresi</span><strong>${fmt(r.totalDowntimeMinutes)} dakika</strong></article>
 <article class="metric"><span>Teorik üretim (planlanan süre)</span><strong>${fmt(r.theoreticalPlannedKg)} kg</strong></article>
 <article class="metric"><span>Duruşlardan kaynaklanan teorik fark</span><strong>${fmt(r.downtimeProductionLossKg)} kg</strong></article>
 <article class="metric"><span>Kullanılabilir sürede teorik üretim</span><strong>${fmt(r.theoreticalOperatingKg)} kg</strong></article>
 <article class="metric"><span>Zaman-kütle kapanış farkı</span><strong>${fmt(r.closureDifferenceKg)} kg</strong></article></div>
 <div class="trace-list"><h4>Duruş nedenleri</h4>${r.categories.map(x=>`<div class="trace-step"><strong>${esc(x.label)}</strong><span>${fmt(x.minutes)} dakika</span></div>`).join("")}</div>`;
 output.hidden=false;}catch(err){error.textContent=err instanceof Error?err.message:"Hesaplama yapılamadı.";error.hidden=false;}}});
}
