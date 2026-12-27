'use strict';
/* ============================================================================
   EXPANSION SYSTEMS 3/4 — ENEMY AI, ELEMENTS, BOSSES (24), REWARDS
   ============================================================================ */
function damageEnemy(e, rawDmg, isCrit = false, hitAngle = null, el = null) {
  if (!e || e.z > 0) return;
  const def = e.b != null ? BOSSES[e.b] : ENEMIES[e.t];
  if (e.b == null && def && def.shield && hitAngle != null && !isCrit) {
    const facing = e.flip ? Math.PI : 0;
    const diff = Math.abs(((hitAngle - Math.PI - facing + 9.4248) % 6.2832) - 3.1416);
    if (diff < 1.05) {
      AudioEngine.sfx('shield');
      spawnParticles(e.x + (e.flip ? -6 : 6), e.y, 4, '#94a3b8', 20, 50);
      addFloat(e.x, e.y - 9, 'BLOQ', '#94a3b8');
      return;
    }
  }
  const attEl = el || (P && (P.gearEl || P.el)) || null;
  let mult = 1;
  if (attEl && def) {
    if (e.b == null) {
      const key = String(e.t);
      if (!S.codexEnemies[key]) S.codexEnemies[key] = { s: 1, w: 0, r: 0 };
      if (def.weak === attEl && !S.codexEnemies[key].w) {
        S.codexEnemies[key].w = 1;
        addFloat(e.x, e.y - 16, 'FRAQUEZA!', '#ffd24a', -26, 0.9);
      }
      if (def.res === attEl) S.codexEnemies[key].r = 1;
    }
    if (def.weak === attEl) mult *= 1.55;
    if (def.res === attEl) mult *= 0.62;
  }
  if (e.b == null && e.mh > 0) {
    for (const o of E) {
      if (o !== e && o.b == null && o.hp > 0 && ENEMIES[o.t] && ENEMIES[o.t].a === 11 && Math.hypot(o.x - e.x, o.y - e.y) < 46) { mult *= 0.68; break; }
    }
  }
  const dmg = rawDmg * mult * (e.mk > 0 ? 1.3 : 1) * (e.hexMark > 0 ? 1.4 : 1);
  e.hp -= dmg;
  e.fl = 0.11;
  if (attEl === 'sangue' && e.b == null) e.bleed = Math.max(e.bleed || 0, 2.6);
  if (isCrit) {
    AudioEngine.sfx('crit');
    hitStop = Math.max(hitStop, 0.024);
    sh = Math.max(sh, 3);
    addFloat(e.x + rnd(-4, 4), e.y - 10, `CRIT -${Math.ceil(dmg)}!`, '#ffd24a', -28, 0.85);
    if (P.syns.includes(3) && Math.random() < 0.22 && P.hp < P.mh) {
      P.hp = Math.min(P.mh, P.hp + 1);
      addFloat(P.x, P.y - 12, '+1 SANGUE', '#ff5e7e');
    }
  } else {
    AudioEngine.sfx('hit');
    addFloat(e.x + rnd(-3, 3), e.y - 8, `-${Math.ceil(dmg)}`, e.mk > 0 ? '#e084ff' : (mult > 1 ? '#ffd24a' : mult < 1 ? '#8a8fa8' : '#fff'), -20, 0.55);
  }
  if (hitAngle != null && e.b == null && (!e.elite || e.elite.id !== 'ferreo')) {
    e.kx += Math.cos(hitAngle) * 52;
    e.ky += Math.sin(hitAngle) * 52;
  }
}

function eb(x, y, a, spd, col = '#ff5a5a', r = 2.5, dmg = 1, st = null, homing = 0) {
  if (B.length >= 520) return;
  const slow = (P.slowB ? 0.85 : 1) * (P.timeSlowT > 0 ? 0.45 : 1);
  B.push({
    x, y, vx: Math.cos(a) * spd * slow, vy: Math.sin(a) * spd * slow,
    r, d: dmg, f: 0, l: 4.5, c: col, st, hm: homing
  });
}

