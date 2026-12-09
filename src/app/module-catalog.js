// Permanent RINGTEX modules retained in the current offline application.
export const PERMANENT_CALCULATION_MODULES = Object.freeze([
  { id: "elastane", title: "Elastan / Likra", description: "Özlü iplik bileşen hesabı", group: "Özel iplik hesapları", mode: "general" },
  { id: "elastane-advanced", title: "Likra tüketim ve bobin", description: "Bobin · tüketim · kütle dengesi", group: "Özel iplik hesapları", mode: "general" },
  { id: "likra-stock-production", title: "Likra stok ve üretim hesabı", description: "Kalan stok · net ürün · Likra tüketimi", group: "Özel iplik hesapları", mode: "general" },
  { id: "g37-machine-length", title: "Rieter G 37 makine uzunluğu", description: "Standart / G 37 1200 · iğ sayısı · IMD · emiş konfigürasyonu", group: "Makine bilgileri", mode: "machine" },
  { id: "g38-machine-length", title: "Rieter G 38 makine uzunluğu", description: "İğ sayısı · iğ aralığı · IMD · emiş konfigürasyonu", group: "Makine bilgileri", mode: "machine" },
  { id: "k48-machine-length", title: "Rieter K 48 makine uzunluğu", description: "70/75 mm · iğ sayısı · 630/600 mm IMD · emiş", group: "Makine bilgileri", mode: "machine" },
  { id: "k46-machine-reference", title: "Rieter K 46 teknik referansı", description: "Katalog verileri · donanım notları · kaynak doğrulama durumu", group: "Makine bilgileri", mode: "machine" },
  { id: "fitil-finish", title: "Fitil bitiş ve net iplik", description: "Net iplik · saatlik üretim · tahmini bitiş zamanı", group: "Fitil bitiş hesabı", mode: "general" },
  { id: "business-machine-tracker", title: "İşletme & Makine Parametre Takip", description: "B3/B2 işletmeleri · salonlar · makine parametreleri ve raporlar", group: "İşletme ve makine takibi", mode: "machine" },
  { id: "rieter-114-curve", title: "11.4 Parametre Devir Eğrisi", description: "G38 / K46 / K48 · dokunmatik eğri · altı kontrol noktası ve canlı devir", group: "11.4 Parametre devir eğrisi", mode: "machine" },
]);

const NAVIGATION_GROUPS = Object.freeze([
  { title: "ELASTAN", icon: "∿", tone: "violet", ids: ["elastane", "elastane-advanced"] },
  { title: "LİKRA STOK VE ÜRETİM", icon: "◉", tone: "green", ids: ["likra-stock-production"] },
  { title: "MAKİNE BİLGİLERİ", icon: "⚙", tone: "blue", ids: ["g37-machine-length", "g38-machine-length", "k48-machine-length", "k46-machine-reference"] },
  { title: "FİTİL BİTİŞ HESABI", icon: "◷", tone: "green", ids: ["fitil-finish"] },
  { title: "İŞLETME VE MAKİNE TAKİBİ", icon: "▤", tone: "blue", ids: ["business-machine-tracker"] },
  { title: "11.4 PARAMETRE DEVİR EĞRİSİ", icon: "⌁", tone: "blue", ids: ["rieter-114-curve"] },
]);

export function renderPermanentModuleNavigation(nav) {
  if (!nav) throw new Error("RINGTEX ana menü alanı bulunamadı.");
  const byId = new Map(PERMANENT_CALCULATION_MODULES.map(module => [module.id, module]));
  const listedIds = NAVIGATION_GROUPS.flatMap(group => group.ids);
  const catalogIds = PERMANENT_CALCULATION_MODULES.map(module => module.id);
  if (new Set(listedIds).size !== listedIds.length || listedIds.length !== catalogIds.length || catalogIds.some(id => !listedIds.includes(id))) {
    throw new Error("Menü kataloğunda eksik veya yinelenen hesaplama bulundu.");
  }
  nav.replaceChildren();
  const home = document.createElement("button");
  home.type = "button";
  home.dataset.panel = "home";
  home.className = "menu-home";
  home.hidden = true;
  home.setAttribute("aria-hidden", "true");
  home.textContent = "Ana sayfa";
  nav.append(home);
  for (const [index, group] of NAVIGATION_GROUPS.entries()) {
    const section = document.createElement("section");
    section.className = "menu-category";
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "menu-category-toggle tone-" + group.tone;
    toggle.setAttribute("aria-expanded", String(index === 0));
    toggle.innerHTML = '<span class="menu-category-icon" aria-hidden="true">' + group.icon + '</span><span class="menu-category-title">' + group.title + '</span><span class="menu-category-chevron" aria-hidden="true">⌄</span>';
    const list = document.createElement("div");
    list.className = "menu-submodules";
    list.hidden = index !== 0;
    for (const id of group.ids) {
      const module = byId.get(id);
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.panel = module.id;
      button.dataset.calculationMode = module.mode;
      button.className = "menu-submodule";
      button.textContent = module.title;
      list.append(button);
    }
    toggle.addEventListener("click", () => {
      const expanded = toggle.getAttribute("aria-expanded") !== "true";
      for (const sibling of nav.querySelectorAll?.(".menu-category") ?? []) {
        if (sibling !== section) {
          sibling.classList.remove("expanded");
          const siblingToggle = sibling.children?.[0];
          const siblingList = sibling.children?.[1];
          siblingToggle?.setAttribute("aria-expanded", "false");
          if (siblingList) siblingList.hidden = true;
        }
      }
      toggle.setAttribute("aria-expanded", String(expanded));
      list.hidden = !expanded;
      section.classList.toggle("expanded", expanded);
    });
    if (index === 0) section.classList.add("expanded");
    section.append(toggle, list);
    nav.append(section);
  }
  const about = document.createElement("button");
  about.type = "button";
  about.dataset.panel = "about";
  about.className = "menu-submodule menu-about";
  about.textContent = "Hakkında";
  nav.append(about);
}