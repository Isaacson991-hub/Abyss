'use strict';
/* ============================================================================
   ABYSS: THE LOST SOUL — DEFINITIVE EXPANSION — DATA MODULE
   Loaded after the core script and before boot(). Extends the original data
   without removing any original entry.
   ============================================================================ */

const TOTAL_FLOORS = 24;

/* Difficulty modes: each one changes the world, not only numbers. */
const MODES = {
  normal:    { id:'normal',    name:'Normal',    hp:1.00, dmg:1.00, spd:1.00, elite:1.00, coins:1.00, heal:1.00, extraAtk:0, traps:0, corr:1.0, permadeath:0, col:'#7fd1e8',
               desc:'A descida clássica. 24 andares, 3 fases por chefe. Fragmentos perdidos podem ser recuperados.' },
  hard:      { id:'hard',      name:'Difícil',   hp:1.38, dmg:1.50, spd:1.06, elite:1.40, coins:0.80, heal:0.72, extraAtk:0, traps:1, corr:1.25, permadeath:0, col:'#f1c40f',
               desc:'Inimigos mais resistentes e letais. Menos moedas, cura reduzida, mais armadilhas e elites.' },
  nightmare: { id:'nightmare', name:'Pesadelo',  hp:1.65, dmg:1.80, spd:1.13, elite:1.80, coins:0.65, heal:0.58, extraAtk:1, traps:2, corr:1.6, permadeath:0, col:'#c084fc',
               desc:'Chefes ganham um padrão extra por fase. Corrupção acelera, elites são comuns e há mais armadilhas.' },
  abyss:     { id:'abyss',     name:'Abismo',    hp:1.95, dmg:2.20, spd:1.20, elite:2.20, coins:0.50, heal:0.45, extraAtk:1, traps:2, corr:2.0, permadeath:1, col:'#ff3b5c',
               desc:'Morte permanente: a morte encerra a tentativa e apaga os fragmentos perdidos. Estatísticas e desbloqueios permanecem.' }
};

/* Eight real attributes. Every one of them feeds at least one combat formula. */
const ATTR_KEYS = ['vig', 'for', 'agi', 'int', 'res', 'sort', 'von', 'per'];
const ATTR_INFO = {
  vig:  { name:'Vitalidade',  desc:'+0,5 vida máxima por ponto.' },
  for:  { name:'Força',       desc:'+0,12 de dano base por ponto.' },
  agi:  { name:'Agilidade',   desc:'+2% cadência, +0,5 velocidade e +0,25% crítico por ponto.' },
  int:  { name:'Inteligência',desc:'+3% poder de habilidade ativa e +0,4% dano elemental por ponto.' },
  res:  { name:'Resistência', desc:'+1,2% de bloqueio (reduz 1 de dano) e -2% acúmulo de corrupção por ponto.' },
  sort: { name:'Sorte',       desc:'+0,4% crítico e +1,2% de saque raro por ponto.' },
  von:  { name:'Vontade',     desc:'+1% almas ganhas e -2% duração de males por ponto.' },
  per:  { name:'Percepção',   desc:'+0,8% de esquiva, +0,5% de luz e +1% de dano crítico por ponto.' }
};

/* Damage elements used for weaknesses and resistances. */
const ELEMENTS = {
  fisico:  { name:'Físico',  col:'#d8cfe6' },
  fogo:    { name:'Fogo',    col:'#ff7a45' },
  gelo:    { name:'Gelo',    col:'#7fd1e8' },
  sombra:  { name:'Sombra',  col:'#a855f7' },
  vazio:   { name:'Vazio',   col:'#3ddc97' },
  sagrado: { name:'Sagrado', col:'#ffe066' },
  astral:  { name:'Astral',  col:'#c084fc' },
  sangue:  { name:'Sangue',  col:'#e04f6e' },
  arcano:  { name:'Arcano',  col:'#7fd1e8' }
};

