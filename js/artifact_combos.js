'use strict';
/* ============================================================================
   ARTIFACT COMBINATIONS — pair synergies, secret transformations, soul reactions
   Hidden until formed organically during runs; all discoveries persisted in
   S.discoveries and shown in the collection codex.
   ============================================================================ */
const ARTIFACT_PAIR_SYNERGIES = [
  { id: 'asyn_wick_echo',   name: 'Trio do Pavio',        parts: [['relic', 0], ['relic', 37]],
    desc: 'Pavio Longo + Eco: cada terceiro disparo dividido também queima mais fundo (+12% dano).',
    apply: p => { p.dm *= 1.12; } },
  { id: 'asyn_bone_needle', name: 'Agulha de Osso',       parts: [['relic', 4], ['relic', 74]],
    desc: 'Projétil Lento + Flecha de Luz: +2 perfurações e projéteis mais velozes.',
    apply: p => { p.pc += 2; p.ss += 24; } },
  { id: 'asyn_drum',        name: 'Tambor Infinito',      parts: [['relic', 6], ['relic', 51]],
    desc: 'Recarga Rápida + Eco do Tiro: recarga 25% mais rápida, +4 munição e o quinto tiro continua livre.',
    apply: p => { p.reloadDur *= 0.75; p.maxAmmo += 4; p.ammo = p.maxAmmo; p._relicEcoTiro = 1; } },
  { id: 'asyn_chamber',     name: 'Coro de Câmara',       parts: [['relic', 7], ['relic', 37]],
    desc: 'Munição Extra + Eco: +1 projétil e disparos ligeiramente mais curtos.',
    apply: p => { p.mu = Math.min(5, p.mu + 1); p.ra *= 0.92; p._relicEco = 1; } },
  { id: 'asyn_bloodlet',    name: 'Sangria',              parts: [['relic', 11], ['relic', 50]],
    desc: 'Fúria Baixa + Fio da Navalha: +8% crítico e 6% de cura ao abater.',
    apply: p => { p.cr = Math.min(0.9, p.cr + 0.08); p.vm = Math.min(0.5, (p.vm || 0) + 0.06); } },
  { id: 'asyn_storm2',      name: 'Tempestade Dupla',     parts: [['relic', 15], ['relic', 42]],
    desc: 'Corrente Elétrica + Raio em Cadeia: críticos sempre encadeiam.',
    apply: p => { p._relicChain = 1; p._relicRaioCadeia = 1; } },
  { id: 'asyn_well',        name: 'Poço Vivo',            parts: [['relic', 26], ['relic', 65]],
    desc: 'Aura de Vida + Bênção do Poço: +2 vida máxima e fontes curam ainda mais.',
    apply: p => { p.mh += 2; p.hp = Math.min(p.mh, p.hp + 2); p._relicBencaoPoco = 1; } },
  { id: 'asyn_fortress',    name: 'Fortaleza',            parts: [['relic', 33], ['relic', 52]],
    desc: 'Âncora + Muralha: +2 armadura e +8% dano.',
    apply: p => { p.ar += 2; p.dm *= 1.08; } },
  { id: 'asyn_apothecary',  name: 'Boticário',            parts: [['relic', 38], ['relic', 46]],
    desc: 'Purificação + Veneno Lento: curas limpam status e o veneno dura o dobro.',
    apply: p => { p._relicPurif = 1; p._relicVenenoLento = 1; } },
  { id: 'asyn_nighthunt',   name: 'Caçada Noturna',       parts: [['relic', 47], ['relic', 63]],
    desc: 'Sombras Longas + Olho do Corvo: +5% crítico e +30% dano pelas costas.',
    apply: p => { p.cr = Math.min(0.9, p.cr + 0.05); p._relicSombras = 1; p._relicOlhoCorvo = 1; } },
  { id: 'asyn_double',      name: 'Vulto Duplo',          parts: [['relic', 54], ['relic', 58]],
    desc: 'Fuga Rápida + Pele de Sombra: +12% esquiva e clone sombrio ao desviar.',
    apply: p => { p._dodgeBonus = (p._dodgeBonus || 0) + 0.12; p._relicPeleSombra = 1; } },
  { id: 'asyn_ash',         name: 'Segunda Cinza',        parts: [['relic', 67], ['relic', 78]],
    desc: 'Escudo de Cinzas + Último Suspiro: +1 vida e o escudo de cinzas se renova.',
    apply: p => { p.mh += 1; p.hp = Math.min(p.mh, p.hp + 1); p._relicEscudoCinzas = 1; } },
  { id: 'asyn_peace',       name: 'Paz de Ferro',         parts: [['relic', 72], ['relic', 76]],
    desc: 'Pele de Ferro + Purificação Total: +2 armadura e imunidade a status.',
    apply: p => { p.ar += 2; p._relicPurifTotal = 1; } },
  { id: 'asyn_echo_abs',    name: 'Eco Absoluto',         parts: [['item', 24], ['relic', 37]],
    desc: 'Eco Gêmeo + Eco: +25% chance de rajada dupla e +10% dano.',
    apply: p => { p.dbl = Math.min(0.75, (p.dbl || 0) + 0.25); p.dm *= 1.1; p._relicEco = 1; } },
  { id: 'asyn_corrupt_blast', name: 'Explosão Corrompida', parts: [['item', 30], ['relic', 45]],
    desc: 'Cetro Carmesim + Luz Corrompida: explosões maiores e fé sagrada corrompida.',
    apply: p => { p.aoe = Math.max(p.aoe || 0, 32); p._relicFogoSagrado = 1; p.dm *= 1.08; } },
  { id: 'asyn_twin_wick',   name: 'Pavio Duplo',           parts: [['item', 2], ['relic', 0]],
    desc: 'Pavio Curto + Pavio Longo: +15% dano e cadência contida (+10%).',
    apply: p => { p.dm *= 1.15; p.ra *= 0.9; } },
  { id: 'asyn_omniscient',  name: 'Onisciência',           parts: [['item', 29], ['relic', 17]],
    desc: 'Olho Onisciente + Olho do Abismo: +8% crítico, teleguiamento e mapa completo.',
    apply: p => { p.cr = Math.min(0.9, p.cr + 0.08); p.hm = (p.hm || 0) + 0.5; p.mapAll = 1; } },
  { id: 'asyn_cloak',       name: 'Manto de Sombras',      parts: [['item', 26], ['relic', 58]],
    desc: 'Manto Espectral + Pele de Sombra: dash solta projéteis e deixa clone atrativo.',
    apply: p => { p.dsh = 1; p._relicPeleSombra = 1; p._dodgeBonus = (p._dodgeBonus || 0) + 0.08; } },
  { id: 'asyn_venom',       name: 'Veneno Eterno',         parts: [['item', 21], ['relic', 46]],
    desc: 'Frasco Tóxico + Veneno Lento: tiros envenenam e o veneno dura o dobro.',
    apply: p => { p.po = 1; p._relicVenenoLento = 1; p.dm *= 1.08; } },
  { id: 'asyn_forge',       name: 'Forja em Chamas',       parts: [['item', 11], ['relic', 40]],
    desc: 'Anel Ardente + Chama Eterna: incendeia e deixa fogo no chão.',
    apply: p => { p.bu = 1; p._relicChamaEterna = 1; p.dm *= 1.08; } }
];

