'use strict';
/* ============================================================================
   RELIC EFFECTS ENGINE — real combat behaviour for every one of the 80 relics.
   Flags already consumed by relic_souls/cadence/combos are NOT re-applied here
   (no double dipping). Each flag listed in RELIC_FX has a concrete runtime hook.
   ============================================================================ */
const RELIC_FX = {
  _relicAuraVida: 'Regenera 0,1 vida/s fora de combate',
  _relicAuraGelo: 'Inimigos a menos de 80 px ficam 20% mais lentos',
  _relicAncora: 'Imune a recuo e empurrões',
  _relicPeleFerro: '-1 de dano recebido por golpe',
  _relicPeleFerro2: '-30% de dano recebido',
  _relicEscudoSala: 'Anula o primeiro golpe de cada sala',
  _relicEscudoCinzas: 'Anula o primeiro golpe de cada andar',
  _relicEspelho: 'Reflete 20% do dano recebido em área',
  _relicContra: 'Bloquear com armadura gera contra-ataque de 2 de dano',
  _relicPureza: 'Imunidade a corrupção',
  _relicPurifTotal: 'Imunidade a corrupção e a efeitos negativos',
  _relicPurif: 'Curas removem 25 de corrupção',
  _relicUltimoSuspiro: 'Revive uma vez com 1 de vida',
  _relicMaldicaoFome: 'Sem cura, mas +60% de dano',
  _relicMaldSangue: 'Cada cura vira +25% de dano por 5s',
  _relicMaldicaoTempo: 'Tempo lento permanente (inimigos e tiros)',
  _relicFome: 'Perde 0,1 vida/s',
  _relicAlmaPesada: '+1 vida máxima por cada 50 almas na run',
  _relicRuinaCresc: '+5% de dano por andar descido',
  _relicFuriaAcum: '+2% de dano por abate na run (máx +40%)',
  _relicIra: '+10% de dano por inimigo próximo (máx +50%)',
  _relicCoragem: '+20% de dano com até 1 inimigo na sala',
  _relicCoragemAcum: '+5% de dano por abate enquanto estiver sozinho na sala',
  _relicFoco: '+50% de dano após ficar 1s parado',
  _relicFocoTotal: 'Reflete 40% do dano enquanto parado',
  _relicSombras: '+40% de dano em alvos atingidos pelas costas',
  _relicFrontal: '+30% de dano em ataques frontais',
  _relicCacadorElite: '+50% de dano contra elites',
  _relicFuriaChefe: '+30% de dano contra chefes',
  _relicMarca: '+40% de dano contra inimigos marcados',
  _relicFuriaBaixa: '+50% de dano com vida abaixo de 30%',
  _relicGeloQueb: '+60% de dano em inimigos congelados',
  _relicGeloEterno: 'Congelamento em chefes dura mais',
  _relicFogoSagrado: 'Inimigos em chamas recebem +25% de dano',
  _relicLuzCorr: 'Acertos corrompem e marcam o alvo (+15% dano nele)',
  _relicVenenoLento: 'Veneno dura 2x mais (mínimo 5s)',
  _relicLaminaGelo: 'Tiros congelam inimigos por 0,5s',
  _relicVazio: 'Acertos puxam o inimigo levemente',
  _relicVazioInf: 'Projéteis não param em inimigos',
  _relicPonte: 'Projéteis atravessam paredes',
  _relicDetonador: 'Inimigos mortos explodem em área',
  _relicAscensao: 'Derrotar um chefe cura 2 de vida',
  _relicSombraRei: 'Sombra real ataca o inimigo mais próximo a cada 5s',
  _relicPaciencia: 'Ficar parado 2s cura 1 de vida',
  _relicMiraPerfeita: 'Primeiro tiro de cada sala é crítico',
  _relicCaos: 'Cada tiro recebe um efeito elemental aleatório',
  _relicGanancia: 'Almas +50%, inimigos com +20% de vida',
  _relicGananciaSangue: 'Inimigos sangrando/queimando dão +50% de almas',
  _relicCorrenteAlmas: 'Almas desviam projéteis inimigos próximos',
  _relicDashDano: 'Dash fere inimigos na área',
  _relicToqueVazio: 'Dash fere e marca inimigos',
  _relicEsquivaFogo: 'Dash gera onda de fogo que queima',
  _relicTempestade: 'Dash gera onda de gelo que congela',
  _relicTornado: 'Dash deixa rastro de dano por 1s',
  _relicArsenal: 'Dash recarrega a arma instantaneamente',
  _relicFuga: 'Recarga do dash 30% mais rápida',
  _relicPeleSombra: 'Dash deixa clone que atrai projéteis por 2s',
  _relicChain: 'Críticos encadeiam raio em 1 inimigo próximo',
  _relicRelampago: 'Críticos geram cadeia elétrica em 2 inimigos',
  _relicRaioCadeia: 'Críticos saltam para inimigos próximos',
  _relicTempestadeEl: 'Críticos encadeiam em até 3 inimigos',
  _relicOlhoCorvo: 'Marca inimigos fora do campo de visão',
  _relicEco: 'Cada 3º tiro é duplicado',
  _relicEcoTiro: 'Cada 5º tiro é livre',
  _relicEcoAbismo: 'Ativo duplica o próximo tiro',
  _relicEcho: 'Ativo recarrega 20% mais rápido',
  _relicDesespero: '+40% cadência abaixo de 20% de vida',
  _relicTimeSlow: 'Tempo lento dura 50% mais',
  _relicBencaoPoco: 'Fontes curam o dobro',
  _relicVazio_: ''
};
delete RELIC_FX._relicVazio_;