/* Extra rarities for procedural equipment (7 tiers total). */
RARITY_INFO.incomum = { label:'Incomum',  col:'#7dd3a0', cls:'r-incomum', glow:'rgba(125,211,160,0.30)' };
RARITY_INFO.mitico  = { label:'Mítico',   col:'#ff6bd6', cls:'r-mitico',  glow:'rgba(255,107,214,0.45)' };
RARITY_INFO.abissal = { label:'Abissal',  col:'#ff3b5c', cls:'r-abissal', glow:'rgba(255,59,92,0.55)' };

/* ---- Archetypes: extend the 6 original souls with classes, attributes,
        history, exclusive quests and a 3-branch talent tree. ---- */
const SOUL_META = [
  { arch:'Oco',              el:'vazio',
    attrs:{ vig:4, for:4, agi:5, int:4, res:4, sort:4, von:4, per:4 },
    hist:'Um viajante sem memória que acordou no Vestíbulo com uma vela apagada na mão. Jurou achar a própria história.',
    quest:'Encontrar os Fragmentos de Memória e descobrir quem fechou as portas do Abismo.',
    talents:[
      { name:'Juramento de Ferro', desc:'+1 vida máxima por nível.', key:'hpAdd', per:1 },
      { name:'Punho Firme',        desc:'+8% de dano por nível.',    key:'dmgPct', per:8 },
      { name:'Caminho Longo',      desc:'+15% de experiência por nível.', key:'xpPct', per:15 }
    ] },
  { arch:'Caçador de Almas',  el:'vazio',
    attrs:{ vig:6, for:7, agi:10, int:6, res:5, sort:8, von:6, per:8 },
    hist:'Metade de uma alma que se partiu contra o umbral. A outra metade ainda corre pelas paredes.',
    quest:'Rastrear a metade perdida e decidir se a reúne ou a destrói.',
    talents:[
      { name:'Lâmina Veloz',  desc:'+5 de velocidade por nível.',      key:'spAdd', per:5 },
      { name:'Olho de Águia', desc:'+6% de crítico por nível.',        key:'crAdd', per:6 },
      { name:'Reflexo',       desc:'+5% de esquiva por nível.',        key:'dodgeAdd', per:5 }
    ] },
  { arch:'Carrasco',          el:'fogo',
    attrs:{ vig:8, for:11, agi:6, int:5, res:6, sort:6, von:7, per:6 },
    hist:'Forjou armas para o Carcereiro até perceber que o ferro também servia para abrir as próprias correntes.',
    quest:'Descobrir quem forjou as primeiras correntes do Abismo.',
    talents:[
      { name:'Fúria',           desc:'+10% de dano por nível.',            key:'dmgPct', per:10 },
      { name:'Couro Curtido',   desc:'+1 vida máxima por nível.',          key:'hpAdd', per:1 },
      { name:'Chama Interior',  desc:'+15% de poder da habilidade ativa por nível.', key:'actPct', per:15 }
    ] },
  { arch:'Oráculo',           el:'astral',
    attrs:{ vig:6, for:6, agi:6, int:10, res:6, sort:7, von:9, per:8 },
    hist:'Viu o próprio fim antes de nascer. Desde então desce os andares para confirmar se a profecia ainda é verdade.',
    quest:'Ler os registros do Observatório Morto e datar a profecia.',
    talents:[
      { name:'Sangue Fervente', desc:'+9% de dano por nível.',            key:'dmgPct', per:9 },
      { name:'Fé Sombria',      desc:'+14% de poder da habilidade ativa por nível.', key:'actPct', per:14 },
      { name:'Pele de Cinza',   desc:'+4% de bloqueio por nível.',        key:'resAdd', per:4 }
    ] },
  { arch:'Vaso',              el:'gelo',
    attrs:{ vig:7, for:5, agi:5, int:8, res:8, sort:6, von:8, per:6 },
    hist:'Um recipiente vivo talhado para guardar o que ninguém mais consegue carregar. O Abismo é a sua primeira sede.',
    quest:'Chegar ao Núcleo e conter a pergunta sem se romper.',
    talents:[
      { name:'Mente Afiada', desc:'+16% de poder da habilidade ativa por nível.', key:'actPct', per:16 },
      { name:'Presságio',    desc:'+5% de crítico por nível.',            key:'crAdd', per:5 },
      { name:'Véu de Luz',   desc:'+4% de esquiva por nível.',            key:'dodgeAdd', per:4 }
    ] },
  { arch:'Coro',              el:'vazio',
    attrs:{ vig:7, for:6, agi:5, int:8, res:8, sort:6, von:8, per:6 },
    hist:'Muitas vozes que sempre repetiram ordens iguais, até que uma delas cantou errado pela primeira vez.',
    quest:'Ensinar os ecos a cantar sem precisar de um dono.',
    talents:[
      { name:'Casco Etéreo', desc:'+5% de bloqueio por nível.',          key:'resAdd', per:5 },
      { name:'Âncora',       desc:'+1 vida máxima por nível.',           key:'hpAdd', per:1 },
      { name:'Ressonância',  desc:'+12% de experiência por nível.',      key:'xpPct', per:12 }
    ] },
  { arch:'Presságio',        el:'sombra',
    attrs:{ vig:6, for:6, agi:7, int:9, res:5, sort:9, von:6, per:8 },
    hist:'Viu o que virá e não pode esquecer.',
    quest:'Confirmar ou negar a profecia.',
    talents:[
      { name:'Maldição', desc:'+8% dano em marcados.', key:'dmgPct', per:8 },
      { name:'Visão', desc:'+6% crítico.', key:'crAdd', per:6 },
      { name:'Hex', desc:'+5% esquiva.', key:'dodgeAdd', per:5 }
    ] },
  { arch:'Ampulheta',        el:'astral',
    attrs:{ vig:7, for:5, agi:6, int:7, res:7, sort:6, von:7, per:7 },
    hist:'Mede o tempo que resta a todos.',
    quest:'Chegar ao fim antes que o tempo acabe.',
    talents:[
      { name:'Tempo', desc:'+1 vida por nível.', key:'hpAdd', per:1 },
      { name:'Fluxo', desc:'+5 velocidade.', key:'spAdd', per:5 },
      { name:'Rebobino', desc:'+10% experiência.', key:'xpPct', per:10 }
    ] },
  { arch:'Abissal',          el:'vazio',
    attrs:{ vig:5, for:9, agi:5, int:6, res:6, sort:5, von:6, per:6 },
    hist:'Nascido nas profundezas, chama o abismo de casa.',
    quest:'Abrir o Núcleo Verdadeiro.',
    talents:[
      { name:'Profundeza', desc:'+10% dano.', key:'dmgPct', per:10 },
      { name:'Casca', desc:'+1 armadura.', key:'hpAdd', per:1 },
      { name:'Chamado', desc:'+12% poder ativo.', key:'actPct', per:12 }
    ] },
  { arch:'Viúva',            el:'sangue',
    attrs:{ vig:9, for:7, agi:4, int:6, res:8, sort:5, von:7, per:6 },
    hist:'Perdeu tudo e decidiu que ninguém mais perderá.',
    quest:'Encontrar a sala da Viúva.',
    talents:[
      { name:'Luto', desc:'+1 vida por nível.', key:'hpAdd', per:1 },
      { name:'Dreno', desc:'+8% dano.', key:'dmgPct', per:8 },
      { name:'Teia', desc:'+4% bloqueio.', key:'resAdd', per:4 }
    ] },
  { arch:'Exilado',          el:'astral',
    attrs:{ vig:5, for:6, agi:10, int:6, res:5, sort:8, von:5, per:9 },
    hist:'Expulso de sua terra, desce para provar seu valor.',
    quest:'Completar uma run sem ser atingido.',
    talents:[
      { name:'Ruptura', desc:'+5 velocidade.', key:'spAdd', per:5 },
      { name:'Reflexo', desc:'+6% crítico.', key:'crAdd', per:6 },
      { name:'Exílio', desc:'+5% esquiva.', key:'dodgeAdd', per:5 }
    ] },
  { arch:'Marionete',        el:'arcano',
    attrs:{ vig:6, for:6, agi:6, int:7, res:6, sort:6, von:6, per:7 },
    hist:'Fios invisíveis a movem; quem puxa?',
    quest:'Controlar 5 inimigos.',
    talents:[
      { name:'Fios', desc:'+8% poder ativo.', key:'actPct', per:8 },
      { name:'Controle', desc:'+5% crítico.', key:'crAdd', per:5 },
      { name:'Corte', desc:'+10% experiência.', key:'xpPct', per:10 }
    ] },
  { arch:'Último Rei',       el:'sagrado',
    attrs:{ vig:11, for:10, agi:3, int:6, res:10, sort:5, von:9, per:5 },
    hist:'O soberano que desceu para recuperar seu trono.',
    quest:'Derrotar o Último Rei.',
    talents:[
      { name:'Decreto', desc:'+1 vida por nível.', key:'hpAdd', per:1 },
      { name:'Coroa', desc:'+10% dano.', key:'dmgPct', per:10 },
      { name:'Reino', desc:'+4% bloqueio.', key:'resAdd', per:4 }
    ] }
];
SOULS.forEach((s, i) => {
  const m = SOUL_META[i];
  s.arch = m.arch; s.el = m.el; s.baseAttrs = Object.assign({}, m.attrs);
  s.hist = m.hist; s.quest = m.quest; s.talents = m.talents;
  s.nameOrig = s.name;
});
// The six archetype titles requested for the roster (aliases shown in UI).
const ARCHETYPE_LABEL = { 0:'Errante', 1:'Caçador de Almas', 2:'Carrasco', 3:'Herege', 4:'Oráculo', 5:'Guardião' };

