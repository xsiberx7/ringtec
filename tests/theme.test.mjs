import test from 'node:test';
import assert from 'node:assert/strict';
import { applyTheme, normalizeTheme, readThemePreference, THEME_STORAGE_KEY } from '../src/app/theme.js';

function createDocument() {
  const attributes = {};
  const toggle = { textContent: '', setAttribute(name, value) { attributes[name] = value; } };
  const meta = { setAttribute(name, value) { attributes['meta:' + name] = value; } };
  return {
    documentElement: { dataset: {} },
    querySelector(selector) {
      if (selector === '#theme-toggle') return toggle;
      if (selector === 'meta[name="theme-color"]') return meta;
      return null;
    },
    attributes,
    toggle
  };
}

test('theme preference accepts only supported themes', () => {
  assert.equal(normalizeTheme('dark'), 'dark');
  assert.equal(normalizeTheme('light'), 'light');
  assert.equal(normalizeTheme('system'), null);
});

test('theme preference reads saved value and tolerates unavailable storage', () => {
  assert.equal(readThemePreference({ getItem: (key) => key === THEME_STORAGE_KEY ? 'light' : null }), 'light');
  assert.equal(readThemePreference({ getItem() { throw new Error('blocked'); } }), null);
  assert.equal(readThemePreference(null), null);
});

test('applyTheme updates document, browser chrome, toggle and preference', () => {
  const documentRef = createDocument();
  const saved = {};
  const storage = { setItem(key, value) { saved[key] = value; } };
  assert.equal(applyTheme('light', documentRef, storage), 'light');
  assert.equal(documentRef.documentElement.dataset.theme, 'light');
  assert.equal(documentRef.attributes['meta:content'], '#f4f7fb');
  assert.equal(documentRef.toggle.textContent, '☾');
  assert.equal(documentRef.attributes['aria-label'], 'Koyu temaya geç');
  assert.equal(documentRef.attributes['aria-pressed'], 'false');
  assert.equal(saved[THEME_STORAGE_KEY], 'light');
  assert.equal(applyTheme('invalid', documentRef, storage), 'dark');
  assert.equal(documentRef.documentElement.dataset.theme, 'dark');
  assert.equal(documentRef.attributes['aria-pressed'], 'true');
});

test('theme remains usable when storage write fails', () => {
  const documentRef = createDocument();
  assert.equal(applyTheme('light', documentRef, { setItem() { throw new Error('blocked'); } }), 'light');
  assert.equal(documentRef.documentElement.dataset.theme, 'light');
});
