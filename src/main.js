import { toTex, fromTex, twistConversions, twistCoefficient, multiplyDrafts, copWeight, elastaneComposition } from "./core/skill-calculations.js";
import { ringProductionKgHour } from "./core/calculations.js";
import { getFormulaInfo, formatCalculationValue } from "./core/formula-catalog.js";
import { TECHNICAL_SOURCES, sourceStatusSummary } from "./core/technical-sources.js";

const app = document.querySelector("#app");
const nav = document.querySelector("nav");

const panels = {
  count: {
    title: "İplik numarası dönüşümü",
    description: "Nm, Ne, Tex ve dTex değerlerini ortak Tex tabanında dönüştürün.",
    fields: [
      { name: "value", label: "Değer", type: "number", min: "0.000001", step: "any", required: true },
      { name: "unit", label: "Giriş birimi", type: "select", options: [["tex","Tex"],["dtex","dTex"],["nm","Nm"],["ne","Ne"]] }
    ],
    calculate: d => {
      const tex = toTex(d.value, d.unit);
      const result = fromTex(tex);
      return { summary: "Dönüştürülmüş iplik numarası", rows: [["Tex", result.tex], ["dTex", result.dtex], ["Nm", result.nm], ["Ne", result.ne]], note: "Ne dönüşümünde 590,5 sabiti kullanılır. Sonuçlar teorik birim dönüşümüdür." };
    }
  },
  twist: {
    title: "Büküm hesaplama",
    description: "TPM/TPI dönüşümü ve seçilen iplik numarası için büküm katsayısı göstergesi.",
    fields: [
      { name: "tpm", label: "Büküm (TPM)", type: "number", min: "0.000001", step: "any", required: true },
      { name: "tex", label: "İplik numarası (Tex)", type: "number", min: "0.000001", step: "any", required: true }
    ],
    calculate: d => {
      const conversion = twistConversions(d.tpm);
      const coefficient = twistCoefficient(d.tex, d.tpm);
      return { summary: "Büküm sonuçları", rows: [["TPM", conversion.tpm], ["TPI", conversion.tpi], ["Metrik katsayı göstergesi", coefficient.alphaMetric], ["İngiliz katsayı göstergesi", coefficient.alphaEnglish]], note: coefficient.conventionNote };
    }
  },
  draft: {
    title: "Toplam draft hesaplama",
    description: "Seri bağlı draft kademelerinin çarpımını hesaplayın. Değerleri virgülle ayırın.",
    fields: [
      { name: "drafts", label: "Draft kademeleri", type: "text", placeholder: "ör. 1.25, 1.8, 4.2", required: true }
    ],
    calculate: d => {
      const values = d.drafts.split(",").map(v => Number(v.trim()));
      const total = multiplyDrafts(values);
      return { summary: "Draft sonucu", rows: [["Kademe sayısı", values.length], ["Toplam draft", total]], note: "Bu hesap, girilen kademelerin seri çarpımını verir. Makine şeması ve gerçek çekim bölgeleri ayrıca doğrulanmalıdır." };
    }
  },
  production: {
    title: "Ring makinesi teorik üretim",
    description: "İğ devri, büküm, iplik numarası, iğ sayısı ve verim varsayımıyla teorik kg/saat hesabı.",
    fields: [
      { name: "rpm", label: "İğ devri (dev/dak)", type: "number", min: "0.000001", step: "any", required: true },
      { name: "tpm", label: "Büküm (TPM)", type: "number", min: "0.000001", step: "any", required: true },
      { name: "tex", label: "İplik numarası (Tex)", type: "number", min: "0.000001", step: "any", required: true },
      { name: "spindles", label: "İğ sayısı", type: "number", min: "1", step: "1", required: true },
      { name: "efficiency", label: "Teorik çalışma verimi (%)", type: "number", min: "0.01", max: "100", step: "any", value: "100", required: true }
    ],
    calculate: d => {
      const kgHour = ringProductionKgHour(d.rpm, d.tpm, d.tex, d.spindles, d.efficiency);
      return { summary: "Teorik üretim sonucu", rows: [["Teorik üretim", kgHour], ["Günlük (24 saat sabit varsayım)", kgHour * 24]], note: "Sabit hız ve sabit verim varsayımıdır. Kopuş, duruş, bobin değişimi, kalite kaybı ve makineye özgü sınırlamalar dahil değildir; canlı üretim verisi değildir." };
    }
  },
  cop: {
    title: "Kops ağırlık hesabı",
    description: "Brüt, dara, net kops ve toplam teorik ağırlığı hesaplayın.",
    fields: [
      { name: "gross", label: "Brüt ağırlık (g)", type: "number", min: "0.000001", step: "any", required: true },
      { name: "tare", label: "Dara (g)", type: "number", min: "0", step: "any", required: true },
      { name: "count", label: "Kops adedi", type: "number", min: "1", step: "1", required: true }
    ],
    calculate: d => {
      const result = copWeight(d.gross, d.tare, d.count);
      return { summary: "Kops ağırlık sonucu", rows: [["Net kops (g)", result.netCopGrams], ["Toplam net (kg)", result.totalKg]], note: "Tüm kopsların aynı brüt ve dara ağırlığında olduğu varsayılır." };
    }
  },
  compare: {
    title: "Üretim senaryolarını karşılaştır",
    description: "İki varsayımsal ring üretim senaryosunu aynı teorik modelle karşılaştırın.",
    fields: [
      { name: "rpmA", label: "Senaryo A · İğ devri (dev/dak)", type: "number", min: "0.000001", step: "any", required: true },
      { name: "tpmA", label: "Senaryo A · Büküm (TPM)", type: "number", min: "0.000001", step: "any", required: true },
      { name: "texA", label: "Senaryo A · Numara (Tex)", type: "number", min: "0.000001", step: "any", required: true },
      { name: "spindlesA", label: "Senaryo A · İğ sayısı", type: "number", min: "1", step: "1", required: true },
      { name: "efficiencyA", label: "Senaryo A · Verim (%)", type: "number", min: "0.01", max: "100", step: "any", value: "100", required: true },
      { name: "rpmB", label: "Senaryo B · İğ devri (dev/dak)", type: "number", min: "0.000001", step: "any", required: true },
      { name: "tpmB", label: "Senaryo B · Büküm (TPM)", type: "number", min: "0.000001", step: "any", required: true },
      { name: "texB", label: "Senaryo B · Numara (Tex)", type: "number", min: "0.000001", step: "any", required: true },
      { name: "spindlesB", label: "Senaryo B · İğ sayısı", type: "number", min: "1", step: "1", required: true },
      { name: "efficiencyB", label: "Senaryo B · Verim (%)", type: "number", min: "0.01", max: "100", step: "any", value: "100", required: true }
    ],
    calculate: d => {
      const a = ringProductionKgHour(d.rpmA, d.tpmA, d.texA, d.spindlesA, d.efficiencyA);
      const b = ringProductionKgHour(d.rpmB, d.tpmB, d.texB, d.spindlesB, d.efficiencyB);
      const difference = b - a;
      const percent = a === 0 ? null : difference / a * 100;
      return {
        summary: "Teorik senaryo karşılaştırması",
        rows: [
          ["Senaryo A (kg/saat)", a],
          ["Senaryo B (kg/saat)", b],
          ["B − A farkı (kg/saat)", difference],
          ["A'ya göre değişim (%)", percent === null ? "Hesaplanamadı" : percent]
        ],
        note: "Bu karşılaştırma yalnızca teorik model çıktılarıdır; makine performansı tahmini veya gerçek üretim kaydı değildir."
      };
    }
  },
  elastane: {
    title: "Elastan kompozisyonu",
    description: "Toplam ağırlık içindeki bileşen yüzdesine göre teorik ağırlık dağılımı.",
    fields: [
      { name: "weight", label: "Toplam ağırlık (g)", type: "number", min: "0.000001", step: "any", required: true },
      { name: "percent", label: "Elastan oranı (%)", type: "number", min: "0", max: "100", step: "any", required: true }
    ],
    calculate: d => {
      const result = elastaneComposition(d.weight, d.percent);
      return { summary: "Kompozisyon sonucu", rows: [["Elastan (g)", result.componentWeight], ["Ana bileşen (g)", result.baseWeight]], note: "Bu yalnızca ağırlık yüzdesi dağılımıdır; besleme, çekim veya makine ayarı formülü değildir." };
    }
  }
};

