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
  { id: "spindle-curve", title: "Kops sarım devir eğrisi", description: "Sarım yüksekliği · devir yüzdesi · manuel eğri", group: "Fitil, üretim ve kops", mode: "general" },
  { id: "g37-machine-length", title: "Rieter G 37 makine uzunluğu", description: "Standart / G 37 1200 · iğ sayısı · IMD · emiş konfigürasyonu", group: "Makineye özel hesaplamalar", mode: "machine" },
  { id: "g38-machine-length", title: "Rieter G 38 makine uzunluğu", description: "İğ sayısı · iğ aralığı · IMD · emiş konfigürasyonu", group: "Makineye özel hesaplamalar", mode: "machine" },
  { id: "k48-machine-length", title: "Rieter K 48 makine uzunluğu", description: "70/75 mm · iğ sayısı · 630/600 mm IMD · emiş", group: "Makineye özel hesaplamalar", mode: "machine" },
  { id: "k46-machine-reference", title: "Rieter K 46 teknik referansı", description: "Katalog verileri · donanım notları · kaynak doğrulama durumu", group: "Makineye özel hesaplamalar", mode: "machine" },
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
  const groups = [
    { title:"DEVİR VE ÜRETİM", icon:"◷", tone:"cyan", ids:["ring-process-engineering","ring-kinematics","spindle-curve","target-production","time-loss"] },
    { title:"İPLİK NUMARASI", icon:"№", tone:"blue", ids:["count","yarn-target"] },
    { title:"FİTİL VE ÇEKİM", icon:"⇄", tone:"green", ids:["draft","roving-calculations","roving-runtime","balloon"] },
    { title:"KOPS VE SARIM", icon:"▥", tone:"orange", ids:["kops-center","half-cop-yield","integrated-roving-cop-simulation"] },
    { title:"ELASTAN", icon:"∿", tone:"violet", ids:["elastane","elastane-advanced","core-yarn-count"] },
    { title:"BÜKÜM VE ÖLÇÜM", icon:"≋", tone:"indigo", ids:["twist","quality"] },
    { title:"MAKİNE BİLGİLERİ", icon:"⚙", tone:"blue", ids:["g37-machine-length","g38-machine-length","k48-machine-length","k46-machine-reference"] }
  ];
  const byId = new Map(PERMANENT_CALCULATION_MODULES.map(module=>[module.id,module]));
  nav.replaceChildren();
  const home=document.createElement("button");home.type="button";home.dataset.panel="home";home.className="menu-home";home.setAttribute("aria-current","page");home.textContent="ANA SAYFA";nav.append(home);
  for(const [index,group] of groups.entries()){
    const section=document.createElement("section");section.className="menu-category";
    const toggle=document.createElement("button");toggle.type="button";toggle.className="menu-category-toggle tone-"+group.tone;toggle.setAttribute("aria-expanded",String(index===0));
    toggle.innerHTML='<span class="menu-category-icon" aria-hidden="true">'+group.icon+'</span><span class="menu-category-title">'+group.title+'</span><span class="menu-category-chevron" aria-hidden="true">⌄</span>';
    const list=document.createElement("div");list.className="menu-submodules";list.hidden=index!==0;
    for(const id of group.ids){
      const module=byId.get(id);
      if(!module && id!=="spindle-curve")continue;
      const button=document.createElement("button");button.type="button";button.dataset.panel=id;
      if(module)button.dataset.calculationMode=module.mode;
      button.className="menu-submodule";
      button.textContent=module?module.title:"Kops sarım devir eğrisi";
      list.append(button);
    }
    toggle.addEventListener("click",()=>{const expanded=toggle.getAttribute("aria-expanded")!=="true";toggle.setAttribute("aria-expanded",String(expanded));list.hidden=!expanded;section.classList.toggle("expanded",expanded);});
    if(index===0)section.classList.add("expanded");section.append(toggle,list);nav.append(section);
  }
  const about=document.createElement("button");about.type="button";about.dataset.panel="about";about.className="menu-submodule menu-about";about.textContent="Hakkında";nav.append(about);
}
