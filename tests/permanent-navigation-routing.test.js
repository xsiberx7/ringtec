import test from "node:test";
import assert from "node:assert/strict";
import { access, readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { PERMANENT_CALCULATION_MODULES } from "../src/app/module-catalog.js";

test("every permanent calculation module has a directly wired application route", async () => {
  const source = await readFile(new URL("../src/main.js", import.meta.url), "utf8");
  const routeIds = new Set(
    [...source.matchAll(/b\.dataset\.panel\s*===\s*"([^"]+)"/g)].map(match => match[1])
  );
  const moduleIds = PERMANENT_CALCULATION_MODULES.map(module => module.id);

  assert.equal(new Set(moduleIds).size, moduleIds.length, "module catalog IDs must be unique");
  for (const id of moduleIds) {
    assert.ok(routeIds.has(id), `Permanent module "${id}" has no application route.`);
  }
  assert.match(source, /function openPanel\(name\).*activatePanel\(b\)/s);
});

test("navigation route IDs do not point to modules missing from the permanent catalog", async () => {
  const source = await readFile(new URL("../src/main.js", import.meta.url), "utf8");
  const routeIds = new Set(
    [...source.matchAll(/b\.dataset\.panel\s*===\s*"([^"]+)"/g)].map(match => match[1])
  );
  const moduleIds = new Set(PERMANENT_CALCULATION_MODULES.map(module => module.id));

  for (const id of routeIds) {
    if (id === "home") continue;
    assert.ok(moduleIds.has(id), `Route "${id}" is missing from the permanent module catalog.`);
  }
  assert.ok(source.includes('b.dataset.panel==="home"'), "home route must remain available");
});

async function collectJavaScriptFiles(directory) {
  const entries = await readdir(new URL(`../${directory}/`, import.meta.url), { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const relative = path.posix.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await collectJavaScriptFiles(relative));
    else if (entry.isFile() && /\.(?:js|mjs)$/.test(entry.name)) files.push(relative);
  }
  return files;
}

test("all relative JavaScript imports resolve to files present in the repository", async () => {
  const files = [...await collectJavaScriptFiles("src"), ...await collectJavaScriptFiles("scripts")];
  const missing = [];
  for (const file of files) {
    const source = await readFile(new URL(`../${file}`, import.meta.url), "utf8");
    const imports = [...source.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*)["'](\.{1,2}\/[^"']+)["']/g)];
    for (const match of imports) {
      try {
        await access(new URL(match[1], new URL(`../${file}`, import.meta.url)));
      } catch {
        missing.push(`${file} -> ${match[1]}`);
      }
    }
  }
  assert.deepEqual(missing, [], "Broken relative JavaScript imports:\n" + missing.join("\n"));
});
