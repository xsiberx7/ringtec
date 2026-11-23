package com.burteks.ai

import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.core.app.ActivityScenario
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import java.util.concurrent.CountDownLatch
import java.util.concurrent.TimeUnit

@RunWith(AndroidJUnit4::class)
class MainActivitySmokeTest {
    @Test
    fun appShellLoadsAndDisplaysVersion() {
        ActivityScenario.launch(MainActivity::class.java).use { scenario ->
            val latch = CountDownLatch(1)
            var result = ""
            scenario.onActivity { activity ->
                val webView = findWebView(activity.window.decorView)
                if (webView == null) {
                    result = "NO_WEBVIEW"
                    latch.countDown()
                } else {
                    webView.evaluateJavascript(
                        "document.title + '|' + (document.querySelector('#app-main') !== null) + '|' + (document.querySelector('#app-nav') !== null) + '|' + document.querySelector('#app-version')?.textContent",
                        { value -> result = value ?: ""; latch.countDown() }
                    )
                }
            }
            assertTrue("WebView JavaScript timed out", latch.await(20, TimeUnit.SECONDS))
            assertTrue("App shell did not render correctly: $result", result.contains("BURTEKS-AI") && result.contains("0.3.74-dev") && result.contains("true"))
        }
    }

    private fun findWebView(view: android.view.View): android.webkit.WebView? {
        if (view is android.webkit.WebView) return view
        if (view is android.view.ViewGroup) {
            for (i in 0 until view.childCount) {
                findWebView(view.getChildAt(i))?.let { return it }
            }
        }
        return null
    }
}
