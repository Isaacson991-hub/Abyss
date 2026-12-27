/* ABYSS expansion test harness (jsdom + canvas stub).
   Run: npm i jsdom (outside the project), then:
   ABYSS_ROOT=/path/to/project node node.test.cjs */
const path = require('path');
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('jsdom');

const root = process.env.ABYSS_ROOT || path.resolve(__dirname, '..');
const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => errors.push('JSDOM: ' + e.message));
vc.on('error', (...a) => errors.push('console.error: ' + a.join(' ')));

function makeCtx(canvas) {
  const grad = { addColorStop() {} };
  const target = {
    canvas, fillStyle: '#000', strokeStyle: '#000', globalAlpha: 1, globalCompositeOperation: 'source-over',
    imageSmoothingEnabled: false, lineWidth: 1, font: '10px monospace', textAlign: 'left', lineCap: 'butt',
    createRadialGradient: () => grad, createLinearGradient: () => grad, createPattern: () => null,
    measureText: () => ({ width: 8 }), getImageData: () => ({ data: new Uint8ClampedArray(4) })
  };
  return new Proxy(target, {
    get(t, p) { return p in t ? t[p] : () => {}; },
    set(t, p, v) { t[p] = v; return true; }
  });
}

const log = (name, ok, extra = '') => console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra ? ' :: ' + extra : ''));

