export function isNativeAppRuntime(runtime = globalThis) {
  const capacitor = runtime?.Capacitor;
  if (typeof capacitor?.isNativePlatform === "function") {
    try {
      if (capacitor.isNativePlatform() === true) return true;
    } catch {
      // A not-yet-ready native bridge must not prevent protocol fallback detection.
    }
  }
  const protocol = runtime?.location?.protocol;
  return protocol === "capacitor:" || protocol === "ionic:";
}

export function shouldRegisterServiceWorker(runtime = globalThis) {
  if (isNativeAppRuntime(runtime)) return false;
  if (runtime?.location?.protocol === "file:") return false;
  return typeof runtime?.navigator?.serviceWorker?.register === "function";
}