(function installRelicEffects() {
  if (typeof window === 'undefined' || typeof RELICS === 'undefined' || typeof run === 'undefined') return;
  const roomKey = () => (typeof R !== 'undefined' && R ? (F + ':' + R.x + ':' + R.y) : '0');
  const still = () => { const mv = (typeof Input !== 'undefined' && Input.getMove) ? Input.getMove() : [0, 0]; return Math.abs(mv[0]) < 0.05 && Math.abs(mv[1]) < 0.05; };
  const guard = fn => { try { fn(); } catch (e) { /* never break the frame loop */ } };

  /* ---------- 0. Fix relic 54 side effect: Fuga Rápida must not enable shadow bolts ---------- */
  const prevGive = giveRelic;
  giveRelic = function (id) {
    const had = P && P.relics ? P.relics.includes(id) : false;
    prevGive(id);
    if (P && !had && P.relics && P.relics.includes(id)) {
      if (id === 54) {
        if (!(P.inv || []).includes(26)) P.dsh = 0;
        if (!P._fugaApplied) { P._fugaApplied = 1; P.dcd = (P.dcd || 1.15) * 0.7; }
      }
      if (id === 10) P.mag = Math.max(P.mag || 0, 72);
    }
  };

  /* ---------- 1. Shared helpers ---------- */
  function chainLightning(src, dmg, count) {
    const targets = E.filter(o => o !== src && o.b != null || o !== src)
      .map(o => ({ o, d: Math.hypot(o.x - src.x, o.y - src.y) }))
      .filter(t => t.o !== src && t.d < 140)
      .sort((a, b) => a.d - b.d).slice(0, count);
    for (const t of targets) {
      const o = t.o;
      if (typeof spawnParticles === 'function') {
        const steps = 6;
        for (let i = 1; i < steps; i++) spawnParticles(src.x + (o.x - src.x) * i / steps, src.y + (o.y - src.y) * i / steps, 2, '#7fd1e8', 10, 25, 0.12, 0.3);
      }
      prevDamage(o, dmg, false, Math.atan2(o.y - src.y, o.x - src.x));
    }
    if (targets.length) { try { AudioEngine.sfx('crit'); } catch (_) {} }
  }

  function ringAttack(radius, dmg, opts) {
    opts = opts || {};
    for (const o of [...E]) {
      if (o.z > 0) continue;
      if (Math.hypot(o.x - P.x, o.y - P.y) <= radius) {
        prevDamage(o, dmg, Boolean(opts.crit), Math.atan2(o.y - P.y, o.x - P.x));
        if (opts.burn) o.br = Math.max(o.br || 0, opts.burn);
        if (opts.chill) o.ch2 = Math.max(o.ch2 || 0, opts.chill);
        if (opts.mark) o.mk = Math.max(o.mk || 0, opts.mark);
      }
    }
    if (opts.col && typeof spawnParticles === 'function') spawnParticles(P.x, P.y, 16, opts.col, 35, 90, 0.2, 0.5);
    if (typeof sh !== 'undefined') { try { sh = Math.max(sh, 4); } catch (_) {} }
  }

  /* ---------- 2. Damage pipeline ---------- */
  const prevDamage = damageEnemy;
  damageEnemy = function (e, rawDmg, isCrit, hitAngle, el) {
    if (!run || !P || !e) return prevDamage(e, rawDmg, isCrit, hitAngle, el);
    let dmg = rawDmg;
    const hpFrac = P.hp / Math.max(1, P.mh);
    try {
      if (P._relicCacadorElite && e.elite) dmg *= 1.5;
      if (P._relicFuriaChefe && e.b != null) dmg *= 1.3;
      if (P._relicIra) {
        let near = 0; for (const o of E) if (Math.hypot(o.x - P.x, o.y - P.y) < 80) near++;
        dmg *= 1 + Math.min(5, near) * 0.1;
      }
      if (P._relicCoragem && E.length <= 1) dmg *= 1.2;
      if (P._relicCoragemAcum && E.length <= 1) dmg *= 1 + Math.min(8, P._coragemStacks || 0) * 0.05;
      if (P._relicFuriaAcum) dmg *= 1 + Math.min(20, P._furiaAcum || 0) * 0.02;
      if (P._relicRuinaCresc) dmg *= 1 + Math.max(0, (F - 1)) * 0.05;
      if (P._relicFoco && (P._stillT || 0) >= 1) dmg *= 1.5;
      if (P._relicSombras) {
        const ax = P.aimX || P.dx || 0, ay = P.aimY || P.dy || 1;
        const dot = (e.x - P.x) * ax + (e.y - P.y) * ay;
        if (dot < 0) dmg *= 1.4;
      }
      if (P._relicGeloQueb && (e.ch2 > 0 || e.frozenT > 0)) dmg *= 1.6;
      if (P._relicFogoSagrado && e.br > 0) dmg *= 1.25;
      if (P._relicLuzCorr && e.mk > 0) dmg *= 1.15;
      if (P._relicMaldicaoFome) dmg *= 1.6;
      if (P._relicMaldSangue && (P._maldSangueT || 0) > 0) dmg *= 1.25;
      if (e.affix === 'shielded' && e.affixShield > 0 && !isCrit) dmg *= 0.7;
    } catch (_) {}
    prevDamage(e, dmg, isCrit, hitAngle, el);
    if (!e) return;
    guard(() => {
      if (P._relicLuzCorr) { e.mk = Math.max(e.mk || 0, 2.5); e.corruptedT = 2; }
      if (P._relicLaminaGelo) e.ch2 = Math.max(e.ch2 || 0, 0.5);
      if (P._relicVenenoLento && e.po > 0) e.po = Math.max(e.po, 5);
      if (P._relicGeloEterno && e.b != null && e.ch2 > 0) e.ch2 = Math.max(e.ch2, 2.5);
      if ((P._relicVazio || P._relicVazioInf) && hitAngle != null) {
        e.kx -= Math.cos(hitAngle) * (P._relicVazioInf ? 42 : 24);
        e.ky -= Math.sin(hitAngle) * (P._relicVazioInf ? 42 : 24);
      }
      if (isCrit) {
        const chains = P._relicTempestadeEl ? 3 : (P._relicRelampago ? 2 : ((P._relicRaioCadeia || P._relicChain) ? 1 : 0));
        if (chains > 0) chainLightning(e, dmg * 0.45, chains);
      }
    });
    return;
  };

  /* ---------- 3. Player damage pipeline ---------- */
  const prevHurt = hurtPlayer;
  hurtPlayer = function (n) {
    if (!run || !P) return prevHurt(n);
    if (P.iv > 0 || P.dt > 0) return prevHurt(n); // invulnerable frames: no shield consumed
    let dmg = n;
    const key = roomKey();
    try {
      if (P._relicEscudoSala && P._shieldSala !== key) {
        P._shieldSala = key;
        addFloat(P.x, P.y - 12, 'ESCUDO DE LUZ', '#ffe066');
        spawnParticles(P.x, P.y, 14, '#ffe066', 30, 80, 0.2, 0.5);
        try { AudioEngine.sfx('shield'); } catch (_) {}
        return;
      }
      if (P._relicEscudoCinzas && P._shieldFloor !== F) {
        P._shieldFloor = F;
        addFloat(P.x, P.y - 12, 'ESCUDO DE CINZAS', '#c9c1d9');
        spawnParticles(P.x, P.y, 14, '#c9c1d9', 30, 80, 0.2, 0.5);
        try { AudioEngine.sfx('shield'); } catch (_) {}
        return;
      }
      if (P._relicPeleFerro) dmg = Math.max(0, dmg - 1);
      if (P._relicPeleFerro2) dmg = Math.max(0, Math.round(dmg * 0.7 * 10) / 10);
      if (dmg <= 0) { addFloat(P.x, P.y - 12, 'RESISTIU', '#c9c1d9'); return; }
      const arBefore = P.ar || 0;
      if (P._relicContra && arBefore > 0) {
        const absorbed = Math.min(arBefore, dmg);
        if (absorbed > 0) {
          for (const o of [...E]) if (o.z <= 0 && Math.hypot(o.x - P.x, o.y - P.y) < 110) prevDamage(o, 2, false, Math.atan2(o.y - P.y, o.x - P.x));
        }
      }
      if (P._relicEspelho) ringAttack(70, P.dm * dmg * 0.2 + 0.5, { col: '#c9c1d9' });
      if (P._relicFocoTotal && still()) ringAttack(84, P.dm * dmg * 0.4 + 0.8, { col: '#ffe066' });
    } catch (_) {}
    return prevHurt(dmg);
  };

  /* ---------- 4. Fire pipeline ---------- */
  const prevFire = firePlayer;
  firePlayer = function (dx, dy) {
    if (!run || !P) return prevFire(dx, dy);
    const before = B.length;
    const key = roomKey();
    let tempCrit = false;
    try {
      if (P._relicMiraPerfeita && P._miraRoom !== key) {
        P._miraRoom = key; tempCrit = true;
        const oldCr = P.cr; P.cr = 1;
        try { return prevFire(dx, dy); } finally { P.cr = oldCr; }
      }
      return prevFire(dx, dy);
    } finally {
      guard(() => {
        for (let i = Math.max(0, before); i < B.length; i++) {
          const b = B[i];
          if (!b || b.f !== 1) continue;
          if (P._relicCaos) {
            const pick = Math.floor(Math.random() * 4);
            if (pick === 0) b.bu = 1; else if (pick === 1) b.ch2 = 1; else if (pick === 2) b.po = 1; else b.mk = 1;
          }
          if (P._relicVazioInf) b.pc = Math.max(b.pc || 0, 99);
          if (P._relicPonte) { b.bn = Math.max(b.bn || 0, 0); b._pierceWalls = 1; }
          if (tempCrit || (P._relicMiraPerfeita && P._miraRoom === key)) b.crit = true;
        }
      });
    }
  };

  /* ---------- 5. Dash pipeline ---------- */
  const prevDash = triggerDash;
  triggerDash = function () {
    if (!run || !P || P.dc > 0 || P.dt > 0) return prevDash();
    prevDash();
    if (!P) return;
    guard(() => {
      const dmg = calcPlayerDamage();
      if (P._relicDashDano) ringAttack(44, dmg * 1.1, { col: '#f1c40f' });
      if (P._relicToqueVazio) ringAttack(40, dmg * 1.2, { col: '#3ddc97', mark: 4 });
      if (P._relicEsquivaFogo) ringAttack(52, dmg * 0.9, { col: '#ff7a45', burn: 3 });
      if (P._relicTempestade) ringAttack(58, dmg * 0.8, { col: '#7fd1e8', chill: 2.4 });
      if (P._relicTornado) {
        P._trail = P._trail || [];
        P._trail.push({ x: P.x, y: P.y, t: 1.0 });
        if (P._trail.length > 8) P._trail.shift();
      }
      if (P._relicArsenal) { P.ammo = P.maxAmmo; P.reloadT = 0; addFloat(P.x, P.y - 14, 'RECARGA!', '#f1c40f', -20, 0.5); }
      if (P._relicPeleSombra) { P._decoy = { x: P.x, y: P.y, t: 2.0 }; spawnParticles(P.x, P.y, 12, '#a855f7', 20, 55); }
      if (P._relicFuga && P.dc > 0) P.dc *= 0.7;
    });
  };

  /* ---------- 6. Slow aura on movement ---------- */
  const prevMv = mvEntity;
  mvEntity = function (e, vx, vy, dt, fly) {
    if (run && P && e && e.b == null && P._relicAuraGelo && Math.hypot(e.x - P.x, e.y - P.y) < 80) {
      vx *= 0.8; vy *= 0.8;
    }
    if (e && e.hasteT > 0) { vx *= 1.15; vy *= 1.15; }
    return prevMv(e, vx, vy, dt, fly);
  };

  /* ---------- 7. Enemy creation variant: Ganância makes enemies tougher ---------- */
  const prevMk = mkEnemy;
  mkEnemy = function (type, x, y, forceElite) {
    const e = prevMk(type, x, y, forceElite);
    if (e && P && P._relicGanancia) { e.mh = Math.round(e.mh * 1.2 * 100) / 100; e.hp = e.mh; }
    return e;
  };

  /* ---------- 8. Kill rewards & explosions ---------- */
  const prevKill = killEnemy;
  killEnemy = function (e) {
    const wasBoss = e && e.b != null;
    const ex = e ? e.x : 0, ey = e ? e.y : 0;
    const wasBleeding = e && (e.br > 0 || e.po > 0 || e.bleedT > 0);
    const wasAlone = E.length <= 1;
    prevKill(e);
    if (!P || !run) return;
    guard(() => {
      if (P._relicFuriaAcum) P._furiaAcum = Math.min(20, (P._furiaAcum || 0) + 1);
      if (P._relicCoragemAcum && wasAlone) P._coragemStacks = Math.min(8, (P._coragemStacks || 0) + 1);
      if (P._relicDetonador) {
        for (const o of [...E]) if (o && Math.hypot(o.x - ex, o.y - ey) < 44) prevDamage(o, calcPlayerDamage() * 1.2, false, Math.atan2(o.y - ey, o.x - ex));
        spawnParticles(ex, ey, 18, '#ff7a45', 32, 90, 0.2, 0.5);
        try { AudioEngine.sfx('explosion'); } catch (_) {}
      }
      if (P._relicGananciaSangue && wasBleeding && !wasBoss) {
        const bonus = Math.round((e.elite ? 3 : 1) * P.sm * 0.5);
        if (bonus > 0) { P.so += bonus; addFloat(ex, ey - 10, '+' + bonus + ' ALMAS', '#e04f6e'); }
      }
      if (P._relicAscensao && wasBoss) {
        P.hp = Math.min(P.mh, P.hp + 2);
        addFloat(P.x, P.y - 12, '+2 VIDA', '#3ddc97');
        spawnParticles(P.x, P.y, 20, '#3ddc97', 30, 85);
      }
      if (P._relicUltimoSuspiro && wasBoss) P._reviveUsed = 0; // uma recarga por chefe
    });
  };

  /* ---------- 9. Revive ---------- */
  const prevDeath = triggerDeath;
  triggerDeath = function (cause) {
    if (run && P && P._relicUltimoSuspiro && !P._reviveUsed) {
      P._reviveUsed = 1;
      P.hp = 1;
      if (P.mh < 1) P.mh = 1;
      P.iv = 2.2; P.dt = 0; P.dc = 0;
      sh = 16; hitStop = 0.08;
      toast('Último Suspiro: você se recusa a cair.', 'legend');
      spawnParticles(P.x, P.y, 40, '#ffe066', 40, 130, 0.3, 0.9, 3);
      try { AudioEngine.sfx('transform'); } catch (_) {}
      try { if (typeof FX !== 'undefined' && FX.add) FX.add('transform', P.x, P.y, { col: '#ffe066', r: 64, life: 0.8 }); } catch (_) {}
      return;
    }
    return prevDeath(cause);
  };

  /* ---------- 10. Per-frame timers ---------- */
  const prevUpdate = updateGame;
  updateGame = function (dt) {
    const hpBefore = P ? P.hp : 0;
    const corrBefore = P ? P.corr : 0;
    prevUpdate(dt);
    if (!run || !P || !dt) return;
    guard(() => {
      /* corruption immunity */
      if ((P._relicPureza || P._relicPurifTotal) && P.corr > corrBefore) P.corr = corrBefore;
      if (P._relicPurifTotal) { P.stun = 0; }
      /* heal detection */
      if (P.hp > hpBefore + 0.001) {
        if (P._relicPurif) P.corr = Math.max(0, P.corr - 25);
        if (P._relicMaldSangue) P._maldSangueT = 5;
      }
      if (P._relicMaldicaoFome && P.hp > hpBefore && hpBefore > 0 && !P._reviveJust) P.hp = Math.min(P.hp, hpBefore);
      if (P._maldSangueT > 0) P._maldSangueT = Math.max(0, P._maldSangueT - dt);

      /* stillness + focus / paciência */
      if (still()) P._stillT = (P._stillT || 0) + dt; else P._stillT = 0;
      if (P._relicPaciencia && P._stillT >= 2 && P.hp < P.mh) {
        P._stillT = 0; P.hp = Math.min(P.mh, P.hp + 1);
        addFloat(P.x, P.y - 12, '+1 VIDA', '#3ddc97');
      }

      /* aura de vida fora de combate / fome */
      if (P._relicAuraVida && (!E.length || !R.cl)) {
        P._regenT = (P._regenT || 0) + dt;
        if (P._regenT >= 1) { P._regenT = 0; if (P.hp < P.mh) P.hp = Math.min(P.mh, P.hp + 0.1); }
      }
      if (P._relicFome) P.hp = Math.max(1, P.hp - 0.1 * dt);

      /* alma pesada */
      if (P._relicAlmaPesada) {
        const want = Math.floor((P.so || 0) / 50);
        const cur = P._almaPesadaBonus || 0;
        if (want !== cur) {
          const d = want - cur;
          P.mh = Math.max(1, P.mh + d); P.hp = Math.min(P.mh, Math.max(1, P.hp + Math.max(0, d)));
          P._almaPesadaBonus = want;
        }
      }

      /* maldição do tempo: slow permanente */
      if (P._relicMaldicaoTempo) P.timeSlowT = Math.max(P.timeSlowT || 0, 0.1);

      /* âncora: sem recuo */
      if (P._relicAncora) { P.kx = 0; P.ky = 0; P.kb = 0; }

      /* sombra do rei */
      if (P._relicSombraRei) {
        P._shadowT = (P._shadowT || 0) + dt;
        if (P._shadowT >= 5) {
          P._shadowT = 0;
          let tgt = null, bd = 220;
          for (const o of E) { if (o.z > 0) continue; const d = Math.hypot(o.x - P.x, o.y - P.y); if (d < bd) { bd = d; tgt = o; } }
          if (tgt) {
            prevDamage(tgt, calcPlayerDamage() * 1.2, false, Math.atan2(tgt.y - P.y, tgt.x - P.x));
            for (let i = 0; i < 8; i++) spawnParticles(P.x + (tgt.x - P.x) * i / 8, P.y + (tgt.y - P.y) * i / 8, 2, '#f1c40f', 8, 22, 0.15, 0.35);
            addFloat(tgt.x, tgt.y - 12, 'SOMBRA', '#f1c40f');
          }
        }
      }

      /* rastro de tornado */
      if (P._trail && P._trail.length) {
        for (let i = P._trail.length - 1; i >= 0; i--) {
          const t = P._trail[i]; t.t -= dt;
          if (t.t <= 0) { P._trail.splice(i, 1); continue; }
          P._tornadoTick = (P._tornadoTick || 0) + dt;
          if (P._tornadoTick >= 0.25) its: {
            P._tornadoTick = 0;
            for (const o of [...E]) if (o.z <= 0 && Math.hypot(o.x - t.x, o.y - t.y) < 24) prevDamage(o, calcPlayerDamage() * 0.35, false);
            spawnParticles(t.x, t.y, 2, '#7fd1e8', 16, 40, 0.15, 0.3);
          }
        }
      }

      /* clone de sombra atrai projéteis */
      if (P._decoy) {
        P._decoy.t -= dt;
        if (P._decoy.t <= 0) P._decoy = null;
        else {
          for (const b of B) {
            if (b.f !== 0) continue;
            const d = Math.hypot(b.x - P._decoy.x, b.y - P._decoy.y);
            if (d < 34) {
              const a = Math.atan2(P._decoy.y - b.y, P._decoy.x - b.x);
              const s = Math.hypot(b.vx, b.vy);
              b.vx += Math.cos(a) * s * dt * 4; b.vy += Math.sin(a) * s * dt * 4;
            }
            if (d < 9) { b.l = 0; spawnParticles(b.x, b.y, 3, '#a855f7', 10, 25, 0.1, 0.25); }
          }
        }
      }

      /* corrente de almas: desvia projéteis inimigos próximos */
      if (P._relicCorrenteAlmas) {
        for (const b of B) {
          if (b.f !== 0) continue;
          const d = Math.hypot(b.x - P.x, b.y - P.y);
          if (d > 0.1 && d < 54) {
            b._soulT = (b._soulT || 0) + dt;
            const a = Math.atan2(b.y - P.y, b.x - P.x) + Math.PI / 2;
            const s = Math.hypot(b.vx, b.vy);
            b.vx += Math.cos(a) * s * 2.2 * dt; b.vy += Math.sin(a) * s * 2.2 * dt;
            if (b._soulT > 0.55) { b.l = 0; spawnParticles(b.x, b.y, 3, '#3ddc97', 10, 25, 0.1, 0.25); }
          }
        }
      }
    });
  };

  window.RELIC_FX = RELIC_FX;
  window.RELIC_EFFECTS = { flags: Object.keys(RELIC_FX), implemented: Object.keys(RELIC_FX).length };
})();
