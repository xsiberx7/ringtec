import test from "node:test";
import assert from "node:assert/strict";
import { isNativeAppRuntime, shouldRegisterServiceWorker } from "../src/core/platform-runtime.js";

function runtime({ protocol = "https:", native = false, register = true } = {}) {
  return {
    location: { protocol },
    Capacitor: { isNativePlatform: () => native },
    navigator: { serviceWorker: register ? { register() {} } : undefined }
  };
}

test("native Capacitor runtime is detected and never registers a web service worker", () => {
  const native = runtime({ native: true });
  assert.equal(isNativeAppRuntime(native), true);
  assert.equal(shouldRegisterServiceWorker(native), false);
});

test("PWA runtime keeps service worker registration enabled", () => {
  const browser = runtime();
  assert.equal(isNativeAppRuntime(browser), false);
  assert.equal(shouldRegisterServiceWorker(browser), true);
});

test("capacitor and ionic URL schemes are recognized as native fallbacks", () => {
  assert.equal(isNativeAppRuntime(runtime({ protocol: "capacitor:", native: false })), true);
  assert.equal(isNativeAppRuntime(runtime({ protocol: "ionic:", native: false })), true);
});

test("file URLs and browsers without service worker support remain safe", () => {
  assert.equal(shouldRegisterServiceWorker(runtime({ protocol: "file:" })), false);
  assert.equal(shouldRegisterServiceWorker(runtime({ register: false })), false);
});

test("native platform detection failures do not break application startup", () => {
  const broken = runtime();
  broken.Capacitor.isNativePlatform = () => { throw new Error("bridge unavailable"); };
  assert.equal(isNativeAppRuntime(broken), false);
  assert.equal(shouldRegisterServiceWorker(broken), true);
});
