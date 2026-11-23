package com.burteks.ai

import android.webkit.WebView
import android.webkit.WebViewClient
import android.webkit.WebStorage
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import java.util.concurrent.CountDownLatch
import java.util.concurrent.TimeUnit
import java.util.concurrent.atomic.AtomicReference
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

@RunWith(AndroidJUnit4::class)
class WebViewDomStoragePersistenceTest {
    @Test
    fun localStorageSurvivesWebViewInstanceRecreationForSameOrigin() {
        val instrumentation = InstrumentationRegistry.getInstrumentation()
        val context = instrumentation.targetContext
        val origin = "https://burteks-stage574.test/"
        val html = "<!doctype html><html><head><meta charset=\"utf-8\"></head><body>storage-check</body></html>"
        val key = "burteks-stage-574"
        val expected = "persisted-value"
        val firstResult = AtomicReference<String?>()
        val firstLatch = CountDownLatch(1)
        val firstView = AtomicReference<WebView?>()

        instrumentation.runOnMainSync {
            firstView.set(WebView(context).apply {
                settings.javaScriptEnabled = true
                settings.domStorageEnabled = true
                webViewClient = object : WebViewClient() {
                    override fun onPageFinished(view: WebView, url: String) {
                        view.evaluateJavascript(
                            "localStorage.setItem('$key', '$expected'); location.origin",
                        ) { value ->
                            firstResult.set(value)
                            firstLatch.countDown()
                        }
                    }
                }
                loadDataWithBaseURL(origin, html, "text/html", "UTF-8", null)
            })
        }

        try {
            assertTrue("Initial WebView did not finish writing localStorage",
                firstLatch.await(20, TimeUnit.SECONDS))
            assertEquals("\"https://burteks-stage574.test\"", firstResult.get())
            instrumentation.runOnMainSync {
                WebStorage.getInstance().flush()
            }

            instrumentation.runOnMainSync {
                firstView.get()?.destroy()
                firstView.set(null)
            }

            val secondResult = AtomicReference<String?>()
            val secondLatch = CountDownLatch(1)
            val secondView = AtomicReference<WebView?>()
            instrumentation.runOnMainSync {
                secondView.set(WebView(context).apply {
                    settings.javaScriptEnabled = true
                    settings.domStorageEnabled = true
                    webViewClient = object : WebViewClient() {
                        override fun onPageFinished(view: WebView, url: String) {
                            view.evaluateJavascript("location.origin + '|' + localStorage.getItem('$key')") { value ->
                                secondResult.set(value)
                                secondLatch.countDown()
                            }
                        }
                    }
                    loadDataWithBaseURL(origin, html, "text/html", "UTF-8", null)
                })
            }

            try {
                assertTrue("Recreated WebView did not read localStorage",
                    secondLatch.await(20, TimeUnit.SECONDS))
                assertEquals("DOM storage value must survive WebView instance recreation",
                    "\"https://burteks-stage574.test|$expected\"", secondResult.get())
            } finally {
                instrumentation.runOnMainSync {
                    secondView.get()?.stopLoading()
                    secondView.get()?.destroy()
                    secondView.set(null)
                }
            }
        } finally {
            instrumentation.runOnMainSync {
                firstView.get()?.stopLoading()
                firstView.get()?.destroy()
                firstView.set(null)
            }
        }
    }
}
