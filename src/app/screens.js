import { ACADEMY_COURSES } from './academy-catalog.js';
import { MAINTENANCE_LAB_COURSES } from './maintenance-lab-catalog.js';
import { COMPETENCY_FRAMEWORK } from './competency-catalog.js';
import { TEXTILE_GLOSSARY } from './glossary-catalog.js';
import { TEXTILE_EDUCATION_SOURCE_CANDIDATES } from './education-source-catalog.js';
import { MACHINE_FAMILY_EDUCATION_INDEX } from './machine-family-education-index.js';
import { TEXTILE_LEARNING_RELATIONSHIPS } from './textile-learning-relationships.js';
import { validateLearningRelationshipCatalog } from '../core/learning-relationship-validation.mjs';
validateLearningRelationshipCatalog(TEXTILE_LEARNING_RELATIONSHIPS, MACHINE_FAMILY_EDUCATION_INDEX);

const FORMULAS = Object.freeze({
  yarn_twist_direction_candidate: {
    title: 'İplik büküm yönü S/Z',
    description: 'Büküm yönünü standart S/Z gösterimiyle ve işaretli TPM karşılığıyla açıklar.',
    fields: [
      { name: 'direction', label: 'Büküm yönü', type: 'select', options: [{ value: 'S', label: 'S yönü' }, { value: 'Z', label: 'Z yönü' }] },
      { name: 'tpm', label: 'Büküm (TPM · tur/metre)', min: '0.0001', step: 'any' }
    ]
  },
  yarn_twist_contraction_candidate: {
    title: 'Büküm sonrası iplik uzunluğu ve etkin Tex',
    description: 'Büküm öncesi uzunluk, Tex ve ölçülmüş/varsayılan kısalma oranından teorik son uzunluğu, kütleyi ve etkin Tex değerini hesaplar.',
    fields: [
      { name: 'initialLengthM', label: 'Büküm öncesi iplik uzunluğu (m)', min: '0.0001', step: 'any' },
      { name: 'tex', label: 'Büküm öncesi iplik inceliği (Tex)', min: '0.0001', step: 'any' },
      { name: 'contractionPct', label: 'Uzunluk kısalması (%)', min: '0', max: '99.9999', step: 'any' }
    ]
  },
  yarn_twist_factor_candidate: {
    title: 'İplik büküm faktörü ve TPM/TPI',
    description: 'Tex ve TPM değerinden TPI ile metrik büküm faktörünü hesaplar.',
    fields: [
      { name: 'tex', label: 'İplik inceliği (Tex)', min: '0.0001', step: 'any' },
      { name: 'tpm', label: 'Büküm (TPM · tur/metre)', min: '0.0001', step: 'any' }
    ]
  },
  yarn_linear_density_conversion_candidate: {
    title: 'Tex tabanlı iplik inceliği dönüşümü',
    description: 'Tek bir Tex değerinden denye, dtex, Nm ve pamuk Ne karşılıklarını hesaplar.',
    fields: [{ name: 'tex', label: 'İplik inceliği (Tex)', min: '0.0001', step: 'any' }]
  },
  count_conversion: {
    title: 'İplik numara dönüşümü',
    description: 'Pamuk Ne değerinden Nm ve Tex karşılıklarını hesaplar.',
    fields: [{ name: 'ne', label: 'Pamuk Ne', min: '0.0001', step: 'any' }]
  },
  fabric_dimensions_mass_candidate: {
    title: 'Kumaş eni, uzunluğu ve teorik kütle',
    description: 'Kumaş eni, top uzunluğu ve gramajından alanı ve teorik kütleyi hesaplar.',
    fields: [
      { name: 'widthM', label: 'Kumaş eni (m)', min: '0.0001', step: 'any' },
      { name: 'lengthM', label: 'Kumaş uzunluğu (m)', min: '0.0001', step: 'any' },
      { name: 'gsm', label: 'Kumaş gramajı (g/m²)', min: '0.0001', step: 'any' }
    ]
  },
  fabric_gsm_candidate: {
    title: 'Kumaş gramajı',
    description: 'Numune kütlesi ve alanından teorik g/m² hesabı.',
    fields: [
      { name: 'massGrams', label: 'Numune kütlesi (g)', min: '0.0001', step: 'any' },
      { name: 'areaM2', label: 'Numune alanı (m²)', min: '0.0001', step: 'any' }
    ]
  },
  fabric_mass_candidate: {
    title: 'Teorik kumaş kütlesi',
    description: 'Alan ve gramajdan teorik kumaş kütlesi.',
    fields: [
      { name: 'areaM2', label: 'Alan (m²)', min: '0.0001', step: 'any' },
      { name: 'gsm', label: 'Gramaj (g/m²)', min: '0.0001', step: 'any' }
    ]
  },
  fabric_area_candidate: {
    title: 'Teorik kumaş alanı',
    description: 'Kütle ve gramajdan teorik alan.',
    fields: [
      { name: 'massKg', label: 'Kütle (kg)', min: '0.0001', step: 'any' },
      { name: 'gsm', label: 'Gramaj (g/m²)', min: '0.0001', step: 'any' }
    ]
  },
  cotton_ne_length_candidate: {
    title: 'Pamuk Ne numarası ve iplik uzunluğu',
    description: 'Pamuk Ne değerinden Nm, Tex ve dtex dönüşümlerini; iplik kütlesinden teorik uzunluğu birlikte hesaplar.',
    fields: [
      { name: 'ne', label: 'Pamuk Ne numarası', min: '0.0001', step: 'any' },
      { name: 'massKg', label: 'İplik kütlesi (kg)', min: '0.0001', step: 'any' }
    ]
  },
  yarn_length_candidate: {
    title: 'Teorik iplik uzunluğu',
    description: 'Kütle ve Tex değerinden teorik uzunluk.',
    fields: [
      { name: 'massKg', label: 'Kütle (kg)', min: '0.0001', step: 'any' },
      { name: 'tex', label: 'Tex', min: '0.0001', step: 'any' }
    ]
  },
  fabric_width_conversion_candidate: {
    title: 'Kumaş eni birim dönüşümü',
    description: 'Santimetre cinsinden eni metre ve inç olarak dönüştürür.',
    fields: [{ name: 'widthCm', label: 'En (cm)', min: '0.0001', step: 'any' }]
  },
  fabric_roll_length_candidate: {
    title: 'Teorik top uzunluğu',
    description: 'Kütle, gramaj ve en varsayımlarıyla teorik uzunluk.',
    fields: [
      { name: 'massKg', label: 'Varsayımsal kütle (kg)', min: '0.0001', step: 'any' },
      { name: 'gsm', label: 'Gramaj (g/m²)', min: '0.0001', step: 'any' },
      { name: 'widthM', label: 'En (m)', min: '0.0001', step: 'any' }
    ]
  },
  elastane_core_candidate: {
    title: 'Elastan özlü iplik senaryosu',
    description: 'Ne, elastan denyesi ve çekim varsayımlarından teorik bileşen hesabı.',
    fields: [
      { name: 'ne', label: 'Pamuk Ne', min: '0.0001', step: 'any' },
      { name: 'elastaneDenier', label: 'Elastan denyesi', min: '0.0001', step: 'any' },
      { name: 'draft', label: 'Varsayımsal çekim oranı', min: '0.0001', step: 'any' }
    ]
  },
  ring_production_candidate: {
    title: 'Ring teorik üretim senaryosu',
    description: 'İğ sayısı, çıkış hızı, süre ve randıman varsayımlarından teorik tahmin; operasyon planı değildir.',
    fields: [
      { name: 'spindles', label: 'Varsayımsal iğ sayısı', min: '1', step: '1' },
      { name: 'deliveryMMin', label: 'Varsayımsal çıkış hızı (m/dk)', min: '0.0001', step: 'any' },
      { name: 'totalTex', label: 'Toplam Tex', min: '0.0001', step: 'any' },
      { name: 'hours', label: 'Senaryo süresi (saat)', min: '0.0001', step: 'any' },
      { name: 'efficiencyPct', label: 'Varsayımsal randıman (%)', min: '0', max: '100', step: 'any' }
    ]
  },
  yarn_blend_cost_candidate: {
    title: 'İplik karışımı teorik maliyet simülasyonu',
    description: 'Pamuk, polyester ve elastan oranları ile varsayımsal birim fiyatlardan malzeme ve işleme maliyetini hesaplar. Gerçek maliyet kaydı tutmaz.',
    fields: [
      { name: 'totalKg', label: 'Toplam iplik kütlesi (kg)', min: '0.0001', step: 'any' },
      { name: 'cottonPct', label: 'Pamuk oranı (%)', min: '0', max: '100', step: 'any' },
      { name: 'polyesterPct', label: 'Polyester oranı (%)', min: '0', max: '100', step: 'any' },
      { name: 'elastanePct', label: 'Elastan oranı (%)', min: '0', max: '100', step: 'any' },
      { name: 'cottonPricePerKg', label: 'Pamuk varsayımsal birim fiyatı / kg', min: '0', step: 'any' },
      { name: 'polyesterPricePerKg', label: 'Polyester varsayımsal birim fiyatı / kg', min: '0', step: 'any' },
      { name: 'elastanePricePerKg', label: 'Elastan varsayımsal birim fiyatı / kg', min: '0', step: 'any' },
      { name: 'processingCostPerKg', label: 'Varsayımsal işleme maliyeti / kg', min: '0', step: 'any' }
    ]
  },
  fiber_blend_candidate: {
    title: 'Üç bileşenli lif karışım hesabı',
    description: 'Pamuk, polyester ve elastan yüzdelerinden teorik bileşen kütlelerini hesaplar. Oranların toplamı yüzde 100 olmalıdır.',
    fields: [
      { name: 'totalKg', label: 'Toplam karışım kütlesi (kg)', min: '0.0001', step: 'any' },
      { name: 'cottonPct', label: 'Pamuk oranı (%)', min: '0', max: '100', step: 'any' },
      { name: 'polyesterPct', label: 'Polyester oranı (%)', min: '0', max: '100', step: 'any' },
      { name: 'elastanePct', label: 'Elastan oranı (%)', min: '0', max: '100', step: 'any' }
    ]
  },
  blend_mass_candidate: {
    title: 'Tekstil karışım bileşeni kütle hesabı',
    description: 'Toplam teorik karışım kütlesi ve bileşen yüzdesinden bileşen ile kalan kütleyi hesaplar.',
    fields: [
      { name: 'totalKg', label: 'Toplam karışım kütlesi (kg)', min: '0.0001', step: 'any' },
      { name: 'percent', label: 'Bileşen oranı (%)', min: '0.0001', max: '100', step: 'any' }
    ]
  },
  moisture_regain_candidate: {
    title: "Tekstil nem alma ve nem içeriği",
    description: "Koşullandırılmış ve kuru kütlelerden nem alma (regain) ile nem içeriğini ayrı bazlarda hesaplar.",
    fields: [
      { name: "conditionedMassKg", label: "Koşullandırılmış kütle (kg)", min: "0.0001", step: "any" },
      { name: "dryMassKg", label: "Kuru kütle (kg)", min: "0.0001", step: "any" }
    ]
  },
  knit_fabric_yarn_mass_candidate: {
    title: 'Örme kumaş teorik ilmek ve iplik kütlesi',
    description: 'Çubuk/sıra sıklığı, ilmek iplik uzunluğu ve Tex değerinden teorik iplik kütlesi ile gramajı hesaplar.',
    fields: [
      { name: 'areaM2', label: 'Kumaş alanı (m²)', min: '0.0001', step: 'any' },
      { name: 'walesPerCm', label: 'Çubuk sıklığı (ilmek/cm)', min: '0.0001', step: 'any' },
      { name: 'coursesPerCm', label: 'Sıra sıklığı (ilmek/cm)', min: '0.0001', step: 'any' },
      { name: 'stitchLengthMm', label: 'İlmek iplik uzunluğu (mm/ilmek)', min: '0.0001', step: 'any' },
      { name: 'yarnTex', label: 'İplik inceliği (Tex)', min: '0.0001', step: 'any' }
    ]
  },
  woven_fabric_yarn_mass_candidate: {
    title: 'Dokuma kumaş teorik iplik kütlesi ve gramajı',
    description: 'Çözgü/atkı sıklığı, Tex ve iplik kıvrım varsayımlarından teorik toplam iplik kütlesi ile gramajı hesaplar.',
    fields: [
      { name: 'areaM2', label: 'Kumaş alanı (m²)', min: '0.0001', step: 'any' },
      { name: 'warpEndsPerCm', label: 'Çözgü sıklığı (iplik/cm)', min: '0.0001', step: 'any' },
      { name: 'weftPicksPerCm', label: 'Atkı sıklığı (iplik/cm)', min: '0.0001', step: 'any' },
      { name: 'warpTex', label: 'Çözgü ipliği (Tex)', min: '0.0001', step: 'any' },
      { name: 'weftTex', label: 'Atkı ipliği (Tex)', min: '0.0001', step: 'any' },
      { name: 'warpCrimpPct', label: 'Çözgü kıvrımı (%)', min: '0', step: 'any' },
      { name: 'weftCrimpPct', label: 'Atkı kıvrımı (%)', min: '0', step: 'any' }
    ]
  },
  fabric_shrinkage_mass_candidate: {
    title: 'Çekme sonrası kumaş gramajı ve kütlesi',
    description: 'Başlangıç eni, boyu ve gramajıyla çekme sonrası ölçüleri, alanı ve sabit kütle varsayımındaki teorik gramajı hesaplar.',
    fields: [
      { name: 'initialWidthM', label: 'Başlangıç eni (m)', min: '0.0001', step: 'any' },
      { name: 'initialLengthM', label: 'Başlangıç boyu (m)', min: '0.0001', step: 'any' },
      { name: 'initialGsm', label: 'Başlangıç gramajı (g/m²)', min: '0.0001', step: 'any' },
      { name: 'widthShrinkagePct', label: 'En çekmesi (%)', min: '0', max: '99.9999', step: 'any' },
      { name: 'lengthShrinkagePct', label: 'Boy çekmesi (%)', min: '0', max: '99.9999', step: 'any' }
    ]
  },
  fabric_shrinkage_candidate: {
    title: 'Kumaş boy ve en çekme senaryosu',
    description: 'Başlangıç ölçülerine boy ve en çekme oranlarını ayrı uygulayarak teorik son ölçü ve alan değişimini hesaplar.',
    fields: [
      { name: 'initialLengthM', label: 'Başlangıç boyu (m)', min: '0.0001', step: 'any' },
      { name: 'initialWidthM', label: 'Başlangıç eni (m)', min: '0.0001', step: 'any' },
      { name: 'lengthShrinkagePct', label: 'Boy çekmesi (%)', min: '0', max: '99.9999', step: 'any' },
      { name: 'widthShrinkagePct', label: 'En çekmesi (%)', min: '0', max: '99.9999', step: 'any' }
    ]
  },
  inventory_feasibility_candidate: {
    title: 'Elastan oranı senaryosu',
    description: 'Varsayımsal elastan miktarı ve oranından teorik iplik kütlesi tahmini; stok takibi yapmaz.',
    fields: [
      { name: 'availableElastaneKg', label: 'Varsayımsal elastan miktarı (kg)', min: '0', step: 'any' },
      { name: 'elastanePercent', label: 'Elastan oranı (%)', min: '0.0001', max: '99.9999', step: 'any' }
    ]
  }
});