function fieldMarkup(field) {
  const label = `<label for="field-${field.name}">${field.label}</label>`;
  if (field.type === "select") {
    const options = field.options.map(([value, text]) => `<option value="${value}">${text}</option>`).join("");
    return `<div class="field">${label}<select id="field-${field.name}" name="${field.name}">${options}</select></div>`;
  }
  return `<div class="field">${label}<input id="field-${field.name}" name="${field.name}" type="${field.type}" ${field.min ? `min="${field.min}"` : ""} ${field.max ? `max="${field.max}"` : ""} ${field.step ? `step="${field.step}"` : ""} ${field.placeholder ? `placeholder="${field.placeholder}"` : ""} ${field.value ? `value="${field.value}"` : ""} ${field.required ? "required" : ""}></div>`;
}

function readForm(form) {
  const data = Object.fromEntries(new FormData(form).entries());
  for (const key of Object.keys(data)) {
    if (key !== "unit" && key !== "drafts") data[key] = Number(data[key]);
  }
  return data;
}

function renderResult(result) {
  const rows = result.rows.map(([label, value]) => {
    const formatted = typeof value === "number"
      ? formatCalculationValue(value, 6)
      : String(value);
    return `<div class="result-row"><dt>${label}</dt><dd>${formatted}</dd></div>`;
  }).join("");
  return `<section class="result" aria-live="polite"><h3>${result.summary}</h3><dl>${rows}</dl><p class="note">${result.note}</p></section>`;
}

