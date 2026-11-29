const DEVELOPER_NAME = "Abdurrahman Çiftçi";

export function renderAboutScreen(root) {
  if (!root) throw new Error("RINGTEX ekran alanı bulunamadı.");
  root.innerHTML = `
    <section class="panel about-screen" aria-labelledby="about-title">
      <div class="about-hero">
        <div class="about-emblem" aria-hidden="true">
          <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="32" cy="32" r="23" stroke="#5BE1E8" stroke-width="3.5"/>
            <circle cx="32" cy="32" r="13" stroke="#D9FBFF" stroke-width="3"/>
            <path d="M11 42 23 22l9 15 9-15 12 20" stroke="#49C6F2" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
        <p class="about-brand" id="about-title">RINGTEX</p>
        <p class="about-tagline">Çevrimdışı tekstil hesaplama aracı</p>
      </div>
      <section class="about-developer" aria-label="Geliştirici bilgisi">
        <p class="about-label">GELİŞTİRİCİ</p>
        <h2 class="about-name">${DEVELOPER_NAME}</h2>
        <p class="about-copyright">© 2026 ${DEVELOPER_NAME}</p>
      </section>
      <p class="about-note">İnternet bağlantısı gerektirmeyen teknik hesaplamalar</p>
    </section>
    <button class="about-back" type="button" data-about-home>Ana sayfaya dön</button>
  `;
  root.querySelector("[data-about-home]")?.addEventListener("click", () => {
    document.querySelector('nav [data-panel="home"]')?.click();
  });
}
