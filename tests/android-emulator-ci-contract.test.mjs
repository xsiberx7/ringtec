import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const workflow = await readFile(new URL('../.github/workflows/android.yml', import.meta.url), 'utf8');

test('Android emulator CI allows slow cold boots and recovers an offline ADB transport', () => {
  assert.ok(workflow.includes('emulator-boot-timeout: 900'));
  assert.ok(workflow.includes('cores: 4'));
  assert.ok(workflow.includes('adb reconnect offline'));
  assert.ok(workflow.includes('timeout 1500s gradle -p android connectedDebugAndroidTest'));
});

test('Android CI failure diagnostics use valid shell grouping and target the emulator', () => {
  assert.ok(workflow.includes("find android/app/build -type f \\( -name '*.xml' -o -name '*.txt' \\)"));
  assert.ok(workflow.includes('adb -s emulator-5554 logcat -d -t 5000'));
  assert.ok(!workflow.includes("find android/app/build -type f \\\\( "));
});

test('APK asset verification uses a single-escaped service-worker path matcher', () => {
  const matcher = workflow.split('\n').find(line => line.includes('assets = re.findall'));
  assert.ok(matcher, 'APK asset matcher must be present');
  assert.ok(matcher.includes("\\./"), 'path matcher must escape the literal dot once');
  assert.ok(!matcher.includes("\\\\./"), 'path matcher must not escape the literal dot twice');
});

test('Android emulator runner script is POSIX sh compatible', () => {
  assert.ok(workflow.includes('            set -eu\\n'));
  assert.ok(!workflow.includes('            set -euo pipefail'));
  assert.ok(workflow.includes("timeout 300s sh -c 'until adb -s emulator-5554 get-state"));
});
