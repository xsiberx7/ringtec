package com.ringtex.app;

import android.os.SystemClock;
import android.webkit.WebView;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.ext.junit.rules.ActivityScenarioRule;
import org.junit.Rule;
import org.junit.Test;
import org.junit.runner.RunWith;

import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;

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
                        if ("true".equals(value)) ready.countDown();
                        else webView.postDelayed(poll[0], 100L);
                    }
                );
            };
            webView.post(poll[0]);
        });

        assertTrue("RINGTEX WebView zamanında hazır olmadı: " + state.get(),
            ready.await(25, TimeUnit.SECONDS));
        assertEquals("RINGTEX WebView hazır olmalı", "true", state.get());
    }

    @Test
    public void packagedHomeLoadsAndRemovedModulesStayAbsent() throws Exception {
        waitForAppReady();

        CountDownLatch checked = new CountDownLatch(1);
        AtomicReference<String> result = new AtomicReference<>("not-checked");
        activityRule.getScenario().onActivity(activity -> {
            WebView webView = activity.getBridge().getWebView();
            String script = "(() => {"
                + "const nav=document.querySelector('nav');"
                + "const t=(nav?.innerText||'').toLocaleLowerCase('tr');"
                + "const groups=nav?.querySelectorAll('.menu-category').length||0;"
                + "const retained=['elastan','likra stok ve üretim','makine bilgileri','fitil bitiş hesabı'];"
                + "const ok=!!nav && groups===5 && retained.every(x=>t.includes(x)) && t.includes(\\\"işletme ve makine takibi\\\") && t.includes(\\\"işletme & makine parametre takip\\\")"
                + " && !t.includes('kopça') && !t.includes('klips');"
                + "return ok ? 'PASS' : 'FAIL groups='+groups+' menu='+t;"
                + "})()";
            webView.evaluateJavascript(script, value -> {
                result.set(value == null ? "null" : value);
                checked.countDown();
            });
        });

        assertTrue("Menü doğrulaması zaman aşımına uğradı", checked.await(10, TimeUnit.SECONDS));
        assertEquals("Son RINGTEX menüsü korunmalı; Kopça ve Klips bulunmamalı", "\"PASS\"", result.get());
    }
}
