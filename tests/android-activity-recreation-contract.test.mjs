import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const testFile = await readFile(new URL('../android/app/src/androidTest/java/com/burteks/ai/MainActivitySmokeTest.kt', import.meta.url), 'utf8');
const activity = await readFile(new URL('../android/app/src/main/java/com/burteks/ai/MainActivity.kt', import.meta.url), 'utf8');

test('Android Activity saves and restores WebView navigation state', () => {
  assert.match(activity, /override fun onSaveInstanceState\(outState: Bundle\)[\s\S]{0,180}webView\.saveState\(outState\)/);
  assert.match(activity, /webView\.restoreState\(savedInstanceState\)/);
  assert.match(testFile, /fun academyAndKnowledgeDataSurviveActivityRecreation\(\)/);
  assert.match(testFile, /scenario\.recreate\(\)/);
});

test('Activity recreation instrumentation checks both local learning and knowledge records', () => {
  const start = testFile.indexOf('fun academyAndKnowledgeDataSurviveActivityRecreation()');
  const end = testFile.indexOf('private fun evaluate(', start);
  assert.ok(start >= 0 && end > start, 'Activity recreation test body must exist');
  const body = testFile.slice(start, end);
  assert.match(body, /academyLessonId/);
  assert.match(body, /sourceId/);
  assert.match(body, /knowledgeRestored/);
  assert.match(body, /academyRestored/);
  assert.match(body, /reloadAndEvaluate\(scenario/);
});
