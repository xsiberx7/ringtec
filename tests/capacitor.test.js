import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("Capacitor configuration targets the intended RINGTEX Android app", async () => {
  const config = await readFile(new URL("../capacitor.config.ts", import.meta.url), "utf8");
  assert.match(config, /appId: "com\.ringtex\.textile"/);
  assert.match(config, /appName: "RINGTEX"/);
  assert.match(config, /webDir: "web"/);
});

test("package scripts expose native Android sync and open commands", async () => {
  const pkg = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));
  assert.match(pkg.scripts["android:sync"], /cap sync android/);
  assert.match(pkg.scripts["android:open"], /cap open android/);
  assert.ok(pkg.dependencies["@capacitor/android"]);
});
