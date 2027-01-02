
    // =====================================================
    // 13b. CINEMATIC SPECIALS
    //   every cleared tile breaks into shards; the five specials play short scenes:
    //   probe (row/column, bends once like a gravity assist), satellite (2x2, orbits its target),
    //   meteor (T/L, falls in from off the board), supernova (5 in a row), black hole.
    //   Scenes are timed so tiles break exactly when the effect reaches them (cineDelay).
    // =====================================================
    let shards = [], cine = [], decals = [];
    let lastSwipe = null;              // {dr, dc} of the player's last swap: aims a probe along its axis
    let probePreview = null;           // path shown while a finger rests on a probe
    let fastFwd = false;               // while a finger rests on the screen during a scene (holdFF)
    const cineDelay = new Map();       // tile key -> ms after the move starts when it breaks
    let cineHold = 0;                  // the clearing beat must last at least this long (ms)
    const SHARD_MAX = 260;
    const cam = { x: 0, y: 0, z: 1 };

    // how long scenes run: the first time each kind plays it gets the full scene, afterwards a little shorter,
    // and the "short effects" setting cuts them to the core
    let fxChain = false;               // a special set off later in a chain plays a shorter scene
    const fxPending = new Set();       // kinds seen during this move: marked "seen" once the move is over,
                                       // so every part of a combination plays at the same length
    function fxK(kind) {
      if (save.fxShort) return 0.55;
      const seen = (save.fxSeen && save.fxSeen[kind]) || 0;
      return (seen ? 0.85 : 1.15) * (fxChain ? 0.7 : 1);
    }
    function fxSeenMark(kind) { fxPending.add(kind); }
    function fxSeenFlush() { if (!fxPending.size) return; if (!save.fxSeen) save.fxSeen = {}; for (const k of fxPending) save.fxSeen[k] = (save.fxSeen[k] || 0) + 1; fxPending.clear(); }
    function setFast(on, x = 2) { vnow(); vRate = leaving === 2 ? 20 : on ? x : 1; fastFwd = !!on && !leaving; $("game-screen").classList.toggle("ff", fastFwd); }
    // the goals are met and the player tapped twice: the puzzle fades out slowly at its normal speed, and what was left of the scene
    // is then worked out unseen and unheard, so the points are the same as when it is watched to the end
    let leaving = 0, leaveDone = null;   // 1 fading, 2 gone
    function leavePuzzle() {
      if (leaving) return; leaving = 1; setFast(false); $("game-screen").classList.add("leaving");
      leaveDone = new Promise(r => setTimeout(() => { if (leaving) { leaving = 2; setFast(true); } r(); }, 1100));
    }
    function leaveOff(show) { leaving = 0; leaveDone = null; setFast(false); if (show) $("game-screen").classList.remove("leaving"); }
    const fxTimers = [];               // like setTimeout, but on the game clock (so fast-forward speeds them up too)
    const fxAt = (ms, fn) => fxTimers.push({ at: vnow() + ms, fn });
    let lastIgnite = 0;
    const fxMs = (ms, kind) => dur(ms * fxK(kind));
    function setDelay(key, ms) { const o = cineDelay.get(key); if (o == null || ms < o) cineDelay.set(key, ms); cineHold = Math.max(cineHold, ms + 240); }

    // ---------- shards ----------
    const gemSprites = {}; pcThen.push(() => { for (const k in gemSprites) delete gemSprites[k]; });
    function gemSprite(id) {
      const cell = metrics.cell, dpr = Math.min(devicePixelRatio || 1, 2), key = id + ":" + Math.round(cell * dpr);
      if (gemSprites[key]) return gemSprites[key];
      const s = Math.ceil(cell * dpr), cv = document.createElement("canvas"); cv.width = cv.height = s;
      const g = cv.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, cell / 2 * dpr, cell / 2 * dpr);
      drawGem(g, id, cell * 0.36);
      return (gemSprites[key] = cv);
    }
    // break a tile into four or five shards that fly away from (ox, oy) and tumble down
    function spawnShards(t, r, c, ox, oy, power = 1) {
      if (!t || shards.length > SHARD_MAX) return;
      const gem = t.kind === "gem" && !t.special && GEMS[t.gemId];
      const color = gem ? gem.color : t.special ? "#F0D394" : t.kind === "rock" ? ROCK_COL[Math.min(4, t.hp)] : "#D9DEEA";
      const n = 4 + (Math.random() < 0.5 ? 1 : 0), R = 0.36, jx = (Math.random() - 0.5) * 0.12, jy = (Math.random() - 0.5) * 0.12;
      const corners = []; for (let i = 0; i < n; i++) { const a = (i / n) * TAU + Math.random() * 0.5; corners.push([Math.cos(a) * R * 1.25, Math.sin(a) * R * 1.25]); }
      let dx = c - ox, dy = r - oy; const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl;
      for (let i = 0; i < n; i++) {
        const a = corners[i], b = corners[(i + 1) % n], mx = (a[0] + b[0] + jx) / 3, my = (a[1] + b[1] + jy) / 3;
        const sp = (1.6 + Math.random() * 2.2) * power;
        shards.push({ x: c + 0.5 + mx, y: r + 0.5 + my, poly: [[jx - mx, jy - my], [a[0] - mx, a[1] - my], [b[0] - mx, b[1] - my]],
          vx: (dx * 0.8 + mx * 3) * sp, vy: (dy * 0.8 + my * 3) * sp - 1.6 * power, rot: 0, vr: (Math.random() - 0.5) * 12, life: 1,
          sprite: gem ? gemSprite(t.gemId) : null, color, ox: -mx, oy: -my });
      }
    }

    // ---------- small helpers ----------
    function goalValue(r, c) {
      if (!inBoard(r, c) || !cfg) return 0;
      const t = grid[r][c]; let v = 0;
      if (ice[r][c]) v += 2; if (fog[r] && fog[r][c]) v += 2;
      if (t && (t.kind === "rock" || t.kind === "cloud" || t.locked)) v += 2;
      if (t && t.kind === "gem" && !t.special && cfg.goals.some(g => g.type === "gem" && g.gemId === t.gemId && goalCurrent(g) < g.target)) v += 1;
      return v;
    }
    const boardPx = (x, y) => [metrics.pad + x * metrics.cell, metrics.pad + y * metrics.cell];

    // ---------- probe: row / column ----------
    // flies from its cell to the edge (exhaust burns the cells behind), then swings 90 degrees for up to 3 cells
    function probePath(r, c, axis, bend = true) {
      const [ar, ac] = axis === "row" ? [0, 1] : [1, 0];
      // cells along one direction that are really on the board (holes in shaped boards are skipped)
      const line = (s) => { const out = []; for (let i = 1; i < GRID; i++) { const rr = r + ar * s * i, cc = c + ac * s * i; if (rr < 0 || rr >= GRID || cc < 0 || cc >= GRID) break; if (inBoard(rr, cc)) out.push([rr, cc]); } return out; };
      let sgn = 0;
      // aimed by the swap: it flies the way the probe itself was pushed
      if (lastSwipe) {
        const { a, b } = lastSwipe, dr = b.r - a.r, dc = b.c - a.c;
        const d = r === b.r && c === b.c ? 1 : r === a.r && c === a.c ? -1 : 0;
        if (d && (axis === "row" ? dc : dr)) sgn = (axis === "row" ? dc : dr) * d;
      }
      if (!sgn) {
        let fw = 0, bw = 0;
        for (const [rr, cc] of line(1)) fw += goalValue(rr, cc); for (const [rr, cc] of line(-1)) bw += goalValue(rr, cc);
        sgn = fw >= bw ? 1 : -1;
      }
      if (!line(sgn).length && line(-sgn).length) sgn = -sgn;   // at the edge, facing out: launch the other way
      const ahead = line(sgn), behind = line(-sgn);
      const end = ahead.length ? ahead[ahead.length - 1] : [r, c];
      let turn = [];
      if (bend) {
        const [pr, pc] = [ac, ar];   // perpendicular
        const arm = (s) => { const out = []; for (let j = 1; j < GRID && out.length < 3; j++) { const rr = end[0] + pr * s * j, cc = end[1] + pc * s * j; if (rr < 0 || rr >= GRID || cc < 0 || cc >= GRID) break; if (inBoard(rr, cc)) out.push([rr, cc]); } return out; };
        const A = arm(1), B = arm(-1), val = (l) => l.reduce((s, [rr, cc]) => s + goalValue(rr, cc), 0) + l.length * 0.01;
        turn = val(A) >= val(B) ? A : B;
      }
      return { r, c, axis, sgn, ahead, behind, turn, cells: [[r, c], ...ahead, ...behind, ...turn] };
    }
    function startProbe(p, kind = "probe") {
      const k = fxK(kind), ign = dur(130 * k), step = dur(52 * k), slow = save.fxShort ? 0 : dur(190 * k), tstep = dur(78 * k);
      const times = [];
      setDelay(K(p.r, p.c), 0);
      p.ahead.forEach(([rr, cc], i) => { const t = ign + (i + 1) * step; times.push([cc + 0.5, rr + 0.5, t]); setDelay(K(rr, cc), t); });
      const tEnd = ign + p.ahead.length * step;
      p.behind.forEach(([rr, cc], i) => setDelay(K(rr, cc), ign * 0.5 + (i + 1) * dur(30 * k)));
      p.turn.forEach(([rr, cc], i) => { const t = tEnd + slow + (i + 1) * tstep; times.push([cc + 0.5, rr + 0.5, t]); setDelay(K(rr, cc), t); });
      const D = (times.length ? times[times.length - 1][2] : ign) + dur(220 * k);
      const pts = [[p.c + 0.5, p.r + 0.5, 0], [p.c + 0.5, p.r + 0.5, ign], ...times];
      // the probe leaves the board past the last cell
      const last = pts[pts.length - 1], prev = pts[pts.length - 2] || last, ex = last[0] + (last[0] - prev[0]) * 1.6, ey = last[1] + (last[1] - prev[1]) * 1.6;
      pts.push([ex, ey, last[2] + dur(160 * k)]);
      const bendAt = p.turn.length && p.ahead.length ? { x: p.ahead[p.ahead.length - 1][1] + 0.5, y: p.ahead[p.ahead.length - 1][0] + 0.5, t0: tEnd, t1: tEnd + slow } : null;
      cine.push({ kind: "probe", t0: vnow(), D, pts, bendAt, axis: p.axis, sgn: p.sgn, ox: p.c + 0.5, oy: p.r + 0.5, behindN: p.behind.length });
      if (bendAt) fxAt(bendAt.t0, () => { sfx.plane(); haptic(18); });
      if (performance.now() - lastIgnite > 140) { lastIgnite = performance.now(); sfx.ignite(); }
      fxSeenMark(kind);
    }
    function probeAt(e, ms) {
      const P = e.pts;
      if (ms <= P[0][2]) return [P[0][0], P[0][1], 0];
      for (let i = 1; i < P.length; i++) {
        if (ms <= P[i][2]) {
          const a = P[i - 1], b = P[i], k = (ms - a[2]) / Math.max(1, b[2] - a[2]);
          return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, Math.atan2(b[1] - a[1], b[0] - a[0]), i];
        }
      }
      const a = P[P.length - 2], b = P[P.length - 1]; return [b[0], b[1], Math.atan2(b[1] - a[1], b[0] - a[0]), P.length];
    }
    function drawProbeCraft(ctx, x, y, ang, s, now) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
      // engine flame
      const fl = 0.75 + 0.25 * Math.sin(now * 0.05);
      const fg = ctx.createLinearGradient(-s * 2.6, 0, -s * 0.5, 0); fg.addColorStop(0, "rgba(127,212,216,0)"); fg.addColorStop(1, "rgba(220,250,255,0.95)");
      ctx.fillStyle = fg; ctx.beginPath(); ctx.moveTo(-s * 0.5, -s * 0.28); ctx.lineTo(-s * 2.6 * fl, 0); ctx.lineTo(-s * 0.5, s * 0.28); ctx.closePath(); ctx.fill();
      // body, boom and dish
      ctx.fillStyle = "#E8E2D0"; ctx.strokeStyle = "#5A4A2A"; ctx.lineWidth = Math.max(1, s * 0.08);
      ctx.beginPath(); ctx.roundRect(-s * 0.55, -s * 0.32, s * 0.9, s * 0.64, s * 0.12); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#D9B26A"; ctx.lineWidth = Math.max(1, s * 0.09);
      ctx.beginPath(); ctx.moveTo(-s * 0.2, -s * 0.32); ctx.lineTo(-s * 0.6, -s * 1.05); ctx.moveTo(-s * 0.2, s * 0.32); ctx.lineTo(-s * 0.7, s * 0.9); ctx.stroke();
      ctx.fillStyle = "#F6F1E4"; ctx.beginPath(); ctx.ellipse(s * 0.55, 0, s * 0.28, s * 0.82, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = "#8A7A58"; ctx.lineWidth = Math.max(1, s * 0.06); ctx.stroke();
      ctx.fillStyle = "#5A4A2A"; ctx.beginPath(); ctx.arc(s * 0.6, 0, s * 0.09, 0, TAU); ctx.fill();
      ctx.restore();
    }

    // ---------- satellite: 2x2 ----------
    function drawSatellite(ctx, x, y, ang, s, now) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(ang * 0.25 + Math.sin(now * 0.004) * 0.15);
      ctx.fillStyle = "#2B4C8C"; ctx.strokeStyle = "#BFD6FF"; ctx.lineWidth = Math.max(1, s * 0.06);
      for (const sx of [-1, 1]) {
        ctx.beginPath(); ctx.rect(sx > 0 ? s * 0.42 : -s * 1.62, -s * 0.36, s * 1.2, s * 0.72); ctx.fill(); ctx.stroke();
        ctx.beginPath(); for (let i = 1; i < 4; i++) { const xx = (sx > 0 ? s * 0.42 : -s * 1.62) + i * s * 0.3; ctx.moveTo(xx, -s * 0.36); ctx.lineTo(xx, s * 0.36); } ctx.stroke();
      }
      ctx.strokeStyle = "#D9B26A"; ctx.beginPath(); ctx.moveTo(-s * 0.42, 0); ctx.lineTo(s * 0.42, 0); ctx.stroke();
      const bg = ctx.createLinearGradient(0, -s * 0.45, 0, s * 0.45); bg.addColorStop(0, "#FFE8A8"); bg.addColorStop(1, "#B8862E");
      ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(-s * 0.4, -s * 0.45, s * 0.8, s * 0.9, s * 0.12); ctx.fill();
      ctx.fillStyle = "#F6F1E4"; ctx.beginPath(); ctx.arc(0, -s * 0.62, s * 0.2, 0, TAU); ctx.fill();
      ctx.restore();
    }

    // ---------- meteor: T / L ----------
    function startMeteor(r, c, kind = "meteor", delay = 0, big = 1, from = null) {
      const k = fxK(kind), T = delay + dur(320 * k);
      for (let rr = r - 1; rr <= r + 1; rr++) for (let cc = c - 1; cc <= c + 1; cc++) if (inBoard(rr, cc)) setDelay(K(rr, cc), T + Math.hypot(rr - r, cc - c) * dur(28));
      const side = c < GRID / 2 ? 1 : -1;
      cine.push({ kind: "meteor", t0: vnow(), D: T + dur(700 * k), T, delay, x: c + 0.5, y: r + 0.5, fx: from ? from[0] : c + 0.5 + side * 3.2, fy: from ? from[1] : r + 0.5 - 5.5, big, seed: Math.random() * 99 });
      fxAt(T, () => {
        sfx.impact(); haptic(60, 2); shakeT = Math.max(shakeT, 0.38 * big); flashT = Math.max(flashT, 0.85);
        decals.push({ x: c + 0.5, y: r + 0.5, life: 1, big, seed: Math.random() * 99 });
        // the shock wave nudges the ring of tiles outside the crater
        for (let rr = r - 2; rr <= r + 2; rr++) for (let cc = c - 2; cc <= c + 2; cc++) {
          if (Math.max(Math.abs(rr - r), Math.abs(cc - c)) !== 2 || !inBoard(rr, cc)) continue;
          const t = grid[rr][cc]; if (!t) continue;
          const dx = cc - c, dy = rr - r, d = Math.hypot(dx, dy); t.kx = dx / d * 0.2; t.ky = dy / d * 0.2; t.kt = 1;
        }
        for (let i = 0; i < 16; i++) { const a = Math.random() * TAU, sp = 0.05 + Math.random() * 0.12; particles.push({ x: c + 0.5, y: r + 0.5, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, size: 2 + Math.random() * 3, color: i % 3 ? "#FFB45A" : "#FFF1C8", life: 1 }); }
      });
      if (!delay) { sfx.whoosh(); fxSeenMark(kind); }
    }

    // ---------- supernova: 5 in a row ----------
    function startNova(r, c, keys, kind = "nova", scale = 1) {
      const k = fxK(kind), T = dur(430 * k), v = dur(72 * k);
      let far = 0;
      for (const key of keys) { const [rr, cc] = parseK(key); const d = Math.hypot(rr - r, cc - c); far = Math.max(far, d); setDelay(key, T + d * v); }
      cine.push({ kind: "nova", t0: vnow(), D: T + far * v + dur(520 * k), T, v, x: c + 0.5, y: r + 0.5, scale });
      sfx.nova(); fxAt(T, () => { sfx.boom(); haptic(55, 2); flashT = Math.max(flashT, 0.65); shakeT = Math.max(shakeT, 0.25); });
      fxSeenMark(kind);
    }

    // ---------- black hole ----------
    function startHole(r, c, rad, kind = "hole", twin = false) {
      const k = fxK(kind), D = dur((twin ? 900 : 560) * k);
      cineHold = Math.max(cineHold, D);
      cine.push({ kind: "hole", t0: vnow(), D, x: c + 0.5, y: r + 0.5, rad, twin });
      fxAt(D * 0.86, () => { flashT = Math.max(flashT, twin ? 1 : 0.7); haptic(70, 3); });
      fxSeenMark(kind);
    }

    // ---------- per-frame update and drawing ----------
    function fxUpdate(dt) {
      for (let i = shards.length - 1; i >= 0; i--) {
        const s = shards[i]; s.vy += 14 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= 0.985; s.rot += s.vr * dt; s.life -= dt * 1.35;
        if (s.life <= 0) shards.splice(i, 1);
      }
      for (let i = decals.length - 1; i >= 0; i--) { decals[i].life -= dt * 0.6; if (decals[i].life <= 0) decals.splice(i, 1); }
      const now = vnow();
      for (let i = cine.length - 1; i >= 0; i--) if (now - cine[i].t0 > cine[i].D) cine.splice(i, 1);
      for (let i = fxTimers.length - 1; i >= 0; i--) if (now >= fxTimers[i].at) { const f = fxTimers[i].fn; fxTimers.splice(i, 1); f(); }
      for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) { const t = grid[r] && grid[r][c]; if (t && t.kt > 0) t.kt = Math.max(0, t.kt - dt * 3.2); }
      // camera: a gentle push-in on a probe's swing and on a supernova's flash, never while short effects are on
      let tz = 1, tx = cam.x, ty = cam.y;
      if (!save.fxShort) for (const e of cine) {
        const ms = now - e.t0;
        if (e.kind === "probe" && e.bendAt && ms > e.bendAt.t0 - dur(80) && ms < e.bendAt.t1 + dur(120)) { tz = 1.07; tx = e.bendAt.x; ty = e.bendAt.y; }
        if (e.kind === "nova" && ms > e.T - dur(120) && ms < e.T + dur(160)) { tz = 1.05; tx = e.x; ty = e.y; }
      }
      const a = Math.min(1, dt * 9); cam.z += (tz - cam.z) * a; cam.x += (tx - cam.x) * a; cam.y += (ty - cam.y) * a;
    }
    function fxCamera(ctx) {
      if (Math.abs(cam.z - 1) < 0.002) return;
      const [px, py] = boardPx(cam.x, cam.y);
      ctx.translate(px, py); ctx.scale(cam.z, cam.z); ctx.translate(-px, -py);
    }
    function fxDrawUnder(ctx, now) {
      const cell = metrics.cell;
      for (const d of decals) {
        const [x, y] = boardPx(d.x, d.y), R = cell * 1.45 * d.big;
        ctx.save(); ctx.globalAlpha = Math.min(1, d.life * 1.4) * 0.75;
        const g = ctx.createRadialGradient(x, y, R * 0.1, x, y, R);
        g.addColorStop(0, "rgba(255,150,60,0.55)"); g.addColorStop(0.35, "rgba(70,40,24,0.6)"); g.addColorStop(1, "rgba(20,14,12,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.fill(); ctx.restore();
      }
    }
    function fxDrawOver(ctx, now) {
      const cell = metrics.cell, size = metrics.size;
      if (probePreview) {
        ctx.save(); ctx.setLineDash([4, 5]); ctx.lineDashOffset = -now * 0.03; ctx.strokeStyle = "rgba(127,212,216,0.9)"; ctx.lineWidth = 2.5; ctx.lineCap = "round";
        const P = probePreview; ctx.beginPath();
        const [sx, sy] = boardPx(P.c + 0.5, P.r + 0.5); ctx.moveTo(sx, sy);
        for (const [rr, cc] of [...P.ahead, ...P.turn]) { const [x, y] = boardPx(cc + 0.5, rr + 0.5); ctx.lineTo(x, y); }
        ctx.stroke(); ctx.setLineDash([]); ctx.restore();
      }
      for (const e of cine) {
        const ms = vnow() - e.t0, life = 1 - ms / e.D;
        if (e.kind === "probe") {
          const [x, y, ang, seg] = probeAt(e, ms), [px, py] = boardPx(x, y);
          // trail through every point already passed
          ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";
          ctx.beginPath(); const [ox, oy] = boardPx(e.pts[0][0], e.pts[0][1]); ctx.moveTo(ox, oy);
          for (let i = 1; i < (seg || 1); i++) { const [qx, qy] = boardPx(e.pts[i][0], e.pts[i][1]); ctx.lineTo(qx, qy); }
          ctx.lineTo(px, py);
          ctx.globalAlpha = Math.max(0, Math.min(1, life * 2.2)); ctx.strokeStyle = "rgba(127,212,216,0.45)"; ctx.lineWidth = cell * 0.42; ctx.stroke();
          ctx.strokeStyle = "rgba(235,252,255,0.95)"; ctx.lineWidth = cell * 0.1; ctx.stroke();
          // exhaust blast on the far side at ignition
          if (ms < e.pts[1][2] + dur(260) && e.behindN) {
            const k2 = Math.min(1, ms / (e.pts[1][2] + dur(260))), len = e.behindN * cell * Math.min(1, k2 * 1.6);
            const bx = e.axis === "row" ? -e.sgn : 0, by = e.axis === "row" ? 0 : -e.sgn;
            const g = ctx.createLinearGradient(ox, oy, ox + bx * len, oy + by * len); g.addColorStop(0, "rgba(255,240,200,0.9)"); g.addColorStop(1, "rgba(255,150,70,0)");
            ctx.globalAlpha = 1 - k2; ctx.strokeStyle = g; ctx.lineWidth = cell * 0.55 * (1 - k2 * 0.5); ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + bx * len, oy + by * len); ctx.stroke();
          }
          ctx.restore();
          if (ms < e.pts[e.pts.length - 1][2]) {
            ctx.save(); ctx.shadowColor = "#BFF4F7"; ctx.shadowBlur = 16; drawProbeCraft(ctx, px, py, ang || 0, cell * 0.3, now); ctx.restore();
          }
          if (ms < e.pts[1][2]) { // ignition glow
            ctx.save(); const g = ctx.createRadialGradient(ox, oy, 0, ox, oy, cell * 0.9); g.addColorStop(0, "rgba(255,250,230,0.95)"); g.addColorStop(1, "rgba(127,212,216,0)");
            ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ox, oy, cell * 0.9, 0, TAU); ctx.fill(); ctx.restore();
          }
        } else if (e.kind === "meteor") {
          const tl = ms - e.delay, T = e.T - e.delay;
          if (tl > 0 && tl < T) {
            const k = tl / T, e2 = k * k, x = e.fx + (e.x - e.fx) * e2, y = e.fy + (e.y - e.fy) * e2, [px, py] = boardPx(x, y);
            const [tx2, ty2] = boardPx(e.fx + (e.x - e.fx) * Math.max(0, e2 - 0.35), e.fy + (e.y - e.fy) * Math.max(0, e2 - 0.35));
            ctx.save();
            const g = ctx.createLinearGradient(tx2, ty2, px, py); g.addColorStop(0, "rgba(255,120,40,0)"); g.addColorStop(0.7, "rgba(255,170,80,0.75)"); g.addColorStop(1, "rgba(255,245,215,0.95)");
            ctx.strokeStyle = g; ctx.lineCap = "round"; ctx.lineWidth = cell * 0.5 * e.big; ctx.beginPath(); ctx.moveTo(tx2, ty2); ctx.lineTo(px, py); ctx.stroke();
            ctx.shadowColor = "#FFB45A"; ctx.shadowBlur = 20; ctx.fillStyle = "#6B5444"; ctx.beginPath(); ctx.arc(px, py, cell * 0.27 * e.big, 0, TAU); ctx.fill();
            ctx.shadowBlur = 0; ctx.fillStyle = "rgba(255,220,160,0.9)"; ctx.beginPath(); ctx.arc(px - cell * 0.05, py + cell * 0.05, cell * 0.12 * e.big, 0, TAU); ctx.fill();
            ctx.restore();
          } else if (tl >= T) {
            const k = Math.min(1, (tl - T) / (e.D - e.T)), [px, py] = boardPx(e.x, e.y);
            ctx.save(); ctx.globalAlpha = 1 - k; ctx.strokeStyle = "rgba(255,226,170,0.95)"; ctx.lineWidth = cell * 0.22 * (1 - k);
            ctx.beginPath(); ctx.arc(px, py, cell * (0.6 + k * 2.6) * e.big, 0, TAU); ctx.stroke();
            ctx.fillStyle = `rgba(255,245,220,${(0.8 * (1 - k) * (1 - k)).toFixed(3)})`; ctx.beginPath(); ctx.arc(px, py, cell * (0.5 + k * 1.2) * e.big, 0, TAU); ctx.fill();
            ctx.restore();
          }
        } else if (e.kind === "nova") {
          const [px, py] = boardPx(e.x, e.y);
          ctx.save();
          if (ms < e.T) {
            // the star swells while the board around it dims, then shrinks for an instant
            const k = ms / e.T, sw = k < 0.82 ? 1 + k * 1.6 : 2.3 * (1 - (k - 0.82) / 0.18 * 0.85);
            ctx.fillStyle = `rgba(3,5,16,${(0.45 * k).toFixed(3)})`; ctx.fillRect(0, 0, size, size);
            const R = cell * 0.42 * sw * e.scale, g = ctx.createRadialGradient(px, py, 0, px, py, R * 1.8);
            g.addColorStop(0, "#FFFFFF"); g.addColorStop(0.3, "#FFE8A8"); g.addColorStop(0.6, "rgba(255,150,90,0.6)"); g.addColorStop(1, "rgba(255,120,80,0)");
            ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, R * 1.8, 0, TAU); ctx.fill();
          } else {
            const rr = (ms - e.T) / e.v, k = Math.min(1, (ms - e.T) / (e.D - e.T));
            ctx.globalAlpha = 1 - k;
            ctx.strokeStyle = "rgba(255,236,190,0.95)"; ctx.lineWidth = cell * 0.3 * (1 - k * 0.7);
            ctx.beginPath(); ctx.arc(px, py, rr * cell, 0, TAU); ctx.stroke();
            ctx.strokeStyle = "rgba(168,139,232,0.6)"; ctx.lineWidth = cell * 0.12; ctx.beginPath(); ctx.arc(px, py, Math.max(0, rr - 0.6) * cell, 0, TAU); ctx.stroke();
            const g = ctx.createRadialGradient(px, py, 0, px, py, cell * 1.4); g.addColorStop(0, "rgba(255,255,255,0.9)"); g.addColorStop(1, "rgba(255,200,150,0)");
            ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, cell * 1.4 * (1 - k * 0.5), 0, TAU); ctx.fill();
          }
          ctx.restore();
        } else if (e.kind !== "hole") pairDraw(ctx, e, ms, now);
        else {
          const [px, py] = boardPx(e.x, e.y), k = Math.min(1, ms / e.D), grow = Math.max(0, k < 0.8 ? Math.min(1, k * 3) : 1 - (k - 0.8) / 0.2);
          const R = cell * (0.55 + e.rad * 0.32) * grow;
          ctx.save(); ctx.translate(px, py);
          // lensing ring and a turning accretion disk
          ctx.globalAlpha = 0.6 * grow; ctx.strokeStyle = "rgba(255,226,170,0.7)"; ctx.lineWidth = cell * 0.06;
          ctx.beginPath(); ctx.arc(0, 0, R * 1.9, 0, TAU); ctx.stroke();
          ctx.globalAlpha = grow; ctx.save(); ctx.rotate(-0.35); ctx.scale(1, 0.36); ctx.rotate(ms * 0.006);
          const dg = ctx.createRadialGradient(0, 0, R * 0.35, 0, 0, R * 1.6); dg.addColorStop(0, "rgba(255,242,200,0.95)"); dg.addColorStop(0.45, "rgba(240,160,64,0.8)"); dg.addColorStop(1, "rgba(200,70,40,0)");
          ctx.fillStyle = dg; ctx.beginPath(); ctx.arc(0, 0, R * 1.6, 0, TAU); ctx.fill(); ctx.restore();
          ctx.fillStyle = "#010205"; ctx.beginPath(); ctx.arc(0, 0, R * 0.5, 0, TAU); ctx.fill();
          ctx.strokeStyle = "rgba(255,236,190,0.95)"; ctx.lineWidth = cell * 0.04; ctx.beginPath(); ctx.arc(0, 0, R * 0.53, 0, TAU); ctx.stroke();
          if (e.twin && k > 0.6) { // gravitational waves ripple out as the two merge
            const w = (k - 0.6) / 0.4;
            for (let i = 0; i < 3; i++) { const rr = (w * 1.4 - i * 0.18) * size; if (rr <= 0) continue; ctx.globalAlpha = Math.max(0, (1 - w) * 0.55); ctx.strokeStyle = "#CDB8FF"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, rr, 0, TAU); ctx.stroke(); }
          }
          ctx.restore();
        }
      }
      // shards last, above everything on the board
      for (const s of shards) {
        const [x, y] = boardPx(s.x, s.y);
        ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, s.life * 1.6)); ctx.translate(x, y); ctx.rotate(s.rot);
        ctx.beginPath(); ctx.moveTo(s.poly[0][0] * cell, s.poly[0][1] * cell); ctx.lineTo(s.poly[1][0] * cell, s.poly[1][1] * cell); ctx.lineTo(s.poly[2][0] * cell, s.poly[2][1] * cell); ctx.closePath();
        if (s.sprite) { ctx.clip(); ctx.drawImage(s.sprite, (s.ox - 0.5) * cell, (s.oy - 0.5) * cell, cell, cell); }
        else { ctx.fillStyle = s.color; ctx.fill(); }
        ctx.restore();
      }
    }

    // ---------- first-time science cards and the phenomena collection ----------
    // each card names the source its fact comes from (checked by the team's fact checker and red team)
    const PHENOMENA = [
      { id: "probe", title: L("탐사선 · 스윙바이"), fact: L("보이저 2호는 1977년에 발사되어 목성·토성·천왕성·해왕성의 중력을 차례로 빌려 네 행성을 모두 지나간 유일한 탐사선입니다."), src: "NASA JPL · Voyager" },
      { id: "sat", title: L("인공위성"), fact: L("1957년 10월 4일, 소련의 스푸트니크 1호가 인류 최초의 인공위성으로 지구 궤도에 올랐습니다."), src: "NASA · Sputnik" },
      { id: "meteor", title: L("유성 충돌"), fact: L("약 6,600만 년 전 지름 약 10km의 소행성이 지금의 멕시코 유카탄반도에 떨어져 칙술루브 충돌구를 남겼습니다."), src: "NASA Science" },
      { id: "nova", title: L("초신성"), fact: L("1054년 중국 송나라 천문학자들은 낮에도 보이는 '손님별'을 기록했습니다. 그 초신성의 잔해가 지금의 게 성운입니다."), src: "NASA · Crab Nebula" },
      { id: "hole", title: L("블랙홀"), fact: L("2019년 사건지평선망원경(EHT) 연구진은 M87 은하 중심에 있는 블랙홀의 그림자를 처음으로 촬영해 공개했습니다."), src: "EHT Collaboration (2019)" },
      { id: "twinProbe", title: L("쌍둥이 보이저"), fact: L("보이저 2호와 1호는 1977년 16일 간격으로 발사되었고, 지금은 둘 다 태양권을 벗어나 성간 공간을 날고 있습니다."), src: "NASA JPL · Voyager" },
      { id: "probeFleet", title: L("탐사선 편대"), fact: L("2004년 발사된 로제타는 10년을 날아가 2014년 혜성 67P의 궤도에 들어갔고, 착륙선 필레를 혜성 표면에 내려보냈습니다."), src: "ESA · Rosetta" },
      { id: "satFleet", title: L("위성 편대"), fact: L("GPS는 적어도 24대의 위성이 여러 궤도에 나뉘어 지구를 돌기 때문에 지구 어디서나 위치를 알 수 있습니다."), src: "GPS.gov" },
      { id: "release", title: L("탐사선 분리"), fact: L("카시니 탐사선은 2004년 12월 25일 싣고 온 하위헌스를 내보냈습니다. 하위헌스는 2005년 1월 14일 토성의 위성 타이탄에 내렸습니다."), src: "ESA · Cassini-Huygens" },
      { id: "tractor", title: L("중력 견인"), fact: L("우주선이 소행성 가까이에 떠 있기만 해도 서로 당기는 중력으로 길을 조금씩 바꿀 수 있다는 방법이 2005년에 제안되었습니다. 아직 해 본 적은 없습니다."), src: "Lu & Love, Nature (2005)" },
      { id: "shower", title: L("유성우"), fact: L("12월 중순의 쌍둥이자리 유성우는 하늘이 어둡고 맑으면 한 시간에 100개가 넘는 별똥별을 보여 주기도 합니다."), src: "NASA Science · Geminids" },
      { id: "hyper", title: L("극초신성"), fact: L("극초신성은 보통 초신성보다 훨씬 강한 폭발입니다. 1998년 초신성 SN 1998bw가 감마선 폭발과 함께 관측되며 둘의 관계가 처음 드러났습니다."), src: "Galama et al., Nature (1998)" },
      { id: "grb", title: L("감마선 폭발"), fact: L("감마선 폭발은 우주에서 가장 밝은 폭발입니다. 1967년 핵실험을 감시하던 미국의 벨라 위성이 우연히 처음 잡아냈습니다."), src: "NASA · Swift" },
      { id: "shock", title: L("초신성 충격파"), fact: L("1987년에 나타난 초신성 1987A의 충격파가 별을 둘러싼 가스 고리에 부딪혀 고리가 밝아지는 모습을 허블 우주망원경이 지켜보았습니다."), src: "NASA · Hubble" },
      { id: "network", title: L("위성 관측망"), fact: L("여러 우주선이 같은 감마선 폭발을 본 시각의 차이를 비교하면 폭발이 일어난 방향을 알 수 있습니다. 1977년부터 이렇게 찾아 왔습니다."), src: "NASA HEASARC · IPN" },
      { id: "resonance", title: L("별의 재"), fact: L("초신성 폭발로 흩어진 원소는 새 별과 행성의 재료가 됩니다. 우리 몸의 칼슘과 철 가운데 많은 부분도 그렇게 만들어졌습니다."), src: "NASA Science" },
      { id: "merger", title: L("블랙홀 병합"), fact: L("2015년 9월 LIGO는 약 13억 광년 떨어진 곳에서 두 블랙홀이 합쳐지며 생긴 중력파를 처음으로 직접 관측했습니다."), src: "LIGO · GW150914" },
      { id: "spiral", title: L("나선 추락"), fact: L("우리은하 중심의 블랙홀 둘레를 도는 별 S2는 약 16년에 한 바퀴를 돕니다. 2018년 5월에 블랙홀에 아주 가까이 다가갔습니다."), src: "ESO · S2" },
      { id: "swing", title: L("블랙홀 스윙바이"), fact: L("매리너 10호는 1974년 2월 금성의 중력을 빌려 수성으로 향했습니다. 중력 도움으로 길을 바꾼 첫 탐사선입니다."), src: "NASA · Mariner 10" },
      { id: "tidal", title: L("조석 파괴"), fact: L("슈메이커-레비 9 혜성은 1992년 목성 가까이를 지나다 목성의 힘에 20개가 넘는 조각으로 찢어졌고, 1994년 7월 목성에 차례로 부딪혔습니다."), src: "NASA · Shoemaker-Levy 9" },
    ];
    const PHEN_MAP = Object.fromEntries(PHENOMENA.map(p => [p.id, p]));
    function phenSeen(id) {
      if (!PHEN_MAP[id]) return;
      if (!save.phen) save.phen = {};
      if (save.phen[id] || (cfg && cfg.photo)) return;   // not over the picture being taken
      save.phen[id] = Date.now(); persistSave();
      const p = PHEN_MAP[id], el = $("phen-card"); if (!el) return;
      el.querySelector(".pc-k").textContent = L("새 우주 현상 발견");
      el.querySelector(".pc-t").textContent = p.title;
      el.querySelector(".pc-f").textContent = p.fact;
      el.querySelector(".pc-s").textContent = L`출처: ${p.src}`;
      el.hidden = false; el.classList.remove("show"); void el.offsetWidth; el.classList.add("show");
      clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove("show"), 5500);
    }

    // ---------- effects lab (test build only): set off any special or combination on the board, again and again ----------
    const LAB = [
      ["probe", L("탐사선"), ["row"]], ["sat", L("인공위성"), ["plane"]], ["meteor", L("유성"), ["bomb"]], ["nova", L("초신성"), ["rainbow", "gem"]], ["hole", L("블랙홀"), ["blackhole"]],
      ["twinProbe", L("쌍둥이 보이저"), ["row", "column"]], ["probeFleet", L("탐사선 편대"), ["row", "bomb"]], ["satFleet", L("위성 편대"), ["plane", "plane"]], ["release", L("탐사선 분리"), ["plane", "row"]], ["tractor", L("중력 견인"), ["plane", "bomb"]],
      ["shower", L("유성우"), ["bomb", "bomb"]], ["hyper", L("극초신성"), ["rainbow", "rainbow"]], ["grb", L("감마선 폭발"), ["rainbow", "blackhole"]], ["shock", L("초신성 충격파"), ["rainbow", "row"]], ["network", L("위성 관측망"), ["rainbow", "plane"]], ["resonance", L("별의 재"), ["rainbow", "bomb"]],
      ["merger", L("블랙홀 병합"), ["blackhole", "blackhole"]], ["spiral", L("나선 추락"), ["blackhole", "plane"]], ["swing", L("블랙홀 스윙바이"), ["blackhole", "row"]], ["tidal", L("조석 파괴"), ["blackhole", "bomb"]],
    ];
    function labFire(spec) {
      if (busy || roundEnded || !grid.length) { toast(L("지금은 움직이는 중이에요. 잠시 뒤에 눌러 주세요.")); return; }
      let a = null;
      for (const [r, c] of [[3, 3], [4, 3], [3, 2], [4, 4], [2, 3]]) if (inBoard(r, c) && inBoard(r, c + 1) && grid[r][c] && grid[r][c + 1]) { a = { r, c }; break; }
      if (!a) { toast(L("이 판에서는 실험할 칸이 없어요.")); return; }
      const b = { r: a.r, c: a.c + 1 };
      movesLeft = Math.max(movesLeft, 30);
      if (!cfg._lab) { cfg._lab = 1; for (const g of cfg.goals) g.target += 999; }   // the lab never ends the level
      updateHUD();
      const put = (p, sp) => { const t = grid[p.r][p.c]; t.kind = "gem"; t.locked = false; t.special = sp === "gem" ? null : sp; ice[p.r][p.c] = 0; t.scaleX = t.scaleY = 1.3; };
      put(a, spec[0]);
      if (spec.length === 1) { setTimeout(() => tapSpecial(a.r, a.c), 250); return; }
      put(b, spec[1]);
      setTimeout(() => trySwap(a, b), 250);
    }
    function labInit() {
      if (!TEST_ANY) return;
      const btn = document.createElement("button"); btn.type = "button"; btn.id = "lab-btn"; btn.textContent = L("연출 실험실");
      const pan = document.createElement("div"); pan.id = "lab-panel"; pan.hidden = true;
      const head = document.createElement("div"); head.className = "lab-h"; head.textContent = L("누르면 판 가운데에 놓고 바로 터뜨려요");
      pan.appendChild(head);
      for (const [id, name, spec] of LAB) {
        const b = document.createElement("button"); b.type = "button"; b.textContent = name;
        b.addEventListener("click", () => { pan.hidden = true; labFire(spec); });
        pan.appendChild(b);
      }
      const lh = document.createElement("div"); lh.className = "lab-h"; lh.textContent = L("레벨 바로 가기"); pan.appendChild(lh);
      for (const lv of [1, 10, 20, 40, 61, 92, 112, 152, 172, 200, 300, 500]) { const b = document.createElement("button"); b.type = "button"; b.textContent = L`레벨 ${lv}`; b.addEventListener("click", () => { pan.hidden = true; save.level = lv; persistSave(); launchLevel(); }); pan.appendChild(b); }
      // any level, any unknown planet, and the scenes that otherwise wait at the end of a stretch
      const pick = (label, max, go) => {
        const r = document.createElement("div"), i = document.createElement("input"), b = document.createElement("button"); r.className = "lab-row"; i.type = "number"; i.inputMode = "numeric"; i.min = 1; i.max = max; i.placeholder = "1 ~ " + max; i.setAttribute("aria-label", label); b.type = "button"; b.textContent = label;
        b.addEventListener("click", () => { const n = Math.round(+i.value); if (!(n >= 1 && n <= max)) { toast(L`1부터 ${max} 사이의 숫자를 넣어 주세요.`); return; } i.blur(); pan.hidden = true; go(n); }); r.append(i, b); pan.appendChild(r);
      };
      pick(L("이 레벨 하기"), 5000, n => { save.level = n; if (n <= STORY_LV) save.loc = n > 15 ? "moon" : "earth"; persistSave(); launchLevel(); });
      pick(L("미지의 행성 가기"), 500, n => { save.voy.unkIn = 1; save.voy.unk = n - 1; save.voy.ch = SPINE.length - 1; save.voy.done = 0; save.loc = "unknown"; if (save.level < 1000) save.level = 1091; if (save.level % 10 === 0) save.level++; persistSave(); launchLevel(); });
      const ends = [], zh = document.createElement("div"); zh.className = "lab-h"; zh.textContent = L("완주 장면 보기"); pan.appendChild(zh);
      for (const [n, ev, k] of [[L("태양계 완주"), { kind: "zone", z: "solar" }, "z_solar"], [L("이웃 별 완주"), { kind: "zone", z: "stars" }, "z_stars"], [L("우리은하 완주"), { kind: "zone", z: "galaxy" }, "z_galaxy"], [L("엔딩"), { kind: "ending" }, "ending"]]) {
        const b = document.createElement("button"); b.type = "button"; b.textContent = n; b.addEventListener("click", () => { pan.hidden = true; delete save.voy.seen[k]; voyPlay([ev]); }); pan.appendChild(b); ends.push(b);
      }
      pan.prepend(...pan.querySelectorAll(".lab-row"), zh, ...ends);   // what is used most stands at the top
      const hb = document.createElement("div"); hb.className = "lab-h"; hb.textContent = L("보스 판 바로 해보기"); pan.appendChild(hb);
      for (const k in BOSS) {
        const b = document.createElement("button"); b.type = "button"; b.textContent = BOSS[k].name;
        b.addEventListener("click", () => { pan.hidden = true; bossTry = k; launchLevel(); bossTry = null; });
        pan.appendChild(b);
      }
      const hp = document.createElement("div"); hp.className = "lab-h"; hp.textContent = L("장소 규칙 바로 해보기"); pan.appendChild(hp);
      for (const [k, n] of [["pulsar", L("펄서")], ["transit", L("행성 그림자")], ["sunpath", L("태양의 길")], ["skyturn", L("도는 하늘")], ["wobble", L("흔들리는 별")], ["frost", L("꽁꽁 언 곳")], ["dark", L("암흑 물질")], ["wormhole", L("웜홀")], ["signal", L("정체불명의 신호")]]) {
        const b = document.createElement("button"); b.type = "button"; b.textContent = n;
        b.addEventListener("click", () => { pan.hidden = true; if (k === "signal") signalTry = true; else placeTry = k; launchLevel(); placeTry = null; signalTry = false; });
        pan.appendChild(b);
      }
      const lb = document.createElement("button"); lb.type = "button"; lb.textContent = L("전설 카드 보기");
      lb.addEventListener("click", () => { pan.hidden = true; const all = curDest().cards.filter(c => c.r === 2), from = all.length ? all : DEST_MAP.moon.cards.filter(c => c.r === 2); showLegend(from[Math.floor(Math.random() * from.length)]); }); pan.appendChild(lb);
      const tb = document.createElement("button"); tb.type = "button"; tb.textContent = L("운석·얼음 1~4단계 놓기");
      tb.addEventListener("click", () => { pan.hidden = true; labTough(); }); pan.appendChild(tb);
      const hh = document.createElement("div"); hh.className = "lab-h"; hh.textContent = L("역사 임무 판 바로 해보기"); pan.appendChild(hh);
      for (const [key, name] of [["sputnik1", L("스푸트니크 1호 · 신호 잡기")], ["vostok1", L("보스토크 1호 · 캡슐 귀환")], ["apollo11", L("아폴로 11호 · 착륙")]]) {
        const b = document.createElement("button"); b.type = "button"; b.textContent = name;
        b.addEventListener("click", () => { pan.hidden = true; histTry = key; launchLevel(); });
        pan.appendChild(b);
      }
      const reset = document.createElement("button"); reset.type = "button"; reset.className = "lab-reset"; reset.textContent = L("처음 보는 연출로 되돌리기");
      reset.addEventListener("click", () => { save.fxSeen = {}; save.phen = {}; persistSave(); toast(L("연출과 우주 현상 카드를 처음 상태로 되돌렸어요.")); });
      pan.appendChild(reset);
      btn.addEventListener("click", () => { pan.hidden = !pan.hidden; });
      document.body.append(btn, pan);
      const sync = () => { const on = $("game-screen").classList.contains("active"); btn.hidden = !on; if (!on) pan.hidden = true; };
      new MutationObserver(sync).observe($("game-screen"), { attributes: true, attributeFilter: ["class"] }); sync();
    }
