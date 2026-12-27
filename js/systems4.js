'use strict';
/* ============================================================================
   EXPANSION SYSTEMS 4/5 — WORLD: SPAWNS, FLOORS, SAVE/RESUME, DEATH, ENDINGS
   ============================================================================ */
let lastDeathInfo = { immediate: 0, lost: 0, permadeath: 0 };
let lastEnding = null;

const ENDINGS = [
  { id: 'farol', title: 'O Farol Aceso', text: 'Você sobe com a luz acesa. Atrás de você, o Abismo continua escuro — mas agora tem um caminho marcado. Outros virão. Alguns até voltarão.' },
  { id: 'coroa', title: 'A Coroa Partida', text: 'Você devolve ao Salão a coroa que nunca coube em uma cabeça só. Os vinte e quatro tronos continuam vazios, e por isso, pela primeira vez, estão em paz.' },
  { id: 'trono', title: 'O Trono Vazio', text: 'Você se senta. O trono o reconhece e o Abismo o obedece. Nos primeiro séculos você acha que venceu. Depois esquece por que desceu.' },
  { id: 'fome', title: 'A Fome SacIada', text: 'O Devorador tinha razão: você desceu fundo demais e comeu de tudo. Ao sair, não há mais um lado de fora. Só você, imenso e vazio, olhando para dentro.' },
  { id: 'cinzas', title: 'O Pacto das Cinzas', text: 'Os Cinzeiros cumprem a promessa: transformam o Abismo em um arquivo silencioso, onde nada se perde e nada vive. Você sai como o último documento a ser guardado.' },
  { id: 'vigilia', title: 'A Vigília Eterna', text: 'Você jura ficar. A Custódia lhe entrega as chaves que não abrem nada. Você vigia as portas para sempre, e cada alma que desce ouve seus passos e não sabe se são seus.' },
  { id: 'verdade', title: 'A Verdade do Abismo', text: 'Você leu todos os documentos, derrotou todos os guardiões e abriu o Verdadeiro Núcleo. Dentro não há monstro: há a pergunta, inteira, e você finalmente tem uma resposta. O Abismo se desfaz como uma pergunta respondida.' },
  { id: 'semnome', title: 'O Sem-Nome', text: 'Você recusa a luz. O Abismo sussurra seu nome verdadeiro e você o esquece de bom grado. Lá fora, ninguém lembra que você existiu — inclusive você.' }
];
const FAC_INFO = {
  cinzeiros: { name: 'Cinzeiros', desc: 'Arquivistas que querem preservar tudo, mesmo morto.' },
  custodia:  { name: 'Custódia',  desc: 'Guardas das portas que juram impedir a saída do que está embaixo.' },
  hereges:   { name: 'Hereges',   desc: 'Cultuam a carne, a fenda e o que a dor revela.' },
  semnome:   { name: 'Sem-Nome',  desc: 'Perderam o próprio nome e caçam quem ainda lembra do seu.' }
};

function collectShard(k) {
  const amt = Math.floor(k.amt || 0);
  if (S.lostShards && amt > 0) {
    S.lostShards = null;
    S.s += amt; S.stats.soulsEarned += amt;
    toast(`Fragmentos recuperados! +${amt} almas`, 'legend');
    AudioEngine.sfx('shard');
    spawnParticles(P.x, P.y, 26, '#ffe066', 30, 100);
    saveState();
  }
}

/* Region-specific enemy waves */
spawnWave = function (r, tough = false) {
  const reg = regionOf(F);
  const pool = (reg.enemies || [0]).slice();
  const mode = curModeDef();
  const count = tough ? Math.min(8, 3 + Math.floor(F / 3) + (mode.extraAtk ? 1 : 0)) : Math.min(8, ri(2, 3) + Math.floor(F / 2));
  for (let n = 0; n < count; n++) {
    let x, y, tries = 0;
    do {
      x = ri(2, r.w - 3) * TS + 8;
      y = ri(2, r.h - 3) * TS + 8;
      tries++;
    } while (tries < 45 && (r.g[Math.floor(y / TS) * r.w + Math.floor(x / TS)] !== 0 || Math.hypot(x - P.x, y - P.y) < 70));
    E.push(mkEnemy(pk(pool), x, y, tough && n === 0));
  }
};

