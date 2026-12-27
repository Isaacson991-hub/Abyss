'use strict';
/* ============================================================================
   ENEMY AI & DIFFICULTY OVERHAUL
   - every one of the 60 enemies gets a combat role and a recognisable behaviour
   - pack coordination (flanking, ranged kiting, support wards, guard stance)
   - difficulty comes from mechanics: AI level, pattern bonuses, affixes, drops
   ============================================================================ */
const ENEMY_ROLE_INFO = {
  hunter:    { name: 'Caçador',    desc: 'Persegue e flanqueia o jogador em dupla.' },
  pressure:  { name: 'Pressão',    desc: 'Avança sem parar e fecha espaço.' },
  defensive: { name: 'Defensivo',  desc: 'Guarda a frente e reduz dano periodicamente.' },
  control:   { name: 'Controle',   desc: 'Fecha áreas com zonas telegrafadas.' },
  support:   { name: 'Suporte',    desc: 'Acelera e protege inimigos próximos.' },
  ranged:    { name: 'Longo alcance', desc: 'Mantém distância e recua quando encurtam.' },
  special:   { name: 'Especial',   desc: 'Comportamento imprevisível e explosivo.' }
};
const ENEMY_ROLES = [];

(function installEnemyAI() {
  if (typeof ENEMIES === 'undefined' || typeof updateEnemy === 'undefined') return;

  /* ---------- 1. Assign a role to every enemy ---------- */
  const roleByA = {
    0:'hunter', 1:'ranged', 2:'pressure', 3:'hunter', 4:'control', 5:'pressure', 6:'pressure',
    7:'defensive', 8:'support', 9:'special', 10:'ranged', 11:'hunter', 12:'control', 13:'special',
    14:'ranged', 15:'support'
  };
  ENEMIES.forEach((d, i) => {
    let role = roleByA[d.a] || 'hunter';
    if (d.k === 'shielder') role = 'defensive';
    else if (d.k === 'summoner') role = 'support';
    else if (d.k === 'sniper' || d.k === 'eye') role = 'ranged';
    else if (d.k === 'weaver' || d.k === 'slime') role = d.k === 'slime' ? 'pressure' : 'control';
    else if (d.k === 'bomber') role = 'special';
    d.role = role;
    ENEMY_ROLES[i] = role;
  });
  const roleOf = e => (e ? (e.role || (ENEMIES[e.t] || {}).role || 'hunter') : 'hunter');

  /* ---------- 2. Difficulty: mechanics first, numbers second ---------- */
  const DIFF_TUNE = {
    normal:    { ai: 2, patternBonus: 1, healDrop: 0.78, pack: 15, affix: 0.00, extraSpawnAt: 4 },
    hard:      { ai: 3, patternBonus: 2, healDrop: 0.62, pack: 25, affix: 0.08, extraSpawnAt: 3 },
    nightmare: { ai: 4, patternBonus: 3, healDrop: 0.50, pack: 40, affix: 0.25, extraSpawnAt: 2 },
    abyss:     { ai: 5, patternBonus: 4, healDrop: 0.40, pack: 60, affix: 0.42, extraSpawnAt: 1 }
  };
  for (const id in DIFF_TUNE) {
    if (MODES[id]) {
      Object.assign(MODES[id], DIFF_TUNE[id]);
      MODES[id].mechanics = id === 'normal'
        ? 'IA tática desde o início: flanqueio, suporte e controle de área. Cura rara.'
        : id === 'hard' ? 'Padrões extras, afixos raros e suporte inimigo mais agressivo.'
        : id === 'nightmare' ? 'Afixos frequentes, padrões adicionais em todas as fases e pressão constante.'
        : 'Afixos em quase todos os inimigos, padrões extra em chefes e encontros com coordenadas extremas.';
    }
  }
  const modeTune = () => {
    const md = (typeof curModeDef === 'function') ? curModeDef() : (MODES[S.lastMode] || MODES.normal);
    return DIFF_TUNE[md.id] || DIFF_TUNE.normal;
  };

  /* ---------- 3. Faster packs & haste ---------- */
  const prevMv = mvEntity;
  mvEntity = function (e, vx, vy, dt, fly) {
    if (e && e.b == null) {
      if (e.packHaste > 0) { vx *= 1.07; vy *= 1.07; }
      if (e.affix === 'swift') { vx *= 1.2; vy *= 1.2; }
    }
    return prevMv(e, vx, vy, dt, fly);
  };

  /* ---------- 4. Spawn with affixes & role state ---------- */
  const prevMk = mkEnemy;
  mkEnemy = function (type, x, y, forceElite) {
    const e = prevMk(type, x, y, forceElite);
    if (!e) return e;
    e.role = (ENEMIES[type] || {}).role || 'hunter';
    e._flankDir = (e.role === 'hunter') ? ((Math.random() < 0.5 ? -1 : 1)) : 0;
    e._supT = rnd(1.5, 3); e._guardT = 0; e._zonesT = rnd(3, 5); e._affixDecided = 0;
    const md = (typeof curModeDef === 'function') ? curModeDef().id : 'normal';
    const tune = DIFF_TUNE[md] || DIFF_TUNE.normal;
    if (md !== 'normal' && F >= 4 && Math.random() < tune.affix) {
      const pick = pk(['volatile', 'swift', 'shielded']);
      e.affix = pick;
      if (pick === 'shielded') { e.affixShield = 3; }
      if (pick === 'swift') { e.s = 0; }
      e._affixDecided = 1;
    }
    return e;
  };

  /* ---------- 5. Behavioural layer on top of each enemy update ---------- */
  const prevUpdate = updateEnemy;
  updateEnemy = function (e, dt) {
    if (!e || e.b != null || e.z > 0 || e.stun > 0 || e.stunT > 0 || e.rootT > 0 || e.charmed > 0) return prevUpdate(e, dt);
    const beforeX = e.x, beforeY = e.y;
    prevUpdate(e, dt);
    if (!run || !P || !e || e.hp <= 0 || !R) return;
    try {
      const role = roleOf(e);
      const dx = P.x - e.x, dy = P.y - e.y, di = Math.hypot(dx, dy) || 1, ux = dx / di, uy = dy / di;
      const d = ENEMIES[e.t] || {};
      const spd = (d.s || 20) * (1 + 0.08 * (F - 1)) * (e.elite ? e.elite.spdMul : 1);
      const tune = modeTune();
      const ai = tune.ai + (e.elite ? 1 : 0);
      const allies = E.filter(o => o && o.b == null && o !== e);
      e.packHaste = allies.length >= 1 ? 1 : 0;

      // Decay temporary states
      if (e.hasteT > 0) e.hasteT -= dt;
      if (e.wardT > 0) e.wardT -= dt;
      if (e._guardT > 0) e._guardT -= dt;
      if (e._zonesT > 0) e._zonesT -= dt;

      // HUNTERS + PRESSURE: pack flanking. Second hunter approaches from the opposite side.
      if ((role === 'hunter' || role === 'pressure') && e.s === 0 && di > 26 && ai >= 2) {
        const side = e._flankDir || 1;
        let flank = 0;
        if (role === 'hunter' && allies.some(o => Math.hypot(o.x - P.x, o.y - P.y) < 70)) flank = 0.55;
        if (e.elite && role === 'pressure') flank = 0.25;
        if (flank > 0) {
          const tx = -uy * side, ty = ux * side;
          mvEntity(e, tx * spd * flank, ty * spd * flank, dt, d.fly);
        }
      }

      // RANGED + CONTROL: kite backwards when the player closes the gap.
      if ((role === 'ranged' || role === 'control' || role === 'support') && e.s === 0) {
        const keep = role === 'support' ? 105 : 76;
        if (di < keep) mvEntity(e, -ux * spd * 0.65, -uy * spd * 0.65, dt, false);
        if (e.elite && ai >= 3 && di < keep + 20) {
          // sidestep while retreating
          mvEntity(e, -uy * spd * 0.35 * (e._flankDir || 1), ux * spd * 0.35 * (e._flankDir || 1), dt, false);
        }
      }

      // DEFENSIVE: raise guard periodically (damage reduced 25% while guardT > 0)
      if (role === 'defensive') {
        e._guardCd = (e._guardCd == null ? rnd(1.2, 2.2) : e._guardCd) - dt;
        if (e._guardCd <= 0 && e._guardT <= 0) {
          e._guardT = 1.4; e._guardCd = 4.2 - Math.min(1.4, ai * 0.2);
          if (typeof spawnParticles === 'function') spawnParticles(e.x, e.y, 6, '#94a3b8', 14, 40, 0.2, 0.4);
        }
      }

      // SUPPORT: aura that hastens and wards nearby allies.
      if (role === 'support') {
        e._supT -= dt;
        if (e._supT <= 0) {
          e._supT = Math.max(1.4, 2.8 - ai * 0.2);
          let boosted = 0;
          for (const o of allies) {
            if (Math.hypot(o.x - e.x, o.y - e.y) < 96) { o.hasteT = 0.8; o.wardT = 0.8; boosted++; }
          }
          if (boosted && S.cfg.gfx > 0) {
            for (let i = 0; i < 10; i++) {
              const a = i * 0.628 + tm;
              spawnParticles(e.x + Math.cos(a) * 30, e.y + Math.sin(a) * 30, 1, '#7fd1e8', 6, 18, 0.2, 0.45);
            }
          }
        }
      }

      // CONTROL: closes areas with a telegraphed hazard at the player's position.
      if (role === 'control' && e._zonesT <= 0 && e.s === 0) {
        e._zonesT = Math.max(3.4, 6.2 - ai * 0.5);
        const chance = ai >= 4 ? 0.85 : ai >= 3 ? 0.55 : 0.32;
        if (Math.random() < chance) {
          const hx = clamp(P.x + ri(-8, 8), 28, R.w * TS - 28), hy = clamp(P.y + ri(-8, 8), 28, R.h * TS - 28);
          HAZ.push({ t: 'rift', x: hx, y: hy, r: 17, tm: 0.95, maxTm: 0.95, kit: 'web', col: '#a855f7' });
        }
      }

      // Recover from being pushed off walkable floor (except flying)
      if (!d.fly && typeof T === 'function' && typeof TS !== 'undefined') {
        const tile = T(Math.floor(e.x / TS), Math.floor(e.y / TS));
        if (tile === 5 || tile === 1 || e.x < 8 || e.y < 8) { e.x = beforeX; e.y = beforeY; }
      }
    } catch (_) {}
  };

  /* ---------- 6. Wards, guards & volatile affix ---------- */
  const prevDmg = damageEnemy;
  damageEnemy = function (e, rawDmg, isCrit, hitAngle, el) {
    if (e && e.b == null) {
      let mul = 1;
      if (e.wardT > 0) mul *= 0.85;
      if (e._guardT > 0) mul *= 0.75;
      if (e.affix === 'shielded' && e.affixShield > 0) {
        mul *= 0.7;
        if (!isCrit && hitAngle != null && Math.random() < 0.5) {
          e.affixShield--;
          if (e.affixShield <= 0) { e.affixShield = 0; if (typeof addFloat === 'function') addFloat(e.x, e.y - 12, 'ESCUDO ROTO', '#f1c40f'); }
        }
      }
      if (mul !== 1) rawDmg *= mul;
    }
    return prevDmg(e, rawDmg, isCrit, hitAngle, el);
  };

  const prevKill = killEnemy;
  killEnemy = function (e) {
    const volatile = e && e.b == null && e.affix === 'volatile';
    const vx = e ? e.x : 0, vy = e ? e.y : 0;
    prevKill(e);
    if (!volatile || !run || !P) return;
    try {
      if (typeof spawnParticles === 'function') spawnParticles(vx, vy, 22, '#ff7a45', 36, 100, 0.25, 0.6, 3);
      try { AudioEngine.sfx('explosion'); } catch (_) {}
      if (Math.hypot(P.x - vx, P.y - vy) < 32) hurtPlayer(1);
      for (const o of [...E]) if (o && o.b == null && Math.hypot(o.x - vx, o.y - vy) < 34) prevDmg(o, 4, false);
    } catch (_) {}
  };

  /* ---------- 7. Enemy drops: fewer heals on higher difficulty, extra pressure on normal ---------- */
  const prevSpawn = (typeof spawnWave === 'function') ? spawnWave : null;
  if (prevSpawn) {
    spawnWave = function (r, tough = false) {
      prevSpawn(r, tough);
      try {
        const tune = modeTune();
        const md = (typeof curModeDef === 'function') ? curModeDef().id : 'normal';
        const wantExtra = F >= tune.extraSpawnAt && !tough && E.length < 8 ? 1 : 0;
        const extra = wantExtra + (md === 'abyss' && F >= 6 ? 1 : 0);
        for (let n = 0; n < extra; n++) {
          let x, y, tries = 0;
          do { x = ri(2, r.w - 3) * TS + 8; y = ri(2, r.h - 3) * TS + 8; tries++; }
          while (tries < 40 && (r.g[Math.floor(y / TS) * r.w + Math.floor(x / TS)] !== 0 || Math.hypot(x - P.x, y - P.y) < 80));
          const pool = ((typeof regionOf === 'function' ? regionOf(F).enemies : [0]) || [0]);
          const ee = mkEnemy(pk(pool), x, y, false);
          if (ee) E.push(ee);
        }
      } catch (_) {}
    };
  }

  window.ENEMY_ROLES = ENEMY_ROLES;
  window.ENEMY_ROLE_INFO = ENEMY_ROLE_INFO;
  window.DIFF_TUNE = DIFF_TUNE;
  window.EnemyAI = {
    roleOf,
    roleInfo: ENEMY_ROLE_INFO,
    roles: ENEMY_ROLES,
    difficulty: DIFF_TUNE
  };
})();
