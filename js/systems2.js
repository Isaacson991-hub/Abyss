'use strict';
/* ============================================================================
   EXPANSION SYSTEMS 2/4 — PLAYER COMBAT, ELEMENTS, STATUSES, CORRUPTION
   ============================================================================ */
const _origCreateFreshPlayer = createFreshPlayer;
createFreshPlayer = function (soulId) {
  const p = _origCreateFreshPlayer(soulId);
  const meta = SOUL_META[soulId] || SOUL_META[0];
  p.attrs = Object.assign({}, meta.attrs);
  p.tal = [0, 0, 0]; p.lvl = 1; p.xp = 0; p.ap = 1; p.tp = 0;
  p.el = meta.el; p.gearEl = null; p.corr = 0; p.st = { bl: 0, po: 0, br: 0 };
  p.mats = { ferro: 0, essencia: 0, cinza: 0 };
  p.choices = []; p.qprog = {}; p.repeatPen = 0; p.lastActT = -99; p._dotAcc = 0; p._stepT = 0;
  p.mhBonus = 0; p.spBonus = 0; p.crBonus = 0; p.ltBonus = 0; p.lkBonus = 0; p.gearAr = 0;
  p.gear = []; p.equipped = {};
  Equip.SLOT_KEYS.forEach(k => { p.equipped[k] = null; });
  p.gb = { mods: {}, flags: {}, el: null, n: 0 };
  p.ar = (p.ar || 0) + (S.up.ar || 0);
  const st = Equip.gen(1, 'comum', 0, 'arma');
  st.n = st.base + ' do Despertar';
  st.desc = 'A arma que estava com você quando acordou no Vestíbulo.';
  p.gear.push(st); p.equipped.arma = st.id;
  p.gearSeq = Math.max(st.id + 1, Equip.getSeq());
  P = p;
  recalcPlayer();
  p.hp = p.mh;
  return p;
};

const _origCalcPlayerDamage = calcPlayerDamage;
calcPlayerDamage = function () {
  let d = _origCalcPlayerDamage() + attr('for') * 0.12 + gmod('dm');
  d *= 1 + (talBonus('dmgPct') + attr('int') * 0.4) / 100;
  if (P._act) d *= (P.apow || 1);
  d *= Math.max(0.55, 1 - (P.repeatPen || 0) * 0.05);
  return d;
};

const _origCalcFireRate = calcFireRate;
calcFireRate = function () {
  let ra = _origCalcFireRate();
  ra = ra / ((1 + attr('agi') * 0.02) * (1 + gmod('raPct') / 100));
  if (P.st && P.st.po > 0) ra *= 1.18;
  return Math.max(0.09, ra);
};

const _origFirePlayer = firePlayer;
firePlayer = function (dx, dy) {
  const m = (P.gb && P.gb.mods) || {}, f = (P.gb && P.gb.flags) || {};
  const sv = { pc: P.pc, bn: P.bn, hm: P.hm, mu: P.mu, lf: P.lf, ss: P.ss, bu: P.bu, ch2: P.ch2, po: P.po, mk: P.mk, aoe: P.aoe };
  P.pc += Math.round(m.pc || 0); P.bn += Math.round(m.bn || 0); P.hm += (m.hm || 0);
  P.mu = Math.min(6, P.mu + Math.round(m.mu || 0));
  P.lf += (m.lf || 0); P.ss += (m.ss || 0);
  if (f.burn) P.bu = 1;
  if (f.slow) P.ch2 = 1;
  if (f.poison) P.po = 1;
  if (f.mark) P.mk = 1;
  if (m.aoe) P.aoe = Math.max(P.aoe, m.aoe);
  const b0 = B.length;
  _origFirePlayer(dx, dy);
  const el = P.gearEl || P.el || 'fisico';
  const perMul = 1 + attr('per') * 0.01;
  for (let i = b0; i < B.length; i++) {
    const b = B[i];
    if (!b || !b.f) continue;
    b.el = el;
    if (b.crit) b.d *= perMul;
  }
  Object.assign(P, sv);
};

const _origTriggerActive = triggerActive;
triggerActive = function () {
  if (!run || pz || P.ac < 0 || !P) return;
  const act = ACTIVES[P.ac];
  if (!act || P.ch < act.cost) return;
  if (tm - (P.lastActT || -99) < 6) P.repeatPen = Math.min(8, (P.repeatPen || 0) + 1);
  else P.repeatPen = 0;
  P.lastActT = tm;
  if (P.repeatPen > 0) addFloat(P.x, P.y - 16, 'REPETICAO -' + P.repeatPen * 5 + '%', '#fb7185');
  P._act = 1;
  try { _origTriggerActive(); } finally { P._act = 0; }
};

