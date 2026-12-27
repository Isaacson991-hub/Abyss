'use strict';
/* ============================================================================
   EQUIPMENT SYSTEM — procedural gear with 7 rarities, affixes, procs, curses
   ============================================================================ */
const Equip = (() => {
  const RARITIES = ['comum', 'incomum', 'raro', 'epico', 'legend', 'mitico', 'abissal'];
  const RMUL = { comum: 1, incomum: 1.28, raro: 1.6, epico: 2.0, legend: 2.45, mitico: 3.0, abissal: 3.7 };
  const AFFIX_N = { comum: 1, incomum: 1, raro: 2, epico: 2, legend: 3, mitico: 3, abissal: 4 };
  const SLOTS = [
    { key: 'arma', name: 'Arma' }, { key: 'escudo', name: 'Mão Esquerda' }, { key: 'armadura', name: 'Armadura' },
    { key: 'mascara', name: 'Máscara' }, { key: 'amuleto', name: 'Amuleto' }, { key: 'anel', name: 'Anel' },
    { key: 'reliquia', name: 'Relíquia Proibida' }
  ];
  const SLOT_KEYS = SLOTS.map(s => s.key);
  const MOD_NAMES = {
    dm: 'Dano', mh: 'Vida máx.', sp: 'Velocidade', raPct: 'Cadência', cr: 'Crítico', ar: 'Armadura',
    pc: 'Perfuração', mu: 'Projéteis', lf: 'Alcance', ss: 'Vel. do tiro', aoe: 'Área', smPct: 'Almas',
    actPct: 'Poder ativo', luck: 'Sorte', dodge: 'Esquiva', corrRes: 'Resist. à corrupção'
  };
  const FLAG_NAMES = { burn: 'Queimadura nos tiros', poison: 'Veneno nos tiros', slow: 'Lentidão nos tiros', mark: 'Marca nos tiros', vamp: 'Cura ao abater' };
  const WEAPONS = [
    { n: 'Espada',   mods: { dm: 1.2 }, el: 'fisico',  lore: 'Lâmina reta de aço cinza.' },
    { n: 'Machado',  mods: { dm: 1.9, raPct: -6 }, el: 'fisico', lore: 'Pesado. Cada golpe lembra o dono anterior.' },
    { n: 'Adaga',    mods: { dm: 0.7, cr: 0.04, sp: 3 }, el: 'fisico', lore: 'Curta o bastante para caber numa mentira.' },
    { n: 'Cajado',   mods: { dm: 1.0, actPct: 8, lf: 0.08 }, el: 'astral', lore: 'Canaliza o que resta da luz antiga.' },
    { n: 'Arco',     mods: { dm: 0.9, ss: 30, cr: 0.03 }, el: 'fisico', lore: 'Corda feita de tendão de algo que fugiu.' },
    { n: 'Cetro',    mods: { dm: 1.3, actPct: 12 }, el: 'sagrado', lore: 'Já pertenceu a um sacerdote que duvidou.' },
    { n: 'Foice',    mods: { dm: 1.6, aoe: 6 }, el: 'sangue', lore: 'Colhe o que ainda respira.' }
  ];
  const OFFHANDS = [
    { n: 'Escudo', mods: { ar: 2, mh: 1 }, lore: 'Madeira e ferro gastos por séculos de impactos.' },
    { n: 'Broquel', mods: { ar: 1, dodge: 0.04 }, lore: 'Leve, feito para desviar em vez de parar.' },
    { n: 'Tomo', mods: { actPct: P0(10), actPct2: 0 }, lore: 'Páginas que reescrevem a reza a cada leitura.' }
  ];
  function P0(v) { return v; }
  const ARMORS = [
    { n: 'Cota de Malha', mods: { ar: 2, mh: 1 }, lore: 'Anéis que ainda guardam o calor de quem os vestiu.' },
    { n: 'Manto', mods: { sp: 4, dodge: 0.03 }, lore: 'Tecido que absorve a luz dos corredores.' },
    { n: 'Placas', mods: { ar: 3, sp: -3, mh: 1 }, lore: 'Selado com o brasão de uma casa esquecida.' },
    { n: 'Trapos', mods: { raPct: 5, sp: 3 }, lore: 'Leves. Cheiram a fumaça e a pressa.' }
  ];
  const MASKS = [
    { n: 'Máscara de Chumbo', mods: { mh: 1, ar: 1 }, lore: 'Esconde o rosto. Também esconde o medo.' },
    { n: 'Máscara de Osso', mods: { dm: 0.5, cr: 0.04 }, lore: 'Talhada de um antepassado que ninguém quis enterrar.' },
    { n: 'Máscara do Coro', mods: { smPct: 8, actPct: 6 }, lore: 'Quem a usa ouve as rezas numa língua morta.' },
    { n: 'Máscara Rachada', mods: { luck: 0.05, dodge: 0.03 }, lore: 'A rachadura forma um sorriso que nunca existiu.' }
  ];
  const AMULETS = [
    { n: 'Amuleto de Cinza', mods: { mh: 1, corrRes: 12 }, lore: 'Cinza prensada de uma fogueira que nunca apagou.' },
    { n: 'Olho de Vidro', mods: { cr: 0.05, lf: 0.08 }, lore: 'Acompanha o olhar de quem o carrega.' },
    { n: 'Coração Seco', mods: { mh: 2, smPct: 6 }, lore: 'Bate uma vez por andar.' },
    { n: 'Presa de Ferro', mods: { dm: 0.6, hp: 0 }, lore: 'Arrancada de algo que mordia mais fundo.' }
  ];
  const RINGS = [
    { n: 'Anel de Ferro', mods: { dm: 0.5, ar: 1 }, lore: 'Simples. Robusto. Difícil de perder.' },
    { n: 'Anel de Cinzas', mods: { raPct: 6, luck: 0.04 }, lore: 'Aquece perto de perigo.' },
    { n: 'Anel de Corrente', mods: { actPct: 10, smPct: 5 }, lore: 'Um elo fechado em si mesmo.' },
    { n: 'Anel Vazio', mods: { dodge: 0.05, sp: 4 }, lore: 'Não tem pedra. Tem um buraco que puxa o ar.' }
  ];
  const RELICS = [
    { n: 'Relíquia do Sem-Nome', mods: { dm: 0.9, mh: -1, smPct: 12 }, lore: 'Proibida. Sussurra nomes que você quase reconhece.' },
    { n: 'Coração de Rei', mods: { dm: 1.0, actPct: 10, corrRes: -20 }, lore: 'Proibida. Ainda pulsa, e cada pulso custa lucidez.' },
    { n: 'Chave do Fim', mods: { cr: 0.06, dodge: 0.04, mh: -1 }, lore: 'Proibida. Não abre portas; fecha perguntas.' },
    { n: 'Página Proibida', mods: { actPct: 16, raPct: 8, smPct: -10 }, lore: 'Proibida. Escrita na tinta que resta das memórias.' }
  ];
  const POOL_BY_SLOT = { arma: WEAPONS, escudo: OFFHANDS, armadura: ARMORS, mascara: MASKS, amuleto: AMULETS, anel: RINGS, reliquia: RELICS };
  const PREFIX = ['Enferrujado', 'Antigo', 'Sombrio', 'Sagrado', 'Rachado', 'Abissal', 'Esquecido', 'Carmesim', 'Gélido', 'Corrompido', 'Espectral', 'Real'];
  const SUFFIX = ['da Cinza', 'do Carcereiro', 'do Sem-Nome', 'dos Reis', 'do Olho', 'da Fenda', 'do Cárcere', 'da Última Hora', 'do Coro', 'da Cidade', 'do Mar', 'da Forja'];
  const AFFIXES = [
    { n: 'Vigoroso', k: 'mh', v: [1, 2], w: 6 }, { n: 'Afiado', k: 'dm', v: [0.3, 0.9], w: 8 }, { n: 'Ágil', k: 'sp', v: [3, 7], w: 6 },
    { n: 'Veloz', k: 'raPct', v: [4, 9], w: 6 }, { n: 'Preciso', k: 'cr', v: [0.03, 0.07], w: 6 }, { n: 'Blindado', k: 'ar', v: [1, 2], w: 5 },
    { n: 'Perfurante', k: 'pc', v: [1, 1], w: 3 }, { n: 'Fragmentado', k: 'mu', v: [1, 1], w: 2 }, { n: 'Sorteado', k: 'luck', v: [0.03, 0.08], w: 6 },
    { n: 'Etéreo', k: 'dodge', v: [0.03, 0.06], w: 5 }, { n: 'Resoluto', k: 'corrRes', v: [8, 18], w: 5 }, { n: 'Sôfrego', k: 'smPct', v: [5, 12], w: 5 },
    { n: 'Rúnico', k: 'actPct', v: [6, 14], w: 5 }, { n: 'Alcance Longo', k: 'lf', v: [0.08, 0.18], w: 5 }, { n: 'Explosivo', k: 'aoe', v: [5, 10], w: 3 }
  ];
  const PROCS = [
    { n: 'Flamejante', f: 'burn', w: 4 }, { n: 'Tóxica', f: 'poison', w: 4 }, { n: 'Gélida', f: 'slow', w: 4 },
    { n: 'Marcada', f: 'mark', w: 4 }, { n: 'Vampírica', f: 'vamp', w: 3 }
  ];
  let seq = 1;
  const ri = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
  const pk = a => a[Math.floor(Math.random() * a.length)];

  function rollRarity(floor, bias = 0) {
    const t = Math.min(1, (floor - 1) / 23);
    const w = [66, 22 + t * 4, 10 + t * 12, 4 + t * 14 + bias * 6, 1 + t * 10 + bias * 8, 0.3 + t * 5 + bias * 8, 0.05 + t * 2 + bias * 8];
    let tot = 0; w.forEach(v => tot += v);
    let r = Math.random() * tot;
    for (let i = 0; i < w.length; i++) { r -= w[i]; if (r <= 0) return RARITIES[i]; }
    return 'comum';
  }

  function addMod(mods, k, v) {
    if (k === 'hp') return;
    mods[k] = (mods[k] || 0) + v;
  }

  function gen(floor = 1, forceRarity = null, bias = 0, slot = null) {
    const rar = forceRarity && RARITIES.includes(forceRarity) ? forceRarity : rollRarity(floor, bias);
    const sl = slot && POOL_BY_SLOT[slot] ? slot : pk(SLOT_KEYS);
    const base = pk(POOL_BY_SLOT[sl]);
    const mul = RMUL[rar] * (1 + Math.max(0, floor - 1) * 0.05);
    const bmods = {};
    for (const k in base.mods) {
      if (k === 'actPct2') continue;
      let v = base.mods[k] * mul;
      if (k === 'pc' || k === 'mu') v = Math.max(1, Math.round(base.mods[k] * (rar === 'comum' || rar === 'incomum' ? 1 : rar === 'abissal' ? 2 : 1.5)));
      else if (k === 'ar' || k === 'mh') v = Math.max(1, Math.round(base.mods[k] * (0.75 + RMUL[rar] * 0.35)));
      else if (k === 'cr' || k === 'dodge' || k === 'luck') v = +(v).toFixed(3);
      else v = +v.toFixed(2);
      if (k === 'raPct' && v > 0) v = Math.round(v);
      bmods[k] = v;
    }
    const affs = [];
    const nAff = AFFIX_N[rar] - 1;
    for (let i = 0; i < nAff; i++) {
      const a = pk(AFFIXES);
      if (affs.some(x => x.k === a.k)) continue;
      let v = a.v[0] + (a.v[1] - a.v[0]) * (0.45 + 0.55 * Math.random());
      v *= (0.7 + RMUL[rar] * 0.3);
      if (a.k === 'pc' || a.k === 'mu') v = 1;
      else if (a.k === 'cr' || a.k === 'dodge' || a.k === 'luck') v = +v.toFixed(3);
      else v = Math.round(v);
      if (v <= 0) v = a.v[0];
      addMod(bmods, a.k, v);
      affs.push({ k: a.k, v, n: a.n });
    }
    // Special proc on weapons/amulets
    let proc = null;
    if ((sl === 'arma' || sl === 'anel' || sl === 'amuleto') && ['raro', 'epico', 'legend', 'mitico', 'abissal'].includes(rar) && Math.random() < 0.45) {
      proc = pk(PROCS);
      bmods[proc.f] = 1;
    }
    const curse = ['legend', 'mitico', 'abissal'].includes(rar) && Math.random() < 0.34;
    let curseText = '';
    if (curse) {
      const c = pk([{ k: 'mh', v: -1, t: 'sua vida máxima é drenada (-1).' }, { k: 'smPct', v: -10, t: 'as almas fogem de você (-10%).' }, { k: 'corrRes', v: -18, t: 'a corrupção o procura (-18% resistência).' }, { k: 'cr', v: -0.04, t: 'sua mira treme (-4% crítico).' }]);
      addMod(bmods, c.k, c.v);
      affs.push({ k: c.k, v: c.v, n: 'Maldito' });
      curseText = c.t;
    }
    const pre = pk(PREFIX);
    const name = `${base.n} ${pre}${rar !== 'comum' && Math.random() < 0.6 ? ' ' + pk(SUFFIX) : ''}`;
    const item = {
      id: seq++, slot: sl, base: base.n, n: name, rarity: rar, lvl: floor, up: 0,
      el: base.el || null, curse: curse ? 1 : 0, bmods, mods: Object.assign({}, bmods),
      proc: proc ? proc.f : null, desc: base.lore + (curse ? ' Maldição: ' + curseText : ''),
      affs, price: Math.round((7 + floor * 2.2) * RMUL[rar] * (curse ? 0.75 : 1))
    };
    applyUp(item);
    return item;
  }

  function applyUp(item) {
    const m = {};
    const f = 1 + 0.14 * (item.up || 0);
    for (const k in item.bmods) {
      let v = item.bmods[k] * f;
      if (['pc', 'mu', 'burn', 'poison', 'slow', 'mark', 'vamp'].includes(k)) v = item.bmods[k];
      else if (['cr', 'dodge', 'luck'].includes(k)) v = +v.toFixed(3);
      else if (k === 'raPct' || k === 'smPct' || k === 'actPct' || k === 'corrRes' || k === 'ar' || k === 'mh') v = Math.round(v);
      else v = +v.toFixed(2);
      m[k] = v;
    }
    if (m.mh !== undefined && Math.abs(item.bmods.mh) >= 1 && item.bmods.mh > 0) m.mh = Math.max(1, Math.round(item.bmods.mh * (1 + 0.1 * item.up)));
    if (item.bmods.mh !== undefined && item.bmods.mh < 0) m.mh = Math.min(-1, Math.round(item.bmods.mh));
    item.mods = m;
  }

  function sanitize(it) {
    if (!it || typeof it !== 'object') return null;
    if (!Number.isFinite(it.id) || !SLOT_KEYS.includes(it.slot)) return null;
    if (typeof it.n !== 'string' || !RARITIES.includes(it.rarity)) return null;
    const mods = {};
    if (it.mods && typeof it.mods === 'object') {
      for (const k in MOD_NAMES) {
        if (Number.isFinite(it.mods[k])) mods[k] = Math.max(-999, Math.min(999, it.mods[k]));
      }
      for (const k in FLAG_NAMES) if (it.mods[k]) mods[k] = 1;
    }
    const bmods = {};
    if (it.bmods && typeof it.bmods === 'object') for (const k in mods) if (Number.isFinite(it.bmods[k])) bmods[k] = it.bmods[k];
    else for (const k in mods) bmods[k] = mods[k];
    return {
      id: Math.floor(it.id), slot: it.slot,
      base: String(it.base || it.slot).slice(0, 24),
      n: it.n.slice(0, 48), rarity: it.rarity,
      lvl: Math.max(1, Math.min(99, Math.floor(Number(it.lvl) || 1))),
      up: Math.max(0, Math.min(5, Math.floor(Number(it.up) || 0))),
      el: it.el && ELEMENTS[it.el] ? it.el : null,
      curse: it.curse ? 1 : 0, bmods, mods,
      proc: it.proc && FLAG_NAMES[it.proc] ? it.proc : null,
      desc: String(it.desc || '').slice(0, 180),
      affs: Array.isArray(it.affs) ? it.affs.filter(a => a && typeof a === 'object').slice(0, 6).map(a => ({ k: String(a.k || ''), v: Number(a.v) || 0, n: String(a.n || '').slice(0, 24) })) : [],
      price: Math.max(0, Math.min(99999, Math.floor(Number(it.price) || 10)))
    };
  }

  function bonusOf(gear, equipped) {
    const gb = { mods: {}, flags: {}, el: null, n: 0 };
    if (!Array.isArray(gear) || !equipped) return gb;
    for (const sk of SLOT_KEYS) {
      const id = equipped[sk];
      if (id == null) continue;
      const it = gear.find(g => g.id === id && g.slot === sk);
      if (!it) continue;
      gb.n++;
      for (const k in it.mods) {
        if (FLAG_NAMES[k]) gb.flags[k] = 1;
        else gb.mods[k] = (gb.mods[k] || 0) + it.mods[k];
      }
      if (it.el && !gb.el) gb.el = it.el;
    }
    return gb;
  }

  function modLine(it) {
    const parts = [];
    for (const k in it.mods) {
      const v = it.mods[k];
      if (FLAG_NAMES[k]) { parts.push(FLAG_NAMES[k]); continue; }
      if (!MOD_NAMES[k]) continue;
      let txt;
      if (k === 'cr' || k === 'dodge' || k === 'luck') txt = (v >= 0 ? '+' : '') + Math.round(v * 100) + '% ' + MOD_NAMES[k];
      else if (k === 'raPct' || k === 'smPct' || k === 'actPct' || k === 'corrRes') txt = (v >= 0 ? '+' : '') + Math.round(v) + '% ' + MOD_NAMES[k];
      else txt = (v >= 0 ? '+' : '') + (Math.round(v * 100) / 100) + ' ' + MOD_NAMES[k];
      parts.push(txt);
    }
    return parts.join(' · ');
  }

  function upgradeCost(it) { return Math.round(6 + it.lvl * 1.5 + (it.up + 1) * (it.up + 1) * 2.2); }
  function salvageValue(it) {
    const tier = RARITIES.indexOf(it.rarity);
    return { coins: Math.round(it.price * 0.35), ferro: 1 + (tier >= 2 ? 1 : 0) + (it.up > 0 ? 1 : 0), essencia: tier >= 3 ? 1 : (Math.random() < 0.4 ? 1 : 0) };
  }
  function enhance(it) {
    if (it.up >= 5) return false;
    it.up++;
    applyUp(it);
    it.price = Math.round(it.price * 1.15);
    return true;
  }
  function enchant(it) {
    if (!it.bmods) return null;
    const keys = Object.keys(it.bmods).filter(k => MOD_NAMES[k]);
    if (!keys.length) return null;
    const k = pk(keys);
    let v = it.bmods[k];
    if (['pc', 'mu'].includes(k)) { if ((it.mods[k] || 0) >= 3) return 'Afiado ao máximo.'; v = Math.max(1, Math.round(v)) + 1; }
    else if (['cr', 'dodge', 'luck'].includes(k)) v = +(Math.max(0.01, v) * 1.25).toFixed(3);
    else if (v >= 0) v = Math.round(Math.max(1, v) * 1.22);
    else v = Math.round(v * 1.1);
    it.bmods[k] = v;
    applyUp(it);
    if (it.affs) it.affs.push({ k, v, n: 'Encantado' });
    return k;
  }
  function purify(it) {
    if (!it.curse) return false;
    it.curse = 0;
    for (const k in it.bmods) {
      if (it.affs && it.affs.some(a => a.n === 'Maldito' && a.k === k)) {
        delete it.bmods[k];
      }
    }
    it.affs = (it.affs || []).filter(a => a.n !== 'Maldito');
    applyUp(it);
    it.desc = (it.desc || '').split(' Maldição:')[0];
    return true;
  }
  function nextSeq(v) { if (Number.isFinite(v)) seq = Math.max(seq, Math.floor(v) + 1); }
  function getSeq() { return seq; }

  return { RARITIES, RMUL, SLOTS, SLOT_KEYS, MOD_NAMES, FLAG_NAMES, gen, sanitize, bonusOf, modLine, upgradeCost, salvageValue, enhance, enchant, purify, nextSeq, getSeq, rollRarity };
})();
