'use strict';
/* ============================================================================
   COMBAT CADENCE — centralised shot interval system
   - one source of truth for the time between player shots
   - slower deliberate baseline, per-soul modifiers, relic modifiers
   - hard min/max limits + soft compression against upgrade stacking
   - every secondary effect is part of the SAME shot (never bypasses cooldown)
   - subtle in-world cooldown / reload indicator
   ============================================================================ */
const CADENCE = {
  version: 2,
  base: 1.05,          // seconds between shots (new slow baseline; was 0.62)
  legacyBase: 0.62,
  min: 0.58,           // fastest allowed interval (hard cap ~1.72 shots/s)
  max: 1.95,           // slowest allowed interval
  softStart: 0.84,     // below this, extra speed is compressed
  damageScale: 1.45,   // each shot hits harder: one shot matters
  reloadBase: 1.5,
  /* interval multiplier per soul (higher = slower) */
  soulCadence: [1.05, 0.94, 1.10, 1.00, 1.00, 0.93, 1.00, 0.90, 1.03, 1.06, 0.95, 1.00, 1.10],
  /* per-shot impact multiplier per soul (compensates slower souls) */
  soulImpact:  [1.00, 0.94, 1.14, 1.00, 1.00, 0.95, 1.00, 0.90, 1.04, 1.07, 0.97, 1.00, 1.16],
  soulNotes: [
    'Sem talento de cadência: disparo firme e lento.',
    'Disparo ágil e leve; cada tiro pesa um pouco menos.',
    'Disparo pesado de forja; intervalo maior, impacto bem maior.',
    'Cadência estável; a agonia acelera os tiros (até -25%).',
    'Cadência estável; o cálice não muda o ritmo.',
    'O coro acelera o compasso; o 4º disparo ressoa.',
    'Ritmo de runa: sem pressa, sem bônus.',
    'O tempo obedece: cadência mais rápida do Abismo.',
    'Pressão abissal: tiro levemente mais lento e denso.',
    'Luto contido: cadência mais lenta, tiro mais pesado.',
    'Exílio leve: cadência um pouco mais rápida.',
    'Fios firmes: cadência neutra.',
    'Decreto real: cadência mais lenta, disparo devastador.'
  ],
  clamp(v) {
    if (!Number.isFinite(v)) return this.base;
    return Math.min(this.max, Math.max(this.min, v));
  },
  /* Soft compression: below softStart, approaching min has diminishing effect. */
  compress(v) {
    const { softStart, min, max } = this;
    let x = v;
    if (x < softStart) {
      const span = softStart - min;
      const over = softStart - x;
      x = softStart - span * (1 - Math.exp(-over / span));
    }
    if (x > max) {
      const over = x - max;
      x = max + over * 0.05;
    }
    return this.clamp(x);
  },
  soulId(p) { return p && p.soulId != null ? Math.max(0, Math.min(12, p.soulId | 0)) : 0; },
  /* Runtime cadence modifiers that are not baked into P.ra. */
  runtimeMul(p) {
    let m = 1;
    const sid = this.soulId(p);
    if (p._relicDesespero && p.hp / Math.max(1, p.mh) < 0.2) m *= 0.74;
    if (p._artCadMul) m *= p._artCadMul;
    if (p._soulCadMul) m *= p._soulCadMul;
    return m;
  },
  modifiers(p) {
    const sid = this.soulId(p);
    return {
      base: this.base,
      raw: p ? p.ra : this.base,
      soulMul: this.soulCadence[sid],
      runtimeMul: p ? this.runtimeMul(p) : 1,
      impact: this.damageScale * this.soulImpact[sid],
      min: this.min, max: this.max
    };
  },
  /* Final interval from the pre-cadence raw value (seconds). */
  apply(raw, p) {
    const sid = this.soulId(p);
    const v = raw * this.soulCadence[sid] * this.runtimeMul(p);
    return this.compress(v);
  },
  interval(p) {
    if (!p) return this.base;
    return this.compress((p.ra || this.base) * this.soulCadence[this.soulId(p)] * this.runtimeMul(p));
  },
  perSecond(p) { return 1 / this.interval(p); },
  describe(p) { return Object.assign({ interval: this.interval(p), perSecond: this.perSecond(p) }, this.modifiers(p)); },
  /* Scale pre-overhaul saved intervals (0.62 base) into the new scale once. */
  prepare(p) {
    if (!p || typeof p.ra !== 'number') return p;
    if (p.cadV === this.version) return p;
    if (p.ra < 0.8) p.ra = Math.min(2, p.ra * (this.base / this.legacyBase));
    p.cadV = this.version;
    return p;
  }
};

