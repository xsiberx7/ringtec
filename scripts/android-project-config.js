const MAIN_ACTIVITY = /<activity\\b(?=[^>]*\\bandroid:name\\s*=\\s*["']\\.MainActivity["'])[^>]*>/gs;

export function configureMainActivityManifest(manifest) {
  if (typeof manifest !== "string" || !manifest.trim()) {
    throw new TypeError("AndroidManifest.xml içeriği boş veya geçersiz.");
  }

  const activities = [...manifest.matchAll(MAIN_ACTIVITY)];
  if (activities.length !== 1) {
    throw new Error(`Tek bir .MainActivity bekleniyordu; bulunan: ${activities.length}.`);
  }

  const activityTag = activities[0][0];
  const start = activities[0].index;
  const end = manifest.indexOf("</activity>", start);
  if (end < 0) throw new Error(".MainActivity kapanış etiketi bulunamadı.");

  const activityBlock = manifest.slice(start, end + "</activity>".length);
  if (!/android:exported\\s*=\\s*["']true["']/.test(activityTag)) {
    throw new Error(".MainActivity dışa aktarım ayarı true olmalıdır.");
  }
  if (!/android\\.intent\\.action\\.MAIN/.test(activityBlock)
    || !/android\\.intent\\.category\\.LAUNCHER/.test(activityBlock)) {
    throw new Error(".MainActivity ana başlatıcı etkinlik olarak tanımlanmamış.");
  }

  const nextTag = /android:windowSoftInputMode\\s*=\\s*["'][^"']*["']/.test(activityTag)
    ? activityTag.replace(/android:windowSoftInputMode\\s*=\\s*["'][^"']*["']/, 'android:windowSoftInputMode="adjustResize"')
    : activityTag.replace(/\\s*\\/?>(?=$)/, match => ` android:windowSoftInputMode="adjustResize"${match}`);

  return manifest.slice(0, start) + nextTag + manifest.slice(start + activityTag.length);
}

export function verifyAndroidApplicationId(gradle, expectedApplicationId) {
  if (typeof gradle !== "string" || typeof expectedApplicationId !== "string" || !expectedApplicationId.trim()) {
    throw new TypeError("Android uygulama kimliği doğrulaması için geçerli içerik ve kimlik gerekir.");
  }
  const matches = [...gradle.matchAll(/\\bapplicationId\\s*(?:=\\s*)?["']([^"']+)["']/g)];
  if (matches.length !== 1 || matches[0][1] !== expectedApplicationId) {
    throw new Error(`Android applicationId uyuşmuyor. Beklenen: ${expectedApplicationId}; bulunan: ${matches.map(match => match[1]).join(", ") || "yok"}.`);
  }
  return true;
}
