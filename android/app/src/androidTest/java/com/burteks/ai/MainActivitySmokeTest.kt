package com.burteks.ai

import android.os.Handler
import android.os.Looper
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
            val result = evaluate(scenario,
                "document.title + '|' + (document.querySelector('#app-main') !== null) + '|' + (document.querySelector('#app-nav') !== null) + '|' + document.querySelector('#app-version')?.textContent"
            )
            assertTrue("App shell did not render correctly: $result",
                result.contains("BURTEKS-AI") && result.contains("0.3.75-dev") && result.contains("true"))
        }
    }

    @Test
    fun primaryRoutesRenderTheirExpectedScreens() {
        ActivityScenario.launch(MainActivity::class.java).use { scenario ->
            val routes = listOf(
                "calculations" to "Teknik hesaplamalar",
                "academy" to "Tekstil Akademisi",
                "knowledge" to "Teknik Bilgi Merkezi",
                "teacher" to "AI Teknik Öğretmen",
                "home" to "Teknik bilginin"
            )

            for ((route, heading) in routes) {
                val result = evaluateAfterRouteChange(scenario, route, heading)
                assertTrue("Route #$route did not render expected heading ($heading): $result", result == "true")
            }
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
        assertTrue("WebView JavaScript timed out", latch.await(20, TimeUnit.SECONDS))
        return result
    }

    private fun evaluateAfterRouteChange(
        scenario: ActivityScenario<MainActivity>,
        route: String,
        expectedHeading: String
    ): String {
        val latch = CountDownLatch(1)
        var result = ""
        scenario.onActivity { activity ->
            val webView = findWebView(activity.window.decorView)
            if (webView == null) {
                result = "NO_WEBVIEW"
                latch.countDown()
            } else {
                webView.evaluateJavascript("location.hash = '#$route'; true") {
                    Handler(Looper.getMainLooper()).postDelayed({
                        webView.evaluateJavascript(
                            "(document.querySelector('#app-main h1')?.textContent || '').includes('$expectedHeading') && document.querySelector('#app-nav a[aria-current=page]')?.getAttribute('href') === '#$route'"
                        ) { value ->
                            result = value ?: ""
                            latch.countDown()
                        }
                    }, 350)
                }
            }
        }
        assertTrue("Route #$route JavaScript timed out", latch.await(20, TimeUnit.SECONDS))
        return result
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
