export function isNativeAppRuntime(runtime = globalThis) {
  const capacitor = runtime?.Capacitor;
  if (typeof capacitor?.isNativePlatform === "function") {
    try {
      return capacitor.isNativePlatform() === true;
    } catch {
      return false;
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
