import test from "node:test";import assert from "node:assert/strict";import {readFile} from "node:fs/promises";
const main=await readFile(new URL("../src/main.js",import.meta.url),"utf8");const webMain=await readFile(new URL("../web/src/main.js",import.meta.url),"utf8");const css=await readFile(new URL("../src/styles.css",import.meta.url),"utf8");const webCss=await readFile(new URL("../web/src/styles.css",import.meta.url),"utf8");
test("navigation click handling centralized",()=>{assert.match(main,/Panel activation is centralized/);assert.equal((main.match(/nav\.addEventListener\("click"/g)||[]).length,1);});
test("mobile touch targets and safe area rules",()=>{assert.match(css,/min-height:48px/);assert.match(css,/touch-action:manipulation/);assert.match(css,/font-size:16px/);assert.match(css,/env\(safe-area-inset-bottom\)/);});
test("web bundle mirrors app files",()=>{assert.equal(webMain,main);assert.equal(webCss,css);});
