'use strict';
/* ============================================================================
   EXPANSION UI 1/2 — TITLE, ARCHETYPES, PAUSE (ATTRS/TALENTS/GEAR/QUESTS),
   NPC DIALOGUE AND END SCREEN
   ============================================================================ */
const UIx = (() => {
  const M = $('m');
  function render(html, titleMode = false) {
    M.classList.remove('hidden');
    M.innerHTML = `<div class="menu-shell ${titleMode ? 'title-mode' : ''}">${html}</div>`;
  }
  function close() { M.innerHTML = ''; M.classList.add('hidden'); }
  function fmtTime(sec) { const s = Math.max(0, Math.round(sec)); return `${Math.floor(s / 60)}m${String(s % 60).padStart(2, '0')}s`; }
  return { render, close, fmtTime };
})();

UI.setMode = function (id) {
  if (!S.modes[id]) return;
  AudioEngine.ensure(); AudioEngine.sfx('click');
  S.lastMode = id; saveState(); UI.title();
};

UI.title = function () {
  run = 0; pz = 0;
  AudioEngine.setMood('menu');
  Input.refreshTouchVisibility();
  const snap = sanitizeRunSnapshot(S.activeRun);
  const curSoul = SOULS[S.selectedSoul] || SOULS[0];
  const curMode = MODES[S.lastMode] || MODES.normal;
  const modeBtns = ['normal', 'hard', 'nightmare', 'abyss'].map(id => {
    const md = MODES[id], ok = S.modes[id], on = S.lastMode === id;
    return `<button class="btn sm ${on ? 'gold' : ''}" ${ok ? '' : 'disabled'} onclick="UI.setMode('${id}')">${md.name}${ok ? '' : ' 🔒'}</button>`;
  }).join('');
  const contBtn = snap ? `<button class="btn gold" onclick="resumeSavedRun()">Continuar (Andar ${snap.F} · ${SOULS[snap.soulId]?.name || 'Alma'} · ${(MODES[snap.mode] || MODES.normal).name})</button>` : '';
  const endlessBtn = S.endlessUnlocked
    ? `<button class="btn" onclick="startNewRun(S.selectedSoul, true, S.lastMode)">Descida Infinita (Melhor: Andar ${Math.max(TOTAL_FLOORS + 1, S.endlessBest)})</button>`
    : `<button class="btn" disabled>Descida Infinita 🔒 Vença os 24 andares</button>`;
  UIx.render(`
    <div class="title-hero">
      <h1 class="title-logo">ABYSS</h1>
      <p class="title-sub">The Lost Soul</p>
      <span class="title-ver">DEFINITIVE EXPANSION</span>
    </div>
    <div class="panel-body">
      ${contBtn}
      <div class="card">
        <div class="card-title"><span>Dificuldade</span><span class="badge" style="color:${curMode.col}">${curMode.name}${S.ngPlus ? ' · NG+' + S.ngPlus : ''}</span></div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">${modeBtns}</div>
        <div class="muted">${esc(curMode.desc)}</div>
      </div>
      <button class="btn primary" onclick="startNewRun(S.selectedSoul, false, S.lastMode)">Nova Partida · ${esc(curSoul.name)} (${esc(curSoul.arch || '')})</button>
      ${endlessBtn}
      <div class="btn-grid">
        <button class="btn" onclick="UI.souls()">Arquétipos</button>
        <button class="btn" onclick="UI.upgrades()">Melhorias</button>
        <button class="btn" onclick="UI.collections('items')">Coleções</button>
        <button class="btn" onclick="UI.achievements()">Conquistas</button>
        <button class="btn" onclick="UI.stats()">Estatísticas</button>
        <button class="btn" onclick="UI.settings()">Configurações</button>
      </div>
      <div class="btn-grid">
        <button class="btn sm" onclick="UI.toggleMute()">Som: ${S.cfg.mute ? 'Silenciado' : 'Ligado'}</button>
        <button class="btn sm" onclick="UI.credits()">Créditos & Guia</button>
      </div>
    </div>
    <div class="meta-strip">
      <span>Almas: <strong>${S.s}</strong></span>
      <span>Melhor Andar: <strong>${S.b}/${TOTAL_FLOORS}</strong></span>
      <span>Memórias: <strong>${Object.keys(S.lore).length}/${LORE.length}</strong></span>
      <span>Finais: <strong>${Object.keys(S.endingsSeen).length}/8</strong></span>
      <span>Conquistas: <strong>${Object.keys(S.a).length}/${ACHIEVEMENTS.length}</strong></span>
    </div>
  `, true);
};