/* Secret artifact combinations: transform visuals of the listed artifacts. */
const ARTIFACT_SECRET_COMBOS = [
  { id: 'atr_ember_crown', name: 'Coroa de Brasas', parts: [['relic', 40], ['relic', 45], ['item', 11]],
    targets: ['relic:40', 'item:11'], aura: '#ff7a45',
    desc: 'A Chama Eterna e o Anel Ardente fundem-se numa coroa viva: +20% dano e +6% crítico.',
    apply: p => { p.dm *= 1.2; p.cr = Math.min(0.9, p.cr + 0.06); p.bu = 1; p._relicChamaEterna = 1; } },
  { id: 'atr_frozen_heart', name: 'Coração de Gelo Eterno', parts: [['relic', 41], ['relic', 68], ['item', 20]],
    targets: ['relic:41', 'relic:68'], aura: '#7fd1e8',
    desc: 'Presa Gélida e Lâmina de Gelo selam-se num cristal: +1 perfuração e +12% dano.',
    apply: p => { p.pc += 1; p.dm *= 1.12; p._relicLaminaGelo = 1; p._relicGeloQueb = 1; } },
  { id: 'atr_abyss_key', name: 'Chave do Sem-Fundo', parts: [['relic', 17], ['relic', 36], ['relic', 44]],
    targets: ['relic:36', 'relic:44'], aura: '#22d3ee',
    desc: 'Olho, Ponte e Vazio viram uma chave impossível: +1 perfuração, projéteis atravessam paredes e puxam inimigos.',
    apply: p => { p.pc += 1; p._relicPonte = 1; p._relicVazio = 1; p.hm = (p.hm || 0) + 0.6; } },
  { id: 'atr_dead_hour', name: 'Lâmina da Hora Morta', parts: [['relic', 16], ['relic', 34], ['relic', 75]],
    targets: ['relic:16', 'relic:75'], aura: '#3ddc97',
    desc: 'Relógio Quebrado e Maldição do Tempo fundem-se: o tempo lento dura mais e o disparo acelera (+6%).',
    apply: p => { p.ra *= 0.94; p._relicTimeSlow = 1; p.dm *= 1.1; } },
  { id: 'atr_bone_choir', name: 'Coro de Ossos', parts: [['relic', 21], ['relic', 37], ['item', 7]],
    targets: ['relic:37', 'item:7'], aura: '#3ddc97',
    desc: 'Eco do Vazio e Tridente cantam juntos: +1 projétil, recarga de habilidade e cada terceiro tiro divide-se.',
    apply: p => { p.mu = Math.min(6, p.mu + 1); p._relicEcho = 1; p._relicEco = 1; p.ch = Math.min(9, (p.ch || 0) + 1); } },
  { id: 'atr_widow_veil', name: 'Véu da Viúva', parts: [['relic', 26], ['relic', 43], ['relic', 65]],
    targets: ['relic:43', 'relic:65'], aura: '#c9c1d9',
    desc: 'Aura de Vida, Sangue Vivo e Bênção do Poço tecem um véu: +2 vida máxima e +8% vampirismo.',
    apply: p => { p.mh += 2; p.hp = Math.min(p.mh, p.hp + 2); p.vm = Math.min(0.5, (p.vm || 0) + 0.08); p._relicSangueVivo = 1; p._relicBencaoPoco = 1; } },
  { id: 'atr_gear_heart', name: 'Coração de Engrenagens', parts: [['relic', 6], ['relic', 21], ['relic', 54]],
    targets: ['relic:6', 'relic:54'], aura: '#d99a4e',
    desc: 'Recarga Rápida, Eco do Vazio e Fuga Rápida encaixam: recarga e dash mais curtos, +4 munição.',
    apply: p => { p.reloadDur *= 0.7; p.dcd *= 0.8; p._relicEcho = 1; p.maxAmmo += 4; p.ammo = p.maxAmmo; } },
  { id: 'atr_profane_seal', name: 'Selo Profano Maior', parts: [['relic', 22], ['relic', 64], ['relic', 75], ['relic', 2]],
    targets: ['relic:22', 'relic:64'], aura: '#a855f7',
    desc: 'As três maldições e a Marca do Caçador formam um selo maior: +25% dano, +8% crítico e tiros marcam.',
    apply: p => { p.dm *= 1.25; p.cr = Math.min(0.9, p.cr + 0.08); p.mk = 1; } }
];

