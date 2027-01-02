    // =====================================================
    // THE FIRST LEVELS, SHOWN BY HAND: one line at a time over the real game (level 1: a move, the goal, the moves left; level 2: four in
    // a row and the probe it makes; level 3: the tools; then the home screen once). Never for a voyage already under way, always skippable,
    // and it can be asked for again in the settings
    // =====================================================
    const coachOn = () => !/[?&]debug\b/.test(location.search) || /[?&]tut\b/.test(location.search);
    function tut() { if (!save.tut) save.tut = save.level > 1 || save.voy.act > 1 || ALL_OPEN ? { off: 1 } : {}; return save.tut; }
    const tutDone = (k) => { tut()[k] = 1; persistSave(); };
    let coachNow = null;
    const HAND_SVG = '<svg viewBox="0 0 48 56" aria-hidden="true"><path d="M17 30V9.5a4.5 4.5 0 0 1 9 0V24l1-.1a4 4 0 0 1 4.6 2.6 4 4 0 0 1 5.2 2.3 4 4 0 0 1 5.7 3.6V40c0 8-5.400 14-13.500 14-6 0-9.700-2.600-12.700-7.400L9 36.500c-1.400-2.300-.6-5 1.500-6.200 2.100-1.100 4.300-.5 5.700 1.500z" fill="#fff" stroke="#0B0D12" stroke-width="2.5" stroke-linejoin="round"/></svg>';
    // o: text, rect() -> {left, top, width, height}, hand() -> [[x, y], [x, y]] (a push) or [[x, y]] (a tap), until() -> true when it has been done
    // (without it a touch anywhere goes on), alive() -> false when the screen it belongs to has gone. Gives "next", "skip" or "gone"
    function coachStep(o) {
      if (coachNow) coachNow("gone");
      return new Promise(res => {
        const el = document.createElement("div"); el.id = "coach"; el.className = (o.until ? "do" : "tell") + (o.lesson ? " lesson" : ""); el.setAttribute("role", "status");
        el.innerHTML = `<i class="co-hole"></i><div class="co-tx"><b class="co-tag" hidden></b><p></p>${o.until ? "" : `<small>${L("화면을 터치하면 넘어가요")}</small>`}</div><i class="co-hand">${HAND_SVG}</i><button type="button" class="co-skip">${L("건너뛰기")}</button>`;
        el.querySelector("p").textContent = o.text; if (o.tag) { const t = el.querySelector(".co-tag"); t.hidden = false; t.textContent = o.tag; } document.body.appendChild(el);
        const hole = el.querySelector(".co-hole"), tx = el.querySelector(".co-tx"), hand = el.querySelector(".co-hand"); let done = false, timer = 0; const t0 = performance.now();
        const end = (how) => { if (done) return; done = true; clearInterval(timer); coachNow = null; el.remove(); res(how); };
        const place = () => {
          if (o.alive && !o.alive()) { end("gone"); return; } if (o.until && o.until()) { end("next"); return; }
          el.style.visibility = (o.hide && o.hide()) || document.querySelector(o.over ? ".story-ov.show, .ship-up.show" : ".modal.show, .story-ov.show") ? "hidden" : "";   // a window opened meanwhile lies on top
          const r = o.rect(), H = innerHeight, p = 6; if (!r) return;
          Object.assign(hole.style, { left: r.left - p + "px", top: r.top - p + "px", width: r.width + p * 2 + "px", height: r.height + p * 2 + "px" });
          const above = r.top + r.height / 2 > H * 0.5; el.classList.toggle("low", r.top + r.height > H - 90); tx.style.top = above ? "auto" : r.top + r.height + p + 22 + "px"; tx.style.bottom = above ? H - r.top + p + 22 + "px" : "auto";
          if (o.lesson) { const q = tx.getBoundingClientRect(), lo = 64, hi = H - 76 - q.height; if (q.top < lo || q.top > hi) { tx.style.bottom = "auto"; tx.style.top = Math.max(lo, Math.min(hi, q.top)) + "px"; } }   // a light as large as the board leaves no room beside it: the words stay on the screen
          const h = o.hand && o.hand(); hand.hidden = !h; if (h) { hand.classList.toggle("tap", h.length < 2); hand.style.left = h[0][0] + "px"; hand.style.top = h[0][1] + "px"; if (h[1]) { hand.style.setProperty("--dx", h[1][0] - h[0][0] + "px"); hand.style.setProperty("--dy", h[1][1] - h[0][1] + "px"); } }
        };
        el.querySelector(".co-skip").addEventListener("click", (e) => { e.stopPropagation(); sfx.click(); end("skip"); });
        let down = !matchMedia("(pointer: coarse)").matches; el.addEventListener("pointerdown", () => { down = true; });   // a finger that was already on the screen and is only lifted does not count
        if (!o.until) el.addEventListener("click", () => { if (down && performance.now() - t0 > 350) { sfx.click(); end("next"); } });
        coachNow = end; place(); if (!done) timer = setInterval(place, 100);
      });
    }
    const elRect = (id) => { const e = $(id); return e && e.offsetParent ? e.getBoundingClientRect() : null; };
    const cellRect = (a, b = a) => { const R = boardCanvas.getBoundingClientRect(), k = R.width / metrics.size, x = R.left + metrics.pad * k, y = R.top + metrics.pad * k, s = metrics.cell * k; return { left: x + Math.min(a.c, b.c) * s, top: y + Math.min(a.r, b.r) * s, width: (Math.abs(a.c - b.c) + 1) * s, height: (Math.abs(a.r - b.r) + 1) * s }; };
    const cellMid = (a) => { const r = cellRect(a); return [r.left + r.width / 2, r.top + r.height / 2]; };
    // everything a push brings together, so that the light falls on the three or four that will meet and not only on the one that moves
    function pushRect(mv) {
      if (!mv[1]) return cellRect(mv[0]);
      const [a, b] = mv, id = (r, c) => { const q = r === a.r && c === a.c ? b : r === b.r && c === b.c ? a : { r, c }, t = inBoard(q.r, q.c) && inBoard(r, c) ? grid[q.r][q.c] : null; return t && t.kind === "gem" ? t.gemId : -1 - r * GRID - c; }, hit = [a, b];
      for (const p of mv) { const g = id(p.r, p.c); for (const [dr, dc] of [[0, 1], [1, 0]]) { const run = [p]; for (const s of [1, -1]) for (let n = 1; id(p.r + dr * n * s, p.c + dc * n * s) === g; n++) run.push({ r: p.r + dr * n * s, c: p.c + dc * n * s }); if (run.length > 2) hit.push(...run); } }
      const r = hit.map(p => p.r), c = hit.map(p => p.c); return cellRect({ r: Math.min(...r), c: Math.min(...c) }, { r: Math.max(...r), c: Math.max(...c) });
    }
    const inGame = (c0) => cfg === c0 && !roundEnded && $("game-screen").classList.contains("active");
    // the board is at rest: nothing falls, no scene runs, no window lies on top
    async function coachRest(c0) {
      for (let ok = 0; inGame(c0);) {   // as long as it takes: a window or a story card may stay open for minutes
        const calm = !busy && !finaleOn && !$("warp").classList.contains("active") && !document.querySelector(".modal.show, .story-ov.show") && grid.every(q => q.every(t => !t || !t.falling));
        ok = calm ? ok + 1 : 0; if (ok > 3) return true; await new Promise(r => setTimeout(r, 90));
      }
      return false;
    }
    // level 2: four of a kind, one push away. Set while the bodies are still above the board, so nothing is seen to change
    function coachFour() {
      const plain = (r, c) => inBoard(r, c) && grid[r][c] && grid[r][c].kind === "gem" && !grid[r][c].locked && !grid[r][c].special && !ice[r][c], id = (r, c) => inBoard(r, c) && grid[r][c] && grid[r][c].kind === "gem" ? grid[r][c].gemId : -1 - r * GRID - c;
      const clean = () => { for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) { const g = id(r, c); if (g < 0) continue; if ((id(r, c + 1) === g && id(r, c + 2) === g) || (id(r + 1, c) === g && id(r + 2, c) === g) || (id(r, c + 1) === g && id(r + 1, c) === g && id(r + 1, c + 1) === g)) return false; } return true; };
      for (let n = 0; n < 400; n++) {
        const r = 2 + Math.floor(Math.random() * 4), c = Math.floor(Math.random() * (GRID - 3)), k = c + 1 + Math.floor(Math.random() * 2), up = Math.random() < 0.5 ? -1 : 1, line = [0, 1, 2, 3].map(i => [r, c + i]), all = [...line, [r + up, k]];
        if (!all.every(([y, x]) => plain(y, x))) continue;
        const keep = all.map(([y, x]) => grid[y][x].gemId), g = grid[r][c].gemId, other = grid[r + up][k].gemId; if (other === g) continue;
        for (const [y, x] of line) grid[y][x].gemId = g; grid[r][k].gemId = other; grid[r + up][k].gemId = g;
        if (clean()) return [{ r: r + up, c: k }, { r, c: k }];
        all.forEach(([y, x], i) => { grid[y][x].gemId = keep[i]; });
      }
      return null;
    }
    // called when a level starts (just after its board has been made)
    function coachLevel() {
      if (!coachOn()) return null; const T = tut(), c0 = cfg, re = !!T.re; if (T.off && !re) return null;
      const one = re || (cfg.level === 1 && !T.l1), two = re ? !cfg.world && !cfg.boss && !cfg.hist && !cfg.mission : cfg.level === 2 && !T.l2, three = re || (cfg.level === 3 && !T.l3);
      if (!one && !two && !three) return null;
      const four = two ? coachFour() : null;
      return (async () => {
        const alive = () => inGame(c0), still = async (o) => { if (!(await coachRest(c0))) return false; const how = await coachStep(Object.assign({ alive }, o)); if (how === "skip") { save.tut = { off: 1 }; persistSave(); return false; } return how === "next"; };
        const push = async (mv, text) => { if (!(await coachRest(c0))) return false; const m = movesLeft, lit = pushRect(mv), W = innerWidth; clearHint(); return still({ text, rect: () => innerWidth === W ? lit : pushRect(mv), hand: () => mv.map(cellMid), until: () => movesLeft < m }); };
        await new Promise(r => setTimeout(r, 500)); if (!(await coachRest(c0))) return;
        if (four) {
          tutDone("l2"); met().s_row = 1;
          if (!(await push(four, L("네 개를 한 줄로 맞춰 보세요. 탐사선이 생겨요.")))) return;
          if (!(await coachRest(c0))) return;
          let at = null; for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) { const t = grid[r][c]; if (t && (t.special === "row" || t.special === "column")) at = { r, c }; }
          if (!at) for (let n = 0; n < 200 && !at; n++) { const r = 2 + Math.floor(Math.random() * 4), c = 2 + Math.floor(Math.random() * 4), t = inBoard(r, c) && grid[r][c]; if (t && t.kind === "gem" && !t.locked && !t.special) { t.special = "row"; at = { r, c }; } }   // a chain set the new one off at once: here is another
          if (at && !(await push([at], L("탐사선을 눌러 보세요. 한 줄을 날아가며 부숴요.")))) return;
        }
        if (one) {
          tutDone("l1");
          if (!four) { const mv = findPossibleMove(); if (mv && mv.length === 2 && !(await push(mv, L("손가락 방향으로 밀어 같은 천체 세 개를 맞춰 보세요.")))) return; }
          if (!(await still({ text: cfg.trip ? L("여기가 목표예요. 맞춘 만큼 연료가 차고, 다 모으면 로켓이 출발해요.") : L("여기가 목표예요. 다 모으면 판을 깨요."), rect: () => elRect("goal-board") }))) return;
          if (!(await still({ text: L("남은 이동이에요. 0이 되기 전에 목표를 모으세요."), rect: () => elRect("moves-box") }))) return;
        }
        if (three) { tutDone("l3"); await still({ text: L("막힐 때 쓰는 도구예요. 망치는 고른 한 칸을 바로 부숴요."), rect: () => { const r = document.querySelector("#game-screen .tool-row"); return r && r.getBoundingClientRect(); } }); }
        if (re && save.tut.re) { save.tut = { off: 1 }; persistSave(); }
      })();
    }
    // the home screen, once, after the first level
    const homeDue = () => coachOn() && !tut().home && (!tut().off || tut().re) && (save.level > 1 || !!tut().re);
    async function coachHome() {
      if (!homeDue()) return; tutDone("home");
      const alive = () => $("lobby-screen").classList.contains("active") && !document.querySelector(".modal.show, .story-ov.show, .launch-ov.show");
      await new Promise(r => setTimeout(r, 450));
      for (const [id, text] of [["launch-btn", L("다음 판은 여기서 시작해요.")], ["open-map", L("우주 지도예요. 판을 깨며 갈 수 있는 곳이 늘어나요.")], ["open-history", L("로켓과 탐사선의 실제 역사를 볼 수 있어요.")]]) {
        const how = await coachStep({ text, rect: () => elRect(id), alive }); if (how === "skip") { save.tut = { off: 1 }; persistSave(); return; } if (how === "gone") return;
      }
    }
    // our own ship, once it can fly (act 3): where to choose the next place, and in the workshop the engine, the modules and the breakthrough
    const shipDue = (k) => coachOn() && save.voy.act >= 3 && !ALL_OPEN && !met()[k];
    async function coachShipHome() {
      if (!shipDue("o_fly")) return;
      const alive = () => $("lobby-screen").classList.contains("active") && !document.querySelector(".modal.show, .story-ov.show, .launch-ov.show, .travel.show");
      await new Promise(r => setTimeout(r, 450)); if (!alive() || coachNow) return; met().o_fly = 1; persistSave();
      for (const [id, text] of [["open-map", L("이제 우리 우주선으로 직접 날아가요. 다음에 갈 곳은 지도에서 볼 수 있어요.")], ["open-shop", L("더 먼 곳은 우주선을 업그레이드해야 갈 수 있어요. 정비소에서 해요.")]])
        if (await coachStep({ text, rect: () => elRect(id), alive }) !== "next") return;
    }
    // the first time something only happened along the way: its line on the result opens the scene
    async function coachNews() {
      if (!coachOn() || ALL_OPEN || met().o_news) return;
      const q = () => document.querySelector("#result-modal.show .rc-news"), alive = () => !!q() && !document.querySelector(".launch-ov.show");
      const L0 = save.level; for (let ok = 0; ok < 5;) { await new Promise(r => setTimeout(r, 300)); if (save.level !== L0 || $("lobby-screen").classList.contains("active")) return; ok = alive() && !coachNow && !document.querySelector(".story-ov.show") ? ok + 1 : 0; }   // the cards before the result may stay as long as they like
      met().o_news = 1; persistSave();
      q().scrollIntoView({ block: "center" }); await coachStep({ text: L("그사이 일어난 일은 한 줄로 알려 드려요. 누르면 그 장면을 볼 수 있어요."), rect: () => { const e = q(); return e && e.getBoundingClientRect(); }, alive, over: 1 });
    }
    async function coachShipShop() {
      if (!shipDue("o_ship")) return;
      const alive = () => $("shop-modal").classList.contains("show") && shopTab === "ship" && !upgrading;
      await new Promise(r => setTimeout(r, 500)); if (!alive() || coachNow) return; met().o_ship = 1; persistSave();
      const at = (q) => () => { const e = document.querySelector(q); return e ? e.getBoundingClientRect() : null; };
      for (const [q, text] of [["#shop-list .eng-row", L("탐사 포인트로 엔진을 강화하면 더 먼 구간이 열려요.")], ["#shop-list .mod-row", L("모듈은 모두 10개예요. 하나 달 때마다 탐사에 도움이 돼요.")], ["#shop-list .sh-name", L("10개를 다 달면 돌파! 완전히 새로운 다음 우주선으로 바뀌어요.")]]) {
        const e = document.querySelector(q); if (!e) continue; e.scrollIntoView({ block: "center" }); if (await coachStep({ text, rect: at(q), alive, over: 1 }) !== "next") return;
      }
    }
    function coachAgain() { save.tut = { re: 1 }; save.met = {}; persistSave(); closeModal("settings-modal"); if ($("lobby-screen").classList.contains("active")) coachHome().then(() => toast(L("퍼즐 안내는 다음 판에서 나와요."))); else toast(L("퍼즐 안내는 다음 판에서 나와요.")); }