function card(title, body, action, route) {
  return `<a class="feature-card" href="#${route}">
    <span class="card-kicker">${action}</span><h3>${title}</h3><p>${body}</p>
    <span class="card-link">Aç <span aria-hidden="true">→</span></span>
  </a>`;
}

export function renderHome() {
  return `
    <section class="page-heading assistant-home">
      <p class="eyebrow">TEXORA-AI · TEKSTİL ASİSTANI</p>
      <h1>Bugün ne öğrenmek<br><span>veya hesaplamak istiyorsun?</span></h1>
      <p class="lead">Tek giriş noktası. Araçlar arka planda yönlendirilir. Canlı fabrika yönetimi, stok veya üretim kaydı tutmaz; yalnızca eğitim, teknik referans ve teorik simülasyon sunar.</p>
    </section>
    <section class="panel assistant-chat-entry">
      <form id="assistant-home-form" class="knowledge-form">
        <label class="field-label" for="assistant-home-prompt">TEXORA-AI'ye sor</label>
        <textarea id="assistant-home-prompt" class="control" rows="4" maxlength="1200" placeholder="TEXORA-AI’ye yaz veya konuş…"></textarea>
        <div class="assistant-input-tools"><label class="assistant-attach-button" for="assistant-file-input">＋ Dosya ekle</label><input id="assistant-file-input" type="file" accept="*/*" multiple hidden><label class="assistant-attach-button" for="assistant-camera-input">📷 Kamerayla belge çek</label><input id="assistant-camera-input" type="file" accept="image/*" capture="environment" hidden><button type="button" id="assistant-voice-button" class="assistant-tool-button" aria-pressed="false">🎙️ Sesle sor</button><button type="submit" class="assistant-send-button" aria-label="Gönder">↑</button></div>
        <div id="assistant-file-list" class="assistant-file-list" aria-live="polite"></div>
      </form>
      <div id="assistant-home-response" class="result-panel assistant-response" role="status" aria-live="polite">Sorunu yaz, dosya ekle veya sesli anlat. Yerel hesaplama ve sözlük araçları çalışır; canlı Gemini/LLM bağlantısı henüz kurulmadı.</div>
      <button type="button" id="assistant-speak-response" class="assistant-tool-button" hidden>🔊 Yanıtı seslendir</button>
    </section>
    <section class="feature-grid assistant-tool-shortcuts" aria-label="Asistan araçları">
      ${card('Hesaplama motoru','İplik ve kumaş teorik hesapları.','ENGINE','calculations')}
      ${card('Tekstil Akademisi','Dersler ve öğrenme yolları.','ACADEMY','academy')}
      ${card('Teknik Bilgi','Sözlük ve kaynak referansları.','KNOWLEDGE','knowledge')}
      ${card('Teknik öğretmen','Kaynaklı soru araştırması.','AI TEACHER','teacher')}
    </section>
    <section class="notice"><strong>Tek bir asistan arayüzü</strong><p>Hesaplama, eğitim, referans ve öğretmen araçları ortak yönlendirme katmanına bağlanıyor. Çevrimdışı veya yerel araçlar hazır olduğunda gerçek işlem yürütür; canlı model bağlantısı olmadığı durumlarda model varmış gibi yanıt üretmez.</p></section>
  `;
}

