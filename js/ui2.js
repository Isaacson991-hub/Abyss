'use strict';
/* ============================================================================
   EXPANSION UI 2/2 — GEAR TAB, COLLECTIONS (BESTIARY, NPCS, ENDINGS), STATS
   ============================================================================ */
UIx.gearTab = function () {
  const eqRows = Equip.SLOTS.map(sl => {
    const it = P.gear.find(g => g.id === P.equipped[sl.key]);
    if (!it) return `<div class="stat-row"><span><strong>${sl.name}</strong></span><span class="muted">vazio</span></div>`;
    const r = RARITY_INFO[it.rarity] || RARITY_INFO.common;
    return `<div class="card" style="margin:3px 0"><div class="card-title"><span class="${r.cls}">${esc(it.n)}${it.up ? ' +' + it.up : ''}${it.curse ? ' ☠' : ''}</span><span class="badge ${r.cls}">${r.label} · ${sl.name}</span></div>
      <div class="muted">${esc(Equip.modLine(it))}</div>
      <button class="btn sm" onclick="unequipGear('${sl.key}')">Desequipar</button></div>`;
  }).join('');
  const inv = P.gear.map(it => {
    const r = RARITY_INFO[it.rarity] || RARITY_INFO.common;
    const equipped = P.equipped[it.slot] === it.id;
    const cost = Equip.upgradeCost(it);
    const slotName = (Equip.SLOTS.find(s => s.key === it.slot) || {}).name || it.slot;
    return `<div class="card ${equipped ? 'selected' : ''}">
      <div class="card-title"><span class="${r.cls}">${esc(it.n)}${it.up ? ' +' + it.up : ''}${it.curse ? ' ☠' : ''}</span><span class="badge ${r.cls}">${r.label} · ${esc(slotName)}</span></div>
      <div class="muted">${esc(Equip.modLine(it))}</div>
      <div class="muted">${esc(it.desc)}</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap">
        ${equipped ? `<button class="btn sm" onclick="unequipGear('${it.slot}')">Desequipar</button>` : `<button class="btn sm gold" onclick="equipGear(${it.id})">Equipar</button>`}
        <button class="btn sm" ${it.up >= 5 || P.co < cost ? 'disabled' : ''} onclick="upgradeGear(${it.id})">${it.up >= 5 ? 'Máx +5' : 'Aprimorar $' + cost}</button>
        <button class="btn sm" ${(P.mats.essencia || 0) < 1 || P.co < 8 + it.lvl * 2 ? 'disabled' : ''} onclick="enchantGear(${it.id})">Encantar ($${8 + it.lvl * 2} + 1 ess.)</button>
        ${it.curse ? `<button class="btn sm" onclick="purifyGear(${it.id})">Purificar ($12 + 2 ess.)</button>` : ''}
        <button class="btn sm" onclick="salvageGear(${it.id})">Desmontar</button>
      </div></div>`;
  }).join('');
  return `<div class="muted">Equipados: ${P.gb.n}/${Equip.SLOTS.length} · Inventário ${P.gear.length}/30 · Arma define o elemento dos seus tiros (${esc((ELEMENTS[P.gearEl || P.el] || {}).name || 'Físico')}).</div>
    <div class="card">${eqRows}</div>
    <div class="card-grid">${inv || '<div class="muted">Sem equipamentos. Derrote elites, abra baús ou compre de Tobias.</div>'}</div>`;
};