/* Per-soul item affinities: special reaction + real effect once per run */
const ITEM_SOUL_AFFINITY = [
  { soul: 0,  item: 19, name: 'A Vela que Restou', line: 'Você não tem nome, mas ainda sabe acender uma vela.', apply: p => { p.lt += 0.15; p.ar += 1; } },
  { soul: 1,  item: 3,  name: 'Passos que Voltam', line: 'As duas metades finalmente aprendem a correr juntas.', apply: p => { p.sp += 6; p._dodgeBonus = (p._dodgeBonus || 0) + 0.06; } },
  { soul: 2,  item: 11, name: 'Forja Acesa',       line: 'O anel esquenta na sua mão: a bigorna reconheceu o dono.', apply: p => { p.bu = 1; p.dm *= 1.08; } },
  { soul: 3,  item: 29, name: 'Olho Sem Pálpebra', line: 'Você já sabia o que o olho diria. Só queria ouvir de novo.', apply: p => { p.cr = Math.min(0.9, p.cr + 0.05); p.mapAll = 1; } },
  { soul: 4,  item: 15, name: 'Cálice que Lembra', line: 'O cálice bebe de você e devolve em dobro.', apply: p => { p.hp = Math.min(p.mh, p.hp + 1); p.arRegen = 1; } },
  { soul: 5,  item: 24, name: 'Eco em Dueto',      line: 'Dois tiros, duas vozes. O coro cresce.', apply: p => { p.dbl = Math.min(0.75, (p.dbl || 0) + 0.1); p.ch = Math.min(9, (p.ch || 0) + 1); } },
  { soul: 6,  item: 12, name: 'Pacto Assinado',    line: 'O pacto sombrio te reconhece: você é tinta dele.', apply: p => { p.dm *= 1.1; p.mh = Math.max(2, p.mh - 0); p.mk = 1; } },
  { soul: 7,  item: 27, name: 'A Hora Parada',     line: 'A ampulheta quebrada para de vazar quando você a segura.', apply: p => { p.slowB = 1; p.ch = Math.min(9, (p.ch || 0) + 1); p._relicTimeSlow = 1; } },
  { soul: 8,  item: 28, name: 'Coração que Desce', line: 'O Abismo te dá um coração novo. É quase uma gentileza.', apply: p => { p.mh += 1; p.hp = Math.min(p.mh, p.hp + 1); p.vm = Math.min(0.5, (p.vm || 0) + 0.05); } },
  { soul: 9,  item: 1,  name: 'Lágrima Guardada',  line: 'Você enxuga a lágrima antes de guardá-la. Já guardou outras assim.', apply: p => { p.dm *= 1.08; p.mh += 1; p.hp = Math.min(p.mh, p.hp + 1); } },
  { soul: 10, item: 26, name: 'Manto que Atravessa', line: 'O manto vira porta quando você desvia.', apply: p => { p.dsh = 1; p._dodgeBonus = (p._dodgeBonus || 0) + 0.08; } },
  { soul: 11, item: 7,  name: 'Três Fios',          line: 'O tridente é só mais um fio bem esticado. Você puxa.', apply: p => { p.mu = Math.min(6, p.mu + 1); p.cr = Math.min(0.9, p.cr + 0.04); } },
  { soul: 12, item: 13, name: 'Coroa Reforjada',    line: 'A coroa rachada não te obedece; você obedece a ela. E ela te recompensa.', apply: p => { p.sm = Math.min(10, p.sm * 1.5); p.dm *= 1.1; } }
];

