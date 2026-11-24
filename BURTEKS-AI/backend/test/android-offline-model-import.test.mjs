import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../../../android/app/src/main/java/com/burteks/ai/MainActivity.kt', import.meta.url), 'utf8');
const screen = await readFile(new URL('../../../src/app/screens.js', import.meta.url), 'utf8');
const main = await readFile(new URL('../../../src/app/main.js', import.meta.url), 'utf8');

test('Android model import uses user-selected SAF document and private app storage', () => {
  assert.match(source, /Intent\.ACTION_OPEN_DOCUMENT/);
  assert.match(source, /File\(filesDir, "offline-models"\)/);
  assert.doesNotMatch(source, /Environment\.getExternalStorageDirectory/);
});

test('model import verifies digest and enforces a maximum size before installation', () => {
  assert.match(source, /MessageDigest\.getInstance\("SHA-256"\)/);
  assert.match(source, /val actual = digest\.digest\(\)/);
  assert.match(source, /pendingModelSha256 = actual/);
  assert.match(source, /trustGate\.verify\(staging, metadataTemp, MODEL_FILENAME\)/);
  assert.match(source, /MAX_MODEL_BYTES = 1_500_000_000L/);
  assert.match(source, /if \(!staging\.renameTo\(target\)\)/);
});

test('AI teacher imports a signed model without a manually entered hash', () => {
  assert.doesNotMatch(screen, /offline-model-sha256/);
  assert.match(screen, /offline-model-import/);
  assert.match(main, /AndroidOfflineModel/);
  assert.match(main, /bridge\.importModel\(\)/);
  assert.doesNotMatch(main, /modelHashInput/);
  assert.match(main, /burteks-ai-model-import/);
  assert.match(main, /burteks-ai-model-status/);
  assert.match(main, /offline-model-remove/);
});

