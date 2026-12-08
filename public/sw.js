// WorkTrace Service Worker — PWA offline shell.
// Caches the app shell for offline loading. Does NOT cache API responses or
// user data — those are managed by the IndexedDB offline layer (fieldDB.js).
// Pending mutations are never affected by service worker updates.

const CACHE_NAME = "worktrace-shell-v1";
const APP_SHELL = ["/", "/mobile", "/manifest.json"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// Network-first for navigation requests, cache fallback for offline.
// API calls (base44) always go to network — IndexedDB handles offline data.
self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  // Never intercept API calls — they go to the server or fail (IndexedDB handles offline)
  if (url.pathname.startsWith("/api/") || url.hostname.includes("base44") || url.hostname.includes("wixstatic")) {
    return;
  }

  // Navigation requests — network first, cache fallback
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(() => caches.match(request).then((cached) => cached || caches.match("/mobile")))
    );
    return;
  }

  // Static assets — cache first
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response.ok && response.type === "basic") {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      }).catch(() => cached);
    })
  );
});

// Handle update messages — never discard pending mutations
self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});
