'use strict';
/* ============================================================================
   PHASE 5 & 6 — ANIMATION, GAME FEEL, PIXEL FX & AUDIO IDENTITY
   ============================================================================ */
const FX = (() => {
  const list = [];
  function add(type, x, y, o) {
    if (list.length >= 90) list.shift();
    o = o || {};
    list.push({
      type, x, y, t: 0, life: o.life || 0.5, col: o.col || '#ffffff', r: o.r || 34,
      a: o.a != null ? o.a : 0, b: o.b != null ? o.b : 0, soul: o.soul != null ? o.soul : -1
    });
  }
  function update(dt) {
    for (let i = list.length - 1; i >= 0; i--) {
      const f = list[i]; f.t += dt;
      if (f.t >= f.life) list.splice(i, 1);
    }
  }
  function ring(g, sx, sy, rad, col, a, th) {
    g.globalAlpha = clamp(a, 0, 1);
    g.strokeStyle = col; g.lineWidth = th || 1;
    g.beginPath(); g.arc(sx, sy, Math.max(1, rad), 0, 6.2832); g.stroke();
    g.globalAlpha = 1;
  }
  function draw(g, ox, oy) {
    if (!list.length) return;
    g.save();
    for (const f of list) {
      const p = clamp(f.t / f.life, 0, 1);
      const sx = Math.round(f.x + ox), sy = Math.round(f.y + oy);
      const ease = 1 - (1 - p) * (1 - p);
      switch (f.type) {
        case 'ring':
          ring(g, sx, sy, f.r * (0.35 + ease * 0.9), f.col, (1 - p) * 0.9, 2);
          break;
        case 'awaken':
          ring(g, sx, sy, f.r * (0.2 + ease), f.col, (1 - p) * 0.95, 2);
          ring(g, sx, sy, f.r * (0.1 + ease * 0.6), '#ffffff', (1 - p) * 0.5, 1);
          break;
        case 'relic':
          ring(g, sx, sy, 6 + ease * f.r, f.col, (1 - p) * 0.95, 2);
          g.fillStyle = f.col;
          for (let k = 0; k < 5; k++) { const a = k * 1.2566 + p * 2; g.globalAlpha = 1 - p; g.fillRect(sx + Math.cos(a) * (8 + ease * f.r * 0.7), sy + Math.sin(a) * (8 + ease * f.r * 0.7), 2, 2); }
          g.globalAlpha = 1;
          break;
        case 'ability':
          ring(g, sx, sy, 8 + ease * f.r, f.col, (1 - p) * 0.95, 3);
          ring(g, sx, sy, 4 + ease * f.r * 0.55, '#ffffff', (1 - p) * 0.6, 1);
          g.fillStyle = f.col;
          for (let k = 0; k < 8; k++) { const a = k * 0.785 + f.soul * 0.4; g.globalAlpha = 1 - p; g.fillRect(sx + Math.cos(a) * (f.r * 0.4 + ease * f.r * 0.6), sy + Math.sin(a) * (f.r * 0.4 + ease * f.r * 0.6), 2, 2); }
          g.globalAlpha = 1;
          break;
        case 'transform':
          for (let k = 0; k < 3; k++) ring(g, sx, sy, (f.r * (0.25 + ease) - k * 6), k === 1 ? '#ffffff' : f.col, (1 - p) * (0.9 - k * 0.2), 2);
          g.strokeStyle = f.col; g.globalAlpha = (1 - p) * 0.8;
          g.beginPath();
          for (let k = 0; k <= 6; k++) { const a = k / 6 * 6.2832 + f.t * 2, rr = f.r * ease; if (k === 0) g.moveTo(sx + Math.cos(a) * rr, sy + Math.sin(a) * rr); else g.lineTo(sx + Math.cos(a) * rr, sy + Math.sin(a) * rr); }
          g.stroke(); g.globalAlpha = 1;
          break;
        case 'bossphase':
          ring(g, sx, sy, f.r * (0.2 + ease * 1.2), f.col, (1 - p) * 0.9, 3);
          ring(g, sx, sy, f.r * (0.1 + ease * 0.8), '#ffffff', (1 - p) * 0.6, 1);
          g.fillStyle = '#ffffff';
          for (let k = 0; k < 10; k++) { const a = k * 0.628 + p; g.globalAlpha = 1 - p; g.fillRect(sx + Math.cos(a) * f.r * (0.3 + ease), sy + Math.sin(a) * f.r * (0.3 + ease), 2, 2); }
          g.globalAlpha = 1;
          break;
        case 'hit':
          g.globalAlpha = 1 - p; g.fillStyle = f.col;
          for (let k = 0; k < 4; k++) { const a = k * 1.57 + (f.a || 0); g.fillRect(sx + Math.cos(a) * (6 + ease * 12), sy + Math.sin(a) * (6 + ease * 12), 2, 2); }
          g.globalAlpha = 1;
          break;
        case 'slash': {
          g.strokeStyle = f.col; g.globalAlpha = (1 - p) * 0.9; g.lineWidth = 2;
          g.beginPath(); g.arc(sx, sy, 12 + ease * 8, f.a, f.a + 1.3); g.stroke();
          g.globalAlpha = 1; break; }
        case 'heal':
          g.globalAlpha = 1 - p; g.fillStyle = f.col;
          g.fillRect(sx - 1, sy - 6 - ease * 14, 2, 12); g.fillRect(sx - 6, sy - 1 - ease * 14, 12, 2);
          g.globalAlpha = 1; break;
        case 'teleport':
          g.globalAlpha = (1 - p) * 0.9; g.fillStyle = f.col;
          for (let k = 0; k < 6; k++) g.fillRect(sx + (Math.sin(k * 2.1 + f.t * 20) * 8), sy - 14 + k * 5, 2, 6);
          g.globalAlpha = 1; break;
        case 'death':
          for (let k = 0; k < 3; k++) ring(g, sx, sy, f.r * (0.2 + ease) + k * 5, k === 0 ? f.col : '#0a0612', (1 - p) * 0.85, 2);
          break;
        case 'discovery':
          ring(g, sx, sy, 4 + ease * f.r, '#ffe066', (1 - p) * 0.9, 2);
          g.fillStyle = '#fff'; g.globalAlpha = 1 - p;
          g.fillRect(sx - 1, sy - 8 - ease * 10, 2, 16); g.fillRect(sx - 8, sy - 1 - ease * 10, 16, 2);
          g.globalAlpha = 1;
          break;
      }
    }
    g.restore();
  }
  return { add, update, draw, list };
})();

