package com.burteks.ai

import android.app.Activity
import android.Manifest
import android.content.pm.PackageManager
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import androidx.core.content.FileProvider
import android.graphics.BitmapFactory
import android.graphics.pdf.PdfRenderer
import android.util.Base64
import com.google.mlkit.vision.common.InputImage
import com.google.android.gms.tasks.Tasks
import com.google.mlkit.vision.text.TextRecognition
import com.google.mlkit.vision.text.TextRecognizer
import com.google.mlkit.vision.text.latin.TextRecognizerOptions
import android.app.AlertDialog
import android.content.ComponentCallbacks2
import android.content.Intent
import android.content.ClipData
import android.provider.MediaStore
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.ParcelFileDescriptor
import android.os.StatFs
import java.io.File
import java.security.MessageDigest
import java.util.Locale
import java.util.concurrent.Executors
import java.util.concurrent.TimeUnit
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
    private var speechRecognizer: SpeechRecognizer? = null
    private var pendingSpeechRequestId: String? = null
    private var textToSpeech: TextToSpeech? = null
    private var textToSpeechReady = false
    private var pendingTtsText: String? = null
    private var pendingTtsRequestId: String? = null
    private var pendingCameraCaptureFile: File? = null
    private var pendingCameraCaptureUri: Uri? = null
    private var pendingExportContent: ByteArray? = null
    @Volatile private var modelImportInProgress = false
    @Volatile private var pendingModelImportSession: CancellableModelImportSession? = null
    private var pendingModelSha256: String? = null
    private var pendingModelStaging: File? = null
    private var pendingModelBytes: Long? = null
    private val modelImportExecutor = Executors.newSingleThreadExecutor()
    private val offlineAiExecutor = Executors.newSingleThreadExecutor()
    private val ocrExecutor = Executors.newSingleThreadExecutor()
    private val textRecognizerDelegate = lazy { TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS) }
    private val textRecognizer: TextRecognizer by textRecognizerDelegate
    private var offlineAiEngine: OfflineAiEngine? = null
    @Volatile private var activityDestroyed = false;

    companion object {
        private const val FILE_CHOOSER_REQUEST_CODE = 4101
        private const val EXPORT_FILE_REQUEST_CODE = 4102
        private const val MODEL_IMPORT_REQUEST_CODE = 4103
        private const val MODEL_MANIFEST_IMPORT_REQUEST_CODE = 4104
        private const val SPEECH_PERMISSION_REQUEST_CODE = 4105
        private const val CAMERA_CAPTURE_REQUEST_CODE = 4106
        private const val MAX_MODEL_BYTES = 1_500_000_000L
        private const val MAX_MODEL_MANIFEST_BYTES = 64 * 1024
        private const val MODEL_FILENAME = "Qwen3-1.7B_dynamic_wi4b32_afp32.litertlm"
        private const val MODEL_METADATA_FILENAME = "model-integrity.json"
        private const val MAX_EXPORT_BYTES = 2_000_000
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        // Retry native cleanup retained by a previous Activity instance before loading a new model.
        offlineAiExecutor.execute {
            val cleanupFailure = OfflineAiDeferredCleanup.retry()
            if (cleanupFailure != null) {
                android.util.Log.e("TEXORA-AI", "Deferred offline model cleanup retry failed.", cleanupFailure)
            }
        }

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
            addJavascriptInterface(AndroidOcrBridge(), "AndroidOcrBridge")
            addJavascriptInterface(AndroidSpeechBridge(), "AndroidSpeechBridge")
            addJavascriptInterface(AndroidTtsBridge(), "AndroidTtsBridge")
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
                    if (fileChooserParams.isCaptureEnabled &&
                        fileChooserParams.acceptTypes.any { it.startsWith("image/") }
                    ) {
                        try {
                            val cameraIntent = Intent(MediaStore.ACTION_IMAGE_CAPTURE)
                            if (cameraIntent.resolveActivity(packageManager) != null) {
                                val cameraDirectory = File(cacheDir, "camera").apply { mkdirs() }
                                val captureFile = File.createTempFile("burteks-camera-", ".jpg", cameraDirectory)
                                val captureUri = FileProvider.getUriForFile(
                                    this@MainActivity,
                                    "$packageName.fileprovider",
                                    captureFile
                                )
                                pendingCameraCaptureFile = captureFile
                                pendingCameraCaptureUri = captureUri
                                cameraIntent.putExtra(MediaStore.EXTRA_OUTPUT, captureUri)
                                cameraIntent.clipData = ClipData.newUri(
                                    contentResolver,
                                    "BURTEKS-AI camera capture",
                                    captureUri
                                )
                                cameraIntent.addFlags(
                                    Intent.FLAG_GRANT_READ_URI_PERMISSION or
                                        Intent.FLAG_GRANT_WRITE_URI_PERMISSION
                                )
                                startActivityForResult(cameraIntent, CAMERA_CAPTURE_REQUEST_CODE)
                                return true
                            }
                        } catch (_: Exception) {
                            pendingCameraCaptureFile?.delete()
                            pendingCameraCaptureFile = null
                            pendingCameraCaptureUri = null
                        }
                    }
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
            return org.json.JSONObject()
                .put("sdk", Build.VERSION.SDK_INT)
                .put("abi", abi)
                .put("arm64", arm64)
                .put("totalRamBytes", info.totalMem)
                .put("availableRamBytes", info.availMem)
                .put("lowMemory", info.lowMemory)
                .put("freeAppStorageBytes", stat.availableBytes)
                .put("totalAppStorageBytes", stat.totalBytes)
                .toString()
        }
    }
    private inner class AndroidSpeechBridge {
        @JavascriptInterface
        fun startListening(requestId: String) {
            if (!isTrustedAppOrigin() || requestId.length !in 1..80) return
            runOnUiThread {
                if (ContextCompat.checkSelfPermission(this@MainActivity, Manifest.permission.RECORD_AUDIO)
                    != PackageManager.PERMISSION_GRANTED
                ) {
                    pendingSpeechRequestId = requestId
                    ActivityCompat.requestPermissions(
                        this@MainActivity,
                        arrayOf(Manifest.permission.RECORD_AUDIO),
                        SPEECH_PERMISSION_REQUEST_CODE
                    )
                } else {
                    startNativeSpeechRecognition(requestId)
                }
            }
        }

        @JavascriptInterface
        fun stopListening() {
            runOnUiThread { speechRecognizer?.stopListening() }
        }
    }

    private inner class AndroidTtsBridge {
        @JavascriptInterface
        fun speak(text: String, requestId: String) {
            if (!isTrustedAppOrigin() || requestId.length !in 1..80 || text.isBlank()) return
            runOnUiThread {
                pendingTtsText = text.take(4_000)
                pendingTtsRequestId = requestId
                if (textToSpeechReady) {
                    startTtsUtterance(pendingTtsText.orEmpty(), requestId)
                    return@runOnUiThread
                }
                if (textToSpeech == null) {
                    textToSpeech = TextToSpeech(this@MainActivity) { status ->
                        runOnUiThread {
                            val engine = textToSpeech
                            if (status != TextToSpeech.SUCCESS || engine == null || isFinishing || isDestroyed) {
                                finishTtsRequest(requestId, "error", "Android Türkçe ses motoru başlatılamadı.")
                                textToSpeechReady = false
                                return@runOnUiThread
                            }
                            val languageStatus = engine.setLanguage(Locale("tr", "TR"))
                            if (languageStatus == TextToSpeech.LANG_MISSING_DATA ||
                                languageStatus == TextToSpeech.LANG_NOT_SUPPORTED
                            ) {
                                finishTtsRequest(requestId, "error", "Cihazda Türkçe ses verisi desteklenmiyor.")
                                return@runOnUiThread
                            }
                            engine.setSpeechRate(1.0f)
                            engine.setOnUtteranceProgressListener(object : UtteranceProgressListener() {
                                override fun onStart(utteranceId: String?) {
                                    utteranceId?.let { finishTtsRequest(it, "speaking", "") }
                                }
                                override fun onDone(utteranceId: String?) {
                                    utteranceId?.let { finishTtsRequest(it, "done", "Seslendirme tamamlandı.") }
                                }
                                override fun onError(utteranceId: String?) {
                                    utteranceId?.let { finishTtsRequest(it, "error", "Yanıt seslendirilemedi.") }
                                }
                                override fun onError(utteranceId: String?, errorCode: Int) {
                                    utteranceId?.let { finishTtsRequest(it, "error", "Seslendirme hatası ($errorCode).") }
                                }
                            })
                            textToSpeechReady = true
                            val queuedText = pendingTtsText.orEmpty()
                            val queuedId = pendingTtsRequestId
                            if (queuedId != null && queuedText.isNotBlank()) startTtsUtterance(queuedText, queuedId)
                        }
                    }
                }
            }
        }

        @JavascriptInterface
        fun stop() {
            runOnUiThread { stopNativeTts() }
        }
    }

    private fun startTtsUtterance(text: String, requestId: String) {
        if (!isTrustedAppOrigin() || text.isBlank() || !textToSpeechReady) return
        val result = textToSpeech?.speak(text.take(4_000), TextToSpeech.QUEUE_FLUSH, null, requestId)
            ?: TextToSpeech.ERROR
        if (result == TextToSpeech.ERROR) finishTtsRequest(requestId, "error", "Seslendirme başlatılamadı.")
    }

    private fun finishTtsRequest(requestId: String, status: String, message: String) {
        if (!::webView.isInitialized || isFinishing || isDestroyed) return
        val detail = org.json.JSONObject()
            .put("requestId", requestId)
            .put("status", status)
            .put("message", message)
        runOnUiThread {
            if (::webView.isInitialized && !isFinishing && !isDestroyed && isTrustedAppOrigin()) {
                webView.evaluateJavascript(
                    "window.dispatchEvent(new CustomEvent('burteks-ai-tts-result',{detail:" + detail.toString() + "}))",
                    null
                )
            }
        }
        if (status == "done" || status == "error" || status == "stopped") {
            if (pendingTtsRequestId == requestId) {
                pendingTtsRequestId = null
                pendingTtsText = null
            }
        }
    }

    private fun stopNativeTts() {
        val requestId = pendingTtsRequestId
        pendingTtsText = null
        pendingTtsRequestId = null
        try { textToSpeech?.stop() } catch (_: Exception) { }
        if (requestId != null) finishTtsRequest(requestId, "stopped", "Seslendirme durduruldu.")
    }

    private fun startNativeSpeechRecognition(requestId: String) {
        if (!isTrustedAppOrigin()) return
        if (!SpeechRecognizer.isRecognitionAvailable(this)) {
            notifySpeechResult(requestId, "unavailable", "", "Bu cihazda sistem konuşma tanıma hizmeti bulunamadı.")
            return
        }
        try {
            speechRecognizer?.destroy()
            val recognizer = SpeechRecognizer.createSpeechRecognizer(this)
            speechRecognizer = recognizer
            recognizer.setRecognitionListener(object : RecognitionListener {
                override fun onReadyForSpeech(params: Bundle?) {
                    notifySpeechResult(requestId, "listening", "", "Dinleniyor…")
                }
                override fun onBeginningOfSpeech() {}
                override fun onRmsChanged(rmsdB: Float) {}
                override fun onBufferReceived(buffer: ByteArray?) {}
                override fun onEndOfSpeech() {}
                override fun onError(error: Int) {
                    val message = when (error) {
                        SpeechRecognizer.ERROR_AUDIO -> "Mikrofon sesi alınamadı."
                        SpeechRecognizer.ERROR_CLIENT -> "Ses tanıma isteği tamamlanamadı."
                        SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS -> "Mikrofon izni verilmedi."
                        SpeechRecognizer.ERROR_NETWORK, SpeechRecognizer.ERROR_NETWORK_TIMEOUT -> "Sistem konuşma hizmeti için ağ bağlantısı gerekli olabilir."
                        SpeechRecognizer.ERROR_NO_MATCH -> "Anlaşılır bir konuşma algılanmadı."
                        SpeechRecognizer.ERROR_RECOGNIZER_BUSY -> "Ses tanıma hizmeti meşgul."
                        SpeechRecognizer.ERROR_SPEECH_TIMEOUT -> "Konuşma algılanmadı."
                        else -> "Ses tanıma başarısız oldu ($error)."
                    }
                    notifySpeechResult(requestId, "error", "", message)
                    releaseSpeechRecognizer(recognizer)
                }
                override fun onResults(results: Bundle?) {
                    val spoken = results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)
                        ?.firstOrNull().orEmpty()
                    notifySpeechResult(
                        requestId,
                        if (spoken.isBlank()) "empty" else "success",
                        spoken,
                        if (spoken.isBlank()) "Konuşma metne dönüştürülemedi." else "Türkçe konuşma metne dönüştürüldü."
                    )
                    releaseSpeechRecognizer(recognizer)
                }
                override fun onPartialResults(partialResults: Bundle?) {}
                override fun onEvent(eventType: Int, params: Bundle?) {}
            })
            val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
                putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                putExtra(RecognizerIntent.EXTRA_LANGUAGE, "tr-TR")
                putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, "tr-TR")
                putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1)
                putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, false)
                putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, packageName)
            }
            recognizer.startListening(intent)
        } catch (error: Exception) {
            notifySpeechResult(requestId, "error", "", error.message ?: "Ses tanıma başlatılamadı.")
            speechRecognizer?.let { releaseSpeechRecognizer(it) }
        try { textToSpeech?.stop() } catch (_: Exception) { }
        try { textToSpeech?.shutdown() } catch (_: Exception) { }
        textToSpeech = null
        textToSpeechReady = false
        pendingTtsText = null
        pendingTtsRequestId = null
        }
    }

    private fun releaseSpeechRecognizer(recognizer: SpeechRecognizer) {
        if (speechRecognizer === recognizer) speechRecognizer = null
        try { recognizer.destroy() } catch (_: Exception) { }
    }

    private fun notifySpeechResult(requestId: String, status: String, text: String, message: String) {
        if (!::webView.isInitialized || isFinishing || isDestroyed) return
        val detail = org.json.JSONObject()
            .put("requestId", requestId)
            .put("status", status)
            .put("text", text.take(4_000))
            .put("message", message)
        runOnUiThread {
            if (::webView.isInitialized && !isFinishing && !isDestroyed && isTrustedAppOrigin()) {
                webView.evaluateJavascript(
                    "window.dispatchEvent(new CustomEvent('burteks-ai-speech-result',{detail:" + detail.toString() + "}))",
                    null
                )
            }
        }
    }

    override fun onRequestPermissionsResult(
        requestCode: Int,
        permissions: Array<out String>,
        grantResults: IntArray
    ) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        if (requestCode != SPEECH_PERMISSION_REQUEST_CODE) return
        val requestId = pendingSpeechRequestId
        pendingSpeechRequestId = null
        if (requestId.isNullOrBlank()) return
        if (grantResults.firstOrNull() == PackageManager.PERMISSION_GRANTED) {
            startNativeSpeechRecognition(requestId)
        } else {
            notifySpeechResult(requestId, "permission-denied", "", "Sesle giriş için mikrofon izni verilmedi.")
        }
    }

    private inner class AndroidOcrBridge {
        @JavascriptInterface
        fun recognizePdfBase64(encodedPdf: String, requestId: String) {
            if (!isTrustedAppOrigin()) return
            if (requestId.length !in 1..80 || encodedPdf.length > 5_500_000) {
                notifyOcrResult(requestId, "error", "", "PDF boyutu veya istek kimliği geçersiz.")
                return
            }
            ocrExecutor.execute {
                var tempPdf: File? = null
                var descriptor: ParcelFileDescriptor? = null
                var renderer: PdfRenderer? = null
                try {
                    val bytes = Base64.decode(encodedPdf, Base64.DEFAULT)
                    if (bytes.isEmpty() || bytes.size > 4_000_000) {
                        throw IllegalArgumentException("PDF 4 MB sınırını aşıyor.")
                    }
                    if (bytes.size < 5 || !bytes.copyOfRange(0, 5).toString(Charsets.US_ASCII).startsWith("%PDF-")) {
                        throw IllegalArgumentException("Geçersiz PDF dosyası.")
                    }
                    tempPdf = File.createTempFile("burteks-pdf-ocr-", ".pdf", cacheDir)
                    java.io.FileOutputStream(tempPdf).use { it.write(bytes) }
                    descriptor = ParcelFileDescriptor.open(tempPdf, ParcelFileDescriptor.MODE_READ_ONLY)
                    renderer = PdfRenderer(descriptor!!)
                    if (renderer!!.pageCount < 1) throw IllegalArgumentException("PDF sayfası bulunamadı.")
                    val output = StringBuilder()
                    val pagesToRead = minOf(renderer!!.pageCount, 10)
                    for (index in 0 until pagesToRead) {
                        val page = renderer!!.openPage(index)
                        try {
                            val scale = minOf(1f, 1600f / maxOf(page.width, page.height).toFloat())
                            val width = maxOf(1, (page.width * scale).toInt())
                            val height = maxOf(1, (page.height * scale).toInt())
                            val bitmap = android.graphics.Bitmap.createBitmap(
                                width, height, android.graphics.Bitmap.Config.ARGB_8888
                            )
                            try {
                                page.render(bitmap, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY)
                                val recognized = Tasks.await(
                                    textRecognizer.process(InputImage.fromBitmap(bitmap, 0)),
                                    30,
                                    TimeUnit.SECONDS
                                ).text.trim()
                                if (recognized.isNotEmpty()) {
                                    if (output.isNotEmpty()) output.append("\n")
                                    output.append("Sayfa ").append(index + 1).append(": ").append(recognized)
                                    if (output.length >= 12_000) break
                                }
                            } finally {
                                bitmap.recycle()
                            }
                        } finally {
                            page.close()
                        }
                    }
                    val extracted = output.toString().take(12_000)
                    notifyOcrResult(
                        requestId,
                        if (extracted.isBlank()) "empty" else "success",
                        extracted,
                        if (extracted.isBlank()) "İlk 10 PDF sayfasında okunabilir metin bulunamadı."
                        else if (renderer!!.pageCount > 10) "İlk 10 PDF sayfası OCR ile işlendi."
                        else "PDF sayfa OCR işlemi tamamlandı."
                    )
                } catch (error: Exception) {
                    notifyOcrResult(requestId, "error", "", error.message ?: "PDF OCR işlemi başarısız.")
                } finally {
                    try { renderer?.close() } catch (_: Exception) { }
                    try { descriptor?.close() } catch (_: Exception) { }
                    tempPdf?.delete()
                }
            }
        }

        @JavascriptInterface
        fun recognizeBase64(encodedImage: String, requestId: String) {
            if (!isTrustedAppOrigin()) return
            if (requestId.length !in 1..80 || encodedImage.length > 5_500_000) {
                notifyOcrResult(requestId, "error", "", "Görsel boyutu veya istek kimliği geçersiz.")
                return
            }
            ocrExecutor.execute {
                try {
                    val bytes = Base64.decode(encodedImage, Base64.DEFAULT)
                    if (bytes.isEmpty() || bytes.size > 4_000_000) {
                        throw IllegalArgumentException("Görsel 4 MB sınırını aşıyor.")
                    }
                    val imageBitmap = BitmapFactory.decodeByteArray(bytes, 0, bytes.size)
                        ?: throw IllegalArgumentException("Görsel çözümlenemedi.")
                    try {
                        val result = Tasks.await(
                            textRecognizer.process(InputImage.fromBitmap(imageBitmap, 0)),
                            30,
                            TimeUnit.SECONDS
                        )
                        val extracted = result.text.take(12_000)
                        notifyOcrResult(
                            requestId,
                            if (extracted.isBlank()) "empty" else "success",
                            extracted,
                            if (extracted.isBlank()) "Görselde okunabilir metin bulunamadı." else "Türkçe/Latin metin tanıma tamamlandı."
                        )
                    } finally {
                        imageBitmap.recycle()
                    }
                } catch (error: Exception) {
                    notifyOcrResult(requestId, "error", "", error.message ?: "Görsel OCR işlemi başarısız.")
                }
            }
        }
    }

    private fun notifyOcrResult(requestId: String, status: String, text: String, message: String) {
        if (!::webView.isInitialized || isFinishing || isDestroyed) return
        val detail = org.json.JSONObject()
            .put("requestId", requestId)
            .put("status", status)
            .put("text", text.take(12_000))
            .put("message", message)
        runOnUiThread {
            if (::webView.isInitialized && !isFinishing && !isDestroyed && isTrustedAppOrigin()) {
                webView.evaluateJavascript(
                    "window.dispatchEvent(new CustomEvent('burteks-ai-ocr-result',{detail:" + detail.toString() + "}))",
                    null
                )
            }
        }
    }

    private inner class AndroidOfflineModelBridge {
        @JavascriptInterface
        fun getModelStatus() {
            if (!isTrustedAppOrigin()) return
            enqueueModelImportTask { inspectInstalledModel() }
        }

        @JavascriptInterface
        fun getRuntimeStatus() {
            if (!isTrustedAppOrigin()) return
            enqueueOfflineAiTask {
                val loaded = offlineAiEngine?.isLoaded() == true
                notifyOfflineAiRuntime(if (loaded) "loaded" else "unloaded",
                    if (loaded) "Çevrimdışı model bellekte hazır." else "Çevrimdışı model belleğe yüklenmedi.")
            }
        }

        @JavascriptInterface
        fun loadModel() {
            if (!isTrustedAppOrigin()) return
            enqueueOfflineAiTask {
                try {
                    val engine = offlineAiEngine ?: OfflineAiEngine(
                        this@MainActivity,
                        OfflineAiModelTrustGate.fromPinnedPublisherConfig()
                    )
                    engine.load(File(filesDir, "offline-models/" + MODEL_FILENAME))
                    offlineAiEngine = engine
                    notifyOfflineAiRuntime("loaded", "Uygulamaya sabitlenmiş SHA-256 özeti ve dosya boyutu yeniden doğrulandı; çevrimdışı model belleğe yüklendi.")
                } catch (error: Exception) {
                    notifyOfflineAiRuntime("error", error.message ?: "Çevrimdışı model yüklenemedi.")
                }
            }
        }

        @JavascriptInterface
        fun generate(prompt: String, requestId: String) {
            if (!isTrustedAppOrigin()) return
            if (requestId.isBlank() || requestId.length > 96 || !requestId.matches(Regex("[A-Za-z0-9._:-]+"))) return
            if (prompt.isBlank() || prompt.length > 7600) {
                notifyOfflineAiRuntime("error", "Kaynaklı öğretmen isteği boş olmamalı ve 7.600 karakteri aşmamalıdır.", requestId = requestId)
                return
            }
            enqueueOfflineAiTask {
                try {
                    val engine = offlineAiEngine ?: throw IllegalStateException("Önce doğrulanmış modeli yükleyin.")
                    val response = engine.generate(prompt)
                    notifyOfflineAiRuntime("generated", "Çevrimdışı yanıt hazır.", response, requestId)
                } catch (error: Exception) {
                    notifyOfflineAiRuntime("error", error.message ?: "Çevrimdışı yanıt üretilemedi.", requestId = requestId)
                }
            }
        }

        @JavascriptInterface
        fun unloadModel() {
            if (!isTrustedAppOrigin()) return
            enqueueOfflineAiTask {
                try {
                    offlineAiEngine?.unload()
                    offlineAiEngine = null
                    notifyOfflineAiRuntime("unloaded", "Model bellekten kapatıldı.")
                } catch (error: Exception) {
                    notifyOfflineAiRuntime("error", error.message ?: "Model kapatılamadı.")
                }
            }
        }

        @JavascriptInterface
        fun removeModel() {
            runOnUiThread {
                if (!isTrustedAppOrigin()) return@runOnUiThread
                AlertDialog.Builder(this@MainActivity)
                    .setTitle("Çevrimdışı modeli kaldır")
                    .setMessage("Model dosyası ve yerel bütünlük kaydı silinecek. Devam edilsin mi?")
                    .setPositiveButton("Kaldır") { _, _ ->
                        enqueueOfflineAiTask {
                            val cleanupFailure = OfflineAiResourceCleanup().closeBeforeRelease(
                                closeResource = { offlineAiEngine?.unload() },
                                releaseReference = { offlineAiEngine = null }
                            )
                            if (cleanupFailure != null) {
                                notifyOfflineAiRuntime(
                                    "error",
                                    "Model kaynakları kapatılamadığı için dosyalar silinmedi. Bellek temizliği tamamlandıktan sonra yeniden deneyin."
                                )
                                return@enqueueOfflineAiTask
                            }
                            enqueueModelImportTask { deleteInstalledModel() }
                        }
                    }
                    .setNegativeButton("Vazgeç", null)
                    .show()
            }
        }

        @JavascriptInterface
        fun openModelSource() {
            if (!isTrustedAppOrigin()) return
            runOnUiThread {
                if (!isTrustedAppOrigin()) return@runOnUiThread
                try {
                    val source = Uri.parse(PinnedOfflineModelArtifact.SOURCE_URL)
                    if (source.scheme != "https" || source.host != "huggingface.co") {
                        throw IllegalStateException("Model kaynağı güvenli değil.")
                    }
                    startActivity(Intent(Intent.ACTION_VIEW, source))
                } catch (_: Exception) {
                    notifyModelImportResult("error", "Model kaynağı açılamadı. Tarayıcınızdan sonra tekrar deneyebilirsiniz.")
                }
            }
        }

        @JavascriptInterface
        fun cancelModelImport() {
            if (!isTrustedAppOrigin()) return
            pendingModelImportSession?.cancel()
        }

        @JavascriptInterface
        fun importModel() {
            if (!isTrustedAppOrigin()) return
            runOnUiThread {
                if (!isTrustedAppOrigin() || modelImportInProgress) return@runOnUiThread
                modelImportInProgress = true
                val accepted = enqueueOfflineAiTask {
                    try {
                        offlineAiEngine?.unload()
                        offlineAiEngine = null
                        runOnUiThread {
                            if (activityDestroyed || !isTrustedAppOrigin()) {
                                modelImportInProgress = false
                                notifyModelImportResult("error", "Güvenilir uygulama ekranı etkin değil.")
                                return@runOnUiThread
                            }
                            val intent = Intent(Intent.ACTION_OPEN_DOCUMENT).apply {
                                addCategory(Intent.CATEGORY_OPENABLE)
                                type = "*/*"
                            }
                            try { startActivityForResult(intent, MODEL_IMPORT_REQUEST_CODE) }
                            catch (_: Exception) {
                                modelImportInProgress = false
                                notifyModelImportResult("error", "Dosya seçicisi açılamadı.")
                            }
                        }
                    } catch (error: Exception) {
                        modelImportInProgress = false
                        runOnUiThread { notifyModelImportResult("error", error.message ?: "Model kapatılamadı.") }
                    }
                }
                if (!accepted) {
                    modelImportInProgress = false
                    notifyModelImportResult("error", "Model işlemi başlatılamadı. Ekranı yeniden açıp tekrar deneyin.")
                }
            }
        }
    }

    private fun notifyOfflineAiRuntime(status: String, message: String, output: String? = null, requestId: String? = null) {
        if (activityDestroyed || !::webView.isInitialized) return
        val detail = org.json.JSONObject()
            .put("status", status)
            .put("message", message)
        if (output != null) detail.put("output", output)
        if (!requestId.isNullOrBlank()) detail.put("requestId", requestId)
        runOnUiThread {
            if (::webView.isInitialized && isTrustedAppOrigin()) {
                webView.evaluateJavascript(
                    "window.dispatchEvent(new CustomEvent('burteks-ai-runtime',{detail:" + detail.toString() + "}))",
                    null
                )
            }
        }
    }

    private fun notifyModelImportResult(status: String, message: String) {
        if (activityDestroyed || !::webView.isInitialized || !isTrustedAppOrigin()) return
        val safeStatus = when (status) {
            "success" -> "success"
            "cancelled" -> "cancelled"
            "pending" -> "pending"
            else -> "error"
        }
        val safeMessage = org.json.JSONObject.quote(message)
        webView.evaluateJavascript("window.dispatchEvent(new CustomEvent('burteks-ai-model-import',{detail:{status:'" + safeStatus + "',message:" + safeMessage + "}}))", null)
    }

    private fun finishPinnedModelImport(
        staging: File,
        actualSha256: String,
        actualBytes: Long,
        session: CancellableModelImportSession
    ) {
        var metadataTemp: File? = null
        var modelBackup: File? = null
        var metadataBackup: File? = null
        var modelTarget: File? = null
        var metadataTarget: File? = null
        var newModelPlaced = false
        var newMetadataPlaced = false
        try {
            session.throwIfCancelled()
            if (!PinnedOfflineModelArtifact.matchesDigest(actualSha256, actualBytes)) {
                throw IllegalStateException("Seçilen dosya, uygulamaya sabitlenmiş LiteRT Community Qwen3 modelinin SHA-256 özeti veya boyutuyla eşleşmiyor.")
            }

            val dir = File(filesDir, "offline-models")
            val metadataFileTemp = File(dir, ".metadata-" + System.nanoTime() + ".part")
            metadataTemp = metadataFileTemp
            metadataFileTemp.writeText(PinnedOfflineModelArtifact.createMetadata().toString(), Charsets.UTF_8)
            if (!OfflineAiModelTrustGate.fromPinnedPublisherConfig()
                    .verify(staging, metadataFileTemp, PinnedOfflineModelArtifact.FILE_NAME)
            ) {
                throw IllegalStateException("Modelin uygulamaya sabitlenmiş SHA-256 özeti doğrulanamadı; kurulum iptal edildi.")
            }

            val target = File(dir, PinnedOfflineModelArtifact.FILE_NAME)
            val targetMetadata = File(dir, MODEL_METADATA_FILENAME)
            val backup = File(dir, ".previous-model.bak")
            val metadataBackupFile = File(dir, ".previous-metadata.bak")
            modelTarget = target
            metadataTarget = targetMetadata
            modelBackup = backup
            metadataBackup = metadataBackupFile

            session.throwIfCancelled()
            if (backup.exists() && !backup.delete()) throw IllegalStateException("Önceki model yedeği temizlenemedi.")
            if (metadataBackupFile.exists() && !metadataBackupFile.delete()) throw IllegalStateException("Önceki metadata yedeği temizlenemedi.")
            if (target.exists() && !target.renameTo(backup)) throw IllegalStateException("Mevcut model yedeklenemedi.")
            if (targetMetadata.exists() && !targetMetadata.renameTo(metadataBackupFile)) {
                if (backup.exists()) backup.renameTo(target)
                throw IllegalStateException("Mevcut model metadata yedeklenemedi.")
            }
            session.throwIfCancelled()
            if (!staging.renameTo(target)) throw IllegalStateException("Model dosyası atomik olarak yerleştirilemedi.")
            newModelPlaced = true
            session.throwIfCancelled()
            if (!metadataFileTemp.renameTo(targetMetadata)) throw IllegalStateException("Model doğrulama kaydı atomik olarak yerleştirilemedi.")
            newMetadataPlaced = true

            session.throwIfCancelled()
            backup.delete()
            metadataBackupFile.delete()
            runOnUiThread {
                notifyModelImportResult(
                    "success",
                    "LiteRT Community Qwen3 modeli, uygulamaya sabitlenmiş SHA-256 özeti ve dosya boyutuyla eşleşti; kuruldu. Model henüz bu cihazda inference testinden geçmedi."
                )
            }
        } catch (error: Exception) {
            metadataTemp?.delete()
            if (newMetadataPlaced) metadataTarget?.delete()
            if (newModelPlaced) modelTarget?.delete()
            modelBackup?.takeIf { it.exists() }?.renameTo(modelTarget!!)
            metadataBackup?.takeIf { it.exists() }?.renameTo(metadataTarget!!)
            staging.delete()
            if (session.isCancelled()) {
                if (!activityDestroyed) runOnUiThread {
                    notifyModelImportResult("cancelled", "Model kurulumu iptal edildi; önceki model varsa geri yüklendi.")
                }
            } else if (!activityDestroyed) {
                runOnUiThread {
                    notifyModelImportResult("error", error.message ?: "Sabitlenmiş model kurulamadı.")
                }
            }
        } finally {
            pendingModelStaging = null
            pendingModelBytes = null
            pendingModelSha256 = null
            modelImportInProgress = false
        }
    }

    private fun stageSelectedModel(uri: Uri) {
        val session = CancellableModelImportSession()
        pendingModelImportSession = session
        modelImportExecutor.execute {
            var staging: File? = null
            try {
                session.throwIfCancelled()
                val dir = File(filesDir, "offline-models")
                if (!dir.exists() && !dir.mkdirs()) throw IllegalStateException("Model klasörü oluşturulamadı.")
                dir.listFiles()?.filter { it.name.startsWith(".model-") && it.name.endsWith(".part") }?.forEach { it.delete() }
                val tempFile = File(dir, ".model-" + System.nanoTime() + ".part")
                staging = tempFile
                val digest = MessageDigest.getInstance("SHA-256")
                var total = 0L
                val source = contentResolver.openInputStream(uri) ?: throw IllegalStateException("Model dosyası okunamadı.")
                session.attach(source)
                try {
                    source.use { input -> tempFile.outputStream().buffered().use { output ->
                        val buffer = ByteArray(1024 * 1024)
                        while (true) {
                            session.throwIfCancelled()
                            val count = input.read(buffer)
                            if (count < 0) break
                            total += count
                            if (total > MAX_MODEL_BYTES) throw IllegalStateException("Model 1,5 GB sınırını aşıyor.")
                            if (StatFs(filesDir.absolutePath).availableBytes < count + 32L * 1024L * 1024L) {
                                throw IllegalStateException("Depolama alanı yetersiz.")
                            }
                            digest.update(buffer, 0, count)
                            output.write(buffer, 0, count)
                        }
                        output.flush()
                    } }
                } finally {
                    session.detach(source)
                }
                session.throwIfCancelled()
                val actual = digest.digest().joinToString("") { "%02x".format(it) }

                if (!isTrustedAppOrigin()) {
                    throw IllegalStateException("Güvenilir uygulama ekranı etkin değil.")
                }
                finishPinnedModelImport(tempFile, actual, total, session)
            } catch (error: Exception) {
                staging?.delete()
                pendingModelSha256 = null
                modelImportInProgress = false
                if (session.isCancelled()) {
                    if (!activityDestroyed) runOnUiThread {
                        notifyModelImportResult("cancelled", "Model içe aktarma kullanıcı tarafından iptal edildi; geçici dosya temizlendi.")
                    }
                } else if (!activityDestroyed) {
                    runOnUiThread { notifyModelImportResult("error", error.message ?: "Model dosyası doğrulanamadı.") }
                }
            } finally {
                if (pendingModelImportSession === session) pendingModelImportSession = null
            }
        }
    }


    private fun finishSignedModelImport(manifestUri: Uri) {
        modelImportExecutor.execute {
            val staging = pendingModelStaging
            val expectedSha256 = pendingModelSha256
            val expectedBytes = pendingModelBytes
            var metadataStaging: File? = null
            var modelBackup: File? = null
            var metadataBackup: File? = null
            var modelTarget: File? = null
            var metadataTarget: File? = null
            var newModelPlaced = false
            var newMetadataPlaced = false
            try {
                if (staging == null || expectedSha256 == null || expectedBytes == null || !staging.isFile) {
                    throw IllegalStateException("Bekleyen model içe aktarma oturumu bulunamadı.")
                }

                val manifestBytes = java.io.ByteArrayOutputStream().use { output ->
                    val input = contentResolver.openInputStream(manifestUri)
                        ?: throw IllegalStateException("Manifest dosyası okunamadı.")
                    input.use { stream ->
                        val buffer = ByteArray(8192)
                        var total = 0
                        while (true) {
                            val count = stream.read(buffer)
                            if (count < 0) break
                            total += count
                            if (total > MAX_MODEL_MANIFEST_BYTES) {
                                throw IllegalStateException("İmzalı manifest 64 KB sınırını aşıyor.")
                            }
                            output.write(buffer, 0, count)
                        }
                    }
                    output.toByteArray()
                }
                val manifest = org.json.JSONObject(String(manifestBytes, Charsets.UTF_8))
                if (manifest.optInt("schemaVersion", -1) != 1 ||
                    manifest.optString("signatureAlgorithm") != "SHA256withECDSA"
                ) {
                    throw IllegalStateException("Desteklenmeyen imzalı manifest şeması veya algoritması.")
                }

                val keyId = manifest.optString("publisherKeyId")
                val signedPayload = manifest.optString("signedManifestPayload")
                val signature = manifest.optString("publisherSignatureBase64")
                if (keyId.isBlank() || signedPayload.isBlank() || signature.isBlank()) {
                    throw IllegalStateException("Yayıncı kimliği, imzalı içerik veya imza eksik.")
                }

                val dir = File(filesDir, "offline-models")
                val metadataTemp = File(dir, ".metadata-" + System.nanoTime() + ".part")
                metadataStaging = metadataTemp
                val metadata = org.json.JSONObject()
                    .put("schemaVersion", 1)
                    .put("filename", MODEL_FILENAME)
                    .put("sha256", expectedSha256)
                    .put("bytes", expectedBytes)
                    .put("publisherKeyId", keyId)
                    .put("signedManifestPayload", signedPayload)
                    .put("publisherSignatureBase64", signature)
                    .put("signatureAlgorithm", "SHA256withECDSA")
                    .put("verifiedAtImport", true)
                    .put("publisherAuthenticityVerified", false)
                    .put("importedAtEpochMs", System.currentTimeMillis())
                metadataTemp.writeText(metadata.toString(), Charsets.UTF_8)

                if (configuredPublisherSignatureVerifierOrNull() == null) {
                    throw IllegalStateException("Bu Android sürümünde yayıncı public key tanımlı değil; model kurulumu kapalı.")
                }
                val trustGate = OfflineAiModelTrustGate.fromPinnedPublisherConfig()
                if (!trustGate.verify(staging, metadataTemp, MODEL_FILENAME)) {
                    throw IllegalStateException("Yayıncı imzası veya imzalı manifest doğrulanamadı. Model kurulmadı.")
                }
                metadata.put("publisherAuthenticityVerified", true)
                metadataTemp.writeText(metadata.toString(), Charsets.UTF_8)

                val target = File(dir, MODEL_FILENAME)
                val metadataFile = File(dir, MODEL_METADATA_FILENAME)
                val backup = File(dir, ".previous-model.bak")
                val metadataBackupFile = File(dir, ".previous-metadata.bak")
                modelTarget = target
                metadataTarget = metadataFile
                modelBackup = backup
                metadataBackup = metadataBackupFile

                if (backup.exists() && !backup.delete()) throw IllegalStateException("Önceki model yedeği temizlenemedi.")
                if (metadataBackupFile.exists() && !metadataBackupFile.delete()) throw IllegalStateException("Önceki metadata yedeği temizlenemedi.")
                if (target.exists() && !target.renameTo(backup)) throw IllegalStateException("Mevcut model yedeklenemedi.")
                if (metadataFile.exists() && !metadataFile.renameTo(metadataBackupFile)) {
                    if (backup.exists()) backup.renameTo(target)
                    throw IllegalStateException("Mevcut model metadata yedeklenemedi.")
                }
                if (!staging.renameTo(target)) throw IllegalStateException("Model dosyası atomik olarak yerleştirilemedi.")
                newModelPlaced = true
                if (!metadataTemp.renameTo(metadataFile)) throw IllegalStateException("İmzalı metadata atomik olarak yerleştirilemedi.")
                newMetadataPlaced = true

                if (backup.exists()) backup.delete()
                if (metadataBackupFile.exists()) metadataBackupFile.delete()
                pendingModelStaging = null
                pendingModelBytes = null
                pendingModelSha256 = null
                modelImportInProgress = false
                metadataStaging = null
                runOnUiThread {
                    notifyModelImportResult("success", "Model dosyası, SHA-256 özeti ve yayıncı imzası doğrulandı. Model henüz fiziksel cihaz testinden geçmedi.")
                }
            } catch (error: Exception) {
                metadataStaging?.delete()
                if (newMetadataPlaced) metadataTarget?.delete()
                if (newModelPlaced) modelTarget?.delete()
                modelBackup?.takeIf { it.exists() }?.renameTo(modelTarget!!)
                metadataBackup?.takeIf { it.exists() }?.renameTo(metadataTarget!!)
                staging?.delete()
                pendingModelStaging = null
                pendingModelBytes = null
                pendingModelSha256 = null
                modelImportInProgress = false
                runOnUiThread { notifyModelImportResult("error", error.message ?: "İmzalı model içe aktarılamadı.") }
            }
        }
    }


    private fun inspectInstalledModel() {
        val dir = File(filesDir, "offline-models")
        val model = File(dir, MODEL_FILENAME)
        val metadataFile = File(dir, MODEL_METADATA_FILENAME)
        val publisherKeyConfigured = configuredPublisherSignatureVerifierOrNull() != null
        val result = try {
            if (!model.isFile || !metadataFile.isFile) {
                org.json.JSONObject().put("installed", false).put("integrity", "MISSING")
                    .put("publisherKeyConfigured", publisherKeyConfigured)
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
                val modelTrustVerified = valid && OfflineAiModelTrustGate.fromPinnedPublisherConfig().verify(model, metadataFile, MODEL_FILENAME)
                org.json.JSONObject().put("installed", true)
                    .put("integrity", if (valid) "VERIFIED_LOCAL" else "MISMATCH")
                    .put("bytes", model.length()).put("sha256", actual)
                    .put("modelTrustVerified", modelTrustVerified)
                    .put("publisherKeyConfigured", publisherKeyConfigured)
            }
        } catch (_: Exception) {
            org.json.JSONObject().put("installed", model.exists()).put("integrity", "ERROR")
                .put("publisherKeyConfigured", publisherKeyConfigured)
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
        if (requestCode == CAMERA_CAPTURE_REQUEST_CODE) {
            val callback = filePathCallback
            filePathCallback = null
            val captureUri = pendingCameraCaptureUri
            val captureFile = pendingCameraCaptureFile
            pendingCameraCaptureUri = null
            pendingCameraCaptureFile = null
            if (resultCode == RESULT_OK && captureUri != null && captureFile?.length()?.let { it > 0L } == true) {
                callback?.onReceiveValue(arrayOf(captureUri))
            } else {
                callback?.onReceiveValue(null)
                captureFile?.delete()
            }
            return
        }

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
            val selected = if (resultCode == RESULT_OK) data?.data else null
            if (!modelImportInProgress) {
                notifyModelImportResult("error", "Bekleyen model içe aktarma işlemi bulunamadı.")
            } else if (selected == null) {
                modelImportInProgress = false
                pendingModelSha256 = null
                notifyModelImportResult("cancelled", "Model dosyası seçimi iptal edildi.")
            } else stageSelectedModel(selected)
            return
        }

        if (requestCode == MODEL_MANIFEST_IMPORT_REQUEST_CODE) {
            val selected = if (resultCode == RESULT_OK) data?.data else null
            if (selected == null) {
                pendingModelStaging?.delete()
                pendingModelStaging = null
                pendingModelBytes = null
                pendingModelSha256 = null
                modelImportInProgress = false
                notifyModelImportResult("cancelled", "İmzalı manifest seçimi iptal edildi; model kurulmadı.")
            } else finishSignedModelImport(selected)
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

    override fun onTrimMemory(level: Int) {
        super.onTrimMemory(level)
        if (level >= ComponentCallbacks2.TRIM_MEMORY_RUNNING_CRITICAL) {
            releaseOfflineAiForMemoryPressure()
        }
    }

    override fun onLowMemory() {
        super.onLowMemory()
        releaseOfflineAiForMemoryPressure()
    }

    private fun enqueueModelImportTask(task: () -> Unit): Boolean {
        if (activityDestroyed) return false
        return try {
            modelImportExecutor.execute {
                if (!activityDestroyed) task()
            }
            true
        } catch (_: java.util.concurrent.RejectedExecutionException) {
            false
        }
    }
    private fun enqueueOfflineAiTask(task: () -> Unit): Boolean {
        if (activityDestroyed) return false
        return try {
            offlineAiExecutor.execute {
                if (!activityDestroyed) task()
            }
            true
        } catch (_: java.util.concurrent.RejectedExecutionException) {
            false
        }
    }

    private fun releaseOfflineAiForMemoryPressure() {
        enqueueOfflineAiTask {
            val engine = offlineAiEngine ?: return@enqueueOfflineAiTask
            val cleanupFailure = OfflineAiResourceCleanup().closeBeforeRelease(
                closeResource = { engine.unload() },
                releaseReference = {
                    if (offlineAiEngine === engine) offlineAiEngine = null
                }
            )
            if (cleanupFailure == null) {
                notifyOfflineAiRuntime("unloaded", "Android bellek baskısı nedeniyle çevrimdışı model güvenli biçimde kapatıldı.")
            } else {
                // Keep the engine reference so its resource cleanup can be retried.
                notifyOfflineAiRuntime("error", "Bellek baskısı sırasında model kaynakları tamamen kapatılamadı; yeniden denenecek.")
            }
        }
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
        activityDestroyed = true
        filePathCallback?.onReceiveValue(null)
        filePathCallback = null
        pendingSpeechRequestId = null
        speechRecognizer?.let { releaseSpeechRecognizer(it) }
        pendingCameraCaptureFile?.delete()
        pendingCameraCaptureFile = null
        pendingCameraCaptureUri = null
        pendingExportContent = null
        pendingModelSha256 = null
        modelImportInProgress = false
        pendingModelImportSession?.cancel()
        pendingModelImportSession = null
        pendingModelStaging?.delete()
        pendingModelStaging = null
        pendingModelBytes = null
        modelImportExecutor.shutdownNow()
        if (textRecognizerDelegate.isInitialized()) {
            try {
                // OCR jobs are serialized and awaited; close only after queued work completes.
                ocrExecutor.execute { textRecognizer.close() }
            } catch (_: java.util.concurrent.RejectedExecutionException) {
                // The executor may already be shutting down.
            }
        }
        ocrExecutor.shutdown()
        offlineAiExecutor.execute {
            val engine = offlineAiEngine ?: return@execute
            val cleanupFailure = OfflineAiResourceCleanup().closeBeforeRelease(
                closeResource = { engine.unload() },
                releaseReference = {
                    if (offlineAiEngine === engine) offlineAiEngine = null
                }
            )
            if (cleanupFailure != null) {
                // Transfer ownership to process scope so a later Activity can retry cleanup.
                OfflineAiDeferredCleanup.retain(engine)
                android.util.Log.e(
                    "TEXORA-AI",
                    "Offline model cleanup failed during Activity destruction; process-level retry retained the engine.",
                    cleanupFailure
                )
            }
        }
        offlineAiExecutor.shutdown()
        if (::webView.isInitialized) {
            webView.stopLoading()
            webView.destroy()
        }
        super.onDestroy()
    }
}
