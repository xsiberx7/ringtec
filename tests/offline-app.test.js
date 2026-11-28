import test from "node:test";
import assert from "node:assert/strict";
import { access, readFile, readdir } from "node:fs/promises";
import { join } from "node:path";

async function filesUnder(directory) {
  const entries = await readdir(new URL(`../${directory}/`, import.meta.url), { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const relative = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await filesUnder(relative));
    else if (entry.isFile()) files.push(relative);
  }
  return files;
}

test("offline app shell precaches every shipped source and asset file", async () => {
  const source = await readFile(new URL("../service-worker.js", import.meta.url), "utf8");
  const start = source.indexOf("const APP_SHELL = ") + "const APP_SHELL = ".length;
  const marker = source.indexOf("self.addEventListener", start);
  const end = source.lastIndexOf(";", marker);
  assert.ok(start > 0 && end > start, "service worker must declare a JSON app shell");
  const resources = JSON.parse(source.slice(start, end));
  assert.ok(resources.includes("./index.html"));
  const cacheName = source.match(/const CACHE_NAME = "([^"]+)";/)?.[1];
  assert.match(cacheName ?? "", new RegExp("^ringtex-offline-v[0-9]+$"));
  assert.ok(resources.includes("./manifest.webmanifest"));
  assert.ok(resources.includes("./assets/ringtex-icon.svg"));
  for (const resource of resources) {
    const relative = resource.startsWith("./") ? resource.slice(2) : resource;
    await access(new URL(`../${relative}`, import.meta.url));
  }
  for (const directory of ["src", "assets"]) {
    for (const file of await filesUnder(directory)) assert.ok(resources.includes(`./${file}`), `offline shell missing ${file}`);
  }
});

test("offline install metadata describes the RINGTEX calculation application", async () => {
  const manifest = JSON.parse(await readFile(new URL("../manifest.webmanifest", import.meta.url), "utf8"));
  assert.equal(manifest.name, "RINGTEX - Ring İplik Hesaplama");
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.start_url, "./");
});


test("service worker cache version advances when shipped app-shell resources change", async () => {
  const source = await readFile(new URL("../service-worker.js", import.meta.url), "utf8");
  assert.ok(Number(source.match(/const CACHE_NAME = "ringtex-offline-v(\d+)"/)?.[1])>=22);
});