export function renderCalculations() {
  const first = Object.keys(FORMULAS)[0];
  return `
    <section class="page-heading compact">
      <p class="eyebrow">FORMULA ENGINE</p><h1>Teknik hesaplamalar</h1>
      <p class="lead">Bir formül seçin, değerleri girin ve teorik sonucu inceleyin.</p>
    </section>
    <section class="panel calculator-panel">
      <label class="field-label" for="formula-select">Hesaplama türü</label>
      <select id="formula-select" class="control" aria-describedby="formula-description">
        ${Object.entries(FORMULAS).map(([id, formula]) => `<option value="${id}" ${id === first ? 'selected' : ''}>${formula.title}</option>`).join('')}
      </select>
      <p id="formula-description" class="field-help">${FORMULAS[first].description}</p>
      <form id="formula-form" class="form-grid">
        ${FORMULAS[first].fields.map((field) => `
          <label class="field-label">${field.label}
            <input class="control" type="number" name="${field.name}" min="${field.min}" ${field.max ? "max=\"" + field.max + "\"" : ""} step="${field.step}" required inputmode="decimal">
          </label>`).join('')}
        <button class="primary-button" type="submit">Hesapla</button>
      </form>
      <div id="formula-result" class="result-panel" role="status" aria-live="polite" aria-atomic="true">Sonuç burada görüntülenecek.</div>
    </section>
    <section class="panel fabric-model-comparison" aria-labelledby="fabric-model-comparison-title">
      <p class="eyebrow">TEKNİK KARŞILAŞTIRMA</p>
      <h2 id="fabric-model-comparison-title">Dokuma ve örme kumaş hesaplama modelleri</h2>
      <p>İki model farklı kumaş yapılarını temel alır. Sonuçları karşılaştırırken aynı alan birimini ve aynı kütle birimini kullanın; girdiler doğrudan birbirinin yerine geçmez.</p>
      <div class="table-scroll">
        <table>
          <thead><tr><th scope="col">Özellik</th><th scope="col">Dokuma kumaş</th><th scope="col">Örme kumaş</th></tr></thead>
          <tbody>
            <tr><th scope="row">Yapı girdisi</th><td>Çözgü ve atkı sıklığı (iplik/cm)</td><td>Çubuk ve sıra sıklığı (ilmek/cm)</td></tr>
            <tr><th scope="row">İplik uzunluğu</th><td>Alan × sıklık × kıvrım katsayısı ile iki yönde hesaplanır</td><td>Toplam ilmek sayısı × ilmek iplik uzunluğu</td></tr>
            <tr><th scope="row">İplik inceliği</th><td>Çözgü ve atkı için ayrı Tex</td><td>Girilen iplik Tex değeri</td></tr>
            <tr><th scope="row">Teorik çıktı</th><td>Çözgü/atkı kütlesi, toplam kütle ve g/m²</td><td>İlmek sayısı, iplik uzunluğu, kütle ve g/m²</td></tr>
            <tr><th scope="row">Önemli varsayım</th><td>Kıvrım yüzdesi iplik uzunluğuna uygulanır</td><td>Homojen ilmek dağılımı ve sabit ilmek uzunluğu</td></tr>
          </tbody>
        </table>
      </div>
      <p class="small-note">Bu modeller teorik eğitim simülasyonudur. Desen, kenar yapısı, kaplama/haşıl, nem, terbiye ve proses kayıpları sonuçları değiştirebilir. Gerçek üretim veya kalite kaydı oluşturulmaz.</p>
    </section>
    <p class="small-note">Tüm çıktılar engineering_candidate niteliğindedir; varsayımlar ve uyarılar sonuçla birlikte gösterilir.</p>
  `;
}

