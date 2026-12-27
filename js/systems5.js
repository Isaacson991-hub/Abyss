'use strict';
/* ============================================================================
   EXPANSION SYSTEMS 5/5 — NPCs, QUESTS, FACTIONS, AUDIO, RENDER OVERLAY
   ============================================================================ */
const NPCS = [
  { id: 0, name: 'Velho Candro', title: 'Cartógrafo das Cinzas', faction: 'cinzeiros', minFloor: 1, col: '#d6b06a',
    greet: '“Desenho mapas do que já queimou. O seu andar eu ainda não terminei.”' },
  { id: 1, name: 'Irmã Voss', title: 'Voz da Custódia', faction: 'custodia', minFloor: 3, col: '#a5b4fc',
    greet: '“As portas existem para serem vigiadas, não abertas. Mas eu curo quem insiste.”' },
  { id: 2, name: 'O Herege Mudo', title: 'Pregador da Fenda', faction: 'hereges', minFloor: 5, col: '#ff5e7e',
    greet: '“Ele não fala. Abre a palma da mão, e nela há uma boca.”' },
  { id: 3, name: 'Lírio', title: 'Aquela que Esqueceu', faction: 'semnome', minFloor: 8, col: '#94a3b8',
    greet: '“Você já teve um nome? Eu tinha. Acho que era bonito.”' },
  { id: 4, name: 'Tobias', title: 'Contrabandista de Almas', faction: 'cinzeiros', minFloor: 1, col: '#f1c40f',
    greet: '“Tudo tem preço aqui embaixo. Até a saída — mas essa eu não vendo.”' },
  { id: 5, name: 'A Voz do Poço', title: 'Oráculo Submerso', faction: 'semnome', minFloor: 10, col: '#3ddc97',
    greet: '“Falo de baixo d’água. Você escuta de cima da morte. Estamos quites.”' },
  { id: 6, name: 'Sir Aldric', title: 'O Rei Esquecido', faction: 'custodia', minFloor: 14, col: '#f1c40f',
    greet: '“Fui rei de um trono que nunca existiu. Ainda assim, meus votos valem.”' },
  { id: 7, name: 'Névoa', title: 'Tecelã de Máscaras', faction: 'hereges', minFloor: 12, col: '#f472b6',
    greet: '“Costuro rostos novos com linhas velhas. Qual você quer usar hoje?”' }
];
const QUESTS = {
  cartografia: { name: 'Cartografia das Cinzas', desc: 'Chegue ao Andar 8.', giver: 0, type: 'floor', need: 8, souls: 18, rep: { cinzeiros: 5 } },
  carne:       { name: 'A Carne Fala',           desc: 'Abata 25 criaturas.', giver: 2, type: 'kills', need: 25, souls: 20, rep: { hereges: 5 } },
  coroa:       { name: 'A Coroa Partida',        desc: 'Derrote O Último Rei (Andar 16).', giver: 6, type: 'boss', target: 15, need: 1, souls: 40, rep: { custodia: 10 } }
};
function addRep(f, n) {
  if (!S.factions[f]) S.factions[f] = 0;
  S.factions[f] = clamp(S.factions[f] + n, -100, 100);
  if (n) toast(`${FAC_INFO[f].name}: ${n > 0 ? '+' : ''}${n} de reputação`, 'lore');
}
function addFlag(c) {
  if (P && !P.choices.includes(c)) P.choices.push(c);
}
function questValue(q) {
  if (q.type === 'floor') return F;
  if (q.type === 'kills') return (P.qprog.kills || 0);
  if (q.type === 'boss') return (P.qprog['boss_' + q.target] || 0);
  return 0;
}
function checkQuestProgress() {
  if (!P || !run) return;
  for (const id in S.quests) {
    if (S.quests[id] !== 'active') continue;
    const q = QUESTS[id];
    if (!q) continue;
    if (questValue(q) >= q.need) {
      S.quests[id] = 'done';
      S.stats.questsDone = (S.stats.questsDone || 0) + 1;
      P.so += q.souls;
      for (const f in q.rep) addRep(f, q.rep[f]);
      AudioEngine.sfx('quest');
      toast(`Missão concluída: ${q.name} (+${q.souls} almas)`, 'legend');
      saveState();
    }
  }
}
function startQuest(id) {
  if (S.quests[id]) return;
  S.quests[id] = 'active';
  AudioEngine.sfx('quest');
  toast(`Nova missão: ${QUESTS[id].name} — ${QUESTS[id].desc}`, 'epic');
  saveState();
}

