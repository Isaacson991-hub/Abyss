'use strict';
/* ============================================================================
   EXPANSION SYSTEMS 1/3 — SAVE v3, ATTRIBUTES, TALENTS, LEVELS & GEAR OPS
   ============================================================================ */
let runMode = 'normal';
let runNg = 0;
let pendingShard = null;
const curModeDef = () => MODES[runMode] || MODES.normal;

/* ---------- Room snapshot validation ---------- */
function sanitizeRooms(rawM) {
  if (!rawM || typeof rawM !== 'object') return null;
  const out = {}; let count = 0;
  for (const k in rawM) {
    if (!/^\d+,\d+$/.test(k)) continue;
    const r = rawM[k];
    if (!r || typeof r !== 'object') continue;
    if (!Number.isInteger(r.x) || !Number.isInteger(r.y) || !Number.isInteger(r.w) || !Number.isInteger(r.h)) continue;
    if (r.w < 5 || r.h < 5 || r.w > 31 || r.h > 31 || typeof r.t !== 'string') continue;
    if (!Array.isArray(r.g) || r.g.length !== r.w * r.h) continue;
    if (!Array.isArray(r.d) || r.d.length !== 4) continue;
    const props = Array.isArray(r.props) ? r.props.filter(p => p && typeof p === 'object' && typeof p.k === 'string').slice(0, 40).map(p => {
      const q = Object.assign({}, p);
      if (q.gear) q.gear = Equip.sanitize(q.gear) || undefined;
      if (q.x !== undefined) q.x = num(q.x, 0, -1e4, 1e4);
      if (q.y !== undefined) q.y = num(q.y, 0, -1e4, 1e4);
      return q;
    }) : [];
    const room = {
      x: r.x, y: r.y, w: r.w, h: r.h, t: r.t, tpl: String(r.tpl || 'open').slice(0, 20),
      d: r.d.map(v => [0, 1, 2].includes(v) ? v : 0),
      cl: r.cl ? 1 : 0, v: r.v ? 1 : 0, revealed: r.revealed ? 1 : 0,
      g: r.g.map(v => Number.isInteger(v) && v >= 0 && v <= 7 ? v : 0),
      props,
      en: [], decals: [],
      it: Array.isArray(r.it) ? r.it.filter(o => o && Number.isFinite(o.x) && Number.isFinite(o.y)).slice(0, 14).map(o => {
        const g = o.gear ? Equip.sanitize(o.gear) : null;
        return { x: num(o.x, 0, 0, 1e4), y: num(o.y, 0, 0, 1e4), i: g ? -1 : Math.floor(num(o.i, -1, -1, 59)), p: Math.floor(num(o.p, 0, 0, 99999)), gear: g || undefined };
      }) : [],
      pk: Array.isArray(r.pk) ? r.pk.filter(o => o && Number.isFinite(o.x) && Number.isFinite(o.y)).slice(0, 30).map(o => ({ x: num(o.x, 0, 0, 1e4), y: num(o.y, 0, 0, 1e4), k: Math.floor(num(o.k, 0, 0, 3)), amt: Math.floor(num(o.amt, 0, 0, 99999)) })) : [],
      td: r.td ? 1 : 0,
      challengeState: Math.floor(num(r.challengeState, r.t === 'd' ? 0 : 2, 0, 2)),
      challengeWave: Math.floor(num(r.challengeWave, 0, 0, 3))
    };
    out[k] = room; count++;
  }
  return count ? out : null;
}

