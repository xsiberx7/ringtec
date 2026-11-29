// RINGTEX sade ve tekrarsız ana menü kataloğu.
export const PERMANENT_CALCULATION_MODULES = Object.freeze([
  { id: "ring-process-engineering", title: "İğ devri ve üretim", description: "İğ devri · büküm · çıkış hızı · üretim", group: "Devir ve üretim", mode: "general" },
  { id: "spindle-curve", title: "Kops sarım devir eğrisi", description: "Sarım yüksekliği · devir yüzdesi · manuel eğri", group: "Devir ve üretim", mode: "general" },
  { id: "target-production", title: "Hedef üretim ve takım", description: "Hedef kg · üretim süresi · takım planı", group: "Devir ve üretim", mode: "general" },
  { id: "count", title: "İplik numarası dönüşümü", description: "Ne · Nm · tex · dtex", group: "İplik numarası", mode: "general" },
  { id: "draft", title: "Çekim hesapları", description: "Çekim oranı · silindir hızları", group: "Fitil ve çekim", mode: "general" },
  { id: "roving-calculations", title: "Fitil hesapları", description: "Fitil numarası · tüketim · üretim", group: "Fitil ve çekim", mode: "general" },
  { id: "roving-runtime", title: "Fitil bobini bitiş süresi", description: "Bobin ağırlığı · kalan süre", group: "Fitil ve çekim", mode: "general" },
  { id: "kops-center", title: "Kops hesaplama", description: "Kops ağırlığı · dara · çap · dolum", group: "Kops ve sarım", mode: "general" },
  { id: "elastane", title: "Elastan / Likra hesabı", description: "Denye · dtex · tüketim · karışım", group: "Elastan", mode: "general" },
  { id: "twist", title: "Büküm hesapları", description: "TPM · TPI · büküm katsayısı", group: "Büküm ve diğer hesaplar", mode: "general" },
  { id: "quality", title: "İplik ölçüm göstergeleri", description: "Numara · büküm · CV% · kopuş oranı", group: "Büküm ve diğer hesaplar", mode: "general" }
]);

export function renderPermanentModuleNavigation(nav) {
  if (!nav) throw new Error("RINGTEX ana menü alanı bulunamadı.");
  const groups = [
    { title: "DEVİR VE ÜRETİM", icon: "◷", tone: "cyan", ids: ["ring-process-engineering", "spindle-curve", "target-production"] },
    { title: "İPLİK NUMARASI", icon: "№", tone: "blue", ids: ["count"] },
    { title: "FİTİL VE ÇEKİM", icon: "⇄", tone: "green", ids: ["draft", "roving-calculations", "roving-runtime"] },
    { title: "KOPS VE SARIM", icon: "▥", tone: "orange", ids: ["kops-center"] },
    { title: "ELASTAN", icon: "∿", tone: "violet", ids: ["elastane"] },
    { title: "BÜKÜM VE DİĞER HESAPLAR", icon: "≋", tone: "indigo", ids: ["twist", "quality"] }
  ];
  const byId = new Map(PERMANENT_CALCULATION_MODULES.map(module => [module.id, module]));
  nav.replaceChildren();

  // Ana sayfa yalnızca alt gezinme düğmesinden açılır; üst menüde görünmez.
  const home = document.createElement("button");
  home.type = "button";
  home.dataset.panel = "home";
  home.hidden = true;
  home.setAttribute("aria-hidden", "true");
  nav.append(home);

  for (const [index, group] of groups.entries()) {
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
      if (!module) continue;
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.panel = id;
      button.dataset.calculationMode = module.mode;
      button.className = "menu-submodule";
      button.textContent = module.title;
      list.append(button);
    }
    toggle.addEventListener("click", () => {
      const expanded = toggle.getAttribute("aria-expanded") !== "true";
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