/* Per-soul reactions to ITEM families (fallback default otherwise). */
const ITEM_SOUL_REACTIONS = [
  { default: 'A vela estremece. O objeto parece grande demais para mãos sem nome.', tags: { funeraria: 'Cheira a cera e a despedida. Você conhece os dois cheiros.' } },
  { default: 'A ferida da metade perdida pulsa quando o objeto a toca.', tags: { abissal: 'A outra metade já viu isto antes de você.' } },
  { default: 'A forja dentro do peito aprova o metal.', tags: { profana: 'O ferro amaldiçoado volta forjado nas suas mãos.' } },
  { default: 'Você já viu esta peça em sonho, sabia até onde ela estava.', tags: { temporal: 'O objeto tinha uma data. Você lembra dela.' } },
  { default: 'O cálice interior aceita mais um gole.', tags: { organica: 'Cabe. Sempre cabe.' } },
  { default: 'O objeto emite uma nota quando você o toca. Você a completa.', tags: { celestial: 'A luz canta junto. Ou você canta junto com ela.' } },
  { default: 'As runas se reescrevem quando seus dedos tocam o objeto.', tags: { profana: 'O objeto te lê e gosta do que lê.' } },
  { default: 'O objeto para de envelhecer na sua mão.', tags: { temporal: 'Você o encaixa entre dois batimentos do mundo.' } },
  { default: 'O objeto desce até você em vez de você subir até ele.', tags: { abissal: 'O fundo te reconhece como filho.' } },
  { default: 'Você limpa o objeto antes de guardá-lo. Já guardou coisas assim.', tags: { funeraria: 'Mais uma lembrança para a sala dos véus.' } },
  { default: 'O objeto brilha como uma porta que você ainda não abriu.', tags: { mecanica: 'Atravessar é a sua natureza.' } },
  { default: 'Fios invisíveis se enroscam no objeto. Você os afasta com o olhar.', tags: { profana: 'O feitiço tenta puxar seus fios. Você puxa os dele.' } },
  { default: 'O objeto não se curva. Você também não.', tags: { celestial: 'Luz é só mais uma forma de decreto.' } }
];