function sanitizeRunSnapshot(r) {
  if (!r || typeof r !== 'object') return null;
  if (!r.P || typeof r.P !== 'object' || !r.M || typeof r.M !== 'object') return null;
  if (typeof r.curKey !== 'string' || !r.M[r.curKey]) return null;
  if (!Array.isArray(r.P.inv)) return null;
  const M2 = sanitizeRooms(r.M);
  if (!M2 || !M2[r.curKey]) return null;
  const q = r.P;
  const R2 = (v, d, mn, mx) => num(v, d, mn, mx);
  const attrs = {};
  const aSrc = q.attrs && typeof q.attrs === 'object' ? q.attrs : {};
  for (const k of ATTR_KEYS)   attrs[k] = Math.floor(R2(aSrc[k], SOUL_META[Math.floor(num(r.soulId, 0, 0, 12))].attrs[k], 0, 99));
  const tal = [0, 1, 2].map(i => Math.floor(R2(Array.isArray(q.tal) ? q.tal[i] : 0, 0, 0, 3)));
  const gear = Array.isArray(q.gear) ? q.gear.slice(0, 40).map(Equip.sanitize).filter(Boolean) : [];
  const equipped = {};
  for (const sk of Equip.SLOT_KEYS) {
    let id = q.equipped && typeof q.equipped === 'object' ? q.equipped[sk] : null;
    id = Number.isFinite(id) ? Math.floor(id) : -1;
    equipped[sk] = gear.some(g => g.id === id && g.slot === sk) ? id : null;
  }
  const matsS = q.mats && typeof q.mats === 'object' ? q.mats : {};
  const stS = q.st && typeof q.st === 'object' ? q.st : {};
  const qprog = {};
  if (q.qprog && typeof q.qprog === 'object') for (const k in q.qprog) if (qprog && Number.isFinite(q.qprog[k])) qprog[String(k).slice(0, 32)] = Math.floor(q.qprog[k]);
  const inv = q.inv.filter(i => Number.isInteger(i) && i >= 0 && i < ITEMS.length);
  return {
    v: 3, F: Math.floor(R2(r.F, 1, 1, 9999)), endless: r.endless ? 1 : 0,
    soulId: Math.floor(R2(r.soulId, 0, 0, 12)),
    mode: MODES[r.mode] ? r.mode : 'normal',
    ng: Math.floor(R2(r.ng, 0, 0, 99)),
    kills: Math.floor(R2(r.kills, 0, 0, 9999999)), runTime: R2(r.runTime, 0, 0, 9999999),
    secretsFound: Math.floor(R2(r.secretsFound, 0, 0, 9999)),
    curKey: r.curKey, M: M2,
    P: {
      x: R2(q.x, 120, 16, 480), y: R2(q.y, 88, 16, 360),
      hp: R2(q.hp, 6, 0.5, 400), mh: R2(q.mh, 6, 1, 400),
      mhBonus: R2(q.mhBonus, 0, -50, 200), spBonus: R2(q.spBonus, 0, -100, 300), crBonus: R2(q.crBonus, 0, -1, 1),
      ltBonus: R2(q.ltBonus, 0, -2, 5), lkBonus: R2(q.lkBonus, 0, -1, 5),
      ar: Math.floor(R2(q.ar, 0, 0, 30)), dm: R2(q.dm, 3, 0.5, 400), ra: R2(q.ra, 0.38, 0.05, 3), sp: R2(q.sp, 62, 15, 260),
      lf: R2(q.lf, 0.8, 0.15, 8), ss: R2(q.ss, 150, 40, 600), pc: Math.floor(R2(q.pc, 0, 0, 99)), hm: R2(q.hm, 0, 0, 20),
      mu: Math.floor(R2(q.mu, 0, 0, 8)), vm: R2(q.vm, 0, 0, 1), cr: R2(q.cr, 0.05, 0, 1), bn: Math.floor(R2(q.bn, 0, 0, 30)),
      bu: q.bu ? 1 : 0, ch2: q.ch2 ? 1 : 0, po: q.po ? 1 : 0, mk: q.mk ? 1 : 0, fl: q.fl ? 1 : 0,
      aoe: R2(q.aoe, 0, 0, 80), sm: R2(q.sm, 1, 1, 20), mag: R2(q.mag, 0, 0, 300), lk: R2(q.lk, 0, 0, 5), lt: R2(q.lt, 1, 0.2, 6),
      dbl: R2(q.dbl, 0, 0, 1), rev: q.rev ? 1 : 0, dsh: q.dsh ? 1 : 0, stunDash: q.stunDash ? 1 : 0,
      slowB: q.slowB ? 1 : 0, mapAll: q.mapAll ? 1 : 0, arRegen: Math.floor(R2(q.arRegen, 0, 0, 10)), crownRegen: q.crownRegen ? 1 : 0,
      ac: Math.floor(R2(q.ac, -1, -1, ACTIVES.length - 1)), ch: Math.floor(R2(q.ch, 0, 0, 20)),
      co: Math.floor(R2(q.co, 0, 0, 99999)), so: Math.floor(R2(q.so, 0, 0, 9999999)),
      inv, syns: Array.isArray(q.syns) ? q.syns.filter(Number.isInteger) : [], shots: Math.floor(R2(q.shots, 0, 0, 9999999)),
      lvl: Math.floor(R2(q.lvl, 1, 1, 99)), xp: R2(q.xp, 0, 0, 99999), ap: Math.floor(R2(q.ap, 0, 0, 999)), tp: Math.floor(R2(q.tp, 0, 0, 999)),
      attrs, tal,     el: ELEMENTS[q.el] ? q.el : (SOUL_META[Math.floor(num(r.soulId, 0, 0, 12))].el),
      gearEl: ELEMENTS[q.gearEl] ? q.gearEl : null, corr: R2(q.corr, 0, 0, 100),
      st: { bl: R2(stS.bl, 0, 0, 30), po: R2(stS.po, 0, 0, 30), br: R2(stS.br, 0, 0, 30) },
      mats: { ferro: Math.floor(R2(matsS.ferro, 0, 0, 9999)), essencia: Math.floor(R2(matsS.essencia, 0, 0, 9999)), cinza: Math.floor(R2(matsS.cinza, 0, 0, 9999)) },
      gear, equipped, gearSeq: Math.floor(R2(q.gearSeq, 1, 1, 1e9)),
      choices: Array.isArray(q.choices) ? q.choices.filter(c => typeof c === 'string').slice(0, 60) : [],
      qprog, gearAr: Math.floor(R2(q.gearAr, 0, 0, 50))
    }
  };
}