const _origHurtPlayer = hurtPlayer;
hurtPlayer = function (n) {
  if (!run || !P || P.iv > 0 || P.dt > 0) return;
  const dodge = clamp(attr('per') * 0.008 + gmod('dodge') + talBonus('dodgeAdd') / 100, 0, 0.45);
  if (Math.random() < dodge) {
    addFloat(P.x, P.y - 12, 'ESQUIVA!', '#7fd1e8');
    AudioEngine.sfx('dodge');
    P.iv = 0.35;
    spawnParticles(P.x, P.y, 8, '#7fd1e8', 20, 55);
    return;
  }
  let dmg = Math.max(1, Math.round(n * curModeDef().dmg));
  const block = clamp(attr('res') * 0.012 + talBonus('resAdd') / 100, 0, 0.6);
  if (dmg > 1 && Math.random() < block) {
    dmg -= 1;
    addFloat(P.x, P.y - 14, 'BLOQUEIO', '#f1c40f');
    AudioEngine.sfx('parry');
    spawnParticles(P.x, P.y, 8, '#f1c40f', 20, 55);
  }
  if (P.corr > 0 && Math.random() < P.corr / 240) dmg += 1;
  _origHurtPlayer(dmg);
};

function addCorruption(n) {
  if (!P || !run || n <= 0) return;
  P.corr = clamp(P.corr + n, 0, 100);
}
function collapseCorruption() {
  if (!P || !run) return;
  P.corr = 48;
  P.hp -= 1.5;
  sh = 10; hitStop = 0.05;
  AudioEngine.sfx('curse');
  spawnParticles(P.x, P.y, 26, '#ff3b5c', 30, 95, 0.3, 0.8, 3);
  addFloat(P.x, P.y - 16, 'COLAPSO', '#ff3b5c', -28, 1.1);
  toast('Corrupção total! A escuridão cobrou seu preço.', 'epic');
  if (P.hp <= 0) triggerDeath('Consumido pela corrupção');
}
function applyBulletStatus(b) {
  if (!b || !b.st || !P || !run) return;
  if (b.st === 'br') { P.st.br = Math.max(P.st.br, 3); addFloat(P.x, P.y - 12, 'QUEIMANDO', '#ff7a45'); }
  else if (b.st === 'po') { P.st.po = Math.max(P.st.po, 4); addFloat(P.x, P.y - 12, 'ENVENENADO', '#3ddc97'); }
  else if (b.st === 'bl') { P.st.bl = Math.max(P.st.bl, 3); addFloat(P.x, P.y - 12, 'SANGRANDO', '#e04f6e'); }
  else if (b.st === 'co') { addCorruption(7 + F * 0.25); addFloat(P.x, P.y - 12, 'CORROMPIDO', '#ff3b5c'); }
}

function tickPlayerStatuses(dt) {
  if (!P || !run) return;
  const von = attr('von');
  for (const key of ['bl', 'po', 'br']) {
    if (P.st[key] > 0) {
      P.st[key] = Math.max(0, P.st[key] - dt * (1 + von * 0.02));
      const dps = key === 'bl' ? 0.4 : key === 'po' ? 0.32 : 0.45;
      P._dotAcc = (P._dotAcc || 0) + dps * dt;
      if (P._dotAcc >= 0.5) {
        P._dotAcc = 0;
        P.hp -= 0.5;
        addFloat(P.x, P.y - 10, '-0.5', key === 'po' ? '#3ddc97' : key === 'br' ? '#ff7a45' : '#e04f6e', -18, 0.5);
        if (P.hp <= 0) { triggerDeath('Sucumbiu aos males'); return; }
      }
    }
  }
  const reg = regionOf(F);
  if (reg && reg.hazard === 'corrupcao' && R && !R.cl) {
    addCorruption((0.9 + F * 0.05) * curModeDef().corr * dt * (1 - clamp(attr('res') * 0.02 + gmod('corrRes') / 100, 0, 0.8)));
  }
  if (P.corr >= 100) collapseCorruption();
  if (P.corr > 0 && R && R.cl) P.corr = Math.max(0, P.corr - dt * 0.35);
  if (P.repeatPen > 0) { P._repT = (P._repT || 0) + dt; if (P._repT > 2.2) { P._repT = 0; P.repeatPen--; } }
  // Enemy homing bullets steer toward the player
  if (P.iv <= 0) {
    for (const b of B) {
      if (b.f || !b.hm) continue;
      const s = Math.hypot(b.vx, b.vy) || 1;
      const a = Math.atan2(b.vy, b.vx);
      const want = Math.atan2(P.y - b.y, P.x - b.x);
      const diff = ((want - a + 9.4248) % 6.2832) - 3.1416;
      const na = a + clamp(diff, -dt * b.hm, dt * b.hm);
      b.vx = Math.cos(na) * s; b.vy = Math.sin(na) * s;
    }
  }
  if ((Input.getMove()[0] || Input.getMove()[1]) && P.dt <= 0) {
    P._stepT = (P._stepT || 0) - dt;
    if (P._stepT <= 0) { P._stepT = 0.34; AudioEngine.sfx('step'); }
  }
}
const _origUpdateGame = updateGame;
updateGame = function (dt) {
  if (!run || !P) return _origUpdateGame(dt);
  tickPlayerStatuses(dt);
  if (!run) return;
  _origUpdateGame(dt);
};
