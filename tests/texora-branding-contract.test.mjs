import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const [readme, packageJson, gradleSettings, appGradle, strings] = await Promise.all([
  readFile(new URL('README.md', root), 'utf8'),
  readFile(new URL('package.json', root), 'utf8'),
  readFile(new URL('android/settings.gradle.kts', root), 'utf8'),
  readFile(new URL('android/app/build.gradle.kts', root), 'utf8'),
  readFile(new URL('android/app/src/main/res/values/strings.xml', root), 'utf8')
]);

test('TEXORA AI product branding is consistent across app and project metadata', () => {
  assert.match(readme, /^# TEXORA AI/m);
  assert.match(readme, /TEXORA AI is an Android-oriented/);
  assert.match(packageJson, /"name":\s*"texora-ai"/);
  assert.match(gradleSettings, /rootProject\\.name\\s*=\\s*"TEXORA AI"/);
  assert.match(strings, /<string name="app_name">TEXORA AI<\\/string>/);
});

test('README Android version metadata matches the Gradle application configuration', () => {
  const versionCode = appGradle.match(/versionCode\\s*=\\s*(\\d+)/)?.[1];
  const versionName = appGradle.match(/versionName\\s*=\\s*"([^"]+)"/)?.[1];
  assert.ok(versionCode && versionName, 'Gradle version metadata must be present');
  assert.match(readme, new RegExp('Android versionCode: \\\\*\\\\*' + versionCode + '\\\\*\\\\*'));
  assert.match(readme, new RegExp('Development version: \\\\*\\\\*' + versionName.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\\\$&') + '\\\\*\\\\*'));
});

test('Android technical application identity remains stable for upgrade compatibility', () => {
  assert.match(appGradle, /namespace\\s*=\\s*"com\\.burteks\\.ai"/);
  assert.match(appGradle, /applicationId\\s*=\\s*"com\\.burteks\\.ai"/);
});
