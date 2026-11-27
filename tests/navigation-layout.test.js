import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("three primary navigation tabs fit on a narrow phone without horizontal clipping", async () => {
  const css = await readFile(new URL("../src/styles.css", import.meta.url), "utf8");
  assert.match(css, /grid-template-columns:\s*repeat\(3,minmax\(0,1fr\)\)/);
  assert.match(css, /nav button\s*\{[^}]*white-space:\s*normal/s);
  assert.match(css, /nav button\s*\{[^}]*text-align:\s*center/s);
});
