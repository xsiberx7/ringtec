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

test("RINGTEX identity and existing permanent navigation remain intact", () => {
  assert.match(html, /<title>RINGTEX \| Ring İplik Hesaplama<\/title>/);
  assert.match(html, /data-panel="roving-calculations"/);
  assert.match(html, /data-panel="elastane"/);
  assert.match(html, /data-panel="count"/);
});


test("calculation dashboard provides accessible live search across all permanent modules", async () => {
  const dashboard = await readFile(new URL("../src/ui/calculation-dashboard-screen.js", import.meta.url), "utf8");
  assert.match(dashboard, /type="search"/);
  assert.match(dashboard, /aria-describedby="calculation-search-status"/);
  assert.match(dashboard, /aria-live="polite"/);
  assert.match(dashboard, /addEventListener\("input", updateSearch\)/);
  assert.match(dashboard, /toLocaleLowerCase\("tr-TR"\)/);
  assert.match(dashboard, /Aramanızla eşleşen hesaplama bulunamadı/);
  assert.match(css, /\.dashboard-search/);
  assert.match(css, /\.dashboard-empty/);
});
