export function renderRieter114CurveScreen(app) {
  if (!app) throw new Error("RINGTEX ekran alanı bulunamadı.");
  app.innerHTML = `
    <section class="panel">
      <div class="panel-heading">
        <div><p class="eyebrow">RINGTEX · RIETER RING</p><h2>11.4 Parametre Devir Eğrisi (Rieter)</h2></div>
        <span class="pill">Bağımsız modül</span>
      </div>
      <iframe
        title="RINGTEX 11.4 Parametre Devir Eğrisi Rieter"
        src="./assets/rieter-11-4-devir-egrisi.html"
        loading="eager"
        referrerpolicy="no-referrer"
        style="display:block;width:100%;height:calc(100dvh - 190px);min-height:820px;border:1px solid var(--border);border-radius:12px;background:#0b1120"
      ></iframe>
    </section>`;
}