const _origMkEnemy = mkEnemy;
mkEnemy = function (type, x, y, forceElite = false) {
  const e = _origMkEnemy(type, x, y, false);
  const d = ENEMIES[e.t] || ENEMIES[0];
  const mode = curModeDef();
  const ngMul = 1 + runNg * 0.45;
  const eliteChance = clamp((0.07 + F * 0.02) * mode.elite * (1 + runNg * 0.25), 0, 0.8);
  const canElite = d.a !== 0 && e.t !== 6;
  const elite = canElite && (forceElite || Math.random() < eliteChance);
  let hp = d.h * (1 + 0.22 * (F - 1)) * mode.hp * ngMul;
  let spdMul = mode.spd;
  e.elite = null; e.mini = 0; e.bleed = 0;
  if (elite) {
    const em = pk(ELITE_MODS);
    e.elite = em; e.el = em.id;
    hp *= em.hpMul; spdMul *= em.spdMul;
    if (Math.random() < 0.2 + F * 0.007) { e.mini = 1; hp *= 1.9; e.r *= 1.15; }
  }
  e.hp = hp; e.mh = hp; e.modeSpd = spdMul;
  S.codexEnemies[String(e.t)] = S.codexEnemies[String(e.t)] || { s: 1, w: 0, r: 0 };
  return e;
};

const _origUpdateEnemy = updateEnemy;
updateEnemy = function (e, dt) {
  if (!e) return;
  if (e.bleed > 0) {
    e.bleed -= dt;
    e.hp -= (0.9 + (P ? P.dm * 0.2 : 0)) * dt;
    if (Math.random() < dt * 7) spawnParticles(e.x, e.y - 2, 1, '#e04f6e', 8, 20, 0.15, 0.3);
  }
  const d = ENEMIES[e.t];
  if (!d) { _origUpdateEnemy(e, dt); return; }
  const s0 = d.s;
  d.s = s0 * (e.modeSpd || 1) * (1 + runNg * 0.1);
  _origUpdateEnemy(e, dt);
  d.s = s0;
  // "Fúria dos feridos": some enemies enrage when low
  if (e.b == null && e.mh > 0 && e.hp > 0 && e.hp < e.mh * 0.3 && (d.a === 2 || d.a === 9)) e.fl = Math.max(e.fl, 0.02);
};

