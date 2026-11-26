import { PERMANENT_CALCULATION_MODULES } from "../app/module-catalog.js";

export function renderCalculationDashboardScreen(app, openPanel) {
  const groups = [];
  const byTitle = new Map();
  for (const module of PERMANENT_CALCULATION_MODULES) {
    if (!byTitle.has(module.group)) {
      const group = { title: module.group, items: [] };
      byTitle.set(module.group, group);
      groups.push(group);
    }
    byTitle.get(module.group).items.push(module);
  }
  app.innerHTML = `
    <section class="panel calculation-dashboard">
      <div class="panel-heading"><div><p class="eyebrow">RINGTEX · RIETER RING</p><h2>Hesaplama merkezi</h2></div><span class="pill">Çevrimdışı kullanım</span></div>
      <p class="intro">Ring iplik makinesi ve ring iplik hesaplamalarına ait kalıcı modülleri seçin. Bütün sayısal sonuçlar yerel hesaplama motorunda üretilir.</p>
      <div class="dashboard-groups">${groups.map(group => `
        <section class="dashboard-group"><h3>${group.title}</h3><div class="dashboard-grid">${group.items.map(module => `
          <button class="dashboard-card" type="button" data-open-panel="${module.id}">
            <strong>${module.title}</strong><span>${module.description}</span><span class="dashboard-open">Hesaplamayı aç →</span>
          </button>`).join("")}</div></section>`).join("")}</div>
      <p class="disclaimer">Sonuçlar girilen değerlere ve ekranda belirtilen varsayımlara bağlıdır. Makineye özgü teknik değerler kullanıcı tarafından sağlanmalı veya doğrulanmış kaynakla tanımlanmalıdır.</p>
    </section>`;
  app.querySelectorAll("[data-open-panel]").forEach(button => button.addEventListener("click", () => openPanel(button.dataset.openPanel)));
}
