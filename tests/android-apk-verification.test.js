import test from "node:test";
import assert from "node:assert/strict";
import { validateApkInspection } from "../scripts/verify-android-apk.mjs";

const requiredFiles = [
  "assets/public/index.html",
  "assets/public/manifest.webmanifest",
  "assets/public/service-worker.js",
  "assets/public/src/main.js",
  "assets/public/src/styles.css",
  "assets/capacitor.config.json"
];

test("APK inspection accepts a non-empty RINGTEX package with all required offline web assets", () => {
  const result = validateApkInspection({
    sizeBytes: 1_500_000,
    packageId: "com.ringtex.app",
    files: requiredFiles
  });
  assert.equal(result.valid, true);
  assert.deepEqual(result.errors, []);
  assert.equal(Object.isFrozen(result), true);
});

test("APK inspection rejects missing package identity and empty APK", () => {
  const result = validateApkInspection({
    sizeBytes: 0,
    packageId: null,
    files: requiredFiles
  });
  assert.equal(result.valid, false);
  assert.match(result.errors.join(" "), /missing or empty/);
  assert.match(result.errors.join(" "), /application ID/);
});

test("APK inspection rejects each missing offline application entry point", () => {
  for (const missing of requiredFiles) {
    const result = validateApkInspection({
      sizeBytes: 100,
      packageId: "com.ringtex.app",
      files: requiredFiles.filter(file => file !== missing)
    });
    assert.equal(result.valid, false, `Expected missing asset to be rejected: ${missing}`);
    assert.deepEqual(result.errors, [`Required APK entry is missing: ${missing}.`]);
  }
});

test("APK inspection rejects an unexpected application ID", () => {
  const result = validateApkInspection({
    sizeBytes: 100,
    packageId: "com.example.app",
    files: requiredFiles
  });
  assert.equal(result.valid, false);
  assert.match(result.errors[0], /Unexpected Android application ID/);
});

test("APK inspection rejects an invalid files inventory without throwing", () => {
  const result = validateApkInspection({
    sizeBytes: 100,
    packageId: "com.ringtex.app",
    files: null
  });
  assert.equal(result.valid, false);
  assert.equal(result.errors.length, requiredFiles.length);
});