const Npc = (() => {
  function options(id) {
    const out = [];
    const add = (t, ok, fn) => out.push({ t, ok: ok !== false, fn });
    const coins = n => P.co >= n;
    if (id === 0) {
      add(`Revelar o mapa deste andar ($4)`, coins(4) && !P.qprog.candroMap, () => { P.co -= 4; P.qprog.candroMap = 1; for (const k in M) M[k].revealed = 1; addRep('cinzeiros', 2); AudioEngine.sfx('secret'); toast('Candro desenha o andar na sua memória.'); });
      add('Ouvir uma história das cinzas', !P.qprog.candroLore, () => { P.qprog.candroLore = 1; addRep('cinzeiros', 2); const pool = []; for (let i = 12; i < LORE.length; i++) if (!S.lore[i]) pool.push(i); if (pool.length) discoverLore(pk(pool)); else toast('“Você já ouviu tudo o que eu sabia.”'); });
      if (S.quests.cartografia === 'active') add('Perguntar sobre o mapa (missão)', true, () => toast('“Chegue ao Andar 8 e eu registro seu nome no mapa.”'));
      else if (!S.quests.cartografia) add('Aceitar a missão: Cartografia das Cinzas', true, () => startQuest('cartografia'));
    } else if (id === 1) {
      add('Doar $6 pela cura (2 vida, corrupção -40)', coins(6), () => { P.co -= 6; P.hp = Math.min(P.mh, P.hp + 2); P.corr = Math.max(0, P.corr - 40); addRep('custodia', 3); AudioEngine.sfx('heal'); toast('A irmã impõe as mãos frias. Você se sente limpo.'); });
      add('Fazer o voto de vigília', !P.qprog.vow, () => { P.qprog.vow = 1; addFlag('vow_vigil'); addRep('custodia', 8); P.tp++; AudioEngine.sfx('quest'); toast('Voto de vigília: +1 talento. A Custódia confia em você.', 'epic'); });
      add('Pedir absolvição (corrupção -60)', P.corr > 10, () => { P.corr = Math.max(0, P.corr - 60); addRep('custodia', 2); AudioEngine.sfx('lore'); toast('A corrupção recua um pouco.'); });
    } else if (id === 2) {
      add('Aceitar o dom da carne (+1,5 dano, +18 corrupção)', !P.qprog.flesh, () => { P.qprog.flesh = 1; P.dm += 1.5; addCorruption(18); addRep('hereges', 6); addFlag('flesh_gift'); AudioEngine.sfx('curse'); toast('A palma se fecha. Algo novo pulsa sob sua pele.', 'epic'); });
      add('Denunciá-lo à Custódia', !P.qprog.denounce, () => { P.qprog.denounce = 1; addRep('hereges', -10); addRep('custodia', 8); P.so += 6; addFlag('denounced_heretic'); toast('O Herege Mudo ri sem boca. A Custódia agradece.'); });
      if (S.quests.carne === 'active') add('Perguntar sobre a carne (missão)', true, () => toast('“Abata 25 criaturas. A carne fala mais alto.”'));
      else if (!S.quests.carne) add('Aceitar a missão: A Carne Fala', true, () => startQuest('carne'));
    } else if (id === 3) {
      add('Ouvir o sussurro (rejeitar a luz)', !P.qprog.lilyWhisper, () => { P.qprog.lilyWhisper = 1; addFlag('reject_light'); addRep('semnome', 10); addCorruption(10); P.tp++; AudioEngine.sfx('curse'); toast('Você esquece a cor do céu. Ganha +1 talento.', 'epic'); });
      add('Devolver-lhe um nome', !P.qprog.lilyName, () => { P.qprog.lilyName = 1; addRep('semnome', -6); addRep('cinzeiros', 6); P.ap++; const pool = []; for (let i = 0; i < LORE.length; i++) if (!S.lore[i]) pool.push(i); if (pool.length) discoverLore(pk(pool)); AudioEngine.sfx('lore'); toast('Lírio chora. Você ganhou +1 atributo.', 'legend'); });
    } else if (id === 4) {
      add('Comprar elixir de cura ($5)', coins(5), () => { P.co -= 5; P.hp = Math.min(P.mh, P.hp + 2); addRep('cinzeiros', 1); AudioEngine.sfx('heal'); toast('Elixir: +2 de vida.'); });
      add('Vender 3 ferros por $7', (P.mats.ferro || 0) >= 3, () => { P.mats.ferro -= 3; P.co += 7; AudioEngine.sfx('coin'); toast('+$7'); });
      add('Comprar equipamento ($12)', coins(12), () => { P.co -= 12; addRep('cinzeiros', 1); giveGear(Equip.gen(F, null, 0.35)); });
    } else if (id === 5) {
      add('Perguntar sobre o Núcleo', !P.qprog.pitLore, () => { P.qprog.pitLore = 1; addRep('semnome', 2); P.so += 6; if (!S.lore[11]) discoverLore(11); else toast('“O Núcleo não é um monstro. É uma pergunta.” (+6 almas)'); });
      add('Entregar-se ao vazio (+2 dano, +25 corrupção)', !P.qprog.pitGift, () => { P.qprog.pitGift = 1; addFlag('embrace_famine'); addRep('semnome', 8); addCorruption(25); P.dm += 2; AudioEngine.sfx('curse'); toast('A Voz do Poço sorri com a sua boca.', 'epic'); });
    } else if (id === 6) {
      add('Prometer devolver a coroa', !P.qprog.aldricPromise, () => { P.qprog.aldricPromise = 1; addFlag('keep_crown'); addRep('custodia', 10); const g = Equip.gen(F, 'raro', 0.6); toast('Aldric entrega uma relíquia da guarda real.'); giveGear(g); });
      add('Tomar o trono para si', !P.qprog.aldricThrone, () => { P.qprog.aldricThrone = 1; addFlag('take_throne'); addRep('custodia', -10); addRep('semnome', 5); P.ap++; AudioEngine.sfx('curse'); toast('O trono aceita sua promessa. +1 atributo.', 'epic'); });
      if (S.quests.coroa === 'active') add('Perguntar sobre O Último Rei (missão)', true, () => toast('“Derrote O Último Rei no Andar 16 e traga de volta o que restar da coroa.”'));
      else if (!S.quests.coroa) add('Aceitar a missão: A Coroa Partida', true, () => startQuest('coroa'));
    } else if (id === 7) {
      add('Encantar uma peça equipada (grátis)', !P.qprog.nevoa, () => {
        const eq = P.gear.find(g => P.equipped[g.slot] === g.id);
        if (!eq) return toast('Equipe algo primeiro.');
        P.qprog.nevoa = 1; addRep('hereges', 5); Equip.enchant(eq); recalcPlayer(); AudioEngine.sfx('rareItem'); toast(`Névoa encanta ${eq.n}!`);
      });
      add('Trocar de máscara (-1 vida máx, +1 projétil)', !P.qprog.masked, () => { P.qprog.masked = 1; P.mhBase = Math.max(2, (P.mh - (P.mhBonus || 0)) - 1); P.mh = Math.max(1, P.mh - 1); P.mu = Math.min(4, P.mu + 1); addRep('hereges', 5); addFlag('masked'); AudioEngine.sfx('gear'); toast('Um rosto novo. +1 projétil, -1 vida máxima.', 'epic'); });
    }
    return out;
  }
  function choose(id, idx) {
    const opts = options(id);
    const o = opts[idx];
    if (!o || !o.ok) return;
    o.fn();
    saveRunSnapshot();
    if (pz && run) UI.npcDialog(id);
  }
  return { options, choose };
})();

