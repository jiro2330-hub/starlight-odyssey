    // =====================================================
    // 12c. HEARTS · ANTIMATTER · NAVIGATION CHIPS
    // =====================================================
    // hearts: one is staked when a level starts and given back when it is cleared, so only a failed or abandoned level costs one.
    // They refill one at a time, also while the game is closed. The first levels are free.
    const HEART_REGEN = 25 * 60 * 1000, FREE_LV = 15;
    const heartMax = () => save.perks && save.perks.captain ? 8 : 5;
    const regenMs = () => (save.perks && save.perks.captain ? HEART_REGEN / 2 : HEART_REGEN) * (1 - 0.08 * modLv("fuel"));
    if (!save.hearts || typeof save.hearts !== "object") save.hearts = { n: heartMax(), t: 0 };
    // short news that comes up while the home opens (season, week): gathered into one toast so none hides another
    const lateNotes = [];
    function noteLater(m) { lateNotes.push(m); if (lateNotes.length === 1) setTimeout(() => toast(lateNotes.splice(0).join(" · ")), 1300); }
    save.am = Number(save.am) || 0; save.chips = Number(save.chips) || 0;
    // CELESTIAL MERGE and BLOCK FIT run on one shared store of moves: levels fill it, every slide or placed piece uses one up.
    // A board stopped halfway (out of moves, or simply left) is kept in save.subRun, one for each stage.
    const MERGE_START = 40, MERGE_CARRY = 300;
    if (!Number.isFinite(save.subMoves)) save.subMoves = MERGE_START;
    if (!save.subRun || typeof save.subRun !== "object") save.subRun = {};
    for (const k of ["merge", "blocks"]) if (!save.subRun[k] || typeof save.subRun[k] !== "object") save.subRun[k] = {};
    if (!save.subLast || typeof save.subLast !== "object") save.subLast = {};
    function heartsTick() {
      const H = save.hearts, max = heartMax(), now = Date.now();
      if (H.n >= max) { H.t = 0; return; }
      if (!H.t) H.t = now;
      const k = Math.floor((now - H.t) / regenMs());
      if (k > 0) { H.n = Math.min(max, H.n + k); H.t = H.n >= max ? 0 : H.t + k * regenMs(); persistSave(); }
    }
    // unlimited hearts (from the voyage pass) run until save.hearts.inf
    const heartInfMs = () => Math.max(0, (save.hearts.inf || 0) - Date.now());
    const heartFree = () => save.level <= FREE_LV || heartInfMs() > 0;
    function heartLeftMs() { heartsTick(); const H = save.hearts; return H.n >= heartMax() ? 0 : Math.max(0, regenMs() - (Date.now() - H.t)); }
    const mmss = (ms) => { const s = Math.ceil(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
    let heartStaked = false, contCount = 0;
    function heartsStake() {
      if (heartFree()) { heartStaked = false; return true; }
      heartsTick();
      const H = save.hearts; if (H.n <= 0) return false;
      if (H.n >= heartMax()) H.t = Date.now();
      H.n--; heartStaked = true; persistSave(); return true;
    }
    function heartsRefund() { if (!heartStaked) return; heartStaked = false; save.hearts.n = Math.min(heartMax(), save.hearts.n + 1); if (save.hearts.n >= heartMax()) save.hearts.t = 0; persistSave(); }
    // stuck on one level: after STUCK_AFTER failures in a row on the same level, every further try starts with STUCK_MOVES more moves.
    // Clearing any level ends it. Another place has another board: no help there, and failing there starts a new count. Both numbers are changed here and nowhere else.
    const STUCK_AFTER = 5, STUCK_MOVES = 2;
    let stuckCounted = false;   // one try counts once, also when moves were bought and ran out again
    const stuckKey = () => save.level + "@" + save.loc;
    const stuckN = () => save.stuck && save.stuck.k === stuckKey() ? Number(save.stuck.n) || 0 : 0;
    const stuckMoves = () => stuckN() >= STUCK_AFTER ? STUCK_MOVES : 0;
    function stuckFail() { if (stuckCounted) return; stuckCounted = true; save.stuck = { k: stuckKey(), n: stuckN() + 1 }; }
    function stuckClear() { delete save.stuck; }
    function syncHearts() {
      const el = $("hearts-pill"); if (!el) return;
      heartsTick();
      const H = save.hearts, inf = heartInfMs(), top = $("hearts-top");
      if (top) top.classList.toggle("inf", inf > 0 || save.level <= FREE_LV);
      if (inf > 0) { const m = Math.ceil(inf / 60000); el.textContent = "∞ " + (m >= 60 ? `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}` : L`${m}분`); return; }
      if (save.level <= FREE_LV) { el.textContent = L`∞ 처음 ${FREE_LV}판`; return; }
      el.textContent = `${H.n}` + (H.n < heartMax() ? ` · ${mmss(heartLeftMs())}` : "");
    }
    setInterval(() => { if ($("lobby-screen") && $("lobby-screen").classList.contains("active")) syncHearts(); }, 1000);
    // antimatter: earned by clearing levels (more on hard ones), spent on continues, hearts and more
    const contCost = () => 800 * Math.pow(2, contCount);
    function levelRewards(stars, hard) {
      const am = hard ? 100 : 20 + stars * 5 + Math.floor(Math.random() * 6);
      const slides = Math.round((20 + (stars === 3 ? 5 : 0) + (hard ? 10 : 0)) * (save.perks && save.perks.captain ? 1.2 : 1));
      save.am += am; save.subMoves += slides;
      return { am, slides };
    }
    const HEART_PRICE = 300;
    // ---- what antimatter buys, and the store (real money; payment is connected at release) ----
    const TEST_BUILD = false;
    const TEST_ANY = TEST_BUILD || ALL_OPEN;
    // opens the whole game in the trial save: every place, ship, photo, card and chapter, with supplies to spare
    function openEverything() {
      const v = save.voy;
      Object.assign(v, { act: 3, hi: VOY_H_TOTAL, part: SHIP_PARTS.length, ch: SPINE.length - 1, done: 99 });
      for (const e of VOY_HIST) if (e.kind === "L") v.launched[e.p.key] = 1;
      v.sig = DESTS.map(d => d.id); Object.assign(v.seen, { intro: 1, act2: 1, shipdone: 1, bh_gaiabh1: 1, bh_a0620: 1, bh_sgrA: 1, bh_m87: 1 });
      save.visited = [...new Set([...save.visited, ...DESTS.map(d => d.id)])];
      save.ship.engine = Math.max(...DESTS.map(d => d.zi)); save.ship.tank = 3;
      save.fleet.owned = [1, 2, 3, 4, 5]; for (let t = 1; t <= 5; t++) save.fleet.mods[t] = [...FULL_MODS];
      save.skinsOwned = [...new Set([...save.skinsOwned, ...SKINS.map(s => s.key)])];
      for (const d of DESTS) { save.foundN[d.id] = d.cards.length; save.completed[d.id] = 1; }
      for (const sd of SET_DEFS) save.sets[sd.id] = setStages(sd).length;
      save.album = save.album || {}; for (const p of ALBUM) save.album[p.id] = 1;
      save.phen = save.phen || {}; for (const p of PHENOMENA) if (!save.phen[p.id]) save.phen[p.id] = 1;
      save.signal = SIGNAL_N;
      for (const k in save.tools) save.tools[k] = Math.max(save.tools[k], 50); for (const k in save.boosters) save.boosters[k] = Math.max(save.boosters[k], 50);
      for (const k of ["am", "tp", "wallet"]) save[k] = Math.max(Number(save[k]) || 0, 50000);
      save.subMoves = Math.max(save.subMoves, 500); save.hearts.inf = Date.now() + 864e5;
      { const P = passState(); P.pts = Math.max(P.pts, passNeed(PASS_TIERS)); P.bought = true; }
      persistSave();
    }
    const tpMul = () => (save.perks && save.perks.accel) || (save.boostUntil || 0) > Date.now() ? 2 : 1;
    function scannerPulse() {
      const d = curDest(), f = foundCount(d), n = Math.min(3, d.cards.length - f);
      if (n <= 0) return 0;
      save.foundN[d.id] = f + n; for (const c of d.cards.slice(f, f + n)) save.newCards[d.id + ":" + c[0]] = 1;
      return n;
    }
    const AM_ITEMS = [
      { id: "heart1", icon: "heart", name: L("하트 1개"), desc: L("바로 하트 1개를 채워요."), cost: 300, ok: () => save.hearts.n < heartMax(), give: () => { save.hearts.n++; if (save.hearts.n >= heartMax()) save.hearts.t = 0; } },
      { id: "heartfull", icon: "heart", name: L("하트 가득 채우기"), desc: L("하트를 최대까지 채워요."), cost: 1200, ok: () => save.hearts.n < heartMax(), give: () => { save.hearts.n = heartMax(); save.hearts.t = 0; } },
      { id: "b_laser", icon: "laser", name: L("시작 부스터 · 탐사선 2개"), desc: L("레벨을 탐사선 2개와 함께 시작해요."), cost: 200, give: () => { save.boosters.laser = (save.boosters.laser || 0) + 1; } },
      { id: "b_moves", icon: "plus", name: L("시작 부스터 · 이동 +3"), desc: L("레벨을 이동 3회 더 많이 시작해요."), cost: 200, give: () => { save.boosters.plusMoves = (save.boosters.plusMoves || 0) + 1; } },
      { id: "b_hole", icon: "hole", name: L("시작 부스터 · 초신성"), desc: L("레벨을 초신성 블록과 함께 시작해요."), cost: 500, give: () => { save.boosters.blackhole = (save.boosters.blackhole || 0) + 1; } },
      { id: "pulse", icon: "compass", name: L("스캐너 펄스"), desc: L("지금 있는 천체의 이름 붙은 천체 3개를 바로 찾아요."), cost: 400, ok: () => foundCount(curDest()) < curDest().cards.length, give: () => { const n = scannerPulse(); toast(L`${curDest().name}에서 ${n}개를 새로 찾았어요`); } },
      { id: "tp", icon: "compass", name: L("탐사 포인트 교환"), desc: L("반물질 1,000을 탐사 포인트 200으로 바꿔 엔진 강화를 앞당겨요."), cost: 1000, give: () => { save.tp += 200; save.lifetimeTp += 200; } },
      { id: "boost24", icon: "engine", name: L("항해 가속 24시간"), desc: L("24시간 동안 탐사 포인트를 2배로 받아요. 사면 이어서 늘어나요."), cost: 1500, ok: () => !(save.perks && save.perks.accel), give: () => { save.boostUntil = Math.max(Date.now(), save.boostUntil || 0) + 24 * 3600 * 1000; } }
    ];
    const STORE = [
      { id: "captain", name: L("선장 면허"), price: 5900, once: 1, lines: [L("광고 없이 보상을 바로 받아요"), L("하트 최대 8개, 다시 차는 속도 2배"), L("반물질 3,000 + 매일 보급 때 100"), L("서브 퍼즐 이동 20% 더"), L("선장 전용 도장과 칭호 '선장'")] },
      { id: "accel", name: L("항해 가속"), price: 3900, once: 1, lines: [L("탐사 포인트를 영원히 2배로 받아요"), L("엔진이 빨리 올라가 다음 목적지에 빨리 닿아요")] },
      { id: "bundle", name: L("선장 면허 + 항해 가속"), price: 7900, once: 1, lines: [L("두 상품을 함께, 따로 살 때보다 1,900원 싸게")] },
      { id: "first", name: L("첫 구매 특가"), price: 2500, once: 1, lines: [L("반물질 3,000 + 반물질 결정 도장")] },
      { id: "am1", name: L("반물질 작은 병"), price: 1200, lines: [L("반물질 1,000")] },
      { id: "am2", name: L("반물질 중간 통"), price: 5900, lines: [L("반물질 5,500 (10% 더)")] },
      { id: "am3", name: L("반물질 큰 통"), price: 12000, lines: [L("반물질 12,000 (20% 더)")] }
    ];
    const storeOwned = (id) => !!(save.bought && save.bought[id]) || (id === "captain" || id === "accel") && !!(save.bought && save.bought.bundle) || id === "bundle" && !!(save.bought && save.bought.captain && save.bought.accel);
    function grantStore(id) {
      save.bought = save.bought || {}; save.perks = save.perks || {};
      const cap = () => { save.perks.captain = 1; save.am += 3000; if (!save.skinsOwned.includes("captain")) save.skinsOwned.push("captain"); heartsTick(); save.hearts.n = Math.max(save.hearts.n, heartMax()); };
      if (id === "captain") cap();
      else if (id === "accel") save.perks.accel = 1;
      else if (id === "bundle") { if (!save.perks.captain) cap(); save.perks.accel = 1; }
      else if (id === "first") { save.am += 3000; if (!save.skinsOwned.includes("antimatter")) save.skinsOwned.push("antimatter"); }
      else if (id === "am1") save.am += 1000;
      else if (id === "am2") save.am += 5500;
      else if (id === "am3") save.am += 12000;
      save.bought[id] = (save.bought[id] || 0) + 1; persistSave();
    }
    function buyStore(id) {
      if (!TEST_ANY) { toast(L("결제는 출시할 때 연결돼요. 지금은 살 수 없어요.")); return; }
      grantStore(id); sfx.coin(); toast(L("구매했어요 (테스트용: 실제 결제 없음)"));
    }
