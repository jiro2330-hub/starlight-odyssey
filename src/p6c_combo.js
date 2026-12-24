    // =====================================================
    // 13c. PAIRS OF SPECIALS — each pair has its own event
    //   black hole + satellite / probe / meteor, satellite + probe / meteor, supernova + probe / satellite / meteor.
    //   (the same-kind pairs, the probe fleet and the gamma-ray burst are in p6_engine.js)
    //   Strength: none of them clears more than the plain "bigger black hole" or cargo flight they replaced (tools/tests/combo_strength.py).
    // =====================================================
    // tile times are counted from the clearing beat, which starts one highlight pause after the scene
    const pairLead = () => dur(110);
    const pathAt = (P, ms) => {   // P: [x, y, ms] points
      if (ms <= P[0][2]) return [P[0][0], P[0][1], 0];
      for (let i = 1; i < P.length; i++) if (ms <= P[i][2]) { const a = P[i - 1], b = P[i], k = (ms - a[2]) / Math.max(1, b[2] - a[2]); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, Math.atan2(b[1] - a[1], b[0] - a[0])]; }
      const a = P[P.length - 2], b = P[P.length - 1]; return [b[0], b[1], Math.atan2(b[1] - a[1], b[0] - a[0])];
    };
    // when a path first comes near each cell
    function passTimes(P, keys, reach) {
      const out = new Map();
      for (const key of keys) {
        const [r, c] = parseK(key); let best = 1e9, bt = 0;
        for (const [x, y, t] of P) { const d = Math.hypot(x - c - 0.5, y - r - 0.5); if (d < reach) { bt = t; break; } if (d < best) { best = d; bt = t; } }
        out.set(key, bt);
      }
      return out;
    }
    function pairHole(r, c, rad, D) { cine.push({ kind: "hole", t0: vnow(), D, x: c + 0.5, y: r + 0.5, rad, twin: false }); fxAt(D * 0.9, () => { flashT = Math.max(flashT, 0.7); haptic(70, 3); }); }

    // ---------- black hole + satellite: the satellite circles in, dragging what its orbit crosses down with it ----------
    function pairSpiral(ps, from) {
      const k = fxK("spiral"), D = dur(980 * k), fall = dur(300 * k), keys = diamondKeys(ps.r, ps.c, 3), P = [], x0 = ps.c + 0.5, y0 = ps.r + 0.5;
      const a0 = Math.atan2(from.r - ps.r, from.c - ps.c), N = 120, turns = 2.1;
      for (let i = 0; i <= N; i++) { const u = i / N, rr = u < 0.12 ? 1 + 1.9 * (u / 0.12) : 2.9 * Math.pow(1 - (u - 0.12) / 0.88, 0.8), a = a0 + turns * TAU * Math.pow(u, 1.25); P.push([x0 + Math.cos(a) * rr, y0 + Math.sin(a) * rr, u * (D - fall * 0.4)]); }
      pairHole(ps.r, ps.c, 2, D + fall * 0.5); cine.push({ kind: "spiral", t0: vnow(), D, P, x: x0, y: y0 });
      const at = passTimes(P, keys, 0.75), L = pairLead(); for (const [key, t] of at) at.set(key, Math.max(0, t - L));
      absorbFx.push({ r: ps.r, c: ps.c, keys: new Set(keys), at, fall, turn: 3.4 }); cineHold = Math.max(cineHold, D + fall * 0.5 - L);
      sfx.plane(); fxSeenMark("spiral"); return new Set(keys);
    }
    // ---------- black hole + probe: it whips round the hole and is thrown across the board, bending once more at the edge ----------
    function swingCells(ps, from) {
      // thrown along the longer side of the board, never aimed at a goal
      const arms = [[0, 1], [0, -1], [1, 0], [-1, 0]].map(([dr, dc]) => { const l = []; for (let i = 1; i < GRID; i++) { const rr = ps.r + dr * i, cc = ps.c + dc * i; if (rr < 0 || rr >= GRID || cc < 0 || cc >= GRID) break; if (inBoard(rr, cc)) l.push([rr, cc]); } return { dr, dc, l }; }).sort((a, b) => b.l.length - a.l.length);
      const A = arms[0], end = A.l.length ? A.l[A.l.length - 1] : [ps.r, ps.c], turnArm = (s) => { const o = []; for (let j = 1; j < GRID && o.length < 3; j++) { const rr = end[0] + A.dc * s * j, cc = end[1] + A.dr * s * j; if (rr < 0 || rr >= GRID || cc < 0 || cc >= GRID) break; if (inBoard(rr, cc)) o.push([rr, cc]); } return o; };
      const u = turnArm(1), w = turnArm(-1), turn = u.length >= w.length ? u : w, core = diamondKeys(ps.r, ps.c, 2), max = diamondKeys(ps.r, ps.c, 3).length;
      const out = []; for (const p of [...A.l, ...turn]) if (!core.includes(K(p[0], p[1])) && core.length + out.length < max) out.push(p);
      return { A, end, turn, core, out };
    }
    function pairSwing(ps, from) {
      const k = fxK("swing"), { A, end, turn, core, out } = swingCells(ps, from), P = [], x0 = ps.c + 0.5, y0 = ps.r + 0.5, T1 = dur(520 * k), step = dur(42 * k), tstep = dur(70 * k), fall = dur(320 * k);
      const a0 = Math.atan2(from.r - ps.r, from.c - ps.c), aOut = Math.atan2(A.dr, A.dc); let da = aOut - Math.PI / 2 - a0; while (da < Math.PI * 1.1) da += TAU; while (da > Math.PI * 3.1) da -= TAU;
      for (let i = 0; i <= 60; i++) { const u = i / 60, e = u * u * (1.6 - 0.6 * u), rr = 1 + 0.55 * Math.sin(u * Math.PI) - 0.25 * u, a = a0 + da * e; P.push([x0 + Math.cos(a) * rr, y0 + Math.sin(a) * rr, u * T1]); }
      let t = T1; const times = new Map();
      for (const [r, c] of A.l) { t += step; P.push([c + 0.5, r + 0.5, t]); times.set(K(r, c), t); }
      if (turn.length) t += dur(90 * k);
      for (const [r, c] of turn) { t += tstep; P.push([c + 0.5, r + 0.5, t]); times.set(K(r, c), t); }
      const b = P[P.length - 1], q = P[P.length - 2]; P.push([b[0] + (b[0] - q[0]) * 2, b[1] + (b[1] - q[1]) * 2, t + dur(150 * k)]);
      const L = pairLead(), D = t + dur(260 * k);
      for (const [r, c] of out) setDelay(K(r, c), Math.max(0, times.get(K(r, c)) - L));
      pairHole(ps.r, ps.c, 2, Math.max(T1 + fall, D * 0.8)); cine.push({ kind: "swing", t0: vnow(), D, P, T1 });
      const at = passTimes(P.slice(0, 61), core, 0.6); for (const [key, v] of at) at.set(key, Math.max(0, v - L));
      absorbFx.push({ r: ps.r, c: ps.c, keys: new Set(core), at, fall, turn: 2.8 }); cineHold = Math.max(cineHold, T1 + fall - L);
      sfx.ignite(); fxAt(T1, () => { sfx.plane(); haptic(40, 2); shakeT = Math.max(shakeT, 0.3); });
      fxSeenMark("swing"); return new Set([...core, ...out.map(([r, c]) => K(r, c))]);
    }
    // ---------- black hole + meteor: tides pull the meteor into a string of fragments that wraps round the hole ----------
    function tidalCells(ps) {
      const max = diamondKeys(ps.r, ps.c, 3).length, inner = [], ring = [];
      for (let r = ps.r - 2; r <= ps.r + 2; r++) for (let c = ps.c - 2; c <= ps.c + 2; c++) if (r >= 0 && r < GRID && c >= 0 && c < GRID && inBoard(r, c)) (Math.max(Math.abs(r - ps.r), Math.abs(c - ps.c)) === 2 ? ring : inner).push(K(r, c));
      return { inner, ring: ring.slice(0, Math.max(0, max - inner.length)) };
    }
    function pairTidal(ps, from) {
      const k = fxK("tidal"), { inner, ring } = tidalCells(ps), P = [], x0 = ps.c + 0.5, y0 = ps.r + 0.5, D = dur(900 * k), fall = dur(300 * k), side = ps.c < GRID / 2 ? 1 : -1;
      // falls in from above, then once and a quarter round, closing in
      const N = 110, a0 = side > 0 ? -0.9 : Math.PI + 0.9;
      for (let i = 0; i <= N; i++) { const u = i / N, w = Math.max(0, (u - 0.16) / 0.84), a = a0 + side * TAU * 1.3 * w, rr = 2.15 - 1.9 * w * w * w, f = u < 0.16 ? 1 - u / 0.16 : 0; P.push([x0 + Math.cos(a) * rr + side * 3 * f, y0 + Math.sin(a) * rr - 3.4 * f, u * (D - fall * 0.5)]); }
      pairHole(ps.r, ps.c, 2, D + fall * 0.4); cine.push({ kind: "tidal", t0: vnow(), D, P, frag: Array.from({ length: 9 }, (_, i) => ({ lag: i * dur(26 * k), off: (Math.random() - 0.5) * 0.35, s: 1 - i * 0.07 })) });
      const L = pairLead(), at = passTimes(P, ring, 0.8);
      for (const [key, v] of at) setDelay(key, Math.max(0, v - L));
      const ia = new Map(inner.map(key => { const [r, c] = parseK(key); return [key, Math.max(0, D * 0.52 + Math.hypot(r - ps.r, c - ps.c) * dur(60) - L)]; }));
      absorbFx.push({ r: ps.r, c: ps.c, keys: new Set(inner), at: ia, fall, turn: 2.6 }); cineHold = Math.max(cineHold, D + fall * 0.4 - L);
      sfx.whoosh(); fxAt(D * 0.2, () => { sfx.impact(); haptic(45, 2); shakeT = Math.max(shakeT, 0.35); });
      fxSeenMark("tidal"); return new Set([...inner, ...ring]);
    }
    const PAIR_HOLE = {
      plane: { id: "spiral", run: pairSpiral, name: L("나선 추락!"), say: L("인공위성이 블랙홀 둘레를 돌며 떨어집니다. 궤도에 걸린 천체도 함께 끌려 들어가요.") },
      row: { id: "swing", run: pairSwing, name: L("블랙홀 스윙바이!"), say: L("탐사선이 블랙홀을 휘감아 돌고, 그 힘으로 판을 가로질러 튕겨 나갑니다.") },
      bomb: { id: "tidal", run: pairTidal, name: L("조석 파괴!"), say: L("블랙홀의 힘에 유성이 길게 찢어집니다. 조각들이 둘레를 휩쓸며 빨려 들어가요.") },
    };
    PAIR_HOLE.column = PAIR_HOLE.row;

    // ---------- satellite + probe / meteor: what the satellite does once it is over its target (called from launchPlanes) ----------
    function pairRelease(tg, axis) { startProbe(probePath(tg.r, tg.c, axis, false), "release"); }
    function pairTractor(tg, pl) { startMeteor(tg.r, tg.c, "tractor", 0, 1.1, [pl.x, pl.y - 1.6]); }

    // ---------- supernova + probe / satellite / meteor: every tile of one colour turns into that special ----------
    async function pairNova(bh, osp, targets, color, make) {
      const D2 = (t) => Math.hypot(t.r - bh.r, t.c - bh.c), t0 = vnow(), until = async (ms) => { const w = t0 + ms - vnow(); if (w > 8) await wait(w); };
      if (osp === "plane") {
        // a network: from the star to the nearest one, and on to the next, until all are linked
        const k = fxK("network"), left = targets.slice(), path = [{ r: bh.r, c: bh.c }]; let cur = path[0];
        while (left.length) { left.sort((a, b) => Math.hypot(a.r - cur.r, a.c - cur.c) - Math.hypot(b.r - cur.r, b.c - cur.c)); cur = left.shift(); path.push(cur); }
        const step = dur(62 * k), e = { kind: "net", t0, D: step * path.length + dur(420 * k), step, pts: path.map(p => [p.c + 0.5, p.r + 0.5]) }; cine.push(e); fxSeenMark("network");
        for (let i = 1; i < path.length; i++) { await until(step * i); make(path[i], i); spawnRing(path[i].c, path[i].r, "#BFD6FF", 0.9); if (i % 2) sfx.laser(); }
        await until(step * path.length + dur(90)); flashT = Math.max(flashT, 0.5); haptic(30, 2); await wait(dur(110)); return;
      }
      const list = targets.slice().sort((a, b) => D2(a) - D2(b)), far = list.length ? D2(list[list.length - 1]) : 1;
      if (osp === "bomb") {
        // stardust: burning fragments fly out to every one of them
        const k = fxK("resonance"), T = dur(260 * k), fly = (t) => dur((230 + D2(t) * 48) * k);
        cine.push({ kind: "dust", t0, D: T + dur((230 + far * 48) * k) + dur(260 * k), T, x: bh.c + 0.5, y: bh.r + 0.5, to: list.map((t, i) => ({ x: t.c + 0.5, y: t.r + 0.5, ms: fly(t), bow: (i % 2 ? 1 : -1) * (0.5 + (i % 3) * 0.35) })) });
        sfx.nova(); fxSeenMark("resonance"); fxAt(T, () => { sfx.boom(); flashT = Math.max(flashT, 0.6); shakeT = Math.max(shakeT, 0.25); });
        for (let i = 0; i < list.length; i++) { await until(T + fly(list[i])); make(list[i], i); spawnParticles(list[i].c, list[i].r, "#FFB45A", 6); if (i % 2 === 0) haptic(14); }
        await wait(dur(170)); return;
      }
      // shock front: the wave turns each one into a probe as it passes, all pointing away from the star
      const k = fxK("shock"), T = dur(330 * k), v = dur(74 * k);
      cine.push({ kind: "nova", t0, D: T + far * v + dur(420 * k), T, v, x: bh.c + 0.5, y: bh.r + 0.5, scale: 1.2 }); sfx.nova(); fxSeenMark("shock");
      fxAt(T, () => { sfx.boom(); haptic(55, 2); flashT = Math.max(flashT, 0.6); shakeT = Math.max(shakeT, 0.25); });
      for (let i = 0; i < list.length; i++) { await until(T + D2(list[i]) * v); make(list[i], i); spawnRing(list[i].c, list[i].r, color, 1); }
      await wait(dur(170));
    }

    // ---------- supernova + black hole: two jets leave the poles ----------
    function startJets(r, c) { const k = fxK("grb"); cine.push({ kind: "jets", t0: vnow(), D: dur(900 * k), T: dur(300 * k), x: c + 0.5, y: r + 0.5, a: -Math.PI / 2 + 0.32 }); }

    function drawFireball(ctx, px, py, R) {
      const g = ctx.createRadialGradient(px, py, 0, px, py, R * 2.2); g.addColorStop(0, "rgba(255,248,225,1)"); g.addColorStop(0.35, "rgba(255,180,90,0.9)"); g.addColorStop(1, "rgba(255,110,40,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, R * 2.2, 0, TAU); ctx.fill();
    }
    function pairDraw(ctx, e, ms, now) {
      const cell = metrics.cell;
      const trail = (P, m0, m1, w, col) => { ctx.beginPath(); let on = false; const n = 22; for (let i = 0; i <= n; i++) { const p = pathAt(P, m0 + (m1 - m0) * i / n), [x, y] = boardPx(p[0], p[1]); on ? ctx.lineTo(x, y) : ctx.moveTo(x, y); on = true; } ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); };
      ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";
      if (e.kind === "spiral") {
        const u = Math.min(1, ms / e.D), p = pathAt(e.P, ms), [px, py] = boardPx(p[0], p[1]);
        trail(e.P, Math.max(0, ms - e.D * 0.3), ms, cell * 0.3, "rgba(134,182,255,0.28)"); trail(e.P, Math.max(0, ms - e.D * 0.2), ms, cell * 0.08, "rgba(235,244,255,0.95)");
        if (u < 0.97) { const s = cell * 0.34 * (1 - u * 0.65); ctx.save(); ctx.translate(px, py); ctx.rotate(p[2]); ctx.scale(1 + u * 0.9, 1 - u * 0.35); ctx.rotate(-p[2]); drawSatellite(ctx, 0, 0, p[2] * 4, s, now); ctx.restore(); }
      } else if (e.kind === "swing") {
        const p = pathAt(e.P, ms), [px, py] = boardPx(p[0], p[1]), fast = ms > e.T1;
        ctx.globalAlpha = Math.max(0, Math.min(1, (1 - ms / e.D) * 3));
        trail(e.P, Math.max(0, ms - (fast ? 420 : 200)), ms, cell * (fast ? 0.5 : 0.3), "rgba(255,190,110,0.35)"); trail(e.P, Math.max(0, ms - (fast ? 420 : 200)), ms, cell * 0.11, "rgba(255,248,230,0.95)");
        if (ms < e.P[e.P.length - 1][2]) drawProbeCraft(ctx, px, py, p[2], cell * 0.3, now);
      } else if (e.kind === "tidal") {
        for (let i = e.frag.length - 1; i >= 0; i--) {
          const f = e.frag[i], m = ms - f.lag; if (m < 0 || m > e.P[e.P.length - 1][2]) continue;
          const p = pathAt(e.P, m), q = pathAt(e.P, Math.max(0, m - dur(60))), [px, py] = boardPx(p[0] + Math.cos(p[2] + 1.57) * f.off, p[1] + Math.sin(p[2] + 1.57) * f.off), [qx, qy] = boardPx(q[0], q[1]);
          ctx.strokeStyle = "rgba(255,150,70,0.55)"; ctx.lineWidth = cell * 0.3 * f.s; ctx.beginPath(); ctx.moveTo(qx, qy); ctx.lineTo(px, py); ctx.stroke();
          drawFireball(ctx, px, py, cell * 0.15 * f.s); ctx.fillStyle = "#6B5444"; ctx.beginPath(); ctx.arc(px, py, cell * 0.12 * f.s, 0, TAU); ctx.fill();
        }
      } else if (e.kind === "net") {
        const n = Math.min(e.pts.length - 1, ms / e.step), full = e.step * (e.pts.length - 1), out = Math.max(0, Math.min(1, (e.D - ms) / Math.max(1, e.D - full) * 1.4)), pulse = ms > full ? 1 : 0;
        ctx.globalAlpha = out; const draw = (w, col) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); let [x, y] = boardPx(...e.pts[0]); ctx.moveTo(x, y); for (let i = 1; i <= Math.ceil(n); i++) { const f = Math.min(1, n - (i - 1)), a = e.pts[i - 1], b = e.pts[i]; [x, y] = boardPx(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f); ctx.lineTo(x, y); } if (pulse) { [x, y] = boardPx(...e.pts[0]); ctx.lineTo(x, y); } ctx.stroke(); };
        draw(cell * (pulse ? 0.26 : 0.16), "rgba(134,182,255,0.4)"); draw(cell * 0.05, "rgba(240,247,255,0.98)");
      } else if (e.kind === "dust") {
        const [ox, oy] = boardPx(e.x, e.y);
        if (ms < e.T) drawFireball(ctx, ox, oy, cell * (0.3 + 0.7 * ms / e.T));
        else for (const t of e.to) {
          const u = (ms - e.T) / t.ms; if (u >= 1) continue;
          const at = (w) => { const dx = t.x - e.x, dy = t.y - e.y, l = Math.hypot(dx, dy) || 1, b = Math.sin(w * Math.PI) * t.bow; return boardPx(e.x + dx * w - dy / l * b, e.y + dy * w + dx / l * b); };
          const [px, py] = at(u), [qx, qy] = at(Math.max(0, u - 0.22)); ctx.strokeStyle = "rgba(255,160,80,0.6)"; ctx.lineWidth = cell * 0.18; ctx.beginPath(); ctx.moveTo(qx, qy); ctx.lineTo(px, py); ctx.stroke(); drawFireball(ctx, px, py, cell * 0.14);
        }
      } else if (e.kind === "jets" && ms > e.T) {
        const u = (ms - e.T) / (e.D - e.T), len = metrics.size * Math.min(1, u * 3.2), [px, py] = boardPx(e.x, e.y), dx = Math.cos(e.a), dy = Math.sin(e.a);
        ctx.globalAlpha = Math.max(0, 1 - u) ;
        for (const s of [1, -1]) for (const [w, col] of [[0.95, "rgba(160,130,255,0.35)"], [0.45, "rgba(200,190,255,0.7)"], [0.16, "#FFFFFF"]]) { ctx.strokeStyle = col; ctx.lineWidth = cell * w * (1 - u * 0.5); ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + dx * len * s, py + dy * len * s); ctx.stroke(); }
      }
      ctx.restore();
    }