/* New AI behaviours (a >= 11) routed from the core switch default branch. */
function aiExtended(e, dt, ux, uy, di, spd) {
  const d = ENEMIES[e.t];
  const a = d.a;
  const base = Math.atan2(P.y - e.y, P.x - e.x);
  if (a === 11) { // guard: shields nearby allies, advances slowly
    mvEntity(e, ux * spd * 0.72, uy * spd * 0.72, dt, d.fly);
    if (e.tm <= 0) { eb(e.x, e.y, base, 70, d.c, 2.4, 1, d.st || null); e.tm = rnd(1.5, 2.3); }
  } else if (a === 12) { // coward: flees and calls reinforcements
    const k = di < 105 ? -1 : di > 150 ? 0.6 : 0;
    mvEntity(e, (ux * k + uy * 0.5) * spd, (uy * k - ux * 0.5) * spd, dt, d.fly);
    if (e.tm <= 0) {
      e.tm = 4.2;
      if (R && E.length < 11) {
        const pool = regionOf(F).enemies.filter(t => t !== e.t);
        if (pool.length) {
          E.push(mkEnemy(pk(pool), clamp(e.x + ri(-16, 16), 24, R.w * 16 - 24), clamp(e.y + ri(-16, 16), 24, R.h * 16 - 24)));
          spawnParticles(e.x, e.y, 10, d.c);
          addFloat(e.x, e.y - 12, 'REFORCO!', '#fb7185');
        }
      }
    }
  } else if (a === 13) { // stalker: circles and lunges
    if (e.s === 0) {
      mvEntity(e, (-uy * Math.sin(tm + e.x) + ux * 0.25) * spd, (ux * Math.sin(tm + e.x) + uy * 0.25) * spd, dt, d.fly);
      if (e.tm <= 0) { e.s = 1; e.tm = 0.42; e.aimA = base; e.aimOn = true; }
    } else if (e.s === 1) {
      e.w = 1;
      if (e.tm <= 0) { e.aimOn = false; e.s = 2; e.tm = 0.42; e.vx = Math.cos(e.aimA) * 168; e.vy = Math.sin(e.aimA) * 168; }
    } else {
      const ox = e.x, oy = e.y;
      mvEntity(e, e.vx, e.vy, dt, d.fly);
      if ((e.x === ox && e.y === oy) || e.tm <= 0) { e.s = 0; e.tm = rnd(1.1, 1.9); }
    }
  } else if (a === 14) { // corruptor: homing corruption orbs
    mvEntity(e, (di < 85 ? -ux : ux * 0.35) * spd, (di < 85 ? -uy : uy * 0.35) * spd, dt, d.fly);
    if (e.s === 0 && e.tm <= 0) { e.s = 1; e.tm = 0.6; e.aimOn = true; e.aimA = base; }
    else if (e.s === 1) {
      e.w = 1;
      if (e.tm <= 0) {
        eb(e.x, e.y, e.aimA, 62, '#ff3b5c', 3.2, 1, 'co', 1.9);
        eb(e.x, e.y, e.aimA + 0.5, 58, '#ff3b5c', 2.8, 1, 'co', 1.6);
        eb(e.x, e.y, e.aimA - 0.5, 58, '#ff3b5c', 2.8, 1, 'co', 1.6);
        e.aimOn = false; e.s = 0; e.tm = rnd(2.2, 3.0);
      }
    }
  } else if (a === 15) { // healer: mends wounded allies
    mvEntity(e, ux * spd * 0.35, uy * spd * 0.35, dt, d.fly);
    if (e.tm <= 0) {
      e.tm = 2.8;
      let healed = 0;
      for (const o of E) {
        if (o !== e && o.hp > 0 && o.mh > 0 && o.hp < o.mh && Math.hypot(o.x - e.x, o.y - e.y) < 70) {
          o.hp = Math.min(o.mh, o.hp + o.mh * 0.14); healed++;
          spawnParticles(o.x, o.y, 6, '#3ddc97', 10, 30);
        }
      }
      if (!healed) eb(e.x, e.y, base, 74, d.c, 2.6, 1, d.st || null);
      else { addFloat(e.x, e.y - 12, 'CURA', '#3ddc97'); spawnParticles(e.x, e.y, 8, '#3ddc97'); }
    }
  } else {
    mvEntity(e, ux * spd, uy * spd, dt, d.fly);
  }
}

/* ---------- Bosses ---------- */
mkBoss = function (floorNum) {
  const reg = regionOf(floorNum);
  const bIdx = reg.boss;
  const bd = BOSSES[bIdx];
  const loop = Math.floor((floorNum - 1) / TOTAL_FLOORS);
  const scale = (1 + loop * 0.9 + runNg * 0.4) * curModeDef().hp * (1 + Math.floor((floorNum - 1) / 3) * 0.05);
  const cx = (R.w * TS) / 2, cy = (R.h * TS) / 2 - 22;
  return {
    b: bIdx, x: cx, y: cy, hp: bd.h * scale, mh: bd.h * scale,
    s: 0, tm: 1.5, fl: 0, br: 0, ch2: 0, po: 0, mk: 0, stun: 0, bleed: 0,
    z: 0.9, r: 13, vx: 0, vy: 0, kx: 0, ky: 0, w: 0, flip: false,
    ph: 0, a: 'r', sa: 0, sc: 0, aimA: 0, aimOn: false, act: 0
  };
};

function bossPool(e) {
  const bd = BOSSES[e.b];
  let pool = (bd.p && bd.p[e.ph]) || ['r', 'f', 'c'];
  if (curModeDef().extraAtk >= 1 && e.ph >= 1) {
    const extra = ['w', 'x', 'p', 'h', 'rf', 'd'][(e.b + e.ph) % 6];
    if (!pool.includes(extra)) pool = pool.concat([extra]);
  }
  return pool;
}

