import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('Android wrapper serves bundled web assets through a secure app origin', async () => {
  const activity = await readFile(new URL('../../../android/app/src/main/java/com/burteks/ai/MainActivity.kt', import.meta.url), 'utf8');
  const manifest = await readFile(new URL('../../../android/app/src/main/AndroidManifest.xml', import.meta.url), 'utf8');
  const gradle = await readFile(new URL('../../../android/app/build.gradle.kts', import.meta.url), 'utf8');
  const appMain = await readFile(new URL('../../../src/app/main.js', import.meta.url), 'utf8');

  assert.match(activity, /WebViewAssetLoader/);
  assert.match(activity, /WindowInsetsCompat.Type.systemBars/);
  assert.match(activity, /setPadding\(safeInsets.left, safeInsets.top, safeInsets.right, safeInsets.bottom\)/);
  assert.match(activity, /allowFileAccess = false/);
  assert.match(activity, /allowContentAccess = true/);
  assert.match(activity, /allowFileAccess = false/);
  assert.match(activity, /MIXED_CONTENT_NEVER_ALLOW/);
  assert.match(activity, /shouldOverrideUrlLoading/);
  assert.match(activity, /onShowFileChooser[\s\S]*?if \(!isTrustedAppOrigin\(\)\)[\s\S]*?callback\.onReceiveValue\(null\)/);
  assert.match(activity, /isTrustedAppOrigin\(\)/);
  assert.match(activity, /private fun isTrustedAppUri\(uri: Uri\): Boolean/);
  assert.match(activity, /uri\.host == "appassets\.androidplatform\.net"/);
  assert.match(activity, /uri\.port == -1 \|\| uri\.port == 443/);
  assert.match(activity, /segments\[0\] == "assets"[\s\S]*?segments\[1\] == "www"[\s\S]*?segments\[2\] == "app"/);
  assert.match(activity, /segments\.none \{ it == "\." \|\| it == "\.\." \}/);
  assert.match(activity, /return !isTrustedAppUri\(uri\)/);
  assert.match(activity, /if \(!isTrustedAppOrigin\(\)\) return@runOnUiThread/);
  assert.ok(activity.includes("appassets.androidplatform.net"));
  assert.match(activity, /javaScriptCanOpenWindowsAutomatically = false/);
  assert.match(activity, /safeBrowsingEnabled = true/);
  assert.match(activity, /onSaveInstanceState/);
  assert.match(activity, /restoreState\(savedInstanceState\)/);
  assert.match(activity, /webView\.onPause\(\)/);
  assert.match(activity, /webView\.onResume\(\)/);
  assert.match(activity, /assets\/www\/app\/index\.html/);
  assert.match(manifest, /android:usesCleartextTraffic="false"/);
  assert.match(manifest, /android:icon="@drawable\/ic_launcher"/);
  assert.doesNotMatch(manifest, /uses-permission android:name="android.permission.INTERNET"/);
  assert.match(gradle, /versionCode = 20/);
  assert.ok(gradle.includes('versionName = "0.3.25-dev"'));
  assert.match(gradle, /src\/app/);
  assert.match(gradle, /src\/core/);
});

test('Android build configuration targets supported SDK and Java 17', async () => {
  const gradle = await readFile(new URL('../../../android/app/build.gradle.kts', import.meta.url), 'utf8');
  const workflow = await readFile(new URL('../../../.github/workflows/android.yml', import.meta.url), 'utf8');
  const gradleProperties = await readFile(new URL('../../../android/gradle.properties', import.meta.url), 'utf8');
  assert.match(gradle, /compileSdk = 35/);
  assert.match(gradle, /minSdk = 24/);
  assert.match(gradle, /jvmTarget = "17"/);
  assert.match(gradle, /BURTEKS_RELEASE_STORE_FILE/);
  assert.match(gradle, /BURTEKS_RELEASE_STORE_PASSWORD/);
  assert.match(gradle, /BURTEKS_RELEASE_KEY_ALIAS/);
  assert.match(gradle, /BURTEKS_RELEASE_KEY_PASSWORD/);
  assert.match(gradle, /releaseSigningPartiallyConfigured/);
  assert.match(gradle, /releaseSigningConfigured/);
  assert.match(workflow, /gradle-version: '8\.9'/);
  assert.match(workflow, /assembleDebug assembleRelease/);
  assert.match(workflow, /RELEASE_APK_UNSIGNED/);
  assert.match(workflow, /RELEASE_APK_SIGNED/);
  assert.match(workflow, /RELEASE_SIGNING_STATUS/);
  assert.match(workflow, /intentionally unsigned/);
  assert.match(workflow, /aapt.*dump badging/);
  assert.match(workflow, /versionName='0\.3\.25-dev'/);
  assert.match(workflow, /sdkVersion:'24'/);
  assert.match(workflow, /targetSdkVersion:'35'/);
  assert.ok(workflow.includes("assets/www/app/icon.svg"));
  assert.ok(workflow.includes("assets/www/core/formula-engine.mjs"));
  assert.ok(workflow.includes("assets/www/core/glossary.mjs"));
  assert.ok(workflow.includes("assets/www/app/glossary-catalog.js"));
  assert.ok(workflow.includes("assets/www/service-worker.js"));
});


test('Android WebView lifecycle releases pending UI callbacks and handles navigation safely', async () => {
  const activity = await readFile(new URL('../../../android/app/src/main/java/com/burteks/ai/MainActivity.kt', import.meta.url), 'utf8');
  assert.match(activity, /override fun onPause\(\)[\s\S]*?webView\.onPause\(\)/);
  assert.match(activity, /override fun onResume\(\)[\s\S]*?webView\.onResume\(\)/);
  assert.match(activity, /override fun onSaveInstanceState\(outState: Bundle\)[\s\S]*?webView\.saveState\(outState\)/);
  assert.match(activity, /override fun onBackPressed\(\)[\s\S]*?webView\.canGoBack\(\)[\s\S]*?webView\.goBack\(\)/);
  assert.match(activity, /override fun onDestroy\(\)[\s\S]*?filePathCallback\?\.onReceiveValue\(null\)[\s\S]*?filePathCallback = null[\s\S]*?pendingExportContent = null[\s\S]*?webView\.stopLoading\(\)[\s\S]*?webView\.destroy\(\)/);
  assert.match(activity, /onActivityResult[\s\S]*?filePathCallback = null[\s\S]*?callback\?\.onReceiveValue\(selectedFiles\)/);
  assert.match(activity, /return !isTrustedAppUri\(uri\)/);
  assert.match(activity, /private fun isTrustedAppOrigin\(\): Boolean[\s\S]*?isTrustedAppUri\(Uri\.parse\(currentUrl\)\)/);
});
