    // =====================================================
    // 9e. RULES OF THE FAR PLACES, and the signal nobody can explain.
    //     pulsar: a band of light sweeps over the rows and only lit rows can be moved
    //     transit / sunpath: a planet's shadow, or the Sun's glare, crosses two columns that cannot be moved
    //     skyturn: every third move the sky turns and tiles fall another way
    //     wobble: marked rows sway one cell right, then one cell left (conveyor code with a sign)
    //     frost: every third move the two marked cells freeze, unless they are cleared first
    //     dark: hidden tiles show their colour only after a match right beside them
    //     wormhole: after each move the tiles over the two mouths change places
    // =====================================================
    let litPhase = 0, frostAim = null, wormT = 0;
    const PULSAR_ROWS = [0, 2, 4, 2], TURN_DIRS = ["down", "right", "down", "left"];
    const lastCol = () => { const k = litPhase % 12; return k <= 6 ? k : 12 - k; };   // the shadow glides 0..6 and back
    function placeLit(r, c) {
      if (cfg.world === "pulsar") { const o = PULSAR_ROWS[litPhase % 4]; return r >= o && r < o + 4; }
      if (cfg.world === "transit" || cfg.world === "sunpath") { const s = lastCol(); return c < s || c > s + 1; }
      if (cfg.world === "lava" && FS.lava) return r < lavaTop(c);
      return true;
    }
    const placeNotLit = () => cfg.world === "pulsar" ? L("펄서의 빛이 비치는 줄에서만 옮길 수 있어요.") : cfg.world === "transit" ? L("행성 그림자에 가린 칸은 옮길 수 없어요.") : cfg.world === "sunpath" ? L("태양 빛에 묻힌 칸은 옮길 수 없어요.") : cfg.world === "lava" ? L("용암에 잠긴 칸은 옮길 수 없어요. 용암 바로 위에서 터뜨려 식히세요.") : L("지금은 빛을 받는 쪽 절반에서만 옮길 수 있어요.");
    function placeStart() {
      litPhase = 0; frostAim = null; wormT = 0;
      if (cfg.world === "skyturn") cfg.gravity = "down";
      for (const [r, c] of cfg.dark || []) { const t = grid[r][c]; if (t && t.kind === "gem" && !t.special && !t.locked) t.dark = 1; }
      farStart(); putBeings(); foeStart();
      if (cfg.signal) { const free = []; for (let r = 1; r < GRID - 1; r++) for (let c = 0; c < GRID; c++) { const t = inBoard(r, c) ? grid[r][c] : null; if (isMatchable(t) && !t.locked && !ice[r][c] && !fog[r][c]) free.push(t); } if (free.length) free[Math.floor(Math.random() * free.length)].signal = 1; }
    }
    // the place's own turn after a move; says whether tiles moved
    async function placeTurn(notes) {
      const w = cfg.world; let moved = false;
      if (w === "pulsar" || w === "transit" || w === "sunpath") { litPhase++; selected = null; }
      else if (w === "skyturn") {
        if (moveNo % 3 === 0) { cfg.gravity = TURN_DIRS[(moveNo / 3) % 4]; sfx.whoosh(); notes.push(cfg.gravity === "down" ? L("하늘이 돌았어요. 이제 아래로 떨어져요.") : cfg.gravity === "right" ? L("하늘이 돌았어요. 이제 오른쪽으로 떨어져요.") : L("하늘이 돌았어요. 이제 왼쪽으로 떨어져요.")); }
        else if (moveNo % 3 === 2) notes.push(L("다음 수에 하늘이 돌아요."));
      } else if (w === "frost") {
        if (moveNo % 3 === 2) {
          const all = []; let n = 0; for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) { if (ice[r][c]) n++; if (bossFree(r, c)) all.push([r, c]); }
          frostAim = n < 14 && all.length ? shuffled(all).slice(0, 2) : null;
          if (frostAim) notes.push(L("다음 수에 표시된 칸이 얼어요. 먼저 없애면 막을 수 있어요."));
        } else if (moveNo % 3 === 0 && frostAim) {
          for (const [r, c] of frostAim) if (bossFree(r, c)) { ice[r][c] = 1; spawnParticles(c, r, "#DDF0FF", 10); spawnRing(c, r, "#DDF0FF", 1); sfx.crack(); }
          frostAim = null;
        }
      } else if (w === "wormhole" && cfg.holes) {
        const [a, b] = cfg.holes, ta = grid[a[0]][a[1]], tb = grid[b[0]][b[1]];
        if (ta && tb) {
          sfx.warp(); wormT = 1;
          await tween(dur(300), k => { const s = Math.abs(1 - 2 * k), turn = k * 5; if (k > 0.5 && ta.x !== b[1] + 0 || k > 0.5 && ta.y !== b[0]) { ta.x = b[1]; ta.y = b[0]; tb.x = a[1]; tb.y = a[0]; } for (const t of [ta, tb]) { t.scaleX = t.scaleY = Math.max(0.05, s); t.rot = turn * (1 - k); } });
          grid[a[0]][a[1]] = tb; grid[b[0]][b[1]] = ta; for (const [t, p] of [[tb, a], [ta, b]]) { t.x = p[1]; t.y = p[0]; t.scaleX = t.scaleY = 1; t.rot = 0; }
          moved = true; wormT = 0;
        }
      }
      if (await beingTurn(notes)) moved = true;
      if (cfg.foes && !allGoalsDone() && await foeTurn(notes)) moved = true;
      return moved;
    }
    // a wave of damage: marked cells that go are safe, tiles beside a match come out of the dark
    function placeHit(keys) { if (frostAim) { const n = frostAim.length; frostAim = frostAim.filter(([r, c]) => !keys.has(K(r, c))); if (n && !frostAim.length) frostAim = null; } }
    function unveil(r, c) { const t = grid[r][c]; if (!t || !t.dark) return; t.dark = 0; t.scaleX = t.scaleY = 1.3; spawnRing(c, r, "#B9A8FF", 1); spawnParticles(c, r, "#B9A8FF", 6); sfx.unlock(); }

    // ---------- how they look ----------
    function placeUnder(ctx, now) {
      if (!cfg) return; const { pad, cell } = metrics, w = cfg.world, W = cell * GRID;
      if (BEING_OF[w]) beingUnder(ctx, now);
      if (w === "skyturn") {   // star trails turning about the pole
        ctx.save(); ctx.translate(pad + W / 2, pad + W / 2); ctx.beginPath(); ctx.rect(-W / 2, -W / 2, W, W); ctx.clip(); ctx.rotate(now * 0.00006); ctx.lineWidth = 1.4; ctx.lineCap = "round";
        for (let i = 0; i < 26; i++) { const a = i * 2.399, r = W * (0.06 + 0.026 * i); ctx.strokeStyle = i % 3 ? "rgba(150,186,255,0.42)" : "rgba(255,236,200,0.5)"; ctx.beginPath(); ctx.arc(0, 0, r, a, a + 0.75); ctx.stroke(); }
        ctx.restore();
      } else if (w === "wormhole" && cfg.holes) cfg.holes.forEach(([r, c], i) => {
        ctx.save(); ctx.translate(pad + (c + 0.5) * cell, pad + (r + 0.5) * cell); const R = cell * (0.56 + 0.1 * wormT);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, "#000"); g.addColorStop(0.7, i ? "#3A1F6E" : "#123E7A"); g.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fill();
        ctx.rotate((i ? -1 : 1) * now * 0.0016); ctx.strokeStyle = i ? "#C9A6FF" : "#8FC4FF"; ctx.lineWidth = 2; for (let k = 0; k < 3; k++) { ctx.rotate(TAU / 3); ctx.beginPath(); ctx.arc(0, 0, cell * 0.485, 0, 1.45); ctx.stroke(); }
        ctx.restore();
      });
    }
    function placeOver(ctx, now) {
      if (!cfg) return; const { pad, cell } = metrics, w = cfg.world, W = cell * GRID;
      if (BEING_OF[w]) beingOver(ctx, now);
      if (w === "pulsar" || w === "transit" || w === "sunpath") {
        const sun = w === "sunpath";
        for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) if (mask[r][c] && !placeLit(r, c)) { ctx.fillStyle = sun ? "rgba(255,206,120,0.42)" : w === "transit" ? "rgba(2,4,12,0.66)" : "rgba(4,7,20,0.58)"; ctx.fillRect(pad + c * cell, pad + r * cell, cell, cell); }
        ctx.save(); ctx.lineCap = "round";
        if (w === "pulsar") {   // two edges of the beam and a star at its side
          const y0 = pad + PULSAR_ROWS[litPhase % 4] * cell, pu = 0.75 + 0.25 * Math.sin(now * 0.02);
          ctx.globalAlpha = pu; ctx.strokeStyle = "#9CC4FF"; ctx.lineWidth = 2; for (const y of [y0, y0 + 4 * cell]) { ctx.beginPath(); ctx.moveTo(pad, y); ctx.lineTo(pad + W, y); ctx.stroke(); }
          ctx.fillStyle = "#fff"; for (const x of [pad - 1, pad + W + 1]) { ctx.beginPath(); ctx.arc(x, y0 + 2 * cell, 3.5, 0, TAU); ctx.fill(); }
        } else {
          const x = pad + (lastCol() + 1) * cell, y = pad + cell * 0.1, R = cell * (sun ? 0.5 : 0.36);
          if (sun) { const g = ctx.createRadialGradient(x, y, 0, x, y, R * 2.4); g.addColorStop(0, "#FFF7DC"); g.addColorStop(0.35, "#FFD26A"); g.addColorStop(1, "rgba(255,180,60,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R * 2.4, 0, TAU); ctx.fill(); }
          else { ctx.fillStyle = "#05070F"; ctx.strokeStyle = "#FFD9A0"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.fill(); ctx.stroke(); }
          // where it goes next
          const s = lastCol(), d = litPhase % 12 < 6 ? 1 : -1, ax = x + d * (R + cell * 0.36); ctx.strokeStyle = sun ? "#FFE3A3" : "#FFD9A0"; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(ax - d * 4, y - 5); ctx.lineTo(ax + d * 2, y); ctx.lineTo(ax - d * 4, y + 5); ctx.stroke(); void s;
        }
        ctx.restore();
      }
      if (frostAim) { const b0 = boss; try { boss = { kind: "comet", aim: frostAim.map(([r, c]) => ({ r, c })) }; drawBossAim(ctx, now); } finally { boss = b0; } }
    }
    // a tile whose light does not reach us: a dark disc that bends the light around it
    function drawDark(ctx, R, now, seed) {
      const g = ctx.createRadialGradient(0, 0, R * 0.2, 0, 0, R * 1.12); g.addColorStop(0, "#05060E"); g.addColorStop(0.72, "#17142E"); g.addColorStop(0.9, "#4B3F86"); g.addColorStop(1, "rgba(120,100,220,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R * 1.12, 0, TAU); ctx.fill();
      ctx.strokeStyle = "#C9BCFF"; ctx.lineWidth = R * 0.11; ctx.lineCap = "round"; const a = now * 0.0007 + (seed || 0); for (const k of [0, Math.PI]) { ctx.beginPath(); ctx.arc(0, 0, R * 0.92, a + k, a + k + 1.1); ctx.stroke(); }
    }
    function drawSignalMark(ctx, R, now) {
      const k = (now % 1600) / 1600; ctx.save(); ctx.lineWidth = R * 0.12; ctx.strokeStyle = "#FFFFFF";
      for (const o of [0, 0.5]) { const q = (k + o) % 1; ctx.globalAlpha = 1 - q; ctx.beginPath(); ctx.arc(0, 0, R * (0.5 + 0.85 * q), 0, TAU); ctx.stroke(); }
      ctx.globalAlpha = 1; ctx.fillStyle = "#fff"; ctx.strokeStyle = "#0B1424"; ctx.beginPath(); ctx.arc(0, 0, R * 0.17, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore();
    }

    // ---------- the signal: a story of the game's own, told only once our ship is under way ----------
    // 24 pieces; how many can be found depends on how far out the ship is, so the last ones wait at the edge
    const SIGNAL_N = 24;
    const signalMax = (d) => Math.ceil(SIGNAL_N * ((d ? d.zi : 0) + 1) / 14);
    let signalTry = false;
    function signalFor(c, level, d) {
      if (signalTry) return true;
      if (!d || save.voy.act < 3 || c.boss || c.hist || c.mission || (save.signal || 0) >= signalMax(d)) return false;
      return mulberry32(level * 31337 + 7)() < 0.22;
    }
    function signalCaught(r, c) {
      const n = save.signal = Math.min(SIGNAL_N, (save.signal || 0) + 1); save.wallet += 15; persistSave();
      [523, 784, 659].forEach((f, i) => sfx.tone(f, 0.22, "sine", 0.05, i * 0.16)); haptic(30, 2);
      spawnRing(c, r, "#FFFFFF", 2.6); spawnRing(c, r, "#86B6FF", 1.8); spawnFloat(c, r, L`신호 조각 ${n}/${SIGNAL_N}`, "#FFFFFF");
      if (cfg) cfg.sigNew = n;
    }
    const signalStep = (n) => n >= SIGNAL_N ? 4 : n >= 18 ? 3 : n >= 11 ? 2 : n >= 5 ? 1 : 0;
    const signalText = (n) => [
      L("어디서 오는지 알 수 없는 신호예요. 같은 박자가 되풀이돼요."),
      L("잡음 사이로 줄이 보여요. 누군가 그림을 줄마다 나눠 보낸 것 같아요."),
      L("가운데에 밝은 점이 하나 있어요. 둘레에는 고리 같은 선이 있고요."),
      L("고리마다 작은 점이 하나씩 있어요. 여덟 개예요. 어디서 본 모습이에요."),
      L("다 모았어요. 별 하나와 둘레를 도는 여덟 개의 점. 세 번째 점만 파랗게 칠해져 있어요. 우리가 보낸 적 없는 그림이에요.")
    ][signalStep(n)];
    // the picture under the noise: the more pieces, the more of its dots are right
    function paintSignal(cv, n) {
      const s = sizeCanvas(cv); if (!s) return; const { ctx, w, h } = s, NX = 72, NY = 48, dx = w / NX, dy = h / NY, rnd = mulberry32(20261224), p = Math.pow(n / SIGNAL_N, 0.75), cx = NX / 2, cy = NY / 2;
      ctx.fillStyle = "#000"; ctx.fillRect(0, 0, w, h);
      const orb = [5, 8, 11.5, 15, 20, 25, 29.5, 34], ang = [0.6, 2.5, 5.1, 3.6, 0.25, 3.0, 5.75, 2.9], sq = 0.62;
      const dots = orb.map((R, i) => [cx + Math.cos(ang[i]) * R, cy + Math.sin(ang[i]) * R * sq]);
      for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) {
        const px = x + 0.5, py = y + 0.5, d = Math.hypot(px - cx, (py - cy) / sq); let v = 0, blue = 0;
        if (Math.hypot(px - cx, py - cy) < 2.4) v = 1; else { for (const R of orb) if (Math.abs(d - R) < 0.55) v = Math.max(v, 0.3); dots.forEach(([a, b], i) => { if (Math.hypot(px - a, py - b) < (i === 4 || i === 5 ? 1.7 : 1.25)) { v = 1; blue = i === 2 && n >= SIGNAL_N; } }); }
        const a = rnd(), b = rnd(); if (a > p) { v = b > 0.8 ? b * 0.6 : b * 0.1; blue = 0; }
        if (v < 0.04) continue; ctx.fillStyle = blue ? "#4F9BFF" : `rgba(${206},${222},${255},${v.toFixed(2)})`; ctx.fillRect(x * dx, y * dy, dx + 0.4, dy * 0.8);
      }
    }
    function openSignal() {
      const n = save.signal || 0; $("sig-n").innerHTML = `<i>${n}</i> / ${SIGNAL_N}`; $("sig-text").textContent = signalText(n);
      $("sig-note").textContent = n >= SIGNAL_N ? L("신호 이야기는 지어낸 이야기예요. 그림 속 여덟 행성은 진짜고요.") : L("먼 곳으로 나아갈수록 더 많은 조각을 찾을 수 있어요. 신호 이야기는 지어낸 이야기예요.");
      openModal("signal-modal"); requestAnimationFrame(() => paintSignal($("sig-pic"), n));
      save.sigSeen = signalStep(n); persistSave();
    }
    // back at the home: the window opens by itself for the first piece and each time the picture says something new
    function signalMaybe() { const n = save.signal || 0; if (n && (save.sigSeen == null || signalStep(n) > save.sigSeen)) setTimeout(() => { if ($("lobby-screen").classList.contains("active") && !document.querySelector(".modal.show")) openSignal(); }, 900); }