function sanitizeSave(raw) {
  const base = defaultSave();
  if (!raw || typeof raw !== 'object') return base;
  const N = (v, d, mn, mx) => num(v, d, mn, mx);
  base.s = Math.floor(N(raw.s, 0, 0, 99999999));
  base.b = Math.floor(N(raw.b, 0, 0, 999));
  base.stats.p_old_placeholder = 0; delete base.stats.p_old_placeholder;
  if (raw.stats && typeof raw.stats === 'object') {
    for (const k in base.stats) base.stats[k] = Math.floor(N(raw.stats[k], 0, 0, 999999999));
  }
  base.endlessUnlocked = raw.endlessUnlocked ? 1 : (base.b >= 3 ? 1 : 0);
  base.endlessBest = Math.floor(N(raw.endlessBest, 0, 0, 9999));
  base.selectedSoul = Math.floor(N(raw.selectedSoul, 0, 0, 12));
  if (Array.isArray(raw.u)) for (let i = 0; i < 13; i++) base.u[i] = raw.u[i] ? 1 : (i === 0 ? 1 : 0);
  base.u[0] = 1;
  while (base.u.length < 13) base.u.push(0); base.u[0] = 1;
  if (raw.a && typeof raw.a === 'object') for (const k in raw.a) if (raw.a[k]) base.a[k] = 1;
  const up = raw.up && typeof raw.up === 'object' ? raw.up : {};
  base.up.hp = Math.floor(N(up.hp ?? raw.hp, 0, 0, 4));
  base.up.dm = Math.floor(N(up.dm ?? raw.dm, 0, 0, 5));
  base.up.sp = Math.floor(N(up.sp, 0, 0, 4));
  base.up.cr = Math.floor(N(up.cr, 0, 0, 4));
  base.up.ft = Math.floor(N(up.ft, 0, 0, 4));
  base.up.cd = Math.floor(N(up.cd, 0, 0, 3));
  base.up.ar = Math.floor(N(up.ar, 0, 0, 3));
  base.up.at = Math.floor(N(up.at, 0, 0, 3));
  base.hp = base.up.hp; base.dm = base.up.dm;
  base.sn = raw.sn ? 1 : 0;
  if (raw.bossKills && typeof raw.bossKills === 'object') {
    for (let i = 0; i < TOTAL_FLOORS; i++) if (raw.bossKills[i]) base.bossKills[i] = Math.floor(N(raw.bossKills[i], 0, 0, 999999));
  }
  for (const key of ['codexItems', 'lore', 'synergies', 'npcsMet', 'choices', 'codexChars', 'codexNpcs', 'endingsSeen', 'memories', 'discoveries']) {
    if (raw[key] && typeof raw[key] === 'object') for (const k in raw[key]) if (raw[key][k]) base[key][String(k).slice(0, 64)] = 1;
  }
  if (raw.codexEnemies && typeof raw.codexEnemies === 'object') {
    for (const k in raw.codexEnemies) {
      const v = raw.codexEnemies[k];
      if (v && typeof v === 'object') base.codexEnemies[k] = { s: 1, w: v.w ? 1 : 0, r: v.r ? 1 : 0 };
      else if (v) base.codexEnemies[k] = { s: 1, w: 0, r: 0 };
    }
  }
  if (raw.factions && typeof raw.factions === 'object') {
    for (const k in base.factions) base.factions[k] = Math.floor(N(raw.factions[k], 0, -100, 100));
  }
  if (raw.quests && typeof raw.quests === 'object') {
    for (const k in raw.quests) { const v = raw.quests[k]; if (v === 'active' || v === 'done' || v === 'failed') base.quests[String(k).slice(0, 24)] = v; }
  }
  base.modes.normal = 1;
  base.modes.hard = 1;
  base.modes.nightmare = raw.modes ? (raw.modes.nightmare ? 1 : 0) : (base.stats.wins > 0 ? 1 : 0);
  base.modes.abyss = raw.modes ? (raw.modes.abyss ? 1 : 0) : 0;
  base.lastMode = MODES[raw.lastMode] ? raw.lastMode : 'normal';
  if (!base.modes[base.lastMode]) base.lastMode = 'normal';
  base.ngPlus = Math.floor(N(raw.ngPlus, 0, 0, 99));
  base.bestFloor = Math.floor(N(raw.bestFloor, base.b, 0, 999));
  base.lostShards = null;
  if (raw.lostShards && typeof raw.lostShards === 'object') {
    const amt = Math.floor(N(raw.lostShards.amount, 0, 0, 999999));
    const fl = Math.floor(N(raw.lostShards.floor, 1, 1, TOTAL_FLOORS));
    if (amt > 0) base.lostShards = { amount: amt, floor: fl, mode: MODES[raw.lostShards.mode] ? raw.lostShards.mode : 'normal' };
  }
  if (Array.isArray(raw.history)) {
    base.history = raw.history.slice(0, 15).filter(h => h && typeof h === 'object').map(h => ({
      date: String(h.date || '').slice(0, 24), soul: Math.floor(N(h.soul, 0, 0, 12)), win: h.win ? 1 : 0,
      floor: Math.floor(N(h.floor, 1, 1, 999)), kills: Math.floor(N(h.kills, 0, 0, 999999)), items: Math.floor(N(h.items, 0, 0, 999)),
      cause: String(h.cause || '').slice(0, 64), endless: h.endless ? 1 : 0, time: Math.floor(N(h.time, 0, 0, 999999)),
      mode: MODES[h.mode] ? h.mode : 'normal', ng: Math.floor(N(h.ng, 0, 0, 99)), ending: String(h.ending || '').slice(0, 48)
    }));
  }
  if (raw.cfg && typeof raw.cfg === 'object') {
    const c = raw.cfg;
    base.cfg.musVol = N(c.musVol, 0.65, 0, 1); base.cfg.sfxVol = N(c.sfxVol, 0.80, 0, 1);
    base.cfg.mute = c.mute ? 1 : (raw.sn === 0 ? 1 : 0);
    base.cfg.vib = c.vib === 0 ? 0 : 1; base.cfg.uiScale = N(c.uiScale, 1, 0.85, 1.25);
    base.cfg.vfx = Math.floor(N(c.vfx, 2, 0, 2)); base.cfg.gfx = Math.floor(N(c.gfx, 2, 0, 2));
    base.cfg.touchMode = ['auto', 'on', 'off'].includes(c.touchMode) ? c.touchMode : 'auto';
    base.cfg.joyMode = ['float', 'fixed'].includes(c.joyMode) ? c.joyMode : 'float';
    base.cfg.touchSize = N(c.touchSize, 1, 0.75, 1.35); base.cfg.touchAlpha = N(c.touchAlpha, 0.78, 0.35, 1); base.cfg.touchPadX = N(c.touchPadX, 0.16, 0.05, 0.45); base.cfg.touchPadY = N(c.touchPadY, 0.88, 0.55, 0.95);
    base.cfg.mouseAim = c.mouseAim ? 1 : 0;
  } else if (!base.sn) base.cfg.mute = 1;
  base.activeRun = sanitizeRunSnapshot(raw.activeRun);
  if (!base.u[base.selectedSoul]) base.selectedSoul = 0;
  return base;
}

