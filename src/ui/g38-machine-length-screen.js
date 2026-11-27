import { calculateRieterG38MachineLengthMm } from "../core/g38-machine-length-calculations.js";

const fmt = value => new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 }).format(value);
const esc = value => String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

export function renderG38MachineLengthScreen(engine, app) {
  app.innerHTML = `
<section class="panel">
  <div class="panel-heading"><div><p class="eyebrow">RIETER G 38 · MAKİNE GEOMETRİSİ</p><h2>Makine uzunluğu hesabı</h2></div><span class="pill">Broşür formülü</span></div>
  <p class="intro">Rieter G 38 Türkçe V5 broşüründeki makine uzunluğu formülünü, seçtiğiniz iğ sayısı ve gerçek makine konfigürasyonuyla hesaplayın.</p>
  <section class="subpanel" aria-labelledby="g38-width-heading">
    <h3 id="g38-width-heading">Broşürde yayımlanan makine genişlikleri</h3>
    <p class="hint">Rieter G 38 V5 teknik broşürü, sayfa 31. Bunlar farklı referans ölçüleridir; birbirine eklenmez.</p>
    <div class="results-grid">
      <article class="metric"><span>İğ merkezi üzerinden</span><strong>660 mm</strong></article>
      <article class="metric"><span>Dofer içeride</span><strong>1.062 mm</strong></article>
      <article class="metric"><span>Dofer dışarıda</span><strong>1.380 mm</strong></article>
      <article class="metric"><span>ROBOspin ile makine genişliği</span><strong>1.586 mm</strong></article>
    </div>
    <p class="disclaimer">Genişlik değerleri, broşürdeki makine görünüşü ve ROBOspin opsiyon açıklamasına aittir. Gerçek yerleşim için makinenin sipariş çizimi, takılı opsiyonları ve servis erişim mesafeleri esas alınmalıdır.</p>
  </section>
  <section class="subpanel" aria-labelledby="g38-ring-tube-heading">
    <h3 id="g38-ring-tube-heading">Bilezik, masura ve DUI referans tablosu</h3>
    <p class="hint">Rieter G 38 Türkçe V5 teknik broşürü, sayfa 31. Değerler makine konfigürasyonuna göre yayımlanmış seçenek aralıklarıdır; otomatik uyumluluk onayı veya varsayılan seçim değildir.</p>
    <div class="table-wrap">
      <table>
        <thead><tr><th>İğler arası mesafe</th><th>Bilezik çapı</th><th>Masura boyu</th></tr></thead>
        <tbody>
          <tr><td>70 mm</td><td>34 · 36 · 38 · 40 · 42 · 45 mm</td><td>180–230 mm</td></tr>
          <tr><td>75 mm</td><td>42 · 45 · 48 · 51 mm; (54 mm)</td><td>220–250 mm</td></tr>
        </tbody>
      </table>
    </div>
    <div class="results-grid">
      <article class="metric"><span>DUI 18 / DUI 20</span><strong>Rieter iğ aralığı</strong><small>Broşürde genel seçenek olarak listelenir; kesin eşleşme makine sipariş verisiyle doğrulanmalıdır.</small></article>
      <article class="metric"><span>DUI 16</span><strong>LENA 28 + 34 mm bilezik</strong><small>Yüksek Hız Paketi koşuluyla belirtilen eşleşme.</small></article>
    </div>
    <p class="disclaimer">75 mm satırındaki 54 mm bilezik broşürde parantez içinde gösterilir. Bilezik, masura ve iğ/DUI seçimi; makinenin gerçek iğ tipi, bilezik bankı, sipariş opsiyonları ve Rieter teknik belgeleriyle ayrıca doğrulanmalıdır. Bu tablo tek başına makineye parça uygunluğu garantisi vermez.</p>
  </section>
  <section class="subpanel" aria-labelledby="g38-technical-reference-heading">
    <h3 id="g38-technical-reference-heading">G 38 teknik veri referansı · güncel Rieter kaynak</h3>
    <p class="hint">Kaynak: Rieter resmi G 38 ürün sayfası (FE/SE). Yayımlanan aralıklar makine seçimi veya çalışma hedefi değildir; gerçek konfigürasyon teyit edilmelidir.</p>
    <div class="table-wrap"><table><thead><tr><th>Parametre</th><th>G 38 FE</th><th>G 38 SE</th></tr></thead><tbody>
    <tr><td>Ham madde uzunluğu</td><td colspan="2">63 mm'ye kadar pamuk, suni/sentetik elyaf ve karışımlar</td></tr>
    <tr><td>İplik numarası</td><td>Ne 4,5–160</td><td>Ne 6,5–160</td></tr>
    <tr><td>Büküm</td><td>200–3.000 T/m</td><td>400–3.000 T/m</td></tr>
    <tr><td>Mekanik çekim</td><td>8–130</td><td>12–95</td></tr>
    <tr><td>Teknolojik çekim</td><td>10–80</td><td>12–80</td></tr>
    <tr><td>VARIOspin</td><td>6–250 (opsiyon)</td><td>—</td></tr>
    <tr><td>İğ devri</td><td colspan="2">28.000 dev/dak'ya kadar (donanım koşullu)</td></tr>
    <tr><td>İplik teslimat hızı</td><td colspan="2">40 m/dak'ya kadar (kaynak üst değeri)</td></tr>
    <tr><td>Azami iğ sayısı</td><td colspan="2">70 mm aralık: 1.824 iğ · 75 mm aralık: 1.632 iğ</td></tr>
    <tr><td>Yüksek hız paketi</td><td colspan="2">LENA 28 · DUI 16 · 34 mm bilezik</td></tr>
    </tbody></table></div>
    <p class="disclaimer">FE ve SE çekim aralıkları birbirinin yerine kullanılamaz. 28.000 dev/dak ve 40 m/dak broşür üst değerleridir; makine konfigürasyonunu, malzemeyi, ipliği veya çalışma hedefini doğrulamaz.</p>
    <aside class="notice" role="note" aria-label="Basınçlı hava kaynağı birim tutarsızlığı">
      <strong>Kaynak kontrol uyarısı · Basınçlı hava tüketimi</strong>
      <p>Rieter G 38 Türkçe V5 broşüründe 1,5 / 1,75 / 2 değerleri <b>Nm³/s</b> olarak basılmıştır. Aynı üreticinin İngilizce ve Portekizce V5 broşürlerinde aynı değerler <b>Nm³/h</b> olarak yer alır. Birimler arasında 3.600 kat fark bulunduğundan bu değerler bu uygulamada hesap girdisi veya tasarım kabulü olarak kullanılmaz. Makinenizin basınçlı hava ihtiyacı için seri numarasına uygun Rieter teknik dokümanını esas alın.
    </aside>
  </section>
  <form id="g38-length-form" novalidate>
    <fieldset><legend>1. İğ konfigürasyonu</legend><div class="grid">
      <label>Toplam iğ sayısı<input name="spindleCount" type="number" min="144" max="1824" step="48" inputmode="numeric" value="1824" required></label>
      <p class="hint">Başlangıç iğ sayısı: 1.824 (70 mm). Alan düzenlenebilir; 75 mm aralıkta üst sınır 1.632 iğdir.</p>
      <label>İğler arası mesafe<select name="spindleGaugeMm" required><option value="70" selected>70 mm</option><option value="75">75 mm</option></select></label>
    </div><label class="notice special-config"><input class="special-checkbox" name="special144SpindleConfiguration" type="checkbox"> 144 iğ özel sipariş konfigürasyonu (Rieter broşüründe yalnızca talep üzerine)</label></fieldset>
    <fieldset><legend>2. Emiş ve makine sonu</legend><div class="grid">
      <label>Emiş konfigürasyonu<select name="suctionConfiguration" required><option value="" selected disabled>Konfigürasyonu seçin</option><option value="single-sided">Tek taraflı emiş</option><option value="double-sided">Çift taraflı emiş</option></select></label>
      <label>Makine sonu konfigürasyonu<select name="endConfiguration" required><option value="" selected disabled>Konfigürasyonu seçin</option><option value="roboload-wildload">ROBOload + WILDload (C1)</option><option value="roboload">ROBOload (C2)</option><option value="winder-link">Bobin makinesi bağlantısı (C3)</option></select></label>
    </div></fieldset>
    <fieldset><legend>3. Tahrik ve ham madde</legend><div class="grid">
      <label>Ara tahrik (IMD)<select name="intermediateDrive" required><option value="" selected disabled>Konfigürasyonu seçin</option><option value="with-imd">Var · 600 mm</option><option value="without-imd">Yok</option></select></label>
      <label>Ham madde grubu<select name="rawMaterialCategory" required><option value="" selected disabled>Konfigürasyonu seçin</option><option value="cotton">%100 pamuk</option><option value="other">Diğer ham maddeler / karışımlar</option></select></label>
    </div></fieldset>
    <button class="primary" type="submit">Makine uzunluğunu hesapla</button>
    <p id="g38-length-error" class="error" role="alert" hidden></p>
  </form>
  <section id="g38-length-result" class="results" aria-live="polite" hidden></section>
  <p class="disclaimer">Kaynak: Rieter G 38 Türkçe teknik broşürü, 3236-v5 tr 2410; makine uzunluğu sayfa 30, genişlik ölçüleri sayfa 31. Standart minimum 288 iğdir; 144 iğ seçeneği yalnızca talep üzerine belirtilmiştir ve gerçek makine sipariş konfigürasyonuyla doğrulanmalıdır. Hesap yalnızca broşürde tanımlanan geometrik makine uzunluğunu verir; bina yerleşim boşlukları, servis erişimi ve müşteri özel ekipmanları dahil değildir. Makinenizin gerçek opsiyonları ve üretim konfigürasyonu doğrulanmalıdır.</p>
</section>`;
  const form = app.querySelector("#g38-length-form");
  const error = app.querySelector("#g38-length-error");
  const output = app.querySelector("#g38-length-result");
  const countField=form.elements?.spindleCount,gaugeField=form.elements?.spindleGaugeMm;
  if(gaugeField&&countField)gaugeField.addEventListener("change",()=>{if(gaugeField.value==="75"&&countField.value==="1824")countField.value="1632";else if(gaugeField.value==="70"&&countField.value==="1632")countField.value="1824";});
  form.addEventListener("submit", event => {
    event.preventDefault();
    error.hidden = true;
    output.hidden = true;
    try {
      const raw = Object.fromEntries(new FormData(form).entries());
      const input = {
        spindleCount: Number(raw.spindleCount),
        spindleGaugeMm: Number(raw.spindleGaugeMm),
        suctionConfiguration: raw.suctionConfiguration,
        endConfiguration: raw.endConfiguration,
        intermediateDrive: raw.intermediateDrive,
        rawMaterialCategory: raw.rawMaterialCategory,
        special144SpindleConfiguration: raw.special144SpindleConfiguration === "on"
      };
      const result = calculateRieterG38MachineLengthMm(input);
      const canonical = engine.run("rieter.g38.machine-length", input);
      if (canonical.value !== result.totalLengthMm) throw new Error("Hesaplama motoru ile ayrıntı dökümü uyuşmuyor.");
      output.innerHTML = `
        <div class="result-heading"><div><p class="eyebrow">HESAPLAMA SONUCU</p><h3>Rieter G 38 makine uzunluğu</h3></div><span class="pill">V5 · sayfa 30</span></div>
        <div class="results-grid">
          <article class="metric featured"><span>Toplam makine uzunluğu</span><strong>${fmt(result.totalLengthMm)} mm</strong><small>${fmt(result.totalLengthMm / 1000)} m</small></article>
          <article class="metric"><span>İğ grubu uzunluğu</span><strong>${fmt(result.spindleSectionLengthMm)} mm</strong></article>
          <article class="metric"><span>Ara tahrik (IMD)</span><strong>${fmt(result.intermediateDriveMm)} mm</strong></article>
          <article class="metric"><span>Sabit C uzunluğu</span><strong>${fmt(result.fixedLengthMm)} mm</strong></article>
        </div>
        <p class="hint">L = (${fmt(result.spindleCount)} / 2 × ${fmt(result.spindleGaugeMm)}) + ${fmt(result.intermediateDriveMm)} + ${fmt(result.fixedLengthMm)} = ${fmt(result.totalLengthMm)} mm</p>`;
      output.hidden = false;
    } catch (err) {
      error.textContent = err instanceof Error ? err.message : "Hesaplama yapılamadı.";
      error.hidden = false;
    }
  });
}
