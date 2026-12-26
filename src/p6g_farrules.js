    // =====================================================
    // 9g. TEN MORE PLACES (2026-12-25). Each has a rule nobody else has; the planets of other stars have a made-up being too.
    //     gale (hog):    every second move the marked row is blown two cells sideways, and a glass hedgehog gets stuck where the wind came in
    //     heat (ember):  a ball of heat must be cooled by matches beside it; every fourth move all of them warm up again
    //     lure (fish):   fish swim two cells toward the last match; lead them into one of the four springs
    //     lava (steam):  every second move the lava rises in three columns; a match on its surface cools it by one cell
    //     lantern (fly): only the cells near fireflies and near fresh matches are lit
    //     tug (egg):     a match beside an egg pushes it two cells away from the star; every third move everything is dragged one cell closer
    //     thread:        tiles tied by a thread go together
    //     bubble (bub):  three matches beside a bubble and it bursts, clearing what is around it
    //     echo (ring):   the ring of light widens by one each move; tiles cleared on it are gathered
    //     dustring:      every second move the inner and the outer rings turn opposite ways; matches in the middle wipe off the dust
    // =====================================================
    Object.assign(BEING_OF, { gale: "hog", heat: "ember", lure: "fish", lava: "steam", lantern: "fly", tug: "egg", thread: "thread", bubble: "bub", echo: "ring", dustring: "dust" });
    Object.assign(BEINGS, {
      hog: { name: L("뾰리"), home: "hd189733", say: L("뾰리가 바람을 타고 날아갔어요!"), text: L("유리 비를 맞고 자라는 유리 고슴도치예요. 바람에 날려 와 콕 박혀 있어요."), tip: L("두 수마다 화살표 줄이 바람에 두 칸씩 밀리고, 바람이 들어온 쪽에 뾰리가 박혀요. 옆에서 천체를 터뜨리면 다시 날아가요.") },
      ember: { name: L("이글이"), home: "kelt9", say: L("이글이가 시원해졌어요!"), text: L("별만큼 뜨거운 구름 속에서 끓고 있는 불덩이예요. 사실은 시원한 곳을 좋아해요."), tip: L("옆에서 천체를 터뜨릴 때마다 불꽃이 하나씩 꺼져요. 네 수마다 다시 뜨거워지니, 하나씩 몰아서 식히세요.") },
      fish: { name: L("몰랑이"), home: "k218", say: L("몰랑이가 샘에 닿았어요!"), text: L("따뜻한 바다를 떠다니는 말랑한 물고기예요. 소리가 나는 쪽으로 헤엄쳐 와요."), tip: L("몰랑이는 방금 천체를 맞춘 자리로 두 칸씩 헤엄쳐요. 동그란 샘까지 이끌어 주세요.") },
      steam: { name: L("김몽이"), home: "k2141", say: L("김몽이가 피어올랐어요!"), text: L("녹은 바위 바다에서 피어오르는 작은 김이에요. 용암이 식을 때 태어나요."), tip: L("두 수마다 용암이 차올라요. 용암에 잠긴 칸은 옮길 수 없어요. 용암 바로 위에서 천체를 터뜨리면 한 칸 식고 김몽이가 태어나요.") },
      fly: { name: L("깜박이"), home: "pso318", say: L("깜박이가 어둠을 밝혔어요!"), text: L("별이 없는 행성에서 스스로 빛나는 벌레예요. 한자리에 오래 있지 못해요."), tip: L("깜박이 둘레와 방금 터뜨린 자리만 보여요. 옆에서 천체를 터뜨리면 깜박이가 가로세로 줄을 환하게 밝혀요.") },
      egg: { name: L("동동이"), home: "wasp12", say: L("동동이가 별에게서 벗어났어요!"), text: L("별에게 끌려가는 행성에서 태어난 알이에요. 별 반대쪽으로 도망치고 싶어 해요."), tip: L("옆에서 천체를 터뜨리면 동동이가 왼쪽으로 두 칸 물러나요. 세 수마다 별이 모든 것을 오른쪽으로 한 칸 끌어당겨요. 왼쪽 끝까지 보내세요.") },
      thread: { thing: 1, name: L("별실"), home: "veil", text: L("이곳의 가스는 비단실처럼 가늘게 이어져 있어요."), tip: L("실로 이어진 두 천체는 하나를 터뜨리면 다른 하나도 같이 터져요.") },
      bub: { thing: 1, name: L("가스 거품"), home: "bubble", say: L("거품이 터졌어요!"), text: L("별에서 부는 바람이 둥근 거품을 부풀리고 있어요."), tip: L("거품 옆에서 천체를 세 번 터뜨리면 거품이 부풀다가 터지며 둘레를 모두 비워요.") },
      ring: { thing: 1, name: L("빛 메아리"), home: "rspup", text: L("별이 밝아질 때 나온 빛이 먼지에 차례로 닿아 고리처럼 퍼져 보여요."), tip: L("금빛 고리가 한 수마다 한 겹씩 넓어져요. 고리 위에서 터뜨린 천체만 모여요.") },
      dust: { thing: 1, name: L("검은 먼지"), home: "blackeye", text: L("이 은하는 안쪽과 바깥쪽이 서로 반대로 돌아요. 가운데는 검은 먼지가 가리고 있어요."), tip: L("두 수마다 안쪽과 바깥쪽 고리가 반대로 한 칸씩 돌아요. 가운데 칸에서 천체를 터뜨리면 먼지가 걷혀요.") }
    });
    const FAR_WORLDS = new Set(["gale", "heat", "lure", "lava", "lantern", "tug", "thread", "bubble", "echo", "dustring", "feed", "tide", "quad", "slide", "paint", "cradle", "jet", "order", "runner", "lens", "flare", "suns", "seek", "melt", "puff", "layers", "power", "charge", "spiral", "herd", "forge", "timer", "whirl", "rhythm", "balance", "dye", "clump", "bridge", "bar", "vine", "beam", "recipe", "streak", "rooms", "lane", "catch", "sort", "phantom", "chain", "petal", "ash", "socket", "flap", "trail", "ripen", "variety", "ferry", "dice", "moons", "sweep", "seesaw", "well", "crackle", "geyser", "rain", "opposite", "tailrun"]);
    const farX = (k) => { const o = cfg && FARX[cfg.world]; return o && o[k] && o[k].bind(o); };   // the second ten live in p6h_farrules2.js, one object each
    let FS = {}, moveSpot = null, linkNo = 0;   // the state of the place on this board, and where the last swap ended
    const farOn = () => !!cfg && FAR_WORLDS.has(cfg.world);
    const lavaTop = (c) => GRID - (FS.lava ? FS.lava[c] : 0);   // the first row that is under the lava
    const FAR_START = { gale: 2, heat: 3, lure: 2, lantern: 3, tug: 3, bubble: 2 };
    function farStart() {
      FS = {}; moveSpot = null; if (!farOn()) return; const w = cfg.world;
      if (w === "lava") { FS.lava = Array(GRID).fill(1); FS.shown = Array(GRID).fill(0); }
      if (w === "lantern") { FS.lit = Array.from({ length: GRID }, () => Array(GRID).fill(-1)); FS.a = Array.from({ length: GRID }, () => Array(GRID).fill(0)); }
      if (w === "lure") FS.pools = [[1, 1], [1, 6], [6, 1], [6, 6]];
      if (w === "echo") FS.ring = 0;
      if (w === "dustring") { FS.dust = new Set(); for (let r = 2; r < 6; r++) for (let c = 2; c < 6; c++) FS.dust.add(K(r, c)); }
      if (w === "gale") FS.dir = 1;
      const f = farX("start"); if (f) f();
    }
    function farPut() {
      if (FARX[cfg.world]) { const f = farX("put"); if (f) f(); return; }
      const w = cfg.world, who = beingOf(), free = shuffled(Array.from({ length: GRID * GRID }, (_, i) => [i >> 3, i & 7])).filter(([r, c]) => freeGem(r, c));
      if (w === "thread") {
        let n = new Set(grid.flat().filter(t => t && t.link).map(t => t.link)).size;
        for (const [r, c] of free) {
          if (n >= Math.min(3, goalRemaining("alien"))) break; if (grid[r][c].link) continue;
          const o = free.find(([y, x]) => !grid[y][x].link && Math.hypot(y - r, x - c) >= 3 && Math.hypot(y - r, x - c) <= 5.5); if (!o) continue;
          grid[r][c].link = grid[o[0]][o[1]].link = ++linkNo; n++;
        }
        return;
      }
      const max = FAR_START[w]; if (!max || w === "gale" && FS.begun) return; FS.begun = 1;
      for (const [r, c] of free) {
        const all = beingCells(); if (all.length >= max || beingLeft() < 1) break;
        if (all.some(([y, x]) => Math.abs(y - r) + Math.abs(x - c) < (w === "lure" ? 1 : 3))) continue;
        if (w === "lure" ? r < 3 || r > 4 || c < 3 || c > 4 : w === "tug" ? c < 3 || c > 5 || all.some(([y]) => y === r) : w === "gale" ? c > 1 && c < 6 : r < 1 || r > 6 || c < 1 || c > 6) continue;
        makeBeing(r, c, who, { heat: w === "heat" ? 2 : 0 });
      }
    }
    // before a wave of damage: a thread takes its other end along
    function farDamage(keys, kept) {
      if (farOn() && farX("damage")) farX("damage")(keys, kept);
      if (!farOn() || cfg.world !== "thread") return;
      const at = {}; for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) { const t = grid[r][c]; if (t && t.link) (at[t.link] = at[t.link] || []).push([r, c, t]); }
      for (const key of [...keys]) {
        if (kept.has(key)) continue; const [r, c] = parseK(key), t = inBoard(r, c) ? grid[r][c] : null; if (!t || !t.link || ice[r][c] || t.locked) continue;
        const pair = at[t.link] || [], o = pair.find(p => p[2] !== t); t.link = 0; if (!o) continue; o[2].link = 0;
        const k2 = K(o[0], o[1]); if (!kept.has(k2)) keys.add(k2);
        farPoint(r, c); spawnRing(o[1], o[0], "#8FF0F5", 1.5); spawnParticles(o[1], o[0], "#FFB09A", 10); sfx.unlock();
      }
    }
    function farPoint(r, c, col = "#FFE3A3") { progress.alien = (progress.alien || 0) + 1; score += 60; spawnParticles(c, r, col, 7); }
    // after a wave: what the place gets out of the cells that were cleared
    function farCleared(cells) {
      if (!farOn() || !cells.length) return; const w = cfg.world, fx = farX("cleared"); if (fx) { fx(cells); return; }
      if (w === "echo") { let n = 0; for (const [r, c] of cells) if (ringOf(r, c) === FS.ring) { farPoint(r, c); n++; } if (n) sfx.tone(700 + FS.ring * 120, 0.16, "sine", 0.04); }
      else if (w === "dustring") { for (const [r, c, k] of cells) if (FS.dust.delete(k)) { farPoint(r, c, "#C9B7A4"); sfx.unlock(); } }
      else if (w === "lava") {
        const done = new Set();
        for (const [r, c] of cells) if (!done.has(c) && FS.lava[c] > 0 && r >= lavaTop(c) - 1) { done.add(c); const y = lavaTop(c); FS.lava[c]--; farPoint(y, c, "#FFFFFF"); spawnRing(c, y, "#FFFFFF", 1.2); (FS.puffs = FS.puffs || []).push({ x: c, y, t0: performance.now(), s: Math.random() * 9 }); sfx.crack(); }
      } else if (w === "lantern") for (const [r, c] of cells) for (let y = r - 1; y <= r + 1; y++) for (let x = c - 1; x <= c + 1; x++) if (inBoard(y, x)) FS.lit[y][x] = moveNo + 3;
    }
    function farTouch(t, r, c) { const f = farX("touch"); if (f) { f(t, r, c); return; } if (t.who === "ember") { t.heat--; sfx.crack(); spawnParticles(c, r, "#DDF0FF", 8); } else if (t.who === "bub") { t.heat++; sfx.tone(420 + t.heat * 160, 0.18, "sine", 0.05); } }
    async function farFree(list, say, notes) {
      if (!list.length) return;
      await tween(dur(340), k => { for (const [r, , t] of list) { t.y = r - k * 0.8; t.alpha = 1 - k; t.scaleX = t.scaleY = 1 + k * 0.4; } });
      for (const [r, c] of list) { beingHome(r, c); grid[r][c] = null; }
      if (say) notes.push(say);
    }
    async function farTurn(notes) {
      if (FARX[cfg.world]) { const m = await farX("turn")(notes); updateHUD(); return !!m; }
      const w = cfg.world, B = BEINGS[beingOf()], mine = () => beingCells().map(([r, c]) => [r, c, grid[r][c]]), touched = () => mine().filter(m => m[2].hitMove === moveNo); let moved = false;
      if (w === "gale") {
        const out = touched(); if (out.length) { await farFree(out, B.say, notes); await collapseAndRefill(); moved = true; }
        if (moveNo % 2) { const rows = shuffled([0, 1, 2, 3, 4, 5, 6, 7].filter(r => mask[r].every(Boolean) && r !== FS.last)); FS.dir = -FS.dir; FS.gust = { r: rows[0], dir: FS.dir }; FS.last = rows[0]; notes.push(L("다음 수에 화살표 줄로 바람이 불어요.")); }
        else if (FS.gust) {
          const { r, dir } = FS.gust, row = [...grid[r]]; FS.gust = null;
          if (row.every(Boolean)) {
            sfx.whoosh(); const list = []; row.forEach((t, c) => { const n = (c + dir * 2 + GRID) % GRID; grid[r][n] = t; list.push(Math.abs(n - c) > 2 ? { t, fx: n - dir * 2, fy: r, tx: n, ty: r, fade: 1 } : { t, fx: c, fy: r, tx: n, ty: r }); });
            await animateMoves(list, 280); const c0 = dir > 0 ? 0 : GRID - 1;
            if (beingCells().length < 6 && beingLeft() >= 1 && freeGem(r, c0)) { makeBeing(r, c0, "hog"); sfx.crack(); spawnParticles(c0, r, "#BFE8FF", 12); }
          }
          moved = true;
        }
        if (!beingCells().length && beingLeft() >= 1) { FS.begun = 0; farPut(); moved = true; }
      } else if (w === "heat") {
        const out = mine().filter(m => m[2].heat <= 0); if (out.length) { await farFree(out, B.say, notes); await collapseAndRefill(); }
        if (moveNo % 4 === 0) { let n = 0; for (const [r, c, t] of mine()) if (t.heat < 3) { t.heat++; n++; t.scaleX = t.scaleY = 1.3; spawnRing(c, r, "#FF8A3C", 1.3); } if (n) { sfx.nuke(); notes.push(L("별이 이글이를 다시 데웠어요.")); } } else if (moveNo % 4 === 3) notes.push(L("다음 수에 이글이가 다시 뜨거워져요."));
        farPut(); moved = out.length > 0;
      } else if (w === "lure") {
        if (moveSpot) for (let step = 0; step < 2; step++) {
          const list = [], home = [];
          for (const [r, c, t] of mine()) {
            const dy = moveSpot.r - r, dx = moveSpot.c - c; if (!dy && !dx) continue;
            const ways = [[Math.sign(dy), 0, Math.abs(dy)], [0, Math.sign(dx), Math.abs(dx)]].filter(q => q[2]).sort((a, b) => b[2] - a[2]);
            for (const [ry, rx] of ways) { const y = r + ry, x = c + rx, o = inBoard(y, x) ? grid[y][x] : null; if (!o || o.kind !== "gem" || o.locked || ice[y][x] || list.some(m => m.t === o)) continue; grid[y][x] = t; grid[r][c] = o; list.push({ t, fx: c, fy: r, tx: x, ty: y }, { t: o, fx: x, fy: y, tx: c, ty: r }); if (FS.pools.some(p => p[0] === y && p[1] === x)) home.push([y, x, t]); break; }
          }
          if (list.length) { sfx.swap(); await animateMoves(list, 200); moved = true; }
          if (home.length) { await farFree(home, B.say, notes); await collapseAndRefill(); }
        }
        const n = beingCells().length; farPut(); moved = moved || beingCells().length !== n;
      } else if (w === "lava") {
        if (moveNo % 2 === 0) { const up = shuffled([0, 1, 2, 3, 4, 5, 6, 7].filter(c => FS.lava[c] < 4)).slice(0, 3); for (const c of up) { FS.lava[c]++; spawnParticles(c, lavaTop(c), "#FF7A2E", 10); } if (up.length) { sfx.rock(); haptic(16); selected = null; notes.push(L("용암이 차올랐어요. 용암 바로 위에서 터뜨리면 식어요.")); } }
      } else if (w === "lantern") {
        const out = touched();
        if (out.length) { for (const [r, c] of out) for (let i = 0; i < GRID; i++) { if (inBoard(r, i)) FS.lit[r][i] = moveNo + 3; if (inBoard(i, c)) FS.lit[i][c] = moveNo + 3; } await farFree(out, B.say, notes); await collapseAndRefill(); }
        const list = [];
        for (const [r, c, t] of mine()) { const o = shuffled([[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]).find(([y, x]) => y > 0 && y < 7 && x > 0 && x < 7 && freeGem(y, x) && !list.some(m => m.t === grid[y][x])); if (!o) continue; const [y, x] = o, g = grid[y][x]; grid[y][x] = t; grid[r][c] = g; list.push({ t, fx: c, fy: r, tx: x, ty: y }, { t: g, fx: x, fy: y, tx: c, ty: r }); }
        await animateMoves(list, 240); farPut(); moved = true;
      } else if (w === "tug") {
        const out = [], list = [];
        for (const [r, c, t] of touched().sort((a, b) => a[1] - b[1])) { let x = c; for (let i = 0; i < 2 && x > 0; i++) { const o = grid[r][x - 1]; if (!inBoard(r, x - 1) || !o || isBeing(o) || o.locked || ice[r][x - 1]) break; grid[r][x - 1] = t; grid[r][x] = o; const m = list.find(q => q.t === o); if (m) m.tx = x; else list.push({ t: o, fx: x - 1, fy: r, tx: x, ty: r }); x--; } if (x !== c) list.push({ t, fx: c, fy: r, tx: x, ty: r }); if (x === 0) out.push([r, 0, t]); }
        if (list.length) { sfx.swap(); await animateMoves(list, 260); moved = true; }
        if (out.length) { await farFree(out, B.say, notes); await collapseAndRefill(); moved = true; }
        if (moveNo % 3 === 0) {
          sfx.warp(); haptic(26); shakeT = 0.12; const all = []; let lost = 0;
          for (let r = 0; r < GRID; r++) {
            if (!mask[r].every(Boolean) || !grid[r].every(Boolean)) continue; const last = grid[r][GRID - 1]; if (isBeing(last)) lost++;
            for (let c = GRID - 1; c > 0; c--) { grid[r][c] = grid[r][c - 1]; all.push({ t: grid[r][c], fx: c - 1, fy: r, tx: c, ty: r }); }
            const t = newTile("gem", randGem(), r, 0); t.x = -1; t.y = r; t.falling = false; grid[r][0] = t; all.push({ t, fx: -1, fy: r, tx: 0, ty: r, fade: 1 }, { t: last, fx: GRID - 1, fy: r, tx: GRID - 0.3, ty: r }); spawnParticles(GRID - 1, r, "#FFB347", 5);
          }
          await animateMoves(all, 320); if (lost) notes.push(L("동동이가 별빛 속으로 끌려갔어요. 새 동동이를 지켜 주세요.")); moved = true;
        } else if (moveNo % 3 === 2) notes.push(L("다음 수에 별이 모두를 오른쪽으로 끌어당겨요."));
        const n = beingCells().length; farPut(); moved = moved || beingCells().length !== n;
      } else if (w === "thread") farPut();
      else if (w === "bubble") {
        const out = mine().filter(m => m[2].heat >= 3);
        if (out.length) {
          await tween(dur(260), k => { for (const [, , t] of out) { t.scaleX = t.scaleY = 1 + k * 1.1; t.alpha = 1 - k * 0.7; } });
          const keys = new Set(); for (const [r, c] of out) { beingHome(r, c); grid[r][c] = null; startMeteor && spawnRing(c, r, "#BFE4FF", 3.2); for (const k of diamondKeys(r, c, 2)) keys.add(k); }
          sfx.nuke(); haptic(50, 2); shakeT = 0.2; const e = expandWave(keys, new Set()); cineDelay.clear(); cineHold = 0; absorbFx.length = 0; progress.energy += applyDamage(e.expanded, new Set(), false, null);
          notes.push(B.say); await collapseAndRefill(); moved = true;
        }
        const n = beingCells().length; farPut(); moved = moved || beingCells().length !== n;
      } else if (w === "echo") { FS.ring = (FS.ring + 1) % 4; FS.ringT = performance.now(); }
      else if (w === "dustring") {
        if (moveNo % 2) notes.push(L("다음 수에 고리들이 돌아요."));
        else {
          const list = []; for (const [n, cw] of [[0, 1], [1, 1], [2, 0], [3, 0]]) { const cells = ringCells(n).filter(([r, c]) => inBoard(r, c) && grid[r][c]), ts = cells.map(([r, c]) => grid[r][c]), N = cells.length; cells.forEach(([r, c], i) => { const [y, x] = cells[(i + (cw ? 1 : N - 1)) % N]; grid[y][x] = ts[i]; list.push({ t: ts[i], fx: c, fy: r, tx: x, ty: y }); }); }
          sfx.swap(); await animateMoves(list, 360); moved = true;
        }
      }
      updateHUD(); return moved;
    }
    // ---------- how they look ----------
    function farUnder(ctx, now) {
      const { pad, cell } = metrics, w = cfg.world, W = cell * GRID; if (farX("under")) { farX("under")(ctx, now, pad, cell, W); return; }
      if (w === "gale" && FS.gust) { const y = pad + FS.gust.r * cell; ctx.fillStyle = "rgba(96,176,255,0.34)"; ctx.fillRect(pad, y, W, cell); }
      else if (w === "lure") for (const [r, c] of FS.pools || []) {
        ctx.save(); ctx.translate(pad + (c + 0.5) * cell, pad + (r + 0.5) * cell); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, cell * 0.75); g.addColorStop(0, "#1FA3A8"); g.addColorStop(0.65, "rgba(20,110,130,0.85)"); g.addColorStop(1, "rgba(20,110,130,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, cell * 0.75, 0, TAU); ctx.fill();
        for (const o of [0, 0.5]) { const q = (now / 2200 + o + c * 0.1) % 1; ctx.strokeStyle = `rgba(190,255,248,${(1 - q).toFixed(2)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, cell * (0.3 + 0.4 * q), 0, TAU); ctx.stroke(); } ctx.restore();
      } else if (w === "tug") {
        const k = moveNo % 3 === 2 ? 0.75 + 0.25 * Math.sin(now * 0.008) : 0.55, g = ctx.createLinearGradient(pad + W, 0, pad + W - cell * 2.6, 0); g.addColorStop(0, `rgba(255,190,80,${k})`); g.addColorStop(0.4, `rgba(255,110,40,${k * 0.45})`); g.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = g; ctx.fillRect(pad + W - cell * 2.6, pad, cell * 2.6, W);
        const e = ctx.createLinearGradient(pad, 0, pad + cell, 0); e.addColorStop(0, "rgba(134,182,255,0.55)"); e.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = e; ctx.fillRect(pad, pad, cell, W);
      } else if (w === "echo") {
        const n = FS.ring || 0; ctx.fillStyle = `rgba(255,203,87,${(0.40 + 0.08 * Math.sin(now * 0.004)).toFixed(3)})`; for (const [r, c] of ringCells(n)) if (inBoard(r, c)) ctx.fillRect(pad + c * cell, pad + r * cell, cell, cell);
        const x = pad + (3 - n) * cell, q = (2 + 2 * n) * cell; ctx.strokeStyle = "#FFCB57"; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(x, x, q, q, 8); ctx.stroke(); if (n) { ctx.beginPath(); ctx.roundRect(x + cell, x + cell, q - cell * 2, q - cell * 2, 6); ctx.stroke(); }
      }
    }
    let darkCv = null;
    function farOver(ctx, now) {
      const { pad, cell } = metrics, w = cfg.world, W = cell * GRID; ctx.save(); ctx.lineCap = "round"; if (farX("over")) farX("over")(ctx, now, pad, cell, W);
      if (w === "gale" && FS.gust) {
        const { r, dir } = FS.gust, y = pad + (r + 0.5) * cell; ctx.beginPath(); ctx.rect(pad, y - cell / 2, W, cell); ctx.clip(); ctx.strokeStyle = "#E4F4FF";
        for (let i = 0; i < 7; i++) { const q = (now / 900 + i * 0.37) % 1, x = pad + (dir > 0 ? q : 1 - q) * (W + cell * 2) - cell, h = y + (i - 3) * cell * 0.13; ctx.lineWidth = i % 2 ? 1.5 : 2.4; ctx.beginPath(); ctx.moveTo(x - dir * cell * 0.7, h); ctx.lineTo(x, h); ctx.stroke(); }
        ctx.lineWidth = 3; ctx.strokeStyle = "#FFCB57"; for (const x of [pad + cell * 0.5, pad + W - cell * 0.5]) { ctx.beginPath(); ctx.moveTo(x - dir * 5, y - 8); ctx.lineTo(x + dir * 5, y); ctx.lineTo(x - dir * 5, y + 8); ctx.stroke(); }
      } else if (w === "lava" && FS.lava) {
        const top = (x) => { const f = Math.max(0, Math.min(GRID - 1, x - 0.5)), a = Math.floor(f), b = Math.min(GRID - 1, a + 1); let k = f - a; k = k < 0.3 ? 0 : k > 0.7 ? 1 : (k - 0.3) / 0.4; k = k * k * (3 - 2 * k); return GRID - (FS.shown[a] * (1 - k) + FS.shown[b] * k); };
        for (let c = 0; c < GRID; c++) FS.shown[c] += (FS.lava[c] - FS.shown[c]) * 0.14;
        const line = () => { for (let i = 0; i <= 64; i++) { const x = i / 8, y = top(x); ctx.lineTo(pad + x * cell, pad + (y + (y < GRID - 0.05 ? 0.05 * Math.sin(x * 4 + now * 0.003) : 0)) * cell); } };
        const g = ctx.createLinearGradient(0, pad + W - cell * 4, 0, pad + W); g.addColorStop(0, "rgba(255,120,30,0.66)"); g.addColorStop(1, "rgba(150,20,5,0.84)"); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(pad, pad + W); line(); ctx.lineTo(pad + W, pad + W); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "#FFD98A"; ctx.lineWidth = 3; ctx.beginPath(); line(); ctx.stroke();
        for (let i = 0; i < 9; i++) { const c = (i * 5 + 2) % GRID, h = FS.shown[c]; if (h < 0.5) continue; const q = (now / (2400 + i * 170) + i * 0.31) % 1; ctx.fillStyle = `rgba(255,226,140,${(1 - q).toFixed(2)})`; ctx.beginPath(); ctx.arc(pad + (c + 0.2 + (i % 4) * 0.2) * cell, pad + W - q * h * cell, cell * (0.04 + 0.05 * q), 0, TAU); ctx.fill(); }
        FS.puffs = (FS.puffs || []).filter(p => now - p.t0 < 1300); for (const p of FS.puffs) { const k = Math.max(0, (now - p.t0) / 1300); ctx.save(); ctx.globalAlpha = 1 - k * k; ctx.translate(pad + (p.x + 0.5 + Math.sin(k * 7 + p.s) * 0.12) * cell, pad + (p.y + 0.4 - k * 1.7) * cell); drawBeing(ctx, "steam", cell * (0.7 + 0.5 * k), now, { seed: p.s, awake: 1 }); ctx.restore(); }
      } else if (w === "lantern" && FS.lit) {
        if (!darkCv) { darkCv = document.createElement("canvas"); darkCv.width = darkCv.height = GRID; } const d = darkCv.getContext("2d"), im = d.createImageData(GRID, GRID), fl = []; for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) if (isBeing(grid[r][c])) fl.push(grid[r][c]);
        for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) { const goal = FS.lit[r][c] >= moveNo || fl.some(t => (t.y - r) ** 2 + (t.x - c) ** 2 < 4.6) || roundEnded ? 0 : 0.95; FS.a[r][c] += (goal - FS.a[r][c]) * 0.12; const i = (r * GRID + c) * 4; im.data[i] = 3; im.data[i + 1] = 4; im.data[i + 2] = 10; im.data[i + 3] = 255 * FS.a[r][c]; }
        d.putImageData(im, 0, 0); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high"; ctx.beginPath(); ctx.rect(pad, pad, W, W); ctx.clip(); ctx.drawImage(darkCv, pad, pad, W, W);
      } else if (w === "thread") {
        const at = {}; for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) { const t = grid[r][c]; if (t && t.link) (at[t.link] = at[t.link] || []).push(t); }
        for (const id in at) { const [a, b] = at[id]; if (!b) continue; const X = t => pad + (t.x + 0.5) * cell, Y = t => pad + (t.y + 0.5) * cell, dx = X(b) - X(a), dy = Y(b) - Y(a), n = Math.hypot(dx, dy) || 1, s = Math.sin(now * 0.0016 + id * 2) * cell * 0.5, mx = (X(a) + X(b)) / 2 - dy / n * s, my = (Y(a) + Y(b)) / 2 + dx / n * s, col = ["#8FF0F5", "#FF9C86", "#FFE3A3"][id % 3];
          for (const [lw, st] of [[6, col + "55"], [2.4, col]]) { ctx.strokeStyle = st; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(X(a), Y(a)); ctx.quadraticCurveTo(mx, my, X(b), Y(b)); ctx.stroke(); }
          ctx.lineWidth = 2.6; for (const t of [a, b]) { ctx.beginPath(); ctx.arc(X(t), Y(t), cell * 0.43, 0, TAU); ctx.stroke(); } }
      } else if (w === "dustring" && FS.dust) {
        for (const k of FS.dust) { const [r, c] = parseK(k), x = pad + (c + 0.5) * cell, y = pad + (r + 0.5) * cell; for (let i = 0; i < 3; i++) { const a = i * 2.1 + r * 1.7 + c * 2.9 + now * 0.0003, px = x + Math.cos(a) * cell * 0.2, py = y + Math.sin(a) * cell * 0.2, g = ctx.createRadialGradient(px, py, 0, px, py, cell * 0.42); g.addColorStop(0, "rgba(38,22,16,0.62)"); g.addColorStop(0.6, "rgba(52,32,24,0.36)"); g.addColorStop(1, "rgba(52,32,24,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, cell * 0.42, 0, TAU); ctx.fill(); } }
        if (moveNo % 2 && !busy) { const x = pad + W / 2; ctx.strokeStyle = ctx.fillStyle = "#FFCB57"; ctx.lineWidth = 2; for (const [R, d] of [[1.5, 1], [3.5, -1]]) for (let k = 0; k < 4; k++) { const a = now * 0.0007 * d + k * TAU / 4, h = a + d * Math.PI / 2, px = x + R * cell * Math.cos(a), py = x + R * cell * Math.sin(a); ctx.beginPath(); ctx.arc(x, x, R * cell, d > 0 ? a - 0.4 : a, d > 0 ? a : a + 0.4); ctx.stroke(); ctx.beginPath(); ctx.moveTo(px + 7 * Math.cos(h), py + 7 * Math.sin(h)); ctx.lineTo(px + 5 * Math.cos(h + 2.3), py + 5 * Math.sin(h + 2.3)); ctx.lineTo(px + 5 * Math.cos(h - 2.3), py + 5 * Math.sin(h - 2.3)); ctx.fill(); } }
      }
      ctx.restore();
    }
    // two small shining eyes, the same for every being of this family
    function farEyes(c, s, y, d, r) { for (const k of [-1, 1]) { c.fillStyle = "#0B1424"; c.beginPath(); c.ellipse(k * d * s, y * s, r * s, r * 1.25 * s, 0, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc((k * d - r * 0.3) * s, (y - r * 0.45) * s, r * 0.42 * s, 0, TAU); c.fill(); } }
    const farBall = (c, s, r, a, b, e, y = 0) => { const g = c.createRadialGradient(-r * 0.35 * s, (y - r * 0.4) * s, r * 0.05 * s, 0, y * s, r * s); g.addColorStop(0, a); g.addColorStop(0.55, b); g.addColorStop(1, e); c.fillStyle = g; c.beginPath(); c.arc(0, y * s, r * s, 0, TAU); c.fill(); };
    const FAR_DRAW = {
      hog(c, s, t) {   // splinters of glass round a small blue body
        for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 11; i++) { const a = -Math.PI * (1.13 - i * 0.126) + ring * 0.06, L0 = (ring ? 0.36 : 0.45) + 0.02 * Math.sin(t * 2 + i), g = c.createLinearGradient(0, 0, Math.cos(a) * s * L0, Math.sin(a) * s * L0); g.addColorStop(0.3, ring ? "#3E8FE8" : "#1F5FC0"); g.addColorStop(1, "#F2FBFF"); c.fillStyle = g; c.beginPath(); c.moveTo(Math.cos(a + 0.24) * s * 0.2, Math.sin(a + 0.24) * s * 0.2 + s * 0.06); c.lineTo(Math.cos(a) * s * L0, Math.sin(a) * s * L0 + s * 0.06); c.lineTo(Math.cos(a - 0.24) * s * 0.2, Math.sin(a - 0.24) * s * 0.2 + s * 0.06); c.fill(); c.strokeStyle = "rgba(235,250,255,0.9)"; c.lineWidth = s * 0.01; c.stroke(); }
        farBall(c, s, 0.25, "#FFFFFF", "#BFE2FF", "#5A9BE0", 0.13); farEyes(c, s, 0.1, 0.095, 0.036); c.fillStyle = "#12305E"; c.beginPath(); c.ellipse(0, s * 0.19, s * 0.035, s * 0.026, 0, 0, TAU); c.fill();
        c.fillStyle = "#7DB6F0"; for (const k of [-1, 1]) { c.beginPath(); c.ellipse(k * s * 0.12, s * 0.38, s * 0.06, s * 0.035, 0, 0, TAU); c.fill(); }
      },
      ember(c, s, t, p) {   // flames that go out one by one
        const h = p.heat == null ? 2 : p.heat, k = 0.7 + 0.12 * h, g = c.createLinearGradient(0, -s * 0.5, 0, s * 0.3); g.addColorStop(0, "#FFF2B0"); g.addColorStop(0.45, "#FF9A2E"); g.addColorStop(1, "#E2380F"); c.fillStyle = g; c.beginPath(); c.moveTo(-s * 0.3, s * 0.12);
        for (let i = 0; i < 5; i++) { const x0 = -0.3 + i * 0.12, tip = [0.26, 0.38, 0.5, 0.38, 0.26][i] * k + 0.035 * Math.sin(t * 7 + i * 1.7); c.quadraticCurveTo((x0 + 0.01) * s, -tip * 0.6 * s, (x0 + 0.06 + 0.02 * Math.sin(t * 5 + i)) * s, -tip * s); c.quadraticCurveTo((x0 + 0.11) * s, -tip * 0.55 * s, (x0 + 0.12) * s, -0.1 * s); }
        c.lineTo(s * 0.3, s * 0.12); c.fill(); farBall(c, s, 0.29, "#FFF6CC", "#FFA63C", "#C9300C", 0.1); farEyes(c, s, 0.07, 0.1, 0.04); c.strokeStyle = "#5A1405"; c.lineWidth = s * 0.02; c.beginPath(); c.arc(0, s * 0.15, s * 0.05, 0.3, Math.PI - 0.3); c.stroke();
        for (let i = 0; i < 3; i++) { c.beginPath(); c.arc((i - 1) * s * 0.17, s * 0.455, s * 0.05, 0, TAU); c.fillStyle = i < h ? "#FFCB57" : "#000"; c.fill(); c.strokeStyle = "#FFCB57"; c.lineWidth = s * 0.018; c.stroke(); }
      },
      fish(c, s, t) {   // soft, with long clear fins
        c.save(); c.rotate(0.1 * Math.sin(t * 2)); for (const k of [-1, 1]) { const g = c.createLinearGradient(0, 0, k * s * 0.46, 0); g.addColorStop(0, "rgba(90,230,215,0.95)"); g.addColorStop(1, "rgba(225,160,255,0.75)"); c.fillStyle = g; c.beginPath(); c.moveTo(k * s * 0.16, -s * 0.06); c.bezierCurveTo(k * s * 0.34, -s * (0.34 + 0.06 * Math.sin(t * 4)), k * s * 0.5, -s * 0.12, k * s * 0.44, s * (0.1 + 0.07 * Math.sin(t * 4))); c.quadraticCurveTo(k * s * 0.3, s * 0.06, k * s * 0.16, s * 0.12); c.fill(); }
        c.fillStyle = "rgba(160,240,235,0.85)"; c.beginPath(); c.moveTo(-s * 0.08, s * 0.2); c.quadraticCurveTo(-s * 0.26, s * 0.42, -s * 0.12 + s * 0.05 * Math.sin(t * 5), s * 0.48); c.quadraticCurveTo(0, s * 0.36, s * 0.12 + s * 0.05 * Math.sin(t * 5), s * 0.48); c.quadraticCurveTo(s * 0.26, s * 0.42, s * 0.08, s * 0.2); c.fill();
        farBall(c, s, 0.29, "#FFFFFF", "#7FF0DD", "#1D9AA6"); farEyes(c, s, -0.02, 0.12, 0.044); c.strokeStyle = "#0E4A52"; c.lineWidth = s * 0.02; c.beginPath(); c.arc(0, s * 0.06, s * 0.05, 0.25, Math.PI - 0.25); c.stroke(); c.fillStyle = "rgba(255,150,190,0.8)"; for (const k of [-1, 1]) { c.beginPath(); c.ellipse(k * s * 0.18, s * 0.07, s * 0.035, s * 0.022, 0, 0, TAU); c.fill(); }
        c.strokeStyle = "#BFFFF4"; c.lineWidth = s * 0.02; c.beginPath(); c.moveTo(0, -s * 0.28); c.quadraticCurveTo(s * 0.04, -s * 0.38, s * 0.1, -s * 0.38 + s * 0.02 * Math.sin(t * 3)); c.stroke(); c.fillStyle = "#FFCB57"; c.beginPath(); c.arc(s * 0.11, -s * 0.38, s * 0.04, 0, TAU); c.fill(); c.restore();
      },
      steam(c, s, t) {   // a curl of warm steam
        const g = c.createLinearGradient(0, -s * 0.45, 0, s * 0.42); g.addColorStop(0, "#FFFFFF"); g.addColorStop(0.6, "#F4E3DA"); g.addColorStop(1, "rgba(255,150,90,0.6)"); c.fillStyle = g;
        for (const [x, y, r] of [[-0.18, 0.05, 0.17], [0.18, 0.05, 0.17], [0, -0.1, 0.25], [0, 0.1, 0.22], [-0.09, 0.27, 0.1], [0.05, 0.36, 0.065], [0.11, -0.32, 0.1], [0.2, -0.41, 0.05]]) { c.beginPath(); c.arc((x + 0.012 * Math.sin(t * 3 + y * 9)) * s, y * s, r * s, 0, TAU); c.fill(); }
        farEyes(c, s, -0.06, 0.09, 0.036); c.strokeStyle = "#6E3B2A"; c.lineWidth = s * 0.018; c.beginPath(); c.arc(0, s * 0.02, s * 0.04, 0.2, Math.PI - 0.2); c.stroke(); c.fillStyle = "rgba(255,130,90,0.75)"; for (const k of [-1, 1]) { c.beginPath(); c.ellipse(k * s * 0.16, s * 0.0, s * 0.035, s * 0.02, 0, 0, TAU); c.fill(); }
      },
      fly(c, s, t) {
        for (const k of [-1, 1]) { c.save(); c.rotate(k * (0.5 + 0.14 * Math.sin(t * 16))); const g = c.createLinearGradient(0, 0, k * s * 0.4, -s * 0.2); g.addColorStop(0, "rgba(255,255,255,0.95)"); g.addColorStop(1, "rgba(150,190,255,0.5)"); c.fillStyle = g; c.beginPath(); c.ellipse(k * s * 0.25, -s * 0.16, s * 0.21, s * 0.1, k * -0.5, 0, TAU); c.fill(); c.restore(); }
        const u = 0.8 + 0.2 * Math.sin(t * 3), g = c.createRadialGradient(0, s * 0.2, 0, 0, s * 0.2, s * 0.34); g.addColorStop(0, `rgba(230,255,150,${u})`); g.addColorStop(1, "rgba(200,255,90,0)"); c.fillStyle = g; c.beginPath(); c.arc(0, s * 0.2, s * 0.34, 0, TAU); c.fill();
        c.save(); c.translate(0, s * 0.17); c.scale(0.8, 1.05); farBall(c, s, 0.21, "#FFFFFF", "#E8FF8A", "#8CC93A"); c.strokeStyle = "rgba(90,130,30,0.75)"; c.lineWidth = s * 0.016; for (const y of [0.03, 0.1]) { c.beginPath(); c.moveTo(-s * 0.18, y * s); c.quadraticCurveTo(0, (y + 0.05) * s, s * 0.18, y * s); c.stroke(); } c.restore();
        farBall(c, s, 0.17, "#8FA8E8", "#46589C", "#222E5C", -0.1); farEyes(c, s, -0.11, 0.07, 0.036); c.strokeStyle = "#A9BDF5"; c.lineWidth = s * 0.02; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(k * s * 0.05, -s * 0.25); c.quadraticCurveTo(k * s * 0.08, -s * 0.37, k * s * 0.17, -s * 0.39); c.stroke(); c.fillStyle = "#F2FFB0"; c.beginPath(); c.arc(k * s * 0.17, -s * 0.39, s * 0.03, 0, TAU); c.fill(); }
      },
      egg(c, s, t) {
        c.save(); c.rotate(0.07 * Math.sin(t * 5)); const q = c.createLinearGradient(s * 0.1, 0, s * 0.5, 0); q.addColorStop(0, "rgba(255,170,90,0.9)"); q.addColorStop(1, "rgba(255,110,40,0)"); c.fillStyle = q; c.beginPath(); c.moveTo(s * 0.1, -s * 0.26); c.quadraticCurveTo(s * 0.36, -s * 0.16, s * 0.5, s * 0.04 * Math.sin(t * 6)); c.quadraticCurveTo(s * 0.36, s * 0.2, s * 0.1, s * 0.32); c.fill();
        const g = c.createRadialGradient(-s * 0.12, -s * 0.14, s * 0.02, -s * 0.03, s * 0.02, s * 0.42); g.addColorStop(0, "#FFF7E8"); g.addColorStop(0.55, "#FFC27A"); g.addColorStop(1, "#C2502A"); c.fillStyle = g; c.beginPath(); c.moveTo(-s * 0.03, -s * 0.4); c.bezierCurveTo(s * 0.22, -s * 0.36, s * 0.3, s * 0.05, s * 0.23, s * 0.2); c.bezierCurveTo(s * 0.16, s * 0.42, -s * 0.22, s * 0.42, -s * 0.29, s * 0.2); c.bezierCurveTo(-s * 0.36, s * 0.05, -s * 0.28, -s * 0.36, -s * 0.03, -s * 0.4); c.fill();
        c.fillStyle = "rgba(190,70,30,0.6)"; for (const [x, y, r] of [[-0.14, -0.22, 0.035], [0.1, -0.2, 0.045], [0.15, 0.25, 0.04], [-0.2, 0.24, 0.03]]) { c.beginPath(); c.arc(x * s, y * s, r * s, 0, TAU); c.fill(); }
        c.translate(-s * 0.05, 0); farEyes(c, s, 0.0, 0.1, 0.042); c.fillStyle = "#6E2410"; c.beginPath(); c.ellipse(0, s * 0.11, s * 0.026, s * 0.034, 0, 0, TAU); c.fill(); c.restore();
      },
      thread(c, s, t) { for (const [lw, a] of [[0.12, 0.35], [0.045, 1]]) { c.strokeStyle = `rgba(143,240,245,${a})`; c.lineWidth = s * lw; c.beginPath(); c.moveTo(-s * 0.26, s * 0.2); c.bezierCurveTo(-s * 0.2, -s * (0.36 + 0.06 * Math.sin(t * 2)), s * 0.2, s * (0.36 + 0.06 * Math.sin(t * 2)), s * 0.26, -s * 0.2); c.stroke(); } for (const k of [-1, 1]) { c.save(); c.translate(k * s * 0.26, -k * s * 0.2); farBall(c, s, 0.14, "#FFFFFF", k > 0 ? "#FF9C86" : "#8FF0F5", k > 0 ? "#B8402A" : "#1D7E92"); c.restore(); } },
      bub(c, s, t, p) {
        const h = p.heat || 0, r = 0.3 + 0.055 * h + 0.012 * Math.sin(t * 4), g = c.createRadialGradient(0, 0, s * r * 0.3, 0, 0, s * r); g.addColorStop(0, "rgba(90,160,255,0.22)"); g.addColorStop(0.75, "rgba(110,185,255,0.5)"); g.addColorStop(0.95, "rgba(225,244,255,0.98)"); g.addColorStop(1, "rgba(225,244,255,0)"); c.fillStyle = g; c.beginPath(); c.arc(0, 0, s * r, 0, TAU); c.fill();
        c.strokeStyle = "rgba(255,255,255,0.95)"; c.lineWidth = s * 0.03; c.beginPath(); c.arc(0, 0, s * r * 0.78, 3.5, 4.4); c.stroke(); const q = c.createRadialGradient(0, 0, 0, 0, 0, s * 0.13); q.addColorStop(0, "#fff"); q.addColorStop(0.4, "#DDEEFF"); q.addColorStop(1, "rgba(150,200,255,0)"); c.fillStyle = q; c.beginPath(); c.arc(0, 0, s * 0.13, 0, TAU); c.fill();
        c.strokeStyle = "#fff"; c.lineWidth = s * 0.015; for (const a of [0, Math.PI / 2]) { c.beginPath(); c.moveTo(-Math.cos(a) * s * 0.17, -Math.sin(a) * s * 0.17); c.lineTo(Math.cos(a) * s * 0.17, Math.sin(a) * s * 0.17); c.stroke(); }
        for (let i = 0; i < 3; i++) { c.beginPath(); c.arc((i - 1) * s * 0.17, s * 0.455, s * 0.05, 0, TAU); c.fillStyle = i < h ? "#FFCB57" : "#000"; c.fill(); c.strokeStyle = "#FFCB57"; c.lineWidth = s * 0.018; c.stroke(); }
      },
      ring(c, s, t) { for (let i = 0; i < 3; i++) { const q = (t * 0.25 + i / 3) % 1; c.strokeStyle = `rgba(255,210,120,${(1 - q * 0.8).toFixed(2)})`; c.lineWidth = s * 0.045; c.beginPath(); c.arc(0, 0, s * (0.12 + 0.34 * q), 0, TAU); c.stroke(); } const g = c.createRadialGradient(0, 0, 0, 0, 0, s * 0.17); g.addColorStop(0, "#fff"); g.addColorStop(0.5, "#FFE3A3"); g.addColorStop(1, "rgba(255,190,80,0)"); c.fillStyle = g; c.beginPath(); c.arc(0, 0, s * 0.17, 0, TAU); c.fill(); },
      dust(c, s, t) { const g = c.createRadialGradient(0, 0, 0, 0, 0, s * 0.44); g.addColorStop(0, "#FFF3DC"); g.addColorStop(0.35, "#E8B878"); g.addColorStop(1, "rgba(120,140,210,0)"); c.save(); c.rotate(-0.3); c.scale(1, 0.7); c.fillStyle = g; c.beginPath(); c.arc(0, 0, s * 0.46, 0, TAU); c.fill(); for (let i = 0; i < 9; i++) { const a = Math.PI * (1.02 + i * 0.12) + 0.04 * Math.sin(t + i); c.fillStyle = i % 2 ? "#2A1710" : "#472A1E"; c.beginPath(); c.arc(Math.cos(a) * s * 0.24, Math.sin(a) * s * 0.24, s * (0.075 + 0.02 * (i % 3)), 0, TAU); c.fill(); } c.restore(); }
    };
