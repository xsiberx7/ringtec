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
            totalRamBytes = sixGb,
            lowMemory = false,
            availableRamBytes = threeGb,
            freeStorageBytes = threeGb
        )

        assertTrue(result.eligible)
        assertEquals(
            listOf("Ön koşullar karşılandı; gerçek model çalışabilirliği fiziksel cihaz testine bağlıdır."),
            result.reasons
        )
    }

    @Test
    fun rejectsRamAndStorageJustBelowMinimumThresholds() {
        val result = OfflineAiDeviceEligibility.assessSignals(
            supportedAbis = listOf("arm64-v8a"),
            totalRamBytes = sixGb - 1,
            lowMemory = false,
            availableRamBytes = threeGb - 1,
            freeStorageBytes = threeGb - 1
        )

        assertFalse(result.eligible)
        assertEquals(3, result.reasons.size)
        assertTrue(result.reasons.any { it.contains("RAM 6 GB") })
        assertTrue(result.reasons.any { it.contains("Kullanılabilir RAM 3 GB") })
        assertTrue(result.reasons.any { it.contains("3 GB boş depolama") })
    }

    @Test
    fun rejectsNonArm64DeviceEvenWhenMemoryAndStorageAreSufficient() {
        val result = OfflineAiDeviceEligibility.assessSignals(
            supportedAbis = listOf("x86_64", "armeabi-v7a"),
            totalRamBytes = sixGb,
            lowMemory = false,
            availableRamBytes = threeGb,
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
            totalRamBytes = sixGb,
            lowMemory = true,
            availableRamBytes = threeGb,
            freeStorageBytes = threeGb
        )

        assertFalse(result.eligible)
        assertTrue(result.reasons.any { it.contains("düşük bellek") })
    }

    @Test
    fun rejectsMissingSystemMemoryInformation() {
        val result = OfflineAiDeviceEligibility.assessSignals(
            supportedAbis = listOf("arm64-v8a"),
            totalRamBytes = null,
            lowMemory = null,
            availableRamBytes = null,
            freeStorageBytes = threeGb
        )

        assertFalse(result.eligible)
        assertEquals(listOf("Android bellek bilgisi alınamadı."), result.reasons)
    }

    @Test
    fun rejectsAvailableRamBelowThreeGbEvenWhenTotalRamIsSufficient() {
        val result = OfflineAiDeviceEligibility.assessSignals(
            supportedAbis = listOf("arm64-v8a"),
            totalRamBytes = sixGb,
            lowMemory = false,
            availableRamBytes = threeGb - 1,
            freeStorageBytes = threeGb
        )
        assertFalse(result.eligible)
        assertTrue(result.reasons.any { it.contains("Kullanılabilir RAM 3 GB") })
    }

    @Test
    fun accumulatesIndependentDeviceEligibilityReasons() {
        val result = OfflineAiDeviceEligibility.assessSignals(
            supportedAbis = listOf("x86_64"),
            totalRamBytes = null,
            lowMemory = null,
            availableRamBytes = null,
            freeStorageBytes = 0L
        )

        assertFalse(result.eligible)
        assertEquals(3, result.reasons.size)
    }
}
