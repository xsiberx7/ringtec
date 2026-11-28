import { calculateIntegratedRovingToCopSimulation } from "../core/integrated-roving-to-cop-simulation.js";

const nf = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 3 });
const fmt = value => nf.format(value);
const safe = value => String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));

function scenarioCard(item) {
  return `<article class="metric">
    <span>${item.type} · teorik toplam iplik</span><strong>${fmt(item.finalYarnMassKg)} kg</strong>
    <small>Fitil kaynaklı bileşen: ${fmt(item.sheathMassKg)} kg · Elastan: ${fmt(item.elastaneMassKg)} kg</small>
    <small>Teorik çekim ilişkisi: ${fmt(item.totalDraftRatio)} · İplik uzunluğu: ${fmt(item.yarnLengthKm)} km</small>
    <small>Mevcut fitilden tam kops adedi: ${fmt(item.copCountAvailable)} · Hedef için gereken: ${fmt(item.requiredCopCount)}</small>
    <small>Hedef farkı: ${fmt(item.targetDifferenceKg)} kg</small>
    <strong class="${item.targetCanBeMet ? "success-text" : "warning-text"}">${item.targetCanBeMet ? "Teorik kütle hedefi karşılanıyor" : "Mevcut fitil kütlesi hedef için yetersiz"}</strong>
  </article>`;
}

