import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("dashboard routes activate panels directly instead of clicking hidden navigation controls", async () => {
  const source = await readFile(new URL("../src/main.js", import.meta.url), "utf8");
  assert.match(source, /function activatePanel\(b\)/);
  assert.match(source, /function openPanel\(name\).*activatePanel\(b\)/);
  assert.match(source, /addEventListener\("click",\(\)=>activatePanel\(b\)\)/);
  assert.doesNotMatch(source, /if\(b\)b\.click\(\)/);
});
