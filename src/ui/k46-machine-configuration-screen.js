import {
  RIETER_K46_DEFAULT_SPINDLE_COUNT,
  RIETER_K46_MAX_SPINDLES,
  validateRieterK46SpindleCount
} from "../core/k46-machine-configuration.js";

const fmt = value => new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 }).format(value);

export function renderK46MachineConfigurationScreen(app) {
  app.innerHTML = `
<section class="panel">
  <div class="panel-heading"><div><p class="eyebrow">RIETER K 46 · MAKİNE KONFİGÜRASYONU</p><h2>K 46 iğ sayısı</h2></div><span class="pill">Teknik referans</span></div>
  <p class="intro">Rieter K 46 kompakt iplik makinesi için iğ sayısını kontrol edin. Başlangıç değeri 1.824 iğdir ve değiştirilebilir.</p>
  <form id="k46-configuration-form" novalidate>
    <fieldset><legend>Kurulu makine bilgisi</legend>
      <label>Toplam iğ sayısı<input name="spindleCount" type="number" min="1" max="1824" step="1" value="${RIETER_K46_DEFAULT_SPINDLE_COUNT}" inputmode="numeric" required></label>
      <p class="hint">Başlangıç: 1.824 iğ · Değiştirilebilir üst sınır: 1.824 iğ.</p>
      <button class="primary" type="submit">İğ sayısını doğrula</button>
      <p id="k46-configuration-error" class="error" role="alert" hidden></p>
      <p id="k46-configuration-result" class="hint" aria-live="polite" hidden></p>
    </fieldset>
  </form>
  <section class="subpanel"><h3>Kaynak ve hesaplama sınırı</h3>
    <p>Rieter LINK 69/2016, güncellenmiş K 46 modelinin 1.824 iğe kadar sunulduğunu belirtir. Bu değer azami iğ kapasitesi referansıdır; gerçek kurulu iğ sayısı değiştirilebilir.</p>
    <p class="disclaimer">K 46 makine uzunluğu hesabı bu ekranda yapılmaz. K 46'ya özgü makine nesli, iğ aralığı, ara tahrik ve uç ölçüleri doğrulanmadan K 48 sabit ölçüleri kullanılmaz. Yerleşim hesabında seri numarasına özel Rieter çizimi esas alınmalıdır.</p>
    <p class="hint">Kaynak: <a href="https://www.suessen.com/fileadmin/user_upload/services/documents/customer-magazines/link/69/rieter-customer-magazine-link-no-69-79697-en.pdf" target="_blank" rel="noopener">Rieter LINK 69/2016 · K 46 ürün haberi</a>.</p>
  </section>
</section>`;
  const form = app.querySelector("#k46-configuration-form");
  const error = app.querySelector("#k46-configuration-error");
  const result = app.querySelector("#k46-configuration-result");
  form.addEventListener("submit", event => {
    event.preventDefault();
    error.hidden = true;
    result.hidden = true;
    try {
      const count = validateRieterK46SpindleCount(form.elements.spindleCount.value);
      result.textContent = `K 46 iğ sayısı doğrulandı: ${fmt(count)} / ${fmt(RIETER_K46_MAX_SPINDLES)} iğ.`;
      result.hidden = false;
    } catch (cause) {
      error.textContent = cause instanceof Error ? cause.message : "İğ sayısı doğrulanamadı.";
      error.hidden = false;
    }
  });
}