UI.collections = function (tab = 'items') {
  let content = '';
  if (tab === 'items') {
    const disc = Object.keys(S.codexItems).length;
    content = `<div class="muted">Descobertos: ${disc}/${ITEMS.length}</div><div class="card-grid">` +
      ITEMS.map((it, i) => {
        const ok = Boolean(S.codexItems[i]);
        const rar = RARITY_INFO[it.rarity];
        return `<div class="card ${ok ? '' : 'locked'}"><div class="card-title"><span class="${ok ? rar.cls : ''}">${ok ? esc(it.name) : '???'}</span><span class="badge ${ok ? rar.cls : ''}">${rar.label}</span></div><div class="muted">${ok ? esc(it.desc) : 'Encontre este artefato no Abismo para registrá-lo.'}</div></div>`;
      }).join('') + `</div>`;
  } else if (tab === 'best') {
    const seen = Object.keys(S.codexEnemies).length;
    content = `<div class="muted">Criaturas registradas: ${seen}/${ENEMIES.length} · Fraquezas são reveladas ao acertar o elemento certo.</div><div class="card-grid">` +
      ENEMIES.map((e, i) => {
        const c = S.codexEnemies[i];
        const el = k => (ELEMENTS[k] || {}).name || k;
        return `<div class="card ${c ? '' : 'locked'}"><div class="card-title"><span style="color:${c ? e.c : ''}">${c ? esc(e.name) : '???'}</span><span class="badge">${c ? 'Vida ' + e.h : 'Não visto'}</span></div>
          <div class="muted">${c ? `Fraqueza: <span style="color:var(--gold)">${c.w ? el(e.weak) : '???'}</span> · Resistência: <span style="color:var(--cyan)">${c.r ? el(e.res) : '???'}</span>` : 'Enfrente esta criatura para registrá-la.'}</div></div>`;
      }).join('') + `</div>`;
  } else if (tab === 'bosses') {
    content = `<div class="card-grid">` + BOSSES.map(b => {
      const k = S.bossKills[b.id] || 0;
      return `<div class="card ${k > 0 ? '' : 'locked'}"><div class="card-title"><span style="color:${b.c}">${k > 0 ? esc(b.name) : '???'}</span><span class="badge">Abates: ${k}</span></div>
        <div class="muted">${k > 0 ? esc(b.title) + ' · Vida base ' + b.h : 'Andar ' + (b.id + 1) + ' · Enfrente para revelar.'}</div>
        <div class="lore-quote" style="font-size:12px">${k > 0 ? esc(b.intro) + ' — Fraqueza: ' + ((ELEMENTS[b.weak] || {}).name || b.weak) + ' · Resiste a ' + ((ELEMENTS[b.res] || {}).name || b.res) : 'Registro lacrado.'}</div></div>`;
    }).join('') + `</div>`;
  } else if (tab === 'lore') {
    const cnt = Object.keys(S.lore).length;
    content = `<div class="muted">Memórias e documentos: ${cnt}/${LORE.length}</div>` + LORE.map(f => {
      const ok = Boolean(S.lore[f.id]);
      return `<div class="card ${ok ? '' : 'locked'}"><div class="card-title"><span>${ok ? esc(f.title) : `Fragmento ${f.id + 1} — Perdido`}</span></div><div class="${ok ? 'lore-quote' : 'muted'}">${ok ? esc(f.text) : 'Explore monólitos, salas secretas e converse com NPCs para recuperar.'}</div></div>`;
    }).join('');
  } else if (tab === 'npc') {
    content = `<div class="card-grid">` + NPCS.map(n => {
      const met = Boolean(S.npcsMet[n.id]);
      return `<div class="card ${met ? '' : 'locked'}"><div class="card-title"><span style="color:${n.col}">${met ? esc(n.name) : '???'}</span><span class="badge">${FAC_INFO[n.faction].name}</span></div>
        <div class="muted">${met ? esc(n.title) + ' — aparece a partir do Andar ' + n.minFloor : 'Aparece a partir do Andar ' + n.minFloor + '.'}</div>
        <div class="lore-quote" style="font-size:12px">${met ? esc(n.greet) : 'Encontre este habitante em salas de evento ou descanso.'}</div></div>`;
    }).join('') + `</div>`;
  } else if (tab === 'ends') {
    content = `<div class="muted">Finais descobertos: ${Object.keys(S.endingsSeen).length}/${ENDINGS.length}</div><div class="card-grid">` + ENDINGS.map(e => {
      const ok = Boolean(S.endingsSeen[e.id]);
      return `<div class="card ${ok ? 'selected' : 'locked'}"><div class="card-title"><span style="color:${ok ? 'var(--gold)' : ''}">${ok ? esc(e.title) : '???'}</span><span class="badge">${ok ? 'Visto' : 'Oculto'}</span></div><div class="${ok ? 'lore-quote' : 'muted'}" style="font-size:12px">${ok ? esc(e.text) : 'Certas escolhas, chefes, relíquias e reputações levam a este desfecho.'}</div></div>`;
    }).join('') + `</div>`;
  } else {
    content = `<div class="muted">Sinergias descobertas: ${Object.keys(S.synergies).length}/${SYNERGIES.length}</div><div class="card-grid">` +
      SYNERGIES.map(sy => {
        const ok = Boolean(S.synergies[sy.id]);
        return `<div class="card ${ok ? 'selected' : 'locked'}"><div class="card-title"><span style="color:var(--green)">${ok ? esc(sy.name) : 'Sinergia Oculta'}</span></div><div class="muted">${ok ? esc(sy.desc) : 'Combine os artefatos necessários para despertar este efeito.'}</div></div>`;
      }).join('') + `</div>`;
  }
  UIx.render(`
    <div class="panel-head"><h2>Coleções</h2><button class="btn sm" onclick="UI.title()">Voltar</button></div>
    <div class="panel-body">
      <div class="tabs">
        <button class="tab ${tab === 'items' ? 'active' : ''}" onclick="UI.collections('items')">Artefatos</button>
        <button class="tab ${tab === 'best' ? 'active' : ''}" onclick="UI.collections('best')">Bestiário</button>
        <button class="tab ${tab === 'bosses' ? 'active' : ''}" onclick="UI.collections('bosses')">Chefes</button>
        <button class="tab ${tab === 'lore' ? 'active' : ''}" onclick="UI.collections('lore')">Memórias</button>
        <button class="tab ${tab === 'npc' ? 'active' : ''}" onclick="UI.collections('npc')">Habitantes</button>
        <button class="tab ${tab === 'ends' ? 'active' : ''}" onclick="UI.collections('ends')">Finais</button>
        <button class="tab ${tab === 'syn' ? 'active' : ''}" onclick="UI.collections('syn')">Sinergias</button>
      </div>
      ${content}
    </div>`);
};

