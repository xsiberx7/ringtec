import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../src/main.js", import.meta.url), "utf8");

test("roving runtime requires machine-specific spindle counts explicitly", () => {
  assert.match(source, /name="machineSpindleCount"[^>]*placeholder="Örn\. doğrulanmış iğ sayısı" required/);
  assert.match(source, /name="activeSpindleCount"[^>]*placeholder="Örn\. doğrulanmış iğ sayısı" required/);
  assert.doesNotMatch(source, /name="(?:machineSpindleCount|activeSpindleCount)"[^>]*value="\d+"/);
});
