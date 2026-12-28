'use strict';
/* ============================================================================
   ADAPTIVE DIFFICULTY, ARTIFACT LIMITS & GLOBAL REBALANCE
   - hard, centrally configurable build limits (artifacts, relics, synergies,
     same-category artifacts) with replacement choice and real effect removal
   - build power index based on real effect potency, rarity, synergies, gear
     and runtime offence/defence
   - AdaptiveBossDifficulty: bounded, gradual boss adaptation for all 24 bosses
   - smarter group enemy AI, resource pressure and special rewards
   ============================================================================ */

const ABYSS_LIMITS = {
  maxArtifacts: 6,      // artefactos (ITEMS) carregados/equipados numa run
  maxRelics: 8,         // relíquias carregadas numa run
  maxSynergies: 4,      // sinergias simultâneas (itens, relíquias e pares secretos)
  maxPerCategory: 2,    // máximo de artefactos da mesma família
  arCap: 8,             // teto de armadura/escudos
  mhCap: 80             // teto de vida máxima
};

/* ---------- shared helpers ---------- */
const _adpClamp = (v, a, b) => Math.max(a, Math.min(b, v));
const _adpSafeToast = (msg, kind) => { try { if (typeof toast === 'function') toast(msg, kind || ''); } catch (_) {} };
const _adpTier = rar => ({ comum: 1, common: 1, incomum: 1.15, raro: 2, rare: 2, epico: 3.2, epic: 3.2, legend: 4.5, mitico: 5.2, abissal: 6, secret: 5.5 }[rar] || 2);

/* ============================================================================
   1. BUILD POWER INDEX — real potency, not just item count
   ============================================================================ */
const BuildPower = (() => {
  const probe = () => ({
    dm: 6, mh: 8, hp: 8, ra: 0.9, sp: 62, lf: 0.85, ss: 155, pc: 0, hm: 0, mu: 0, vm: 0,
    cr: 0.05, bn: 0, bu: 0, ch2: 0, po: 0, mk: 0, fl: 0, aoe: 0, sm: 1, mag: 0, lk: 0, lt: 1,
    dbl: 0, rev: 0, dsh: 0, stunDash: 0, slowB: 0, maxAmmo: 12, reloadDur: 1.5, dcd: 1.15,
    ar: 0, arRegen: 0, crownRegen: 0, ac: -1, ch: 0, mapAll: 0, _relicAnything: 0
  });
  const cache = new Map();
  function potencyOf(kind, id) {
    const key = kind + ':' + id;
    if (cache.has(key)) return cache.get(key);
    const base = probe();
    let gain = 0, off = 0, def = 0, util = 0;
    try {
      if (kind === 'item') {
        if (typeof ITEMS !== 'undefined' && ITEMS[id] && ITEMS[id].fn) ITEMS[id].fn(base);
        if (typeof ITEM_SOUL_AFFINITY !== 'undefined' && P) {
          const aff = ITEM_SOUL_AFFINITY.find(a => a.soul === (P.soulId | 0) && a.item === id);
          if (aff) { try { aff.apply(base); } catch (_) {} }
        }
      } else if (typeof RELICS !== 'undefined' && RELICS[id] && RELICS[id].apply) {
        RELICS[id].apply(base);
      }
      const b = probe();
      off += (base.dm - b.dm) * 1.0;
      off += (1 / Math.max(0.09, base.ra) - 1 / b.ra) * 3.2;
      off += (base.sp - b.sp) * 0.05;
      off += (base.pc - b.pc) * 1.1;
      off += (base.hm - b.hm) * 1.4;
      off += (base.mu - b.mu) * 2.4;
      off += (base.cr - b.cr) * 16;
      off += (base.lf - b.lf) * 3;
      off += (base.ss - b.ss) * 0.012;
      off += (base.bn - b.bn) * 0.4;
      off += (base.dbl - b.dbl) * 8;
      off += (base.aoe - b.aoe) * 0.12;
      off += (base.bu ? 1.3 : 0) + (base.ch2 ? 1.1 : 0) + (base.po ? 1.1 : 0) + (base.mk ? 1.3 : 0) + (base.fl ? 0.9 : 0);
      off += (base.dsh ? 1.5 : 0) + (base.stunDash ? 1.2 : 0) + (base.rev ? 1.8 : 0) + (base.slowB ? 1.1 : 0);
      off += (base.ac >= 0 ? 1.4 : 0) + (base.ch - b.ch) * 0.18;
      def += (base.mh - b.mh) * 1.5;
      def += (base.ar - b.ar) * 1.9;
      def += (base.vm - b.vm) * 14;
      def += (base.arRegen - b.arRegen) * 1.2 + (base.crownRegen - b.crownRegen) * 1.4;
      def += (base.mapAll - b.mapAll) * 0.3;
      util += (base.sm - b.sm) * 1.6;
      util += (base.lk - b.lk) * 5 + (base.lt - b.lt) * 1.2 + (base.mag - b.mag) * 0.015;
      util += (1 / Math.max(0.2, base.reloadDur) - 1 / b.reloadDur) * 2 + (base.dcd ? (b.dcd / Math.max(0.1, base.dcd) - 1) * 2 : 0);
      util += (base.maxAmmo - b.maxAmmo) * 0.25;
      // multiplicative power changes (e.g. damage x1.55, cadence x1.4) already counted through probe
      for (const k of ['_relicFome', '_relicMaldicaoFome', '_relicGanancia', '_relicSacrificioFinal', '_relicIra', '_relicSombras', '_relicFoco']) {
        if (base[k]) util += 1.2;
      }
      gain = Math.max(0, off) * 1.15 + Math.max(0, def) * 0.9 + Math.max(0, util) * 0.6;
    } catch (_) { gain = 0; }
    const out = { gain: Math.round(gain * 100) / 100, off: Math.max(0, off), def: Math.max(0, def), util: Math.max(0, util) };
    cache.set(key, out);
    return out;
  }
  const itemWeight = id => {
    const p = potencyOf('item', id);
    const rar = (typeof AART !== 'undefined' && AART.meta('item', id) && AART.meta('item', id).rarity) || (ITEMS[id] && ITEMS[id].rarity) || 'common';
    return _adpTier(rar) * (1 + p.gain / 6);
  };
  const relicWeight = id => {
    const p = potencyOf('relic', id);
    const rar = (typeof AART !== 'undefined' && AART.meta('relic', id) && AART.meta('relic', id).rarity) || 'rare';
    return _adpTier(rar) * (1 + p.gain / 6);
  };
  function expectedPower(floor) {
    return Math.round(_adpClamp(9 + Math.max(1, floor || 1) * 2.55, 9, 72) * 10) / 10;
  }
  function forPlayer(p) {
    if (!p) return { power: 0, offense: 0, defense: 0, utility: 0, artifacts: 0, relics: 0, synergies: 0, gear: 0 };
    let artScore = 0, relScore = 0, gearScore = 0;
    const inv = p.inv || [], relics = p.relics || [];
    for (const id of inv) artScore += itemWeight(id);
    for (const id of relics) relScore += relicWeight(id);
    if (Array.isArray(p.gear) && p.equipped) {
      for (const sk in p.equipped) {
        const id = p.equipped[sk];
        const g = id != null ? p.gear.find(o => o.id === id) : null;
        if (g) gearScore += _adpTier(g.rarity) * (1 + 0.15 * (g.up || 0)) * 0.55;
      }
    }
    let synCount = 0;
    try { synCount = (p._activeSyn && typeof p._activeSyn === 'object') ? Object.keys(p._activeSyn).length : (p.syns ? p.syns.length : 0); } catch (_) {}
    synCount = _adpClamp(synCount, 0, ABYSS_LIMITS.maxSynergies);
    let dps = 8, mh = p.mh || 1, ar = p.ar || 0, vm = p.vm || 0, dodge = p._dodgeBonus || 0;
    try { dps = (typeof calcPlayerDamage === 'function' ? calcPlayerDamage() : 8) * (1 / (typeof calcFireRate === 'function' ? calcFireRate() : 0.9)); } catch (_) {}
    const off = _adpClamp(Math.log2(1 + Math.max(0, dps) / 4) * 7, 0, 30);
    const def = _adpClamp(mh * 1.0 + ar * 1.6 + vm * 12 + dodge * 10 + (p._relicUltimoSuspiro ? 5 : 0) + (p._relicEscudoSala ? 2.5 : 0), 0, 28);
    const raw = 5 + artScore * 1.05 + relScore * 0.95 + synCount * 2.4 + gearScore + off * 0.55 + def * 0.5;
    const power = Math.round(_adpClamp(raw, 0, 100) * 10) / 10;
    return {
      power,
      expected: expectedPower(typeof F !== 'undefined' ? F : 1),
      offense: Math.round(_adpClamp(artScore * 0.6 + off + (p.pc || 0) * 0.5 + (p.cr || 0) * 12, 0, 100) * 10) / 10,
      defense: Math.round(_adpClamp(def + (p.mh || 1) * 0.3, 0, 100) * 10) / 10,
      utility: Math.round(_adpClamp(gearScore * 0.5 + (p.sm || 1) * 2 + synCount, 0, 100) * 10) / 10,
      artifacts: Math.round(artScore * 10) / 10, relics: Math.round(relScore * 10) / 10,
      synergies: synCount, gear: Math.round(gearScore * 10) / 10
    };
  }
  function tierName(power) {
    if (power < 25) return 'Frágil';
    if (power < 42) return 'Em formação';
    if (power < 60) return 'Forte';
    if (power < 78) return 'Muito forte';
    return 'Avassalador';
  }
  return { potencyOf, itemWeight, relicWeight, expectedPower, forPlayer, tierName };
})();