test('model import and removal are mutually exclusive across confirmation and worker execution', () => {
  assert.match(source, /@Volatile private var modelImportInProgress = false/);
  assert.match(source, /@Volatile private var modelRemovalInProgress = false/);

  const removeStart = source.indexOf('fun removeModel()');
  const importStart = source.indexOf('fun importModel()');
  assert.notEqual(removeStart, -1);
  assert.notEqual(importStart, -1);
  const removeBody = source.slice(removeStart, importStart);
  const importBody = source.slice(importStart, source.indexOf('private fun notifyOfflineAiRuntime', importStart));

  assert.match(removeBody, /if \(modelImportInProgress \|\| modelRemovalInProgress\)/);
  assert.match(removeBody, /modelRemovalInProgress = true/);
  assert.match(removeBody, /\.setCancelable\(false\)/);
  assert.match(removeBody, /\.setNegativeButton\("Vazgeç"\) \{ _, _ ->\s*modelRemovalInProgress = false\s*\}/);
  assert.match(removeBody, /deleteInstalledModel\(\)[\s\S]*finally \{\s*modelRemovalInProgress = false/);
  assert.match(importBody, /modelImportInProgress \|\| modelRemovalInProgress/);
  assert.match(importBody, /modelImportInProgress = true/);
});


test('signed model pair installation journals and recovers interrupted replacements before trust inspection', () => {
  const recoveryStart = source.indexOf('private fun recoverInterruptedModelInstall');
  const recoveryEnd = source.indexOf('private fun deleteInstalledModel', recoveryStart);
  const recovery = source.slice(recoveryStart, recoveryEnd);
  const installStart = source.indexOf('private fun finishSignedModelImport');
  const inspectStart = source.indexOf('private fun inspectInstalledModel', installStart);
  const install = source.slice(installStart, inspectStart);
  const inspect = source.slice(inspectStart, source.indexOf('private fun deleteInstalledModel', inspectStart));

  assert.notEqual(recoveryStart, -1);
  assert.match(recovery, /\.model-install\.transaction/);
  assert.match(recovery, /hadModel=true/);
  assert.match(recovery, /hadMetadata=true/);
  assert.match(recovery, /modelBackup\.renameTo\(model\)/);
  assert.match(recovery, /metadataBackup\.renameTo\(metadata\)/);
  assert.match(recovery, /if \(!marker\.delete\(\)\) return false/);
  assert.match(recovery, /marker\.length\(\) > 256L/);
  assert.match(recovery, /markerLines\.size != 3/);
  assert.match(recovery, /canonical\.parentFile != canonicalDirectory/);
  assert.match(recovery, /modelBackup\.exists\(\) && !modelBackup\.delete\(\)/);
  assert.match(recovery, /metadataBackup\.exists\(\) && !metadataBackup\.delete\(\)/);
  assert.match(recovery, /if \(modelBackup\.exists\(\) \|\| metadataBackup\.exists\(\)\) return false/);
  assert.match(install, /markerStream\.fd\.sync\(\)/);
  assert.match(install, /markerTemp\.renameTo\(transactionMarker\)/);
  assert.match(recovery, /model-install\.transaction\.part/);
  assert.match(install, /if \(!transactionMarker\.delete\(\)\)/);
  assert.match(install, /recoverInterruptedModelInstall\(transactionDirectory!!\)/);
  assert.match(inspect, /recoverInterruptedModelInstall\(dir\)/);
  assert.ok(inspect.indexOf('recoverInterruptedModelInstall(dir)') < inspect.indexOf('if (!model.exists() || !metadataFile.exists())'));
  const removeStart = source.indexOf('private fun deleteInstalledModel');
  const removeEnd = source.indexOf('private inner class AndroidFileBridge', removeStart);
  const remove = source.slice(removeStart, removeEnd);
  assert.match(remove, /val recovered = recoverInterruptedModelInstall\(dir\)/);
  assert.ok(remove.indexOf('recoverInterruptedModelInstall(dir)') < remove.indexOf('val deleted = recovered'));
});


test('activity teardown never deletes model staging while import executor may still own it', () => {
  const destroyStart = source.indexOf('override fun onDestroy()');
  const destroy = source.slice(destroyStart);
  const shutdown = destroy.indexOf('modelImportExecutor.shutdownNow()');
  const deferredCleanup = destroy.indexOf('modelImportExecutor.awaitTermination(5, java.util.concurrent.TimeUnit.SECONDS)');
  const stagingDelete = destroy.indexOf('stagingAwaitingWorkerShutdown?.delete()');
  assert.notEqual(shutdown, -1);
  assert.notEqual(deferredCleanup, -1);
  assert.notEqual(stagingDelete, -1);
  assert.ok(shutdown < deferredCleanup);
  assert.ok(deferredCleanup < stagingDelete);
  assert.doesNotMatch(destroy.slice(0, shutdown), /pendingModelStaging\?\.delete\(\)/);
  assert.match(destroy, /name = "texora-model-import-cleanup"/);
  assert.match(destroy, /isDaemon = true/);
});


test('offline model load and generation are blocked during import or removal', () => {
  const bridgeStart = source.indexOf('private inner class AndroidOfflineModelBridge');
  const bridgeEnd = source.indexOf('private fun notifyOfflineAiRuntime', bridgeStart);
  const bridge = source.slice(bridgeStart, bridgeEnd);
  const loadStart = bridge.indexOf('fun loadModel()');
  const loadEnd = bridge.indexOf('fun generate(', loadStart);
  const load = bridge.slice(loadStart, loadEnd);
  const generateStart = bridge.indexOf('fun generate(');
  const generateEnd = bridge.indexOf('fun unloadModel()', generateStart);
  const generate = bridge.slice(generateStart, generateEnd);
  assert.match(load, /if \(modelImportInProgress \|\| modelRemovalInProgress\)/);
  assert.match(load, /return@enqueueOfflineAiTask/);
  assert.match(generate, /if \(modelImportInProgress \|\| modelRemovalInProgress\)/);
  assert.match(generate, /return@execute/);
});


test('successful signed model import refreshes installed trust status on the model executor', () => {
  const installStart = source.indexOf('private fun finishSignedModelImport');
  const inspectStart = source.indexOf('private fun inspectInstalledModel', installStart);
  const install = source.slice(installStart, inspectStart);
  const successNotify = install.indexOf('notifyModelImportResult("success"');
  const refresh = install.indexOf('inspectInstalledModel()', successNotify);
  assert.notEqual(successNotify, -1);
  assert.notEqual(refresh, -1);
  assert.ok(refresh > successNotify);
  assert.match(install.slice(0, successNotify), /runOnUiThread\s*\{[\s\S]*?notifyModelImportResult\("success"/);
  assert.match(install.slice(refresh), /inspectInstalledModel\(\)/);
});


test('successful model import triggers only the native post-install trust refresh', () => {
  const importHandlerStart = main.indexOf("window.addEventListener('burteks-ai-model-import'");
  const importHandlerEnd = main.indexOf("const refreshButton", importHandlerStart);
  const importHandler = main.slice(importHandlerStart, importHandlerEnd);
  assert.notEqual(importHandlerStart, -1);
  assert.match(importHandler, /modelStatus\.textContent/);
  assert.doesNotMatch(importHandler, /getModelStatus/);

  const installStart = source.indexOf('private fun finishSignedModelImport');
  const inspectStart = source.indexOf('private fun inspectInstalledModel', installStart);
  const install = source.slice(installStart, inspectStart);
  const successNotify = install.indexOf('notifyModelImportResult("success"');
  const refresh = install.indexOf('inspectInstalledModel()', successNotify);
  assert.notEqual(successNotify, -1);
  assert.ok(refresh > successNotify);
});


test('model status revocation unloads a stale or untrusted runtime and clears pending teacher context', () => {
  const statusStart = main.indexOf("window.addEventListener('burteks-ai-model-status'");
  const statusEnd = main.indexOf("aiLoadButton?.addEventListener", statusStart);
  const handler = main.slice(statusStart, statusEnd);
  assert.notEqual(statusStart, -1);
  assert.match(handler, /publisherVerified = info\.publisherAuthenticityVerified === true/);
  assert.match(handler, /!publisherVerified && \(runtimeLoaded \|\| runtimeLoading \|\| runtimeGenerating\)/);
  assert.match(handler, /runtimeUnloading = true/);
  assert.match(handler, /pendingTeacherContext = null/);
  assert.match(handler, /AndroidOfflineModel\?\.unloadModel\?\./);
  assert.ok(handler.indexOf('publisherVerified =') < handler.indexOf('AndroidOfflineModel?.unloadModel?.()'));
});


test('generated offline answers are rejected after trust revocation or context loss', () => {
  const runtimeStart = main.indexOf("window.addEventListener('burteks-ai-runtime'");
  const runtimeEnd = main.indexOf('window.AndroidOfflineModel?.getRuntimeStatus?.()', runtimeStart);
  const handler = main.slice(runtimeStart, runtimeEnd);
  const generatedStart = handler.indexOf("if (detail.status === 'generated')");
  const generatedEnd = handler.indexOf("else if (detail.status === 'error')", generatedStart);
  const generated = handler.slice(generatedStart, generatedEnd);
  assert.match(generated, /!publisherVerified \\|\\| !pendingTeacherContext/);
  assert.match(generated, /pendingTeacherContext = null/);
  assert.match(generated, /yanıt kabul edilmedi/);
  assert.ok(generated.indexOf('!publisherVerified') < generated.indexOf('JSON.parse(detail.output'));
});


test('runtime unload clears pending offline teacher context and generation UI state', () => {
  const runtimeStart = main.indexOf("window.addEventListener('burteks-ai-runtime'");
  const runtimeEnd = main.indexOf('window.AndroidOfflineModel?.getRuntimeStatus?.()', runtimeStart);
  const handler = main.slice(runtimeStart, runtimeEnd);
  const unloadStart = handler.indexOf("if (detail.status === 'unloaded')");
  const unloadEnd = handler.indexOf("if (detail.status === 'generated')", unloadStart);
  const unload = handler.slice(unloadStart, unloadEnd);
  assert.match(unload, /pendingTeacherContext = null/);
  assert.match(unload, /runtimeGenerating = false/);
  assert.match(unload, /runtimeLoaded = false/);
});


test('app resume rechecks offline runtime status only while trusted activity is active', () => {
  const resumeStart = source.indexOf('override fun onResume()');
  const resumeEnd = source.indexOf('override fun onTrimMemory', resumeStart);
  const resume = source.slice(resumeStart, resumeEnd);
  assert.match(resume, /webView\.onResume\(\)/);
  assert.match(resume, /webView\.post/);
  assert.match(resume, /!offlineAiShuttingDown && !isFinishing && !isDestroyed && isTrustedAppOrigin\(\)/);
  assert.match(resume, /getRuntimeStatus/);
});


test('busy runtime events invalidate pending teacher context and reset generation controls', () => {
  const runtimeStart = main.indexOf("window.addEventListener('burteks-ai-runtime'");
  const runtimeEnd = main.indexOf('window.AndroidOfflineModel?.getRuntimeStatus?.()', runtimeStart);
  const handler = main.slice(runtimeStart, runtimeEnd);
  assert.match(handler, /detail\.status === 'error' \|\| detail\.status === 'busy'/);
  const busyHandling = handler.slice(handler.indexOf("detail.status === 'error' || detail.status === 'busy'"));
  assert.match(busyHandling, /pendingTeacherContext = null/);
  assert.match(busyHandling, /runtimeGenerating = false/);
  assert.match(busyHandling, /detail\.status === 'busy'/);
});


test('load failure clears and unloads potentially partial native runtime', () => {
  const loadStart = source.indexOf('fun loadModel()');
  const generateStart = source.indexOf('fun generate(prompt: String)', loadStart);
  const loadBridge = source.slice(loadStart, generateStart);
  assert.match(loadBridge, /offlineAiEngine\?\.unload\(\)/);
  assert.match(loadBridge, /offlineAiEngine = null/);
});

test('generation failure tears down native runtime for clean retry', () => {
  const generateStart = source.indexOf('fun generate(prompt: String)');
  const unloadStart = source.indexOf('fun unloadModel()', generateStart);
  const generateBridge = source.slice(generateStart, unloadStart);
  assert.match(generateBridge, /catch \(error: Exception\)/);
  assert.match(generateBridge, /offlineAiEngine\?\.unload\(\)/);
  assert.match(generateBridge, /offlineAiEngine = null/);
  assert.match(generateBridge, /offlineAiGenerationInProgress\.set\(false\)/);
});


test('load bridge skips redundant initialization when native engine is already loaded', () => {
  const start = source.indexOf('fun loadModel()');
  const end = source.indexOf('fun generate(prompt: String)', start);
  const bridge = source.slice(start, end);
  assert.match(bridge, /existing != null && existing\.isLoaded\(\)/);
  assert.match(bridge, /return@enqueueOfflineAiTask/);
});

test('unload bridge clears engine reference before attempting teardown', () => {
  const start = source.indexOf('fun unloadModel()');
  const end = source.indexOf('fun removeModel()', start);
  const bridge = source.slice(start, end);
  assert.match(bridge, /val engine = offlineAiEngine/);
  assert.match(bridge, /offlineAiEngine = null/);
  assert.match(bridge, /engine\?\.unload\(\)/);
});


test('inference requires coherent initialized engine and conversation references', async () => {
  const engineSource = await readFile(new URL('../../../android/app/src/main/java/com/burteks/ai/OfflineAiEngine.kt', import.meta.url), 'utf8');
  const start = engineSource.indexOf('fun generate(prompt: String)');
  const end = engineSource.indexOf('fun unload()', start);
  const method = engineSource.slice(start, end);
  assert.match(method, /val activeEngine = engine/);
  assert.match(method, /val activeConversation = conversation/);
  assert.match(method, /LiteRT-LM motor\/konuşma durumu tutarsız/);
});


test('Activity teardown detaches engine before serialized native release', async () => {
  const activitySource = await readFile(new URL('../../../android/app/src/main/java/com/burteks/ai/MainActivity.kt', import.meta.url), 'utf8');
  const start = activitySource.indexOf('override fun onDestroy()');
  const end = activitySource.indexOf('super.onDestroy()', start);
  const method = activitySource.slice(start, end);
  assert.match(method, /val engineToRelease = offlineAiEngine/);
  assert.match(method, /offlineAiEngine = null/);
  assert.match(method, /engineToRelease\?\.unload\(\)/);
  assert.match(method, /offlineAiExecutor\.shutdown\(\)/);
});


test('model unload rejects conflicting import/removal and load task admission is reported', async () => {
  const activitySource = await readFile(new URL('../../../android/app/src/main/java/com/burteks/ai/MainActivity.kt', import.meta.url), 'utf8');
  const unloadStart = activitySource.indexOf('fun unloadModel()');
  const unloadEnd = activitySource.indexOf('@JavascriptInterface', unloadStart + 10);
  const unloadMethod = activitySource.slice(unloadStart, unloadEnd);
  assert.match(unloadMethod, /modelImportInProgress \|\| modelRemovalInProgress/);
  assert.match(unloadMethod, /if \(!isTrustedAppOrigin\(\)\) return@enqueueOfflineAiTask/);
  const loadStart = activitySource.indexOf('fun loadModel()');
  const loadEnd = activitySource.indexOf('@JavascriptInterface', loadStart + 10);
  const loadMethod = activitySource.slice(loadStart, loadEnd);
  assert.match(loadMethod, /if \(!enqueueOfflineAiTask/);
  assert.match(loadMethod, /model yükleme görevi başlatılamadı/);
});


test('native engine reference uses volatile visibility across Activity worker threads', async () => {
  const activitySource = await readFile(new URL('../../../android/app/src/main/java/com/burteks/ai/MainActivity.kt', import.meta.url), 'utf8');
  assert.match(activitySource, /@Volatile private var offlineAiEngine: OfflineAiEngine\? = null/);
});


test('engine unload detaches both resources and attempts both closes', async () => {
  const engineSource = await readFile(new URL('../../../android/app/src/main/java/com/burteks/ai/OfflineAiEngine.kt', import.meta.url), 'utf8');
  const start = engineSource.indexOf('fun unload()');
  const end = engineSource.indexOf('fun isLoaded()', start);
  const method = engineSource.slice(start, end);
  assert.match(method, /conversation = null/);
  assert.match(method, /engine = null/);
  assert.match(method, /activeConversation\?\.close\(\)/);
  assert.match(method, /activeEngine\?\.close\(\)/);
  assert.match(method, /closeFailure/);
});

test('inference revalidates trust before native message and clears trusted file references on unload', async () => {
  const engineSource = await readFile(new URL('../../../android/app/src/main/java/com/burteks/ai/OfflineAiEngine.kt', import.meta.url), 'utf8');
  const start = engineSource.indexOf('fun generate(prompt: String)');
  const end = engineSource.indexOf('fun unload()', start);
  const method = engineSource.slice(start, end);
  assert.ok(engineSource.includes('private var loadedModelFile: File? = null'));
  assert.ok(engineSource.includes('private var loadedMetadataFile: File? = null'));
  assert.ok(method.includes('trustGate.verify(modelFile, metadataFile)'));
  assert.ok(method.indexOf('trustGate.verify') < method.indexOf('activeConversation.sendMessage'));
  assert.ok(method.includes('unload()'));
  const unloadStart = engineSource.indexOf('fun unload()');
  const unloadEnd = engineSource.indexOf('fun isLoaded()', unloadStart);
  const unload = engineSource.slice(unloadStart, unloadEnd);
  assert.ok(unload.includes('loadedModelFile = null'));
  assert.ok(unload.includes('loadedMetadataFile = null'));
});

test('trust gate serializes concurrent scans with an interruptible lock', async () => {
  const gateSource = await readFile(new URL('../../../android/app/src/main/java/com/burteks/ai/OfflineAiModelTrustGate.kt', import.meta.url), 'utf8');
  assert.ok(gateSource.includes('private val verificationLock = ReentrantLock()'));
  assert.ok(gateSource.includes('verificationLock.lockInterruptibly()'));
  assert.ok(gateSource.includes('verificationLock.unlock()'));
  assert.ok(!gateSource.includes('verificationInProgress.compareAndSet'));
});
