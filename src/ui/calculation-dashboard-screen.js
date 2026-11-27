import { PERMANENT_CALCULATION_MODULES } from "../app/module-catalog.js";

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
    <section class="dashboard-group"><h4>${group.title}</h4><div class="dashboard-grid">${group.items.map(module => `
      <button class="dashboard-card" type="button" data-open-panel="${module.id}">
        <strong>${module.title}</strong><span>${module.description}</span><span class="dashboard-open">Hesaplamayı aç →</span>
      </button>`).join("")}</div></section>`).join("");
}

function normalizeSearch(value) {
  return String(value ?? "").toLocaleLowerCase("tr-TR").normalize("NFD").replaceAll(String.fromCharCode(775), "").replaceAll(String.fromCharCode(807), "").trim();
}

export function renderCalculationDashboardScreen(app, openPanel) {
  const generalModules = PERMANENT_CALCULATION_MODULES.filter(module => module.mode === "general");
  const machineModules = PERMANENT_CALCULATION_MODULES.filter(module => module.mode === "machine");
  app.innerHTML = `
    <section class="panel calculation-dashboard">
      <div class="panel-heading"><div><p class="eyebrow">RINGTEX · RIETER RING · TEKNİK HESAPLAMALAR</p><h2>Hesaplama merkezi</h2></div><span class="pill">Çevrimdışı kullanım</span></div>
      <p class="intro">Makine seçmeden genel iplik ve proses hesaplamalarını kullanabilir; makineye özgü hesaplamalarda ise ilgili modeli ve doğrulanmış konfigürasyonu seçebilirsiniz.</p>
      <div class="dashboard-search">
        <label for="calculation-search">Hesaplama ara</label>
        <input id="calculation-search" type="search" inputmode="search" autocomplete="off" placeholder="Örn. büküm, üretim, K 48..." aria-describedby="calculation-search-status">
        <p id="calculation-search-status" class="dashboard-search-status" role="status" aria-live="polite"></p>
      </div>
      <section class="calculation-mode" aria-labelledby="general-calculations-title">
        <div class="calculation-mode-heading"><div><p class="eyebrow">MAKİNE SEÇİMİ GEREKMEZ</p><h3 id="general-calculations-title">Genel hesaplamalar</h3></div><span class="mode-description">Girdileri kendiniz belirleyin</span></div>
        <div class="dashboard-groups" id="general-calculation-groups">${renderModuleGroups(generalModules)}</div>
      </section>
      <section class="calculation-mode machine-calculation-mode" aria-labelledby="machine-calculations-title">
        <div class="calculation-mode-heading"><div><p class="eyebrow">MODEL VE KONFİGÜRASYON GEREKİR</p><h3 id="machine-calculations-title">Makineye özel hesaplamalar</h3></div><span class="mode-description">Yalnız doğrulanmış teknik veriler</span></div>
        <div class="dashboard-groups" id="machine-calculation-groups">${renderModuleGroups(machineModules)}</div>
      </section>
      <p class="dashboard-empty" id="calculation-search-empty" hidden>Aramanızla eşleşen hesaplama bulunamadı. Farklı bir kelime deneyin.</p>
      <p class="disclaimer">Genel hesaplamalar herhangi bir makine modeli seçmeden çalışır. Makineye özel sonuçlar yalnızca ilgili model, seçenekler ve teknik kaynak doğrulandığında kullanılmalıdır. Girilmeyen makine değerleri otomatik varsayılmaz.</p>
    </section>`;

  const search = app.querySelector("#calculation-search");
  const generalContainer = app.querySelector("#general-calculation-groups");
  const machineContainer = app.querySelector("#machine-calculation-groups");
  const status = app.querySelector("#calculation-search-status");
  const empty = app.querySelector("#calculation-search-empty");
  const machineSection = app.querySelector(".machine-calculation-mode");
  const generalSection = app.querySelector('[aria-labelledby="general-calculations-title"]');

  function updateSearch() {
    const query = normalizeSearch(search.value);
    const matches = module => !query || normalizeSearch([module.title, module.description, module.group].join(" ")).includes(query);
    const general = generalModules.filter(matches);
    const machine = machineModules.filter(matches);
    generalContainer.innerHTML = renderModuleGroups(general);
    machineContainer.innerHTML = renderModuleGroups(machine);
    generalSection.hidden = general.length === 0;
    machineSection.hidden = machine.length === 0;
    empty.hidden = general.length + machine.length !== 0;
    status.textContent = query ? `${general.length + machine.length} hesaplama bulundu.` : `${PERMANENT_CALCULATION_MODULES.length} hesaplama kullanılabilir.`;
    bindModuleButtons();
  }

  function bindModuleButtons() {
    app.querySelectorAll("[data-open-panel]").forEach(button => {
      button.addEventListener("click", () => openPanel(button.dataset.openPanel));
    });
  }

  search.addEventListener("input", updateSearch);
  bindModuleButtons();
  status.textContent = `${PERMANENT_CALCULATION_MODULES.length} hesaplama kullanılabilir.`;
}
