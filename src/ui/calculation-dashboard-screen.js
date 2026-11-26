const GROUPS = [
  { title: "Temel iplik hesapları", items: [
    ["count", "Numara dönüşümü", "Ne · Nm · tex · dtex"],
    ["twist", "Büküm hesapları", "TPM · TPI · büküm katsayısı"],
    ["yarn-target", "Hedef iplik planlama", "Numara · çekim · teorik üretim"]
  ]},
  { title: "Ring makinesi ve çekim", items: [
    ["draft", "Çekim ve silindirler", "Bölgesel çekim · çevresel hız · devir"],
    ["ring-kinematics", "Bilezik ve iğ kinematiği", "Çevre · frekans · açısal hız"],
    ["balloon", "Balon geometrisi", "Geometrik ölçüler · referans hız"]
  ]},
  { title: "Fitil, üretim ve kops", items: [
    ["roving-runtime", "Fitil bobini bitişi", "Bobin uzunluğu · tüketim · süre"],
    ["roving-calculations", "Fitil hesapları", "Numara · çekim · fitil üretimi"],
    ["target-production", "Üretim hesapları", "Teorik kapasite · senaryolar"],
    ["kops-center", "KOPS hesaplama merkezi", "Ağırlık · uzunluk · paket geometrisi"],
    ["half-cop-yield", "Yarım kops tamamlama", "Hedef net kops ağırlığı"],
    ["target-production", "Hedef üretim planlama", "Hedef kg · takım · süre"]
  ]},
  { title: "Özel ring iplik ve ölçüm hesapları", items: [
    ["elastane", "Elastan / Lycra", "Özlü iplik bileşen hesabı"],
    ["elastane-advanced", "Likra tüketim ve bobin", "Bobin · tüketim · kütle dengesi"],
    ["quality", "İplik ölçüm göstergeleri", "Numara · büküm · CV% · kopuş oranı"]
  ]}
];

export function renderCalculationDashboardScreen(app, openPanel) {
  app.innerHTML = `
    <section class="panel calculation-dashboard">
      <div class="panel-heading"><div><p class="eyebrow">RINGTEX · RIETER RING</p><h2>Hesaplama merkezi</h2></div><span class="pill">Çevrimdışı kullanım</span></div>
      <p class="intro">Ring iplik makinesi ve ring iplik hesaplamalarına ait araçları seçin. Bütün sayısal sonuçlar yerel hesaplama motorunda üretilir.</p>
      <div class="dashboard-groups">${GROUPS.map(group => `
        <section class="dashboard-group"><h3>${group.title}</h3><div class="dashboard-grid">${group.items.map(([id, title, description]) => `
          <button class="dashboard-card" type="button" data-open-panel="${id}">
            <strong>${title}</strong><span>${description}</span><span class="dashboard-open">Hesaplamayı aç →</span>
          </button>`).join("")}</div></section>`).join("")}</div>
      <p class="disclaimer">Sonuçlar girilen değerlere ve ekranda belirtilen varsayımlara bağlıdır. Makineye özgü teknik değerler kullanıcı tarafından sağlanmalı veya doğrulanmış kaynakla tanımlanmalıdır.</p>
    </section>`;
  app.querySelectorAll("[data-open-panel]").forEach(button => button.addEventListener("click", () => openPanel(button.dataset.openPanel)));
}
