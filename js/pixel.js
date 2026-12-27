'use strict';
/* ============================================================================
   PHASE 3 — PIXEL ART VISUAL OVERHAUL
   - 13 redesigned animated soul sprites (idle / walk / cast / attack)
   - boss identity overlays + phase-based appearance changes
   - 24 distinct regional foreground/parallax layers + animated light shafts
   - reusable portrait painter for Soul Shrine and ending cinematics
   ============================================================================ */
const PIX = (() => {
  function px(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }

  const PAL = [
    { body: '#b9b4c9', dark: '#494357', light: '#f2ecff', accent: '#ffe066', eye: '#ffffff' }, // 0 THE HOLLOW
    { body: '#6f9fc9', dark: '#2b3f5b', light: '#b8e4ff', accent: '#e8e0f0', eye: '#ffffff' }, // 1 THE WRETCHED
    { body: '#ff7a45', dark: '#7a2418', light: '#ffd08a', accent: '#ffe066', eye: '#fff3c4' }, // 2 THE SCARLET
    { body: '#c084fc', dark: '#3d2463', light: '#ecd9ff', accent: '#ffe066', eye: '#ffe066' }, // 3 THE ORACLE
    { body: '#7fd1e8', dark: '#245a70', light: '#d8f6ff', accent: '#c084fc', eye: '#ffffff' }, // 4 THE VESSEL
    { body: '#3ddc97', dark: '#135c42', light: '#a6ffea', accent: '#ffe066', eye: '#07140f' }, // 5 THE CHOIR
    { body: '#a855f7', dark: '#3b1a66', light: '#e0b0ff', accent: '#f1c40f', eye: '#f1c40f' }, // 6 THE HEX
    { body: '#f1c40f', dark: '#6b4a10', light: '#fff2b0', accent: '#ffffff', eye: '#ffffff' }, // 7 THE HOUR
    { body: '#3ddc97', dark: '#0a3a30', light: '#7ff0c8', accent: '#7fd1e8', eye: '#0a0a0a' }, // 8 THE ABYSSAL
    { body: '#c9c1d9', dark: '#3a3348', light: '#f2ecff', accent: '#e04f6e', eye: '#ff8095' }, // 9 THE WIDOW
    { body: '#7fd1e8', dark: '#274a5c', light: '#d8f6ff', accent: '#ff7a45', eye: '#ff7a45' }, // 10 THE EXILE
    { body: '#c77dff', dark: '#4a2566', light: '#f0d8ff', accent: '#ffffff', eye: '#ffffff' }, // 11 THE MARIONETTE
    { body: '#f1c40f', dark: '#6b2a1a', light: '#fff2b0', accent: '#c0392b', eye: '#ff6b5c' }  // 12 THE LAST KING
  ];

  /* Each soul draws a 22x22 pixel figure. pose: 0 idleA, 1 idleB, 2 walkA, 3 walkB, 4 attack/cast */
  function drawSoul(g, i, pose, t, flash) {
    const P = PAL[i] || PAL[0];
    const b = P.body, d = P.dark, l = P.light, a = P.accent, e = P.eye;
    const oy = pose === 1 ? 1 : 0;
    const wa = pose === 2 ? 1 : 0, wb = pose === 3 ? 1 : 0;
    const cast = pose === 4;
    if (flash) { /* flash is applied by replacing body colours below */ }
    const B = flash ? '#ffffff' : b, D = flash ? '#e8e0f0' : d, L = flash ? '#ffffff' : l;
    switch (i) {
      case 0: { // THE HOLLOW — incomplete outline, hollow chest, floating hands, weak candle
        px(g, 8, 5 + oy, 6, 1, B); px(g, 7, 6 + oy, 1, 5, B); px(g, 14, 6 + oy, 1, 5, B); px(g, 8, 11 + oy, 6, 1, B);
        px(g, 9, 7 + oy, 1, 1, e); px(g, 12, 7 + oy, 1, 1, e);
        px(g, 10, 8 + oy, 2, 3, '#0a0712'); // hollow core gap
        px(g, 5, 11 + oy, 2, 1, B); px(g, 15, 11 + oy, 2, 1, B); // detached hands
        px(g, 8 - wa, 12 + oy, 2, 6, D); px(g, 12 + wb, 12 + oy, 2, 6, D);
        px(g, 7 - wa, 18 + oy, 4, 1, B); px(g, 11 + wb, 18 + oy, 4, 1, B);
        px(g, 16, 9 + oy, 2, 4, D); px(g, 16, 8 + oy, 1, 1, L);
        const fl = Math.sin(t * 11 + 1) > 0 ? 1 : 0;
        px(g, 16, 6 + oy - fl - (cast ? 1 : 0), 2, 2 + (cast ? 1 : 0), cast ? '#ffffff' : a);
        px(g, 17, 5 + oy - fl, 1, 1, '#ffffff');
        if (cast) { px(g, 15, 4 + oy, 4, 1, a); px(g, 13, 3 + oy, 2, 1, a); }
        break; }
      case 1: { // THE WRETCHED — twin silhouettes, two blades
        px(g, 4, 8 + oy, 3, 7, D); px(g, 5, 6 + oy, 2, 2, D); // ghost half
        px(g, 9, 4 + oy, 5, 5, B); px(g, 10, 5 + oy, 3, 1, L); px(g, 10, 6 + oy, 1, 1, e); px(g, 12, 6 + oy, 1, 1, e);
        px(g, 9, 9 + oy, 5, 6, B); px(g, 10, 11 + oy, 3, 3, D);
        px(g, 7, 10 + oy, 2, 4, D); px(g, 14, 10 + oy, 2, 4, D);
        px(g, 9 - wa, 15 + oy, 2, 5, D); px(g, 12 + wb, 15 + oy, 2, 5, D);
        px(g, 6, cast ? 6 : 11 + oy, 1, cast ? 8 : 4, cast ? '#ffffff' : L);
        px(g, 15, cast ? 6 : 11 + oy, 1, cast ? 8 : 4, cast ? '#ffffff' : L);
        if (cast) { px(g, 5, 5 + oy, 3, 1, a); px(g, 14, 5 + oy, 3, 1, a); }
        break; }
      case 2: { // THE SCARLET — broad forge shoulders, horned helm, hammer
        px(g, 8, 4 + oy, 6, 5, B); px(g, 9, 5 + oy, 4, 2, L);
        px(g, 7, 3 + oy, 2, 2, a); px(g, 13, 3 + oy, 2, 2, a); px(g, 5, 4 + oy, 2, 1, a); px(g, 15, 4 + oy, 2, 1, a);
        px(g, 9, 6 + oy, 1, 1, e); px(g, 12, 6 + oy, 1, 1, e);
        px(g, 6, 9 + oy, 10, 6, B); px(g, 8, 10 + oy, 6, 4, D); px(g, 10, 11 + oy, 2, 2, a);
        px(g, 4, 10 + oy, 2, 5, D); px(g, 16, 10 + oy, 2, 5, D);
        px(g, 8 - wa, 15 + oy, 3, 5, D); px(g, 12 + wb, 15 + oy, 3, 5, D);
        // hammer
        px(g, 17, cast ? 5 : 7 + oy, 2, 6, D); px(g, 16, cast ? 4 : 6 + oy, 4, 2, L);
        if (cast) { px(g, 15, 2 + oy, 6, 1, a); px(g, 17, 1 + oy, 2, 1, '#ffffff'); }
        for (let k = 0; k < 3; k++) px(g, 6 + k * 3, 3 + ((t * 6 + k * 2) % 3 | 0), 1, 1, a);
        break; }
      case 3: { // THE ORACLE — tall hood, third eye, crescent staff
        px(g, 8, 2 + oy, 6, 3, d); px(g, 7, 4 + oy, 8, 6, B); px(g, 9, 6 + oy, 4, 3, d);
        px(g, 9, 7 + oy, 1, 1, e); px(g, 12, 7 + oy, 1, 1, e); px(g, 10, 4 + oy, 2, 2, e);
        px(g, 8, 10 + oy, 6, 7, B); px(g, 9, 12 + oy, 4, 3, D); px(g, 10, 13 + oy, 2, 1, a);
        px(g, 6, 11 + oy, 2, 5, D); px(g, 14, 11 + oy, 2, 5, D);
        px(g, 9 - wa, 17 + oy, 2, 4, D); px(g, 11 + wb, 17 + oy, 2, 4, D);
        px(g, 17, 4 + oy, 1, 15, D); px(g, 15, 3 + oy, 3, 1, a); px(g, 18, 3 + oy, 2, 1, a);
        px(g, 16, 2 + oy, 2, 1, cast ? '#ffffff' : a);
        if (cast) { px(g, 14, 1 + oy, 6, 1, a); px(g, 16, 0 + oy, 2, 1, '#ffffff'); }
        break; }
      case 4: { // THE VESSEL — wide chalice torso holding light, crownless
        px(g, 9, 3 + oy, 4, 4, B); px(g, 10, 4 + oy, 2, 1, L); px(g, 10, 5 + oy, 1, 1, e); px(g, 11, 5 + oy, 1, 1, e);
        px(g, 7, 7 + oy, 8, 2, B); px(g, 6, 9 + oy, 10, 7, B); px(g, 8, 10 + oy, 6, 5, D);
        px(g, 9, 11 + oy, 4, 3, a); px(g, 10, 12 + oy, 2, 1, '#ffffff');
        px(g, 4, 10 + oy, 2, 5, D); px(g, 16, 10 + oy, 2, 5, D);
        px(g, 8 - wa, 16 + oy, 2, 5, D); px(g, 12 + wb, 16 + oy, 2, 5, D);
        px(g, 7, cast ? 7 : 8 + oy, 1, cast ? 3 : 1, L); px(g, 14, cast ? 7 : 8 + oy, 1, cast ? 3 : 1, L);
        if (cast) { px(g, 8, 6 + oy, 6, 2, a); px(g, 10, 5 + oy, 2, 1, '#ffffff'); px(g, 6, 4 + oy, 2, 1, a); px(g, 14, 4 + oy, 2, 1, a); }
        break; }
      case 5: { // THE CHOIR — three stacked heads, winged collar
        px(g, 8, 2 + oy, 6, 4, B); px(g, 9, 3 + oy, 4, 2, D); px(g, 10, 3 + oy, 2, 1, e);
        px(g, 5, 5 + oy, 3, 3, D); px(g, 14, 5 + oy, 3, 3, D); px(g, 6, 6 + oy, 1, 1, e); px(g, 15, 6 + oy, 1, 1, e);
        px(g, 8, 6 + oy, 6, 5, B); px(g, 9, 8 + oy, 4, 1, e); px(g, 9, 10 + oy, 4, 1, e);
        px(g, 6, 9 + oy, 10, 6, B); px(g, 8, 9 + oy, 1, 5, a); px(g, 10, 9 + oy, 1, 5, a); px(g, 12, 9 + oy, 1, 5, a);
        px(g, 9 - wa, 15 + oy, 2, 6, D); px(g, 11 + wb, 15 + oy, 2, 6, D);
        px(g, 3, 8 + oy + (cast ? Math.sin(t * 9) : 0), 3, 1, L); px(g, 16, 8 + oy + (cast ? -Math.sin(t * 9) : 0), 3, 1, L);
        px(g, 2, 10 + oy, 3, 1, D); px(g, 17, 10 + oy, 3, 1, D);
        if (cast) { for (let k = 0; k < 4; k++) px(g, 6 + k * 3, 1 + ((t * 5 + k) % 2 | 0), 1, 2, a); }
        break; }
      case 6: { // THE HEX — pointed hood, floating sigil ring, rune orb
        px(g, 9, 2 + oy, 4, 2, d); px(g, 8, 4 + oy, 6, 4, B); px(g, 9, 5 + oy, 1, 1, e); px(g, 12, 5 + oy, 1, 1, e);
        px(g, 8, 8 + oy, 6, 8, B); px(g, 9, 10 + oy, 4, 4, D); px(g, 10, 11 + oy, 2, 2, a);
        px(g, 6, 9 + oy, 2, 5, D); px(g, 14, 9 + oy, 2, 5, D);
        px(g, 9 - wa, 16 + oy, 2, 5, D); px(g, 11 + wb, 16 + oy, 2, 5, D);
        // floating hex sigil
        const hx = 17, hy = 7 + oy + Math.sin(t * 2.4) * 1.5;
        px(g, hx, hy - 2, 2, 1, a); px(g, hx - 1, hy - 1, 1, 1, a); px(g, hx + 2, hy - 1, 1, 1, a);
        px(g, hx, hy + 2, 2, 1, a); px(g, hx - 1, hy + 1, 1, 1, a); px(g, hx + 2, hy + 1, 1, 1, a);
        if (cast) { px(g, 15, 4 + oy, 6, 6, a); px(g, 17, 6 + oy, 2, 2, '#1a1028'); px(g, 3, 6 + oy, 2, 2, a); }
        break; }
      case 7: { // THE HOUR — clock-face head, hourglass torso, long coat
        px(g, 8, 3 + oy, 6, 6, B); px(g, 9, 4 + oy, 4, 4, l); px(g, 10, 5 + oy, 2, 2, d);
        const hand = Math.sin(t * 2) > 0 ? 1 : 0;
        px(g, 11, 5 + oy, 1, 2 + hand, a); px(g, 11, 6 + oy, 2, 1, a);
        px(g, 7, 5 + oy, 1, 2, d); px(g, 14, 5 + oy, 1, 2, d);
        px(g, 8, 9 + oy, 6, 8, B); px(g, 9, 10 + oy, 4, 2, l); px(g, 10, 13 + oy, 2, 2, l); px(g, 9, 16 + oy, 4, 1, l);
        px(g, 6, 10 + oy, 2, 6, D); px(g, 14, 10 + oy, 2, 6, D);
        px(g, 7, 17 + oy, 3, 4, D); px(g, 12 + wb, 17 + oy, 3, 4, D);
        if (cast) { px(g, 6, 9 + oy, 1, 8, a); px(g, 15, 9 + oy, 1, 8, a); px(g, 10, 2 + oy, 2, 1, '#ffffff'); }
        break; }
      case 8: { // THE ABYSSAL — horned deep-dweller, tentacle base, glowing eyes
        px(g, 9, 3 + oy, 4, 4, B); px(g, 7, 2 + oy, 2, 2, d); px(g, 13, 2 + oy, 2, 2, d);
        px(g, 10, 5 + oy, 1, 1, e); px(g, 12, 5 + oy, 1, 1, e);
        px(g, 6, 8 + oy, 10, 6, B); px(g, 8, 9 + oy, 6, 4, D); px(g, 10, 10 + oy, 2, 2, a);
        px(g, 4, 9 + oy, 2, 6, D); px(g, 16, 9 + oy, 2, 6, D);
        for (let k = 0; k < 4; k++) {
          const tx = 8 + k * 2;
          px(g, tx, 14 + oy, 2, 4 + ((k + (t * 2 | 0)) % 2), D);
          px(g, tx + Math.round(Math.sin(t * 3 + k)), 18 + oy, 2, 2, B);
        }
        if (cast) { px(g, 5, 4 + oy, 2, 4, a); px(g, 15, 4 + oy, 2, 4, a); px(g, 8, 14 + oy, 6, 3, a); }
        break; }
      case 9: { // THE WIDOW — veil, mourning dress, red eyes, candle
        px(g, 8, 3 + oy, 6, 6, B); px(g, 7, 5 + oy, 8, 5, d); px(g, 9, 6 + oy, 1, 1, e); px(g, 12, 6 + oy, 1, 1, e);
        px(g, 8, 9 + oy, 6, 5, B); px(g, 6, 12 + oy, 10, 7, D); px(g, 8, 13 + oy, 6, 5, B);
        px(g, 5, 11 + oy, 2, 5, D); px(g, 15, 11 + oy, 2, 5, D);
        px(g, 8 - wa, 19 + oy, 6, 1, D);
        px(g, 3, 9 + oy, 1, 5, a); px(g, 3, 8 + oy, 1, 1, l); px(g, 2, 7 + oy, 3, 1, l);
        if (cast) { px(g, 0, 6 + oy, 2, 2, a); px(g, 5, 6 + oy, 2, 2, a); px(g, 9, 10 + oy, 4, 2, a); }
        break; }
      case 10: { // THE EXILE — lean traveler, crescent portal blade, tattered cloak
        px(g, 9, 4 + oy, 4, 4, B); px(g, 8, 3 + oy, 6, 2, D); px(g, 10, 6 + oy, 1, 1, e);
        px(g, 9, 8 + oy, 4, 7, B); px(g, 7, 9 + oy, 2, 8, D); px(g, 6, 15 + oy, 2, 2 + (Math.sin(t * 5) > 0 ? 1 : 0), D);
        px(g, 5, 11 + oy, 2, 4, D); px(g, 14, 10 + oy, 2, 4, D);
        px(g, 9 - wa, 15 + oy, 2, 5, D); px(g, 12 + wb, 15 + oy, 2, 5, D);
        // portal blade
        const bx = cast ? 17 : 16;
        px(g, bx, 4 + oy, 1, 8, L); px(g, bx + 1, 5 + oy, 1, 2, a); px(g, bx - 1, 6 + oy, 1, 2, a);
        if (cast) { px(g, 15, 2 + oy, 4, 1, '#ffffff'); px(g, 14, 3 + oy, 1, 2, a); }
        break; }
      case 11: { // THE MARIONETTE — puppet joints, strings, painted face
        px(g, 9, 4 + oy, 4, 4, B); px(g, 10, 5 + oy, 1, 1, d); px(g, 11, 5 + oy, 1, 1, d); px(g, 10, 7 + oy, 2, 1, a);
        px(g, 9, 8 + oy, 4, 6, B); px(g, 8, 9 + oy, 1, 4, D); px(g, 13, 9 + oy, 1, 4, D);
        px(g, 9, 14 + oy, 2, 6, D); px(g, 11, 14 + oy, 2, 6, D);
        px(g, 8, 17 + oy, 2, 1, L); px(g, 12, 17 + oy, 2, 1, L);
        px(g, 5, cast ? 7 : 10 + oy, 2, 1, B); px(g, 14, cast ? 7 : 10 + oy, 2, 1, B);
        // strings from above
        for (let k = 0; k < 4; k++) px(g, 5 + k * 4, 0, 1, 4 + (k % 2), 'rgba(240,216,255,0.55)');
        if (cast) { px(g, 4, 5 + oy, 2, 2, '#ffffff'); px(g, 15, 5 + oy, 2, 2, '#ffffff'); }
        break; }
      case 12: { // THE LAST KING — tall, crown, broad cape, greatsword
        px(g, 9, 4 + oy, 4, 4, B); px(g, 9, 6 + oy, 1, 1, e); px(g, 12, 6 + oy, 1, 1, e);
        px(g, 8, 2 + oy, 6, 2, a); px(g, 8, 1 + oy, 1, 2, a); px(g, 10, 1 + oy, 1, 2, a); px(g, 13, 1 + oy, 1, 2, a); px(g, 11, 2 + oy, 1, 1, '#c0392b');
        px(g, 7, 8 + oy, 8, 7, B); px(g, 8, 10 + oy, 6, 2, a); px(g, 10, 10 + oy, 2, 2, d);
        px(g, 5, 8 + oy, 2, 9, d); px(g, 15, 8 + oy, 2, 9, d); // cape
        px(g, 6, 12 + oy, 2, 5, D); px(g, 14, 12 + oy, 2, 5, D);
        px(g, 8 - wa, 15 + oy, 3, 5, D); px(g, 11 + wb, 15 + oy, 3, 5, D);
        // greatsword
        px(g, 18, cast ? 2 : 5 + oy, 2, 9, L); px(g, 17, cast ? 6 : 9 + oy, 4, 1, a);
        if (cast) { px(g, 17, 0 + oy, 4, 1, '#ffffff'); }
        break; }
    }
  }

  const FRAMES = {};
  function soulFrame(i, pose, flash) {
    const key = i + '|' + pose + '|' + (flash ? 1 : 0);
    if (FRAMES[key]) return FRAMES[key];
    const cv = mkCanvas(22, 22), g = cv.getContext('2d');
    drawSoul(g, i, pose, 0, flash);
    FRAMES[key] = cv;
    return cv;
  }
  function currentPose(i, t) {
    let pl = null;
    try { if (typeof P !== 'undefined' && P) pl = P; } catch (_) {}
    if (pl && pl.soulId === i) {
      if ((pl._castT || 0) > 0 || (pl._atkT || 0) > 0) return 4;
      if (pl.dt > 0) return 4; // dash pose
      let mv = [0, 0];
      try { mv = Input.getMove ? Input.getMove() : [0, 0]; } catch (_) {}
      if (mv[0] || mv[1]) return 2 + ((Math.floor(t * 9)) & 1);
      return (Math.floor(t * 2.4)) & 1;
    }
    return (Math.floor(t * 2.4 + i * 0.37)) & 1;
  }
  /* Animated portrait for UI / endings (draws large with the global tm if available) */
  function drawPortrait(ctx, soulId, w, h, t, unlocked, opt) {
    const i = clamp(soulId | 0, 0, 12);
    const P = PAL[i] || PAL[0];
    opt = opt || {};
    // backdrop with soul identity gradient
    try {
      const gr = ctx.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, (opt.col || P.body) + '44');
      gr.addColorStop(0.6, '#120b20');
      gr.addColorStop(1, '#05030a');
      ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h);
    } catch (_) { ctx.fillStyle = '#120b20'; ctx.fillRect(0, 0, w, h); }
    // soul-specific backdrop motif
    const cx = w / 2, cy = h / 2;
    if (!unlocked) {
      // mysterious silhouette
      ctx.save();
      ctx.globalAlpha = 0.35;
      const sil = mkCanvas(22, 22), sg = sil.getContext('2d');
      drawSoul(sg, i, 0, t, false);
      ctx.filter = 'brightness(0)';
      try { ctx.filter = 'brightness(0)'; } catch (_) {}
      ctx.restore();
      // draw dark silhouette using rect fallback
      const pulse = 0.4 + 0.15 * Math.sin(t * 2);
      ctx.fillStyle = 'rgba(10,6,18,0.85)';
      ctx.fillRect(cx - 26, cy - 34, 52, 68);
      ctx.fillStyle = 'rgba(160,130,210,' + pulse.toFixed(2) + ')';
      for (let k = 0; k < 4; k++) {
        const yy = cy - 30 + ((t * 22 + k * 17) % 64);
        ctx.fillRect(cx - 18 + (k * 11) % 36, yy, 2, 2);
      }
      return;
    }
    // aura rings
    for (let r = 0; r < 2; r++) {
      const rad = 26 + r * 12 + Math.sin(t * 1.6 + r) * 3;
      ctx.strokeStyle = P.accent;
      ctx.globalAlpha = 0.18 + r * 0.08;
      ctx.beginPath(); ctx.arc(cx, cy, rad, 0, 6.2832); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // floating motes
    for (let k = 0; k < 10; k++) {
      const a = k * 0.628 + t * 0.6;
      const rad = 26 + (k % 3) * 7;
      ctx.fillStyle = k % 2 ? P.accent : P.light;
      ctx.globalAlpha = 0.35 + 0.25 * Math.sin(t * 2 + k);
      ctx.fillRect(Math.round(cx + Math.cos(a) * rad), Math.round(cy - 4 + Math.sin(a * 1.3) * rad * 0.7), 2, 2);
    }
    ctx.globalAlpha = 1;
    // large animated soul
    const pose = (Math.floor(t * 2.2) & 1) === 0 ? 0 : (opt.pose != null ? opt.pose : 4);
    const cv = soulFrame(i, opt.pose != null ? opt.pose : ((Math.floor(t * 3.5) % 3 === 2) ? 4 : (Math.floor(t * 2) & 1)), false);
    // shadow
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(cx - 20, cy + 32, 40, 5);
    ctx.imageSmoothingEnabled = false;
    const scale = Math.max(2, Math.min(Math.floor(w / 26), Math.floor(h / 28)));
    const dw = 22 * scale, dh = 22 * scale;
    // draw the frame directly so the animation stays crisp
    const tmp = mkCanvas(22, 22), tg = tmp.getContext('2d');
    drawSoul(tg, i, opt.pose != null ? opt.pose : ((Math.floor(t * 3.5) % 3 === 2) ? 4 : (Math.floor(t * 2) & 1)), t, false);
    ctx.drawImage(tmp, Math.round(cx - dw / 2), Math.round(cy - dh / 2 + Math.sin(t * 2.2) * 2), dw, dh);
  }

  /* ---------- Boss identity accents & phase visuals ---------- */
  const BOSS_LOOK = [
    { horns: 1, chains: 1 }, { halo: 1, eyes: 3 }, { tendrils: 1, eyes: 3 }, { crown: 1, spikes: 1 },
    { roots: 1, crown: 1 }, { halo: 1, wings: 1 }, { crown: 1, spikes: 1 }, { heart: 1, eyes: 3 },
    { crown: 1, chains: 1 }, { bones: 1, crown: 1 }, { book: 1, halo: 1 }, { chains: 1, spikes: 1 },
    { star: 1, halo: 1 }, { masks: 1, crown: 1 }, { thorns: 1, eyes: 3 }, { crown: 1, wings: 1 },
    { heart: 1, spikes: 1 }, { tendrils: 1, wings: 1 }, { masks: 1 }, { wings: 1, halo: 1 },
    { star: 1, thorns: 1 }, { flames: 1, halo: 1 }, { eyes: 5, star: 1 }, { crown: 1, flames: 1, eyes: 3 }
  ];
  function drawBossIdentity(ctx, bIdx, phase, x, y, size, faceLeft, col, eye, t) {
    const look = BOSS_LOOK[bIdx % BOSS_LOOK.length] || {};
    const L = Math.round(x - size / 2), Tp = Math.round(y - size / 2);
    const R = Math.round(x + size / 2), B = Math.round(y + size / 2);
    const acc = look.crown || look.halo || look.star ? '#f1c40f' : col;
    // Phase aura frame
    if (phase >= 1) {
      ctx.globalAlpha = 0.35 + 0.2 * Math.sin(t * 4);
      ctx.strokeStyle = col; ctx.lineWidth = 1;
      ctx.strokeRect(L - 2.5, Tp - 2.5, size + 5, size + 5);
      ctx.globalAlpha = 1;
    }
    if (phase >= 2) {
      // glowing cracks across body
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.fillRect(L + Math.round(size * 0.35), Tp + Math.round(size * 0.3), 1, Math.round(size * 0.3));
      ctx.fillRect(L + Math.round(size * 0.55), Tp + Math.round(size * 0.45), 1, Math.round(size * 0.35));
      ctx.fillStyle = col;
      ctx.fillRect(L + Math.round(size * 0.2), Tp + Math.round(size * 0.6), 2, 2);
    }
    if (look.crown) {
      const cw = Math.max(8, Math.round(size * 0.45));
      const c0 = Math.round(x - cw / 2);
      ctx.fillStyle = phase >= 3 ? '#ffffff' : acc;
      ctx.fillRect(c0, Tp - 4, cw, 3);
      for (let k = 0; k < 3; k++) ctx.fillRect(c0 + Math.round(k * (cw - 2) / 2), Tp - 7, 2, 3);
      if (phase >= 3) { ctx.fillStyle = col; ctx.fillRect(c0 + 2, Tp - 3, 2, 1); }
    }
    if (look.horns) {
      ctx.fillStyle = '#0e0716';
      ctx.fillRect(L + 2, Tp - 4, 3, 5); ctx.fillRect(R - 5, Tp - 4, 3, 5);
      ctx.fillStyle = acc;
      ctx.fillRect(L + 1, Tp - 6, 2, 3); ctx.fillRect(R - 3, Tp - 6, 2, 3);
    }
    if (look.halo) {
      ctx.strokeStyle = phase >= 2 ? '#ffffff' : acc;
      ctx.globalAlpha = 0.6 + 0.3 * Math.sin(t * 3);
      ctx.beginPath(); ctx.arc(x, Tp - 5, Math.max(6, size * 0.28), 0, 6.2832); ctx.stroke();
      ctx.globalAlpha = 1;
    }
    if (look.wings) {
      ctx.fillStyle = col;
      ctx.globalAlpha = 0.75;
      const wg = 5 + (phase >= 2 ? 3 : 0) + Math.round(Math.sin(t * 5) * 1.5);
      ctx.fillRect(L - wg, Tp + 4, wg, Math.round(size * 0.35));
      ctx.fillRect(R, Tp + 4, wg, Math.round(size * 0.35));
      ctx.globalAlpha = 1;
    }
    if (look.chains) {
      ctx.fillStyle = '#8a7fa8';
      for (let k = 0; k < 3; k++) {
        const chY = Tp + 2 + ((Math.round(t * 30) + k * 5) % (size - 4));
        ctx.fillRect(L - 3 + (k % 2) * 2, chY, 2, 3);
        ctx.fillRect(R + 1 - (k % 2) * 2, chY, 2, 3);
      }
    }
    if (look.eyes) {
      ctx.fillStyle = eye;
      for (let k = 0; k < look.eyes; k++) {
        const ex = L + 4 + (k * 7) % Math.max(8, size - 8);
        const ey = Tp + 5 + (k % 2) * 5;
        ctx.fillRect(ex, ey, 2, 2);
      }
    }
    if (look.flames) {
      for (let k = 0; k < 4; k++) {
        const fx = L + 3 + k * Math.round((size - 8) / 3);
        const fh = 3 + ((Math.round(t * 10) + k * 3) % 4);
        ctx.fillStyle = k % 2 ? '#ff7a45' : '#ffd24a';
        ctx.fillRect(fx, Tp - fh - 1, 2, fh);
      }
    }
    if (look.thorns) {
      ctx.fillStyle = '#e04f6e';
      for (let k = 0; k < 5; k++) ctx.fillRect(L + 2 + k * Math.round((size - 6) / 4), Tp - 3, 1, 4);
    }
    if (look.spikes) {
      ctx.fillStyle = col;
      ctx.fillRect(L - 2, Tp + Math.round(size * 0.35), 3, 2); ctx.fillRect(R - 1, Tp + Math.round(size * 0.35), 3, 2);
    }
    if (look.masks) {
      ctx.fillStyle = '#f2ecff';
      ctx.fillRect(L + Math.round(size * 0.2), Tp + Math.round(size * 0.3), 4, 5);
      ctx.fillStyle = '#1a1028';
      ctx.fillRect(L + Math.round(size * 0.2) + 1, Tp + Math.round(size * 0.3) + 1, 1, 1);
    }
    if (look.heart) {
      const p = 0.5 + 0.5 * Math.sin(t * 6);
      ctx.fillStyle = '#e04f6e'; ctx.globalAlpha = 0.5 + p * 0.5;
      const hw = 4 + Math.round(p * 3);
      ctx.fillRect(x - hw / 2, B - Math.round(size * 0.3), hw, hw);
      ctx.globalAlpha = 1;
    }
    if (look.roots || look.tendrils || look.bones) {
      ctx.fillStyle = look.bones ? '#d9d2c0' : col;
      for (let k = 0; k < 5; k++) {
        const rx = L + 2 + k * Math.round((size - 6) / 4);
        const rl = 4 + ((k + Math.round(t * 2)) % 3);
        ctx.fillRect(rx, B - 1, 2, rl);
      }
    }
    if (look.book) {
      ctx.fillStyle = '#c084fc';
      ctx.fillRect(L - 4, Tp + 6, 4, 7); ctx.fillRect(R, Tp + 6, 4, 7);
      ctx.fillStyle = '#f2ecff';
      ctx.fillRect(L - 3, Tp + 7, 2, 5); ctx.fillRect(R + 1, Tp + 7, 2, 5);
    }
    if (look.star) {
      ctx.fillStyle = acc;
      ctx.globalAlpha = 0.5 + 0.4 * Math.sin(t * 4);
      ctx.fillRect(x - 1, Tp - 8, 2, 5); ctx.fillRect(x - 4, Tp - 6, 8, 1);
      ctx.globalAlpha = 1;
    }
    if (phase >= 3) {
      // Transcendence: flaming crown + rotating shards around the boss
      ctx.fillStyle = '#ffffff';
      for (let k = 0; k < 8; k++) {
        const a = k * 0.785 + t * 1.4;
        const rr = size * 0.72 + Math.sin(t * 5 + k) * 2;
        ctx.fillRect(Math.round(x + Math.cos(a) * rr), Math.round(y + Math.sin(a) * rr), 2, 2);
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath(); ctx.arc(x, y, size * 0.72, 0, 6.2832); ctx.stroke();
    }
  }

  /* ---------- Regional foreground & parallax layers ---------- */
  const REGION_KIND = ['arches', 'pillars', 'shelves', 'shards', 'roots', 'coins', 'banners', 'crystals', 'columns', 'bones',
    'pages', 'chains', 'stars', 'masks', 'thorns', 'crowns', 'gears', 'tendrils', 'veils', 'bars', 'petals', 'bells', 'rings', 'rays'];
  function hash(i) { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function drawForeground(g, W, H, t, camX, camY) {
    let fi = 0, reg = null, pal = null, trim = '#c0392b';
    try { fi = Math.max(0, ((F || 1) - 1) % 24); reg = REGIONS[fi]; pal = reg.pal; trim = reg.trim; } catch (_) { return; }
    if (!reg) return;
    const kind = REGION_KIND[fi];
    const depth = 0.22, fgOff = -(camX * 0.08) % 80;
    const dark = pal[0], mid = pal[2], hi = pal[3];
    const gfx = (typeof S !== 'undefined' && S.cfg) ? S.cfg.gfx : 2;
    g.save();
    g.globalAlpha = 0.55;
    // far parallax layer: massive silhouettes drifting slowly
    for (let k = 0; k < 5; k++) {
      const bx = ((k * 97 + fi * 31 + (-camX * depth)) % (W + 80) + W + 80) % (W + 80) - 40;
      const bh = 26 + ((k * 17 + fi * 11) % 34);
      g.fillStyle = 'rgba(4,2,10,0.55)';
      g.fillRect(Math.round(bx), 0, 10 + (k % 2) * 6, bh);
      g.fillRect(Math.round(bx), H - bh, 12 + (k % 3) * 5, bh);
    }
    g.globalAlpha = 0.85;
    // foreground region-specific motifs
    const n = gfx === 0 ? 4 : 7;
    for (let k = 0; k < n; k++) {
      const seed = k + fi * 13;
      const baseX = (k * (W / n) + hash(seed) * 34 + fgOff);
      const x = Math.round(((baseX % (W + 60)) + W + 60) % (W + 60) - 30);
      const sway = Math.sin(t * 0.9 + k * 1.7) * 3;
      const top = k % 2 === 0;
      switch (kind) {
        case 'arches': {
          g.fillStyle = dark; g.fillRect(x, 0, 12, H); g.fillStyle = mid; g.fillRect(x + 2, 0, 3, H);
          g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x + 10, 0, 2, H);
          break; }
        case 'pillars': {
          g.fillStyle = dark; g.fillRect(x, 0, 8, H * 0.42); g.fillRect(x + 1, H * 0.58, 8, H * 0.42);
          g.fillStyle = 'rgba(127,209,232,0.16)'; g.fillRect(x + 3, 0, 1, H * 0.42);
          break; }
        case 'shelves': {
          g.fillStyle = dark; g.fillRect(x, 0, 18, 40 + (k % 3) * 12);
          g.fillStyle = mid; for (let s = 0; s < 3; s++) g.fillRect(x + 2, 6 + s * 10, 14, 2);
          g.fillStyle = '#e67e22'; g.fillRect(x + 4, 9, 2, 6); g.fillRect(x + 9, 9, 2, 6);
          break; }
        case 'shards': {
          const c1 = ['#f1c40f', '#c084fc', '#7fd1e8', '#e04f6e'][k % 4];
          g.fillStyle = c1; g.globalAlpha = 0.35;
          for (let s = 0; s < 3; s++) g.fillRect(x + s * 7, 0, 3 + s * 2, 10 + s * 5 + ((t * 4 + s) % 3));
          g.globalAlpha = 0.85;
          break; }
        case 'roots': {
          g.fillStyle = '#214a3d';
          for (let s = 0; s < 4; s++) g.fillRect(x + s * 4 + Math.round(sway * (s + 1) * 0.4), 0, 2, 26 + (k % 3) * 14 + s * 8);
          g.fillStyle = '#2f6b58'; g.fillRect(x + 6 + Math.round(sway), 22, 4, 2);
          break; }
        case 'coins': {
          const cy = 20 + ((t * 16 + k * 37) % (H - 40));
          g.fillStyle = '#7fd1e8'; g.globalAlpha = 0.5; g.fillRect(x, cy, 3, 3);
          g.globalAlpha = 0.85; g.fillStyle = '#c084fc'; g.fillRect(x + 14, (cy + 60) % (H - 20), 2, 2);
          break; }
        case 'banners': {
          g.fillStyle = '#2c1420'; g.fillRect(x, 0, 14, 34); g.fillStyle = '#e34b45'; g.fillRect(x + 5, 6, 4, 20);
          g.fillStyle = '#f1c40f'; g.fillRect(x + 6, 10, 2, 4);
          break; }
        case 'crystals': {
          g.fillStyle = '#1d2c57'; g.fillRect(x, top ? 0 : H - 22, 6, 22);
          g.fillStyle = '#3d5af1'; g.globalAlpha = 0.45 + 0.2 * Math.sin(t * 3 + k); g.fillRect(x + 6, top ? 0 : H - 30, 3, 30);
          g.globalAlpha = 0.85;
          break; }
        case 'columns': {
          g.fillStyle = '#2b241a'; g.fillRect(x, 0, 14, 18); g.fillRect(x + 2, 0, 3, 18);
          g.fillStyle = '#eab308'; g.globalAlpha = 0.4; g.fillRect(x + 9, 10, 3, 3); g.globalAlpha = 0.85;
          break; }
        case 'bones': {
          g.fillStyle = '#d9d2c0'; g.globalAlpha = 0.35;
          for (let s = 0; s < 4; s++) {
            const bx = x + s * 6;
            g.fillRect(bx, H - 26 - s * 3, 3, 26 + s * 3);
            g.fillRect(bx - 2, H - 34 - s * 3, 7, 4);
          }
          g.globalAlpha = 0.85;
          break; }
        case 'pages': {
          const py = (t * 22 + k * 41) % (H + 20) - 10;
          g.fillStyle = '#c084fc'; g.globalAlpha = 0.4; g.fillRect(x + Math.round(Math.sin(t + k) * 4), py, 6, 4);
          g.fillStyle = '#f2ecff'; g.fillRect(x + 1 + Math.round(Math.sin(t + k) * 4), py + 1, 4, 1);
          g.globalAlpha = 0.85;
          break; }
        case 'chains': {
          g.fillStyle = '#744743'; const len = 30 + (k * 13) % 50;
          for (let s = 0; s < len; s += 5) g.fillRect(x + Math.round(Math.sin(s * 0.5 + t) * 1.5), s, 3, 3);
          g.fillStyle = '#b45309'; g.fillRect(x + Math.round(Math.sin(t) * 1.5), len, 5, 2);
          break; }
        case 'stars': {
          g.fillStyle = '#38bdf8'; g.globalAlpha = 0.55 + 0.3 * Math.sin(t * 3 + k);
          g.fillRect(x, 8 + (k % 3) * 12, 2, 2); g.fillRect(x - 4, 10 + (k % 3) * 12, 10, 1);
          g.globalAlpha = 0.85;
          break; }
        case 'masks': {
          g.fillStyle = '#f472b6'; g.globalAlpha = 0.55;
          g.fillRect(x, 6 + Math.round(sway), 8, 10); g.fillStyle = '#191b2a'; g.fillRect(x + 2, 9 + Math.round(sway), 1, 2); g.fillRect(x + 5, 9 + Math.round(sway), 1, 2);
          g.globalAlpha = 0.85;
          break; }
        case 'thorns': {
          g.fillStyle = '#ff3b5c'; g.globalAlpha = 0.5;
          for (let s = 0; s < 4; s++) g.fillRect(x + s * 4 + Math.round(sway * 0.5), top ? 0 : H - 16, 2, 16 + s * 3);
          g.globalAlpha = 0.85;
          break; }
        case 'crowns': {
          g.fillStyle = '#f1c40f'; g.globalAlpha = 0.5;
          g.fillRect(x, 10, 12, 4); g.fillRect(x, 6, 2, 4); g.fillRect(x + 5, 4, 2, 6); g.fillRect(x + 10, 6, 2, 4);
          g.fillStyle = '#c0392b'; g.fillRect(x + 5, 11, 2, 2);
          g.globalAlpha = 0.85;
          break; }
        case 'gears': {
          g.fillStyle = '#443348'; g.globalAlpha = 0.6;
          g.fillRect(x, top ? 0 : H - 18, 16, 18); g.fillStyle = '#fb7185';
          g.fillRect(x + 6, (top ? 0 : H - 18) + 6, 4, 4);
          g.globalAlpha = 0.85;
          break; }
        case 'tendrils': {
          g.fillStyle = '#2e3154'; g.globalAlpha = 0.7;
          for (let s = 0; s < 4; s++) g.fillRect(x + s * 4 + Math.round(sway * s * 0.3), top ? 0 : H - 24, 3, 24 + s * 5);
          g.fillStyle = '#8b5cf6'; g.fillRect(x + 2 + Math.round(sway), top ? 20 : H - 30, 2, 2);
          g.globalAlpha = 0.85;
          break; }
        case 'veils': {
          g.fillStyle = '#42575b'; g.globalAlpha = 0.35;
          g.fillRect(x, 0, 22, 22 + (k % 2) * 14);
          g.fillStyle = '#94a3b8'; g.fillRect(x + 2, 0, 2, 18 + (k % 2) * 12);
          g.globalAlpha = 0.85;
          break; }
        case 'bars': {
          g.fillStyle = '#5e6885'; g.globalAlpha = 0.65;
          for (let s = 0; s < 3; s++) g.fillRect(x + s * 6, 0, 2, H * 0.34);
          g.fillStyle = '#fde68a'; g.fillRect(x, H * 0.26, 16, 2);
          g.globalAlpha = 0.85;
          break; }
        case 'petals': {
          const py = (t * 10 + k * 31) % (H + 10) - 10;
          g.fillStyle = '#a5b4fc'; g.globalAlpha = 0.5; g.fillRect(x + Math.round(Math.sin(t * 2 + k) * 6), py, 3, 2);
          g.globalAlpha = 0.85;
          break; }
        case 'bells': {
          g.fillStyle = '#f97316'; g.globalAlpha = 0.55;
          g.fillRect(x + Math.round(sway * 0.5), 0, 2, 8); g.fillRect(x - 3 + Math.round(sway * 0.5), 8, 8, 6); g.fillRect(x - 4 + Math.round(sway * 0.5), 14, 10, 2);
          g.globalAlpha = 0.85;
          break; }
        case 'rings': {
          const ry = (t * 8 + k * 30) % (H + 20) - 10;
          g.strokeStyle = '#e0e7ff'; g.globalAlpha = 0.3;
          g.beginPath(); g.arc(x, ry, 5 + (k % 3) * 3, 0, 6.2832); g.stroke();
          g.globalAlpha = 0.85;
          break; }
        case 'rays':
        default: {
          g.fillStyle = '#ffd24a'; g.globalAlpha = 0.35 + 0.15 * Math.sin(t * 2 + k);
          const rx = x;
          for (let s = 0; s < 3; s++) g.fillRect(rx + s * 5, 0, 2, 24 + s * 8);
          g.globalAlpha = 0.85;
          break; }
      }
    }
    // Light shafts (region tint)
    if (gfx > 0 && reg.tint) {
      g.globalAlpha = 0.14;
      g.fillStyle = reg.tint.replace(/[\d.]+\)$/, '1)');
      for (let k = 0; k < 3; k++) {
        const sx = (k * 128 + 40 + Math.sin(t * 0.4 + k) * 18 - camX * 0.05) % (W + 60);
        g.beginPath();
        g.moveTo(sx, 0); g.lineTo(sx + 26, 0); g.lineTo(sx + 70, H); g.lineTo(sx + 26, H);
        g.closePath(); g.fill();
      }
    }
    g.globalAlpha = 1;
    g.restore();
  }

  return { px, PAL, drawSoul, soulFrame, drawPortrait, drawBossIdentity, drawForeground, REGION_KIND, BOSS_LOOK };
})();

