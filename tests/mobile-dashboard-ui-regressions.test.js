import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("calculation dashboard remains readable and touch-usable on narrow phones", async () => {
  const css = await readFile(new URL("../src/styles.css", import.meta.url), "utf8");
  const dashboard = css.slice(css.indexOf(".calculation-dashboard"), css.indexOf(".trace-list"));
  assert.match(dashboard, /\.dashboard-group h3,\.dashboard-group h4/);
  assert.match(dashboard, /@media\(max-width:560px\)\{\.dashboard-grid\{grid-template-columns:1fr\}/);
  assert.match(dashboard, /\.dashboard-card\{min-height:88px\}/);
  assert.match(css, /@media\(max-width:560px\)\{input,select,\.primary\{min-height:44px\}/);
});

test("application styles retain keyboard focus, dark mode and reduced-motion support", async () => {
  const css = await readFile(new URL("../src/styles.css", import.meta.url), "utf8");
  assert.match(css, /:focus-visible/);
  assert.match(css, /prefers-color-scheme:\s*dark/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /scroll-behavior:\s*auto/);
});
