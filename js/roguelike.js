'use strict';
/* ============================================================================\n   ROGUELIKE OVERHAUL — seeded runs, ammo/reload, telegraphs, relics,\n   4-phase bosses, adaptive AI, permadeath helpers\n   ============================================================================ */

/* ---------- 1. SEEDED RNG ---------- */
let runSeed = 0;
function makeSeededRng(seed) {
  let s = (seed >>> 0) || 1;
  return function () {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function setRunSeed(seed) {
  runSeed = (seed == null) ? (Date.now() ^ Math.floor(Math.random() * 1e9)) : (seed >>> 0);
  Math.random = makeSeededRng(runSeed);
  return runSeed;
}

/* ---------- 2. AMMO / RELOAD ---------- */
const _origCreateFreshPlayerRL = createFreshPlayer;
createFreshPlayer = function (soulId) {
  const p = _origCreateFreshPlayerRL(soulId);
  p.ammo = 12; p.maxAmmo = 12; p.reloadT = 0; p.reloadDur = 1.5;
  p.vuln = 0; p.telegraph = 0;
  p.relics = []; p.metrics = { distSum: 0, frames: 0, stationary: 0, dodges: 0, shots: 0 };
  p._bossAdapt = { lastDist: 0, stationaryT: 0 };
  return p;
};

function triggerReload() {
  if (!run || !P || P.reloadT > 0) return;
  P.reloadT = P.reloadDur;
  AudioEngine.sfx('open');
  addFloat(P.x, P.y - 12, 'RECARREGANDO', '#f1c40f');
}
const _origFirePlayerRL = firePlayer;
firePlayer = function (dx, dy) {
  if (!run || !P) return;
  if (P.ammo <= 0) { triggerReload(); return; }
  if (P.reloadT > 0) return;
  if (!P._cadFree) P.ammo = Math.max(0, P.ammo - 1);
  P._cadFree = 0;
  P.metrics.shots++;
  _origFirePlayerRL(dx, dy);
  if (P.ammo <= 0) triggerReload();
};

/* manual reload key (R) handled in Input? add global hook */
window.addEventListener('keydown', (e) => {
  if (e.key === 'r' || e.key === 'R') { if (run && !pz) triggerReload(); }
});

/* ---------- 3. RELICS ---------- */
const RELICS = [
  { id: 0,  name: 'Pavio Longo',       desc: 'Disparos 40% mais lentos, +80% dano por tiro.', tags: ['cadencia','dano'], apply: p => { p.ra *= 1.4; p.dm *= 1.8; } },
  { id: 1,  name: 'Esquiva de Brasas', desc: 'Esquivas geram onda de fogo ao redor.', tags: ['esquiva','fogo'], apply: p => { p._relicEsquivaFogo = 1; } },
  { id: 2,  name: 'Marca do Caçador',  desc: '+40% dano contra inimigos marcados.', tags: ['marca','dano'], apply: p => { p._relicMarca = 1; } },
  { id: 3,  name: 'Sangue por Poder',  desc: 'Sacrifica 1 vida máxima para +25% dano.', tags: ['risco','dano'], apply: p => { p.mh = Math.max(2, p.mh - 1); p.hp = Math.min(p.hp, p.mh); p.dm *= 1.25; } },
  { id: 4,  name: 'Projétil Lento',     desc: 'Projéteis 30% mais lentos, +2 perfurações.', tags: ['projétil'], apply: p => { p.ss *= 0.7; p.pc += 2; } },
  { id: 5,  name: 'Aura de Gelo',       desc: 'Inimigos próximos ficam 20% mais lentos.', tags: ['gelo','controle'], apply: p => { p._relicAuraGelo = 1; } },
  { id: 6,  name: 'Recarga Rápida',     desc: 'Recarga 40% mais rápida.', tags: ['recarga'], apply: p => { p.reloadDur *= 0.6; } },
  { id: 7,  name: 'Munição Extra',     desc: '+6 munição máxima.', tags: ['municao'], apply: p => { p.maxAmmo += 6; p.ammo = p.maxAmmo; } },
  { id: 8,  name: 'Contra-Ataque',     desc: 'Bloquear gera contra-ataque de 2 dano.', tags: ['bloqueio'], apply: p => { p._relicContra = 1; } },
  { id: 9,  name: 'Vampiro Menor',     desc: '5% de chance de curar 1 ao matar.', tags: ['cura'], apply: p => { p.vm = Math.min(0.35, p.vm + 0.05); } },
  { id: 10, name: 'Magnetismo',        desc: 'Itens e almas atraem de mais longe.', tags: ['util'], apply: p => { p.lk = (p.lk || 0) + 0.15; } },
  { id: 11, name: 'Fúria Baixa',       desc: '+50% dano com vida abaixo de 30%.', tags: ['risco','dano'], apply: p => { p._relicFuriaBaixa = 1; } },
  { id: 12, name: 'Escudo de Luz',     desc: 'Primeiro golpe em cada sala é anulado.', tags: ['defesa'], apply: p => { p._relicEscudoSala = 1; } },
  { id: 13, name: 'Pisada Pesada',     desc: 'Dash causa dano em área.', tags: ['dash'], apply: p => { p._relicDashDano = 1; } },
  { id: 14, name: 'Lâmina Sombria',    desc: 'Ataques pela frente causam +30% dano.', tags: ['posicionamento'], apply: p => { p._relicFrontal = 1; } },
  { id: 15, name: 'Corrente Elétrica', desc: 'Críticos encadeiam para inimigos próximos.', tags: ['critico'], apply: p => { p._relicChain = 1; } },
  { id: 16, name: 'Relógio Quebrado',  desc: 'Tempo lento dura 50% mais.', tags: ['tempo'], apply: p => { p._relicTimeSlow = 1; } },
  { id: 17, name: 'Olho do Abismo',    desc: 'Revela inimigos e salas secretas.', tags: ['mapa'], apply: p => { p.mapAll = 1; } },
  { id: 18, name: 'Coração de Pedra',  desc: '+2 vida máxima, -10% velocidade.', tags: ['vida'], apply: p => { p.mh += 2; p.hp += 2; p.sp *= 0.9; } },
  { id: 19, name: 'Asas Quebradas',    desc: '+20% esquiva, -1 vida máxima.', tags: ['esquiva'], apply: p => { p.mh = Math.max(2, p.mh - 1); p.hp = Math.min(p.hp, p.mh); p._dodgeBonus = 0.2; } },
  { id: 20, name: 'Fome Eterna',       desc: 'Mata curam 0.5 vida, mas você perde 0.1/s.', tags: ['risco','cura'], apply: p => { p._relicFome = 1; } },
  { id: 21, name: 'Eco do Vazio',      desc: 'Habilidade ativa recarrega 20% mais rápido.', tags: ['habilidade'], apply: p => { p._relicEcho = 1; } },
  { id: 22, name: 'Maldição do Sangue',desc: 'Toda cura vira +dano por 5s.', tags: ['maldicao'], apply: p => { p._relicMaldSangue = 1; } },
  { id: 23, name: 'Pele de Ferro',     desc: '-1 dano recebido, +0.15s entre disparos.', tags: ['defesa'], apply: p => { p._relicPeleFerro = 1; p.ra += 0.15; } },
  { id: 24, name: 'Flecha Teleguiada', desc: 'Projéteis perseguem levemente.', tags: ['projétil'], apply: p => { p.hm = (p.hm || 0) + 0.8; } },
  { id: 25, name: 'Detonador',         desc: 'Inimigos mortos explodem em área.', tags: ['explosao'], apply: p => { p._relicDetonador = 1; } },
  { id: 26, name: 'Aura de Vida',      desc: 'Regenera 0.1 vida/s fora de combate.', tags: ['cura'], apply: p => { p._relicAuraVida = 1; } },
  { id: 27, name: 'Ganância',          desc: '+50% almas, inimigos 20% mais fortes.', tags: ['risco','almas'], apply: p => { p.sm *= 1.5; p._relicGanancia = 1; } },
  { id: 28, name: 'Pureza',            desc: 'Imune a corrupção, -1 vida máxima.', tags: ['pureza'], apply: p => { p.mh = Math.max(2, p.mh - 1); p.hp = Math.min(p.hp, p.mh); p._relicPureza = 1; } },
  { id: 29, name: 'Tornado',           desc: 'Dash deixa rastro de dano.', tags: ['dash'], apply: p => { p._relicTornado = 1; } },
  { id: 30, name: 'Espelho',           desc: 'Reflete 20% do dano recebido.', tags: ['defesa'], apply: p => { p._relicEspelho = 1; } },
  { id: 31, name: 'Foco',              desc: '+50% dano ao ficar parado 1s.', tags: ['posicionamento'], apply: p => { p._relicFoco = 1; } },
  { id: 32, name: 'Caos',              desc: 'Efeitos elementais aleatórios em cada tiro.', tags: ['caos'], apply: p => { p._relicCaos = 1; } },
  { id: 33, name: 'Ancora',            desc: 'Imune a knockback, +15% dano.', tags: ['posicionamento'], apply: p => { p.dm *= 1.15; p._relicAncora = 1; } },
  { id: 34, name: 'Relâmpago',         desc: 'Críticos geram cadeia elétrica.', tags: ['critico'], apply: p => { p._relicRelampago = 1; } },
  { id: 35, name: 'Sacrifício Final',  desc: '+100% dano, vida máxima 1.', tags: ['risco','dano'], apply: p => { p.mh = 1; p.hp = 1; p.dm *= 2; } },
  { id: 36, name: 'Ponte',             desc: 'Projéteis atravessam paredes.', tags: ['projétil'], apply: p => { p._relicPonte = 1; } },
  { id: 37, name: 'Eco',               desc: 'Cada 3º tiro é duplicado.', tags: ['cadencia'], apply: p => { p._relicEco = 1; } },
  { id: 38, name: 'Purificação',       desc: 'Curas também removem status.', tags: ['cura'], apply: p => { p._relicPurif = 1; } },
  { id: 39, name: 'Ira',               desc: '+10% dano por inimigo próximo (max +50%).', tags: ['dano'], apply: p => { p._relicIra = 1; } },
  { id: 40, name: 'Chama Eterna', desc: 'Tiros deixam chao em chamas por 2s.', tags: ['fogo','area'], apply: p => { p._relicChamaEterna = 1; } },
  { id: 41, name: 'Gelo Quebradico', desc: 'Inimigos congelados recebem +60% dano.', tags: ['gelo','dano'], apply: p => { p._relicGeloQueb = 1; } },
  { id: 42, name: 'Raio em Cadeia', desc: 'Criticos saltam para 2 inimigos proximos.', tags: ['critico','eletricidade'], apply: p => { p._relicRaioCadeia = 1; } },
  { id: 43, name: 'Sangue Vivo', desc: 'Cura 0.2/s enquanto vida abaixo de 50%.', tags: ['cura','risco'], apply: p => { p._relicSangueVivo = 1; } },
  { id: 44, name: 'Vazio Interior', desc: 'Projeteis puxam inimigos levemente.', tags: ['vazio','controle'], apply: p => { p._relicVazio = 1; } },
  { id: 45, name: 'Luz Corrompida', desc: 'Dano sagrado corrompe inimigos.', tags: ['sagrado','corrupcao'], apply: p => { p._relicLuzCorr = 1; } },
  { id: 46, name: 'Veneno Lento', desc: 'Veneno dura 2x mais.', tags: ['veneno'], apply: p => { p._relicVenenoLento = 1; } },
  { id: 47, name: 'Sombras Longas', desc: 'Inimigos atras recebem +40% dano.', tags: ['sombra','posicionamento'], apply: p => { p._relicSombras = 1; } },
  { id: 48, name: 'Ruina Crescente', desc: '+5% dano por andar descido.', tags: ['dano','progressao'], apply: p => { p._relicRuinaCresc = 1; } },
  { id: 49, name: 'Alma Pesada', desc: '+1 vida maxima por 50 almas.', tags: ['vida','almas'], apply: p => { p._relicAlmaPesada = 1; } },
  { id: 50, name: 'Fio da Navalha', desc: 'Criticos causam sangramento.', tags: ['critico','sangue'], apply: p => { p._relicFioNavalha = 1; } },
  { id: 51, name: 'Eco do Tiro', desc: 'Cada 5 tiro e gratuito.', tags: ['cadencia'], apply: p => { p._relicEcoTiro = 1; } },
  { id: 52, name: 'Muralha', desc: '+1 armadura por inimigo proximo.', tags: ['defesa'], apply: p => { p._relicMuralha = 1; } },
  { id: 53, name: 'Cacador de Elite', desc: '+50% dano contra elites.', tags: ['dano','elite'], apply: p => { p._relicCacadorElite = 1; } },
  { id: 54, name: 'Fuga Rapida', desc: 'Dash recarrega 30% mais rapido.', tags: ['dash'], apply: p => { p.dsh = 1; p._relicFuga = 1; } },
  { id: 55, name: 'Mira Perfeita', desc: 'Primeiro tiro de cada sala e critico.', tags: ['critico'], apply: p => { p._relicMiraPerfeita = 1; } },
  { id: 56, name: 'Sacrificio de Ferro', desc: 'Perde 1 armadura, ganha +2 dano.', tags: ['risco','dano'], apply: p => { p.ar = Math.max(0, p.ar - 1); p.dm += 2; } },
  { id: 57, name: 'Corrente de Almas', desc: 'Almas atraem projeteis inimigos.', tags: ['controle'], apply: p => { p._relicCorrenteAlmas = 1; } },
  { id: 58, name: 'Pele de Sombra', desc: 'Esquivas deixam clone que atrai tiros.', tags: ['esquiva'], apply: p => { p._relicPeleSombra = 1; } },
  { id: 59, name: 'Furia do Chefe', desc: '+30% dano contra chefes.', tags: ['dano','chefe'], apply: p => { p._relicFuriaChefe = 1; } },
  { id: 60, name: 'Paciencia', desc: 'Ficar parado 2s cura 1 vida.', tags: ['cura','posicionamento'], apply: p => { p._relicPaciencia = 1; } },
  { id: 61, name: 'Desespero', desc: '+40% cadencia com vida abaixo de 20%.', tags: ['risco','cadencia'], apply: p => { p._relicDesespero = 1; } },
  { id: 62, name: 'Ganancia de Sangue', desc: 'Inimigos sangrando dao +50% almas.', tags: ['sangue','almas'], apply: p => { p._relicGananciaSangue = 1; } },
  { id: 63, name: 'Olho do Corvo', desc: 'Revela inimigos fora da tela.', tags: ['mapa'], apply: p => { p._relicOlhoCorvo = 1; } },
  { id: 64, name: 'Maldicao da Fome', desc: 'Sem cura, +60% dano.', tags: ['maldicao','dano'], apply: p => { p._relicMaldicaoFome = 1; } },
  { id: 65, name: 'Bencao do Poco', desc: 'Fontes curam o dobro.', tags: ['cura'], apply: p => { p._relicBencaoPoco = 1; } },
  { id: 66, name: 'Furia Acumulada', desc: '+2% dano por abate (max +40%).', tags: ['dano'], apply: p => { p._relicFuriaAcum = 1; p._furiaAcum = 0; } },
  { id: 67, name: 'Escudo de Cinzas', desc: 'Primeiro golpe por andar vira escudo.', tags: ['defesa'], apply: p => { p._relicEscudoCinzas = 1; } },
  { id: 68, name: 'Lamina de Gelo', desc: 'Tiros congelam inimigos por 0.5s.', tags: ['gelo','controle'], apply: p => { p._relicLaminaGelo = 1; } },
  { id: 69, name: 'Toque do Vazio', desc: 'Dash atravessa inimigos causando dano.', tags: ['dash','dano'], apply: p => { p._relicToqueVazio = 1; } },
  { id: 70, name: 'Coragem', desc: '+20% dano quando sozinho na sala.', tags: ['dano'], apply: p => { p._relicCoragem = 1; } },
  { id: 71, name: 'Eco do Abismo', desc: 'Habilidade ativa duplica o proximo tiro.', tags: ['habilidade'], apply: p => { p._relicEcoAbismo = 1; } },
  { id: 72, name: 'Pele de Obsidiana', desc: '-30% dano recebido, -15% velocidade.', tags: ['defesa'], apply: p => { p._relicPeleFerro2 = 1; p.sp *= 0.85; } },
  { id: 73, name: 'Sombra do Rei', desc: 'Invoca sombra que ataca a cada 5s.', tags: ['invocacao'], apply: p => { p._relicSombraRei = 1; } },
  { id: 74, name: 'Flecha de Luz', desc: 'Tiros perfuram +1 inimigo.', tags: ['projetil'], apply: p => { p.pc += 1; } },
  { id: 75, name: 'Maldicao do Tempo', desc: 'Tempo lento permanente, -50% dano.', tags: ['maldicao','tempo'], apply: p => { p._relicMaldicaoTempo = 1; p.dm *= 0.5; } },
  { id: 76, name: 'Purificacao Total', desc: 'Imune a status negativos.', tags: ['pureza'], apply: p => { p._relicPurifTotal = 1; } },
  { id: 77, name: 'Ira do Abismo', desc: '+100% dano, vida maxima 2.', tags: ['risco','dano'], apply: p => { p.mh = 2; p.hp = Math.min(p.hp, 2); p.dm *= 2; } },
  { id: 78, name: 'Ultimo Suspiro', desc: 'Ao morrer, revive com 1 vida (1x).', tags: ['defesa','risco'], apply: p => { p._relicUltimoSuspiro = 1; } },
  { id: 79, name: 'Ascensao', desc: 'Vencer um chefe cura 2 vida.', tags: ['cura','chefe'], apply: p => { p._relicAscensao = 1; } },

];
const RELIC_BY_ID = Object.fromEntries(RELICS.map(r => [r.id, r]));

/* ---------- RELIC SYNERGIES ---------- */
const RELIC_SYNERGIES = [
  { a:0, b:7,  name:'Cadencia Total',   desc:'Pavio Longo + Munição Extra: +20% dano por bala.', flag:'syn_cadencia_total', apply: p => { p.dm *= 1.2; } },
  { a:3, b:11, name:'Sangue Furioso',   desc:'Sangue por Poder + Fúria Baixa: cura ao matar.', flag:'syn_sangue_furioso', apply: p => { p.vm = Math.min(0.5, (p.vm||0)+0.15); } },
  { a:6, b:7,  name:'Arsenal',          desc:'Recarga Rápida + Munição Extra: recarga instantânea ao esquivar.', flag:'syn_arsenal', apply: p => { p._relicArsenal = 1; } },
  { a:1, b:5,  name:'Tempestade',       desc:'Esquiva de Brasas + Aura de Gelo: onda de gelo ao esquivar.', flag:'syn_tempestade', apply: p => { p._relicTempestade = 1; } },
  { a:24, b:34,name:'Tempestade Elétrica', desc:'Flecha Teleguiada + Relâmpago: críticos encadeiam 3x.', flag:'syn_tempestade_el', apply: p => { p._relicTempestadeEl = 1; } },
  { a:18, b:19,name:'Sacrifício',       desc:'Coração de Pedra + Asas Quebradas: +1 vida, +15% esquiva.', flag:'syn_sacrificio', apply: p => { p.mh += 1; p.hp = Math.min(p.mh, p.hp+1); } },
  { a:30, b:31,name:'Foco Total',       desc:'Espelho + Foco: reflete 40% quando parado.', flag:'syn_foco_total', apply: p => { p._relicFocoTotal = 1; } },
  { a:35, b:77,name:'Abismo Final',     desc:'Sacrifício Final + Ira do Abismo: +200% dano, vida 1.', flag:'syn_abismo_final', apply: p => { p.dm *= 2; } },
  { a:40, b:45,name:'Fogo Sagrado',     desc:'Chama Eterna + Luz Corrompida: chamas corrompem.', flag:'syn_fogo_sagrado', apply: p => { p._relicFogoSagrado = 1; } },
  { a:41, b:68,name:'Gelo Eterno',      desc:'Gelo Quebradiço + Lâmina de Gelo: congelamento permanente em chefes.', flag:'syn_gelo_eterno', apply: p => { p._relicGeloEterno = 1; } },
  { a:44, b:57,name:'Vazio Infinito',   desc:'Vácuo Interior + Corrente de Almas: projéteis não param.', flag:'syn_vazio_inf', apply: p => { p._relicVazioInf = 1; } },
  { a:66, b:70,name:'Coragem Acumulada', desc:'Fúria Acumulada + Coragem: +5% por abate quando sozinho.', flag:'syn_coragem_acum', apply: p => { p._relicCoragemAcum = 1; } },
];

function checkRelicSynergies(p) {
  if (!p || !p.relics) return;
  const set = new Set(p.relics);
  for (const sy of RELIC_SYNERGIES) {
    if (set.has(sy.a) && set.has(sy.b)) {
      if (!p._synFlags) p._synFlags = {};
      if (!p._synFlags[sy.flag]) {
        p._synFlags[sy.flag] = 1;
        try { sy.apply(p); } catch (e) { console.error('syn apply', e); }
        toast('Sinergia: ' + sy.name, 'legend');
        AudioEngine.sfx('synergy');
        spawnParticles(p.x, p.y, 22, '#c084fc', 28, 90);
      }
    }
  }
}

/* wrap giveRelic to check synergies */
const _origGiveRelicRL2 = giveRelic;
giveRelic = function (id) {
  _origGiveRelicRL2(id);
  if (P) checkRelicSynergies(P);
};

/* export synergies for UI */
window.RELIC_SYNERGIES = RELIC_SYNERGIES;

function giveRelic(id) {
  if (!P || !run) return;
  const r = RELIC_BY_ID[id]; if (!r) return;
  if (P.relics.includes(id)) return;
  P.relics.push(id);
  try { r.apply(P); } catch (e) { console.error('relic apply', e); }
  recalcPlayer && recalcPlayer();
  if (P.hp > P.mh) P.hp = P.mh;
  toast('Relíquia: ' + r.name, 'legend');
  AudioEngine.sfx('rareItem');
  spawnParticles(P.x, P.y, 20, '#ffe066', 25, 80);
  saveRunSnapshot();
}

/* ---------- 4. TELEGRAPH / VULNERABILITY ---------- */
const _origMkEnemyRL = mkEnemy;
mkEnemy = function (type, x, y, forceElite) {
  const e = _origMkEnemyRL(type, x, y, forceElite);
  e.telegraph = 0; e.vuln = 0; e.windupA = 0; e._adapt = { dist: 0 };
  e._cat = (ENEMIES[type] && ENEMIES[type].cat) || 'caçador';
  e._secT = rnd(3, 6);
  return e;
};

const _origUpdateEnemyRL = updateEnemy;
updateEnemy = function (e, dt) {
  if (!e) return _origUpdateEnemyRL(e, dt);
  _origUpdateEnemyRL(e, dt);
  if (!run || !P) return;
  // secondary attack timer
  e._secT = (e._secT || 3) - dt;
  if (e._secT <= 0 && e.s === 0) {
    e._secT = rnd(4, 7);
    const d = ENEMIES[e.t] || {};
    const an = Math.atan2(P.y - e.y, P.x - e.x);
    if (d.a === 4 || d.a === 10) {
      // shooter secondary: spread
      for (let i = -1; i <= 1; i++) eb(e.x, e.y, an + i * 0.25, 70, d.c || '#ff5a5a', 2.5, 1);
    } else if (d.a === 2 || d.a === 7) {
      // executor/guardian: slam area
      HAZ.push({ t: 'rift', x: e.x, y: e.y, r: 24, tm: 0.7, maxTm: 0.7 });
    } else if (d.a === 8 || d.a === 15) {
      // summoner: spawn minion
      if (E.length < 10) E.push(mkEnemy(0, e.x + 12, e.y));
    } else if (d.a === 9 || d.a === 11) {
      // bomber/parasite: charge toward player
      e.vx = Math.cos(an) * 90; e.vy = Math.sin(an) * 90; e.s = 3; e.tm = 0.6;
    } else {
      // generic telegraphed shot
      eb(e.x, e.y, an, 60, d.c || '#ff5a5a', 2, 1);
    }
  }
};

const _origMkBossRL = mkBoss;
mkBoss = function (floorNum) {
  const b = _origMkBossRL(floorNum);
  b.telegraph = 0; b.vuln = 0; b._adapt = { stationaryT: 0, lastDist: 999, dodgeCount: 0, attackRate: 0 };
  return b;
};

/* ---------- 5. ADAPTIVE BOSS (wrap updateBoss) ---------- */
const _origUpdateBossRL = updateBoss;
updateBoss = function (e, dt, dx, dy, di, ux, uy) {
  if (!e || !P) { _origUpdateBossRL(e, dt, dx, dy, di, ux, uy); return; }
  // track metrics
  const d = Math.hypot(P.x - e.x, P.y - e.y);
  e._adapt.lastDist = d;
  if (Math.abs(P.dx) < 0.05 && Math.abs(P.dy) < 0.05) e._adapt.stationaryT += dt; else e._adapt.stationaryT = Math.max(0, e._adapt.stationaryT - dt * 2);
  // vulnerability decay
  if (e.vuln > 0) e.vuln = Math.max(0, e.vuln - dt);

  // 4-phase thresholds: override by adjusting e.hp? Instead compute phase here and store, but original computes ph locally.
  // We inject a global override by temporarily scaling? Simpler: call original (3 phases) then promote to phase 3 when hp<=12%.
  _origUpdateBossRL(e, dt, dx, dy, di, ux, uy);

  if (e.hp <= e.mh * 0.12 && e.ph < 3) {
    e.ph = 3; e.s = 0; e.tm = 1.0; e.aimOn = false; e.vuln = 2.0;
    sh = 16; hitStop = 0.08;
    AudioEngine.playStinger('phase');
    spawnParticles(e.x, e.y, 48, '#ff3b5c', 40, 130);
    toast(`${BOSSES[e.b].name} — FASE 4: TRANSCENDÊNCIA!`, 'legend');
  }
  // phase 4 special: extra attacks
  if (e.ph === 3 && e.s === 0 && e.tm <= 0.05) {
    // fire combined pattern occasionally
    if (Math.random() < 0.35) {
      const an = Math.atan2(dy, dx);
      for (let i = 0; i < 8; i++) eb(e.x, e.y, i * 0.7854, 70, '#ff3b5c', 3);
      for (let i = 0; i < 5; i++) eb(e.x, e.y, an + (i - 2) * 0.25, 100, '#c084fc', 3);
      HAZ.push({ t: 'rift', x: P.x, y: P.y, r: 22, tm: 0.8, maxTm: 0.8 });
      e.tm = 1.6;
    }
  }
  // adaptive: if player stationary, use area attacks more (handled by increasing chance via vuln? nudge aim)
  if (e._adapt.stationaryT > 1.5) {
    // bias: already in attack selection? We'll trigger an extra area attack
    if (e.s === 0 && e.tm < 0.3 && Math.random() < 0.02) {
      for (let i = 0; i < 4; i++) HAZ.push({ t: 'rift', x: P.x + ri(-40, 40), y: P.y + ri(-40, 40), r: 16, tm: 1.0, maxTm: 1.0 });
    }
  }
  // if player far, boss speeds up (handled by k already). 
  // damage multiplier when vulnerable: store flag for damageEnemy (checked via e.vuln)
};

/* ---------- 6. DAMAGE HOOK FOR VULNERABILITY ---------- */
const _origDamageEnemyRL = damageEnemy;
damageEnemy = function (e, rawDmg, isCrit, hitAngle, el) {
  let dmg = rawDmg;
  if (e && e.vuln > 0) dmg *= 1.6;
  // relic: marca
  if (P && P._relicMarca && e && e.mk) dmg *= 1.4;
  // relic: furia baixa
  if (P && P._relicFuriaBaixa && P.hp / Math.max(1, P.mh) < 0.3) dmg *= 1.5;
  // relic: frontal
  if (P && P._relicFrontal && hitAngle != null && e) {
    const toE = Math.atan2(e.y - P.y, e.x - P.x);
    const aim = Math.atan2(P.aimY || 0, P.aimX || 1);
    if (Math.abs(((toE - aim + 9.4248) % 6.2832) - 3.1416) < 0.6) dmg *= 1.3;
  }
  _origDamageEnemyRL(e, dmg, isCrit, hitAngle, el);
  // relic: detonador
  if (P && P._relicDetonador && e && e.z <= 0 && e.hp <= 0) {
    // handled in killEnemy? add here as extra
  }
};

/* ---------- 7. RELOAD / AMMO TICK + TELEGRAPH + REGEN ---------- */
const _origUpdateGameRL = updateGame;
updateGame = function (dt) {
  if (!run || !P) { _origUpdateGameRL(dt); return; }
  // track player movement predictability
  if (P) {
    const mv = (typeof Input !== 'undefined' && Input.getMove) ? Input.getMove() : [0,0];
    P._moveHist = P._moveHist || [];
    P._moveHist.push({ x: mv[0], y: mv[1], t: tm });
    if (P._moveHist.length > 30) P._moveHist.shift();
    // predictability: variance of movement direction
    let vx=0,vy=0,n=0;
    for (const m of P._moveHist) { vx+=m.x; vy+=m.y; n++; }
    const mag = Math.hypot(vx,vy);
    P._predictability = n>10 ? (mag/n) : 0; // 0..1
  }
  // reload tick
  if (P.reloadT > 0) {
    P.reloadT = Math.max(0, P.reloadT - dt);
    if (P.reloadT <= 0) { P.ammo = P.maxAmmo; addFloat(P.x, P.y - 12, 'PRONTO', '#3ddc97'); AudioEngine.sfx('item'); }
  }
  // regen relics
  if (P._relicAuraVida) { P._regenT = (P._regenT || 0) + dt; if (P._regenT >= 1) { P._regenT = 0; if (P.hp < P.mh) P.hp = Math.min(P.mh, P.hp + 0.1); } }
  if (P._relicFome) { P.hp = Math.max(1, P.hp - 0.1 * dt); }
  // vulnerability decay player
  if (P.vuln > 0) P.vuln = Math.max(0, P.vuln - dt);
  // enemy telegraph decay
  for (const e of E) {
    if (e.telegraph > 0) e.telegraph = Math.max(0, e.telegraph - dt);
    if (e.vuln > 0) e.vuln = Math.max(0, e.vuln - dt);
  }
  _origUpdateGameRL(dt);
};

/* ---------- 8. ENEMY CATEGORIES ---------- */
const BEHAVIOR_CAT = { 0:'caçador',1:'invocador',2:'executor',3:'assassino',4:'atirador',5:'parasita',6:'corruptor',7:'guardião',8:'invocador',9:'deformado',10:'atirador',11:'parasita',12:'caçador',13:'assassino',14:'corruptor',15:'invocador' };
for (let i = 0; i < ENEMIES.length; i++) {
  if (!ENEMIES[i].cat) ENEMIES[i].cat = BEHAVIOR_CAT[ENEMIES[i].a] || 'caçador';
  ENEMIES[i].sec = ENEMIES[i].sec || (ENEMIES[i].a % 3 === 0 ? 'burst' : ENEMIES[i].a % 3 === 1 ? 'aoe' : 'dash');
}

/* ---------- 8b. SECONDARY ATTACK HANDLER (called from updateEnemy wrapper) ---------- */
// Tag enemies with category based on behavior index
const CATS = ['caçador','executor','atirador','invocador','parasita','guardião','assassino','deformado','corruptor','abominação'];
// assign in data? We'll set at runtime in mkEnemy already uses ENEMIES[type].cat if present.

/* ---------- 9. PERMADEATH: delete snapshot on death (already in triggerDeath). Ensure resume blocked after permadeath run */ 
const _origTriggerDeathRL = triggerDeath;
triggerDeath = function (cause) {
  _origTriggerDeathRL(cause);
  if (S.activeRun) { S.activeRun = null; saveState(); }
};

/* ---------- 10. SEEDED START ---------- */
const _origStartNewRunRL = startNewRun;
startNewRun = function (soulId, endless, mode, seed) {
  setRunSeed(seed);
  // ammo init handled by createFreshPlayer override
  _origStartNewRunRL(soulId, endless, mode);
  if (P) { P.ammo = P.maxAmmo; P.reloadT = 0; }
};

/* ---------- 11. RELIC DROPS + MINI-BOSS + ROUTE (spawn hooks) ---------- */
const _origSpawnRoomContentRL = spawnRoomContent;
spawnRoomContent = function (r) {
  _origSpawnRoomContentRL(r);
  const cx = (r.w * TS) / 2, cy = (r.h * TS) / 2;
  // relic pedestal in treasure/secret
  if (r.t === 't' || r.t === 'x') {
    if (Math.random() < 0.5) {
      const rid = Math.floor(Math.random() * RELICS.length);
      r.it.push({ x: cx, y: cy - 24, i: -1, p: 0, relic: rid });
    }
  }
  // mini-boss in challenge rooms
  if (r.t === 'd') {
    // keep as is
  }
};

// pickup handling for relic & gear already in interact/pickup loops? Add to pickup loop via override of clearRoom? Instead hook item pickup in index? 
// We'll handle relic pickup in the item pickup code path by checking o.relic in the loop. Need to patch: index.html pickup loop. We'll add a small patch via overriding? 
// Instead, add relic pickup handling in enterRoom? No. We'll monkeypatch by redefining the pickup loop is inside updateGame. Hard. 
// Alternative: handle relic pickups in updateGame wrapper before original: scan R.it for relic items near player.
const _origUpdateGameRL2 = updateGame;
updateGame = function (dt) {
  // relic pickup check
  if (run && R && R.it) {
    for (let i = R.it.length - 1; i >= 0; i--) {
      const o = R.it[i];
      if (o.relic != null && Math.hypot(o.x - P.x, o.y - P.y) < 16) {
        giveRelic(o.relic);
        R.it.splice(i, 1);
      }
    }
  }
  // telegraph rings handled in renderer overlay (systems5)
  _origUpdateGameRL2(dt);
};

/* ---------- 12. TELEGRAPH RENDER + VULNERABILITY INDICATOR ---------- */
// Hook into Renderer.drawGameScene via systems5? We'll add an overlay draw by wrapping Renderer.drawGameScene if exists.
if (typeof Renderer !== 'undefined' && Renderer.drawGameScene) {
  const _origDraw = Renderer.drawGameScene;
  Renderer.drawGameScene = function () {
    _origDraw();
    // draw telegraph rings + vulnerability
    const ctx = (typeof X !== 'undefined') ? X : null;
    if (!ctx) return;
    for (const e of (typeof E !== 'undefined' ? E : [])) {
      if (e.telegraph > 0) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255,80,80,0.7)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r + 12 + (1 - e.telegraph) * 6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      if (e.vuln > 0) {
        ctx.save();
        ctx.strokeStyle = 'rgba(120,220,255,0.8)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r + 8, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }
  };
}

/* ---------- ADAPTIVE: punish predictable player movement ---------- */
const _origHurtPlayerRL = hurtPlayer;
hurtPlayer = function (n) {
  let dmg = n;
  if (P && P._predictability > 0.6) dmg = n * 1.12;
  _origHurtPlayerRL(dmg);
};

/* ---------- 13. RELIC SYNERGY HELPERS exported ---------- */
window.RELICS = RELICS;
window.giveRelic = giveRelic;
window.setRunSeed = setRunSeed;
window.triggerReload = triggerReload;
