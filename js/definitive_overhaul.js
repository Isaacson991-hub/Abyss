'use strict';
/* ============================================================================
   DEFINITIVE OVERHAUL — run telemetry & post-run report, synergy validation,
   world lore (boss backgrounds + region chapters), archive completion,
   and audio identity (24 unique region tracks, sanctum/final moods).
   Wraps existing systems; never replaces them. No new dependencies.
   ============================================================================ */

/* ---------- 1. WORLD LORE: 24 boss backgrounds + 24 region chapters ---------- */
const WorldLore = (() => {
  const BOSS_BACKGROUNDS = [
    'Antes de ser guarda, foi prisioneiro. Forjou as próprias correntes quando entendeu que o que vigiava não queria fugir — só queria ser esquecido.',
    'Nasceu quando o primeiro santo do santuário ficou tempo demais a olhar para o escuro. O escuro olhou de volta e ambos perderam as pálpebras.',
    'Não é o fundo do poço. É a pergunta que sobra quando todo o resto é retirado; o Soberano é apenas a boca que a repete.',
    'Rezava por uma catedral inteira. Quando a nave rachou, escolheu partir-se também — e cada pedaço ainda reza na direção de uma parede diferente.',
    'Regava o que ninguém queria lembrar. As raízes afogadas cresceram onde antes havia um altar, e ele aprendeu a tratar a saudade como planta.',
    'Cada moeda do Cofre era uma memória emprestada. Quando o empréstimo venceu, todas as vozes cobraram ao mesmo tempo.',
    'Foi o primeiro a recusar a coroa. Sentou-se ao lado do trono vazio para esperar um herdeiro — e o vazio aproveitou para se sentar dentro dele.',
    'O coração que a pedra ainda lembra de ter sido luz. Bate devagar para que os escombros não se esqueçam de ficar de pé.',
    'Governou uma cidade que já estava debaixo da terra. Continua assinando ordens para portas que não existem.',
    'As ondas do Mar de Ossos são costelas de algo enorme. A serpente é a única vértebra que não aprendeu a ficar imóvel.',
    'Escreveu livros que caem para cima. Procura um leitor que consiga ler de baixo para cima, e castiga quem tenta ao contrário.',
    'Ferreiro que prendeu o próprio mestre no ferro. Dizem que o ferro ainda está quente porque ele nunca parou de puxar o fole.',
    'Apontou as lentes para um céu que não existe mais. Viu a coisa que o Abismo teme, e escolheu ficar olhando para não dizer o nome.',
    'Coleciona rostos de visitantes. Um deles ainda se move quando ele esquece de o segurar.',
    'A ferida do mundo só se abriu por dentro. Não é uma criatura: é a dor de uma coisa que ainda não terminou de partir-se.',
    'Partiu a própria coroa para que ninguém suportasse o peso inteiro. Hoje vinte e três tronos vazios esperam por quem desça até ele.',
    'A máquina que mantém os escombros de pé. Cada engrenagem é uma lei antiga que já ninguém entende, mas que ninguém desliga.',
    'Do lado de fora das paredes, o vazio olha de volta. Devorar é a sua forma de ler o que existe.',
    'Esqueceu o próprio nome e passou a caçar quem ainda lembra. Se te ouvir dizer o teu, vai querer ficar com ele.',
    'Prende algo que nunca foi humano. Às vezes pergunta-se se a corrente é para o prisioneiro — ou para si próprio.',
    'Guarda como um vitral a última lembrança do mundo. Aquece as mãos de quem chega, mas não deixa ninguém voltar com ela.',
    'Reza para que tudo termine de uma vez. Ninguém sabe se as suas preces são uma despedida ou um pedido de socorro.',
    'Existia antes da primeira luz. Não odeia o som: ao contrário, acha-o tão estranho que precisa provar que o consegue apagar.',
    'A origem de tudo o que caiu. Dentro dele não há monstro: há a pergunta, inteira. Quem chega pode finalmente respondê-la.'
  ];
  const REGION_CHAPTERS = [
    'Capítulo I — O Vestíbulo: as portas estão submersas e alguém as fechou por dentro. Toda descida começa com um silêncio educado.',
    'Capítulo II — As Galerias: aqui o som morre antes do eco. Os corredores ensinam a andar sem pedir licença ao escuro.',
    'Capítulo III — O Arquivo: estantes queimadas guardam o que restou das leis antigas. As cinzas ainda têm autores.',
    'Capítulo IV — A Catedral: os vitrais racharam, mas continuam a rezar. A Abadessa ouviu cada reza e respondeu a todas ao mesmo tempo.',
    'Capítulo V — O Jardim: raízes afogadas crescem sobre um altar. O que se enterra aqui cresce; o Jardineiro apenas rega.',
    'Capítulo VI — O Cofre: cada moeda é um pedaço de memória emprestado. Ninguém sai daqui devendo menos do que entrou.',
    'Capítulo VII — O Trono: o assento do soberano que partiu a própria coroa. Vinte e três lugares continuam vazios de propósito.',
    'Capítulo VIII — O Núcleo: a pedra ainda lembra de ter sido luz. O coração bate devagar para não acordar nada.',
    'Capítulo IX — A Cidade Enterrada: praças cobertas de terra, com nomes ainda legíveis nas portas. O Prefeito assina decretos para fantasmas.',
    'Capítulo X — O Mar de Ossos: ondas imóveis feitas de costelas de algo enorme. A Serpente é a última vértebra teimosa.',
    'Capítulo XI — A Biblioteca: os livros caem para cima e escrevem sozinhos. O Bibliotecário procura quem leia na direção errada.',
    'Capítulo XII — As Correntes: ferro antigo pendurado do teto, ainda quente. O Forjador prendeu o mestre; o mestre prendeu o segredo.',
    'Capítulo XIII — O Observatório: lentes apontadas para um céu que não existe. O Astrônomo viu algo e prefere o silêncio a dizer o nome.',
    'Capítulo XIV — As Máscaras: um rosto para cada visitante, e nenhum pertence a quem o usa. O Rei das Máscaras esqueceu qual era o seu.',
    'Capítulo XV — A Fenda: a ferida do mundo aberta por dentro. Não sangra: ecoa.',
    'Capítulo XVI — O Salão dos Reis: vinte e quatro tronos, vinte e três vazios. O Último Rei partiu a coroa para ninguém suportar o peso inteiro.',
    'Capítulo XVII — O Coração da Ruína: a máquina que mantém de pé o que já caiu. As suas leis ninguém entende, mas ninguém desliga.',
    'Capítulo XVIII — O Abismo Exterior: do lado de fora das paredes, o vazio olha de volta. O Devorador lê o mundo engolindo-o.',
    'Capítulo XIX — Os Sem-Nome: quem esqueceu o próprio nome é caçado por esquecê-lo. O Sem-Nome ouve o teu antes de tu o dizeres.',
    'Capítulo XX — A Prisão Celestial: correntes prendem algo que nunca foi humano. O Guardião já não sabe qual lado da corrente é o de dentro.',
    'Capítulo XXI — A Última Memória: o último vitral do mundo, guardado como se pudesse quebrar. A Guardiã aquece as mãos de quem passa.',
    'Capítulo XXII — A Catedral do Fim: reza-se aqui para que tudo termine de uma vez. O Pontífice não sabe se são despedidas ou pedidos de socorro.',
    'Capítulo XXIII — Antes da Criação: sem pedra, sem ar, só a intenção de existir. O Silêncio Antes acha o som uma afronta que precisa apagar.',
    'Capítulo XXIV — O Verdadeiro Núcleo: a origem de tudo o que caiu. Dentro não há monstro: há a pergunta inteira, e uma resposta à espera.'
  ];
  function bossBackground(id) { return BOSS_BACKGROUNDS[id] || ''; }
  function regionChapter(idx) { return REGION_CHAPTERS[Math.max(0, Math.min(23, idx | 0))] || ''; }
  function validate() {
    const errs = [];
    if (BOSS_BACKGROUNDS.length !== 24) errs.push('boss backgrounds: ' + BOSS_BACKGROUNDS.length);
    if (REGION_CHAPTERS.length !== 24) errs.push('region chapters: ' + REGION_CHAPTERS.length);
    if (BOSS_BACKGROUNDS.some(t => !t || t.length < 30)) errs.push('boss background too short');
    if (REGION_CHAPTERS.some(t => !t || t.length < 30)) errs.push('region chapter too short');
    return { ok: errs.length === 0, errors: errs };
  }
  return { bosses: BOSS_BACKGROUNDS, regions: REGION_CHAPTERS, bossBackground, regionChapter, validate };
})();