const ScreenFade = { a: 0 };
const SOUL_ABILITY_NOTES = [
  [220, 330], [392, 523], [262, 392, 523], [330, 440, 660], [294, 440], [262, 330, 392, 523],
  [185, 277, 370], [247, 370, 494], [110, 165, 220], [330, 392], [349, 523], [392, 494, 659], [196, 294, 392, 587]
];

function _polyTone(freq, dur, type, vol, slide, delay) { try { AudioEngine.tone(freq, dur, type || 'triangle', vol || 0.2, slide || 0, 'sfx', delay || 0); } catch (_) {} }

/* ---------- Audio identity layer ---------- */
(function installAudioIdentity() {
  const prevSfx = AudioEngine.sfx;
  AudioEngine.sfx = function (name) {
    if (S.cfg.mute) return;
    const A = AudioEngine;
    if (name === 'relicPickup') { [523, 659, 880].forEach((f, i) => _polyTone(f, 0.2, 'sine', 0.2, 30, i * 0.05)); return; }
    if (name === 'discovery') { [659, 880, 1174, 1568].forEach((f, i) => _polyTone(f, 0.3, 'sine', 0.18, 0, i * 0.07)); return; }
    if (name === 'transform') { [110, 164, 220, 330, 440, 660].forEach((f, i) => _polyTone(f, 0.55, i % 2 ? 'sine' : 'triangle', 0.22, 0, i * 0.06)); try { A.noise(0.4, 900, 0.18, 'bandpass'); } catch (_) {} return; }
    if (name === 'soulAbility') {
      const sid = (typeof P !== 'undefined' && P) ? (P.soulId | 0) : 0;
      const notes = SOUL_ABILITY_NOTES[sid] || SOUL_ABILITY_NOTES[0];
      notes.forEach((f, i) => _polyTone(f, 0.3, i === 0 ? 'triangle' : 'sine', 0.22, i === 0 ? 90 : 0, i * 0.04));
      try { A.noise(0.2, 1500 + sid * 90, 0.14, 'bandpass'); } catch (_) {}
      return;
    }
    if (name === 'menuOpen') { _polyTone(440, 0.08, 'triangle', 0.12, 40); _polyTone(660, 0.1, 'sine', 0.1, 30, 0.04); return; }
    if (name === 'menuClose') { _polyTone(440, 0.08, 'triangle', 0.12, -40); return; }
    if (name === 'transition') { try { A.noise(0.35, 500, 0.2, 'lowpass'); } catch (_) {} _polyTone(98, 0.4, 'sine', 0.2, 60); return; }
    if (name === 'ending') { const ed = (typeof lastEnding !== 'undefined' && lastEnding) ? lastEnding : null; if (ed && ed.music) ed.music.forEach((f, i) => _polyTone(f, 0.7, 'sine', 0.2, 0, i * 0.18)); return; }
    if (name === 'bossPhase') { _polyTone(70, 0.5, 'sawtooth', 0.3, 60); try { A.noise(0.4, 700, 0.24, 'bandpass'); } catch (_) {} return; }
    return prevSfx(name);
  };
  AudioEngine.playEndingTheme = function (soulId) {
    if (S.cfg.mute) return;
    const ed = SOUL_ENDINGS[clamp(soulId | 0, 0, 12)];
    if (!ed) return;
    ed.music.forEach((f, i) => {
      _polyTone(f, 1.4, 'sine', 0.16, 0, 0.1 + i * 0.22);
      _polyTone(f / 2, 1.6, 'triangle', 0.12, 0, 0.1 + i * 0.22);
    });
  };
  AudioEngine.playBossIdentity = function (bIdx) {
    if (S.cfg.mute) return;
    const bd = BOSSES[bIdx]; if (!bd) return;
    const base = 60 + (bIdx % 6) * 8;
    _polyTone(base, 0.8, 'sawtooth', 0.26, -22);
    _polyTone(base * 1.5, 0.6, 'triangle', 0.16, 30, 0.1);
    _polyTone(base * (bIdx % 2 ? 2.2 : 1.8), 0.5, 'sine', 0.12, -10, 0.22);
    try { AudioEngine.noise(0.5, 260 + (bIdx % 5) * 90, 0.2, 'lowpass'); } catch (_) {}
  };
})();