/* ---------- Player creation / resume migration ---------- */
(function installCadenceLifecycle() {
  const prevCreate = createFreshPlayer;
  createFreshPlayer = function (soulId) {
    const p = prevCreate(soulId);
    if (p) p.cadV = CADENCE.version;
    return p;
  };
  const prevResume = (typeof resumeSavedRun === 'function') ? resumeSavedRun : null;
  if (prevResume) {
    resumeSavedRun = function () {
      prevResume();
      if (P && P.cadV !== CADENCE.version) CADENCE.prepare(P);
    };
  }
})();

/* ---------- Single source of truth for the shot interval ---------- */
(function installFireRate() {
  const prevRate = calcFireRate;
  calcFireRate = function () {
    const raw = prevRate();
    if (!run || !P) return CADENCE.compress(raw * CADENCE.soulCadence[CADENCE.soulId(P)] || CADENCE.base);
    return CADENCE.apply(raw, P);
  };
})();

/* ---------- Per-shot impact compensation ---------- */
(function installImpact() {
  const prevDmg = calcPlayerDamage;
  calcPlayerDamage = function () {
    const base = prevDmg();
    if (!P) return base;
    const sid = CADENCE.soulId(P);
    return base * CADENCE.damageScale * CADENCE.soulImpact[sid];
  };
})();

/* ---------- Shot gate: free shots, echo ability, no secondary bypass ---------- */
(function installShotGate() {
  const prevFire = firePlayer;
  firePlayer = function (dx, dy) {
    if (!run || !P) return prevFire(dx, dy);
    const shotNo = (P.shots || 0) + 1;
    /* Relic 51 — Eco do Tiro: every 5th shot does not spend ammo. */
    if (P._relicEcoTiro && shotNo % 5 === 0) {
      P._cadFree = 1;
      try { addFloat(P.x, P.y - 14, 'TIRO LIVRE', '#7fd1e8', -22, 0.55); } catch (_) {}
    }
    /* Relic 71 — Eco do Abismo: next shot after an active is doubled in the SAME volley. */
    if (P._echoNext) { P._echoNext = 0; P._cadExtra = 1; }
    let res;
    try { res = prevFire(dx, dy); } finally {
      if (P) P._cadExtra = 0;
    }
    if (P && P.shots > (shotNo - 1)) {
      P._lastShotTm = tm;
      P._shotFxT = 0.16;
    }
    return res;
  };
})();

(function installEchoActive() {
  const prevAct = triggerActive;
  triggerActive = function () {
    if (!run || !P) return prevAct();
    const before = P.ch;
    const res = prevAct();
    if (P && P.ch !== before && P._relicEcoAbismo) P._echoNext = 1;
    return res;
  };
})();

/* ---------- Subtle cooldown & reload indicator around the player ---------- */
(function installCooldownHUD() {
  if (typeof Renderer === 'undefined' || !Renderer.drawGameScene) return;
  const prevDraw = Renderer.drawGameScene;
  Renderer.drawGameScene = function () {
    prevDraw();
    if (typeof run === 'undefined' || !run || typeof P === 'undefined' || !P || pz) return;
    const g = (typeof X !== 'undefined') ? X : null;
    if (!g) return;
    try {
      if (P._shotFxT > 0) P._shotFxT = Math.max(0, P._shotFxT - 1 / 60);
      const interval = calcFireRate();
      const cd = Math.max(0, P.cd || 0);
      const ready = cd <= 0.0001;
      const sx = Math.round(P.x + (W / 2 - camX));
      const sy = Math.round(P.y + (H / 2 - camY));
      g.save();
      /* cooldown arc above/below player: fills clockwise as the shot recharges */
      const frac = ready ? 1 : Math.max(0, Math.min(1, 1 - cd / Math.max(0.01, interval)));
      const a0 = Math.PI / 2;
      g.globalAlpha = ready ? 0.30 : 0.62;
      g.strokeStyle = ready ? '#c9c1d9' : (P.col || '#e8e0f0');
      g.lineWidth = 2;
      g.beginPath();
      g.arc(sx, sy + 1, 11, a0, a0 + Math.PI * 2 * frac);
      g.stroke();
      if (!ready) {
        /* faint tick marks at the ends for readability */
        g.globalAlpha = 0.22;
        g.strokeStyle = '#ffffff';
        g.beginPath();
        g.arc(sx, sy + 1, 12.5, a0, a0 + Math.PI * 2);
        g.stroke();
      }
      /* reload bar while reloading */
      if (P.reloadT > 0 && P.reloadDur > 0) {
        const rf = Math.max(0, Math.min(1, 1 - P.reloadT / P.reloadDur));
        g.globalAlpha = 0.8;
        g.fillStyle = 'rgba(10,6,18,0.75)';
        g.fillRect(sx - 12, sy - 18, 24, 3);
        g.fillStyle = '#f1c40f';
        g.fillRect(sx - 12, sy - 18, Math.round(24 * rf), 3);
      }
      g.restore();
    } catch (_) {}
  };
})();

/* ---------- Relic id 61 also has a visible cadence tag ---------- */
window.CADENCE = CADENCE;
window.Cadence = CADENCE;