UI.souls = function () {
  const cards = SOULS.map((s, i) => {
    const unlocked = Boolean(S.u[i]);
    const sel = S.selectedSoul === i;
    const act = (s.activeId >= 0) ? ACTIVES[s.activeId] : null;
    const at = s.baseAttrs || {};
    const modHP = 6 + (s.mod.mh || 0) + S.up.hp + Math.floor((at.vig || 0) / 2);
    const modDM = ((3 + (s.mod.dm || 0)) * (1 + 0.1 * S.up.dm) + (at.for || 0) * 0.12).toFixed(1);
    const modSP = Math.round(62 + (s.mod.sp || 0) + (at.agi || 0) * 0.5);
    const tal = (s.talents || []).map(t => `<div class="muted">• ${esc(t.name)}: ${esc(t.desc)}</div>`).join('');
    return `
      <div class="card ${unlocked ? 'clickable' : 'locked'} ${sel ? 'selected' : ''}" onclick="${unlocked ? `UI.pickSoul(${i})` : ''}">
        <div class="card-title">
          <span><span class="soul-dot" style="background:${s.col}"></span> ${esc(s.name)} · <span style="color:var(--cyan)">${esc(s.arch || '')}</span></span>
          <span class="badge">${unlocked ? (sel ? 'Selecionada' : 'Pronta') : '🔒'}</span>
        </div>
        <div class="muted">Vida ${modHP} · Dano ${modDM} · Vel ${modSP} · Elemento: ${esc((ELEMENTS[s.el] || {}).name || '')}</div>
        <div class="muted">VIG ${at.vig} · FOR ${at.for} · AGI ${at.agi} · INT ${at.int} · RES ${at.res} · SOR ${at.sort} · VON ${at.von} · PER ${at.per}</div>
        <div style="font-size:12px"><strong>Passiva (${esc(s.passiveName)}):</strong> ${esc(s.passiveDesc)}</div>
        <div style="font-size:12px;color:var(--cyan)"><strong>Ativo:</strong> ${act ? esc(act.name) + ' — ' + esc(act.desc) : 'Nenhum (THE HOLLOW)'}</div>
        <div class="lore-quote" style="font-size:12px;padding:7px">${esc(s.hist || '')}</div>
        <div style="font-size:12px;color:var(--gold)"><strong>Missão pessoal:</strong> ${esc(s.quest || '')}</div>
        <div style="font-size:12px"><strong>Talentos:</strong></div>${tal}
        ${!unlocked ? `<div class="muted" style="color:var(--gold)">Desbloqueio: ${esc(s.unlockText)}</div>` : ''}
      </div>`;
  }).join('');
  UIx.render(`
    <div class="panel-head"><h2>Santuário das Almas</h2><button class="btn sm" onclick="UI.title()">Voltar</button></div>
    <div class="panel-body"><div class="card-grid">${cards}</div></div>
    <div class="panel-foot">
      <span class="muted">Atual: <strong>${esc(SOULS[S.selectedSoul].name)}</strong> · ${esc(SOULS[S.selectedSoul].arch || '')}</span>
      <button class="btn primary" onclick="startNewRun(S.selectedSoul, false, S.lastMode)">Descer ao ABYSS</button>
    </div>`);
};