/* ---------- Player derived stats, attributes, talents, levels ---------- */
const attr = k => (P && P.attrs && P.attrs[k]) || 0;
const gmod = k => (P && P.gb && P.gb.mods && P.gb.mods[k]) || 0;
const gflag = k => Boolean(P && P.gb && P.gb.flags && P.gb.flags[k]);
function discoverMemory(id) {
  if (!S.memories) S.memories = {};
  const m = MEMORIES[id];
  if (!m) return false;
  if (S.memories[m.id]) return false;
  S.memories[m.id] = 1;
  if (P) P.so += 3;
  toast('Memória descoberta: ' + m.title, 'epic');
  saveState();
  return true;
}

function talBonus(key) {
  if (!P) return 0;
  const soul = SOULS[P.soulId];
  if (!soul || !soul.talents || !P.tal) return 0;
  let s = 0;
  soul.talents.forEach((t, i) => { if (t.key === key) s += (P.tal[i] || 0) * t.per; });
  return s;
}

function recalcPlayer() {
  if (!P) return;
  P.gb = Equip.bonusOf(P.gear, P.equipped);
  const hpBonus = Math.floor(attr('vig') / 2) + Math.round(gmod('mh')) + Math.round(talBonus('hpAdd'));
  const spBonus = attr('agi') * 0.5 + gmod('sp') + talBonus('spAdd');
  const crBonus = attr('agi') * 0.0025 + attr('sort') * 0.004 + gmod('cr') + talBonus('crAdd') * 0.01;
  const ltBonus = attr('per') * 0.005 + gmod('lt');
  const lkBonus = attr('sort') * 0.012 + gmod('luck');
  // capture current bases (which include item pickups) and re-apply the new bonuses
  P.mhBase = (P.mh || 1) - (P.mhBonus || 0);
  P.spBase = (P.sp || 40) - (P.spBonus || 0);
  P.crBase = (P.cr || 0) - (P.crBonus || 0);
  P.ltBase = (P.lt || 1) - (P.ltBonus || 0);
  P.lkBase = (P.lk || 0) - (P.lkBonus || 0);
  P.mhBonus = hpBonus; P.spBonus = spBonus; P.crBonus = crBonus; P.ltBonus = ltBonus; P.lkBonus = lkBonus;
  P.mh = Math.max(1, P.mhBase + hpBonus);
  P.sp = Math.max(18, P.spBase + spBonus);
  P.cr = clamp(P.crBase + crBonus, 0, 0.9);
  P.lt = Math.max(0.45, P.ltBase + ltBonus);
  P.lk = Math.max(0, P.lkBase + lkBonus);
  P.apow = 1 + attr('int') * 0.03 + gmod('actPct') / 100 + talBonus('actPct') / 100;
  P.mh = Math.round(P.mh * 100) / 100;
  if (P.hp > P.mh) P.hp = P.mh;
  const newAr = Math.max(0, Math.round(gmod('ar')));
  const oldAr = P.gearAr || 0;
  if (newAr !== oldAr) { P.ar = Math.max(0, (P.ar || 0) + (newAr - oldAr)); P.gearAr = newAr; }
}