export function renderIntegratedRovingToCopSimulationScreen(app) {
  app.innerHTML = `
  <section class="panel">
    <div class="panel-heading"><div><p class="eyebrow">RIETER RING · BİRLEŞİK TEORİK MODEL</p><h2>Fitilden kops'a birleşik simülasyon</h2></div><span class="pill">Genel model</span></div>
    <p class="intro">Hazır fitil bobininden başlayan; fitil bileşimini, teorik numara dönüşümünü, elastanlı/elastansız kütle senaryolarını ve kilogram hedefi için kops ihtiyacını tek akışta ilişkilendiren eğitim simülasyonu.</p>
    <form id="integrated-roving-cop-form" novalidate>
      <fieldset><legend>1. Hazır fitil</legend><div class="grid">
        <label>Fitil numarası<input name="rovingCount" inputmode="decimal" placeholder="Fitil numarası" required></label>
        <label>Fitil numara sistemi<select name="rovingUnit"><option value="tex">tex</option><option value="dtex">dtex</option><option value="nm">Nm</option><option value="ne">Ne</option></select></label>
        <label>Hazır fitil net miktarı (kg)<input name="rovingMassKg" inputmode="decimal" placeholder="Net fitil kg" required></label>
      </div><p class="hint">Elyaf türleri ve karışım yüzdeleri yalnızca hazır fitil için tanımlanır. En az bir satır girilmeli ve toplam %100 olmalıdır.</p>
      <div class="grid fibre-grid">
        ${[1,2,3,4].map(index => `<label>Elyaf ${index}<input name="fibreName${index}" placeholder="Elyaf türü"></label><label>Karışım yüzdesi (%)<input name="fibrePercent${index}" inputmode="decimal" placeholder="%"></label>`).join("")}
      </div></fieldset>
      <fieldset><legend>2. Nihai ring iplik tanımı</legend><div class="grid">
        <label>Nihai iplik numarası<input name="yarnCount" inputmode="decimal" placeholder="Hedef iplik numarası" required></label>
        <label>İplik numara sistemi<select name="yarnUnit"><option value="tex">tex</option><option value="dtex">dtex</option><option value="nm">Nm</option><option value="ne">Ne</option></select></label>
        <label>Elastan oranı · nihai kütleye göre (%)<input name="elastanePercent" inputmode="decimal" placeholder="Elastanlı senaryo oranı" required></label>
        <label>Teorik fitil kayıp varsayımı (%)<input name="lossPercent" inputmode="decimal" value="0" required></label>
      </div><p class="hint">Elastansız senaryoda elastan oranı sıfır kabul edilir. Elastanlı senaryoda elastan, fitil karışımından ayrı bir bileşendir. Oran, nihai iplik kütlesi içindeki paydır.</p></fieldset>
      <fieldset><legend>3. Kops ve nihai hedef</legend><div class="grid">
        <label>Bir kops net iplik kütlesi (g)<input name="netCopMassG" inputmode="decimal" placeholder="Net iplik gramı" required></label>
        <label>Nihai üretim hedefi (kg)<input name="targetKg" inputmode="decimal" placeholder="Hedef kg" required></label>
      </div><p class="hint">Kops sayısı, kullanıcı tarafından girilen net kops kütlesinden teorik olarak hesaplanır. Paket geometrisi ve dolum profili mevcut KOPS merkezindeki ayrı ölçüm tabanlı modelde değerlendirilir.</p></fieldset>
      <button class="primary" type="submit">İki senaryoyu simüle et</button><p id="integrated-simulation-error" class="error" role="alert" hidden></p>
    </form>
    <section id="integrated-simulation-results" class="results" aria-live="polite" hidden></section>
    <p class="disclaimer">Bu ekran yalnızca kullanıcı girdilerine dayalı matematiksel ve kütle dengesi simülasyonudur. Makine ayarı, hız, çalışma süresi, proses reçetesi, makine kontrolü veya gerçek üretim kaydı üretmez. Kayıp yüzdesi varsayımsaldır; elastan hesabı kütle payı modelidir ve makine uyumluluğu iddiası taşımaz.</p>
  </section>`;
  const form = app.querySelector("#integrated-roving-cop-form");
  const error = app.querySelector("#integrated-simulation-error");
  const output = app.querySelector("#integrated-simulation-results");
  form.addEventListener("submit", event => {
    event.preventDefault();
    error.hidden = true;
    output.hidden = true;
    try {
      const values = Object.fromEntries(new FormData(form).entries());
      const fibres = [1,2,3,4].map(index => ({name: values["fibreName"+index], percent: values["fibrePercent"+index]}));
      const result = calculateIntegratedRovingToCopSimulation({...values, fibres});
      output.innerHTML = `
        <div class="result-heading"><div><p class="eyebrow">SİMÜLASYON SONUCU</p><h3>Elastanlı / elastansız karşılaştırma</h3></div><span class="pill">Teorik kütle dengesi</span></div>
        <div class="results-grid">
          <article class="metric featured"><span>Hazır fitil inceliği</span><strong>${fmt(result.rovingTex)} tex</strong><small>Nihai iplik: ${fmt(result.yarnTex)} tex · Fitil net kütlesi: ${fmt(result.rovingMassKg)} kg</small></article>
          <article class="metric"><span>Fitil sonrası teorik kütle</span><strong>${fmt(result.netSheathMassKg)} kg</strong><small>Kayıp varsayımı: ${fmt(result.lossPercent)}%</small></article>
        </div>
        <div class="results-grid">${result.scenarios.map(scenarioCard).join("")}</div>
        <h4>Hazır fitil elyaf kütle dağılımı</h4>
        <div class="results-grid">${result.fibreMassBreakdown.map(item => `<article class="metric"><span>${safe(item.name)} · ${fmt(item.percent)}%</span><strong>${fmt(item.inputMassKg)} kg</strong><small>Kayıp varsayımı sonrası: ${fmt(item.retainedMassKg)} kg</small></article>`).join("")}</div>
        <p class="hint">Hesaplanan teorik çekim ilişkisi yalnızca iki doğrusal yoğunluğun matematiksel oranıdır; makine ayarı veya uygulanabilir proses değeri değildir. Kops adedi tam kops esasına göre aşağı/yukarı tam sayı hesabıdır.</p>`;
      output.hidden = false;
    } catch (cause) {
      error.textContent = cause instanceof Error ? cause.message : "Simülasyon yapılamadı.";
      error.hidden = false;
    }
  });
}