export function renderAcademy() {
  const competencyWidget = `
    <section class="panel competency-panel">
      <span class="eyebrow">YETKİNLİK MATRİSİ</span>
      <h2>Öğrenme gelişim yolu</h2>
      <p>Seviyeler öz değerlendirme amaçlı örnek rubriklerdir. Bu seçimler kaydedilmez ve çalışan performans kaydı oluşturmaz.</p>
      <form id="competency-path-form">
        ${COMPETENCY_FRAMEWORK.competencies.map((competency) => `
          <label class="field-label competency-level-field">
            ${competency.title}
            <select class="control" name="${competency.competencyId}">
              <option value="0">Henüz değerlendirilmedi</option>
              ${competency.levels.map((level) => `<option value="${level.level}">Seviye ${level.level}</option>`).join('')}
            </select>
          </label>
        `).join('')}
        <label class="field-label competency-level-field">Hedef seviye
          <select class="control" name="targetLevel">
            <option value="2">Seviye 2</option>
            <option value="3" selected>Seviye 3</option>
            <option value="4">Seviye 4</option>
            <option value="5">Seviye 5</option>
          </select>
        </label>
        <button class="primary-button" type="submit">Öğrenme önerisi oluştur</button>
      </form>
      <div id="competency-path-result" class="result-panel" aria-live="polite">Seviyelerinizi seçerek geçici öğrenme önerisi oluşturabilirsiniz.</div>
    </section>
  `;

  const courseCards = [...ACADEMY_COURSES, ...MAINTENANCE_LAB_COURSES].map((course) => `
    <article class="course-card">
      <div class="course-card-head">
        <span class="status-pill muted">TASLAK · ${course.level}</span>
        <span class="course-count">${course.lessonCount} ders</span>
      </div>
      <p class="course-progress" data-course-progress="${course.courseId}" aria-live="polite">Yerel ilerleme yükleniyor…</p>
      <progress class="academy-course-progress" data-course-progress-bar="${course.courseId}" max="${course.modules.reduce((total, module) => total + module.lessons.length, 0)}" value="0" aria-label="${course.title}: 0 ders tamamlandı"></progress>
      <h2>${course.title}</h2>
      <p>${course.summary}</p>
      ${course.modules.map((module) => `
        <details class="module-details">
          <summary>${module.title} <span>${module.lessons.length} ders</span></summary>
          ${module.lessons.map((lesson) => `
            <div class="lesson-preview">
              <h3>${lesson.title}</h3>
              <p class="lesson-time">${lesson.estimatedMinutes} dakika · öğrenme hedefleri</p>
              <button type="button" class="academy-lesson-progress" data-academy-lesson-id="${lesson.lessonId}" data-academy-course-id="${course.courseId}" aria-pressed="false">Tamamlandı olarak işaretle</button>
              ${lesson.relatedTermIds?.length ? `<div class="field-help academy-glossary-links">İlgili sözlük terimleri (DRAFT): ${lesson.relatedTermIds.map((termId) => {
                const term = TEXTILE_GLOSSARY.entries.find((entry) => entry.termId === termId);
                return term ? `<button type="button" class="glossary-related-button academy-glossary-link" data-glossary-term-id="${term.termId}">${term.term}</button>` : termId;
              }).join(' ')}</div>` : ''}
              <ul>${lesson.learningObjectives.map((objective) => `<li>${objective}</li>`).join('')}</ul>
              ${lesson.contentBlocks.map((block) => `<p class="lesson-block ${block.type.toLowerCase()}">${block.body}</p>`).join('')}
            </div>
          `).join('')}
        </details>
      `).join('')}
    </article>
  `).join('');

  return `
    <section class="page-heading compact">
      <p class="eyebrow">TEXTILE ACADEMY</p><h1>Tekstil Akademisi</h1>
      <p class="lead">Dersler soru-cevap etkileşimi, açıklamalar ve örneklerle ilerler. Test veya sınav bulunmaz.</p>
    </section>
    <section class="academy-list">
      ${courseCards}
    </section>
    <section class="panel academy-progress-panel">
      <h2>Öğrenme ilerlemesi</h2>
      <p id="academy-progress-status" role="status" aria-live="polite" aria-atomic="true">Ders tamamlama işaretleri yalnızca bu cihazda saklanır; sunucuya gönderilmez ve çalışan performans kaydı oluşturmaz.</p>
      <button type="button" id="academy-progress-retry" class="secondary-button" hidden>Depolamayı yeniden dene</button>
      <div class="academy-backup-controls">
        <label class="field-label" for="academy-progress-backup">İlerleme yedeği (JSON)</label>
        <textarea id="academy-progress-backup" class="control" rows="5" maxlength="65536" spellcheck="false" aria-describedby="academy-progress-status" placeholder="Yedek oluşturduktan sonra bu metni kopyalayabilir veya mevcut yedeği buraya yapıştırabilirsiniz."></textarea>
        <div class="button-row">
          <button type="button" id="academy-progress-export" class="secondary-button">Yedeği oluştur</button>
          <button type="button" id="academy-progress-import" class="secondary-button">Yedeği geri yükle</button>
          <button type="button" id="academy-progress-clear" class="secondary-button">Yerel ilerlemeyi sıfırla</button>
        </div>
      </div>
    </section>
    ${competencyWidget}
    <p class="small-note">Bu katalogdaki ders planları taslaktır. Kaynak incelemesi tamamlanmadan doğrulanmış teknik eğitim olarak yayımlanmaz.</p>
  `;
}

