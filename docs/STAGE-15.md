# Stage 15 — Offline resilience and cache lifecycle
- Updated app-shell cache version to v2.
- Activation deletes only older caches prefixed with the RINGTEX shell name, preserving unrelated caches.
- Navigation is network-first and refreshes cached index on success; offline fallback uses cached index then root.
- Successful same-origin runtime assets are cached.
- Added source-level regression tests for offline navigation, cache scoping and runtime caching.
- GitHub Actions tests are pending. Device/browser offline verification remains necessary.
