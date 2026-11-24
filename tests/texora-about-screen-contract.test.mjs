import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const [navigation, screens, html, configuration] = await Promise.all([
  readFile(new URL('src/app/navigation.js', root), 'utf8'),
  readFile(new URL('src/app/screens.js', root), 'utf8'),
  readFile(new URL('src/app/index.html', root), 'utf8'),
  readFile(new URL('src/app/configuration.js', root), 'utf8')
]);

test('TEXORA AI About screen is reachable without expanding the bottom navigation', () => {
  assert.ok(navigation.includes("candidate === 'about'"));
  assert.ok(html.includes('href="#about"'));
  assert.equal((navigation.match(/id: '/g) || []).length, 6);
  assert.ok(screens.includes("case 'about': return renderAbout();"));
});

test('About screen displays the canonical product, live app version and developer attribution', () => {
  assert.ok(screens.includes("import { APP_CONFIG } from './configuration.js'"));
  assert.ok(screens.includes('Sürüm v${APP_CONFIG.version}'));
  assert.ok(screens.includes('TEXORA AI'));
  assert.ok(screens.includes('Geliştirici: Abdurrahman Çiftçi'));
  assert.ok(screens.includes('© 2026 Abdurrahman Çiftçi. Tüm hakları saklıdır.'));
  assert.ok(configuration.includes("version: '0.3.78-dev'"));
});

test('About screen states the educational scope and excludes live factory recordkeeping', () => {
  assert.ok(screens.includes('eğitim amaçlı örnekler ve teorik simülasyonlar'));
  assert.ok(screens.includes('canlı fabrika operasyonlarını yönetmez'));
  assert.ok(screens.includes('gerçek stok, sipariş, üretim, kalite, bakım veya personel kaydı tutmaz'));
});
