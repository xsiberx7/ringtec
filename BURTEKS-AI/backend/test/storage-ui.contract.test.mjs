import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { bindStorageRetry, reportStorageError, setStorageStatus } from '../../../src/app/storage-ui.js';

function element() {
  return {
    textContent: '',
    hidden: false,
    disabled: false,
    dataset: {},
    attributes: {},
    listeners: {},
    setAttribute(name, value) { this.attributes[name] = value; },
    addEventListener(name, callback) { this.listeners[name] = callback; }
  };
}

test('storage status exposes accessible retry state for quota and access failures', () => {
  const status = element();
  const retry = element();
  const isRetryable = reportStorageError(
    status,
    retry,
    new Error('Teknik bilgi taslakları kaydedilemedi; önceki kayıt korunuyor. Quota exceeded'),
    'Kayıt başarısız.'
  );
  assert.equal(isRetryable, true);
  assert.equal(status.dataset.state, 'error');
  assert.equal(status.attributes.role, 'alert');
  assert.equal(status.attributes['aria-live'], 'assertive');
  assert.equal(retry.hidden, false);
  assert.match(status.textContent, /önceki kayıt korunuyor/i);
});

test('validation errors do not expose an irrelevant storage retry action', () => {
  const status = element();
  const retry = element();
  const isRetryable = reportStorageError(status, retry, new TypeError('Ders kimliği geçersiz.'), 'İşlem başarısız.');
  assert.equal(isRetryable, false);
  assert.equal(retry.hidden, true);
  assert.equal(status.dataset.state, 'ready');
});

test('successful storage state hides retry and restores polite status semantics', () => {
  const status = element();
  const retry = element();
  retry.hidden = false;
  setStorageStatus(status, retry, 'Yerel kayıtlar hazır.');
  assert.equal(retry.hidden, true);
  assert.equal(status.dataset.state, 'ready');
  assert.equal(status.attributes.role, 'status');
  assert.equal(status.attributes['aria-live'], 'polite');
});

test('retry action rerenders only after explicit user activation', () => {
  const retry = element();
  let attempts = 0;
  bindStorageRetry(retry, () => { attempts += 1; });
  assert.equal(attempts, 0);
  retry.listeners.click();
  assert.equal(attempts, 1);
  assert.equal(retry.disabled, true);
});

test('render failure fallback keeps the active route available inside catch', async () => {
  const mainSource = await readFile(new URL('../../../src/app/main.js', import.meta.url), 'utf8');
  assert.match(mainSource, /function render\(\) \{\s+let route = 'home';/);
  assert.match(mainSource, /route = normalizeRoute\(location\.hash/);
  assert.match(mainSource, /catch \(error\) \{[\s\S]*if \(route !== 'chat' && cleanupChatScreen\)/);
});

test('knowledge search storage failures reach the accessible retry status', async () => {
  const mainSource = await readFile(new URL('../../../src/app/main.js', import.meta.url), 'utf8');
  assert.match(mainSource, /searchResults\.textContent = error instanceof Error \? error\.message : 'Arama yapılamadı\.';\s+reportStorageError\(status, retryButton, error, 'Arama yapılamadı\.'\);/);
});
