'use strict';
/* ============================================================================
   LOST SOUL UI — clean menus, minimal main menu, organised collection,
   simple pause menu, compact soul select with secondary history page,
   unlock overview and mobile layout polish.
   ============================================================================ */
(function installLostSoulUI() {
  /* ---------- CSS ---------- */
  const css = `
  .lost-main{display:flex;flex-direction:column;gap:9px;max-width:420px;margin:0 auto;width:100%}
  .lost-main .btn{width:100%;padding:12px 14px;font-size:14px;letter-spacing:1.4px;text-transform:uppercase;display:flex;align-items:center;justify-content:space-between;gap:10px}
  .lost-main .btn small{font-size:9.5px;letter-spacing:.6px;text-transform:none;color:#b9a6d6;font-weight:400}
  .lost-main .btn.primary{box-shadow:0 6px 22px rgba(192,57,43,.3),inset 0 1px rgba(255,255,255,.12)}
  .lost-sub{font-size:11px;color:#a99dc2;text-align:center;letter-spacing:.6px}
  .lost-pause{display:flex;flex-direction:column;gap:8px;max-width:360px;margin:0 auto}
  .lost-pause .btn{width:100%;padding:11px 12px;font-size:13px;letter-spacing:1px}
  .lost-pause .btn.danger{border-color:rgba(227,75,69,.6);color:#ff9c96}
  .lost-status{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin:0 auto 6px}
  .lost-tabs{display:flex;gap:5px;overflow-x:auto;padding-bottom:5px;scrollbar-width:thin;scrollbar-color:#76539a #130c1d}
  .lost-tabs .tab{flex:none;white-space:nowrap;font-size:11px;padding:5px 9px}
  .lost-confirm{max-width:430px;margin:0 auto;text-align:center}
  .lost-confirm .btn-grid{margin-top:10px}
  .lost-soul-hero{display:flex;gap:12px;align-items:flex-start}
  .lost-soul-hero .soul-portrait-wrap{width:112px;height:132px}
  .lost-soul-hero .soul-name{font-size:19px}
  .lost-compact-attrs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px 8px}
  .lost-compact-attrs .attr-row{grid-template-columns:46px 1fr 16px;font-size:9.5px}
  .lost-soul-actions{display:flex;gap:7px;flex-wrap:wrap;justify-content:space-between;align-items:center;margin-top:4px}
  .lost-soul-actions .btn{padding:8px 12px}
  .lost-diff{display:inline-flex;gap:2px;vertical-align:middle;margin-left:4px}
  .lost-diff i{width:6px;height:6px;border-radius:1px;background:#2a1c40;display:inline-block}
  .lost-diff i.on{background:#f1c40f}
  .lost-unlock-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px}
  .lost-unlock-item{border:1px solid rgba(120,84,170,.35);border-radius:7px;padding:7px 8px;background:rgba(18,11,30,.72);font-size:11px;line-height:1.35}
  .lost-unlock-item.ok{border-color:rgba(61,220,151,.45)}
  .lost-unlock-item.lock{opacity:.65}
  .lost-timeline{position:relative;padding-left:16px}
  .lost-timeline:before{content:"";position:absolute;left:4px;top:4px;bottom:4px;width:1px;background:linear-gradient(180deg,#8e5bd1,#3ddc97)}
  .lost-tl-item{position:relative;margin-bottom:7px;font-size:11.5px;line-height:1.4}
  .lost-tl-item:before{content:"";position:absolute;left:-15px;top:4px;width:7px;height:7px;border-radius:50%;background:#8e5bd1;box-shadow:0 0 8px rgba(142,91,209,.6)}
  .lost-tl-item.ok:before{background:#3ddc97}
  .lost-tl-item b{color:#f0e8ff}
  #touch-ui{--pad-x:0.16;--pad-y:0.88}
  @supports (padding:max(0px)){ #touch-top{padding-top:max(6px,env(safe-area-inset-top))} #touch-btns{padding-right:max(8px,env(safe-area-inset-right));padding-bottom:max(8px,env(safe-area-inset-bottom))} }
  @media (max-width:560px){
    .lost-main .btn{padding:11px 12px;font-size:12.5px}
    .lost-soul-hero{flex-direction:column;align-items:center;text-align:center}
    .lost-compact-attrs{grid-template-columns:repeat(2,minmax(0,1fr));width:100%}
    .soul-lore{text-align:left}
    .lost-soul-actions{width:100%}
  }
  @media (orientation:landscape) and (max-height:460px){
    .title-hero{padding:8px 12px 6px}
    .title-logo{font-size:34px;letter-spacing:8px}
    .title-sub{font-size:10px}
    .panel-body{padding:8px 10px}
    .lost-main{display:grid;grid-template-columns:1fr 1fr;gap:6px}
    .lost-main .btn{padding:9px 10px;font-size:11.5px}
    .menu-shell{max-height:100dvh}
  }
  `;
  try {
    const st = document.createElement('style');
    st.id = 'abyss-lost-css'; st.textContent = css;
    document.head.appendChild(st);
  } catch (_) {}

  const M = $('m');
  const esc0 = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])));
  const own = fn => { const p = $('m'); if (!p) return; }; // no-op guard for jsdom safety

  const prevTitle = UI.title;
  const prevSouls = UI.souls;
  const prevPause = UI.pause;
  const prevCollections = UI.collections;

  /* ---------- 1. Main menu: only the five essential entries ---------- */
  UI.title = function () {
    run = 0; pz = 0;
    try { AudioEngine.setMood('menu'); } catch (_) {}
    try { Input.refreshTouchVisibility(); } catch (_) {}
    const snap = (typeof sanitizeRunSnapshot === 'function') ? sanitizeRunSnapshot(S.activeRun) : null;
    const curSoul = SOULS[S.selectedSoul] || SOULS[0];
    const curMode = MODES[S.lastMode] || MODES.normal;
    const endCount = (typeof endingsUnlockedCount === 'function') ? endingsUnlockedCount() : Object.keys(S.endingsSeen || {}).length;
    const cont = snap
      ? `<button class="btn gold" onclick="resumeSavedRun()"><span>Continuar</span><small>Andar ${snap.F} · ${esc0((SOULS[snap.soulId] || SOULS[0]).name)}</small></button>`
      : `<button class="btn" disabled><span>Continuar</span><small>Sem descida em curso</small></button>`;
    UIx.render(`
      <div class="title-hero brand-title">
        <img class="brand-logo" src="assets/brand/logo-abyss.svg" alt="ABYSS — The Lost Soul">
        <h1 class="title-logo" style="display:none">ABYSS</h1>
        <span class="title-ver">LOST SOUL EDITION</span>
      </div>
      <div class="panel-body">
        <div class="lost-main">
          ${cont}
          <button class="btn primary" onclick="UI.souls()"><span>Nova Run</span><small>${esc0(curSoul.name)} · Dificuldade ${esc0(curMode.name)}</small></button>
          <button class="btn" onclick="UI.collections('items')"><span>Coleção</span><small>Almas · Relíquias · Chefes · Inimigos</small></button>
          <button class="btn" onclick="UI.unlocks()"><span>Desbloqueios</span><small>Finais ${endCount}/13 · ${Object.keys(S.u || {}).filter(k => S.u[k]).length}/13 almas</small></button>
          <button class="btn" onclick="UI.settings()"><span>Configurações</span><small>Áudio · Vídeo · Controles touch</small></button>
        </div>
        <div class="lost-sub" style="margin-top:10px">Almas ${S.s} · Melhor andar ${S.b}/${TOTAL_FLOORS} · Memórias ${Object.keys(S.lore || {}).length}/${LORE.length}</div>
      </div>
      <div class="meta-strip">
        <span>Finais: <strong>${endCount}/13</strong></span>
        <span>Conquistas: <strong>${Object.keys(S.a || {}).length}/${ACHIEVEMENTS.length}</strong></span>
        <span>Versão: <strong>Lost Soul</strong></span>
      </div>`, true);
  };

  /* ---------- 2. Compact soul selection + secondary history page ---------- */
  function soulDifficulty(i) {
    const s = SOULS[i]; const at = s.baseAttrs || {};
    const total = ATTR_KEYS.reduce((a, k) => a + (at[k] || 0), 0);
    if (i === 0) return { level: 5, text: 'Muito difícil — sem habilidade e atributos baixos' };
    if (total >= 66) return { level: 2, text: 'Acessível — atributos generosos' };
    if (total >= 58) return { level: 3, text: 'Médio — exige atenção' };
    return { level: 4, text: 'Difícil — recompensa domínio' };
  }
  function diffDots(n) { let h = '<span class="lost-diff">'; for (let k = 1; k <= 5; k++) h += `<i class="${k <= n ? 'on' : ''}"></i>`; return h + '</span>'; }
  function soulCompactHTML(i) {
    const s = SOULS[i];
    const unlocked = Boolean(S.u[i]);
    const sel = S.selectedSoul === i;
    const act = (s.activeId >= 0) ? ACTIVES[s.activeId] : null;
    const at = s.baseAttrs || {};
    const modHP = 6 + (s.mod.mh || 0) + S.up.hp + Math.floor((at.vig || 0) / 2);
    const modDM = ((3 + (s.mod.dm || 0)) * (1 + 0.1 * S.up.dm) + (at.for || 0) * 0.12).toFixed(1);
    const modSP = Math.round(62 + (s.mod.sp || 0) + (at.agi || 0) * 0.5);
    const el = (ELEMENTS[s.el] || {}).name || s.el || '';
    const diff = soulDifficulty(i);
    if (!unlocked) {
      return `
        <div class="soul-hero locked" style="border-color:rgba(120,84,170,.35)">
          <div class="soul-portrait-wrap locked-veil"><canvas class="soul-portrait" width="132" height="156"></canvas></div>
          <div class="soul-info">
            <h3 class="soul-name" style="color:#9a8eb3">Alma Lacrada</h3>
            <div class="soul-arch">${esc0(s.arch || 'Desconhecida')}</div>
            <div class="soul-tags"><span class="pill gold">🔒 ${esc0(s.unlockText || 'Desbloqueio desconhecido')}</span><span class="pill">Lacrada</span></div>
            <div class="muted" style="font-size:11.5px">Desça mais fundo para revelar esta alma, a sua história e o seu final.</div>
          </div>
        </div>`;
    }
    const attrRow = k => {
      const info = ATTR_INFO[k]; const v = at[k] || 0;
      return `<div class="attr-row"><span>${esc0(info.name)}</span><span class="attr-bar"><i style="width:${clamp(v / 14 * 100, 4, 100)}%"></i></span><b>${v}</b></div>`;
    };
    return `
      <div class="soul-hero ${i === 0 ? 'hollow' : ''}" style="${i === 0 ? '' : `border-color:${s.col}66`}">
        <div class="soul-portrait-wrap ${i === 0 ? 'hollow' : ''}" style="border-color:${s.col}66">
          <canvas class="soul-portrait" width="264" height="312"></canvas>
        </div>
        <div class="soul-info">
          <h3 class="soul-name" style="color:${s.col}">${esc0(s.name)}</h3>
          <div class="soul-arch">${esc0(s.arch || '')} · ${i === 0 ? 'A Alma Inicial' : 'Arquétipo ' + (i + 1) + '/13'}</div>
          <div class="soul-tags">
            <span class="pill">${esc0(el)}</span><span class="pill">Vida ${modHP}</span><span class="pill">Dano ${modDM}</span><span class="pill">Vel. ${modSP}</span>
            ${i === 0 ? '<span class="pill hollow">SEM HABILIDADE</span>' : ''}
          </div>
          <div class="soul-lore">${esc0(s.hist ? s.hist.split('.')[0] + '.' : '')}</div>
          <div class="muted" style="font-size:11px">Dificuldade: ${esc0(diff.text)} ${diffDots(diff.level)}</div>
        </div>
      </div>
      <div class="ability-grid">
        <div class="ability-card passive"><div class="ab-k">Passiva</div>
          <div class="ab-n">${i === 0 ? '— (nenhuma)' : esc0(s.passiveName || '—')}</div>
          <div class="ab-d">${esc0(s.passiveDesc || '')}</div></div>
        <div class="ability-card ${act ? 'active' : 'none'}"><div class="ab-k">Ativa</div>
          <div class="ab-n">${act ? esc0(act.name) + ' <span class="muted">(' + act.cost + ' carga)</span>' : '— (nenhuma)'}</div>
          <div class="ab-d">${act ? esc0(act.desc) : 'THE HOLLOW desce sem habilidade ativa: apenas a vela apagada.'}</div></div>
      </div>
      <div class="card"><div class="card-title"><span>Atributos essenciais</span><span class="muted" style="font-size:10px">VIG · FOR · AGI · INT · RES · SOR · VON · PER</span></div>
        <div class="lost-compact-attrs">${ATTR_KEYS.map(attrRow).join('')}</div></div>
      <div class="lost-soul-actions">
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          <button class="btn ${sel ? '' : 'gold'}" onclick="UI.pickSoul(${i})">${sel ? 'Selecionada' : 'Selecionar'}</button>
          <button class="btn sm" onclick="UI.soulHistory(${i})">História completa</button>
        </div>
        <button class="btn primary" onclick="startNewRun(${i}, false, S.lastMode)">Descer ao ABYSS</button>
      </div>`;
  }
  function paintSoulPortraits(root) {
    try {
      if (!window.SoulArt) return;
      (root || document).querySelectorAll('canvas.soul-medal-cv').forEach(cv => {
        const id = Number(cv.getAttribute('data-soul'));
        const unlocked = cv.getAttribute('data-locked') !== '1';
        const ctx = cv.getContext('2d');
        ctx.clearRect(0, 0, cv.width, cv.height); ctx.imageSmoothingEnabled = false;
        if (unlocked) { try { SoulArt.drawPortrait(ctx, id, cv.width, cv.height, 0.4, true, { pose: 0 }); } catch (_) {} }
        else { ctx.fillStyle = '#0a0714'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.fillStyle = 'rgba(160,130,210,0.55)'; ctx.fillRect(cv.width / 2 - 6, cv.height / 2 - 12, 12, 24); ctx.fillRect(cv.width / 2 - 9, cv.height / 2 - 4, 18, 8); }
      });
    } catch (_) {}
  }
  UI.souls = function () {
    let sel = clamp(S.selectedSoul | 0, 0, 12);
    if (!S.u[sel]) sel = 0;
    const list = SOULS.map((s, i) => {
      const unlocked = Boolean(S.u[i]);
      const isSel = sel === i;
      return `<div class="soul-medal ${isSel ? 'selected' : ''} ${unlocked ? '' : 'locked'}" onclick="${unlocked ? `UI.pickSoul(${i})` : ''}" title="${unlocked ? esc0(s.name) : 'Alma lacrada · Desbloqueio: ' + esc0(s.unlockText || '')}">
        <canvas class="soul-medal-cv" width="44" height="44" data-soul="${i}" data-locked="${unlocked ? 0 : 1}"></canvas>
        <div><div class="m-name" style="color:${unlocked ? s.col : '#8b82a0'}">${unlocked ? esc0(s.name) : '???'}</div>
        <div class="m-sub">${unlocked ? esc0(s.arch || '') : '🔒 Lacrada'}</div></div>
      </div>`;
    }).join('');
    const curMode = MODES[S.lastMode] || MODES.normal;
    UIx.render(`
      <div class="panel-head"><h2>Nova Run</h2>
        <div style="display:flex;gap:6px;align-items:center"><span class="badge" style="color:${curMode.col}">Dificuldade: ${esc0(curMode.name)}</span><button class="btn sm" onclick="UI.title()">Voltar</button></div>
      </div>
      <div class="panel-body">
        <div class="soul-shrine">
          <div class="soul-list">${list}</div>
          <div class="soul-detail" id="soul-detail">${soulCompactHTML(sel)}</div>
        </div>
      </div>
      <div class="panel-foot">
        <span class="muted">A dificuldade muda em <button class="btn sm" style="padding:3px 7px;display:inline-block" onclick="UI.difficulty()">Dificuldade: ${esc0(curMode.name)}</button></span>
        <button class="btn primary" onclick="startNewRun(${sel}, false, S.lastMode)">Descer ao ABYSS</button>
      </div>`, false);
    paintSoulPortraits(M);
    const pcv = M.querySelector('canvas.soul-portrait');
    if (pcv && typeof SoulPortraitLoop !== 'undefined') { try { SoulPortraitLoop.play(pcv, sel, Boolean(S.u[sel])); } catch (_) {} }
  };
  UI.pickSoul = function (id) {
    const i = id | 0;
    if (i < 0 || i >= SOULS.length || !S.u[i]) return;
    try { AudioEngine.ensure(); AudioEngine.sfx('click'); } catch (_) {}
    S.selectedSoul = i;
    if (typeof saveState === 'function') saveState();
    const h = $('soul-detail');
    if (h) {
      h.innerHTML = soulCompactHTML(i);
      const pcv = h.querySelector('canvas.soul-portrait');
      if (pcv && typeof SoulPortraitLoop !== 'undefined') { try { SoulPortraitLoop.play(pcv, i, true); } catch (_) {} }
      M.querySelectorAll('.soul-medal').forEach((el, k) => el.classList.toggle('selected', k === i));
    } else UI.souls();
  };
  UI.soulHistory = function (id) {
    const i = clamp(id | 0, 0, 12);
    const s = SOULS[i];
    if (!S.u[i]) { UI.souls(); return; }
    const act = (s.activeId >= 0) ? ACTIVES[s.activeId] : null;
    const end = (typeof SOUL_ENDINGS !== 'undefined') ? SOUL_ENDINGS[i] : null;
    const endOk = (typeof endingUnlocked === 'function') && endingUnlocked(i);
    const rel = (typeof soulRelicSummary === 'function') ? soulRelicSummary(i) : null;
    const talents = (s.talents || []).map(t => `<div class="rel-line"><strong>${esc0(t.name)}</strong> — ${esc0(t.desc)}</div>`).join('');
    const hist = (S.history || []).filter(h => h.soul === i);
    UIx.render(`
      <div class="panel-head"><h2>História · ${esc0(s.name)}</h2><button class="btn sm" onclick="UI.souls()">Voltar</button></div>
      <div class="panel-body">
        <div class="lore-quote">${esc0(s.hist || '')}</div>
        <div class="card"><div class="card-title"><span>Missão pessoal</span></div><div class="muted">${esc0(s.quest || '')}</div></div>
        <div class="card-grid">
          <div class="card"><div class="card-title"><span>Habilidades</span></div>
            <div class="rel-line"><strong>Passiva (${esc0(s.passiveName || '—')}):</strong> ${esc0(s.passiveDesc || '—')}</div>
            <div class="rel-line"><strong>Ativa:</strong> ${act ? esc0(act.name) + ' — ' + esc0(act.desc) : 'Nenhuma (THE HOLLOW)'}</div>
          </div>
          <div class="card"><div class="card-title"><span>Final individual</span><span class="badge">${endOk ? 'Descoberto' : 'Oculto'}</span></div>
            <div class="${endOk ? 'lore-quote' : 'muted'}" style="font-size:11.5px">${end ? (endOk ? '“' + esc0(end.title) + '” — ' + esc0(end.subtitle) : 'Vença uma jornada com esta alma para revelar o seu desfecho único.') : ''}</div>
            ${rel && rel.combo ? `<div class="muted" style="font-size:11px;margin-top:5px"><strong>Combinação oculta:</strong> ${S.discoveries && S.discoveries[rel.combo.id] ? esc0(rel.combo.name) : '??? (3 relíquias específicas)'}</div>` : ''}
            ${rel && rel.memory ? `<div class="muted" style="font-size:11px"><strong>Fragmento do passado:</strong> ${S.memories && S.memories[rel.memory.id] ? esc0(rel.memory.title) : '??? (relíquias específicas)'}</div>` : ''}
          </div>
        </div>
        <div class="card"><div class="card-title"><span>Talentos</span></div>${talents}</div>
        <div class="card"><div class="card-title"><span>Registro</span></div>
          <div class="row-stats"><span>Descidas: ${hist.length} · Vitórias: ${hist.filter(h => h.win).length} · Melhor andar: ${hist.reduce((m, h) => Math.max(m, h.floor || 0), 0)}</span></div>
          <div class="lost-soul-actions" style="margin-top:6px"><button class="btn sm" onclick="UI.souls()">Voltar à seleção</button><button class="btn primary" onclick="startNewRun(${i}, false, S.lastMode)">Descer com ${esc0(s.name)}</button></div>
        </div>
      </div>`);
  };

  /* ---------- 3. Difficulty selector (secondary page) ---------- */
  UI.difficulty = function () {
    const cur = S.lastMode || 'normal';
    const cards = ['normal', 'hard', 'nightmare', 'abyss'].map(id => {
      const md = MODES[id]; const ok = S.modes[id]; const on = cur === id;
      return `<div class="card ${on ? 'selected' : ''} ${ok ? '' : 'locked'}">
        <div class="card-title"><span style="color:${md.col}">${esc0(md.name)}</span><span class="badge">${ok ? (on ? 'Selecionado' : 'Disponível') : '🔒 Bloqueado'}</span></div>
        <div class="muted">${esc0(md.desc)}</div>
        ${md.mechanics ? `<div class="muted" style="font-size:11px;margin-top:4px"><strong>Mecânicas:</strong> ${esc0(md.mechanics)}</div>` : ''}
        ${ok ? `<button class="btn sm ${on ? '' : 'gold'}" style="margin-top:6px" onclick="UI.setMode('${id}')">${on ? 'Atual' : 'Escolher'}</button>` : ''}
      </div>`;
    }).join('');
    UIx.render(`<div class="panel-head"><h2>Dificuldade</h2><button class="btn sm" onclick="UI.souls()">Voltar</button></div>
      <div class="panel-body"><div class="card-grid">${cards}</div></div>
      <div class="panel-foot"><span class="muted">Cada modo adiciona mecânicas (IA, padrões, afixos), não apenas números.</span><button class="btn primary" onclick="UI.souls()">Voltar</button></div>`);
  };

  /* ---------- 4. Pause: five simple entries; details keep every tab ---------- */
  UI.pause = function (tab) {
    if (tab && tab !== 'menu') return prevPause(tab);
    if (!run || !P) return;
    pz = 1;
    try { AudioEngine.setMood('explore'); } catch (_) {}
    try { Input.refreshTouchVisibility(); } catch (_) {}
    if (typeof saveRunSnapshot === 'function') saveRunSnapshot();
    const soul = SOULS[P.soulId]; const md = curModeDef();
    const region = (typeof regionOf === 'function') ? regionOf(F).short : '';
    UIx.render(`
      <div class="panel-head"><h2>Pausa · Andar ${F} · ${esc0(region)}</h2><span class="badge">${esc0(soul.name)} · ${P.hp.toFixed(1)}/${P.mh}</span></div>
      <div class="panel-body">
        <div class="lost-status">
          <span class="pill">Vida ${P.hp.toFixed(1)}/${P.mh}</span>
          <span class="pill">Armadura ${P.ar}</span>
          <span class="pill">${(typeof calcPlayerDamage === 'function') ? calcPlayerDamage().toFixed(1) : '-'} dano</span>
          <span class="pill">${(typeof calcFireRate === 'function') ? (1 / calcFireRate()).toFixed(1) : '-'}/s</span>
          <span class="pill">Modo ${esc0(md.name)}</span>
        </div>
        ${(typeof ArtifactLimits !== 'undefined' && ArtifactLimits.buildBarHTML) ? ArtifactLimits.buildBarHTML() : ''}
        <div class="lost-pause">
          <button class="btn primary" onclick="UI.resume()">Continuar</button>
          <button class="btn" onclick="UI.settings(true)">Configurações</button>
          <button class="btn" onclick="UI.controls()">Controles</button>
          <button class="btn" onclick="UI.pauseDetails('inv')">Relíquias · Atributos · Mapa</button>
          <button class="btn" onclick="UI.confirmRestart()">Reiniciar</button>
          <button class="btn danger" onclick="UI.confirmExit()">Sair</button>
        </div>
      </div>
      <div class="panel-foot">
        <span class="muted">Relíquias: ${(P.relics || []).length} · Artefatos: ${P.inv.length} · Andar ${F}${endlessMode ? ' ∞' : '/' + TOTAL_FLOORS}</span>
        <button class="btn sm primary" onclick="UI.resume()">Retomar</button>
      </div>`);
  };
  UI.pauseDetails = function (tab) { return prevPause(tab || 'inv'); };
  UI.confirmRestart = function () {
    if (!run || !P) return;
    const soul = SOULS[P.soulId];
    UIx.render(`
      <div class="panel-head"><h2>Reiniciar descida?</h2></div>
      <div class="panel-body"><div class="lost-confirm">
        <div class="lore-quote">Você vai começar uma nova descida com ${esc0(soul.name)} no Andar 1. O progresso desta run será perdido. Desbloqueios permanentes e coleção serão preservados.</div>
        <div class="btn-grid">
          <button class="btn primary" onclick="UI._doRestart()">Confirmar reinício</button>
          <button class="btn" onclick="UI.pause()">Cancelar</button>
        </div>
      </div></div>`);
  };
  UI._doRestart = function () {
    if (!P) return;
    const sid = P.soulId; const end = endlessMode ? false : false;
    pz = 0;
    try { startNewRun(sid, end, curModeDef().id); } catch (_) {}
  };
  UI.confirmExit = function () {
    if (!run || !P) return;
    UIx.render(`
      <div class="panel-head"><h2>Sair para o menu?</h2></div>
      <div class="panel-body"><div class="lost-confirm">
        <div class="lore-quote">A descida será salva no ponto atual para que você possa usar "Continuar" depois. O progresso permanente é mantido.</div>
        <div class="btn-grid">
          <button class="btn primary" onclick="UI._doExit()">Salvar e sair</button>
          <button class="btn" onclick="UI.pause()">Cancelar</button>
        </div>
      </div></div>`);
  };
  UI._doExit = function () {
    try { saveRunSnapshot(); } catch (_) {}
    run = 0; pz = 0;
    try { UI.title(); } catch (_) {}
  };
  UI.controls = function () {
    const c = S.cfg;
    UIx.render(`
      <div class="panel-head"><h2>Controles</h2><button class="btn sm" onclick="${run ? 'UI.pause()' : 'UI.title()'}">Voltar</button></div>
      <div class="panel-body">
        <div class="card-grid">
          <div class="card"><div class="card-title"><span>Teclado</span></div>
            <div class="rel-line"><strong>Mover</strong> — WASD / setas</div>
            <div class="rel-line"><strong>Mirar e disparar</strong> — setas (8 direções)</div>
            <div class="rel-line"><strong>Dash</strong> — Espaço</div>
            <div class="rel-line"><strong>Habilidade</strong> — Q ou E</div>
            <div class="rel-line"><strong>Interagir</strong> — F ou Enter</div>
            <div class="rel-line"><strong>Recarregar</strong> — R</div>
            <div class="rel-line"><strong>Mapa / Pausa</strong> — M ou Tab / Esc ou P</div>
          </div>
          <div class="card"><div class="card-title"><span>Touch (celular)</span></div>
            <div class="rel-line"><strong>Joystick esquerdo</strong> — mover</div>
            <div class="rel-line"><strong>Joystick direito</strong> — mirar e disparar</div>
            <div class="rel-line"><strong>Botões</strong> — Dash, Ativo, Usar</div>
            <div class="rel-line"><strong>Topo</strong> — Mapa e Pausa</div>
            <div class="rel-line">Ajuste tamanho, opacidade e posição em Configurações → Controles Touch.</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">
              <button class="btn sm" onclick="UI.settings(true)">Abrir Configurações</button>
              <button class="btn sm" onclick="S.cfg.touchMode='on';Input.refreshTouchVisibility();saveState();UI.controls()">Mostrar controles</button>
            </div>
          </div>
        </div>
        <div class="card"><div class="card-title"><span>Posição e tamanho (rápido)</span></div>
          <div class="cfg-row"><label>Tamanho dos controles (${Math.round((c.touchSize || 1) * 100)}%)</label><input type="range" min="75" max="135" value="${Math.round((c.touchSize || 1) * 100)}" oninput="S.cfg.touchSize=this.value/100;applyCssConfig();Input.refreshTouchVisibility();saveState()"></div>
          <div class="cfg-row"><label>Posição horizontal (${Math.round((c.touchPadX == null ? 0.16 : c.touchPadX) * 100)}%)</label><input type="range" min="5" max="45" value="${Math.round((c.touchPadX == null ? 0.16 : c.touchPadX) * 100)}" oninput="S.cfg.touchPadX=this.value/100;Input.refreshTouchVisibility();saveState()"></div>
          <div class="cfg-row"><label>Posição vertical (${Math.round((c.touchPadY == null ? 0.88 : c.touchPadY) * 100)}%)</label><input type="range" min="55" max="95" value="${Math.round((c.touchPadY == null ? 0.88 : c.touchPadY) * 100)}" oninput="S.cfg.touchPadY=this.value/100;Input.refreshTouchVisibility();saveState()"></div>
        </div>
      </div>`);
  };

  /* ---------- 5. Unlock overview ---------- */
  UI.unlocks = function () {
    const soulCards = SOULS.map((s, i) => `<div class="lost-unlock-item ${S.u[i] ? 'ok' : 'lock'}"><strong style="color:${S.u[i] ? s.col : '#8b82a0'}">${S.u[i] ? esc0(s.name) : '???'}</strong><br>${S.u[i] ? 'Desbloqueada' : esc0(s.unlockText || '')}</div>`).join('');
    const modeCards = ['hard', 'nightmare', 'abyss'].map(id => `<div class="lost-unlock-item ${S.modes[id] ? 'ok' : 'lock'}"><strong>${esc0(MODES[id].name)}</strong><br>${S.modes[id] ? 'Disponível' : 'Continue descendo para desbloquear'}</div>`).join('');
    const ups = UPGRADES.map(u => {
      const lvl = S.up[u.key] || 0; const maxed = lvl >= u.max; const cost = u.base + u.step * lvl; const can = !maxed && S.s >= cost;
      return `<div class="lost-unlock-item ${maxed ? 'ok' : ''}"><strong>${esc0(u.name)}</strong> — ${lvl}/${u.max}<br><span class="muted" style="font-size:10.5px">${esc0(u.desc)}</span><br><button class="btn sm ${can ? 'gold' : ''}" style="margin-top:4px;padding:4px 8px" ${can ? '' : 'disabled'} onclick="UI.buyUpgrade('${u.key}');UI.unlocks()">${maxed ? 'Máximo' : 'Melhorar (' + cost + ' almas)'}</button></div>`;
    }).join('');
    const achs = ACHIEVEMENTS.map((a, i) => `<div class="lost-unlock-item ${S.a[i] ? 'ok' : 'lock'}"><strong>${S.a[i] ? '✔ ' : '· '}${esc0(a.name)}</strong> <span class="muted">(+${a.reward})</span><br><span class="muted" style="font-size:10.5px">${esc0(a.desc)}</span></div>`).join('');
    UIx.render(`
      <div class="panel-head"><h2>Desbloqueios</h2><div style="display:flex;gap:6px;align-items:center"><span class="badge" style="color:var(--gold)">Almas: ${S.s}</span><button class="btn sm" onclick="UI.title()">Voltar</button></div></div>
      <div class="panel-body">
        <div class="card-title"><span>Almas jogáveis</span><span class="badge">${SOULS.filter((_, i) => S.u[i]).length}/13</span></div>
        <div class="lost-unlock-grid">${soulCards}</div>
        <div class="card-title" style="margin-top:8px"><span>Dificuldades</span></div>
        <div class="lost-unlock-grid">${modeCards}<div class="lost-unlock-item ${S.endlessUnlocked ? 'ok' : 'lock'}"><strong>Descida Infinita</strong><br>${S.endlessUnlocked ? 'Disponível' : 'Vença os 24 andares'}</div></div>
        <div class="card-title" style="margin-top:8px"><span>Melhorias permanentes</span></div>
        <div class="lost-unlock-grid">${ups}</div>
        <div class="card-title" style="margin-top:8px"><span>Conquistas</span><span class="badge">${Object.keys(S.a || {}).length}/${ACHIEVEMENTS.length}</span></div>
        <div class="lost-unlock-grid">${achs}</div>
      </div>
      <div class="panel-foot"><span class="muted">Tudo aqui persiste entre as runs.</span><button class="btn sm primary" onclick="UI.title()">Voltar</button></div>`);
  };

  /* ---------- 6. Collections: grouped in the requested sections ---------- */
  const COL_TABS = [
    ['souls', 'Almas'], ['relics', 'Relíquias'], ['bosses', 'Chefes'], ['best', 'Inimigos'],
    ['lore', 'Memórias'], ['chrono', 'Cronologia'], ['unlocks', 'Desbloqueios'],
    ['items', 'Artefatos'], ['ends', 'Finais'], ['disc', 'Descobertas'], ['npc', 'Habitantes'], ['syn', 'Sinergias']
  ];
  const tabBar = active => `<div class="tabs lost-tabs">${COL_TABS.map(([k, lbl]) => `<button class="tab ${active === k ? 'active' : ''}" onclick="UI.collections('${k}')">${lbl}</button>`).join('')}</div>`;
  function soulsCollectionHTML() {
    const cards = SOULS.map((s, i) => {
      const ok = Boolean(S.u[i]);
      const prog = (S.history || []).filter(h => h.soul === i);
      return `<div class="card ${ok ? '' : 'locked'}" onclick="${ok ? `UI.soulHistory(${i})` : ''}" style="${ok ? 'cursor:pointer' : ''}">
        <canvas class="end-thumb" id="soul-col-${i}" width="120" height="140" style="width:64px;height:74px;float:left;margin-right:8px;image-rendering:pixelated;background:#08050d;border:1px solid rgba(160,120,220,.35);border-radius:6px"></canvas>
        <div class="card-title"><span style="color:${ok ? s.col : '#8b82a0'}">${ok ? esc0(s.name) : '???'}</span><span class="badge">${ok ? esc0(s.arch || '') : '🔒'}</span></div>
        <div class="muted">${ok ? 'Descidas ' + prog.length + ' · Vitórias ' + prog.filter(h => h.win).length : esc0(s.unlockText || '')}</div>
        <div style="clear:both"></div></div>`;
    }).join('');
    return `<div class="muted">Almas registradas: ${SOULS.filter((_, i) => S.u[i]).length}/13. Toque numa alma desbloqueada para ver a história completa.</div><div class="card-grid">${cards}</div>`;
  }
  function paintSoulsCollection() {
    SOULS.forEach((s, i) => {
      const cv = document.getElementById('soul-col-' + i);
      if (!cv || !S.u[i] || !window.SoulArt) return;
      try { const ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false; SoulArt.drawPortrait(ctx, i, cv.width, cv.height, 0.5, true, { pose: 0 }); } catch (_) {}
    });
  }
  function chronoHTML() {
    const items = [];
    items.push({ ok: true, t: 'Prólogo — O Farol Apagado', d: 'Uma alma sem memória acorda no Vestíbulo com uma vela apagada.' });
    const docs = LORE.map(f => ({ ok: Boolean(S.lore[f.id]), t: f.title, d: S.lore[f.id] ? f.text.slice(0, 110) + '…' : 'Documento ainda não recuperado.' }));
    items.push(...docs.slice(0, 24));
    items.push(...BOSSES.map(b => ({ ok: (S.bossKills[b.id] || 0) > 0, t: 'Andar ' + (b.id + 1) + ' — ' + (S.bossKills[b.id] ? b.name : 'Guardião desconhecido'), d: S.bossKills[b.id] ? b.title + '. ' + b.defeat : 'Derrote este guardião para registrar o capítulo.' })));
    const ends = (typeof SOUL_ENDINGS !== 'undefined') ? SOUL_ENDINGS.map(e => ({ ok: (typeof endingUnlocked === 'function') && endingUnlocked(e.soul), t: 'Final — ' + (((typeof endingUnlocked === 'function') && endingUnlocked(e.soul)) ? e.title : '???'), d: SOULS[e.soul].name })) : [];
    items.push(...ends);
    const hist = (S.history || []).slice(0, 8).map(h => ({ ok: Boolean(h.win), t: (h.win ? 'Vitória' : 'Queda') + ' — Andar ' + h.floor + ' (' + ((SOULS[h.soul] || {}).name || 'Alma') + ')', d: (h.date || '') + ' · ' + (h.kills || 0) + ' abates · ' + (h.time || 0) + 's' }));
    return `<div class="muted">Linha do tempo do Abismo: ${items.filter(x => x.ok).length}/${items.length} marcos registrados.</div>
      <div class="lost-timeline">${items.map(x => `<div class="lost-tl-item ${x.ok ? 'ok' : ''}"><b>${esc0(x.t)}</b><br><span class="muted">${esc0(x.d)}</span></div>`).join('')}</div>`;
  }
  UI.collections = function (tab = 'items') {
    if (tab === 'souls' || tab === 'chrono' || tab === 'unlocks') {
      let content = '';
      if (tab === 'souls') { content = soulsCollectionHTML(); }
      else if (tab === 'chrono') content = chronoHTML();
      else {
        const ups = UPGRADES.map(u => { const lvl = S.up[u.key] || 0; return `<div class="lost-unlock-item ${lvl >= u.max ? 'ok' : ''}"><strong>${esc0(u.name)}</strong> — ${lvl}/${u.max}<br><span class="muted" style="font-size:10.5px">${esc0(u.desc)}</span></div>`; }).join('');
        const modes = ['normal', 'hard', 'nightmare', 'abyss'].map(id => `<div class="lost-unlock-item ${S.modes[id] ? 'ok' : 'lock'}"><strong style="color:${MODES[id].col}">${esc0(MODES[id].name)}</strong><br>${S.modes[id] ? 'Desbloqueado' : 'Bloqueado'}</div>`).join('');
        const achs = ACHIEVEMENTS.map((a, i) => `<div class="lost-unlock-item ${S.a[i] ? 'ok' : 'lock'}"><strong>${S.a[i] ? '✔ ' : '· '}${esc0(a.name)}</strong> <span class="muted">(+${a.reward})</span><br><span class="muted" style="font-size:10.5px">${esc0(a.desc)}</span></div>`).join('');
        content = `<div class="muted">Progresso permanente: desbloqueios ficam disponíveis em todas as runs.</div>
          <div class="card-title" style="margin-top:6px"><span>Modos</span></div><div class="lost-unlock-grid">${modes}</div>
          <div class="card-title" style="margin-top:8px"><span>Melhorias</span></div><div class="lost-unlock-grid">${ups}</div>
          <div class="card-title" style="margin-top:8px"><span>Conquistas</span></div><div class="lost-unlock-grid">${achs}</div>
          <div style="margin-top:8px"><button class="btn sm gold" onclick="UI.unlocks()">Comprar melhorias</button></div>`;
      }
      UIx.render(`<div class="panel-head"><h2>Coleção</h2><button class="btn sm" onclick="UI.title()">Voltar</button></div>
        <div class="panel-body">${tabBar(tab)}${content}</div>`);
      if (tab === 'souls') paintSoulsCollection();
      return;
    }
    prevCollections(tab);
    try {
      const bar = M.querySelector('.menu-shell > .panel-body > .tabs');
      if (bar) bar.outerHTML = tabBar(tab);
      M.querySelectorAll('.menu-shell .panel-head .btn').forEach(b => { if (b.textContent.trim() === 'Voltar') b.setAttribute('onclick', 'UI.title()'); });
    } catch (_) {}
  };

  /* ---------- 7. Touch controls position helpers ---------- */
  window.LostSoulUI = {
    menu: ['Continuar', 'Nova Run', 'Coleção', 'Desbloqueios', 'Configurações'],
    pause: ['Continuar', 'Configurações', 'Controles', 'Reiniciar', 'Sair'],
    collections: COL_TABS.map(t => t[1]),
    overlapSafe: true
  };
})();
