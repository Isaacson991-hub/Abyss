'use strict';
/* ============================================================================
   BOSS OVERHAUL — individual state machines for all 24 bosses.
   Every boss has its own combat style, signature pattern, visual sigil and
   phase pattern lists (I identity / II escalation / III despair / Final).
   All attacks are telegraphed with boss-specific symbols and stay dodgeable.
   ============================================================================ */
const BOSS_KITS = [
  { style:'pursuer', sigil:'chain',   col:'#ffd24a', tel:0.62, p1:['slam','fan','ring'],              p2:['slam','charge','fan','ring'],        p3:['charge','slam','zones','ring','fan'],       p4:['charge','slam','ring'] },
  { style:'kiter',   sigil:'eye',     col:'#ff3b5c', tel:0.72, p1:['fan','zones','ring'],            p2:['mirror','fan','zones'],              p3:['mirror','blink','zones','ring'],            p4:['mirror','blink','zones'] },
  { style:'zoner',   sigil:'rifts',   col:'#7fd1e8', tel:0.74, p1:['ring','zones','vortex'],         p2:['vortex','spiral','zones'],           p3:['vortex','spiral','ring','zones'],           p4:['vortex','spiral','ring'] },
  { style:'kiter',   sigil:'halo',    col:'#f1c40f', tel:0.68, p1:['fan','slam','ring'],             p2:['ring','zones','blink'],              p3:['blink','slam','zones','fan'],               p4:['blink','slam','ring'] },
  { style:'zoner',   sigil:'roots',   col:'#3ddc97', tel:0.70, p1:['adds','fan','ring'],             p2:['adds','zones','slam'],               p3:['adds','rain','ring','zones'],               p4:['adds','rain','slam'] },
  { style:'zoner',   sigil:'echo',    col:'#7fd1e8', tel:0.66, p1:['spiral','fan','ring'],           p2:['spiral','mirror','zones'],           p3:['spiral','mirror','ring','blink'],           p4:['spiral','mirror','ring'] },
  { style:'charger', sigil:'crown',   col:'#ffd24a', tel:0.64, p1:['charge','fan','ring'],           p2:['charge','slam','zones'],             p3:['charge','slam','charge','fan','ring'],      p4:['charge','slam','ring'] },
  { style:'zoner',   sigil:'core',    col:'#3ddc97', tel:0.66, p1:['ring','slam','fan'],             p2:['pulse','ring','zones'],              p3:['pulse','slam','ring','fan'],                p4:['pulse','ring','slam'] },
  { style:'kiter',   sigil:'seal',    col:'#ffd24a', tel:0.70, p1:['fan','zones','ring'],            p2:['rain','fan','zones'],                p3:['rain','slam','ring','zones'],               p4:['rain','slam','zones'] },
  { style:'charger', sigil:'wave',    col:'#3ddc97', tel:0.62, p1:['charge','sweep','ring'],          p2:['sweep','charge','fan'],              p3:['sweep','slam','charge','zones'],            p4:['sweep','charge','ring'] },
  { style:'kiter',   sigil:'pages',   col:'#ffe066', tel:0.68, p1:['spiral','fan','zones'],          p2:['spiral','ring','sweep'],             p3:['spiral','sweep','zones','blink'],           p4:['spiral','sweep','ring'] },
  { style:'pursuer', sigil:'anvil',   col:'#ff7a45', tel:0.64, p1:['slam','charge','fan'],           p2:['charge','slam','zones'],             p3:['slam','charge','slam','ring','zones'],      p4:['slam','charge','ring'] },
  { style:'kiter',   sigil:'stars',   col:'#ffe066', tel:0.70, p1:['orbit','fan','ring'],            p2:['orbit','zones','mirror'],            p3:['orbit','blink','mirror','ring'],            p4:['orbit','blink','mirror'] },
  { style:'kiter',   sigil:'masks',   col:'#f472b6', tel:0.66, p1:['blink','fan','ring'],            p2:['blink','sweep','zones'],             p3:['blink','sweep','fan','mirror','ring'],      p4:['blink','sweep','ring'] },
  { style:'charger', sigil:'fracture',col:'#ff3b5c', tel:0.60, p1:['charge','sweep','fan'],           p2:['sweep','charge','zones'],            p3:['sweep','charge','slam','ring','zones'],     p4:['sweep','charge','slam'] },
  { style:'charger', sigil:'throne',  col:'#f1c40f', tel:0.64, p1:['charge','slam','fan'],           p2:['charge','zones','slam'],             p3:['charge','slam','charge','ring','fan'],      p4:['charge','slam','ring'] },
  { style:'zoner',   sigil:'gears',   col:'#ffd24a', tel:0.68, p1:['ring','slam','zones'],           p2:['blink','ring','fan'],                p3:['blink','pulse','slam','zones'],             p4:['blink','pulse','ring'] },
  { style:'zoner',   sigil:'maw',     col:'#ffffff', tel:0.66, p1:['vortex','fan','ring'],           p2:['vortex','zones','sweep'],            p3:['vortex','sweep','rain','ring'],             p4:['vortex','sweep','rain'] },
  { style:'pursuer', sigil:'void',    col:'#ff3b5c', tel:0.62, p1:['slam','fan','zones'],            p2:['rain','slam','fan'],                 p3:['rain','slam','zones','charge'],             p4:['rain','slam','charge'] },
  { style:'pursuer', sigil:'wings',   col:'#7fd1e8', tel:0.64, p1:['charge','fan','ring'],           p2:['sweep','charge','zones'],            p3:['sweep','charge','slam','zones','ring'],     p4:['sweep','charge','slam'] },
  { style:'kiter',   sigil:'memory',  col:'#ffe066', tel:0.70, p1:['orbit','fan','zones'],           p2:['orbit','ring','blink'],              p3:['orbit','blink','zones','mirror'],           p4:['orbit','blink','mirror'] },
  { style:'kiter',   sigil:'final',   col:'#f97316', tel:0.64, p1:['fan','sweep','zones'],           p2:['sweep','ring','zones'],              p3:['sweep','pulse','fan','zones'],              p4:['sweep','pulse','ring'] },
  { style:'zoner',   sigil:'silence', col:'#c084fc', tel:0.74, p1:['adds','zones','fan'],            p2:['mirror','adds','ring'],              p3:['mirror','adds','sweep','zones'],            p4:['mirror','sweep','ring'] },
  { style:'adaptive',sigil:'abyss',   col:'#ff3b5c', tel:0.60, p1:['ring','fan','zones','slam'],      p2:['spiral','sweep','vortex','mirror'],  p3:['spiral','sweep','vortex','mirror','charge','rain'], p4:['pulse','spiral','sweep','vortex','mirror'] }
];
const BOSS_STYLE_DESC = {
  pursuer: 'Caçador implacável: aproxima-se e pune quem foge.',
  kiter: 'Controla a distância e castiga quem fica parado.',
  zoner: 'Domina a arena com zonas e campos de perigo.',
  charger: 'Avança em investidas telegrafadas e varre a arena.',
  adaptive: 'Adapta o padrão ao seu posicionamento e combina todas as escolas.'
};
const BOSS_PATTERN_NAMES = {
  ring:'Anel radial', fan:'Leque armado', spiral:'Espiral', slam:'Golpe de área', charge:'Investida',
  zones:'Zonas de perigo', adds:'Invocação', sweep:'Varredura com brecha', rain:'Chuva de zonas',
  orbit:'Orbes em órbita', vortex:'Vórtice', mirror:'Linhas cruzadas', blink:'Teleporte agressivo', pulse:'Pulso de choque'
};

