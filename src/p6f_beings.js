    // =====================================================
    // 9f. THE MADE-UP BEINGS, and the rules of the places they live in. They are fiction and every screen that shows them says so.
    //     mirror (twin):    a swap is copied on the other side of the board; two moths facing each other must be touched in the same move
    //     sandglass (roll): every fourth move up and down change places; seeds roll one cell a move and are home at the lower end
    //     ripple (surf):    every third move a wave turns the three rings of the board; a woken rider goes one ring further out each time
    // =====================================================
    const BEING_OF = { mirror: "twin", sandglass: "roll", ripple: "surf" };
    const BEINGS = {
      twin: { name: L("비추"), home: "ltt9779", say: L("마주 보는 비추를 한 수에 함께 깨웠어요!"),
        text: L("거울 구름 속에 사는 유리 나방이에요. 늘 둘이 마주 보고 앉아 있어요."), tip: L("한쪽을 옮기면 반대쪽도 거울처럼 같이 움직여요. 한 수에 두 비추 모두의 옆에서 천체를 터뜨리면 깨어나 날아가요.") },
      roll: { name: L("또르"), home: "mycn18", say: L("또르가 빛이 되어 날아갔어요!"),
        text: L("가스 구름 속을 굴러다니는 투명한 씨앗이에요. 모래시계의 좁은 목에서 태어나요."), tip: L("또르는 한 수마다 한 칸씩 굴러 내려가요. 네 수마다 위아래가 뒤집히니, 그 전에 아래 끝까지 보내세요. 밑의 천체를 터뜨리면 더 빨리 가요.") },
      surf: { name: L("파도리"), home: "cartwheel", say: L("파도리가 은하 밖으로 날아갔어요!"),
        text: L("은하의 충돌 물결을 타고 다니는 얇은 날개 생물이에요. 평소에는 날개를 접고 자요."), tip: L("옆에서 천체를 터뜨리면 파도리가 깨어나요. 세 수마다 물결이 퍼질 때 깨어난 파도리는 한 겹씩 바깥으로 나가요.") }
    };
    let mirrorQ = [], beingWave = 0, beingFlip = 0;
    const beingOf = () => cfg && BEING_OF[cfg.world];
    const isBeing = (t) => !!t && t.kind === "alien" && !t.foe;   // visitors of the unknown universe (foe) keep their own account in p6m_unknown.js
    const beingCells = () => { const o = []; for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) if (isBeing(grid[r][c])) o.push([r, c]); return o; };
    const beingLeft = () => goalRemaining("alien") - beingCells().length / (cfg.world === "mirror" ? 2 : 1);
    const freeGem = (r, c) => inBoard(r, c) && isMatchable(grid[r][c]) && !grid[r][c].locked && !ice[r][c] && !grid[r][c].signal;
    const ringOf = (r, c) => Math.max(Math.abs(r - 3.5), Math.abs(c - 3.5)) - 0.5;   // 0 the hole, 1..3 the rings
    function ringCells(n) {
      const a = 3 - n, b = 4 + n, o = [];
      for (let c = a; c <= b; c++) o.push([a, c]); for (let r = a + 1; r <= b; r++) o.push([r, b]); for (let c = b - 1; c >= a; c--) o.push([b, c]); for (let r = b - 1; r > a; r--) o.push([r, a]);
      return o;
    }
    function makeBeing(r, c, who, more) { const t = grid[r][c]; Object.assign(t, { kind: "alien", gemId: -1, special: null, who, pin: who === "roll" ? 0 : 1, hitMove: -1, awake: 0 }, more); t.scaleX = t.scaleY = 0.3; return t; }
    function putBeings() {
      const who = beingOf(); if (!who) return; if (farOn()) { farPut(); return; }
      const free = shuffled(Array.from({ length: GRID * GRID }, (_, i) => [i >> 3, i & 7]));
      if (who === "twin") for (const [r, c] of free) { if (beingCells().length >= 4 || beingLeft() < 1) break; if (c > 2 || r < 1 || r > 6 || !freeGem(r, c) || !freeGem(r, 7 - c) || beingCells().some(([y]) => Math.abs(y - r) < 2)) continue; makeBeing(r, c, who, { side: 1 }); makeBeing(r, 7 - c, who, { side: -1 }); }
      if (who === "roll") for (const [r, c] of free) { if (beingCells().length >= 2 || beingLeft() < 1) break; if (r === (cfg.gravity === "up" ? 4 : 3) && c > 1 && c < 6 && freeGem(r, c)) makeBeing(r, c, who); }
      if (who === "surf") for (const [r, c] of free) { if (beingCells().length >= 3 || beingLeft() < 1) break; if (ringOf(r, c) === 1 && freeGem(r, c) && !beingCells().some(([y, x]) => Math.abs(y - r) + Math.abs(x - c) < 2)) makeBeing(r, c, who); }
    }
    function beingHome(r, c, word) {
      progress.alien = (progress.alien || 0) + 1; score += 200; sfx.probe(); [659, 880, 1175].forEach((f, i) => sfx.tone(f, 0.2, "sine", 0.05, i * 0.09)); haptic(28, 2);
      spawnRing(c, r, "#FFCB57", 2.2); spawnParticles(c, r, "#FFE3A3", 16); if (word !== false) spawnFloat(c, r, BEINGS[beingOf()].name, "#FFCB57"); updateHUD();
    }
    // something was cleared right beside it, or it was hit itself
    function touchBeing(r, c) {
      const t = inBoard(r, c) ? grid[r][c] : null; if (t && t.foe) { foeTouch(t, r, c); return; } if (!isBeing(t) || t.who === "roll" || t.hitMove === moveNo) return;
      if (farOn()) farTouch(t, r, c); t.hitMove = moveNo; t.scaleX = t.scaleY = 1.22; spawnRing(c, r, "#FFCB57", 1.1);
      if (t.who === "surf" && !t.awake) { t.awake = 1; sfx.unlock(); spawnParticles(c, r, "#9FD8FF", 8); }
    }
    // seeds that reached the lower end; called whenever landers are looked for
    function collectSeeds() {
      if (!cfg || cfg.world !== "sandglass") return 0; let n = 0;
      for (const line of gravLines()) { if (!line.length) continue; const [r, c] = line[0], t = grid[r][c]; if (isBeing(t) && !t.falling) { grid[r][c] = null; beingHome(r, c); n++; } }
      return n;
    }
    // ---------- the mirror ----------
    function mirrorPair(a, b) {
      if (!cfg || cfg.world !== "mirror") return null;
      const x = { r: a.r, c: GRID - 1 - a.c }, y = { r: b.r, c: GRID - 1 - b.c }; if (x.r === b.r && x.c === b.c) return null;
      return inBoard(x.r, x.c) && inBoard(y.r, y.c) && isMovable(grid[x.r][x.c]) && isMovable(grid[y.r][y.c]) ? { a: x, b: y } : null;
    }
    // new tiles are mostly the same on both sides, or the copied swap would soon be of no use
    function mirrorGem(c) {
      const q = mirrorQ[c] || (mirrorQ[c] = []), o = mirrorQ[GRID - 1 - c] || (mirrorQ[GRID - 1 - c] = []);
      if (q.length && Math.random() < 0.8) return q.shift();
      q.length = 0; const g = randGem(); o.push(g); if (o.length > 6) o.shift(); return g;
    }
    // ---------- the place's turn ----------
    async function beingTurn(notes) {
      const who = beingOf(); if (!who) return false; if (farOn()) return farTurn(notes); let moved = false;
      if (who === "twin") {
        const out = [];
        for (const [r, c] of beingCells()) if (c < 4) { const t = grid[r][c], o = grid[r][7 - c]; if (isBeing(o) && t.hitMove === moveNo && o.hitMove === moveNo) out.push([r, c, t, o]); else if (t.hitMove === moveNo || isBeing(o) && o.hitMove === moveNo) notes.push(L("비추는 둘을 한 수에 함께 깨워야 해요.")); }
        if (out.length) {
          await tween(dur(360), k => { for (const [r, , t, o] of out) { t.y = o.y = r - k * 0.8; t.alpha = o.alpha = 1 - k; t.scaleX = t.scaleY = o.scaleX = o.scaleY = 1 + k * 0.4; } });
          for (const [r, c] of out) { beingHome(r, c); spawnRing(7 - c, r, "#FFCB57", 2.2); spawnParticles(7 - c, r, "#FFE3A3", 16); grid[r][c] = grid[r][7 - c] = null; }
          notes.push(BEINGS.twin.say); await collapseAndRefill(); putBeings(); moved = true;
        }
      } else if (who === "roll") {
        const list = [];
        for (const line of gravLines()) for (let i = 1; i < line.length; i++) {   // from the lower end up, so that two in a column both move
          const [r, c] = line[i], [y, x] = line[i - 1], t = grid[r][c], o = grid[y][x]; if (!isBeing(t) || isBeing(o) || !isMovable(o) || ice[y][x]) continue;
          grid[y][x] = t; grid[r][c] = o; list.push({ t, fx: c, fy: r, tx: x, ty: y }, { t: o, fx: x, fy: y, tx: c, ty: r });
        }
        if (list.length) { sfx.swap(); await animateMoves(list, 210); }
        if (collectSeeds()) { notes.push(BEINGS.roll.say); await collapseAndRefill(); }
        if (moveNo % 4 === 0) {
          cfg.gravity = cfg.gravity === "up" ? "down" : "up"; selected = null; sfx.warp(); haptic(24); shakeT = 0.1;
          await tween(dur(420), k => { beingFlip = Math.sin(Math.PI * k); }); beingFlip = 0;
          notes.push(cfg.gravity === "up" ? L("모래시계가 뒤집혔어요. 이제 위로 떨어져요.") : L("모래시계가 뒤집혔어요. 이제 아래로 떨어져요.")); collectSeeds();
        } else if (moveNo % 4 === 3) notes.push(L("다음 수에 모래시계가 뒤집혀요."));
        await collapseAndRefill(); putBeings(); moved = true;
      } else if (moveNo % 3 === 0) {
        sfx.nuke(); haptic(30); const t0 = dur(210);
        for (let n = 1; n <= 3; n++) {
          const cells = ringCells(n).filter(([r, c]) => inBoard(r, c) && grid[r][c] && !grid[r][c].pin), tiles = cells.map(([r, c]) => grid[r][c]), N = cells.length, d = n % 2 ? 1 : N - 1, list = [];
          rings.push({ x: 4, y: 4, color: "#9FD8FF", r: n * 0.8, maxR: n + 0.9, life: 1 });
          cells.forEach(([r, c], i) => { const [y, x] = cells[(i + d) % N]; grid[y][x] = tiles[i]; list.push({ t: tiles[i], fx: c, fy: r, tx: x, ty: y }); });
          await animateMoves(list, 210);
        }
        void t0; const list = [];
        for (const [r, c] of beingCells().filter(([r, c]) => grid[r][c].awake).sort((a, b) => ringOf(...b) - ringOf(...a))) {
          const t = grid[r][c], n = ringOf(r, c);
          if (n >= 3) { const dx = Math.sign(c - 3.5) * (Math.abs(c - 3.5) > 3 ? 1 : 0), dy = Math.sign(r - 3.5) * (Math.abs(r - 3.5) > 3 ? 1 : 0); await tween(dur(280), k => { t.x = c + dx * k * 0.7; t.y = r + dy * k * 0.7; t.alpha = 1 - k; }); grid[r][c] = null; beingHome(r, c); notes.push(BEINGS.surf.say); continue; }
          const opt = shuffled([[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]).find(([y, x]) => inBoard(y, x) && ringOf(y, x) === n + 1 && grid[y][x] && !grid[y][x].pin && grid[y][x].kind === "gem" && !grid[y][x].locked && !list.some(m => m.t === grid[y][x]));
          if (!opt) continue; const [y, x] = opt, o = grid[y][x]; grid[y][x] = t; grid[r][c] = o; list.push({ t, fx: c, fy: r, tx: x, ty: y }, { t: o, fx: x, fy: y, tx: c, ty: r });
        }
        await animateMoves(list, 260); await collapseAndRefill(); putBeings(); moved = true;
      } else if (moveNo % 3 === 2) notes.push(L("다음 수에 충돌 물결이 퍼져요."));
      return moved;
    }
    // ---------- how they look ----------
    function drawBeing(c, who, s, now, p) {
      const t = now / 1000 + ((p.seed || 0) % 97) * 0.13, lit = who === "roll" || p.awake || p.hitMove === moveNo && moveNo > 0;
      c.save(); c.lineCap = "round"; const col = lit ? "255,203,87" : "134,182,255", gl = c.createRadialGradient(0, 0, 0, 0, 0, s * 0.5); gl.addColorStop(0, `rgba(${col},0.52)`); gl.addColorStop(1, `rgba(${col},0)`); c.fillStyle = gl; c.beginPath(); c.arc(0, 0, s * 0.5, 0, TAU); c.fill();
      if (FAR_DRAW[who]) FAR_DRAW[who](c, s, t, p);
      else if (who === "twin") {
        c.scale(p.side || 1, 1); const f = 0.86 + 0.14 * Math.sin(t * 3);
        for (const [up, a] of [[-1, 1], [1, 0.72]]) {
          const w = c.createLinearGradient(0, 0, s * 0.44, up * s * 0.36); w.addColorStop(0, "rgba(255,255,255,0.95)"); w.addColorStop(0.45, "rgba(150,205,255,0.78)"); w.addColorStop(1, "rgba(190,150,255,0.55)"); c.fillStyle = w; c.strokeStyle = "rgba(255,255,255,0.95)"; c.lineWidth = s * 0.024;
          c.beginPath(); c.moveTo(-s * 0.06, 0); c.bezierCurveTo(s * 0.05, up * s * 0.44 * a, s * 0.46 * f, up * s * 0.48 * a, s * 0.42 * f, up * s * 0.1); c.quadraticCurveTo(s * 0.2, up * s * 0.02, -s * 0.06, 0); c.fill(); c.stroke();
          c.lineWidth = s * 0.014; c.beginPath(); c.moveTo(0, 0); c.lineTo(s * 0.3 * f, up * s * 0.27 * a); c.stroke();
        }
        const b = c.createLinearGradient(0, -s * 0.3, 0, s * 0.34); b.addColorStop(0, "#fff"); b.addColorStop(1, "#7FB2FF"); c.fillStyle = b; c.beginPath(); c.ellipse(-s * 0.08, 0, s * 0.065, s * 0.27, 0, 0, TAU); c.fill();
        c.strokeStyle = "#fff"; c.lineWidth = s * 0.02; for (const y of [-1, 1]) { c.beginPath(); c.moveTo(-s * 0.09, -s * 0.24); c.quadraticCurveTo(-s * 0.2, -s * 0.4, -s * (0.27 + 0.05 * y), -s * (0.3 + 0.05 * y)); c.stroke(); }
        c.fillStyle = lit ? "#FFCB57" : "#DDF0FF"; c.beginPath(); c.arc(-s * 0.08, -s * 0.12, s * 0.055, 0, TAU); c.fill();
      } else if (who === "roll") {
        c.scale(1, p.up ? -1 : 1); c.strokeStyle = "rgba(255,225,170,0.95)"; c.lineWidth = s * 0.028;
        for (let i = -1; i < 2; i++) { c.beginPath(); c.moveTo(i * s * 0.12, -s * 0.22); c.quadraticCurveTo(i * s * 0.16 + Math.sin(t * 4 + i) * s * 0.05, -s * 0.32, i * s * 0.19 + Math.sin(t * 4 + i + 1) * s * 0.06, -s * 0.42); c.stroke(); }
        const b = c.createRadialGradient(-s * 0.1, -s * 0.06, s * 0.02, 0, s * 0.04, s * 0.34); b.addColorStop(0, "rgba(255,255,255,0.95)"); b.addColorStop(0.35, "rgba(255,190,110,0.6)"); b.addColorStop(0.8, "rgba(255,110,70,0.5)"); b.addColorStop(1, "rgba(255,220,180,0.95)"); c.fillStyle = b; c.beginPath(); c.arc(0, s * 0.05, s * 0.32, 0, TAU); c.fill(); c.strokeStyle = "rgba(255,240,215,0.95)"; c.lineWidth = s * 0.022; c.stroke();
        c.save(); c.translate(0, s * 0.05); c.rotate(t * 1.4); for (let i = 0; i < 3; i++) { c.rotate(TAU / 3); c.fillStyle = "rgba(255,236,190,0.92)"; c.beginPath(); c.ellipse(s * 0.1, 0, s * 0.09, s * 0.035, 0.5, 0, TAU); c.fill(); } c.restore();
        c.fillStyle = "#FFE9B0"; c.beginPath(); c.arc(0, s * 0.05, s * 0.06, 0, TAU); c.fill(); c.fillStyle = "#FFCB57"; c.beginPath(); c.moveTo(-s * 0.08, s * 0.4); c.lineTo(s * 0.08, s * 0.4); c.lineTo(0, s * 0.48); c.fill();
      } else {
        const o = p.awake ? 1 : 0.42, f = Math.sin(t * (p.awake ? 5 : 1.6)) * (p.awake ? 0.1 : 0.03);
        for (const sd of [-1, 1]) {
          const w = c.createLinearGradient(0, 0, sd * s * 0.46, 0); w.addColorStop(0, "rgba(235,245,255,0.98)"); w.addColorStop(0.5, "rgba(110,190,255,0.88)"); w.addColorStop(1, p.awake ? "rgba(255,160,210,0.92)" : "rgba(120,150,255,0.85)"); c.fillStyle = w; c.strokeStyle = "rgba(235,245,255,0.95)"; c.lineWidth = s * 0.022;
          c.beginPath(); c.moveTo(0, -s * 0.24); c.bezierCurveTo(sd * s * 0.2 * o, -s * 0.26, sd * s * 0.4 * (o + 0.12), -s * (0.2 + f), sd * s * 0.48 * (o + 0.06), s * (0.04 - f * 1.5)); c.quadraticCurveTo(sd * s * 0.22 * (o + 0.2), s * 0.06, 0, s * 0.22); c.closePath(); c.fill(); c.stroke();
          c.fillStyle = "#fff"; for (let i = 1; i < 4; i++) { c.beginPath(); c.arc(sd * s * 0.1 * i * (o + 0.1), -s * (0.1 - i * 0.018), s * 0.018, 0, TAU); c.fill(); }
        }
        c.strokeStyle = "rgba(200,230,255,0.95)"; c.lineWidth = s * 0.026; c.beginPath(); c.moveTo(0, s * 0.18); c.quadraticCurveTo(Math.sin(t * 3) * s * 0.08, s * 0.32, Math.sin(t * 3 + 1) * s * 0.1, s * 0.46); c.stroke();
        c.fillStyle = lit ? "#FFCB57" : "#BFE0FF"; c.beginPath(); c.ellipse(0, -s * 0.08, s * 0.05, s * 0.09, 0, 0, TAU); c.fill();
      }
      c.restore();
    }
    // how many moves are left before the place does its thing: gold lights that go out one by one
    function beingCount(ctx, x, y, n, all, q) { for (let i = 0; i < all; i++) { ctx.beginPath(); ctx.arc(x + (i - (all - 1) / 2) * q * 3, y, q, 0, TAU); if (i < n) { ctx.fillStyle = "#FFCB57"; ctx.fill(); } else { ctx.strokeStyle = "#8A6A2E"; ctx.lineWidth = 1.5; ctx.stroke(); } } }
    function beingUnder(ctx, now) {
      if (farOn()) { farUnder(ctx, now); return; }
      const { pad, cell } = metrics, w = cfg.world, W = cell * GRID;
      if (w === "mirror") { const g = ctx.createLinearGradient(0, pad, 0, pad + W); g.addColorStop(0, "rgba(210,232,255,0)"); g.addColorStop(0.5, "rgba(210,232,255,0.95)"); g.addColorStop(1, "rgba(210,232,255,0)"); ctx.fillStyle = g; ctx.fillRect(pad + W / 2 - 1, pad, 2, W); if (selected && inBoard(selected.r, 7 - selected.c)) { ctx.strokeStyle = "#BFD8FF"; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(pad + (7 - selected.c) * cell + 1.5, pad + selected.r * cell + 1.5, cell - 3, cell - 3, 8); ctx.stroke(); } }
      else if (w === "sandglass") {
        const up = cfg.gravity === "up"; for (const [r, on] of [[0, up], [7, !up]]) { const y = pad + (r ? W : 0), g = ctx.createLinearGradient(0, y, 0, y + (r ? -1 : 1) * cell * 0.9); g.addColorStop(0, on ? "rgba(255,203,87,0.45)" : "rgba(134,182,255,0.16)"); g.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = g; ctx.fillRect(pad, Math.min(y, y + (r ? -1 : 1) * cell * 0.9), W, cell * 0.9); }
        const n = 4 - moveNo % 4; for (const x of [pad + cell, pad + W - cell]) { ctx.save(); ctx.translate(x, pad + W / 2); if (beingFlip) ctx.rotate(beingFlip * Math.PI); ctx.strokeStyle = "#FFCB57"; ctx.lineWidth = 2; const a = cell * 0.24, b = cell * 0.34; ctx.beginPath(); ctx.moveTo(-a, -b); ctx.lineTo(a, -b); ctx.lineTo(-a, b); ctx.lineTo(a, b); ctx.closePath(); ctx.stroke(); ctx.restore(); beingCount(ctx, x, pad + W / 2 + cell * 0.62, n, 4, cell * 0.06); }
      } else if (w === "ripple") {
        const x = pad + W / 2, y = pad + W / 2, n = 3 - moveNo % 3, g = ctx.createRadialGradient(x, y, 0, x, y, cell); g.addColorStop(0, "#FFF3D2"); g.addColorStop(0.3, "#FFC27A"); g.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, cell * (0.84 + 0.05 * Math.sin(now * 0.003) + (3 - n) * 0.05), 0, TAU); ctx.fill(); beingCount(ctx, x, y + cell * 0.72, n, 3, cell * 0.065);
      }
    }
    function beingOver(ctx, now) {
      if (farOn()) farOver(ctx, now); foeOver(ctx, now); if (farOn()) return;
      if (cfg.world !== "ripple" || busy || moveNo % 3 !== 2) return;   // the next move brings the wave: which way each ring will turn
      const { pad, cell } = metrics, x = pad + cell * 4, y = x; ctx.save(); ctx.strokeStyle = ctx.fillStyle = "#FFCB57"; ctx.lineWidth = 2;
      for (let n = 1; n < 4; n++) { const R = (n + 0.5) * cell, d = n % 2 ? 1 : -1; for (let k = 0; k < 4; k++) { const a = now * 0.0006 * d + k * TAU / 4, h = a + d * Math.PI / 2, px = x + R * Math.cos(a), py = y + R * Math.sin(a); ctx.beginPath(); ctx.arc(x, y, R, d > 0 ? a - 0.35 : a, d > 0 ? a : a + 0.35); ctx.stroke(); ctx.beginPath(); ctx.moveTo(px + 7 * Math.cos(h), py + 7 * Math.sin(h)); ctx.lineTo(px + 5 * Math.cos(h + 2.3), py + 5 * Math.sin(h + 2.3)); ctx.lineTo(px + 5 * Math.cos(h - 2.3), py + 5 * Math.sin(h - 2.3)); ctx.fill(); } }
      ctx.restore();
    }
    // the first time: a card that shows the being and says it is made up
    function beingIntro() {
      if (cfg && cfg.sent) { sentIntro(); return; }
      const who = beingOf(); if (!who || storyOff() || save.seenWorld["b_" + who]) { foeIntro(); return; }
      save.seenWorld["b_" + who] = 1; persistSave(); const b = BEINGS[who];
      setTimeout(() => showStory({ year: b.thing ? L("이곳의 규칙") : L("상상의 생물"), title: b.name, text: b.text + " " + b.tip, extra: b.thing ? "" : L("장소는 진짜이고, 생물은 지어낸 것이에요."), art: "being", key: who, btn: L("퍼즐 시작") }), 1400);
    }