/* ---------- runtime ---------- */
function _artOwned(part) {
  if (!P) return false;
  if (part[0] === 'relic') return Array.isArray(P.relics) && P.relics.includes(part[1]);
  return Array.isArray(P.inv) && P.inv.includes(part[1]);
}
function _artPartKey(part) { return part[0] + ':' + part[1]; }
function _artPartName(part) {
  const m = (typeof AART !== 'undefined') && AART.CATALOG ? AART.CATALOG[_artPartKey(part)] : null;
  return m ? m.name : ('#' + part[1]);
}
function _artRecord(id, label) {
  if (typeof recordDiscovery === 'function') return recordDiscovery(id, label, 'legend');
  if (!S.discoveries) S.discoveries = {};
  if (S.discoveries[id]) return false;
  S.discoveries[id] = 1; try { saveState(); } catch (_) {}
  return true;
}
function _artBurst(col, big) {
  if (!P) return;
  try { FX.add('artAcquire', P.x, P.y, { col, r: big ? 58 : 40, life: big ? 0.85 : 0.6 }); } catch (_) {}
  try { FX.add('transform', P.x, P.y, { col, r: big ? 60 : 40, life: big ? 0.8 : 0.5 }); } catch (_) {}
  try { spawnParticles(P.x, P.y, big ? 30 : 18, col, 32, big ? 110 : 80, 0.3, 0.8, 3); } catch (_) {}
  try { if (typeof sh !== 'undefined') sh = Math.max(sh, big ? 12 : 6); } catch (_) {}
}

