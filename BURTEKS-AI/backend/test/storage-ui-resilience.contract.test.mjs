import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const mainUrl = new URL('../../../src/app/main.js', import.meta.url);

test('local storage failures are announced with text-only status and explicit retry controls', async () => {
  const source = await readFile(mainUrl, 'utf8');
  assert.match(source, /function showStorageStatus\(status, message, retryLabel, retryAction\)/);
  assert.match(source, /messageNode\.textContent = message/);
  assert.match(source, /retryButton\.addEventListener\('click', retryAction, \{ once: true \}\)/);
  assert.doesNotMatch(source, /status\.innerHTML\s*=/);
  assert.match(source, /Geçerli bir yedek dosyasından geri yükleyebilirsiniz/);
  assert.match(source, /'Tekrar oku',\s*retryAcademyProgress/);
  assert.match(source, /'Kayıtları tekrar oku',\s*renderKnowledgeLists/);
  assert.match(source, /'Aramayı tekrar dene',\s*renderKnowledgeSearch/);
});

test('unavailable local stores offer a route-level retry without claiming success', async () => {
  const source = await readFile(mainUrl, 'utf8');
  assert.match(source, /academyProgressStore = null;\s*render\(\);/);
  assert.match(source, /knowledgeStore = null;\s*render\(\);/);
  assert.match(source, /Bu cihazda yerel teknik bilgi deposuna erişilemiyor/);
  assert.match(source, /Bu cihazda yerel öğrenme ilerlemesi deposuna erişilemiyor/);
});