function openNpcDialog(id) {
  if (!run || pz) return;
  const n = NPCS.find(x => x.id === id);
  if (!n) return;
  pz = 1;
  if (!S.npcsMet[id]) {
    S.npcsMet[id] = 1;
    S.codexNpcs[id] = 1;
    S.codexChars[n.name] = 1;
    saveState();
  }
  AudioEngine.ensure();
  AudioEngine.sfx('npc');
  Input.refreshTouchVisibility();
  UI.npcDialog(id);
}

/* ---------- Audio extensions: new SFX and per-region music tracks ---------- */
const _origSfx = AudioEngine.sfx;
AudioEngine.sfx = function (name) {
  if (!S.cfg.mute) {
    const A = AudioEngine;
    if (name === 'step') { A.noise(0.045, 360 + ri(0, 80), 0.05, 'lowpass'); return; }
    if (name === 'dodge') { A.tone(700, 0.09, 'sine', 0.14, 260); return; }
    if (name === 'parry') { A.tone(980, 0.08, 'square', 0.16, -300); A.noise(0.05, 2600, 0.12, 'highpass'); return; }
    if (name === 'gear') { A.tone(392, 0.09, 'triangle', 0.16, 60); A.tone(587, 0.14, 'triangle', 0.16, 80, 'sfx', 0.06); return; }
    if (name === 'quest') { [392, 523, 659, 784].forEach((f, i) => A.tone(f, 0.24, 'triangle', 0.18, 0, 'sfx', i * 0.08)); return; }
    if (name === 'levelup') { [440, 554, 659, 880, 1108].forEach((f, i) => A.tone(f, 0.2, 'sine', 0.2, 0, 'sfx', i * 0.055)); return; }
    if (name === 'open') { A.noise(0.12, 900, 0.16, 'bandpass'); A.tone(180, 0.16, 'sawtooth', 0.14, 90); return; }
    if (name === 'npc') { A.tone(330, 0.16, 'sine', 0.14, 40); A.tone(494, 0.2, 'sine', 0.12, 20, 'sfx', 0.08); return; }
    if (name === 'curse') { A.tone(70, 0.5, 'sawtooth', 0.28, -20); A.noise(0.4, 280, 0.2, 'lowpass'); return; }
    if (name === 'trap') { A.tone(140, 0.1, 'square', 0.18, -50); A.noise(0.08, 1400, 0.14, 'highpass'); return; }
    if (name === 'shard') { [659, 880, 1318].forEach((f, i) => A.tone(f, 0.3, 'sine', 0.2, 0, 'sfx', i * 0.09)); return; }
    if (name === 'region') { A.tone(98, 0.6, 'sine', 0.2, -20, 'mus'); A.tone(147, 0.7, 'triangle', 0.14, 20, 'mus', 0.12); return; }
  }
  return _origSfx(name);
};

