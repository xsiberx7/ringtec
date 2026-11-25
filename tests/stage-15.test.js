import test from "node:test";import assert from "node:assert/strict";import {readFile} from "node:fs/promises";
const sw=await readFile(new URL("../service-worker.js",import.meta.url),"utf8");
test("offline navigation falls back to cached entry page",()=>{assert.match(sw,/request\.mode==="navigate"/);assert.match(sw,/caches\.match\("\.\/index\.html"\)/);assert.match(sw,/caches\.match\("\.\/"\)/);});
test("cache cleanup is scoped to previous RINGTEX shell caches",()=>{assert.match(sw,/ringtex-shell-v2/);assert.match(sw,/key\.startsWith\("ringtex-shell-"/);});
test("successful runtime assets are cached",()=>{assert.match(sw,/response\.ok&&response\.type==="basic"/);assert.match(sw,/cache\.put\(request,response\.clone\(\)\)/);});
