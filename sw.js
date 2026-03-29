/* ===== SAFEHER - SERVICE WORKER (PWA) ===== */
const CACHE_NAME = 'safeher-v1';
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/login.html',
  '/register.html',
  '/dashboard.html',
  '/sos.html',
  '/tracking.html',
  '/safe-route.html',
  '/evidence.html',
  '/contacts.html',
  '/settings.html',
  '/css/style.css',
  '/js/app.js',
  '/js/sos.js',
  '/js/voice.js',
  '/js/evidence.js',
  '/js/ai-detection.js',
  '/manifest.json'
];

// Install: cache static assets
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

// Activate: clean old caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Fetch: cache-first for static, network-first for API
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);

  // API calls: network only
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(fetch(event.request).catch(() =>
      new Response(JSON.stringify({ success: false, message: 'Offline' }), {
        headers: { 'Content-Type': 'application/json' }
      })
    ));
    return;
  }

  // Static assets: cache first
  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;
      return fetch(event.request).then(res => {
        if (res.ok) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        }
        return res;
      }).catch(() => caches.match('/index.html'));
    })
  );
});

// Background sync for SOS (when back online)
self.addEventListener('sync', event => {
  if (event.tag === 'sos-sync') {
    event.waitUntil(syncPendingSOS());
  }
});

async function syncPendingSOS() {
  // Sync any pending SOS alerts stored in IndexedDB
  console.log('[SW] Syncing pending SOS alerts...');
}
