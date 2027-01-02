    // =====================================================
    // EVERY NEW THING IS TAUGHT WHERE IT FIRST TURNS UP (2027-01-02). An obstacle, a boss, a place's rule, a visitor or a special block that
    // this player has not been taught yet: 1) the light falls on it and one line says how it is beaten, 2) the hand shows a real move on this
    // board that does it, 3) the light goes to its goal. At most two lessons a level; each can be skipped and comes only once (save.met).
    // They come back mixed on later levels, so the button at the top of the puzzle lists what is on this board and how each is beaten.
    // =====================================================
    const met = () => { if (!save.met || typeof save.met !== "object" || Array.isArray(save.met)) save.met = {}; return save.met; };
    const LESSONS_A_LEVEL = 2, STUCK_SAY = 5;   // after this many moves without getting on, the line under the board says it again
    const cellsOf = (f) => { const o = []; for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) if (inBoard(r, c) && f(grid[r][c], r, c)) o.push([r, c]); return o; };
    // where a place's rule is at work: cells to be cleared themselves (on), or beings that want a match right beside them (beside)
    const LESSON_ON = {   // the rest of the places say it through their own bot (farX("bot"))
      thread: () => cellsOf(t => t && t.link), echo: () => cellsOf((t, r, c) => ringOf(r, c) === FS.ring), dustring: () => [...FS.dust].map(parseK), lava: () => cellsOf((t, r, c) => FS.lava[c] > 0 && r === lavaTop(c) - 1)
    };
    const LESSON_BESIDE = new Set(["gale", "heat", "lantern", "tug", "bubble", "ripple", "runner", "flare", "suns", "melt", "puff", "timer", "whirl", "streak", "beam"]);
    const LESSON_AREA = { vortex: (t, r, c) => cfg.vortex && Math.abs(r - cfg.vortex.r) < 2 && Math.abs(c - cfg.vortex.c) < 2, conveyor: (t, r) => cfg.conveyor && r === cfg.conveyor[0], wobble: (t, r) => cfg.conveyor && r === cfg.conveyor[0], wormhole: (t, r, c) => cfg.holes && cfg.holes[0][0] === r && cfg.holes[0][1] === c,
      dustring: (t, r, c) => ringOf(r, c) < 2 };
    // what is on this board, in the order it should be taught. tip is always "name: how"
    function lessonList() {
      const out = [], goal = (k) => cfg.goals.some(g => g.type === k) ? k : null;
      const add = (key, tip, o) => { const i = tip.indexOf(": "), t = i < 0 ? tip : tip.slice(i + 2), name = i < 0 ? o.near || "" : tip.slice(0, i); out.push(Object.assign({ key, name, near: name, tip: t[0].toUpperCase() + t.slice(1) }, o)); };
      if (cfg.photo) { if (PH) photoLessons(add); return out; } const down = !cfg.gravity || cfg.gravity === "down", live = { ice: cellsOf((t, r, c) => ice[r][c] > 0).length, rock: cellsOf(t => t && t.kind === "rock").length, lock: cellsOf(t => t && t.locked).length };   // some come in the middle of a level: frozen cells, thrown rocks, tied pieces
      if (cfg.boss) add("b_" + cfg.boss.kind, WORLD_TIPS[cfg.boss.kind], { goal: "boss", icon: { type: "boss" }, beside: 1, cells: () => [[boss.r, boss.c], [boss.r + 1, boss.c + 1]], area: 1 });
      if (cfg.mission) { const k = cfg.mission.kind; add("m_" + k, MISSION_TIP[k], { goal: "mission", icon: { type: "mission", kind: k }, cells: () => cellsOf((t, r, c) => mark[r][c] > 0) }); }
      const w = cfg.boss ? null : cfg.world;
      if (w === "cloud") add("cloud", WORLD_TIPS.cloud, { goal: goal("cloud"), icon: { type: "cloud" }, beside: 1, cells: () => cellsOf(t => t && t.kind === "cloud") });
      else if (w === "fog") add("fog", WORLD_TIPS.fog, { goal: goal("fog"), icon: { type: "fog" }, beside: 1, cells: () => cellsOf((t, r, c) => fog[r][c]) });
      else if (w === "dark") add("dark", WORLD_TIPS.dark, { beside: 1, cells: () => cellsOf(t => t && t.dark) });
      else if (w && placeTip(w)) {
        const who = BEING_OF[w], b = who && BEINGS[who], on = LESSON_ON[w], area = LESSON_AREA[w];
        add("w_" + w, placeTip(w), { near: b ? b.name : "", goal: who ? goal("alien") : null, icon: who ? { type: "alien", who } : null, more: b && b.tip, beside: LESSON_BESIDE.has(w), rule: !on && !LESSON_BESIDE.has(w), area: !!area,
          cells: () => on ? on() : beingCells(), spot: area ? () => cellsOf(area) : null });
      }
      if (cfg.probes) add("probe", down ? MECH_TIPS.probe : MECH_TIPS.probe.split(": ")[0] + ": " + L("천체가 떨어지는 쪽 끝까지 보내면 착륙해요. 가는 길의 블록을 없애 주세요."), { goal: goal("probe"), icon: cfg.goals.find(g => g.type === "probe") || { type: "probe" }, under: 1, cells: () => cellsOf(t => t && t.kind === "probe") });
      if (cfg.ice.length || live.ice) add("ice", MECH_TIPS.ice, { goal: goal("ice"), icon: { type: "ice" }, cells: () => cellsOf((t, r, c) => ice[r][c] > 0) });
      if (cfg.rocks.length || live.rock) add("rock", MECH_TIPS.rock, { goal: goal("rock"), icon: { type: "rock" }, beside: 1, cells: () => cellsOf(t => t && t.kind === "rock") });
      if (cfg.locks.length || live.lock) add("lock", MECH_TIPS.lock, { goal: goal("lock"), icon: { type: "lock" }, cells: () => cellsOf(t => t && t.locked) });
      for (const [k, list] of [["ice", cfg.ice], ["rock", cfg.rocks]]) for (let n = 2; n < 5; n++) if (list.some(x => (x[2] || 1) === n))
        add(k + n, TOUGH_TIP[k + n], { more: TOUGH_TIP[k + n].split(": ")[1], tell: 1, tough: [k, n], cells: () => cellsOf((t, r, c) => k === "ice" ? ice[r][c] === n : t && t.kind === "rock" && t.hp === n) });
      if (cfg.foes) for (const k of cfg.foes.kinds) add("f_" + k, BEINGS[k].name + ": " + L("바로 옆에서 터뜨리면 하트가 하나씩 줄어요. 하트가 없어지면 달아나요."), { more: BEINGS[k].tip, goal: goal("foe"), icon: { type: "foe", who: k }, beside: 1, cells: () => cellsOf(t => t && t.foe && t.who === k) });
      if (cfg.signal) add("signal", L("이상한 신호: 하얀 파문이 이는 천체를 터뜨리면 신호를 잡아요."), { bonus: 1, cells: () => cellsOf(t => t && t.signal) });
      if (cfg.colors > 5) add("color6", MECH_TIPS.color6, { tell: 1, icon: { type: "gem", gemId: 5 }, cells: () => cellsOf(t => t && t.kind === "gem" && t.gemId === 5 && !t.special) });
      return out;
    }
    // the push on this board that shows it best: { mv: [from, to], at: the cell it deals with }. Never one that needs a special block
    function lessonMove(d) {
      const aim = d.cells(), bot = d.rule && farOn() ? farX("bot") : null; if (d.rule && !bot || !d.rule && !aim.length) return null;
      const [gy, gx] = gdir(), flip = (p, q) => { const t = grid[p.r][p.c]; grid[p.r][p.c] = grid[q.r][q.c]; grid[q.r][q.c] = t; }; let best = null, top = 0;
      for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) for (const [dr, dc] of [[0, 1], [1, 0]]) {
        const a = { r, c }, b = { r: r + dr, c: c + dc }; if (!inBoard(r, c) || !inBoard(b.r, b.c) || !litCell(r, c) || !litCell(b.r, b.c)) continue;
        const ta = grid[r][c], tb = grid[b.r][b.c]; if (!isMovable(ta) || !isMovable(tb) || ta.special || tb.special) continue;
        const mp = mirrorPair(a, b); flip(a, b); if (mp) flip(mp.a, mp.b); const hit = findMatches(); let n = 0, at = null;
        if (hit.size) {
          if (bot) for (const k of hit) { const p = parseK(k), v = bot(p[0], p[1]) || 0; n += v; if (v > 0 && !at) at = p; }
          else for (const [y, x] of aim) {
            let ok = false;
            if (d.beside) ok = [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([i, j]) => hit.has(K(y + i, x + j))) || d.key === "fog" && hit.has(K(y, x));
            else if (d.under) for (let i = 1; i < GRID; i++) ok = ok || hit.has(K(y + gy * i, x + gx * i));
            else ok = hit.has(K(y, x));
            if (ok) { n++; at = at || [y, x]; }
          }
        }
        if (n && !bot) n = n * 10 - (hit.size > 3 ? d.beside ? 5 : 9 : 0);   // three at a time: a fourth leaves a special block in the very cell that should open
        if (n && d.inside) for (const k of hit) { const p = parseK(k); if (!d.inside(p[0], p[1])) n -= 5; }
        if (mp) flip(mp.a, mp.b); flip(a, b);
        if (n > top) { top = n; best = { top, mv: hit.has(K(b.r, b.c)) && grid[r][c].gemId !== -1 && sameAs(hit, b, ta) ? [a, b] : [b, a], at }; }
      }
      return d.min && top < d.min ? null : best;
    }
    // is it the body that started at a which makes the match at b? Then that is the one to push
    const sameAs = (hit, b, t) => [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([i, j]) => { const y = b.r + i, x = b.c + j; return hit.has(K(y, x)) && grid[y][x] && grid[y][x] !== t && grid[y][x].gemId === t.gemId; });
    // while the bodies are still above the board: if no push shows the lesson, the plain ones are dealt again until one does
    function lessonReady(d) {
      if (!d || d.tell || d.rule || cfg.world === "mirror") return;
      const drop = []; for (const row of grid) for (const t of row) if (t && t.falling) { drop.push(t); t.falling = false; }
      const plain = () => { const p = lessonMove(d); return !!p && p.top > (d.beside ? 0 : 9); }; for (let n = 0; n < 30 && !plain(); n++) if (!reshuffleColors()) break;
      ensurePlayable(true); for (const t of drop) t.falling = true;
    }
    const boxOf = (cells) => cells.length ? cellRect({ r: Math.min(...cells.map(q => q[0])), c: Math.min(...cells.map(q => q[1])) }, { r: Math.max(...cells.map(q => q[0])), c: Math.max(...cells.map(q => q[1])) }) : cellRect({ r: 0, c: 0 }, { r: GRID - 1, c: GRID - 1 });
    const joinRect = (a, b) => { const left = Math.min(a.left, b.left), top = Math.min(a.top, b.top); return { left, top, width: Math.max(a.left + a.width, b.left + b.width) - left, height: Math.max(a.top + a.height, b.top + b.height) - top }; };
    const quiet = async (c0) => { while (await coachRest(c0)) { if (!drag && !coachNow) return true; await new Promise(r => setTimeout(r, 120)); } return false; };
    const boardSame = () => { const was = grid.flat(); return () => busy || !!drag || grid.flat().every((t, i) => t === was[i]); };
    // one lesson. false when the level has gone
    async function lessonShow(d, c0) {
      if (!(await quiet(c0))) return false;
      const alive = () => inGame(c0), plan = d.tell ? null : lessonMove(d), cells = d.cells(); if (!d.rule && !cells.length) return true;   // already gone: another time
      const step = (o) => coachStep(Object.assign({ alive, lesson: 1, tag: L`처음 나왔어요 · ${d.name}` }, o));
      const spot = d.spot ? d.spot() : d.area ? cells : cells.length ? [plan && plan.at && !d.rule ? plan.at : cells[0]] : [];
      let how = await step({ text: d.tip, rect: () => boxOf(spot) }); if (how === "gone") return false; met()[d.key] = 1; persistSave(); if (how === "skip" || d.tell) return true;
      for (let again = 0; again < 6; again++) {   // a tool can change the board without costing a move: then another push is looked for
        if (!(await quiet(c0))) return false; if (!d.rule && !d.cells().length) break;
        const plan = lessonMove(d), any = plan ? null : findPossibleMove(), mv = plan ? plan.mv : d.rule && any && any.length === 2 ? any : null; if (!mv) break;
        const m = movesLeft, same = boardSame(), lit = plan && plan.at && !d.rule ? joinRect(pushRect(mv), cellRect({ r: plan.at[0], c: plan.at[1] })) : pushRect(mv), W = innerWidth; clearHint();
        how = await step({ text: d.say ? d.say : d.rule ? L("손가락대로 한 번 밀어 보세요. 판이 어떻게 바뀌는지 보여요.") : d.beside ? L`${d.near} 바로 옆에서 세 개를 맞춰 보세요.` : d.under ? gdir()[0] === 1 ? L("아래쪽 천체를 터뜨려 보세요. 그만큼 내려와요.") : L("앞길의 천체를 터뜨려 보세요. 그만큼 나아가요.") : L("빛나는 곳의 천체를 넣어 세 개를 맞춰 보세요."),
          rect: () => innerWidth === W ? lit : pushRect(mv), hand: () => mv.map(cellMid), until: () => movesLeft < m || !same() });
        if (how === "gone") return false; if (how === "skip") return true; if (movesLeft < m) break;
      }
      if (d.bonus) return true; if (!(await quiet(c0))) return false;
      const i = d.goalAt != null ? d.goalAt : cfg.goals.findIndex(g => g.type === d.goal); if (i >= 0 && goalCurrent(cfg.goals[i]) >= cfg.goals[i].target) return true;
      const pill = () => { const e = i >= 0 ? $("goal-board").children[i] : $("goal-board"); return e && e.getBoundingClientRect(); };
      how = await step({ text: d.after ? d.after : i < 0 ? L("판을 깨려면 이 목표를 채우세요.") + " " + (d.rule ? L("바뀌는 규칙을 이용하면 쉬워요.") : L`${d.name}에 길이 막힐 때만 없애면 돼요.`) : cfg.goals.length > 1 ? L("여기 남은 수를 0으로 만들어요. 목표를 모두 채우면 판을 깨요.") : L("여기 남은 수를 0으로 만들면 판을 깨요."), rect: pill });
      return how !== "gone";
    }
    // a special block the player has just made for the first time
    const LESSON_SP = {
      row: [L("탐사선"), L("눌러 보세요. 한 줄을 날아가며 부숴요.")], plane: [L("인공위성"), L("눌러 보세요. 목표 칸으로 날아가 둘레를 부숴요.")], bomb: [L("유성"), L("눌러 보세요. 하늘에서 떨어져 둘레 9칸을 부숴요.")],
      rainbow: [L("초신성"), L("옆 천체 쪽으로 밀어 보세요. 그 천체와 같은 것을 모두 부숴요.")], blackhole: [L("블랙홀"), L("눌러 보세요. 둘레 12칸을 빨아들여요.")]
    };
    const spKey = (t) => t && t.special && !t.falling ? t.special === "column" ? "row" : t.special : null;
    const spUse = (r, c) => { const t = inBoard(r, c) && litCell(r, c) ? grid[r][c] : null; return !!spKey(t) && isMovable(t) && !ice[r][c]; };
    const spPair = () => { for (const [r, c] of cellsOf((t, r, c) => spUse(r, c))) for (const [i, j] of [[0, 1], [1, 0]]) if (spUse(r + i, c + j)) return [{ r, c }, { r: r + i, c: c + j }]; return null; };
    const spNew = () => cellsOf((t, r, c) => spUse(r, c) && LESSON_SP[spKey(t)] && !met()["s_" + spKey(t)])[0] || null;
    async function lessonSpecial(c0) {
      const at = spNew(), two = at || met().s_pair ? null : spPair(); if (!at && !two) return 0;
      const a = at ? { r: at[0], c: at[1] } : two[0], k = at ? spKey(grid[a.r][a.c]) : "pair", mv = at ? [a] : two;
      if (k === "rainbow") { const o = [[0, 1], [0, -1], [1, 0], [-1, 0]].map(([i, j]) => ({ r: a.r + i, c: a.c + j })).find(q => inBoard(q.r, q.c) && litCell(q.r, q.c) && isMatchable(grid[q.r][q.c]) && isMovable(grid[q.r][q.c])); if (!o) return 0; mv.push(o); }
      const m = movesLeft, same = boardSame(), lit = cellRect(a, mv[1] || a), W = innerWidth; clearHint(); met()["s_" + k] = 1; persistSave();
      await coachStep({ lesson: 1, alive: () => inGame(c0), tag: L`특수 블록 · ${two ? L("둘이 붙었어요") : LESSON_SP[k][0]}`, text: two ? L("특수 블록끼리 서로 바꿔 보세요. 따로 쓸 때보다 훨씬 크게 터져요.") : LESSON_SP[k][1], rect: () => innerWidth === W ? lit : cellRect(a, mv[1] || a), hand: () => mv.map(cellMid), until: () => movesLeft < m || !same() });
      return 1;
    }
    // called when a level starts, just after its board has been made. card: a story card is on its way, the lesson waits behind it
    function lessonLevel(basics, card) {
      if (!coachOn() || met().off) return; const c0 = cfg, most = cfg.photo ? 9 : LESSONS_A_LEVEL, todo = lessonList().filter(d => !met()[d.key] && !d.row && !(cfg.photo && !d.cells().length)).sort((a, b) => !!b.goal - !!a.goal).slice(0, most);
      if (!basics) lessonReady(cfg.photo ? todo.find(d => !d.tell) : todo[0]);
      (async () => {
        const nap = (ms) => new Promise(r => setTimeout(r, ms)); await basics;
        if (card) for (let i = 0; i < 50 && cfg === c0 && !$("story-overlay").classList.contains("show"); i++) await nap(100);
        await nap(500);
        for (const d of todo) if (!(await lessonShow(d, c0))) return;
        const sum = () => cfg.goals.reduce((n, g) => n + Math.min(g.target, goalCurrent(g)), 0); let made = 0, told = todo.length, was = sum(), from = movesLeft;
        let fresh; while (inGame(c0)) {
          await nap(400); if (!inGame(c0)) return; if (busy || drag || coachNow) continue;
          const now = sum(); if (now !== was) { was = now; from = movesLeft; }
          if (made < LESSONS_A_LEVEL && cfg.level > 1 && (spNew() || !met().s_pair && spPair())) { if (!(await quiet(c0))) return; made += await lessonSpecial(c0); }
          else if (told < most && (fresh = lessonList().find(d => !met()[d.key] && !d.row && (!d.tell || cfg.photo) && d.cells().length && !todo.includes(d)))) { told++; todo.push(fresh); if (!(await lessonShow(fresh, c0))) return; }   // it came in the middle of the level
          else if (!cfg.photo && from - movesLeft >= STUCK_SAY) { from = movesLeft; const d = lessonList().find(d => d.goal && cfg.goals.some(g => g.type === d.goal && goalCurrent(g) < g.target)); if (d) { setStatus(d.name + ": " + d.tip); const b = $("game-how"); b.classList.remove("ping"); void b.offsetWidth; b.classList.add("ping"); } }
        }
      })();
    }
    const howRow = (pic, name, text, tag) => { const el = document.createElement("div"); el.className = "how-row"; const im = document.createElement("span"); im.className = "how-pic"; if (pic) im.appendChild(pic); else im.innerHTML = ICONS.hint; const tx = document.createElement("div"), h = document.createElement("b"), p = document.createElement("p"); h.textContent = name; p.textContent = text; if (tag) { const t = document.createElement("i"); t.textContent = tag; h.appendChild(t); } tx.append(h, p); el.append(im, tx); $("how-list").appendChild(el); };
    // the list behind the button: everything on this board and how it is beaten
    function howOpen() {
      if (!cfg || roundEnded) return; sfx.click(); const box = $("how-list"), row = howRow; box.replaceChildren();
      const tough = ([k, n]) => { const cv = document.createElement("canvas"); cv.width = cv.height = 112; const x = cv.getContext("2d"); x.scale(2.8, 2.8); x.translate(20, 20); if (k === "ice") drawIce(x, 36, n, 3); else drawRock(x, 15, n, 11); return cv; };
      for (const g of cfg.goals) if (g.type === "gem" || g.type === "energy") row(goalIcon(g), GOAL_LABEL[g.type](g), g.type === "gem" ? L("이 천체를 세 개 이상 맞춰 터뜨린 만큼 모여요.") : L("어떤 천체든 터뜨린 만큼 모여요."), L("목표"));
      if (cfg.photo && PH) row(goalIcon(cfg.goals[0]), L("사진 임무"), PH.m.how, L("목표"));
      for (const d of lessonList()) row(d.tough ? tough(d.tough) : d.icon ? goalIcon(d.icon) : null, d.name, d.more && !d.tell && d.key.startsWith("f_") ? d.tip + " " + d.more : d.more || d.tip, d.goal ? L("목표") : "");
      openModal("how-modal");
    }
