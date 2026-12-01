export function renderClipSimulatorScreen(app) {
  if (!app) throw new Error("RINGTEX ekran alanı bulunamadı.");
  app.innerHTML = `
    <section class="panel">
      <div class="panel-heading"><div><p class="eyebrow">RINGTEX · RİNG EKİPMANLARI</p><h2>Klips simülatörü</h2></div><span class="pill">Bağımsız modül</span></div>
      <p class="intro">Rieter G38, K46 ve K48 için klips ölçüsü, elyaf parametreleri ve saha kayıtlarını ayrı ekranda hesaplayın.</p>
      <iframe title="Klips simülatörü" src="./assets/klips-simulator.html" loading="eager" referrerpolicy="no-referrer" style="display:block;width:100%;height:calc(100dvh - 205px);min-height:850px;border:1px solid var(--border);border-radius:12px;background:#0b1120"></iframe>
    </section>`;
}