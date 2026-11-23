import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('Android CI orchestrates real app process-stop persistence verification with Bash', async () => {
  const workflow = await readFile(new URL('../../../.github/workflows/android.yml', import.meta.url), 'utf8');
  const packageJson = JSON.parse(await readFile(new URL('../../../package.json', import.meta.url), 'utf8'));
  const reportVerifier = await readFile(new URL('../../../scripts/verify-android-test-reports.py', import.meta.url), 'utf8');
  const runnerScript = await readFile(new URL('../../../scripts/run-android-process-persistence.sh', import.meta.url), 'utf8');
  const instrumentation = await readFile(new URL('../../../android/app/src/androidTest/java/com/burteks/ai/WebViewProcessPersistenceTest.kt', import.meta.url), 'utf8');
  const screen = await readFile(new URL('../../../src/app/screens.js', import.meta.url), 'utf8');

  assert.ok(packageJson.scripts.test.includes('BURTEKS-AI/backend/test/android-process-persistence.contract.test.mjs'),
    'npm test must include the Stage 583 contract test');
  assert.ok(workflow.includes('python3 scripts/verify-android-test-reports.py'),
    'Android CI must execute the strict JUnit evidence verifier');
  assert.ok(workflow.includes('script: bash scripts/run-android-process-persistence.sh'),
    'emulator runner must explicitly invoke the orchestration script with Bash');
  assert.ok(runnerScript.startsWith('#!/usr/bin/env bash'),
    'orchestration script must declare Bash');
  assert.ok(runnerScript.includes('set -euo pipefail'),
    'Bash orchestration must fail fast');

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

  assert.match(runnerScript, /notAnnotation=com\\.burteks\\.ai\\.ProcessRestartScenario/);
  assert.match(runnerScript, /WebViewProcessPersistenceTest#seedRealAppLearningAndKnowledgeDataBeforeProcessStop/);
  assert.match(runnerScript, /adb shell am force-stop com\\.burteks\\.ai/);
  assert.match(runnerScript, /adb shell am start -W -n com\\.burteks\\.ai\\/\\.MainActivity/);
  assert.match(runnerScript, /WebViewProcessPersistenceTest#academyProgressAndKnowledgeDraftSurviveActualAppProcessRestart/);
  assert.match(runnerScript, /save_instrumentation_reports full-suite/);
  assert.match(runnerScript, /save_instrumentation_reports process-seed/);
  assert.match(runnerScript, /save_instrumentation_reports process-restart-verify/);
  assert.match(runnerScript, /mapfile|reports=\\(\\)/);
  assert.doesNotMatch(runnerScript, /#!/usr/bin/env sh/);

  const seed = runnerScript.indexOf('WebViewProcessPersistenceTest#seedRealAppLearningAndKnowledgeDataBeforeProcessStop');
  const stop = runnerScript.indexOf('adb shell am force-stop com.burteks.ai');
  const launch = runnerScript.indexOf('adb shell am start -W -n com.burteks.ai/.MainActivity');
  const verify = runnerScript.indexOf('WebViewProcessPersistenceTest#academyProgressAndKnowledgeDraftSurviveActualAppProcessRestart');
  assert.ok(seed < stop && stop < launch && launch < verify, 'the app must be force-stopped and cold-launched between seed and verification');

  assert.match(instrumentation, /@ProcessRestartScenario[\\s\\S]*?fun seedRealAppLearningAndKnowledgeDataBeforeProcessStop/);
  assert.match(instrumentation, /@ProcessRestartScenario[\\s\\S]*?fun academyProgressAndKnowledgeDraftSurviveActualAppProcessRestart/);
  assert.match(instrumentation, /@RunWith\\(AndroidJUnit4::class\\)\\s*class WebViewProcessPersistenceTest/);
  assert.match(instrumentation, /location\\.origin/);
  assert.match(instrumentation, /LESSON-FORMULA-01/);
  assert.match(instrumentation, /SRC-PROC-583/);
  assert.match(instrumentation, /WebStorage\\.getInstance\\(\\)\\.flush\\(\\)/);
  assert.match(instrumentation, /getDeclaredField\\("webView"\\)/);

  assert.match(screen, /name="sourceId"[^>]*required/);
  assert.match(screen, /name="title"[^>]*required/);
  assert.match(screen, /name="publisher"[^>]*required/);
  assert.match(instrumentation, /form\\.elements\\.namedItem\\('sourceId'\\)/);
  assert.match(instrumentation, /form\\.elements\\.namedItem\\('publisher'\\)/);
});
