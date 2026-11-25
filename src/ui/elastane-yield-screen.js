import { calculateElastaneBobbinYield, calculateElastaneStockYield } from "./elastane-yield-form.js";

const number = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 3 });
const f = (value, digits = 2) => new Intl.NumberFormat("tr-TR", { maximumFractionDigits: digits }).format(value);
const commonFields = (prefix) => `
<div class="grid">
<label>Elastan numarası<input name="elastaneCount" inputmode="decimal" value="40" required></label>
<label>Elastan birimi<select name="elastaneUnit"><option value="denier">Denye</option><option value="dtex">dtex</option><option value="tex">tex</option></select></label>
<label>Elastan çekim oranı<input name="elastaneDraftRatio" inputmode="decimal" placeholder="Doğrulanmış oran" required></label>
<label>Nihai iplik numarası<input name="yarnCount" inputmode="decimal" value="30" required></label>
<label>İplik numarası sistemi<select name="yarnUnit"><option value="ne">Ne</option><option value="nm">Nm</option><option value="tex">tex</option><option value="dtex">dtex</option></select></label>
<label>Elastan kayıp senaryosu (%)<input name="elastaneLossPercent" inputmode="decimal" value="0" required></label>
</div>`;
function metrics(r) {
  return `<div class="results-grid">
<article class="metric featured"><span>Üretilebilecek teorik nihai iplik</span><strong>${f(r.finalYarnKg)} kg</strong><small>Elastan oranı: %${f(r.elastanePercent,3)}</small></article>
<article class="metric"><span>Net mevcut elastan</span><strong>${f(r.elastaneMassKg,3)} kg</strong></article>
<article class="metric"><span>Kayıp sonrası kullanılabilir elastan</span><strong>${f(r.usableElastaneKg,3)} kg</strong></article>
<article class="metric"><span>Nihai iplikte elastan</span><strong>${f(r.usableElastaneKg,3)} kg</strong></article>
<article class="metric"><span>Nihai iplikte kılıf lifi</span><strong>${f(r.sheathKg)} kg</strong></article>
<article class="metric"><span>Hesaplanan efektif elastan</span><strong>${f(r.finalElastaneTex,4)} tex</strong></article>
<article class="metric"><span>Toplam nihai iplik inceliği</span><strong>${f(r.yarnTex,4)} tex</strong></article>
</div>`;
}
function bindForm(form, engine, calculate, resultNode, errorNode) {
  form.addEventListener("submit", (event) => {
    event.preventDefault(); resultNode.hidden = true; errorNode.hidden = true;
    try {
      const data = Object.fromEntries(new FormData(form).entries());
      const r = calculate(engine, data);
      resultNode.innerHTML = metrics(r); resultNode.hidden = false;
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
<p class="intro">Bobindeki veya depodaki net elastan miktarından, seçilen nihai iplik numarası ve doğrulanmış elastan çekim oranıyla üretilebilecek teorik iplik miktarını hesaplayın.</p>
<div class="notice"><strong>Gerekli bilgiler:</strong> Elastan denye/dtex/tex değeri, elastan çekim oranı ve nihai iplik numarası. Çekim oranı makine ve besleme düzenine göre doğrulanmalıdır; örnek değerler makine ayarı değildir.</div>
<section class="subpanel"><h3>1. Bobin bazlı hesaplama</h3><p class="hint">Bir veya birden fazla elastan bobini. Net elastan gramajı, dolu bobin ağırlığından boş bobin darası çıkarılarak bulunur.</p>
<form id="elastane-bobbin-form" novalidate>
${commonFields("bobbin")}
<div class="grid">
<label>Dolu elastan bobini ağırlığı (g)<input name="grossBobbinGrams" inputmode="decimal" placeholder="Örn. 1250" required></label>
<label>Boş bobin darası (g)<input name="emptyBobbinTareGrams" inputmode="decimal" placeholder="Örn. 80" required></label>
<label>Bobin adedi<input name="bobbinCount" type="number" min="1" step="1" value="1" required></label>
</div>
<button class="primary" type="submit">Bobin elastanından ipliği hesapla</button><p class="error" id="bobbin-error" role="alert" hidden></p>
</form><section id="bobbin-result" class="results" aria-live="polite" hidden></section></section>
<section class="subpanel"><h3>2. Depo bazlı hesaplama</h3><p class="hint">Depodaki toplam kullanılabilir elastan kilogramını girin.</p>
<form id="elastane-stock-form" novalidate>
${commonFields("stock")}
<label class="stock-field">Depodaki net elastan miktarı (kg)<input name="stockElastaneKg" inputmode="decimal" placeholder="Örn. 25" required></label>
<button class="primary" type="submit">Depo elastanından ipliği hesapla</button><p class="error" id="stock-error" role="alert" hidden></p>
</form><section id="stock-result" class="results" aria-live="polite" hidden></section></section>
<p class="disclaimer">Sonuç teorik kütle dengesidir. Kayıp yüzdesi, girilen elastan miktarının kullanılabilir kısmından düşülür. Kılıf lifi miktarı, nihai iplik kütlesinden kullanılabilir elastan kütlesi çıkarılarak hesaplanır. Üretim duruşları, kopuşlar ve gerçek proses kayıpları ölçülmeden tahmin edilmez. Bu ekran canlı stok kaydı tutmaz.</p>
</section>`;
  bindForm(app.querySelector("#elastane-bobbin-form"), engine, calculateElastaneBobbinYield, app.querySelector("#bobbin-result"), app.querySelector("#bobbin-error"));
  bindForm(app.querySelector("#elastane-stock-form"), engine, calculateElastaneStockYield, app.querySelector("#stock-result"), app.querySelector("#stock-error"));
}
