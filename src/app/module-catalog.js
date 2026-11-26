// Permanent, first-class RINGTEX calculation modules.
// A module is listed only when its calculation screen is implemented and routed.
export const PERMANENT_CALCULATION_MODULES = Object.freeze([
  { id: "count", title: "Numara dönüşümü", description: "Ne · Nm · tex · dtex", group: "Temel iplik hesapları" },
  { id: "twist", title: "Büküm hesapları", description: "TPM · TPI · büküm katsayısı", group: "Temel iplik hesapları" },
  { id: "yarn-target", title: "Hedef iplik oluşturma", description: "Numara · çekim · teorik üretim", group: "Temel iplik hesapları" },
  { id: "draft", title: "Çekim ve silindirler", description: "Bölgesel çekim · çevresel hız · devir", group: "Ring makinesi ve çekim" },
  { id: "ring-process-engineering", title: "Ring proses mühendisliği", description: "İğ devri · büküm · çıkış hızı · üretim · tutarlılık", group: "Ring makinesi ve çekim" },
  { id: "ring-kinematics", title: "Bilezik ve iğ kinematiği", description: "Çevre · frekans · açısal hız", group: "Ring makinesi ve çekim" },
  { id: "g38-machine-length", title: "Rieter G 38 makine uzunluğu", description: "İğ sayısı · iğ aralığı · IMD · emiş konfigürasyonu", group: "Ring makinesi ve çekim" },
  { id: "balloon", title: "Balon geometrisi", description: "Geometrik ölçüler · referans hız", group: "Ring makinesi ve çekim" },
  { id: "roving-runtime", title: "Fitil bobini bitişi", description: "Bobin uzunluğu · tüketim · süre", group: "Fitil, üretim ve kops" },
  { id: "roving-calculations", title: "Fitil hesapları", description: "Numara · çekim · fitil üretimi", group: "Fitil, üretim ve kops" },
  { id: "target-production", title: "Hedef üretim planlama", description: "Teorik kapasite · senaryolar", group: "Fitil, üretim ve kops" },
  { id: "kops-center", title: "KOPS hesaplama merkezi", description: "Ağırlık · uzunluk · paket geometrisi", group: "Fitil, üretim ve kops" },
  { id: "half-cop-yield", title: "Yarım kops tamamlama", description: "Hedef net kops ağırlığı", group: "Fitil, üretim ve kops" },
  { id: "core-yarn-count", title: "Özlü iplik numarası ve bileşen analizi", description: "Nihai numara · kılıf · elastan çekimi · kütle dengesi", group: "Özel ring iplik ve ölçüm hesapları" },
  { id: "elastane", title: "Elastan / Lycra", description: "Özlü iplik bileşen hesabı", group: "Özel ring iplik ve ölçüm hesapları" },
  { id: "elastane-advanced", title: "Likra tüketim ve bobin", description: "Bobin · tüketim · kütle dengesi", group: "Özel ring iplik ve ölçüm hesapları" },
  { id: "quality", title: "İplik ölçüm göstergeleri", description: "Numara · büküm · CV% · kopuş oranı", group: "Özel ring iplik ve ölçüm hesapları" }
]);

export function renderPermanentModuleNavigation(nav) {
  if (!nav) throw new Error("RINGTEX ana menü alanı bulunamadı.");
  nav.replaceChildren();
  const home = document.createElement("button");
  home.type = "button";
  home.dataset.panel = "home";
  home.className = "active";
  home.setAttribute("aria-current", "page");
  home.textContent = "Hesaplama merkezi";
  nav.append(home);
  for (const module of PERMANENT_CALCULATION_MODULES) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.panel = module.id;
    button.textContent = module.title;
    nav.append(button);
  }
}
