const VERSION = '1.31.0';
const CACHE_NAME = `arena-strike-${VERSION}`;
const HD_CACHE_NAME = 'arena-strike-hd-v2';
const FIREBASE_RUNTIME_CACHE = 'arena-strike-firebase-v1';
const FIREBASE_CDN_PREFIX = '/firebasejs/11.10.0/';

const ASSETS = [
  './',
  './index.html',
  './config.js',
  './backend.js',
  './supabase.js',
  './vendor/supabase.js',
  './game.js',
  './styles.css',
  './manifest.webmanifest',
  './pwa.js',
  './version.json',
  './CREDITS.txt',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './vendor/three.module.min.js',
  './vendor/peerjs.min.js',
  './assets/manifest.json',
  './assets/tiers/low/manifest.json',
  './assets/tiers/medium/manifest.json',
  './assets/tiers/high/manifest.json',
  './assets/tiers/ultra/manifest.json',
  './assets/previews/yard.webp',
  './assets/previews/yard_night.webp',
  './assets/previews/maze.webp',
  './assets/previews/maze_night.webp',
  './assets/previews/tower.webp',
  './assets/previews/tower_night.webp',
  './assets/previews/triangle.webp',
  './assets/previews/triangle_night.webp',
  './assets/previews/candy_neon.webp',
  './assets/previews/candy_neon_night.webp',
  './assets/previews/glass_hall.webp',
  './assets/previews/glass_hall_night.webp',
  './assets/previews/corridor.webp',
  './assets/previews/corridor_night.webp',
  './assets/previews/neon_vault.webp',
  './assets/previews/neon_vault_night.webp',
  './assets/previews/bunker_split.webp',
  './assets/previews/bunker_split_night.webp',
  './assets/previews/sky_bridge.webp',
  './assets/previews/sky_bridge_night.webp'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== CACHE_NAME && k !== HD_CACHE_NAME && k !== FIREBASE_RUNTIME_CACHE)
          .map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);

  // Runtime cache for Firebase modular SDK CDN files (never required during offline install)
  if (url.origin === 'https://www.gstatic.com' && url.pathname.startsWith(FIREBASE_CDN_PREFIX)) {
    event.respondWith(
      caches.open(FIREBASE_RUNTIME_CACHE).then((cache) =>
        cache.match(event.request).then((cached) => {
          if (cached) return cached;
          return fetch(event.request).then((res) => {
            if (res && res.ok) cache.put(event.request, res.clone());
            return res;
          });
        })
      )
    );
    return;
  }

  if (url.origin !== location.origin) return;
  if (url.pathname.endsWith('/version.json') || url.pathname.endsWith('version.json')) {
    event.respondWith(fetch(event.request, { cache: 'no-store' }).catch(() => caches.match(event.request)));
    return;
  }

  // Lazy runtime cache for heavy HD textures & WAV audio assets (kept out of initial install for weak devices)
  if (url.pathname.includes('/assets/textures/') || url.pathname.includes('/assets/audio/')) {
    event.respondWith(
      caches.open(HD_CACHE_NAME).then((cache) =>
        cache.match(event.request).then((cached) => {
          if (cached) return cached;
          return fetch(event.request).then((res) => {
            if (res && res.ok) cache.put(event.request, res.clone());
            return res;
          }).catch(() => cached);
        })
      )
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
