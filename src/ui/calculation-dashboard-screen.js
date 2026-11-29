import { PERMANENT_CALCULATION_MODULES } from "../app/module-catalog.js";

const escapeAttribute = value => String(value).replace(/[&<>"']/g, character => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[character]));

function normalizeSearchText(value) {
  return String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("tr-TR").trim();
}

const MODULE_VISUALS = Object.freeze({
  count: ["№", "blue"],
  twist: ["≋", "green"],
  "yarn-target": ["◎", "orange"],
  draft: ["⇄", "violet"],
  "ring-process-engineering": ["⚙", "cyan"],
  "ring-kinematics": ["⟳", "red"],
  "g37-machine-length": ["G37", "indigo"],
  "g38-machine-length": ["G38", "pink"],
  "k48-machine-length": ["K48", "teal"],
  "k46-machine-reference": ["K46", "yellow"],
  balloon: ["◉", "blue"],
  "roving-runtime": ["◍", "orange"],
  "roving-calculations": ["▤", "violet"],
  "target-production": ["↗", "green"],
  "time-loss": ["◷", "red"],
  "kops-center": ["▥", "cyan"],
  "half-cop-yield": ["½", "pink"],
  "core-yarn-count": ["✳", "indigo"],
  elastane: ["∿", "yellow"],
  "elastane-advanced": ["▥", "teal"],
  quality: ["✓", "green"]
});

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
    <section class="dashboard-group" data-dashboard-group>
      <h4>${group.title}</h4>
      <div class="dashboard-grid">${group.items.map(module => {
        const [symbol, tone] = MODULE_VISUALS[module.id] ?? ["•", "blue"];
        return `
          <button class="dashboard-card tone-${tone}" type="button" data-dashboard-card data-open-panel="${module.id}" data-search="${escapeAttribute([module.title, module.description, module.group].join(" "))}">
            <span class="dashboard-icon" aria-hidden="true">${symbol}</span>
            <span class="dashboard-card-copy"><strong>${module.title}</strong><small>${module.description}</small></span>
            <span class="dashboard-arrow" aria-hidden="true">›</span>
          </button>`;
      }).join("")}</div>
    </section>`).join("");
}

export function renderCalculationDashboardScreen(app, openPanel, liveSummary = {}) {
  const summaryValue = (value, unit = "") => value === null || value === undefined || value === ""
    ? "Henüz hesaplanmadı"
    : `${new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 2 }).format(value)}${unit}`;
  const generalModules = PERMANENT_CALCULATION_MODULES.filter(module => module.mode === "general");
  const machineModules = PERMANENT_CALCULATION_MODULES.filter(module => module.mode === "machine");
  app.innerHTML = `
    <section class="panel calculation-dashboard">
      <div class="dashboard-title-row">
        <div><p class="eyebrow">RINGTEX</p><h2>RINGTEX TEKSTİL HESAPLAMA ARACI</h2><p class="dashboard-subtitle">Çevrimdışı tekstil hesaplamaları</p></div>
        <span class="pill">ÇEVRİMDIŞI</span>
      </div>
      <section class="live-summary" aria-label="Hesaplama özeti">
        <article class="live-summary-card"><span>ORTALAMA AYARLANMIŞ KOPS ÇAPI</span><strong data-live-summary="adjustedKops">${summaryValue(liveSummary.adjustedKops, " mm")}</strong></article>
        <article class="live-summary-card"><span>DEVİR EĞRİSİ</span><strong data-live-summary="curveAveragePercent">${summaryValue(liveSummary.curveAveragePercent, " %")}</strong></article>
        <article class="live-summary-card"><span>ORTALAMA İĞ DEVRİ</span><strong data-live-summary="averageSpindleRpm">${summaryValue(liveSummary.averageSpindleRpm)}</strong><small>dev/dak</small></article>
      </section>
      <div class="primary-feature-grid" aria-label="Öne çıkan hesaplamalar">
        <button class="primary-feature feature-calculation" type="button" data-dashboard-feature="catalog"><span class="feature-symbol" aria-hidden="true">▦</span><span class="feature-copy"><strong>Teknik Bilgi</strong><span>Teknik hesaplama kataloğu</span></span><span class="feature-arrow" aria-hidden="true">›</span></button>
        <button class="primary-feature feature-count" type="button" data-dashboard-feature="count"><span class="feature-symbol" aria-hidden="true">№</span><span class="feature-copy"><strong>Numara Dönüşümü</strong><span>İplik numaraları arasında dönüşüm</span></span><span class="feature-arrow" aria-hidden="true">›</span></button>
        <button class="primary-feature feature-twist" type="button" data-dashboard-feature="twist"><span class="feature-symbol" aria-hidden="true">≋</span><span class="feature-copy"><strong>Büküm Hesabı</strong><span>Büküm parametrelerini hesapla</span></span><span class="feature-arrow" aria-hidden="true">›</span></button>
      </div>
      <section class="calculation-mode" id="all-calculations" data-calculation-mode aria-labelledby="general-calculations-title">
        <div class="calculation-mode-heading"><div><p class="eyebrow">HIZLI ERİŞİM · MAKİNE SEÇİMİ GEREKMEZ</p><h3 id="general-calculations-title">Genel hesaplamalar</h3></div></div>
        <div class="dashboard-groups">${renderModuleGroups(generalModules)}</div>
      </section>
      <section class="calculation-mode machine-calculation-mode" data-calculation-mode aria-labelledby="machine-calculations-title">
        <div class="calculation-mode-heading"><div><p class="eyebrow">MODEL VE KONFİGÜRASYON GEREKİR</p><h3 id="machine-calculations-title">Makineye özel hesaplamalar</h3></div></div>
        <div class="dashboard-groups">${renderModuleGroups(machineModules)}</div>
      </section>
      <p class="dashboard-disclaimer">Makineye özel sonuçlarda yalnızca doğrulanmış model ve konfigürasyon verileri kullanılır. Girilmeyen makine değerleri otomatik varsayılmaz.</p>
    </section>`;
  app.querySelectorAll("[data-open-panel]").forEach(button => button.addEventListener("click", () => openPanel(button.dataset.openPanel)));
  app.querySelectorAll("[data-dashboard-feature]").forEach(button => button.addEventListener("click", () => {
    const feature = button.dataset.dashboardFeature;
    if (feature === "catalog") app.querySelector("#all-calculations")?.scrollIntoView({ behavior: "smooth", block: "start" });
    else if (feature === "count" || feature === "twist") openPanel(feature);
  }));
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