UI.stats = function () {
  const st = S.stats;
  const fmt = UIx.fmtTime;
  const hist = S.history.length
    ? S.history.map(h => `<div class="stat-row"><span>${h.win ? 'Vitória' : 'Derrota'} · ${esc(SOULS[h.soul]?.name || 'Alma')} · Andar ${h.floor}${h.endless ? '∞' : ''} · ${(MODES[h.mode] || MODES.normal).name}${h.ng ? ' NG+' + h.ng : ''}</span><span class="muted">${h.kills} abates · ${fmt(h.time)}${h.ending ? ' · ' + esc(h.ending) : ''}</span></div>`).join('')
    : `<div class="muted">Nenhuma partida registrada ainda.</div>`;
  const fac = Object.keys(FAC_INFO).map(f => `<div class="stat-row"><span>${FAC_INFO[f].name}</span><strong>${S.factions[f]}</strong></div>`).join('');
  UIx.render(`
    <div class="panel-head"><h2>Estatísticas & Histórico</h2><button class="btn sm" onclick="UI.title()">Voltar</button></div>
    <div class="panel-body">
      <div class="card-grid">
        <div class="card"><div class="card-title">Combate & Exploração</div>
          <div class="stat-row"><span>Partidas</span><strong>${st.runs}</strong></div>
          <div class="stat-row"><span>Vitórias / Derrotas</span><strong style="color:var(--green)">${st.wins}</strong> / <strong style="color:var(--accent)">${st.deaths}</strong></div>
          <div class="stat-row"><span>Mortes no Abismo</span><strong>${st.abyssDeaths || 0}</strong></div>
          <div class="stat-row"><span>Inimigos abatidos</span><strong>${st.kills}</strong></div>
          <div class="stat-row"><span>Chefes derrotados</span><strong>${st.bosses}</strong></div>
          <div class="stat-row"><span>Missões concluídas</span><strong>${st.questsDone || 0}</strong></div>
        </div>
        <div class="card"><div class="card-title">Maestria</div>
          <div class="stat-row"><span>Almas totais ganhas</span><strong style="color:var(--gold)">${st.soulsEarned}</strong></div>
          <div class="stat-row"><span>Passagens secretas</span><strong>${st.secrets}</strong></div>
          <div class="stat-row"><span>Equipamentos achados</span><strong>${st.gearFound || 0}</strong></div>
          <div class="stat-row"><span>Sinergias ativadas</span><strong>${st.synergies}</strong></div>
          <div class="stat-row"><span>Finais vistos</span><strong>${Object.keys(S.endingsSeen).length}/8</strong></div>
          <div class="stat-row"><span>New Game+</span><strong>${S.ngPlus || 0}</strong></div>
          <div class="stat-row"><span>Melhor andar</span><strong>${S.b}/${TOTAL_FLOORS}</strong></div>
          <div class="stat-row"><span>Melhor tempo de vitória</span><strong>${st.fastestWin ? fmt(st.fastestWin) : '--'}</strong></div>
        </div>
        <div class="card"><div class="card-title">Reputação</div>${fac}</div>
      </div>
      <div class="card"><div class="card-title">Últimas Partidas</div>${hist}</div>
    </div>`);
};

