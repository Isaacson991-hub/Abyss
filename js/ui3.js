'use strict';
/* ============================================================================
   PHASE 4 — COMPLETE UI/UX REDESIGN
   Soul Shrine, Ending Cinema, Ending Gallery, Relic/Discovery collections.
   ============================================================================ */
(function injectUIStyles() {
  const css = `
  /* ABYSS — handcrafted dark fantasy UI pass */
  .menu-shell{font-size:calc(13px * var(--ui-scale))}
  .panel-head h2,.title-logo,.soul-name,.ending-title,.cinema-title{
    font-family:'Palatino Linotype','Book Antiqua',Georgia,'Times New Roman',serif;
  }
  .panel-head h2{letter-spacing:3px;font-weight:700}
  .title-hero{padding:26px 18px 16px}
  .title-logo{font-size:clamp(44px,9vw,66px);letter-spacing:clamp(8px,2.4vw,16px)}
  .title-sub{letter-spacing:6px;font-size:12px}
  .title-ver{border-radius:2px;letter-spacing:2.5px;padding:3px 10px}
  .ornament{display:flex;align-items:center;justify-content:center;gap:8px;color:#8b6fb5;font-size:11px;letter-spacing:2px;margin:2px 0 6px}
  .ornament:before,.ornament:after{content:"";height:1px;width:54px;background:linear-gradient(90deg,transparent,#a273d8)}
  .ornament:after{background:linear-gradient(90deg,#a273d8,transparent)}
  .btn{border-radius:6px;letter-spacing:.4px}
  .btn.primary{background:linear-gradient(180deg,#9b2626,#5a1118);border-color:#e0625d}
  .panel-foot{gap:10px}

  /* ---------- Soul Shrine ---------- */
  .soul-shrine{display:grid;grid-template-columns:228px 1fr;gap:14px;align-items:start}
  .soul-list{display:flex;flex-direction:column;gap:6px;max-height:62dvh;overflow-y:auto;padding-right:4px;scrollbar-width:thin;scrollbar-color:#76539a #130c1d}
  .soul-medal{display:flex;align-items:center;gap:9px;padding:6px 8px;border:1px solid rgba(120,84,170,.42);border-radius:8px;
    background:linear-gradient(120deg,rgba(40,26,60,.75),rgba(15,9,26,.9));cursor:pointer;transition:transform .15s,border-color .18s,box-shadow .2s}
  .soul-medal:hover{border-color:#c59af5;transform:translateX(2px)}
  .soul-medal.selected{border-color:var(--gold);box-shadow:0 0 16px rgba(241,196,15,.22),inset 0 0 14px rgba(241,196,15,.08)}
  .soul-medal.locked{cursor:default;opacity:.72}
  .soul-medal.locked:hover{transform:none;border-color:rgba(120,84,170,.42)}
  .soul-medal canvas{width:42px;height:42px;image-rendering:pixelated;border-radius:5px;border:1px solid rgba(180,140,230,.35);background:#0a0614;flex:none}
  .soul-medal .m-name{font-size:11.5px;font-weight:700;letter-spacing:.6px;line-height:1.2}
  .soul-medal .m-sub{font-size:10px;color:#9a8eb3;line-height:1.2}
  .soul-medal .m-end{font-size:9.5px;color:#f1c40f;letter-spacing:.4px}
  .soul-detail{display:flex;flex-direction:column;gap:10px;min-width:0}
  .soul-hero{position:relative;display:flex;gap:14px;border:1px solid rgba(150,108,210,.48);border-radius:10px;overflow:hidden;
    background:radial-gradient(ellipse at 18% 20%,rgba(142,91,209,.22),transparent 60%),linear-gradient(150deg,#1a1029,#0b0614);padding:12px}
  .soul-hero.hollow{border-style:dashed;border-color:rgba(185,180,201,.4);background:linear-gradient(150deg,#121018,#08070c)}
  .soul-portrait-wrap{position:relative;width:132px;height:156px;flex:none;border:1px solid rgba(180,140,230,.35);border-radius:8px;overflow:hidden;background:#08050d}
  .soul-portrait-wrap canvas{width:100%;height:100%;image-rendering:pixelated;display:block}
  .soul-portrait-wrap.hollow:after{content:"INCOMPLETO";position:absolute;left:0;right:0;bottom:5px;text-align:center;font-size:8.5px;letter-spacing:2px;color:#b9b4c9;text-shadow:0 1px 0 #000}
  .soul-info{flex:1;min-width:0;display:flex;flex-direction:column;gap:5px}
  .soul-name{font-size:22px;font-weight:800;letter-spacing:2px;line-height:1.05;margin:0}
  .soul-arch{font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#c9b8e6}
  .soul-tags{display:flex;gap:5px;flex-wrap:wrap;margin-top:1px}
  .pill{font-size:10px;padding:2px 7px;border-radius:10px;border:1px solid rgba(160,120,220,.45);background:rgba(30,18,48,.6);color:#d7c8ee}
  .pill.gold{border-color:rgba(241,196,15,.55);color:#ffe999}
  .pill.hollow{border-color:rgba(185,180,201,.45);color:#b9b4c9}
  .ability-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
  .ability-card{border:1px solid rgba(120,84,170,.42);border-radius:8px;padding:8px 9px;background:linear-gradient(150deg,rgba(36,23,55,.8),rgba(14,9,24,.92));font-size:11.5px}
  .ability-card .ab-k{font-size:9.5px;letter-spacing:1.6px;text-transform:uppercase;color:#9a8eb3;margin-bottom:2px}
  .ability-card .ab-n{font-weight:700;color:#e9ddff;margin-bottom:2px}
  .ability-card .ab-d{color:#b8add0;line-height:1.4}
  .ability-card.passive{border-left:3px solid #c084fc}
  .ability-card.active{border-left:3px solid #7fd1e8}
  .ability-card.none{border-style:dashed;border-left:3px dashed #6d6480;opacity:.8}
  .ability-card.none .ab-n{color:#b9b4c9;font-weight:600}
  .attr-grid{display:grid;grid-template-columns:1fr 1fr;gap:5px 12px}
  .attr-row{display:grid;grid-template-columns:64px 1fr 22px;align-items:center;gap:6px;font-size:10.5px;color:#cbbde2}
  .attr-bar{height:5px;border-radius:3px;background:#1c1230;border:1px solid rgba(120,84,170,.35);overflow:hidden}
  .attr-bar > i{display:block;height:100%;background:linear-gradient(90deg,#8e5bd1,#7fd1e8)}
  .soul-lore{font-size:11.5px;line-height:1.55;color:#ddd2ef;border-left:3px solid #8e5bd1;background:rgba(28,17,46,.55);padding:8px 10px;border-radius:0 6px 6px 0;font-style:italic}
  .soul-prog{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
  .prog-box{border:1px solid rgba(120,84,170,.35);border-radius:7px;padding:6px 4px;text-align:center;background:rgba(18,11,30,.7)}
  .prog-box strong{display:block;font-size:13px;color:#f0e8ff}
  .prog-box span{font-size:9px;letter-spacing:.8px;text-transform:uppercase;color:#9a8eb3}
  .soul-actions{display:flex;gap:8px;flex-wrap:wrap;justify-content:space-between;align-items:center}
  .locked-veil{filter:grayscale(1) brightness(.55)}
  @media (max-width:640px){
    .soul-shrine{grid-template-columns:1fr}
    .soul-list{flex-direction:row;flex-wrap:nowrap;overflow-x:auto;max-height:none;padding-bottom:6px}
    .soul-medal{flex-direction:column;min-width:82px;padding:6px;text-align:center}
    .soul-medal .m-name{font-size:9.5px}
    .soul-hero{flex-direction:column;align-items:center;text-align:center}
    .soul-info{align-items:center}
    .ability-grid,.attr-grid{grid-template-columns:1fr;width:100%}
    .soul-portrait-wrap{width:128px;height:146px}
    .soul-prog{grid-template-columns:repeat(2,1fr);width:100%}
    .soul-hero .soul-lore{text-align:left}
  }

  /* ---------- Ending cinema ---------- */
  .cinema-stage{position:relative;border:1px solid rgba(190,140,240,.55);border-radius:10px;overflow:hidden;
    box-shadow:0 0 32px rgba(0,0,0,.75),inset 0 0 22px rgba(142,91,209,.15);background:#05030a}
  .cinema-stage canvas{display:block;width:100%;height:auto;image-rendering:pixelated}
  .cinema-stage .cine-caption{position:absolute;left:0;right:0;bottom:0;padding:6px 10px 8px;
    background:linear-gradient(0deg,rgba(4,2,10,.92),transparent);font-size:10px;letter-spacing:2px;text-transform:uppercase;color:#d9c9f2;text-align:center}
  .ending-title{font-size:26px;letter-spacing:3px;margin:0;text-align:center;line-height:1.1}
  .ending-sub{text-align:center;font-size:11px;letter-spacing:3px;text-transform:uppercase;color:#b9a6d6;margin-top:4px}
  .ending-body p{font-size:12.5px;line-height:1.62;color:#e0d6f2;margin:0 0 7px}
  .ending-body p:first-child:first-letter{font-family:'Palatino Linotype',Georgia,serif;font-size:30px;float:left;line-height:.9;padding:2px 6px 0 0;color:#f1c40f}
  .dialogue-list{display:flex;flex-direction:column;gap:6px}
  .dlg{font-size:12px;line-height:1.45;padding:7px 10px;border-radius:7px;background:rgba(24,15,40,.72);border:1px solid rgba(120,84,170,.34)}
  .dlg b{display:block;font-size:9.5px;letter-spacing:1.5px;text-transform:uppercase;color:#f1c40f;margin-bottom:2px}
  .dlg.hero{background:linear-gradient(90deg,rgba(48,28,72,.85),rgba(24,15,40,.72));border-color:rgba(192,132,252,.5)}
  .consequence{border:1px solid rgba(241,196,15,.45);border-radius:8px;padding:9px 11px;background:linear-gradient(160deg,rgba(58,44,14,.55),rgba(20,14,8,.85));font-size:12px;line-height:1.5}
  .consequence .c-k{font-size:9.5px;letter-spacing:1.6px;text-transform:uppercase;color:#f1c40f;margin-bottom:2px}
  .consequence .c-w{color:#cbbde2;margin-top:5px;font-style:italic}
  .ending-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
  @media (max-width:560px){ .ending-title{font-size:21px;letter-spacing:2px} .ending-stats{grid-template-columns:repeat(2,1fr)} }

  /* ---------- Gallery / collections ---------- */
  .end-card{display:flex;gap:10px;align-items:stretch;border:1px solid rgba(120,84,170,.4);border-radius:9px;padding:8px;background:linear-gradient(150deg,rgba(34,22,52,.8),rgba(13,8,23,.92))}
  .end-card.locked{opacity:.65}
  .end-card.selected{border-color:var(--gold);box-shadow:0 0 14px rgba(241,196,15,.18)}
  .end-thumb{width:120px;height:54px;flex:none;border-radius:6px;border:1px solid rgba(160,120,220,.35);image-rendering:pixelated;background:#05030a}
  .end-meta{flex:1;min-width:0}
  .end-meta h4{margin:0 0 2px;font-size:13px;letter-spacing:1px}
  .end-meta .end-sub2{font-size:10px;letter-spacing:1.4px;text-transform:uppercase;color:#b9a6d6}
  .end-meta .muted{font-size:11px;line-height:1.4;margin-top:3px}
  .relic-row{display:grid;grid-template-columns:1fr auto;gap:8px;align-items:center;padding:7px 9px;border:1px solid rgba(120,84,170,.32);border-radius:7px;background:rgba(20,13,33,.7);font-size:11.5px}
  .relic-row .r-name{font-weight:700;color:#e8ddff}
  .relic-row .r-desc{color:#a99dc2;font-size:11px;line-height:1.35}
  .relic-row .r-react{color:#c9a6ff;font-size:10.5px;font-style:italic;margin-top:2px}
  .tag{display:inline-block;font-size:9px;letter-spacing:.8px;text-transform:uppercase;padding:1px 5px;border:1px solid rgba(160,120,220,.4);border-radius:8px;color:#bfaee0;margin-right:3px}
  .rel-cols{display:grid;grid-template-columns:1fr 1fr;gap:8px}
  .rel-col{border:1px solid rgba(120,84,170,.35);border-radius:8px;padding:8px 10px;background:rgba(18,11,30,.72);font-size:11.5px}
  .rel-col h4{margin:0 0 4px;font-size:11px;letter-spacing:1.4px;text-transform:uppercase;color:#d0bff0}
  .rel-col .ok{color:#3ddc97}.rel-col .no{color:#7a6f92}
  .rel-line{padding:3px 0;border-bottom:1px dashed rgba(110,75,155,.2);line-height:1.35}
  .rel-line:last-child{border-bottom:none}
  .disc-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
  @media (max-width:560px){ .disc-grid,.rel-cols{grid-template-columns:1fr} .end-thumb{width:86px;height:44px} }
  .stat-pill-row{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-top:8px}
  `;
  const st = document.createElement('style');
  st.id = 'abyss-ui3-css';
  st.textContent = css;
  document.head.appendChild(st);
})();