export function renderKnowledge() {
  return `
    <section class="page-heading compact">
      <p class="eyebrow">TECHNICAL KNOWLEDGE</p><h1>Teknik Bilgi Merkezi</h1>
      <p class="lead">Kaynağı, inceleme durumu ve geçerliliği izlenebilen teknik referanslar.</p>
    </section>
    <section class="panel education-source-panel">
      <h2>Üniversite ve üretici kaynak adayları</h2>
      <p>Bu bağlantılar eğitim kapsamı için kaynak adaylarıdır. İncelenmeden doğrulanmış teknik içerik veya makine parça listesi sayılmaz.</p>
      <ul class="education-source-list">
        ${TEXTILE_EDUCATION_SOURCE_CANDIDATES.map((source) => `<li><strong>${source.title}</strong> — ${source.publisher}<p>${source.accessNote ?? 'Kaynak kapsamı inceleme gerektirir.'}</p>${source.sourceUrl ? `<a href="${source.sourceUrl}" target="_blank" rel="noopener noreferrer">Kaynağı aç</a>` : ''}</li>`).join('')}
      </ul>
    </section>
    <section class="panel machine-family-index-panel">
      <h2>Makine aileleri — eğitim referans haritası</h2>
      <p>Bu katalog aile düzeyinde öğrenme başlıkları sunar. Kaynaklar aday durumundadır; belirli model, parça, bakım periyodu veya uygulama adımı doğrulanmış sayılmaz.</p>
      <div class="knowledge-list machine-family-index">
        ${MACHINE_FAMILY_EDUCATION_INDEX.map((family) => `<article class="knowledge-card"><h3>${family.title}</h3><p>${family.scope}</p><p class="field-help">Kaynak aday kimlikleri: ${family.sourceIds.join(', ')} · İnceleme: DRAFT</p></article>`).join('')}
      </div>
    </section>
    <section class="panel learning-relationship-panel">
      <h2>Öğrenme konuları bağlantı haritası</h2>
      <p>Bağlantılar kavramsal öğrenme yollarıdır; zorunlu üretim sırası, operasyon talimatı veya reçete olarak kullanılmaz. Ürün ve proses seçenekleri değişebilir.</p>
      <ul class="education-source-list">
        ${TEXTILE_LEARNING_RELATIONSHIPS.map((link) => {
          const from = MACHINE_FAMILY_EDUCATION_INDEX.find((family) => family.id === link.from);
          const to = MACHINE_FAMILY_EDUCATION_INDEX.find((family) => family.id === link.to);
          return `<li><strong>${from?.title ?? link.from} → ${to?.title ?? link.to}</strong><p>${link.label}</p><span class="status-pill muted">KAVRAMSAL · DRAFT</span></li>`;
        }).join('')}
      </ul>
    </section>
    <section class="panel glossary-panel">
      <span class="status-pill muted">EĞİTİM AMAÇLI TASLAK SÖZLÜK</span>
      <h2>Tekstil terimleri sözlüğü</h2>
      <p>${TEXTILE_GLOSSARY.entries.length} temel terim bulunur. Tüm terimler kaynak incelemesi tamamlanana kadar TASLAK olarak gösterilir; AI öğretmen kanıtı olarak kullanılmaz.</p>
      <label class="field-label">Terim ara
        <input id="glossary-search" class="control" type="search" maxlength="120" placeholder="Örn. iplik, gramaj, dokuma">
      </label>
      <label class="field-label">Terim kategorisi
        <select id="glossary-category" class="control">
          <option value="">Tüm kategoriler</option>
          <option value="MATERIALS">Malzemeler ve elyaf</option>
          <option value="YARN">İplik</option>
          <option value="FABRIC">Kumaş yapıları</option>
          <option value="PROCESS">Tekstil süreçleri</option>
          <option value="CALCULATION">Hesaplama ve birimler</option>
          <option value="TESTING">Test ve kalite kavramları</option>
        </select>
      </label>
      <p id="glossary-count" class="field-help" role="status" aria-live="polite" aria-atomic="true">Terim sayısı aranıyor.</p>
      <div id="glossary-results" class="knowledge-list" aria-live="polite"></div>
    </section>

    <section class="panel">
      <span class="status-pill muted">YEREL TASLAK DEPOSU</span>
      <h2>Teknik kaynak ekle</h2>
      <p>Kaynak bilgileri bu cihazda taslak olarak saklanır. Eklenen kayıtlar otomatik olarak doğrulanmış sayılmaz.</p>
      <form id="knowledge-source-form" class="knowledge-form">
        <label class="field-label">Kaynak kimliği
          <input class="control" name="sourceId" maxlength="64" required placeholder="SRC-001">
        </label>
        <label class="field-label">Kaynak başlığı
          <input class="control" name="title" maxlength="240" required>
        </label>
        <label class="field-label">Yayıncı
          <input class="control" name="publisher" maxlength="160" required>
        </label>
        <label class="field-label">Kaynak türü
          <select class="control" name="sourceType">
            <option value="STANDARD">Standart</option>
            <option value="MANUFACTURER_DOCUMENT">Üretici dokümanı</option>
            <option value="TEXTBOOK">Ders kitabı</option>
            <option value="RESEARCH">Araştırma</option>
            <option value="INTERNAL_TRAINING">Eğitim dokümanı</option>
            <option value="OTHER">Diğer</option>
          </select>
        </label>
        <label class="field-label">Kaynak bağlantısı (isteğe bağlı)
          <input class="control" type="url" name="sourceUrl" placeholder="https://...">
        </label>
        <button class="primary-button" type="submit">Kaynağı taslak olarak kaydet</button>
      </form>
      <div id="knowledge-status" class="result-panel" role="status" aria-live="polite" aria-atomic="true">Kaynak ve iddialar yalnızca bu cihazda saklanır.</div>
      <button type="button" id="knowledge-storage-retry" class="secondary-button" hidden>Depolamayı yeniden dene</button>
    </section>
    <section class="panel knowledge-claims-panel">
      <h2>Makine teknik referans taslağı</h2>
      <p>Makine ailesi ve bileşen özeti kaynakla ilişkilendirilir. Kontrol komutu, çalışma talimatı, setpoint veya canlı telemetri alanı bulunmaz.</p>
      <form id="machine-reference-form" class="knowledge-form">
        <label class="field-label">Makine referans kimliği
          <input class="control" name="machineRefId" required placeholder="MACHINE-001">
        </label>
        <label class="field-label">Makine ailesi
          <select class="control" name="machineFamily">
            <option value="RING_SPINNING">Ring eğirme</option>
            <option value="ROTOR_SPINNING">Rotor eğirme</option>
            <option value="AIR_JET_SPINNING">Hava jetli eğirme</option>
            <option value="WEAVING">Dokuma</option>
            <option value="CIRCULAR_KNITTING">Yuvarlak örme</option>
            <option value="FLAT_KNITTING">Düz örme</option>
            <option value="DYEING_FINISHING">Boyama ve terbiye</option>
            <option value="TEXTILE_TESTING">Tekstil testleri</option>
          </select>
        </label>
        <label class="field-label">Referans başlığı
          <input class="control" name="title" required maxlength="180">
        </label>
        <label class="field-label">Eğitim amaçlı genel bakış
          <textarea class="control" name="overview" rows="3" maxlength="1600" required></textarea>
        </label>
        <label class="field-label">Kaynak kimlikleri (virgülle ayırın)
          <input class="control" name="sourceIds" required placeholder="SRC-001">
        </label>
        <label class="field-label">Bileşen kimliği
          <input class="control" name="componentId" required placeholder="COMP-001">
        </label>
        <label class="field-label">Bileşen başlığı
          <input class="control" name="componentTitle" required>
        </label>
        <label class="field-label">Eğitim amaçlı bileşen özeti
          <textarea class="control" name="educationalRole" rows="2" maxlength="1000" required></textarea>
        </label>
        <button class="primary-button" type="submit">Makine referansını taslak olarak kaydet</button>
      </form>
    </section>
    <section class="panel knowledge-claims-panel">
      <h2>Teknik iddia taslağı ekle</h2>
      <p>Her iddia en az bir kaynak kimliğine bağlanır ve UNVERIFIED durumunda kalır.</p>
      <form id="knowledge-claim-form" class="knowledge-form">
        <label class="field-label">İddia kimliği
          <input class="control" name="claimId" maxlength="64" required placeholder="CLM-001">
        </label>
        <label class="field-label">Konu türü
          <select class="control" name="subjectType">
            <option value="TEXTILE_PROCESS">Tekstil süreci</option>
            <option value="MATERIAL">Malzeme</option>
            <option value="MACHINE_FAMILY">Makine ailesi</option>
            <option value="MACHINE_COMPONENT">Makine bileşeni</option>
            <option value="FORMULA">Formül</option>
            <option value="TEST_METHOD">Test yöntemi</option>
          </select>
        </label>
        <label class="field-label">Konu kimliği
          <input class="control" name="subjectId" maxlength="64" required placeholder="COTTON">
        </label>
        <label class="field-label">İddia türü
          <select class="control" name="claimType">
            <option value="DEFINITION">Tanım</option>
            <option value="PROPERTY">Özellik</option>
            <option value="PARAMETER">Parametre</option>
            <option value="PROCESS_EXPLANATION">Süreç açıklaması</option>
            <option value="SAFETY_NOTE">Güvenlik notu</option>
            <option value="MAINTENANCE_REFERENCE">Bakım referansı</option>
          </select>
        </label>
        <label class="field-label">Teknik açıklama
          <textarea class="control" name="statement" rows="3" maxlength="2000" required></textarea>
        </label>
        <label class="field-label">Kaynak kimlikleri (virgülle ayırın)
          <input class="control" name="sourceIds" required placeholder="SRC-001">
        </label>
        <button class="primary-button" type="submit">İddiayı doğrulanmamış taslak olarak kaydet</button>
      </form>
    </section>
    <section class="panel knowledge-review-panel">
      <h2>Teknik iddia incelemesi</h2>
      <p>Bir iddiayı yalnızca bağlı kaynağı gerçekten kontrol ettikten sonra REVIEWED olarak işaretleyin. Bu yerel inceleyen beyanıdır; bağımsız uzman sertifikası değildir.</p>
      <form id="knowledge-review-form" class="knowledge-form">
        <label class="field-label">İncelenecek iddia
          <select class="control" id="knowledge-review-claim" name="claimId" required></select>
        </label>
        <label class="field-label">İnceleyen kişi
          <input class="control" name="reviewedBy" maxlength="120" required placeholder="İncelemeyi yapan kişi">
        </label>
        <label class="field-label">İnceleme tarihi
          <input class="control" type="date" name="reviewedAt" required>
        </label>
        <label class="field-label">
          <input type="checkbox" name="reviewConfirmed" required>
          Kaynak metnini ve iddia açıklamasını karşılaştırdım.
        </label>
        <button class="primary-button" type="submit">Yerel incelemeyi kaydet</button>
      </form>
      <p class="field-help">İnceleme kimliği ve tarihi cihazda saklanır. Atıf denetimi, iddianın teknik doğruluğunu tek başına garanti etmez.</p>
    </section>
    <section class="panel">
      <h2>Yerel kaynak ve iddia listesi</h2>
      <div id="knowledge-source-list" class="knowledge-list"></div>
      <div id="knowledge-claim-list" class="knowledge-list"></div>
      <div id="machine-reference-list" class="knowledge-list"></div>
    </section>
    <section class="panel knowledge-backup-panel">
      <h2>Yerel taslak yedeği</h2>
      <p>Kaynak, iddia ve makine referansı taslaklarını JSON olarak dışa aktarabilir veya geri yükleyebilirsiniz. İçe aktarılan iddialar güvenlik için yeniden UNVERIFIED durumuna alınır.</p>
      <div class="backup-controls">
        <button id="knowledge-export-button" class="primary-button" type="button">Yedeği dışa aktar</button>
        <label class="field-label">İçe aktarma biçimi
          <select id="knowledge-import-mode" class="control">
            <option value="merge">Mevcut taslaklarla birleştir</option>
            <option value="replace">Mevcut taslakların yerine koy</option>
          </select>
        </label>
        <label class="field-label">Yedek JSON dosyası
          <input id="knowledge-import-file" class="control" type="file" accept="application/json,.json">
        </label>
        <button id="knowledge-clear-button" class="secondary-button" type="button">Tüm yerel taslakları sil</button>
      </div>
    </section>
    <section class="panel">
      <h2>Teknik bilgi araması</h2>
      <label class="field-label">Arama metni
        <input id="knowledge-search" class="control" placeholder="Konu veya teknik açıklama">
      </label>
      <label class="assessment-option">
        <input id="knowledge-include-drafts" type="checkbox">
        <span>Doğrulanmamış taslakları da göster</span>
      </label>
      <div id="knowledge-search-results" class="knowledge-list" aria-live="polite"></div>
      <p class="field-help">Varsayılan arama yalnızca incelenmiş kayıtları gösterir. Taslakları görmek için kutuyu işaretleyin.</p>
    </section>
    <p class="small-note">Bu alan teknik referans içindir; stok, sipariş, üretim, kalite veya bakım operasyon kaydı tutmaz.</p>
  `;
}


