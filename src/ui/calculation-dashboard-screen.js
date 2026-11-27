import { PERMANENT_CALCULATION_MODULES } from "../app/module-catalog.js";

const escapeAttribute = value => String(value).replace(/[&<>"']/g, character => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[character]));

function normalizeSearchText(value) {
  return String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("tr-TR").trim();
}

export function filterDashboardModules(root, query) {
  const needle = normalizeSearchText(query);
  const cards = Array.from(root.querySelectorAll("[data-dashboard-card]"));
  let visibleCount = 0;
  for (const card of cards) {
    const matches = !needle || normalizeSearchText(card.dataset.search).includes(needle);
    card.hidden = !matches;
    if (matches) visibleCount += 1;
  }
  for (const group of root.querySelectorAll("[data-dashboard-group]")) {
    const groupCards = Array.from(group.querySelectorAll("[data-dashboard-card]"));
    group.hidden = groupCards.length > 0 && !groupCards.some(card => !card.hidden);
  }
  for (const mode of root.querySelectorAll("[data-calculation-mode]")) {
    const modeCards = Array.from(mode.querySelectorAll("[data-dashboard-card]"));
    mode.hidden = modeCards.length > 0 && !modeCards.some(card => !card.hidden);
  }
  const emptyState = root.querySelector("[data-dashboard-empty]");
  if (emptyState) emptyState.hidden = visibleCount !== 0;
  const count = root.querySelector("[data-dashboard-count]");
  if (count) count.textContent = needle ? `${visibleCount} hesaplama bulundu` : `${visibleCount} hesaplama`;
  return visibleCount;
}

function renderModuleGroups(modules) {
  const groups = [];
  const byTitle = new Map();
  for (const module of modules) {
    if (!byTitle.has(module.group)) {
      const group = { title: module.group, items: [] };
      byTitle.set(module.group, group);
      groups.push(group);
    }
    byTitle.get(module.group).items.push(module);
  }
  return groups.map(group => `
    <section class="dashboard-group" data-dashboard-group><h4>${group.title}</h4><div class="dashboard-grid">${group.items.map(module => `
      <button class="dashboard-card" type="button" data-dashboard-card data-open-panel="${module.id}" data-search="${escapeAttribute([module.title, module.description, module.group].join(" "))}">
        <strong>${module.title}</strong><span>${module.description}</span><span class="dashboard-open">Hesaplamayı aç →</span>
      </button>`).join("")}</div></section>`).join("");
}

export function renderCalculationDashboardScreen(app, openPanel) {
  const generalModules = PERMANENT_CALCULATION_MODULES.filter(module => module.mode === "general");
  const machineModules = PERMANENT_CALCULATION_MODULES.filter(module => module.mode === "machine");
  app.innerHTML = `
    <section class="panel calculation-dashboard">
      <div class="panel-heading"><div><p class="eyebrow">RINGTEX · RIETER RING · TEKNİK HESAPLAMALAR</p><h2>Hesaplama merkezi</h2></div><span class="pill">Çevrimdışı kullanım</span></div>
      <p class="intro">Ring iplik ve fitil hesaplamalarına hızlıca ulaşın. Numara dönüşümü ve büküm araçlarını tek dokunuşla açın; diğer teknik modülleri aşağıdaki katalogdan bulun.</p>
      <div class="primary-feature-grid" aria-label="Öne çıkan hesaplama modülleri">
        <button class="primary-feature feature-calculation" type="button" data-dashboard-feature="catalog">
          <span class="feature-symbol" aria-hidden="true">▦</span><span class="feature-copy"><strong>Hesaplama Merkezi</strong><span>Ring iplik, fitil, çekim ve üretim araçlarına ulaşın.</span></span><span class="feature-arrow" aria-hidden="true">›</span>
        </button>
        <button class="primary-feature feature-count" type="button" data-dashboard-feature="count">
          <span class="feature-symbol" aria-hidden="true">⇄</span><span class="feature-copy"><strong>Numara Dönüşümü</strong><span>Ne, Nm, tex ve dtex değerlerini dönüştürün.</span></span><span class="feature-arrow" aria-hidden="true">›</span>
        </button>
        <button class="primary-feature feature-twist" type="button" data-dashboard-feature="twist">
          <span class="feature-symbol" aria-hidden="true">≋</span><span class="feature-copy"><strong>Büküm Hesabı</strong><span>TPM, TPI ve büküm katsayılarını hesaplayın.</span></span><span class="feature-arrow" aria-hidden="true">›</span>
        </button>
      </div>
      <aside class="technical-info"><h3>✦ Teknik Bilgi</h3><p>RINGTEX, Rieter RING ring iplik makineleri ve bu makinelerde üretilen ring iplikler için geliştirilmiş çevrimdışı teknik hesaplama aracıdır. Sonuçlarda formül, birim, varsayım ve kaynak izini korur.</p></aside>
      <section class="dashboard-catalog" id="all-calculations">
        <p class="eyebrow">TÜM MODÜLLER</p><h3>Teknik hesaplama kataloğu</h3>
        <div class="dashboard-search">
          <label for="dashboard-search-input">Hesaplamalarda ara</label>
          <input id="dashboard-search-input" type="search" inputmode="search" autocomplete="off" placeholder="Örn. büküm, çekim, G 38, elastan" aria-describedby="dashboard-search-count">
          <span id="dashboard-search-count" data-dashboard-count aria-live="polite">${PERMANENT_CALCULATION_MODULES.length} hesaplama</span>
        </div>
        <p class="dashboard-empty" data-dashboard-empty hidden>Bu aramayla eşleşen hesaplama bulunamadı.</p>
        <section class="calculation-mode" data-calculation-mode aria-labelledby="general-calculations-title">
          <div class="calculation-mode-heading"><div><p class="eyebrow">MAKİNE SEÇİMİ GEREKMEZ</p><h3 id="general-calculations-title">Genel hesaplamalar</h3></div><span class="mode-description">Girdileri kendiniz belirleyin</span></div>
          <div class="dashboard-groups">${renderModuleGroups(generalModules)}</div>
        </section>
        <section class="calculation-mode machine-calculation-mode" data-calculation-mode aria-labelledby="machine-calculations-title">
          <div class="calculation-mode-heading"><div><p class="eyebrow">MODEL VE KONFİGÜRASYON GEREKİR</p><h3 id="machine-calculations-title">Makineye özel hesaplamalar</h3></div><span class="mode-description">Yalnız doğrulanmış teknik veriler</span></div>
          <div class="dashboard-groups">${renderModuleGroups(machineModules)}</div>
        </section>
      </section>
      <p class="disclaimer">Genel hesaplamalar makine modeli seçmeden çalışır. Makineye özel sonuçlar yalnızca ilgili model, seçenekler ve teknik kaynak doğrulandığında kullanılmalıdır. Girilmeyen makine değerleri otomatik varsayılmaz.</p>
    </section>`;
  const searchInput = app.querySelector?.("#dashboard-search-input");
  if (searchInput) searchInput.addEventListener("input", () => filterDashboardModules(app, searchInput.value));
  app.querySelectorAll("[data-open-panel]").forEach(button => button.addEventListener("click", () => openPanel(button.dataset.openPanel)));
  app.querySelectorAll("[data-dashboard-feature]").forEach(button => button.addEventListener("click", () => {
    const action = button.dataset.dashboardFeature;
    if (action === "catalog") app.querySelector("#all-calculations")?.scrollIntoView({ behavior: "smooth", block: "start" });
    else openPanel(action);
  }));
}
