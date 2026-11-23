export const THEME_STORAGE_KEY = 'texora-ai-theme';

export function normalizeTheme(value) {
  return value === 'light' || value === 'dark' ? value : null;
}

export function readThemePreference(storage) {
  if (!storage || typeof storage.getItem !== 'function') return null;
  try {
    return normalizeTheme(storage.getItem(THEME_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function applyTheme(value, documentRef, storage) {
  const theme = normalizeTheme(value) || 'dark';
  const root = documentRef?.documentElement;
  if (!root) return theme;

  root.dataset.theme = theme;
  const themeColor = documentRef.querySelector?.('meta[name="theme-color"]');
  themeColor?.setAttribute?.('content', theme === 'dark' ? '#071521' : '#f4f7fb');

  const toggle = documentRef.querySelector?.('#theme-toggle');
  if (toggle) {
    const label = theme === 'dark' ? 'Açık temaya geç' : 'Koyu temaya geç';
    toggle.textContent = theme === 'dark' ? '☼' : '☾';
    toggle.setAttribute?.('aria-label', label);
    toggle.setAttribute?.('title', label);
    toggle.setAttribute?.('aria-pressed', String(theme === 'dark'));
  }

  try {
    storage?.setItem?.(THEME_STORAGE_KEY, theme);
  } catch {
    // Theme remains active for this session when storage is unavailable.
  }
  return theme;
}
