'use strict';
/* ============================================================================
   ELITE STUDIO OVERHAUL — infrastructure layer (no gameplay changes)
   - Branding assets + boot splash lifecycle
   - StudioAudit: runtime data/asset integrity report (items, relics, souls,
     enemies, bosses, regions, visual catalog)
   - PerfMon: bounded frame-time monitor (120 samples) with optional overlay
   - Settings integration (performance monitor toggle, audit status)
   ============================================================================ */
const StudioOverhaul = (() => {
  const VERSION = 'studio-1.0';
  const BRAND = {
    logo: 'assets/brand/logo-abyss.svg',
    mark: 'assets/brand/logo-mark.svg',
    palette: { bg: '#06040a', panel: '#120a1e', gold: '#f1d27a', cyan: '#7fd1e8', accent: '#e04f6e', fg: '#e2daee' }
  };

  /* ---------- Boot splash ---------- */
  function hideSplash() {
    try {
      const el = document.getElementById('abyss-splash');
      if (!el || el.classList.contains('done')) return;
      el.classList.add('done');
      setTimeout(() => { try { if (el.parentNode) el.parentNode.removeChild(el); } catch (_) {} }, 700);
    } catch (_) {}
  }
  function armSplash() {
    try {
      if (document.readyState === 'complete') setTimeout(hideSplash, 350);
      else window.addEventListener('load', () => setTimeout(hideSplash, 350), { once: true });
      setTimeout(hideSplash, 3200);
    } catch (_) {}
  }

  /* ---------- StudioAudit: validation only, never mutates game data ---------- */
  function audit() {
    const errors = [];
    const warnings = [];
    const stats = {};
    const has = (name) => { try { return typeof eval(name) !== 'undefined'; } catch (_) { return false; } };
    const arr = (name) => { try { const v = eval(name); return Array.isArray(v) ? v : null; } catch (_) { return null; } };
    const obj = (name) => { try { const v = eval(name); return v && typeof v === 'object' ? v : null; } catch (_) { return null; } };
    const need = (name) => { if (!has(name)) { errors.push('global ausente: ' + name); return false; } return true; };

    // Core collections
    const ITEMS_ = arr('ITEMS'), RELICS_ = arr('RELICS'), SOULS_ = arr('SOULS');
    const ENEMIES_ = arr('ENEMIES'), BOSSES_ = arr('BOSSES'), REGIONS_ = arr('REGIONS');
    if (!ITEMS_ || ITEMS_.length !== 36) errors.push('ITEMS deve ter 36 entradas');
    if (!RELICS_ || RELICS_.length !== 80) errors.push('RELICS deve ter 80 entradas');
    if (!SOULS_ || SOULS_.length !== 13) errors.push('SOULS deve ter 13 entradas');
    if (!ENEMIES_ || ENEMIES_.length !== 60) errors.push('ENEMIES deve ter 60 entradas');
    if (!BOSSES_ || BOSSES_.length !== 24) errors.push('BOSSES deve ter 24 entradas');
    if (!REGIONS_ || REGIONS_.length !== 24) errors.push('REGIONS deve ter 24 entradas');
    stats.items = ITEMS_ ? ITEMS_.length : 0;
    stats.relics = RELICS_ ? RELICS_.length : 0;
    stats.souls = SOULS_ ? SOULS_.length : 0;
    stats.enemies = ENEMIES_ ? ENEMIES_.length : 0;
    stats.bosses = BOSSES_ ? BOSSES_.length : 0;
    stats.regions = REGIONS_ ? REGIONS_.length : 0;

    // Items: name, desc, rarity, unique name
    const RARITY = obj('RARITY_INFO') || {};
    const seenItem = new Set();
    if (ITEMS_) ITEMS_.forEach((it, i) => {
      if (!it) { errors.push('item ' + i + ' vazio'); return; }
      if (!it.name || typeof it.name !== 'string') errors.push('item ' + i + ' sem nome');
      if (!it.desc || typeof it.desc !== 'string') errors.push('item ' + i + ' sem descricao');
      if (it.rarity == null || !(it.rarity in RARITY)) errors.push('item ' + i + ' raridade invalida');
      if (seenItem.has(it.name)) errors.push('nome de item duplicado: ' + it.name);
      seenItem.add(it.name);
    });

    // Relics
    const seenRelic = new Set();
    if (RELICS_) RELICS_.forEach((rl, i) => {
      if (!rl) { errors.push('reliquia ' + i + ' vazia'); return; }
      if (!rl.name || typeof rl.name !== 'string') errors.push('reliquia ' + i + ' sem nome');
      if (!rl.desc || typeof rl.desc !== 'string') errors.push('reliquia ' + i + ' sem descricao');
      if (seenRelic.has(rl.name)) errors.push('nome de reliquia duplicado: ' + rl.name);
      seenRelic.add(rl.name);
    });
    // Same display name across different categories is allowed but reported
    const cross = [...seenItem].filter(n => seenRelic.has(n));
    if (cross.length) warnings.push('nome igual em item e reliquia: ' + cross.join(', '));

    // Visual catalog: every item and relic has a unique catalog entry with valid family/motif/palette
    const CAT = obj('ART_CATALOG') || {};
    const MOTIFS = obj('ART_MOTIFS') || {};
    const FAMILIES = obj('ART_FAMILIES') || {};
    if (Object.keys(FAMILIES).length !== 7) errors.push('ART_FAMILIES deve ter 7 familias');
    const catalogKeys = Object.keys(CAT);
    stats.catalog = catalogKeys.length;
    stats.motifs = Object.keys(MOTIFS).length;
    if (ITEMS_) ITEMS_.forEach((_, i) => {
      const a = CAT['item:' + i];
      if (!a) { errors.push('item ' + i + ' sem entrada no catalogo visual'); return; }
      if (!MOTIFS[a.motif]) errors.push('item ' + i + ' com motivo desconhecido: ' + a.motif);
      if (!FAMILIES[a.family]) errors.push('item ' + i + ' com familia desconhecida: ' + a.family);
      if (!a.lore || !a.lore.length) errors.push('item ' + i + ' sem lore visual');
    });
    if (RELICS_) RELICS_.forEach((_, i) => {
      const a = CAT['relic:' + i];
      if (!a) { errors.push('reliquia ' + i + ' sem entrada no catalogo visual'); return; }
      if (!MOTIFS[a.motif]) errors.push('reliquia ' + i + ' com motivo desconhecido: ' + a.motif);
      if (!FAMILIES[a.family]) errors.push('reliquia ' + i + ' com familia desconhecida: ' + a.family);
      if (!a.lore || !a.lore.length) errors.push('reliquia ' + i + ' sem lore visual');
    });

    // Souls: unique sprite id, drawable animated frame, palette
    if (SOULS_) {
      const seenSprite = new Set();
      SOULS_.forEach((s, i) => {
        if (!s || !s.name) { errors.push('alma ' + i + ' invalida'); return; }
        if (!s.sprite) errors.push('alma ' + i + ' sem sprite');
        else if (seenSprite.has(s.sprite)) errors.push('sprite de alma duplicado: ' + s.sprite);
        else seenSprite.add(s.sprite);
        if (s.arch == null) errors.push('alma ' + i + ' sem arquetipo');
      });
      try {
        if (typeof SoulArt !== 'undefined' && SoulArt.soulFrame) {
          for (let i = 0; i < SOULS_.length; i++) {
            const f = SoulArt.soulFrame(i, 0, false);
            if (!f || f.width !== 22 || f.height !== 22) errors.push('frame de alma invalido: ' + i);
          }
          stats.soulFrames = SOULS_.length;
        }
      } catch (_) { errors.push('falha ao gerar frames de alma'); }
    }

    // Enemies, bosses, regions cross references
    if (ENEMIES_ && BOSSES_ && REGIONS_) {
      ENEMIES_.forEach((e, i) => {
        if (!e || !e.name) errors.push('inimigo ' + i + ' invalido');
        if (e && !e.p && !e.pat && !e.ai && !e.kind && !e.role) warnings.push('inimigo ' + i + ' sem metadados de IA');
      });
      BOSSES_.forEach((b, i) => {
        if (!b || !b.name || !b.title) errors.push('chefe ' + i + ' incompleto');
        if (!b || !Array.isArray(b.p) || b.p.length !== 3 || b.p.some(p => !p || !p.length)) errors.push('chefe ' + i + ' sem 3 fases');
      });
      if (typeof PIX !== 'undefined' && (!Array.isArray(PIX.BOSS_LOOK) || PIX.BOSS_LOOK.length !== 24)) errors.push('PIX.BOSS_LOOK deve ter 24 identidades');
      REGIONS_.forEach((g, i) => {
        if (!g || !g.name) { errors.push('regiao ' + i + ' invalida'); return; }
        if (!Array.isArray(g.enemies) || !g.enemies.length) errors.push('regiao ' + i + ' sem inimigos');
        else g.enemies.forEach(t => { if (!ENEMIES_[t]) errors.push('regiao ' + i + ' referencia inimigo invalido: ' + t); });
        if (!BOSSES_[g.boss]) errors.push('regiao ' + i + ' referencia chefe invalido');
        if (!Array.isArray(g.pal) || g.pal.length < 4) errors.push('regiao ' + i + ' sem paleta');
      });
      stats.enemiesNamed = ENEMIES_.filter(e => e && e.name).length;
    }

    // Engine globals needed by the presentation layer
    ['ART', 'PIX', 'AART', 'AudioEngine', 'Input', 'Renderer', 'UI'].forEach(n => need(n));
    return { ok: errors.length === 0, version: VERSION, errors, warnings, stats };
  }

  /* ---------- PerfMon: bounded frame monitor ---------- */
  const PerfMon = (() => {
    const MAX = 120;
    const samples = new Float32Array(MAX);
    let idx = 0, count = 0, lastTs = 0;
    let enabled = false, acc = 0, frames = 0, lastUi = 0, el = null;
    const api = {
      enabled: false,
      sample(ts) {
        if (!ts || !isFinite(ts)) return;
        if (lastTs && ts > lastTs) {
          const dt = Math.min(1000, ts - lastTs);
          samples[idx] = dt; idx = (idx + 1) % MAX; if (count < MAX) count++;
          if (enabled) { acc += dt; frames++; }
        }
        lastTs = ts;
        if (enabled && ts - lastUi >= 250) { api.paint(ts); lastUi = ts; }
      },
      avgFrameMs() {
        if (!count) return 0;
        let s = 0; for (let i = 0; i < count; i++) s += samples[i];
        return s / count;
      },
      fps() { const ms = api.avgFrameMs(); return ms > 0 ? 1000 / ms : 0; },
      p95() {
        if (!count) return 0;
        const a = Array.from(samples.slice(0, count)).sort((x, y) => x - y);
        return a[Math.min(count - 1, Math.floor(count * 0.95))];
      },
      stats() {
        const out = { fps: Math.round(api.fps() * 10) / 10, avgMs: Math.round(api.avgFrameMs() * 100) / 100, p95Ms: Math.round(api.p95() * 100) / 100, samples: count, enabled };
        try { if (performance && performance.memory) out.heapMB = Math.round(performance.memory.usedJSHeapSize / 1048576 * 10) / 10; } catch (_) {}
        return out;
      },
      paint(ts) {
        if (!enabled) return;
        if (!el) {
          try {
            el = document.getElementById('abyss-perf');
            if (!el) {
              el = document.createElement('div');
              el.id = 'abyss-perf';
              document.body.appendChild(el);
            }
          } catch (_) { el = null; return; }
        }
        const s = api.stats();
        try {
          el.textContent = 'FPS ' + s.fps.toFixed(0) + ' · ' + s.avgMs.toFixed(1) + 'ms · p95 ' + s.p95Ms.toFixed(1) + 'ms' + (s.heapMB != null ? ' · RAM ' + s.heapMB.toFixed(0) + 'MB' : '');
        } catch (_) {}
      },
      setEnabled(v) {
        enabled = Boolean(v); api.enabled = enabled;
        if (enabled) { api.paint(performance.now ? performance.now() : Date.now()); }
        else if (el) { try { el.textContent = ''; } catch (_) {} }
      },
      toggle() { api.setEnabled(!enabled); return enabled; },
      reset() { idx = 0; count = 0; lastTs = 0; acc = 0; frames = 0; }
    };
    return api;
  })();

  /* ---------- Settings integration (append only, existing controls untouched) ---------- */
  (function installSettingsHook() {
    if (typeof UI === 'undefined' || typeof UI.settings !== 'function') return;
    const prevSettings = UI.settings;
    UI.settings = function (returnToPause) {
      prevSettings.call(UI, returnToPause);
      try {
        const m = document.getElementById('m');
        const body = m && m.querySelector('.panel-body');
        if (!body) return;
        const rep = audit();
        const card = document.createElement('div');
        card.className = 'card studio-panel';
        card.innerHTML = '<div class="card-title"><span>Estúdio & Desempenho</span><span class="badge">' + VERSION + '</span></div>'
          + '<div class="cfg-row"><label>Monitor de FPS / frame time</label><button class="btn sm" id="studio-perf-btn" type="button">' + (PerfMon.enabled ? 'Ligado' : 'Desligado') + '</button></div>'
          + '<div class="muted" style="font-size:10.5px">Auditoria de assets: ' + (rep.ok ? 'OK' : rep.errors.length + ' erro(s)') + ' · ' + rep.stats.catalog + ' catálogo(s) visuais · ' + rep.stats.items + ' artefatos · ' + rep.stats.relics + ' relíquias</div>';
        const btn = card.querySelector('#studio-perf-btn');
        if (btn) btn.onclick = () => { PerfMon.toggle(); btn.textContent = PerfMon.enabled ? 'Ligado' : 'Desligado'; };
        body.appendChild(card);
      } catch (_) {}
    };
  })();

  armSplash();
  const report = audit();
  try { window.StudioReport = report; } catch (_) {}

  return { VERSION, BRAND, audit, hideSplash, PerfMon };
})();

try { window.StudioOverhaul = StudioOverhaul; window.PerfMon = StudioOverhaul.PerfMon; } catch (_) {}