/* One deterministic track per region (cycled from 8 hand-made patterns). */
function REGION_TRACK(f) {
  const idx = Math.max(0, ((f || 1) - 1) % 24);
  const patterns = [
    { tempo: 0.27, bass: [110,0,0,0, 98,0,0,0, 110,0,0,0, 82.4,0,0,0], lead: [0,0,440,0, 0,0,392,0, 0,330,0,0, 293,0,0,0], wave: 'triangle' },
    { tempo: 0.30, bass: [87.3,0,0,0, 87.3,0,98,0, 73.4,0,0,0, 82.4,0,0,0], lead: [0,0,0,349, 0,0,293,0, 0,0,261,0, 0,0,0,0], wave: 'sine' },
    { tempo: 0.25, bass: [98,0,116.5,0, 98,0,130.8,0, 87.3,0,110,0, 98,0,0,0], lead: [0,392,0,0, 0,349,0,392, 0,0,440,0, 0,392,0,0], wave: 'triangle' },
    { tempo: 0.24, bass: [65.4,0,0,0, 65.4,0,98,0, 73.4,0,0,0, 61.7,0,0,0], lead: [0,0,523,0, 0,0,440,0, 0,0,392,0, 349,0,0,0], wave: 'sine' },
    { tempo: 0.29, bass: [73.4,0,0,0, 82.4,0,0,0, 65.4,0,0,0, 73.4,0,87.3,0], lead: [0,0,0,329, 0,0,0,293, 0,0,261,0, 0,0,0,0], wave: 'triangle' },
    { tempo: 0.22, bass: [103.8,0,103.8,0, 92.5,0,103.8,0, 87.3,0,87.3,0, 110,0,98,0], lead: [415,0,0,466, 0,415,0,0, 370,0,415,0, 0,311,0,0], wave: 'triangle' },
    { tempo: 0.21, bass: [58.3,0,0,58.3, 65.4,0,0,0, 55,0,55,0, 61.7,0,0,0], lead: [0,0,440,0, 0,0,392,0, 0,330,0,392, 0,0,440,0], wave: 'sine' },
    { tempo: 0.20, bass: [77.8,0,77.8,0, 77.8,0,103.8,0, 69.3,0,69.3,0, 87.3,0,82.4,0], lead: [311,0,370,0, 415,0,370,0, 311,0,277,0, 370,0,415,0], wave: 'sawtooth' }
  ];
  return patterns[idx % patterns.length];
}
const _origSetMood = AudioEngine.setMood;
let _lastMood = '';
AudioEngine.setMood = function (m) { _origSetMood(m); if (m === 'explore' && _lastMood === 'explore') { /* keep */ } _lastMood = m; };