/* Extra room content: gear pedestals, chests, shops, NPCs */
const _origSpawnRoomContent = spawnRoomContent;
spawnRoomContent = function (r) {
  _origSpawnRoomContent(r);
  const cx = (r.w * TS) / 2, cy = (r.h * TS) / 2;
  if (r.t === 't') {
    const g = Equip.gen(F, null, 0.4);
    r.it.push({ x: cx + 34, y: cy, i: -1, p: 0, gear: g });
    r.props.push({ k: 'chest', x: cx - 34, y: cy, used: 0, label: 'Baú Antigo' });
  } else if (r.t === 'x') {
    r.it.push({ x: cx + 32, y: cy, i: -1, p: 0, gear: Equip.gen(F, null, 0.9) });
  } else if (r.t === 'h') {
    const disc = 1 / (1 + Math.max(0, S.factions.cinzeiros) * 0.004);
    for (const dx of [-68, 68]) {
      const g = Equip.gen(F, null, 0.25);
      r.it.push({ x: cx + dx, y: cy + 6, i: -1, p: Math.max(5, Math.round(g.price * 1.15 * disc)), gear: g });
    }
    if (typeof npcPropFor === 'function') {
      const np = npcPropFor(r, 4);
      if (np) r.props.push(np);
    }
  } else if (r.t === 'e' && typeof npcPropFor === 'function') {
    if (Math.random() < 0.65) {
      const np = npcPropFor(r, -1);
      if (np) { r.props.push(np); r.props = r.props.filter(p => p.k === 'npc' || p.k === 'torch'); }
    }
  } else if (r.t === 'r' && Math.random() < 0.4 && typeof npcPropFor === 'function') {
    const np = npcPropFor(r, -1);
    if (np) r.props.push(np);
  }
};

function npcPropFor(r, forceId) {
  const reg = regionOf(F);
  let pool = NPCS.filter(n => n.minFloor <= F);
  if (forceId >= 0) { const n = NPCS.find(x => x.id === forceId); if (n && n.minFloor <= F) pool = [n]; else return null; }
  else {
    const fresh = pool.filter(n => !S.npcsMet[n.id]);
    if (fresh.length && Math.random() < 0.8) pool = fresh;
  }
  if (!pool.length) return null;
  const n = pk(pool);
  return { k: 'npc', npc: n.id, x: ((r.w * TS) / 2) + (forceId >= 0 ? -14 : 42), y: ((r.h * TS) / 2) - 26, used: 0, label: n.name + ' · ' + n.title };
}

/* Interact wrapper for NPCs and chests */
const _origInteractNearest = interactNearest;
interactNearest = function () {
  if (!run || pz || !nearInteract) return;
  const pr = nearInteract;
  if (pr.k === 'npc') { if (typeof openNpcDialog === 'function') openNpcDialog(pr.npc); return; }
  if (pr.k === 'chest') {
    if (pr.used) return toast('O baú já está vazio.');
    pr.used = 1;
    const coins = 5 + Math.floor(F * 1.5) + ri(0, 4);
    P.co += coins;
    P.mats.ferro += 1 + ri(0, 1);
    if (Math.random() < 0.5) P.mats.cinza += 1;
    if (Math.random() < 0.45) P.mats.essencia += 1;
    AudioEngine.sfx('open');
    spawnParticles(pr.x, pr.y, 16, '#f1c40f', 25, 70);
    toast(`Baú aberto: +$${coins}, materiais`, 'rare');
    if (Math.random() < 0.35) giveItem(-1);
    saveRunSnapshot();
    return;
  }
  const wasFountain = pr.k === 'fountain' && !pr.used;
  _origInteractNearest();
  if (wasFountain && pr.used && P) {
    P.corr = Math.max(0, P.corr - 35);
    addFloat(P.x, P.y - 16, 'CORRUPCAO -', '#7fd1e8');
  }
  saveRunSnapshot();
};

/* Regional hazards, traps, documents */
const _origGenFloor = Dungeon.genFloor;
Dungeon.genFloor = function (floorNum) {
  const m = _origGenFloor(floorNum);
  const reg = regionOf(floorNum);
  const mode = curModeDef();
  for (const k in m) {
    const r = m[k];
    const cx = r.w >> 1, cy = r.h >> 1;
    const trapBudget = (reg.hazard === 'espinhos' ? 2 : 0) + (mode.traps || 0) + (floorNum > 8 ? 1 : 0);
    if (trapBudget > 0 && (r.t === 'c' || r.t === 'd' || r.t === 'b')) {
      let placed = 0, tries = 0;
      while (placed < trapBudget && tries++ < 50) {
        const tx = ri(2, r.w - 3), ty = ri(2, r.h - 3);
        if (r.g[ty * r.w + tx] !== 0) continue;
        if (tx === cx || ty === cy) continue;
        if (Math.abs(tx - cx) <= 1 && Math.abs(ty - cy) <= 1) continue;
        r.g[ty * r.w + tx] = 6; placed++;
      }
    }
    if (r.t === 'c' && floorNum >= 2 && Math.random() < 0.18) {
      r.props.push({ k: 'monolith', x: cx * TS, y: cy * TS, loreId: ri(12, LORE.length - 1), used: 0, label: 'Documento Esquecido' });
    }
  }
  return m;
};

