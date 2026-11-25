import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("PWA manifest declares a Turkish standalone app shell", async () => {
  const manifest = JSON.parse(await readFile(new URL("../manifest.webmanifest", import.meta.url), "utf8"));
  assert.equal(manifest.lang, "tr-TR");
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.start_url, "./");
  assert.ok(manifest.icons.some(icon => icon.src === "assets/ringtex-icon.svg"));
});

test("service worker precaches all runtime modules used by the app", async () => {
  const worker = await readFile(new URL("../service-worker.js", import.meta.url), "utf8");
  for (const path of [
    "./index.html", "./src/main.js", "./src/styles.css",
    "./src/core/skill-calculations.js", "./src/core/calculations.js",
    "./src/core/formula-catalog.js", "./src/core/technical-sources.js",
    "./src/core/technical-knowledge.js", "./src/core/technical-teacher.js"
  ]) {
    assert.ok(worker.includes(path), `Missing offline app-shell path: ${path}`);
  }
  assert.match(worker, /request\.mode === "navigate"/);
  assert.match(worker, /caches\.match/);
});

test("PWA registration is guarded for browser support and non-file origins", async () => {
  const main = await readFile(new URL("../src/main.js", import.meta.url), "utf8");
  assert.match(main, /"serviceWorker" in navigator/);
  assert.match(main, /location\.protocol !== "file:"/);
});
