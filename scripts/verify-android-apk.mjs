import { access, stat } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { join } from "node:path";

const REQUIRED_WEB_ASSETS = Object.freeze([
  "assets/public/index.html",
  "assets/public/manifest.webmanifest",
  "assets/public/service-worker.js",
  "assets/public/src/main.js",
  "assets/public/src/styles.css",
  "assets/capacitor.config.json"
]);

export function validateApkInspection({ sizeBytes, packageId, files, expectedPackageId = "com.ringtex.app" }) {
  const errors = [];
  if (!Number.isSafeInteger(sizeBytes) || sizeBytes <= 0) errors.push("APK is missing or empty.");
  if (packageId !== expectedPackageId) errors.push(`Unexpected Android application ID: ${packageId || "missing"}.`);
  const entries = new Set(Array.isArray(files) ? files : []);
  for (const required of REQUIRED_WEB_ASSETS) {
    if (!entries.has(required)) errors.push(`Required APK entry is missing: ${required}.`);
  }
  return Object.freeze({ valid: errors.length === 0, errors: Object.freeze(errors) });
}

function run(command, args) {
  const result = spawnSync(command, args, { encoding: "utf8" });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(result.stderr || `${command} exited with ${result.status}`);
  return result.stdout;
}

async function main() {
  const apk = process.argv[2] || "android/app/build/outputs/apk/debug/app-debug.apk";
  const sdk = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT;
  if (!sdk) throw new Error("ANDROID_HOME or ANDROID_SDK_ROOT is required for APK verification.");
  const aapt = join(sdk, "build-tools", "36.0.0", process.platform === "win32" ? "aapt.exe" : "aapt");
  await access(aapt);
  const metadata = await stat(apk);
  const badging = run(aapt, ["dump", "badging", apk]);
  const packageId = badging.match(/^package: name='([^']+)'/m)?.[1] ?? null;
  const files = run("unzip", ["-Z1", apk]).split(/\r?\n/).filter(Boolean);
  const result = validateApkInspection({ sizeBytes: metadata.size, packageId, files });
  if (!result.valid) {
    for (const error of result.errors) console.error(error);
    process.exitCode = 1;
    return;
  }
  console.log(`APK content verification passed: ${metadata.size} bytes, package ${packageId}, all required offline web assets present.`);
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  main().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
