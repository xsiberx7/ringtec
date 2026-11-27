import { calculateRieterG37MachineLengthMm } from "../core/g37-machine-length-calculations.js";
const fmt=value=>new Intl.NumberFormat("tr-TR",{maximumFractionDigits:0}).format(value);
export function renderG37MachineLengthScreen(engine,app){
 app.innerHTML=`<section class="panel"><div class="panel-heading"><div><p class="eyebrow">RIETER G 37 · MAKİNE GEOMETRİSİ</p><h2>Makine uzunluğu hesabı</h2></div><span class="pill">V7 · sayfa 26</span></div>
 <p class="intro">G 37 standart ve G 37 1200 ekonomik varyantı için Rieter V7 broşüründeki uzunluk formülünü kullanın. Makinenizin gerçek iğ ve emiş konfigürasyonunu seçin.</p>
 <form id="g37-length-form" novalidate>
 <fieldset><legend>1. Makine varyantı ve iğ konfigürasyonu</legend><div class="grid">
 <label>Makine varyantı<select name="machineVariant" required><option value="" selected disabled>Varyantı seçin</option><option value="standard">G 37 standart</option><option value="g37-1200">G 37 1200 ekonomik varyant</option></select></label>
 <label>Toplam iğ sayısı<input name="spindleCount" type="number" min="144" step="48" placeholder="İğ sayısı" required></label>
 <label>İğler arası mesafe<select name="spindleGaugeMm" required><option value="" selected disabled>Mesafeyi seçin</option><option value="70">70 mm</option><option value="75">75 mm</option></select></label>
 </div><label class="notice special-config"><input class="special-checkbox" name="special144SpindleConfiguration" type="checkbox"> 144 iğ özel sipariş konfigürasyonu (yalnızca talep üzerine)</label></fieldset>
 <fieldset><legend>2. Emiş ve makine sonu</legend><div class="grid">
 <label>Emiş konfigürasyonu<select name="suctionConfiguration" required><option value="" selected disabled>Konfigürasyonu seçin</option><option value="single-sided">Tek taraflı emiş</option><option value="double-sided">Çift taraflı emiş</option></select></label>
 <label>Makine sonu<select name="endConfiguration" required><option value="" selected disabled>Konfigürasyonu seçin</option><option value="roboload-wildload">ROBOload + WILDload (C1)</option><option value="roboload">ROBOload (C2)</option><option value="winder-link">Bobin makinesi bağlantısı (C3)</option></select></label>
 <label>Ara tahrik (IMD)<select name="intermediateDrive" required><option value="" selected disabled>Konfigürasyonu seçin</option><option value="with-imd">Var · 600 mm</option><option value="without-imd">Yok</option></select></label>
 <label>Ham madde grubu (standart G 37 için)<select name="rawMaterialCategory"><option value="" selected>Seçin</option><option value="cotton">%100 pamuk</option><option value="other">Diğer ham maddeler / karışımlar</option></select></label>
 </div></fieldset>
 <button class="primary" type="submit">Makine uzunluğunu hesapla</button><p id="g37-length-error" class="error" role="alert" hidden></p></form>
 <section id="g37-length-result" class="results" aria-live="polite" hidden></section>
 <p class="disclaimer">Kaynak: Rieter G 37 Türkçe V7 teknik broşürü, 3218-v7, sayfa 26. G 37 1200 ekonomik varyantı genel G 37 maksimumlarıyla karıştırılmaz. 144 iğ yalnızca talep üzerine belirtilmiştir. Sonuç yalnızca broşür geometrisini verir; bina yerleşim boşlukları ve müşteri özel ekipmanları dahil değildir.</p></section>`;
 const form=app.querySelector("#g37-length-form"),error=app.querySelector("#g37-length-error"),output=app.querySelector("#g37-length-result");
 form.addEventListener("submit",event=>{event.preventDefault();error.hidden=true;output.hidden=true;try{
 const raw=Object.fromEntries(new FormData(form).entries());
 const input={machineVariant:raw.machineVariant,spindleCount:Number(raw.spindleCount),spindleGaugeMm:Number(raw.spindleGaugeMm),suctionConfiguration:raw.suctionConfiguration,endConfiguration:raw.endConfiguration,intermediateDrive:raw.intermediateDrive,rawMaterialCategory:raw.rawMaterialCategory,special144SpindleConfiguration:raw.special144SpindleConfiguration==="on"};
 const result=calculateRieterG37MachineLengthMm(input),canonical=engine.run("rieter.g37.machine-length",input);
 if(canonical.value!==result.totalLengthMm)throw new Error("Hesaplama motoru ile ayrıntı dökümü uyuşmuyor.");
 output.innerHTML=`<div class="result-heading"><div><p class="eyebrow">HESAPLAMA SONUCU</p><h3>Rieter G 37 makine uzunluğu</h3></div><span class="pill">V7 · sayfa 26</span></div>
 <div class="results-grid"><article class="metric featured"><span>Toplam makine uzunluğu</span><strong>${fmt(result.totalLengthMm)} mm</strong><small>${fmt(result.totalLengthMm/1000)} m</small></article>
 <article class="metric"><span>İğ grubu uzunluğu</span><strong>${fmt(result.spindleSectionLengthMm)} mm</strong></article>
 <article class="metric"><span>Ara tahrik (IMD)</span><strong>${fmt(result.intermediateDriveMm)} mm</strong></article>
 <article class="metric"><span>Sabit C uzunluğu</span><strong>${fmt(result.fixedLengthMm)} mm</strong></article></div>
 <p class="hint">L = (${fmt(result.spindleCount)} / 2 × ${fmt(result.spindleGaugeMm)}) + ${fmt(result.intermediateDriveMm)} + ${fmt(result.fixedLengthMm)} = ${fmt(result.totalLengthMm)} mm</p>`;
 output.hidden=false;}catch(err){error.textContent=err instanceof Error?err.message:"Hesaplama yapılamadı.";error.hidden=false;}});
}