function bossAttack(e, a, an, k) {
  const bd = BOSSES[e.b];
  const ph = e.ph;
  if (a === 'r') {
    const n = 10 + (e.b % 4) * 2 + ph * 3 + curModeDef().extraAtk * 2;
    for (let i = 0; i < n; i++) eb(e.x, e.y, i / n * 6.2832 + tm, 62 * k, bd.c, 2.5, 1, null);
  } else if (a === 'f') {
    const n = 5 + ph * 2 + curModeDef().extraAtk;
    for (let i = 0; i < n; i++) eb(e.x, e.y, an + (i - (n - 1) / 2) * 0.22, 90 * k, '#ff7a45', 2.5, 1, 'br');
  } else if (a === 's') {
    e.s = 2; e.sa = 2.0; e.sc = 0; e.tm = 0;
  } else if (a === 'c') {
    e.s = 3; e.tm = 0.8; e.vx = Math.cos(e.aimA) * 150 * k; e.vy = Math.sin(e.aimA) * 150 * k;
  } else if (a === 'sl') {
    for (let i = 0; i < 12; i++) eb(e.x, e.y, i * 0.5236 + tm * 0.5, 96 * k, '#ffd24a', 3, 1, 'bl');
  } else if (a === 'bm') {
    for (let i = -1; i <= 1; i++) eb(e.x, e.y, e.aimA + i * 0.15, 168 * k, '#e879f9', 3, 1, ph >= 2 ? 'co' : null);
  } else if (a === 'rf') {
    const n = 3 + ph + curModeDef().extraAtk;
    for (let i = 0; i < n; i++) {
      const rx = i === 0 ? P.x : clamp(P.x + ri(-68, 68), 24, R.w * 16 - 24);
      const ry = i === 0 ? P.y : clamp(P.y + ri(-58, 58), 24, R.h * 16 - 24);
      HAZ.push({ t: 'rift', x: rx, y: ry, r: 18, tm: 0.95, maxTm: 0.95 });
    }
  } else if (a === 'p') {
    for (let i = 0; i < 2 + ph; i++) {
      const hx = i === 0 ? P.x : clamp(P.x + ri(-70, 70), 24, R.w * 16 - 24);
      const hy = i === 0 ? P.y : clamp(P.y + ri(-60, 60), 24, R.h * 16 - 24);
      HAZ.push({ t: 'pool', x: hx, y: hy, r: 22, tm: 1.15, maxTm: 1.15, st: ph >= 2 ? 'co' : 'br' });
    }
  } else if (a === 'w') {
    const gap = ri(0, 9);
    const horiz = Math.random() < 0.5;
    const rw = R.w * 16 - 32, rh = R.h * 16 - 32;
    for (let i = 0; i < 10; i++) {
      if (i === gap) continue;
      if (horiz) {
        const x = 16 + rw * (i + 0.5) / 10; const fromTop = P.y < R.h * 8;
        eb(x, fromTop ? 20 : R.h * 16 - 20, fromTop ? Math.PI / 2 : -Math.PI / 2, 70 * k, bd.eye, 3, 1, null);
      } else {
        const y = 16 + rh * (i + 0.5) / 10; const fromLeft = P.x < R.w * 8;
        eb(fromLeft ? 20 : R.w * 16 - 20, y, fromLeft ? 0 : Math.PI, 70 * k, bd.eye, 3, 1, null);
      }
    }
  } else if (a === 'h') {
    const n = 3 + ph;
    for (let i = 0; i < n; i++) eb(e.x, e.y, an + (i - (n - 1) / 2) * 0.5, 62 * k, '#ff9f43', 3, 1, ph >= 1 ? 'co' : null, 1.7);
  } else if (a === 'x') {
    for (let i = 0; i < 8; i++) eb(e.x, e.y, i * 0.7854 + 0.3927 + (e.b % 2) * 0.2, 118 * k, bd.c, 3, 1, null);
  } else if (a === 'd') {
    if (E.length < 8) for (let i = 0; i < 2; i++) E.push(mkEnemy(pk(regionOf(F).enemies), clamp(e.x + (i ? 26 : -26), 24, R.w * 16 - 24), clamp(e.y + 10, 24, R.h * 16 - 24), true));
  } else if (a === 'm') {
    if (E.length < 7) for (let i = 0; i < 2; i++) E.push(mkEnemy(pk(regionOf(F).enemies), clamp(e.x + (i ? 22 : -22), 24, R.w * 16 - 24), e.y));
  }
}

