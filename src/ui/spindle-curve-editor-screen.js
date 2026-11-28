const DEFAULT_POINTS = Object.freeze([
  Object.freeze({ positionMm: 14, speedPercent: 90 }),
  Object.freeze({ positionMm: 25, speedPercent: 94 }),
  Object.freeze({ positionMm: 45, speedPercent: 97 }),
  Object.freeze({ positionMm: 70, speedPercent: 100 }),
  Object.freeze({ positionMm: 165, speedPercent: 98 }),
  Object.freeze({ positionMm: 175, speedPercent: 85 })
]);

const MAX_POSITION_MM = 175;
const MIN_SPEED_PERCENT = 60;
const MAX_SPEED_PERCENT = 100;
const numberFormat = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 2 });
const CONNECTION_MODULES = Object.freeze([{id:"roving-runtime",label:"Fitil bobini bitiş süresi"},{id:"roving-calculations",label:"Fitil hesaplamaları"},{id:"target-production",label:"Hedef üretim ve takım planlama"},{id:"twist",label:"İplik büküm ve çıkış hızı"},{id:"ring-kinematics",label:"Bilezik ve iğ kinematiği"},{id:"ring-process-engineering",label:"Ring süreç mühendisliği"}]);

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[character]));
}

export function validateSpindleCurvePoints(points) {
  if (!Array.isArray(points) || points.length < 2 || points.length > 40) {
    throw new Error("Eğri en az 2, en fazla 40 noktadan oluşmalıdır.");
  }
  const normalized = points.map((point, index) => {
    const positionMm = Number(point?.positionMm);
    const speedPercent = Number(point?.speedPercent);
    if (!Number.isFinite(positionMm) || positionMm < 0 || positionMm > MAX_POSITION_MM) {
      throw new Error(`${index + 1}. noktanın konumu 0–175 mm arasında olmalıdır.`);
    }
    if (!Number.isFinite(speedPercent) || speedPercent < MIN_SPEED_PERCENT || speedPercent > MAX_SPEED_PERCENT) {
      throw new Error(`${index + 1}. noktanın devir yüzdesi %60–%100 arasında olmalıdır.`);
    }
    return Object.freeze({ positionMm, speedPercent });
  }).sort((a, b) => a.positionMm - b.positionMm);
  for (let index = 1; index < normalized.length; index += 1) {
    if (normalized[index].positionMm <= normalized[index - 1].positionMm) {
      throw new Error("Her eğri noktasının konumu farklı olmalıdır.");
    }
  }
  return Object.freeze(normalized);
}

export function calculateSpindleCurveSummary(points) {
  const curve = validateSpindleCurvePoints(points);
  let areaPercentMm = 0;
  for (let index = 1; index < curve.length; index += 1) {
    const previous = curve[index - 1];
    const current = curve[index];
    areaPercentMm += (current.positionMm - previous.positionMm)
      * (previous.speedPercent + current.speedPercent) / 2;
  }
  const spanMm = curve.at(-1).positionMm - curve[0].positionMm;
  return Object.freeze({
    pointCount: curve.length,
    startPositionMm: curve[0].positionMm,
    endPositionMm: curve.at(-1).positionMm,
    meanSpeedPercentByPosition: areaPercentMm / spanMm,
    scope: "MANUAL_REFERENCE_CURVE"
  });
}

export function interpolateSpindleCurve(points, positionMm, maximumSpindleRpm) {
  const curve = validateSpindleCurvePoints(points);
  const position = Number(String(positionMm).trim().replace(",", "."));
  if (!Number.isFinite(position) || position < curve[0].positionMm || position > curve.at(-1).positionMm) {
    throw new Error(`Sarım yüksekliği ${curve[0].positionMm}–${curve.at(-1).positionMm} mm eğri aralığında olmalıdır.`);
  }
  let left = curve[0];
  let right = curve.at(-1);
  for (let index = 1; index < curve.length; index += 1) {
    if (position <= curve[index].positionMm) {
      left = curve[index - 1];
      right = curve[index];
      break;
    }
  }
  const ratio = (position - left.positionMm) / (right.positionMm - left.positionMm);
  const speedPercent = left.speedPercent + (right.speedPercent - left.speedPercent) * ratio;
  const result = { positionMm: position, speedPercent };
  if (maximumSpindleRpm !== undefined && maximumSpindleRpm !== null && String(maximumSpindleRpm).trim() !== "") {
    const rpm = Number(String(maximumSpindleRpm).trim().replace(",", "."));
    if (!Number.isFinite(rpm) || rpm <= 0) throw new Error("Maksimum iğ devri sıfırdan büyük sonlu bir sayı olmalıdır.");
    result.referenceSpindleRpm = rpm * speedPercent / 100;
  }
  return Object.freeze(result);
}