export function renderChat() {
  return `
    <section class="page-heading compact">
      <p class="eyebrow">BURTEKS COMMUNITY</p><h1>Kullanıcı <span>Sohbeti</span></h1>
      <p class="lead">Tekstil öğrenme konularında, onayladığınız kişilerle birebir ve anlık mesajlaşın.</p>
    </section>
    <section class="panel chat-safety-notice">
      <strong>Güvenli sohbet alanı</strong>
      <p>Yalnızca kabul ettiğiniz kişilerle birebir sohbet edebilirsiniz. Herkese açık oda, konum paylaşımı ve dosya/fotoğraf gönderimi kapalıdır. Tanımadığınız kişilere kişisel bilgilerinizi göndermeyin; rahatsız edici mesajları bildirin veya kişiyi engelleyin.</p>
    </section>
    <p id="chat-status" class="result-panel" role="status" aria-live="polite">Sohbet hizmeti kontrol ediliyor…</p>
    <section id="chat-auth" class="panel chat-auth-panel" hidden>
      <h2>Hesabınla giriş yap</h2>
      <form id="chat-signin-form" class="knowledge-form">
        <label class="field-label">E-posta
          <input class="control" type="email" name="email" maxlength="254" autocomplete="email" required>
        </label>
        <label class="field-label">Şifre
          <input class="control" type="password" name="password" minlength="12" maxlength="128" autocomplete="current-password" required>
        </label>
        <button class="primary-button" type="submit">Giriş yap</button>
      </form>
      <details class="chat-register-details">
        <summary>Yeni hesap oluştur</summary>
        <form id="chat-signup-form" class="knowledge-form">
          <label class="field-label">Görünen ad
            <input class="control" name="displayName" minlength="2" maxlength="40" required autocomplete="nickname">
          </label>
          <label class="field-label">Kullanıcı adı
            <input class="control" name="username" minlength="3" maxlength="24" pattern="[A-Za-z0-9_]{3,24}" required autocomplete="username">
          </label>
          <label class="field-label">E-posta
            <input class="control" type="email" name="email" maxlength="254" required autocomplete="email">
          </label>
          <label class="field-label">Şifre (en az 12 karakter)
            <input class="control" type="password" name="password" minlength="12" maxlength="128" required autocomplete="new-password">
          </label>
          <button class="primary-button" type="submit">Hesap oluştur</button>
          <p class="field-help">E-posta doğrulaması açıksa hesabını etkinleştirmek için gelen kutunu kontrol et.</p>
        </form>
      </details>
    </section>
    <section id="chat-workspace" class="chat-workspace" hidden>
      <div class="panel chat-account-bar">
        <span id="chat-account-label" class="field-help"></span>
        <button id="chat-signout" class="secondary-button" type="button">Çıkış</button>
      </div>
      <section class="panel chat-contacts-panel">
        <h2>Öğrenme arkadaşları</h2>
        <form id="chat-contact-form" class="chat-contact-form">
          <label class="field-label">Kullanıcı adını biliyorsan istek gönder
            <input class="control" name="username" minlength="3" maxlength="24" pattern="[A-Za-z0-9_]{3,24}" required placeholder="kullanici_adi">
          </label>
          <button class="primary-button" type="submit">İstek gönder</button>
        </form>
        <h3>Gelen istekler</h3>
        <div id="chat-requests" class="chat-list" aria-live="polite"></div>
        <h3>Kabul edilen kişiler</h3>
        <div id="chat-conversations" class="chat-list" aria-live="polite"></div>
      </section>
      <section class="panel chat-thread-panel">
        <div class="chat-thread-header">
          <div><h2 id="chat-peer-name">Bir sohbet seç</h2><p id="chat-peer-handle" class="field-help">Mesajlar yalnızca onaylı kişiler arasında görünür.</p></div>
          <button id="chat-block-user" class="secondary-button" type="button" hidden>Engelle</button>
        </div>
        <div id="chat-messages" class="chat-messages" aria-live="polite" aria-label="Sohbet mesajları">
          <p class="field-help">Sohbet listenden bir kişi seçtiğinde mesajlar burada görünür.</p>
        </div>
        <form id="chat-message-form" class="chat-message-form" hidden>
          <label class="field-label" for="chat-message-input">Mesajın
            <textarea id="chat-message-input" class="control" name="body" rows="2" maxlength="1000" required placeholder="Tekstil öğrenme konusundaki mesajını yaz…"></textarea>
          </label>
          <button class="primary-button" type="submit">Gönder</button>
        </form>
      </section>
    </section>
    <p class="small-note">Sohbet çevrim içi çalışır; bağlantı yokken mesajlar yerel kuyruğa alınmaz. Mesaj metni en fazla 1.000 karakterdir. İstek ve mesaj hız sınırları sunucuda uygulanır.</p>
  `;
}

