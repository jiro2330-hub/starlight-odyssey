    // =====================================================
    // 9h. THE SECOND TEN PLACES (2026-12-25), one object each:  start · put · turn(notes) → tiles moved? · damage(keys, kept) · cleared(cells) · touch · under · over
    //     feed (chick):  a being thinks of a kind of body; clearing that kind beside it feeds it
    //     tide (shell):  shells open for two moves out of four, and can be reached only then
    //     quad:          a match in each of the four quarters lights a lamp; every third move the quarters change places
    //     slide (seal):  a match beside a seal pushes it over the ice, and back again from the edge; holes in the ice let it into the sea
    //     paint (ghost): a ghost drifts one cell a move and leaves its own kind of body behind
    //     cradle:        tiles cleared twice on a cradle and a special block is born there
    //     jet:           every third move the two middle columns blow out; the ringed kind in them is gathered
    //     order:         kinds must be cleared in turn, the ringed one first
    //     runner:        beings run three cells along a ring each move
    //     lens:          what is cleared under one lens is cleared at the same spot under the other
    // =====================================================
    Object.assign(BEING_OF, { feed: "chick", tide: "shell", quad: "lamp", slide: "seal", paint: "ghost", cradle: "crib", jet: "fount", order: "five", runner: "comet", lens: "lens" });
    Object.assign(BEINGS, {
      chick: { name: L("오물이"), home: "pds70", say: L("오물이가 배불러서 잠들었어요!"), text: L("먼지 원반 속에서 태어난 아기 행성 새예요. 늘 배가 고파요."), tip: L("오물이가 떠올리는 천체를 바로 옆에서 터뜨려 먹이세요. 다른 천체는 먹지 않아요.") },
      shell: { name: L("빼꼼이"), home: "hd80606", say: L("빼꼼이가 밖으로 나왔어요!"), text: L("추울 때는 껍데기를 꼭 닫고, 별에 가까워져 따뜻해지면 빼꼼 내다보는 조개예요."), tip: L("두 수 동안 닫혀 있다가 두 수 동안 열려요. 열렸을 때 바로 옆에서 천체를 터뜨리세요.") },
      lamp: { thing: 1, name: L("네 등불"), home: "hr8799", text: L("커다란 행성 넷이 한 별을 함께 돌고 있어요. 판도 네 구역으로 나뉘어요."), tip: L("구역마다 천체를 터뜨리면 등불이 켜져요. 네 등불을 모두 켜면 한 벌이에요. 세 수마다 네 구역이 자리를 바꿔요.") },
      seal: { name: L("쪼르르"), home: "lhs1140", say: L("쪼르르가 바다로 풍덩 들어갔어요!"), text: L("얼음 위를 배로 미끄러지는 동물이에요. 바다로 돌아가고 싶어 해요."), tip: L("옆에서 천체를 터뜨리면 쪼르르가 반대쪽으로 미끄러져요. 끝에 부딪히면 되돌아와요. 가는 길에 물웅덩이가 있으면 풍덩 빠져요.") },
      ghost: { name: L("너울이"), home: "ic63", say: L("너울이가 하늘로 흩어졌어요!"), text: L("빛에 흩날리는 가스 속에 사는 꼬마 유령이에요. 가만히 있지 못해요."), tip: L("너울이는 한 수마다 한 칸씩 떠다니고, 지나간 자리는 너울이가 품은 천체로 바뀌어요. 옆에서 터뜨리면 흩어져요.") },
      crib: { thing: 1, name: L("별 요람"), home: "westerlund2", say: L("아기 별이 태어났어요!"), text: L("가스가 모이는 곳마다 어린 별이 태어나고 있어요."), tip: L("둥근 요람 칸에서 천체를 두 번 터뜨리면 특수 블록이 태어나고, 요람은 다른 칸으로 옮겨 가요.") },
      fount: { thing: 1, name: L("은하 분수"), home: "m82", text: L("이 은하는 가운데에서 뜨거운 가스를 위아래로 뿜어내요."), tip: L("세 수마다 가운데 두 줄이 한꺼번에 뿜어져 나가요. 금빛 고리를 두른 천체가 그 줄에 많을수록 많이 모여요.") },
      five: { thing: 1, name: L("다섯 은하의 차례"), home: "stephan", text: L("다섯 은하가 나란히 모여 있어요. 차례를 지켜 만나 볼까요?"), tip: L("금빛 고리를 두른 천체를 터뜨리면 다음 천체로 차례가 넘어가요. 한 수에 여러 번 넘어갈 수도 있어요.") },
      comet: { name: L("팽글이"), home: "hoag", say: L("팽글이가 은하 밖으로 날아갔어요!"), text: L("푸른 고리를 따라 하루 종일 달리는 별 강아지예요."), tip: L("팽글이는 한 수마다 고리를 따라 세 칸씩 달려요. 지금 있는 자리 옆에서 천체를 두 번 터뜨리면 고리 밖으로 날아가요.") },
      lens: { thing: 1, name: L("중력 렌즈"), home: "abell2218", text: L("은하단의 무게가 뒤쪽에서 오는 빛을 휘어, 한 은하가 여러 개로 보이기도 해요."), tip: L("한쪽 렌즈 안에서 천체를 터뜨리면 다른 렌즈의 같은 자리도 함께 터져요. 네 수마다 렌즈가 옮겨 가요.") }
    });
    const farMine = () => beingCells().map(([r, c]) => [r, c, grid[r][c]]), farHit = () => farMine().filter(m => m[2].hitMove === moveNo);
    const farFreeCells = (f) => shuffled(Array.from({ length: GRID * GRID }, (_, i) => [i >> 3, i & 7])).filter(([r, c]) => freeGem(r, c) && (!f || f(r, c)));
    // put beings until `max` are on the board, at least `gap` cells apart
    function farSpawn(max, gap, f, more) { for (const [r, c] of farFreeCells(f)) { const all = beingCells(); if (all.length >= max || beingLeft() < 1) break; if (all.some(([y, x]) => Math.abs(y - r) + Math.abs(x - c) < gap)) continue; const g = grid[r][c].gemId; makeBeing(r, c, beingOf(), more ? more(r, c, g) : {}); } }
    const farInner = (r, c) => r > 0 && r < 7 && c > 0 && c < 7;
    // a being and a tile change places; both glide
    function farStep(list, r, c, y, x) { const t = grid[r][c], o = grid[y][x]; grid[y][x] = t; grid[r][c] = o; list.push({ t, fx: c, fy: r, tx: x, ty: y }, { t: o, fx: x, fy: y, tx: c, ty: r }); }
    async function farLeave(list, notes) { if (!list.length) return false; await farFree(list, BEINGS[beingOf()].say, notes); await collapseAndRefill(); return true; }
    const farKind = (not) => { const n = {}; for (const t of grid.flat()) if (isMatchable(t) && !t.locked) n[t.gemId] = (n[t.gemId] || 0) + 1; const k = Object.keys(n).map(Number).filter(g => g !== not && n[g] >= 4); return k.length ? k[Math.floor(Math.random() * k.length)] : (Object.keys(n).map(Number)[0] || 0); };
    // a gold ring round every body of one kind
    function farRings(ctx, now, pad, cell, kind, f) { ctx.strokeStyle = "#FFCB57"; ctx.lineWidth = 2.4; const q = 0.43 + 0.02 * Math.sin(now * 0.005); for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) { const t = grid[r][c]; if (!t || t.kind !== "gem" || t.special || t.gemId !== kind || t.alpha < 0.6 || f && !f(r, c)) continue; ctx.beginPath(); ctx.arc(pad + (t.x + 0.5) * cell, pad + (t.y + 0.5) * cell, cell * q, 0, TAU); ctx.stroke(); } }
    const SLIDE_HOLES = [[1, 2], [2, 6], [5, 1], [6, 5]];
    const FARX = {
      feed: {
        put() { farSpawn(4, 3, farInner, (r, c, g) => ({ want: farKind(-1), heat: 0 })); },
        touch() {},
        cleared(cells) { for (const [r, c, t] of farMine()) if (cells.some(([y, x, , g]) => g === t.want && Math.abs(y - r) + Math.abs(x - c) === 1)) { t.heat++; t.awake = 1; t.scaleX = t.scaleY = 1.3; sfx.unlock(); spawnRing(c, r, "#FFCB57", 1.4); spawnParticles(c, r, GEMS[t.want].color, 9); } },
        async turn(notes) { const m = await farLeave(farMine().filter(q => q[2].heat >= 1), notes); if (!m && farHit().length && !farMine().some(q => q[2].awake)) notes.push(L("오물이는 떠올리는 천체만 먹어요.")); for (const q of farMine()) q[2].awake = 0; const n = beingCells().length; this.put(); return m || beingCells().length !== n; }
      },
      tide: {
        start() { FS.open = false; },
        put() { farSpawn(3, 3, farInner, () => ({ heat: 1 })); },
        touch(t, r, c) { if (FS.open) { t.heat = 0; t.awake = 1; } },
        async turn(notes) {
          const m = await farLeave(farMine().filter(q => q[2].heat <= 0), notes); if (!m && !FS.open && farHit().length) notes.push(L("지금은 빼꼼이가 껍데기를 닫고 있어요."));
          const o = moveNo % 4 >= 2; if (o !== FS.open) { FS.open = o; sfx.warp(); for (const [r, c] of beingCells()) spawnRing(c, r, o ? "#FFB347" : "#86B6FF", 1.3); notes.push(o ? L("따뜻해졌어요. 빼꼼이가 껍데기를 열었어요!") : L("다시 추워졌어요. 빼꼼이가 껍데기를 닫았어요.")); }
          const n = beingCells().length; this.put(); return m || beingCells().length !== n;
        },
        under(ctx, now, pad, cell, W) { FS.heat = (FS.heat || 0) + ((FS.open ? 1 : 0) - (FS.heat || 0)) * 0.06; const h = FS.heat, g = ctx.createRadialGradient(pad, pad + W / 2, 0, pad, pad + W / 2, W * 1.15); g.addColorStop(0, `rgba(255,170,70,${(0.62 * h).toFixed(3)})`); g.addColorStop(0.5, `rgba(255,90,40,${(0.34 * h).toFixed(3)})`); g.addColorStop(1, `rgba(40,90,190,${(0.30 * (1 - h)).toFixed(3)})`); ctx.fillStyle = g; ctx.fillRect(pad, pad, W, W); }
      },
      quad: {
        start() { FS.on = [0, 0, 0, 0]; }, put() {},
        cleared(cells) { for (const [r, c] of cells) { const q = (r > 3 ? 2 : 0) + (c > 3 ? 1 : 0); if (!FS.on[q]) { FS.on[q] = 1; sfx.tone([523, 659, 784, 880][q], 0.2, "sine", 0.05); } } if (FS.on.every(Boolean)) { FS.on = [0, 0, 0, 0]; farPoint(3.5, 3.5); score += 140; spawnRing(3.5, 3.5, "#FFCB57", 5); haptic(30, 2); sfx.probe(); } },
        async turn(notes) {
          if (moveNo % 3 === 2) notes.push(L("다음 수에 네 구역이 자리를 바꿔요.")); if (moveNo % 3) return false;
          const list = [], g0 = grid.map(q => [...q]); for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) for (const [a, b, y, x] of [[r, c, r, c + 4], [r, c + 4, r + 4, c + 4], [r + 4, c + 4, r + 4, c], [r + 4, c, r, c]]) { grid[y][x] = g0[a][b]; list.push({ t: g0[a][b], fx: b, fy: a, tx: x, ty: y }); }
          FS.on = [FS.on[2], FS.on[0], FS.on[3], FS.on[1]]; sfx.whoosh(); await animateMoves(list, 460); return true;
        },
        under(ctx, now, pad, cell, W) { FS.k = FS.k || [0, 0, 0, 0]; for (let q = 0; q < 4; q++) { FS.k[q] += (FS.on[q] - FS.k[q]) * 0.12; const x = pad + (q & 1 ? W / 2 : 0), y = pad + (q > 1 ? W / 2 : 0); if (FS.k[q] > 0.02) { ctx.fillStyle = `rgba(255,203,87,${(0.42 * FS.k[q]).toFixed(3)})`; ctx.fillRect(x, y, W / 2, W / 2); } } },
        over(ctx, now, pad, cell, W) {
          const m = pad + W / 2; ctx.strokeStyle = "#86B6FF"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(m, pad); ctx.lineTo(m, pad + W); ctx.moveTo(pad, m); ctx.lineTo(pad + W, m); ctx.stroke();
          for (let q = 0; q < 4; q++) { const x = m + (q & 1 ? 1 : -1) * cell * 0.17, y = m + (q > 1 ? 1 : -1) * cell * 0.17; ctx.beginPath(); ctx.arc(x, y, cell * 0.13, 0, TAU); ctx.fillStyle = FS.on[q] ? "#FFCB57" : "#000"; ctx.fill(); ctx.strokeStyle = "#FFCB57"; ctx.stroke(); }
        }
      },
      slide: {
        put() { farSpawn(3, 2, (r, c) => !SLIDE_HOLES.some(h => h[0] === r && h[1] === c)); }, touch() {},
        cleared(cells) { const s = new Set(cells.map(q => q[2])); for (const [r, c, t] of farMine()) if (!t.push || t.pushMove !== moveNo) for (const [dr, dc] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) if (s.has(K(r - dr, c - dc))) { t.push = [dr, dc]; t.pushMove = moveNo; break; } },
        async turn(notes) {
          let moved = false; const go = farMine().filter(m => m[2].push); if (go.length) sfx.whoosh();
          for (let k = 0; k < 14; k++) { const list = []; for (const t of go.map(m => m[2])) { if (!t.push) continue; const at = farMine().find(m => m[2] === t); if (!at) { t.push = null; continue; } const [r, c] = at; if (!inBoard(r + t.push[0], c + t.push[1]) && !t.back) { t.back = 1; t.push = [-t.push[0], -t.push[1]]; sfx.crack(); } const [dr, dc] = t.push, y = r + dr, x = c + dc, o = inBoard(y, x) ? grid[y][x] : null; if (!o || o.kind !== "gem" || o.locked || list.some(m => m.t === o)) { t.push = null; continue; } farStep(list, r, c, y, x); if (SLIDE_HOLES.some(h => h[0] === y && h[1] === x)) { t.push = null; t.home = 1; } } if (!list.length) break; await animateMoves(list, 85); moved = true; }
          for (const m of go) { m[2].push = null; m[2].back = 0; } const out = farMine().filter(m => m[2].home); for (const [r, c] of out) { spawnRing(c, r, "#8FE3FF", 2.4); spawnParticles(c, r, "#8FE3FF", 18); }
          if (await farLeave(out, notes)) moved = true; const n = beingCells().length; this.put(); return moved || beingCells().length !== n;
        },
        under(ctx, now, pad, cell) { for (const [r, c] of SLIDE_HOLES) { ctx.save(); ctx.translate(pad + (c + 0.5) * cell, pad + (r + 0.5) * cell); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, cell * 0.5); g.addColorStop(0, "#03264A"); g.addColorStop(0.8, "#0F5F94"); g.addColorStop(1, "#BDEBFF"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, cell * 0.49, 0, TAU); ctx.fill(); const q = (now / 2400 + r * 0.2) % 1; ctx.strokeStyle = `rgba(200,240,255,${(1 - q).toFixed(2)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, cell * (0.15 + 0.34 * q), 0, TAU); ctx.stroke(); ctx.restore(); } },
        over(ctx, now, pad, cell) { ctx.strokeStyle = "#BDEBFF"; ctx.lineWidth = 2.4; for (const [r, c] of SLIDE_HOLES) { ctx.beginPath(); ctx.arc(pad + (c + 0.5) * cell, pad + (r + 0.5) * cell, cell * 0.47, 0, TAU); ctx.stroke(); } }
      },
      paint: {
        put() { farSpawn(3, 3, farInner, (r, c, g) => ({ want: g })); }, touch() {},
        async turn(notes) {
          const m = await farLeave(farHit(), notes), list = [];
          for (const [r, c, t] of farMine()) { const o = shuffled([[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]).find(([y, x]) => freeGem(y, x) && !(t.from && t.from[0] === y && t.from[1] === x) && !list.some(q => q.t === grid[y][x])); if (!o) continue; const g = grid[o[0]][o[1]]; g.gemId = t.want; t.from = [r, c]; spawnParticles(c, r, GEMS[t.want].color, 6); farStep(list, r, c, o[0], o[1]); }
          await animateMoves(list, 260); this.put(); return m || list.length > 0;
        }
      },
      cradle: {
        start() { FS.cr = []; }, put() { for (const [r, c] of farFreeCells(farInner)) { if (FS.cr.length >= Math.min(3, goalRemaining("alien"))) break; if (!FS.cr.some(q => Math.abs(q.r - r) + Math.abs(q.c - c) < 3)) FS.cr.push({ r, c, n: 0 }); } },
        cleared(cells) { for (const q of FS.cr) if (q.n < 2 && cells.some(([r, c]) => r === q.r && c === q.c)) { q.n++; sfx.tone(440 + q.n * 220, 0.2, "sine", 0.05); spawnRing(q.c, q.r, "#FFCB57", 1.2); } },
        async turn(notes) {
          let done = 0; for (const q of FS.cr.filter(q => q.n >= 2)) { const t = grid[q.r][q.c]; if (t && t.kind === "gem" && !t.special && !t.locked) { t.special = ["row", "column", "bomb", "plane"][Math.floor(Math.random() * 4)]; t.dark = 0; t.scaleX = t.scaleY = 1.5; } farPoint(q.r, q.c); score += 140; sfx.probe(); haptic(28, 2); spawnRing(q.c, q.r, "#FFCB57", 2.4); spawnFloat(q.c, q.r, L("아기 별!"), "#FFCB57"); done++; }
          if (done) { FS.cr = FS.cr.filter(q => q.n < 2); notes.push(BEINGS.crib.say); } this.put(); return done > 0;
        },
        under(ctx, now, pad, cell) { for (const q of FS.cr) { const x = pad + (q.c + 0.5) * cell, y = pad + (q.r + 0.5) * cell, g = ctx.createRadialGradient(x, y, 0, x, y, cell * 0.72); g.addColorStop(0, "#FFE9B0"); g.addColorStop(0.5, "rgba(255,130,70,0.75)"); g.addColorStop(1, "rgba(120,60,200,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, cell * (0.68 + 0.04 * Math.sin(now * 0.004)), 0, TAU); ctx.fill(); } },
        over(ctx, now, pad, cell) { for (const q of FS.cr) { const x = pad + (q.c + 0.5) * cell, y = pad + (q.r + 0.5) * cell; for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.arc(x, y, cell * 0.46, -Math.PI / 2 + i * TAU / 2 + 0.14, -Math.PI / 2 + (i + 1) * TAU / 2 - 0.14); ctx.strokeStyle = i < q.n ? "#FFCB57" : "#F2F4F8"; ctx.lineWidth = i < q.n ? 4 : 1.8; ctx.stroke(); } } }
      },
      jet: {
        start() { FS.want = farKind(-1); }, put() {},
        async turn(notes) {
          if (moveNo % 3 === 2) notes.push(L("다음 수에 가운데 두 줄이 뿜어져 나가요.")); if (moveNo % 3) return false;
          const keys = new Set(), jetT = []; for (let r = 0; r < GRID; r++) for (const c of [3, 4]) { const t = grid[r][c]; if (!t) continue; if (t.kind === "gem" && !t.special && t.gemId === FS.want && !ice[r][c]) farPoint(r, c); keys.add(K(r, c)); if (t.kind === "gem") jetT.push([r, t]); }
          sfx.nuke(); haptic(50, 2); shakeT = 0.25; FS.jt = performance.now(); await tween(dur(420), k => { for (const [r, t] of jetT) { t.y = r + (r < 4 ? -1 : 1) * k * k * 5; t.alpha = 1 - k * k; t.scaleY = 1 + k; } }); for (const [r, t] of jetT) { t.y = r; t.scaleY = 1; }
          const e = expandWave(keys, new Set()); cineDelay.clear(); cineHold = 0; absorbFx.length = 0; progress.energy += applyDamage(e.expanded, new Set(), false, null); await collapseAndRefill(); FS.want = farKind(FS.want); return true;
        },
        under(ctx, now, pad, cell, W) { const k = moveNo % 3 === 2 ? 0.62 + 0.2 * Math.sin(now * 0.008) : 0.34, g = ctx.createLinearGradient(0, pad, 0, pad + W); g.addColorStop(0, `rgba(255,70,70,${k})`); g.addColorStop(0.5, `rgba(255,214,150,${k * 0.8})`); g.addColorStop(1, `rgba(255,70,70,${k})`); ctx.fillStyle = g; ctx.fillRect(pad + 3 * cell, pad, cell * 2, W); },
        over(ctx, now, pad, cell, W) { farRings(ctx, now, pad, cell, FS.want); const a = FS.jt ? (now - FS.jt) / 600 : 2; if (a < 1) { const x = pad + W / 2; for (const s of [-1, 1]) { const g = ctx.createLinearGradient(0, x, 0, x + s * W / 2); g.addColorStop(0, `rgba(255,244,214,${1 - a})`); g.addColorStop(1, "rgba(255,60,60,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - cell * 0.5, x); ctx.lineTo(x + cell * 0.5, x); ctx.lineTo(x + cell * 1.3, x + s * W / 2); ctx.lineTo(x - cell * 1.3, x + s * W / 2); ctx.fill(); } } for (let i = 0; i < 3; i++) { const on = i < 3 - moveNo % 3, y = pad + W / 2 + (i - 1) * cell * 0.36, x = pad + W / 2; ctx.beginPath(); ctx.arc(x, y, cell * 0.09, 0, TAU); ctx.fillStyle = on ? "#FFCB57" : "#000"; ctx.fill(); ctx.strokeStyle = "#FFCB57"; ctx.lineWidth = 1.6; ctx.stroke(); } }
      },
      order: {
        start() { FS.want = farKind(-1); FS.done = [FS.want]; }, put() {},
        next() { FS.done = FS.done.slice(-3); const k = shuffled([...new Set(grid.flat().filter(isMatchable).map(t => t.gemId))]).filter(g => !FS.done.includes(g)); FS.want = k.length ? k[0] : farKind(FS.want); FS.done.push(FS.want); },
        cleared(cells) { const q = cells.filter(x => x[3] === FS.want); if (!q.length) return; const [r, c] = q[q.length >> 1]; farPoint(r, c); score += 60; spawnRing(c, r, "#FFCB57", 2); sfx.tone(523 + 88 * ((progress.alien || 0) % 5), 0.24, "sine", 0.05); this.next(); },
        async turn() { if (grid.flat().filter(t => isMatchable(t) && t.gemId === FS.want).length < 3) this.next(); return false; },
        over(ctx, now, pad, cell) { farRings(ctx, now, pad, cell, FS.want); }
      },
      runner: {
        put() { farSpawn(2, 5, (r, c) => ringOf(r, c) === 2, () => ({ heat: 2 })); }, touch(t, r, c) { t.heat--; sfx.crack(); spawnParticles(c, r, "#BFE4FF", 9); },
        async turn(notes) {
          const m = await farLeave(farMine().filter(q => q[2].heat <= 0), notes), path = ringCells(2), N = path.length; let any = false; if (beingCells().length) sfx.swap();
          for (let k = 0; k < 3; k++) { const list = []; for (const [r, c, t] of farMine()) { let i = path.findIndex(p => p[0] === r && p[1] === c); if (i < 0) { const o = [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]].find(([y, x]) => ringOf(y, x) === 2 && freeGem(y, x)); if (o && !list.some(q => q.t === grid[o[0]][o[1]])) farStep(list, r, c, o[0], o[1]); continue; } const [y, x] = path[(i + 1) % N], o = grid[y][x]; if (!o || o.kind !== "gem" || o.locked || list.some(q => q.t === o)) continue; farStep(list, r, c, y, x); } await animateMoves(list, 110); any = any || list.length > 0; }
          const n = beingCells().length; this.put(); return m || any || beingCells().length !== n;
        },
        under(ctx, now, pad, cell) { ctx.save(); ctx.strokeStyle = "#5E9BFF"; ctx.lineWidth = cell * 0.62; ctx.globalAlpha = 0.42; ctx.beginPath(); ctx.roundRect(pad + 1.5 * cell, pad + 1.5 * cell, cell * 5, cell * 5, cell * 0.9); ctx.stroke(); ctx.globalAlpha = 1; ctx.lineWidth = 2; ctx.strokeStyle = "#BFD8FF"; ctx.setLineDash([cell * 0.25, cell * 0.25]); ctx.lineDashOffset = -now * 0.02; ctx.stroke(); ctx.restore(); }
      },
      lens: {
        start() { this.move(); }, put() {},
        move() { const s = shuffled([[0, 0], [0, 3], [0, 6], [3, 0], [3, 6], [6, 0], [6, 3], [6, 6], [3, 3]]); FS.l = [s[0], s.find(q => Math.abs(q[0] - s[0][0]) + Math.abs(q[1] - s[0][1]) >= 6) || s[1]]; FS.lt = performance.now(); },
        damage(keys, kept) { const add = []; for (const key of keys) { if (kept.has(key)) continue; const [r, c] = parseK(key); FS.l.forEach(([a, b], i) => { const y = r - a, x = c - b; if (y < 0 || y > 1 || x < 0 || x > 1 || !grid[r][c] || grid[r][c].kind !== "gem") return; const o = FS.l[1 - i], k2 = K(o[0] + y, o[1] + x), t = grid[o[0] + y][o[1] + x]; if (!keys.has(k2) && !kept.has(k2) && t && t.kind === "gem") add.push([k2, o[0] + y, o[1] + x]); }); } for (const [k, r, c] of add) if (!keys.has(k)) { keys.add(k); farPoint(r, c); spawnRing(c, r, "#8FBFFF", 1.4); } if (add.length) sfx.unlock(); },
        async turn(notes) { if (moveNo % 4 === 3) notes.push(L("다음 수에 렌즈가 옮겨 가요.")); if (moveNo % 4 === 0) { this.move(); sfx.warp(); } return false; },
        under(ctx, now, pad, cell) { for (const [r, c] of FS.l) { ctx.fillStyle = "rgba(110,165,255,0.55)"; ctx.beginPath(); ctx.arc(pad + (c + 1) * cell, pad + (r + 1) * cell, cell * 1.18, 0, TAU); ctx.fill(); } },
        over(ctx, now, pad, cell, W) {
          const k = Math.min(1, (now - (FS.lt || 0)) / 450); ctx.beginPath(); ctx.rect(pad - 4, pad - 4, W + 8, W + 8); ctx.clip();
          for (const [r, c] of FS.l) { const x = pad + (c + 1) * cell, y = pad + (r + 1) * cell, R = cell * 1.18 * (1.5 - 0.5 * k); ctx.globalAlpha = k; const g = ctx.createRadialGradient(x, y, R * 0.7, x, y, R); g.addColorStop(0, "rgba(150,195,255,0)"); g.addColorStop(0.85, "rgba(170,210,255,0.5)"); g.addColorStop(1, "#EAF3FF"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(x, y, R * 0.86, 3.5 + now * 0.0004, 4.3 + now * 0.0004); ctx.stroke(); }
        }
      }
    };
    // ---------- how they look ----------
    const farPips = (c, s, n, all) => { for (let i = 0; i < all; i++) { c.beginPath(); c.arc((i - (all - 1) / 2) * s * 0.17, s * 0.455, s * 0.05, 0, TAU); c.fillStyle = i < n ? "#FFCB57" : "#000"; c.fill(); c.strokeStyle = "#FFCB57"; c.lineWidth = s * 0.018; c.stroke(); } };
    const farCheeks = (c, s, y, d) => { c.fillStyle = "rgba(255,140,170,0.8)"; for (const k of [-1, 1]) { c.beginPath(); c.ellipse(k * d * s, y * s, s * 0.035, s * 0.021, 0, 0, TAU); c.fill(); } };
    const farSmile = (c, s, y, r, col) => { c.strokeStyle = col; c.lineWidth = s * 0.02; c.beginPath(); c.arc(0, y * s, r * s, 0.25, Math.PI - 0.25); c.stroke(); };
    Object.assign(FAR_DRAW, {
      chick(c, s, t, p) {   // a round baby bird the colour of dust; the body it thinks of floats at its head
        const hop = 0.015 * Math.sin(t * 5); c.save(); c.translate(-s * 0.05, s * (0.07 + hop)); c.fillStyle = "#E8893A"; for (const k of [-1, 1]) { c.beginPath(); c.ellipse(k * s * 0.09, s * 0.3, s * 0.06, s * 0.03, 0, 0, TAU); c.fill(); }
        farBall(c, s, 0.29, "#FFF9E2", "#FFD98A", "#D98A3C", 0.02); c.fillStyle = "#F0B25C"; for (const k of [-1, 1]) { c.save(); c.translate(k * s * 0.26, s * 0.06); c.rotate(k * (0.5 + 0.25 * Math.sin(t * 7))); c.beginPath(); c.ellipse(0, s * 0.05, s * 0.06, s * 0.12, 0, 0, TAU); c.fill(); c.restore(); }
        farEyes(c, s, -0.04, 0.105, 0.036); farCheeks(c, s, 0.04, 0.17); c.fillStyle = "#F07A2E"; const o = 0.03 + 0.022 * Math.abs(Math.sin(t * 4)); c.beginPath(); c.moveTo(-s * 0.055, s * 0.03); c.lineTo(s * 0.055, s * 0.03); c.lineTo(0, s * (0.03 - o)); c.fill(); c.beginPath(); c.moveTo(-s * 0.05, s * 0.04); c.lineTo(s * 0.05, s * 0.04); c.lineTo(0, s * (0.05 + o)); c.fill();
        c.strokeStyle = "#D98A3C"; c.lineWidth = s * 0.022; for (const k of [-0.05, 0.02]) { c.beginPath(); c.moveTo(k * s, -s * 0.26); c.quadraticCurveTo((k - 0.02) * s, -s * 0.35, (k + 0.03) * s, -s * 0.37); c.stroke(); } c.restore();
        const w = p.want == null ? 2 : p.want; c.save(); c.translate(s * 0.29, -s * 0.27); c.fillStyle = "#0B1220"; c.strokeStyle = "#F2F4F8"; c.lineWidth = s * 0.022; c.beginPath(); c.arc(0, 0, s * 0.2, 0, TAU); c.fill(); c.stroke(); drawGemFast(c, w, s * 0.145); c.restore();
      },
      shell(c, s, t, p) {
        const o = p.board ? (p.open ? 1 : 0) : 1, a = o * (0.42 + 0.05 * Math.sin(t * 3)), half = (up) => { const g = c.createLinearGradient(0, up * s * 0.36, 0, 0); g.addColorStop(0, up < 0 ? "#FFF0F4" : "#E9C4D8"); g.addColorStop(1, up < 0 ? "#F29AB8" : "#B4688E"); c.fillStyle = g; c.beginPath(); c.moveTo(-s * 0.36, 0); for (let i = 0; i <= 6; i++) { const q = Math.PI * i / 6; c.quadraticCurveTo(-Math.cos(q - 0.26) * s * 0.42, up * Math.sin(Math.max(0, q - 0.26)) * s * 0.40, -Math.cos(q) * s * 0.36, up * Math.sin(q) * s * 0.34); } c.closePath(); c.fill(); c.strokeStyle = "#8E4468"; c.lineWidth = s * 0.016; for (let i = 1; i < 6; i++) { const q = Math.PI * i / 6; c.beginPath(); c.moveTo(0, up * s * 0.03); c.lineTo(-Math.cos(q) * s * 0.33, up * Math.sin(q) * s * 0.31); c.stroke(); } };
        c.save(); c.translate(0, s * 0.1); half(1); if (o) { c.fillStyle = "#4A1730"; c.beginPath(); c.ellipse(0, -s * 0.03, s * 0.31, s * 0.1, 0, 0, TAU); c.fill(); farBall(c, s, 0.17, "#FFFFFF", "#FFE9C4", "#F0A868", -0.07); farEyes(c, s, -0.09, 0.065, 0.034); farSmile(c, s, -0.05, 0.03, "#7A3A1E"); farCheeks(c, s, -0.05, 0.12); }
        c.save(); c.translate(0, -s * 0.02 - a * s * 0.36); c.scale(1, 1 - a * 0.35); half(-1); c.restore(); if (!o) { c.strokeStyle = "#7A3A58"; c.lineWidth = s * 0.03; c.beginPath(); c.moveTo(-s * 0.34, 0); c.quadraticCurveTo(0, s * 0.05, s * 0.34, 0); c.stroke(); c.lineWidth = s * 0.022; for (const k of [-1, 1]) { c.beginPath(); c.arc(k * s * 0.11, -s * 0.12, s * 0.045, 0.2, Math.PI - 0.2); c.stroke(); } } c.restore();
      },
      seal(c, s, t) {
        c.save(); c.rotate(0.06 * Math.sin(t * 3)); c.fillStyle = "#6E93B8"; c.beginPath(); c.moveTo(s * 0.2, s * 0.2); c.quadraticCurveTo(s * 0.4, s * 0.18, s * 0.46, s * (0.02 + 0.04 * Math.sin(t * 5))); c.quadraticCurveTo(s * 0.5, s * 0.22, s * 0.42, s * 0.34); c.quadraticCurveTo(s * 0.3, s * 0.34, s * 0.16, s * 0.3); c.fill();
        const g = c.createLinearGradient(0, -s * 0.3, 0, s * 0.36); g.addColorStop(0, "#F7FCFF"); g.addColorStop(0.6, "#B9D6EE"); g.addColorStop(1, "#6E93B8"); c.fillStyle = g; c.beginPath(); c.ellipse(s * 0.03, s * 0.16, s * 0.33, s * 0.2, 0.08, 0, TAU); c.fill(); farBall(c, s, 0.25, "#FFFFFF", "#D5E9F8", "#7FA6CB", -0.08); c.fillStyle = "#8FB3D4"; for (const k of [-1, 1]) { c.save(); c.translate(k * s * 0.24, s * 0.2); c.rotate(k * -0.7 + 0.1 * Math.sin(t * 4)); c.beginPath(); c.ellipse(0, s * 0.05, s * 0.055, s * 0.12, 0, 0, TAU); c.fill(); c.restore(); }
        farEyes(c, s, -0.1, 0.1, 0.044); farCheeks(c, s, -0.01, 0.17); c.fillStyle = "#1B2B40"; c.beginPath(); c.ellipse(0, -s * 0.035, s * 0.032, s * 0.022, 0, 0, TAU); c.fill(); farSmile(c, s, -0.01, 0.032, "#1B2B40"); c.strokeStyle = "#5B7FA5"; c.lineWidth = s * 0.012; for (const k of [-1, 1]) for (const y of [-0.02, 0.02]) { c.beginPath(); c.moveTo(k * s * 0.07, y * s); c.lineTo(k * s * 0.19, (y * 1.6) * s); c.stroke(); } c.restore();
      },
      ghost(c, s, t, p) {
        const g = c.createLinearGradient(0, -s * 0.42, 0, s * 0.42); g.addColorStop(0, "#FFFFFF"); g.addColorStop(0.55, "#FFC9CF"); g.addColorStop(1, "rgba(130,160,255,0.75)"); c.fillStyle = g; c.beginPath(); c.moveTo(-s * 0.28, s * 0.3); c.bezierCurveTo(-s * 0.34, -s * 0.28, -s * 0.2, -s * 0.42, 0, -s * 0.42); c.bezierCurveTo(s * 0.2, -s * 0.42, s * 0.34, -s * 0.28, s * 0.28, s * 0.3);
        for (let i = 0; i < 4; i++) { const x = 0.28 - i * 0.14; c.quadraticCurveTo((x - 0.035) * s, s * (0.46 + 0.03 * Math.sin(t * 4 + i)), (x - 0.07) * s, s * 0.35); c.quadraticCurveTo((x - 0.105) * s, s * 0.27, (x - 0.14) * s, s * 0.32); } c.fill(); c.fillStyle = "rgba(255,225,230,0.95)"; for (const k of [-1, 1]) { c.save(); c.translate(k * s * 0.3, s * 0.02); c.rotate(k * (0.5 + 0.2 * Math.sin(t * 3))); c.beginPath(); c.ellipse(0, 0, s * 0.1, s * 0.05, 0, 0, TAU); c.fill(); c.restore(); }
        farEyes(c, s, -0.16, 0.1, 0.045); farCheeks(c, s, -0.07, 0.17); c.fillStyle = "#6B2C45"; c.beginPath(); c.ellipse(0, -s * 0.06, s * 0.03, s * 0.04, 0, 0, TAU); c.fill(); c.save(); c.translate(0, s * 0.14); drawGemFast(c, p.want == null ? 0 : p.want, s * 0.135); c.restore();
      },
      comet(c, s, t, p) {
        const g = c.createLinearGradient(-s * 0.5, 0, s * 0.1, 0); g.addColorStop(0, "rgba(90,150,255,0)"); g.addColorStop(1, "#8FC0FF"); c.fillStyle = g; for (const [y, h] of [[-0.12, 0.09], [0.04, 0.12], [0.2, 0.08]]) { c.beginPath(); c.moveTo(s * 0.06, (y - h) * s); c.quadraticCurveTo(-s * 0.25, (y - h * 0.4 + 0.03 * Math.sin(t * 9 + y * 9)) * s, -s * 0.5, (y + 0.02) * s); c.quadraticCurveTo(-s * 0.25, (y + h * 0.6) * s, s * 0.06, (y + h) * s); c.fill(); }
        c.save(); c.translate(s * 0.08, s * 0.02 * Math.sin(t * 10)); c.fillStyle = "#4F86DA"; for (const k of [-1, 1]) { c.save(); c.translate(k * s * 0.19, -s * 0.15); c.rotate(k * (0.35 + 0.12 * Math.sin(t * 9))); c.beginPath(); c.ellipse(0, s * 0.04, s * 0.07, s * 0.16, 0, 0, TAU); c.fill(); c.restore(); } farBall(c, s, 0.26, "#FFFFFF", "#CFE4FF", "#5F97E6", 0.02); farBall(c, s, 0.1, "#FFFFFF", "#F4F9FF", "#D5E6FB", 0.09); farEyes(c, s, -0.05, 0.1, 0.042); c.fillStyle = "#16284A"; c.beginPath(); c.ellipse(0, s * 0.05, s * 0.035, s * 0.025, 0, 0, TAU); c.fill(); c.fillStyle = "#FF8FA8"; c.beginPath(); c.ellipse(0, s * 0.145, s * 0.028, s * 0.045, 0, 0, TAU); c.fill(); c.fillStyle = "#FFCB57"; c.beginPath(); c.arc(0, -s * 0.2, s * 0.04, 0, TAU); c.fill(); c.restore(); if (p.board) farPips(c, s, 2 - (p.heat == null ? 2 : p.heat), 2);
      },
      lamp(c, s, t) { for (let q = 0; q < 4; q++) { c.save(); c.translate((q & 1 ? 1 : -1) * s * 0.17, (q > 1 ? 1 : -1) * s * 0.17); const on = Math.floor(t * 1.2) % 5 > q; farBall(c, s, 0.145, on ? "#FFFFFF" : "#DCE8FF", on ? "#FFD36A" : "#7FA2E0", on ? "#E08A1E" : "#2F4C86"); c.restore(); } },
      crib(c, s, t) { const g = c.createRadialGradient(0, 0, 0, 0, 0, s * 0.34); g.addColorStop(0, "#fff"); g.addColorStop(0.35, "#FFE3A3"); g.addColorStop(1, "rgba(255,110,70,0)"); c.fillStyle = g; c.beginPath(); c.arc(0, 0, s * (0.32 + 0.02 * Math.sin(t * 4)), 0, TAU); c.fill(); for (let i = 0; i < 2; i++) { c.strokeStyle = i < 1 ? "#FFCB57" : "#F2F4F8"; c.lineWidth = s * (i < 1 ? 0.06 : 0.03); c.beginPath(); c.arc(0, 0, s * 0.38, -Math.PI / 2 + i * TAU / 2 + 0.16, -Math.PI / 2 + (i + 1) * TAU / 2 - 0.16); c.stroke(); } },
      fount(c, s, t) { for (const k of [-1, 1]) { const g = c.createLinearGradient(0, 0, 0, k * s * 0.46); g.addColorStop(0, "#FFF0D0"); g.addColorStop(0.4, "#FF6A5A"); g.addColorStop(1, "rgba(255,50,70,0)"); c.fillStyle = g; c.beginPath(); c.moveTo(-s * 0.05, 0); c.quadraticCurveTo(-s * 0.08, k * s * 0.25, -s * (0.2 + 0.02 * Math.sin(t * 5)), k * s * 0.46); c.lineTo(s * (0.2 + 0.02 * Math.sin(t * 5 + 2)), k * s * 0.46); c.quadraticCurveTo(s * 0.08, k * s * 0.25, s * 0.05, 0); c.fill(); } const g = c.createRadialGradient(0, 0, 0, 0, 0, s * 0.42); g.addColorStop(0, "#FFFFFF"); g.addColorStop(0.3, "#FFE3B8"); g.addColorStop(1, "#5C7FD8"); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, s * 0.42, s * 0.085, 0, 0, TAU); c.fill(); },
      five(c, s, t) { for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5, x = Math.cos(a) * s * 0.28, y = Math.sin(a) * s * 0.28; c.save(); c.translate(x, y); drawGemFast(c, i, s * 0.12); if (i === Math.floor(t * 0.8) % 5) { c.strokeStyle = "#FFCB57"; c.lineWidth = s * 0.03; c.beginPath(); c.arc(0, 0, s * 0.145, 0, TAU); c.stroke(); } c.restore(); } },
      lens(c, s, t) { const g = c.createRadialGradient(0, 0, s * 0.2, 0, 0, s * 0.42); g.addColorStop(0, "rgba(110,165,255,0.35)"); g.addColorStop(0.85, "rgba(160,205,255,0.85)"); g.addColorStop(1, "#FFFFFF"); c.fillStyle = g; c.beginPath(); c.arc(0, 0, s * 0.42, 0, TAU); c.fill(); c.lineWidth = s * 0.045; for (const [r, a, b, k] of [[0.27, 0.4, 1.9, "#FFFFFF"], [0.27, 3.5, 5.0, "#FFFFFF"]]) { c.strokeStyle = k; c.beginPath(); c.arc(0, 0, s * r, a + t * 0.3, b + t * 0.3); c.stroke(); } farBall(c, s, 0.11, "#FFFFFF", "#FFD98A", "#E0862E"); }
    });
