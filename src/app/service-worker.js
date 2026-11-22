const LEGACY_CACHE_NAME = 'burteks-ai-shell-v1';

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  const legacyScopePath = new URL(self.registration.scope).pathname;
  event.waitUntil(
    caches.delete(LEGACY_CACHE_NAME)
      .then(() => self.registration.unregister())
      .then(() => self.clients.matchAll({ type: 'window', includeUncontrolled: true }))
      .then((clients) => Promise.all(
        clients
          .filter((client) => new URL(client.url).pathname.startsWith(legacyScopePath))
          .map((client) => client.navigate(client.url).catch(() => null))
      ))
  );
});