/* ---------- Renderer overlay: region ambience, fog, corruption, HUD extras ---------- */
(function () {
  const _origDraw = Renderer.drawGameScene;
  const motes = Array.from({ length: 34 }, () => ({
    x: rnd(0, W), y: rnd(0, H), vx: rnd(-8, 8), vy: rnd(-14, 6), sz: Math.random() < 0.75 ? 1 : 2, ph: rnd(0, 6.28)
  }));
  function overlay() {
    if (!R || !P) return;
    const reg = regionOf(F);
    // Ambient particles by region
    const ambCols = {
      poeira: ['#b8a6d9', '#8a7fa8', '#d9c9f0'], cinza: ['#c8a07a', '#8a6a5a', '#ff9f43'], brasa: ['#ff7a45', '#ffd24a', '#ff3b5c'],
      spore: ['#3ddc97', '#7fd1e8', '#a6ffea'], neve: ['#e2e8f0', '#94a3b8', '#ffffff'], vazio: ['#8b5cf6', '#3ddc97', '#7fd1e8']
    }[reg.amb] || ['#b8a6d9'];
    for (const m of motes) {
      m.x += m.vx * 0.016 + Math.sin(tm + m.ph) * 0.15;
      m.y += m.vy * 0.016;
      if (m.y < -2) { m.y = H + 2; m.x = rnd(0, W); }
      if (m.y > H + 2) { m.y = -2; m.x = rnd(0, W); }
      if (m.x < -2) m.x = W + 2;
      if (m.x > W + 2) m.x = -2;
      X.globalAlpha = 0.22 + 0.22 * Math.sin(tm * 2 + m.ph);
      X.fillStyle = ambCols[(m.ph * 10 | 0) % ambCols.length];
      X.fillRect(m.x | 0, m.y | 0, m.sz, m.sz);
    }
    X.globalAlpha = 1;
    // Volumetric fog for fog regions
    if (reg.hazard === 'nevoa' && S.cfg.gfx > 0) {
      for (let i = 0; i < 3; i++) {
        const fy = 40 + i * 70 + Math.sin(tm * 0.4 + i) * 14;
        const g = X.createLinearGradient(0, fy, 0, fy + 46);
        g.addColorStop(0, 'rgba(160,190,200,0)');
        g.addColorStop(0.5, 'rgba(160,190,200,' + (0.07 + 0.03 * Math.sin(tm + i)) + ')');
        g.addColorStop(1, 'rgba(160,190,200,0)');
        X.fillStyle = g;
        X.fillRect(0, fy, W, 46);
      }
    }
    // Corruption vignette
    if (P.corr > 4) {
      const a = Math.min(0.55, P.corr / 100 * 0.5);
      const g = X.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, W * 0.68);
      g.addColorStop(0, 'rgba(255,59,92,0)');
      g.addColorStop(1, 'rgba(255,59,92,' + a.toFixed(3) + ')');
      X.fillStyle = g;
      X.fillRect(0, 0, W, H);
    }
    // Boss cinematic intro letterbox + intro quote
    if (bossBannerT > 0 && bossBannerObj) {
      const t = clamp(bossBannerT / 2.6, 0, 1);
      const hh = Math.round(26 * t);
      X.fillStyle = 'rgba(0,0,0,0.88)';
      X.fillRect(0, 0, W, hh);
      X.fillRect(0, H - hh, W, hh);
      if (bossBannerT < 2.2) {
        ART.pxText(X, (bossBannerObj.intro || '').slice(0, 62), W / 2, H - 22, '#e2daee', 'center', 1);
        ART.pxText(X, (bossBannerObj.intro || '').slice(62, 124), W / 2, H - 14, '#e2daee', 'center', 1);
      }
    }
    // HUD extras: XP / corruption / level / mode / statuses / quest
    if (S.cfg.gfx >= 0) {
      const xpPct = clamp(P.xp / xpNeeded(P.lvl), 0, 1);
      X.fillStyle = 'rgba(8,4,15,0.74)';
      X.fillRect(156, 17, 144, 19);
      X.fillStyle = '#241a36'; X.fillRect(158, 19, 96, 3);
      X.fillStyle = '#f1c40f'; X.fillRect(158, 19, Math.round(96 * xpPct), 3);
      ART.pxText(X, 'NV' + P.lvl, 257, 19, '#ffe066', 'left', 1);
      X.fillStyle = '#241a36'; X.fillRect(158, 24, 96, 3);
      X.fillStyle = P.corr >= 70 ? '#ff3b5c' : '#a855f7'; X.fillRect(158, 24, Math.round(96 * clamp(P.corr / 100, 0, 1)), 3);
      ART.pxText(X, 'CORR', 257, 24, P.corr >= 70 ? '#ff3b5c' : '#c084fc', 'left', 1);
      if (P.ap > 0 || P.tp > 0) ART.pxText(X, 'PTS:' + P.ap + '/' + P.tp, 156, 38, '#3ddc97', 'left', 1);
      // Status icons under health box
      let sx = 6, sy = 39;
      if (P.st.bl > 0) { ART.pxText(X, 'SANGRA', sx, sy, '#e04f6e', 'left', 1); sx += 26; }
      if (P.st.po > 0) { ART.pxText(X, 'VENENO', sx, sy, '#3ddc97', 'left', 1); sx += 26; }
      if (P.st.br > 0) { ART.pxText(X, 'QUEIMA', sx, sy, '#ff7a45', 'left', 1); sx += 26; }
      // Mode / NG+ / region
      const md = curModeDef();
      let tag = md.name.toUpperCase();
      if (runNg > 0) tag += ' NG+' + runNg;
      if (md.id !== 'normal' || runNg > 0) ART.pxText(X, tag, 306, H - 8, md.col, 'right', 1);
      for (const id in S.quests) {
        if (S.quests[id] === 'active') {
          ART.pxText(X, 'MISSAO: ' + QUESTS[id].desc.toUpperCase().slice(0, 34), 6, H - 22, '#3ddc97', 'left', 1);
          break;
        }
      }
    }
  }
  Renderer.drawGameScene = function () {
    if (!P || !run) { _origDraw(); return; }
    const lt0 = P.lt;
    const reg = regionOf(F);
    P.lt = lt0 * Math.max(0.7, 1 - P.corr * 0.003) * (reg.hazard === 'escuridao' ? 0.82 : 1);
    try { _origDraw(); } finally { P.lt = lt0; }
    try { overlay(); } catch (e) { /* never break the frame */ }
  };
})();

/* Periodic quest completion check (every 0.5 s while playing). */
const _origUpdateGame3 = updateGame;
updateGame = function (dt) {
  _origUpdateGame3(dt);
  if (run && P) {
    P._qc = (P._qc || 0) - dt;
    if (P._qc <= 0) { P._qc = 0.5; checkQuestProgress(); }
  }
};
