'use strict';
/* Bootstrap after every expansion module is loaded and patched. */
/* Offline PWA: cache app shell for Android/offline play. */
try {
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', () => { try { navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (_) {} });
  }
} catch (_) {}
try {
  boot();
} catch (e) {
  try { console.error('ABYSS boot error', e); } catch (_) {}
}
