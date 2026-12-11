import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("application document declares Turkish as its interface language", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  assert.match(html, /<html lang="tr">/);
});

test("remaining Rieter machine reference screens do not assume machine inputs", async () => {
  for (const path of ["../src/ui/g37-machine-length-screen.js","../src/ui/g38-machine-length-screen.js","../src/ui/k48-machine-length-screen.js"]) {
    const source = await readFile(new URL(path, import.meta.url), "utf8");
    assert.doesNotMatch(source, /name="(?:spindleCount|spindleGaugeMm)"[^>]*(?:value="\d+"|selected)/, path);
    assert.doesNotMatch(source, /(?:spindleCount|spindleGaugeMm)[^>]*(?:readonly|disabled)/i, path);
  }
});

test("the five removed calculation groups are not routed or precached", async () => {
  const main = await readFile(new URL("../src/main.js", import.meta.url), "utf8");
  const sw = await readFile(new URL("../service-worker.js", import.meta.url), "utf8");
  for (const name of ["roving-runtime","roving-calculations","draft","twist","count","quality","ring-kinematics","balloon","kops-center","half-cop-yield","integrated-roving-cop-simulation","target-production","yarn-target","time-loss","spindle-curve","ring-process-engineering","core-yarn-count"]) {
    assert.ok(!main.includes(name), `retired module reference remains in main: ${name}`);
  }
  for (const name of ["roving-runtime-form.js","drafting-screen.js","twist-screen.js","count-conversion-screen.js","kops-center-screen.js","spindle-curve-editor-screen.js","target-production-screen.js","yarn-target-planner-screen.js"]) {
    assert.ok(!sw.includes(name), `retired screen remains in offline cache: ${name}`);
  }
});
