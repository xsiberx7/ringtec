package com.ringtex.app;

import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.ext.junit.rules.ActivityScenarioRule;
import org.junit.Rule;
import org.junit.Test;
import org.junit.runner.RunWith;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertFalse;

@RunWith(AndroidJUnit4.class)
public class MainActivityUiTest {
    @Rule
    public ActivityScenarioRule<MainActivity> activityRule =
        new ActivityScenarioRule<>(MainActivity.class);

    @Test
    public void activityUsesRINGTEXApplicationIdentity() {
        activityRule.getScenario().onActivity(activity -> {
            assertEquals("com.ringtex.app", activity.getPackageName());
            assertFalse(activity.isFinishing());
        });
    }

    @Test
    public void mainActivityCreatesVisibleContentWindow() {
        activityRule.getScenario().onActivity(activity -> {
            assertNotNull(activity.getWindow());
            assertNotNull(activity.findViewById(android.R.id.content));
        });
    }
}