function chart(points) {
  const x = position => 48 + position / MAX_POSITION_MM * 340;
  const y = speed => 190 - (speed - MIN_SPEED_PERCENT) / (MAX_SPEED_PERCENT - MIN_SPEED_PERCENT) * 150;
  const polyline = points.map(point => `${x(point.positionMm)},${y(point.speedPercent)}`).join(" ");
  const horizontal = [60, 70, 80, 90, 100].map(value => `
    <line x1="48" y1="${y(value)}" x2="388" y2="${y(value)}" stroke="currentColor" opacity=".2" stroke-dasharray="3 3"/>
    <text x="40" y="${y(value) + 4}" text-anchor="end" font-size="10" fill="currentColor">${value}%</text>`).join("");
  const vertical = [0, 25, 50, 75, 100, 125, 150, 175].map(value => `
    <line x1="${x(value)}" y1="40" x2="${x(value)}" y2="190" stroke="currentColor" opacity=".12"/>
    <text x="${x(value)}" y="207" text-anchor="middle" font-size="9" fill="currentColor">${value}</text>`).join("");
  const markers = points.map(point => `
    <circle cx="${x(point.positionMm)}" cy="${y(point.speedPercent)}" r="12" fill="#2696df" stroke="white" stroke-width="3" data-curve-handle="${points.indexOf(point)}" style="touch-action:none;cursor:grab;pointer-events:all" />`).join("");
  return `<svg viewBox="0 0 410 225" role="img" aria-label="Manuel devir eğrisi grafiği" width="100%">
    ${horizontal}${vertical}
    <line x1="48" y1="40" x2="48" y2="190" stroke="currentColor"/>
    <line x1="48" y1="190" x2="388" y2="190" stroke="currentColor"/>
    <polyline points="${polyline}" fill="none" stroke="#2696df" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
    ${markers}
    <text x="218" y="222" font-size="10" text-anchor="middle" fill="currentColor">Sarım yüksekliği (mm)</text>
  </svg>`;
}

function renderRows(points) {
  return points.map((point, index) => `
    <div class="spindle-curve-row" data-curve-row data-index="${index}">
      <label>Nokta ${index + 1} – Sarım yüksekliği (mm)
        <input type="number" min="0" max="175" step="0.1" data-position value="${point.positionMm}" aria-label="Nokta ${index + 1} konumu milimetre">
      </label>
      <label>Devir (%)
        <input type="number" min="60" max="100" step="0.1" data-speed value="${point.speedPercent}" aria-label="Nokta ${index + 1} devir yüzdesi">
      </label>
      <button type="button" class="secondary-button" data-remove-point aria-label="Nokta ${index + 1} sil" ${points.length <= 2 ? "disabled" : ""}>Sil</button>
    </div>`).join("");
}

