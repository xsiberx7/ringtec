package com.burteks.ai

import android.webkit.WebView
import android.webkit.WebStorage
import androidx.test.core.app.ActivityScenario
import androidx.test.ext.junit.runners.AndroidJUnit4
import java.util.concurrent.CountDownLatch
import java.util.concurrent.TimeUnit
import java.util.concurrent.atomic.AtomicReference
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * Runs as two separately selected instrumentation invocations. CI force-stops
 * com.burteks.ai between seed and verify, so these assertions cover a real
 * Android target-process restart rather than Activity/WebView recreation.
 */
@RunWith(AndroidJUnit4::class)
@Retention(AnnotationRetention.RUNTIME)
@Target(AnnotationTarget.FUNCTION)
annotation class ProcessRestartScenario

class WebViewProcessPersistenceTest {
    @Test
    @ProcessRestartScenario
    fun seedRealAppLearningAndKnowledgeDataBeforeProcessStop() {
        ActivityScenario.launch(MainActivity::class.java).use { scenario ->
            awaitTrue(scenario, "location.origin === 'https://appassets.androidplatform.net' && document.readyState === 'complete'")
            assertEquals("\"https://appassets.androidplatform.net\"", evaluate(scenario, "location.origin"))

            evaluate(scenario, "location.hash = '#academy'; true")
            awaitTrue(scenario, "!!document.querySelector('.academy-lesson-progress[data-academy-lesson-id=\\\"LESSON-FORMULA-01\\\"]')")

            evaluate(
                scenario,
                "document.querySelector('.academy-lesson-progress[data-academy-lesson-id=\\\"LESSON-FORMULA-01\\\"]').click(); true"
            )
            awaitTrue(
                scenario,
                "document.querySelector('.academy-lesson-progress[data-academy-lesson-id=\\\"LESSON-FORMULA-01\\\"]').getAttribute('aria-pressed') === 'true'"
            )

            evaluate(scenario, "location.hash = '#knowledge'; true")
            awaitTrue(scenario, "!!document.querySelector('#knowledge-source-form')")
            evaluate(
                scenario,
                """(() => {
                    const form = document.querySelector('#knowledge-source-form');
                    form.elements.namedItem('sourceId').value = 'SRC-PROC-583';
                    form.elements.namedItem('title').value = 'Process Restart Persistence Check';
                    form.elements.namedItem('publisher').value = 'BURTEKS-AI Android CI';
                    form.requestSubmit();
                    return true;
                })()"""
            )
            awaitTrue(
                scenario,
                "document.querySelector('#knowledge-source-list').textContent.includes('SRC-PROC-583')"
            )
            scenario.onActivity {
                WebStorage.getInstance().flush()
            }
        }
    }

    @Test
    @ProcessRestartScenario
    fun academyProgressAndKnowledgeDraftSurviveActualAppProcessRestart() {
        ActivityScenario.launch(MainActivity::class.java).use { scenario ->
            awaitTrue(scenario, "location.origin === 'https://appassets.androidplatform.net' && document.readyState === 'complete'")
            assertEquals("\"https://appassets.androidplatform.net\"", evaluate(scenario, "location.origin"))

            evaluate(scenario, "location.hash = '#academy'; true")
            awaitTrue(
                scenario,
                "document.querySelector('.academy-lesson-progress[data-academy-lesson-id=\\\"LESSON-FORMULA-01\\\"]')?.getAttribute('aria-pressed') === 'true'"
            )

            evaluate(scenario, "location.hash = '#knowledge'; true")
            awaitTrue(
                scenario,
                "document.querySelector('#knowledge-source-list')?.textContent.includes('SRC-PROC-583')"
            )
        }
    }

    private fun awaitTrue(
        scenario: ActivityScenario<MainActivity>,
        expression: String
    ) {
        repeat(50) {
            if (evaluate(scenario, expression) == "true") return
            Thread.sleep(200)
        }
        assertTrue("Timed out waiting for WebView expression: $expression", false)
    }

    private fun evaluate(
        scenario: ActivityScenario<MainActivity>,
        script: String
    ): String {
        val result = AtomicReference<String?>()
        val latch = CountDownLatch(1)
        scenario.onActivity { activity ->
            val field = MainActivity::class.java.getDeclaredField("webView")
            field.isAccessible = true
            val webView = field.get(activity) as WebView
            webView.evaluateJavascript(script) { value ->
                result.set(value)
                latch.countDown()
            }
        }
        assertTrue("WebView JavaScript evaluation timed out", latch.await(10, TimeUnit.SECONDS))
        return result.get() ?: "null"
    }
}
