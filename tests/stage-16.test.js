import test from "node:test";import assert from "node:assert/strict";import {readFile} from "node:fs/promises";
const workflow=await readFile(new URL("../.github/workflows/ringtex-tests.yml",import.meta.url),"utf8");
test("CI installs from lockfile and caches npm",()=>{assert.match(workflow,/run: npm ci/);assert.match(workflow,/cache: npm/);});
test("CI verifies and retains APK artifact",()=>{assert.match(workflow,/test -s android\/app\/build\/outputs\/apk\/debug\/app-debug\.apk/);assert.match(workflow,/actions\/upload-artifact@v4/);assert.match(workflow,/retention-days: 7/);});
