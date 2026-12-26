    // =====================================================
    // 9m. THE UNKNOWN UNIVERSE (2026-12-25): the made-up space behind the last real place. It never ends.
    //     Every ten levels a new planet is made from its number: a name, a look (p65e_farscene.js, the body with uSeed) and two rules
    //     taken from the real places. On top of the rule, visitors sit on the board and get in the way. Clear beside one to drive it off.
    //     frosty: freezes two cells near it · morph: turns bodies near it into others · inky: covers a patch in ink for two moves
    //     netty: ties two bodies down · gulper: swallows a special block · shelly: gives every visitor a shield · halfy: splits in two
    // =====================================================
    const FOE_KINDS = ["frosty", "morph", "inky", "netty", "gulper", "shelly", "halfy"];
    Object.assign(BEINGS, {
      frosty: { foe: 1, home: "unknown", name: L("서리콩"), text: L("추위를 옮기고 다니는 종족이에요. 심심하면 옆 칸을 얼려 버려요."), tip: L("불이 다 꺼지면 가까운 두 칸을 얼려요. 바로 옆에서 천체를 터뜨려 쫓아내세요.") },
      morph: { foe: 1, home: "unknown", name: L("둔갑이"), text: L("모습을 바꾸는 것을 좋아하는 종족이에요. 남의 모습까지 바꿔 놓아요."), tip: L("불이 다 꺼지면 가까운 천체 셋을 다른 천체로 바꿔요. 맞추려던 자리가 달라질 수 있어요.") },
      inky: { foe: 1, home: "unknown", name: L("먹물이"), text: L("밝은 것을 싫어하는 종족이에요. 겁이 나면 먹물을 뿌려요."), tip: L("불이 다 꺼지면 아홉 칸에 먹물을 뿌려요. 두 수가 지나면 걷혀요. 먹물 아래의 천체도 옮길 수 있어요.") },
      netty: { foe: 1, home: "unknown", name: L("그물코"), text: L("무엇이든 묶어 두어야 마음이 놓이는 종족이에요."), tip: L("불이 다 꺼지면 천체 둘을 사슬로 묶어요. 묶인 천체로 매치하면 풀려요.") },
      gulper: { foe: 1, home: "unknown", name: L("꿀꺽이"), text: L("반짝이는 것을 보면 참지 못하는 종족이에요."), tip: L("불이 다 꺼지면 가장 가까운 특수 블록을 삼켜요. 특수 블록은 아끼지 말고 바로 쓰세요.") },
      shelly: { foe: 1, home: "unknown", name: L("단단이"), text: L("친구를 지키는 종족이에요. 함께 있으면 모두 단단해져요."), tip: L("불이 다 꺼지면 친구들에게 방패를 씌워요. 방패는 한 번 막고 깨져요. 단단이부터 쫓아내세요.") },
      halfy: { foe: 1, home: "unknown", name: L("나눔이"), text: L("혼자 있기 싫어서 자꾸 둘로 나뉘는 종족이에요."), tip: L("불이 다 꺼지면 둘로 나뉘어요. 많아지기 전에 쫓아내세요.") }
    });
    // ---------- the planets ----------
    const UNK_A = [L("노래하는"), L("잠자는"), L("보랏빛"), L("속삭이는"), L("춤추는"), L("떠다니는"), L("숨은"), L("얼어붙은"), L("타오르는"), L("안개 낀"), L("반짝이는"), L("뒤집힌"), L("조용한"), L("꿈꾸는"), L("흔들리는"), L("잊힌"), L("거꾸로 도는")];
    const UNK_B = [L("섬"), L("바다"), L("숲"), L("정원"), L("사막"), L("등대"), L("항구"), L("골짜기"), L("호수"), L("언덕"), L("시장"), L("도서관"), L("유리성")];
    const unkNo = () => (save.voy && save.voy.unk || 0) + 1, UNK_LV = 10;
    const unkName = (n) => { const k = n - 1, a = UNK_A[(k * 5 + 2) % UNK_A.length], b = UNK_B[(k * 4 + 1) % UNK_B.length]; return `${a} ${b}`; };
    const unkSeed = () => unkNo();
    if (DEST_MAP.unknown) { const d = DEST_MAP.unknown, base = d.name; Object.defineProperty(d, "name", { get: () => isVisited(d) && save.voy && save.voy.act === 3 && save.voy.unkIn ? unkName(unkNo()) : base }); }
    const UNK_SKIP = new Set(["mirror", "sandglass", "seek", "lantern", "pulsar", "transit", "sunpath", "skyturn", "wobble", "frost", "wormhole"]);
    // what a planet holds. The first seven bring one kind of visitor each; after that they come mixed, more of them, tougher and quicker
    function unkPlan(n, step) {
      const pool = FAR_RULES.filter(w => BEING_NEED[w] && !UNK_SKIP.has(w)), R = mulberry32(n * 7717 + 41), i = Math.floor(R() * pool.length), j = (i + 1 + Math.floor(R() * (pool.length - 1))) % pool.length;
      const kinds = n <= 7 ? [FOE_KINDS[n - 1]] : shuffledBy([...FOE_KINDS], R).slice(0, n < 12 ? 2 : 3); if (n > 2 && n <= 7) kinds.push(FOE_KINDS[Math.floor(R() * (n - 1))]);
      return { world: step < UNK_LV / 2 ? pool[i] : pool[j], kinds, max: n < 5 ? 1 : n < 15 ? 2 : 3, hp: n < 10 ? 2 : 3, every: n < 9 ? 3 : 2, goal: Math.min(5, 3 + Math.floor(n / 6)) };
    }
    function shuffledBy(a, R) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
    // how much of each rule's own goal is asked for here (evens out what a simple bot can clear with visitors about)
    const UNK_K = { dye: 0.6, variety: 0.65, trail: 0.75, spiral: 0.75, sort: 0.8, order: 0.85, ripple: 0.8, slide: 0.7, lure: 0.7, melt: 0.85, rooms: 0.8, clump: 0.8, bubble: 0.8, streak: 0.8, jet: 1.3, flap: 1.1, ripen: 1.4, chain: 1.25, timer: 1.15, whirl: 1.25, bridge: 1.3, quad: 1.15 };
    let foeTry = null;   // test build: { world, kinds, max, hp, every, goal }
    function unkApply(c, dest) {
      if (!foeTry && (!dest || dest.id !== "unknown") || c.isBoss || c.boss) return;
      const P = foeTry || unkPlan(unkNo(), save.voy.unkIn ? save.voy.done : 0), icy = c.goals.some(g => g.type === "ice"), kinds = P.kinds.map(k => k === "frosty" && icy ? "netty" : k);
      c.foes = { ...P, kinds: [...new Set(kinds)] };
      const a = c.goals.find(g => g.type === "alien"); if (a) a.target = Math.max(1, Math.round(a.target * (P.max > 2 ? 0.75 : 0.88) * (UNK_K[c.world] || 1)));
      const rest = c.goals.filter(g => g !== a); if (rest.length > 1) rest.length = 1; for (const g of rest) if (g.type === "gem") g.target = Math.round(g.target * 0.75);
      c.goals = [a, { type: "foe", who: c.foes.kinds[0], target: P.goal }, ...(a ? [] : rest)].filter(Boolean);
      if (a) { if (rest.some(g => g.type === "ice")) c.ice.length = Math.min(c.ice.length, 5); c.locks.length = Math.min(c.locks.length, 3); c.rocks.length = Math.min(c.rocks.length, 3); if (c.probes && !c.goals.some(g => g.type === "probe")) c.probes = 0; }
      c.moves = Math.min(30, c.moves + FOE_MOVES);
    }
    const FOE_MOVES = 1;
    // ---------- on the board ----------
    let ink = [];
    const foeCells = () => { const o = []; for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) if (grid[r][c] && grid[r][c].foe) o.push([r, c, grid[r][c]]); return o; };
    const foeLeft = () => goalRemaining("foe") - foeCells().length;
    const foeFree = (f) => shuffled(Array.from({ length: GRID * GRID }, (_, i) => [i >> 3, i & 7])).filter(([r, c]) => freeGem(r, c) && !grid[r][c].special && !grid[r][c].link && (!f || f(r, c)));
    function foeMake(r, c, who, hp) { makeBeing(r, c, who, { foe: 1, hp, hpMax: hp, due: moveNo + cfg.foes.every, shield: 0, link: 0, age: 0, born: performance.now(), seed: Math.random() * 97 }); spawnRing(c, r, "#C9A8FF", 1.8); }
    function foeStart() { ink = []; if (cfg.foes) foePut(); }
    function foePut() {
      const F = cfg.foes; for (const [r, c] of foeFree((r, c) => r > 0 && r < 7 && c > 0 && c < 7)) { const all = foeCells(); if (all.length >= F.max || foeLeft() < 1) break; if (all.some(([y, x]) => Math.abs(y - r) + Math.abs(x - c) < 3)) continue; F.n = (F.n || 0) + 1; foeMake(r, c, F.kinds[(F.n - 1) % F.kinds.length], F.hp); }
    }
    function foeTouch(t, r, c) {
      if (t.hitMove === moveNo) return; t.hitMove = moveNo; t.scaleX = t.scaleY = 1.25;
      if (t.shield) { t.shield = 0; sfx.unlock(); spawnRing(c, r, "#8FF0F5", 1.6); spawnParticles(c, r, "#8FF0F5", 9); return; }
      t.hp--; sfx.crack(); spawnRing(c, r, "#C9A8FF", 1.2); spawnParticles(c, r, "#C9A8FF", 8);
    }
    const FOE_DO = {
      frosty(r, c) { let n = 0; for (const [y, x] of foeNear(r, c, 2)) { if (ice.flat().filter(Boolean).length > 9) break; ice[y][x] = 1; spawnParticles(x, y, "#DDF0FF", 9); spawnRing(x, y, "#DDF0FF", 1); n++; } if (n) sfx.crack(); return n ? L("서리콩이 두 칸을 얼렸어요!") : ""; },
      morph(r, c) { const kinds = [...new Set(grid.flat().filter(isMatchable).map(t => t.gemId))]; let n = 0; for (const [y, x] of foeNear(r, c, 3)) { const t = grid[y][x], o = kinds.filter(k => k !== t.gemId); if (!o.length) break; t.gemId = o[Math.floor(Math.random() * o.length)]; t.scaleX = t.scaleY = 0.5; spawnParticles(x, y, "#FF9FE0", 8); n++; } if (n) sfx.warp(); return n ? L("둔갑이가 천체 셋을 바꿔 놓았어요!") : ""; },
      inky() { const y = 1 + Math.floor(Math.random() * 6), x = 1 + Math.floor(Math.random() * 6); ink.push({ r: y, c: x, end: moveNo + 2, a: 0, s: Math.random() * 9 }); sfx.whoosh(); return L("먹물이가 먹물을 뿌렸어요!"); },
      netty(r, c) { let n = 0; for (const [y, x] of foeNear(r, c, 2)) { if (grid.flat().filter(t => t && t.locked).length > 7) break; const t = grid[y][x]; t.locked = true; t.fromBoss = 1; spawnRing(x, y, "#FFB45A", 1.2); n++; } if (n) sfx.unlock(); return n ? L("그물코가 천체 둘을 묶었어요!") : ""; },
      gulper(r, c, me) { let b = null, bd = 99; for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) { const t = grid[y][x]; if (!t || t.kind !== "gem" || !t.special || t.locked || ice[y][x]) continue; const d = Math.hypot(y - r, x - c); if (d < bd) { bd = d; b = [y, x, t]; } } if (!b) return ""; b[2].special = null; if (!(b[2].gemId >= 0)) b[2].gemId = randGem(); b[2].scaleX = b[2].scaleY = 0.4; me.scaleX = me.scaleY = 1.4; spawnParticles(b[1], b[0], "#7FE0B0", 14); sfx.nuke(); return L("꿀꺽이가 특수 블록을 삼켰어요!"); },
      shelly() { for (const [y, x, t] of foeCells()) { if (t.who === "shelly" && foeCells().length > 1) continue; t.shield = 1; spawnRing(x, y, "#8FF0F5", 1.4); } sfx.unlock(); return L("단단이가 방패를 씌웠어요!"); },
      halfy(r, c, me) { if (foeCells().length >= 4) return ""; const o = foeNear(r, c, 1)[0]; if (!o) return ""; foeMake(o[0], o[1], "halfy", Math.max(1, me.hp - 1)); sfx.probe(); return L("나눔이가 둘로 나뉘었어요!"); }
    };
    function foeNear(r, c, n) { return foeFree().sort((a, b) => Math.hypot(a[0] - r, a[1] - c) - Math.hypot(b[0] - r, b[1] - c)).slice(0, n + 3).sort(() => Math.random() - 0.5).slice(0, n); }
    // the visitors' own turn: first those driven off leave, then the ones whose lights are out do their trick, then new ones come
    async function foeTurn(notes) {
      if (!cfg.foes) return false; let moved = false; ink = ink.filter(k => k.end > moveNo);
      const out = foeCells().filter(q => q[2].hp <= 0);
      if (out.length) {
        for (const [r, c, t] of out) { progress.foe = (progress.foe || 0) + 1; score += 240; spawnFloat(c, r, L`${BEINGS[t.who].name} 안녕!`, "#FFCB57"); spawnRing(c, r, "#FFCB57", 2.4); spawnParticles(c, r, "#C9A8FF", 16); }
        sfx.probe(); haptic(28, 2); await tween(dur(320), k => { for (const [r, , t] of out) { t.y = r - k * 0.9; t.alpha = 1 - k; t.rot = k * 2; t.scaleX = t.scaleY = 1 + k * 0.3; } });
        for (const [r, c] of out) grid[r][c] = null; notes.push(L("쫓아냈어요!")); updateHUD(); if (allGoalsDone()) return true; await collapseAndRefill(); moved = true;
      }
      if (goalRemaining("foe") > 0) for (const [r0, c0, t] of foeCells()) if (moveNo >= t.due) { let r = r0, c = c0; if (grid[r][c] !== t) { const o = foeCells().find(q => q[2] === t); if (!o) continue; [r, c] = o; } t.due = moveNo + cfg.foes.every; t.awake = 1; t.scaleX = t.scaleY = 1.35; const say = FOE_DO[t.who](r, c, t); if (say) { notes.push(say); moved = true; await wait(dur(240)); } t.awake = 0; }
      const n = foeCells().length; foePut(); return moved || foeCells().length !== n;
    }
    // lights that go out one by one before the trick, hearts still to lose, a shield, and the ink over everything
    function foeOver(ctx, now) {
      if (!cfg || !cfg.foes || !metrics) return; const { pad, cell } = metrics;
      for (const [, , t] of foeCells()) {
        if (t.alpha < 0.9) continue; const x = pad + (t.x + 0.5) * cell, y = pad + (t.y + 0.5) * cell, n = Math.max(0, t.due - moveNo), all = cfg.foes.every;
        for (let i = 0; i < all; i++) { ctx.beginPath(); ctx.arc(x + (i - (all - 1) / 2) * cell * 0.19, y + cell * 0.43, cell * 0.066, 0, TAU); ctx.fillStyle = i < n ? "#FFCB57" : "#0B1220"; ctx.fill(); ctx.strokeStyle = "#FFCB57"; ctx.lineWidth = 1.2; ctx.stroke(); }
        for (let i = 0; i < t.hp; i++) { const hx = x + (i - (t.hp - 1) / 2) * cell * 0.2, hy = y - cell * 0.44, s = cell * 0.085; ctx.fillStyle = "#FF6A8A"; ctx.strokeStyle = "#3A0A1C"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(hx, hy + s); ctx.bezierCurveTo(hx - s * 1.7, hy - s * 0.2, hx - s * 0.7, hy - s * 1.3, hx, hy - s * 0.4); ctx.bezierCurveTo(hx + s * 0.7, hy - s * 1.3, hx + s * 1.7, hy - s * 0.2, hx, hy + s); ctx.fill(); ctx.stroke(); }
        if (t.shield) { ctx.strokeStyle = "#8FF0F5"; ctx.lineWidth = 2.6; ctx.fillStyle = "rgba(143,240,245,0.18)"; ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.52; ctx[i ? "lineTo" : "moveTo"](x + Math.cos(a) * cell * 0.5, y + Math.sin(a) * cell * 0.5); } ctx.closePath(); ctx.fill(); ctx.stroke(); }
      }
      for (const k of ink) { k.a += (1 - k.a) * 0.12; const x = pad + (k.c + 0.5) * cell, y = pad + (k.r + 0.5) * cell; ctx.save(); ctx.beginPath(); ctx.rect(pad, pad, cell * GRID, cell * GRID); ctx.clip(); ctx.fillStyle = "#0C0A1E"; ctx.beginPath(); for (let i = 0; i <= 48; i++) { const a = i * TAU / 48, q = cell * k.a * (1.5 + 0.16 * Math.sin(a * 5 + k.s) + 0.1 * Math.sin(a * 9 + k.s * 2 + now * 0.001)); ctx[i ? "lineTo" : "moveTo"](x + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.fill(); ctx.strokeStyle = "#6A5AC8"; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = "#3A3070"; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(x + Math.cos(i * 2.4 + k.s) * cell * 0.9 * k.a, y + Math.sin(i * 2.4 + k.s) * cell * 0.9 * k.a, cell * 0.09, 0, TAU); ctx.fill(); } ctx.restore(); }
    }
    // how the bot sees them
    const foeBot = (cells) => { if (!cfg.foes) return 0; let n = 0; const done = new Set(); for (const [r, c] of cells) for (const [a, b] of N4) { const t = inBoard(r + a, c + b) && grid[r + a][c + b]; if (t && t.foe && !done.has(t)) { done.add(t); n += 5; } } return n; };
    // a new kind of visitor is introduced once, on the board where it first turns up
    function foeIntro() {
      if (!cfg || !cfg.foes || storyOff()) return; const who = cfg.foes.kinds.find(k => !save.seenWorld["b_" + k]); if (!who) return; save.seenWorld["b_" + who] = 1; persistSave(); const b = BEINGS[who];
      setTimeout(() => showStory({ year: L("퍼즐을 방해하는 외계인"), title: b.name, text: b.text, extra: b.tip, art: "being", key: who, btn: L("퍼즐 시작") }), 900);
    }
    // ---------- how they look: every kind has its own outline ----------
    Object.assign(FAR_DRAW, {
      frosty(c, s, t) { const w = 0.02 * Math.sin(t * 2.2); for (const [a, l] of [[-0.75, 0.2], [-0.3, 0.27], [0.12, 0.3], [0.5, 0.24], [0.85, 0.17]]) { c.save(); c.rotate(a + w); const g = c.createLinearGradient(0, -s * 0.2, 0, -s * (0.2 + l)); g.addColorStop(0, "#8FD8FF"); g.addColorStop(1, "#FFFFFF"); c.fillStyle = g; c.beginPath(); c.moveTo(-s * 0.055, -s * 0.18); c.lineTo(0, -s * (0.18 + l)); c.lineTo(s * 0.055, -s * 0.18); c.fill(); c.restore(); } const g = c.createRadialGradient(-s * 0.1, -s * 0.06, s * 0.02, 0, s * 0.06, s * 0.34); g.addColorStop(0, "#F2FCFF"); g.addColorStop(0.55, "#86C8F4"); g.addColorStop(1, "#28589C"); c.fillStyle = g; c.beginPath(); c.moveTo(0, -s * 0.27); c.bezierCurveTo(s * 0.36, -s * 0.24, s * 0.38, s * 0.3, 0, s * 0.35); c.bezierCurveTo(-s * 0.38, s * 0.3, -s * 0.36, -s * 0.24, 0, -s * 0.27); c.fill(); c.fillStyle = "#0B2A56"; for (const d of [-1, 1]) { c.save(); c.translate(d * s * 0.115, s * 0.01); c.rotate(d * 0.42); c.beginPath(); c.ellipse(0, 0, s * 0.075, s * 0.036, 0, 0, TAU); c.fill(); c.fillStyle = "#BFF4FF"; c.beginPath(); c.arc(0, 0, s * 0.02, 0, TAU); c.fill(); c.fillStyle = "#0B2A56"; c.restore(); } c.strokeStyle = "#0B2A56"; c.lineWidth = s * 0.025; c.beginPath(); c.moveTo(-s * 0.07, s * 0.17); c.lineTo(-s * 0.025, s * 0.145); c.lineTo(s * 0.025, s * 0.17); c.lineTo(s * 0.07, s * 0.145); c.stroke(); },
      morph(c, s, t) { const g = c.createRadialGradient(-s * 0.08, -s * 0.1, 0, 0, 0, s * 0.42); g.addColorStop(0, "#FFE0F6"); g.addColorStop(0.5, "#E86AC8"); g.addColorStop(1, "#6A2290"); c.fillStyle = g; c.beginPath(); for (let i = 0; i <= 60; i++) { const a = i * TAU / 60, r = s * (0.33 + 0.045 * Math.sin(a * 3 + t * 1.7) + 0.03 * Math.sin(a * 5 - t * 2.3)); c[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } c.fill(); c.strokeStyle = "#FFD0F0"; c.lineWidth = s * 0.024; c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i * 0.26 + t * 0.8, r = s * (0.17 + i * 0.0032); c[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } c.stroke(); c.fillStyle = "#FFFFFF"; c.beginPath(); c.ellipse(0, 0, s * 0.14, s * 0.12, 0, 0, TAU); c.fill(); c.fillStyle = "#4A1470"; const ex = s * 0.04 * Math.sin(t * 1.1); c.beginPath(); c.ellipse(ex, 0, s * 0.035, s * 0.095, 0, 0, TAU); c.fill(); },
      inky(c, s, t) { c.lineWidth = s * 0.055; for (let i = 0; i < 5; i++) { const x = (i - 2) * s * 0.12; c.strokeStyle = i % 2 ? "#5A48C0" : "#3E30A0"; c.beginPath(); c.moveTo(x, s * 0.08); c.quadraticCurveTo(x + s * 0.07 * Math.sin(t * 2.6 + i), s * 0.24, x + s * 0.05 * Math.sin(t * 2.6 + i + 1), s * 0.38); c.stroke(); } const g = c.createRadialGradient(-s * 0.1, -s * 0.18, 0, 0, -s * 0.04, s * 0.38); g.addColorStop(0, "#A89CFF"); g.addColorStop(0.55, "#4E3EB8"); g.addColorStop(1, "#1C1458"); c.fillStyle = g; c.beginPath(); c.moveTo(-s * 0.34, s * 0.1); c.bezierCurveTo(-s * 0.4, -s * 0.46, s * 0.4, -s * 0.46, s * 0.34, s * 0.1); for (let i = 0; i < 5; i++) c.quadraticCurveTo(s * (0.34 - i * 0.136 - 0.068), s * 0.2, s * (0.34 - (i + 1) * 0.136), s * 0.1); c.fill(); for (const d of [-1, 1]) { c.fillStyle = "#FFE36A"; c.beginPath(); c.ellipse(d * s * 0.125, -s * 0.06, s * 0.062, s * 0.085, d * 0.25, 0, TAU); c.fill(); c.fillStyle = "#1C1458"; c.beginPath(); c.ellipse(d * s * 0.125, -s * 0.05, s * 0.02, s * 0.055, 0, 0, TAU); c.fill(); } },
      netty(c, s, t) { c.strokeStyle = "#FFE0B0"; c.lineWidth = s * 0.018; for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.1 * Math.sin(t); c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * s * 0.45, Math.sin(a) * s * 0.45); c.stroke(); } for (const r of [0.31, 0.43]) { c.beginPath(); for (let i = 0; i <= 6; i++) { const a = i * TAU / 6 + 0.1 * Math.sin(t); c[i ? "lineTo" : "moveTo"](Math.cos(a) * s * r, Math.sin(a) * s * r); } c.stroke(); } const g = c.createRadialGradient(-s * 0.07, -s * 0.09, 0, 0, 0, s * 0.27); g.addColorStop(0, "#FFF0D0"); g.addColorStop(0.5, "#F08A34"); g.addColorStop(1, "#7A2E0C"); c.fillStyle = g; c.beginPath(); for (let i = 0; i <= 48; i++) { const a = i * TAU / 48, r = s * (0.235 + 0.03 * Math.cos(a * 6)); c[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } c.fill(); c.fillStyle = "#3A1204"; c.beginPath(); c.ellipse(0, -s * 0.03, s * 0.165, s * 0.065, 0, 0, TAU); c.fill(); for (const x of [-0.1, -0.034, 0.034, 0.1]) { c.fillStyle = "#FFF6A8"; c.beginPath(); c.arc(x * s, -s * 0.03, s * 0.025, 0, TAU); c.fill(); } },
      gulper(c, s, t) { const m = 0.12 + 0.05 * Math.sin(t * 2.4); for (const d of [-1, 1]) { c.strokeStyle = "#2E9A86"; c.lineWidth = s * 0.045; c.beginPath(); c.moveTo(d * s * 0.13, -s * 0.2); c.quadraticCurveTo(d * s * 0.17, -s * 0.33, d * s * 0.24, -s * 0.36); c.stroke(); c.fillStyle = "#F4FFF8"; c.beginPath(); c.arc(d * s * 0.25, -s * 0.37, s * 0.07, 0, TAU); c.fill(); c.fillStyle = "#0A3A34"; c.beginPath(); c.arc(d * s * 0.25 + s * 0.015 * Math.sin(t), -s * 0.36, s * 0.033, 0, TAU); c.fill(); } const g = c.createRadialGradient(-s * 0.12, -s * 0.1, 0, 0, s * 0.05, s * 0.4); g.addColorStop(0, "#D8FFE8"); g.addColorStop(0.5, "#46C8A4"); g.addColorStop(1, "#0E5A58"); c.fillStyle = g; c.beginPath(); c.ellipse(0, s * 0.07, s * 0.37, s * 0.31, 0, 0, TAU); c.fill(); c.fillStyle = "#3A0A2C"; c.beginPath(); c.ellipse(0, s * 0.1, s * 0.27, s * m, 0, 0, TAU); c.fill(); c.fillStyle = "#FF7A9A"; c.beginPath(); c.ellipse(0, s * (0.1 + m * 0.6), s * 0.13, s * m * 0.4, 0, 0, TAU); c.fill(); c.fillStyle = "#FFFFFF"; for (let i = -2; i <= 2; i++) { const x = i * s * 0.085, y = s * 0.1 - s * m * Math.sqrt(1 - (i * 0.085 / 0.27) ** 2); c.beginPath(); c.moveTo(x - s * 0.03, y - 0.5); c.lineTo(x, y + s * 0.065); c.lineTo(x + s * 0.03, y - 0.5); c.fill(); } },
      shelly(c, s, t) { c.strokeStyle = "#7A4A1C"; c.lineWidth = s * 0.05; for (const d of [-1, 1]) for (const a of [0.12, 0.26]) { c.beginPath(); c.moveTo(d * s * 0.22, s * a); c.lineTo(d * s * (0.41 + 0.015 * Math.sin(t * 5 + a * 20)), s * (a + 0.09)); c.stroke(); } const g = c.createLinearGradient(0, -s * 0.36, 0, s * 0.3); g.addColorStop(0, "#FFE9A8"); g.addColorStop(0.45, "#D0903A"); g.addColorStop(1, "#6A3A14"); c.fillStyle = g; c.beginPath(); c.moveTo(-s * 0.36, s * 0.2); c.bezierCurveTo(-s * 0.38, -s * 0.46, s * 0.38, -s * 0.46, s * 0.36, s * 0.2); c.quadraticCurveTo(0, s * 0.3, -s * 0.36, s * 0.2); c.fill(); c.strokeStyle = "#6A3A14"; c.lineWidth = s * 0.022; for (const [x, y, r] of [[0, -0.13, 0.115], [-0.2, -0.02, 0.09], [0.2, -0.02, 0.09]]) { c.beginPath(); for (let i = 0; i <= 6; i++) { const a = i * TAU / 6 + 0.52; c[i ? "lineTo" : "moveTo"]((x + Math.cos(a) * r) * s, (y + Math.sin(a) * r) * s); } c.stroke(); } c.fillStyle = "#24100A"; c.beginPath(); c.ellipse(0, s * 0.17, s * 0.25, s * 0.08, 0, 0, TAU); c.fill(); for (const d of [-1, 1]) { c.fillStyle = "#8FF0F5"; c.beginPath(); c.ellipse(d * s * 0.1, s * 0.17, s * 0.045, s * 0.024 * (Math.sin(t * 0.9) > 0.96 ? 0.2 : 1), 0, 0, TAU); c.fill(); } },
      halfy(c, s, t) { const k = 0.13 + 0.03 * Math.sin(t * 2), draw = (d, a, b, e) => { const g = c.createRadialGradient(d * k * s - s * 0.06, -s * 0.09, 0, d * k * s, 0, s * 0.27); g.addColorStop(0, a); g.addColorStop(0.55, b); g.addColorStop(1, e); c.fillStyle = g; c.beginPath(); c.arc(d * k * s, d * s * 0.03, s * 0.245, 0, TAU); c.fill(); }; draw(-1, "#FFF0E0", "#FF9A7A", "#9A3048"); draw(1, "#E8FFFF", "#6AD0E8", "#205A8A"); c.strokeStyle = "#FFFFFF"; c.lineWidth = s * 0.018; c.setLineDash([s * 0.04, s * 0.035]); c.beginPath(); c.moveTo(0, -s * 0.24); c.lineTo(0, s * 0.24); c.stroke(); c.setLineDash([]); for (const d of [-1, 1]) { const x = d * (k + 0.02) * s; c.fillStyle = "#FFFFFF"; c.beginPath(); c.arc(x, -s * 0.03 + d * s * 0.03, s * 0.095, 0, TAU); c.fill(); c.fillStyle = "#2A1430"; c.beginPath(); c.arc(x + s * 0.025 * Math.sin(t * 1.4 + d), -s * 0.02 + d * s * 0.03, s * 0.048, 0, TAU); c.fill(); c.strokeStyle = "#2A1430"; c.lineWidth = s * 0.022; c.beginPath(); c.arc(x, s * 0.115 + d * s * 0.03, s * 0.04, d > 0 ? 0.3 : Math.PI + 0.3, d > 0 ? Math.PI - 0.3 : TAU - 0.3); c.stroke(); } }
    });