/* Boss rooms also drop equipment + materials */
const _origClearRoom = clearRoom;
clearRoom = function () {
  _origClearRoom();
  if (!R || !P) return;
  if (R.t === 'b' && !R._bossGear) {
    R._bossGear = 1;
    const cx = (R.w * TS) / 2, cy = (R.h * TS) / 2;
    R.it.push({ x: cx, y: cy + 30, i: -1, p: 0, gear: Equip.gen(F, null, 1.4) });
    R.pk.push({ x: cx - 30, y: cy + 22, k: 0 }, { x: cx + 30, y: cy + 22, k: 0 }, { x: cx, y: cy + 46, k: 1 });
    P.mats.essencia = (P.mats.essencia || 0) + 1 + Math.floor(F / 6);
    P.mats.ferro = (P.mats.ferro || 0) + 2;
    P.corr = Math.max(0, P.corr - 20);
    spawnParticles(cx, cy + 20, 22, '#ffe066', 25, 80);
  }
  saveRunSnapshot();
};

nextFloor = function () {
  M = Dungeon.genFloor(F);
  const start = M['3,3'];
  if (P.arRegen) P.ar = Math.min(10, P.ar + 1);
  if (P.crownRegen) P.hp = Math.min(P.mh, P.hp + 1);
  enterRoom(start, (start.w * TS) / 2, (start.h * TS) / 2);
  const reg = regionOf(F);
  toast(`Andar ${F}${endlessMode ? ' (Sem-Fim)' : '/' + TOTAL_FLOORS} · ${reg.name}`, 'rare');
  if (S.lostShards && S.lostShards.floor === F && P) {
    start.pk.push({ x: (start.w * TS) / 2 - 30, y: (start.h * TS) / 2, k: 2, amt: S.lostShards.amount });
    toast('Seus fragmentos perdidos ecoam neste andar. Encontre-os!', 'legend');
  }
  if (F >= 12) unlockAch(16);
  if (!endlessMode && S.modes.nightmare) { /* available */ }
  if (reg.hazard === 'corrupcao') toast('O ar deste lugar corrompe. Cuidado.', 'epic');
  else if (reg.hazard === 'escuridao') toast('A escuridão aperta a sua luz.', 'epic');
  AudioEngine.sfx('region');
  saveRunSnapshot();
};

saveRunSnapshot = function () {
  if (!run || !P || !R) return;
  const serializedM = {};
  for (const k in M) {
    const r = M[k];
    serializedM[k] = {
      x: r.x, y: r.y, w: r.w, h: r.h, t: r.t, tpl: r.tpl, d: [...r.d], cl: r.cl, v: r.v, revealed: r.revealed,
      g: [...r.g], props: r.props.map(p => Object.assign({}, p)),
      it: r.it.map(o => Object.assign({}, o)), pk: r.pk.map(p => Object.assign({}, p)),
      td: r.td, challengeState: r.challengeState, challengeWave: r.challengeWave
    };
  }
  const p = P;
  S.activeRun = {
    v: 3, F, endless: endlessMode ? 1 : 0, soulId: p.soulId, mode: runMode, ng: runNg,
    kills, runTime, secretsFound, curKey: R.x + ',' + R.y, M: serializedM,
    P: {
      x: p.x, y: p.y, hp: p.hp, mh: p.mh, mhBonus: p.mhBonus || 0, spBonus: p.spBonus || 0, crBonus: p.crBonus || 0,
      ltBonus: p.ltBonus || 0, lkBonus: p.lkBonus || 0,
      ar: p.ar, dm: p.dm, ra: p.ra, sp: p.sp, lf: p.lf, ss: p.ss, pc: p.pc, hm: p.hm, mu: p.mu, vm: p.vm, cr: p.cr, bn: p.bn,
      bu: p.bu, ch2: p.ch2, po: p.po, mk: p.mk, fl: p.fl, aoe: p.aoe, sm: p.sm, mag: p.mag, lk: p.lk, lt: p.lt,
      dbl: p.dbl, rev: p.rev, dsh: p.dsh, stunDash: p.stunDash, slowB: p.slowB, mapAll: p.mapAll, arRegen: p.arRegen, crownRegen: p.crownRegen,
      ac: p.ac, ch: p.ch, co: p.co, so: p.so, inv: [...p.inv], syns: [...p.syns], shots: p.shots,
      lvl: p.lvl, xp: p.xp, ap: p.ap, tp: p.tp, attrs: Object.assign({}, p.attrs), tal: [...p.tal], el: p.el, gearEl: p.gearEl,
      corr: p.corr, st: Object.assign({}, p.st), mats: Object.assign({}, p.mats),
      gear: p.gear.map(g => Object.assign({}, g)), equipped: Object.assign({}, p.equipped), gearSeq: p.gearSeq || 1,
      choices: [...(p.choices || [])], qprog: Object.assign({}, p.qprog || {}), gearAr: p.gearAr || 0,
      cadV: p.cadV || 2, relics: [...(p.relics || [])], maxAmmo: p.maxAmmo || 12, ammo: p.ammo == null ? 12 : p.ammo,
      reloadDur: p.reloadDur || 1.5, reloadT: p.reloadT || 0
    }
  };
  saveState();
};

