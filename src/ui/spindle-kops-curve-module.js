import { renderSpindleCurveEditorScreen } from "./spindle-curve-editor-screen.js";

const numberFormat = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 2 });
const MAX_HEIGHT_MM = 175;

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[character]));
}

function renderKopsChart(points) {
  if (points.length < 2) {
    return '<div class="notice"><strong>Kops eğrisi henüz oluşturulmadı.</strong><p class="hint">Grafiği çizmek için en az iki ölçüm noktası ekleyin. Sarım yüksekliği ve o noktadaki ölçülmüş kops dış çapını girin.</p></div>';
  }
  const minDiameter = Math.min(...points.map(point => point.diameterMm));
  const maxDiameter = Math.max(...points.map(point => point.diameterMm));
  const padding = Math.max(1, (maxDiameter - minDiameter) * 0.15);
  const low = Math.max(0, minDiameter - padding);
  const high = maxDiameter + padding || 1;
  const x = value => 48 + value / MAX_HEIGHT_MM * 340;
  const y = value => 180 - (value - low) / (high - low) * 135;
  const ordered = [...points].sort((a, b) => a.heightMm - b.heightMm);
  const line = ordered.map(point => `${x(point.heightMm)},${y(point.diameterMm)}`).join(" ");
  const dots = ordered.map(point => `<circle cx="${x(point.heightMm)}" cy="${y(point.diameterMm)}" r="4" fill="#16849a"/>`).join("");
  const yLabels = [0, 1, 2, 3, 4].map(i => {
    const value = low + (high - low) * i / 4;
    return `<line x1="48" y1="${y(value)}" x2="388" y2="${y(value)}" stroke="currentColor" opacity=".18" stroke-dasharray="3 3"/><text x="42" y="${y(value) + 4}" text-anchor="end" font-size="10" fill="currentColor">${numberFormat.format(value)}</text>`;
  }).join("");
  return `<svg viewBox="0 0 410 220" role="img" aria-label="Ölçülen kops dış çapı eğrisi" width="100%">
    ${yLabels}
    <line x1="48" y1="45" x2="48" y2="180" stroke="currentColor"/>
    <line x1="48" y1="180" x2="388" y2="180" stroke="currentColor"/>
    <polyline points="${line}" fill="none" stroke="#16849a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
    ${dots}
    <text x="218" y="211" font-size="10" text-anchor="middle" fill="currentColor">Sarım yüksekliği (mm)</text>
    <text x="8" y="16" font-size="10" fill="currentColor">Dış çap (mm)</text>
  </svg>`;
}

function renderKopsRows(points) {
  return points.map((point, index) => `
    <div class="spindle-curve-row" data-kops-row data-index="${index}">
      <label>Nokta ${index + 1} – Sarım yüksekliği (mm)
        <input type="number" min="0" max="175" step="0.1" data-height value="${point.heightMm}" aria-label="Nokta ${index + 1} sarım yüksekliği">
      </label>
      <label>Ölçülen kops dış çapı (mm)
        <input type="number" min="0.1" step="0.1" data-diameter value="${point.diameterMm}" aria-label="Nokta ${index + 1} kops dış çapı">
      </label>
      <button type="button" class="secondary-button" data-remove-kops-point ${points.length <= 2 ? "disabled" : ""}>Sil</button>
    </div>`).join("");
}