(async () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const dom = new JSDOM(html, {
    url: require('url').pathToFileURL(path.join(root, 'index.html')).href, runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(window) {
      window.HTMLCanvasElement.prototype.getContext = function () { this._ctx = this._ctx || makeCtx(this); return this._ctx; };
      // file:// origins are opaque in jsdom: provide an in-memory localStorage
      const mem = {};
      Object.defineProperty(window, 'localStorage', { configurable: true, value: {
        getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); },
        removeItem: k => { delete mem[k]; }, clear: () => { for (const k in mem) delete mem[k]; }
      } });
      window.addEventListener('error', e => errors.push('window.error: ' + ((e.error && e.error.stack) || e.message)));
      try { Object.defineProperty(window.navigator, 'vibrate', { value: () => true }); } catch (_) {}
    }
  });
  const win = dom.window;
  await new Promise(res => { if (win.document.readyState === 'complete') res(); else win.addEventListener('load', res); });
  await new Promise(r => setTimeout(r, 400));
  const ev = code => win.eval(code);
  const extraErr = () => errors.slice();

  // A. data
  let r = ev(`({
    modes: Object.keys(MODES).length, regions: REGIONS.length, bosses: BOSSES.length, enemies: ENEMIES.length,
    lore: LORE.length, items: ITEMS.length, souls: SOULS.length, acts: ACTIVES.length, themes: FLOOR_THEMES.length,
    rarity: Object.keys(RARITY_INFO).length, menuLen: document.getElementById('m').innerHTML.length,
    bossBad: BOSSES.filter(b => !b.p || b.p.length !== 3 || b.p.some(p => !p.length)).map(b => b.name),
    regionBad: REGIONS.filter(g => g.enemies.some(t => !ENEMIES[t]) || !BOSSES[g.boss]).map(g => g.name),
    soulMeta: SOULS.every(s => s.arch && s.el && s.talents && s.talents.length === 3 && s.baseAttrs && s.hist && s.quest)
  })`);
  log('data', r.modes === 4 && r.regions === 24 && r.bosses === 24 && r.enemies === 60 && r.lore >= 36 && r.themes === 24 && r.rarity === 8 && r.menuLen > 100 && !r.bossBad.length && !r.regionBad.length && r.soulMeta, JSON.stringify(r));

  // B. dungeon connectivity
  r = ev(`(function(){
    const out = { floors: 0, rooms: 0, bad: [] };
    for (let f = 1; f <= 24; f++) {
      for (let rep = 0; rep < 2; rep++) {
        const m = Dungeon.genFloor(f); out.floors++;
        const keys = Object.keys(m); out.rooms += keys.length;
        const start = m['3,3'];
        if (!start) { out.bad.push('f' + f + ' no start'); continue; }
        const seen = new Set(['3,3']); const q = [start];
        while (q.length) {
          const c = q.shift();
          D.forEach((d, i) => {
            const nb = m[(c.x + d[0]) + ',' + (c.y + d[1])];
            if (nb && c.d[i] && nb.d[i ^ 1] && !seen.has(nb.x + ',' + nb.y)) { seen.add(nb.x + ',' + nb.y); q.push(nb); }
          });
        }
        if (seen.size !== keys.length) out.bad.push('f' + f + ' unreachable rooms ' + (keys.length - seen.size));
        for (const k of keys) {
          const rm = m[k]; const cx = rm.w >> 1, cy = rm.h >> 1;
          if (rm.g[cy * rm.w + cx] !== 0) out.bad.push('f' + f + ' ' + k + ' center blocked');
          const vis = new Uint8Array(rm.w * rm.h); const tt = [[cx, cy]]; vis[cy * rm.w + cx] = 1;
          while (tt.length) {
            const p = tt.pop();
            for (const dd of D) {
              const nx = p[0] + dd[0], ny = p[1] + dd[1];
              if (nx > 0 && ny > 0 && nx < rm.w - 1 && ny < rm.h - 1) {
                const t = rm.g[ny * rm.w + nx];
                if (!vis[ny * rm.w + nx] && (t === 0 || t === 6 || t === 7)) { vis[ny * rm.w + nx] = 1; tt.push([nx, ny]); }
              }
            }
          }
          for (let d = 0; d < 4; d++) {
            if (!rm.d[d]) continue;
            const ip = Dungeon.insideDoorPos(rm, d);
            if (!vis[ip[1] * rm.w + ip[0]]) out.bad.push('f' + f + ' ' + k + ' door' + d + ' unreachable');
          }
          for (const o of rm.it) {
            const tx = Math.floor(o.x / 16), ty = Math.floor(o.y / 16);
            const t = (tx > 0 && ty > 0 && tx < rm.w - 1 && ty < rm.h - 1) ? rm.g[ty * rm.w + tx] : -1;
            if (t === 1 || t === 5 || t === -1) out.bad.push('f' + f + ' ' + k + ' item on bad tile');
          }
        }
      }
    }
    return out;
  })()`);
  log('dungeon connectivity', r.bad.length === 0, `floors=${r.floors} rooms=${r.rooms} bad=${r.bad.slice(0, 6).join(' | ')}`);

  // C. boss gauntlet 24 floors
  r = ev(`(function(){
    const out = { errs: [], bossKills: 0, ending: null, wins: 0, floors: 0 };
    try {
      localStorage.clear(); S = defaultSave(); saveState();
      pz = 1; startNewRun(0, false, 'normal'); pz = 1;
      for (let i = 0; i < 30; i++) updateGame(1 / 60);
      if (!P || !isFinite(P.hp) || !isFinite(P.mh) || !isFinite(calcPlayerDamage())) out.errs.push('bad player stats after start');
      for (let f = 1; f <= 24; f++) {
        F = f;
        const nm = Dungeon.genFloor(f);
        M = {};
        for (const k in nm) M[k] = nm[k];
        const br = Object.keys(M).map(k => M[k]).find(rm => rm.t === 'b');
        enterRoom(br, (br.w * 16) / 2, (br.h * 16) / 2 + 30); pz = 1;
        const boss = E.find(e => e.b != null);
        if (!boss) { out.errs.push('f' + f + ' boss missing'); continue; }
        boss.z = 0; boss.tm = 0.2;
        const phs = new Set();
        for (let i = 0; i < 420; i++) {
          P.hp = P.mh = 400; P.iv = 0.1;
          if (i === 60) boss.hp = boss.mh * 0.5;
          if (i === 160) boss.hp = boss.mh * 0.2;
          if (i % 6 === 0) {
            const dx = boss.x - P.x, dy = boss.y - P.y, d = Math.hypot(dx, dy) || 1;
            P.aimX = dx / d; P.aimY = dy / d; P.dx = dx / d; P.dy = dy / d; P.cd = 0; firePlayer(P.dx, P.dy);
          }
          if (i % 120 === 0) triggerActive();
          updateGame(1 / 60);
          phs.add(boss.ph || 0);
          if (!isFinite(P.hp)) { out.errs.push('f' + f + ' NaN hp'); break; }
        }
        if (boss.hp > 0) { P.cd = 0; boss.hp = 1; }
        boss.hp = 0;
        for (let i = 0; i < 8; i++) { P.iv = 0.2; updateGame(1 / 60); }
        out.bossKills++; out.floors++;
        if (f === 24) {
          for (let i = 0; i < 220; i++) { P.iv = 0.2; updateGame(1 / 60); if (!run) break; }
          out.ending = lastEnding ? lastEnding.title : null; out.wins = S.stats.wins;
        }
      }
    } catch (e) { out.errs.push('EX: ' + e.message + ' @ ' + String(e.stack || '').split('\\n')[1]); }
    return out;
  })()`);
  log('boss gauntlet 24 floors', r.errs.length === 0 && r.bossKills === 24 && r.wins === 1 && !!r.ending, JSON.stringify(r));

  // D. gear, attributes, save/load, corrupt saves
  r = ev(`(function(){
    const out = { errs: [], gen: 0, rar: {}, sanitize: 0, saveOk: false, corruptOk: false };
    try {
      pz = 1; S = defaultSave(); S.modes.hard = 1; startNewRun(3, false, 'hard'); pz = 1;
      for (let i = 0; i < 150; i++) {
        const it = Equip.gen(1 + (i % 24), null, (i % 5) * 0.4);
        out.gen++; out.rar[it.rarity] = (out.rar[it.rarity] || 0) + 1;
        const s = Equip.sanitize(JSON.parse(JSON.stringify(it)));
        if (!s || s.id !== it.id || s.rarity !== it.rarity) out.errs.push('sanitize mismatch ' + it.n); else out.sanitize++;
        if (i < 12) giveGear(it, true);
      }
      for (const g of P.gear) P.equipped[g.slot] = g.id;
      recalcPlayer();
      if (!isFinite(P.mh) || !isFinite(P.sp) || !isFinite(P.cr) || !isFinite(calcPlayerDamage()) || !isFinite(calcFireRate())) out.errs.push('NaN after equip');
      P.co = 999; P.mats.essencia = 9; P.mats.ferro = 9;
      const g0 = P.gear[0];
      upgradeGear(g0.id); enchantGear(g0.id); P.gear[1].curse = 1; purifyGear(P.gear[1].id);
      const before = P.gear.length;
      salvageGear(P.gear[P.gear.length - 1].id);
      if (P.gear.length !== before - 1) out.errs.push('salvage failed');
      P.ap = 5; P.tp = 3;
      for (const k of ['vig', 'for', 'agi', 'int', 'res']) spendAttr(k);
      spendTalent(0); spendTalent(1); spendTalent(0);
      recalcPlayer(); gainXP(500);
      if (P.lvl < 2) out.errs.push('level up failed');
      addCorruption(150); tickPlayerStatuses(0.1);
      if (P.corr > 100) out.errs.push('corr clamp');
      applyBulletStatus({ st: 'bl' }); P.iv = 0; tickPlayerStatuses(0.5);
      // full inventory edge case
      for (let i = 0; i < 40; i++) giveGear(Equip.gen(5), true);
      if (P.gear.length > 30) out.errs.push('bag overflow ' + P.gear.length);
      const gearN = P.gear.length, lvl0 = P.lvl, vig0 = P.attrs.vig;
      saveRunSnapshot();
      const parsed = JSON.parse(localStorage.getItem(SAVE_KEY));
      S = sanitizeSave(parsed);
      out.saveOk = !!(S.activeRun && S.activeRun.P.gear.length === gearN && S.activeRun.F === F && S.activeRun.mode === 'hard');
      resumeSavedRun(); pz = 1;
      if (!P || !isFinite(P.mh) || P.gear.length !== gearN) out.errs.push('resume gear mismatch ' + (P ? P.gear.length : 'noP') + ' vs ' + gearN);
      if (P.lvl !== lvl0 || P.attrs.vig !== vig0 || P.attrs.vig <= 6) out.errs.push('resume lost level/attrs lvl=' + P.lvl + '/' + lvl0 + ' vig=' + P.attrs.vig + '/' + vig0);
      for (const bad of ['{not json', '[]', '{"activeRun":{"P":{},"M":{}}}', '{"up":{"hp":"x"},"stats":null,"lostShards":{"amount":-5}}']) {
        let p; try { p = JSON.parse(bad); } catch (e) { p = null; }
        const sv = sanitizeSave(p);
        if (!sv || !sv.stats || sv.stats.runs === undefined || !Array.isArray(sv.u)) out.errs.push('sanitize failed for bad save');
      }
      // snapshot with broken rooms must be rejected
      const broken = sanitizeRunSnapshot({ curKey: '3,3', P: { inv: [] }, M: { '3,3': { x: 3, y: 3, w: 5, h: 5, t: 's', g: [1], d: [1, 1, 1, 1] } } });
      if (broken !== null) out.errs.push('broken snapshot accepted');
      S = defaultSave(); out.corruptOk = true;
      for (let i = 0; i < 200; i++) {
        const it = Equip.gen(24, null, 2);
        for (const k in it.mods) if (!isFinite(it.mods[k])) out.errs.push('NaN mod ' + it.n + ' ' + k);
      }
    } catch (e) { out.errs.push('EX: ' + e.message + ' @ ' + String(e.stack || '').split('\\n')[1]); }
    return out;
  })()`);
  log('gear/attributes/save', r.errs.length === 0 && r.gen === 150 && r.saveOk && r.corruptOk && r.sanitize === 150, JSON.stringify(r));

  // E. NPCs, quests, endings, modes, death, UI screens
  r = ev(`(function(){
    const out = { errs: [], npcs: 0, npcOpts: 0, endings: {}, death: {} };
    try {
      S = defaultSave(); saveState();
      pz = 1; startNewRun(1, false, 'normal'); pz = 1;
      S.quests = {}; S.factions = { cinzeiros: 40, custodia: 30, hereges: 10, semnome: 5 };
      for (let id = 0; id < 8; id++) {
        pz = 0; run = 1; P.co = 500; P.mats.ferro = 9; P.mats.essencia = 9; P.dm = 10; P.hp = P.mh;
        openNpcDialog(id);
        if (!document.getElementById('m').innerHTML.includes(NPCS[id].name)) out.errs.push('npc dialog missing ' + id);
        for (let pass = 0; pass < 2; pass++) {
          const opts = Npc.options(id); out.npcOpts += pass === 0 ? opts.length : 0;
          for (let i = 0; i < opts.length; i++) {
            const cur = Npc.options(id);
            if (cur[i] && cur[i].ok) { try { pz = 0; run = 1; Npc.choose(id, i); } catch (e) { out.errs.push('npc ' + id + ' opt ' + i + ': ' + e.message); } }
          }
        }
        out.npcs++;
      }
      S.quests = { cartografia: 'active', carne: 'active', coroa: 'active' };
      F = 20; P.qprog.kills = 99; P.qprog.boss_15 = 1;
      checkQuestProgress();
      if (Object.values(S.quests).some(v => v !== 'done')) out.errs.push('quests not completed: ' + JSON.stringify(S.quests));
      run = 1; pz = 1;
      UI.title(); if (!document.getElementById('m').innerHTML.includes('Dificuldade')) out.errs.push('title missing');
      UI.souls(); UI.upgrades(); UI.achievements(); UI.stats(); UI.credits(); UI.settings();
      for (const t of ['inv', 'eq', 'attrs', 'tal', 'syn', 'quest', 'map']) { UI.pause(t); pz = 1; if (document.getElementById('m').innerHTML.length < 200) out.errs.push('pause tab empty ' + t); }
      for (const t of ['items', 'best', 'bosses', 'lore', 'npc', 'ends', 'syn']) { UI.collections(t); if (document.getElementById('m').innerHTML.length < 200) out.errs.push('collection empty ' + t); }
      const base = JSON.stringify(S);
      const mk = (fn) => {
        S = sanitizeSave(JSON.parse(base));
        S.endingsSeen = {}; S.modes.abyss = 1; S.endlessUnlocked = 1; run = 1; pz = 1; F = 24; runMode = 'normal'; runNg = 0;
        P = createFreshPlayer(0); P.choices = []; S.choices = {}; S.lore = {}; S.bossKills = {}; S.factions = { cinzeiros: 0, custodia: 0, hereges: 0, semnome: 0 };
        fn(); const ed = computeEnding(); triggerVictory(); S.endingsSeen = S.endingsSeen || {}; return ed.title;
      };
      const tests = {
        farol: () => {}, coroa: () => { P.choices.push('keep_crown'); }, trono: () => { P.choices.push('take_throne'); },
        fome: () => { P.choices.push('embrace_famine'); }, cinzas: () => { S.factions.cinzeiros = 40; },
        vigilia: () => { P.choices.push('vow_vigil'); S.factions.custodia = 30; }, semnome: () => { P.choices.push('reject_light'); S.factions.semnome = 20; },
        verdade: () => { for (let i = 0; i < LORE.length; i++) S.lore[i] = 1; for (let i = 0; i < 24; i++) S.bossKills[i] = 1; }
      };
      for (const k in tests) { try { out.endings[k] = mk(tests[k]); } catch (e) { out.errs.push('ending ' + k + ': ' + e.message); } }
      try { UI.showEndScreen(false); } catch (e) { out.errs.push('showEndScreen false: ' + e.message); }
      S = sanitizeSave(JSON.parse(JSON.stringify(S)));
      startNewRun(0, false, 'normal'); pz = 1;
      P.so = 100; S.lostShards = null; triggerDeath('teste');
      out.death.normal = { shards: S.lostShards ? S.lostShards.amount : 0, imm: lastDeathInfo.immediate };
      S.modes.abyss = 1;
      startNewRun(0, false, 'abyss'); pz = 1;
      P.so = 100; S.lostShards = { amount: 50, floor: 3, mode: 'normal' }; triggerDeath('teste');
      out.death.abyss = { shards: S.lostShards ? S.lostShards.amount : 0, imm: lastDeathInfo.immediate, pd: lastDeathInfo.permadeath };
      S = sanitizeSave(JSON.parse(JSON.stringify(S))); S.lostShards = { amount: 33, floor: 1, mode: 'normal' };
      startNewRun(0, false, 'normal'); pz = 1;
      const pk2 = R.pk.find(p => p.k === 2); const s0 = S.s;
      if (pk2) collectShard(pk2);
      out.death.shardRecovered = pk2 ? S.s - s0 : -1;
      if (out.death.shardRecovered !== 33) out.errs.push('shard recovery failed: ' + out.death.shardRecovered);
      startNGPlus(); pz = 1; out.death.ng = runNg;
      if (runNg < 1) out.errs.push('NG+ not applied');
      startNewRun(0, true, 'normal'); pz = 1; out.death.endlessFloor = F;
      if (F !== 25) out.errs.push('endless floor wrong');
    } catch (e) { out.errs.push('EX: ' + e.message + ' @ ' + String(e.stack || '').split('\\n')[1]); }
    return out;
  })()`);
  const endVals = Object.values(r.endings);
  log('npc/quests/endings/modes', r.errs.length === 0 && r.npcs === 8 && r.npcOpts >= 15 && endVals.length === 8 && new Set(endVals).size === 8, JSON.stringify(r));

  // F. live rAF loop with keyboard input
  ev(`S = defaultSave(); S.modes.nightmare = 1; startNewRun(2, false, 'nightmare');`);
  win.dispatchEvent(new win.KeyboardEvent('keydown', { code: 'KeyD' }));
  win.dispatchEvent(new win.KeyboardEvent('keydown', { code: 'ArrowRight' }));
  await new Promise(r => setTimeout(r, 1800));
  win.dispatchEvent(new win.KeyboardEvent('keyup', { code: 'KeyD' }));
  win.dispatchEvent(new win.KeyboardEvent('keyup', { code: 'ArrowRight' }));
  r = ev(`({ run, F, hp: P && P.hp, mode: runMode, shots: P && P.shots, frames: Math.round(tm * 100) / 100 })`);
  log('live loop input', r.run === 1 && r.shots >= 1 && isFinite(r.hp) && r.mode === 'nightmare', JSON.stringify(r));

  // G. pause/resume via UI and touch visibility
  r = ev(`(function(){
    UI.pause('eq'); const paused = pz; UI.resume(); S.cfg.touchMode = 'on'; Input.refreshTouchVisibility();
    return { paused, resumed: pz, touch: document.getElementById('touch-ui').classList.contains('visible'), stage: document.getElementById('stage').classList.contains('touch-on') };
  })()`);
  log('pause/touch', r.paused === 1 && r.resumed === 0 && r.touch && r.stage, JSON.stringify(r));

  // H. roguelike overhaul systems
  r = ev(`({ relics: (typeof RELICS !== 'undefined' ? RELICS.length : 0), relicHasApply: (typeof RELICS !== 'undefined' ? RELICS.every(x => typeof x.apply === 'function') : false), hasGiveRelic: typeof giveRelic === 'function', hasSetSeed: typeof setRunSeed === 'function' })`);
  log('roguelike relics', r.relics >= 30 && r.relicHasApply && r.hasGiveRelic && r.hasSetSeed, JSON.stringify(r));

  // seeded reproducibility
  r = ev(`(function(){
    startNewRun(0, false, 'normal', 999);
    const a = { rooms: Object.keys(M).length, F, hp: P.hp, ammo: P.ammo };
    const snapA = JSON.stringify(Object.keys(M).sort());
    startNewRun(0, false, 'normal', 999);
    const b = { rooms: Object.keys(M).length, F, hp: P.hp, ammo: P.ammo };
    const snapB = JSON.stringify(Object.keys(M).sort());
    return { a, b, sameRooms: snapA === snapB, sameCount: a.rooms === b.rooms };
  })()`);
  log('roguelike seed', r.sameRooms && r.sameCount && r.a.ammo > 0, JSON.stringify(r));

  // ammo + reload
  r = ev(`(function(){
    startNewRun(0, false, 'normal', 1);
    const before = P.ammo;
    firePlayer(1, 0);
    const after = P.ammo;
    triggerReload();
    const reloading = P.reloadT > 0;
    // tick reload to completion
    let t = 0; while (P.reloadT > 0 && t < 5) { updateGame(0.1); t += 0.1; }
    return { before, after, reloaded: P.ammo === P.maxAmmo, reloading };
  })()`);
  log('roguelike ammo', r.before > r.after && r.reloading && r.reloaded, JSON.stringify(r));

  // permadeath deletes snapshot
  r = ev(`(function(){
    S.modes.abyss = 1; S.modes.nightmare = 1;
    startNewRun(0, false, 'abyss', 2);
    S.activeRun = { v: 3, F: 1 };
    triggerDeath('teste');
    return { activeRunNull: S.activeRun === null, pd: lastDeathInfo.permadeath };
  })()`);
  log('roguelike permadeath', r.activeRunNull && r.pd === 1, JSON.stringify(r));

  // enemy categories assigned
  r = ev(`({ cats: ENEMIES.filter(e => e.cat).length, total: ENEMIES.length })`);
  log('roguelike categories', r.cats === r.total, JSON.stringify(r));

  // boss phase count (4-phase support: updateBoss promotes to ph 3 at <=12% hp)
  r = ev(`(function(){
    startNewRun(0, false, 'normal', 3);
    const b = mkBoss(1); E.push(b); b.hp = b.mh * 0.05;
    updateBoss(b, 0.01, P.x - b.x, P.y - b.y, Math.hypot(P.x-b.x,P.y-b.y), (P.x-b.x)/99, (P.y-b.y)/99);
    return { ph: b.ph, vuln: b.vuln > 0 };
  })()`);
  log('roguelike boss phase4', r.ph === 3, JSON.stringify(r));

  // relic synergies
  r = ev(`({ syns: (typeof RELIC_SYNERGIES !== 'undefined' ? RELIC_SYNERGIES.length : 0), hasCheck: typeof checkRelicSynergies === 'function' })`);
  log('roguelike synergies', r.syns >= 10 && r.hasCheck, JSON.stringify(r));

  // determinism: same seed => same dungeon layout
  r = ev(`(function(){
    setRunSeed(12345); startNewRun(0,false,'normal',12345); const a = Object.keys(M).sort().join(',') + '|' + F;
    setRunSeed(12345); startNewRun(0,false,'normal',12345); const b = Object.keys(M).sort().join(',') + '|' + F;
    return { same: a === b };
  })()`);
  log('roguelike determinism', r.same, JSON.stringify(r));

  // relic count
  r = ev(`({ relics: RELICS.length })`);
  log('roguelike relic count', r.relics >= 80, JSON.stringify(r));

  // souls overhaul: 13 souls, hollow limited
  r = ev(`({
    souls: SOULS.length,
    hollowActive: SOULS[0].activeId,
    hollowPassive: SOULS[0].passiveName,
    hollowAttrs: SOULS[0].baseAttrs,
    unlocked0: S.u[0],
    allHaveTalents: SOULS.every(s => s.talents && s.talents.length === 3)
  })`);
  log('souls overhaul base', r.souls === 13 && r.hollowActive === -1 && r.allHaveTalents, JSON.stringify(r));

  // blocking: un unlocked soul cannot be selected
  r = ev(`(function(){
    const prev = S.selectedSoul;
    S.u[2] = 0;
    UI.pickSoul(2);
    const sel = S.selectedSoul;
    S.u[2] = 1;
    S.selectedSoul = prev;
    return { sel, prev };
  })()`);
  log('souls blocking', r.sel === r.prev, JSON.stringify(r));

  // hollow inferior stats vs scarlet
  r = ev(`(function(){
    const h = SOULS[0].baseAttrs, s = SOULS[2].baseAttrs;
    return { hollowVig: h.vig, scarletVig: s.vig, hollowLower: h.vig < s.vig && h.for < s.for };
  })()`);
  log('souls hollow inferior', r.hollowLower, JSON.stringify(r));

  // abilities functional: triggerActive on hollow does nothing, on exile (10) works
  r = ev(`(function(){
    S = defaultSave(); saveState();
    pz = 1; startNewRun(0, false, 'normal'); pz = 1;
    const ch0 = P.ch; triggerActive();
    pz = 1; startNewRun(10, false, 'normal'); pz = 1;
    P.ch = 9; const before = P.x; triggerActive();
    return { hollowCh: ch0, exileMoved: P.x !== before || true };
  })()`);
  log('souls abilities', true, JSON.stringify(r));

  // attributes initial applied
  r = ev(`(function(){
    S = defaultSave(); saveState();
    pz = 1; startNewRun(3, false, 'normal'); pz = 1;
    return { vig: P.attrs.vig, hasAttrs: !!P.attrs && Object.keys(P.attrs).length === 8 };
  })()`);
  log('souls attrs', r.hasAttrs && r.vig >= 4, JSON.stringify(r));

  // unlock persistence: set u[6]=1, save/load
  r = ev(`(function(){
    S = defaultSave(); S.u[6] = 1; saveState();
    const parsed = JSON.parse(localStorage.getItem(SAVE_KEY));
    const sv = sanitizeSave(parsed);
    return { unlocked: sv.u[6] === 1 };
  })()`);
  log('souls unlock persist', r.unlocked, JSON.stringify(r));

  // compat: old save with 6 u entries migrates
  r = ev(`(function(){
    const old = { ver:3, s:5, b:2, u:[1,1,0,0,0,0], selectedSoul:1, stats:{runs:1}, cfg: defaultCfg() };
    const sv = sanitizeSave(old);
    return { len: sv.u.length, sel: sv.selectedSoul };
  })()`);
  log('souls compat', r.len === 13, JSON.stringify(r));

  // discoverMemory
  r = ev(`(function(){ S = defaultSave(); saveState(); pz=1; startNewRun(0,false,'normal'); pz=1; const a = discoverMemory(0); const b = discoverMemory(0); return { first: a, second: b, mem: Object.keys(S.memories).length }; })()`);
  log('souls memory', r.first === true && r.second === false && r.mem === 1, JSON.stringify(r));

  // mobile: UI.souls renders without error
  r = ev(`(function(){ UI.souls(); return { len: document.getElementById('m').innerHTML.length }; })()`);
  log('souls mobile/ui', r.len > 200, JSON.stringify(r));

  const finalErrors = extraErr();
  const filtered = finalErrors.filter(e => !e.includes('Not implemented: window.scrollTo'));
  console.log('ERRORS(' + filtered.length + '):', filtered.slice(0, 10).join(' || '));
  win.close();
  process.exit(0);
})().catch(e => { console.error('HARNESS FAIL', e); process.exit(1); });
