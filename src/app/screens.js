const FORMULAS = Object.freeze({
  count_conversion: {
    title: 'İplik numara dönüşümü',
    description: 'Pamuk Ne değerinden Nm ve Tex karşılıklarını hesaplar.',
    fields: [{ name: 'ne', label: 'Pamuk Ne', min: '0.0001', step: 'any' }]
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
  yarn_length_candidate: {
    title: 'Teorik iplik uzunluğu',
    description: 'Kütle ve Tex değerinden teorik uzunluk.',
    fields: [
      { name: 'massKg', label: 'Kütle (kg)', min: '0.0001', step: 'any' },
      { name: 'tex', label: 'Tex', min: '0.0001', step: 'any' }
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
    <section class="page-heading">
      <p class="eyebrow">TEKSTİL BİLGİSİ · HESAPLAMA · EĞİTİM</p>
      <h1>Teknik bilginin<br><span>öğrenme merkezi.</span></h1>
      <p class="lead">Tekstil süreçlerini öğrenin, teknik referansları inceleyin ve teorik hesaplamaları güvenli biçimde yapın.</p>
    </section>
    <section class="feature-grid" aria-label="Platform modülleri">
      ${card('Teknik hesaplamalar', 'İplik ve kumaş için doğrulanabilir teorik hesaplama araçları.', 'FORMULA ENGINE', 'calculations')}
      ${card('Textile Academy', 'Modüller, öğrenme hedefleri ve bilgi değerlendirmeleri.', 'EĞİTİM', 'academy')}
      ${card('Teknik Bilgi Merkezi', 'Kaynak ve inceleme durumuyla izlenebilir teknik bilgiler.', 'REFERANS', 'knowledge')}
      ${card('AI Teknik Öğretmen', 'Kaynaklı bilgilerle desteklenen teknik öğrenme asistanı.', 'YAPAY ZEKÂ', 'teacher')}
    </section>
    <section class="notice"><strong>Önemli kapsam notu</strong><p>BURTEKS-AI canlı fabrika yönetimi, stok/sipariş/üretim kaydı veya makine kontrolü yapmaz. İçerik ve hesaplamalar eğitim ve teknik referans amaçlıdır.</p></section>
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
      <select id="formula-select" class="control">
        ${Object.entries(FORMULAS).map(([id, formula]) => `<option value="${id}" ${id === first ? 'selected' : ''}>${formula.title}</option>`).join('')}
      </select>
      <p id="formula-description" class="field-help">${FORMULAS[first].description}</p>
      <form id="formula-form" class="form-grid">
        ${FORMULAS[first].fields.map((field) => `
          <label class="field-label">${field.label}
            <input class="control" type="number" name="${field.name}" min="${field.min}" step="${field.step}" required inputmode="decimal">
          </label>`).join('')}
        <button class="primary-button" type="submit">Hesapla</button>
      </form>
      <div id="formula-result" class="result-panel" aria-live="polite">Sonuç burada görüntülenecek.</div>
    </section>
    <p class="small-note">Tüm çıktılar engineering_candidate niteliğindedir; varsayımlar ve uyarılar sonuçla birlikte gösterilir.</p>
  `;
}

export function renderAcademy() {
  return `
    <section class="page-heading compact">
      <p class="eyebrow">TEXTILE ACADEMY</p><h1>Tekstil Akademisi</h1>
      <p class="lead">Konu bazlı öğrenme, aşamalı dersler ve bilgi değerlendirmeleri.</p>
    </section>
    <section class="panel">
      <span class="status-pill">EĞİTİM ALTYAPISI HAZIR</span>
      <h2>Kurs kataloğu hazırlanıyor</h2>
      <p>Kurs, modül, ders, öğrenme hedefi, ön koşul ve sınav doğrulama altyapısı oluşturuldu. Kaynakları incelenmiş ders içerikleri eklendikçe burada listelenecek.</p>
      <div class="progress-track"><span style="width:55%"></span></div>
      <p class="field-help">Şimdilik örnek veya doğrulanmamış teknik içerik, tamamlanmış ders gibi sunulmaz.</p>
    </section>
  `;
}

export function renderKnowledge() {
  return `
    <section class="page-heading compact">
      <p class="eyebrow">TECHNICAL KNOWLEDGE</p><h1>Teknik Bilgi Merkezi</h1>
      <p class="lead">Kaynağı, inceleme durumu ve geçerliliği izlenebilen teknik referanslar.</p>
    </section>
    <section class="panel empty-state">
      <span class="empty-icon">◈</span>
      <h2>Kaynak kataloğu bekleniyor</h2>
      <p>Kaynak doğrulama, teknik iddia-kaynak bağlantısı ve yalnızca incelenmiş bilgileri gösteren arama altyapısı hazır. Onaylı kaynak kayıtları bağlandığında sonuçlar burada görünecek.</p>
      <span class="status-pill muted">DOĞRULANMIŞ KAYIT YOK</span>
    </section>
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
      <h2>Kanıta dayalı öğretmen altyapısı</h2>
      <p>Öğretmen çekirdeği yalnızca incelenmiş ve geçerliliği uygun teknik iddiaları kullanacak şekilde hazırlandı. Henüz canlı model bağlantısı veya onaylı kaynak kataloğu bağlı değil.</p>
      <div class="notice"><strong>Yanıt güvenliği</strong><p>Yeterli kaynak bulunmadığında sistem tahmin yürütmek yerine bilgi yetersizliğini bildirecek. Operasyonel fabrika ve makine kontrol talimatları kapsam dışıdır.</p></div>
    </section>
  `;
}

export function renderScreen(route) {
  switch (route) {
    case 'calculations': return renderCalculations();
    case 'academy': return renderAcademy();
    case 'knowledge': return renderKnowledge();
    case 'teacher': return renderTeacher();
    default: return renderHome();
  }
}

export function getFormulaSchema(formulaId) {
  return FORMULAS[formulaId] ?? null;
}
