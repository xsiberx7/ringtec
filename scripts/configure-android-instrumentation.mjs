import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const config = JSON.parse(await readFile(join(root, "capacitor.config.json"), "utf8"));
const appGradlePath = join(root, "android", "app", "build.gradle");
const gradle = await readFile(appGradlePath, "utf8");

function insertOnce(source, pattern, replacement, label) {
  const matches = [...source.matchAll(pattern)];
  if (matches.length !== 1) {
    throw new Error(`Android ${label} bloğu tam bir kez bulunmalı; bulunan: ${matches.length}.`);
  }
  return source.replace(pattern, match => match.includes(replacement.trim()) ? match : match.replace(/\{$/, `{\n${replacement}\n`));
}

let configured = insertOnce(
  gradle,
  /defaultConfig\s*\{/g,
  '        testInstrumentationRunner "androidx.test.runner.AndroidJUnitRunner"',
  "defaultConfig"
);
configured = insertOnce(
  configured,
  /dependencies\s*\{/g,
  [
    '    androidTestImplementation "androidx.test:runner:1.6.2"',
    '    androidTestImplementation "androidx.test.ext:junit:1.2.1"',
    '    androidTestImplementation "androidx.test.espresso:espresso-web:3.6.1"'
  ].join("\n"),
  "dependencies"
);

if (!/applicationId\s*(?:=\s*)?["']com\.ringtex\.app["']/.test(configured) || config.appId !== "com.ringtex.app") {
  throw new Error("Android instrumentation yalnızca doğrulanmış com.ringtex.app kimliğiyle yapılandırılabilir.");
}

const kotlinResolution = [
  "configurations.configureEach {",
  "    resolutionStrategy.eachDependency { details ->",
  '        if (details.requested.group == "org.jetbrains.kotlin" && details.requested.name.startsWith("kotlin-stdlib")) {',
  '            details.useVersion("1.8.22")',
  "        }",
  "    }",
  "}",
  ""
].join("\n");
if (!configured.includes("configurations.configureEach")) configured += "\n" + kotlinResolution;
await writeFile(appGradlePath, configured, "utf8");

const rootGradlePath = join(root, "android", "build.gradle");
let rootGradle = await readFile(rootGradlePath, "utf8");
const marker = "// RINGTEX instrumentation Kotlin dependency alignment";
if (!rootGradle.includes(marker)) {
  rootGradle += `
${marker}
allprojects {
    configurations.configureEach {
        resolutionStrategy.force(
            "org.jetbrains.kotlin:kotlin-stdlib:1.8.22",
            "org.jetbrains.kotlin:kotlin-stdlib-jdk7:1.8.22",
            "org.jetbrains.kotlin:kotlin-stdlib-jdk8:1.8.22"
        )
    }
}
`;
  await writeFile(rootGradlePath, rootGradle, "utf8");
}
const packagePath = config.appId.split(".").join("/");
const testPath = join(root, "android", "app", "src", "androidTest", "java", packagePath, "MainActivityUiTest.java");
await mkdir(dirname(testPath), { recursive: true });
const sourcePath = join(root, "tests", "android", "MainActivityUiTest.java");
const testSource = await readFile(sourcePath, "utf8");
await writeFile(testPath, testSource, "utf8");

// Capacitor's generated sample test hard-codes its template application ID.
// Keep the identity check, but compare it with RINGTEX's configured package.
const sampleTestPath = join(root, "android", "app", "src", "androidTest", "java", "com", "getcapacitor", "myapp", "ExampleInstrumentedTest.java");
try {
  const sampleTest = await readFile(sampleTestPath, "utf8");
  const packageAssertion = /assertEquals\(\s*["'][^"']+["']\s*,\s*appContext\.getPackageName\(\)\s*\);/;
  if (!packageAssertion.test(sampleTest)) {
    throw new Error("Capacitor örnek Android testindeki uygulama kimliği kontrolü bulunamadı.");
  }
  const configuredSampleTest = sampleTest.replace(
    packageAssertion,
    `assertEquals("${config.appId}", appContext.getPackageName());`
  );
  await writeFile(sampleTestPath, configuredSampleTest, "utf8");
} catch (error) {
  if (error?.code !== "ENOENT") throw error;
}

console.log("RINGTEX Android UI instrumentation yapılandırıldı: Espresso WebView testleri ve gerçek uygulama kimliği doğrulaması hazır.");
