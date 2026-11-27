import test from "node:test";
import assert from "node:assert/strict";
import { validateApkInspection } from "../scripts/verify-android-apk.mjs";

const requiredFiles = [
  "assets/public/index.html",
  "assets/capacitor.config.json"
];

test("APK inspection accepts a non-empty RINGTEX package with required offline web assets", () => {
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

test("APK inspection rejects missing Capacitor web entry or configuration", () => {
  const result = validateApkInspection({
    sizeBytes: 100,
    packageId: "com.ringtex.app",
    files: ["assets/public/index.html"]
  });
  assert.equal(result.valid, false);
  assert.deepEqual(result.errors, ["Required APK entry is missing: assets/capacitor.config.json."]);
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