UI.pause = function (tab = 'inv') {
  if (!run || !P) return;
  pz = 1;
  AudioEngine.setMood('explore');
  Input.refreshTouchVisibility();
  saveRunSnapshot();
  const soul = SOULS[P.soulId];
  const md = curModeDef();
  let content = '';
  if (tab === 'inv') {
    content = P.inv.length
      ? (typeof AART !== 'undefined')
        ? `<div class="art-grid">` + P.inv.map(id => {
            const it = ITEMS[id]; if (!it) return ''; const r = RARITY_INFO[it.rarity]; const m = AART.meta('item', id);
            return `<div class="art-mini" style="align-items:flex-start">
              <canvas class="art-cv" width="64" height="64" data-art="item:${id}"></canvas>
              <div style="min-width:0"><div class="${r.cls}" style="font-weight:700;font-size:11.5px">${esc(it.name)}</div>
              <div class="badge ${r.cls}" style="margin:2px 0">${r.label}${m ? ' · ' + esc(m.familyName) : ''}</div>
              <div class="muted" style="font-size:10.5px;line-height:1.35">${esc(it.desc)}</div></div></div>`;
          }).join('') + `</div>`
        : `<div class="card-grid">` + P.inv.map(id => { const it = ITEMS[id]; const r = RARITY_INFO[it.rarity]; return `<div class="card"><div class="card-title"><span class="${r.cls}">${esc(it.name)}</span><span class="badge ${r.cls}">${r.label}</span></div><div class="muted">${esc(it.desc)}</div></div>`; }).join('') + `</div>`
      : `<div class="muted">Nenhum artefato coletado nesta descida.</div>`;
  } else if (tab === 'relics') {
    const rl = P.relics || [];
    content = rl.length
      ? `<div class="art-grid">` + rl.map(id => {
          const r0 = (typeof RELICS !== 'undefined') ? RELICS[id] : null; if (!r0) return '';
          const m = (typeof AART !== 'undefined') ? AART.meta('relic', id) : null;
          const rar = (m && RARITY_INFO[m.rarity]) || RARITY_INFO.common;
          return `<div class="art-mini" style="align-items:flex-start">
            <canvas class="art-cv" width="64" height="64" data-art="relic:${id}" ${m && m.transformed ? 'data-art-tx="1"' : ''}></canvas>
            <div style="min-width:0"><div class="${rar.cls}" style="font-weight:700;font-size:11.5px">${esc(r0.name)}</div>
            <div class="badge ${rar.cls}" style="margin:2px 0">${rar.label}${m ? ' · ' + esc(m.familyName) : ''}</div>
            <div class="muted" style="font-size:10.5px;line-height:1.35">${esc(r0.desc)}</div>${m ? `<div class="muted" style="font-size:10px;font-style:italic">${esc(m.lore)}</div>` : ''}</div></div>`;
        }).join('') + `</div>`
      : `<div class="muted">Nenhuma relíquia coletada ainda nesta descida.</div>`;
  } else if (tab === 'eq') {
    content = UIx.gearTab();
  } else if (tab === 'attrs') {
    const rows = ATTR_KEYS.map(k => {
      const info = ATTR_INFO[k];
      return `<div class="stat-row"><span><strong>${info.name}</strong> (${P.attrs[k]})<br><span class="muted">${info.desc}</span></span>
        <button class="btn sm ${P.ap > 0 ? 'gold' : ''}" ${P.ap > 0 ? '' : 'disabled'} onclick="spendAttr('${k}')">+</button></div>`;
    }).join('');
    content = `<div class="muted">Pontos de atributo disponíveis: <strong style="color:var(--gold)">${P.ap}</strong> · Nível ${P.lvl} · XP ${Math.floor(P.xp)}/${xpNeeded(P.lvl)}</div><div class="card">${rows}</div>`;
  } else if (tab === 'tal') {
    const tals = (soul.talents || []).map((t, i) => {
      const rank = P.tal[i] || 0;
      return `<div class="card"><div class="card-title"><span>${esc(t.name)}</span><span class="badge">${rank}/3</span></div>
        <div class="muted">${esc(t.desc)}</div>
        <button class="btn sm ${P.tp > 0 && rank < 3 ? 'gold' : ''}" ${P.tp > 0 && rank < 3 ? '' : 'disabled'} onclick="spendTalent(${i})">${rank >= 3 ? 'Máximo' : 'Aprender (1 talento)'}</button></div>`;
    }).join('');
    content = `<div class="muted">Pontos de talento: <strong style="color:var(--green)">${P.tp}</strong> (1 a cada 2 níveis)</div><div class="card-grid">${tals}</div>`;
  } else if (tab === 'syn') {
    content = P.syns.length
      ? P.syns.map(id => `<div class="card selected"><div class="card-title" style="color:var(--green)">★ ${esc(SYNERGIES[id].name)}</div><div class="muted">${esc(SYNERGIES[id].desc)}</div></div>`).join('')
      : `<div class="muted">Nenhuma sinergia ativa nesta partida.</div>`;
  } else if (tab === 'quest') {
    const qs = Object.keys(QUESTS).map(id => {
      const st = S.quests[id];
      const q = QUESTS[id];
      const status = st === 'done' ? 'Concluída' : st === 'active' ? 'Em andamento' : 'Não iniciada';
      // Quest progress should not leak numeric targets for hidden/undiscovered quests
      const prog = st === 'active' ? ` (${Math.min(q.need, st === 'active' ? (P.qprog.kills || 0) : 0)}${q.type === 'kills' ? '/' + q.need : ''})` : '';
      return `<div class="card ${st === 'done' ? 'selected' : ''}"><div class="card-title"><span>${esc(q.name)}</span><span class="badge">${status}${prog}</span></div><div class="muted">${esc(q.desc)} · Recompensa: ${q.souls} almas</div></div>`;
    }).join('');
    const fac = Object.keys(FAC_INFO).map(f => `<div class="stat-row"><span><strong>${FAC_INFO[f].name}</strong><br><span class="muted">${FAC_INFO[f].desc}</span></span><strong style="color:${S.factions[f] >= 0 ? 'var(--green)' : 'var(--accent)'}">${S.factions[f]}</strong></div>`).join('');
    content = `<div class="card"><div class="card-title">Missões</div>${qs}</div><div class="card"><div class="card-title">Reputação das Facções</div>${fac}</div>`;
  } else if (tab === 'map') {
    content = `<div style="display:flex;flex-direction:column;align-items:center;gap:8px">
      <canvas id="big-map" width="224" height="224" style="width:min(240px,70vw);background:#07040d;border:1px solid var(--border);image-rendering:pixelated"></canvas>
      <div class="muted">Branco: atual · Dourado: tesouro · Verde: santuário · Laranja: desafio · Roxo: evento · Vermelho: chefe · Rosa: NPC</div>
    </div>`;
  }
  const tabs = [['inv', `Artefatos (${P.inv.length})`], ['relics', `Relíquias (${(P.relics || []).length})`], ['eq', `Equip. (${P.gear.length})`], ['attrs', 'Atributos'], ['tal', 'Talentos'], ['syn', `Sinergias (${P.syns.length})`], ['quest', 'Missões'], ['map', 'Mapa']];
  UIx.render(`
    <div class="panel-head">
      <h2>Pausa · Andar ${F} · ${esc(regionOf(F).short)} (${esc(soul.name)})</h2>
      <button class="btn sm primary" onclick="UI.resume()">Continuar</button>
    </div>
    <div class="panel-body">
      <div class="card">
        <div class="stat-row"><span>Vida / Armadura</span><strong>${P.hp.toFixed(1)}/${P.mh} (+${P.ar} esc.) · Corrupção ${Math.round(P.corr)}%</strong></div>
        <div class="stat-row"><span>Dano / Cadência / Crítico</span><strong>${calcPlayerDamage().toFixed(1)} · ${(1 / calcFireRate()).toFixed(1)}/s · ${Math.round(P.cr * 100)}%</strong></div>
        <div class="stat-row"><span>Nível ${P.lvl} · Elemento ${esc((ELEMENTS[P.gearEl || P.el] || {}).name || '')}</span><strong>$${P.co} · ${P.so} almas · ${kills} abates</strong></div>
        <div class="stat-row"><span>Materiais</span><strong>Ferro ${P.mats.ferro} · Essência ${P.mats.essencia} · Cinza ${P.mats.cinza}</strong></div>
        <div class="stat-row"><span>Modo</span><strong style="color:${md.col}">${md.name}${runNg ? ' · NG+' + runNg : ''}</strong></div>
      </div>
      <div class="tabs">${tabs.map(([k, lbl]) => `<button class="tab ${tab === k ? 'active' : ''}" onclick="UI.pause('${k}')">${lbl}</button>`).join('')}</div>
      ${content}
    </div>
    <div class="panel-foot">
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn sm" onclick="UI.settings(true)">Configurações</button>
        <button class="btn sm" onclick="UI.toggleMute()">Som: ${S.cfg.mute ? 'Off' : 'On'}</button>
        <button class="btn sm" onclick="saveRunSnapshot();UI.title()">Salvar e Sair</button>
      </div>
      <button class="btn primary" onclick="UI.resume()">Retomar Partida</button>
    </div>`);
  if (tab === 'inv' || tab === 'relics') {
    try {
      if (typeof AART !== 'undefined') AART.paint($('m'), 0.5);
      if (typeof ArtLoop !== 'undefined') ArtLoop.play();
    } catch (_) {}
  }
  if (tab === 'map') {
    const bm = $('big-map');
    if (bm) {
      const bx = bm.getContext('2d');
      const cs = 28;
      for (const k in M) {
        const r = M[k];
        const adjV = D.some((d, i) => { const nb = r.d[i] === 1 && Dungeon.rg(M, r.x + d[0], r.y + d[1]); return nb && nb.v; });
        if (!r.v && !r.revealed && !P.mapAll && !(adjV && r.t !== 'x')) continue;
        if (r.t === 'x' && !r.v && !r.revealed) continue;
        const x = 14 + r.x * cs, y = 14 + r.y * cs;
        bx.fillStyle = '#6b5b88';
        if (r.d[3] === 1) bx.fillRect(x + 20, y + 9, 8, 4);
        if (r.d[1] === 1) bx.fillRect(x + 9, y + 20, 4, 8);
        bx.fillStyle = r === R ? '#ffffff' : (r.v ? (ROOM_COLORS[r.t] || '#8a7fa8') : '#322547');
        bx.fillRect(x, y, 20, 20);
        bx.strokeStyle = '#090510'; bx.strokeRect(x + 0.5, y + 0.5, 19, 19);
        if (r.v && r.t === 'e' && r.props.some(p => p.k === 'npc')) { bx.fillStyle = '#f472b6'; bx.fillRect(x + 7, y + 7, 6, 6); }
      }
    }
  }
};

