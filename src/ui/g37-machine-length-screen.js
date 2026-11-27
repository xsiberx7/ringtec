import { calculateRieterG37MachineLengthMm } from "../core/g37-machine-length-calculations.js";
const fmt=value=>new Intl.NumberFormat("tr-TR",{maximumFractionDigits:0}).format(value);
export function renderG37MachineLengthScreen(engine,app){
 app.innerHTML=`<section class="panel"><div class="panel-heading"><div><p class="eyebrow">RIETER G 37 · MAKİNE GEOMETRİSİ</p><h2>Makine uzunluğu hesabı</h2></div><span class="pill">V7 · sayfa 26</span></div>
 <p class="intro">G 37 standart ve G 37 1200 ekonomik varyantı için Rieter V7 broşüründeki uzunluk formülünü kullanın. Makinenizin gerçek iğ ve emiş konfigürasyonunu seçin.</p>
 <form id="g37-length-form" novalidate>
 <fieldset><legend>1. Makine varyantı ve iğ konfigürasyonu</legend><div class="grid">
 <label>Makine varyantı<select name="machineVariant" required><option value="standard" selected>G 37 standart</option><option value="g37-1200">G 37 1200 ekonomik varyant</option></select></label>
 <label>Toplam iğ sayısı<input name="spindleCount" type="number" min="144" max="1824" step="48" value="1824" inputmode="numeric" required></label>
 <label>İğler arası mesafe<select name="spindleGaugeMm" required><option value="70" selected>70 mm</option><option value="75">75 mm</option></select></label>
 </div><p class="hint">Başlangıç iğ sayısı: 1.824 (70 mm). Bu alan düzenlenebilir. 75 mm aralıkta üst sınır 1.632 iğdir; G 37 1200 ekonomik varyantında 1.200 iğ girin.</p><label class="notice special-config"><input class="special-checkbox" name="special144SpindleConfiguration" type="checkbox"> 144 iğ özel sipariş konfigürasyonu (yalnızca talep üzerine)</label></fieldset>
 <fieldset><legend>2. Emiş ve makine sonu</legend><div class="grid">
 <label>Emiş konfigürasyonu<select name="suctionConfiguration" required><option value="" selected disabled>Konfigürasyonu seçin</option><option value="single-sided">Tek taraflı emiş</option><option value="double-sided">Çift taraflı emiş</option></select></label>
 <label>Makine sonu<select name="endConfiguration" required><option value="" selected disabled>Konfigürasyonu seçin</option><option value="roboload-wildload">ROBOload + WILDload (C1)</option><option value="roboload">ROBOload (C2)</option><option value="winder-link">Bobin makinesi bağlantısı (C3)</option></select></label>
 <label>Ara tahrik (IMD)<select name="intermediateDrive" required><option value="" selected disabled>Konfigürasyonu seçin</option><option value="with-imd">Var · 600 mm</option><option value="without-imd">Yok</option></select></label>
 <label>Ham madde grubu (standart G 37 için)<select name="rawMaterialCategory"><option value="" selected>Seçin</option><option value="cotton">%100 pamuk</option><option value="other">Diğer ham maddeler / karışımlar</option></select></label>
 </div></fieldset>
 <p class="hint">G 37 1200 broşüründe emiş “invertörsüz tek taraflı” olarak belirtilir. İnvertör bilgisi ara tahrik (IMD) ile aynı şey değildir; makine sonu ve IMD seçeneklerini kendi makinenizin konfigürasyonuna göre seçin.</p>
 <button class="primary" type="submit">Makine uzunluğunu hesapla</button><p id="g37-length-error" class="error" role="alert" hidden></p></form>
 <section id="g37-length-result" class="results" aria-live="polite" hidden></section>
 <section class="subpanel" aria-labelledby="g37-geometry-reference-heading">
 <h3 id="g37-geometry-reference-heading">Bilezik, masura, DUI ve makine genişliği referansları</h3>
 <p class="hint">Kaynak: Rieter G 37 Türkçe V7 teknik broşürü, 3218-v7, sayfa 27. Bunlar yayımlanmış seçenek ve referans ölçüleridir; siparişe özel uyumluluk onayı veya varsayılan seçim değildir.</p>
 <div class="table-wrap"><table>
 <thead><tr><th>İğler arası mesafe</th><th>Bilezik çapı</th><th>Masura boyu</th></tr></thead>
 <tbody>
 <tr><td>70 mm</td><td>34 · 36 · 38 · 40 · 42 · 45 mm</td><td>180–230 mm</td></tr>
 <tr><td>75 mm</td><td>42 · 45 · 48 · 51 · (54) mm</td><td>220–250 mm</td></tr>
 </tbody></table></div>
 <div class="results-grid">
 <article class="metric"><span>DUI 18 / DUI 20</span><strong>Rieter iğ aralığı</strong><small>Genel broşür seçeneği; kesin makine eşleşmesi sipariş konfigürasyonundan doğrulanmalıdır.</small></article>
 <article class="metric"><span>DUI 16</span><strong>LENA 28 + 34 mm bilezik</strong><small>Broşürde belirtilen yüksek hız paketi eşleşmesi.</small></article>
 </div>
 <div class="table-wrap"><table>
 <thead><tr><th>Genişlik referansı</th><th>Ölçü</th><th>Koşul</th></tr></thead>
 <tbody>
 <tr><td>İğ merkezi üzerinde</td><td>660 mm</td><td>Makine referans genişliği</td></tr>
 <tr><td>Takım değiştirme bankı içeride</td><td>1.062 mm</td><td>Doffer iç konumda</td></tr>
 <tr><td>Takım değiştirme bankı dışarıda</td><td>1.380 mm</td><td>Doffer dış konumda</td></tr>
 <tr><td>ROBOspin ile</td><td>1.586 mm</td><td>Opsiyonel ROBOspin</td></tr>
 </tbody></table></div>
 <p class="disclaimer">Genişlik değerleri birbirine eklenmez; farklı makine/ekipman durumlarının ayrı referanslarıdır. Bilezik, masura ve iğ seçimi gerçek makine sipariş çizimi, seri numarası ve kurulu opsiyonlarla ayrıca doğrulanmalıdır. Bu tablo bina yerleşim boşluklarını veya servis açıklıklarını içermez.</p>
 </section>
 <section class="subpanel" aria-labelledby="g37-technical-reference-heading">
 <h3 id="g37-technical-reference-heading">G 37 teknik veri referansları</h3>
 <p class="hint">Kaynak: Rieter G 37 Türkçe V7 teknik broşürü, 3218-v7, sayfa 27. Değerler kaynakta yayımlanan teknik referanslardır; makine ayarı, çalışma hedefi veya otomatik limit değildir.</p>
 <div class="table-wrap"><table><thead><tr><th>Teknik başlık</th><th>G 37 V7 referansı</th></tr></thead><tbody>
 <tr><td>Ham madde uzunluğu</td><td>63 mm'ye kadar pamuk, suni/sentetik elyaf ve karışımlar</td></tr>
 <tr><td>İplik numarası · pamuk</td><td>90–3,7 tex · Nm 11–270 · Ne 6,5–160</td></tr>
 <tr><td>İplik numarası · karışım ve suni/sentetik</td><td>60–3,7 tex · Nm 17–270 · Ne 10–160</td></tr>
 <tr><td>Büküm aralığı</td><td>400–3.000 T/m</td></tr>
 <tr><td>Çekim</td><td>12–95 mekanik · 12–80 teknolojik</td></tr>
 <tr><td>İğ sayısı</td><td>70 mm: en fazla 1.824 · 75 mm: en fazla 1.632 · seksiyon başına 48</td></tr>
 <tr><td>İğ devri</td><td>HPS 28 / LENA 28 ile 28.000 dev/dak'ya kadar; iğ ve paket uygunluğu doğrulanmalıdır</td></tr>
 <tr><td>Şebeke</td><td>380–440 V · 50/60 Hz</td></tr>
 <tr><td>Basınçlı hava</td><td>Minimum besleme basıncı 7 bar</td></tr>
 <tr><td>Gerekli vakum</td><td>50–200 Pa</td></tr>
 </tbody></table></div>
 <div class="notice"><strong>G 37 1200 ekonomik varyantı ayrı konfigürasyondur:</strong> 70 mm iğ aralığı, en fazla 1.200 iğ, Ne 20–80 (Ne 10–80 opsiyon), Novibra HPS 20 ile en fazla 20.000 dev/dak, invertörsüz tek taraflı emiş ve 55 kW ana motor. Bu değerler standart G 37 ile birleştirilmez.</div>
 <p class="disclaimer">28.000 dev/dak değeri yalnızca HPS 28/LENA 28 donanımı için broşürde belirtilen üst değerdir. G 37 1200 için ayrı 20.000 dev/dak verisi geçerlidir. Gerçek makinenin seri numarası, kurulu iğ tipi ve sipariş donanımı ayrıca doğrulanmalıdır.</p>
 </section>
 <p class="disclaimer">Makine uzunluğu kaynağı: Rieter G 37 Türkçe V7 teknik broşürü, 3218-v7, sayfa 26. G 37 1200 ekonomik varyantı genel G 37 maksimumlarıyla karıştırılmaz. 144 iğ yalnızca talep üzerine belirtilmiştir. Uzunluk sonucu bina yerleşim boşluklarını ve müşteri özel ekipmanlarını kapsamaz.</p></section>`;
 const form=app.querySelector("#g37-length-form"),error=app.querySelector("#g37-length-error"),output=app.querySelector("#g37-length-result");
 const variantField=form.elements?.machineVariant,countField=form.elements?.spindleCount,gaugeField=form.elements?.spindleGaugeMm;
 if(variantField&&countField)variantField.addEventListener("change",()=>{if(variantField.value==="g37-1200"&&["1824","1632"].includes(countField.value))countField.value="1200";else if(variantField.value==="standard"&&countField.value==="1200")countField.value="1824";});
 if(gaugeField&&countField)gaugeField.addEventListener("change",()=>{if(gaugeField.value==="75"&&countField.value==="1824")countField.value="1632";else if(gaugeField.value==="70"&&countField.value==="1632")countField.value="1824";});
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
