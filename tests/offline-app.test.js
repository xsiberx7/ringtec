import test from "node:test";
import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";

test("offline app shell precaches every listed application resource", async () => {
  const source = await readFile(new URL("../service-worker.js", import.meta.url), "utf8");
  const match = source.match(/const APP_SHELL = (\\[[\\s\\S]*?\\]);/);
  assert.ok(match, "service worker must declare an app shell");
  const resources = JSON.parse(match[1]);
  assert.ok(resources.includes("./index.html"));
  assert.ok(resources.includes("./manifest.webmanifest"));
  assert.ok(resources.includes("./assets/ringtex-icon.svg"));
  for (const resource of resources) {
    const path = new URL(`../${resource.replace(/^\\.\\//, "")}`, import.meta.url);
    await access(path);
  }
});

test("offline install metadata describes the RINGTEX calculation application", async () => {
  const manifest = JSON.parse(await readFile(new URL("../manifest.webmanifest", import.meta.url), "utf8"));
  assert.equal(manifest.name, "RINGTEX - Ring İplik Hesaplama");
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.start_url, "./");
});
