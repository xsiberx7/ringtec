import { toTex, fromTex, twistConversions, twistCoefficient, multiplyDrafts, copWeight, elastaneComposition } from "./core/skill-calculations.js";
import { ringProductionKgHour, rovingParameters, draftDistribution } from "./core/calculations.js";
import { getFormulaInfo, formatCalculationValue } from "./core/formula-catalog.js";
import { TECHNICAL_SOURCES, sourceStatusSummary } from "./core/technical-sources.js";
import { KNOWLEDGE_CATEGORIES, TECHNICAL_KNOWLEDGE, searchTechnicalKnowledge, knowledgeStatusSummary } from "./core/technical-knowledge.js";
import { FORMULA_CATALOG } from "./core/formula-catalog.js";
import { answerTechnicalQuestion } from "./core/technical-teacher.js";\nimport { RING_GLOSSARY } from "./core/ring-glossary.js";
import { LESSONS } from "./core/learning.js";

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
  draftDistribution: {title:"Draft dağılımı (teorik)",description:"Fitil ve hedef iplik numarasından toplam draftı hesaplayıp girilmiş örnek kademe oranlarının çarpımını ve kalan matematiksel oranı gösterir.",fields:[{name:"feedTex",label:"Giriş fitil numarası (Tex)",type:"number",min:"0.000001",step:"any",required:true},{name:"targetTex",label:"Hedef iplik numarası (Tex)",type:"number",min:"0.000001",step:"any",required:true},{name:"breakDraft",label:"Örnek kademe oranı A",type:"number",min:"0.000001",step:"any",value:"1",required:true},{name:"intermediateDraft",label:"Örnek kademe oranı B",type:"number",min:"0.000001",step:"any",value:"1",required:true}],calculate:d=>{const r=draftDistribution(d.feedTex,d.targetTex,d.breakDraft,d.intermediateDraft);return {summary:"Draft dağılımı — teorik",rows:[["Toplam draft",r.totalDraft],["Girilen A oranı",r.breakDraft],["Girilen B oranı",r.intermediateDraft],["Matematiksel kalan oran",r.remainingDraft],["Kademe çarpımı",r.stageProduct]],note:"Bu, matematiksel oran dağılımıdır; makine kademelerinin fiziksel düzeni, ekipman uygunluğu veya gerçek çalışma ayarı önerisi değildir. Kalan oran 1'in altına düşebilir; bunun mekanik olarak uygun olduğu anlamına gelmez."};}},
  velocityRatio: {title:"Çekim hızı oranı — matematiksel",description:"İki hız değerinin oranını boyutsuz olarak hesaplar. Bu ekran makine çalışma ayarı belirlemez.",fields:[{name:"inputSpeed",label:"Referans hız A (m/dak)",type:"number",min:"0.000001",step:"any",required:true},{name:"outputSpeed",label:"Referans hız B (m/dak)",type:"number",min:"0.000001",step:"any",required:true}],calculate:d=>{if(!(d.inputSpeed>0&&d.outputSpeed>0))throw Error("Hızlar pozitif olmalıdır.");const ratio=d.outputSpeed/d.inputSpeed;return {summary:"Matematiksel hız oranı",rows:[["B / A oranı",ratio],["A (m/dak)",d.inputSpeed],["B (m/dak)",d.outputSpeed]],note:"Bu genel oran hesaplamasıdır. Makine kademesi, silindir düzeni, lif davranışı, üretici sınırları ve gerçek çalışma koşulları hakkında ayar önerisi oluşturmaz."};}},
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
  roving: { title: "Ring makinesine fitil besleme parametreleri", description: "Fitil numarası, son iplik numarası, fitil bükümü, teslim hızı, bobin adedi ve varsayımsal verimle teorik parametreleri hesaplayın.", fields: [{name:"rovingTex",label:"Fitil numarası (Tex)",type:"number",min:"0.000001",step:"any",required:true},{name:"yarnTex",label:"Hedef iplik numarası (Tex)",type:"number",min:"0.000001",step:"any",required:true},{name:"twistTpm",label:"Fitil bükümü (TPM)",type:"number",min:"0.000001",step:"any",required:true},{name:"deliveryMMin",label:"Fitil teslim / besleme hızı (m/dak)",type:"number",min:"0.000001",step:"any",required:true},{name:"bobbins",label:"Beslenen fitil / pozisyon sayısı",type:"number",min:"1",step:"1",required:true},{name:"efficiency",label:"Varsayımsal verim (%)",type:"number",min:"0.01",max:"100",step:"any",value:"100",required:true}], calculate:d=>{const r=rovingParameters(d.rovingTex,d.yarnTex,d.twistTpm,d.deliveryMMin,d.bobbins,d.efficiency);return {summary:"Fitil besleme teorik sonuçları",rows:[["Fitil / iplik draft oranı",r.draftRatio],["Basit modelde karşılık gelen flyer devri (dev/dak)",r.impliedFlyerRpm],["Teorik besleme bazlı üretim (kg/saat)",r.kgHour]],note:"Draft oranı fitil Tex / son iplik Tex olarak tanımlanır. Flyer devri yalnızca basitleştirilmiş fitil bükümü=hız×büküm ilişkisinden çıkarılır; makine dişli düzeni, bobin sarımı, gerçek hız ve teknik limitler yerine geçmez. Üretim teorik besleme hesabıdır."};} },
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

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function renderKnowledge() {
  const sourceSummary = sourceStatusSummary(TECHNICAL_SOURCES);
  const knowledgeSummary = knowledgeStatusSummary(TECHNICAL_KNOWLEDGE);
  const categoryOptions = KNOWLEDGE_CATEGORIES.map(category =>
    `<option value="${category.id}">${escapeHtml(category.title)}</option>`
  ).join("");
  const formulaCards = Object.values(FORMULA_CATALOG).map(formula => ({
    ...formula,
    relatedTopicIds: formula.relatedTopicIds ?? []
  }));
  app.innerHTML = `
    <section class="knowledge-library">
      <div class="panel-heading">
        <h2>Teknik bilgi kütüphanesi</h2>
        <p>Elyaf, iplik, eğirme, makineler ve hesaplama kavramları için kaynak takibi yapılan eğitim alanı.</p>
      </div>
      <div class="knowledge-stats" aria-label="Bilgi ve kaynak durumu">
        <div><strong>${knowledgeSummary.total}</strong><span>Bilgi kaydı</span></div>
        <div><strong>${knowledgeSummary.verified}</strong><span>Doğrulanmış bilgi</span></div>
        <div><strong>${sourceSummary.verified}/${sourceSummary.total}</strong><span>Doğrulanmış kaynak</span></div>
      </div>
      <div class="knowledge-controls">
        <div class="field">
          <label for="knowledge-search">Kütüphanede ara</label>
          <input id="knowledge-search" type="search" placeholder="Ör. iplik, elyaf, büküm..." autocomplete="off">
        </div>
        <div class="field">
          <label for="knowledge-category">Kategori</label>
          <select id="knowledge-category">
            <option value="ALL">Tüm kategoriler</option>
            ${categoryOptions}
          </select>
        </div>
      </div>
      <div id="knowledge-results" aria-live="polite"></div>
      <section class="formula-library">
        <h3>Formül referansları</h3>
        <p class="note">Bu bölüm mevcut hesaplayıcıların formül tanımlarını ve varsayımlarını gösterir. Tek başına harici teknik standart onayı anlamına gelmez.</p>
        <div id="formula-results" class="formula-list"></div>
      </section>
      <p class="source-status">Kaynak kayıtları: ${sourceSummary.verified} doğrulanmış, ${sourceSummary.pending} inceleme bekliyor, ${sourceSummary.rejected} reddedilmiş. Gerçek belge incelemesi yapılmadan kaynak veya teknik bilgi doğrulanmış sayılmaz.</p>
    </section>`;
  const searchInput = app.querySelector("#knowledge-search");
  const categorySelect = app.querySelector("#knowledge-category");
  const knowledgeResults = app.querySelector("#knowledge-results");
  const formulaResults = app.querySelector("#formula-results");

  function updateKnowledgeResults() {
    const query = searchInput.value.trim();
    const category = categorySelect.value;
    const records = searchTechnicalKnowledge(query, { category });
    knowledgeResults.innerHTML = records.length
      ? records.map(record => `
          <article class="knowledge-card">
            <div class="knowledge-card-meta">${escapeHtml(KNOWLEDGE_CATEGORIES.find(item => item.id === record.category)?.title ?? record.category)} · ${escapeHtml(record.status)}</div>
            <h3>${escapeHtml(record.title)}</h3>
            <p>${escapeHtml(record.summary)}</p>
            <details><summary>Bilgi ayrıntısı</summary><p>${escapeHtml(record.details)}</p></details>
            <p class="knowledge-card-meta">Kaynak: ${escapeHtml(record.sourceIds.join(", "))}</p>
          </article>`).join("")
      : `<div class="knowledge-empty"><strong>Henüz kaynakla doğrulanmış bilgi kaydı yok.</strong><p>Bu alan gerçek teknik dokümanlar incelenip ilgili bilgi kayıtları oluşturulduğunda dolacaktır. Şimdilik formül referanslarını aşağıdan inceleyebilirsiniz.</p></div>`;

    const matchingFormulas = formulaCards.filter(formula => {
      const categoryMatch = category === "ALL" || formula.relatedTopicIds.includes(category);
      const text = [formula.title, formula.expression, formula.inputs, formula.output, formula.assumptions, formula.id]
        .join(" ").toLocaleLowerCase("tr-TR");
      return categoryMatch && (!query || text.includes(query.toLocaleLowerCase("tr-TR")));
    });
    formulaResults.innerHTML = matchingFormulas.length
      ? matchingFormulas.map(formula => `
          <article class="formula-card">
            <div class="knowledge-card-meta">${escapeHtml(formula.id)} · ${escapeHtml(formula.status)}</div>
            <h4>${escapeHtml(formula.title)}</h4>
            <p><strong>Formül:</strong> ${escapeHtml(formula.expression)}</p>
            <p><strong>Girdiler:</strong> ${escapeHtml(formula.inputs)}</p>
            <p><strong>Çıktı:</strong> ${escapeHtml(formula.output)}</p>
            <p class="note">${escapeHtml(formula.assumptions)}</p>
            <p class="knowledge-card-meta">İlgili konular: ${formula.relatedTopicIds.map(id => escapeHtml(KNOWLEDGE_CATEGORIES.find(item => item.id === id)?.title ?? id)).join(" · ")}</p>
          </article>`).join("")
      : '<p class="knowledge-empty">Bu aramayla eşleşen formül bulunamadı.</p>';
  }
  searchInput.addEventListener("input", updateKnowledgeResults);
  categorySelect.addEventListener("change", updateKnowledgeResults);
  updateKnowledgeResults();
}

