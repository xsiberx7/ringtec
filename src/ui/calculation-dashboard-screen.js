export function renderCalculationDashboardScreen(app) {
  app.innerHTML = `
    <section class="panel calculation-dashboard home-welcome">
      <div class="dashboard-title-row">
        <div>
          <p class="eyebrow">RINGTEX</p>
          <h2>RINGTEX TEKSTİL HESAPLAMA ARACI</h2>
          <p class="dashboard-subtitle">Çevrimdışı ring iplik hesaplama merkezi</p>
        </div>
        <span class="pill">ÇEVRİMDIŞI</span>
      </div>
      <p class="home-instruction">Hesaplama yapmak için üst menüden ilgili bölümü açın. Gereksiz kısayollar ve tekrarlanan menüler kaldırılmıştır.</p>
    </section>`;
}
