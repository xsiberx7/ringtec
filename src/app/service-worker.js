const LEGACY_CACHE_NAME = 'burteks-ai-shell-v1';

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.delete(LEGACY_CACHE_NAME)
      .then(() => self.registration.unregister())
      .then(() => self.clients.matchAll({ type: 'window', includeUncontrolled: true }))
      .then((clients) => Promise.all(
        clients.map((client) => client.navigate(client.url).catch(() => null))
      ))
  );
});