function renderLessons(){app.innerHTML=`<section class="knowledge-library"><div class="panel-heading"><h2>Tekstil Akademisi</h2><p>Temel konulara ayrılmış, ilerlemesi bu oturumda gösterilen eğitim dersleri.</p></div><div id="lesson-list"></div></section>`;const list=app.querySelector("#lesson-list");list.innerHTML=LESSONS.map((lesson,i)=>`<article class="knowledge-card"><h3>${escapeHtml(lesson.title)}</h3><details><summary>Dersi aç</summary>${lesson.topics.map(t=>`<section><h4>${escapeHtml(t.title)}</h4><p>${escapeHtml(t.body)}</p></section>`).join("")}<label><input type="checkbox" class="lesson-done" data-index="${i}"> Bu dersi bu oturumda tamamladım</label></details></article>`).join("");const checks=[...app.querySelectorAll(".lesson-done")];const count=()=>{list.querySelector("#lesson-progress")?.remove();const p=document.createElement("p");p.id="lesson-progress";p.className="source-status";p.textContent=`Bu oturumda tamamlanan ders: ${checks.filter(c=>c.checked).length}/${checks.length}`;list.prepend(p);};checks.forEach(c=>c.addEventListener("change",count));count();}\nfunction renderGlossary(){const items=RING_GLOSSARY;app.innerHTML=`<section class="knowledge-library"><div class="panel-heading"><h2>Ring eğirme sözlüğü</h2><p>Genel eğitim açıklamaları. Kaynak incelemesi tamamlanmadığından doğrulanmış standart bilgisi olarak etiketlenmez.</p></div><div class="field"><label for="glossary-search">Terim ara</label><input id="glossary-search" type="search" placeholder="Terim veya açıklama"></div><div id="glossary-list"></div></section>`;const search=app.querySelector("#glossary-search"),list=app.querySelector("#glossary-list");function update(){const q=search.value.toLocaleLowerCase("tr-TR");list.innerHTML=items.filter(x=>[x.term,x.category,x.description,...x.keywords].join(" ").toLocaleLowerCase("tr-TR").includes(q)).map(x=>`<article class="knowledge-card"><div class="knowledge-card-meta">${escapeHtml(x.category)} · Genel eğitim / kaynak incelemesi bekliyor</div><h3>${escapeHtml(x.term)}</h3><p>${escapeHtml(x.description)}</p></article>`).join("")||"<p>Terim bulunamadı.</p>";}search.addEventListener("input",update);update();}\nfunction renderTeacher() {
  app.innerHTML = `
    <section class="knowledge-library teacher-panel">
      <div class="panel-heading">
        <h2>RINGTEX teknik öğretmen</h2>
        <p>Tekstil sorularını mevcut bilgi kayıtları ve formül kataloğunda arar; kaynak durumunu açıkça belirtir.</p>
      </div>
      <form id="teacher-form">
        <div class="field">
          <label for="teacher-question">Teknik sorun veya öğrenmek istediğiniz konu</label>
          <textarea id="teacher-question" rows="4" maxlength="1000" required placeholder="Ör. Nm ile Tex arasındaki dönüşüm nasıl yapılır?"></textarea>
        </div>
        <button class="calculate" type="submit">Teknik yanıtı ara</button>
      </form>
      <section class="teacher-response" aria-live="polite" aria-atomic="true">
        <h3>Yanıt ve kaynak durumu</h3>
        <p id="teacher-confidence" class="source-status">Henüz soru sorulmadı.</p>
        <pre id="teacher-answer">Bir soru yazın. Sistem yalnızca mevcut formül ve doğrulanmış bilgi kayıtlarına dayanır.</pre>
        <p id="teacher-references" class="knowledge-card-meta"></p>
      </section>
      <p class="note">Önemli: Bu aşama yerel arama ve kaynak eşleştirme altyapısıdır; harici üretken yapay zekâ bağlantısı değildir. Kaynak bulunmayan teknik sorular kesin cevap gibi sunulmaz.</p>
    </section>`;
  const form = app.querySelector("#teacher-form");
  const question = app.querySelector("#teacher-question");
  const answer = app.querySelector("#teacher-answer");
  const confidence = app.querySelector("#teacher-confidence");
  const references = app.querySelector("#teacher-references");
  form.addEventListener("submit", event => {
    event.preventDefault();
    try {
      const result = answerTechnicalQuestion(question.value);
      answer.textContent = result.answer;
      confidence.textContent = ({
        SOURCE_BACKED: "Kaynakla doğrulanmış kayıt bulundu",
        FORMULA_REFERENCE: "Formül kataloğu eşleşmesi · harici standart doğrulaması değildir",
        NO_MATCH: "Doğrulanmış eşleşme bulunamadı"
      })[result.confidence];
      const ids = [...result.knowledgeIds, ...result.formulaIds, ...result.sourceIds];
      references.textContent = ids.length ? `Referans kimlikleri: ${ids.join(" · ")}` : "Referans kimliği bulunmuyor.";
    } catch (error) {
      answer.textContent = error instanceof Error ? error.message : "Soru işlenemedi.";
      confidence.textContent = "Girdi kontrolü";
      references.textContent = "";
    }
  });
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

// Panel activation is centralized in setPanel() below (Stage 17).

const firstButton = nav.querySelector("button[data-panel]");
if (firstButton) {
  firstButton.setAttribute("aria-pressed", "true");
  render(firstButton.dataset.panel);
}


// Progressive Web App offline shell registration.
if ("serviceWorker" in navigator && location.protocol !== "file:") {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js", { scope: "./" })
      .catch(error => console.warn("RINGTEX çevrimdışı desteği etkinleştirilemedi:", error));
  }, { once: true });
}


