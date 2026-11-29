export function renderCalculationDashboardScreen(app, _openPanel, liveSummary = {}) {
  const summaryValue = (value, unit = "") => value === null || value === undefined || value === ""
    ? "Henüz hesaplanmadı"
    : `${new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 2 }).format(value)}${unit}`;
  app.innerHTML = `
    <section class="panel calculation-dashboard home-welcome">
      <div class="dashboard-title-row">
        <div><p class="eyebrow">RINGTEX</p><h2>RINGTEX TEKSTİL HESAPLAMA ARACI</h2><p class="dashboard-subtitle">Çevrimdışı ring iplik hesaplama merkezi</p></div>
        <span class="pill">ÇEVRİMDIŞI</span>
      </div>
      <section class="live-summary" aria-label="Hesaplama özeti">
        <article class="live-summary-card"><span>ORTALAMA AYARLANMIŞ KOPS ÇAPI</span><strong data-live-summary="adjustedKops">${summaryValue(liveSummary.adjustedKops, " mm")}</strong></article>
        <article class="live-summary-card"><span>DEVİR EĞRİSİ ORTALAMASI</span><strong data-live-summary="curveAveragePercent">${summaryValue(liveSummary.curveAveragePercent, " %")}</strong></article>
        <article class="live-summary-card"><span>ORTALAMA İĞ DEVRİ</span><strong data-live-summary="averageSpindleRpm">${summaryValue(liveSummary.averageSpindleRpm)}</strong><small>dev/dak</small></article>
      </section>
      <p class="home-instruction">Hesaplama yapmak için sol taraftaki açılır menüden ilgili bölümü seçin. Her hesaplama menüde yalnızca bir kez bulunur.</p>
    </section>`;
}
