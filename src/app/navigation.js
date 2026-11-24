export const NAV_ITEMS = Object.freeze([
  { id: 'home', label: 'Ana Sayfa', icon: '⌂' },
  { id: 'calculations', label: 'Hesaplamalar', icon: '∑' },
  { id: 'academy', label: 'Akademi', icon: '▤' },
  { id: 'knowledge', label: 'Teknik Bilgi', icon: '◈' },
  { id: 'teacher', label: 'AI Öğretmen', icon: '✳' },
  { id: 'chat', label: 'Sohbet', icon: '◉' },
  { id: 'about', label: 'Hakkında', icon: 'ⓘ' }
]);

export function normalizeRoute(hash) {
  const candidate = String(hash ?? '').replace(/^#\/?/, '').split('?')[0].replace(/\/+$/, '').trim();
  return NAV_ITEMS.some((item) => item.id === candidate) ? candidate : 'home';
}

export function renderNavigation(activeRoute) {
  const normalizedActiveRoute = normalizeRoute(`#${String(activeRoute ?? '')}`);
  return NAV_ITEMS.map((item) => {
    const active = item.id === normalizedActiveRoute;
    return `
    <a class="nav-item ${active ? 'active' : ''}"
       href="#${item.id}" data-route="${item.id}" title="${item.label}" ${active ? 'aria-current="page"' : ''}>
      <span class="nav-icon" aria-hidden="true">${item.icon}</span>
      <span>${item.label}</span>
    </a>
  `;
  }).join('');
}
