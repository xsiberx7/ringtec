import test from "node:test";
import assert from "node:assert/strict";
import { readdir } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import path from "node:path";

const ROOT = new URL("../", import.meta.url);
const SOURCE_DIRS = ["src", "scripts"];
const ROOT_SOURCE_FILES = ["service-worker.js"];

async function collectJavaScriptFiles(directory) {
  const files = [];
  let entries;
  try {
    entries = await readdir(new URL(directory + "/", ROOT), { withFileTypes: true });
  } catch (error) {
    if (error.code === "ENOENT") return files;
    throw error;
  }

  for (const entry of entries) {
    const relativePath = path.posix.join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...await collectJavaScriptFiles(relativePath));
    } else if (entry.isFile() && /\.(?:js|mjs|cjs)$/.test(entry.name)) {
      files.push(relativePath);
    }
  }
  return files;
}

test("all shipped JavaScript modules parse before the app is packaged", async () => {
  const files = [...ROOT_SOURCE_FILES, ...(await Promise.all(SOURCE_DIRS.map(collectJavaScriptFiles))).flat()].sort();
  assert.ok(files.length > 0, "No JavaScript source files were found to validate.");

  const failures = [];
  for (const relativePath of files) {
    const absolutePath = new URL("../" + relativePath, import.meta.url);
    const result = spawnSync(process.execPath, ["--check", absolutePath.pathname], {
      encoding: "utf8",
      maxBuffer: 1024 * 1024
    });
    if (result.error || result.status !== 0) {
      failures.push([
        relativePath,
        result.error?.message,
        result.stderr?.trim(),
        result.stdout?.trim()
      ].filter(Boolean).join("\n"));
    }
  }

  assert.deepEqual(failures, [], "JavaScript syntax errors detected:\n" + failures.join("\n\n"));
});
