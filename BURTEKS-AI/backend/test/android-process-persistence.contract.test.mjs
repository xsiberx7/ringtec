import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('Android CI orchestrates real app process-stop persistence verification', async () => {
  const workflow = await readFile(new URL('../../../.github/workflows/android.yml', import.meta.url), 'utf8');
  const packageJson = JSON.parse(await readFile(new URL('../../../package.json', import.meta.url), 'utf8'));
  const reportVerifier = await readFile(new URL('../../../scripts/verify-android-test-reports.py', import.meta.url), 'utf8');
  const instrumentation = await readFile(new URL('../../../android/app/src/androidTest/java/com/burteks/ai/WebViewProcessPersistenceTest.kt', import.meta.url), 'utf8');
  const screen = await readFile(new URL('../../../src/app/screens.js', import.meta.url), 'utf8');
  assert.ok(packageJson.scripts.test.includes('BURTEKS-AI/backend/test/android-process-persistence.contract.test.mjs'),
    'npm test must include the Stage 583 contract test');
  assert.ok(workflow.includes('python3 scripts/verify-android-test-reports.py'),
    'Android CI must execute the strict JUnit evidence verifier');
  for (const required of [
    'full-suite',
    'process-seed',
    'process-restart-verify',
    'seedRealAppLearningAndKnowledgeDataBeforeProcessStop',
    'academyProgressAndKnowledgeDraftSurviveActualAppProcessRestart',
    'failure',
    'error',
    'skipped',
    'sys.exit(1 if problems else 0)'
  ]) {
    assert.ok(reportVerifier.includes(required), 'JUnit verifier must enforce: ' + required);
  }

  const scriptStart = workflow.indexOf('script: |');
  const scriptEnd = workflow.indexOf('\n      - name: Android test raporlarını sakla', scriptStart);
  assert.ok(scriptStart >= 0 && scriptEnd > scriptStart, 'emulator runner must use a multi-step script');
  const script = workflow.slice(scriptStart, scriptEnd);

  assert.match(script, /notAnnotation=com\.burteks\.ai\.ProcessRestartScenario/);
  assert.match(script, /WebViewProcessPersistenceTest#seedRealAppLearningAndKnowledgeDataBeforeProcessStop/);
  assert.match(script, /adb shell am force-stop com\.burteks\.ai/);
  assert.match(script, /adb shell am start -W -n com\.burteks\.ai\/\.MainActivity/);
  assert.match(script, /WebViewProcessPersistenceTest#academyProgressAndKnowledgeDraftSurviveActualAppProcessRestart/);
  assert.match(script, /save_instrumentation_reports full-suite/);
  assert.match(script, /save_instrumentation_reports process-seed/);
  assert.match(script, /save_instrumentation_reports process-restart-verify/);

  const seed = script.indexOf('WebViewProcessPersistenceTest#seedRealAppLearningAndKnowledgeDataBeforeProcessStop');
  const stop = script.indexOf('adb shell am force-stop com.burteks.ai');
  const launch = script.indexOf('adb shell am start -W -n com.burteks.ai/.MainActivity');
  const verify = script.indexOf('WebViewProcessPersistenceTest#academyProgressAndKnowledgeDraftSurviveActualAppProcessRestart');
  assert.ok(seed < stop && stop < launch && launch < verify, 'the app must be force-stopped and cold-launched between seed and verification');

  assert.match(instrumentation, /@ProcessRestartScenario[\s\S]*?fun seedRealAppLearningAndKnowledgeDataBeforeProcessStop/);
  assert.match(instrumentation, /@ProcessRestartScenario[\s\S]*?fun academyProgressAndKnowledgeDraftSurviveActualAppProcessRestart/);
  assert.match(instrumentation, /@RunWith\(AndroidJUnit4::class\)\s*class WebViewProcessPersistenceTest/);
  assert.match(instrumentation, /location\.origin/);
  assert.match(instrumentation, /LESSON-FORMULA-01/);
  assert.match(instrumentation, /SRC-PROC-583/);
  assert.match(instrumentation, /WebStorage\.getInstance\(\)\.flush\(\)/);
  assert.match(instrumentation, /getDeclaredField\("webView"\)/);

  assert.match(screen, /name="sourceId"[^>]*required/);
  assert.match(screen, /name="title"[^>]*required/);
  assert.match(screen, /name="publisher"[^>]*required/);
  assert.match(instrumentation, /form\.elements\.namedItem\('sourceId'\)/);
  assert.match(instrumentation, /form\.elements\.namedItem\('publisher'\)/);
});
