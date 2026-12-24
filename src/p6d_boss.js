    // =====================================================
    // 9d. BOSSES: seven kinds. Every third move each does its own thing to the cells it marked one move earlier.
    //     Clearing a marked cell in between answers it. What they throw goes with them when they fall (bossClean).
    // =====================================================
    // next: said when the cells are marked · icon: what its pieces look like in the header · left: their name on the result
    const BOSS_SAY = {
      comet: { icon: "ice", left: L("얼음"), next: L("다음 수에 표시된 칸이 얼어요. 먼저 없애면 막을 수 있어요.") },
      asteroid: { icon: "rock", left: L("바위"), next: L("다음 수에 표시된 칸에 바위가 떨어져요. 먼저 없애면 막을 수 있어요.") },
      storm: { icon: "fog", left: L("먼지"), next: L("다음 수에 표시된 3×3이 돌고 먼지로 덮여요. 4칸 이상 없애면 흩어져요.") },
      flare: { icon: "energy", left: "", next: L("다음 수에 표시된 칸의 색이 바뀌고 특수 블록은 꺼져요. 먼저 쓰거나 없애세요.") },
      volcano: { icon: "cloud", left: L("화산 가스"), next: L("다음 수에 표시된 칸이 화산 가스로 덮여요. 먼저 없애면 막을 수 있어요.") },
      magnetar: { icon: "lock", left: L("사슬"), next: L("다음 수에 표시된 칸이 사슬에 묶여요. 먼저 없애면 막을 수 있어요.") },
      blackhole: { icon: "energy", left: "", next: L("다음 수에 표시된 칸을 삼키고 체력을 되찾아요. 먼저 없애면 막을 수 있어요.") }
    };
    const AIM_COL = "#FF9A7A";
    const bossFree = (r, c) => { const t = inBoard(r, c) ? grid[r][c] : null; return isMatchable(t) && !t.locked && !ice[r][c] && !t.falling && !fog[r][c]; };
    function bossAim() {
      const b = boss, all = []; b.aim = null; b.box = null;
      for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) if (bossFree(r, c)) all.push({ r, c, d: Math.hypot(r - b.r - 0.5, c - b.c - 0.5) });
      if (b.kind === "storm") {   // a whole 3x3 patch
        const spots = [];
        for (let r = 1; r < GRID - 1; r++) for (let c = 1; c < GRID - 1; c++) { let ok = true; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) if (!inBoard(r + i, c + j) || !grid[r + i][c + j]) ok = false; if (ok) spots.push([r, c]); }
        if (spots.length) { const [r, c] = shuffled(spots)[0]; b.box = { r, c }; b.aim = []; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) b.aim.push({ r: r + i, c: c + j }); return; }
      }
      if (b.kind === "flare") {   // a jet along one of its own rows or columns: the longest free side, special blocks first
        const lines = [];
        for (const k of [0, 1]) for (const [dr, dc] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
          const out = []; let r = dr ? (dr > 0 ? b.r + 2 : b.r - 1) : b.r + k, c = dc ? (dc > 0 ? b.c + 2 : b.c - 1) : b.c + k;
          for (; r >= 0 && r < GRID && c >= 0 && c < GRID; r += dr, c += dc) { const t = inBoard(r, c) ? grid[r][c] : null; if (t && t.kind === "gem" && !t.locked && !ice[r][c]) out.push({ r, c }); }
          if (out.length > 1) lines.push(out);
        }
        const val = (l) => l.length + Math.random() * 3 + l.filter(p => grid[p.r][p.c].special).length;
        const v = lines.map(l => [val(l), l]).sort((x, y) => y[0] - x[0]); if (v.length) { b.aim = v[0][1]; return; }
      }
      const n = { asteroid: b.split ? 4 : 3, volcano: 3 }[b.kind] || 4;
      const pick = b.kind === "blackhole" ? shuffled(all.sort((x, y) => x.d - y.d).slice(0, 9)) : shuffled(all);
      b.aim = pick.slice(0, n).map(p => ({ r: p.r, c: p.c })); if (!b.aim.length) b.aim = null;
    }
    // a marked cell that is cleared (or hit) before the strike is safe
    function bossAnswer(keys) {
      const was = boss.aim.length, gone = boss.aim.filter(p => keys.has(K(p.r, p.c))); if (!gone.length) return;
      boss.aim = boss.aim.filter(p => !keys.has(K(p.r, p.c))); boss.blocked += was - boss.aim.length;
      for (const p of gone) spawnRing(p.c, p.r, "#BFF0D8", 0.95);
    }
    // the strike itself: true when tiles moved or changed colour, so matches are looked for again
    async function bossStrike(notes) {
      const b = boss, aim = b.aim, box = b.box; b.aim = null; b.box = null;
      if (!aim) return false;
      const safe = () => { notes.push(L("표시된 칸을 모두 막았어요!")); sfx.star(1); return false; };
      if (!aim.length) return safe();
      const col = BOSS[b.kind].col, from = [b.r + 0.5, b.c + 0.5];
      const shoot = (p, c2 = col) => { spawnBeam(from[0], from[1], "ray", p.r, p.c, c2); spawnParticles(p.c, p.r, c2, 8); };
      b.flash = 0.6;
      if (b.kind === "storm" && box) {
        if (aim.length <= 5) return safe();
        const ring = [[-1, -1], [-1, 0], [-1, 1], [0, 1], [1, 1], [1, 0], [1, -1], [0, -1]].map(([i, j]) => [box.r + i, box.c + j]); let moved = false;
        if (ring.every(([r, c]) => grid[r][c])) {
          const tiles = ring.map(([r, c]) => grid[r][c]), list = [];
          ring.forEach(([r, c], i) => { const [nr, nc] = ring[(i + 1) % 8]; grid[nr][nc] = tiles[i]; list.push({ t: tiles[i], fx: c, fy: r, tx: nc, ty: nr }); });
          sfx.whoosh(); await animateMoves(list, 320); moved = true;
        }
        const dust = shuffled(aim.filter(p => !fog[p.r][p.c] && inBoard(p.r, p.c) && grid[p.r][p.c] && grid[p.r][p.c].kind === "gem")).slice(0, 4);
        for (const p of dust) { fog[p.r][p.c] = 1; b.dusty.add(K(p.r, p.c)); spawnParticles(p.c, p.r, col, 9); }
        notes.push(L("폭풍이 천체를 돌리고 먼지로 덮었어요. 먼지를 4칸 이상 남기고 이기면 별이 줄어요.")); return moved;
      }
      if (b.kind === "flare") {
        const hit = aim.filter(p => { const t = inBoard(p.r, p.c) ? grid[p.r][p.c] : null; return t && t.kind === "gem" && !t.locked && !ice[p.r][p.c]; });
        if (!hit.length) return safe();
        sfx.boom(); shakeT = 0.12; let off = 0;
        for (const p of hit) {
          const t = grid[p.r][p.c], old = t.gemId; if (t.special) { off++; t.special = null; }
          for (let k = 0; k < 12; k++) { t.gemId = randGem(); if (t.gemId !== old && !findMatches().has(K(p.r, p.c))) break; }   // it stirs the colours, it does not hand out matches
          t.scaleX = t.scaleY = 0.5; shoot(p);
        }
        notes.push(off ? L`플레어가 천체 ${hit.length}개의 색을 바꾸고 특수 블록 ${off}개를 껐어요.` : L`플레어가 천체 ${hit.length}개의 색을 바꿨어요.`); return true;
      }
      const hit = aim.filter(p => bossFree(p.r, p.c)), n = hit.length; if (!n) return safe();
      if (b.kind === "blackhole") {
        const cx = b.c + 0.5, cy = b.r + 0.5, tiles = hit.map(p => grid[p.r][p.c]);
        sfx.nuke(); shakeT = 0.25;
        await tween(dur(420), k => { const e = k * k; tiles.forEach((t, i) => { const p = hit[i]; t.x = p.c + (cx - p.c) * e; t.y = p.r + (cy - p.r) * e; t.scaleX = t.scaleY = 1 - e * 0.85; t.alpha = 1 - e; }); });
        for (const p of hit) grid[p.r][p.c] = null;
        const heal = Math.min(n, 3, b.max - b.hp); b.hp += heal; progress.boss = Math.max(0, (progress.boss || 0) - heal);
        if (heal) spawnFloat(cx + 0.5, cy, `+${heal}`, "#9FE8A8");
        notes.push(L("블랙홀이 천체를 삼키고 회복했어요.")); return true;
      }
      for (const p of hit) {
        const t = grid[p.r][p.c];
        if (b.kind === "comet") { ice[p.r][p.c] = 1; b.thrown.add(K(p.r, p.c)); shoot(p, "#BFE8FF"); }
        else {
          t.fromBoss = 1; shoot(p);
          if (b.kind === "asteroid") { t.kind = "rock"; t.gemId = -1; t.hp = 1; t.scaleX = t.scaleY = 0.3; }
          else if (b.kind === "volcano") { t.kind = "cloud"; t.gemId = -1; t.scaleX = t.scaleY = 0.3; }
          else if (b.kind === "magnetar") t.locked = true;
        }
      }
      if (b.kind === "comet") { sfx.crack(); notes.push(L`혜성이 천체 ${n}개를 얼렸어요. 얼음을 4개 이상 남기고 이기면 별이 줄어요.`); }
      else if (b.kind === "asteroid") { sfx.rock(); notes.push(L`바위 ${n}개가 떨어졌어요. 바위를 4개 이상 남기고 이기면 별이 줄어요.`); }
      else if (b.kind === "volcano") { sfx.whoosh(); notes.push(L`화산 가스가 ${n}칸을 덮었어요. 옆에서 매치하면 걷혀요. 4칸 이상 남기고 이기면 별이 줄어요.`); }
      else { sfx.unlock(); notes.push(L`자기력 사슬이 천체 ${n}개를 묶었어요. 사슬을 4개 이상 남기고 이기면 별이 줄어요.`); }
      return false;
    }
    // the boss has fallen: its ice, rocks, dust, gas and chains go at once
    function bossClean() {
      const b = boss; b.aim = null; b.box = null; let any = 0;
      for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) {
        const k = K(r, c), t = grid[r][c]; let hit = 0;
        if (ice[r][c] && b.thrown.has(k)) { ice[r][c] = 0; hit = 1; }
        if (fog[r][c] && b.dusty.has(k)) { fog[r][c] = 0; hit = 1; }
        if (bossMade(t)) { if (t.locked) t.locked = false; else { t.kind = "gem"; t.gemId = randGem(); t.scaleX = t.scaleY = 0.4; } hit = 1; }
        if (t) t.fromBoss = 0;
        if (hit) { any++; spawnParticles(c, r, b.kind === "comet" ? "#E3F5FF" : BOSS[b.kind].col, 12); spawnRing(c + 0.5, r + 0.5, "#DDF0FF", 1.2); }
      }
      b.dusty.clear(); if (any) sfx.crack();
    }

    // ---------- the marks on the board ----------
    const AIM_ICON = {
      comet(g, s) { g.lineWidth = s * 0.2; for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3 + Math.PI / 6; g.beginPath(); g.moveTo(-Math.cos(a) * s, -Math.sin(a) * s); g.lineTo(Math.cos(a) * s, Math.sin(a) * s); g.stroke(); } },
      asteroid(g, s) { g.beginPath(); [[-0.9, -0.1], [-0.4, -0.85], [0.45, -0.75], [0.95, 0], [0.5, 0.8], [-0.5, 0.75]].forEach(([x, y], i) => i ? g.lineTo(x * s, y * s) : g.moveTo(x * s, y * s)); g.closePath(); g.fill(); },
      storm(g, s) { g.lineWidth = s * 0.24; for (const f of [0, Math.PI]) { g.beginPath(); for (let i = 0; i <= 14; i++) { const a = f + i * 0.26, q = s * (0.12 + i * 0.066); i ? g.lineTo(Math.cos(a) * q, Math.sin(a) * q) : g.moveTo(Math.cos(a) * q, Math.sin(a) * q); } g.stroke(); } },
      flare(g, s) { g.beginPath(); g.moveTo(0, -s); g.bezierCurveTo(s * 0.2, -s * 0.4, s * 0.85, -s * 0.1, s * 0.75, s * 0.4); g.bezierCurveTo(s * 0.6, s * 1.05, -s * 0.6, s * 1.05, -s * 0.75, s * 0.4); g.bezierCurveTo(-s * 0.8, 0, -s * 0.3, -s * 0.2, 0, -s); g.fill(); },
      volcano(g, s) { g.beginPath(); for (const [x, y, q] of [[-0.45, 0.2, 0.45], [0.4, 0.25, 0.42], [0, -0.25, 0.55]]) { g.moveTo(x * s + q * s, y * s); g.arc(x * s, y * s, q * s, 0, TAU); } g.fill(); },
      magnetar(g, s) { g.lineWidth = s * 0.26; for (const x of [-0.4, 0.4]) { g.beginPath(); g.ellipse(x * s, 0, s * 0.55, s * 0.36, 0, 0, TAU); g.stroke(); } },
      blackhole(g, s) { g.lineWidth = s * 0.24; g.beginPath(); g.arc(0, 0, s * 0.8, 0, TAU); g.stroke(); g.beginPath(); g.arc(0, 0, s * 0.3, 0, TAU); g.fill(); }
    };
    function drawBossAim(ctx, now) {
      const { pad, cell } = metrics, b = boss, pu = 0.82 + 0.18 * Math.sin(now * 0.006), s = cell * (0.47 - 0.02 * Math.sin(now * 0.006)), m = cell * 0.2;
      ctx.save(); ctx.lineCap = ctx.lineJoin = "round";
      const corners = (h, l, w) => { ctx.lineWidth = w; for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { ctx.beginPath(); ctx.moveTo(i * h, j * (h - l)); ctx.lineTo(i * h, j * h); ctx.lineTo(i * (h - l), j * h); ctx.stroke(); } };
      for (const p of b.aim) {
        ctx.save(); ctx.translate(pad + (p.c + 0.5) * cell, pad + (p.r + 0.5) * cell);
        ctx.globalAlpha = 0.2 * pu; ctx.fillStyle = AIM_COL; ctx.beginPath(); ctx.roundRect(-cell / 2 + 1.5, -cell / 2 + 1.5, cell - 3, cell - 3, 8); ctx.fill();
        ctx.globalAlpha = pu; ctx.strokeStyle = AIM_COL; if (!b.box) corners(s, m, 2.4);
        if (!b.box) {   // a small badge says what is coming
          const q = cell * 0.17; ctx.globalAlpha = 1; ctx.translate(cell * 0.31, -cell * 0.31);
          ctx.fillStyle = "#2A0F0A"; ctx.beginPath(); ctx.arc(0, 0, q, 0, TAU); ctx.fill(); ctx.fillStyle = ctx.strokeStyle = "#FFD9CB"; AIM_ICON[b.kind](ctx, q * 0.64);
        }
        ctx.restore();
      }
      if (b.box) {
        ctx.translate(pad + (b.box.c + 0.5) * cell, pad + (b.box.r + 0.5) * cell); ctx.globalAlpha = pu; ctx.strokeStyle = AIM_COL; corners(cell * 1.47, cell * 0.5, 3);
        const q = cell * 0.24; ctx.globalAlpha = 1; ctx.translate(cell * 1.3, -cell * 1.3); ctx.fillStyle = "#2A0F0A"; ctx.beginPath(); ctx.arc(0, 0, q, 0, TAU); ctx.fill();
        ctx.fillStyle = ctx.strokeStyle = "#FFD9CB"; ctx.rotate(now * 0.003); AIM_ICON.storm(ctx, q * 0.68);
      }
      ctx.restore();
    }

    // ---------- how they look: at rest, when hit (b.flash 1 -> 0) and falling (b.alive 1 -> 0) ----------
    function bossBody(ctx, R, b, now) {
      const hit = b.flash, k = 1 - b.alive, w = Math.sin(now * 0.0016), spin = b.spin || 0;
      const P = (key, r, al = 1, add = 0) => { const a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * Math.max(0, Math.min(1, al)); pic(ctx, key, r); if (add > 0) { ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = a0 * Math.min(1, add); pic(ctx, key, r); ctx.globalCompositeOperation = "source-over"; } ctx.globalAlpha = a0; };
      const at = (x, y, a, fn) => { ctx.save(); ctx.translate(x, y); if (a) ctx.rotate(a); fn(); ctx.restore(); };
      const bits = (n, col, reach, size, fall = 0) => { ctx.save(); ctx.fillStyle = col; for (let i = 0; i < n; i++) { const a = i * 2.4 + 0.4, d = R * reach * (0.2 + 0.8 * ((i * 0.618) % 1)) * (1 - (1 - k) * (1 - k)); ctx.globalAlpha = Math.min(1, (1 - k) * 1.6); ctx.beginPath(); const x = Math.cos(a) * d, y = Math.sin(a) * d + fall * R * k * k, q = R * size * (0.6 + 0.8 * ((i * 0.37) % 1)) * (1 - k * 0.5); ctx.moveTo(x, y - q); ctx.lineTo(x + q * 0.8, y + q * 0.2); ctx.lineTo(x - q * 0.3, y + q); ctx.lineTo(x - q * 0.8, y - q * 0.2); ctx.fill(); } ctx.restore(); };
      const glow = (r, rgb, al) => { if (al <= 0) return; const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, `rgba(${rgb},${Math.min(1, al).toFixed(3)})`); g.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); };
      ctx.globalAlpha = 1;
      if (b.kind === "comet") {   // hit: the tail flares up. Falls: the ice head bursts and the tail blows away
        const r = R * 1.42 * (1 + 0.02 * w + 0.07 * hit), o = r * 0.26;
        at(o + k * R * 0.6, -o - k * R * 0.6, 0, () => P("g1", r * (1 + k * 0.25), 1 - k * 1.5, hit * 0.7));
        if (k) { bits(16, "#DDF1FF", 2.3, 0.15); glow(R * 1.4, "225,243,255", 0.9 - k * 1.6); }
      } else if (b.kind === "asteroid") {   // hit: the lobes grind against each other. At half health they part. Falls: everything drifts apart
        const r = R * 1.16, sp = b.split ? Math.min(1, (vnow() - (b.splitAt || 0)) / 380) : 0, e = 1 - (1 - sp) * (1 - sp);
        if (!sp && !k) at(0, 0, w * 0.04 + Math.sin(now * 0.05) * 0.06 * hit, () => P("b_ast", r, 1, hit * 0.5));
        else { const d = R * (0.13 * e + 0.05 * hit + 1.25 * k), al = 1.5 - k * 1.5; at(-d, -d * 0.62 + w * R * 0.03, -0.12 * e - k * 0.9 - 0.05 * w, () => P("b_astL", r, al, hit * 0.5)); at(d, d * 0.62 - w * R * 0.03, 0.16 * e + k * 1.2 + 0.06 * w, () => P("b_astR", r, al, hit * 0.5)); }
        if (k) bits(14, "#A08C78", 2.1, 0.17); else if (sp) for (let i = 0; i < 4; i++) at(Math.cos(i * 1.7 + 2.1) * R * 0.34 * e - R * 0.02, Math.sin(i * 1.7 + 2.1) * R * 0.3 * e, i, () => P("pebble", R * 0.1));
      } else if (b.kind === "storm") {   // hit: it wobbles and races. Falls: it unwinds and thins out
        const r = R * 1.16 * (1 + 0.02 * w + k * 0.7);
        ctx.save(); ctx.scale(1 + 0.13 * hit * Math.sin(now * 0.03), 1 - 0.13 * hit * Math.sin(now * 0.03)); at(0, 0, -spin - k * 2.6, () => P("b_stm", r, 1 - k * 1.25, hit * 0.45)); ctx.restore();
        if (k) bits(20, "#E9B98C", 2.4, 0.08);
      } else if (b.kind === "flare") {   // hit: a loop of hot gas jumps off. Falls: it calms down and fades to a dim ember
        const r = R * 1.2 * (1 + 0.025 * Math.sin(now * 0.004) + 0.08 * hit) * (1 - 0.55 * k);
        glow(R * (1.5 + 0.5 * hit), "255,120,60", (0.28 + 0.45 * hit) * (1 - k)); P("b_flr", r, 1 - Math.max(0, k - 0.45) * 1.8, hit * 0.6 * (1 - k));
        if (hit > 0.05 && !k) { ctx.save(); ctx.strokeStyle = `rgba(255,190,130,${(hit * 0.9).toFixed(2)})`; ctx.lineWidth = R * 0.07; ctx.beginPath(); ctx.ellipse(R * 0.52, -R * (0.66 + 0.3 * (1 - hit)), R * 0.3, R * (0.3 + 0.35 * (1 - hit)), 0.6, Math.PI, TAU); ctx.stroke(); ctx.restore(); }
        if (k) { ctx.save(); ctx.strokeStyle = `rgba(255,150,90,${(0.8 * (1 - k)).toFixed(2)})`; ctx.lineWidth = R * 0.1 * (1 - k); ctx.beginPath(); ctx.arc(0, 0, R * (0.8 + 1.5 * k), 0, TAU); ctx.stroke(); ctx.restore(); }
      } else if (b.kind === "volcano") {   // an umbrella plume at its edge, higher when hit. Falls: one last great eruption, then only cinders
        const r = R * 0.98, H = R * (0.42 + 0.06 * w + 0.6 * hit) * (1 + 1.4 * k);
        if (k < 0.75) { ctx.save(); ctx.translate(R * 0.34, -R * 0.66); ctx.rotate(0.45); for (let i = 0; i < 15; i++) { const u = (i / 15 + now * 0.0007) % 1, a = ((i * 0.618) % 1 - 0.5) * 2; ctx.globalAlpha = Math.min(1, (1 - u) * 1.5) * (i % 3 ? 0.55 : 0.95) * (1 - k); ctx.fillStyle = i % 3 ? "#EBD79A" : "#FF9A4A"; ctx.beginPath(); ctx.arc(a * H * 0.85 * u, -H * 4 * u * (1 - u) * (1 - Math.abs(a) * 0.35), R * (i % 3 ? 0.06 + 0.1 * u : 0.04), 0, TAU); ctx.fill(); } ctx.restore(); }
        at(0, 0, Math.sin(now * 0.05) * 0.04 * hit, () => P("b_vol", r * (1 - 0.15 * k), 1 - Math.max(0, k - 0.35) * 1.6, hit * 0.55 + (k ? 0.7 * (1 - k) : 0)));
        if (k) { bits(18, "#FF9A4A", 1.9, 0.09, 1.1); bits(9, "#5A3A28", 1.4, 0.15, 0.8); }
      } else if (b.kind === "magnetar") {   // hit: a starquake shakes the field loops. Falls: the loops snap outward and the star goes quiet
        const r = R * 1.14 * (1 + 0.015 * w), j = 0.14 * hit * Math.sin(now * 0.06);
        glow(R * 1.2, "150,170,255", 0.35 * hit * (1 - k));
        ctx.save(); ctx.rotate(0.1 * w + k * 0.5); ctx.scale(1 + j + k * 0.9, 1 - j + k * 0.9); P("b_mag", r, 1 - k * 1.7, hit * 0.7); ctx.restore();
        if (k) { ctx.save(); for (let i = 0; i < 3; i++) { const u = Math.max(0, k * 1.25 - i * 0.12); if (!u || u > 1) continue; ctx.strokeStyle = `rgba(178,190,255,${(0.9 * (1 - u)).toFixed(2)})`; ctx.lineWidth = R * 0.07; ctx.beginPath(); ctx.ellipse(0, 0, R * 2.3 * u, R * 1.3 * u, 0.42, 0, TAU); ctx.stroke(); } ctx.restore(); glow(R * 0.5 * (1 - k), "235,242,255", 1 - k); }
      } else {   // black hole: hit: the disc tilts and flares. Falls: it draws itself in to a point, with one last flash
        const r = R * 1.12 * (1 + 0.02 * w) * (1 - k * k);
        at(0, 0, 0.16 * hit + k * 2, () => P("hole", Math.max(0.5, r), 1, hit * 0.7));
        if (k > 0.55) glow(R * 1.5 * (1 - Math.abs(k - 0.8) * 4), "255,226,170", 1.1 - Math.abs(k - 0.8) * 5);
      }
    }
    // test build: every strength of rock and ice on the board at once
    function labTough() {
      let n = 0;
      for (let r = GRID - 1; r >= 0 && n < 8; r--) for (let c = 0; c < GRID && n < 8; c++) if (bossFree(r, c)) { const t = grid[r][c]; if (n < 4) { t.kind = "rock"; t.gemId = -1; t.hp = n + 1; } else ice[r][c] = n - 3; n++; }
    }
