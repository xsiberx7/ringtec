import { calculateElastaneBobbinYield, calculateElastaneStockYield, calculateElastaneInventoryYield } from "./elastane-yield-form.js";

const f = (value, digits = 2) => new Intl.NumberFormat("tr-TR", { maximumFractionDigits: digits }).format(value);
const commonFields = () => `
<div class="grid">
<label>Elastan numarası<input name="elastaneCount" inputmode="decimal" placeholder="Örn. 40" required></label>
<label>Elastan birimi<select name="elastaneUnit"><option value="denier">Denye</option><option value="dtex">dtex</option><option value="tex">tex</option></select></label>
<label>Nihai iplik numarası<input name="yarnCount" inputmode="decimal" placeholder="Örn. 30" required></label>
<label>İplik numarası sistemi<select name="yarnUnit"><option value="ne">Ne</option><option value="nm">Nm</option><option value="tex">tex</option><option value="dtex">dtex</option></select></label>
<label>Çekim oranı hesaplama yöntemi<select name="draftMethod" class="draft-method"><option value="ratio">Çekim oranını doğrudan gir</option><option value="speeds">Hızlardan hesapla</option></select></label>
<div class="draft-ratio-field"><label>Elastan çekim oranı<input name="elastaneDraftRatio" inputmode="decimal" placeholder="Doğrulanmış oran"></label></div>
<div class="draft-speed-fields" hidden><label>Ring çıkış hızı (m/dak)<input name="deliverySpeedMMin" inputmode="decimal" placeholder="Ölçülen / doğrulanmış hız"></label><label>Elastan besleme hızı (m/dak)<input name="elastaneFeedSpeedMMin" inputmode="decimal" placeholder="Ölçülen / doğrulanmış hız"></label></div>
<label>Elastan kayıp senaryosu (%)<input name="elastaneLossPercent" inputmode="decimal" placeholder="0" required></label>
</div>`;
function metrics(r) {
  return `<div class="results-grid">
<article class="metric featured"><span>Üretilebilecek teorik nihai iplik</span><strong>${f(r.finalYarnKg)} kg</strong><small>Elastan oranı: %${f(r.elastanePercent,3)}</small></article>
<article class="metric"><span>Net mevcut elastan</span><strong>${f(r.elastaneMassKg,3)} kg</strong></article>
<article class="metric"><span>Kayıp sonrası kullanılabilir elastan</span><strong>${f(r.usableElastaneKg,3)} kg</strong></article>
<article class="metric"><span>Nihai iplikte elastan</span><strong>${f(r.usableElastaneKg,3)} kg</strong></article>
<article class="metric"><span>Nihai iplikte kılıf lifi</span><strong>${f(r.sheathKg)} kg</strong></article>
<article class="metric"><span>Efektif elastan</span><strong>${f(r.finalElastaneTex,4)} tex</strong></article>
<article class="metric"><span>Nihai iplik inceliği</span><strong>${f(r.yarnTex,4)} tex</strong></article>
<article class="metric"><span>Uygulanan elastan çekim oranı</span><strong>${f(r.draftRatio,4)} kat</strong></article>
</div>`;
}
function inventoryMetrics(r) {
  const limit = r.limitingComponent === "both" ? "Elastan ve kılıf lifi birlikte" : r.limitingComponent === "elastane" ? "Elastan" : "Kılıf lifi";
  return `<div class="results-grid">
<article class="metric featured"><span>Üretilebilecek azami nihai iplik</span><strong>${f(r.maxYarnKg)} kg</strong><small>Sınırlayıcı malzeme: ${limit}</small></article>
<article class="metric"><span>Elastan stoku</span><strong>${f(r.elastaneStockKg,3)} kg</strong></article>
<article class="metric"><span>Brüt tüketilen elastan</span><strong>${f(r.elastaneGrossConsumedKg,3)} kg</strong></article>
<article class="metric"><span>Nihai ipliğe giren elastan</span><strong>${f(r.elastaneInYarnKg,3)} kg</strong></article>
<article class="metric"><span>Elastan proses kaybı</span><strong>${f(r.elastaneLossKg,3)} kg</strong></article>
<article class="metric"><span>Kalan elastan</span><strong>${f(r.elastaneRemainingKg,3)} kg</strong></article>
<article class="metric"><span>Kılıf lifi stoku</span><strong>${f(r.sheathStockKg,3)} kg</strong></article>
<article class="metric"><span>Tüketilen kılıf lifi</span><strong>${f(r.sheathConsumedKg,3)} kg</strong></article>
<article class="metric"><span>Kalan kılıf lifi</span><strong>${f(r.sheathRemainingKg,3)} kg</strong></article>
<article class="metric"><span>Elastan stok sınırına göre iplik</span><strong>${f(r.elastaneLimitedYarnKg)} kg</strong></article>
<article class="metric"><span>Kılıf stoku sınırına göre iplik</span><strong>${f(r.sheathLimitedYarnKg)} kg</strong></article>
</div>`;
}
function bindForm(form, engine, calculate, resultNode, errorNode, render = metrics) {
  const method = form.querySelector(".draft-method");
  const ratioField = form.querySelector(".draft-ratio-field");
  const speedFields = form.querySelector(".draft-speed-fields");
  const syncDraftInputs = () => {
    const useSpeeds = method.value === "speeds";
    ratioField.hidden = useSpeeds;
    speedFields.hidden = !useSpeeds;
    ratioField.querySelector("input").required = !useSpeeds;
    speedFields.querySelectorAll("input").forEach(input => input.required = useSpeeds);
    resultNode.hidden = true;
    errorNode.hidden = true;
  };
  method.addEventListener("change", syncDraftInputs);
  syncDraftInputs();
  form.addEventListener("submit", (event) => {
    event.preventDefault(); resultNode.hidden = true; errorNode.hidden = true;
    try {
      const data = Object.fromEntries(new FormData(form).entries());
      const r = calculate(engine, data);
      resultNode.innerHTML = render(r); resultNode.hidden = false;
    } catch (error) {
      errorNode.textContent = error instanceof Error ? error.message : "Hesaplama yapılamadı.";
      errorNode.hidden = false;
    }
  });
}
export function renderElastaneYieldScreen(engine, app) {
  app.innerHTML = `
<section class="panel">
<div class="panel-heading"><div><p class="eyebrow">RIETER RING · ÖZLÜ İPLİK</p><h2>Elastan / Lycra üretim hesabı</h2></div><span class="pill">Teorik kütle dengesi</span></div>
<p class="intro">Sabit makine veya ürün değeri kullanılmaz. Elastan numarası, iplik numarası, çekim bilgisi, bobin darası, bobin adedi ve kayıp senaryosunu her hesapta değiştirebilirsiniz.</p>
<div class="notice"><strong>Girişler:</strong> Ürün ve makine konfigürasyonunuz için doğrulanmış değerleri girin. Çekim oranını doğrudan girebilir veya ring çıkış ve elastan besleme hızlarından hesaplayabilirsiniz. Bu değerler otomatik makine ayarı değildir.</div>
<section class="subpanel"><h3>1. Bobin bazlı hesaplama</h3><p class="hint">Dolu bobin ağırlığından boş bobin darasını çıkarır; bobin adediyle çarpar.</p>
<form id="elastane-bobbin-form" novalidate>
${commonFields()}
<div class="grid">
<label>Dolu elastan bobini ağırlığı (g)<input name="grossBobbinGrams" inputmode="decimal" placeholder="Ölçülen gram" required></label>
<label>Boş bobin darası (g)<input name="emptyBobbinTareGrams" inputmode="decimal" placeholder="Ölçülen gram" required></label>
<label>Bobin adedi<input name="bobbinCount" type="number" min="1" step="1" placeholder="1 veya daha fazla" required></label>
</div>
<button class="primary" type="submit">Bobin elastanından ipliği hesapla</button><p class="error" id="bobbin-error" role="alert" hidden></p>
</form><section id="bobbin-result" class="results" aria-live="polite" hidden></section></section>
<section class="subpanel"><h3>2. Depo bazlı hesaplama</h3><p class="hint">Depodaki toplam net kullanılabilir elastan kilogramını girin.</p>
<form id="elastane-stock-form" novalidate>
${commonFields()}
<label class="stock-field">Depodaki net elastan miktarı (kg)<input name="stockElastaneKg" inputmode="decimal" placeholder="Mevcut kg" required></label>
<button class="primary" type="submit">Depo elastanından ipliği hesapla</button><p class="error" id="stock-error" role="alert" hidden></p>
</form><section id="stock-result" class="results" aria-live="polite" hidden></section></section>
<section class="subpanel"><h3>3. Mevcut iki hammaddeden nihai ürün ve kalan miktar</h3><p class="hint">Elastan ve kılıf lifi stoklarını birlikte değerlendirir; hangi malzemenin önce biteceğini ve diğerinden ne kadar kalacağını gösterir.</p>
<form id="elastane-inventory-form" novalidate>
${commonFields()}
<div class="grid">
<label>Mevcut net elastan (kg)<input name="inventoryElastaneKg" inputmode="decimal" placeholder="Örn. 100" required></label>
<label>Mevcut kılıf lifi / elyaf (kg)<input name="sheathStockKg" inputmode="decimal" placeholder="Örn. 1.000" required></label>
</div>
<button class="primary" type="submit">Nihai ürün ve kalan hammaddeleri hesapla</button><p class="error" id="inventory-error" role="alert" hidden></p>
</form><section id="inventory-result" class="results" aria-live="polite" hidden></section></section>
<p class="disclaimer">Sonuç teorik kütle dengesidir. Girilen kayıp yüzdesi elastan kütlesinden düşülür. Makine duruşu, kopuş, atık ve diğer proses kayıpları ölçülmeden tahmin edilmez. Depo ekranı canlı stok kaydı tutmaz. Enerji/elektrik hesabı içermez.</p>
</section>`;
  bindForm(app.querySelector("#elastane-bobbin-form"), engine, calculateElastaneBobbinYield, app.querySelector("#bobbin-result"), app.querySelector("#bobbin-error"));
  bindForm(app.querySelector("#elastane-stock-form"), engine, calculateElastaneStockYield, app.querySelector("#stock-result"), app.querySelector("#stock-error"));
  bindForm(app.querySelector("#elastane-inventory-form"), engine, calculateElastaneInventoryYield, app.querySelector("#inventory-result"), app.querySelector("#inventory-error"), inventoryMetrics);
}
