import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const main=await readFile(new URL("../src/main.js",import.meta.url),"utf8");
const webMain=await readFile(new URL("../web/src/main.js",import.meta.url),"utf8");
test("panel navigation uses browser history for back navigation",()=>{
 assert.match(main,/history\.pushState\(\{ ringtexPanel: panelId \}/);
 assert.match(main,/window\.addEventListener\("popstate"/);
 assert.match(main,/event\.state\?\.ringtexPanel/);
});
test("keyboard escape is guarded and navigation state initialized",()=>{
 assert.match(main,/event\.key === "Escape"/);
 assert.match(main,/history\.replaceState\(\{ ringtexPanel: currentPanel \}/);
});
test("web bundle mirrors application source",()=>assert.equal(webMain,main));
