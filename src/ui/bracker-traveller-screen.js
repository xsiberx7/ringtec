export function renderBrackerTravellerScreen(app) {
  if (!app) throw new Error("RINGTEX ekran alanı bulunamadı.");
  app.innerHTML = `
    <section class="panel bracker-traveller-panel">
      <div class="panel-heading">
        <div><p class="eyebrow">RINGTEX · RING EKİPMANLARI</p><h2>Kopça seçim asistanı</h2></div>
        <span class="pill">Bağımsız modül</span>
      </div>
      <p class="intro">Bräcker kopça reçetesi, ISO numarası, alternatifler, bakım notları ve makine kayıtları.</p>
      <iframe
        title="Kopça seçim asistanı"
        src="./assets/kopca-secim-asistani.html"
        loading="eager"
        referrerpolicy="no-referrer"
        style="display:block;width:100%;height:calc(100dvh - 220px);min-height:720px;border:1px solid var(--border);border-radius:12px;background:#f1f5f9"
      ></iframe>
    </section>`;
}