/* ============================================================================
   2. ADAPTIVE BOSS DIFFICULTY — bounded and gradual
   ============================================================================ */
const ADAPTIVE_BOSS_CFG = {
  hpMin: 0.9, hpMax: 1.45,
  resistMin: 0, resistMax: 0.22,
  speedMin: 0.95, speedMax: 1.25,
  intervalMin: 0.75, intervalMax: 1.08,
  sunderMax: 0.45,
  comboChanceMax: 0.6,
  telegraphFloor: 0.5,
  windowHalfLife: 8
};
const ADAPTIVE_MODE_BASE = {
  normal:    { hp: 0.05, resist: 0.02, spd: 0.02, tempo: 0.03, complexity: 0.14, combo: 0.05, recover: 0.92 },
  hard:      { hp: 0.09, resist: 0.05, spd: 0.05, tempo: 0.07, complexity: 0.28, combo: 0.14, recover: 0.84 },
  nightmare: { hp: 0.13, resist: 0.08, spd: 0.08, tempo: 0.11, complexity: 0.44, combo: 0.23, recover: 0.76 },
  abyss:     { hp: 0.17, resist: 0.11, spd: 0.11, tempo: 0.15, complexity: 0.60, combo: 0.32, recover: 0.68 }
};
const AdaptiveBossDifficulty = (() => {
  const cfg = ADAPTIVE_BOSS_CFG;
  function perfOf(p) {
    const st = (p && p._adpStats) || { dmgAcc: 0, hitAcc: 0 };
    const exp = BuildPower.expectedPower(typeof F !== 'undefined' ? F : 1);
    const expDps = 5 + exp * 0.28;
    const dmgScore = _adpClamp(st.dmgAcc / Math.max(8, expDps * 7) - 1, -1, 1.4);
    const hitScore = _adpClamp(st.hitAcc, 0, 3);
    return _adpClamp(dmgScore * 0.75 + (1 - Math.min(1, hitScore / 3)) * 0.35 - 0.2, -1, 1.4);
  }
  function evaluate(e) {
    const p = (typeof P !== 'undefined') ? P : null;
    const md = (typeof curModeDef === 'function') ? curModeDef() : { id: runMode || 'normal', hp: 1, patternBonus: 1 };
    const id = ADAPTIVE_MODE_BASE[md.id] ? md.id : 'normal';
    const base = ADAPTIVE_MODE_BASE[id];
    const power = p ? BuildPower.forPlayer(p) : { power: 0, defense: 0, offense: 0, expected: 10 };
    const over = _adpClamp((power.power - power.expected) / 45, -0.4, 1);
    const perf = p ? perfOf(p) : 0;
    const ph = (e && e.ph) || 0;
    const hpMul = _adpClamp(1 + base.hp + 0.27 * over + 0.10 * perf, cfg.hpMin, cfg.hpMax);
    const resist = _adpClamp(base.resist + 0.10 * Math.max(0, over) + 0.04 * Math.max(0, perf), cfg.resistMin, cfg.resistMax);
    const spdMul = _adpClamp(1 + base.spd + 0.11 * over + 0.05 * perf, cfg.speedMin, cfg.speedMax);
    const intervalMul = _adpClamp(1 - base.tempo - 0.11 * over - 0.06 * perf - (perf > 0.6 ? 0.03 : 0), cfg.intervalMin, cfg.intervalMax);
    const complexity = _adpClamp(base.complexity + 0.24 * Math.max(0, over) + 0.12 * Math.max(0, perf), 0, 1);
    const comboChance = _adpClamp(base.combo + 0.22 * Math.max(0, over) + 0.12 * Math.max(0, perf) + (e && e.style === 'adaptive' ? 0.05 : 0), 0.02, cfg.comboChanceMax);
    const sunder = _adpClamp(0.10 + base.resist * 1.2 + 0.20 * _adpClamp((power.defense - 35) / 60, 0, 1), 0, cfg.sunderMax);
    const recover = base.recover;
    return {
      power: power.power, expected: power.expected, over, perf: Math.round(perf * 100) / 100,
      mode: id, hpMul: Math.round(hpMul * 1000) / 1000, resist: Math.round(resist * 1000) / 1000,
      spdMul: Math.round(spdMul * 1000) / 1000, intervalMul: Math.round(intervalMul * 1000) / 1000,
      complexity: Math.round(complexity * 1000) / 1000, comboChance: Math.round(comboChance * 1000) / 1000,
      sunder: Math.round(sunder * 1000) / 1000, recover
    };
  }
  function describe(profile) {
    const p = profile || (typeof P !== 'undefined' && P && P._lastBossAdp ? P._lastBossAdp : evaluate(null));
    const hpPct = Math.round((p.hpMul - 1) * 100);
    const spdPct = Math.round((p.spdMul - 1) * 100);
    const intPct = Math.round((p.intervalMul - 1) * 100);
    return {
      hpPct, resistPct: Math.round(p.resist * 100), spdPct, intervalPct: intPct,
      comboPct: Math.round(p.comboChance * 100), complexityPct: Math.round(p.complexity * 100),
      sunderPct: Math.round(p.sunder * 100),
      text: `Adaptação: vida ${hpPct >= 0 ? '+' : ''}${hpPct}% · resistência ${Math.round(p.resist * 100)}% · ritmo ${spdPct >= 0 ? '+' : ''}${spdPct}% · intervalos ${intPct}% · combos ${Math.round(p.comboChance * 100)}%`
    };
  }
  return { cfg, evaluate, describe };
})();

/* ============================================================================
   3. ARTIFACT LIMITS — journal, real removal of effects, replacement, synergies
   ============================================================================ */