function processArtifactCombos() {
  if (!P || !run) return;
  if (!S.discoveries) S.discoveries = {};
  if (!P._artSynFlags) P._artSynFlags = {};
  if (!P._artTransforms) P._artTransforms = {};
  let changed = false;

  /* 1. Pair synergies */
  for (const syn of ARTIFACT_PAIR_SYNERGIES) {
    if (P._artSynFlags[syn.id]) continue;
    if (!syn.parts.every(_artOwned)) continue;
    P._artSynFlags[syn.id] = 1;
    try { syn.apply(P); } catch (e) { console.error('art syn apply', e); }
    if (typeof recalcPlayer === 'function') recalcPlayer();
    if (P.hp > P.mh) P.hp = P.mh;
    _artRecord(syn.id, null);
    try { toast(`Combinação: ${syn.name} — ${syn.desc}`, 'legend'); } catch (_) {}
    try { AudioEngine.sfx('synergy'); } catch (_) {}
    _artBurst('#ffe066', false);
    changed = true;
  }

  /* 2. Secret combos → visual transformations + effects */
  for (const c of ARTIFACT_SECRET_COMBOS) {
    if (!c.parts.every(_artOwned)) continue;
    const isNew = !S.discoveries[c.id];
    if (!P._artTransforms[c.id]) {
      P._artTransforms[c.id] = 1;
      for (const tk of c.targets) P._artTransforms[tk] = c.id;
      try { c.apply(P); } catch (e) { console.error('art combo apply', e); }
      if (typeof recalcPlayer === 'function') recalcPlayer();
      if (P.hp > P.mh) P.hp = P.mh;
      changed = true;
      if (isNew) {
        _artRecord(c.id, null);
        try { toast(`Combinação secreta! ${c.name} — ${c.desc}`, 'legend'); } catch (_) {}
        try { AudioEngine.sfx('transform'); } catch (_) {}
        _artBurst(c.aura || '#ff6bd6', true);
        try { FX.add('awaken', P.x, P.y, { col: c.aura || '#ff6bd6', r: 52, life: 0.7 }); } catch (_) {}
      } else {
        try { toast(`Transformação reativada: ${c.name}`, 'synergy'); } catch (_) {}
      }
    }
  }

  /* 3. Soul–item affinity + per-soul item reactions */
  const sid = Math.max(0, Math.min(12, P.soulId | 0));
  if (!P._itemReactSeen) P._itemReactSeen = {};
  for (const id of (P.inv || [])) {
    const key = 'item:' + id;
    if (P._itemReactSeen[key]) continue;
    P._itemReactSeen[key] = 1;
    const aff = ITEM_SOUL_AFFINITY.find(a => a.soul === sid && a.item === id);
    if (aff) {
      try { aff.apply(P); } catch (e) {}
      if (typeof recalcPlayer === 'function') recalcPlayer();
      if (P.hp > P.mh) P.hp = P.mh;
      try { toast(`${aff.name} — ${SOULS[sid].name}: “${aff.line}”`, 'legend'); } catch (_) {}
      _artRecord('areact_' + sid + '_' + id, null);
      try { AudioEngine.sfx('discovery'); } catch (_) {}
      _artBurst(AART.CATALOG[key] ? AART.CATALOG[key].colors.famCol : '#ffe066', false);
    } else {
      const r = itemReactionFor(sid, id);
      try { toast(`${SOULS[sid].name}: “${r}”`, 'lore'); } catch (_) {}
      _artRecord('areact_' + sid + '_' + id, null);
    }
  }

  if (changed) {
    try { saveState(); } catch (_) {}
  }
}
function itemReactionFor(soulId, itemId) {
  const m = AART.CATALOG['item:' + itemId];
  const table = ITEM_SOUL_REACTIONS[soulId] || ITEM_SOUL_REACTIONS[0];
  if (!m) return table.default;
  if (table.tags && table.tags[m.family]) return table.tags[m.family];
  return table.default;
}

