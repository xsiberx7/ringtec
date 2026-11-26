const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));

export function renderCalculationTraceList(traces, heading = "Formül ve hesaplama izi") {
  if (!Array.isArray(traces) || traces.length === 0) {
    throw new Error("Hesaplama izi için en az bir kanonik formül sonucu gereklidir.");
  }
  const title = escapeHtml(heading);
  const steps = traces.map((trace, index) => {
    if (!trace || typeof trace !== "object" || typeof trace.calculationId !== "string" ||
        typeof trace.formula !== "string" || typeof trace.version !== "string" ||
        typeof trace.unit !== "string" || !trace.inputs || typeof trace.inputs !== "object" ||
        !Array.isArray(trace.assumptions)) {
      throw new Error("Hesaplama izi eksik veya geçersiz metadata içeriyor.");
    }
    const source = trace.source ? escapeHtml(trace.source) : "Tanımlı kaynak yok";
    const assumptions = trace.assumptions.length
      ? escapeHtml(trace.assumptions.join("; "))
      : "Ek varsayım belirtilmemiş";
    return `<article class="trace-step" aria-label="${index + 1}. hesaplama adımı">
      <strong>${index + 1}. ${escapeHtml(trace.calculationId)}</strong>
      <span>Formül: ${escapeHtml(trace.formula)}</span>
      <span>Sürüm: ${escapeHtml(trace.version)} · Çıktı birimi: ${escapeHtml(trace.unit)}</span>
      <span>Girdiler: ${escapeHtml(JSON.stringify(trace.inputs))}</span>
      <span>Kaynak: ${source}</span>
      <span>Varsayımlar: ${assumptions}</span>
    </article>`;
  }).join("");
  return `<section class="trace-list" aria-label="${title}"><h4>${title}</h4>${steps}</section>`;
}