resumeSavedRun = function () {
  const snap = sanitizeRunSnapshot(S.activeRun);
  if (!snap) { S.activeRun = null; saveState(); return toast('Partida salva não encontrada.'); }
  AudioEngine.ensure();
  F = snap.F; endlessMode = snap.endless; runMode = snap.mode || 'normal'; runNg = snap.ng || 0;
  kills = snap.kills; runTime = snap.runTime; secretsFound = snap.secretsFound; winT = 0;
  PT = []; FT = []; B = []; HAZ = []; E = [];
  P = createFreshPlayer(snap.soulId);
  Object.assign(P, snap.P);
  P.st = Object.assign({ bl: 0, po: 0, br: 0 }, snap.P.st || {});
  P.attrs = Object.assign({}, SOUL_META[snap.soulId].attrs, snap.P.attrs || {});
  P.mats = Object.assign({ ferro: 0, essencia: 0, cinza: 0 }, snap.P.mats || {});
  P.tal = snap.P.tal || [0, 0, 0];
  P.mhBonus = snap.P.mhBonus; P.spBonus = snap.P.spBonus; P.crBonus = snap.P.crBonus; P.ltBonus = snap.P.ltBonus; P.lkBonus = snap.P.lkBonus;
  P.gearAr = snap.P.gearAr || 0;
  recalcPlayer();
  if (P.hp <= 0) P.hp = Math.max(1, P.mh * 0.5);
  Equip.nextSeq(P.gearSeq || 1);
  M = {};
  for (const k in snap.M) M[k] = Object.assign({}, snap.M[k], { en: [], decals: [] });
  const cur = M[snap.curKey] || M['3,3'];
  if (!cur) { S.activeRun = null; saveState(); return toast('Mapa salvo inválido.'); }
  if (!cur.cl) cur.v = 0;
  run = 1; pz = 0;
  UI.close();
  Input.refreshTouchVisibility();
  enterRoom(cur, P.x, P.y);
  toast('Partida retomada!', 'rare');
};

startNewRun = function (soulId = S.selectedSoul, endless = false, mode = null) {
  AudioEngine.ensure();
  mode = MODES[mode] ? mode : (MODES[S.lastMode] ? S.lastMode : 'normal');
  if (!S.modes[mode]) mode = 'normal';
  runMode = mode; runNg = S.ngPlus || 0;
  S.selectedSoul = soulId; S.lastMode = mode;
  endlessMode = endless ? 1 : 0;
  F = endless ? TOTAL_FLOORS + 1 : 1;
  kills = 0; runTime = 0; secretsFound = 0; winT = 0;
  PT = []; FT = []; B = []; HAZ = []; E = [];
  S.stats.runs++;
  P = createFreshPlayer(soulId);
  run = 1; pz = 0;
  UI.close();
  Input.refreshTouchVisibility();
  nextFloor();
  const md = MODES[mode];
  if (md.permadeath) toast('MODO ABISMO: a morte é definitiva.', 'legend');
  else if (mode !== 'normal') toast('Modo ' + md.name + ' ativo: o mundo mudou.', 'epic');
  if (runNg > 0) toast(`New Game+ ${runNg}: o Abismo lembra de você.`, 'epic');
};

function recordHistory(win, cause, ending) {
  const d = new Date();
  const stamp = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  S.history.unshift({
    date: stamp, soul: P.soulId, win: win ? 1 : 0, floor: F, kills, items: P.inv.length,
    cause, endless: endlessMode ? 1 : 0, time: Math.round(runTime), mode: runMode, ng: runNg, ending: ending || ''
  });
  S.history = S.history.slice(0, 15);
}

