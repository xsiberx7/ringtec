import { calculateRieterK48MachineLengthMm } from "../core/k48-machine-length-calculations.js";
const fmt=value=>new Intl.NumberFormat("tr-TR",{maximumFractionDigits:0}).format(value);
export function renderK48MachineLengthScreen(engine,app){
 app.innerHTML=`<section class="panel"><div class="panel-heading"><div><p class="eyebrow">RIETER K 48 · KOMPAKT MAKİNE GEOMETRİSİ</p><h2>K 48 makine uzunluğu hesabı</h2></div><span class="pill">V6 · sayfa 30</span></div>
 <p class="intro">K 48 Türkçe V6 broşüründeki geometri formülü. K 48'in ara tahrik ölçüsü iğ aralığına göre değişir; G 37/G 38 değerleri kullanılmaz.</p>
 <form id="k48-length-form" novalidate>
 <fieldset><legend>1. İğ konfigürasyonu</legend><div class="grid">
 <label>Toplam iğ sayısı<input name="spindleCount" type="number" min="144" step="48" placeholder="İğ sayısı" required></label>
 <label>İğler arası mesafe<select name="spindleGaugeMm" required><option value="" selected disabled>Mesafeyi seçin</option><option value="70">70 mm</option><option value="75">75 mm</option></select></label>
 </div><label class="notice"><input name="special144SpindleConfiguration" type="checkbox"> 144 iğ özel sipariş konfigürasyonu (yalnızca talep üzerine)</label></fieldset>
 <fieldset><legend>2. Emiş ve makine sonu</legend><div class="grid">
 <label>Emiş konfigürasyonu<select name="suctionConfiguration" required><option value="" selected disabled>Konfigürasyonu seçin</option><option value="single-sided">Tek taraflı emiş</option><option value="double-sided">Çift taraflı emiş</option></select></label>
 <label>Makine sonu<select name="endConfiguration" required><option value="" selected disabled>Konfigürasyonu seçin</option><option value="roboload-wildload">ROBOload + WILDload (C1)</option><option value="roboload">ROBOload (C2)</option><option value="winder-link">Bobin makinesi bağlantısı (C3)</option></select></label>
 <label>Ara tahrik (IMD)<select name="intermediateDrive" required><option value="" selected disabled>Konfigürasyonu seçin</option><option value="with-imd">Var · 630 mm (70 mm) / 600 mm (75 mm)</option><option value="without-imd">Yok</option></select></label>
 <label>Ham madde grubu<select name="rawMaterialCategory" required><option value="" selected disabled>Seçin</option><option value="cotton">%100 pamuk</option><option value="other">Diğer ham maddeler / karışımlar</option></select></label>
 </div></fieldset>
 <button class="primary" type="submit">Makine uzunluğunu hesapla</button><p id="k48-length-error" class="error" role="alert" hidden></p></form>
 <section id="k48-length-result" class="results" aria-live="polite" hidden></section>
 <section class="subpanel"><h3>K 48 makine genişliği referansları</h3><p class="hint">Kaynak: Rieter K 48 Türkçe V6 teknik broşürü, sayfa 31. Ayrı referans ölçüleridir; birbirine eklenmez ve yerleşim/servis boşluğu değildir.</p>
 <div class="table-wrap"><table><thead><tr><th>Referans</th><th>Ölçü</th></tr></thead><tbody><tr><td>İğ merkezi üzerinde</td><td>660 mm</td></tr><tr><td>Doffer içeride</td><td>1.062 mm</td></tr><tr><td>Doffer dışarıda</td><td>1.380 mm</td></tr><tr><td>ROBOspin ile</td><td>1.586 mm</td></tr></tbody></table></div>
 <p class="disclaimer">Makine uzunluğu, sipariş çizimi ve seri numarasına özel kurulu donanım doğrulanmadan bina yerleşimi için kullanılmamalıdır.</p></section></section>`;
 const form=app.querySelector("#k48-length-form"),error=app.querySelector("#k48-length-error"),output=app.querySelector("#k48-length-result");
 form.addEventListener("submit",event=>{event.preventDefault();error.hidden=true;output.hidden=true;try{
 const raw=Object.fromEntries(new FormData(form).entries());
 const input={spindleCount:Number(raw.spindleCount),spindleGaugeMm:Number(raw.spindleGaugeMm),suctionConfiguration:raw.suctionConfiguration,endConfiguration:raw.endConfiguration,intermediateDrive:raw.intermediateDrive,rawMaterialCategory:raw.rawMaterialCategory,special144SpindleConfiguration:raw.special144SpindleConfiguration==="on"};
 const result=calculateRieterK48MachineLengthMm(input),canonical=engine.run("rieter.k48.machine-length",input);
 if(canonical.value!==result.totalLengthMm)throw new Error("Hesaplama motoru ile ayrıntı dökümü uyuşmuyor.");
 output.innerHTML=`<div class="result-heading"><div><p class="eyebrow">HESAPLAMA SONUCU</p><h3>Rieter K 48 makine uzunluğu</h3></div><span class="pill">V6 · sayfa 30</span></div>
 <div class="results-grid"><article class="metric featured"><span>Toplam makine uzunluğu</span><strong>${fmt(result.totalLengthMm)} mm</strong><small>${fmt(result.totalLengthMm/1000)} m</small></article>
 <article class="metric"><span>İğ grubu uzunluğu</span><strong>${fmt(result.spindleSectionLengthMm)} mm</strong></article><article class="metric"><span>Ara tahrik (IMD)</span><strong>${fmt(result.intermediateDriveMm)} mm</strong></article><article class="metric"><span>Sabit C uzunluğu</span><strong>${fmt(result.fixedLengthMm)} mm</strong></article></div>
 <p class="hint">L = (${fmt(result.spindleCount)} / 2 × ${fmt(result.spindleGaugeMm)}) + ${fmt(result.intermediateDriveMm)} + ${fmt(result.fixedLengthMm)} = ${fmt(result.totalLengthMm)} mm</p>`;
 output.hidden=false;}catch(err){error.textContent=err instanceof Error?err.message:"Hesaplama yapılamadı.";error.hidden=false;}});
}
