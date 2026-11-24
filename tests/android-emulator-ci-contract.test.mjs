import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const workflow = await readFile(new URL('../.github/workflows/android.yml', import.meta.url), 'utf8');
const encodedEmulatorScript = workflow.match(/script: \|\n\s+printf '%s' '([A-Za-z0-9+/=]+)' \| base64 --decode \| bash -euo pipefail/)?.[1];
assert.ok(encodedEmulatorScript, 'emulator script must be passed as one encoded Bash payload');
const emulatorScript = Buffer.from(encodedEmulatorScript, 'base64').toString('utf8');

test('Android emulator CI allows slow cold boots and recovers an offline ADB transport', () => {
  assert.ok(workflow.includes('emulator-boot-timeout: 900'));
  assert.ok(workflow.includes('cores: 4'));
  assert.ok(emulatorScript.includes('adb reconnect offline'));
  assert.ok(emulatorScript.includes('timeout 1500s gradle -p android connectedDebugAndroidTest'));
});

test('Android CI captures emulator diagnostics before teardown and uploads the report bundle', () => {
  assert.ok(emulatorScript.includes('diagnostics_dir="$RUNNER_TEMP/texora-android-emulator-diagnostics"'));
  assert.ok(emulatorScript.includes('trap collect_emulator_diagnostics EXIT'));
  assert.ok(emulatorScript.includes('adb -s emulator-5554 logcat -b all -d -t 10000'));
  assert.ok(emulatorScript.includes('adb -s emulator-5554 bugreport'));
  assert.ok(workflow.includes("uses: actions/upload-artifact@v4"));
  assert.ok(workflow.includes('retention-days: 7'));
  assert.ok(emulatorScript.includes("-name '*.xml' -o -name '*.log' -o -name '*.txt' -o -name '*.textproto'"));
});

test('APK asset verification uses a single-escaped service-worker path matcher', () => {
  const matcher = workflow.split('\n').find(line => line.includes('assets = re.findall'));
  assert.ok(matcher, 'APK asset matcher must be present');
  assert.ok(matcher.includes("\\./"), 'path matcher must escape the literal dot once');
  assert.ok(!matcher.includes("\\\\./"), 'path matcher must not escape the literal dot twice');
});

test('Android emulator runner sends its complete script to one Bash process', () => {
  assert.match(
    workflow,
    /script: \|\n\s+printf '%s' '[A-Za-z0-9+/=]+' \| base64 --decode \| bash -euo pipefail/
  );
  assert.ok(!workflow.includes("bash -euo pipefail <<'TEXORA_BASH'"));
});
