// Permanent, first-class RINGTEX calculation modules.
// "general" modules use explicit user inputs and do not require a selected machine.
// "machine" modules require a supported model and its verified configuration.
export const PERMANENT_CALCULATION_MODULES = Object.freeze([
  { id: "count", title: "Numara dönüşümü", description: "Ne · Nm · tex · dtex", group: "Temel iplik hesapları", mode: "general" },
  { id: "twist", title: "Büküm hesapları", description: "TPM · TPI · büküm katsayısı", group: "Temel iplik hesapları", mode: "general" },
  { id: "yarn-target", title: "Hedef iplik oluşturma", description: "Numara · çekim · teorik üretim", group: "Temel iplik hesapları", mode: "general" },
  { id: "draft", title: "Çekim ve silindirler", description: "Bölgesel çekim · çevresel hız · devir", group: "Çekim ve proses hesapları", mode: "general" },
  { id: "ring-process-engineering", title: "Ring iplik eğirme süreç mühendisliği · iğ devir eğrisi", description: "İğ devir eğrisi · büküm · çıkış hızı · üretim", group: "Çekim ve proses hesapları", mode: "general" },
  { id: "ring-kinematics", title: "Bilezik ve iğ kinematiği", description: "Çevre · frekans · açısal hız", group: "Çekim ve proses hesapları", mode: "general" },
  { id: "g37-machine-length", title: "Rieter G 37 makine uzunluğu", description: "Standart / G 37 1200 · iğ sayısı · IMD · emiş konfigürasyonu", group: "Makineye özel hesaplamalar", mode: "machine" },
  { id: "g38-machine-length", title: "Rieter G 38 makine uzunluğu", description: "İğ sayısı · iğ aralığı · IMD · emiş konfigürasyonu", group: "Makineye özel hesaplamalar", mode: "machine" },
  { id: "k48-machine-length", title: "Rieter K 48 makine uzunluğu", description: "70/75 mm · iğ sayısı · 630/600 mm IMD · emiş", group: "Makineye özel hesaplamalar", mode: "machine" },
  { id: "k46-machine-reference", title: "Rieter K 46 teknik referansı", description: "Katalog verileri · donanım notları · kaynak doğrulama durumu", group: "Makineye özel hesaplamalar", mode: "machine" },
  { id: "balloon", title: "Balon geometrisi", description: "Geometrik ölçüler · referans hız", group: "Çekim ve proses hesapları", mode: "general" },
  { id: "roving-runtime", title: "Fitil bobini bitişi", description: "Bobin uzunluğu · tüketim · süre", group: "Fitil, üretim ve kops", mode: "general" },
  { id: "roving-calculations", title: "Fitil hesapları", description: "Numara · çekim · fitil üretimi", group: "Fitil, üretim ve kops", mode: "general" },
  { id: "roving-finish-net-yarn", title: "Fitil bitiş ve net iplik hesabı", description: "Fitil miktarı · net iplik · tahmini bitiş zamanı", group: "Bağımsız hesaplama modülleri", mode: "general" },
  { id: "target-production", title: "Hedef üretim planlama", description: "Teorik kapasite · senaryolar", group: "Fitil, üretim ve kops", mode: "general" },
  { id: "time-loss", title: "Duruş süresi senaryosu", description: "Zaman kaybı dağılımı · kullanılabilir süre · teorik üretim farkı", group: "Üretim ve zaman analizi", mode: "general" },
  { id: "kops-center", title: "KOPS hesaplama merkezi", description: "Ağırlık · uzunluk · paket geometrisi", group: "Fitil, üretim ve kops", mode: "general" },
  { id: "half-cop-yield", title: "Yarım kops tamamlama", description: "Hedef net kops ağırlığı", group: "Fitil, üretim ve kops", mode: "general" },
  { id: "core-yarn-count", title: "Özlü iplik numarası ve bileşen analizi", description: "Nihai numara · kılıf · elastan çekimi · kütle dengesi", group: "Özel iplik hesapları", mode: "general" },
  { id: "elastane", title: "Elastan / Likra", description: "Özlü iplik bileşen hesabı", group: "Özel iplik hesapları", mode: "general" },
  { id: "elastane-advanced", title: "Likra tüketim ve bobin", description: "Bobin · tüketim · kütle dengesi", group: "Özel iplik hesapları", mode: "general" },
  { id: "likra-stock-production", title: "Likra stok ve makine üretim hesabı", description: "Kalan stok · net ürün · üretim hızı · Likra tüketimi", group: "Özel iplik hesapları", mode: "general" },
  { id: "likra-roving-consumption", title: "Likra ve fitil tüketim hesabı", description: "Bobin · Likra metrajı · fitil miktarı · çalışma süresi", group: "Özel iplik hesapları", mode: "general" },
  { id: "likra-product-machine", title: "Likra ürün ve makine üretim hesabı", description: "Kalan Likra · net ürün · makine üretimi · Likra tüketimi", group: "Likra ürün ve makine", mode: "general" },
  { id: "quality", title: "İplik ölçüm göstergeleri", description: "Numara · büküm · CV% · kopuş oranı", group: "Ölçüm hesapları", mode: "general" },
  { id: "spindle-curve", title: "Kops sarım devir eğrisi", description: "Manuel eğri · sarım yüksekliği · ortalama iğ devri", group: "Devir ve üretim", mode: "general" },
  { id: "integrated-roving-cop-simulation", title: "Fitilden kops üretim simülasyonu", description: "Fitil besleme · ring üretimi · kops hedefi", group: "Fitil, üretim ve kops", mode: "general" }
]);


const NAVIGATION_GROUPS = Object.freeze([
  { title: "DEVİR VE ÜRETİM", icon: "◷", tone: "cyan", ids: ["ring-process-engineering", "spindle-curve", "target-production", "time-loss"] },
  { title: "İPLİK NUMARASI", icon: "№", tone: "blue", ids: ["count", "core-yarn-count", "yarn-target"] },
  { title: "FİTİL VE ÇEKİM", icon: "⇄", tone: "green", ids: ["draft", "roving-calculations", "roving-runtime", "balloon"] },
  { title: "FİTİL BİTİŞ VE NET İPLİK", icon: "◷", tone: "cyan", ids: ["roving-finish-net-yarn"] },
  { title: "KOPS VE SARIM", icon: "▥", tone: "orange", ids: ["kops-center", "half-cop-yield", "integrated-roving-cop-simulation"] },
  { title: "ELASTAN", icon: "∿", tone: "violet", ids: ["elastane", "elastane-advanced"] },
  { title: "LİKRA STOK VE ÜRETİM", icon: "◉", tone: "green", ids: ["likra-stock-production"] },
  { title: "LİKRA VE FİTİL TÜKETİMİ", icon: "⇢", tone: "green", ids: ["likra-roving-consumption"] },
  { title: "LİKRA ÜRÜN VE MAKİNE", icon: "◉", tone: "violet", ids: ["likra-product-machine"] },
  { title: "BÜKÜM VE DİĞER HESAPLAR", icon: "≋", tone: "indigo", ids: ["twist", "ring-kinematics", "quality"] },
  { title: "MAKİNE BİLGİLERİ", icon: "⚙", tone: "blue", ids: ["g37-machine-length", "g38-machine-length", "k48-machine-length", "k46-machine-reference"] }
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
