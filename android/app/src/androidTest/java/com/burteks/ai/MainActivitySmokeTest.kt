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
                result.contains("TEXORA AI") && result.contains("0.3.78-dev") && result.contains("true"))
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
                "home" to "Teknik bilginin",
                "about" to "Hakkında"
            )

            for ((route, heading) in routes) {
                val result = evaluateAfterRouteChange(scenario, route, heading)
                assertTrue("Route #$route did not render expected heading ($heading): $result", result == "true")
            }
        }
    }

    @Test
    fun academyProgressRespondsWithoutQuizOrAssessmentUi() {
        ActivityScenario.launch(MainActivity::class.java).use { scenario ->
            val result = evaluateAfterRouteChange(scenario, "academy", "Tekstil Akademisi")
            assertTrue("Academy route did not render", result == "true")
            val interaction = evaluate(scenario, """
                (function() {
                  const lesson = document.querySelector('.academy-lesson-progress');
                  if (!lesson) return 'MISSING_LESSON';
                  const before = lesson.getAttribute('aria-pressed');
                  lesson.click();
                  const progressUpdated = lesson.getAttribute('aria-pressed') !== before;
                  const noQuiz = !document.querySelector('.academy-assessment-form, .academy-assessment-result, [data-assessment-id]');
                  const explanatory = (document.querySelector('#app-main')?.textContent || '').includes('Test veya sınav bulunmaz');
                  return [progressUpdated, noQuiz, explanatory].map(String).join('|');
                })()
            """.trimIndent())
            assertTrue("Academy progress/scope contract failed: $interaction",
                interaction == "true|true|true")
        }
    }

    @Test
    fun knowledgeScreenCanSaveLocalSourceDraft() {
        ActivityScenario.launch(MainActivity::class.java).use { scenario ->
            val result = evaluateAfterRouteChange(scenario, "knowledge", "Teknik Bilgi Merkezi")
            assertTrue("Knowledge route did not render", result == "true")
            val interaction = evaluate(scenario, """
                (function() {
                  const form = document.querySelector('#knowledge-source-form');
                  if (!form) return 'MISSING_FORM';
                  const sourceId = 'ANDROID-SMOKE-' + Date.now();
                  form.querySelector('[name=sourceId]').value = sourceId;
                  form.querySelector('[name=title]').value = 'Android test kaynak taslağı';
                  form.querySelector('[name=publisher]').value = 'BURTEKS-AI test';
                  form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
                  const status = document.querySelector('#knowledge-status')?.textContent || '';
                  const list = document.querySelector('#knowledge-source-list')?.textContent || '';
                  return String(list.includes(sourceId)) + '|' + status;
                })()
            """.trimIndent())
            assertTrue("Knowledge draft interaction failed: $interaction", interaction.startsWith("true|"))
        }
    }


    @Test
    fun academyProgressBackupCanBeExportedAndRestored() {
        ActivityScenario.launch(MainActivity::class.java).use { scenario ->
            assertTrue("Academy route did not render",
                evaluateAfterRouteChange(scenario, "academy", "Tekstil Akademisi") == "true")
            val result = evaluate(scenario, """
                (function() {
                  const lesson = document.querySelector('.academy-lesson-progress');
                  const exportButton = document.querySelector('#academy-progress-export');
                  const clearButton = document.querySelector('#academy-progress-clear');
                  const importButton = document.querySelector('#academy-progress-import');
                  const backup = document.querySelector('#academy-progress-backup');
                  const status = document.querySelector('#academy-progress-status');
                  if (!lesson || !exportButton || !clearButton || !importButton || !backup || !status) return 'MISSING_CONTROLS';
                  window.confirm = () => true;
                  lesson.click();
                  const lessonId = lesson.dataset.academyLessonId;
                  const marked = lesson.getAttribute('aria-pressed') === 'true';
                  exportButton.click();
                  const serialized = backup.value;
                  const exported = serialized.includes('BURTEKS-AI-ACADEMY-PROGRESS') && serialized.includes(lessonId);
                  clearButton.click();
                  const cleared = lesson.getAttribute('aria-pressed') === 'false';
                  backup.value = serialized;
                  importButton.click();
                  const restored = lesson.getAttribute('aria-pressed') === 'true';
                  return [marked, exported, cleared, restored, status.textContent.includes('geri yüklendi')].map(String).join('|');
                })()
            """.trimIndent())
            assertTrue("Academy backup export/restore failed: $result", result == "true|true|true|true|true")
        }
    }

    @Test
    fun glossarySearchFiltersByTurkishTermAndCategory() {
        ActivityScenario.launch(MainActivity::class.java).use { scenario ->
            assertTrue("Knowledge route did not render",
                evaluateAfterRouteChange(scenario, "knowledge", "Teknik Bilgi Merkezi") == "true")
            val result = evaluate(scenario, """
                (function() {
                  const search = document.querySelector('#glossary-search');
                  const category = document.querySelector('#glossary-category');
                  const results = document.querySelector('#glossary-results');
                  const count = document.querySelector('#glossary-count');
                  if (!search || !category || !results || !count) return 'MISSING_CONTROLS';
                  search.value = 'iplik';
                  search.dispatchEvent(new Event('input', { bubbles: true }));
                  const queryMatched = results.textContent.toLocaleLowerCase('tr-TR').includes('iplik');
                  category.value = 'YARN';
                  category.dispatchEvent(new Event('change', { bubbles: true }));
                  const headings = [...results.querySelectorAll('article strong')].map((node) => node.textContent.toLocaleLowerCase('tr-TR'));
                  const categoryMatched = headings.length > 0 && headings.every((term) => term.includes('iplik'));
                  const categoryExcluded = !headings.some((term) => term.includes('elyaf'));
                  const countUpdated = count.textContent.includes('terim bulundu');
                  return [queryMatched, categoryMatched, categoryExcluded, countUpdated].map(String).join('|');
                })()
            """.trimIndent())
            assertTrue("Glossary search/filter failed: $result", result == "true|true|true|true")
        }
    }


    @Test
    fun technicalClaimRequiresSourceAndReviewCanBeRevoked() {
        ActivityScenario.launch(MainActivity::class.java).use { scenario ->
            assertTrue("Knowledge route did not render",
                evaluateAfterRouteChange(scenario, "knowledge", "Teknik Bilgi Merkezi") == "true")
            val result = evaluate(scenario, """
                (function() {
                  const set = (form, name, value) => { form.querySelector('[name="' + name + '"]').value = value; };
                  const source = document.querySelector('#knowledge-source-form');
                  const claim = document.querySelector('#knowledge-claim-form');
                  const review = document.querySelector('#knowledge-review-form');
                  if (!source || !claim || !review) return 'MISSING_FORMS';
                  set(source, 'sourceId', 'SRC-ANDROID-527');
                  set(source, 'title', 'Test teknik kaynak');
                  set(source, 'publisher', 'BURTEKS-AI');
                  source.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
                  if (!document.querySelector('#knowledge-source-list').textContent.includes('SRC-ANDROID-527')) return 'SOURCE_NOT_SAVED';
                  set(claim, 'claimId', 'CLM-ANDROID-527');
                  set(claim, 'subjectId', 'COTTON');
                  set(claim, 'statement', 'Pamuk lifine ilişkin eğitim amaçlı açıklama.');
                  set(claim, 'sourceIds', 'SRC-ANDROID-527');
                  claim.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
                  const claimList = document.querySelector('#knowledge-claim-list');
                  const linked = claimList.textContent.includes('CLM-ANDROID-527') &&
                    claimList.textContent.includes('SRC-ANDROID-527');
                  const reviewSelect = document.querySelector('#knowledge-review-claim');
                  const optionPresent = [...reviewSelect.options].some(o => o.value === 'CLM-ANDROID-527');
                  set(review, 'reviewedBy', 'Android test');
                  set(review, 'reviewedAt', '2026-11-23');
                  review.querySelector('[name=reviewConfirmed]').checked = true;
                  review.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
                  const reviewed = claimList.textContent.includes('CLM-ANDROID-527 · REVIEWED');
                  const revoke = claimList.querySelector('[data-revoke-claim-id="CLM-ANDROID-527"]');
                  if (revoke) revoke.click();
                  const revoked = claimList.textContent.includes('CLM-ANDROID-527 · UNVERIFIED');
                  return [linked, optionPresent, reviewed, revoked].map(String).join('|');
                })()
            """.trimIndent())
            assertTrue("Technical claim source/review flow failed: $result",
                result == "true|true|true|true")
        }
    }

    @Test
    fun aboutScreenShowsTEXORABrandDeveloperCreditAndAccessibleTitle() {
        ActivityScenario.launch(MainActivity::class.java).use { scenario ->
            assertTrue("About route did not render",
                evaluateAfterRouteChange(scenario, "about", "Hakkında") == "true")
            val result = evaluate(scenario, """
                (function() {
                  const main = document.querySelector("#app-main");
                  const text = main?.textContent || "";
                  return [
                    document.title === "Hakkında | TEXORA AI",
                    main?.getAttribute("aria-label") === "Hakkında ekranı",
                    text.includes("TEXORA AI"),
                    text.includes("Geliştirici: Abdurrahman Çiftçi"),
                    text.includes("© 2026 Abdurrahman Çiftçi. Tüm hakları saklıdır.")
                  ].map(String).join("|");
                })()
            """.trimIndent())
            assertTrue("About screen identity/accessibility contract failed: $result",
                result == "true|true|true|true|true")
        }
    }
    @Test
    fun localAcademyAndKnowledgeDataSurviveWebViewReload() {
        ActivityScenario.launch(MainActivity::class.java).use { scenario ->
            assertTrue("Academy route did not render",
                evaluateAfterRouteChange(scenario, "academy", "Tekstil Akademisi") == "true")
            val academySaved = evaluate(scenario, """
                (function() {
                  const lesson = document.querySelector(".academy-lesson-progress");
                  if (!lesson) return "MISSING_LESSON";
                  lesson.click();
                  return lesson.getAttribute("aria-pressed") === "true" ? "SAVED" : "NOT_SAVED";
                })()
            """.trimIndent())
            assertTrue("Academy progress was not saved before reload: $academySaved", academySaved == "\"SAVED\"")
            val academyRestored = reloadAndEvaluate(scenario, """
                document.querySelector(".academy-lesson-progress")?.getAttribute("aria-pressed") === "true"
            """.trimIndent())
            assertTrue("Academy progress did not survive WebView reload: $academyRestored", academyRestored == "true")

            assertTrue("Knowledge route did not render",
                evaluateAfterRouteChange(scenario, "knowledge", "Teknik Bilgi Merkezi") == "true")
            val sourceId = "ANDROID-RELOAD-PERSISTENCE-" + System.currentTimeMillis()
            val knowledgeSaved = evaluate(scenario, """
                (function() {
                  const form = document.querySelector("#knowledge-source-form");
                  if (!form) return "MISSING_FORM";
                  form.querySelector("[name=sourceId]").value = "$sourceId";
                  form.querySelector("[name=title]").value = "WebView yeniden yükleme test kaynağı";
                  form.querySelector("[name=publisher]").value = "TEXORA AI Android test";
                  form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
                  return document.querySelector("#knowledge-source-list")?.textContent.includes("$sourceId") ? "SAVED" : "NOT_SAVED";
                })()
            """.trimIndent())
            assertTrue("Knowledge draft was not saved before reload ($sourceId): $knowledgeSaved", knowledgeSaved == "\"SAVED\"")
            val knowledgeRestored = reloadAndEvaluate(scenario, """
                (document.querySelector("#knowledge-source-list")?.textContent || "").includes("$sourceId")
            """.trimIndent())
            assertTrue("Knowledge draft did not survive WebView reload: $knowledgeRestored", knowledgeRestored == "true")
        }
    }
    @Test
    fun academyAndKnowledgeDataSurviveActivityRecreation() {
        ActivityScenario.launch(MainActivity::class.java).use { scenario ->
            assertTrue("Academy route did not render",
                evaluateAfterRouteChange(scenario, "academy", "Tekstil Akademisi") == "true")
            val academyLessonId = evaluate(scenario, """
                (function() {
                  const lesson = document.querySelector(".academy-lesson-progress");
                  if (!lesson) return "";
                  if (lesson.getAttribute("aria-pressed") !== "true") lesson.click();
                  return lesson.getAttribute("aria-pressed") === "true"
                    ? lesson.dataset.academyLessonId || "" : "";
                })()
            """.trimIndent()).trim('"')
            assertTrue("Academy progress could not be marked before recreation", academyLessonId.isNotBlank())

            assertTrue("Knowledge route did not render",
                evaluateAfterRouteChange(scenario, "knowledge", "Teknik Bilgi Merkezi") == "true")
            val sourceId = "ANDROID-ACTIVITY-RECREATE-" + System.currentTimeMillis()
            val sourceSaved = evaluate(scenario, """
                (function() {
                  const form = document.querySelector("#knowledge-source-form");
                  if (!form) return false;
                  form.querySelector("[name=sourceId]").value = "$sourceId";
                  form.querySelector("[name=title]").value = "Activity yeniden oluşturma test kaynağı";
                  form.querySelector("[name=publisher]").value = "TEXORA AI Android test";
                  form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
                  return document.querySelector("#knowledge-source-list")?.textContent.includes("$sourceId") === true;
                })()
            """.trimIndent())
            assertTrue("Knowledge source draft was not saved before recreation", sourceSaved == "true")

            scenario.recreate()

            val knowledgeRestored = reloadAndEvaluate(scenario, """
                location.hash === "#knowledge" &&
                  (document.querySelector("#knowledge-source-list")?.textContent || "").includes("$sourceId")
            """.trimIndent())
            assertTrue("Knowledge source draft or route did not survive Activity recreation: $knowledgeRestored",
                knowledgeRestored == "true")

            assertTrue("Academy route did not render after Activity recreation",
                evaluateAfterRouteChange(scenario, "academy", "Tekstil Akademisi") == "true")
            val academyRestored = evaluate(scenario, """
                [...document.querySelectorAll(".academy-lesson-progress")]
                  .some(lesson => lesson.dataset.academyLessonId === "$academyLessonId" &&
                    lesson.getAttribute("aria-pressed") === "true")
            """.trimIndent())
            assertTrue("Academy progress did not survive Activity recreation: $academyRestored",
                academyRestored == "true")
        }
    }

    @Test
    fun localLearningAndKnowledgeDataSurviveOfflineProcessRestart() {
        val instrumentation = androidx.test.platform.app.InstrumentationRegistry.getInstrumentation()
        instrumentation.uiAutomation.executeShellCommand("svc wifi disable; svc data disable").close()
        try {
            var lessonId = ""
            val sourceId = "ANDROID-OFFLINE-RESTART-" + System.currentTimeMillis()
            ActivityScenario.launch(MainActivity::class.java).use { scenario ->
                assertTrue("Home route did not load without network",
                    evaluateAfterRouteChange(scenario, "home", "Teknik bilginin") == "true")
                assertTrue("Local app shell title is incorrect offline",
                    evaluate(scenario, "document.title").contains("TEXORA AI"))
                assertTrue("Academy route unavailable offline",
                    evaluateAfterRouteChange(scenario, "academy", "Tekstil Akademisi") == "true")
                lessonId = evaluate(scenario, """
                    (function() {
                      const lesson = document.querySelector('.academy-lesson-progress');
                      if (!lesson) return '';
                      lesson.click();
                      return lesson.getAttribute('aria-pressed') === 'true'
                        ? lesson.dataset.academyLessonId || '' : '';
                    })()
                """.trimIndent()).trim('"')
                assertTrue("Academy progress could not be saved offline", lessonId.isNotBlank())

                assertTrue("Knowledge route unavailable offline",
                    evaluateAfterRouteChange(scenario, "knowledge", "Teknik Bilgi Merkezi") == "true")
                val saved = evaluate(scenario, """
                    (function() {
                      const form = document.querySelector('#knowledge-source-form');
                      if (!form) return false;
                      form.querySelector('[name=sourceId]').value = "$sourceId";
                      form.querySelector('[name=title]').value = "Çevrimdışı yeniden başlatma kaynağı";
                      form.querySelector('[name=publisher]').value = "TEXORA AI Android";
                      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
                      return (document.querySelector('#knowledge-source-list')?.textContent || '').includes("$sourceId");
                    })()
                """.trimIndent())
                assertTrue("Knowledge draft could not be saved offline", saved == "true")
            }

            instrumentation.uiAutomation.executeShellCommand("am force-stop com.burteks.ai").close()

            ActivityScenario.launch(MainActivity::class.java).use { restarted ->
                assertTrue("Home route did not cold-start offline after process stop",
                    evaluateAfterRouteChange(restarted, "home", "Teknik bilginin") == "true")
                assertTrue("App shell title is incorrect after offline cold start",
                    evaluate(restarted, "document.title").contains("TEXORA AI"))
                assertTrue("Knowledge route unavailable after offline process restart",
                    evaluateAfterRouteChange(restarted, "knowledge", "Teknik Bilgi Merkezi") == "true")
                val knowledgeRestored = evaluate(restarted, """
                    (document.querySelector('#knowledge-source-list')?.textContent || '').includes("$sourceId")
                """.trimIndent())
                assertTrue("Knowledge draft was lost after offline process restart: $knowledgeRestored",
                    knowledgeRestored == "true")

                assertTrue("Academy route unavailable after offline process restart",
                    evaluateAfterRouteChange(restarted, "academy", "Tekstil Akademisi") == "true")
                val academyRestored = evaluate(restarted, """
                    [...document.querySelectorAll('.academy-lesson-progress')]
                      .some(item => item.dataset.academyLessonId === "$lessonId" &&
                        item.getAttribute('aria-pressed') === 'true')
                """.trimIndent())
                assertTrue("Academy progress was lost after offline process restart: $academyRestored",
                    academyRestored == "true")
            }
        } finally {
            instrumentation.uiAutomation.executeShellCommand("svc wifi enable; svc data enable").close()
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

    private fun reloadAndEvaluate(scenario: ActivityScenario<MainActivity>, script: String): String {
        val latch = CountDownLatch(1)
        var result = ""
        scenario.onActivity { activity ->
            val webView = findWebView(activity.window.decorView)
            if (webView == null) {
                result = "NO_WEBVIEW"
                latch.countDown()
            } else {
                webView.reload()
                val deadline = System.currentTimeMillis() + 18_000
                val poll = object : Runnable {
                    override fun run() {
                        webView.evaluateJavascript(script) { value ->
                            result = value ?: ""
                            if (result == "true" || System.currentTimeMillis() >= deadline) {
                                latch.countDown()
                            } else {
                                Handler(Looper.getMainLooper()).postDelayed(this, 100)
                            }
                        }
                    }
                }
                Handler(Looper.getMainLooper()).postDelayed(poll, 100)
            }
        }
        assertTrue("WebView reload JavaScript timed out", latch.await(20, TimeUnit.SECONDS))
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
                            "(document.querySelector('#app-main h1')?.textContent || '').includes('$expectedHeading') && (('$route' === 'about') ? document.querySelector('#app-nav a[aria-current=page]') === null : document.querySelector('#app-nav a[aria-current=page]')?.getAttribute('href') === '#$route')"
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