triggerDeath = function (cause) {
  if (!run) return;
  run = 0; pz = 0;
  const md = curModeDef();
  S.stats.deaths++;
  const total = Math.max(0, Math.floor(P.so));
  let immediate, lost = 0;
  if (md.permadeath) {
    immediate = Math.floor(total * 0.25);
    S.stats.abyssDeaths = (S.stats.abyssDeaths || 0) + 1;
    S.lostShards = null;
  } else {
    immediate = Math.floor(total * 0.5);
    lost = total - immediate;
    if (lost > 0) S.lostShards = { amount: lost, floor: Math.min(TOTAL_FLOORS, Math.max(1, F)), mode: runMode };
  }
  lastDeathInfo = { immediate, lost, permadeath: md.permadeath ? 1 : 0, cause };
  S.s += immediate; S.stats.soulsEarned += immediate;
  if (endlessMode) S.endlessBest = Math.max(S.endlessBest, F);
  else S.b = Math.max(S.b, F);
  S.bestFloor = Math.max(S.bestFloor || 0, F);
  S.activeRun = null;
  recordHistory(false, cause);
  checkSoulUnlocks();
  saveState();
  AudioEngine.setMood('menu');
  AudioEngine.playStinger('die');
  Input.refreshTouchVisibility();
  UI.showEndScreen(false);
};

function computeEnding() {
  const ch = new Set([...(P.choices || []), ...Object.keys(S.choices || {})]);
  const loreN = Object.keys(S.lore).length;
  const bossesBeaten = Object.keys(S.bossKills || {}).filter(k => (S.bossKills[k] || 0) > 0).length;
  const fac = S.factions || {};
  if (loreN >= LORE.length && bossesBeaten >= 24) return ENDINGS[6];
  if (ch.has('take_throne')) return ENDINGS[2];
  if (ch.has('embrace_famine') || (P.corr >= 65 && (fac.semnome || 0) >= 10)) return ENDINGS[3];
  if (ch.has('reject_light') && (fac.semnome || 0) >= 10) return ENDINGS[7];
  if (ch.has('keep_crown')) return ENDINGS[1];
  if (ch.has('vow_vigil') && (fac.custodia || 0) >= 20) return ENDINGS[5];
  if ((fac.cinzeiros || 0) >= 25) return ENDINGS[4];
  return ENDINGS[0];
}

triggerVictory = function () {
  run = 0; pz = 0;
  S.stats.wins++;
  const bonus = 25 + Math.max(0, F - TOTAL_FLOORS) * 2;
  const total = P.so + bonus;
  S.s += total; S.stats.soulsEarned += total;
  if (!S.stats.fastestWin || runTime < S.stats.fastestWin) S.stats.fastestWin = Math.round(runTime);
  S.b = Math.max(S.b, TOTAL_FLOORS);
  S.bestFloor = Math.max(S.bestFloor || 0, F);
  S.endlessUnlocked = 1;
  S.modes.nightmare = 1;
  if (runMode !== 'normal') S.modes.abyss = 1;
  if (runNg > 0) { unlockAch(22); S.stats.ngWins = (S.stats.ngWins || 0) + 1; }
  if (runMode === 'hard') unlockAch(19);
  if (runMode === 'nightmare') unlockAch(20);
  if (runMode === 'abyss') unlockAch(21);
  if (!S.u[2]) { S.u[2] = 1; toast('Brasa desbloqueada!', 'epic'); }
  unlockAch(4);
  if (P.soulId === 1 || P.soulId === 2) unlockAch(11);
  for (const c of (P.choices || [])) S.choices[c] = 1;
  const ed = computeEnding();
  lastEnding = ed;
  S.endingsSeen[ed.id] = 1;
  S.stats.endings = Object.keys(S.endingsSeen).length;
  if (S.stats.endings >= 4) unlockAch(25);
  if (ed.id === 'verdade') unlockAch(23);
  S.activeRun = null;
  recordHistory(true, 'Fim: ' + ed.title, ed.title);
  checkSoulUnlocks();
  saveState();
  AudioEngine.setMood('menu');
  AudioEngine.playStinger('win');
  Input.refreshTouchVisibility();
  UI.showEndScreen(true);
};

function startNGPlus() {
  S.ngPlus = Math.min(20, (S.ngPlus || 0) + 1);
  runMode = 'normal';
  saveState();
  startNewRun(S.selectedSoul, false, 'normal');
}
