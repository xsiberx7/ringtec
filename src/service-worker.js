const CACHE_NAME = 'burteks-ai-shell-v44';
const APP_FILES = [
  './app/index.html',
  './app/styles.css',
  './app/main.js',
  './app/file-processor.js',
  './app/assistant-tool-router.js',
  './app/assistant-message-engine.js',
  './app/navigation.js',
  './app/screens.js',
  './app/academy-catalog.js',
  './app/maintenance-lab-catalog.js',
  './app/education-source-catalog.js',
  './app/machine-family-education-index.js',
  './app/textile-learning-relationships.js',
  './app/competency-catalog.js',
  './app/glossary-catalog.js',
  './app/glossary-sources.js',
  './app/local-knowledge-store.js',
  './app/storage-ui.js',
  './app/configuration.js',
  './app/chat-config.js',
  './app/chat-service.js',
  './app/manifest.webmanifest',
  './app/icon.svg',
  './core/formula-engine.mjs',
  './core/offline-ai-device.mjs',
  './core/offline-ai-runtime.mjs',
  './core/offline-ai-runtime-compatibility.mjs',
  './core/offline-ai-model-manifest.mjs',
  './core/offline-ai-model-repository.mjs',
  './core/technical-knowledge.mjs',
  './core/technical-teacher.mjs',
  './core/academy.mjs',
  './core/academy-progress.mjs',
  './core/academy-glossary-links.mjs',
  './core/learning-relationship-validation.mjs',
  './core/competency.mjs',
  './core/machine-reference.mjs',
  './core/glossary.mjs'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key.startsWith('burteks-ai-shell-') && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.open(CACHE_NAME)
      .then((cache) => cache.match(event.request))
      .then((cached) => cached || fetch(event.request))
      .catch(() => fetch(event.request))
  );
});