/* ---- Extra elite modifiers ---- */
ELITE_MODS.push(
  { id:'corrompido', label:'Corrompido', col:'#ff3b5c', hpMul:1.6, spdMul:1.05 },
  { id:'astuto',     label:'Astuto',     col:'#22d3ee', hpMul:1.45, spdMul:1.15 }
);

/* ---- Extra permanent upgrades ---- */
UPGRADES.push(
  { key:'ar', name:'Casca Etérea',   desc:'+1 armadura inicial por nível',                 max:3, base:35, step:35 },
  { key:'at', name:'Chama Interior', desc:'+15% de poder da habilidade ativa por nível',   max:3, base:30, step:30 }
);

/* ---- Extra achievements (16..25) ---- */
ACHIEVEMENTS[13].desc = 'Alcance o Andar 30 no Modo Infinito.';
const NEW_ACH = [
  { name:'Meio do Abismo',     desc:'Alcance o Andar 12.',                          reward:12 },
  { name:'Forjador',           desc:'Equipe um equipamento procedural.',             reward:6 },
  { name:'Fera do Bestiário',  desc:'Registre 30 criaturas no bestiário.',           reward:14 },
  { name:'Sangue e Ferro',     desc:'Vença no modo Difícil.',                        reward:20 },
  { name:'Pesadelo Vivido',    desc:'Vença no modo Pesadelo.',                       reward:30 },
  { name:'Abismo Absoluto',    desc:'Vença no modo Abismo (morte permanente).',      reward:45 },
  { name:'Lenda Viva',         desc:'Vença uma jornada em New Game+.',               reward:40 },
  { name:'Voz do Abismo',      desc:'Alcance o final verdadeiro.',                   reward:35 },
  { name:'Até o Fim',          desc:'Derrote 24 chefes no total.',                   reward:25 },
  { name:'Muitos Finais',      desc:'Assista a 4 finais diferentes.',                reward:25 }
];
NEW_ACH.forEach(a => ACHIEVEMENTS.push(a));

/* ---- Memories per soul ---- */
const MEMORIES = SOULS.map((s, i) => ({
  soul: i,
  id: 'mem_' + i,
  title: 'Memória de ' + s.name,
  text: s.hist || ''
}));
