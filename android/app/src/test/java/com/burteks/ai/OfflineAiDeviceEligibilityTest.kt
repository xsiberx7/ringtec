package com.burteks.ai

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class OfflineAiDeviceEligibilityTest {
    private val sixGb = 6L * 1024L * 1024L * 1024L
    private val threeGb = 3L * 1024L * 1024L * 1024L

    @Test
    fun acceptsDeviceAtExactMinimumThresholds() {
        val result = OfflineAiDeviceEligibility.assessSignals(
            supportedAbis = listOf("arm64-v8a"),
           processIs64Bit = true,
            processIs64Bit = true,
            totalRamBytes = sixGb,
            lowMemory = false,
            freeStorageBytes = threeGb
        )

        assertTrue(result.eligible)
        assertEquals(
            listOf("Ön koşullar karşılandı; gerçek model çalışabilirliği fiziksel cihaz testine bağlıdır."),
            result.reasons
        )
    }


    @Test
    fun rejects32BitAppProcessOnArm64CapableDevice() {
        val result = OfflineAiDeviceEligibility.assessSignals(
            supportedAbis = listOf("arm64-v8a"),
           processIs64Bit = true,
            processIs64Bit = false,
            totalRamBytes = sixGb,
            lowMemory = false,
            freeStorageBytes = threeGb
        )

        assertFalse(result.eligible)
        assertEquals(1, result.reasons.size)
        assertTrue(result.reasons.single().contains("64 bit süreç"))
    }

    @Test
    fun rejectsRamAndStorageJustBelowMinimumThresholds() {
        val result = OfflineAiDeviceEligibility.assessSignals(
            supportedAbis = listOf("arm64-v8a"),
            processIs64Bit = true,
            totalRamBytes = sixGb - 1,
            lowMemory = false,
            freeStorageBytes = threeGb - 1
        )

        assertFalse(result.eligible)
        assertEquals(2, result.reasons.size)
        assertTrue(result.reasons.any { it.contains("RAM 6 GB") })
        assertTrue(result.reasons.any { it.contains("3 GB boş depolama") })
    }

    @Test
    fun rejectsNonArm64DeviceEvenWhenMemoryAndStorageAreSufficient() {
        val result = OfflineAiDeviceEligibility.assessSignals(
            supportedAbis = listOf("x86_64", "armeabi-v7a"),
            processIs64Bit = true,
            totalRamBytes = sixGb,
            lowMemory = false,
            freeStorageBytes = threeGb
        )

        assertFalse(result.eligible)
        assertEquals(1, result.reasons.size)
        assertTrue(result.reasons.single().contains("ARM64"))
    }

    @Test
    fun rejectsAndroidLowMemoryState() {
        val result = OfflineAiDeviceEligibility.assessSignals(
            supportedAbis = listOf("arm64-v8a"),
            processIs64Bit = true,
            totalRamBytes = sixGb,
            lowMemory = true,
            freeStorageBytes = threeGb
        )

        assertFalse(result.eligible)
        assertTrue(result.reasons.any { it.contains("düşük bellek") })
    }

    @Test
    fun rejectsMissingSystemMemoryInformation() {
        val result = OfflineAiDeviceEligibility.assessSignals(
            supportedAbis = listOf("arm64-v8a"),
            processIs64Bit = true,
            totalRamBytes = null,
            lowMemory = null,
            freeStorageBytes = threeGb
        )

        assertFalse(result.eligible)
        assertEquals(listOf("Android bellek bilgisi alınamadı."), result.reasons)
    }

    @Test
    fun accumulatesIndependentDeviceEligibilityReasons() {
        val result = OfflineAiDeviceEligibility.assessSignals(
            supportedAbis = listOf("x86_64"),
            processIs64Bit = false,
            totalRamBytes = null,
            lowMemory = null,
            freeStorageBytes = 0L
        )

        assertFalse(result.eligible)
        assertEquals(4, result.reasons.size)
    }
}