UI.credits = function () {
  UIx.render(`
    <div class="panel-head"><h2>Créditos & Manual do Explorador</h2><button class="btn sm" onclick="UI.title()">Voltar</button></div>
    <div class="panel-body">
      <div class="card"><div class="card-title">ABYSS — The Lost Soul: Definitive Expansion</div>
        <p class="muted">Roguelite sombrio em HTML5 Canvas 2D, pixel art procedural e áudio sintetizado via Web Audio API. 24 regiões, 24 chefes, 60 criaturas, 6 arquétipos com atributos e talentos, equipamentos procedurais, NPCs com facções, missões, 8 finais, 4 modos de dificuldade e New Game+.</p></div>
      <div class="card"><div class="card-title">Controles</div>
        <div class="stat-row"><span>Movimento</span><strong>WASD / Joystick Esquerdo</strong></div>
        <div class="stat-row"><span>Ataque / Mira</span><strong>Setas / Joystick Direito</strong></div>
        <div class="stat-row"><span>Dash</span><strong>Espaço / Botão Dash</strong></div>
        <div class="stat-row"><span>Habilidade Ativa</span><strong>Q ou E / Botão Ativo</strong></div>
        <div class="stat-row"><span>Interagir (NPCs, baús, altares)</span><strong>F ou Enter / Botão Usar</strong></div>
        <div class="stat-row"><span>Correr / Mapa / Pausa</span><strong>Shift · M/Tab · ESC/P</strong></div></div>
      <div class="card"><div class="card-title">Guia de Sobrevivência</div>
        <p class="muted">1. Cada região tem elementos, armadilhas e criaturas próprias. Acerte a fraqueza elemental para causar +55% de dano e registrá-la no bestiário.</p>
        <p class="muted">2. Equipe armas e armaduras: a arma define o elemento dos tiros. Aprimore com moedas, encante com Essência e desmonte o que não usa.</p>
        <p class="muted">3. Corrupção sobe em regiões vermelhas e com golpes corrompidos. Acima de 70% ela machuca mais. Use fontes, altares e a Irmã Voss para limpá-la.</p>
        <p class="muted">4. Use habilidades ativas com moderação: repetir a mesma habilidade em 6 segundos acumula penalidade de dano.</p>
        <p class="muted">5. Paredes com rachaduras brilhantes escondem passagens. NPCs abrem missões, fama e caminhos para os 8 finais.</p></div>
    </div>`);
};
