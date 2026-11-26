import { readFile, writeFile } from "node:fs/promises";
import { configureMainActivityManifest, verifyAndroidApplicationId } from "./android-project-config.js";

const config = JSON.parse(await readFile(new URL("../capacitor.config.json", import.meta.url), "utf8"));
const manifestUrl = new URL("../android/app/src/main/AndroidManifest.xml", import.meta.url);
const gradleUrl = new URL("../android/app/build.gradle", import.meta.url);

let manifest = await readFile(manifestUrl, "utf8");
const configuredManifest = configureMainActivityManifest(manifest);
if (configuredManifest !== manifest) {
  await writeFile(manifestUrl, configuredManifest, "utf8");
  manifest = configuredManifest;
}

const gradle = await readFile(gradleUrl, "utf8");
verifyAndroidApplicationId(gradle, config.appId);

console.log("RINGTEX Android yapılandırması doğrulandı: applicationId ve adjustResize.");
