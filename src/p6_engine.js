
    // =====================================================
    // 9. PUZZLE ENGINE
    // =====================================================
    const boardCanvas = document.getElementById("board-canvas");
    const bCtx = boardCanvas.getContext("2d");
    let metrics = { size: 320, pad: 6, cell: 38 };
    let grid = [], mask = [], ice = [], mark = [];
    let particles = [], beams = [], rings = [], planes = [], floatTexts = [];
    let cfg = null, movesLeft = 0, movesTotal = 0, score = 0, fever = 0;
    let progress = null, spawnedProbes = 0;
    let selected = null, drag = null, busy = false, roundEnded = false;
    let hintPair = [], hintTimer = null, armedTool = null;
    let moveNo = 0;   // moves made this level: the place takes its turn after each
    function spendMove() { moveNo++; movesLeft--; }
    let shakeT = 0, flashT = 0;
    let absorbFx = [];
    let fog = [], boss = null, bossBonus = 0, binaryActive = 0, banners = [];
    function diamondKeys(r0, c0, rad) {
      const out = [];
      for (let r = r0 - rad; r <= r0 + rad; r++) for (let c = c0 - rad; c <= c0 + rad; c++) {
        if (Math.abs(r - r0) + Math.abs(c - c0) <= rad && r >= 0 && r < GRID && c >= 0 && c < GRID) out.push(K(r, c));
      }
      return out;
    }

    // game clock: runs at double speed while the player fast-forwards a scene (finger held down, see holdFF)
    let vT = 0, vLast = performance.now(), vRate = 1;
    function vnow() { const r = performance.now(); vT += (r - vLast) * vRate; vLast = r; return vT; }
    const wait = (ms) => tween(ms, () => {});
    const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
    const easeInOutQuad = (t) => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    const easeInOutCubic = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const easeOutBack = (t, s = 1.4) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);
    // gravity: direction tiles settle toward, as [dr, dc]
    const gdir = () => cfg && cfg.gravity === "left" ? [0, -1] : cfg && cfg.gravity === "right" ? [0, 1] : cfg && cfg.gravity === "up" ? [-1, 0] : [1, 0];
    // each line runs from the cell where tiles settle back toward the side new tiles come from
    function gravLines() {
      const g = (cfg && cfg.gravity) || "down", out = [];
      if (g === "down") for (let c = 0; c < GRID; c++) { const a = []; for (let r = GRID - 1; r >= 0; r--) if (mask[r][c]) a.push([r, c]); out.push(a); }
      else if (g === "up") for (let c = 0; c < GRID; c++) { const a = []; for (let r = 0; r < GRID; r++) if (mask[r][c]) a.push([r, c]); out.push(a); }
      else if (g === "right") for (let r = 0; r < GRID; r++) { const a = []; for (let c = GRID - 1; c >= 0; c--) if (mask[r][c]) a.push([r, c]); out.push(a); }
      else for (let r = 0; r < GRID; r++) { const a = []; for (let c = 0; c < GRID; c++) if (mask[r][c]) a.push([r, c]); out.push(a); }
      return out;
    }
    const anyFalling = () => { for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) if (grid[r][c] && grid[r][c].falling) return true; return false; };
    // binary stars: only the lit half of the board can be played
    const litCell = (r, c) => !cfg || (cfg.binary ? (c < GRID / 2) === (binaryActive === 0) : placeLit(r, c));
    const bossCell = (r, c) => boss && r >= boss.r && r <= boss.r + 1 && c >= boss.c && c <= boss.c + 1;
    const nearBoss = (r, c) => boss && boss.hp > 0 && r >= boss.r - 1 && r <= boss.r + 2 && c >= boss.c - 1 && c <= boss.c + 2;
    // every running tween is stepped at the start of the main loop, so what it moves is drawn in the same frame, not one frame late
    const tweens = new Set(); let frameT = -1e9;
    function runTweens() {
      frameT = vnow();
      for (const w of [...tweens]) {
        const k = Math.min(1, (vnow() - w.s) / Math.max(1, w.ms));
        try { w.step(k); } catch (e) { console.warn(e); }
        if (k >= 1) { tweens.delete(w); w.res(); }
      }
    }
    function tween(ms, step) {
      // one that follows another counts from the start of the frame, not from when that frame was finished drawing
      const n = vnow(), s = n - frameT < 34 ? frameT : n;
      return new Promise(res => { tweens.add({ s, ms, step, res }); });
    }
    const K = (r, c) => r + "," + c;
    const parseK = (k) => k.split(",").map(Number);
    const inBoard = (r, c) => r >= 0 && r < GRID && c >= 0 && c < GRID && mask[r][c];
    const isMatchable = (t) => t && t.kind === "gem" && !t.special && !t.dark;
    const isMovable = (t) => t && t.kind !== "rock" && t.kind !== "cloud" && !t.locked && !t.pin;
    const settled = (t) => t && !t.falling;

    function resizeBoard() {
      const stage = boardCanvas.parentElement.getBoundingClientRect();
      const size = Math.max(240, Math.floor(Math.min(stage.width, stage.height, 480)));
      const dpr = Math.min(devicePixelRatio || 1, 2);
      boardCanvas.width = size * dpr; boardCanvas.height = size * dpr;
      boardCanvas.style.width = size + "px"; boardCanvas.style.height = size + "px";
      boardCanvas.parentElement.style.setProperty("--board-w", (size + 14) + "px");
      bCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const pad = 6;
      metrics = { size, pad, cell: (size - pad * 2) / GRID };
    }

    // the header grows and shrinks with its goals and the hint line with its text: the board follows the room that is left
    if (window.ResizeObserver) new ResizeObserver(() => { const b = boardCanvas.parentElement.getBoundingClientRect(); if (b.width > 0 && Math.abs(Math.max(240, Math.floor(Math.min(b.width, b.height, 480))) - metrics.size) > 1) resizeBoard(); }).observe(boardCanvas.parentElement);

    function newTile(kind, gemId, r, c) {
      return { kind, gemId, special: null, hp: 1, locked: false, seed: (Math.random() * 1e9) | 0, x: c, y: r, vy: 0, scaleX: 1, scaleY: 1, alpha: 1, highlight: 0, falling: false, delay: 0, hopT: 0, hop: 0 };
    }
    const randGem = () => Math.floor(Math.random() * (cfg ? cfg.colors : 5));
    function countProbesOnBoard() {
      let n = 0;
      for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) if (grid[r][c] && grid[r][c].kind === "probe") n++;
      return n;
    }
    function spawnTile(r, c) {
      // probes keep coming while the goal still needs them: what is already home or on the board is subtracted,
      // so a probe can never be "used up" by being lost, and with none on the board the next one comes quickly
      const onBoard = cfg && cfg.probes ? countProbesOnBoard() : 0;
      const needP = cfg && cfg.probes ? cfg.probes - (progress ? progress.probe || 0 : 0) - onBoard : 0;
      if (needP > 0 && onBoard < 2 && Math.random() < (onBoard === 0 ? 0.45 : 0.18)) {
        spawnedProbes++;
        return newTile("probe", -1, r, c);
      }
      const t = newTile("gem", cfg && cfg.world === "mirror" ? mirrorGem(c) : randGem(), r, c);
      // meteor-shower bonus level: special blocks keep falling in
      if (cfg && cfg.shower && !roundEnded && Math.random() < 0.07) t.special = ["row", "column", "plane", "bomb"][Math.floor(Math.random() * 4)];
      return t;
    }

    function buildBoard() {
      mask = cfg.mask.map(row => [...row]);
      grid = Array.from({ length: GRID }, () => Array(GRID).fill(null));
      ice = Array.from({ length: GRID }, () => Array(GRID).fill(0));
      fog = Array.from({ length: GRID }, () => Array(GRID).fill(0));
      particles = []; beams = []; rings = []; planes = []; floatTexts = []; banners = []; shards = []; cine = []; decals = []; cineDelay.clear(); cineHold = 0; probePreview = null; fxTimers.length = 0;
      leaveOff(true);
      fxSeenFlush();
      spawnedProbes = 0; binaryActive = 0; bossBonus = 0; flashT = 0;
      boss = cfg.boss ? { ...cfg.boss, thrown: new Set(), dusty: new Set(), aim: null, blocked: 0, split: 0, spin: 0, left: null, max: cfg.boss.hp, turn: 0, flash: 0, alive: 1 } : null;
      moveNo = 0; cfg._turnMark = 0; mirrorQ = []; beingFlip = 0; drones = []; swapPick = null; cfg._cloudHit = 0;
      for (const [r, c, l] of cfg.ice) ice[r][c] = l;
      mark = Array.from({ length: GRID }, () => Array(GRID).fill(0));
      if (cfg.mission) for (const [r, c, hp] of cfg.mission.cells) mark[r][c] = hp;
      beepAnim = [];
      for (const [r, c] of (cfg.fog || [])) fog[r][c] = 1;
      const cloudSet = new Set((cfg.clouds || []).map(([r, c]) => K(r, c)));
      const rockSet = new Map(cfg.rocks.map(([r, c, hp]) => [K(r, c), hp]));
      const lockSet = new Set(cfg.locks.map(([r, c]) => K(r, c)));
      for (let r = 0; r < GRID; r++) {
        for (let c = 0; c < GRID; c++) {
          if (!mask[r][c]) continue;
          let t;
          if (rockSet.has(K(r, c))) { t = newTile("rock", -1, r, c); t.hp = rockSet.get(K(r, c)); }
          else if (cloudSet.has(K(r, c))) t = newTile("cloud", -1, r, c);
          else {
            let g, tries = 0;
            const same = (rr, cc) => inBoard(rr, cc) && grid[rr][cc] && grid[rr][cc].kind === "gem" && grid[rr][cc].gemId;
            const twin = cfg.world === "mirror" && c > 3 ? same(r, GRID - 1 - c) : null;   // the right half copies the left one, most of the time
            do { g = twin != null && twin !== false && tries < 1 && Math.random() < 0.88 ? twin : randGem(); tries++; } while (tries < 40 && (
              (same(r, c - 1) === g && same(r, c - 2) === g) ||
              (same(r - 1, c) === g && same(r - 2, c) === g) ||
              (same(r - 1, c) === g && same(r, c - 1) === g && same(r - 1, c - 1) === g)));
            t = newTile("gem", g, r, c);
            if (lockSet.has(K(r, c))) t.locked = true;
          }
          const g = cfg.gravity || "down";
          if (g === "down") t.y = r - (GRID + 0.6) - c * 0.15;
          else if (g === "right") t.x = c - (GRID + 0.6) - r * 0.15;
          else t.x = c + (GRID + 0.6) + r * 0.15;
          t.falling = true; t.delay = (GRID - 1 - (g === "down" ? r : g === "right" ? c : GRID - 1 - c)) * 0.012;
          grid[r][c] = t;
        }
      }
      if (cfg.probes) {
        const tops = [];
        for (const line of gravLines().slice(1, -1)) { const cell = line[line.length - 1]; if (cell) { const [r, c] = cell; if (grid[r][c] && grid[r][c].kind === "gem" && !grid[r][c].locked) tops.push([r, c]); } }
        if (tops.length) {
          const [r, c] = tops[Math.floor(Math.random() * tops.length)];
          const p = newTile("probe", -1, r, c); p.x = grid[r][c].x; p.y = grid[r][c].y; p.delay = grid[r][c].delay; p.falling = true; grid[r][c] = p; spawnedProbes = 1;
        }
      }
      // the new tiles are still dropping in: check playability as if they had landed (match checks skip falling tiles,
      // which used to make every fresh board look stuck and drop a laser on it)
      const drop = []; for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) { const t = grid[r][c]; if (t && t.falling) { drop.push(t); t.falling = false; } }
      placeStart();
      ensurePlayable(true);
      for (const t of drop) t.falling = true;
    }

    // ---------- VFX ----------
    function spawnParticles(c, r, color, n = 10) {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * TAU, sp = 0.04 + Math.random() * 0.1;
        particles.push({ x: c + 0.5, y: r + 0.5, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, size: 1.8 + Math.random() * 2.6, color, life: 1 });
      }
    }
    const spawnRing = (c, r, color, maxR = 1.6) => rings.push({ x: c + 0.5, y: r + 0.5, color, r: 0.25, maxR, life: 1 });
    const spawnBeam = (r, c, kind, toR = null, toC = null, color = "#7FD4D8") => beams.push({ r, c, kind, toR, toC, color, life: 1 });
    const spawnFloat = (c, r, text, color = "#F0D394") => floatTexts.push({ x: c + 0.5, y: r + 0.4, text, color, life: 1 });

    function updatePhysics(dt) {
      if (!grid.length) return;
      dt *= vRate;
      const sp = Math.max(0.55, speedScale), low = cfg && cfg.lowgrav;
      // the Moon falls only a little slower than elsewhere (it used to be about three times slower, which felt broken); its lightness shows in a higher, floatier hop on landing
      const gAcc = (low ? 34 : 44) / sp, vMax = (low ? 17 : 21) / sp;
      const vert = !cfg || !cfg.gravity || cfg.gravity === "down" || cfg.gravity === "up", up = !!cfg && cfg.gravity === "up";
      for (let i = 0; i < GRID; i++) for (let c = 0; c < GRID; c++) { const r = up ? i : GRID - 1 - i;   // from the bottom up: a tile can then keep its distance from the one below
        const t = grid[r][c]; if (!t) continue;
        if (t.falling) {
          if (t.delay > 0) t.delay -= dt;
          else {
            const dx = c - t.x, dy = r - t.y, d = Math.hypot(dx, dy);
            t.vy = Math.min(vMax, t.vy + gAcc * dt);
            const step = t.vy * dt;
            if (d <= step || d < 1e-4) {
              // landing: a squash along the fall and a small hop back
              const imp = t.vy; t.x = c; t.y = r; t.vy = 0; t.falling = false;
              const k = Math.min(0.17, 0.04 + imp * 0.007);
              if (vert) { t.scaleX = 1 + k; t.scaleY = 1 - k; } else { t.scaleX = 1 - k; t.scaleY = 1 + k; }
              t.hop = low ? Math.min(0.26, 0.08 + imp * 0.011) : Math.min(0.13, imp * 0.0065); t.hopT = 1;
            } else {
              const oy = t.y; t.x += dx / d * step; t.y += dy / d * step;
              const u = vert && !up && r + 1 < GRID ? grid[r + 1][c] : null;   // never closer than one cell to the tile below it in the same column
              if (u && Math.abs(u.x - t.x) < 0.3 && t.y > u.y - 1) { t.y = Math.max(oy, u.y - 1); t.vy = Math.min(t.vy, Math.max(3, u.vy || 0)); }
              const v = up && r > 0 ? grid[r - 1][c] : null; if (v && !v.pin && Math.abs(v.x - t.x) < 0.3 && t.y < v.y + 1) { t.y = Math.min(oy, v.y + 1); t.vy = Math.min(t.vy, Math.max(3, v.vy || 0)); }
            }
          }
        }
        if (t.hopT > 0) t.hopT = Math.max(0, t.hopT - dt * (low ? 3.2 : 6));   // on the Moon the hop hangs a moment longer
        t.scaleX += (1 - t.scaleX) * Math.min(1, dt * 15);
        t.scaleY += (1 - t.scaleY) * Math.min(1, dt * 15);
        if (t.highlight > 0 && !busy) t.highlight = Math.max(0, t.highlight - dt * 4);
      }
      for (let i = particles.length - 1; i >= 0; i--) { const p = particles[i], f = dt * 60, dk = Math.pow(0.94, f); p.x += p.vx * f; p.y += p.vy * f; p.vx *= dk; p.vy *= dk; p.life -= dt * 2.1; if (p.life <= 0) particles.splice(i, 1); }
      for (let i = rings.length - 1; i >= 0; i--) { const g = rings[i]; g.r += (g.maxR - g.r) * Math.min(1, dt * 8.5); g.life -= dt * 2.4; if (g.life <= 0) rings.splice(i, 1); }
      for (let i = beams.length - 1; i >= 0; i--) { beams[i].life -= dt * 2.8; if (beams[i].life <= 0) beams.splice(i, 1); }
      for (let i = floatTexts.length - 1; i >= 0; i--) { const f = floatTexts[i]; f.y -= dt * 1.1; f.life -= dt * 1.1; if (f.life <= 0) floatTexts.splice(i, 1); }
      shakeT = Math.max(0, shakeT - dt);
      flashT = Math.max(0, flashT - dt * 2.2);
      for (let i = banners.length - 1; i >= 0; i--) { banners[i].life -= dt * 0.75; if (banners[i].life <= 0) banners.splice(i, 1); }
      if (boss) { boss.flash = Math.max(0, boss.flash - dt * 3); boss.spin += dt * (0.5 + boss.flash * 4); if (boss.hp <= 0) boss.alive = Math.max(0, boss.alive - dt * 1.2); }
      fxUpdate(dt);
    }

    function renderBoard(now) {
      if (!grid.length) return;
      const { size, pad, cell } = metrics;
      bCtx.clearRect(0, 0, size, size);
      bCtx.save();
      if (shakeT > 0) bCtx.translate((Math.random() - 0.5) * shakeT * 14, (Math.random() - 0.5) * shakeT * 14);
      fxCamera(bCtx);
      const body = lobbyBody;

      // tray (union of playable cells)
      bCtx.fillStyle = "rgba(6,10,22,0.9)";
      for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) {
        if (!mask[r][c]) continue;
        bCtx.beginPath(); bCtx.roundRect(pad + c * cell - 3, pad + r * cell - 3, cell + 6, cell + 6, 10); bCtx.fill();
      }
      for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) {
        if (!mask[r][c]) continue;
        const x = pad + c * cell, y = pad + r * cell;
        bCtx.fillStyle = "rgba(128,160,232,0.1)";
        bCtx.beginPath(); bCtx.roundRect(x + 1.5, y + 1.5, cell - 3, cell - 3, 8); bCtx.fill();
        const isSel = selected && selected.r === r && selected.c === c;
        const isHint = hintPair.some(p => p.r === r && p.c === c);
        if (isSel) { bCtx.strokeStyle = "#F0D394"; bCtx.lineWidth = 2; bCtx.stroke(); }
        else if (isHint) { bCtx.strokeStyle = `rgba(240,211,148,${(0.35 + 0.5 * (0.5 + 0.5 * Math.sin(now * 0.009))).toFixed(2)})`; bCtx.lineWidth = 2; bCtx.stroke(); }
        else if (armedTool === "hammer" || armedTool === "meteor" || armedTool === "swap") { bCtx.strokeStyle = "rgba(240,211,148,0.18)"; bCtx.lineWidth = 1; bCtx.stroke(); }
      }
      // place rules drawn under the tiles: storm vortex, ring conveyors
      if (cfg && cfg.vortex) {
        const vx = pad + (cfg.vortex.c + 0.5) * cell, vy = pad + (cfg.vortex.r + 0.5) * cell;
        bCtx.save(); bCtx.translate(vx, vy);
        const vg = bCtx.createRadialGradient(0, 0, cell * 0.2, 0, 0, cell * 1.6);
        vg.addColorStop(0, "rgba(214,120,70,0.28)"); vg.addColorStop(1, "rgba(214,120,70,0)");
        bCtx.fillStyle = vg; bCtx.fillRect(-cell * 1.6, -cell * 1.6, cell * 3.2, cell * 3.2);
        bCtx.rotate(now * 0.0012); bCtx.strokeStyle = "rgba(240,170,110,0.5)"; bCtx.lineWidth = 2;
        for (let i = 0; i < 3; i++) { bCtx.rotate(TAU / 3); bCtx.beginPath(); bCtx.arc(0, 0, cell * 1.38, 0, 1.1); bCtx.stroke();
          bCtx.beginPath(); bCtx.moveTo(cell * 1.38 * Math.cos(1.1), cell * 1.38 * Math.sin(1.1)); bCtx.lineTo(cell * 1.24 * Math.cos(0.95), cell * 1.24 * Math.sin(0.95)); bCtx.lineTo(cell * 1.5 * Math.cos(0.95), cell * 1.5 * Math.sin(0.95)); bCtx.closePath(); bCtx.fillStyle = "rgba(240,170,110,0.6)"; bCtx.fill(); }
        bCtx.restore();
      }
      if (cfg && cfg.conveyor) for (const rr of cfg.conveyor) {
        const y = pad + (rr + 0.5) * cell, dir = cfg.world === "wobble" && moveNo % 2 ? -1 : 1, off = dir < 0 ? cell - (now * 0.0006 % 1) * cell : (now * 0.0006 % 1) * cell;
        bCtx.save(); bCtx.beginPath(); bCtx.rect(pad, y - cell / 2, cell * GRID, cell); bCtx.clip();
        bCtx.fillStyle = "rgba(226,200,150,0.08)"; bCtx.fillRect(pad, y - cell / 2, cell * GRID, cell);
        bCtx.strokeStyle = "rgba(226,200,150,0.35)"; bCtx.lineWidth = 2;
        for (let x = pad - cell + off; x < pad + cell * GRID; x += cell) { bCtx.beginPath(); bCtx.moveTo(x + cell * (0.5 - 0.08 * dir), y - cell * 0.42); bCtx.lineTo(x + cell * (0.5 + 0.08 * dir), y - cell * 0.3); bCtx.lineTo(x + cell * (0.5 - 0.08 * dir), y - cell * 0.18); bCtx.stroke(); }
        bCtx.restore();
      }
      // exit markers for probes, and for sideways gravity, at the end tiles settle toward
      if (cfg && (cfg.probes || cfg.world === "skyturn" || cfg.world === "sandglass" || (cfg.gravity && cfg.gravity !== "down"))) {
        const [gr, gc] = gdir();
        for (const line of gravLines()) {
          if (!line.length) continue;
          const [er, ec] = line[0];
          const x = pad + (ec + 0.5 + gc * 0.5) * cell + gc, y = pad + (er + 0.5 + gr * 0.5) * cell + gr;
          bCtx.save(); bCtx.translate(x, y); bCtx.rotate(Math.atan2(gr, gc) - Math.PI / 2);
          bCtx.fillStyle = "rgba(240,211,148,0.6)";
          bCtx.beginPath(); bCtx.moveTo(-5, 0); bCtx.lineTo(5, 0); bCtx.lineTo(0, 4); bCtx.closePath(); bCtx.fill(); bCtx.restore();
        }
      }

      placeUnder(bCtx, now);
      try { fxDrawUnder(bCtx, now); } catch (err) { decals = []; }
      // place mission marks, under the gems
      if (cfg && cfg.mission) {
        if (cfg.mission.kind === "beep") beepOrbitPath(bCtx, pad, cell);
        let low = null;
        for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) {
          if (cfg.mission.kind === "rover" && cfg.mission.cells.some(([a, b]) => a === r && b === c) && (!low || r > low[0])) low = [r, c];
          if (!mark[r] || !mark[r][c]) continue;
          bCtx.save(); bCtx.translate(pad + (c + 0.5) * cell, pad + (r + 0.5) * cell);
          drawMissionMark(bCtx, cell, cfg.mission.kind, mark[r][c], now, r * 13 + c * 7); bCtx.restore();
        }
        if (low) { bCtx.save(); bCtx.translate(pad + (low[1] + 0.5) * cell, pad + (low[0] + 0.5) * cell); drawRover(bCtx, cell, mark[low[0]][low[1]] > 0 || cfg.mission.cells.some(([a, b]) => mark[a][b] > 0), now); bCtx.restore(); }
      }
      const rad = cell * 0.36, [hgr, hgc] = gdir();
      bCtx.save(); bCtx.beginPath(); bCtx.rect(pad - 4, pad - 4, cell * GRID + 8, cell * GRID + 8); bCtx.clip();
      for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) {
        const t = grid[r][c]; if (!t || t.alpha <= 0.02) continue;
        const hp = t.hopT > 0 ? t.hop * Math.sin(Math.PI * (1 - t.hopT)) : 0;
        const kn = t.kt > 0 ? Math.sin(t.kt * Math.PI) * t.kt : 0;
        const px = pad + (t.x + 0.5 - hgc * hp + (t.kx || 0) * kn) * cell, py = pad + (t.y + 0.5 - hgr * hp + (t.ky || 0) * kn) * cell;
        if (py < pad - cell * 0.6 || py > pad + cell * (GRID + 0.6) || px < pad - cell * 0.6 || px > pad + cell * (GRID + 0.6)) continue;
        bCtx.save(); bCtx.globalAlpha = t.alpha; bCtx.translate(px, py); if (t.rot) bCtx.rotate(t.rot);
        const hl = 1 + t.highlight * 0.14; bCtx.scale(t.scaleX * hl, t.scaleY * hl);
        if (t.highlight > 0 && (t.special || t.kind !== "gem")) { bCtx.shadowColor = "#FFFFFF"; bCtx.shadowBlur = 14 * t.highlight; }
        if (t.kind === "rock") drawRock(bCtx, rad * 1.1, t.hp, t.seed);
        else if (t.kind === "cloud") drawAcidCloud(bCtx, rad * 1.15, now, t.seed);
        else if (t.kind === "probe") { if (cfg && cfg.probeLook === "vostok") drawVostok(bCtx, rad * 1.05, now); else drawProbe(bCtx, rad * 1.05, now); }
        else if (t.kind === "alien") drawBeing(bCtx, t.who, cell * 1.02, now, { seed: t.seed, side: t.side, awake: t.awake, hitMove: t.hitMove, up: hgr < 0, heat: t.heat, want: t.want, open: FS.open, board: 1 });
        else if (t.special) drawSpecial(bCtx, t.special, t.gemId, rad, now);
        else if (t.dark) drawDark(bCtx, rad, now, t.seed);
        else if (t.highlight > 0) { drawGemFast(bCtx, t.gemId, rad); const a0 = bCtx.globalAlpha; bCtx.globalAlpha = a0 * Math.min(1, t.highlight); drawGemGlow(bCtx, t.gemId, rad); bCtx.globalAlpha = a0; }   // the soft edge fades in over the plain gem
        else drawGemFast(bCtx, t.gemId, rad);
        bCtx.shadowBlur = 0;
        if (t.signal) drawSignalMark(bCtx, rad, now);
        if (t.locked) drawLock(bCtx, rad, now);
        bCtx.restore();
      }
      bCtx.restore();
      for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) {
        if (!ice[r][c]) continue;
        bCtx.save(); bCtx.translate(pad + (c + 0.5) * cell, pad + (r + 0.5) * cell);
        drawIce(bCtx, cell, ice[r][c], r * 31 + c); bCtx.restore();
      }
      for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) {
        if (!fog[r] || !fog[r][c]) continue;
        bCtx.save(); bCtx.translate(pad + (c + 0.5) * cell, pad + (r + 0.5) * cell);
        drawNebulaFog(bCtx, cell, now, r * 17 + c * 5, boss && boss.dusty.has(K(r, c))); bCtx.restore();
      }
      placeOver(bCtx, now);
      // binary stars: the unlit half is in shadow
      if (cfg && cfg.binary) {
        const half = GRID / 2, x0 = binaryActive === 0 ? pad + half * cell : pad;
        bCtx.fillStyle = "rgba(4,7,20,0.55)";
        for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) if (mask[r][c] && !litCell(r, c)) { bCtx.beginPath(); bCtx.roundRect(pad + c * cell - 1, pad + r * cell - 1, cell + 2, cell + 2, 6); bCtx.fill(); }
        const lx = binaryActive === 0 ? pad + half * cell * 0.5 : pad + half * cell * 1.5;
        bCtx.save(); bCtx.globalAlpha = 0.55 + 0.25 * Math.sin(now * 0.004);
        const sg = bCtx.createRadialGradient(lx, pad, 0, lx, pad, cell * 3.2); sg.addColorStop(0, binaryActive === 0 ? "rgba(255,236,190,0.35)" : "rgba(190,215,255,0.35)"); sg.addColorStop(1, "rgba(0,0,0,0)");
        bCtx.fillStyle = sg; bCtx.fillRect(lx - cell * 3.2, pad - cell * 0.5, cell * 6.4, cell * 3.6); bCtx.restore();
        bCtx.strokeStyle = "rgba(242,234,214,0.25)"; bCtx.setLineDash([3, 4]); bCtx.beginPath(); bCtx.moveTo(pad + half * cell, pad); bCtx.lineTo(pad + half * cell, pad + GRID * cell); bCtx.stroke(); bCtx.setLineDash([]);
        void x0;
      }
      // ring conveyors: chevrons between the tiles of the flowing rows
      if (cfg && cfg.conveyor) for (const rr of cfg.conveyor) {
        const y = pad + (rr + 0.5) * cell, ph = (now * 0.002) % 1, dir = cfg.world === "wobble" && moveNo % 2 ? -1 : 1;
        bCtx.save(); bCtx.strokeStyle = `rgba(240,211,148,${(0.55 + 0.35 * Math.sin(now * 0.006)).toFixed(2)})`; bCtx.lineWidth = 2.2; bCtx.lineCap = "round";
        for (let c = 0; c < GRID; c++) { const x = pad + (c + 1) * cell - 1 + (ph * 3 - 1.5) * dir; bCtx.beginPath(); bCtx.moveTo(x - 3 * dir, y - 5); bCtx.lineTo(x + dir, y); bCtx.lineTo(x - 3 * dir, y + 5); bCtx.stroke(); }
        bCtx.restore();
      }
      if (boss && boss.alive > 0) drawBoss(bCtx, pad + (boss.c + 1) * cell, pad + (boss.r + 1) * cell, cell, boss, now);
      if (boss && boss.aim) drawBossAim(bCtx, now);
      for (const bm of beams) {
        bCtx.save(); bCtx.globalAlpha = Math.max(0, bm.life);
        bCtx.strokeStyle = bm.color; bCtx.shadowColor = bm.color; bCtx.shadowBlur = 14; bCtx.lineCap = "round";
        let x1, y1, x2, y2;
        if (bm.kind === "row") { y1 = y2 = pad + (bm.r + 0.5) * cell; x1 = pad; x2 = size - pad; }
        else if (bm.kind === "column") { x1 = x2 = pad + (bm.c + 0.5) * cell; y1 = pad; y2 = size - pad; }
        else { x1 = pad + (bm.c + 0.5) * cell; y1 = pad + (bm.r + 0.5) * cell; x2 = pad + (bm.toC + 0.5) * cell; y2 = pad + (bm.toR + 0.5) * cell; }
        bCtx.lineWidth = (bm.kind === "ray" ? 6 : 10) * bm.life;
        bCtx.beginPath(); bCtx.moveTo(x1, y1); bCtx.lineTo(x2, y2); bCtx.stroke();
        bCtx.strokeStyle = "#FFFFFF"; bCtx.lineWidth = (bm.kind === "ray" ? 2 : 3.4) * bm.life; bCtx.stroke();
        bCtx.restore();
      }
      for (const g of rings) {
        bCtx.save(); bCtx.globalAlpha = Math.max(0, g.life * 0.8); bCtx.strokeStyle = g.color; bCtx.lineWidth = 3 * g.life;
        bCtx.beginPath(); bCtx.arc(pad + g.x * cell, pad + g.y * cell, g.r * cell, 0, TAU); bCtx.stroke(); bCtx.restore();
      }
      for (const pl of planes) {
        if (pl.cargo) {
          // what it brings along: a probe on its back, or a meteor following on the pull of gravity alone
          pl.hist.push([pl.x, pl.y]); if (pl.hist.length > 9) pl.hist.shift();
          const [hx, hy] = pl.cargo === "meteor" ? pl.hist[0] : [pl.x, pl.y - 0.42], X = pad + hx * cell, Y = pad + hy * cell;
          bCtx.save();
          if (pl.cargo === "meteor") { bCtx.setLineDash([3, 5]); bCtx.strokeStyle = "rgba(191,214,255,0.95)"; bCtx.lineWidth = 2; bCtx.beginPath(); bCtx.moveTo(pad + pl.x * cell, pad + pl.y * cell); bCtx.lineTo(X, Y); bCtx.stroke(); bCtx.setLineDash([]); drawFireball(bCtx, X, Y, cell * 0.16); bCtx.fillStyle = "#6B5444"; bCtx.beginPath(); bCtx.arc(X, Y, cell * 0.22, 0, TAU); bCtx.fill(); }
          else drawProbeCraft(bCtx, X, Y, pl.angle, cell * 0.2, now);
          bCtx.restore();
        }
        bCtx.save(); bCtx.shadowColor = "#BFD6FF"; bCtx.shadowBlur = 12; drawSatellite(bCtx, pad + pl.x * cell, pad + pl.y * cell, pl.angle, cell * 0.32 * (pl.s || 1), now); bCtx.restore(); }
      for (const p of particles) {
        bCtx.globalAlpha = Math.max(0, p.life); bCtx.fillStyle = p.color;
        bCtx.beginPath(); bCtx.arc(pad + p.x * cell, pad + p.y * cell, p.size * p.life, 0, TAU); bCtx.fill();
      }
      bCtx.globalAlpha = 1;
      try { fxDrawOver(bCtx, now); } catch (err) { cine = []; shards = []; console.warn(err); }   // one bad frame must never stop the game
      if (cfg && cfg.photo) photoFrame(bCtx, pad, cell, now);
      if (cfg && cfg.mission && cfg.mission.kind === "beep") try { beepDrawOver(bCtx, pad, cell, now); } catch (_) {}
      try { dronesDraw(bCtx, pad, cell, now); } catch (_) { drones = []; }
      if (flashT > 0) { bCtx.save(); bCtx.globalCompositeOperation = "source-atop"; bCtx.fillStyle = `rgba(255,248,230,${(flashT * 0.45).toFixed(3)})`; bCtx.fillRect(0, 0, size, size);  bCtx.restore(); }
      for (const bn of banners) {
        // while a scene plays, its name keeps to the edge of the board farther from it, so it does not cover what happens
        if (bn.y == null) { const e = cine.find(q => q.y != null); bn.y = e ? (e.y > GRID / 2 - 0.6 ? 0.075 : 0.925) : planes.length ? 0.075 : 0.42; }
        const k = 1 - bn.life, pop = k < 0.15 ? easeOutBack(k / 0.15, 2) : 1;
        bCtx.save(); bCtx.globalAlpha = Math.min(1, bn.life * 3); bCtx.translate(size / 2, size * bn.y); bCtx.scale(pop, pop);
        bCtx.font = "900 26px 'Pretendard Variable', sans-serif"; bCtx.textAlign = "center"; bCtx.lineJoin = "round";
        bCtx.lineWidth = 6; bCtx.strokeStyle = "rgba(5,9,24,0.85)"; bCtx.strokeText(bn.text, 0, 0);
        bCtx.shadowColor = bn.color; bCtx.shadowBlur = 18; bCtx.fillStyle = bn.color; bCtx.fillText(bn.text, 0, 0);
        bCtx.restore();
      }
      for (const f of floatTexts) {
        bCtx.save(); bCtx.globalAlpha = Math.max(0, f.life);
        bCtx.font = "800 15px 'Pretendard Variable', sans-serif"; bCtx.textAlign = "center";
        bCtx.fillStyle = "rgba(5,9,24,0.8)"; bCtx.fillText(f.text, pad + f.x * cell + 1, pad + f.y * cell + 1);
        bCtx.fillStyle = f.color; bCtx.fillText(f.text, pad + f.x * cell, pad + f.y * cell);
        bCtx.restore();
      }
      bCtx.restore();
    }

    // ---------- Match rules ----------
    function findMatches() {
      const m = new Set();
      const same = (a, b) => isMatchable(a) && isMatchable(b) && a.gemId === b.gemId && !a.falling && !b.falling;
      for (let r = 0; r < GRID; r++) {
        let run = 1;
        for (let c = 1; c <= GRID; c++) {
          const cur = c < GRID && mask[r][c] ? grid[r][c] : null, prev = mask[r][c - 1] ? grid[r][c - 1] : null;
          if (cur && prev && same(cur, prev)) run++;
          else { if (run >= 3) for (let k = c - run; k < c; k++) m.add(K(r, k)); run = 1; }
        }
      }
      for (let c = 0; c < GRID; c++) {
        let run = 1;
        for (let r = 1; r <= GRID; r++) {
          const cur = r < GRID && mask[r][c] ? grid[r][c] : null, prev = mask[r - 1][c] ? grid[r - 1][c] : null;
          if (cur && prev && same(cur, prev)) run++;
          else { if (run >= 3) for (let k = r - run; k < r; k++) m.add(K(k, c)); run = 1; }
        }
      }
      for (let r = 0; r < GRID - 1; r++) for (let c = 0; c < GRID - 1; c++) {
        if (!inBoard(r, c) || !inBoard(r + 1, c) || !inBoard(r, c + 1) || !inBoard(r + 1, c + 1)) continue;
        const a = grid[r][c], b = grid[r + 1][c], d = grid[r][c + 1], e = grid[r + 1][c + 1];
        if (same(a, b) && same(a, d) && same(a, e)) { m.add(K(r, c)); m.add(K(r + 1, c)); m.add(K(r, c + 1)); m.add(K(r + 1, c + 1)); }
      }
      return m;
    }

    function getComponents(matches) {
      const visited = new Set(), comps = [];
      for (const key of matches) {
        if (visited.has(key)) continue;
        const [sr, sc] = parseK(key); const st = grid[sr][sc]; if (!st) continue;
        const gemId = st.gemId, q = [{ r: sr, c: sc }], cells = [], keys = new Set();
        visited.add(key);
        while (q.length) {
          const cur = q.shift(); cells.push(cur); keys.add(K(cur.r, cur.c));
          for (const [dr, dc] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
            const nr = cur.r + dr, nc = cur.c + dc, nk = K(nr, nc);
            if (inBoard(nr, nc) && matches.has(nk) && !visited.has(nk) && grid[nr][nc] && grid[nr][nc].gemId === gemId) { visited.add(nk); q.push({ r: nr, c: nc }); }
          }
        }
        comps.push({ gemId, cells, keys });
      }
      return comps;
    }
    function pickAnchor(cells, fallback, pref) {
      for (const p of pref) if (p && cells.some(c => c.r === p.r && c.c === p.c)) return p;
      return fallback;
    }
    function detectSpecials(matches, pref = []) {
      const out = [];
      for (const { cells, keys } of getComponents(matches)) {
        if (cells.length < 4) continue;
        if (cells.length >= 6) { out.push({ type: "blackhole", anchor: pickAnchor(cells, cells[Math.floor(cells.length / 2)], pref) }); continue; }
        let maxH = 0, maxV = 0, bH = null, bV = null, cross = null;
        for (const cell of cells) {
          let h = 1, c = cell.c - 1; while (keys.has(K(cell.r, c))) { h++; c--; } c = cell.c + 1; while (keys.has(K(cell.r, c))) { h++; c++; }
          let v = 1, r = cell.r - 1; while (keys.has(K(r, cell.c))) { v++; r--; } r = cell.r + 1; while (keys.has(K(r, cell.c))) { v++; r++; }
          if (h > maxH) { maxH = h; bH = cell; } if (v > maxV) { maxV = v; bV = cell; }
          if (h >= 3 && v >= 3) cross = cell;
        }
        if (maxH >= 5 || maxV >= 5) { out.push({ type: "rainbow", anchor: pickAnchor(cells, maxH >= 5 ? bH : bV, pref) }); continue; }
        if (cross) { out.push({ type: "bomb", anchor: pickAnchor(cells, cross, pref) }); continue; }
        const sq = cells.find(cl => keys.has(K(cl.r + 1, cl.c)) && keys.has(K(cl.r, cl.c + 1)) && keys.has(K(cl.r + 1, cl.c + 1)));
        if (sq) { out.push({ type: "plane", anchor: pickAnchor(cells, sq, pref) }); continue; }
        if (maxH >= 4) out.push({ type: "row", anchor: pickAnchor(cells, bH, pref) });
        else if (maxV >= 4) out.push({ type: "column", anchor: pickAnchor(cells, bV, pref) });
      }
      return out;
    }

    function goalRemaining(type) {
      if (!cfg) return 0;
      return cfg.goals.filter(g => g.type === type).reduce((s, g) => s + Math.max(0, g.target - goalCurrent(g)), 0);
    }
    function pickPlaneTarget(reserved) {
      const lists = { ice: [], rock: [], lock: [], gem: [], other: [], cloud: [], fog: [], boss: [] };
      const needGems = new Set(cfg.goals.filter(g => g.type === "gem" && goalCurrent(g) < g.target).map(g => g.gemId));
      for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) {
        if (!inBoard(r, c) || reserved.has(K(r, c))) continue;
        const t = grid[r][c];
        if (fog[r][c]) lists.fog.push({ r, c });
        if (t && t.kind === "cloud") lists.cloud.push({ r, c });
        else if (nearBoss(r, c) && t && t.kind === "gem") lists.boss.push({ r, c });
        if (ice[r][c]) lists.ice.push({ r, c });
        else if (t && t.kind === "rock") lists.rock.push({ r, c });
        else if (t && t.locked) lists.lock.push({ r, c });
        else if (t && isMatchable(t) && needGems.has(t.gemId)) lists.gem.push({ r, c });
        else if (t && t.kind !== "probe" && t.kind !== "alien") lists.other.push({ r, c });
      }
      const order = [];
      if (goalRemaining("boss")) order.push(lists.boss);
      if (goalRemaining("cloud")) order.push(lists.cloud);
      if (goalRemaining("fog")) order.push(lists.fog);
      if (goalRemaining("ice")) order.push(lists.ice);
      if (goalRemaining("rock")) order.push(lists.rock);
      if (goalRemaining("lock")) order.push(lists.lock);
      order.push(lists.gem, lists.ice, lists.rock, lists.lock, lists.other);
      const pool = order.find(l => l.length);
      return pool ? pool[Math.floor(Math.random() * pool.length)] : null;
    }

    async function launchPlanes(launches) {
      const impacted = new Set();
      if (!launches.length) return impacted;
      const reserved = new Set(launches.map(l => K(l.fromR, l.fromC)));
      await Promise.all(launches.map((ln, idx) => (async () => {
        await wait(idx * dur(110));
        const tg = pickPlaneTarget(reserved); if (!tg) return;
        reserved.add(K(tg.r, tg.c));
        sfx.plane(); fxSeenMark("sat");
        const k = fxK("sat");
        const sx = ln.fromC + 0.5, sy = ln.fromR + 0.5, ex = tg.c + 0.5, ey = tg.r + 0.5, cv = idx % 2 ? -1 : 1;
        const qx = (sx + ex) / 2 + (ey - sy) * 0.42 * cv, qy = (sy + ey) / 2 - (ex - sx) * 0.42 * cv;
        const pl = { x: sx, y: sy, angle: 0, s: 1, cargo: ln.payload === "bomb" ? "meteor" : ln.payload === "row" || ln.payload === "column" ? "probe" : null, hist: [] }; planes.push(pl);
        spawnRing(ln.fromC, ln.fromR, "#BFD6FF", 1.1);
        let px = sx, py = sy;
        // lift off toward the viewer (it grows), then dive to its target
        await tween(dur(480 * k), raw => {
          const t = easeInOutQuad(raw), o = 1 - t;
          const nx = o * o * sx + 2 * o * t * qx + t * t * ex, ny = o * o * sy + 2 * o * t * qy + t * t * ey;
          pl.angle = Math.atan2(ny - py, nx - px); pl.x = nx; pl.y = ny; px = nx; py = ny; pl.s = 1 + 0.7 * Math.sin(raw * Math.PI);
          if (Math.random() < 0.6) particles.push({ x: nx, y: ny, vx: 0, vy: 0, size: 2, color: "#BFD6FF", life: 0.6 });
        });
        // one and a quarter turns around the target: the ring it traces is what breaks
        const orbit = ln.payload ? [] : [[-1, 0], [0, 1], [1, 0], [0, -1]].map(([dr, dc]) => [tg.r + dr, tg.c + dc]).filter(([rr, cc]) => inBoard(rr, cc));
        const hitDone = new Set();
        await tween(dur((pl.cargo ? 230 : 360) * k), raw => {
          const a = -Math.PI / 2 + raw * TAU * (pl.cargo ? 0.75 : 1.25), rr = 1 - 0.15 * raw;
          pl.x = ex + Math.cos(a) * rr; pl.y = ey + Math.sin(a) * rr * 0.92; pl.angle = a + Math.PI / 2; pl.s = 1;
          if (Math.random() < 0.8) particles.push({ x: pl.x, y: pl.y, vx: 0, vy: 0, size: 2.2, color: "#E3F0FF", life: 0.5 });
          for (const [orr, occ] of orbit) {
            const key = K(orr, occ); if (hitDone.has(key)) continue;
            if (Math.hypot(pl.x - (occ + 0.5), pl.y - (orr + 0.5)) < 0.55) { hitDone.add(key); const t2 = grid[orr][occ];
              // only a tile this hit really removes fades out (ice and chains take the hit and the gem stays)
              if (t2 && t2.kind === "gem" && !t2.special && !t2.locked && !ice[orr][occ]) { spawnShards(t2, orr, occ, tg.c, tg.r, 1.1); t2.alpha = 0.2; } }
          }
        });
        planes.splice(planes.indexOf(pl), 1);
        sfx.boom(); haptic(30); spawnRing(tg.c, tg.r, "#BFD6FF", 1.6); spawnParticles(tg.c, tg.r, "#BFD6FF", 12);
        impacted.add(K(tg.r, tg.c));
        for (const [orr, occ] of orbit) impacted.add(K(orr, occ));
        if (pl.cargo === "probe") pairRelease(tg, ln.payload); else if (pl.cargo) pairTractor(tg, pl);
        if (ln.payload === "row") { for (let c = 0; c < GRID; c++) if (inBoard(tg.r, c)) impacted.add(K(tg.r, c)); }
        else if (ln.payload === "column") { for (let r = 0; r < GRID; r++) if (inBoard(r, tg.c)) impacted.add(K(r, tg.c)); }
        else if (ln.payload === "bomb") { for (let r = tg.r - 1; r <= tg.r + 1; r++) for (let c = tg.c - 1; c <= tg.c + 1; c++) if (inBoard(r, c)) impacted.add(K(r, c)); }
      })()));
      return impacted;
    }

    function clearFog(r, c) {
      const dust = !!boss && boss.dusty.delete(K(r, c));   // dust a storm threw is not the place's own fog
      fog[r][c] = 0; if (!dust) progress.fog = (progress.fog || 0) + 1; score += 30;
      for (let i = 0; i < 6; i++) particles.push({ x: c + 0.5, y: r + 0.5, vx: (Math.random() - 0.5) * 0.12, vy: (Math.random() - 0.5) * 0.12, size: 4 + Math.random() * 4, color: dust ? "#D9A06C" : "#B49AE8", life: 0.9 });
    }
    function breakCloud(r, c) {
      if (!grid[r][c].fromBoss) { progress.cloud = (progress.cloud || 0) + 1; cfg._cloudHit = 1; }
      grid[r][c] = null; score += 50;
      sfx.crack(); spawnParticles(c, r, "#D8E070", 10); spawnFloat(c, r, "+50", "#E6EC9A");
    }
    // what the boss has thrown (ice, rocks, dust, gas, chains) that is still on the board; more than three pieces cost a star
    const bossMade = (t) => t && t.fromBoss && (t.kind === "rock" || t.kind === "cloud" || t.locked);
    const bossIceLeft = () => { let n = 0; if (boss) { for (const k of boss.thrown) { const [r, c] = parseK(k); if (ice[r] && ice[r][c]) n++; } n += boss.dusty.size; for (const row of grid) for (const t of row) if (bossMade(t)) n++; } return n; };
    const bossPenalty = () => { const n = !boss ? 0 : boss.left == null ? bossIceLeft() : boss.left; return n > 3 ? 1 : 0; };
    function hurtBoss(n) {
      boss.hp = Math.max(0, boss.hp - n); progress.boss = (progress.boss || 0) + n; boss.flash = 1; score += n * 25;
      const bx = boss.c + 0.5, by = boss.r + 0.5;
      spawnFloat(bx + 0.5, by, `-${n}`, "#FF9F8A"); sfx.rock(); haptic(20);
      spawnParticles(bx + 0.5, by + 0.5, BOSS[boss.kind].col, 6 + n);
      if (boss.kind === "asteroid" && !boss.split && boss.hp > 0 && boss.hp <= boss.max / 2) { boss.split = 1; boss.splitAt = vnow(); sfx.boom(); shakeT = 0.2; spawnParticles(bx + 0.5, by + 0.5, "#B49A7E", 18); setStatus(L("소행성이 둘로 쪼개졌어요. 이제 바위를 하나 더 떨어뜨려요.")); }
      if (boss.hp <= 0) {
        sfx.win(); shakeT = 0.35; flashT = 1; spawnRing(bx + 0.5, by + 0.5, "#FFFFFF", 4);
        banner(BOSS[boss.kind].down, "#F0D394");
        // everything it threw goes with it, all at once; what was still lying about costs stars (see bossPenalty)
        boss.left = bossIceLeft(); bossClean();
        for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) if (ice[r][c] && boss.thrown.has(K(r, c))) { ice[r][c] = 0; spawnParticles(c, r, "#E3F5FF", 12); spawnRing(c + 0.5, r + 0.5, "#DDF0FF", 1.2); }
        if (boss.left) sfx.crack();
      }
    }
    const banner = (text, color = "#F0D394") => banners.push({ text, color, life: 1 });
    function damageRock(r, c) {
      const t = grid[r][c];
      if (t.hp > 1) spawnShards(t, r, c, c, r - 0.6, 0.7);   // the outer layer flies off and the next, weaker kind shows
      spawnParticles(c, r, ROCK_COL[Math.min(4, t.hp)], 9);
      t.hp--; t.scaleX = 1.2; t.scaleY = 0.85; sfx.rock();
      if (t.hp <= 0) { haptic(28); grid[r][c] = null; if (!t.fromBoss) progress.rock++; track("rock"); score += 60; spawnFloat(c, r, "+60", "#D9DEEA"); }
    }

    // Apply one wave of damage. splashFrom = cells from natural matches (they chip adjacent rocks).
    function applyDamage(keys, protectedKeys, twoStep = false, splashFrom = null) {
      let cleared = 0;
      const rockHit = new Set();
      const clearedCells = [];
      if (boss && boss.aim) bossAnswer(keys);
      placeHit(keys); farDamage(keys, protectedKeys);
      for (const key of keys) {
        if (protectedKeys.has(key)) continue;
        const [r, c] = parseK(key);
        if (!inBoard(r, c)) continue;
        const t = grid[r][c];
        if (ice[r][c] > 0) {
          if (ice[r][c] > 1) spawnRing(c, r, "#DDF0FF", 0.8);
          ice[r][c]--; progress.ice++; score += 40; sfx.crack();
          spawnParticles(c, r, "#E3F5FF", 9);
          if (!twoStep) { cleared++; continue; }
        }
        if (fog[r][c]) clearFog(r, c);
        if (mark[r] && mark[r][c] > 0 && t && t.kind !== "rock") {
          mark[r][c]--; score += 30;
          if (!mark[r][c]) { progress.mission = (progress.mission || 0) + 1; spawnParticles(c, r, MISSION_COL[cfg.mission.kind] || "#F0D394", 10); if (cfg.mission.kind === "beep") beepCaught(r, c); }
        }
        if (!t) continue;
        if (t.kind === "rock") { if (!rockHit.has(key)) { rockHit.add(key); damageRock(r, c); } continue; }
        if (t.kind === "cloud") { breakCloud(r, c); cleared++; continue; }
        if (t.kind === "probe") continue;
        if (t.kind === "alien") { touchBeing(r, c); continue; }
        if (t.locked) {
          t.locked = false; if (!t.fromBoss) progress.lock++; score += 40; sfx.unlock();
          spawnParticles(c, r, "#F0D394", 8); cleared++;
          if (!twoStep) continue;
        }
        spawnParticles(c, r, t.special ? "#F0D394" : GEMS[t.gemId].color, 7);
        if (t.alpha > 0.5) spawnShards(t, r, c, c, r - 0.6, 1.1);
        if (t.signal) signalCaught(r, c);
        if (!t.special) progress.gems[t.gemId] = (progress.gems[t.gemId] || 0) + 1;
        grid[r][c] = null; cleared++;
        clearedCells.push([r, c, key, t.gemId]);
      }
      if (splashFrom) {
        for (const [r, c, key] of clearedCells) {
          if (!splashFrom.has(key)) continue;
          for (const [dr, dc] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
            const nr = r + dr, nc = c + dc, nk = K(nr, nc);
            if (!inBoard(nr, nc)) continue;
            if (fog[nr][nc]) clearFog(nr, nc);
            unveil(nr, nc); touchBeing(nr, nc);
            if (grid[nr][nc] && grid[nr][nc].kind === "rock" && !rockHit.has(nk)) { rockHit.add(nk); damageRock(nr, nc); }
            else if (grid[nr][nc] && grid[nr][nc].kind === "cloud" && !rockHit.has(nk)) { rockHit.add(nk); breakCloud(nr, nc); cleared++; }
          }
        }
      }
      farCleared(clearedCells); tripFeed(clearedCells);
      // the boss takes a hit for every tile cleared right beside it (and from beams through it)
      if (boss && boss.hp > 0) {
        let hit = bossBonus; bossBonus = 0;
        for (const [r, c] of clearedCells) if (nearBoss(r, c)) hit++;
        if (hit) hurtBoss(Math.min(hit, 10));
      }
      return cleared;
    }

    function mostCommonColor() {
      const counts = Array(GEMS.length).fill(0);
      for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) { const t = grid[r][c]; if (isMatchable(t)) counts[t.gemId]++; }
      let best = 0; for (let i = 1; i < counts.length; i++) if (counts[i] > counts[best]) best = i;
      return best;
    }

    function expandWave(initial, protectedKeys) {
      const expanded = new Set(initial), q = [...initial], fired = new Set(), planeLaunches = [];
      while (q.length) {
        const key = q.shift();
        if (protectedKeys.has(key) || fired.has(key)) continue;
        fired.add(key);
        const [r, c] = parseK(key);
        if (!inBoard(r, c)) continue;
        const t = grid[r][c]; if (!t || !t.special) continue;
        const add = (rr, cc) => { if (inBoard(rr, cc)) { const nk = K(rr, cc); if (!expanded.has(nk)) { expanded.add(nk); q.push(nk); } } };
        const sp = t.special;
        track(sp === "row" || sp === "column" ? "laser" : sp === "blackhole" || sp === "nuke" ? "hole" : sp);
        if (sp === "row" || sp === "column") {
          // probe: flies to the edge, exhaust burns the cells behind, then a gravity-assist swing of up to 3 cells
          const pr = probePath(r, c, sp); startProbe(pr); phenSeen("probe");
          for (const [rr, cc] of pr.cells) add(rr, cc);
          if (boss && boss.hp > 0 && pr.cells.some(([rr, cc]) => bossCell(rr, cc))) bossBonus += 3;
        }
        else if (sp === "bomb") { startMeteor(r, c); phenSeen("meteor"); for (let rr = r - 1; rr <= r + 1; rr++) for (let cc = c - 1; cc <= c + 1; cc++) add(rr, cc); }
        else if (sp === "plane") {
          // satellite: lifts off from its cell, then orbits its target (see launchPlanes)
          spawnRing(c, r, "#BFD6FF", 1.2); phenSeen("sat");
          planeLaunches.push({ fromR: r, fromC: c, payload: null });
        }
        else if (sp === "rainbow") {
          const col = mostCommonColor(), keys = [];
          for (let rr = 0; rr < GRID; rr++) for (let cc = 0; cc < GRID; cc++) if (inBoard(rr, cc) && isMatchable(grid[rr][cc]) && grid[rr][cc].gemId === col) { keys.push(K(rr, cc)); add(rr, cc); }
          startNova(r, c, keys); phenSeen("nova");
        } else if (sp === "blackhole" || sp === "nuke") {
          sfx.nuke(); shakeT = 0.3;
          const keys = diamondKeys(r, c, 2);
          keys.forEach(k2 => { const [rr, cc] = parseK(k2); add(rr, cc); });
          absorbFx.push({ r, c, keys: new Set(keys) }); startHole(r, c, 2); phenSeen("hole");
        }
      }
      return { expanded, planeLaunches };
    }

    function collectProbes() {
      let n = collectSeeds();
      for (const line of gravLines()) {
        if (!line.length) continue;
        const [r, c] = line[0];
        const t = grid[r][c];
        if (t && t.kind === "probe" && !t.falling) {
          grid[r][c] = null; progress.probe++; n++; score += 150;
          sfx.probe(); haptic(25, 2); spawnRing(c, r, "#F0D394", 1.8); spawnParticles(c, r, "#F0D394", 14); spawnFloat(c, r, L("착륙!"), "#F0D394");
        }
      }
      return n;
    }

    // settle every line toward gravity; tiles already in flight keep their speed
    function collapseLines() {
      const g = (cfg && cfg.gravity) || "down", V0 = cfg && cfg.lowgrav ? 3 : 5;
      for (const line of gravLines().map(l => l.filter(([r, c]) => !(grid[r][c] && grid[r][c].pin)))) {   // a being that sits still: the others fall past it
        let mv = 0;   // the stagger counts only tiles that move, old and new alike, so a new one never overtakes an old one
        const tiles = line.map(([r, c]) => grid[r][c]).filter(Boolean);
        line.forEach(([r, c]) => { grid[r][c] = null; });
        let spawn = 1;
        line.forEach(([r, c], i) => {
          if (i < tiles.length) {
            const t = tiles[i]; grid[r][c] = t;
            if ((Math.abs(t.x - c) > 0.01 || Math.abs(t.y - r) > 0.01) && !t.falling) { t.falling = true; t.vy = V0; t.delay = Math.min(0.056, (mv++) * 0.008); }
          } else {
            const t = spawnTile(r, c);
            if (g === "down") t.y = -spawn - c * 0.05; else if (g === "up") t.y = GRID - 1 + spawn + c * 0.05; else if (g === "right") t.x = -spawn - r * 0.05; else t.x = GRID - 1 + spawn + r * 0.05;
            t.falling = true; t.vy = V0; t.delay = Math.min(0.056, (mv++) * 0.008); grid[r][c] = t; spawn++;
          }
        });
      }
    }
    // wait for tiles to land; with early=true stop as soon as settled tiles already make a match
    async function settle(early) {
      const t0 = performance.now(), until = t0 + (cfg && cfg.lowgrav ? 2400 : 2000);
      while (performance.now() < until) {
        if (!anyFalling()) return true;
        if (early && performance.now() - t0 > 70 && findMatches().size) return false;
        await wait(16);
      }
      return true;
    }
    async function collapseAndRefill() {
      for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) { const t = grid[r][c]; if (t && t.alpha < 1) { t.alpha = 1; t.scaleX = t.scaleY = 1; t.rot = 0; } }
      for (let guard = 0; guard < 6; guard++) {
        collapseLines();
        if (!(await settle(true))) return;
        await wait(dur(40));
        if (!collectProbes()) break;
        updateHUD();
        await wait(dur(220));
      }
    }

    async function warpNukeDrop() {
      const cands = [];
      for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) if (inBoard(r, c) && isMatchable(grid[r][c]) && !grid[r][c].locked && !ice[r][c]) cands.push({ r, c });
      if (!cands.length) return;
      const p = cands[Math.floor(Math.random() * cands.length)];
      fever = 0;
      grid[p.r][p.c].special = "blackhole"; grid[p.r][p.c].scaleX = grid[p.r][p.c].scaleY = 1.45;
      sfx.warp(); spawnRing(p.c, p.r, "#F0A040", 2.1); spawnFloat(p.c, p.r, L("블랙홀 생성"), "#F0A040");
      setStatus(L("워프 게이지가 가득 찼어요. 블랙홀이 생겼습니다. 눌러서 주변 12칸을 빨아들이세요."));
      updateHUD();
      await wait(dur(320));
    }

    async function resolveCascade(initialKeys = null, pref = [], initialPlanes = [], twoStep = false, noWorld = false) {
      let combo = 0, active = initialKeys, pending = initialPlanes, first = true, idle = 0;
      const feverMul = save.perks && save.perks.warp3 ? 1.03 : 1;
      while (combo < 30 && idle < 40) {
        const natural = !(first && active);
        const matches = natural ? findMatches() : active;
        if (!matches.size && !pending.length) {
          // nothing to clear among settled tiles: let the rest land, bring probes home, then look again
          if (anyFalling()) { idle++; await settle(true); continue; }
          if (collectProbes()) { idle++; updateHUD(); await wait(dur(200)); await collapseAndRefill(); continue; }
          break;
        }
        combo++;
        const protectedKeys = new Set();
        const created = natural ? detectSpecials(matches, first ? pref : []) : [];
        if (matches.size) {
          sfx.match(combo);
          for (const key of matches) { const [r, c] = parseK(key); if (inBoard(r, c) && grid[r][c]) grid[r][c].highlight = 1; }
          if (combo >= 2) { const [fr, fc] = parseK([...matches][0]); spawnFloat(fc, fr, L`${combo}연쇄`, combo >= 5 ? "#F0D394" : "#7FD4D8"); }
          if (combo === 5) track("chain5");
          if (combo === 4) banner(L("멋진 연쇄!"), "#7FD4D8");
          else if (combo === 6) banner(L("초신성 연쇄!"), "#F0D394");
          await wait(dur(110));
        }
        for (const ns of created) {
          const t = grid[ns.anchor.r][ns.anchor.c];
          protectedKeys.add(K(ns.anchor.r, ns.anchor.c));
          if (t) { if (t.locked) { if (!t.fromBoss) progress.lock++; sfx.unlock(); } if (t.signal) { t.signal = 0; signalCaught(ns.anchor.r, ns.anchor.c); } t.special = ns.type; t.locked = false; t.highlight = 0; t.scaleX = t.scaleY = 1.38; spawnRing(ns.anchor.c, ns.anchor.r, "#FFFFFF", 1.3); if (farOn() && farX("born")) farX("born")(ns.type, ns.anchor.r, ns.anchor.c); }
        }
        fxChain = combo > 1;
        const { expanded, planeLaunches } = expandWave(matches, protectedKeys);
        const allPlanes = [...pending, ...planeLaunches]; pending = [];
        const fxNow = absorbFx.splice(0);
        // clear outward from where the match was made: a quick swell, then a pop
        let ox = 0, oy = 0, on = 0;
        for (const key of (matches.size ? matches : expanded)) { const [r, c] = parseK(key); ox += c; oy += r; on++; }
        if (on) { ox /= on; oy /= on; }
        if (pref[0] && first) { ox = pref[0].c; oy = pref[0].r; }
        const pops = [];
        let maxD = 0;
        for (const key of expanded) {
          if (protectedKeys.has(key)) continue;
          const [r, c] = parseK(key); if (!inBoard(r, c)) continue;
          const t = grid[r][c];
          if (!t || ice[r][c] || t.kind !== "gem" || t.locked) continue;
          const d = Math.hypot(c - ox, r - oy); maxD = Math.max(maxD, d);
          pops.push({ t, r, c, d, fx: fxNow.find(f => f.keys.has(key)) });
        }
        const span = Math.min(0.55, maxD * 0.07);
        // tiles reached by a scene (probe, meteor, supernova) break exactly when it gets to them
        for (const p of pops) { const d = cineDelay.get(K(p.r, p.c)); if (d != null) p.delay = d; }
        const baseMs = dur(fxNow.length ? 420 : 160 + Math.min(200, maxD * 26)), popMs = dur(save.fxShort ? 140 : 230);
        const D = Math.max(baseMs, cineHold, ...pops.map(p => p.delay != null ? p.delay + popMs : 0));
        // a plain match is out of sight after two thirds of its beat: the fall starts right then instead of waiting for the rest
        const T = !fxNow.length && !cineHold && pops.length ? D * (1 - 0.34 * (1 - span)) : D;
        await tween(T, k => {
          k *= T / D;
          const ms = k * D;
          for (const p of pops) {
            const t = p.t;
            if (p.fx) {
              const own = p.fx.at ? p.fx.at.get(K(p.r, p.c)) || 0 : 0, kk = p.fx.at ? Math.max(0, Math.min(1, (ms - own) / p.fx.fall)) : Math.min(1, ms / Math.max(1, Math.max(baseMs, cineHold) * 0.92)), e = kk * kk, dx = p.c - p.fx.c, dy = p.r - p.fx.r, ang = e * (p.fx.turn || 2.2);
              if (p.fx.at && kk <= 0) continue;
              t.x = p.fx.c + (dx * Math.cos(ang) - dy * Math.sin(ang)) * (1 - e);
              t.y = p.fx.r + (dx * Math.sin(ang) + dy * Math.cos(ang)) * (1 - e);
              // stretched toward the hole as it falls in
              t.rot = Math.atan2(p.fx.r - t.y, p.fx.c - t.x); t.scaleX = (1 - e * 0.9) * (1 + e * 1.3); t.scaleY = (1 - e * 0.9) * (1 - e * 0.45); t.alpha = 1 - e * 0.95;
            } else {
              let lk;
              if (p.delay != null) lk = Math.max(0, Math.min(1, (ms - p.delay) / popMs));
              else { const s0 = maxD ? (p.d / maxD) * span : 0; lk = Math.max(0, Math.min(1, (k * D / baseMs - s0) / Math.max(0.01, 1 - span))); }
              const sc = lk < 0.35 ? 1 + (lk / 0.35) * 0.2 : 1.2 * (1 - (lk - 0.35) / 0.65);
              t.scaleX = t.scaleY = Math.max(0.05, sc); t.alpha = lk < 0.35 ? 1 : Math.max(0, 1 - (lk - 0.35) / 0.3);
              if (lk > 0.35 && !p.burst) { p.burst = 1; t.highlight = 0; spawnShards(t, p.r, p.c, p.delay != null ? p.c : ox, p.delay != null ? p.r - 0.6 : oy, p.delay != null ? 1.25 : 0.9); }
            }
          }
        });
        cineDelay.clear(); cineHold = 0;
        let cleared = applyDamage(expanded, protectedKeys, first && twoStep, natural ? matches : null);
        if (allPlanes.length) {
          const hits = await launchPlanes(allPlanes);
          if (hits.size) {
            const sub = expandWave(hits, new Set());
            // a special set off by a satellite plays its scene, and its tiles break as it reaches them
            if (cineHold) {
              const subPops = [];
              for (const key of sub.expanded) { const [r, c] = parseK(key); const t = inBoard(r, c) && grid[r][c]; const d = cineDelay.get(key); if (t && t.kind === "gem" && !t.locked && !ice[r][c] && d != null) subPops.push({ t, r, c, d }); }
              const pm = dur(save.fxShort ? 140 : 230), SD = Math.max(cineHold, ...subPops.map(p => p.d + pm));
              await tween(SD, k => { const ms = k * SD; for (const p of subPops) { const lk = Math.max(0, Math.min(1, (ms - p.d) / pm)); if (lk <= 0) continue; const t = p.t; t.scaleX = t.scaleY = Math.max(0.05, lk < 0.35 ? 1 + lk / 0.35 * 0.2 : 1.2 * (1 - (lk - 0.35) / 0.65)); t.alpha = lk < 0.35 ? 1 : Math.max(0, 1 - (lk - 0.35) / 0.3); if (lk > 0.35 && !p.burst) { p.burst = 1; spawnShards(t, p.r, p.c, p.c, p.r - 0.6, 1.2); } } });
            }
            cineDelay.clear(); cineHold = 0; absorbFx.length = 0;
            cleared += applyDamage(sub.expanded, new Set(), false, null);
            if (sub.planeLaunches.length) pending.push(...sub.planeLaunches);
          }
        }
        progress.energy += cleared;
        if (cleared) haptic(cleared >= 15 ? 55 : cleared >= 6 ? 32 : 16, cleared >= 15 ? 2 : 1);
        score += cleared * 10 * combo;
        const tierF = 1 - 0.45 * Math.min(1, Math.log10(cfg.level) / 4);
        fever = Math.min(100, fever + (cleared * 1.9 + (combo >= 3 ? 6 : 0)) * feverMul * tierF);
        updateHUD();
        if (!cfg._slow && allGoalsDone()) {
          // the finishing move: a flash and a short slow-motion beat
          // only a beat (about 0.7 s of real time): it used to stay slow until the level ended, so a long cascade after it dragged
          cfg._slow = 1; speedScale = (SPEED_MAP[save.speed] || 1) * 2.4;
          { const c0 = cfg; setTimeout(() => { if (cfg === c0 && c0._slow === 1) { c0._slow = 2; speedScale = SPEED_MAP[save.speed] || 1; } }, 700); }
          const fl = document.createElement("div"); fl.className = "final-flash"; document.body.appendChild(fl); setTimeout(() => fl.remove(), 950);
          haptic(50, 2); sfx.warp();
        }
        await collapseAndRefill();
        first = false; active = null;
      }
      if (fever >= 100 && !allGoalsDone()) await warpNukeDrop();
      if (cfg.photo) await photoShots();
      if (allGoalsDone()) { await onLevelClear(); return; }
      if (cfg.photo && !noWorld && cfg._turnMark !== moveNo) { cfg._turnMark = moveNo; photoTurn(); }
      // after each move the place itself takes a turn (clouds spread, asteroids drift, storms turn...)
      if (!noWorld && cfg._turnMark !== moveNo) {
        cfg._turnMark = moveNo;
        const moved = await worldTurn();
        if (moved) { await collapseAndRefill(); await resolveCascade(null, [], [], false, true); return; }
      }
      if (movesLeft <= 0) { onLevelFail(); return; }
      ensurePlayable();
      if (leaving) leaveOff(true); else if (fastFwd) setFast(false);
      lastSwipe = null; fxSeenFlush();
      busy = false;
      resetHintTimer();
    }

    // ---------- Sputnik's orbit (history mission): two signal marks travel around the board, one cell per move ----------
    let beepAnim = [];
    function beepStep() {
      const m = cfg.mission, n = m.orbit.length, g = cfg.goals.find(x => x.type === "mission");
      const left = g ? g.target - (progress.mission || 0) : 0;
      beepAnim = [];
      for (let k = 0; k < m.at.length; k++) {
        const [r, c] = m.orbit[m.at[k]];
        if (mark[r][c] > 0) { mark[r][c] = 0; m.at[k] = (m.at[k] + 1) % n; beepAnim[k] = { fr: r, fc: c, t0: performance.now() }; }
        else { m.at[k] = (m.at[(k + 1) % m.at.length] + (n >> 1)) % n; beepAnim[k] = { pop: performance.now() }; }   // caught: a new pass starts on the far side
      }
      if (m.at.length > 1 && m.at[0] === m.at[1]) m.at[1] = (m.at[1] + 2) % n;
      for (let k = 0; k < m.at.length; k++) { const [r, c] = m.orbit[m.at[k]]; mark[r][c] = k < left ? 1 : 0; }
      if (left > 0) { sfx.tone(880, 0.05, "square", 0.018); sfx.tone(880, 0.05, "square", 0.018, 0.14); }
    }
    function beepCaught(r, c) {
      sfx.tone(1318.5, 0.08, "square", 0.04); sfx.tone(1318.5, 0.08, "square", 0.04, 0.13);
      spawnFloat(c, r, L("삐-삐!"), "#8FE3FF"); haptic(18);
    }
    function beepOrbitPath(ctx, pad, cell) {
      const o = cfg.mission.orbit; if (!o.length) return;
      ctx.save(); ctx.strokeStyle = "rgba(143,227,255,0.32)"; ctx.lineWidth = 2; ctx.setLineDash([3, 6]);
      ctx.beginPath(); o.forEach(([r, c], i) => { const x = pad + (c + 0.5) * cell, y = pad + (r + 0.5) * cell; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); ctx.stroke();
      ctx.restore();
    }
    function beepDrawOver(ctx, pad, cell, now) {
      const m = cfg.mission;
      for (let k = 0; k < m.at.length; k++) {
        const [r, c] = m.orbit[m.at[k]]; if (!mark[r][c]) continue;
        let x = c, y = r, sc = 1; const a = beepAnim[k];
        if (a && a.t0) { const u = Math.min(1, (now - a.t0) / 380), e = easeInOutCubic(u); x = a.fc + (c - a.fc) * e; y = a.fr + (r - a.fr) * e; }
        if (a && a.pop) sc = Math.min(1, (now - a.pop) / 300);
        const px = pad + (x + 0.5) * cell, py = pad + (y + 0.5) * cell, w = (now * 0.0011 + k * 0.5) % 1;
        ctx.save();
        ctx.strokeStyle = `rgba(143,227,255,${((1 - w) * 0.75).toFixed(3)})`; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(px, py, cell * (0.4 + w * 0.42) * sc, 0, TAU); ctx.stroke();
        ctx.strokeStyle = "rgba(170,236,255,0.95)"; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.roundRect(px - cell * 0.47 * sc, py - cell * 0.47 * sc, cell * 0.94 * sc, cell * 0.94 * sc, cell * 0.14); ctx.stroke();
        drawSputnik(ctx, px + cell * 0.27, py - cell * 0.27, cell * 0.17 * sc, now);
        ctx.restore();
      }
    }
    // ---------- the place takes its turn ----------
    async function animateMoves(list, ms = 260) {
      if (!list.length) return;
      await tween(dur(ms), k => { const e = easeInOutCubic(k); for (const m of list) { m.t.x = m.fx + (m.tx - m.fx) * e; m.t.y = m.fy + (m.ty - m.fy) * e; if (m.fade) m.t.alpha = Math.min(1, 0.2 + k * 1.2); } });
      for (const m of list) { m.t.x = m.tx; m.t.y = m.ty; m.t.alpha = 1; }
    }
    const shuffled = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    async function worldTurn() {
      if (!cfg || roundEnded) return false;
      if (cfg.mission && cfg.mission.kind === "beep") beepStep();
      let moved = false;
      const notes = [];
      // acid clouds spread when none was cleared during the move
      const cg = cfg.goals.find(g => g.type === "cloud");
      if (cg) {
        const clouds = []; for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) if (grid[r][c] && grid[r][c].kind === "cloud" && !grid[r][c].fromBoss) clouds.push([r, c]);
        // spreading is capped so a bad streak can't bury the board
        if (!cfg._cloudHit && clouds.length < (cfg.clouds || []).length + 4) {
          outer: for (const [r, c] of shuffled(clouds)) for (const [dr, dc] of shuffled([[0, 1], [0, -1], [1, 0], [-1, 0]])) {
            const nr = r + dr, nc = c + dc, t = inBoard(nr, nc) ? grid[nr][nc] : null;
            if (isMatchable(t) && !t.locked && !ice[nr][nc] && !t.falling) {
              t.kind = "cloud"; t.gemId = -1; t.scaleX = t.scaleY = 1.3; cg.target++;
              sfx.crack(); spawnParticles(nc, nr, "#D8E070", 8); notes.push(L("산성 구름이 옆으로 번졌어요.")); break outer;
            }
          }
        }
        cfg._cloudHit = 0;
      }
      // drifting asteroids: up to three rocks slide one cell sideways
      if (cfg.world === "drift") {
        const rocks = []; for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) if (grid[r][c] && grid[r][c].kind === "rock") rocks.push([r, c]);
        const list = [], used = new Set();
        for (const [r, c] of shuffled(rocks).slice(0, 3)) {
          for (const dc of shuffled([-1, 1])) {
            const nc = c + dc, o = inBoard(r, nc) ? grid[r][nc] : null;
            if (!o || o.kind === "rock" || o.kind === "cloud" || o.locked || used.has(K(r, nc)) || used.has(K(r, c))) continue;
            const rk = grid[r][c]; grid[r][c] = o; grid[r][nc] = rk; used.add(K(r, nc)); used.add(K(r, c));
            list.push({ t: rk, fx: c, fy: r, tx: nc, ty: r }, { t: o, fx: nc, fy: r, tx: c, ty: r }); break;
          }
        }
        if (list.length) { sfx.rock(); await animateMoves(list, 280); moved = true; }
      }
      // storm vortex: the eight cells around its eye turn one step clockwise
      if (cfg.vortex) {
        const { r, c } = cfg.vortex, ring = [[-1, -1], [-1, 0], [-1, 1], [0, 1], [1, 1], [1, 0], [1, -1], [0, -1]].map(([dr, dc]) => [r + dr, c + dc]);
        if (ring.every(([rr, cc]) => inBoard(rr, cc) && grid[rr][cc])) {
          const tiles = ring.map(([rr, cc]) => grid[rr][cc]), list = [];
          ring.forEach(([rr, cc], i) => { const [nr, nc] = ring[(i + 1) % 8]; grid[nr][nc] = tiles[i]; list.push({ t: tiles[i], fx: cc, fy: rr, tx: nc, ty: nr }); });
          sfx.swap(); await animateMoves(list, 320); moved = true;
        }
      }
      // ring conveyors: the marked rows flow one cell to the right
      if (cfg.conveyor) {
        const list = [];
        for (const rr of cfg.conveyor) {
          if (!mask[rr].every(Boolean) || !grid[rr].every(Boolean)) continue;
          const row = [...grid[rr]], back = cfg.world === "wobble" && moveNo % 2 === 0;   // first right, then left again
          for (let c = 0; c < GRID; c++) { const nc = (c + (back ? GRID - 1 : 1)) % GRID; grid[rr][nc] = row[c]; list.push(Math.abs(nc - c) > 1 ? { t: row[c], fx: back ? GRID : -1, fy: rr, tx: nc, ty: rr, fade: 1 } : { t: row[c], fx: c, fy: rr, tx: nc, ty: rr }); }
        }
        if (list.length) { sfx.swap(); await animateMoves(list, 280); moved = true; }
      }
      // the boss shows its next cells after every second move and strikes them after the third (see p6d_boss.js)
      if (boss && boss.hp > 0) {
        boss.turn++;
        if (boss.turn % 3 === 0) { if (await bossStrike(notes)) moved = true; }
        else if (boss.turn % 3 === 2) { bossAim(); if (boss.aim) notes.push(BOSS_SAY[boss.kind].next); }
      }
      if (await placeTurn(notes)) moved = true;
      // binary stars: the light swaps sides
      if (cfg.binary) { binaryActive ^= 1; selected = null; notes.push(binaryActive === 0 ? L("왼쪽 별이 빛나요. 왼쪽 절반에서 옮기세요.") : L("오른쪽 별이 빛나요. 오른쪽 절반에서 옮기세요.")); }
      if (notes.length) setStatus(notes[notes.length - 1]);
      updateHUD();
      return moved;
    }

    async function animateSwap(a, b, back = false) {
      const ta = grid[a.r][a.c], tb = grid[b.r][b.c];
      if (!back) sfx.swap();
      const ax = ta ? ta.x : a.c, ay = ta ? ta.y : a.r, bx = tb ? tb.x : b.c, by = tb ? tb.y : b.r;
      const pulled = !back && Math.hypot(ax - a.c, ay - a.r) > 0.2;   // already dragged along: go on at the finger's speed instead of starting from rest
      await tween(dur(back ? 230 : 170), raw => {
        const t = back ? easeOutBack(raw, 1.6) : pulled ? easeOutCubic(raw) : easeInOutCubic(raw), lift = Math.sin(raw * Math.PI);
        if (ta) { ta.x = ax + (b.c - ax) * t; ta.y = ay + (b.r - ay) * t; ta.scaleX = ta.scaleY = 1 + lift * 0.12; }
        if (tb) { tb.x = bx + (a.c - bx) * t; tb.y = by + (a.r - by) * t; tb.scaleX = tb.scaleY = 1 - lift * 0.08; }
      });
      grid[a.r][a.c] = tb; grid[b.r][b.c] = ta;
      if (tb) { tb.x = a.c; tb.y = a.r; tb.scaleX = tb.scaleY = 1; }
      if (ta) { ta.x = b.c; ta.y = b.r; ta.scaleX = ta.scaleY = 1; }
    }

    function allCellsSet() { const s = new Set(); for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) if (inBoard(r, c)) s.add(K(r, c)); return s; }

    async function handleSpecialSwap(a, b) {
      const sa = grid[a.r][a.c].special, sb = grid[b.r][b.c].special;
      await animateSwap(a, b);
      spendMove(); updateHUD();
      const posA = b, posB = a; // tile A now sits at b
      if (sa === "rainbow" || sb === "rainbow") {
        const bh = sa === "rainbow" ? posA : posB, other = sa === "rainbow" ? posB : posA;
        const ot = grid[other.r][other.c], osp = ot ? ot.special : null;
        grid[bh.r][bh.c] = null;
        if (osp === "rainbow" || osp === "blackhole" || osp === "nuke") {
          grid[other.r][other.c] = null; sfx.nuke(); haptic(90, 3); shakeT = 0.5;
          const all = allCellsSet();
          if (osp === "rainbow") { startNova(bh.r, bh.c, all, "hyper", 1.7); phenSeen("hyper"); setStatus(L("초신성 두 개가 겹쳐 극초신성이 됩니다. 판 전체를 두 번 휩쓸어요.")); banner(L("극초신성!"), "#FFE8A8"); }
          else { startNova(bh.r, bh.c, all, "grb", 1.4); startHole(other.r, other.c, 3, "grb"); startJets(other.r, other.c); phenSeen("grb"); setStatus(L("초신성이 블랙홀과 만나 감마선 폭발이 일어납니다. 판 전체를 휩쓸어요.")); banner(L("감마선 폭발!"), "#C9B6FF"); }
          await resolveCascade(all, [], [], osp === "rainbow"); return;
        }
        if (osp) {
          const col = mostCommonColor(), targets = [];
          for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) if (inBoard(r, c) && isMatchable(grid[r][c]) && grid[r][c].gemId === col) targets.push({ r, c });
          grid[other.r][other.c] = null;
          const nm = GEMS[col].name, n = targets.length, trig = new Set();
          if (osp === "plane") { setStatus(L`초신성의 빛을 받은 ${nm} ${n}개가 인공위성이 되어 서로 이어집니다. 다 이어지면 한꺼번에 날아올라요.`); banner(L("위성 관측망!"), "#BFD6FF"); phenSeen("network"); }
          else if (osp === "bomb") { setStatus(L`별의 재: 불타는 조각이 ${nm} ${n}개로 날아가 모두 유성으로 바꿉니다.`); banner(L("별의 재!"), "#FFB45A"); phenSeen("resonance"); }
          else { setStatus(L`초신성 충격파가 번지며 ${nm} ${n}개를 모두 탐사선으로 바꿉니다.`); banner(L("초신성 충격파!"), "#FFE8A8"); phenSeen("shock"); }
          await pairNova(bh, osp, targets, GEMS[col].color, (tg, i) => {
            const t = grid[tg.r][tg.c]; if (!t) return;
            if (t.locked) progress.lock++; t.special = (osp === "row" || osp === "column") ? (i % 2 ? "column" : "row") : osp; t.locked = false; t.scaleX = t.scaleY = 1.35; trig.add(K(tg.r, tg.c));
          });
          await resolveCascade(trig, [], [], false); return;
        }
        const col = ot && ot.kind === "gem" ? ot.gemId : mostCommonColor();
        const hits = new Set([K(other.r, other.c)]);
        setStatus(L`초신성 폭발: ${GEMS[col].name}이(가) 모두 부서집니다.`);
        for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) {
          const t = inBoard(r, c) ? grid[r][c] : null;
          if (isMatchable(t) && t.gemId === col) hits.add(K(r, c));
        }
        startNova(bh.r, bh.c, hits); phenSeen("nova");
        await resolveCascade(hits, [], [], false); return;
      }
      const isBH = (x) => x === "blackhole" || x === "nuke";
      if (isBH(sa) || isBH(sb)) {
        const dbl = isBH(sa) && isBH(sb);
        for (const ps of [posA, posB]) { const tt = grid[ps.r][ps.c]; if (tt && tt.special) grid[ps.r][ps.c] = null; }
        sfx.nuke(); haptic(90, 3); shakeT = 0.5;
        const pair = !dbl && PAIR_HOLE[isBH(sa) ? sb : sa];
        if (pair) {
          const cells = pair.run(posA, posB); phenSeen(pair.id); setStatus(pair.say); banner(pair.name, "#F0A040");
          await resolveCascade(cells, [], [], false); return;
        }
        const keys = diamondKeys(posA.r, posA.c, dbl ? 4 : 3);
        absorbFx.push({ r: posA.r, c: posA.c, keys: new Set(keys) });
        startHole(posA.r, posA.c, dbl ? 4 : 3, dbl ? "merger" : "hole", dbl); if (dbl) phenSeen("merger");
        setStatus(dbl ? L("블랙홀 두 개가 합쳐지며 중력파가 퍼집니다. 거대한 중력으로 두 번 빨아들여요.") : L("블랙홀이 주변을 더 넓게 빨아들입니다."));
        if (dbl) banner(L("블랙홀 병합!"), "#F0A040");
        await resolveCascade(new Set(keys), [], [], dbl); return;
      }
      if (sa === "plane" || sb === "plane") {
        const osp = sa === "plane" ? sb : sa;
        if (osp) {
          grid[posA.r][posA.c] = null; grid[posB.r][posB.c] = null;
          if (osp === "plane") {
            setStatus(L("인공위성 세 대가 편대를 이뤄 궤도에 오릅니다.")); banner(L("위성 편대!"), "#BFD6FF"); phenSeen("satFleet");
            // three satellites, each hitting just its target (as the old fleet did), so the combo stays as strong as before
            await resolveCascade(new Set(), [], [{ fromR: posA.r, fromC: posA.c, payload: "pin" }, { fromR: posB.r, fromC: posB.c, payload: "pin" }, { fromR: posA.r, fromC: posA.c, payload: "pin" }], false); return;
          }
          if (osp === "bomb") { setStatus(L("인공위성이 중력으로 유성을 끌고 가서 목표 위에 떨어뜨립니다.")); banner(L("중력 견인!"), "#FFB45A"); phenSeen("tractor"); }
          else { setStatus(L("인공위성이 탐사선을 싣고 날아가 목표 위에서 내보냅니다.")); banner(L("탐사선 분리!"), "#BFD6FF"); phenSeen("release"); }
          await resolveCascade(new Set(), [], [{ fromR: posA.r, fromC: posA.c, payload: osp }], false); return;
        }
      }
      const hits = new Set([K(posA.r, posA.c), K(posB.r, posB.c)]);
      const lA = sa === "row" || sa === "column", lB = sb === "row" || sb === "column";
      if (lA && lB) {
        grid[posA.r][posA.c] = null; grid[posB.r][posB.c] = null;
        for (const ax of ["row", "column"]) { const pr = probePath(posA.r, posA.c, ax, false); startProbe(pr, "twinProbe"); }
        for (let i = 0; i < GRID; i++) { hits.add(K(posA.r, i)); hits.add(K(i, posA.c)); }
        setStatus(L("쌍둥이 탐사선이 가로와 세로로 동시에 날아갑니다.")); banner(L("쌍둥이 보이저!"), "#7FD4D8"); phenSeen("twinProbe");
        await resolveCascade(hits, [], [], false); return;
      }
      if ((lA && sb === "bomb") || (lB && sa === "bomb")) {
        grid[posA.r][posA.c] = null; grid[posB.r][posB.c] = null; shakeT = 0.3;
        for (let d = -1; d <= 1; d++) {
          const rr = posA.r + d, cc = posA.c + d;
          if (rr >= 0 && rr < GRID) { startProbe(probePath(rr, posA.c, "row", false), "probeFleet"); for (let i = 0; i < GRID; i++) hits.add(K(rr, i)); }
          if (cc >= 0 && cc < GRID) { startProbe(probePath(posA.r, cc, "column", false), "probeFleet"); for (let i = 0; i < GRID; i++) hits.add(K(i, cc)); }
        }
        setStatus(L("탐사선 여섯 대가 편대를 이뤄 세 줄씩 가로세로로 날아갑니다.")); banner(L("탐사선 편대!"), "#7FD4D8"); phenSeen("probeFleet");
        await resolveCascade(hits, [], [], false); return;
      }
      if (sa === "bomb" && sb === "bomb") {
        grid[posA.r][posA.c] = null; grid[posB.r][posB.c] = null;
        for (let r = posA.r - 2; r <= posA.r + 2; r++) for (let c = posA.c - 2; c <= posA.c + 2; c++) if (r >= 0 && r < GRID && c >= 0 && c < GRID) hits.add(K(r, c));
        // five meteors: the middle and the four corners of the 5x5, one after another
        [[0, 0], [-1, -1], [1, 1], [-1, 1], [1, -1]].forEach(([dr, dc], i) => startMeteor(posA.r + dr, posA.c + dc, "shower", i * dur(95 * fxK("shower")), i ? 0.8 : 1.1));
        sfx.whoosh(); fxSeenMark("shower");
        setStatus(L("유성 다섯 개가 유성우로 쏟아져 5×5를 부숩니다.")); banner(L("유성우!"), "#FFB45A"); phenSeen("shower");
        await resolveCascade(hits, [], [], false); return;
      }
      const trig = new Set();
      if (sa) trig.add(K(posA.r, posA.c));
      if (sb) trig.add(K(posB.r, posB.c));
      await resolveCascade(trig, [], [], false);
    }

    const SPECIAL_NAMES = { row: L("가로 탐사선 발사. 끝에서 스윙바이로 꺾여 최대 3칸을 더 부숩니다."), column: L("세로 탐사선 발사. 끝에서 스윙바이로 꺾여 최대 3칸을 더 부숩니다."), plane: L("인공위성이 목표로 날아가 궤도를 돌며 십자 5칸을 부숩니다."), bomb: L("유성이 떨어져 주변 9칸을 부숩니다."), blackhole: L("블랙홀이 주변 12칸을 빨아들입니다."), nuke: L("블랙홀이 주변 12칸을 빨아들입니다.") };
    async function tapSpecial(r, c) {
      const t = grid[r][c];
      if (!t || !t.special || t.special === "rainbow") return;
      if (!litCell(r, c)) { sfx.invalid(); setStatus(placeNotLit()); return; }
      busy = true; selected = null; clearHint(); lastSwipe = null; moveSpot = { r, c };
      spendMove(); updateHUD();
      setStatus(SPECIAL_NAMES[t.special] || "");
      await resolveCascade(new Set([K(r, c)]), [], [], false);
    }

    async function trySwap(a, b) {
      if (busy || roundEnded) return;
      lastSwipe = { a, b };
      if (Math.abs(a.r - b.r) + Math.abs(a.c - b.c) !== 1 || !inBoard(a.r, a.c) || !inBoard(b.r, b.c)) return;
      const ta = grid[a.r][a.c], tb = grid[b.r][b.c];
      if (!ta || !tb) { restTile(a.r, a.c); restTile(b.r, b.c); return; }
      const home = () => { for (const [p, t] of [[a, ta], [b, tb]]) if (t) { const fx = t.x, fy = t.y; tween(dur(160), k => { const e = easeOutBack(k, 1.8); t.x = fx + (p.c - fx) * e; t.y = fy + (p.r - fy) * e; }); } };
      if (!litCell(a.r, a.c) || !litCell(b.r, b.c)) { sfx.invalid(); home(); setStatus(placeNotLit()); return; }
      if (!isMovable(ta) || !isMovable(tb)) {
        sfx.invalid(); home();
        const blocker = !isMovable(ta) ? ta : tb;
        setStatus(blocker.kind === "cloud" ? L("산성 구름은 옮길 수 없어요. 바로 옆에서 매치해 걷어 내세요.") : blocker.kind === "rock" ? L("운석은 움직일 수 없어요. 바로 옆에서 매치해 부숴 보세요.") : L("사슬에 묶인 천체는 옮길 수 없어요. 그 천체로 매치하면 풀립니다."));
        const t = blocker; t.scaleX = 1.12; t.scaleY = 0.9;
        return;
      }
      busy = true; selected = null; clearHint(); moveSpot = b;
      if (ta.special || tb.special) { await handleSpecialSwap(a, b); return; }
      const mp = mirrorPair(a, b);   // on the mirror planet the other side does the same
      await Promise.all([animateSwap(a, b), mp && animateSwap(mp.a, mp.b)]);
      if (!findMatches().size) {
        sfx.invalid(); haptic(12);
        setStatus(L("같은 천체 3개를 한 줄로, 또는 2×2로 모아 보세요."));
        await wait(dur(60)); await Promise.all([animateSwap(a, b, true), mp && animateSwap(mp.a, mp.b, true)]);
        busy = false; resetHintTimer(); return;
      }
      spendMove(); updateHUD();
      await resolveCascade(null, mp ? [b, a, mp.b, mp.a] : [b, a], [], false);
    }

    function findPossibleMove() {
      for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) {
        const t = inBoard(r, c) && litCell(r, c) ? grid[r][c] : null;
        if (t && t.special && isMovable(t)) {
          if (t.special !== "rainbow") return [{ r, c }];
          for (const [dr, dc] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
            const nr = r + dr, nc = c + dc;
            if (inBoard(nr, nc) && litCell(nr, nc) && isMovable(grid[nr][nc])) return [{ r, c }, { r: nr, c: nc }];
          }
        }
      }
      for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) {
        if (!inBoard(r, c) || !litCell(r, c) || !isMovable(grid[r][c])) continue;
        for (const [dr, dc] of [[0, 1], [1, 0]]) {
          const nr = r + dr, nc = c + dc;
          if (!inBoard(nr, nc) || !litCell(nr, nc) || !isMovable(grid[nr][nc])) continue;
          const flip = (p, q) => { const tmp = grid[p.r][p.c]; grid[p.r][p.c] = grid[q.r][q.c]; grid[q.r][q.c] = tmp; }, a = { r, c }, b = { r: nr, c: nc }, mp = mirrorPair(a, b);
          flip(a, b); if (mp) flip(mp.a, mp.b);
          const ok = findMatches().size > 0;
          if (mp) flip(mp.a, mp.b); flip(a, b);
          if (ok) return [{ r, c }, { r: nr, c: nc }];
        }
      }
      return null;
    }

    function reshuffleColors() {
      const cells = [];
      for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) if (inBoard(r, c) && isMatchable(grid[r][c]) && !grid[r][c].locked) cells.push(grid[r][c]);
      for (let attempt = 0; attempt < 60; attempt++) {
        for (const t of cells) t.gemId = randGem();
        if (!findMatches().size && findPossibleMove()) return true;
      }
      return false;
    }
    function ensurePlayable(silent = false) {
      if (findPossibleMove()) return;
      if (!reshuffleColors()) {
        // last resort: drop a laser onto a free gem
        for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) {
          const t = inBoard(r, c) ? grid[r][c] : null;
          if (isMatchable(t) && !t.locked && litCell(r, c)) { t.special = "row"; r = GRID; break; }
        }
      }
      if (!silent) setStatus(L("더 이상 맞출 수 있는 곳이 없어 천체를 다시 섞었어요."));
    }

    function clearHint() { hintPair = []; if (hintTimer) { clearTimeout(hintTimer); hintTimer = null; } }
    function resetHintTimer() {
      clearHint(); if (roundEnded) return;
      hintTimer = setTimeout(() => { if (!busy && !roundEnded) { const mv = findPossibleMove(); if (mv) hintPair = mv; } }, 6000);
    }

    // ---------- Tools ----------
    async function useHammer(r, c) {
      if (!inBoard(r, c)) return;
      const t = grid[r][c];
      if (!t && !ice[r][c]) return;
      if (t && t.kind === "probe" && !ice[r][c]) { setStatus(L("탐사선은 망치로 부술 수 없어요.")); return; }
      if (isBeing(t)) { setStatus(L("생물에게는 망치를 쓸 수 없어요.")); return; }
      armedTool = null; syncTools();
      save.tools.hammer--; persistSave(); syncTools();
      busy = true; clearHint();
      sfx.boom(); haptic(40); shakeT = 0.18; spawnRing(c, r, "#F0D394", 1.4);
      setStatus(L("망치로 한 칸을 부쉈어요. 이동 횟수는 그대로입니다."));
      await resolveCascade(new Set([K(r, c)]), [], [], false);
    }
    // survey drones: five small drones fly out and take on the obstacles only (ice, rock, chains, acid cloud)
    let drones = [];
    async function useDrones() {
      if (busy || roundEnded) return;
      if ((save.tools.drone || 0) <= 0) { toast(L("탐사 드론이 없어요. 정비소에서 살 수 있어요.")); return; }
      if (anyFalling()) return;
      const cand = [];
      for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) {
        if (!inBoard(r, c) || bossCell(r, c)) continue;
        const t = grid[r][c];
        const w = (ice[r][c] ? 3 + ice[r][c] : 0) + (t && t.kind === "rock" ? 3 + t.hp : 0) + (t && t.locked ? 3.5 : 0) + (t && t.kind === "cloud" ? 3.5 : 0);
        if (w > 0) cand.push([w + Math.random(), r, c]);
      }
      if (!cand.length) { toast(L("지금은 드론이 부술 장애물이 없어요.")); return; }
      armedTool = null; swapPick = null; selected = null; save.tools.drone--; persistSave(); syncTools();
      busy = true; clearHint(); sfx.whoosh();
      cand.sort((x, y) => y[0] - x[0]);
      const keys = new Set(), t0 = vnow();
      cand.slice(0, 5).forEach(([, r, c], i) => {
        const fly = dur(420 + i * 90);
        keys.add(K(r, c)); setDelay(K(r, c), fly);
        drones.push({ t0, D: fly, fx: GRID / 2 + (i - 2) * 0.9, fy: GRID + 0.6, x: c + 0.5, y: r + 0.5 });
        fxAt(fly, () => { sfx.impact(); spawnRing(c, r, "#9FE8FF", 0.9); spawnParticles(c, r, "#BFF2FF", 8); haptic(14); });
      });
      setStatus(L("탐사 드론이 장애물을 부쉈어요. 이동 횟수는 그대로입니다."));
      await resolveCascade(keys, [], [], false, true);
      drones = [];
      if (!roundEnded) { ensurePlayable(); busy = false; resetHintTimer(); }
    }
    function dronesDraw(ctx, pad, cell, now) {
      if (!drones.length) return;
      const t = vnow();
      for (const d of drones) {
        const k = Math.min(1, (t - d.t0) / d.D); if (k >= 1) continue;
        const e = easeInOutCubic(k), x = pad + (d.fx + (d.x - d.fx) * e) * cell, y = pad + (d.fy + (d.y - d.fy) * e - Math.sin(Math.PI * k) * 1.2) * cell, s = cell * 0.16;
        ctx.save(); ctx.translate(x, y);
        ctx.strokeStyle = "#E8F6FF"; ctx.lineWidth = Math.max(1, s * 0.22);
        for (const [dx, dy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(dx * s, dy * s); ctx.stroke(); ctx.beginPath(); ctx.ellipse(dx * s, dy * s, s * 0.55, s * 0.18, now * 0.05, 0, TAU); ctx.stroke(); }
        ctx.fillStyle = "#9FE8FF"; ctx.beginPath(); ctx.arc(0, 0, s * 0.42, 0, TAU); ctx.fill();
        ctx.restore();
      }
    }
    // orbit swap: pick any two blocks on the board and they trade places (no need to be side by side)
    let swapPick = null;
    async function useOrbitSwap(r, c) {
      if (!inBoard(r, c) || busy || roundEnded) return;
      const t = grid[r][c];
      if (!t || !isMovable(t) || t.kind === "probe" || t.kind === "alien" || t.kind === "rock" || ice[r][c]) { sfx.invalid(); setStatus(L("이 칸은 옮길 수 없어요. 다른 블록을 고르세요.")); return; }
      if (!swapPick) { swapPick = { r, c }; selected = { r, c }; sfx.click(); setStatus(L("바꿀 두 번째 블록을 누르세요.")); return; }
      if (swapPick.r === r && swapPick.c === c) { swapPick = null; selected = null; setStatus(L("첫 번째 블록을 다시 고르세요.")); return; }
      const a = swapPick, b = { r, c }; swapPick = null; selected = null;
      if ((save.tools.swap || 0) <= 0) { armedTool = null; syncTools(); return; }
      armedTool = null; save.tools.swap--; persistSave(); syncTools();
      busy = true; clearHint(); sfx.warp(); haptic(20);
      await animateSwap(a, b);
      setStatus(L("궤도 교체: 두 블록의 자리를 바꿨어요. 이동 횟수는 그대로입니다."));
      await resolveCascade(null, [b, a], [], false, true);
      if (!roundEnded) { ensurePlayable(); busy = false; resetHintTimer(); }
    }
    // meteor shower: you aim the first, big meteor; four more scatter around it, going for goal cells first
    async function useMeteorShower(r0, c0) {
      if (busy || roundEnded || !inBoard(r0, c0)) return;
      if ((save.tools.meteor || 0) <= 0) { armedTool = null; syncTools(); return; }
      if (anyFalling()) return;
      armedTool = null; save.tools.meteor--; persistSave(); syncTools();
      busy = true; clearHint();
      const weight = (r, c) => {
        const t = grid[r][c]; let s = Math.random();
        if (ice[r][c]) s += 4; if (mark[r] && mark[r][c]) s += 4;
        if (t && t.locked) s += 3; if (t && t.kind === "rock") s += 3; if (t && t.kind === "cloud") s += 3;
        if (r + 1 < GRID && grid[r + 1] && grid[r + 1][c] && grid[r + 1][c].kind === "probe") s -= 9;   // never under the probe's nose: it would land on the crater
        for (let rr = 0; rr < r; rr++) if (grid[rr][c] && grid[rr][c].kind === "probe") s += 2.5;   // clearing below a probe brings it down
        return s;
      };
      const keys = new Set(), cand = [];
      for (let r = r0 - 1; r <= r0 + 1; r++) for (let c = c0 - 1; c <= c0 + 1; c++) { const t = inBoard(r, c) ? grid[r][c] : null; if (inBoard(r, c) && !bossCell(r, c) && !(t && t.kind === "probe")) keys.add(K(r, c)); }
      startMeteor(r0, c0, "meteor", 0, 0.9);
      for (let r = r0 - 3; r <= r0 + 3; r++) for (let c = c0 - 3; c <= c0 + 3; c++) {
        const t = inBoard(r, c) ? grid[r][c] : null;
        if (!inBoard(r, c) || keys.has(K(r, c)) || bossCell(r, c) || (t && t.kind === "probe") || (!t && !ice[r][c])) continue;
        cand.push([weight(r, c), r, c]);
      }
      cand.sort((a, b) => b[0] - a[0]);
      cand.slice(0, 4).forEach(([, r, c], i) => { keys.add(K(r, c)); startMeteor(r, c, "meteor", (i + 1) * dur(150), 0.5); });
      setStatus(L("유성우가 쏟아졌어요. 이동 횟수는 그대로입니다."));
      await resolveCascade(keys, [], [], false, true);
      if (!roundEnded) { ensurePlayable(); busy = false; resetHintTimer(); }
    }
    // gravity flip (the tool's save key is still "shuffle", so old saves and shop stock carry over):
    // every column turns upside down at once — what was on top is now at the bottom, then whatever lines up pops
    async function useFlip() {
      if (busy || roundEnded) return;
      if (save.tools.shuffle <= 0) { toast(L("중력 반전이 없어요. 정비소에서 살 수 있어요.")); return; }
      if (anyFalling()) return;
      save.tools.shuffle--; persistSave(); syncTools();
      busy = true; clearHint(); sfx.warp(); haptic(30); shakeT = 0.12;
      const list = [], next = grid.map(row => row.slice());
      armedTool = null; swapPick = null; selected = null; syncTools();
      const fixed = (t) => t && (t.kind === "probe" || t.kind === "rock" || t.kind === "cloud" || t.kind === "alien" || t.locked);
      for (const line of gravLines()) {
        const cells = line.filter(([r, c]) => !bossCell(r, c) && !fixed(grid[r][c]));
        const n = cells.length;
        for (let i = 0; i < n; i++) {
          const [r, c] = cells[i], [nr, nc] = cells[n - 1 - i], t = grid[r][c];
          next[nr][nc] = t;
          if (t) list.push({ t, fx: t.x, fy: t.y, tx: nc, ty: nr });
        }
      }
      grid = next;
      await tween(dur(420), k => { const e = easeInOutCubic(k); for (const m of list) { m.t.x = m.fx + (m.tx - m.fx) * e; m.t.y = m.fy + (m.ty - m.fy) * e; m.t.rot = Math.sin(Math.PI * k) * 0.6; } });
      for (const m of list) { m.t.x = m.tx; m.t.y = m.ty; m.t.rot = 0; }
      setStatus(L("중력을 뒤집었어요. 이동 횟수는 그대로입니다."));
      await resolveCascade(null, [], [], false, true);
      if (!roundEnded) { ensurePlayable(); busy = false; resetHintTimer(); }
    }

    // ---------- Pointer ----------
    function pointerCell(x, y) {
      const rect = boardCanvas.getBoundingClientRect();
      const c = Math.floor((x - rect.left - metrics.pad) / metrics.cell), r = Math.floor((y - rect.top - metrics.pad) / metrics.cell);
      return inBoard(r, c) ? { r, c } : null;
    }
    boardCanvas.addEventListener("pointerdown", e => {
      if (busy || roundEnded) return;
      const cell = pointerCell(e.clientX, e.clientY); if (!cell) return;
      if (armedTool === "hammer") { useHammer(cell.r, cell.c); return; }
      if (armedTool === "meteor") { useMeteorShower(cell.r, cell.c); return; }
      if (armedTool === "swap") { useOrbitSwap(cell.r, cell.c); return; }
      if (!litCell(cell.r, cell.c)) { sfx.invalid(); setStatus(L("지금은 빛을 받는 쪽 절반에서만 옮길 수 있어요.")); return; }
      boardCanvas.setPointerCapture(e.pointerId);
      drag = { r: cell.r, c: cell.c, sx: e.clientX, sy: e.clientY, swapped: false };
      // resting a finger on a probe shows where it will fly
      const pt = grid[cell.r][cell.c];
      probePreview = pt && (pt.special === "row" || pt.special === "column") ? (lastSwipe = null, probePath(cell.r, cell.c, pt.special)) : null;
    });
    // dragging pulls the gem and pushes its neighbour the other way, so the swap starts under the finger
    const restTile = (r, c) => { const t = inBoard(r, c) ? grid[r][c] : null; if (t && !t.falling) { t.x = c; t.y = r; } };
    boardCanvas.addEventListener("pointermove", e => {
      if (!drag || drag.swapped || busy || roundEnded) return;
      const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
      const t = grid[drag.r][drag.c]; if (!t) return;
      const horiz = Math.abs(dx) >= Math.abs(dy), dist = horiz ? Math.abs(dx) : Math.abs(dy), sgn = Math.sign(horiz ? dx : dy) || 1;
      const nb = horiz ? { r: drag.r, c: drag.c + sgn } : { r: drag.r + sgn, c: drag.c };
      if (drag.nb && (drag.nb.r !== nb.r || drag.nb.c !== nb.c)) restTile(drag.nb.r, drag.nb.c);
      drag.nb = nb;
      const o = inBoard(nb.r, nb.c) ? grid[nb.r][nb.c] : null;
      const canMove = isMovable(t) && litCell(drag.r, drag.c), canO = o && isMovable(o) && litCell(nb.r, nb.c) && !o.falling;
      const m = Math.min(canMove && canO ? 0.5 : 0.18, dist / metrics.cell);
      if (canMove) { t.x = drag.c + (horiz ? sgn * m : 0); t.y = drag.r + (horiz ? 0 : sgn * m); }
      if (canO) { const mo = m * 0.85; o.x = nb.c - (horiz ? sgn * mo : 0); o.y = nb.r - (horiz ? 0 : sgn * mo); }
      if (dist >= Math.max(14, metrics.cell * 0.36)) {
        drag.swapped = true; probePreview = null;
        const from = { r: drag.r, c: drag.c }; drag = null;
        if (!inBoard(nb.r, nb.c)) { restTile(from.r, from.c); return; }
        trySwap(from, nb);
      }
    });
    function springHome(r, c) {
      const t = inBoard(r, c) ? grid[r][c] : null; if (!t || t.falling) return;
      const fx = t.x, fy = t.y; if (Math.abs(fx - c) < 0.01 && Math.abs(fy - r) < 0.01) return;
      tween(dur(150), k => { if (t.falling) return; const e = easeOutBack(k, 2); t.x = fx + (c - fx) * e; t.y = fy + (r - fy) * e; });
    }
    function finishPointer() {
      probePreview = null;
      if (!drag) return;
      const { r, c, swapped, nb } = drag; drag = null;
      const t = grid[r] && grid[r][c];
      springHome(r, c); if (nb) springHome(nb.r, nb.c);
      if (swapped || busy || roundEnded) return;
      if (selected) {
        if (selected.r === r && selected.c === c) { selected = null; return; }
        if (Math.abs(selected.r - r) + Math.abs(selected.c - c) === 1) { const from = selected; selected = null; trySwap(from, { r, c }); return; }
      }
      if (t && t.special && t.special !== "rainbow" && isMovable(t)) { tapSpecial(r, c); return; }
      sfx.click();
      selected = { r, c };
      if (t && t.special === "rainbow") setStatus(L("초신성은 옆 칸과 바꿔야 터져요. 바꾼 천체와 같은 색을 모두 부숩니다."));
    }
    boardCanvas.addEventListener("pointerup", finishPointer);
    boardCanvas.addEventListener("pointercancel", () => { probePreview = null; if (drag) { restTile(drag.r, drag.c); if (drag.nb) restTile(drag.nb.r, drag.nb.c); } drag = null; });
