import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("standalone dynamic spindle profile controls and summary are removed from screens", async () => {
  for (const path of ["../src/main.js", "../src/ui/roving-runtime-form.js"]) {
    const source = await readFile(new URL(path, import.meta.url), "utf8");
    assert.doesNotMatch(source, /spindleSpeedProfileFields|renderSpindleSpeedProfileSummary|calculateSpindleSpeedProfile/);
  }
});