updateBoss = function (e, dt, dx, dy, di, ux, uy) {
  const bd = BOSSES[e.b];
  const ph = e.hp > e.mh * 0.62 ? 0 : e.hp > e.mh * 0.28 ? 1 : 2;
  const k = 1 + (e.b % 4) * 0.05 + ph * 0.22 + curModeDef().extraAtk * 0.05 + runNg * 0.1;
  if (ph > e.ph) {
    e.ph = ph; e.s = 0; e.tm = 1.1; e.aimOn = false; e.act = 0;
    sh = 12; hitStop = 0.05;
    AudioEngine.playStinger('phase');
    spawnParticles(e.x, e.y, 32, '#fff', 30, 110);
    toast(`${bd.name} — Fase ${ph + 1}!`, 'legend');
    if (ph === 2) for (const o of E) if (o !== e && o.hp > 0 && o.mh) o.hp = Math.min(o.mh, o.hp + o.mh * 0.15);
  }
  const an = Math.atan2(dy, dx);
  if (e.s === 0) {
    const sp = (20 + (e.b % 3) * 5) * k;
    mvEntity(e, ux * sp, uy * sp, dt, e.b % 3 === 1);
    if (e.tm <= 0) {
      e.a = pk(bossPool(e));
      e.tm = 0.5;
      if (['bm', 'c', 'w', 'x'].includes(e.a)) { e.aimA = an; e.aimOn = true; }
    }
  } else if (e.s === 1) {
    e.w = 1;
    if (e.tm <= 0) {
      e.aimOn = false;
      const a = e.a;
      e.s = 0; e.tm = Math.max(0.55, 1.35 / k);
      bossAttack(e, a, an, k);
    }
  } else if (e.s === 2) {
    e.sa -= dt;
    if (e.tm <= 0) {
      e.tm = 0.075; e.sc += 0.52;
      eb(e.x, e.y, e.sc, 64 * k, bd.eye, 2.5, 1, null);
      eb(e.x, e.y, e.sc + Math.PI, 64 * k, bd.eye, 2.5, 1, null);
    }
    if (e.sa <= 0) { e.s = 0; e.tm = 1.1; }
  } else {
    const ox = e.x, oy = e.y;
    mvEntity(e, e.vx, e.vy, dt, e.b % 3 === 1);
    if (e.tm <= 0 || (e.x === ox && e.y === oy)) {
      e.s = 0; e.tm = 0.9; sh = Math.max(sh, 5);
      spawnParticles(e.x, e.y, 12, bd.c);
    }
  }
  if (!e.charmed && di < e.r + 5) hurtPlayer(1);
};

const _origKillEnemy = killEnemy;
killEnemy = function (e) {
  if (!e) return;
  const isBoss = e.b != null;
  const wasElite = e.elite;
  const mini = e.mini;
  const bx = e.b;
  _origKillEnemy(e);
  if (!P || !run) return;
  gainXP(isBoss ? 22 + F * 1.5 : 3 + F * 0.45 + (wasElite ? 4 : 0));
  P.qprog.kills = (P.qprog.kills || 0) + 1;
  if (wasElite) P.qprog.elites = (P.qprog.elites || 0) + 1;
  if (isBoss) { P.qprog.bosses = (P.qprog.bosses || 0) + 1; P.qprog['boss_' + bx] = 1; }
  if (gflag('vamp') && P.hp < P.mh && Math.random() < 0.18) { P.hp = Math.min(P.mh, P.hp + 1); addFloat(P.x, P.y - 10, '+1 VIDA', '#e0334c'); }
  if (wasElite) {
    P.mats.ferro += mini ? 2 : 1;
    if (Math.random() < 0.55) P.mats.cinza += 1;
    if (Math.random() < (mini ? 1 : 0.24 + F * 0.006)) giveGear(Equip.gen(F, null, mini ? 1.6 : 0.3));
    else if (mini) { R.pk.push({ x: e.x, y: e.y, k: 1 }); R.pk.push({ x: e.x + 6, y: e.y, k: 0 }); }
  }
  if (isBoss) {
    if (S.stats.bosses >= 24) unlockAch(24);
    const cnt = Object.keys(S.codexEnemies).length;
    if (cnt >= 30) unlockAch(18);
    S.stats.bosses = S.stats.bosses || 0;
  }
  saveState();
};