const ArtifactLimits = (() => {
  const limits = ABYSS_LIMITS;
  const SKIP = new Set([
    'x', 'y', 'sx', 'sy', 'dx', 'dy', 'aimX', 'aimY', 'dc', 'dt', 'iv', 'cd', 'co', 'vx', 'vy',
    'timeSlowT', 'repeatPen', 'lastActT', '_dotAcc', '_stepT', '_lastPat', '_sweepSide', '_sweepGap',
    '_vtx', '_vty', '_vDir', '_tx', '_ty', '_adpInit', '_adpInGive', '_adpWTok', '_adpInCombo',
    '_adpLastS', '_adpLastPh', '_adpComboShot', '_adpStats', '_adp', '_lastBossAdp', '_artSynFlags',
    '_artTransforms', '_artTfAcc', '_itemReactSeen', '_soulRelicSeen', '_activeSyn', '_fxJournal', '_bonds',
    '_reviveJust', '_stillT', '_shieldSala', '_shieldFloor', '_miraRoom', '_moveHist', '_predictability',
    'mhBase', 'spBase', 'crBase', 'ltBase', 'lkBase', 'mhBonus', 'spBonus', 'crBonus', 'ltBonus', 'lkBonus',
    'gearAr', 'apow', 'soulId', 'corr', 'challengeState'
  ]);
  let pending = null;

  function snapshot(p) {
    const o = {};
    for (const k of Object.keys(p)) {
      if (SKIP.has(k)) continue;
      const v = p[k];
      if (typeof v === 'number' || typeof v === 'boolean' || typeof v === 'string') o[k] = v;
    }
    return o;
  }
  function classify(fn, before, field, afterVal) {
    const v = before[field];
    if (typeof v !== 'number' || typeof afterVal !== 'number' || !isFinite(v) || !isFinite(afterVal)) {
      return { type: 'set', prev: v, value: afterVal };
    }
    const eps = Math.max(1e-4, Math.abs(v) * 0.002);
    const a = Object.assign({}, before); a[field] = v - eps;
    const b = Object.assign({}, before); b[field] = v + eps;
    try { fn(a); fn(b); } catch (_) { return { type: 'add', delta: afterVal - v }; }
    const fa = a[field], fb = b[field];
    if (typeof fa !== 'number' || typeof fb !== 'number' || !isFinite(fa) || !isFinite(fb)) return { type: 'add', delta: afterVal - v };
    if (Math.abs(fa - fb) < 1e-7) return { type: 'set', prev: v, value: afterVal };
    const da = fa - (v - eps), db = fb - (v + eps);
    if (Math.abs(da - db) < 1e-3) {
      const delta = (da + db) / 2;
      if (Math.abs(delta - (afterVal - v)) > 0.06) return { type: 'add', delta: afterVal - v };
      return { type: 'add', delta };
    }
    const ra = (v - eps) !== 0 ? fa / (v - eps) : NaN;
    const rb = (v + eps) !== 0 ? fb / (v + eps) : NaN;
    if (isFinite(ra) && isFinite(rb) && Math.abs(ra - rb) < Math.max(1e-4, Math.abs(ra) * 1e-3) && Math.abs(afterVal - v * ra) < Math.max(0.06, Math.abs(afterVal) * 0.012)) {
      return { type: 'mul', ratio: ra };
    }
    return { type: 'add', delta: afterVal - v };
  }
  function diffFields(fn, before, after) {
    const fields = {};
    const keys = new Set([...Object.keys(before), ...Object.keys(after)]);
    for (const k of keys) {
      if (SKIP.has(k)) continue;
      const a = before[k], b = after[k];
      if (a === b) continue;
      if (typeof a === 'number' && typeof b === 'number' && Math.abs(a - b) < 1e-9) continue;
      // no field present before -> setter
      if (a === undefined) { fields[k] = { type: 'set', prev: undefined, value: b }; continue; }
      if (b === undefined) { fields[k] = { type: 'set', prev: a, value: undefined }; continue; }
      fields[k] = classify(fn, before, k, b);
    }
    return fields;
  }

  /* ---------- effect functions (used only on clones for classification) ---------- */
  function itemFn(id) {
    const sid = (P && P.soulId) | 0;
    return function (p) {
      try { if (ITEMS[id] && ITEMS[id].fn) ITEMS[id].fn(p); } catch (_) {}
      try {
        if (typeof ITEM_SOUL_AFFINITY !== 'undefined') {
          const aff = ITEM_SOUL_AFFINITY.find(a => a.soul === sid && a.item === id);
          if (aff) aff.apply(p);
        }
      } catch (_) {}
    };
  }
  function relicFn(id, owned) {
    const sid = (P && P.soulId) | 0;
    const set = owned || new Set((P && P.relics) || []);
    return function (p) {
      try { if (typeof RELICS !== 'undefined' && RELICS[id] && RELICS[id].apply) RELICS[id].apply(p); } catch (_) {}
      try {
        if (typeof CURSED_RELIC_IDS !== 'undefined' && CURSED_RELIC_IDS.includes(id) && typeof CURSED_SOUL_HANDLING !== 'undefined') {
          const h = CURSED_SOUL_HANDLING[sid] || CURSED_SOUL_HANDLING[0];
          if (h && h.apply) h.apply(p);
        }
      } catch (_) {}
      try {
        if (typeof SOUL_RELIC_BONDS !== 'undefined') for (const b of SOUL_RELIC_BONDS) {
          if (b.soul !== sid) continue;
          if (b.relics.every(r => set.has(r)) && b.apply) b.apply(p);
        }
      } catch (_) {}
      try {
        if (typeof HIDDEN_COMBOS !== 'undefined') for (const c of HIDDEN_COMBOS) {
          if (c.soul !== sid) continue;
          if (c.relics.every(r => set.has(r))) { if (c.apply) c.apply(p); p._transform = c.name; }
        }
      } catch (_) {}
    };
  }
  function synFn(c) {
    return function (p) { try { if (c.apply) c.apply(p); } catch (_) {} };
  }

  /* ---------- journal ---------- */
  function initFor(p) {
    if (!p || p._adpInit) return;
    p._adpInit = 1;
    if (!Array.isArray(p._fxJournal)) p._fxJournal = [];
    if (!p._activeSyn || typeof p._activeSyn !== 'object') p._activeSyn = {};
    if (!p._adpStats || typeof p._adpStats !== 'object') p._adpStats = { dmgAcc: 0, hitAcc: 0 };
    blockCombos(p);
  }
  function blockCombos(p) {
    if (!p) return;
    if (!p._artSynFlags || typeof p._artSynFlags !== 'object') p._artSynFlags = {};
    if (!p._artTransforms || typeof p._artTransforms !== 'object') p._artTransforms = {};
    try { for (const s of ARTIFACT_PAIR_SYNERGIES) p._artSynFlags[s.id] = 1; } catch (_) {}
    try { for (const c of ARTIFACT_SECRET_COMBOS) if (!p._artTransforms[c.id]) p._artTransforms[c.id] = 1; } catch (_) {}
  }
  function pushJournal(key, fields) {
    if (!P) return;
    if (!Array.isArray(P._fxJournal)) P._fxJournal = [];
    P._fxJournal.push({ key, fields: fields || {} });
  }
  function findJournal(key) {
    if (!P || !Array.isArray(P._fxJournal)) return -1;
    for (let i = P._fxJournal.length - 1; i >= 0; i--) if (P._fxJournal[i].key === key) return i;
    return -1;
  }
  function ensureJournal(kind, id) {
    const key = kind + ':' + id;
    if (findJournal(key) >= 0) return;
    if (!P) return;
    const before = snapshot(P);
    const fn = kind === 'item' ? itemFn(id) : relicFn(id);
    const afterClone = Object.assign({}, before);
    try { fn(afterClone); } catch (_) {}
    const fields = diffFields(fn, before, afterClone);
    pushJournal(key, fields);
  }
  function undoFields(fields) {
    if (!P || !fields) return;
    for (const k in fields) {
      if (SKIP.has(k)) continue;
      const t = fields[k];
      const cur = P[k];
      if (t.type === 'mul') {
        if (t.ratio && isFinite(t.ratio) && t.ratio !== 0 && typeof cur === 'number') P[k] = cur / t.ratio;
      } else if (t.type === 'add') {
        if (typeof cur === 'number' && isFinite(t.delta)) P[k] = cur - t.delta;
      } else if (t.type === 'set') {
        if (cur === t.value || (typeof cur === 'number' && typeof t.value === 'number' && Math.abs(cur - t.value) < 1e-9)) P[k] = t.prev;
      }
    }
  }
  function undoKey(key) {
    const i = findJournal(key);
    if (i < 0) return false;
    const entry = P._fxJournal[i];
    P._fxJournal.splice(i, 1);
    undoFields(entry.fields);
    return true;
  }
  function applyTracked(key, fn) {
    if (!P) return;
    initFor(P);
    const before = snapshot(P);
    try { fn(P); } catch (e) { try { console.error('artifact apply', e); } catch (_) {} }
    const after = snapshot(P);
    const fields = diffFields(fn, before, after);
    pushJournal(key, fields);
  }
  function cleanupState() {
    if (!P) return;
    if (P.mh < 1) P.mh = 1;
    if (P.hp > P.mh) P.hp = P.mh;
    if (P.hp < 1) P.hp = 1;
    if (typeof P.ar === 'number') P.ar = _adpClamp(P.ar, 0, limits.arCap);
    if (typeof P.vm === 'number') P.vm = _adpClamp(P.vm, 0, 0.5);
    if (typeof P.cr === 'number') P.cr = _adpClamp(P.cr, 0, 0.9);
    if (typeof P.ammo === 'number' && typeof P.maxAmmo === 'number') P.ammo = _adpClamp(P.ammo, 0, P.maxAmmo);
    // bonds / hidden combos that are no longer satisfied
    try {
      const sid = P.soulId | 0;
      if (P._bonds && typeof SOUL_RELIC_BONDS !== 'undefined') {
        const owned = new Set(P.relics || []);
        for (const b of SOUL_RELIC_BONDS) if (b.soul === sid && P._bonds[b.id] && !b.relics.every(r => owned.has(r))) delete P._bonds[b.id];
      }
      if (P._transform && typeof HIDDEN_COMBOS !== 'undefined') {
        const owned = new Set(P.relics || []);
        const c = HIDDEN_COMBOS.find(h => h.soul === sid && h.name === P._transform);
        if (c && !c.relics.every(r => owned.has(r))) P._transform = undefined;
      }
    } catch (_) {}
  }
  function syncBases() {
    if (!P) return;
    try {
      P.mhBase = (P.mh || 1) - (P.mhBonus || 0);
      P.spBase = (P.sp || 40) - (P.spBonus || 0);
      P.crBase = (P.cr || 0) - (P.crBonus || 0);
      P.ltBase = (P.lt || 1) - (P.ltBonus || 0);
      P.lkBase = (P.lk || 0) - (P.lkBonus || 0);
    } catch (_) {}
  }
  function afterChange() {
    cleanupState();
    syncBases();
    try { if (typeof saveRunSnapshot === 'function' && run && P && R) saveRunSnapshot(); } catch (_) {}
  }

  /* ---------- categories & checks ---------- */
  function categoryOfItem(id) {
    try {
      if (typeof AART !== 'undefined') { const m = AART.meta('item', id); if (m && m.family) return m.family; }
      if (ITEMS[id] && ITEMS[id].tags && ITEMS[id].tags[0]) return ITEMS[id].tags[0];
    } catch (_) {}
    return 'outros';
  }
  function categoryCount(cat, excludeId) {
    let n = 0;
    for (const id of (P && P.inv) || []) { if (id === excludeId) continue; if (categoryOfItem(id) === cat) n++; }
    return n;
  }
  function counts() {
    const p = (typeof P !== 'undefined' && P) ? P : null;
    const art = p ? (p.inv || []).length : 0;
    const rel = p ? (p.relics || []).length : 0;
    const syn = p && p._activeSyn ? Object.keys(p._activeSyn).length : (p && p.syns ? p.syns.length : 0);
    return { artifacts: art, maxArtifacts: limits.maxArtifacts, relics: rel, maxRelics: limits.maxRelics, synergies: syn, maxSynergies: limits.maxSynergies, maxPerCategory: limits.maxPerCategory };
  }
  function canAddItem(id) {
    if (!P) return { ok: false, reason: 'no-player' };
    if (P.inv.includes(id)) return { ok: false, reason: 'duplicate', msg: 'Este artefato já está carregado.' };
    const full = P.inv.length >= limits.maxArtifacts;
    const cat = categoryOfItem(id);
    const catFull = categoryCount(cat) >= limits.maxPerCategory;
    if (full || catFull) {
      const sameCatAvailable = P.inv.some(x => categoryOfItem(x) === cat);
      return {
        ok: false, reason: full ? 'full' : 'category',
        msg: full ? 'Limite de artefatos atingido.' : 'Limite de 2 artefatos da mesma categoria atingido.',
        allowReplace: full || sameCatAvailable
      };
    }
    return { ok: true };
  }
  function canAddRelic(id) {
    if (!P) return { ok: false, reason: 'no-player' };
    if (P.relics.includes(id)) return { ok: false, reason: 'duplicate', msg: 'Esta relíquia já está carregada.' };
    if (P.relics.length >= limits.maxRelics) return { ok: false, reason: 'full', msg: 'Limite de relíquias atingido.', allowReplace: true };
    return { ok: true };
  }

  /* ---------- synergy reconciler (cap 4) ---------- */
  let reconciling = false;
  function ownedPart(part, invSet, relSet) { return part[0] === 'relic' ? relSet.has(part[1]) : invSet.has(part[1]); }
  function candidates() {
    const invSet = new Set((P && P.inv) || []);
    const relSet = new Set((P && P.relics) || []);
    const out = [];
    let order = 0;
    if (typeof ARTIFACT_SECRET_COMBOS !== 'undefined') {
      for (const c of ARTIFACT_SECRET_COMBOS) {
        if (c.parts.every(pt => ownedPart(pt, invSet, relSet))) out.push({ key: 'secret:' + c.id, prio: 0, kind: 'secret', def: c, apply: synFn(c), order: order++ });
      }
    }
    if (typeof ARTIFACT_PAIR_SYNERGIES !== 'undefined') {
      for (const s of ARTIFACT_PAIR_SYNERGIES) {
        if (s.parts.every(pt => ownedPart(pt, invSet, relSet))) out.push({ key: 'pair:' + s.id, prio: 1, kind: 'pair', def: s, apply: synFn(s), order: order++ });
      }
    }
    if (typeof RELIC_SYNERGIES !== 'undefined') {
      for (const sy of RELIC_SYNERGIES) {
        if (relSet.has(sy.a) && relSet.has(sy.b)) out.push({ key: 'relicsyn:' + sy.flag, prio: 2, kind: 'relicsyn', def: sy, apply: synFn(sy), order: order++ });
      }
    }
    if (typeof SYNERGIES !== 'undefined') {
      for (const sy of SYNERGIES) {
        if (sy.req.every(id => invSet.has(id))) out.push({ key: 'itemsyn:' + sy.id, prio: 3, kind: 'itemsyn', def: sy, apply: null, order: order++ });
      }
    }
    out.sort((a, b) => (a.prio - b.prio) || (a.order - b.order));
    return out;
  }
  function reconcile(opts) {
    if (reconciling || !P) return;
    reconciling = true;
    try {
      initFor(P);
      const resume = Boolean(opts && opts.resume);
      const cands = candidates();
      const candMap = new Map(cands.map(c => [c.key, c]));
      const max = limits.maxSynergies;
      const active = P._activeSyn || (P._activeSyn = {});
      const desired = [];
      // keep existing active synergies that are still valid (stable, no churn)
      for (const key of Object.keys(active)) {
        if (desired.length >= max) break;
        if (candMap.has(key)) desired.push(key);
      }
      for (const c of cands) {
        if (desired.length >= max) break;
        if (!desired.includes(c.key)) desired.push(c.key);
      }
      if (desired.length > max) desired.length = max;
      const desiredSet = new Set(desired);
      const changed = [];
      // drop synergies that no longer fit or are no longer valid
      for (const key of Object.keys(active)) {
        if (desiredSet.has(key)) continue;
        if (undoKey('syn:' + key)) changed.push('-' + key);
        delete active[key];
      }
      // add new synergies within the cap
      for (const key of desired) {
        if (active[key]) continue;
        const c = candMap.get(key);
        if (!c) continue;
        active[key] = 1;
        if (c.apply) {
          if (resume) {
            // already baked in the resumed snapshot: compute inverse transforms only
            const before = snapshot(P);
            const cl = Object.assign({}, before);
            try { c.apply(cl); } catch (_) {}
            pushJournal('syn:' + key, diffFields(c.apply, before, cl));
          } else {
            applyTracked('syn:' + key, c.apply);
          }
        }
        changed.push('+' + key);
        if (c.kind === 'itemsyn') {
          if (S && S.synergies && !S.synergies[c.def.id]) {
            S.synergies[c.def.id] = 1;
            if (S.stats) S.stats.synergies = (S.stats.synergies || 0) + 1;
            try { if (typeof unlockAch === 'function') unlockAch(8); } catch (_) {}
          }
          if (!resume) _adpSafeToast('SINERGIA: ' + c.def.name + ' — ' + c.def.desc, 'synergy');
          try { if (typeof AudioEngine !== 'undefined' && AudioEngine.sfx) AudioEngine.sfx('synergy'); } catch (_) {}
        } else if (c.kind === 'secret') {
          if (S && S.discoveries && !S.discoveries[c.def.id]) {
            try { if (typeof _artRecord === 'function') _artRecord(c.def.id, null); else S.discoveries[c.def.id] = 1; } catch (_) { S.discoveries[c.def.id] = 1; }
            if (!resume) {
              _adpSafeToast('Combinação secreta! ' + c.def.name + ' — ' + c.def.desc, 'legend');
              try { if (typeof _artBurst === 'function') _artBurst(c.def.aura || '#ff6bd6', true); } catch (_) {}
            }
          }
        } else if (c.kind === 'pair') {
          if (S && S.discoveries && !S.discoveries[c.def.id]) {
            try { if (typeof _artRecord === 'function') _artRecord(c.def.id, null); else S.discoveries[c.def.id] = 1; } catch (_) { S.discoveries[c.def.id] = 1; }
          }
          if (!resume) _adpSafeToast('Combinação: ' + c.def.name + ' — ' + c.def.desc, 'legend');
        } else if (c.kind === 'relicsyn') {
          if (!resume) _adpSafeToast('Sinergia: ' + c.def.name, 'legend');
        }
      }
      // legacy P.syns now mirrors admitted item synergies only (and is recomputed after every swap)
      P.syns = desired.filter(k => k.startsWith('itemsyn:')).map(k => Number(k.split(':')[1]));
      // keep blocker flags for artifact_combos so its legacy auto-apply stays neutralised
      blockCombos(P);
      for (const key of desired) {
        const c = candMap.get(key);
        if (c && c.kind === 'secret') {
          for (const tk of (c.def.targets || [])) P._artTransforms[tk] = c.def.id;
        }
      }
      if (changed.length) {
        try { if (typeof AudioEngine !== 'undefined' && AudioEngine.sfx) AudioEngine.sfx('synergy'); } catch (_) {}
      }
      P._activeSynCount = desired.length;
    } catch (e) {
      try { console.error('artifact limits reconcile', e); } catch (_) {}
    } finally {
      reconciling = false;
    }
  }

  /* ---------- add / remove ---------- */
  let rawGiveItem = null, rawGiveRelic = null;
  function addItemNow(id) {
    if (!rawGiveItem) return false;
    initFor(P);
    const before = snapshot(P);
    P._adpInGive = true;
    try { rawGiveItem(id); } finally { P._adpInGive = false; }
    const after = snapshot(P);
    pushJournal('item:' + id, diffFields(itemFn(id), before, after));
    reconcile();
    afterChange();
    return true;
  }
  function addRelicNow(id) {
    if (!rawGiveRelic) return false;
    initFor(P);
    const before = snapshot(P);
    P._adpInGive = true;
    try { rawGiveRelic(id); } finally { P._adpInGive = false; }
    const after = snapshot(P);
    pushJournal('relic:' + id, diffFields(relicFn(id, new Set(P.relics || [])), before, after));
    reconcile();
    afterChange();
    return true;
  }
  function removeItem(id) {
    if (!P) return false;
    const idx = P.inv.indexOf(id);
    if (idx < 0) return false;
    ensureJournal('item', id);
    undoKey('item:' + id);
    P.inv.splice(idx, 1);
    reconcile();
    afterChange();
    return true;
  }
  function removeRelic(id) {
    if (!P) return false;
    const idx = P.relics.indexOf(id);
    if (idx < 0) return false;
    ensureJournal('relic', id);
    undoKey('relic:' + id);
    P.relics.splice(idx, 1);
    reconcile();
    afterChange();
    return true;
  }

  /* ---------- pending acquisition & replacement modal ---------- */
  function stage(kind, id, reason) {
    pending = { kind, id, reason };
    renderPending();
    return false;
  }
  function itemRow(id, clickable) {
    const it = typeof ITEMS !== 'undefined' ? ITEMS[id] : null;
    if (!it) return '';
    const rad = (typeof RARITY_INFO !== 'undefined' && RARITY_INFO[it.rarity]) || { label: it.rarity, cls: '' };
    return `<div class="card ${clickable ? 'selected' : ''}"><div class="card-title"><span class="${rad.cls}">${escSafe(it.name)}</span><span class="badge ${rad.cls}">${escSafe(rad.label)}</span></div><div class="muted">${escSafe(it.desc)}</div></div>`;
  }
  function relicRow(id) {
    const rl = typeof RELICS !== 'undefined' ? RELICS[id] : null;
    if (!rl) return '';
    return `<div class="card"><div class="card-title"><span>${escSafe(rl.name)}</span></div><div class="muted">${escSafe(rl.desc)}</div></div>`;
  }
  function escSafe(s) {
    if (typeof esc === 'function') return esc(s);
    return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }
  function renderPending() {
    if (!pending || !P) return;
    const kind = pending.kind, id = pending.id;
    const isItem = kind === 'item';
    let html = '';
    if (isItem) {
      const cat = categoryOfItem(id);
      const fam = (typeof AART !== 'undefined' && AART.FAMILIES && AART.FAMILIES[cat]) ? AART.FAMILIES[cat].name : cat;
      const rows = P.inv.map(oldId => {
        const oldCat = categoryOfItem(oldId);
        const afterCat = categoryCount(cat, oldId);
        const allowed = (P.inv.length - 1 < limits.maxArtifacts) && (oldCat === cat || afterCat < limits.maxPerCategory);
        return `<div class="card"><div class="card-title"><span>${escSafe((ITEMS[oldId] || {}).name || ('#' + oldId))}</span><span class="badge">${escSafe(oldCat === cat ? 'mesma família' : 'outra família')}</span></div>
          <div class="muted">${escSafe((ITEMS[oldId] || {}).desc || '')}</div>
          <button class="btn sm ${allowed ? 'gold' : ''}" ${allowed ? '' : 'disabled'} onclick="ArtifactLimits.pickReplace(${oldId})">Substituir por ${escSafe((ITEMS[id] || {}).name || 'novo')}</button></div>`;
      }).join('');
      html = `<div class="panel-head"><h2>Inventário de artefatos · ${P.inv.length}/${limits.maxArtifacts}</h2><span class="badge">Limite: ${limits.maxPerCategory} por família</span></div>
        <div class="panel-body">
          <div class="muted">${escSafe(pending.reason === 'category' ? 'Limite de 2 artefatos da mesma família (' + fam + ').' : 'Limite de artefatos atingido.')} Escolha um artefato para substituir ou descarte o novo. O que você já descobriu continua na coleção.</div>
          <div class="card-grid">${itemRow(id, true)}</div>
          <div class="card-title" style="margin-top:8px"><span>Carregados (${P.inv.length}/${limits.maxArtifacts})</span></div>
          <div class="card-grid">${rows}</div>
          <div style="margin-top:8px"><button class="btn" onclick="ArtifactLimits.discardPending()">Descartar novo artefato</button></div>
        </div>`;
    } else {
      const rows = P.relics.map(oldId => `<div class="card"><div class="card-title"><span>${escSafe((RELICS[oldId] || {}).name || ('#' + oldId))}</span></div>
        <div class="muted">${escSafe((RELICS[oldId] || {}).desc || '')}</div>
        <button class="btn sm gold" onclick="ArtifactLimits.pickReplace(${oldId})">Substituir por ${escSafe((RELICS[id] || {}).name || 'nova')}</button></div>`).join('');
      html = `<div class="panel-head"><h2>Relíquias · ${P.relics.length}/${limits.maxRelics}</h2></div>
        <div class="panel-body">
          <div class="muted">Limite de relíquias atingido. Escolha uma relíquia para substituir ou descarte a nova. Descobertas ficam guardadas na coleção.</div>
          <div class="card-grid">${relicRow(id)}</div>
          <div class="card-title" style="margin-top:8px"><span>Carregadas (${P.relics.length}/${limits.maxRelics})</span></div>
          <div class="card-grid">${rows}</div>
          <div style="margin-top:8px"><button class="btn" onclick="ArtifactLimits.discardPending()">Descartar nova relíquia</button></div>
        </div>`;
    }
    try { if (run) pz = 1; } catch (_) {}
    try { if (typeof Input !== 'undefined' && Input.refreshTouchVisibility) Input.refreshTouchVisibility(); } catch (_) {}
    try {
      if (typeof UIx !== 'undefined' && UIx.render) UIx.render(html);
      else if (typeof render === 'function') render(html);
    } catch (_) {}
  }
  function resumeAfterPending() {
    pending = null;
    try {
      if (run) {
        pz = 0;
        if (typeof UI !== 'undefined' && UI.close) UI.close();
        if (typeof Input !== 'undefined' && Input.refreshTouchVisibility) Input.refreshTouchVisibility();
        if (typeof AudioEngine !== 'undefined' && AudioEngine.setMood) AudioEngine.setMood(R && R.t === 'b' && !R.cl ? 'boss' : R && !R.cl && E.length ? 'combat' : 'explore');
      }
    } catch (_) {}
  }
  function pickReplace(oldId) {
    if (!pending || !P) return false;
    const { kind, id } = pending;
    if (kind === 'item') {
      if (!P.inv.includes(oldId) || P.inv.includes(id)) return false;
      if (categoryOfItem(oldId) !== categoryOfItem(id) && categoryCount(categoryOfItem(id), oldId) >= limits.maxPerCategory) {
        _adpSafeToast('Substitua um artefato da mesma família ou descarte.', 'rare');
        return false;
      }
      pending = null;
      removeItem(oldId);
      const ok = canAddItem(id).ok || (P.inv.length < limits.maxArtifacts && categoryCount(categoryOfItem(id)) < limits.maxPerCategory);
      if (ok) addItemNow(id);
      resumeAfterPending();
      return true;
    } else {
      if (!P.relics.includes(oldId) || P.relics.includes(id)) return false;
      pending = null;
      removeRelic(oldId);
      addRelicNow(id);
      resumeAfterPending();
      return true;
    }
  }
  function discardPending() {
    if (!pending) return;
    pending = null;
    resumeAfterPending();
  }

  /* ---------- UI helpers ---------- */
  function activeSynergies() {
    if (!P || !P._activeSyn) return [];
    const out = [];
    for (const key of Object.keys(P._activeSyn)) {
      const parts = key.split(':');
      const kind = parts[0], idv = parts[1];
      let name = '', desc = '';
      try {
        if (kind === 'itemsyn') { const s = SYNERGIES[Number(idv)]; if (s) { name = s.name; desc = s.desc; } }
        else if (kind === 'relicsyn') { const s = RELIC_SYNERGIES.find(x => x.flag === idv); if (s) { name = s.name; desc = s.desc; } }
        else if (kind === 'pair') { const s = ARTIFACT_PAIR_SYNERGIES.find(x => x.id === idv); if (s) { name = s.name; desc = s.desc; } }
        else if (kind === 'secret') { const s = ARTIFACT_SECRET_COMBOS.find(x => x.id === idv); if (s) { name = s.name; desc = s.desc; } }
      } catch (_) {}
      out.push({ key, kind, name, desc });
    }
    return out;
  }
  function power() { return BuildPower.forPlayer(typeof P !== 'undefined' ? P : null); }
  function bossAdpInfo() {
    const p = (typeof P !== 'undefined' && P && P._lastBossAdp) ? P._lastBossAdp : AdaptiveBossDifficulty.evaluate(null);
    return AdaptiveBossDifficulty.describe(p);
  }
  function buildBarHTML() {
    const c = counts();
    const pw = power();
    const syn = c.synergies;
    const adp = bossAdpInfo();
    const tier = BuildPower.tierName(pw.power);
    return `<div class="adp-bar" style="border:1px solid rgba(120,84,170,.4);border-radius:8px;padding:7px 9px;margin:0 0 8px;background:rgba(18,11,30,.72);font-size:11px;line-height:1.5">
      <div class="lost-status" style="justify-content:flex-start;margin:0 0 4px">
        <span class="pill">Artefatos ${c.artifacts}/${c.maxArtifacts}</span>
        <span class="pill">Relíquias ${c.relics}/${c.maxRelics}</span>
        <span class="pill">Sinergias ${syn}/${c.maxSynergies}</span>
        <span class="pill">Família máx. ${c.maxPerCategory}</span>
      </div>
      <div><strong>Índice de poder da build: ${pw.power}</strong> (${escSafe(tier)} · esperado no andar ${escSafe(pw.expected)})</div>
      <div class="muted">${escSafe(adp.text)}</div>
      <div class="muted">O chefe ajusta vida, resistência, ritmo e combinações ao seu poder. Os ataques continuam telegrafados e evitáveis.</div>
    </div>`;
  }
  function injectBars(tab) {
    try {
      const M = document.getElementById('m');
      if (!M || !P) return;
      const body = M.querySelector('.menu-shell > .panel-body') || M.querySelector('.panel-body');
      if (!body || body.querySelector('.adp-bar')) return;
      let html = '';
      if (tab === 'bosses') {
        html = `<div class="adp-bar" style="border:1px solid rgba(120,84,170,.4);border-radius:8px;padding:7px 9px;margin:0 0 8px;background:rgba(18,11,30,.72);font-size:11px;line-height:1.5"><div><strong>Chefes adaptativos:</strong> a dificuldade acompanha o índice de poder da sua build, o seu desempenho recente, o ciclo e o modo escolhido. O bestiário não revela ataques secretos.</div></div>`;
      } else {
        html = buildBarHTML();
      }
      if (html) body.insertAdjacentHTML('afterbegin', html);
    } catch (_) {}
  }

  return {
    limits, pending: () => pending,
    configure(patch) { if (!patch || typeof patch !== 'object') return limits; for (const k of ['maxArtifacts', 'maxRelics', 'maxSynergies', 'maxPerCategory', 'arCap', 'mhCap']) if (Number.isFinite(patch[k]) && patch[k] >= 0) limits[k] = Math.floor(patch[k]); return limits; },
    categoryOfItem, categoryCount, counts, canAddItem, canAddRelic,
    initFor, reconcile, castItem: (id) => addItemNow(id), castRelic: (id) => addRelicNow(id),
    addItemNow, addRelicNow, removeItem, removeRelic,
    stage, pickReplace, discardPending, renderPending,
    activeSynergies, power, buildBarHTML, injectBars, bossAdpInfo, ensureJournal,
    _setRaw: (gi, gr) => { rawGiveItem = gi; rawGiveRelic = gr; },
    _internal: { snapshot, diffFields, itemFn, relicFn, undoFields, cleanupState }
  };
})();

