package com.burteks.ai

import android.app.Activity
import android.app.AlertDialog
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.StatFs
import java.io.File
import java.security.MessageDigest
import java.util.concurrent.Executors
import android.view.ViewGroup
import android.webkit.JavascriptInterface
import android.webkit.JsResult
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.webkit.ServiceWorkerClientCompat
import androidx.webkit.ServiceWorkerControllerCompat
import androidx.webkit.WebViewAssetLoader
import androidx.webkit.WebViewFeature

class MainActivity : Activity() {
    private lateinit var webView: WebView
    private var filePathCallback: ValueCallback<Array<Uri>>? = null
    private var pendingExportContent: ByteArray? = null
    private var pendingModelSha256: String? = null
    private val modelImportExecutor = Executors.newSingleThreadExecutor()

    companion object {
        private const val FILE_CHOOSER_REQUEST_CODE = 4101
        private const val EXPORT_FILE_REQUEST_CODE = 4102
        private const val MODEL_IMPORT_REQUEST_CODE = 4103
        private const val MAX_MODEL_BYTES = 1_500_000_000L
        private const val MODEL_FILENAME = "Qwen3-1.7B_dynamic_wi4b32_afp32.litertlm"
        private const val MODEL_METADATA_FILENAME = "model-integrity.json"
        private const val MAX_EXPORT_BYTES = 2_000_000
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val assetsPathHandler = WebViewAssetLoader.AssetsPathHandler(this)
        val assetLoader = WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", object : WebViewAssetLoader.PathHandler {
                override fun handle(path: String): WebResourceResponse? {
                    val response = assetsPathHandler.handle(path) ?: return null
                    when (path.substringAfterLast('.', "").lowercase()) {
                        "html", "htm" -> {
                            response.mimeType = "text/html"
                            response.encoding = "utf-8"
                        }
                        "css" -> {
                            response.mimeType = "text/css"
                            response.encoding = "utf-8"
                        }
                        "svg" -> {
                            response.mimeType = "image/svg+xml"
                            response.encoding = "utf-8"
                        }
                        "js", "mjs" -> {
                            response.mimeType = "text/javascript"
                            response.encoding = "utf-8"
                        }
                        "webmanifest" -> {
                            response.mimeType = "application/manifest+json"
                            response.encoding = "utf-8"
                        }
                        "json" -> {
                            response.mimeType = "application/json"
                            response.encoding = "utf-8"
                        }
                    }
                    return response
                }
            })
            .build()

        // Install the service-worker client before creating/loading the WebView.
        if (WebViewFeature.isFeatureSupported(WebViewFeature.SERVICE_WORKER_BASIC_USAGE) &&
            WebViewFeature.isFeatureSupported(WebViewFeature.SERVICE_WORKER_SHOULD_INTERCEPT_REQUEST)
        ) {
            ServiceWorkerControllerCompat.getInstance().setServiceWorkerClient(
                object : ServiceWorkerClientCompat() {
                    override fun shouldInterceptRequest(request: WebResourceRequest): WebResourceResponse? {
                        if (!isTrustedWebAssetUri(request.url)) return null
                        return assetLoader.shouldInterceptRequest(request.url)
                    }
                }
            )
        }

        webView = WebView(this).apply {
            layoutParams = ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
            )
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.allowFileAccess = false
            settings.allowContentAccess = true
            settings.allowUniversalAccessFromFileURLs = false
            settings.allowFileAccessFromFileURLs = false
            settings.javaScriptCanOpenWindowsAutomatically = false
            settings.setSupportMultipleWindows(false)
            settings.mediaPlaybackRequiresUserGesture = true
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                settings.safeBrowsingEnabled = true
            }
            settings.mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
            isVerticalScrollBarEnabled = false
            addJavascriptInterface(AndroidFileBridge(), "AndroidFileBridge")
            addJavascriptInterface(AndroidAiDiagnosticsBridge(), "AndroidAiDiagnostics")
            addJavascriptInterface(AndroidOfflineModelBridge(), "AndroidOfflineModel")
            webViewClient = object : WebViewClient() {
                override fun shouldOverrideUrlLoading(
                    view: WebView,
                    request: WebResourceRequest
                ): Boolean {
                    val uri: Uri = request.url
                    return !isTrustedAppUri(uri)
                }

                override fun shouldInterceptRequest(
                    view: WebView,
                    request: WebResourceRequest
                ): WebResourceResponse? {
                    return assetLoader.shouldInterceptRequest(request.url)
                }
            }
            webChromeClient = object : WebChromeClient() {
                override fun onJsConfirm(
                    view: WebView,
                    url: String,
                    message: String,
                    result: JsResult
                ): Boolean {
                    AlertDialog.Builder(this@MainActivity)
                        .setMessage(message)
                        .setPositiveButton("Devam") { _, _ -> result.confirm() }
                        .setNegativeButton("Vazgeç") { _, _ -> result.cancel() }
                        .setOnCancelListener { result.cancel() }
                        .show()
                    return true
                }

                override fun onShowFileChooser(
                    view: WebView,
                    callback: ValueCallback<Array<Uri>>,
                    fileChooserParams: FileChooserParams
                ): Boolean {
                    if (!isTrustedAppOrigin()) {
                        callback.onReceiveValue(null)
                        return false
                    }
                    filePathCallback?.onReceiveValue(null)
                    filePathCallback = callback
                    return try {
                        startActivityForResult(
                            fileChooserParams.createIntent(),
                            FILE_CHOOSER_REQUEST_CODE
                        )
                        true
                    } catch (_: Exception) {
                        filePathCallback?.onReceiveValue(null)
                        filePathCallback = null
                        false
                    }
                }
            }
        }

        ViewCompat.setOnApplyWindowInsetsListener(webView) { view, insets ->
            val safeInsets = insets.getInsets(
                WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout()
            )
            view.setPadding(safeInsets.left, safeInsets.top, safeInsets.right, safeInsets.bottom)
            insets
        }

        setContentView(webView)
        val restoredState = if (savedInstanceState != null) webView.restoreState(savedInstanceState) else null
        if (restoredState == null) {
            webView.loadUrl("https://appassets.androidplatform.net/assets/www/app/index.html")
        }
    }

    private fun isTrustedWebAssetUri(uri: Uri): Boolean {
        val segments = uri.pathSegments
        val isAppOrCoreAsset = segments.size >= 4 &&
            (segments[2] == "app" || segments[2] == "core")
        val isServiceWorker = segments.size == 3 && segments[2] == "service-worker.js"
        return uri.scheme == "https" &&
            uri.host == "appassets.androidplatform.net" &&
            (uri.port == -1 || uri.port == 443) &&
            segments.size >= 3 &&
            segments[0] == "assets" &&
            segments[1] == "www" &&
            (isAppOrCoreAsset || isServiceWorker) &&
            segments.none { it == "." || it == ".." }
    }

    private fun isTrustedAppUri(uri: Uri): Boolean {
        val segments = uri.pathSegments
        return isTrustedWebAssetUri(uri) &&
            segments.size >= 4 &&
            segments[2] == "app"
    }

    private fun notifyExportResult(result: String) {
        if (!::webView.isInitialized || !isTrustedAppOrigin()) return
        val safeResult = when (result) {
            "success" -> "success"
            "cancelled" -> "cancelled"
            else -> "error"
        }
        webView.evaluateJavascript(
            "window.dispatchEvent(new CustomEvent('burteks-ai-export-result',{detail:{status:'$safeResult'}}))",
            null
        )
    }

    private fun isTrustedAppOrigin(): Boolean {
        val currentUrl = webView.url ?: return false
        return isTrustedAppUri(Uri.parse(currentUrl))
    }

    private inner class AndroidAiDiagnosticsBridge {
        @JavascriptInterface
        fun getDeviceDiagnostics(): String {
            val memory = getSystemService(ACTIVITY_SERVICE) as android.app.ActivityManager
            val info = android.app.ActivityManager.MemoryInfo()
            memory.getMemoryInfo(info)
            val stat = StatFs(filesDir.absolutePath)
            val abi = Build.SUPPORTED_ABIS.firstOrNull() ?: "unknown"
            val arm64 = abi.startsWith("arm64-v8a")
            return "{\\"sdk\\":${Build.VERSION.SDK_INT},\\"abi\\":\\"$abi\\",\\"arm64\\":$arm64,\\"totalRamBytes\\":${info.totalMem},\\"lowMemory\\":${info.lowMemory},\\"freeAppStorageBytes\\":${stat.availableBytes},\\"totalAppStorageBytes\\":${stat.totalBytes}}"
        }
    }
    private inner class AndroidOfflineModelBridge {
        @JavascriptInterface
        fun getModelStatus() {
            if (!isTrustedAppOrigin()) return
            modelImportExecutor.execute { inspectInstalledModel() }
        }

        @JavascriptInterface
        fun removeModel() {
            runOnUiThread {
                if (!isTrustedAppOrigin()) return@runOnUiThread
                AlertDialog.Builder(this@MainActivity)
                    .setTitle("Çevrimdışı modeli kaldır")
                    .setMessage("Model dosyası ve yerel bütünlük kaydı silinecek. Devam edilsin mi?")
                    .setPositiveButton("Kaldır") { _, _ -> modelImportExecutor.execute { deleteInstalledModel() } }
                    .setNegativeButton("Vazgeç", null)
                    .show()
            }
        }

        @JavascriptInterface
        fun importModel(expectedSha256: String) {
            if (!expectedSha256.matches(Regex("[a-fA-F0-9]{64}"))) {
                runOnUiThread { notifyModelImportResult("error", "Geçerli SHA-256 özeti gerekli.") }
                return
            }
            runOnUiThread {
                if (!isTrustedAppOrigin() || pendingModelSha256 != null) return@runOnUiThread
                pendingModelSha256 = expectedSha256.lowercase()
                val intent = Intent(Intent.ACTION_OPEN_DOCUMENT).apply {
                    addCategory(Intent.CATEGORY_OPENABLE)
                    type = "*/*"
                }
                try { startActivityForResult(intent, MODEL_IMPORT_REQUEST_CODE) }
                catch (_: Exception) { pendingModelSha256 = null; notifyModelImportResult("error", "Dosya seçicisi açılamadı.") }
            }
        }
    }

    private fun notifyModelImportResult(status: String, message: String) {
        if (!::webView.isInitialized || !isTrustedAppOrigin()) return
        val safeStatus = if (status == "success") "success" else if (status == "cancelled") "cancelled" else "error"
        val safeMessage = org.json.JSONObject.quote(message)
        webView.evaluateJavascript("window.dispatchEvent(new CustomEvent('burteks-ai-model-import',{detail:{status:'" + safeStatus + "',message:" + safeMessage + "}}))", null)
    }

    private fun importSelectedModel(uri: Uri, expectedSha256: String) {
        modelImportExecutor.execute {
            var staging: File? = null
            var metadataStaging: File? = null
            var modelBackupForRollback: File? = null
            var modelTargetForRollback: File? = null
            var metadataBackupForRollback: File? = null
            var metadataTargetForRollback: File? = null
            var newModelPlaced = false
            try {
                val dir = File(filesDir, "offline-models")
                if (!dir.exists() && !dir.mkdirs()) throw IllegalStateException("Model klasörü oluşturulamadı.")
                val tempFile = File(dir, ".model-" + System.nanoTime() + ".part")
                staging = tempFile
                val digest = MessageDigest.getInstance("SHA-256")
                var total = 0L
                val source = contentResolver.openInputStream(uri) ?: throw IllegalStateException("Dosya okunamadı.")
                source.use { input -> tempFile.outputStream().buffered().use { output ->
                    val buffer = ByteArray(1024 * 1024)
                    while (true) {
                        val count = input.read(buffer)
                        if (count < 0) break
                        total += count
                        if (total > MAX_MODEL_BYTES) throw IllegalStateException("Model 1,5 GB sınırını aşıyor.")
                        if (StatFs(filesDir.absolutePath).availableBytes < count + 32L * 1024L * 1024L) throw IllegalStateException("Depolama alanı yetersiz.")
                        digest.update(buffer, 0, count)
                        output.write(buffer, 0, count)
                    }
                    output.flush()
                } }
                val actual = digest.digest().joinToString("") { "%02x".format(it) }
                if (actual != expectedSha256) throw IllegalStateException("SHA-256 eşleşmedi; model kurulmadı.")
                val target = File(dir, MODEL_FILENAME)
                val backup = File(dir, ".previous-model.bak")
                modelTargetForRollback = target
                modelBackupForRollback = backup
                if (backup.exists() && !backup.delete()) throw IllegalStateException("Geçici yedek temizlenemedi.")
                if (target.exists() && !target.renameTo(backup)) throw IllegalStateException("Mevcut model yedeklenemedi.")
                if (!tempFile.renameTo(target)) {
                    if (backup.exists()) backup.renameTo(target)
                    throw IllegalStateException("Atomik dosya yerleşimi başarısız.")
                }
                val metadata = org.json.JSONObject().put("filename", MODEL_FILENAME).put("sha256", actual).put("bytes", total).put("verifiedAtImport", true).put("publisherAuthenticityVerified", false).put("importedAtEpochMs", System.currentTimeMillis())
                val metadataTemp = File(dir, ".metadata-" + System.nanoTime() + ".part")
                metadataStaging = metadataTemp
                metadataTemp.writeText(metadata.toString(), Charsets.UTF_8)
                val metadataFile = File(dir, MODEL_METADATA_FILENAME)
                val metadataBackup = File(dir, ".previous-metadata.bak")
                metadataTargetForRollback = metadataFile
                metadataBackupForRollback = metadataBackup
                if (metadataBackup.exists() && !metadataBackup.delete()) throw IllegalStateException("Önceki metadata yedeği temizlenemedi.")
                if (metadataFile.exists() && !metadataFile.renameTo(metadataBackup)) throw IllegalStateException("Mevcut metadata yedeklenemedi.")
                if (!metadataTemp.renameTo(metadataFile)) {
                    if (metadataBackup.exists()) metadataBackup.renameTo(metadataFile)
                    target.delete()
                    if (backup.exists()) backup.renameTo(target)
                    throw IllegalStateException("Bütünlük kaydı yerleştirilemedi; önceki model geri yüklendi.")
                }
                newModelPlaced = true
                if (backup.exists()) backup.delete()
                if (metadataBackup.exists()) metadataBackup.delete()
                staging = null
                metadataStaging = null
                runOnUiThread { notifyModelImportResult("success", "SHA-256 doğrulandı ve model yerleştirildi. Yayıncı kimliği ayrıca doğrulanmış değildir.") }
            } catch (error: Exception) {
                staging?.delete()
                metadataStaging?.delete()
                if (!newModelPlaced && modelTargetForRollback?.exists() == true) {
                    modelTargetForRollback?.delete()
                    modelBackupForRollback?.takeIf { it.exists() }?.renameTo(modelTargetForRollback!!)
                }
                metadataBackupForRollback?.takeIf { it.exists() }?.renameTo(metadataTargetForRollback!!)
                runOnUiThread { notifyModelImportResult("error", error.message ?: "Model içe aktarılamadı.") }
            }
        }
    }


    private fun inspectInstalledModel() {
        val dir = File(filesDir, "offline-models")
        val model = File(dir, MODEL_FILENAME)
        val metadataFile = File(dir, MODEL_METADATA_FILENAME)
        val result = try {
            if (!model.isFile || !metadataFile.isFile) {
                org.json.JSONObject().put("installed", false).put("integrity", "MISSING")
            } else {
                val metadata = org.json.JSONObject(metadataFile.readText(Charsets.UTF_8))
                val expected = metadata.optString("sha256")
                val expectedBytes = metadata.optLong("bytes", -1L)
                val digest = MessageDigest.getInstance("SHA-256")
                model.inputStream().buffered().use { input ->
                    val buffer = ByteArray(1024 * 1024)
                    while (true) { val n = input.read(buffer); if (n < 0) break; digest.update(buffer, 0, n) }
                }
                val actual = digest.digest().joinToString("") { "%02x".format(it) }
                val valid = expected.matches(Regex("[a-f0-9]{64}")) && actual == expected && model.length() == expectedBytes
                org.json.JSONObject().put("installed", true)
                    .put("integrity", if (valid) "VERIFIED_LOCAL" else "MISMATCH")
                    .put("bytes", model.length()).put("sha256", actual)
                    .put("publisherAuthenticityVerified", metadata.optBoolean("publisherAuthenticityVerified", false))
            }
        } catch (_: Exception) {
            org.json.JSONObject().put("installed", model.exists()).put("integrity", "ERROR")
        }
        runOnUiThread {
            if (::webView.isInitialized && isTrustedAppOrigin()) {
                webView.evaluateJavascript("window.dispatchEvent(new CustomEvent('burteks-ai-model-status',{detail:" + result.toString() + "}))", null)
            }
        }
    }

    private fun deleteInstalledModel() {
        val dir = File(filesDir, "offline-models")
        val model = File(dir, MODEL_FILENAME)
        val metadata = File(dir, MODEL_METADATA_FILENAME)
        val deleted = (!model.exists() || model.delete()) && (!metadata.exists() || metadata.delete())
        runOnUiThread { notifyModelImportResult(if (deleted) "success" else "error", if (deleted) "Model dosyası ve yerel bütünlük kaydı kaldırıldı." else "Model dosyası tamamen kaldırılamadı.") }
    }

    private inner class AndroidFileBridge {
        @JavascriptInterface
        fun saveTextFile(filename: String, content: String) {
            val contentBytes = content.toByteArray(Charsets.UTF_8)
            if (contentBytes.size > MAX_EXPORT_BYTES) {
                runOnUiThread { notifyExportResult("error") }
                return
            }
            runOnUiThread {
                if (!isTrustedAppOrigin()) return@runOnUiThread
                val safeName = if (filename.matches(Regex("[A-Za-z0-9._-]{1,80}"))) {
                    filename
                } else {
                    "burteks-ai-technical-drafts.json"
                }
                if (pendingExportContent != null) return@runOnUiThread
                pendingExportContent = contentBytes
                val intent = Intent(Intent.ACTION_CREATE_DOCUMENT).apply {
                    addCategory(Intent.CATEGORY_OPENABLE)
                    type = "application/json"
                    putExtra(Intent.EXTRA_TITLE, safeName)
                }
                try {
                    startActivityForResult(intent, EXPORT_FILE_REQUEST_CODE)
                } catch (_: Exception) {
                    pendingExportContent = null
                    notifyExportResult("error")
                }
            }
        }
    }

    @Deprecated("Deprecated by Android; retained for compatibility with older devices.")
    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        if (requestCode == FILE_CHOOSER_REQUEST_CODE) {
            val callback = filePathCallback
            filePathCallback = null
            val selectedFiles = if (resultCode == RESULT_OK && data != null) {
                WebChromeClient.FileChooserParams.parseResult(resultCode, data)
            } else {
                null
            }
            callback?.onReceiveValue(selectedFiles)
            return
        }

        if (requestCode == MODEL_IMPORT_REQUEST_CODE) {
            val expected = pendingModelSha256
            pendingModelSha256 = null
            val selected = if (resultCode == RESULT_OK) data?.data else null
            if (expected == null) notifyModelImportResult("error", "Doğrulama bilgisi bulunamadı.")
            else if (selected == null) notifyModelImportResult("cancelled", "Dosya seçimi iptal edildi.")
            else importSelectedModel(selected, expected)
            return
        }
        if (requestCode == EXPORT_FILE_REQUEST_CODE) {
            val content = pendingExportContent
            pendingExportContent = null
            val destination = if (resultCode == RESULT_OK) data?.data else null
            val exportResult = when {
                content == null -> "error"
                destination == null -> "cancelled"
                else -> try {
                    val output = contentResolver.openOutputStream(destination)
                        ?: throw IllegalStateException("The selected destination is unavailable.")
                    output.use { stream -> stream.write(content) }
                    "success"
                } catch (_: Exception) {
                    "error"
                }
            }
            notifyExportResult(exportResult)
            return
        }
        super.onActivityResult(requestCode, resultCode, data)
    }

    override fun onSaveInstanceState(outState: Bundle) {
        if (::webView.isInitialized) webView.saveState(outState)
        super.onSaveInstanceState(outState)
    }

    override fun onPause() {
        if (::webView.isInitialized) webView.onPause()
        super.onPause()
    }

    override fun onResume() {
        super.onResume()
        if (::webView.isInitialized) webView.onResume()
    }

    @Deprecated("Deprecated by Android; retained for compatibility with older devices.")
    override fun onBackPressed() {
        if (::webView.isInitialized && webView.canGoBack()) {
            webView.goBack()
        } else {
            super.onBackPressed()
        }
    }

    override fun onDestroy() {
        filePathCallback?.onReceiveValue(null)
        filePathCallback = null
        pendingExportContent = null
        pendingModelSha256 = null
        modelImportExecutor.shutdownNow()
        if (::webView.isInitialized) {
            webView.stopLoading()
            webView.destroy()
        }
        super.onDestroy()
    }
}