export function renderSpindleKopsCurveModule(app, options = {}) {
  if (!app) throw new Error("İğ ve kops eğrisi ekran alanı bulunamadı.");
  const initialPoints = Array.isArray(options.initialSpindleCurve) ? options.initialSpindleCurve : undefined;
  const onSpindleCurveChange = typeof options.onSpindleCurveChange === "function" ? options.onSpindleCurveChange : () => {};
  app.innerHTML = `
    <section class="panel spindle-kops-curve-module">
      <div class="panel-heading"><div><p class="eyebrow">RINGTEX · BAĞIMSIZ GRAFİK MODÜLÜ</p><h2>İğ ve kops eğrileri</h2></div><span class="pill">Ölçüm tabanlı</span></div>
      <p class="intro">İğ devir eğrisini mevcut ortak eğriyle birlikte düzenleyin. Kops eğrisinde ise sarım yüksekliğine karşılık gelen ölçülmüş dış çap değerlerini girerek ayrı grafiği oluşturun.</p>
      <section class="notice"><strong>1. İğ devir eğrisi</strong><p class="hint">Bu bölüm mevcut ortak iğ eğrisini kullanır. Burada yaptığınız değişiklikler, eğriyi kullanan mevcut hesaplama modüllerine aktarılır.</p></section>
      <div data-spindle-editor></div>
      <section class="notice"><strong>2. Kops sarım eğrisi</strong><p class="hint">Yatay eksen sarım yüksekliğidir (mm); dikey eksen ölçülmüş kops dış çapıdır (mm). Başlangıçta hazır ölçüm verisi kullanılmaz. Kendi ölçümlerinizi girin.</p></section>
      <div class="spindle-curve-chart" data-kops-chart>${renderKopsChart([])}</div>
      <div class="spindle-curve-points" data-kops-points></div>
      <div class="spindle-curve-actions">
        <button type="button" class="secondary-button" data-add-kops-point>+ Ölçüm noktası ekle</button>
        <button type="button" class="secondary-button" data-clear-kops-points>Ölçüm noktalarını temizle</button>
      </div>
      <p class="error" data-kops-error role="alert" hidden></p>
      <p class="disclaimer">Kops grafiği yalnızca girilen ölçümleri gösterir; eksik noktaları tahmin etmez ve otomatik makine ayarı üretmez. İğ eğrisi de manuel referanstır; ölçümle doğrulanmış üretim ayarı olarak kabul edilmemelidir.</p>
    </section>`;

  const spindleHost = app.querySelector("[data-spindle-editor]");
  renderSpindleCurveEditorScreen(spindleHost, {
    ...(initialPoints ? { initialPoints } : {}),
    onCurveChange: curve => onSpindleCurveChange(curve)
  });

  let kopsPoints = [];
  const rows = app.querySelector("[data-kops-points]");
  const chart = app.querySelector("[data-kops-chart]");
  const error = app.querySelector("[data-kops-error]");
  const draw = () => {
    rows.innerHTML = renderKopsRows(kopsPoints);
    chart.innerHTML = renderKopsChart(kopsPoints);
  };
  const readRows = () => Array.from(rows.querySelectorAll("[data-kops-row]")).map(row => ({
    heightMm: Number(row.querySelector("[data-height]").value),
    diameterMm: Number(row.querySelector("[data-diameter]").value)
  }));
  rows.addEventListener("change", () => {
    try {
      const next = readRows();
      if (next.some(point => !Number.isFinite(point.heightMm) || point.heightMm < 0 || point.heightMm > MAX_HEIGHT_MM || !Number.isFinite(point.diameterMm) || point.diameterMm <= 0)) {
        throw new Error("Sarım yüksekliği 0–175 mm, dış çap ise sıfırdan büyük olmalıdır.");
      }
      if (new Set(next.map(point => point.heightMm)).size !== next.length) throw new Error("Her ölçümün sarım yüksekliği farklı olmalıdır.");
      kopsPoints = next;
      error.hidden = true;
      draw();
    } catch (issue) {
      error.textContent = issue.message;
      error.hidden = false;
    }
  });
  rows.addEventListener("click", event => {
    const button = event.target.closest("[data-remove-kops-point]");
    if (!button || kopsPoints.length <= 2) return;
    kopsPoints.splice(Number(button.closest("[data-kops-row]").dataset.index), 1);
    error.hidden = true;
    draw();
  });
  app.querySelector("[data-add-kops-point]").addEventListener("click", () => {
    if (kopsPoints.length >= 40) {
      error.textContent = "En fazla 40 ölçüm noktası eklenebilir.";
      error.hidden = false;
      return;
    }
    const used = new Set(kopsPoints.map(point => point.heightMm));
    let heightMm = 0;
    while (used.has(heightMm) && heightMm <= MAX_HEIGHT_MM) heightMm += 0.5;
    if (heightMm > MAX_HEIGHT_MM) return;
    kopsPoints.push({ heightMm, diameterMm: 0.1 });
    error.hidden = true;
    draw();
    rows.querySelector("[data-kops-row]:last-child [data-diameter]")?.focus();
  });
  app.querySelector("[data-clear-kops-points]").addEventListener("click", () => {
    kopsPoints = [];
    error.hidden = true;
    draw();
  });
  draw();
}