function xpNeeded(lvl) { return Math.round(18 + (lvl - 1) * 14 + (lvl - 1) * (lvl - 1) * 1.4); }
function gainXP(n) {
  if (!P || !run) return;
  n = Math.max(0, n) * (1 + talBonus('xpPct') / 100);
  P.xp += n;
  let ups = 0;
  while (P.xp >= xpNeeded(P.lvl) && P.lvl < 99) {
    P.xp -= xpNeeded(P.lvl); P.lvl++; P.ap++; ups++;
    if (P.lvl % 2 === 0) P.tp++;
  }
  if (ups) {
    P.hp = Math.min(P.mh, P.hp + ups);
    AudioEngine.sfx('levelup');
    spawnParticles(P.x, P.y, 24, '#f1c40f', 30, 95, 0.3, 0.8, 3);
    addFloat(P.x, P.y - 16, 'NIVEL ' + P.lvl + '!', '#f1c40f', -28, 1.1);
    toast(`Nível ${P.lvl}! +${ups} ponto(s) de atributo${P.tp ? ' · talentos disponíveis na pausa' : ''}`, 'legend');
    if (P.lvl >= 10) unlockAch(12);
  }
}

/* ---------- Gear operations ---------- */
function giveGear(it, silent = false) {
  if (!it || !P) return false;
  if (!Equip.sanitize(it)) return false;
  const used = new Set(P.gear.map(g => g.id));
  while (used.has(it.id)) it.id++;
  if (P.gear.length >= 30) {
    const v = Equip.salvageValue(it);
    P.co += v.coins; P.mats.ferro += v.ferro; P.mats.essencia += v.essencia;
    if (!silent) toast(`Inventário cheio: ${it.n} virou sucata (+$${v.coins})`, 'rare');
    return false;
  }
  P.gear.push(it);
  P.gearSeq = Math.max(P.gearSeq || 1, it.id + 1);
  Equip.nextSeq(P.gearSeq);
  S.stats.gearFound = (S.stats.gearFound || 0) + 1;
  if (!silent) {
    const r = RARITY_INFO[it.rarity] || RARITY_INFO.common;
    AudioEngine.sfx('gear');
    const cls = it.rarity === 'abissal' || it.rarity === 'mitico' || it.rarity === 'legend' ? 'legend' : (it.rarity === 'epico' ? 'epic' : 'rare');
    toast(`Equipamento [${r.label}]: ${it.n} — ${Equip.modLine(it)}`, cls);
  }
  saveRunSnapshot();
  return true;
}
function equipGear(id) {
  if (!P) return;
  const it = P.gear.find(g => g.id === id);
  if (!it) return;
  P.equipped[it.slot] = it.id;
  recalcPlayer();
  AudioEngine.sfx('gear');
  unlockAch(17);
  saveRunSnapshot();
  if (typeof UI !== 'undefined' && UI.pause) UI.pause('eq');
}
function unequipGear(slot) {
  if (!P) return;
  if (!P.equipped[slot]) return;
  P.equipped[slot] = null;
  recalcPlayer();
  saveRunSnapshot();
  UI.pause('eq');
}
function upgradeGear(id) {
  const it = P && P.gear.find(g => g.id === id);
  if (!it) return;
  if (it.up >= 5) return toast('Este equipamento já está no nível máximo.');
  const cost = Equip.upgradeCost(it);
  if (P.co < cost) return toast(`Moedas insuficientes ($${cost}).`);
  P.co -= cost;
  Equip.enhance(it);
  S.stats.gearUpgrades = (S.stats.gearUpgrades || 0) + 1;
  unlockAch(17);
  AudioEngine.sfx('item');
  toast(`${it.n} aprimorado para +${it.up}!`);
  recalcPlayer(); saveRunSnapshot(); UI.pause('eq');
}
function salvageGear(id) {
  const idx = P ? P.gear.findIndex(g => g.id === id) : -1;
  if (idx < 0) return;
  const it = P.gear[idx];
  for (const sk of Equip.SLOT_KEYS) if (P.equipped[sk] === id) P.equipped[sk] = null;
  const v = Equip.salvageValue(it);
  P.co += v.coins; P.mats.ferro += v.ferro; P.mats.essencia += v.essencia;
  P.gear.splice(idx, 1);
  recalcPlayer(); AudioEngine.sfx('hit');
  toast(`Desmontado: +$${v.coins}, +${v.ferro} ferro${v.essencia ? ' +' + v.essencia + ' essência' : ''}`);
  saveRunSnapshot(); UI.pause('eq');
}
function enchantGear(id) {
  const it = P && P.gear.find(g => g.id === id);
  if (!it) return;
  const cost = 8 + it.lvl * 2;
  if (P.co < cost) return toast(`Moedas insuficientes ($${cost}).`);
  if ((P.mats.essencia || 0) < 1) return toast('Requer 1 Essência (obtida ao desmontar itens raros).');
  P.co -= cost; P.mats.essencia--;
  const res = Equip.enchant(it);
  if (res === null) return toast('Este item não pode ser encantado.');
  AudioEngine.sfx('rareItem');
  toast(typeof res === 'string' && res.startsWith('Afiado') ? res : `Encantamento aplicado em ${it.n}!`);
  recalcPlayer(); saveRunSnapshot(); UI.pause('eq');
}
function purifyGear(id) {
  const it = P && P.gear.find(g => g.id === id);
  if (!it) return;
  if (!it.curse) return toast('Este item não está amaldiçoado.');
  if (P.co < 12 || (P.mats.essencia || 0) < 2) return toast('Purificação requer $12 e 2 Essências.');
  P.co -= 12; P.mats.essencia -= 2;
  Equip.purify(it);
  AudioEngine.sfx('synergy');
  toast(`Maldição removida de ${it.n}!`);
  recalcPlayer(); saveRunSnapshot(); UI.pause('eq');
}
function spendAttr(k) {
  if (!P || P.ap <= 0 || !ATTR_KEYS.includes(k)) return;
  P.ap--; P.attrs[k] = (P.attrs[k] || 0) + 1;
  recalcPlayer(); AudioEngine.sfx('item'); saveRunSnapshot(); UI.pause('attrs');
}
function spendTalent(i) {
  if (!P || P.tp <= 0) return;
  const soul = SOULS[P.soulId];
  if (!soul.talents || !soul.talents[i] || (P.tal[i] || 0) >= 3) return;
  P.tp--; P.tal[i] = (P.tal[i] || 0) + 1;
  recalcPlayer(); AudioEngine.sfx('item'); saveRunSnapshot(); UI.pause('tal');
}
