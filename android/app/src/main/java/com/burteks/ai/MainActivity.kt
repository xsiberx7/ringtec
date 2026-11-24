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
import java.util.concurrent.atomic.AtomicBoolean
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
    @Volatile private var modelRemovalInProgress = false
    private var pendingModelSha256: String? = null
    private var pendingModelStaging: File? = null
    private var pendingModelBytes: Long? = null
    private val modelImportExecutor = Executors.newSingleThreadExecutor()
    private val offlineAiExecutor = Executors.newSingleThreadExecutor()
    private val offlineAiGenerationInProgress = AtomicBoolean(false)
    @Volatile private var offlineAiShuttingDown = false
    private val ocrExecutor = Executors.newSingleThreadExecutor()
    private val textRecognizerDelegate = lazy { TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS) }
    private val textRecognizer: TextRecognizer by textRecognizerDelegate
    @Volatile private var offlineAiEngine: OfflineAiEngine? = null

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
            if (modelImportInProgress || modelRemovalInProgress) {
                notifyOfflineAiRuntime("busy", "Model aktarımı veya kaldırma işlemi sürerken model yüklenemez.")
                return
            }
            if (!enqueueOfflineAiTask {
                if (modelImportInProgress || modelRemovalInProgress) {
                    notifyOfflineAiRuntime("busy", "Model aktarımı veya kaldırma işlemi sürerken model yüklenemez.")
                    return@enqueueOfflineAiTask
                }
                try {
                    val existing = offlineAiEngine
                    if (existing != null && existing.isLoaded()) {
                        notifyOfflineAiRuntime("loaded", "Çevrimdışı model zaten bellekte hazır; tekrar yükleme yapılmadı.")
                        return@enqueueOfflineAiTask
                    }
                    val engine = existing ?: OfflineAiEngine(
                        this@MainActivity,
                        OfflineAiModelTrustGate.fromPinnedPublisherConfig()
                    )
                    engine.load(File(filesDir, "offline-models/" + MODEL_FILENAME))
                    offlineAiEngine = engine
                    notifyOfflineAiRuntime("loaded", "Yayıncı imzası doğrulandı; çevrimdışı model belleğe yüklendi.")
                } catch (error: Exception) {
                    try { offlineAiEngine?.unload() } catch (_: Exception) { }
                    offlineAiEngine = null
                    notifyOfflineAiRuntime("error", error.message ?: "Çevrimdışı model yüklenemedi; motor temizlendi.")
                }
            }) {
                notifyOfflineAiRuntime("error", "Çevrimdışı model yükleme görevi başlatılamadı.")
            }

        }

        @JavascriptInterface
        fun generate(prompt: String) {
            if (!isTrustedAppOrigin() || offlineAiShuttingDown) return
            if (modelImportInProgress || modelRemovalInProgress) {
                notifyOfflineAiRuntime("busy", "Model aktarımı veya kaldırma işlemi sürerken yanıt üretilemez.")
                return
            }
            if (prompt.isBlank() || prompt.length > 7600) {
                notifyOfflineAiRuntime("error", "Kaynaklı öğretmen isteği boş olmamalı ve 7.600 karakteri aşmamalıdır.")
                return
            }
            if (!offlineAiGenerationInProgress.compareAndSet(false, true)) {
                notifyOfflineAiRuntime("busy", "Önceki çevrimdışı yanıt tamamlanana kadar bekleyin.")
                return
            }
            try {
                offlineAiExecutor.execute {
                    try {
                        if (offlineAiShuttingDown) return@execute
                        if (modelImportInProgress || modelRemovalInProgress) {
                            notifyOfflineAiRuntime("busy", "Model aktarımı veya kaldırma işlemi sürerken yanıt üretilemez.")
                            return@execute
                        }
                        val engine = offlineAiEngine ?: throw IllegalStateException("Önce doğrulanmış modeli yükleyin.")
                        val response = engine.generate(prompt)
                        if (!offlineAiShuttingDown) {
                            notifyOfflineAiRuntime("generated", "Çevrimdışı yanıt hazır.", response)
                        }
                    } catch (error: Exception) {
                        try { offlineAiEngine?.unload() } catch (_: Exception) { }
                        offlineAiEngine = null
                        if (!offlineAiShuttingDown) {
                            notifyOfflineAiRuntime("error", error.message ?: "Çevrimdışı yanıt üretilemedi; motor temizlendi.")
                        }
                    } finally {
                        offlineAiGenerationInProgress.set(false)
                    }
                }
            } catch (_: java.util.concurrent.RejectedExecutionException) {
                offlineAiGenerationInProgress.set(false)
            }
        }

        @JavascriptInterface
        fun unloadModel() {
            if (!isTrustedAppOrigin() || offlineAiShuttingDown) return
            if (modelImportInProgress || modelRemovalInProgress) {
                notifyOfflineAiRuntime("busy", "Model aktarımı veya kaldırma işlemi sürerken model kapatılamaz.")
                return
            }
            enqueueOfflineAiTask {
                if (offlineAiShuttingDown) return@enqueueOfflineAiTask
                if (modelImportInProgress || modelRemovalInProgress) {
                    notifyOfflineAiRuntime("busy", "Model aktarımı veya kaldırma işlemi sürerken model kapatılamaz.")
                    return@enqueueOfflineAiTask
                }
                if (!isTrustedAppOrigin()) return@enqueueOfflineAiTask
                val engine = offlineAiEngine
                offlineAiEngine = null
                try {
                    engine?.unload()
                    notifyOfflineAiRuntime("unloaded", "Model bellekten kapatıldı.")
                } catch (error: Exception) {
                    notifyOfflineAiRuntime("error", error.message ?: "Model kapatılamadı; motor referansı temizlendi.")
                }
            }
        }

        @JavascriptInterface
        fun removeModel() {
            runOnUiThread {
                if (!isTrustedAppOrigin()) return@runOnUiThread
                if (modelImportInProgress || modelRemovalInProgress) {
                    notifyModelImportResult("error", "Model aktarımı veya kaldırma işlemi sürerken yeni bir işlem başlatılamaz.")
                    return@runOnUiThread
                }
                modelRemovalInProgress = true
                AlertDialog.Builder(this@MainActivity)
                    .setTitle("Çevrimdışı modeli kaldır")
                    .setMessage("Model dosyası ve yerel bütünlük kaydı silinecek. Devam edilsin mi?")
                    .setCancelable(false)
                    .setPositiveButton("Kaldır") { _, _ ->
                        val accepted = enqueueOfflineAiTask {
                            try {
                                offlineAiEngine?.unload()
                            } catch (_: Exception) {
                                // Continue removal; the model file is not exposed to other apps.
                            } finally {
                                offlineAiEngine = null
                                val deletionAccepted = enqueueModelImportTask {
                                    try {
                                        deleteInstalledModel()
                                    } finally {
                                        modelRemovalInProgress = false
                                    }
                                }
                                if (!deletionAccepted) modelRemovalInProgress = false
                            }
                        }
                        if (!accepted) modelRemovalInProgress = false
                    }
                    .setNegativeButton("Vazgeç") { _, _ ->
                        modelRemovalInProgress = false
                    }
                    .show()
            }
        }

        @JavascriptInterface
        fun importModel() {
            if (!isTrustedAppOrigin()) return
            runOnUiThread {
                if (!isTrustedAppOrigin() || modelImportInProgress || modelRemovalInProgress) return@runOnUiThread
                modelImportInProgress = true
                if (!enqueueOfflineAiTask {
                    try {
                        offlineAiEngine?.unload()
                        offlineAiEngine = null
                        runOnUiThread {
                            if (!isTrustedAppOrigin()) {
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
                }) {
                    modelImportInProgress = false
                    notifyModelImportResult("error", "Çevrimdışı model görevi başlatılamadı.")
                }
            }
        }
    }

    private fun notifyOfflineAiRuntime(status: String, message: String, output: String? = null) {
        if (!::webView.isInitialized) return
        val detail = org.json.JSONObject()
            .put("status", status)
            .put("message", message)
        if (output != null) detail.put("output", output)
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
        if (offlineAiShuttingDown || !::webView.isInitialized || !isTrustedAppOrigin()) return
        val safeStatus = when (status) {
            "success" -> "success"
            "cancelled" -> "cancelled"
            "pending" -> "pending"
            else -> "error"
        }
        val safeMessage = org.json.JSONObject.quote(message)
        webView.evaluateJavascript("window.dispatchEvent(new CustomEvent('burteks-ai-model-import',{detail:{status:'" + safeStatus + "',message:" + safeMessage + "}}))", null)
    }

    private fun enqueueModelImportTask(task: () -> Unit): Boolean {
        if (offlineAiShuttingDown) return false
        return try {
            modelImportExecutor.execute {
                if (!offlineAiShuttingDown) task()
            }
            true
        } catch (_: java.util.concurrent.RejectedExecutionException) {
            false
        }
    }

    private fun stageSelectedModel(uri: Uri) {
        if (offlineAiShuttingDown) return
        try {
            modelImportExecutor.execute {
            var staging: File? = null
            try {
                val dir = File(filesDir, "offline-models")
                if (!dir.exists() && !dir.mkdirs()) throw IllegalStateException("Model klasörü oluşturulamadı.")
                dir.listFiles()?.filter { it.name.startsWith(".model-") && it.name.endsWith(".part") }?.forEach { it.delete() }
                val tempFile = File(dir, ".model-" + System.nanoTime() + ".part")
                staging = tempFile
                val digest = MessageDigest.getInstance("SHA-256")
                var total = 0L
                val source = contentResolver.openInputStream(uri) ?: throw IllegalStateException("Model dosyası okunamadı.")
                source.use { input -> tempFile.outputStream().buffered().use { output ->
                    val buffer = ByteArray(1024 * 1024)
                    while (true) {
                        if (offlineAiShuttingDown || Thread.currentThread().isInterrupted) {
                            throw java.util.concurrent.CancellationException("Uygulama kapanırken model aktarımı iptal edildi.")
                        }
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
                val actual = digest.digest().joinToString("") { "%02x".format(it) }

                if (offlineAiShuttingDown || Thread.currentThread().isInterrupted) {
                    tempFile.delete()
                    return@execute
                }
                runOnUiThread {
                    if (offlineAiShuttingDown || !isTrustedAppOrigin()) {
                        tempFile.delete()
                        pendingModelSha256 = null
                        modelImportInProgress = false
                        notifyModelImportResult("error", "Güvenilir uygulama ekranı etkin değil.")
                        return@runOnUiThread
                    }
                    pendingModelSha256 = actual
                    pendingModelStaging = tempFile
                    pendingModelBytes = total
                    val intent = Intent(Intent.ACTION_OPEN_DOCUMENT).apply {
                        addCategory(Intent.CATEGORY_OPENABLE)
                        type = "application/json"
                    }
                    try {
                        notifyModelImportResult("pending", "Model SHA-256 özeti hesaplandı. Şimdi yayıncının imzalı JSON manifest dosyasını seçin.")
                        startActivityForResult(intent, MODEL_MANIFEST_IMPORT_REQUEST_CODE)
                    } catch (_: Exception) {
                        tempFile.delete()
                        pendingModelStaging = null
                        pendingModelBytes = null
                        pendingModelSha256 = null
                        modelImportInProgress = false
                        notifyModelImportResult("error", "İmzalı manifest dosya seçicisi açılamadı.")
                    }
                }
            } catch (error: Exception) {
                staging?.delete()
                pendingModelSha256 = null
                modelImportInProgress = false
                if (!offlineAiShuttingDown) runOnUiThread { notifyModelImportResult("error", error.message ?: "Model dosyası doğrulanamadı.") }
            }
            }
        } catch (_: java.util.concurrent.RejectedExecutionException) {
            modelImportInProgress = false
        }
    }


    private fun finishSignedModelImport(manifestUri: Uri) {
        if (offlineAiShuttingDown) return
        try {
            modelImportExecutor.execute {
            val staging = pendingModelStaging
            val expectedSha256 = pendingModelSha256
            val expectedBytes = pendingModelBytes
            var metadataStaging: File? = null
            var transactionDirectory: File? = null
            try {
                if (staging == null || expectedSha256 == null || expectedBytes == null || !staging.isFile) {
                    throw IllegalStateException("Bekleyen model içe aktarma oturumu bulunamadı.")
                }

                if (offlineAiShuttingDown || Thread.currentThread().isInterrupted) throw java.util.concurrent.CancellationException("Uygulama kapanırken model doğrulaması iptal edildi.")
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
                transactionDirectory = dir
                if (!dir.exists() && !dir.mkdirs()) throw IllegalStateException("Model klasörü oluşturulamadı.")
                if (!recoverInterruptedModelInstall(dir)) throw IllegalStateException("Önceki model kurulumu güvenle geri alınamadı.")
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
                if (offlineAiShuttingDown || Thread.currentThread().isInterrupted) throw java.util.concurrent.CancellationException("Uygulama kapanırken model doğrulaması iptal edildi.")
                val trustGate = OfflineAiModelTrustGate.fromPinnedPublisherConfig()
                if (!trustGate.verify(staging, metadataTemp, MODEL_FILENAME)) {
                    throw IllegalStateException("Yayıncı imzası veya imzalı manifest doğrulanamadı. Model kurulmadı.")
                }
                metadata.put("publisherAuthenticityVerified", true)
                metadataTemp.writeText(metadata.toString(), Charsets.UTF_8)

                if (offlineAiShuttingDown || Thread.currentThread().isInterrupted) throw java.util.concurrent.CancellationException("Uygulama kapanırken model kurulumu iptal edildi.")
                val target = File(dir, MODEL_FILENAME)
                val metadataFile = File(dir, MODEL_METADATA_FILENAME)
                val backup = File(dir, ".previous-model.bak")
                val metadataBackupFile = File(dir, ".previous-metadata.bak")

                val transactionMarker = File(dir, ".model-install.transaction")
                val markerTemp = File(dir, ".model-install.transaction.part")
                if (transactionMarker.exists() || markerTemp.exists()) throw IllegalStateException("Önceki model kurulum günlüğü temizlenemedi.")
                java.io.FileOutputStream(markerTemp).use { markerStream ->
                    val markerState = "TEXORA_MODEL_PAIR_V1\nhadModel=${target.exists()}\nhadMetadata=${metadataFile.exists()}"
                    markerStream.write(markerState.toByteArray(Charsets.UTF_8))
                    markerStream.fd.sync()
                }
                if (!markerTemp.renameTo(transactionMarker)) throw IllegalStateException("Model kurulum günlüğü atomik olarak kaydedilemedi.")
                if (backup.exists() && !backup.delete()) throw IllegalStateException("Önceki model yedeği temizlenemedi.")
                if (metadataBackupFile.exists() && !metadataBackupFile.delete()) throw IllegalStateException("Önceki metadata yedeği temizlenemedi.")
                if (target.exists() && !target.renameTo(backup)) throw IllegalStateException("Mevcut model yedeklenemedi.")
                if (metadataFile.exists() && !metadataFile.renameTo(metadataBackupFile)) {
                    if (backup.exists()) backup.renameTo(target)
                    throw IllegalStateException("Mevcut model metadata yedeklenemedi.")
                }
                if (!staging.renameTo(target)) throw IllegalStateException("Model dosyası atomik olarak yerleştirilemedi.")
                if (!metadataTemp.renameTo(metadataFile)) throw IllegalStateException("İmzalı metadata atomik olarak yerleştirilemedi.")

                if (!transactionMarker.delete()) throw IllegalStateException("Model kurulum işlemi tamamlandı işareti kaldırılamadı; geri alma uygulanacak.")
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
                // Refresh the installed-model state only after the signed model pair is committed.
                // This runs on the model executor, keeping the model hash/trust scan off the UI thread.
                inspectInstalledModel()
            } catch (error: Exception) {
                metadataStaging?.delete()
                // Keep the transaction marker if rollback cannot fully restore the previous pair.
                // Startup inspection retries recovery before trusting or loading any installed model.
                if (transactionDirectory != null) recoverInterruptedModelInstall(transactionDirectory!!)
                staging?.delete()
                pendingModelStaging = null
                pendingModelBytes = null
                pendingModelSha256 = null
                modelImportInProgress = false
                if (!offlineAiShuttingDown) runOnUiThread { notifyModelImportResult("error", error.message ?: "İmzalı model içe aktarılamadı.") }
            }
            }
        } catch (_: java.util.concurrent.RejectedExecutionException) {
            modelImportInProgress = false
        }
    }


    private fun inspectInstalledModel() {
        if (offlineAiShuttingDown || Thread.currentThread().isInterrupted) return
        val dir = File(filesDir, "offline-models")
        val model = File(dir, MODEL_FILENAME)
        val metadataFile = File(dir, MODEL_METADATA_FILENAME)
        val publisherKeyConfigured = configuredPublisherSignatureVerifierOrNull() != null
        val result = try {
            if (!recoverInterruptedModelInstall(dir)) throw IllegalStateException("Önceki model kurulumu geri alınamadı; model güvenli kabul edilmedi.")
            if (!model.exists() || !metadataFile.exists()) {
                org.json.JSONObject().put("installed", false).put("integrity", "MISSING")
                    .put("publisherKeyConfigured", publisherKeyConfigured)
            } else {
                val modelBytes = model.length()
                val metadataBytes = metadataFile.length()
                val canonicalDir = dir.canonicalFile
                if (!model.isFile || !metadataFile.isFile ||
                    model.canonicalFile != model.absoluteFile ||
                    metadataFile.canonicalFile != metadataFile.absoluteFile ||
                    model.canonicalFile.parentFile != canonicalDir ||
                    metadataFile.canonicalFile.parentFile != canonicalDir ||
                    modelBytes <= 0L || modelBytes > MAX_MODEL_BYTES ||
                    metadataBytes <= 0L || metadataBytes > 64L * 1024L
                ) {
                    org.json.JSONObject().put("installed", true).put("integrity", "REJECTED")
                        .put("publisherKeyConfigured", publisherKeyConfigured)
                } else {
                    val metadataOutput = java.io.ByteArrayOutputStream()
                    metadataFile.inputStream().buffered().use { input ->
                        val buffer = ByteArray(4096)
                        var total = 0
                        while (true) {
                            if (offlineAiShuttingDown || Thread.currentThread().isInterrupted) {
                                throw java.util.concurrent.CancellationException("Model metadata taraması kapatılıyor.")
                            }
                            val count = input.read(buffer)
                            if (count < 0) break
                            total += count
                            if (total > 64 * 1024) throw IllegalStateException("Model metadata boyutu sınırı aşıldı.")
                            metadataOutput.write(buffer, 0, count)
                        }
                    }
                    val metadataText = metadataOutput.toByteArray().toString(Charsets.UTF_8)
                    val metadata = org.json.JSONObject(metadataText)
                    val expected = metadata.optString("sha256")
                    val expectedBytes = metadata.optLong("bytes", -1L)
                    val digest = MessageDigest.getInstance("SHA-256")
                    var hashedBytes = 0L
                    model.inputStream().buffered().use { input ->
                        val buffer = ByteArray(1024 * 1024)
                        while (true) {
                            if (offlineAiShuttingDown || Thread.currentThread().isInterrupted) {
                                throw java.util.concurrent.CancellationException("Model durumu taraması kapatılıyor.")
                            }
                            val count = input.read(buffer)
                            if (count < 0) break
                            hashedBytes += count.toLong()
                            if (hashedBytes > MAX_MODEL_BYTES || hashedBytes > modelBytes) {
                                throw IllegalStateException("Model dosyası boyutu tarama sırasında değişti.")
                            }
                            digest.update(buffer, 0, count)
                        }
                    }
                    val actual = digest.digest().joinToString("") { "%02x".format(it) }
                    val valid = expected.matches(Regex("[a-f0-9]{64}")) &&
                        actual == expected && hashedBytes == expectedBytes &&
                        hashedBytes == modelBytes && model.length() == modelBytes &&
                        metadataFile.length() == metadataBytes
                    val metadataConfirmation = java.io.ByteArrayOutputStream()
                    metadataFile.inputStream().buffered().use { input ->
                        val buffer = ByteArray(4096)
                        var total = 0
                        while (true) {
                            if (offlineAiShuttingDown || Thread.currentThread().isInterrupted) {
                                throw java.util.concurrent.CancellationException("Model metadata doğrulaması kapatılıyor.")
                            }
                            val count = input.read(buffer)
                            if (count < 0) break
                            total += count
                            if (total > 64 * 1024) throw IllegalStateException("Model metadata boyutu sınırı aşıldı.")
                            metadataConfirmation.write(buffer, 0, count)
                        }
                    }
                    val metadataUnchanged = metadataFile.length() == metadataBytes &&
                        metadataConfirmation.toByteArray().contentEquals(metadataText.toByteArray(Charsets.UTF_8))
                    val stable = valid && metadataUnchanged && model.length() == modelBytes
                    val publisherVerified = stable &&
                        OfflineAiModelTrustGate.fromPinnedPublisherConfig().verify(model, metadataFile)
                    org.json.JSONObject().put("installed", true)
                        .put("integrity", if (stable) "VERIFIED_LOCAL" else "MISMATCH")
                        .put("bytes", modelBytes).put("sha256", actual)
                        .put("publisherAuthenticityVerified", publisherVerified)
                        .put("publisherKeyConfigured", publisherKeyConfigured)
                }
            }
        } catch (_: java.util.concurrent.CancellationException) {
            return
        } catch (_: Exception) {
            org.json.JSONObject().put("installed", model.exists()).put("integrity", "ERROR")
                .put("publisherKeyConfigured", publisherKeyConfigured)
        }
        if (offlineAiShuttingDown || Thread.currentThread().isInterrupted) return
        runOnUiThread {
            if (!offlineAiShuttingDown && ::webView.isInitialized && isTrustedAppOrigin()) {
                webView.evaluateJavascript("window.dispatchEvent(new CustomEvent('burteks-ai-model-status',{detail:" + result.toString() + "}))", null)
            }
        }
    }

    private fun recoverInterruptedModelInstall(dir: File): Boolean {
        val marker = File(dir, ".model-install.transaction")
        val markerTemp = File(dir, ".model-install.transaction.part")
        val model = File(dir, MODEL_FILENAME)
        val metadata = File(dir, MODEL_METADATA_FILENAME)
        val modelBackup = File(dir, ".previous-model.bak")
        val metadataBackup = File(dir, ".previous-metadata.bak")
        return try {
            val canonicalDirectory = dir.canonicalFile
            val managedFiles = listOf(marker, markerTemp, model, metadata, modelBackup, metadataBackup)
            if (managedFiles.any { file ->
                    val canonical = file.canonicalFile
                    canonical.parentFile != canonicalDirectory || canonical.name != file.name
                }
            ) return false
            if (!marker.exists()) {
                // A crash while writing the temporary journal happens before any model mutation.
                if (markerTemp.exists() && !markerTemp.delete()) return false
                // A completed transaction removes its marker before deleting obsolete backups.
                if (modelBackup.exists() && !modelBackup.delete()) return false
                if (metadataBackup.exists() && !metadataBackup.delete()) return false
                return true
            }
            if (!marker.isFile || marker.length() > 256L) return false
            val markerLines = marker.readLines(Charsets.UTF_8)
            if (markerLines.size != 3 || markerLines[0] != "TEXORA_MODEL_PAIR_V1" ||
                markerLines[1] !in setOf("hadModel=true", "hadModel=false") ||
                markerLines[2] !in setOf("hadMetadata=true", "hadMetadata=false")
            ) return false
            val hadModel = markerLines[1] == "hadModel=true"
            val hadMetadata = markerLines[2] == "hadMetadata=true"
            if (hadModel) {
                if (modelBackup.exists()) {
                    if (model.exists() && !model.delete()) return false
                    if (!modelBackup.renameTo(model)) return false
                } else if (!model.exists()) return false
            } else if (model.exists() && !model.delete()) return false
            if (hadMetadata) {
                if (metadataBackup.exists()) {
                    if (metadata.exists() && !metadata.delete()) return false
                    if (!metadataBackup.renameTo(metadata)) return false
                } else if (!metadata.exists()) return false
            } else if (metadata.exists() && !metadata.delete()) return false
            if (!marker.delete()) return false
            if (markerTemp.exists() && !markerTemp.delete()) return false
            val staleParts = dir.listFiles()?.filter {
                (it.name.startsWith(".model-") || it.name.startsWith(".metadata-")) && it.name.endsWith(".part")
            } ?: emptyList()
            staleParts.forEach { part ->
                val canonicalPart = part.canonicalFile
                if (canonicalPart.parentFile != canonicalDirectory || canonicalPart.name != part.name) return false
                if (part.exists() && !part.delete()) return false
            }
            if (modelBackup.exists() || metadataBackup.exists()) return false
            true
        } catch (_: Exception) {
            false
        }
    }


    private fun deleteInstalledModel() {
        val dir = File(filesDir, "offline-models")
        val model = File(dir, MODEL_FILENAME)
        val metadata = File(dir, MODEL_METADATA_FILENAME)
        val recovered = recoverInterruptedModelInstall(dir)
        val deleted = recovered && (!model.exists() || model.delete()) && (!metadata.exists() || metadata.delete())
        runOnUiThread {
            notifyOfflineAiRuntime("unloaded", "Model kaldırma işlemi tamamlandı; çevrimdışı model bellekte değil.")
            notifyModelImportResult(
                if (deleted) "success" else "error",
                if (deleted) "Model dosyası ve yerel bütünlük kaydı kaldırıldı."
                else "Model dosyası tamamen kaldırılamadı."
            )
        }
        // Re-check on the model executor: hashing a large model must never run on the UI thread.
        inspectInstalledModel()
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
        if (::webView.isInitialized) {
            webView.onResume()
            webView.post {
                if (!offlineAiShuttingDown && !isFinishing && !isDestroyed && isTrustedAppOrigin()) {
                    webView.evaluateJavascript("window.AndroidOfflineModel?.getRuntimeStatus?.()", null)
                }
            }
        }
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

    private fun enqueueOfflineAiTask(task: () -> Unit): Boolean {
        if (offlineAiShuttingDown) return false
        return try {
            offlineAiExecutor.execute {
                if (!offlineAiShuttingDown) task()
            }
            true
        } catch (_: java.util.concurrent.RejectedExecutionException) {
            false
        }
    }

    private fun releaseOfflineAiForMemoryPressure() {
        enqueueOfflineAiTask {
            val engine = offlineAiEngine
            offlineAiEngine = null
            try {
                engine?.unload()
                if (engine != null) {
                    notifyOfflineAiRuntime("unloaded", "Android bellek baskısı nedeniyle çevrimdışı model güvenli biçimde kapatıldı.")
                }
            } catch (_: Exception) {
                notifyOfflineAiRuntime("error", "Bellek baskısı sırasında model kaynakları tamamen kapatılamadı.")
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
        offlineAiShuttingDown = true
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
        modelRemovalInProgress = false
        val stagingAwaitingWorkerShutdown = pendingModelStaging
        pendingModelStaging = null
        pendingModelBytes = null
        modelImportExecutor.shutdownNow()
        // Do not delete a staging file while the import worker may still be reading or moving it.
        // If queued work never started, remove its staging file after the executor has stopped.
        Thread {
            try {
                if (modelImportExecutor.awaitTermination(5, java.util.concurrent.TimeUnit.SECONDS)) {
                    stagingAwaitingWorkerShutdown?.delete()
                }
            } catch (_: InterruptedException) {
                Thread.currentThread().interrupt()
            }
        }.apply {
            name = "texora-model-import-cleanup"
            isDaemon = true
            start()
        }
        if (textRecognizerDelegate.isInitialized()) {
            try {
                // OCR jobs are serialized and awaited; close only after queued work completes.
                ocrExecutor.execute { textRecognizer.close() }
            } catch (_: java.util.concurrent.RejectedExecutionException) {
                // The executor may already be shutting down.
            }
        }
        ocrExecutor.shutdown()
        // Detach Activity ownership immediately; the executor retains only the captured engine.
        val engineToRelease = offlineAiEngine
        offlineAiEngine = null
        try {
            offlineAiExecutor.execute {
                try {
                    engineToRelease?.unload()
                } catch (_: Exception) {
                    // Activity teardown must continue even if native cleanup fails.
                }
            }
        } catch (_: java.util.concurrent.RejectedExecutionException) {
            // If executor admission failed, attempt best-effort release directly.
            try { engineToRelease?.unload() } catch (_: Exception) { }
        }
        offlineAiExecutor.shutdown()
        if (::webView.isInitialized) {
            webView.stopLoading()
            webView.destroy()
        }
        super.onDestroy()
    }
}
