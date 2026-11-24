import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const testFile = await readFile(new URL('../android/app/src/androidTest/java/com/burteks/ai/MainActivitySmokeTest.kt', import.meta.url), 'utf8');
const activity = await readFile(new URL('../android/app/src/main/java/com/burteks/ai/MainActivity.kt', import.meta.url), 'utf8');

test('Android app assets and DOM storage remain usable for offline cold start', () => {
  assert.match(activity, /settings\.domStorageEnabled\s*=\s*true/);
  assert.match(activity, /WebViewAssetLoader/);
  assert.match(activity, /webView\.loadUrl\("https:\/\/appassets\.androidplatform\.net\/assets\/www\/app\/index\.html"\)/);
  assert.match(testFile, /fun localLearningAndKnowledgeDataSurviveOfflineProcessRestart\(\)/);
});

test('offline process-restart instrumentation disables network and force-stops the app', () => {
  const start = testFile.indexOf('fun localLearningAndKnowledgeDataSurviveOfflineProcessRestart()');
  const end = testFile.indexOf('private fun evaluate(', start);
  assert.ok(start >= 0 && end > start, 'Offline process restart test body must exist');
  const body = testFile.slice(start, end);
  assert.match(body, /svc wifi disable; svc data disable/);
  assert.match(body, /am force-stop com\.burteks\.ai/);
  assert.match(body, /finally\s*\{[\s\S]*svc wifi enable; svc data enable/);
});

test('offline restart verifies both Academy progress and Technical Knowledge drafts', () => {
  const start = testFile.indexOf('fun localLearningAndKnowledgeDataSurviveOfflineProcessRestart()');
  const end = testFile.indexOf('private fun evaluate(', start);
  const body = testFile.slice(start, end);
  assert.match(body, /knowledgeRestored/);
  assert.match(body, /academyRestored/);
  assert.match(body, /evaluateAfterRouteChange\(restarted, "knowledge"/);
  assert.match(body, /evaluateAfterRouteChange\(restarted, "academy"/);
});
