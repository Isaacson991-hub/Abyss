'use strict';
/* Bootstrap after every expansion module is loaded and patched. */
try {
  boot();
} catch (e) {
  try { console.error('ABYSS boot error', e); } catch (_) {}
}