/* ---------- Game feel hooks ---------- */
(function installFeelHooks() {
  // firePlayer → attack pose + slash/soul fx
  const prevFire = firePlayer;
  firePlayer = function (dx, dy) {
    if (P) {
      P._atkT = 0.15;
      const a = Math.atan2(dy || 0, dx || 1);
      FX.add('slash', P.x + Math.cos(a) * 9, P.y + Math.sin(a) * 9, { col: SOULS[P.soulId].col, a, life: 0.16 });
    }
    return prevFire(dx, dy);
  };
  // triggerActive → cast pose + soul-specific ability burst
  const prevActive = triggerActive;
  triggerActive = function () {
    const sid = (P && P.soulId) | 0;
    const before = P ? P.ch : 0;
    prevActive();
    if (P && P.ch !== before) {
      P._castT = 0.55;
      const col = SOULS[sid].col;
      FX.add('ability', P.x, P.y, { col, r: 54, soul: sid, life: 0.6 });
      try { AudioEngine.sfx('soulAbility'); } catch (_) {}
      if (typeof sh !== 'undefined') { try { sh = Math.max(sh, 6); } catch (_) {} }
    }
  };
  // hurtPlayer → hurt pose + hit sparks
  const prevHurt = hurtPlayer;
  hurtPlayer = function (n) {
    const hp0 = P ? P.hp : 0;
    prevHurt(n);
    if (P && P.hp < hp0) {
      P._hurtT = 0.22;
      FX.add('hit', P.x, P.y, { col: '#ff5d73', life: 0.3 });
    }
  };
  // damageEnemy → hit sparks & crit ring
  const prevDmg = damageEnemy;
  damageEnemy = function (e, rawDmg, isCrit, hitAngle, el) {
    prevDmg(e, rawDmg, isCrit, hitAngle, el);
    if (e && Math.random() < 0.75) FX.add('hit', e.x, e.y, { col: isCrit ? '#ffd24a' : '#ffffff', life: 0.22, a: Math.random() * 6 });
    if (e && isCrit) FX.add('ring', e.x, e.y, { col: '#ffd24a', r: 18, life: 0.25 });
  };
  // giveRelic → pickup burst
  const prevRelic = giveRelic;
  giveRelic = function (id) {
    const n0 = P ? (P.relics ? P.relics.length : 0) : 0;
    prevRelic(id);
    if (P && P.relics && P.relics.length > n0) {
      FX.add('relic', P.x, P.y, { col: '#ffe066', r: 42, life: 0.55 });
      try { AudioEngine.sfx('relicPickup'); } catch (_) {}
      if (typeof sh !== 'undefined') { try { sh = Math.max(sh, 3); } catch (_) {} }
    }
  };
  // killEnemy → death bursts / boss finale
  const prevKill = killEnemy;
  killEnemy = function (e) {
    const wasBoss = e && e.b != null;
    const bx = wasBoss ? e.x : 0, by = wasBoss ? e.y : 0, bIdx = wasBoss ? e.b : -1;
    prevKill(e);
    if (!wasBoss) { if (e) FX.add('death', e.x, e.y, { col: (ENEMIES[e.t] && ENEMIES[e.t].c) || '#e0334c', r: 16, life: 0.35 }); }
    else {
      FX.add('bossphase', bx, by, { col: BOSSES[bIdx].c, r: 74, life: 0.9 });
      FX.add('transform', bx, by, { col: '#ffe066', r: 62, life: 0.8 });
      ScreenFade.a = Math.max(ScreenFade.a, 0.45);
      try { AudioEngine.playStinger('phase'); } catch (_) {}
    }
  };
  // discoverMemory → discovery pulse
  const prevMem = discoverMemory;
  discoverMemory = function (id) {
    const ok = prevMem(id);
    if (ok && P) {
      FX.add('discovery', P.x, P.y, { col: '#ffe066', r: 40, life: 0.7 });
    }
    return ok;
  };
  // enterRoom → camera fade transition + boss entrance identity
  const prevEnter = enterRoom;
  enterRoom = function (r, px, py) {
    prevEnter(r, px, py);
    ScreenFade.a = Math.max(ScreenFade.a, 0.72);
    if (P) { P._atkT = 0; P._castT = 0; P._hurtT = 0; }
    FX.list.length = 0;
    if (r && r.t === 'b') {
      try {
        const boss = E.find(e => e.b != null);
        if (boss) { AudioEngine.playBossIdentity(boss.b); FX.add('bossphase', boss.x, boss.y, { col: BOSSES[boss.b].c, r: 70, life: 1.2 }); }
      } catch (_) {}
    }
  };
  // updateGame → FX/pose/fade timers + boss phase detection
  const prevUpdate = updateGame;
  updateGame = function (dt) {
    prevUpdate(dt);
    FX.update(dt);
    if (ScreenFade.a > 0) ScreenFade.a = Math.max(0, ScreenFade.a - dt * 2.6);
    if (P) {
      if (P._atkT > 0) P._atkT = Math.max(0, P._atkT - dt);
      if (P._castT > 0) P._castT = Math.max(0, P._castT - dt);
      if (P._hurtT > 0) P._hurtT = Math.max(0, P._hurtT - dt);
    }
    if (typeof E !== 'undefined') {
      for (const e of E) {
        if (e.b == null) continue;
        if (e._fxPh == null) e._fxPh = e.ph || 0;
        if ((e.ph || 0) > e._fxPh) {
          e._fxPh = e.ph;
          FX.add('bossphase', e.x, e.y, { col: BOSSES[e.b].c, r: 64, life: 0.85 });
          try { AudioEngine.sfx('bossPhase'); } catch (_) {}
          if (typeof sh !== 'undefined') { try { sh = Math.max(sh, 12); } catch (_) {} }
        }
      }
    }
  };
})();

window.FX = FX;
window.ScreenFade = ScreenFade;
