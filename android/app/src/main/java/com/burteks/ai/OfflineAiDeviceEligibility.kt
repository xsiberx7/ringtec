package com.burteks.ai

import android.app.ActivityManager
import android.content.Context
import android.os.Build
import android.os.StatFs

/**
 * Conservative preflight only; passing it does not guarantee model inference.
 * The core BURTEKS-AI app remains available when this optional AI check fails.
 */
internal data class OfflineAiDeviceAssessment(
    val eligible: Boolean,
    val reasons: List<String>
)

internal object OfflineAiDeviceEligibility {
    private const val MIN_RAM_BYTES = 6L * 1024L * 1024L * 1024L
    private const val MIN_FREE_STORAGE_BYTES = 3L * 1024L * 1024L * 1024L

    fun assess(context: Context): OfflineAiDeviceAssessment {
        val appContext = context.applicationContext
        val activityManager = appContext.getSystemService(Context.ACTIVITY_SERVICE) as? ActivityManager
        val memoryInfo = ActivityManager.MemoryInfo()
        val totalRamBytes: Long?
        val lowMemory: Boolean?
        if (activityManager == null) {
            totalRamBytes = null
            lowMemory = null
        } else {
            activityManager.getMemoryInfo(memoryInfo)
            totalRamBytes = memoryInfo.totalMem
            lowMemory = memoryInfo.lowMemory
        }

        val freeStorage = try {
            StatFs(appContext.filesDir.absolutePath).availableBytes
        } catch (_: Exception) {
            0L
        }

        return assessSignals(
            supportedAbis = Build.SUPPORTED_ABIS.toList(),
            processIs64Bit = android.os.Process.is64Bit(),
            totalRamBytes = totalRamBytes,
            lowMemory = lowMemory,
            freeStorageBytes = freeStorage
        )
    }

    /**
     * Pure policy boundary so device eligibility can be verified on the JVM
     * without Android hardware or mocked system services.
     */
    internal fun assessSignals(
        supportedAbis: List<String>,
        processIs64Bit: Boolean,
        totalRamBytes: Long?,
        lowMemory: Boolean?,
        freeStorageBytes: Long
    ): OfflineAiDeviceAssessment {
        val reasons = mutableListOf<String>()
        val arm64 = supportedAbis.any { it.equals("arm64-v8a", ignoreCase = true) }
        if (!arm64) reasons += "ARM64 cihaz mimarisi ön koşulu karşılanmadı."
        if (!processIs64Bit) reasons += "Android uygulaması 64 bit süreçte çalışmıyor; LiteRT-LM ön koşulu karşılanmadı."

        if (totalRamBytes == null || lowMemory == null) {
            reasons += "Android bellek bilgisi alınamadı."
        } else {
            if (totalRamBytes < MIN_RAM_BYTES) reasons += "Toplam RAM 6 GB ön değerlendirme sınırının altında."
            if (lowMemory) reasons += "Android düşük bellek durumunda."
        }

        if (freeStorageBytes < MIN_FREE_STORAGE_BYTES) {
            reasons += "Uygulama alanında 3 GB boş depolama ön koşulu karşılanmadı."
        }

        return OfflineAiDeviceAssessment(
            eligible = reasons.isEmpty(),
            reasons = reasons.ifEmpty {
                listOf("Ön koşullar karşılandı; gerçek model çalışabilirliği fiziksel cihaz testine bağlıdır.")
            }
        )
    }
}
