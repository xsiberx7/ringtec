package com.ringtex.app;

import android.os.SystemClock;
import android.webkit.WebView;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.ext.junit.rules.ActivityScenarioRule;
import androidx.test.espresso.web.sugar.Web;
import androidx.test.espresso.web.webdriver.Locator;
import org.junit.Rule;
import org.junit.Test;
import org.junit.runner.RunWith;

import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;

import static androidx.test.espresso.web.assertion.WebViewAssertions.webMatches;
import static androidx.test.espresso.web.webdriver.DriverAtoms.findElement;
import static androidx.test.espresso.web.webdriver.DriverAtoms.getText;
import static androidx.test.espresso.web.webdriver.DriverAtoms.webClick;
import static androidx.test.espresso.web.webdriver.DriverAtoms.webKeys;
import static org.hamcrest.Matchers.containsString;
import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertTrue;

@RunWith(AndroidJUnit4.class)
public class MainActivityUiTest {
    @Rule
    public ActivityScenarioRule<MainActivity> activityRule =
        new ActivityScenarioRule<>(MainActivity.class);

    private void waitForAppReady() throws Exception {
        CountDownLatch ready = new CountDownLatch(1);
        AtomicReference<String> state = new AtomicReference<>("not-started");

        activityRule.getScenario().onActivity(activity -> {
            WebView webView = activity.getBridge() == null ? null : activity.getBridge().getWebView();
            if (webView == null) {
                state.set("WebView unavailable");
                ready.countDown();
                return;
            }

            long deadline = SystemClock.uptimeMillis() + 20000L;
            Runnable[] poll = new Runnable[1];
            poll[0] = () -> {
                if (SystemClock.uptimeMillis() >= deadline) {
                    state.set("timeout");
                    ready.countDown();
                    return;
                }

                webView.evaluateJavascript(
                    "document.documentElement.classList.contains('app-ready')",
                    value -> {
                        state.set(value == null ? "null" : value);
                        if ("true".equals(value)) {
                            ready.countDown();
                        } else {
                            webView.postDelayed(poll[0], 100L);
                        }
                    }
                );
            };
            webView.post(poll[0]);
        });

        assertTrue(
            "RINGTEX WebView uygulama modüllerini zamanında yükleyemedi: " + state.get(),
            ready.await(25, TimeUnit.SECONDS)
        );
        assertEquals("RINGTEX WebView hazır olmalı", "true", state.get());
    }

    private void openCountModule() {
        Web.onWebView()
            .withElement(findElement(Locator.CSS_SELECTOR, ".menu-category:nth-of-type(2) > .menu-category-toggle"))
            .perform(webClick());

        Web.onWebView()
            .withElement(findElement(Locator.CSS_SELECTOR, "button[data-panel='count']"))
            .perform(webClick());
    }

    @Test
    public void packagedHomeAndPrimaryNavigationLoad() throws Exception {
        waitForAppReady();

        Web.onWebView()
            .withElement(findElement(Locator.CSS_SELECTOR, ".brand-copy h1"))
            .check(webMatches(getText(), containsString("RINGTEX")));

        openCountModule();

        Web.onWebView()
            .withElement(findElement(Locator.CSS_SELECTOR, "#app h2"))
            .check(webMatches(getText(), containsString("İplik numarası dönüşümü")));
    }

    @Test
    public void yarnCountConversionFormAcceptsInputAndRendersResult() throws Exception {
        waitForAppReady();

        Web.onWebView()
            .withElement(findElement(Locator.CSS_SELECTOR, ".brand-copy h1"))
            .check(webMatches(getText(), containsString("RINGTEX")));

        openCountModule();

        Web.onWebView()
            .withElement(findElement(Locator.CSS_SELECTOR, "input[name='value']"))
            .perform(webKeys("20"));

        Web.onWebView()
            .withElement(findElement(Locator.CSS_SELECTOR, "button[type='submit']"))
            .perform(webClick());

        Web.onWebView()
            .withElement(findElement(Locator.CSS_SELECTOR, "#count-conversion-result"))
            .check(webMatches(getText(), containsString("Dönüştürülmüş değer")));
    }
}