/* ---------- ART hooks: soul animation + boss identity ---------- */
(function installArtHooks() {
  const _origDrawSprite = ART.drawSprite;
  ART.drawSprite = function (ctx, id, col, x, y, size, flipX, flash, eyeCol, sqx, sqy) {
    if (id && id.indexOf('soul_') === 0) {
      let idx = -1;
      for (let i = 0; i < SOULS.length; i++) if (SOULS[i].sprite === id) { idx = i; break; }
      if (idx >= 0) {
        const pose = PIX.soulFrame(idx, (function () {
          let pl = null; try { pl = (typeof P !== 'undefined') ? P : null; } catch (_) {}
          const t = (typeof tm !== 'undefined') ? tm : 0;
          if (pl && pl.soulId === idx) {
            if ((pl._castT || 0) > 0 || (pl._atkT || 0) > 0 || pl.dt > 0) return 4;
            let mv = [0, 0]; try { mv = Input.getMove ? Input.getMove() : [0, 0]; } catch (_) {}
            if (mv[0] || mv[1]) return 2 + ((Math.floor(t * 9)) & 1);
            return (Math.floor(t * 2.4)) & 1;
          }
          return (Math.floor(t * 2.4 + idx * 0.37)) & 1;
        })(), Boolean(flash));
        const dw = Math.round((size || 13) * 1.5 * (sqx || 1));
        const dh = Math.round((size || 13) * 1.5 * (sqy || 1));
        ctx.save();
        ctx.translate(Math.round(x), Math.round(y));
        if (flipX) ctx.scale(-1, 1);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(pose, -Math.round(dw / 2), -Math.round(dh / 2), dw, dh);
        ctx.restore();
        return;
      }
    }
    _origDrawSprite(ctx, id, col, x, y, size, flipX, flash, eyeCol, sqx, sqy);
    if (id && id.indexOf('boss_') === 0 && typeof BOSSES !== 'undefined') {
      try {
        let hit = null;
        for (let i = 0; i < E.length; i++) {
          const e = E[i];
          if (e.b != null && Math.abs(e.x - x) < 2.5 && Math.abs(e.y - y) < 4) { hit = e; break; }
        }
        if (hit) {
          const bd = BOSSES[hit.b] || {};
          PIX.drawBossIdentity(ctx, hit.b, hit.ph || 0, x, y, size || 28, hit.flip, bd.c || col, bd.eye || eyeCol, (typeof tm !== 'undefined') ? tm : 0);
        }
      } catch (_) {}
    }
  };

  /* Draws world-space FX + foreground layers; called by the renderer before HUD. */
  if (typeof window !== 'undefined') {
    window.EnvOverlay = {
      drawWorldOverlay: function (g, ox, oy) {
        try {
          if (typeof FX !== 'undefined' && FX && FX.draw) FX.draw(g, ox, oy);
        } catch (_) {}
        try { PIX.drawForeground(g, W, H, tm, camX, camY); } catch (_) {}
        try {
          if (typeof ScreenFade !== 'undefined' && ScreenFade.a > 0.001) {
            g.fillStyle = 'rgba(4,2,8,' + clamp(ScreenFade.a, 0, 1).toFixed(3) + ')';
            g.fillRect(0, 0, W, H);
          }
        } catch (_) {}
      }
    };
    window.SoulArt = { PAL: PIX.PAL, drawPortrait: PIX.drawPortrait, drawSoul: PIX.drawSoul, soulFrame: PIX.soulFrame, drawForeground: PIX.drawForeground };
  }
})();