export function renderSpindleCurveReferencePanel(container, options = {}) {
  const curve = options.curve, rpmInput = options.rpmInput, moduleLabel = options.moduleLabel || "Hesaplama modülü";
  if (!container || !rpmInput || !Array.isArray(curve) || curve.length < 2) return false;
  const host = container.querySelector(".panel") || container;
  if (host.querySelector("[data-spindle-curve-reference-panel]")) return false;
  const section = document.createElement("section"); section.className = "notice spindle-curve-reference"; section.dataset.spindleCurveReferencePanel = "true";
  section.innerHTML = '<strong>Kops sarım devir eğrisi · ' + escapeHtml(moduleLabel) + '</strong><p class="hint">Bağlantı açıkken eğrinin konuma göre ortalama yüzdesi, maksimum iğ devriyle çarpılır ve iğ devri alanına otomatik yazılır. Ortalama, sarım yüksekliği boyunca hesaplanır; zaman ağırlıklı ortalama değildir.</p><div class="grid"><label>Maksimum iğ devri (RPM)<input type="number" min="1" step="1" value="20000" data-reference-max-rpm></label><label>Eğriye göre ortalama iğ devri (RPM)<input type="text" data-reference-average-rpm readonly></label></div><p class="hint" data-reference-average-note>Ortalama hesaplanıyor…</p><div class="divider"></div><p class="hint">İsterseniz belirli bir sarım yüksekliğindeki anlık referansı da inceleyebilirsiniz.</p><div class="grid"><label>Sarım yüksekliği (mm)<input type="number" min="0" max="175" step="0.1" data-reference-height placeholder="Örn. 70"></label><label>Anlık eğri devri (RPM)<input type="text" data-reference-current-rpm readonly></label></div><p class="hint" data-reference-result>Önce sarım yüksekliğini girin.</p><button type="button" class="secondary-button" data-apply-reference disabled>Anlık referansı iğ devrine aktar</button>';
  host.append(section);
  const heightInput=section.querySelector("[data-reference-height]"), currentRpm=section.querySelector("[data-reference-current-rpm]"), result=section.querySelector("[data-reference-result]"), apply=section.querySelector("[data-apply-reference]"), maxRpmInput=section.querySelector("[data-reference-max-rpm]"), averageRpmOutput=section.querySelector("[data-reference-average-rpm]"), averageNote=section.querySelector("[data-reference-average-note]");
  let referenceRpm=null;
  const refreshAverage=()=>{ try { const summary=calculateSpindleCurveSummary(curve); const maxRpm=Number(String(maxRpmInput.value).trim().replace(",", ".")); if(!Number.isFinite(maxRpm)||maxRpm<=0) throw new Error("Maksimum iğ devri sıfırdan büyük olmalıdır."); const averageRpm=maxRpm*summary.meanSpeedPercentByPosition/100; const rounded=Math.round(averageRpm*100)/100; averageRpmOutput.value=numberFormat.format(rounded); averageNote.textContent="Eğri ortalaması: %"+numberFormat.format(summary.meanSpeedPercentByPosition)+" · "+numberFormat.format(rounded)+" RPM"; rpmInput.value=String(rounded); const targetForm=rpmInput.form; if(targetForm){ const metadata={spindleCurveAverageSpeedPercent:summary.meanSpeedPercentByPosition,spindleCurveMaximumRpm:maxRpm,spindleCurveAverageRpm:rounded}; for(const [name,value] of Object.entries(metadata)){let field=targetForm.elements.namedItem(name);if(!field){field=document.createElement("input");field.type="hidden";field.name=name;targetForm.append(field);}field.value=String(value);} targetForm.dispatchEvent(new CustomEvent("ringtex:spindle-curve-average",{bubbles:true,detail:metadata})); } rpmInput.dispatchEvent(new Event("input",{bubbles:true})); rpmInput.dispatchEvent(new Event("change",{bubbles:true})); } catch(error){averageRpmOutput.value="";averageNote.textContent=error.message||"Ortalama hesaplanamadı.";} };
  const refresh=()=>{ currentRpm.value=rpmInput.value||"Henüz girilmedi"; apply.disabled=true; referenceRpm=null; if(!heightInput.value.trim()){result.textContent="Önce sarım yüksekliğini girin.";return;} try { const reference=interpolateSpindleCurve(curve,heightInput.value,rpmInput.value); referenceRpm=reference.referenceSpindleRpm; result.textContent=numberFormat.format(reference.positionMm)+" mm konumunda eğri: %"+numberFormat.format(reference.speedPercent)+(referenceRpm===undefined?"":" · Referans iğ devri: "+numberFormat.format(referenceRpm)+" RPM"); apply.disabled=referenceRpm===undefined; } catch(error) { result.textContent=error instanceof Error?error.message:"Eğri referansı hesaplanamadı."; } };
  maxRpmInput.addEventListener("input",refreshAverage); maxRpmInput.addEventListener("change",refreshAverage); heightInput.addEventListener("input",refresh); rpmInput.addEventListener("input",refresh); rpmInput.addEventListener("change",refresh); refreshAverage();
  apply.addEventListener("click",()=>{ if(!Number.isFinite(referenceRpm)||referenceRpm<=0)return; const appliedRpm=Math.round(referenceRpm*100)/100; const reference=interpolateSpindleCurve(curve,heightInput.value,rpmInput.value); rpmInput.value=String(appliedRpm); const targetForm=rpmInput.form; if(targetForm){ const metadata={spindleCurvePositionMm:reference.positionMm,spindleCurveSpeedPercent:reference.speedPercent,spindleCurveReferenceRpm:appliedRpm}; for(const [name,value] of Object.entries(metadata)){ let field=targetForm.elements.namedItem(name); if(!field){field=document.createElement("input");field.type="hidden";field.name=name;targetForm.append(field);} field.value=String(value); } targetForm.dispatchEvent(new CustomEvent("ringtex:spindle-curve-reference",{bubbles:true,detail:metadata})); } rpmInput.dispatchEvent(new Event("input",{bubbles:true})); rpmInput.dispatchEvent(new Event("change",{bubbles:true})); currentRpm.value=String(appliedRpm); result.textContent="Aktarıldı: "+numberFormat.format(reference.positionMm)+" mm · %"+numberFormat.format(reference.speedPercent)+" · "+numberFormat.format(appliedRpm)+" RPM. Eğri verileri hesaplama formuna ek bilgi olarak eklendi."; referenceRpm=null; apply.disabled=true; });
  refresh(); return true;
}
export function renderSpindleCurveEditorScreen(app, options = {}) {
  if (!app) throw new Error("Devir eğrisi ekran alanı bulunamadı.");
  const onCurveChange = typeof options.onCurveChange === "function" ? options.onCurveChange : () => {};
  const onConnectionsChange = typeof options.onConnectionsChange === "function" ? options.onConnectionsChange : () => {};
  const startingConnections = { kopsFillSimulation: options.initialConnections?.kopsFillSimulation !== false, ...Object.fromEntries(CONNECTION_MODULES.map(({id})=>[id,options.initialConnections?.[id]===true])) };
  const startingPoints = options.initialPoints ?? DEFAULT_POINTS;
  let points = validateSpindleCurvePoints(startingPoints).map(point => ({ ...point }));
  app.innerHTML = `
    <section class="panel spindle-curve-editor">
      <div class="panel-heading"><div><p class="eyebrow">RINGTEX · DEViR KONTROLÜ</p><h2>Manuel devir eğrisi düzenleyici</h2></div><span class="pill">Elle düzenlenir</span></div>
      <p class="intro">Grafikteki mavi noktaları parmağınızla tutup sürükleyerek eğriyi doğrudan değiştirin. İsterseniz alttaki alanlardan hassas değer de girebilirsiniz.</p>
      <div class="notice">Başlangıç eğrisi, gönderdiğiniz fotoğraftan yaklaşık okunmuştur. Kesin makine ayarı değildir. Ölçülmüş değerlerle doğrulayın.</div>
      <section class="notice spindle-curve-connections"><strong>Eğri bağlantı ayarları</strong><p class="hint">İğ devri (RPM) girdisi bulunan modülleri tek tek seçin. Seçilen modülde sarım yüksekliğine göre referans RPM hesaplanır; isterseniz tek dokunuşla iğ devri alanına aktarılır.</p><div class="spindle-curve-connection-list"><label class="mode"><input type="checkbox" data-curve-connection="kopsFillSimulation" ${startingConnections.kopsFillSimulation ? "checked" : ""}> Kops dolum simülasyonu</label>${CONNECTION_MODULES.map(({id,label})=>`<label class="mode"><input type="checkbox" data-curve-connection="${id}" ${startingConnections[id] ? "checked" : ""}> ${label}</label>`).join("")}</div><p class="hint">Eğri aktarımı yalnızca kullanıcı onayıyla yapılır; mevcut hesaplamalar kendiliğinden değiştirilmez. Sarım yüksekliği-zaman ilişkisi doğrulanmadan otomatik devir çevrimi kurulmaz.</p></section>
      <div class="spindle-curve-chart" data-curve-chart>${chart(points)}</div>
      <p class="hint">Mavi noktaya dokunup sürükleyin · Yatay eksen: konum (mm) · Dikey eksen: devir (%)</p>
      <div class="spindle-curve-points" data-curve-points>${renderRows(points)}</div>
      <div class="spindle-curve-actions">
        <button type="button" class="secondary-button" data-add-point>+ Nokta ekle</button>
        <button type="button" class="secondary-button" data-reset-curve>İlk değerlere dön</button>
      </div>
      <p class="error" data-curve-error role="alert" hidden></p>
      <section class="results" data-curve-summary aria-live="polite"></section>
      <p class="disclaimer">Bu düzenleyici manuel referans eğrisi oluşturur. Sarım yüksekliğinin çevrim/zaman içindeki ilerleme modeli ölçümle doğrulanmadan sonuçlar üretim, büküm veya makine kontrol hesaplarına aktarılmaz. Veriler bu ekranda geçicidir; kalıcı kayıt yapılmaz.</p>
    </section>`;

  const rows = app.querySelector("[data-curve-points]");
  const connections = { ...startingConnections };
  app.querySelectorAll("[data-curve-connection]").forEach(toggle => toggle.addEventListener("change", () => {
    connections[toggle.dataset.curveConnection] = toggle.checked;
    onConnectionsChange(Object.freeze({ ...connections }));
  }));
  let draggingIndex = null;
  const chartArea = app.querySelector("[data-curve-chart]");
  chartArea.style.touchAction = "none";
  const draw = () => {
    rows.innerHTML = renderRows(points);
    app.querySelector("[data-curve-chart]").innerHTML = chart(points);
    const summary = calculateSpindleCurveSummary(points);
    app.querySelector("[data-curve-summary]").innerHTML = `
      <div class="result-heading"><div><p class="eyebrow">EĞRİ ÖZETİ</p><h3>Geçerli referans eğrisi</h3></div><span class="pill">${summary.pointCount} nokta</span></div>
      <div class="results-grid">
        <article class="metric"><span>Başlangıç konumu</span><strong>${numberFormat.format(summary.startPositionMm)} mm</strong></article>
        <article class="metric"><span>Bitiş konumu</span><strong>${numberFormat.format(summary.endPositionMm)} mm</strong></article>
        <article class="metric featured"><span>Konuma göre ortalama devir yüzdesi</span><strong>%${numberFormat.format(summary.meanSpeedPercentByPosition)}</strong><small>Zaman ağırlıklı ortalama değildir.</small></article>
      </div>`;
    onCurveChange(validateSpindleCurvePoints(points));
  };
  const readRows = () => Array.from(rows.querySelectorAll("[data-curve-row]")).map(row => ({
    positionMm: row.querySelector("[data-position]").value,
    speedPercent: row.querySelector("[data-speed]").value
  }));
  chartArea.addEventListener("pointerdown", event => {
    const target = event.target instanceof Element ? event.target : null;
    const handle = target?.closest("[data-curve-handle]");
    if (!handle) return;
    const index = Number(handle.getAttribute("data-curve-handle"));
    if (!Number.isInteger(index) || index < 0 || index >= points.length) return;
    draggingIndex = index;
    try { chartArea.setPointerCapture(event.pointerId); } catch {}
    event.preventDefault();
  }, { passive: false });
  chartArea.addEventListener("pointermove", event => {
    if (draggingIndex === null) return;
    event.preventDefault();
    const svg = chartArea.querySelector("svg");
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const svgX = (event.clientX - rect.left) * 410 / rect.width;
    const svgY = (event.clientY - rect.top) * 225 / rect.height;
    const chartX = Math.max(48, Math.min(388, svgX));
    const chartY = Math.max(40, Math.min(190, svgY));
    const index = draggingIndex;
    const minPosition = index === 0 ? 0 : points[index - 1].positionMm + 0.1;
    const maxPosition = index === points.length - 1 ? MAX_POSITION_MM : points[index + 1].positionMm - 0.1;
    const positionMm = Math.max(minPosition, Math.min(maxPosition, (chartX - 48) / 340 * MAX_POSITION_MM));
    const speedPercent = MAX_SPEED_PERCENT - (chartY - 40) / 150 * (MAX_SPEED_PERCENT - MIN_SPEED_PERCENT);
    points[index] = {
      positionMm: Math.round(positionMm * 10) / 10,
      speedPercent: Math.round(Math.max(MIN_SPEED_PERCENT, Math.min(MAX_SPEED_PERCENT, speedPercent)) * 10) / 10
    };
    draw();
  }, { passive: false });
  const stopDragging = () => { draggingIndex = null; };
  chartArea.addEventListener("pointerup", stopDragging);
  chartArea.addEventListener("pointercancel", stopDragging);
  chartArea.addEventListener("lostpointercapture", stopDragging);

  rows.addEventListener("change", () => {
    const error = app.querySelector("[data-curve-error]");
    try {
      points = validateSpindleCurvePoints(readRows()).map(point => ({ ...point }));
      error.hidden = true;
      draw();
    } catch (issue) {
      error.textContent = issue.message;
      error.hidden = false;
    }
  });
  rows.addEventListener("click", event => {
    const button = event.target.closest("[data-remove-point]");
    if (!button || points.length <= 2) return;
    const index = Number(button.closest("[data-curve-row]").dataset.index);
    points.splice(index, 1);
    draw();
  });
  app.querySelector("[data-add-point]").addEventListener("click", () => {
    if (points.length >= 40) {
      const error = app.querySelector("[data-curve-error]");
      error.textContent = "En fazla 40 nokta eklenebilir.";
      error.hidden = false;
      return;
    }
    const used = new Set(points.map(point => point.positionMm));
    let positionMm = 0;
    while (used.has(positionMm) && positionMm <= MAX_POSITION_MM) positionMm += 0.5;
    if (positionMm > MAX_POSITION_MM) return;
    points.push({ positionMm, speedPercent: 95 });
    points = validateSpindleCurvePoints(points).map(point => ({ ...point }));
    draw();
  });
  app.querySelector("[data-reset-curve]").addEventListener("click", () => {
    points = DEFAULT_POINTS.map(point => ({ ...point }));
    app.querySelector("[data-curve-error]").hidden = true;
    draw();
  });
  draw();
  onConnectionsChange(Object.freeze({ ...connections }));
}
