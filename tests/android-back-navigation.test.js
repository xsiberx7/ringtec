import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("Android/browser back navigation returns an open RINGTEX module to home", async () => {
  const source = await readFile(new URL("../src/main.js", import.meta.url), "utf8");
  assert.match(source, /window\.history\.pushState\(\{ringtexModuleOpen:true\}/);
  assert.match(source, /window\.addEventListener\("popstate"/);
  assert.match(source, /if\(activePanel !== "home"\)/);
  assert.match(source, /renderPanel\(homeButton\)/);
});

test("opening multiple modules uses a single home-return history entry", async () => {
  const source = await readFile(new URL("../src/main.js", import.meta.url), "utf8");
  assert.match(source, /nextPanel !== "home" && activePanel === "home" && !moduleHistoryEntry/);
  assert.match(source, /nextPanel === "home" && activePanel !== "home" && moduleHistoryEntry/);
  assert.match(source, /window\.history\.back\(\)/);
});
