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
        val reasons = mutableListOf<String>()
        val arm64 = Build.SUPPORTED_ABIS.any { it.equals("arm64-v8a", ignoreCase = true) }
        if (!arm64) reasons += "ARM64 cihaz mimarisi ön koşulu karşılanmadı."

        val activityManager = appContext.getSystemService(Context.ACTIVITY_SERVICE) as? ActivityManager
        val memoryInfo = ActivityManager.MemoryInfo()
        if (activityManager == null) {
            reasons += "Android bellek bilgisi alınamadı."
        } else {
            activityManager.getMemoryInfo(memoryInfo)
            if (memoryInfo.totalMem < MIN_RAM_BYTES) reasons += "Toplam RAM 6 GB ön değerlendirme sınırının altında."
            if (memoryInfo.lowMemory) reasons += "Android düşük bellek durumunda."
        }

        val freeStorage = try {
            StatFs(appContext.filesDir.absolutePath).availableBytes
        } catch (_: Exception) {
            0L
        }
        if (freeStorage < MIN_FREE_STORAGE_BYTES) reasons += "Uygulama alanında 3 GB boş depolama ön koşulu karşılanmadı."

        return OfflineAiDeviceAssessment(
            eligible = reasons.isEmpty(),
            reasons = reasons.ifEmpty {
                listOf("Ön koşullar karşılandı; gerçek model çalışabilirliği fiziksel cihaz testine bağlıdır.")
            }
        )
    }
}
