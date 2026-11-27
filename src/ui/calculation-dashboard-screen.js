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

export function renderCalculationDashboardScreen(app, openPanel) {
  const generalModules = PERMANENT_CALCULATION_MODULES.filter(module => module.mode === "general");
  const machineModules = PERMANENT_CALCULATION_MODULES.filter(module => module.mode === "machine");
  app.innerHTML = `
    <section class="panel calculation-dashboard">
      <div class="panel-heading"><div><p class="eyebrow">RINGTEX · RIETER RING · TEKNİK HESAPLAMALAR</p><h2>Hesaplama merkezi</h2></div><span class="pill">Çevrimdışı kullanım</span></div>
      <p class="intro">Makine seçmeden genel iplik ve proses hesaplamalarını kullanabilir; makineye özgü hesaplamalarda ise ilgili modeli ve doğrulanmış konfigürasyonu seçebilirsiniz.</p>
      <section class="calculation-mode" aria-labelledby="general-calculations-title">
        <div class="calculation-mode-heading"><div><p class="eyebrow">MAKİNE SEÇİMİ GEREKMEZ</p><h3 id="general-calculations-title">Genel hesaplamalar</h3></div><span class="mode-description">Girdileri kendiniz belirleyin</span></div>
        <div class="dashboard-groups">${renderModuleGroups(generalModules)}</div>
      </section>
      <section class="calculation-mode machine-calculation-mode" aria-labelledby="machine-calculations-title">
        <div class="calculation-mode-heading"><div><p class="eyebrow">MODEL VE KONFİGÜRASYON GEREKİR</p><h3 id="machine-calculations-title">Makineye özel hesaplamalar</h3></div><span class="mode-description">Yalnız doğrulanmış teknik veriler</span></div>
        <div class="dashboard-groups">${renderModuleGroups(machineModules)}</div>
      </section>
      <p class="disclaimer">Genel hesaplamalar herhangi bir makine modeli seçmeden çalışır. Makineye özel sonuçlar yalnızca ilgili model, seçenekler ve teknik kaynak doğrulandığında kullanılmalıdır. Girilmeyen makine değerleri otomatik varsayılmaz.</p>
    </section>`;
  app.querySelectorAll("[data-open-panel]").forEach(button => button.addEventListener("click", () => openPanel(button.dataset.openPanel)));
}