(function installBossOverhaul() {
  if (typeof window === 'undefined' || typeof updateBoss === 'undefined') return;
  const clampNum = (v, a, b) => Math.max(a, Math.min(b, v));
  const roomBounds = () => ({ x0: 22, y0: 22, x1: R.w * TS - 22, y1: R.h * TS - 22 });
  const kitOf = e => BOSS_KITS[e && e.b != null ? e.b : 0] || BOSS_KITS[0];

  function addHaz(x, y, r, tm, kit, sigil) {
    const b = roomBounds();
    x = clampNum(x, b.x0 + r * 0.4, b.x1 - r * 0.4); y = clampNum(y, b.y0 + r * 0.4, b.y1 - r * 0.4);
    if (HAZ.length > 60) HAZ.shift();
    HAZ.push({ t: 'rift', x, y, r, tm, maxTm: tm, kit: kit ? kit.sigil : 'rifts', col: kit ? kit.col : '#ff3b5c' });
  }

  /* ---------- Boss creation: intro animation + kit state ---------- */
  const prevMk = mkBoss;
  mkBoss = function (floorNum) {
    const e = prevMk(floorNum);
    /* Every one of the 24 bosses guards its own region (original code used % 3). */
    const idx = Math.max(0, ((floorNum || 1) - 1)) % BOSSES.length;
    const loops = Math.floor(Math.max(0, ((floorNum || 1) - 1)) / BOSSES.length);
    e.b = idx;
    e.hp = e.mh = BOSSES[idx].h * (1 + loops * 0.65);
    e.r = 12 + Math.min(5, Math.floor(idx / 6));
    const k = kitOf(e);
    e.style = k.style; e.kitName = k.sigil;
    e.z = 1.45; e._introT = 1.45; e._homT = 2.4;
    e.ph = 0; e.s = 0; e.tm = 1.15; e.patI = 0; e._lastPat = ''; e._arenaT = 4.5; e._vuln = 0;
    e._mode = (typeof curModeDef === 'function') ? (curModeDef().id || 'normal') : 'normal';
    e._speedK = 1 + e.b * 0.055; // late bosses are slightly faster; phases raise it further
    return e;
  };

  function pickPattern(e, ph) {
    const k = kitOf(e);
    const list = ph >= 3 ? k.p4 : ph === 2 ? k.p3 : ph === 1 ? k.p2 : k.p1;
    const mode = e._mode || 'normal';
    const pool = list.slice();
    if (ph >= 1 || mode === 'hard') {
      if (mode === 'hard' && e.patI % 3 === 2) pool.push(k.p1[0]);
      if (mode === 'nightmare' && e.patI % 3 === 1) pool.push(k.p3[0]);
      if (mode === 'abyss' && e.patI % 2 === 1) pool.push(k.p3[k.p3.length - 1]);
      if (e.style === 'adaptive' && P) {
        // punishes repetition: long range brings vortex/zones, standing still brings rain/charge
        const d = Math.hypot(P.x - e.x, P.y - e.y);
        if ((P._stillT || 0) > 0.8) pool.push('rain', 'slam');
        else if (d > 120) pool.push('vortex', 'zones');
        else pool.push('sweep', 'mirror');
      }
    }
    e.patI++;
    let code = pool[(e.patI - 1) % pool.length];
    if (pool.length > 1 && e.patI % pool.length === 0) {
      const alt = pool[(e.patI + 1) % pool.length];
      if (alt === e._lastPat) code = pool[(e.patI + 2) % pool.length]; else code = alt;
    }
    if (code === e._lastPat && pool.length > 1) code = pool[(pool.indexOf(code) + 1) % pool.length];
    e._lastPat = code;
    return code;
  }

  /* ---------- Main state machine ---------- */
  updateBoss = function (e, dt, dx, dy, di, ux, uy) {
    if (!run || !P) return;
    const k0 = kitOf(e);
    const ph = e.hp > e.mh * 0.66 ? 0 : e.hp > e.mh * 0.33 ? 1 : e.hp > e.mh * 0.12 ? 2 : 3;
    const k = clampNum(e._speedK * (1 + ph * 0.08), 0.9, 1.55);
    if (ph > (e.ph || 0)) {
      e.ph = ph; e.s = 0; e.tm = 0.85; e.aimOn = false; e.w = 0;
      e.vuln = ph === 3 ? 2.0 : 1.0;
      sh = 16; hitStop = 0.06;
      try { AudioEngine.playStinger('phase'); } catch (_) {}
      try { AudioEngine.sfx('bossPhase'); } catch (_) {}
      spawnParticles(e.x, e.y, 40 + ph * 8, k0.col, 38, 125, 0.3, 0.9, 3);
      try { if (typeof FX !== 'undefined' && FX.add) FX.add('transform', e.x, e.y, { col: k0.col, r: 72 + ph * 8, life: 0.85 }); } catch (_) {}
      toast(ph === 3 ? `${BOSSES[e.b].name} — FASE FINAL: TRANSCENDÊNCIA!` : `${BOSSES[e.b].name} — Fase ${ph + 1}: ${ph === 1 ? 'escalada' : 'desespero'}!`, 'legend');
      // arena alteration begins at phase II
      if (ph >= 1) {
        const b = roomBounds();
        for (let i = 0; i < 2 + ph; i++) {
          addHaz(b.x0 + ri(18, Math.max(19, R.w * TS - 46)), b.y0 + ri(18, Math.max(19, R.h * TS - 46)), 15, 1.0 + i * 0.12, k0);
        }
      }
    }
    if (e.vuln > 0) e.vuln = Math.max(0, e.vuln - dt);
    e._homT -= dt; e._arenaT -= dt;

    /* phase II+: the arena keeps changing */
    if (ph >= 1 && e._arenaT <= 0) {
      e._arenaT = ph === 3 ? 2.6 : 4.2;
      const b = roomBounds();
      if (e.style === 'zoner' || e.style === 'kiter') {
        addHaz(ri(b.x0 + 20, b.x1 - 20), ri(b.y0 + 20, b.y1 - 20), 15, 0.95, k0);
      } else {
        // pursuer/charger: marks a lane between boss and player
        addHaz(e.x + (P.x - e.x) * 0.55, e.y + (P.y - e.y) * 0.55, 17, 0.9, k0);
      }
    }

    const tel = clampNum((k0.tel || 0.66) - ph * 0.02 - (e._mode === 'abyss' ? 0.04 : 0), 0.5, 0.9);

    if (e.s === 0) {
      // recovery / movement per style
      e.w = 0; e.aimOn = false;
      let mvx = 0, mvy = 0;
      if (e.style === 'pursuer' || e.style === 'adaptive') { mvx = ux * 26 * k; mvy = uy * 26 * k; }
      else if (e.style === 'charger') { mvx = ux * 18 * k; mvy = uy * 18 * k; }
      else if (e.style === 'kiter') {
        const s = di < 105 ? -1 : di > 165 ? 0.7 : 0;
        mvx = ux * 24 * k * s - uy * 12 * k * 0.5; mvy = uy * 24 * k * s + ux * 12 * k * 0.5;
      } else { // zoner: orbits slowly around arena centre
        const cx = (R.w * TS) / 2, cy = (R.h * TS) / 2;
        mvx = (cx - e.x) * 0.25 + Math.cos(tm * 0.8 + e.b) * 24 * k;
        mvy = (cy - e.y) * 0.25 + Math.sin(tm * 0.8 + e.b) * 24 * k;
      }
      mvEntity(e, mvx, mvy, dt, e.style === 'zoner' || e.style === 'kiter');
      if (e.tm <= 0) {
        e.a = pickPattern(e, ph);
        e.s = 1; e.tm = tel; e._telMax = tel; e.w = 1;
        e.aimA = Math.atan2(dy, dx); e.aimOn = true;
        e._tx = P.x; e._ty = P.y;
        if (e.a === 'sweep') { e._sweepSide = (P.x > (R.w * TS) / 2) ? -1 : 1; e._sweepGap = e._sweepSide < 0 ? P.y : P.y; e._sweepGap = clampNum(e._sweepGap, roomBounds().y0 + 26, roomBounds().y1 - 26); }
        if (e.a === 'charge') { e.aimA = Math.atan2(dy, dx); e.aimOn = true; }
        if (e.a === 'mirror') { e.aimA = Math.atan2(dy, dx); e.aimOn = true; }
        if (e.a === 'blink') { e._tx = clampNum(P.x + (e.x < P.x ? 70 : -70), 30, R.w * TS - 30); e._ty = clampNum(P.y, 30, R.h * TS - 30); }
        if (e.a === 'vortex') { e._vtx = P.x; e._vty = P.y; e._vDir = Math.atan2(P.y - e.y, P.x - e.x); }
      }
    } else if (e.s === 1) {
      // WINDUP — clear telegraph, no damage
      e.w = 1;
      if (e.a === 'charge') { e.aimA = Math.atan2(dy, dx); e.aimOn = true; }
      if (e.a === 'sweep') mvEntity(e, (e.x < (R.w * TS) / 2 ? 1 : -1) * 8, 0, dt, true);
      if (e.tm <= 0) executePattern(e, ph, k, k0, tel);
    } else if (e.s === 2) {
      // SPIRAL / VORTEX continuous channel
      e.sa -= dt;
      e.tm -= dt;
      if (e.tm <= 0) {
        e.tm = 0.085;
        e.sc = (e.sc || 0) + 0.56;
        const col = k0.col;
        for (let arm = 0; arm < (e.a === 'vortex' ? 3 : 2); arm++) {
          eb(e.x, e.y, e.sc + arm * (Math.PI * 2 / (e.a === 'vortex' ? 3 : 2)), 58 * k, col, 2.6);
        }
        if (e.a === 'vortex') {
          // pull player gently toward arena centre (dodgeable by moving outward)
          const cx = (R.w * TS) / 2, cy = (R.h * TS) / 2;
          const a = Math.atan2(cy - P.y, cx - P.x);
          const nx = P.x + Math.cos(a) * 34 * dt, ny = P.y + Math.sin(a) * 34 * dt;
          if (typeof bl === 'function' && !bl(nx, P.y, 4.6, P.fl || P.dt > 0, false)) P.x = nx;
          if (typeof bl === 'function' && !bl(P.x, ny, 4.6, P.fl || P.dt > 0, false)) P.y = ny;
        }
      }
      if (e.sa <= 0) { e.s = 0; e.tm = 0.9; e.aimOn = false; }
    } else if (e.s === 3) {
      // CHARGE — locked line, wall bounce ends it
      const ox = e.x, oy = e.y;
      mvEntity(e, e.vx, e.vy, dt, false);
      if (Math.random() < dt * 30) spawnParticles(e.x, e.y, 2, k0.col, 12, 30, 0.15, 0.3);
      if (e.tm <= 0 || (e.x === ox && e.y === oy)) {
        e.s = 0; e.tm = 0.8; e.aimOn = false; sh = Math.max(sh || 0, 6);
        spawnParticles(e.x, e.y, 14, k0.col, 24, 70);
        for (let i = 0; i < 6; i++) eb(e.x, e.y, i * 1.047 + tm, 48 * k, k0.col, 2.4);
      }
    } else if (e.s === 4) {
      // SWEEP — bullet wave from one side with a real gap around player's lane
      e.sa -= dt; e.tm -= dt;
      if (e.tm <= 0) {
        e.tm = 0.07;
        const b = roomBounds();
        const side = e._sweepSide || 1;
        const x = side < 0 ? b.x0 + 8 : b.x1 - 8;
        const dir = side < 0 ? 1 : -1;
        e.sc = (e.sc || b.y0 + 10) + 14;
        if (e.sc > b.y1 - 8) e.sc = b.y0 + 10;
        if (Math.abs(e.sc - e._sweepGap) > 30) {
          if (B.length < 400) B.push({ x, y: e.sc, vx: 105 * k * dir, vy: 0, r: 2.8, d: 1, f: 0, l: 3.2, c: k0.col });
        }
      }
      if (e.sa <= 0) { e.s = 0; e.tm = 0.9; }
    }

    if (di < e.r + 5 && e.z <= 0) hurtPlayer(1);
  };

  function executePattern(e, ph, k, k0, tel) {
    const an = Math.atan2(P.y - e.y, P.x - e.x);
    const col = k0.col;
    e.aimOn = false; e.w = 0;
    const recover = Math.max(0.55, 1.0 - ph * 0.11) * (e.style === 'zoner' ? 1.08 : 1);
    const a = e.a;
    if (a === 'ring') {
      const n = 10 + Math.min(10, Math.floor(e.b * 0.35)) + ph * 3 + (e._mode === 'abyss' ? 2 : 0);
      const off = tm % 6.283;
      for (let i = 0; i < n; i++) eb(e.x, e.y, off + i * 6.283 / n, 62 * k, col, 2.8);
      if (ph >= 2 && e.b % 2 === 0) for (let i = 0; i < n; i++) eb(e.x, e.y, off + (i + 0.5) * 6.283 / n, 40 * k, col, 2.2);
      e.s = 0; e.tm = recover;
    } else if (a === 'fan') {
      const n = 5 + Math.floor(e.b / 8) + ph * 2;
      for (let i = 0; i < n; i++) eb(e.x, e.y, an + (i - (n - 1) / 2) * 0.2, 86 * k, col, 2.8);
      e.s = 0; e.tm = recover;
    } else if (a === 'spiral' || a === 'vortex') {
      e.s = 2; e.sa = a === 'vortex' ? 2.0 : 2.3; e.tm = 0; e.sc = an;
    } else if (a === 'slam') {
      addHaz(e.x, e.y, 26 + e.b * 0.4, 0.62, k0);
      for (let i = 0; i < 8; i++) eb(e.x, e.y, i * 0.785 + e.b, 72 * k, col, 2.6);
      sh = Math.max(sh || 0, 5);
      e.s = 0; e.tm = recover;
    } else if (a === 'charge') {
      const b = roomBounds();
      const len = Math.min(R.w * TS, R.h * TS);
      e.vx = Math.cos(e.aimA) * 168 * k; e.vy = Math.sin(e.aimA) * 168 * k;
      e.s = 3; e.tm = 0.72; e.aimOn = true;
      // rim bullets leave a safe gap near the boss
      for (let i = 0; i < 8; i++) eb(e.x, e.y, i * 0.785, 36, col, 2.2);
      e.tm = 0.7;
    } else if (a === 'zones') {
      const n = 2 + ph + (e._mode === 'abyss' ? 1 : 0);
      addHaz(P.x, P.y, 20, 0.98, k0);
      for (let i = 0; i < n; i++) {
        const ang = i * 6.283 / n + tm; const rr = 44 + ph * 8;
        addHaz(P.x + Math.cos(ang) * rr, P.y + Math.sin(ang) * rr, 18, 1.05 + i * 0.05, k0);
      }
      e.s = 0; e.tm = recover;
    } else if (a === 'adds') {
      const slots = Math.max(0, 5 - E.filter(o => o.b == null).length);
      const n = Math.min(slots, 1 + (ph >= 1 ? 1 : 0) + (e._mode === 'abyss' ? 1 : 0));
      for (let i = 0; i < n; i++) {
        const type = [0, 3, 7, 5][(e.b + i + ph) % 4];
        const ex = clampNum(e.x + (i ? 26 : -26), 26, R.w * TS - 26), ey = clampNum(e.y + (i ? 12 : -12), 26, R.h * TS - 26);
        const m = mkEnemy(type, ex, ey);
        if (m) { m.z = 0.35; E.push(m); }
      }
      spawnParticles(e.x, e.y, 18, col, 30, 85);
      e.s = 0; e.tm = recover + 0.15;
    } else if (a === 'sweep') {
      e.s = 4; e.sa = 1.25; e.tm = 0; e.sc = 0;
    } else if (a === 'rain') {
      const b = roomBounds();
      const n = 4 + ph + (e._mode === 'nightmare' || e._mode === 'abyss' ? 1 : 0);
      for (let i = 0; i < n; i++) {
        addHaz(ri(b.x0 + 16, Math.max(b.x0 + 17, b.x1 - 16)), ri(b.y0 + 16, Math.max(b.y0 + 17, b.y1 - 16)), 17, 0.95 + i * 0.08, k0);
      }
      e.s = 0; e.tm = recover;
    } else if (a === 'orbit') {
      const n = 4 + (ph >= 2 ? 2 : 0);
      const base = tm;
      for (let i = 0; i < n; i++) {
        const ang = base + i * 6.283 / n;
        eb(e.x, e.y, ang, 48 * k, col, 3);
      }
      for (let i = -1; i <= 1; i++) eb(e.x, e.y, an + i * 0.26, 98 * k, col, 2.6);
      e.s = 0; e.tm = recover;
    } else if (a === 'mirror') {
      for (let i = 0; i < 9; i++) {
        eb(e.x, e.y, e.aimA + i * 0.09, 90 * k, col, 2.4);
        eb(e.x, e.y, e.aimA + Math.PI + i * 0.09, 90 * k, col, 2.4);
      }
      const perp = e.aimA + Math.PI / 2;
      for (let i = 1; i <= 5; i++) { eb(e.x, e.y, perp, 70 * k, col, 2.2); eb(e.x, e.y, perp + Math.PI, 70 * k, col, 2.2); }
      e.s = 0; e.tm = recover;
    } else if (a === 'blink') {
      spawnParticles(e.x, e.y, 20, col, 30, 80);
      if (typeof bl === 'function') {
        const tries = [[e._tx, e._ty], [clampNum(P.x + 80, 28, R.w * TS - 28), clampNum(P.y + 50, 28, R.h * TS - 28)], [clampNum(P.x - 80, 28, R.w * TS - 28), clampNum(P.y - 50, 28, R.h * TS - 28)]];
        for (const t of tries) if (!bl(t[0], t[1], e.r, true, false)) { e.x = t[0]; e.y = t[1]; break; }
      }
      spawnParticles(e.x, e.y, 20, col, 30, 80); sh = Math.max(sh || 0, 5);
      for (let i = 0; i < 8 + ph * 2; i++) eb(e.x, e.y, i * 6.283 / (8 + ph * 2) + tm, 58 * k, col, 2.5);
      e.s = 0; e.tm = Math.max(0.5, recover - 0.1);
    } else if (a === 'pulse') {
      const r = 58 + ph * 8;
      addHaz(e.x, e.y, r, 0.72, k0);
      for (let i = 0; i < 12; i++) eb(e.x, e.y, i * 0.5236 + tm, 78 * k, col, 2.8);
      addHaz(e.x, e.y, 24, 0.5, k0);
      e.s = 0; e.tm = recover;
    } else {
      e.s = 0; e.tm = recover;
    }
    // Final phase: eventual double-cast (telegraphed and slower afterwards)
    if (ph === 3 && !e._doubleCast && Math.random() < 0.5) {
      e._doubleCast = 1;
      e.s = 1; e.tm = 0.42; e._telMax = 0.42; e.w = 1;
      e.a = pickPattern(e, 3); e.aimA = Math.atan2(P.y - e.y, P.x - e.x);
      e._tx = P.x; e._ty = P.y;
      e._afterDouble = 1.2;
    } else if (e._doubleCast) {
      e._doubleCast = 0; e.tm += 0.45;
    }
  }

  /* ---------- Boss death: kit-specific burst + thematic line ---------- */
  const prevKill = killEnemy;
  killEnemy = function (e) {
    const isBoss = e && e.b != null;
    const kit = isBoss ? kitOf(e) : null;
    const bx = e ? e.x : 0, by = e ? e.y : 0;
    prevKill(e);
    if (!isBoss || !run) return;
    try {
      spawnParticles(bx, by, 34, kit.col, 40, 130, 0.35, 0.9, 3);
      for (let i = 0; i < 12; i++) spawnParticles(bx, by, 2, '#ffffff', 60, 150, 0.4, 0.8);
      if (typeof FX !== 'undefined' && FX.add) FX.add('bossphase', bx, by, { col: kit.col, r: 84, life: 1.0 });
      if (typeof toast === 'function') toast(BOSSES[e.b].defeat + ' — ' + BOSSES[e.b].title + ' derrotado.', 'legend');
    } catch (_) {}
  };

  /* ---------- Telegraph renderer: unique sigils per boss ---------- */
  function glyph(g, sigil, x, y, r, prog, col, t, alpha) {
    g.save();
    g.translate(x, y);
    g.globalAlpha = alpha;
    g.strokeStyle = col; g.fillStyle = col;
    g.lineWidth = 2;
    const p = clampNum(prog, 0, 1);
    // progress ring common to all bosses (so timing is readable) + sigil inside
    g.globalAlpha = alpha * 0.35;
    g.beginPath(); g.arc(0, 0, r + 6, 0, Math.PI * 2); g.stroke();
    g.globalAlpha = alpha * 0.95;
    g.beginPath(); g.arc(0, 0, r + 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p); g.stroke();
    g.globalAlpha = alpha;
    const s = r;
    switch (sigil) {
      case 'chain':
        for (let i = 0; i < 3; i++) { const a = t * 1.6 + i * 2.094; g.beginPath(); g.ellipse(Math.cos(a) * s * 0.72, Math.sin(a) * s * 0.72, s * 0.34, s * 0.2, a, 0, 6.283); g.stroke(); }
        break;
      case 'eye':
        g.beginPath(); g.moveTo(-s, 0); g.quadraticCurveTo(0, -s * 0.8, s, 0); g.quadraticCurveTo(0, s * 0.8, -s, 0); g.stroke();
        g.beginPath(); g.arc(0, 0, s * 0.3, 0, 6.283); g.fill();
        break;
      case 'rifts':
        for (let i = 0; i < 3; i++) { const a = t * 1.1 + i * 2.094; g.beginPath(); g.arc(Math.cos(a) * s * 0.55, Math.sin(a) * s * 0.55, s * 0.35, 0, 6.283); g.stroke(); g.beginPath(); g.arc(Math.cos(a) * s * 0.55, Math.sin(a) * s * 0.55, s * 0.12, 0, 6.283); g.fill(); }
        break;
      case 'halo':
        g.beginPath(); g.arc(0, 0, s * 0.72, 0, 6.283); g.stroke();
        for (let i = 0; i < 8; i++) { const a = i * 0.785 + t; g.beginPath(); g.moveTo(Math.cos(a) * s * 0.72, Math.sin(a) * s * 0.72); g.lineTo(Math.cos(a) * s * 0.98, Math.sin(a) * s * 0.98); g.stroke(); }
        break;
      case 'roots':
        for (let i = 0; i < 5; i++) { const a = Math.PI + i * 0.785; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(Math.cos(a) * s * 0.5, Math.sin(a) * s * 0.5 + 6, Math.cos(a) * s, Math.sin(a) * s); g.stroke(); }
        break;
      case 'echo': case 'silence':
        for (let i = 1; i <= 3; i++) { g.beginPath(); g.arc(0, 0, s * 0.3 * i, 0.3, 2.2); g.stroke(); g.beginPath(); g.arc(0, 0, s * 0.3 * i, 3.4, 5.3); g.stroke(); }
        break;
      case 'crown':
        g.beginPath(); g.moveTo(-s * 0.8, s * 0.5); g.lineTo(-s * 0.9, -s * 0.4); g.lineTo(-s * 0.35, 0); g.lineTo(0, -s * 0.8); g.lineTo(s * 0.35, 0); g.lineTo(s * 0.9, -s * 0.4); g.lineTo(s * 0.8, s * 0.5); g.closePath(); g.stroke();
        break;
      case 'core':
        g.strokeRect(-s * 0.55, -s * 0.55, s * 1.1, s * 1.1);
        g.beginPath(); g.arc(0, 0, s * 0.28 * (1 + 0.15 * Math.sin(t * 6)), 0, 6.283); g.fill();
        break;
      case 'seal':
        for (let k = 0; k < 2; k++) { g.beginPath(); for (let i = 0; i <= 3; i++) { const a = t * 0.4 + k * 1.047 + i * 2.094; const px = Math.cos(a) * s * 0.8, py = Math.sin(a) * s * 0.8; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.closePath(); g.stroke(); }
        break;
      case 'wave':
        for (let j = -1; j <= 1; j++) { g.beginPath(); for (let i = -8; i <= 8; i++) { const px = i * s / 8, py = j * s * 0.4 + Math.sin(i * 0.9 + t * 4) * s * 0.16; i === -8 ? g.moveTo(px, py) : g.lineTo(px, py); } g.stroke(); }
        break;
      case 'pages':
        for (let i = 0; i < 3; i++) g.strokeRect(-s * 0.55 + i * 5, -s * 0.7 + i * 4, s * 0.9, s * 1.05);
        break;
      case 'anvil':
        g.beginPath(); g.moveTo(-s * 0.8, -s * 0.3); g.lineTo(s * 0.8, -s * 0.3); g.lineTo(s * 0.45, 0); g.lineTo(s * 0.25, 0); g.lineTo(s * 0.45, s * 0.5); g.lineTo(-s * 0.45, s * 0.5); g.lineTo(-s * 0.25, 0); g.lineTo(-s * 0.45, 0); g.closePath(); g.stroke();
        break;
      case 'stars': {
        g.beginPath();
        for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5 + Math.sin(t) * 0.1; const rr = i % 2 ? s * 0.42 : s * 0.95; const px = Math.cos(a) * rr, py = Math.sin(a) * rr; i ? g.lineTo(px, py) : g.moveTo(px, py); }
        g.closePath(); g.stroke(); break;
      }
      case 'masks':
        for (const ox of [-s * 0.42, s * 0.42]) { g.beginPath(); g.ellipse(ox, 0, s * 0.3, s * 0.55, 0, 0, 6.283); g.stroke(); g.beginPath(); g.arc(ox - 4, -4, 2, 0, 6.283); g.arc(ox + 4, -4, 2, 0, 6.283); g.fill(); }
        break;
      case 'fracture':
        g.beginPath(); g.moveTo(-s, -s * 0.6); g.lineTo(-s * 0.2, -s * 0.1); g.lineTo(s * 0.3, -s * 0.45); g.lineTo(s, 0); g.moveTo(-s * 0.2, -s * 0.1); g.lineTo(0, s * 0.6); g.lineTo(-s * 0.4, s); g.moveTo(0, s * 0.6); g.lineTo(s * 0.6, s * 0.75); g.stroke();
        break;
      case 'throne':
        g.strokeRect(-s * 0.55, -s * 0.5, s * 1.1, s * 0.55);
        for (const ox of [-s * 0.55, s * 0.45]) { g.beginPath(); g.moveTo(ox, -s * 0.5); g.lineTo(ox, -s); g.stroke(); }
        g.beginPath(); g.moveTo(-s * 0.6, s * 0.05); g.lineTo(s * 0.6, s * 0.05); g.lineTo(s * 0.42, s); g.lineTo(-s * 0.42, s); g.closePath(); g.stroke();
        break;
      case 'gears':
        g.beginPath(); g.arc(0, 0, s * 0.7, 0, 6.283); g.stroke();
        for (let i = 0; i < 8; i++) { const a = i * 0.785 + t * 0.8; g.beginPath(); g.moveTo(Math.cos(a) * s * 0.7, Math.sin(a) * s * 0.7); g.lineTo(Math.cos(a) * s * 0.95, Math.sin(a) * s * 0.95); g.stroke(); }
        g.beginPath(); g.arc(0, 0, s * 0.22, 0, 6.283); g.stroke();
        break;
      case 'maw':
        for (let i = 0; i < 8; i++) { const a = i * 0.785; g.beginPath(); g.moveTo(Math.cos(a) * s * 0.9, Math.sin(a) * s * 0.9); g.lineTo(Math.cos(a + 0.32) * s * 0.45, Math.sin(a + 0.32) * s * 0.45); g.stroke(); }
        break;
      case 'void':
        g.beginPath(); g.arc(0, 0, s * 0.72, 0, 6.283); g.stroke();
        g.beginPath(); g.arc(0, 0, s * 0.36 + Math.sin(t * 3) * 3, 0, 6.283); g.stroke();
        break;
      case 'wings':
        for (const dir of [-1, 1]) for (let i = 1; i <= 4; i++) { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(dir * s * i * 0.25, -s * 0.5, dir * s * i * 0.24, s * 0.25); g.stroke(); }
        break;
      case 'memory':
        for (let i = 0; i < 4; i++) { const a = t * 0.8 + i * 1.57; g.save(); g.rotate(a); g.strokeRect(-s * 0.18, -s * 0.8, s * 0.36, s * 0.5); g.restore(); }
        break;
      case 'final':
        g.beginPath(); g.moveTo(-s * 0.75, -s * 0.75); g.lineTo(s * 0.75, s * 0.75); g.moveTo(s * 0.75, -s * 0.75); g.lineTo(-s * 0.75, s * 0.75); g.stroke();
        g.beginPath(); g.arc(0, 0, s * 0.85, 0, 6.283); g.stroke();
        break;
      case 'abyss':
        for (let i = 0; i < 12; i++) { const a = i * 0.5236 + t * 0.6; g.beginPath(); g.moveTo(Math.cos(a) * s * 0.55, Math.sin(a) * s * 0.55); g.lineTo(Math.cos(a) * s * (0.85 + (i % 2) * 0.18), Math.sin(a) * s * (0.85 + (i % 2) * 0.18)); g.stroke(); }
        g.beginPath(); g.arc(0, 0, s * 0.45, 0, 6.283); g.stroke();
        break;
      default:
        g.beginPath(); g.arc(0, 0, s * 0.7, 0, 6.283); g.stroke();
    }
    g.restore();
  }

  const prevDraw = Renderer.drawGameScene;
  Renderer.drawGameScene = function () {
    prevDraw();
    if (typeof run === 'undefined' || !run || typeof P === 'undefined' || !P || pz) return;
    const g = (typeof X !== 'undefined') ? X : null;
    if (!g || typeof camX === 'undefined' || typeof E === 'undefined') return;
    try {
      const ox = W / 2 - camX, oy = H / 2 - camY;
      for (const e of E) {
        if (!e || e.b == null) continue;
        const kit = kitOf(e);
        const sx = e.x + ox, sy = e.y + oy;
        if (e.z > 0) {
          // entrance animation: growing seal with boss sigil
          const pr = 1 - clampNum(e.z / 1.45, 0, 1);
          glyph(g, kit.sigil, sx, sy, 26 + pr * 18, pr, kit.col, tm, 0.9);
          continue;
        }
        if (e.s === 1) {
          const prog = 1 - clampNum((e.tm || 0) / (e._telMax || 0.65), 0, 1);
          const a = 0.35 + prog * 0.55;
          glyph(g, kit.sigil, sx, sy, 20 + prog * 8, prog, kit.col, tm, a);
          g.save(); g.strokeStyle = kit.col; g.lineWidth = 2; g.globalAlpha = 0.25 + prog * 0.5;
          const len = 170;
          if (e.a === 'charge') {
            g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + Math.cos(e.aimA) * len, sy + Math.sin(e.aimA) * len); g.stroke();
            g.beginPath(); g.moveTo(sx + Math.cos(e.aimA) * len, sy + Math.sin(e.aimA) * len); g.lineTo(sx + Math.cos(e.aimA + 0.25) * len * 0.86, sy + Math.sin(e.aimA + 0.25) * len * 0.86); g.moveTo(sx + Math.cos(e.aimA) * len, sy + Math.sin(e.aimA) * len); g.lineTo(sx + Math.cos(e.aimA - 0.25) * len * 0.86, sy + Math.sin(e.aimA - 0.25) * len * 0.86); g.stroke();
          } else if (e.a === 'fan') {
            for (const da of [-0.5, 0.5]) { g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + Math.cos(e.aimA + da) * 120, sy + Math.sin(e.aimA + da) * 120); g.stroke(); }
          } else if (e.a === 'mirror') {
            for (const da of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) { g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + Math.cos(e.aimA + da) * 150, sy + Math.sin(e.aimA + da) * 150); g.stroke(); }
          } else if (e.a === 'sweep') {
            const side = e._sweepSide || 1;
            const edgeX = (side < 0 ? (typeof camX !== 'undefined' ? 10 : 10) : W - 10);
            const gy = e._sweepGap + oy;
            g.globalAlpha = 0.3;
            g.fillStyle = kit.col;
            g.fillRect(Math.min(edgeX, side < 0 ? edgeX + 18 : edgeX - 18), 0, 18, H);
            g.globalAlpha = 0.55; g.strokeStyle = '#7fd1e8';
            g.beginPath(); g.moveTo(0, gy - 30); g.lineTo(W, gy - 30); g.moveTo(0, gy + 30); g.lineTo(W, gy + 30); g.stroke();
          }
          g.restore();
        } else if (e.a === 'zones' || e.a === 'rain' || e.a === 'pulse' || e.a === 'slam') {
          // hazard glyphs are drawn for all pending rifts below
        }
        if (e.ph >= 1) {
          // phase II+ arena mark around the boss (shows escalation)
          g.save(); g.globalAlpha = 0.3; g.strokeStyle = kit.col; g.lineWidth = 1;
          g.beginPath(); g.arc(sx, sy, e.r + 14 + Math.sin(tm * 3 + e.b) * 2, 0, 6.283); g.stroke(); g.restore();
        }
      }
      // Telegraph symbols over pending hazards, unique per boss sigil
      for (const h of (typeof HAZ !== 'undefined' ? HAZ : [])) {
        if (!h || h.t !== 'rift') continue;
        const hsx = h.x + ox, hsy = h.y + oy;
        const total = h.maxTm || 0.95;
        const prog = 1 - clampNum((h.tm || 0) / total, 0, 1);
        const col = h.col || '#ff3b5c';
        g.save(); g.globalAlpha = 0.2 + prog * 0.5; g.fillStyle = col;
        g.beginPath(); g.arc(hsx, hsy, h.r * (0.35 + 0.65 * prog), 0, 6.283); g.fill();
        g.globalAlpha = 0.9; g.strokeStyle = col; g.lineWidth = 2;
        g.beginPath(); g.arc(hsx, hsy, h.r, 0, 6.283); g.stroke();
        g.beginPath(); g.arc(hsx, hsy, h.r, -Math.PI / 2, -Math.PI / 2 + 6.283 * prog); g.stroke();
        if (h.kit) glyph(g, h.kit, hsx, hsy, Math.min(14, h.r * 0.55), prog, col, tm, 0.9);
        g.restore();
      }
      // off-screen enemy markers (Olho do Corvo relic)
      if (P._relicOlhoCorvo) {
        g.save(); g.globalAlpha = 0.85;
        for (const e of E) {
          if (!e || e.z > 0) continue;
          const sx = e.x + ox, sy = e.y + oy;
          if (sx >= -8 && sx <= W + 8 && sy >= -8 && sy <= H + 8) continue;
          const mx = clampNum(sx, 8, W - 8), my = clampNum(sy, 8, H - 8);
          g.fillStyle = e.b != null ? '#ff3b5c' : '#ffd24a';
          g.beginPath(); g.moveTo(mx, my - 5); g.lineTo(mx + 4, my + 3); g.lineTo(mx - 4, my + 3); g.closePath(); g.fill();
        }
        g.restore();
      }
    } catch (_) {}
  };

  window.BOSS_KITS = BOSS_KITS;
  window.BOSS_STYLE_DESC = BOSS_STYLE_DESC;
  window.BOSS_PATTERN_NAMES = BOSS_PATTERN_NAMES;
  window.BossOverhaul = {
    kitOf: e => (BOSS_KITS[e && e.b != null ? e.b : 0] || BOSS_KITS[0]),
    kits: BOSS_KITS,
    patterns: BOSS_PATTERN_NAMES,
    styles: BOSS_STYLE_DESC,
    phasesOf: bIdx => { const k = BOSS_KITS[bIdx] || BOSS_KITS[0]; return [k.p1, k.p2, k.p3, k.p4]; },
    signatureOf: bIdx => (BOSS_KITS[bIdx] || BOSS_KITS[0]).sigil
  };
})();