UI.npcDialog = function (id) {
  const n = NPCS.find(x => x.id === id);
  if (!n) return;
  const opts = Npc.options(id);
  const fac = S.factions[n.faction] || 0;
  UIx.render(`
    <div class="panel-head"><h2 style="color:${n.col}">${esc(n.name)}</h2><span class="badge">${esc(n.title)}</span></div>
    <div class="panel-body">
      <div class="lore-quote">${esc(n.greet)}</div>
      <div class="muted">Facção: ${FAC_INFO[n.faction].name} · Reputação: ${fac}</div>
      <div class="btn-stack">
        ${opts.map((o, i) => `<button class="btn ${o.ok ? '' : 'locked'}" ${o.ok ? '' : 'disabled'} onclick="Npc.choose(${id},${i})">${esc(o.t)}</button>`).join('')}
      </div>
    </div>
    <div class="panel-foot"><span class="muted">Suas escolhas mudam diálogos, recompensas e finais.</span><button class="btn primary" onclick="UI.resume()">Ir embora</button></div>`);
};

UI.showEndScreen = function (win) {
  const psychic = win ? lastEnding : null;
  const info = lastDeathInfo || { immediate: 0, lost: 0, permadeath: 0 };
  const soul = SOULS[P.soulId];
  const md = curModeDef();
  const endingCount = Object.keys(S.endingsSeen).length;
  const body = win && psychic
    ? `<div class="lore-quote" style="border-left-color:var(--gold)"><strong style="color:var(--gold)">${esc(psychic.title)}</strong><br>${esc(psychic.text)}</div>
       <div class="muted">Final registrado: ${endingCount}/8. Finais dependem de escolhas, chefes, relíquias, missões, facções e segredos.</div>`
    : `<div class="lore-quote" style="border-left-color:var(--accent)">${info.permadeath ? 'Modo Abismo: esta tentativa terminou para sempre. Apenas 25% das almas foram preservadas.' : `Você preservou ${info.immediate} almas. ${info.lost > 0 ? `Outras ${info.lost} almas viraram fragmentos perdidos: volte ao Andar ${Math.min(TOTAL_FLOORS, Math.max(1, F))} e recupere-as.` : ''}`}</div>`;
  UIx.render(`
    <div class="title-hero">
      <h2 style="font-size:24px;letter-spacing:3px;color:${win ? 'var(--gold)' : 'var(--accent)'}">${win ? (psychic ? esc(psychic.title.toUpperCase()) : 'ALMA LIBERTADA!') : (info.permadeath ? 'O ABISMO A CONSUMIU' : 'A ALMA SE PERDEU…')}</h2>
      <p class="muted" style="margin-top:4px">${win ? 'Você rompeu o véu do Abismo.' : esc(info.cause || 'As profundezas reclamaram mais um eco.')}</p>
    </div>
    <div class="panel-body">
      ${body}
      <div class="card">
        <div class="stat-row"><span>Arquétipo</span><strong>${esc(soul.name)} · ${esc(soul.arch || '')}</strong></div>
        <div class="stat-row"><span>Andar alcançado</span><strong>${F}${endlessMode ? ' (Infinito)' : '/' + TOTAL_FLOORS}</strong></div>
        <div class="stat-row"><span>Modo / NG+</span><strong>${md.name}${runNg ? ' · NG+' + runNg : ''}</strong></div>
        <div class="stat-row"><span>Inimigos abatidos</span><strong>${kills}</strong></div>
        <div class="stat-row"><span>Artefatos / Equip. / Sinergias</span><strong>${P.inv.length} · ${P.gear.length} · ${P.syns.length}</strong></div>
        <div class="stat-row"><span>Nível / Tempo</span><strong>${P.lvl} · ${UIx.fmtTime(runTime)}</strong></div>
        <div class="stat-row"><span>Almas obtidas</span><strong style="color:var(--gold)">+${win ? P.so : info.immediate} (Total: ${S.s})</strong></div>
      </div>
      ${win ? `<button class="btn gold" onclick="startNGPlus()">Iniciar New Game+ ${Math.min(20, (S.ngPlus || 0) + 1)} (inimigos mais fortes, novos padrões, mais história)</button>` : ''}
      <div class="btn-grid">
        <button class="btn primary" onclick="startNewRun(S.selectedSoul, false, S.lastMode)">Jogar Novamente</button>
        <button class="btn" onclick="UI.souls()">Trocar Arquétipo</button>
      </div>
      ${win ? `<button class="btn" onclick="startNewRun(S.selectedSoul, true, S.lastMode)">Descida Infinita (Andar ${TOTAL_FLOORS + 1}+)</button>` : ''}
      <button class="btn" onclick="UI.title()">Menu Principal</button>
    </div>`, true);
};
