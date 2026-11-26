import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { configureMainActivityManifest, verifyAndroidApplicationId } from "../scripts/android-project-config.js";

const manifest = `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
  <application>
    <activity android:name=".MainActivity" android:exported="true" android:launchMode="singleTask">
      <intent-filter>
        <action android:name="android.intent.action.MAIN" />
        <category android:name="android.intent.category.LAUNCHER" />
      </intent-filter>
    </activity>
  </application>
</manifest>`;

test("Android launcher activity receives adjustResize for keyboard insets", () => {
  const configured = configureMainActivityManifest(manifest);
  assert.match(configured, /android:windowSoftInputMode="adjustResize"/);
  assert.match(configured, /android:name=".MainActivity"/);
});

test("Android manifest configuration is idempotent", () => {
  const once = configureMainActivityManifest(manifest);
  const twice = configureMainActivityManifest(once);
  assert.equal(twice, once);
  assert.equal((twice.match(/windowSoftInputMode/g) ?? []).length, 1);
});

test("Android manifest refuses ambiguous or invalid launcher activities", () => {
  assert.throws(() => configureMainActivityManifest(manifest.replace('android:exported="true"', 'android:exported="false"')), /export/);
  assert.throws(() => configureMainActivityManifest(manifest.replace("android.intent.category.LAUNCHER", "android.intent.category.DEFAULT")), /başlatıcı/);
  assert.throws(() => configureMainActivityManifest(manifest + manifest), /Tek bir/);
});

test("Android Gradle application ID must match Capacitor identity", () => {
  assert.equal(verifyAndroidApplicationId('defaultConfig { applicationId "com.ringtex.app" }', "com.ringtex.app"), true);
  assert.throws(() => verifyAndroidApplicationId('defaultConfig { applicationId "com.other.app" }', "com.ringtex.app"), /uyuşmuyor/);
});

test("Capacitor dependencies and SystemBars safe-area configuration are pinned and explicit", async () => {
  const pkg = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));
  const config = JSON.parse(await readFile(new URL("../capacitor.config.json", import.meta.url), "utf8"));
  assert.equal(pkg.dependencies["@capacitor/android"], "8.6.2");
  assert.equal(pkg.dependencies["@capacitor/core"], "8.6.2");
  assert.equal(pkg.devDependencies["@capacitor/cli"], "8.6.2");
  assert.equal(config.plugins.SystemBars.insetsHandling, "native");
  assert.equal(config.plugins.SystemBars.initialViewportFitValueHint, "cover");
});
