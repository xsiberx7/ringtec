package com.burteks.ai

import androidx.test.core.app.ActivityScenario
import androidx.test.ext.junit.runners.AndroidJUnit4
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import java.util.concurrent.CountDownLatch
import java.util.concurrent.TimeUnit

@RunWith(AndroidJUnit4::class)
class WebViewStoragePersistenceTest {
    @Test
    fun academyProgressAndKnowledgeDraftSurviveActivityRecreationAndFreshLaunch() {
        var lessonId = ""
        var sourceId = ""

        ActivityScenario.launch(MainActivity::class.java).use { scenario ->
            navigateAndWait(scenario, "academy", "Tekstil Akademisi")

            lessonId = evaluate(scenario, """
                (function() {
                  const lesson = document.querySelector('.academy-lesson-progress');
                  if (!lesson) return '';
                  lesson.click();
                  return lesson.dataset.academyLessonId || '';
                })()
            """.trimIndent()).trim('"')
            assertTrue("Academy lesson interaction did not return an id", lessonId.isNotBlank())
            assertEquals("Academy progress was not persisted before recreation", "true",
                evaluate(scenario, "String(localStorage.getItem('burteks-ai:academy-progress:v1') || '').includes('$lessonId')"))

            scenario.recreate()
            navigateAndWait(scenario, "academy", "Tekstil Akademisi")
            assertEquals("Academy progress did not survive Activity recreation", "true",
                evaluateEventually(scenario, """
                    (function() {
                      const lesson = [...document.querySelectorAll('.academy-lesson-progress')]
                        .find(item => item.dataset.academyLessonId === '$lessonId');
                      return Boolean(lesson && lesson.getAttribute('aria-pressed') === 'true');
                    })()
                """.trimIndent()))

            navigateAndWait(scenario, "knowledge", "Teknik Bilgi Merkezi")
            sourceId = "ANDROID-PERSIST-" + System.currentTimeMillis()
            val saved = evaluate(scenario, """
                (function() {
                  const form = document.querySelector('#knowledge-source-form');
                  if (!form) return 'MISSING_FORM';
                  form.querySelector('[name=sourceId]').value = '$sourceId';
                  form.querySelector('[name=title]').value = 'Kalicilik test kaynak taslagi';
                  form.querySelector('[name=publisher]').value = 'BURTEKS-AI Android test';
                  form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
                  return String((document.querySelector('#knowledge-source-list')?.textContent || '').includes('$sourceId'));
                })()
            """.trimIndent())
            assertEquals("Knowledge draft was not saved before recreation", "true", saved)

            scenario.recreate()
            navigateAndWait(scenario, "knowledge", "Teknik Bilgi Merkezi")
            assertEquals("Knowledge draft did not survive Activity recreation", "true",
                evaluateEventually(scenario, """
                    (document.querySelector('#knowledge-source-list')?.textContent || '').includes('$sourceId')
                """.trimIndent()))
        }

        // A new Activity creates a fresh WebView instance. This checks persistent
        // origin storage across a complete Activity finish/launch, not process death.
        ActivityScenario.launch(MainActivity::class.java).use { relaunched ->
            navigateAndWait(relaunched, "academy", "Tekstil Akademisi")
            assertEquals("Academy progress did not survive a fresh Activity/WebView launch", "true",
                evaluateEventually(relaunched, """
                    (function() {
                      const lesson = [...document.querySelectorAll('.academy-lesson-progress')]
                        .find(item => item.dataset.academyLessonId === '$lessonId');
                      return Boolean(lesson && lesson.getAttribute('aria-pressed') === 'true');
                    })()
                """.trimIndent()))

            navigateAndWait(relaunched, "knowledge", "Teknik Bilgi Merkezi")
            assertEquals("Knowledge draft did not survive a fresh Activity/WebView launch", "true",
                evaluateEventually(relaunched, """
                    (document.querySelector('#knowledge-source-list')?.textContent || '').includes('$sourceId')
                """.trimIndent()))
        }
    }

    private fun navigateAndWait(
        scenario: ActivityScenario<MainActivity>,
        route: String,
        expectedHeading: String
    ) {
        evaluateEventually(scenario, """
            (function() {
              if (!document.querySelector('#app-main')) return false;
              location.hash = '#$route';
              return true;
            })()
        """.trimIndent())
        assertEquals("Route #$route did not render", "true",
            evaluateEventually(scenario, """
                (document.querySelector('#app-main h1')?.textContent || '').includes('$expectedHeading') &&
                document.querySelector('#app-nav a[aria-current=page]')?.getAttribute('href') === '#$route'
            """.trimIndent()))
    }

    private fun evaluateEventually(
        scenario: ActivityScenario<MainActivity>,
        script: String,
        timeoutSeconds: Long = 15
    ): String {
        val deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(timeoutSeconds)
        var last = ""
        while (System.nanoTime() < deadline) {
            last = evaluate(scenario, script)
            if (last == "true") return last
            Thread.sleep(150)
        }
        return last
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

    private fun findWebView(view: android.view.View): android.webkit.WebView? {
        if (view is android.webkit.WebView) return view
        if (view is android.view.ViewGroup) {
            for (index in 0 until view.childCount) {
                findWebView(view.getChildAt(index))?.let { return it }
            }
        }
        return null
    }
}