function render(panelId) {
  const activePanelId = panels[panelId] ? panelId : "count";
  const panel = panels[activePanelId];
  const formula = getFormulaInfo(activePanelId);
  app.innerHTML = `
    <section class="calculator">
      <div class="panel-heading"><h2>${panel.title}</h2><p>${panel.description}</p></div>
      <form id="calculator-form" novalidate>
        <div class="fields">${panel.fields.map(fieldMarkup).join("")}</div>
        <button class="calculate" type="submit">Hesapla</button>
        <p class="error" id="form-error" role="alert" hidden></p>
      </form>
      <div id="result-slot"></div>
      <details class="formula-info">
        <summary>Formül ve teknik varsayımlar · ${formula.id}</summary>
        <dl>
          <div class="result-row"><dt>Formül</dt><dd>${formula.expression}</dd></div>
          <div class="result-row"><dt>Girdiler</dt><dd>${formula.inputs}</dd></div>
          <div class="result-row"><dt>Çıktı</dt><dd>${formula.output}</dd></div>
          <div class="result-row"><dt>Durum</dt><dd>${formula.status}</dd></div>
        </dl>
        <p class="note">${formula.assumptions}</p>
      </details>
      <p class="source-status">Teknik kaynak kaydı: ${sourceStatusSummary(TECHNICAL_SOURCES).verified} doğrulanmış / ${sourceStatusSummary(TECHNICAL_SOURCES).total} toplam. Kaynaklar belge ve formül eşleşmesi incelenmeden doğrulanmış sayılmaz.</p>
    </section>`;
  app.querySelector("#calculator-form").addEventListener("submit", event => {
    event.preventDefault();
    const error = app.querySelector("#form-error");
    const slot = app.querySelector("#result-slot");
    error.hidden = true;
    slot.replaceChildren();
    try {
      const result = panel.calculate(readForm(event.currentTarget));
      slot.innerHTML = renderResult(result);
    } catch (cause) {
      error.textContent = cause instanceof Error ? cause.message : "Hesaplama yapılamadı. Girdileri kontrol edin.";
      error.hidden = false;
    }
  });
}

nav.addEventListener("click", event => {
  const button = event.target.closest("button[data-panel]");
  if (!button || !panels[button.dataset.panel]) return;
  nav.querySelectorAll("button").forEach(item => {
    item.setAttribute("aria-pressed", String(item === button));
  });
  render(button.dataset.panel);
});

const firstButton = nav.querySelector("button[data-panel]");
if (firstButton) {
  firstButton.setAttribute("aria-pressed", "true");
  render(firstButton.dataset.panel);
}
