import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const css = await readFile(new URL("../src/styles.css", import.meta.url), "utf8");

test("mobile viewport supports display cutouts and edge-to-edge safe areas", () => {
  assert.match(html, /viewport-fit=cover/);
  assert.match(css, /env\(safe-area-inset-top/);
  assert.match(css, /env\(safe-area-inset-bottom/);
});

test("modern shell provides responsive layouts and mobile touch targets", () => {
  assert.match(css, /@media\s*\(max-width:\s*560px\)/);
  assert.match(css, /@media\s*\(min-width:\s*900px\)/);
  assert.match(css, /button, input, select \{ min-height:\s*48px; \}/);
  assert.match(css, /touch-action:\s*manipulation/);
});

test("light and dark color schemes preserve readable surfaces and controls", () => {
  assert.match(html, /name="color-scheme" content="light dark"/);
  assert.match(css, /@media\s*\(prefers-color-scheme:\s*dark\)/);
  assert.match(css, /--surface:/);
  assert.match(css, /input, select/);
});

test("keyboard focus and reduced motion preferences are respected", () => {
  assert.match(css, /:focus-visible/);
  assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
});

test("RINGTEX identity and dynamically rendered permanent navigation remain intact", async () => {
  const { readFile } = await import("node:fs/promises");
  const catalog = await readFile(new URL("../src/app/module-catalog.js", import.meta.url), "utf8");
  assert.match(html, /<title>RINGTEX \| Ring İplik Hesaplama<\/title>/);
  assert.match(html, /<nav aria-label="Ana menü"><\/nav>/);
  assert.doesNotMatch(catalog, /id: "roving-calculations"/);
  assert.match(catalog, /id: "elastane"/);
  assert.doesNotMatch(catalog, /id: "(?:bracker-traveller|clip-simulator)"/);
  assert.doesNotMatch(catalog, /id: "count"/);
});


test("calculation modules use monochrome styling without changing home or about screens", async () => {
  const main = await readFile(new URL("../src/main.js", import.meta.url), "utf8");
  assert.match(main, /calculation-monochrome/);
  assert.match(main, /activePanel !== "home" && activePanel !== "about"/);
  assert.match(css, /\.app-content\.calculation-monochrome \.panel input/);
  assert.match(css, /background: #fff;/);
  assert.match(css, /color: #111;/);
});