/* ---------- Animated portrait / cinema controllers ---------- */
const SoulPortraitLoop = (() => {
  let raf = 0;
  function stop() { if (raf) { try { cancelAnimationFrame(raf); } catch (_) {} raf = 0; } }
  function play(canvas, soulId, unlocked) {
    stop();
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const t0 = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
    const step = () => {
      if (!canvas.isConnected) { raf = 0; return; }
      const t = ((typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000) - t0;
      try {
        if (window.SoulArt) window.SoulArt.drawPortrait(ctx, soulId, canvas.width, canvas.height, t, unlocked);
        else { ctx.fillStyle = '#120b20'; ctx.fillRect(0, 0, canvas.width, canvas.height); }
      } catch (_) {}
      raf = requestAnimationFrame(step);
    };
    step();
  }
  return { play, stop };
})();

const EndingCinema = (() => {
  let raf = 0, token = 0;
  function stop() { token++; if (raf) { try { cancelAnimationFrame(raf); } catch (_) {} raf = 0; } }
  function play(canvas, ending, opts) {
    stop();
    if (!canvas || !ending) return;
    const my = ++token;
    const ctx = canvas.getContext('2d');
    const t0 = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
    const step = () => {
      if (my !== token || !canvas.isConnected) return;
      const t = ((typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000) - t0;
      try { ending.draw(ctx, t, canvas.width, canvas.height); } catch (_) {}
      raf = requestAnimationFrame(step);
    };
    // draw one immediate frame so static renders are visible even without rAF
    try { ending.draw(ctx, 0.6, canvas.width, canvas.height); } catch (_) {}
    raf = requestAnimationFrame(step);
  }
  return { play, stop };
})();

/* ---------- UI overrides ---------- */
(function installUI3() {
  /* Paint small static soul medallion canvases inside the menu */
  function paintMedals() {
    const cvs = document.querySelectorAll('canvas.soul-medal-cv');
    cvs.forEach(cv => {
      const id = Number(cv.getAttribute('data-soul'));
      const unlocked = cv.getAttribute('data-locked') !== '1';
      const ctx = cv.getContext('2d');
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.imageSmoothingEnabled = false;
      if (unlocked) {
        try {
          const PIX = window.SoulArt;
          if (PIX) PIX.drawPortrait(ctx, id, cv.width, cv.height, 0.4, true, { pose: 0 });
          else { ctx.fillStyle = (SOULS[id] || {}).col || '#888'; ctx.fillRect(4, 4, cv.width - 8, cv.height - 8); }
        } catch (_) {}
      } else {
        ctx.fillStyle = '#0a0714'; ctx.fillRect(0, 0, cv.width, cv.height);
        ctx.fillStyle = 'rgba(160,130,210,0.55)';
        ctx.fillRect(cv.width / 2 - 6, cv.height / 2 - 12, 12, 24);
        ctx.fillRect(cv.width / 2 - 9, cv.height / 2 - 4, 18, 8);
        ctx.fillStyle = '#1a1228'; ctx.fillRect(cv.width - 14, 4, 10, 10);
        ctx.fillStyle = '#f1c40f'; ctx.fillRect(cv.width - 11, 7, 4, 5);
      }
    });
  }

  function soulProgression(i) {
    const hist = (S.history || []).filter(h => h.soul === i);
    const wins = hist.filter(h => h.win).length;
    const best = hist.reduce((m, h) => Math.max(m, h.floor || 0), 0);
    const memTotal = (typeof MEMORIES !== 'undefined') ? MEMORIES.filter(m => m.soul === i).length : 0;
    const memSeen = (typeof MEMORIES !== 'undefined') ? MEMORIES.filter(m => m.soul === i && S.memories && S.memories[m.id]).length : 0;
    return { runs: hist.length, wins, best, memTotal, memSeen, ending: (typeof endingUnlocked === 'function') && endingUnlocked(i) };
  }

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
    const contBtn = snap ? `<button class="btn gold" onclick="resumeSavedRun()">Continuar (Andar ${snap.F} · ${esc((SOULS[snap.soulId] || SOULS[0]).name || 'Alma')} · ${(MODES[snap.mode] || MODES.normal).name})</button>` : '';
    const endlessBtn = S.endlessUnlocked
      ? `<button class="btn" onclick="startNewRun(S.selectedSoul, true, S.lastMode)">Descida Infinita (Melhor: Andar ${Math.max(TOTAL_FLOORS + 1, S.endlessBest)})</button>`
      : `<button class="btn" disabled>Descida Infinita 🔒 Vença os ${TOTAL_FLOORS} andares</button>`;
    const endCount = (typeof endingsUnlockedCount === 'function') ? endingsUnlockedCount() : Object.keys(S.endingsSeen || {}).length;
    UIx.render(`
      <div class="title-hero">
        <h1 class="title-logo">ABYSS</h1>
        <p class="title-sub">The Lost Soul</p>
        <span class="title-ver">DEFINITIVE SOULS EDITION</span>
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
          <button class="btn" onclick="UI.souls()">Santuário das Almas</button>
          <button class="btn" onclick="UI.collections('ends')">Galeria de Finais</button>
          <button class="btn" onclick="UI.collections('items')">Coleções</button>
          <button class="btn" onclick="UI.upgrades()">Melhorias</button>
          <button class="btn" onclick="UI.achievements()">Conquistas</button>
          <button class="btn" onclick="UI.stats()">Estatísticas</button>
        </div>
        <div class="btn-grid">
          <button class="btn sm" onclick="UI.settings()">Configurações & Áudio</button>
          <button class="btn sm" onclick="UI.credits()">Créditos & Guia</button>
        </div>
        <button class="btn sm" onclick="UI.toggleMute()">Som: ${S.cfg.mute ? 'Silenciado' : 'Ligado'}</button>
      </div>
      <div class="meta-strip">
        <span>Almas: <strong>${S.s}</strong></span>
        <span>Melhor Andar: <strong>${S.b}/${TOTAL_FLOORS}</strong></span>
        <span>Finais: <strong>${endCount}/13</strong></span>
        <span>Memórias: <strong>${Object.keys(S.memories || {}).length}</strong></span>
        <span>Conquistas: <strong>${Object.keys(S.a || {}).length}/${ACHIEVEMENTS.length}</strong></span>
      </div>
    `, true);
  };

  function soulDetailHTML(i) {
    const s = SOULS[i];
    const unlocked = Boolean(S.u[i]);
    const sel = S.selectedSoul === i;
    const act = (s.activeId >= 0) ? ACTIVES[s.activeId] : null;
    const at = s.baseAttrs || {};
    const modHP = 6 + (s.mod.mh || 0) + S.up.hp + Math.floor((at.vig || 0) / 2);
    const modDM = ((3 + (s.mod.dm || 0)) * (1 + 0.1 * S.up.dm) + (at.for || 0) * 0.12).toFixed(1);
    const modSP = Math.round(62 + (s.mod.sp || 0) + (at.agi || 0) * 0.5);
    const el = (ELEMENTS[s.el] || {}).name || s.el || '';
    const end = (typeof SOUL_ENDINGS !== 'undefined') ? SOUL_ENDINGS[i] : null;
    const endOk = (typeof endingUnlocked === 'function') ? endingUnlocked(i) : false;
    const prog = soulProgression(i);
    const attrMax = 14;
    const attrRows = ATTR_KEYS.map(k => {
      const info = ATTR_INFO[k]; const v = at[k] || 0;
      return `<div class="attr-row" title="${esc(info.name)}: ${esc(info.desc)}"><span>${esc(info.name)}</span>
        <span class="attr-bar"><i style="width:${clamp(v / attrMax * 100, 4, 100)}%"></i></span><b>${v}</b></div>`;
    }).join('');
    const rel = (typeof soulRelicSummary === 'function') ? soulRelicSummary(i) : null;
    const relFound = rel ? rel.bonds.filter(b => b.found).length : 0;
    if (!unlocked) {
      return `
        <div class="soul-hero" style="border-color:rgba(120,84,170,.35)">
          <div class="soul-portrait-wrap locked-veil"><canvas class="soul-portrait" width="132" height="156"></canvas></div>
          <div class="soul-info" style="align-items:flex-start">
            <h3 class="soul-name" style="color:#9a8eb3">Alma Lacrada</h3>
            <div class="soul-arch">${esc(s.arch || 'Desconhecida')}</div>
            <div class="lore-quote" style="width:100%">Um nome que o Abismo ainda não devolveu. Desça mais fundo para descobrir quem esta alma é — e como ela termina.</div>
            <div class="soul-tags"><span class="pill gold">🔒 ${esc(s.unlockText || 'Desbloqueio desconhecido')}</span></div>
            <div class="muted">Elemento: ${esc(el)} · Finais ocultos: 1</div>
          </div>
        </div>
        <div class="ability-card none" style="margin-top:8px"><div class="ab-k">Passiva</div><div class="ab-n">???</div><div class="ab-d">Selada.</div></div>`;
    }
    return `
      <div class="soul-hero ${i === 0 ? 'hollow' : ''}" style="${i === 0 ? '' : `border-color:${s.col}66`}">
        <div class="soul-portrait-wrap ${i === 0 ? 'hollow' : ''}" style="border-color:${s.col}66">
          <canvas class="soul-portrait" width="264" height="312"></canvas>
        </div>
        <div class="soul-info">
          <h3 class="soul-name" style="color:${s.col};text-shadow:0 0 18px ${s.col}55">${esc(s.name)}</h3>
          <div class="soul-arch">${esc(s.arch || '')} · ${i === 0 ? 'A Alma Inicial' : 'Arquétipo ' + (i + 1) + '/13'}</div>
          <div class="soul-tags">
            <span class="pill">${esc(el)}</span>
            <span class="pill">Vida ${modHP}</span>
            <span class="pill">Dano ${modDM}</span>
            <span class="pill">Vel. ${modSP}</span>
            ${i === 0 ? '<span class="pill hollow">SEM HABILIDADE</span>' : ''}
            ${endOk ? '<span class="pill gold">✦ Final Descoberto</span>' : '<span class="pill">Final Oculto</span>'}
          </div>
          <div class="soul-lore">${esc(s.hist || '')}</div>
          <div class="muted" style="font-size:11px"><strong style="color:var(--gold)">Missão:</strong> ${esc(s.quest || '')}</div>
        </div>
      </div>
      <div class="ability-grid">
        <div class="ability-card passive"><div class="ab-k">Habilidade Passiva</div>
          <div class="ab-n">${i === 0 ? '— (nenhuma)' : esc(s.passiveName || '—')}</div>
          <div class="ab-d">${esc(s.passiveDesc || '')}</div></div>
        <div class="ability-card ${act ? 'active' : 'none'}"><div class="ab-k">Habilidade Ativa</div>
          <div class="ab-n">${act ? esc(act.name) + ' <span class="muted">(' + act.cost + ' carga)</span>' : '— (nenhuma)'}</div>
          <div class="ab-d">${act ? esc(act.desc) : 'THE HOLLOW desce sem habilidade ativa. Nenhum dom, nenhuma promessa — apenas a vela apagada.'}</div></div>
      </div>
      <div class="card" style="margin-top:2px"><div class="card-title"><span>Atributos</span><span class="muted" style="font-size:10px">base do arquétipo</span></div>
        <div class="attr-grid">${attrRows}</div></div>
      <div class="soul-prog">
        <div class="prog-box"><strong>${prog.runs}</strong><span>Descidas</span></div>
        <div class="prog-box"><strong>${prog.wins}</strong><span>Vitórias</span></div>
        <div class="prog-box"><strong>${prog.memSeen}/${prog.memTotal}</strong><span>Memórias</span></div>
        <div class="prog-box"><strong>${relFound}/${rel ? rel.bonds.length : 0}</strong><span>Vínculos</span></div>
      </div>
      <div class="card"><div class="card-title"><span>Final Individual</span><span class="badge" style="color:${endOk ? 'var(--gold)' : 'var(--muted)'}">${endOk ? 'Descoberto' : 'Oculto'}</span></div>
        <div class="${endOk ? 'lore-quote' : 'muted'}" style="font-size:11.5px">${end ? (endOk ? '“' + esc(end.title) + '” — ' + esc(end.subtitle) : 'Vença uma jornada com esta alma para revelar o seu desfecho único.') : ''}</div>
        ${rel && rel.combo ? `<div class="muted" style="font-size:11px;margin-top:4px"><strong>Combinação oculta:</strong> ${S.discoveries && S.discoveries[rel.combo.id] ? esc(rel.combo.name) : '??? (3 relíquias específicas)'}</div>` : ''}
        ${rel && rel.memory ? `<div class="muted" style="font-size:11px"><strong>Fragmento do passado:</strong> ${S.memories && S.memories[rel.memory.id] ? esc(rel.memory.title) : '??? (relíquias específicas)'}</div>` : ''}
      </div>
      <div class="soul-actions">
        <div class="muted">${sel ? '<strong style="color:var(--gold)">Alma selecionada</strong>' : 'Escolha esta alma para descer.'}</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn ${sel ? '' : 'gold'}" onclick="UI.pickSoul(${i})">${sel ? 'Selecionada' : 'Selecionar Alma'}</button>
          <button class="btn primary" onclick="startNewRun(${i}, false, S.lastMode)">Descer ao ABYSS</button>
        </div>
      </div>`;
  }

  UI.souls = function () {
    let sel = clamp(S.selectedSoul | 0, 0, 12);
    if (!S.u[sel]) sel = 0;
    const medallions = SOULS.map((s, i) => {
      const unlocked = Boolean(S.u[i]);
      const isSel = sel === i;
      const end = (typeof SOUL_ENDINGS !== 'undefined') ? SOUL_ENDINGS[i] : null;
      const endOk = (typeof endingUnlocked === 'function') && endingUnlocked(i);
      return `<div class="soul-medal ${isSel ? 'selected' : ''} ${unlocked ? '' : 'locked'}" onclick="${unlocked ? `UI.pickSoul(${i})` : ''}" title="${unlocked ? esc(s.name) : 'Alma lacrada · Desbloqueio: ' + esc(s.unlockText || '')}">
        <canvas class="soul-medal-cv" width="44" height="44" data-soul="${i}" data-locked="${unlocked ? 0 : 1}"></canvas>
        <div><div class="m-name" style="color:${unlocked ? s.col : '#8b82a0'}">${unlocked ? esc(s.name) : '???'}</div>
        <div class="m-sub">${unlocked ? esc(s.arch || '') : '🔒 Lacrada'}</div>
        <div class="m-end">${endOk ? '✦ ' + esc(end ? end.subtitle : 'Final') : (unlocked ? 'Final oculto' : '—')}</div></div>
      </div>`;
    }).join('');
    UIx.render(`
      <div class="panel-head"><h2>Santuário das Almas</h2>
        <div style="display:flex;gap:6px"><span class="badge" style="color:var(--gold)">${SOULS.length} Almas · ${(typeof endingsUnlockedCount === 'function') ? endingsUnlockedCount() : 0}/13 Finais</span><button class="btn sm" onclick="UI.title()">Voltar</button></div>
      </div>
      <div class="panel-body">
        <div class="ornament">✦ SANTUÁRIO DAS ALMAS ✦</div>
        <div class="soul-shrine">
          <div class="soul-list">${medallions}</div>
          <div class="soul-detail" id="soul-detail">${soulDetailHTML(sel)}</div>
        </div>
      </div>
      <div class="panel-foot">
        <span class="muted">Cada alma tem passiva, ativa, atributos, vínculos com relíquias e um final individual.</span>
        <button class="btn primary" onclick="startNewRun(${sel}, false, S.lastMode)">Descer ao ABYSS</button>
      </div>`, false);
    paintMedals();
    const pcv = document.querySelector('canvas.soul-portrait');
    if (pcv) SoulPortraitLoop.play(pcv, sel, Boolean(S.u[sel]));
  };

  UI.pickSoul = function (id) {
    const i = id | 0;
    if (i < 0 || i >= SOULS.length || !S.u[i]) return;
    AudioEngine.ensure();
    AudioEngine.sfx('click');
    S.selectedSoul = i;
    saveState();
    // update detail in place (keeps list scroll position)
    const h = $('soul-detail');
    if (h) {
      h.innerHTML = soulDetailHTML(i);
      const pcv = h.querySelector('canvas.soul-portrait');
      if (pcv) SoulPortraitLoop.play(pcv, i, true);
      document.querySelectorAll('.soul-medal').forEach((el, k) => el.classList.toggle('selected', k === i));
    } else {
      UI.souls();
    }
  };

  /* ---------- Ending cinema screen ---------- */
  function endingScreenHTML(ed, win, opts) {
    opts = opts || {};
    const info = lastDeathInfo || { immediate: 0, lost: 0, permadeath: 0 };
    const soul = SOULS[(P && P.soulId) || (ed ? ed.soul : 0)] || SOULS[0];
    const md = (typeof curModeDef === 'function') ? curModeDef() : MODES.normal;
    const endCount = (typeof endingsUnlockedCount === 'function') ? endingsUnlockedCount() : Object.keys(S.endingsSeen || {}).length;
    if (win && ed) {
      const dialogue = (ed.dialogue || []).map((d, i) => `<div class="dlg ${i === 1 ? 'hero' : ''}"><b>${esc(d.who)}</b>${esc(d.text)}</div>`).join('');
      return `
        <div class="title-hero" style="background:radial-gradient(ellipse at 50% 0%,${ed.col}33,transparent 65%)">
          <div class="ending-sub">Final Individual · ${esc(soul.name)}</div>
          <h2 class="ending-title" style="color:${ed.accent};text-shadow:0 0 22px ${ed.col}88">${esc(ed.title)}</h2>
          <div class="ending-sub">${esc(ed.subtitle)}</div>
        </div>
        <div class="panel-body">
          <div class="cinema-stage">
            <canvas id="end-cine" width="520" height="220"></canvas>
            <div class="cine-caption">${esc(soul.name)} · ${esc(ed.subtitle)}</div>
          </div>
          <div class="ending-body">${(ed.body || []).map(p => `<p>${esc(p)}</p>`).join('')}</div>
          <div class="dialogue-list">${dialogue}</div>
          <div class="consequence">
            <div class="c-k">Consequência para o mundo</div>
            ${esc(ed.consequence)}
            <div class="c-w">${esc(ed.worldLine || '')}</div>
          </div>
          <div class="consequence" style="border-color:rgba(192,132,252,.5);background:linear-gradient(160deg,rgba(40,24,68,.6),rgba(14,9,24,.88))">
            <div class="c-k" style="color:#c9a6ff">Memória registrada</div>
            ${esc(ed.memory ? ed.memory.title : '—')} ${(lastEndingNew ? '<span class="badge" style="color:var(--gold);margin-left:6px">NOVA</span>' : '<span class="badge" style="margin-left:6px">Já registrada</span>')}
            <div class="c-w">${esc(ed.memory ? ed.memory.text : '')}</div>
          </div>
          ${!opts.gallery ? `<div class="ending-stats">
            <div class="prog-box"><strong>${esc(soul.name)}</strong><span>Alma</span></div>
            <div class="prog-box"><strong>${F}${endlessMode ? '∞' : '/' + TOTAL_FLOORS}</strong><span>Andar</span></div>
            <div class="prog-box"><strong>${esc(md.name)}${runNg ? ' NG+' + runNg : ''}</strong><span>Modo</span></div>
            <div class="prog-box"><strong>${kills}</strong><span>Abates</span></div>
            <div class="prog-box"><strong>${P ? P.lvl : 1} · ${UIx.fmtTime(runTime)}</strong><span>Nível · Tempo</span></div>
            <div class="prog-box"><strong>${endCount}/13</strong><span>Finais</span></div>
          </div>` : ''}
          ${opts.gallery
            ? `<button class="btn primary" onclick="UI.collections('ends')">Voltar à Galeria de Finais</button>`
            : `<button class="btn gold" onclick="startNGPlus()">Iniciar New Game+ ${Math.min(20, (S.ngPlus || 0) + 1)} (inimigos mais fortes, novos padrões, mais história)</button>
               <div class="btn-grid">
                 <button class="btn primary" onclick="startNewRun(S.selectedSoul, false, S.lastMode)">Jogar Novamente</button>
                 <button class="btn" onclick="UI.souls()">Santuário das Almas</button>
               </div>
               <div class="btn-grid">
                 <button class="btn" onclick="startNewRun(S.selectedSoul, true, S.lastMode)">Descida Infinita (Andar ${TOTAL_FLOORS + 1}+)</button>
                 <button class="btn" onclick="UI.collections('ends')">Galeria de Finais (${endCount}/13)</button>
               </div>
               <button class="btn" onclick="UI.title()">Menu Principal</button>`}
        </div>`;
    }
    // Defeat screen
    return `
      <div class="title-hero">
        <h2 style="font-size:24px;letter-spacing:3px;color:${info.permadeath ? '#ff3b5c' : 'var(--accent)'}">${info.permadeath ? 'O ABISMO A CONSUMIU' : 'A ALMA SE PERDEU…'}</h2>
        <p class="muted" style="margin-top:4px">${esc(info.cause || 'As profundezas reclamaram mais um eco.')}</p>
      </div>
      <div class="panel-body">
        <div class="lore-quote" style="border-left-color:var(--accent)">${info.permadeath ? 'Modo Abismo: esta tentativa terminou para sempre. Apenas 25% das almas foram preservadas.' : `Você preservou ${info.immediate} almas. ${info.lost > 0 ? `Outras ${info.lost} almas viraram fragmentos perdidos: volte ao Andar ${Math.min(TOTAL_FLOORS, Math.max(1, F))} e recupere-as.` : ''}`}</div>
        <div class="ending-stats">
          <div class="prog-box"><strong>${esc(soul.name)}</strong><span>Alma</span></div>
          <div class="prog-box"><strong>${F}${endlessMode ? '∞' : '/' + TOTAL_FLOORS}</strong><span>Andar</span></div>
          <div class="prog-box"><strong>${esc(md.name)}</strong><span>Modo</span></div>
          <div class="prog-box"><strong>${kills}</strong><span>Abates</span></div>
          <div class="prog-box"><strong>${P ? P.inv.length + ' · ' + P.gear.length : '0'}</strong><span>Artefatos · Equip.</span></div>
          <div class="prog-box"><strong style="color:var(--gold)">+${info.immediate}</strong><span>Almas</span></div>
        </div>
        <div class="btn-grid">
          <button class="btn primary" onclick="startNewRun(S.selectedSoul, false, S.lastMode)">Jogar Novamente</button>
          <button class="btn" onclick="UI.souls()">Trocar Arquétipo</button>
        </div>
        <button class="btn" onclick="UI.title()">Menu Principal</button>
      </div>`;
  }

  UI.showEndScreen = function (win) {
    const ed = win && typeof lastEnding !== 'undefined' ? lastEnding : null;
    UIx.render(endingScreenHTML(ed, win, {}), true);
    if (win && ed) {
      const cv = $('end-cine');
      EndingCinema.play(cv, ed);
      try { AudioEngine.sfx('ending'); } catch (_) {}
      if (typeof AudioEngine.playEndingTheme === 'function' && !S.cfg.mute) {
        try { AudioEngine.playEndingTheme(ed.soul); } catch (_) {}
      }
    }
  };

  UI.showEndingScene = function (soulId) {
    const i = clamp(soulId | 0, 0, 12);
    if (!(typeof endingUnlocked === 'function' && endingUnlocked(i))) return;
    const ed = SOUL_ENDINGS[i];
    UIx.render(endingScreenHTML(ed, true, { gallery: true }), true);
    EndingCinema.play($('end-cine'), ed);
    try { AudioEngine.sfx('ending'); } catch (_) {}
  };

  /* ---------- Collections: endings, relics, discoveries ---------- */
  const artFilters = { items: 'all', relics: 'all' };
  UI._artFilter = function (tab, fam) {
    artFilters[tab] = fam || 'all';
    AudioEngine.sfx('click');
    UI.collections(tab);
  };
  UI._artOpen = function (key) {
    const parts = String(key || '').split(':');
    const tab = parts[0] === 'relic' ? 'relics' : 'items';
    const a = window.AART && AART.CATALOG ? AART.CATALOG[key] : null;
    if (!a || !AART.isDiscovered(a.kind, a.id)) { toast('Artefato ainda não descoberto.'); return; }
    AudioEngine.sfx('click');
    UIx.render(`
      <div class="panel-head"><h2>${esc(a.name)}</h2><button class="btn sm" onclick="UI.collections('${tab}')">Voltar</button></div>
      <div class="panel-body">
        <div class="art-detail">${AART.cardHTML(a.kind, a.id, { forceKnown: true, reaction: a.kind === 'relic' ? (SOULS[S.selectedSoul || 0].name + ': “' + reactionFor(S.selectedSoul || 0, a.id) + '”') : '' })}</div>
        <div class="muted" style="font-size:10.5px">Família: ${esc(AART.FAMILIES[a.family].name)} — ${esc(AART.FAMILIES[a.family].desc)}</div>
      </div>`);
    try { if (typeof ArtLoop !== 'undefined') ArtLoop.play(); } catch (_) {}
  };
  function artGalleryHTML(kind) {
    const tab = kind === 'relics' ? 'relics' : 'items';
    const list = kind === 'relics' ? RELICS : ITEMS;
    const ckind = kind === 'relics' ? 'relic' : 'item';
    const famKey = artFilters[tab] || 'all';
    const sid = clamp((P && run) ? P.soulId : S.selectedSoul, 0, 12);
    /* family tabs with discovered/total counts */
    const famCount = k => list.filter((_, i) => (AART.CATALOG[ckind + ':' + i] || {}).family === k).length;
    const famTabs = `<div class="art-fam-tabs">
      <button class="art-fam-tab ${famKey === 'all' ? 'active' : ''}" style="--fam:#8b5cf6" onclick="UI._artFilter('${tab}','all')">Todas (${list.length})</button>` +
      Object.values(ART_FAMILIES).map(f => `<button class="art-fam-tab ${famKey === f.key ? 'active' : ''}" style="--fam:${f.col}" onclick="UI._artFilter('${tab}','${f.key}')">${esc(f.name)} (${famCount(f.key)})</button>`).join('') +
      `</div>`;
    const cards = list.map((_, i) => {
      const m = AART.CATALOG[ckind + ':' + i];
      if (!m) return '';
      if (famKey !== 'all' && m.family !== famKey) return '';
      const found = AART.isDiscovered(ckind, i);
      if (ckind === 'relic') {
        const disc = S.discoveries || {};
        const reaction = found && disc['react_' + sid + '_' + i]
          ? `${SOULS[sid].name}: “${reactionFor(sid, i)}”`
          : (found ? `${SOULS[sid].name}: reação ainda não registrada com esta alma.` : '');
        return `<div onclick="UI._artOpen('relic:${i}')" style="cursor:pointer">${AART.cardHTML('relic', i, { reaction })}</div>`;
      }
      return `<div onclick="UI._artOpen('item:${i}')" style="cursor:pointer">${AART.cardHTML('item', i, {})}</div>`;
    }).join('');
    const discovered = AART.discoveredCount(kind === 'relics' ? 'relic' : 'item');
    const combosN = (typeof artCombosFoundCount === 'function') ? artCombosFoundCount() : 0;
    const totalCombos = (typeof ARTIFACT_PAIR_SYNERGIES !== 'undefined') ? (ARTIFACT_PAIR_SYNERGIES.length + ARTIFACT_SECRET_COMBOS.length) : 0;
    return `<div class="art-head-row">
        <span class="badge">Registrados: ${discovered}/${list.length}</span>
        <span class="badge">Combinações encontradas: ${combosN}/${totalCombos}</span>
        <span class="muted" style="font-size:10.5px">${kind === 'relics' ? 'Relíquias' : 'Artefatos'} · 7 famílias visuais · toque em um cartão para ampliar</span>
      </div>
      ${famTabs}
      <div class="muted" style="font-size:10.5px;margin-bottom:6px">${esc((ART_FAMILIES[famKey] || {}).desc || 'Cada família tem uma linguagem visual própria; cada objeto tem silhueta, paleta, animação e história únicas.')}</div>
      <div class="art-grid">${cards}</div>`;
  }
  UI.collections = function (tab = 'items') {
    let content = '';
    const tabs = [
      ['items', 'Artefatos'], ['relics', 'Relíquias'], ['best', 'Bestiário'], ['bosses', 'Chefes'],
      ['lore', 'Memórias'], ['npc', 'Habitantes'], ['ends', 'Finais'], ['disc', 'Descobertas'], ['syn', 'Sinergias']
    ];
    if (tab === 'items') {
      content = artGalleryHTML('items');
    } else if (tab === 'relics') {
      content = artGalleryHTML('relics');
    } else if (tab === 'best') {
      const seen = Object.keys(S.codexEnemies || {}).length;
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
      const cnt = Object.keys(S.lore || {}).length + Object.keys(S.memories || {}).length;
      const total = LORE.length + MEMORIES.length;
      const loreCards = LORE.map(f => {
        const ok = Boolean(S.lore[f.id]);
        return `<div class="card ${ok ? '' : 'locked'}"><div class="card-title"><span>${ok ? esc(f.title) : `Fragmento ${f.id + 1} — Perdido`}</span></div><div class="${ok ? 'lore-quote' : 'muted'}">${ok ? esc(f.text) : 'Explore monólitos, salas secretas e converse com NPCs para recuperar.'}</div></div>`;
      }).join('');
      const memCards = MEMORIES.map(m => {
        const ok = Boolean(S.memories && S.memories[m.id]);
        return `<div class="card ${ok ? 'selected' : 'locked'}"><div class="card-title"><span>${ok ? esc(m.title) : 'Memória de ' + esc((SOULS[m.soul] || {}).name || 'Alma') + ' — oculta'}</span><span class="badge">${ok ? 'Descoberta' : 'Selada'}</span></div><div class="${ok ? 'lore-quote' : 'muted'}" style="font-size:12px">${ok ? esc(m.text) : 'Alcance o final desta alma ou encontre as relíquias certas.'}</div></div>`;
      }).join('');
      content = `<div class="muted">Memórias e documentos: ${cnt}/${total}</div>
        <div class="tabs" style="border-bottom:none"><span class="tab active">Documentos (${Object.keys(S.lore || {}).length}/${LORE.length})</span><span class="tab">Memórias de Alma (${Object.keys(S.memories || {}).length}/${MEMORIES.length})</span></div>
        <div class="card-grid">${loreCards}</div>
        <div class="muted" style="margin-top:6px">Memórias das 13 Almas — finais, relíquias e segredos</div>
        <div class="card-grid">${memCards}</div>`;
    } else if (tab === 'npc') {
      content = `<div class="card-grid">` + NPCS.map(n => {
        const met = Boolean(S.npcsMet[n.id]);
        return `<div class="card ${met ? '' : 'locked'}"><div class="card-title"><span style="color:${n.col}">${met ? esc(n.name) : '???'}</span><span class="badge">${FAC_INFO[n.faction].name}</span></div>
          <div class="muted">${met ? esc(n.title) + ' — aparece a partir do Andar ' + n.minFloor : 'Aparece a partir do Andar ' + n.minFloor + '.'}</div>
          <div class="lore-quote" style="font-size:12px">${met ? esc(n.greet) : 'Encontre este habitante em salas de evento ou descanso.'}</div></div>`;
      }).join('') + `</div>`;
    } else if (tab === 'ends') {
      const count = (typeof endingsUnlockedCount === 'function') ? endingsUnlockedCount() : Object.keys(S.endingsSeen || {}).length;
      content = `<div class="muted">Finais individuais descobertos: ${count}/13 — cada alma interpreta o mesmo mundo de um jeito próprio.</div><div style="display:flex;flex-direction:column;gap:8px">` +
        SOUL_ENDINGS.map(e => {
          const ok = (typeof endingUnlocked === 'function') && endingUnlocked(e.soul);
          const soul = SOULS[e.soul];
          return `<div class="end-card ${ok ? 'selected' : 'locked'}">
            <canvas class="end-thumb" id="end-thumb-${e.soul}" width="240" height="108"></canvas>
            <div class="end-meta">
              <h4 style="color:${ok ? e.accent : '#8b82a0'}">${ok ? esc(e.title) : '???'} <span class="muted" style="font-weight:400;font-size:10px">· ${esc(soul.name)}</span></h4>
              <div class="end-sub2">${ok ? esc(e.subtitle) : 'Final oculto'}</div>
              <div class="muted">${ok ? esc(e.consequence) : 'Vença uma jornada com ' + esc(soul.name) + ' para revelar este desfecho.'}</div>
              ${ok ? `<button class="btn sm gold" style="margin-top:5px" onclick="UI.showEndingScene(${e.soul})">Rever cena</button>` : ''}
            </div></div>`;
        }).join('') + `</div>`;
    } else if (tab === 'disc') {
      const disc = S.discoveries || {};
      const bondList = SOUL_RELIC_BONDS.map(b => {
        const ok = Boolean(disc[b.id]);
        const soul = SOULS[b.soul];
        const rn = b.relics.map(id => (RELICS[id] || {}).name || ('#' + id)).join(' + ');
        return `<div class="rel-line"><span class="${ok ? 'ok' : 'no'}">${ok ? '✔' : '·'}</span> <strong>${esc(soul.name)}</strong>: ${ok ? esc(b.name) + ' — ' + esc(b.desc) : '???'} <span class="muted">[${esc(rn)}]</span></div>`;
      }).join('');
      const comboList = HIDDEN_COMBOS.map(c => {
        const ok = Boolean(disc[c.id]);
        const soul = SOULS[c.soul];
        return `<div class="rel-line"><span class="${ok ? 'ok' : 'no'}">${ok ? '✦' : '·'}</span> <strong>${esc(soul.name)}</strong>: ${ok ? esc(c.name) + ' — ' + esc(c.desc) : 'Transformação oculta · requer 3 relíquias específicas com esta alma'}</div>`;
      }).join('');
      const cursedCount = Object.keys(disc).filter(k => k.indexOf('curse_') === 0).length;
      const memoryList = RELIC_MEMORIES.map(m => {
        const ok = Boolean(S.memories && S.memories[m.id]);
        return `<div class="rel-line"><span class="${ok ? 'ok' : 'no'}">${ok ? '✔' : '·'}</span> <strong>${esc((SOULS[m.soul] || {}).name || 'Alma')}</strong>: ${ok ? esc(m.title) : 'Fragmento do passado oculto'}</div>`;
      }).join('');
      const endMem = SOUL_ENDINGS.map(e => `<div class="rel-line"><span class="${endingUnlocked(e.soul) ? 'ok' : 'no'}">${endingUnlocked(e.soul) ? '✔' : '·'}</span> <strong>${esc(SOULS[e.soul].name)}</strong>: ${endingUnlocked(e.soul) ? esc(e.memory.title) : 'Memória final oculta'}</div>`).join('');
      let artSyn = '', artSec = '';
      if (typeof artifactComboSummary === 'function') {
        const sum = artifactComboSummary();
        const foundN = artCombosFoundCount();
        artSyn = sum.pairs.map(c => `<div class="rel-line"><span class="${c.found ? 'ok' : 'no'}">${c.found ? '✔' : '·'}</span> ${c.found ? `<strong>${esc(c.name)}</strong> — ${esc(c.desc)} <span class="muted">[${esc(c.parts)}]</span>` : 'Combinação de artefatos oculta'}</div>`).join('');
        artSec = sum.secrets.map(c => `<div class="rel-line"><span class="${c.found ? 'ok' : 'no'}">${c.found ? '✦' : '·'}</span> ${c.found ? `<strong>${esc(c.name)}</strong> — ${esc(c.desc)}` : 'Transformação de artefatos oculta · requer artefatos específicos'}</div>`).join('');
        content = `<div class="muted">Descobertas secretas: ${Object.keys(disc).length} registros · ${cursedCount} maldições domadas · Combinações de artefatos: ${foundN}/${ARTIFACT_PAIR_SYNERGIES.length + ARTIFACT_SECRET_COMBOS.length}</div>
        <div class="ornament">✦ SINERGIAS DE ARTEFATOS ✦</div>
        <div class="rel-col">${artSyn}</div>
        <div class="ornament">✦ TRANSFORMAÇÕES SECRETAS ✦</div>
        <div class="rel-col">${artSec}</div>
        <div class="ornament">✦ VÍNCULOS ALMA–RELÍQUIA ✦</div>
        <div class="rel-col">${bondList}</div>
        <div class="ornament">✦ TRANSFORMAÇÕES OCULTAS ✦</div>
        <div class="rel-col">${comboList}</div>
        <div class="rel-cols" style="margin-top:8px">
          <div class="rel-col"><h4>Fragmentos do Passado</h4>${memoryList}</div>
          <div class="rel-col"><h4>Memórias dos Finais</h4>${endMem}</div>
        </div>`;
      } else {
        content = `<div class="muted">Descobertas secretas: ${Object.keys(disc).length} registros</div>`;
      }
    } else {
      content = `<div class="muted">Sinergias de relíquias descobertas: ${Object.keys(S.synergies || {}).length}/${SYNERGIES.length}</div><div class="card-grid">` +
        SYNERGIES.map(sy => {
          const ok = Boolean(S.synergies[sy.id]);
          return `<div class="card ${ok ? 'selected' : 'locked'}"><div class="card-title"><span style="color:var(--green)">${ok ? esc(sy.name) : 'Sinergia Oculta'}</span></div><div class="muted">${ok ? esc(sy.desc) : 'Combine os artefatos necessários para despertar este efeito.'}</div></div>`;
        }).join('') + `</div>`;
    }
    UIx.render(`
      <div class="panel-head"><h2>Coleções</h2><button class="btn sm" onclick="UI.title()">Voltar</button></div>
      <div class="panel-body">
        <div class="tabs">${tabs.map(([k, lbl]) => `<button class="tab ${tab === k ? 'active' : ''}" onclick="UI.collections('${k}')">${lbl}</button>`).join('')}</div>
        ${content}
      </div>`);
    // paint artifact portraits + idle animation
    if (tab === 'items' || tab === 'relics') {
      try { if (window.AART) AART.paint(document.getElementById('m') || document, 0.5); } catch (_) {}
      try { if (typeof ArtLoop !== 'undefined') ArtLoop.play(); } catch (_) {}
    } else {
      try { if (typeof ArtLoop !== 'undefined') ArtLoop.stop(); } catch (_) {}
    }
    // paint ending thumbnails
    if (tab === 'ends') {
      SOUL_ENDINGS.forEach(e => {
        const cv = document.getElementById('end-thumb-' + e.soul);
        if (!cv) return;
        const ctx = cv.getContext('2d');
        try { e.draw(ctx, 0.8, cv.width, cv.height); } catch (_) {}
      });
    }
  };

  /* Unlock achievements for endings gallery when reaching 13 (kept safe) */
  window.SoulPortraitLoop = SoulPortraitLoop;
  window.EndingCinema = EndingCinema;
})();
