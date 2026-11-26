import { cp, copyFile, mkdir, rm } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const output = join(root, "www");

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });

for (const directory of ["src", "assets"]) {
  await cp(join(root, directory), join(output, directory), { recursive: true });
}

for (const file of ["index.html", "manifest.webmanifest", "service-worker.js"]) {
  await copyFile(join(root, file), join(output, file));
}

console.log("RINGTEX web assets prepared for the native Android container.");