/* ============================================================================
   4. INTEGRATION HOOKS
   ============================================================================ */
(function installAdaptiveOverhaul() {
  if (typeof window === 'undefined' || typeof P === 'undefined' && typeof run === 'undefined') return;

  /* ---------- legacy synergy hooks become deferred/reconciled ---------- */
  try {
    checkSynergies = function () {
      if (P && !P._adpInGive) ArtifactLimits.reconcile();
    };
  } catch (_) {}
  try {
    checkRelicSynergies = function () { /* replaced by ArtifactLimits.reconcile */ };
  } catch (_) {}

  /* ---------- neutralise artifact_combos auto-apply (we apply under the cap) ---------- */
  try {
    if (typeof processArtifactCombos === 'function') {
      const prevProc = processArtifactCombos;
      processArtifactCombos = function () {
        if (P) {
          if (!P._artSynFlags) P._artSynFlags = {};
          if (!P._artTransforms) P._artTransforms = {};
          try { for (const s of ARTIFACT_PAIR_SYNERGIES) P._artSynFlags[s.id] = 1; } catch (_) {}
          try { for (const c of ARTIFACT_SECRET_COMBOS) if (!P._artTransforms[c.id]) P._artTransforms[c.id] = 1; } catch (_) {}
        }
        return prevProc();
      };
    }
  } catch (_) {}

  /* ---------- snapshot sanitizer: clamp old saves, keep collection ---------- */
  try {
    const prevSnap = sanitizeRunSnapshot;
    sanitizeRunSnapshot = function (r) {
      const s = prevSnap(r);
      if (!s || !s.P) return s;
      try {
        const ri = (r && r.P) || {};
        const itemMax = (typeof ITEMS !== 'undefined' && ITEMS.length) || 60;
        const relicMax = (typeof RELICS !== 'undefined' && RELICS.length) || 80;
        const seenI = new Set();
        const srcInv = Array.isArray(ri.inv) ? ri.inv : (s.P.inv || []);
        s.P.inv = srcInv.filter(id => Number.isInteger(id) && id >= 0 && id < itemMax && !seenI.has(id) && seenI.add(id)).slice(0, ABYSS_LIMITS.maxArtifacts);
        const seenR = new Set();
        const srcRel = Array.isArray(ri.relics) ? ri.relics : (s.P.relics || []);
        s.P.relics = srcRel.filter(id => Number.isInteger(id) && id >= 0 && id < relicMax && !seenR.has(id) && seenR.add(id)).slice(0, ABYSS_LIMITS.maxRelics);
        const srcSyn = Array.isArray(ri.syns) ? ri.syns : (s.P.syns || []);
        s.P.syns = srcSyn.filter((v, i, a) => Number.isInteger(v) && a.indexOf(v) === i).slice(0, ABYSS_LIMITS.maxSynergies);
      } catch (_) {}
      return s;
    };
  } catch (_) {}

  /* ---------- acquisition wrappers ---------- */
  const prevGiveItem = giveItem;
  const prevGiveRelic = giveRelic;
  ArtifactLimits._setRaw(prevGiveItem, prevGiveRelic);

  giveItem = function (id) {
    if (id < 0) return prevGiveItem(id);
    if (!P || !run) return prevGiveItem(id);
    ArtifactLimits.initFor(P);
    if (P.inv.includes(id)) { _adpSafeToast('Este artefato já está carregado.', 'rare'); return false; }
    const chk = ArtifactLimits.canAddItem(id);
    if (!chk.ok) {
      _adpSafeToast(chk.msg || 'Limite de artefatos atingido.', 'rare');
      if (chk.allowReplace) ArtifactLimits.stage('item', id, chk.reason);
      return false;
    }
    return ArtifactLimits.addItemNow(id);
  };
  giveRelic = function (id) {
    if (!P || !run) return prevGiveRelic(id);
    ArtifactLimits.initFor(P);
    if (P.relics.includes(id)) return false;
    const chk = ArtifactLimits.canAddRelic(id);
    if (!chk.ok) {
      _adpSafeToast(chk.msg || 'Limite de relíquias atingido.', 'rare');
      if (chk.allowReplace) ArtifactLimits.stage('relic', id, chk.reason);
      return false;
    }
    return ArtifactLimits.addRelicNow(id);
  };

  /* ---------- run start / resume ---------- */
  try {
    const prevStart = startNewRun;
    startNewRun = function () {
      const res = prevStart.apply(this, arguments);
      if (P) { P._adpInit = 0; P._fxJournal = []; P._activeSyn = {}; P._adpStats = { dmgAcc: 0, hitAcc: 0 }; ArtifactLimits.initFor(P); ArtifactLimits.reconcile(); }
      return res;
    };
  } catch (_) {}
  try {
    const prevResume = resumeSavedRun;
    resumeSavedRun = function () {
      const res = prevResume.apply(this, arguments);
      if (P) {
        P._adpInit = 0; P._fxJournal = []; P._activeSyn = {}; P._adpStats = { dmgAcc: 0, hitAcc: 0 };
        ArtifactLimits.initFor(P);
        ArtifactLimits.reconcile({ resume: true });
        ArtifactLimits._internal.cleanupState();
      }
      return res;
    };
  } catch (_) {}

  /* ---------- boss creation: apply bounded adaptive profile ---------- */
  try {
    const prevMk = mkBoss;
    mkBoss = function (floorNum) {
      const e = prevMk(floorNum);
      if (!e) return e;
      try {
        const prof = AdaptiveBossDifficulty.evaluate(e);
        e._adp = prof;
        const loops = Math.floor(Math.max(0, ((floorNum || 1) - 1)) / 24);
        const md = (typeof curModeDef === 'function') ? curModeDef() : { hp: 1 };
        const ng = 1 + (runNg || 0) * 0.4;
        const baseHp = (typeof BOSSES !== 'undefined' && BOSSES[e.b] ? BOSSES[e.b].h : e.mh) * (1 + loops * 0.65);
        e.mh = Math.round(baseHp * (md.hp || 1) * ng * prof.hpMul * 100) / 100;
        e.hp = e.mh;
        e.resist = prof.resist;
        e._speedK = (e._speedK || 1) * prof.spdMul;
        e._adpCombo = 0;
      } catch (_) {}
      return e;
    };
  } catch (_) {}

  /* ---------- boss behaviour: adaptive patterns, combos, fairness, armour sunder ---------- */
  try {
    const prevBoss = updateBoss;
    const kitOf = e => (typeof BOSS_KITS !== 'undefined' && BOSS_KITS[e && e.b != null ? e.b : 0]) || null;
    function counterPattern(e, ph) {
      const k = kitOf(e); if (!k) return null;
      const list = ph >= 3 ? k.p4 : ph === 2 ? k.p3 : ph === 1 ? k.p2 : k.p1;
      if (!list || !list.length) return null;
      const still = (P && P._stillT || 0) > 0.6;
      const predict = (P && P._predictability || 0) > 0.55;
      const di = P ? Math.hypot(P.x - e.x, P.y - e.y) : 100;
      let pref;
      if (still || predict) pref = ['rain', 'zones', 'slam', 'pulse', 'mirror'];
      else if (di > 130) pref = ['vortex', 'charge', 'blink', 'fan', 'spiral'];
      else pref = ['sweep', 'mirror', 'ring', 'slam', 'fan'];
      const advanced = (ph >= 2 && k.p3) ? k.p3.concat(k.p4 || []) : ((k.p3 || []).concat(k.p2 || []));
      const pool = pref.map(name => (list.includes(name) ? name : (advanced.includes(name) ? name : null))).filter(Boolean);
      const options = (pool.length ? pool : list).filter(x => x !== e._lastPat && x !== 'adds');
      if (!options.length) return null;
      const pick = options[(e.patI + (e.ph || 0) * 3 + (e.b || 0)) % options.length];
      return pick || null;
    }
    updateBoss = function (e, dt, dx, dy, di, ux, uy) {
      if (!e || !P || !run || e.b == null) return prevBoss(e, dt, dx, dy, di, ux, uy);
      const prof = e._adp || (e._adp = AdaptiveBossDifficulty.evaluate(e));
      try { P._lastBossAdp = prof; } catch (_) {}
      const wasS = e.s, wasPh = e.ph || 0;
      // boss hits pierce part of the player's armour (counterplay to shield stacking)
      let bypass = 0, ar0 = P.ar || 0;
      if (prof.sunder > 0 && ar0 > 0) {
        const keep = Math.floor(ar0 * (1 - prof.sunder));
        bypass = ar0 - keep;
        P.ar = keep;
      }
      prevBoss(e, dt, dx, dy, di, ux, uy);
      if (bypass > 0) {
        const restored = (P.ar || 0) + bypass;
        P.ar = Math.min(ABYSS_LIMITS.arCap, restored);
      }
      if (!run || e.hp <= 0) return;
      let comboShot = false;
      // phase transition: a harder but fully telegraphed arena shift
      if ((e.ph || 0) > wasPh) {
        const ph = e.ph || 0;
        try {
          if (ph >= 2 && typeof R !== 'undefined' && R && typeof HAZ !== 'undefined') {
            const n = prof.complexity > 0.35 ? 2 : 1;
            for (let i = 0; i < n; i++) {
              const hx = _adpClamp(P.x + ri(-70, 70), 30, R.w * TS - 30);
              const hy = _adpClamp(P.y + ri(-60, 60), 30, R.h * TS - 30);
              HAZ.push({ t: 'rift', x: hx, y: hy, r: 17, tm: 1.05 + i * 0.1, maxTm: 1.05 + i * 0.1, kit: 'adp', col: kitOf(e) ? kitOf(e).col : '#ff3b5c' });
            }
          }
        } catch (_) {}
      }
      // recovery between attacks: mode + adaptation scale the window (never below 0.25s)
      if (wasS !== 0 && e.s === 0 && e.tm > 0) {
        if (e._adpCombo === 1) {
          // the follow-up pattern just executed: give a fair recovery
          e._adpCombo = 0;
          e.tm = Math.max(0.35, e.tm * prof.recover + 0.22);
        } else {
          e.tm = Math.max(0.25, e.tm * prof.recover * prof.intervalMul);
        }
      }
      // new wind-up detected: adaptive pattern choice + absolute telegraph floor
      if (e.s === 1 && (wasS !== 1 || e._adpWTok == null)) {
        const tok = (e.patI || 0) + ':' + (e._adpCombo || 0) + ':' + (e.ph || 0);
        if (e._adpWTok !== tok) {
          e._adpWTok = tok;
          const ph = e.ph || 0;
          const keepCombo = e._adpCombo === 1;
          if (!keepCombo && ph >= 1 && Math.random() < prof.complexity) {
            const pick = counterPattern(e, ph);
            if (pick && pick !== e.a) {
              e.a = pick;
              e._lastPat = pick;
              e.aimA = Math.atan2(P.y - e.y, P.x - e.x);
              e.aimOn = e.a === 'charge' || e.a === 'mirror' || e.a === 'blink' || e.a === 'fan';
              e._tx = P.x; e._ty = P.y;
              if (e.a === 'vortex') { e._vtx = P.x; e._vty = P.y; e._vDir = Math.atan2(P.y - e.y, P.x - e.x); }
              if (e.a === 'sweep') { e._sweepSide = (P.x > (R.w * TS) / 2) ? -1 : 1; e._sweepGap = _adpClamp(P.y, 48, R.h * TS - 48); }
            }
          }
          // telegraph floor: never below the configured minimum
          const floor = ADAPTIVE_BOSS_CFG.telegraphFloor;
          if (typeof e.tm === 'number' && e.tm < floor) { e.tm = floor; e._telMax = floor; }
        }
      }
      // follow-up combo conditioned on recent performance, always telegraphed
      if (wasS !== 0 && e.s === 0 && e._adpCombo !== 1 && (e.ph || 0) >= 1 && (e.tm || 0) > 0.3) {
        const chance = prof.comboChance;
        if (chance > 0 && Math.random() < chance) {
          const pick = counterPattern(e, e.ph || 0);
          if (pick) {
            e._adpCombo = 1;
            e.a = pick; e._lastPat = pick;
            e.s = 1;
            const tel = _adpClamp((kitOf(e) ? kitOf(e).tel : 0.66) * 0.95, ADAPTIVE_BOSS_CFG.telegraphFloor, 0.9);
            e.tm = tel; e._telMax = tel; e.w = 1;
            e.aimA = Math.atan2(P.y - e.y, P.x - e.x);
            e.aimOn = e.a === 'charge' || e.a === 'mirror' || e.a === 'blink' || e.a === 'fan';
            e._tx = P.x; e._ty = P.y;
            if (e.a === 'vortex') { e._vtx = P.x; e._vty = P.y; e._vDir = Math.atan2(P.y - e.y, P.x - e.x); }
            if (e.a === 'sweep') { e._sweepSide = (P.x > (R.w * TS) / 2) ? -1 : 1; e._sweepGap = _adpClamp(P.y, 48, R.h * TS - 48); }
            comboShot = true;
          }
        }
      }
      if (comboShot) { try { toast('Combinação adaptativa!', 'legend'); } catch (_) {} }
    };
  } catch (_) {}

  /* ---------- boss resistance & performance tracking in damageEnemy ---------- */
  try {
    const prevDmg = damageEnemy;
    damageEnemy = function (e, rawDmg, isCrit, hitAngle, el) {
      let dmg = rawDmg;
      try {
        if (e && e.b != null && typeof e.resist === 'number' && e.resist > 0) dmg = rawDmg * (1 - e.resist);
        if (P && e && e.hp > 0) {
          if (!P._adpStats) P._adpStats = { dmgAcc: 0, hitAcc: 0 };
          P._adpStats.dmgAcc += dmg;
        }
      } catch (_) {}
      return prevDmg(e, dmg, isCrit, hitAngle, el);
    };
  } catch (_) {}

  /* ---------- player hit tracking ---------- */
  try {
    const prevHurt = hurtPlayer;
    hurtPlayer = function (n) {
      try { if (P && run && P.iv <= 0) { if (!P._adpStats) P._adpStats = { dmgAcc: 0, hitAcc: 0 }; P._adpStats.hitAcc += 1; } } catch (_) {}
      return prevHurt(n);
    };
  } catch (_) {}

  /* ---------- kill rewards: fewer free hearts, special challenge/boss rewards ---------- */
  try {
    const prevKill = killEnemy;
    killEnemy = function (e) {
      const wasBoss = e && e.b != null;
      let heartsBefore = null;
      try { if (typeof R !== 'undefined' && R && Array.isArray(R.pk)) heartsBefore = new Set(R.pk.filter(k => k && k.k === 1)); } catch (_) {}
      const res = prevKill(e);
      try {
        const md = (typeof curModeDef === 'function') ? curModeDef() : null;
        const tune = (typeof DIFF_TUNE !== 'undefined' && md && DIFF_TUNE[md.id]) ? DIFF_TUNE[md.id] : null;
        if (heartsBefore && R && Array.isArray(R.pk) && tune) {
          for (let i = R.pk.length - 1; i >= 0; i--) {
            const k = R.pk[i];
            if (k && k.k === 1 && !heartsBefore.has(k) && Math.random() > (tune.healDrop == null ? 1 : tune.healDrop)) R.pk.splice(i, 1);
          }
        }
        if (wasBoss && run && P) {
          const blind = (typeof roomDamageTaken !== 'undefined') && roomDamageTaken === 0;
          if (blind) {
            const bonus = Math.round(6 * (P.sm || 1));
            P.so += bonus;
            _adpSafeToast('Chefe derrotado sem sofrer dano: +' + bonus + ' almas!', 'legend');
          }
          if (md && md.id !== 'normal' && md.id !== 'hard') {
            const bonus = Math.round(4 * (P.sm || 1));
            P.so += bonus;
          }
        }
      } catch (_) {}
      return res;
    };
  } catch (_) {}

  /* ---------- challenge room clear: special reward on higher difficulties ---------- */
  try {
    const prevClear = clearRoom;
    clearRoom = function () {
      const r = (typeof R !== 'undefined') ? R : null;
      const wasState = r ? r.challengeState : 0;
      const res = prevClear();
      try {
        if (r && r.t === 'd' && wasState === 1 && r.challengeState === 2 && run && P) {
          const md = (typeof curModeDef === 'function') ? curModeDef() : null;
          const hard = md && md.id !== 'normal';
          const bonus = Math.round((hard ? 14 : 7) * (P.sm || 1));
          P.so += bonus;
          P.co += hard ? 10 : 5;
          if (hard && typeof giveGear === 'function' && typeof Equip !== 'undefined') {
            const g = Equip.gen(F, 'epico', 0.5, null);
            if (g) giveGear(g, true);
          }
          _adpSafeToast('Recompensa de desafio: +' + bonus + ' almas' + (hard ? ' · +10 moedas · equipamento épico' : ' · +5 moedas'), 'legend');
        }
      } catch (_) {}
      return res;
    };
  } catch (_) {}

  /* ---------- fountains heal less on higher difficulties ---------- */
  try {
    const prevInteract = interactNearest;
    interactNearest = function () {
      if (!run || !P) return prevInteract();
      let near = null;
      try { near = (typeof nearInteract !== 'undefined') ? nearInteract : null; } catch (_) {}
      const hp0 = P.hp;
      const res = prevInteract();
      try {
        if (near && near.k === 'fountain' && P.hp > hp0) {
          const md = (typeof curModeDef === 'function') ? curModeDef() : null;
          const f = md && md.heal != null ? Math.max(0.5, Math.min(1, md.heal)) : 1;
          if (f < 1) { const healed = P.hp - hp0; P.hp = hp0 + healed * f; }
        }
      } catch (_) {}
      return res;
    };
  } catch (_) {}

  /* ---------- smarter group enemy AI (pincer, flanking, strafing, pack focus) ---------- */
  try {
    const prevEnemy = updateEnemy;
    updateEnemy = function (e, dt) {
      const res = prevEnemy(e, dt);
      if (!run || !P || !e || e.b != null || e.hp <= 0 || e.z > 0 || !R) return res;
      try {
        if (e.s !== 0) return res;
        const d = ENEMIES[e.t] || {};
        const role = e.role || (typeof EnemyAI !== 'undefined' && EnemyAI.roleOf ? EnemyAI.roleOf(e) : 'hunter');
        const md = (typeof curModeDef === 'function') ? curModeDef() : null;
        const ai = (md && md.ai != null ? md.ai : 2) + (e.elite ? 1 : 0);
        if (ai < 3) return res;
        const dx = P.x - e.x, dy = P.y - e.y, di = Math.hypot(dx, dy) || 1;
        const ux = dx / di, uy = dy / di;
        const spd = (d.s || 20) * (1 + 0.08 * ((typeof F !== 'undefined' ? F : 1) - 1)) * (e.elite ? e.elite.spdMul : 1);
        const allies = E.filter(o => o && o !== e && o.b == null && o.hp > 0);
        if ((role === 'hunter' || role === 'pressure') && di > 28) {
          // pincer: come from the side opposite to the closest melee ally
          const mate = allies.find(o => (o.role === 'hunter' || o.role === 'pressure') && Math.hypot(o.x - P.x, o.y - P.y) < 90 && Math.hypot(o.x - e.x, o.y - e.y) < 170);
          if (mate) {
            const cross = (mate.x - P.x) * uy - (mate.y - P.y) * ux;
            const side = cross >= 0 ? -1 : 1;
            mvEntity(e, (-uy * side * 0.42 + ux * 0.08) * spd, (ux * side * 0.42 + uy * 0.08) * spd, dt, d.fly);
          }
        } else if (role === 'ranged' && di < 155 && di > 42) {
          // strafe while keeping range
          const side = e._flankDir || 1;
          mvEntity(e, (-uy * side * 0.32 - ux * (di < 85 ? 0.30 : 0)) * spd, (ux * side * 0.32 - uy * (di < 85 ? 0.30 : 0)) * spd, dt, false);
        } else if (role === 'support' && di < 70) {
          // support repositions to stay behind the pack
          mvEntity(e, -ux * spd * 0.28, -uy * spd * 0.28, dt, false);
        }
        // pack focus: if 3+ allies surround the player, melee close ranks slightly
        if (ai >= 4 && (role === 'hunter' || role === 'pressure') && di > 30) {
          let close = 0;
          for (const o of allies) if (Math.hypot(o.x - P.x, o.y - P.y) < 85) close++;
          if (close >= 2) mvEntity(e, ux * spd * 0.06, uy * spd * 0.06, dt, d.fly);
        }
      } catch (_) {}
      return res;
    };
  } catch (_) {}

  /* ---------- resource caps & passive decay tracking in updateGame ---------- */
  try {
    const prevUpdate = updateGame;
    updateGame = function (dt) {
      const res = prevUpdate(dt);
      if (!run || !P) return res;
      try {
        if (!P._adpStats) P._adpStats = { dmgAcc: 0, hitAcc: 0 };
        const decay = Math.pow(0.5, Math.max(0, dt) / ADAPTIVE_BOSS_CFG.windowHalfLife);
        P._adpStats.dmgAcc *= decay; P._adpStats.hitAcc *= decay;
        if (P.ar > ABYSS_LIMITS.arCap) P.ar = ABYSS_LIMITS.arCap;
        if (P.mh > ABYSS_LIMITS.mhCap) { const ex = P.mh - ABYSS_LIMITS.mhCap; P.mh = ABYSS_LIMITS.mhCap; if (P.hp > P.mh) P.hp = P.mh; }
        if (P._relicAlmaPesada && (P._almaPesadaBonus || 0) > 8) {
          const ex = P._almaPesadaBonus - 8;
          P._almaPesadaBonus = 8;
          P.mh = Math.max(1, P.mh - ex);
          if (P.hp > P.mh) P.hp = P.mh;
        }
        if (P._furiaAcum > 20) P._furiaAcum = 20;
        if (P._coragemStacks > 8) P._coragemStacks = 8;
        if (P.vm > 0.5) P.vm = 0.5;
        if (P._relicGanancia && P._fomeT != null) P._fomeT = 0;
      } catch (_) {}
      return res;
    };
  } catch (_) {}

  /* ---------- UI indicators: pause details & collections ---------- */
  try {
    if (typeof UI !== 'undefined' && UI.pause) {
      const prevPause = UI.pause;
      UI.pause = function (tab) {
        const res = prevPause.apply(this, arguments);
        try { if (P && (!tab || tab !== 'menu')) ArtifactLimits.injectBars(tab || 'inv'); } catch (_) {}
        return res;
      };
    }
    if (typeof UI !== 'undefined' && UI.collections) {
      const prevCol = UI.collections;
      UI.collections = function (tab) {
        const res = prevCol.apply(this, arguments);
        try {
          if (tab === 'items' || tab === 'relics' || tab === 'bosses' || tab === 'best') {
            ArtifactLimits.injectBars(tab);
            if (!P && (tab === 'items' || tab === 'relics')) {
              const M = document.getElementById('m');
              const b = M && M.querySelector('.menu-shell > .panel-body');
              const invCount = Object.keys((typeof S !== 'undefined' && S.codexItems) || {}).length;
              const relCount = Object.keys((typeof S !== 'undefined' && S.discoveries) || {}).filter(k => k.startsWith('relic_')).length;
              if (b) b.insertAdjacentHTML('afterbegin', `<div class="adp-bar" style="border:1px solid rgba(120,84,170,.4);border-radius:8px;padding:7px 9px;margin:0 0 8px;background:rgba(18,11,30,.72);font-size:11px"><strong>Limites da run:</strong> ${ABYSS_LIMITS.maxArtifacts} artefatos (máx. ${ABYSS_LIMITS.maxPerCategory} por família) · ${ABYSS_LIMITS.maxRelics} relíquias · ${ABYSS_LIMITS.maxSynergies} sinergias. Descobertos: ${invCount} artefatos · ${relCount} relíquias. Itens descobertos nunca são apagados ao substituir.</div>`);
            }
          }
        } catch (_) {}
        return res;
      };
    }
  } catch (_) {}

  window.AdaptiveBossDifficulty = AdaptiveBossDifficulty;
  window.BuildPower = BuildPower;
  window.ArtifactLimits = ArtifactLimits;
  window.ADAPTIVE_BOSS_CFG = ADAPTIVE_BOSS_CFG;
})();
