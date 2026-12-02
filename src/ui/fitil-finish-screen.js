export function renderFitilFinishScreen(app) {
  if (!app) throw new Error("RINGTEX ekran alanı bulunamadı.");
  app.innerHTML = `
    <section class="panel">
      <div class="panel-heading"><div><p class="eyebrow">RINGTEX · ÜRETİM HESABI</p><h2>Fitil bitiş ve net iplik</h2></div><span class="pill">Bağımsız modül</span></div>
      <p class="intro">Fitil bobini ağırlığı ve makine parametrelerinden tahmini net iplik miktarını, üretim süresini ve bitiş zamanını hesaplayın.</p>
      <iframe title="Fitil bitiş ve net iplik hesaplayıcı" src="./assets/fitil-bitis-net-iplik.html" loading="eager" referrerpolicy="no-referrer" style="display:block;width:100%;height:calc(100dvh - 205px);min-height:760px;border:1px solid var(--border);border-radius:12px;background:#0f172a"></iframe>
    </section>`;
}