export function renderTeacher() {
  return `
    <section class="page-heading compact">
      <p class="eyebrow">AI TECHNICAL TEACHER</p><h1>AI Teknik Öğretmen</h1>
      <p class="lead">Tekstil konularını kaynaklı ve anlaşılır biçimde öğrenmek için.</p>
    </section>
    <section class="panel">
      <div class="teacher-mark">✳</div>
      <h2>Çevrimdışı model cihaz kontrolü</h2>
      <p id="ai-device-status" class="result-panel" role="status" aria-live="polite">Android cihaz özellikleri kontrol ediliyor…</p>
      <button id="offline-model-import" class="secondary-button" type="button">Model ve imzalı manifesti içe aktar</button>
      <button id="offline-model-refresh" class="secondary-button" type="button">Kurulu model durumunu denetle</button>
      <button id="offline-model-remove" class="secondary-button" type="button">Kurulu modeli kaldır</button>
      <p id="offline-model-status" class="field-help" role="status" aria-live="polite">Model dosyası APK dışında tutulur. İçe aktarma iki dosya ister: model ve yayıncı imzalı JSON manifest. SHA-256 yalnızca dosya bütünlüğünü kontrol eder; uygulamaya sabitlenmiş yayıncı anahtarıyla imza doğrulanmadan model çalıştırılmaz.</p>
      <button id="offline-ai-load" class="secondary-button" type="button" disabled>Doğrulanmış modeli belleğe yükle</button>
      <button id="offline-ai-unload" class="secondary-button" type="button" disabled>Modeli bellekten kapat</button>
      <label class="field-label">Çevrimdışı teknik öğretmen sorusu (en fazla 120 karakter; yalnızca incelenmiş kanıtla)
        <textarea id="offline-ai-prompt" class="control" rows="3" maxlength="120" disabled placeholder="Örn. Pamuk lifinin temel özellikleri nelerdir?"></textarea>
      </label>
      <button id="offline-ai-generate" class="primary-button" type="button" disabled>Çevrimdışı yanıt üret</button>
      <p id="offline-ai-runtime-status" class="field-help" role="status" aria-live="polite">Model doğrulanıp belleğe yüklenene kadar çevrimdışı yanıt üretimi kapalıdır.</p>
      <div id="offline-ai-output" class="result-panel" role="status" aria-live="polite">Çevrimdışı AI yalnızca incelenmiş ve geçerli yerel teknik iddialar bağlama eklendiğinde çalışır. Yanıt JSON/atıf denetiminden geçmezse gösterilmez. Yine de teknik kanıt ve uzman incelemesinin yerine geçmez.</div>
      <h2>Kanıta dayalı öğretmen altyapısı</h2>
      <p>Bu ekranda yalnızca REVIEWED durumundaki ve geçerlilik tarihi uygun teknik iddialar kanıt olarak aranır. Yerel taslaklar doğrulanmış bilgi kabul edilmez.</p>
      <form id="teacher-query-form" class="knowledge-form">
        <label class="field-label">Teknik sorun veya öğrenme konusu
          <input class="control" name="query" maxlength="120" required placeholder="Örn. kumaş gramajı">
        </label>
        <button class="primary-button" type="submit">Kaynaklı kanıt ara</button>
      </form>
      <div id="teacher-evidence-result" class="result-panel" aria-live="polite">Canlı yapay zekâ modeli bağlı değil. Önce incelenmiş kaynaklarda kanıt aranır; kanıt yoksa yanıt üretilmez.</div>
      <div class="notice"><strong>Yanıt güvenliği</strong><p>Yeterli kaynak bulunmadığında sistem tahmin yürütmek yerine bilgi yetersizliğini bildirir. Operasyonel fabrika ve makine kontrol talimatları kapsam dışıdır.</p></div>
    </section>
  `;
}


export function renderAbout() {
 return '<section class="page-heading compact"><p class="eyebrow">TEXORA-AI</p><h1>Hakkında</h1><p class="lead">Tekstil eğitimi, teknik referans, teorik hesaplama ve öğrenme desteği.</p></section><section class="panel"><h2>Geliştirici</h2><p><strong>Abdurrahman Çiftçi</strong></p><p>© 2026 Abdurrahman Çiftçi</p><p>TEXORA-AI; tekstil eğitimine, teknik bilgiye ve teorik simülasyona odaklanır. Canlı fabrika operasyonlarını yönetmez.</p></section>';
}

export function getFormulaIds() {
  return Object.freeze(Object.keys(FORMULAS));
}

export function renderScreen(route) {
  switch (route) {
    case 'calculations': return renderCalculations();
    case 'academy': return renderAcademy();
    case 'knowledge': return renderKnowledge();
    case 'teacher': return renderTeacher();
    case 'chat': return renderChat();
    case 'about': return renderAbout();
    default: return renderHome();
  }
}

export function getFormulaSchema(formulaId) {
  return FORMULAS[formulaId] ?? null;
}