/* ---------- 2. SYNERGY VALIDATION SYSTEM ---------- */
const SynergyValidator = (() => {
  function validate() {
    const errors = [], warnings = [];
    const has = name => { try { return eval('typeof ' + name) !== 'undefined'; } catch (_) { return false; } };
    const pairs = has('ARTIFACT_PAIR_SYNERGIES') ? ARTIFACT_PAIR_SYNERGIES : [];
    const secrets = has('ARTIFACT_SECRET_COMBOS') ? ARTIFACT_SECRET_COMBOS : [];
    const itemSyns = has('SYNERGIES') ? SYNERGIES : [];
    const affs = has('ITEM_SOUL_AFFINITY') ? ITEM_SOUL_AFFINITY : [];
    const reactions = has('ITEM_SOUL_REACTIONS') ? ITEM_SOUL_REACTIONS : [];
    const cat = has('ART_CATALOG') ? ART_CATALOG : {};
    const validPart = p => Array.isArray(p) && p.length === 2 && (p[0] === 'item' || p[0] === 'relic') &&
      Number.isInteger(p[1]) && (p[0] === 'item' ? (has('ITEMS') && p[1] >= 0 && p[1] < ITEMS.length) : (has('RELICS') && p[1] >= 0 && p[1] < RELICS.length)) &&
      Boolean(cat[p[0] + ':' + p[1]]);
    const ids = new Set();
    if (pairs.length !== 20) errors.push('esperadas 20 sinergias de par, encontradas ' + pairs.length);
    pairs.forEach((s, i) => {
      if (!s || !s.id || !s.name || !s.desc || typeof s.apply !== 'function') { errors.push('par ' + i + ' incompleto'); return; }
      if (ids.has(s.id)) errors.push('id de sinergia duplicado: ' + s.id);
      ids.add(s.id);
      if (!Array.isArray(s.parts) || s.parts.length < 2) errors.push('par ' + s.id + ' sem partes');
      else s.parts.forEach(p => { if (!validPart(p)) errors.push('par ' + s.id + ' com parte invalida: ' + JSON.stringify(p)); });
      if (Array.isArray(s.parts) && new Set(s.parts.map(p => p[0] + ':' + p[1])).size !== s.parts.length) errors.push('par ' + s.id + ' repete a mesma parte');
    });
    if (secrets.length !== 8) errors.push('esperadas 8 transformacoes secretas, encontradas ' + secrets.length);
    secrets.forEach((c, i) => {
      if (!c || !c.id || !c.name || !c.desc || typeof c.apply !== 'function') { errors.push('secreta ' + i + ' incompleta'); return; }
      if (ids.has(c.id)) errors.push('id de sinergia duplicado: ' + c.id);
      ids.add(c.id);
      if (!Array.isArray(c.parts) || c.parts.length < 2) errors.push('secreta ' + c.id + ' sem partes');
      else c.parts.forEach(p => { if (!validPart(p)) errors.push('secreta ' + c.id + ' com parte invalida: ' + JSON.stringify(p)); });
      if (!Array.isArray(c.targets) || !c.targets.length) errors.push('secreta ' + c.id + ' sem alvos visuais');
      else c.targets.forEach(t => { if (!cat[t]) errors.push('secreta ' + c.id + ' aponta para catalogo inexistente: ' + t); });
      if (!c.aura || !/^#[0-9a-f]{6}$/i.test(c.aura)) errors.push('secreta ' + c.id + ' sem aura valida');
    });
    if (itemSyns.length !== 8) errors.push('esperadas 8 sinergias de itens, encontradas ' + itemSyns.length);
    itemSyns.forEach((s, i) => {
      if (!s || !s.name || !s.desc || !Array.isArray(s.req) || s.req.length < 2) { errors.push('sinergia de item ' + i + ' incompleta'); return; }
      s.req.forEach(id => { if (!(has('ITEMS') && Number.isInteger(id) && id >= 0 && id < ITEMS.length)) errors.push('sinergia de item ' + i + ' referencia item invalido: ' + id); });
    });
    if (affs.length !== 13) errors.push('esperadas 13 afinidades alma-item, encontradas ' + affs.length);
    affs.forEach((a, i) => {
      if (!a || typeof a.apply !== 'function' || !a.name) { errors.push('afinidade ' + i + ' incompleta'); return; }
      if (!(has('SOULS') && Number.isInteger(a.soul) && a.soul >= 0 && a.soul < SOULS.length)) errors.push('afinidade ' + i + ' alma invalida');
      if (!(has('ITEMS') && Number.isInteger(a.item) && a.item >= 0 && a.item < ITEMS.length)) errors.push('afinidade ' + i + ' item invalido');
    });
    if (reactions.length !== 13) warnings.push('reacoes de alma: ' + reactions.length + ' (esperadas 13)');
    return {
      ok: errors.length === 0, errors, warnings,
      stats: { pairs: pairs.length, secrets: secrets.length, itemSynergies: itemSyns.length, soulAffinities: affs.length }
    };
  }
  return { validate };
})();

/* ---------- 3. RUN REPORT: telemetry + post-run summary ---------- */
const RunReport = (() => {
  function blank() {
    return { active: false, dealt: 0, taken: 0, kills: 0, elites: 0, bosses: [], roomsVisited: 0, roomsCleared: 0, secrets: 0, combos: 0, baseCombos: 0, baseSecrets: 0, cause: '' };
  }
  let r = blank();
  let last = null;
  const reset = () => {
    r = blank();
    r.active = true;
    r.baseCombos = (typeof artCombosFoundCount === 'function') ? artCombosFoundCount() : 0;
    r.baseSecrets = (typeof secretsFound !== 'undefined') ? secretsFound : 0;
  };
  function score(s) {
    return Math.round((s.floor || 0) * 35 + (s.bosses || []).length * 55 + (s.elites || 0) * 12 + (s.kills || 0) * 2 +
      (s.roomsCleared || 0) * 2 + (s.combos || 0) * 20 + (s.secrets || 0) * 25 +
      Math.min(150, Math.round((s.dealt || 0) / 25)) + (s.win ? 250 : 0));
  }
  function gradeFor(sc, win) {
    if (win && sc >= 700) return 'S';
    if (sc >= 520) return 'A';
    if (sc >= 340) return 'B';
    if (sc >= 180) return 'C';
    return 'D';
  }
  function summary(win) {
    const s = Object.assign({}, r);
    s.win = Boolean(win);
    s.floor = (typeof F !== 'undefined') ? F : 1;
    s.time = (typeof runTime !== 'undefined') ? Math.round(runTime) : 0;
    s.combos = Math.max(0, ((typeof artCombosFoundCount === 'function') ? artCombosFoundCount() : 0) - r.baseCombos);
    s.secrets = Math.max(0, ((typeof secretsFound !== 'undefined') ? secretsFound : 0) - r.baseSecrets);
    s.score = score(s);
    s.grade = gradeFor(s.score, s.win);
    s.damageRatio = s.taken > 0 ? Math.round(s.dealt / s.taken * 10) / 10 : (s.dealt > 0 ? 99 : 0);
    return s;
  }
  function html() {
    const s = last || summary(false);
    const fmt = v => String(Math.round(v * 10) / 10);
    const gradeCol = s.grade === 'S' ? '#f1c40f' : s.grade === 'A' ? '#3ddc97' : s.grade === 'B' ? '#7fd1e8' : s.grade === 'C' ? '#c9c1d9' : '#e04f6e';
    return '<div class="card def-report">' +
      '<div class="card-title"><span>Relatório da Descida</span><span class="badge" style="color:' + gradeCol + ';border-color:' + gradeCol + '">Nota ' + s.grade + ' · ' + s.score + ' pts</span></div>' +
      '<div class="stat-row"><span>Dano causado / recebido</span><strong>' + fmt(s.dealt) + ' / ' + fmt(s.taken) + '</strong></div>' +
      '<div class="stat-row"><span>Abates · Elites · Chefes</span><strong>' + s.kills + ' · ' + s.elites + ' · ' + s.bosses.length + '</strong></div>' +
      '<div class="stat-row"><span>Salas limpas / visitadas</span><strong>' + s.roomsCleared + ' / ' + s.roomsVisited + '</strong></div>' +
      '<div class="stat-row"><span>Combinações novas · Passagens secretas</span><strong>' + s.combos + ' · ' + s.secrets + '</strong></div>' +
      '<div class="muted" style="font-size:10.5px">A nota combina andar, chefes, elites, combinações, segredos e dano. ' + (s.win ? 'Vitória.' : 'A descida terminou no andar ' + s.floor + '.') + '</div>' +
      '</div>';
  }
  return {
    reset,
    get state() { return r; },
    last: () => last,
    summary,
    html,
    score,
    gradeFor,
    finalize(win) { last = summary(win); return last; },
    recordDelta(kind, amount) { if (r.active && amount > 0) { if (kind === 'dealt') r.dealt += amount; else if (kind === 'taken') r.taken += amount; } },
    recordKill(e) {
      if (!r.active || !e) return;
      r.kills++;
      if (e.elite) r.elites++;
      if (e.b != null) r.bosses.push(e.b);
    },
    recordRoomVisit() { if (r.active) r.roomsVisited++; },
    recordRoomClear() { if (r.active) r.roomsCleared++; }
  };
})();

/* ---------- 4. ARCHIVE: completion tracking across every collection ---------- */
const Archive = (() => {
  function pct(a, b) { return b > 0 ? Math.min(100, Math.round(a / b * 100)) : 0; }
  function progress() {
    const hasA = typeof AART !== 'undefined' && AART.discoveredCount;
    const items = hasA ? AART.discoveredCount('item') : Object.keys(S.codexItems || {}).length;
    const relics = hasA ? AART.discoveredCount('relic') : 0;
    const enemies = Object.keys(S.codexEnemies || {}).length;
    const bosses = BOSSES.filter(b => (S.bossKills || {})[b.id] > 0).length;
    const lore = Object.keys(S.lore || {}).length;
    const endings = (typeof endingsUnlockedCount === 'function') ? endingsUnlockedCount() : Object.keys(S.endingsSeen || {}).length;
    const achievements = Object.keys(S.a || {}).length;
    const souls = SOULS.filter((_, i) => S.u && S.u[i]).length;
    const combos = (typeof artCombosFoundCount === 'function') ? artCombosFoundCount() : 0;
    const cats = [
      { key: 'items', label: 'Artefatos', have: items, total: ITEMS.length },
      { key: 'relics', label: 'Relíquias', have: relics, total: RELICS.length },
      { key: 'enemies', label: 'Criaturas', have: enemies, total: ENEMIES.length },
      { key: 'bosses', label: 'Chefes', have: bosses, total: BOSSES.length },
      { key: 'lore', label: 'Memórias', have: lore, total: LORE.length },
      { key: 'combos', label: 'Combinações', have: combos, total: ARTIFACT_PAIR_SYNERGIES.length + ARTIFACT_SECRET_COMBOS.length },
      { key: 'souls', label: 'Almas', have: souls, total: SOULS.length },
      { key: 'endings', label: 'Finais', have: endings, total: SOUL_ENDINGS.length },
      { key: 'achievements', label: 'Conquistas', have: achievements, total: ACHIEVEMENTS.length }
    ].map(c => Object.assign(c, { pct: pct(c.have, c.total) }));
    const overall = Math.round(cats.reduce((a, c) => a + c.pct, 0) / cats.length);
    return { overall, cats };
  }
  function html() {
    const p = progress();
    const rows = p.cats.map(c =>
      '<div class="stat-row"><span>' + c.label + '</span><strong>' + c.have + '/' + c.total + ' · ' + c.pct + '%</strong></div>').join('');
    return '<div class="card def-archive"><div class="card-title"><span>Arquivo do Abismo</span><span class="badge" style="color:var(--gold)">' + p.overall + '% completo</span></div>' + rows + '</div>';
  }
  return { progress, html };
})();

/* ---------- 5. 24 UNIQUE REGION TRACKS (8 base patterns, transposed per group) ---------- */
const REGION_TRACK_24_BASE = [
  { tempo: 0.27, bass: [110,0,0,0, 98,0,0,0, 110,0,0,0, 82.4,0,0,0], lead: [0,0,440,0, 0,0,392,0,0,330,0,0, 293,0,0,0], wave: 'triangle' },
  { tempo: 0.30, bass: [87.3,0,0,0, 87.3,0,98,0, 73.4,0,0,0, 82.4,0,0,0], lead: [0,0,0,349, 0,0,293,0,0,0,261,0, 0,0,0,0], wave: 'sine' },
  { tempo: 0.25, bass: [98,0,116.5,0, 98,0,130.8,0, 87.3,0,110,0, 98,0,0,0], lead: [0,392,0,0, 0,349,0,392, 0,0,440,0, 0,392,0,0], wave: 'triangle' },
  { tempo: 0.24, bass: [65.4,0,0,0, 65.4,0,98,0, 73.4,0,0,0, 61.7,0,0,0], lead: [0,0,523,0, 0,0,440,0, 0,0,392,0, 349,0,0,0], wave: 'sine' },
  { tempo: 0.29, bass: [73.4,0,0,0, 82.4,0,0,0, 65.4,0,0,0, 73.4,0,87.3,0], lead: [0,0,0,329, 0,0,0,293, 0,0,261,0, 0,0,0,0], wave: 'triangle' },
  { tempo: 0.22, bass: [103.8,0,103.8,0, 92.5,0,103.8,0, 87.3,0,87.3,0, 110,0,98,0], lead: [415,0,0,466, 0,415,0,0, 370,0,415,0, 0,311,0,0], wave: 'triangle' },
  { tempo: 0.21, bass: [58.3,0,0,58.3, 65.4,0,0,0, 55,0,55,0, 61.7,0,0,0], lead: [0,0,440,0, 0,0,392,0, 0,330,0,392, 0,0,440,0], wave: 'sine' },
  { tempo: 0.20, bass: [77.8,0,77.8,0, 77.8,0,103.8,0, 69.3,0,69.3,0, 87.3,0,82.4,0], lead: [311,0,370,0, 415,0,370,0, 311,0,277,0, 370,0,415,0], wave: 'sawtooth' }
];
function REGION_TRACK(f) {
  const idx = Math.max(0, ((f || 1) - 1) % 24);
  const base = REGION_TRACK_24_BASE[idx % 8];
  const group = (idx / 8) | 0;               // 0, 1, 2
  const shift = Math.pow(2, (group * 2 + (idx % 3) * 0.05) / 12);
  const tempo = base.tempo * (1 + group * 0.035 + (idx % 5) * 0.008);
  const tr = arr => arr.map(v => v ? Math.round(v * shift * 100) / 100 : 0);
  return {
    tempo: Math.round(tempo * 1000) / 1000,
    bass: tr(base.bass),
    lead: tr(base.lead),
    wave: group === 2 ? (base.wave === 'sine' ? 'triangle' : base.wave) : base.wave
  };
}

/* ---------- 6. INTEGRATION HOOKS ---------- */
(function installDefinitiveHooks() {
  /* 6a. Run telemetry */
  try {
    const prevStart = startNewRun;
    startNewRun = function () { RunReport.reset(); return prevStart.apply(this, arguments); };
    const prevResume = resumeSavedRun;
    resumeSavedRun = function () { RunReport.reset(); return prevResume.apply(this, arguments); };
  } catch (_) {}
  try {
    const prevEnter = enterRoom;
    enterRoom = function (r, px, py) {
      const firstVisit = Boolean(r && !r.v);
      const res = prevEnter(r, px, py);
      if (firstVisit) RunReport.recordRoomVisit();
      return res;
    };
  } catch (_) {}
  try {
    const prevClear = clearRoom;
    clearRoom = function () {
      const res = prevClear.apply(this, arguments);
      try { if (typeof run !== 'undefined' && run && typeof R !== 'undefined' && R && !R._repCleared) { R._repCleared = 1; RunReport.recordRoomClear(); } } catch (_) {}
      return res;
    };
  } catch (_) {}
  try {
    const prevDamage = damageEnemy;
    damageEnemy = function (e, rawDmg, isCrit, hitAngle, el) {
      const before = (typeof run !== 'undefined' && run && e) ? e.hp : 0;
      const res = prevDamage.apply(this, arguments);
      try { if (before > 0 && e && e.hp < before) RunReport.recordDelta('dealt', before - e.hp); } catch (_) {}
      return res;
    };
  } catch (_) {}
  try {
    const prevHurt = hurtPlayer;
    hurtPlayer = function (n) {
      const before = (typeof run !== 'undefined' && run && P) ? P.hp : 0;
      const res = prevHurt.apply(this, arguments);
      try { if (before > 0 && P && P.hp < before) RunReport.recordDelta('taken', before - P.hp); } catch (_) {}
      return res;
    };
  } catch (_) {}
  try {
    const prevKill = killEnemy;
    killEnemy = function (e) { try { if (typeof run !== 'undefined' && run) RunReport.recordKill(e); } catch (_) {} return prevKill.apply(this, arguments); };
  } catch (_) {}

  /* 6b. Persist condensed report into history + show report on end screen */
  try {
    const prevRecord = recordHistory;
    recordHistory = function (win, cause, ending) {
      const sum = RunReport.summary(Boolean(win));
      const res = prevRecord.apply(this, arguments);
      try {
        const h = S.history && S.history[0];
        if (h) { h.grade = sum.grade; h.score = sum.score; h.dealt = Math.round(sum.dealt); h.taken = Math.round(sum.taken); h.rooms = sum.roomsCleared; h.combos = sum.combos; }
      } catch (_) {}
      return res;
    };
  } catch (_) {}
  try {
    const prevEnd = UI.showEndScreen;
    UI.showEndScreen = function (win) {
      const res = prevEnd.apply(this, arguments);
      try {
        const s = RunReport.finalize(Boolean(win));
        if (s) {
          const body = document.querySelector('#m .panel-body');
          if (body) body.insertAdjacentHTML('afterbegin', RunReport.html());
        }
      } catch (_) {}
      return res;
    };
  } catch (_) {}

  /* 6c. Archive card on the Stats screen */
  try {
    const prevStats = UI.stats;
    UI.stats = function () {
      const res = prevStats.apply(this, arguments);
      try {
        const body = document.querySelector('#m .panel-body');
        if (body) body.insertAdjacentHTML('beforeend', Archive.html());
      } catch (_) {}
      return res;
    };
  } catch (_) {}

  /* 6d. Boss backgrounds in the Boss collection tab */
  try {
    const prevCollections = UI.collections;
    UI.collections = function (tab) {
      const res = prevCollections.apply(this, arguments);
      try {
        if (tab === 'bosses') {
          const cards = document.querySelectorAll('#m .panel-body .card-grid > .card');
          cards.forEach((card, i) => {
            const b = BOSSES[i];
            if (!b) return;
            const k = (S.bossKills || {})[b.id] || 0;
            if (k > 0) {
              const el = document.createElement('div');
              el.className = 'muted def-boss-lore';
              el.style.fontSize = '11px';
              el.style.marginTop = '5px';
              el.textContent = WorldLore.bossBackground(i);
              card.appendChild(el);
            }
          });
        }
      } catch (_) {}
      return res;
    };
  } catch (_) {}

  /* 6e. Region chapter in the pause map tab */
  try {
    const prevPause = UI.pauseDetails;
    UI.pauseDetails = function (tab) {
      const res = prevPause.apply(this, arguments);
      try {
        if (tab === 'map' && typeof run !== 'undefined' && run && P) {
          const body = document.querySelector('#m .panel-body');
          if (body) {
            const idx = Math.max(0, ((typeof F !== 'undefined' ? F : 1) - 1) % 24);
            const reg = (typeof regionOf === 'function') ? regionOf(F) : REGIONS[idx];
            body.insertAdjacentHTML('beforeend', '<div class="card def-region-lore"><div class="card-title"><span>' + reg.name + '</span><span class="badge">Região ' + (idx + 1) + '/24</span></div><div class="lore-quote" style="font-size:12px">' + WorldLore.regionChapter(idx) + '</div></div>');
          }
        }
      } catch (_) {}
      return res;
    };
  } catch (_) {}

  /* 6f. Synergy validation merged into StudioAudit */
  try {
    if (typeof StudioOverhaul !== 'undefined' && typeof StudioOverhaul.audit === 'function') {
      const prevAudit = StudioOverhaul.audit;
      StudioOverhaul.audit = function () {
        const rep = prevAudit();
        const sv = SynergyValidator.validate();
        rep.synergies = sv;
        rep.stats = rep.stats || {};
        rep.stats.synergyPairs = sv.stats.pairs;
        rep.stats.synergySecrets = sv.stats.secrets;
        if (!sv.ok) rep.errors.push(...sv.errors.map(e => 'sinergia: ' + e));
        rep.warnings.push(...sv.warnings);
        rep.ok = rep.errors.length === 0;
        return rep;
      };
      try { window.StudioReport = StudioOverhaul.audit(); } catch (_) {}
    }
  } catch (_) {}
})();

try {
  window.WorldLore = WorldLore;
  window.SynergyValidator = SynergyValidator;
  window.RunReport = RunReport;
  window.Archive = Archive;
  window.DefinitiveOverhaul = { version: 'definitive-1.0', WorldLore, SynergyValidator, RunReport, Archive };
} catch (_) {}
