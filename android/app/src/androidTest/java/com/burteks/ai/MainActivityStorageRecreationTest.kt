package com.burteks.ai

import android.webkit.WebView
import android.view.View
import android.view.ViewGroup
import androidx.test.core.app.ActivityScenario
import androidx.test.ext.junit.runners.AndroidJUnit4
import java.util.concurrent.CountDownLatch
import java.util.concurrent.TimeUnit
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

@RunWith(AndroidJUnit4::class)
class MainActivityStorageRecreationTest {
    @Test
    fun academyAndKnowledgeStorageSurviveActivityRecreation() {
        ActivityScenario.launch(MainActivity::class.java).use { scenario ->
            val seed = evaluate(scenario, """
                (function() {
                  localStorage.setItem(
                    'burteks-ai:academy-progress:v1',
                    JSON.stringify({ schemaVersion: 1, completedLessonIds: ['STAGE575-LESSON'] })
                  );
                  localStorage.setItem(
                    'burteks-ai.knowledge.drafts.v1',
                    JSON.stringify({ schemaVersion: 1, sources: [], claims: [], machineReferences: [], marker: 'STAGE575-KNOWLEDGE' })
                  );
                  return 'seeded';
                })()
            """.trimIndent())
            assertEquals("\"seeded\"", seed)

            scenario.recreate()

            val restored = evaluate(scenario, """
                JSON.stringify({
                  academy: JSON.parse(localStorage.getItem('burteks-ai:academy-progress:v1') || 'null'),
                  knowledge: JSON.parse(localStorage.getItem('burteks-ai.knowledge.drafts.v1') || 'null')
                })
            """.trimIndent())
            assertTrue("Academy progress key was not preserved after Activity recreation: $restored",
                restored.contains("STAGE575-LESSON"))
            assertTrue("Knowledge drafts key was not preserved after Activity recreation: $restored",
                restored.contains("STAGE575-KNOWLEDGE"))
        }
    }

    private fun evaluate(scenario: ActivityScenario<MainActivity>, script: String): String {
        val latch = CountDownLatch(1)
        var result = ""
        scenario.onActivity { activity ->
            val webView = findWebView(activity.window.decorView)
            if (webView == null) {
                result = "NO_WEBVIEW"
                latch.countDown()
            } else {
                webView.evaluateJavascript(script) { value ->
                    result = value ?: ""
                    latch.countDown()
                }
            }
        }
        assertTrue("WebView JavaScript evaluation timed out", latch.await(25, TimeUnit.SECONDS))
        return result
    }

    private fun findWebView(view: View): WebView? {
        if (view is WebView) return view
        if (view is ViewGroup) {
            for (index in 0 until view.childCount) {
                findWebView(view.getChildAt(index))?.let { return it }
            }
        }
        return null
    }
}