// Stage 17: history-backed panel navigation for browser and Android WebView back.
let currentPanel = firstButton?.dataset.panel ?? "count";
function setPanel(panelId, updateHistory = false) {
  if (panelId === "teacher") renderTeacher();\n  else if (panelId === "glossary") renderGlossary();
  else if (panelId === "academy") renderLessons();
  else if (panelId === "knowledge") renderKnowledge();
  else render(panelId);
  nav.querySelectorAll("button[data-panel]").forEach(item =>
    item.setAttribute("aria-pressed", String(item.dataset.panel === panelId)));
  currentPanel = panelId;
  if (updateHistory) history.pushState({ ringtexPanel: panelId }, "", `#${panelId}`);
}
nav.addEventListener("click", event => {
  const button = event.target.closest("button[data-panel]");
  if (button && (panels[button.dataset.panel] || ["teacher","knowledge","glossary","academy"].includes(button.dataset.panel))) {
    setPanel(button.dataset.panel, true);
  }
});
window.addEventListener("popstate", event => {
  const panelId = event.state?.ringtexPanel ?? location.hash.slice(1);
  if (panels[panelId] || ["teacher","knowledge","glossary","academy"].includes(panelId)) setPanel(panelId);
  else setPanel("count");
});
window.addEventListener("keydown", event => {
  if (event.key === "Escape" && (panels[currentPanel] || ["teacher","knowledge"].includes(currentPanel))) {
    if (history.state?.ringtexPanel) history.back();
  }
});
history.replaceState({ ringtexPanel: currentPanel }, "", location.hash || "#count");
