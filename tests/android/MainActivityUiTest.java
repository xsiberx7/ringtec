package com.ringtex.app;

import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.ext.junit.rules.ActivityScenarioRule;
import androidx.test.espresso.web.sugar.Web;
import androidx.test.espresso.web.webdriver.Locator;
import org.junit.Rule;
import org.junit.Test;
import org.junit.runner.RunWith;

import static androidx.test.espresso.web.assertion.WebViewAssertions.webMatches;
import static androidx.test.espresso.web.webdriver.DriverAtoms.findElement;
import static androidx.test.espresso.web.webdriver.DriverAtoms.getText;
import static androidx.test.espresso.web.webdriver.DriverAtoms.webClick;
import static androidx.test.espresso.web.webdriver.DriverAtoms.webKeys;
import static org.hamcrest.Matchers.containsString;

@RunWith(AndroidJUnit4.class)
public class MainActivityUiTest {
    @Rule
    public ActivityScenarioRule<MainActivity> activityRule =
        new ActivityScenarioRule<>(MainActivity.class);

    @Test
    public void packagedHomeAndPrimaryNavigationLoad() {
        Web.onWebView()
            .withElement(findElement(Locator.CSS_SELECTOR, "html.app-ready"))
            .check(webMatches(getText(), containsString("RINGTEX")));

        Web.onWebView()
            .withElement(findElement(Locator.CSS_SELECTOR, "button[data-panel='count']"))
            .perform(webClick());

        Web.onWebView()
            .withElement(findElement(Locator.CSS_SELECTOR, "#app h2"))
            .check(webMatches(getText(), containsString("İplik numarası dönüşümü")));
    }

    @Test
    public void yarnCountConversionFormAcceptsInputAndRendersResult() {
        Web.onWebView()
            .withElement(findElement(Locator.CSS_SELECTOR, "html.app-ready"))
            .check(webMatches(getText(), containsString("RINGTEX")));

        Web.onWebView()
            .withElement(findElement(Locator.CSS_SELECTOR, "button[data-panel='count']"))
            .perform(webClick());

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
