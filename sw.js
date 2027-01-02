'use strict';
/* ABYSS — offline service worker.
   Strategy: network-first with short timeout and cache fallback.
   All game code, data, icons and manifest are cached locally after the first visit. */
const CACHE = 'abyss-lost-soul-v4';
const ASSETS = [
  './', './index.html', './manifest.webmanifest',
  './icons/icon-48.png', './icons/icon-72.png', './icons/icon-96.png', './icons/icon-144.png', './icons/icon-192.png', './icons/icon-512.png',
  './assets/brand/logo-abyss.svg', './assets/brand/logo-mark.svg',
  './js/adaptive_overhaul.js',
  './js/definitive_overhaul.js',
  './js/artifact_art.js',
  './js/artifact_combos.js',
  './js/boss_overhaul.js',
  './js/bosses.js',
  './js/cadence.js',
  './js/data.js',
  './js/endings.js',
  './js/enemies.js',
  './js/enemy_ai_overhaul.js',
  './js/equip.js',
  './js/feel.js',
  './js/lore.js',
  './js/main.js',
  './js/pixel.js',
  './js/regions.js',
  './js/relic_effects.js',
  './js/relic_souls.js',
  './js/roguelike.js',
  './js/studio_overhaul.js',
  './js/systems.js',
  './js/systems2.js',
  './js/systems3.js',
  './js/systems4.js',
  './js/systems5.js',
  './js/ui.js',
  './js/ui2.js',
  './js/ui3.js',
  './js/ui_lost.js',
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(ASSETS.map(a => c.add(new Request(a, { cache: 'reload' }))))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(req, { ignoreSearch: true });
    const net = fetch(req).then(res => {
      if (res && res.ok && res.type === 'basic') cache.put(req, res.clone()).catch(() => {});
      return res;
    }).catch(() => null);
    if (cached) {
      // serve cache immediately, refresh in background
      e.waitUntil(net);
      return cached;
    }
    const res = await net;
    if (res) return res;
    if (req.mode === 'navigate') { const fb = await cache.match('./index.html'); if (fb) return fb; }
    return new Response('Offline', { status: 503, statusText: 'Offline' });
  })());
});
