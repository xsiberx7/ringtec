// Permanent, first-class RINGTEX calculation modules.
// "general" modules use explicit user inputs and do not require a selected machine.
// "machine" modules require a supported model and its verified configuration.
export const PERMANENT_CALCULATION_MODULES = Object.freeze([
  { id: "count", title: "Numara dönüşümü", description: "Ne · Nm · tex · dtex", group: "Temel iplik hesapları", mode: "general" },
  { id: "twist", title: "Büküm hesapları", description: "TPM · TPI · büküm katsayısı", group: "Temel iplik hesapları", mode: "general" },
  { id: "yarn-target", title: "Hedef iplik oluşturma", description: "Numara · çekim · teorik üretim", group: "Temel iplik hesapları", mode: "general" },
  { id: "draft", title: "Çekim ve silindirler", description: "Bölgesel çekim · çevresel hız · devir", group: "Çekim ve proses hesapları", mode: "general" },
  { id: "ring-process-engineering", title: "Ring iplik eğirme süreç mühendisliği", description: "İğ devri · büküm · çıkış hızı · üretim · tutarlılık", group: "Çekim ve proses hesapları", mode: "general" },
  { id: "ring-kinematics", title: "Bilezik ve iğ kinematiği", description: "Çevre · frekans · açısal hız", group: "Çekim ve proses hesapları", mode: "general" },
  { id: "g37-machine-length", title: "Rieter G 37 makine uzunluğu", description: "Standart / G 37 1200 · iğ sayısı · IMD · emiş konfigürasyonu", group: "Makineye özel hesaplamalar", mode: "machine" },
  { id: "g38-machine-length", title: "Rieter G 38 makine uzunluğu", description: "İğ sayısı · iğ aralığı · IMD · emiş konfigürasyonu", group: "Makineye özel hesaplamalar", mode: "machine" },
  { id: "k48-machine-length", title: "Rieter K 48 makine uzunluğu", description: "70/75 mm · iğ sayısı · 630/600 mm IMD · emiş", group: "Makineye özel hesaplamalar", mode: "machine" },
  { id: "k46-machine-reference", title: "Rieter K 46 teknik referansı", description: "Katalog verileri · donanım notları · kaynak doğrulama durumu", group: "Makineye özel hesaplamalar", mode: "machine" },
  { id: "rieter-field-reference", title: "Rieter saha makinesi referansı", description: "Fotoğraftaki değerler · düzenleme · hesap karşılaştırma", group: "Makineye özel hesaplamalar", mode: "general" },
  { id: "balloon", title: "Balon geometrisi", description: "Geometrik ölçüler · referans hız", group: "Çekim ve proses hesapları", mode: "general" },
  { id: "roving-runtime", title: "Fitil bobini bitişi", description: "Bobin uzunluğu · tüketim · süre", group: "Fitil, üretim ve kops", mode: "general" },
  { id: "roving-calculations", title: "Fitil hesapları", description: "Numara · çekim · fitil üretimi", group: "Fitil, üretim ve kops", mode: "general" },
  { id: "target-production", title: "Hedef üretim planlama", description: "Teorik kapasite · senaryolar", group: "Fitil, üretim ve kops", mode: "general" },
  { id: "time-loss", title: "Duruş süresi senaryosu", description: "Zaman kaybı dağılımı · kullanılabilir süre · teorik üretim farkı", group: "Üretim ve zaman analizi", mode: "general" },
  { id: "integrated-roving-cop-simulation", title: "Fitilden kops'a birleşik simülasyon", description: "Hazır fitil · elyaf karışımı · elastan senaryosu · nihai kg hedefi", group: "Fitil, üretim ve kops", mode: "general" },
  { id: "kops-center", title: "KOPS hesaplama merkezi", description: "Ağırlık · uzunluk · paket geometrisi", group: "Fitil, üretim ve kops", mode: "general" },
  { id: "half-cop-yield", title: "Yarım kops tamamlama", description: "Hedef net kops ağırlığı", group: "Fitil, üretim ve kops", mode: "general" },
  { id: "core-yarn-count", title: "Özlü iplik numarası ve bileşen analizi", description: "Nihai numara · kılıf · elastan çekimi · kütle dengesi", group: "Özel iplik hesapları", mode: "general" },
  { id: "elastane", title: "Elastan / Likra", description: "Özlü iplik bileşen hesabı", group: "Özel iplik hesapları", mode: "general" },
  { id: "elastane-advanced", title: "Likra tüketim ve bobin", description: "Bobin · tüketim · kütle dengesi", group: "Özel iplik hesapları", mode: "general" },
  { id: "quality", title: "İplik ölçüm göstergeleri", description: "Numara · büküm · CV% · kopuş oranı", group: "Ölçüm hesapları", mode: "general" }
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
    button.dataset.calculationMode = module.mode;
    button.textContent = module.title;
    nav.append(button);
  }
  const about = document.createElement("button");
  about.type = "button";
  about.dataset.panel = "about";
  about.textContent = "Hakkında";
  nav.append(about);
}