/* ---------- discovery helpers ---------- */
function artComboFound(id) { return Boolean(S.discoveries && S.discoveries[id]); }
function artCombosFoundCount() {
  let n = 0;
  for (const s of ARTIFACT_PAIR_SYNERGIES) if (artComboFound(s.id)) n++;
  for (const c of ARTIFACT_SECRET_COMBOS) if (artComboFound(c.id)) n++;
  return n;
}
function artTransformedVisual(key) {
  for (const c of ARTIFACT_SECRET_COMBOS) {
    if (!c.targets.includes(key)) continue;
    if (!artComboFound(c.id)) continue;
    return { id: c.id, name: c.name, desc: c.desc, aura: c.aura };
  }
  return null;
}
function artIsTransformed(key) { return Boolean(artTransformedVisual(key)); }
function artFoundFor(key) {
  const out = [];
  for (const s of ARTIFACT_PAIR_SYNERGIES) {
    if (!artComboFound(s.id)) continue;
    if (s.parts.some(p => _artPartKey(p) === key)) out.push({ id: s.id, name: s.name, desc: s.desc, kind: 'pair' });
  }
  for (const c of ARTIFACT_SECRET_COMBOS) {
    if (!artComboFound(c.id)) continue;
    if (c.targets.includes(key) || c.parts.some(p => _artPartKey(p) === key)) out.push({ id: c.id, name: c.name, desc: c.desc, kind: 'secret' });
  }
  return out;
}
function artifactComboSummary() {
  const partsOf = c => c.parts.map(_artPartName).join(' + ');
  return {
    pairs: ARTIFACT_PAIR_SYNERGIES.map(s => ({ id: s.id, name: s.name, desc: s.desc, parts: partsOf(s), found: artComboFound(s.id) })),
    secrets: ARTIFACT_SECRET_COMBOS.map(c => ({ id: c.id, name: c.name, desc: c.desc, parts: artComboFound(c.id) ? c.parts.map(_artPartName).join(' + ') : '???', aura: c.aura, found: artComboFound(c.id), targets: c.targets }))
  };
}

/* ---------- hooks: process after every relic/item acquisition ---------- */
(function installArtifactComboHooks() {
  const prevRelic = giveRelic;
  giveRelic = function (id) {
    prevRelic(id);
    try { processArtifactCombos(); } catch (e) { console.error('artCombo relic', e); }
  };
  const prevItem = (typeof giveItem === 'function') ? giveItem : null;
  if (prevItem) {
    giveItem = function (id) {
      prevItem(id);
      try { processArtifactCombos(); } catch (e) { console.error('artCombo item', e); }
    };
  }
  const prevResume = (typeof resumeSavedRun === 'function') ? resumeSavedRun : null;
  if (prevResume) {
    resumeSavedRun = function () {
      prevResume();
      /* A resumed snapshot already contains the baked stats of combos/affinities
         that were active when it was saved. Mark them as applied so they are not
         stacked a second time, then process only genuinely new combinations. */
      if (P) {
        try {
          P._artSynFlags = P._artSynFlags || {};
          for (const syn of ARTIFACT_PAIR_SYNERGIES) if (syn.parts.every(_artOwned)) P._artSynFlags[syn.id] = 1;
          P._artTransforms = P._artTransforms || {};
          for (const c of ARTIFACT_SECRET_COMBOS) {
            if (!c.parts.every(_artOwned)) continue;
            P._artTransforms[c.id] = 1;
            for (const tk of c.targets) P._artTransforms[tk] = c.id;
          }
          P._itemReactSeen = P._itemReactSeen || {};
          for (const id of (P.inv || [])) P._itemReactSeen['item:' + id] = 1;
        } catch (_) {}
      }
      try { processArtifactCombos(); } catch (e) {}
    };
  }
})();

window.ARTIFACT_PAIR_SYNERGIES = ARTIFACT_PAIR_SYNERGIES;
window.ARTIFACT_SECRET_COMBOS = ARTIFACT_SECRET_COMBOS;
window.ITEM_SOUL_AFFINITY = ITEM_SOUL_AFFINITY;
window.ITEM_SOUL_REACTIONS = ITEM_SOUL_REACTIONS;
window.processArtifactCombos = processArtifactCombos;
window.itemReactionFor = itemReactionFor;
window.artifactComboSummary = artifactComboSummary;
window.artCombosFoundCount = artCombosFoundCount;
window.ART_COMBOS = {
  isTransformed: artIsTransformed,
  transformedVisual: artTransformedVisual,
  foundFor: artFoundFor,
  summary: artifactComboSummary,
  foundCount: artCombosFoundCount
};
