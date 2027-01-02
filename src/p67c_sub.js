    // =====================================================
    // 12c. SUB PUZZLES — two a week in a three-week rotation, twelve stages each; moves collected in the main puzzle pay for everything
    //      every stage is rated with 1–3 stars; cleared stages can be replayed for free to earn more stars
    // =====================================================
    const SUB_DEFS = {
      merge: { name: L("천체 키우기"), desc: L("같은 천체끼리 밀어 합쳐 먼지를 별로 키워요.") },
      capture: { name: L("반물질 포획"), desc: L("자기장 관을 돌려 반물질이 덫까지 흘러가게 이어요.") },
      blocks: { name: L("블록 맞추기"), desc: L("도형 조각을 끌어다 놓아 줄을 채워 지워요.") },
      cons: { name: L("별자리 잇기"), desc: L("흩어진 별을 실제 별자리 모양대로 이어요.") },
      lander: { name: L("착륙선 조종"), desc: L("엔진을 끊어 뿜으며 달·화성·타이탄의 착륙장에 살짝 내려앉아요.") },
      belt: { name: L("소행성대 돌파"), desc: L("소행성을 부수고, 날아오는 파편을 피하며 연료와 미사일을 챙겨요.") },
      sling: { name: L("중력 새총"), desc: L("움직이는 행성의 중력을 빌려 탐사선을 목표까지 날려요.") }
    };
    // a three-week rotation. Joining constellations is not in it: it lives in the night sky now.
    const SUB_WEEKS = [["lander", "sling"], ["merge", "capture"], ["blocks", "belt"]];
    const SUB_STAGES = 12, SUB_CARRY = 300;
    // the games know difficulties 1–30; the twelve stages climb through them, slowly at first, and the last one is the hardest
    const SUB_D = [0, 1, 3, 6, 8, 11, 14, 17, 20, 23, 25, 28, 30], subD = (n) => SUB_D[Math.max(1, Math.min(SUB_STAGES, n))];
    // each stage is named after a constellation the Sun passes through in a year, in the old order
    const SUB_SIGNS = ["con-Ari", "con-Tau", "con-Gem", "con-Cnc", "con-Leo", "con-Vir", "con-Lib", "con-Sco", "con-Sgr", "con-Cap", "con-Aqr", "con-Psc"];
    const subSign = (n) => DEST_MAP[SUB_SIGNS[n - 1]];
    // TRIAL: while the puzzles are being tried out, all six and all their stages are open, free and without gifts.
    // The trial is over (2026-12-25): two puzzles a week. Only the test page (?debug, unless ?subweek is there too) still opens all of them.
    const SUB_TRIAL = /[?&]debug\b/.test(location.search) && !/[?&]subweek/.test(location.search), SUB_OPEN = TEST_ANY || SUB_TRIAL;
    // design B: each puzzle has its own colour
    const SUB_COL = { merge: "#F2B45A", capture: "#A98BFF", blocks: "#7FD4D8", cons: "#F2EAD6", lander: "#FFC46B", belt: "#FF9A7E", sling: "#8CC8FF" };
    // weeks start on Monday 00:00 local time; the rotation starts with the week of 2026-12-14
    function subWeekId() { const now = new Date(), mon = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7)); return Math.round((mon - new Date(2026, 11, 14)) / (7 * 86400000)); }
    // this week's two puzzles; the test build opens all of them at once
    const subWeekPair = () => { const w = subWeekId(), n = SUB_WEEKS.length; return SUB_WEEKS[(((w - 2) % n) + n) % n]; };
    const subPair = () => SUB_OPEN ? Object.keys(SUB_DEFS).filter(k => k !== "cons") : subWeekPair();
    function subState() {
      const wk = subWeekId(); let moveBack = 0;
      if (!save.sub || (save.sub.week !== wk && save.sub.week !== wk + 1)) {   // one week ahead: the clock went back a little (time zone); keep it
        if (save.sub) {
          // leftover chips carry over, up to 300 (said on the sheet); a stage that was paid for but never cleared is paid back in full on top
          const back = Object.entries(save.sub.paid || {}).reduce((a, [k, n]) => a + (n > 0 && !(OPENED.includes(k) && save.sub.pv) ? (save.sub.v === 12 ? subCost(n) : 2 * n - 1) : 0), 0);
          const mv = save.sub.pv && save.sub.paid ? OPENED.reduce((a, k) => a + (save.sub.paid[k] > 0 ? captureCost(save.sub.paid[k]) : 0), 0) : 0;
          moveBack = mv + back;
          save.chips = Math.min(save.chips, SUB_CARRY);
          
        }
        // the puzzles that run on moves can cost more play than a week holds: an unfinished climb goes on when it comes round again
        const o = save.sub, done = {}, stars = {};
        if (o && o.v === 12) for (const k of ["merge", "blocks", ...OPENED]) if (o.done[k] > 0 && o.done[k] < SUB_STAGES) { done[k] = o.done[k]; if (o.stars && o.stars[k]) stars[k] = o.stars[k]; }
        if (o) {   // moves carry over, up to 300; what was paid for a stage never cleared comes back on top
          const cut = save.subMoves > MERGE_CARRY; save.subMoves = Math.min(save.subMoves, MERGE_CARRY) + moveBack;
          const msg = [moveBack ? L`못 깬 단계에 낸 이동 ${moveBack}번을 돌려받았어요` : "", cut ? L`남은 이동은 ${MERGE_CARRY}번까지만 이어졌어요` : ""].filter(Boolean).join(" · "); if (msg) noteLater(msg);
        }
        save.sub = { week: wk, v: 12, pv: 1, done, paid: {}, stars }; persistSave();
      }
      if (!save.sub.stars) save.sub.stars = {};
      // these stages used to be opened with chips: a stage paid for and not cleared is paid back once
      if (!save.sub.pv) { save.sub.pv = 1; if (save.sub.v === 12 && save.sub.paid) for (const k of OPENED) if (save.sub.paid[k] > 0) { save.chips += subCost(save.sub.paid[k]); delete save.sub.paid[k]; } persistSave(); }
      // a week begun with thirty stages: what was cleared counts for the new stage of the same difficulty, a paid stage is paid back
      if (save.sub.v !== 12) {
        const o = save.sub; let back = 0;
        for (const k in o.paid || {}) if (o.paid[k] > 0) back += 2 * o.paid[k] - 1;
        for (const k in o.done) { let m = 0; while (m < SUB_STAGES && SUB_D[m + 1] <= o.done[k]) m++; o.done[k] = m; }
        for (const k in o.stars) { const t = {}; for (let m = 1; m <= SUB_STAGES; m++) if (o.stars[k][SUB_D[m]]) t[m] = o.stars[k][SUB_D[m]]; o.stars[k] = t; }
        o.paid = {}; o.v = 12; save.chips += back; persistSave();
        
      }
      // joining constellations has left the sub-puzzles: a stage paid for and not cleared is paid back
      if (save.sub.paid && save.sub.paid.cons) { const back = subCost(save.sub.paid.cons); delete save.sub.paid.cons; save.chips += back; persistSave(); }
      // nav chips are gone: moves do their work now, and the chips somebody still has become moves, one for one
      if (save.chips > 0) { const c = save.chips; save.subMoves += c; save.chips = 0; persistSave(); noteLater(L`항법 칩 ${c.toLocaleString()}개를 서브 퍼즐 이동 ${c.toLocaleString()}번으로 바꿨어요`); }
      return save.sub;
    }
    const subTp = (n) => n <= 4 ? 15 : n <= 8 ? 20 : 25;   // exploration points for a stage's first clear each week
    const subFree = (id) => id === "merge" || id === "blocks";                  // no chips: it is paid for with moves
    const OPENED = ["capture", "lander", "sling", "belt"], captureCost = (n) => 10 * n;   // these: moves handed over once to open a stage (10, 20, 30 …)
    const subCost = (n) => 2 * subD(n) - 1;                 // the chips a stage of this difficulty has always cost
    const SUB_GIFTS = [null, [20, "energy", 30], [20, "heart", 1], [25, "energy", 30], [100, "laser"], [40, "plusMoves"], [45, "plusMoves"], [50, "laser"], [200, "blackhole"], [70, "plusMoves"], [75, "laser"], [80, "plusMoves"], [400, "energy", 300]];
    function subReward(n) {
      const [am, k, v] = SUB_GIFTS[n];
      const t = k === "energy" ? L`별빛 에너지 ${v}` : k === "heart" ? L("하트 1개") : k === "laser" ? L("탐사선 부스터") : k === "blackhole" ? L("초신성 부스터") : L("이동 +3 부스터");
      return { am, ...(k === "energy" ? { energy: v } : k === "heart" ? { heart: 1 } : { boost: k }), txt: L`반물질 ${am} · ${t}` };
    }
    function giveSubReward(n) {
      const r = subReward(n);
      save.am += r.am || 0; save.wallet += r.energy || 0; save.tp += subTp(n); save.lifetimeTp += subTp(n);
      if (r.heart) save.hearts.n = Math.min(heartMax(), save.hearts.n + 1);
      if (r.boost) save.boosters[r.boost] = (save.boosters[r.boost] || 0) + 1;
      persistSave(); return r;
    }
    const SUB_STAR_AM = 5;   // antimatter for each new star earned on a stage

    // held sideways: the game waits behind a note until it is upright again. A keyboard on the screen can make a phone's window wide too,
    // so a touch device is asked how it is really held
    let isSide = false; const sideways = () => isSide;
    function checkSide() {
      const o = (screen.orientation && screen.orientation.type) || (typeof window.orientation === "number" ? (Math.abs(window.orientation) === 90 ? "landscape" : "portrait") : ""), touch = matchMedia("(pointer: coarse)").matches;
      isSide = !/[?&]debug/.test(location.search) && innerWidth > innerHeight && (!touch || !o || o.startsWith("landscape")); $("turn-back").classList.toggle("show", isSide);
      if (isSide && SG && SG.game && SG.game.pclear) SG.game.pclear();
    }
    for (const e of ["resize", "orientationchange"]) window.addEventListener(e, () => { checkSide(); setTimeout(checkSide, 300); }); setTimeout(checkSide, 0);
    document.addEventListener("pointerup", () => { try { const l = screen.orientation && screen.orientation.lock && screen.orientation.lock("portrait"); if (l && l.catch) l.catch(() => 0); } catch (_) {} }, { once: true });   // Android full screen
    // ---- the sub-puzzle screen: the week's puzzles, each a path of 12 stages ----
    let subTab = null;
    function openSub(tab) {
      const st = subState(), pair = subPair();
      subTab = tab || subTab && pair.includes(subTab) && subTab || pair[0];
      openModal("sub-modal");
      if (TEST_ANY && subFree(subTab) && save.subMoves < 100) save.subMoves = 500;   // the test build never runs dry for long
      const slides = subFree(subTab), runOf = (n) => slides && save.subRun[subTab][n];
      $("sub-chip-pic").replaceChildren(rewardPic("plusMoves", 26));
      $("sub-chips").textContent = L`이동 ${save.subMoves.toLocaleString()}번`;
      const tabs = $("sub-tabs"); tabs.replaceChildren(); tabs.classList.toggle("wrap", pair.length > 2);
      for (const id of pair) { const b = document.createElement("button"); b.type = "button"; b.textContent = SUB_DEFS[id].name; b.className = id === subTab ? "active" : ""; b.addEventListener("click", () => { sfx.click(); openSub(id); }); tabs.appendChild(b); }
      const def = SUB_DEFS[subTab], done = st.done[subTab] || 0, next = done + 1, stars = st.stars[subTab] || {};
      $("sub-desc").textContent = def.desc;
      // stages as a row of cards: the one to play sits in the middle, its neighbours peek in by half
      const path = $("sub-path"); path.replaceChildren();
      const cards = [];
      for (let n = 1; n <= SUB_STAGES; n++) {
        const open = SUB_OPEN || n <= next, sN = stars[n] || 0;
        const el = document.createElement("button"); el.type = "button";
        el.className = "sc-card" + (n <= done ? " done" : n === next ? " cur" : "") + (n % 4 === 0 ? " big" : "") + (open ? "" : " shut");
        el.innerHTML = `<span class="sc-tag"></span><canvas class="sc-ic" aria-hidden="true"></canvas><b class="sc-n tnum"></b><small class="sc-sign"></small><span class="sc-stars"></span><small class="sc-gift"></small>`;
        el.querySelector(".sc-tag").textContent = runOf(n) && open ? L("하는 중") : n <= done ? L("완료") : n === next ? L("이번 단계") : open ? L("열림") : L("잠김"); if (!open) el.querySelector(".sc-tag").insertAdjacentHTML("afterbegin", ICONS.lock);
        el.querySelector(".sc-n").textContent = L`${n}단계`; el.querySelector(".sc-sign").textContent = subSign(n).name;
        el.querySelector(".sc-stars").innerHTML = [0, 1, 2].map(i => `<svg viewBox="0 0 64 64" class="${i < sN ? "on" : ""}"><path d="M32 5l7.8 16.6 18.2 2.2-13.4 12.4 3.5 18L32 45.3 15.9 54.2l3.5-18L6 23.8l18.2-2.2z" stroke-linejoin="round"/></svg>`).join("");
        el.querySelector(".sc-gift").textContent = n % 4 === 0 ? L`큰 선물 · ${subReward(n).txt}` : L`선물 · ${subReward(n).txt}`;
        el.addEventListener("click", () => { const i = n - 1; if (i !== sel) { sfx.click(); go2(i, true); } else $("sub-go").click(); });
        path.appendChild(el); cards.push(el);
      }
      cards.forEach((c, i) => paintSubSign(c.querySelector("canvas"), i + 1, i < done ? "#FFCB57" : "#86B6FF"));
      const dots = $("sub-dots"); dots.replaceChildren(...cards.map((c, i) => { const e = document.createElement("i"); if (i < done) e.className = "on"; return e; }));
      const info = $("sub-next"), go = $("sub-go");
      let sel = Math.min(next, SUB_STAGES) - 1;
      if (runOf(save.subLast[subTab]) && (SUB_OPEN || save.subLast[subTab] <= next)) sel = save.subLast[subTab] - 1;   // back to the board that was left
      const center = (i) => cards[i].offsetLeft - (path.clientWidth - cards[i].offsetWidth) / 2;
      const go2 = (i, smooth) => { sel = i; path.scrollTo({ left: center(i), behavior: smooth ? "smooth" : "auto" }); paintSel(); };
      const scaleCards = () => {
        const mid = path.scrollLeft + path.clientWidth / 2;
        let best = 0, bd = 1e9;
        cards.forEach((c, i) => { const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid), k = Math.min(1, d / (c.offsetWidth + 12)); c.style.transform = `scale(${(1 - 0.1 * k).toFixed(3)})`; if (d < bd) { bd = d; best = i; } });
        if (best !== sel) { sel = best; paintSel(); }
      };
      path.onscroll = () => { if (!path._raf) path._raf = requestAnimationFrame(() => { path._raf = 0; scaleCards(); }); };
      function paintSel() {
        const m = sel + 1, paid = st.paid[subTab] === m;
        cards.forEach((c, i) => { c.classList.toggle("sel", i === sel); dots.children[i].classList.toggle("at", i === sel); });
        go.onclick = null; go.disabled = false;
        if (slides && (SUB_OPEN || m <= next)) {   // any stage within reach: the only price is moves
          const run = runOf(m), none = save.subMoves <= 0;
          info.textContent = none ? L("이동 횟수를 다 썼어요. 메인 퍼즐을 깨면 한 판에 20번씩 늘어요.") : run ? L`멈춘 판이 있어요 · 지금까지 ${run.moves}번 움직였어요` : (subTab === "blocks" ? blockGoalText(BLOCK_STAGES[m - 1]) + "\n" : "") + L("이동 횟수는 모든 단계가 함께 써요. 메인 퍼즐을 깨면 한 판에 20번씩 늘어요.");
          $("sub-go-t").textContent = none ? L("메인 퍼즐 하러 가기") : run ? L`${m}단계 이어서 하기` : m <= done ? L`${m}단계 다시 하기` : L`${m}단계 시작`;
          go.onclick = () => { sfx.click(); closeModal("sub-modal"); if (!none) startSubGame(subTab, m, SUB_OPEN ? { test: 1 } : m <= done ? { replay: 1 } : {}); };
          return;
        }
        if (SUB_OPEN) {
          info.textContent = TEST_BUILD ? L("테스트용: 아무 단계나 골라 바로 해 볼 수 있어요.") : "";
          if (!TEST_BUILD) info.textContent = L`원래는 이동 ${captureCost(m)}번을 내고 열어요. 시험 기간이라 지금은 그냥 할 수 있어요.`;
          $("sub-go-t").textContent = L`${m}단계 시작`;
          go.onclick = () => { sfx.click(); closeModal("sub-modal"); startSubGame(subTab, m, { test: 1 }); };
        } else if (m <= done) {
          info.textContent = L`깬 단계예요 · 다시 해서 별을 채울 수 있어요`;
          $("sub-go-t").textContent = L`${m}단계 다시 하기`;
          go.onclick = () => { sfx.click(); closeModal("sub-modal"); startSubGame(subTab, m, { replay: 1 }); };
        } else if (m === next) {
          const need = captureCost(m), short = need - save.subMoves;
          info.textContent = paid ? L("이미 연 단계예요. 깰 때까지 몇 번이든 할 수 있어요.") : short > 0 ? L`이동 ${need}번을 내면 열려요 · ${short}번 더 모으면 돼요` : subTab === "capture" ? L`이동 ${need}번을 내면 열려요 · 관은 마음껏 돌려도 돼요` : L`이동 ${need}번을 내면 열려요 · 깰 때까지 몇 번이든 다시 해요`;
          $("sub-go-t").textContent = paid ? L`${m}단계 이어서 하기` : short > 0 ? L("메인 퍼즐 하러 가기") : L`${m}단계 열기 · 이동 ${need}`;
          go.onclick = () => { sfx.click(); if (!paid && short > 0) { closeModal("sub-modal"); return; } if (!paid) { save.subMoves -= need; st.paid[subTab] = m; persistSave(); } closeModal("sub-modal"); startSubGame(subTab, m, {}); };
        } else {
          info.textContent = L("앞 단계를 먼저 깨면 열려요.");
          go.disabled = true; $("sub-go-t").textContent = L`${next}단계부터 깨요`;
        }
      }
      paintSel();
      const fit = () => { const W = path.clientWidth; path.style.setProperty("--sp-cw", Math.round(W * 0.5) + "px"); path.style.setProperty("--sp-pad", Math.round(W * 0.25) + "px"); };
      fit(); cards.forEach((c, i) => paintSubSign(c.querySelector("canvas"), i + 1, i < done ? "#FFCB57" : "#86B6FF"));
      requestAnimationFrame(() => { fit(); path.scrollLeft = center(sel); scaleCards(); });
    }
    // a stage card shows the figure of its constellation, drawn from the real star positions
    function paintSubSign(cv, n, col) {
      const px = Math.round((cv.clientWidth || 96) * Math.min(3, devicePixelRatio || 1)); if (cv.width !== px) cv.width = cv.height = px;
      const x = cv.getContext("2d"), d = subSign(n), R = Math.PI / 180, all = d.lines.flat(); x.clearRect(0, 0, px, px);
      const m = all.reduce((t, p) => [t[0] + Math.cos(p[0] * R), t[1] + Math.sin(p[0] * R), t[2] + p[1]], [0, 0, 0]), ra = Math.atan2(m[1], m[0]) / R, de = m[2] / all.length;
      const pr = ([a, b]) => [-(((a - ra + 900) % 360) - 180) * Math.cos(de * R), -(b - de)], P = all.map(pr);
      const x0 = Math.min(...P.map(p => p[0])), x1 = Math.max(...P.map(p => p[0])), y0 = Math.min(...P.map(p => p[1])), y1 = Math.max(...P.map(p => p[1]));
      const k = px * 0.8 / Math.max(x1 - x0, y1 - y0, 1), at = (p) => { const q = pr(p); return [px / 2 + (q[0] - (x0 + x1) / 2) * k, px / 2 + (q[1] - (y0 + y1) / 2) * k]; };
      x.strokeStyle = col; x.lineWidth = px * 0.013; x.lineJoin = x.lineCap = "round";
      for (const l of d.lines) { x.beginPath(); l.forEach((p, i) => { const [a, b] = at(p); i ? x.lineTo(a, b) : x.moveTo(a, b); }); x.stroke(); }
      const seen = new Set(); let near = null; try { near = skyStarsNear((ra + 360) % 360, de, 40); } catch (_) {}
      for (const p of all) {
        const [a, b] = at(p), id = Math.round(a) + "," + Math.round(b); if (seen.has(id)) continue; seen.add(id);
        let mag = 3.5; if (near) for (const q of near) if (Math.abs(((q[0] - p[0] + 900) % 360) - 180) < 0.4 && Math.abs(q[1] - p[1]) < 0.3) { mag = Math.min(mag, q[2]); }
        const r = px * (0.036 - 0.005 * Math.max(0, Math.min(4, mag)));
        const g = x.createRadialGradient(a, b, 0, a, b, r * 3); g.addColorStop(0, "rgba(255,255,255,0.75)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.beginPath(); x.arc(a, b, r * 3, 0, TAU); x.fill();
        x.fillStyle = "#fff"; x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill();
      }
    }
    // a stage won with s stars: first clear pays the stage gift; new stars pay a little antimatter
    function subWon(id, n, s) {
      const st = subState(), first = n > (st.done[id] || 0), prev = (st.stars[id] || {})[n] || 0;
      if (first) { st.done[id] = n; delete st.paid[id]; }
      st.stars[id] = st.stars[id] || {}; st.stars[id][n] = Math.max(prev, s);
      const gain = Math.max(0, s - prev) * SUB_STAR_AM;
      const r = first ? giveSubReward(n) : null;
      if (gain) save.am += gain;
      persistSave(); syncWallet(); updateLobby();
      return { r, gain, first, prev };
    }

    // ---- mini-game host: a full-screen canvas with a starfield, effects, a first-time hint and a result card ----
    const SG = { hold: 0, slow: 1, tell: 0, id: null, n: 0, game: null, raf: 0, fx: [], txt: [], bg: null, opt: {}, hintT0: 0 };
    function startSubGame(id, n, opt) {
      const ov = $("sub-game"); ov.classList.add("show");
      $("sg-title").textContent = SUB_DEFS[id].name; $("sg-stage").textContent = L`${n}단계` + (opt && opt.replay ? " · " + L("다시 하기") : "");
      $("sg-msg").textContent = ""; $("sg-retry").hidden = true; $("sg-retry").textContent = L("다시 하기"); $("sg-result").hidden = true;
      SG.id = id; SG.n = n; SG.hold = SG.tell = 0; SG.slow = 1; SG.opt = opt || {}; SG.fx = []; SG.txt = []; SG.t0 = performance.now();
      ov.style.setProperty("--sgc", SUB_COL[id] || "#F2CC7A");
      try { paintSubWorld(id, subD(n)); } catch (_) {}
      SG.game = ({ merge: mergeGame, capture: captureGame, blocks: blocksGame, cons: consGame, lander: landerGame, belt: beltGame, sling: slingGame })[id](subD(n), SG.opt.sky);
      if (SG.opt.sky) { $("sg-title").textContent = SG.opt.sky.name; $("sg-stage").textContent = innerWidth < 360 ? "" : L("별 잇기"); }
      $("sg-goal").textContent = SG.game.goal;
      save.subTut = save.subTut || {};
      SG.hint = !save.subTut[id] && SG.game.hint ? SG.game.hint : null; SG.hintT0 = performance.now();
      syncSubHud();
      cancelAnimationFrame(SG.raf);
      const cv = $("sg-canvas");
      const loop = (now) => {
        const s = !sideways() && sizeCanvas(cv);
        if (s && SG.game) {
          const { ctx, w, h } = s; ctx.clearRect(0, 0, w, h); subHold();
          subBg(ctx, w, h, now);
          SG.game.draw(ctx, w, h, now);
          subFx(ctx, now);
          if (SG.hint) subHint(ctx, w, h, now);
          if (SG.hold === 2) subLine(ctx, L("화면을 누르면 이어서 해요"), w / 2, h * 0.58, w - 20);
        }
        SG.raf = requestAnimationFrame(loop);
      };
      SG.raf = requestAnimationFrame(loop);
      subLesson();
    }
    // time stands still while something is being explained; a piloting game that was already under way goes on at the next touch
    function subHold() {
      if (SG.tell || $("how-modal").classList.contains("show")) { if (!SG.hold && SG.game.pclear) SG.game.pclear(); SG.hold = 1; }
      else if (SG.hold === 1) SG.hold = SG.game.pdown && SG.game.started && !SG.game.over ? 2 : 0;
    }
    // the world beside the big number: a different one for each puzzle (the lander shows the one it lands on)
    const SUB_WORLD = { merge: "earth", capture: "neptune", blocks: "jupiter", cons: "moon", belt: "ceres", sling: "saturn" };
    function paintSubWorld(id, n) {
      const cv = $("sg-emblem"), s = sizeCanvas(cv); if (!s) return; const { ctx, w, h } = s; ctx.clearRect(0, 0, w, h);
      const k = id === "lander" ? (n <= 10 ? "moon" : n <= 20 ? "mars" : "saturn") : SUB_WORLD[id] || "moon", R = w / 2 - 2;
      ctx.save(); ctx.translate(w / 2, h / 2); if (!(k === "saturn" ? pic(ctx, "p_saturn", R * 0.82) : pic(ctx, "p_" + k, R, 1.02))) drawCelestial(ctx, 0, 0, R * (k === "saturn" ? 0.5 : 0.94), DEST_MAP[k], 0); ctx.restore();
    }
    pcThen.push(() => { if (SG.game) paintSubWorld(SG.id, subD(SG.n)); });
    function syncSubHud() {
      const g = SG.game; if (!g) return;
      $("sg-hud").textContent = g.hud ? g.hud() : "";
      if (g.goalNow && !g.over) $("sg-goal").textContent = g.goalNow();
      const m = g.meter ? g.meter() : null, mb = $("sg-meter");
      mb.hidden = !m; $("sg-hud").hidden = !!m;
      if (m) { $("sgm-big").textContent = m.big; $("sgm-unit").textContent = m.unit; $("sgm-side").textContent = m.side || ""; { const f = Math.max(0, Math.min(1, m.frac)) * 100, A = $("sg-arc"), q = A.getPointAtLength(A.getTotalLength() * f / 100); A.style.strokeDashoffset = 100 - f; $("sg-ship").style.transform = `translate(${q.x}px, ${q.y}px)`; } mb.classList.toggle("low", !!m.low); }
      const rl = g.rules ? g.rules() : null, rb = $("sg-rules");
      rb.hidden = !rl;
      if (rl) {
        const now = g.over ? 0 : Math.max(1, Math.min(3, g.starsNow ? g.starsNow() : g.stars ? g.stars() : 3)), key = rl.join("|") + now;
        if (rb.dataset.k !== key) { rb.dataset.k = key; rb.replaceChildren(...rl.map((t, i) => { const d = document.createElement("div"); d.className = "sgr-rule" + (3 - i === now ? " on" : ""); const s = document.createElement("b"); s.textContent = "★".repeat(3 - i) + "☆".repeat(i); const p = document.createElement("span"); p.textContent = t; d.append(s, p); return d; })); }
      }
      const a = $("sg-act"), act = g.action ? g.action() : null;
      a.hidden = !act; if (act) { a.textContent = act.label; a.disabled = !act.on; }
    }
    // leaving: back to the stage list, or on with the journey after a constellation
    function subLeave() { const id = SG.id, cb = SG.opt.onEnd; endSubGame(); if (cb) cb(); else openSub(id); }
    function endSubGame() { cancelAnimationFrame(SG.raf); SG.game = null; $("sub-game").classList.remove("show"); }
    function subFinish(won) {
      const g = SG.game; if (!g || g.over) return; g.over = true;
      try { const rb = $("sg-rules"); rb.dataset.k = ""; [...rb.children].forEach((d, i) => d.classList.toggle("on", won && 3 - i === Math.max(1, Math.min(3, g.stars ? g.stars() : 3)))); } catch (_) {}
      if (won) {
        const s = Math.max(1, Math.min(3, g.stars ? g.stars() : 3));
        const res = SG.opt.test ? { r: subReward(SG.n), gain: 0, first: true, test: 1 } : subWon(SG.id, SG.n, s);
        sfx.win(); haptic(60, 3);
        setTimeout(() => { if (SG.game === g) subResult(s, res); }, 650);
      } else { $("sg-msg").textContent = (g.failMsg || L("더 움직일 수 없어요.")) + " " + (g.failNote != null ? g.failNote : SG.opt.replay || SG.opt.test ? "" : L("이동은 이미 냈으니 다시 해도 돼요.")); $("sg-retry").hidden = false; sfx.invalid(); }
    }
    function subResult(s, res) {
      const box = $("sg-result"); box.hidden = false;
      const stars = box.querySelector(".sgr-stars"); stars.replaceChildren();
      for (let i = 0; i < 3; i++) { const e = document.createElement("i"); e.textContent = "★"; e.className = i < s ? "on" : ""; e.style.animationDelay = (0.15 + i * 0.22) + "s"; stars.appendChild(e); if (i < s) setTimeout(() => sfx.star(i), 150 + i * 220); }
      box.querySelector(".sgr-title").textContent = s === 3 ? L("완벽해요!") : s === 2 ? L("잘했어요!") : L("성공!");
      const g = SG.game, lines = [];
      if (g && g.doneNote) lines.push(g.doneNote);
      if (res.test) lines.push(L`시험 기간이라 선물은 받지 않아요 · 원래 선물: ${res.r.txt}` + L` · 탐사 포인트 +${subTp(SG.n)}`);
      else { if (res.first && res.r) lines.push(L`선물: ${res.r.txt}`, L`탐사 포인트 +${subTp(SG.n)}`); if (res.gain) lines.push(L`새로 얻은 별 · 반물질 +${res.gain}`); else if (!res.first) lines.push(res.prev >= s ? L("이전 기록과 같거나 낮아요.") : ""); }
      if (s < 3 && g && g.starTip) lines.push(g.starTip);
      box.querySelector(".sgr-rew").textContent = lines.filter(Boolean).join("\n");
      const st = subState(), nextN = SG.n + 1, nb = $("sgr-next");
      const canNext = nextN <= SUB_STAGES && (SUB_OPEN || nextN <= (st.done[SG.id] || 0) + 1);
      nb.hidden = !canNext;
      nb.textContent = SUB_OPEN || subFree(SG.id) || nextN <= (st.done[SG.id] || 0) ? L`${nextN}단계` : L`${nextN}단계 · 이동 ${captureCost(nextN)}`;
    }
    // background: slow twinkling stars
    function subBg(ctx, w, h, now) {
      if (!SG.bg || SG.bg.w !== w || SG.bg.h !== h) { SG.bg = { w, h, s: Array.from({ length: 90 }, () => [Math.random() * w, Math.random() * h, 0.4 + Math.random() * 1.1, Math.random() * 6]) }; }
      for (const [x, y, r, p] of SG.bg.s) { ctx.fillStyle = `rgba(226,234,255,${0.15 + 0.25 * (0.5 + 0.5 * Math.sin(now / 900 + p))})`; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
    }
    // effects: sparks and floating words
    function subBurst(x, y, col, n = 14, sp = 120) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = sp * (0.3 + Math.random()); SG.fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t0: performance.now(), life: 450 + Math.random() * 350, col, r: 1.5 + Math.random() * 2 }); } }
    function subFloat(x, y, text, col = "#F2F4F8") { SG.txt.push({ x, y, text, col, t0: performance.now() }); }
    function subFx(ctx, now) {
      SG.fx = SG.fx.filter(p => now - p.t0 < p.life);
      for (const p of SG.fx) { const k = (now - p.t0) / 1000, a = 1 - (now - p.t0) / p.life; ctx.fillStyle = p.col; ctx.globalAlpha = Math.max(0, a); ctx.beginPath(); ctx.arc(p.x + p.vx * k, p.y + p.vy * k + 40 * k * k, p.r, 0, TAU); ctx.fill(); }
      ctx.globalAlpha = 1;
      SG.txt = SG.txt.filter(t => now - t.t0 < 1100);
      for (const t of SG.txt) { const k = (now - t.t0) / 1100; ctx.globalAlpha = 1 - k; ctx.fillStyle = t.col; ctx.font = "800 20px Pretendard Variable, sans-serif"; ctx.textAlign = "center"; ctx.fillText(t.text, t.x, t.y - k * 36); }
      ctx.globalAlpha = 1;
    }
    // first-time hint: a hand that shows the gesture until the first touch
    function subHint(ctx, w, h, now) {
      const H = SG.hint(w, h); if (!H) return;
      const k = ((now - SG.hintT0) % 1800) / 1800, e = k < 0.15 ? 0 : k > 0.75 ? 1 : (k - 0.15) / 0.6, s = e * e * (3 - 2 * e);
      const x = H.x0 + (H.x1 - H.x0) * s, y = H.y0 + (H.y1 - H.y0) * s, press = k > 0.1 && k < 0.8;
      ctx.save(); ctx.globalAlpha = 0.92;
      if (press) { ctx.strokeStyle = "rgba(134,182,255,0.9)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 16 + 4 * Math.sin(now / 120), 0, TAU); ctx.stroke(); }
      ctx.translate(x - 17.5, y - 5); ctx.scale(0.82, 0.82);
      ctx.fillStyle = "#fff"; ctx.strokeStyle = "#0B0D12"; ctx.lineWidth = 2.5; ctx.lineJoin = "round"; ctx.fill(SUB_HAND); ctx.stroke(SUB_HAND);
      ctx.restore();
      if (H.text) subLine(ctx, H.text, w / 2, (H.ty != null ? H.ty : h - 40) + 19, w - 20);
    }
    // the same hand and the same bare white line as the first-steps guide (p7a_coach.js)
    const SUB_HAND = new Path2D("M17 30V9.5a4.5 4.5 0 0 1 9 0V24l1-.1a4 4 0 0 1 4.6 2.6 4 4 0 0 1 5.2 2.3 4 4 0 0 1 5.7 3.6V40c0 8-5.400 14-13.500 14-6 0-9.700-2.600-12.700-7.400L9 36.500c-1.400-2.300-.6-5 1.500-6.200 2.100-1.100 4.300-.5 5.700 1.500z");
    function subLine(ctx, text, x, y, maxW) {
      ctx.save(); ctx.textAlign = "center"; let px = 16; do ctx.font = `800 ${px}px Pretendard Variable, sans-serif`; while (ctx.measureText(text).width > maxW && --px > 11);
      ctx.lineJoin = "round"; ctx.lineWidth = 5; ctx.strokeStyle = "rgba(0,0,0,0.85)"; ctx.strokeText(text, x, y); ctx.fillStyle = "#F2F4F8"; ctx.fillText(text, x, y); ctx.restore();
    }
    function subTouched() { if (SG.hint) { SG.hint = null; save.subTut = save.subTut || {}; save.subTut[SG.id] = 1; persistSave(); } }
    // small pictures of real bodies (drawn once with the game's own body painter)
    const SPR = {};
    function bodySprite(key, px, paint) {
      const id = key + ":" + px; if (SPR[id]) return SPR[id];
      const c = document.createElement("canvas"); c.width = c.height = px; const x = c.getContext("2d");
      if (paint) paint(x, px / 2, px / 2, px * 0.36);
      else { const d = DEST_MAP[key]; if (d) try { drawCelestial(x, px / 2, px / 2, px * 0.36, d, 0); } catch (e) {} }
      return (SPR[id] = c);
    }
    function wrapText(ctx, text, x, y, maxW, lh, maxLines) {
      const words = String(text).split(/(\s+)/); let line = "", n = 0;
      for (const wd of words) { const t = line + wd; if (ctx.measureText(t).width > maxW && line.trim()) { ctx.fillText(line.trim(), x, y + n * lh); n++; line = wd.trimStart(); if (n >= maxLines) return; } else line = t; }
      if (line.trim() && n < maxLines) ctx.fillText(line.trim(), x, y + n * lh);
    }
    const ease3 = (k) => { k = Math.max(0, Math.min(1, k)); return 1 - Math.pow(1 - k, 3); };
    const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

    // =====================================================
    // 1) CELESTIAL MERGE — slide the board; two equal bodies merge into the next size up
    // =====================================================
    const MERGE_TIERS = [
      [L("먼지"), "#8A8478", null], [L("자갈"), "#A89A80", null], [L("운석"), "#B48A64", null], [L("소행성"), "#9C8E7A", "itokawa"], [L("왜소행성"), "#C9B8A0", "ceres"], [L("위성"), "#BFC4CC", "moon"],
      [L("행성"), "#5FA8E8", "earth"], [L("거대 행성"), "#E0B070", "jupiter"], [L("갈색 왜성"), "#A05A3A", null], [L("별"), "#FFE6A0", "sirius"], [L("거성"), "#F08A50", "betelgeuse"], [L("초신성"), "#FFFFFF", null]];
    // the small ones and the ones with no real counterpart are painted here
    function mergePaint(v) {
      return (x, cx, cy, r) => {
        const col = MERGE_TIERS[v - 1][1];
        if (v <= 3) {
          // dust: a soft cloud of grains / pebble / meteoroid with a hot edge
          const rng = mulberry32(v * 97);
          if (v === 1) { for (let i = 0; i < 26; i++) { const a = rng() * TAU, d = rng() * r * 0.8; x.fillStyle = `rgba(200,190,170,${0.35 + rng() * 0.4})`; x.beginPath(); x.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, r * (0.05 + rng() * 0.07), 0, TAU); x.fill(); } return; }
          const n = 9, pts = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, rr = r * (v === 2 ? 0.55 : 0.75) * (0.8 + rng() * 0.3); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.85]); }
          const g = x.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r); g.addColorStop(0, "#E8DCC8"); g.addColorStop(0.5, col); g.addColorStop(1, "#3A3028");
          if (v === 3) { x.fillStyle = "rgba(255,150,60,0.35)"; x.beginPath(); x.arc(cx + r * 0.15, cy + r * 0.1, r * 0.95, 0, TAU); x.fill(); }
          x.fillStyle = g; x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.fill();
          for (let i = 0; i < 4; i++) { x.fillStyle = "rgba(0,0,0,0.25)"; x.beginPath(); x.arc(cx + (rng() - 0.5) * r * 0.7, cy + (rng() - 0.5) * r * 0.6, r * (0.06 + rng() * 0.08), 0, TAU); x.fill(); }
          return;
        }
        if (v === 9) {   // brown dwarf: dim, banded, a faint red glow
          const gl = x.createRadialGradient(cx, cy, r * 0.8, cx, cy, r * 1.35); gl.addColorStop(0, "rgba(180,60,40,0.4)"); gl.addColorStop(1, "rgba(180,60,40,0)"); x.fillStyle = gl; x.beginPath(); x.arc(cx, cy, r * 1.35, 0, TAU); x.fill();
          x.save(); x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.clip();
          for (let i = -6; i <= 6; i++) { x.fillStyle = i % 2 ? "#7A3424" : "#9C4A30"; x.fillRect(cx - r, cy + i * r * 0.16, r * 2, r * 0.17); }
          const sh = x.createRadialGradient(cx - r * 0.35, cy - r * 0.35, r * 0.1, cx, cy, r); sh.addColorStop(0, "rgba(255,200,160,0.35)"); sh.addColorStop(1, "rgba(0,0,0,0.55)"); x.fillStyle = sh; x.fillRect(cx - r, cy - r, r * 2, r * 2); x.restore();
          return;
        }
        if (v === 12) {   // supernova: a white flash with a ragged shell
          const g = x.createRadialGradient(cx, cy, 0, cx, cy, r * 1.3); g.addColorStop(0, "#FFFFFF"); g.addColorStop(0.25, "#FFF1CC"); g.addColorStop(0.55, "rgba(255,140,90,0.75)"); g.addColorStop(1, "rgba(120,80,255,0)");
          x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r * 1.3, 0, TAU); x.fill();
          x.strokeStyle = "rgba(255,255,255,0.8)"; x.lineWidth = r * 0.04; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; x.beginPath(); x.moveTo(cx + Math.cos(a) * r * 0.3, cy + Math.sin(a) * r * 0.3); x.lineTo(cx + Math.cos(a) * r * 1.1, cy + Math.sin(a) * r * 1.1); x.stroke(); }
          return;
        }
      };
    }
    const MERGE_PIC = [["dust", 1.1], ["pebble", 0.8], ["rock2", 1], ["rock", 1.15], ["p_ceres", 1], ["p_moon", 1], ["p_earth", 1], ["p_jupiter", 1], ["bdwarf", 1.45], ["bstar", 1.35], ["rgiant", 1.2], ["nova", 1.25]];
    pcThen.push(() => { for (const k in SPR) delete SPR[k]; });
    function mergeSprite(v, px) {
      if (pcReady) { const [k, z] = MERGE_PIC[v - 1]; return bodySprite("pc" + v, px, (x, cx, cy, r) => { x.translate(cx, cy); pic(x, k, r * z, k[0] === "p" && k[1] === "_" ? 1.02 : 1.35); }); }
      const t = MERGE_TIERS[v - 1]; return t[2] && DEST_MAP[t[2]] ? bodySprite(t[2], px) : bodySprite("merge" + v, px, mergePaint(v)); }
    function mergeGame(n) {
      const N = n >= 13 ? 5 : 4, target = Math.min(9, 4 + Math.floor((n - 1) / 5));   // stage 1: asteroid … stage 26+: brown dwarf
      const stage = SG.n, run = save.subRun.merge[stage];
      const holes = new Set(run ? run.holes : []); const nh = n >= 13 ? 1 : 0;
      while (holes.size < nh) { const r = 1 + Math.floor(Math.random() * (N - 2)), c = 1 + Math.floor(Math.random() * (N - 2)); if (![...holes].some(k => { const [a, b2] = k.split(",").map(Number); return Math.abs(a - r) + Math.abs(b2 - c) < 2; })) holes.add(r + "," + c); }
      const isHole = (r, c) => holes.has(r + "," + c);
      let tiles = [], uid = 0, best = 1, moves = 0, undoLeft = 1, usedUndo = false, prev = null, anim = 0;
      const cellAt = (r, c) => tiles.find(t => t.r === r && t.c === c && !t.gone);
      const spawn = () => { const e = []; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (!isHole(r, c) && !cellAt(r, c)) e.push([r, c]); if (!e.length) return; const [r, c] = e[Math.floor(Math.random() * e.length)]; tiles.push({ id: ++uid, v: Math.random() < 0.9 ? 1 : 2, r, c, fr: r, fc: c, born: performance.now() }); };
      if (run) { best = run.best; moves = run.moves; undoLeft = run.undo; usedUndo = !undoLeft; tiles = run.t.map(([v, r, c]) => ({ id: ++uid, v, r, c, fr: r, fc: c, born: 0 })); }
      else { spawn(); spawn(); }
      const keep = () => { save.subLast.merge = stage; save.subRun.merge[stage] = { t: tiles.filter(t => !t.gone).map(t => [t.v, t.r, t.c]), holes: [...holes], best, moves, undo: undoLeft }; persistSave(); };
      // the board has settled after a slide: won, stuck, out of moves, or on with it — and always on record
      const settle = () => {
        const mine = SG.game === g;
        if (best >= target || !canMove()) {
          if (!mine) { keep(); return; }   // left in that very moment: it is decided on coming back
          delete save.subRun.merge[stage]; persistSave(); subFinish(best >= target); return;
        }
        keep(); if (mine) dry();
      };
      const dry = () => {   // the store is empty: the board waits
        if (save.subMoves > 0 || g.over) return;
        $("sg-msg").textContent = L("이동 횟수를 다 썼어요. 이 판은 그대로 저장했어요."); $("sg-retry").textContent = L("메인 퍼즐 하러 가기"); $("sg-retry").hidden = false;
        g.retry = () => { endSubGame(); updateLobby(); };
      };
      const snap = () => ({ tiles: tiles.filter(t => !t.gone).map(t => ({ ...t, fr: t.r, fc: t.c })), best, moves });
      const slide = (dr, dc) => {
        const before = snap();
        let moved = false; const now = performance.now();
        tiles = tiles.filter(t => !t.gone); tiles.forEach(t => { t.fr = t.r; t.fc = t.c; t.merged = false; });
        const order = [...Array(N).keys()]; if (dr > 0 || dc > 0) order.reverse();
        for (const i of order) for (const j of order) {
          const r = dr ? i : j, c = dr ? j : i, t = cellAt(r, c); if (!t) continue;
          let rr = r, cc = c;
          while (true) {
            const nr = rr + dr, nc = cc + dc; if (nr < 0 || nr >= N || nc < 0 || nc >= N || isHole(nr, nc)) break;
            const o = cellAt(nr, nc);
            if (!o) { rr = nr; cc = nc; continue; }
            if (o.v === t.v && !o.merged && o.v < MERGE_TIERS.length) { t.gone = true; t.r = nr; t.c = nc; o.v++; o.merged = true; o.pop = now + 90; best = Math.max(best, o.v); moved = true; rr = null; }
            break;
          }
          if (rr !== null && (rr !== t.r || cc !== t.c)) { t.r = rr; t.c = cc; moved = true; }
        }
        if (moved) { prev = before; anim = now; }
        return moved;
      };
      const canMove = () => { for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { if (isHole(r, c)) continue; const t = cellAt(r, c); if (!t) return true; const a = cellAt(r, c + 1), b2 = cellAt(r + 1, c); if (a && a.v === t.v) return true; if (b2 && b2.v === t.v) return true; } return false; };
      let geo = null;
      const g = {
        failNote: L("움직일 곳이 없어 처음부터 해야 해요."),
        dbg: { at: () => geo, st: () => ({ N, target, best, moves, holes: [...holes], b: Array.from({ length: N }, (_, r) => Array.from({ length: N }, (_, c) => isHole(r, c) ? -1 : (cellAt(r, c) || {}).v || 0)) }) },
        goal: L`목표: ${MERGE_TIERS[target - 1][0]} 만들기` + (nh ? " · " + L("블랙홀 칸은 지나갈 수 없어요") : ""),
        hud: () => L`이동 ${moves} · 가장 큰 천체 ${MERGE_TIERS[best - 1][0]}`,
        action: () => ({ label: L`되돌리기 ${undoLeft}`, on: undoLeft > 0 && !!prev && !g.over }),
        act() { if (!prev || undoLeft <= 0 || g.over) return; tiles = prev.tiles; best = prev.best; moves = prev.moves; prev = null; undoLeft--; usedUndo = true; anim = 0; sfx.click(); keep(); syncSubHud(); },
        hint: (w, h) => geo ? { x0: w * 0.3, y0: geo.y0 + geo.S * 0.5, x1: w * 0.75, y1: geo.y0 + geo.S * 0.5, text: L("밀어서 같은 천체를 합쳐요") } : null,
        stars: () => { const free = N * N - holes.size - tiles.filter(t => !t.gone).length, ratio = free / (N * N - holes.size); const s = ratio >= 0.5 ? 3 : ratio >= 0.25 ? 2 : 1; return usedUndo ? Math.max(1, s - 1) : s; },
        meter: () => { const all = N * N - holes.size, free = all - tiles.filter(t => !t.gone).length; const mass = tiles.reduce((a, t) => a + (t.gone ? 0 : 2 ** (t.v - 1)), 0); return { big: save.subMoves, unit: L("번 더 움직일 수 있어요"), side: L`이 판 ${moves}번 · 빈칸 ${free}/${all}`, frac: best >= target ? 1 : Math.min(0.97, mass / 2 ** (target - 1)), low: save.subMoves <= 5 }; },
        rules: () => [L("되돌리기 없이 절반 비우기"), L("4분의 1 이상 비우기"), L("목표 천체 만들기")],
        starTip: L("별 3개: 되돌리기 없이, 판의 절반 이상을 비운 채로 목표 천체를 만들어요."),
        move(dr, dc) {
          if (g.over) return; subTouched();
          if (save.subMoves <= 0) { dry(); sfx.invalid(); return; }
          if (slide(dr, dc)) {
            moves++; save.subMoves--; sfx.click(); haptic(8, 1);
            setTimeout(() => { if (g.over) return; spawn(); if (SG.game !== g) { settle(); return; } syncSubHud();
              for (const t of tiles) if (t.pop && !t.gone && t.pop > performance.now() - 200 && geo) { const p = geo.at(t.r, t.c); subBurst(p[0], p[1], MERGE_TIERS[t.v - 1][1], 10, 90); if (t.v >= 5) subFloat(p[0], p[1] - geo.cs * 0.3, MERGE_TIERS[t.v - 1][0]); }
              settle();
            }, 120);
          }
        },
        draw(ctx, w, h, now) {
          const S = Math.min(w - 24, h - 30), cs = S / N, x0 = (w - S) / 2, y0 = (h - S) / 2;
          geo = { S, cs, x0, y0, at: (r, c) => [x0 + c * cs + cs / 2, y0 + r * cs + cs / 2] };
          // board: a dark observatory plate with soft cells
          ctx.fillStyle = "rgba(6,10,22,0.9)"; ctx.beginPath(); ctx.roundRect(x0 - 8, y0 - 8, S + 16, S + 16, 18); ctx.fill();
          for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
            const [x, y] = geo.at(r, c);
            if (isHole(r, c)) {
              if (pcReady) { ctx.save(); ctx.translate(x, y); pic(ctx, "hole", cs * 0.44 * (1 + 0.02 * Math.sin(now / 500))); ctx.restore(); continue; }
              const gg = ctx.createRadialGradient(x, y, 1, x, y, cs * 0.48); gg.addColorStop(0, "#000"); gg.addColorStop(0.45, "#05030c"); gg.addColorStop(0.62, "rgba(255,170,90,0.75)"); gg.addColorStop(0.75, "rgba(140,80,255,0.25)"); gg.addColorStop(1, "rgba(0,0,0,0)");
              ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(x, y, cs * 0.48, 0, TAU); ctx.fill();
              ctx.save(); ctx.translate(x, y); ctx.rotate(now / 1400); ctx.strokeStyle = "rgba(255,200,140,0.35)"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(0, 0, cs * 0.42, cs * 0.12, 0, 0, TAU); ctx.stroke(); ctx.restore();
              continue;
            }
            ctx.fillStyle = "rgba(128,160,232,0.1)"; ctx.beginPath(); ctx.roundRect(x - cs * 0.46, y - cs * 0.46, cs * 0.92, cs * 0.92, 12); ctx.fill();
          }
          const k = anim ? ease3((now - anim) / 120) : 1;
          const px = Math.round(cs * 1.1 * Math.min(2, devicePixelRatio || 1));
          for (const t of tiles) {
            if (t.gone && k >= 1) continue;
            const r = t.fr + (t.r - t.fr) * k, c = t.fc + (t.c - t.fc) * k, x = x0 + c * cs + cs / 2, y = y0 + r * cs + cs / 2;
            const v = t.gone ? t.v : t.v, born = ease3((now - (t.born || 0)) / 200), pop = t.pop && now > t.pop ? 1 + 0.22 * Math.sin(Math.min(1, (now - t.pop) / 220) * Math.PI) : 1;
            const sz = cs * (0.5 + Math.min(v, 10) * 0.035) * born * pop, spr = mergeSprite(v, px);
            if (v >= 10) { const gl = ctx.createRadialGradient(x, y, sz * 0.2, x, y, sz * 0.95); gl.addColorStop(0, "rgba(255,230,160,0.35)"); gl.addColorStop(1, "rgba(255,230,160,0)"); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x, y, sz * 0.95, 0, TAU); ctx.fill(); }
            ctx.drawImage(spr, x - sz * 0.62, y - sz * 0.66 - cs * 0.04, sz * 1.24, sz * 1.24);
            if (!t.gone) { ctx.fillStyle = "rgba(10,16,34,0.65)"; ctx.font = `700 ${Math.round(cs * 0.13)}px Pretendard Variable, sans-serif`; ctx.textAlign = "center"; const nm = MERGE_TIERS[v - 1][0], tw = ctx.measureText(nm).width + 10; ctx.beginPath(); ctx.roundRect(x - tw / 2, y + cs * 0.27, tw, cs * 0.17, 6); ctx.fill(); ctx.fillStyle = v === target ? "#FFE6A0" : "#F2EAD6"; ctx.fillText(nm, x, y + cs * 0.4); }
          }
          // goal badge: the body to make
          const gs = Math.min(46, cs * 0.6), gx = x0 + S - gs * 0.5, gy = y0 - 14 - gs * 0.5;
          if (gy - gs / 2 > 0) { ctx.drawImage(mergeSprite(target, px), gx - gs / 2, gy - gs / 2, gs, gs); ctx.fillStyle = "#FFE6A0"; ctx.font = "700 12px Pretendard Variable, sans-serif"; ctx.textAlign = "right"; ctx.fillText(L("목표"), gx - gs / 2 - 4, gy + 4); }
        }
      };
      if (run) setTimeout(() => { if (SG.game === g) settle(); }, 60);   // a board that was already decided, or still has no moves
      else setTimeout(() => { if (SG.game === g) dry(); }, 60);
      return g;
    }

    // =====================================================
    // 2) ANTIMATTER CAPTURE — rotate magnetic conduits until each source reaches its trap
    // =====================================================
    function captureGame(n) {
      // only the conduits that matter are on the board, and every one of them must carry the flow:
      // small boards first, then larger ones with side branches that must close off too
      const N = Math.min(8, 4 + Math.floor((n - 1) / 6)), rot = (m) => ((m << 1) | (m >> 3)) & 15;   // bits: 1 N, 2 E, 4 S, 8 W
      const key = (r, c) => r + "," + c, inb = (r, c) => r >= 0 && r < N && c >= 0 && c < N;
      // route length grows with the stage, but the board stays roughly half empty
      const minLen = Math.min(Math.round(N * N * 0.4), N + 1 + Math.floor(n / 3)), maxLen = minLen + Math.ceil(N / 2);
      let path = null;
      for (let tries = 0; tries < 200 && !path; tries++) {
        const sr = Math.floor(Math.random() * N), tr = Math.floor(Math.random() * N), seen = new Set([key(sr, 0)]), p = [[sr, 0]]; let steps = 0;
        const dfs = () => {
          if (++steps > 4000) return false;
          const [r, c] = p[p.length - 1];
          if (p.length > maxLen && tries <= 150) return false;
          if (c === N - 1 && r === tr) return (p.length >= minLen && p.length <= maxLen) || tries > 150;
          for (const [dr, dc] of shuffle([[0, 1], [1, 0], [-1, 0], [0, -1]])) { const nr = r + dr, nc = c + dc; if (!inb(nr, nc) || seen.has(key(nr, nc))) continue; seen.add(key(nr, nc)); p.push([nr, nc]); if (dfs()) return true; p.pop(); seen.delete(key(nr, nc)); }
          return false;
        };
        if (dfs()) path = p;
      }
      if (!path) { path = []; for (let c = 0; c < N; c++) path.push([Math.floor(N / 2), c]); }
      const sr = path[0][0], tr = path[path.length - 1][0];
      const routes = [{ sr, tr, path }];
      const want = Array.from({ length: N }, () => Array(N).fill(0)), lock = Array.from({ length: N }, () => Array(N).fill(false));
      const dirBit = (a, b2) => b2[0] < a[0] ? 1 : b2[1] > a[1] ? 2 : b2[0] > a[0] ? 4 : 8, opp = { 1: 4, 2: 8, 4: 1, 8: 2 };
      path.forEach((cell, i) => {
        const prev = i ? path[i - 1] : [cell[0], cell[1] - 1], next = i < path.length - 1 ? path[i + 1] : [cell[0], cell[1] + 1];
        want[cell[0]][cell[1]] = dirBit(cell, prev) | dirBit(cell, next);
      });
      // side branches (from stage 4): short dead-end spurs off the route; each spur's tip is a cap that must point back in
      const branches = n < 4 ? 0 : Math.min(2 + Math.floor(N / 2), 1 + Math.floor((n - 4) / 4));
      for (let k = 0, guard = 0; k < branches && guard < 80; guard++) {
        const pipes = []; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (want[r][c] && [1, 2, 4, 8].filter(b => want[r][c] & b).length < 3) pipes.push([r, c]);
        let [r, c] = pipes[Math.floor(Math.random() * pipes.length)], len = 1 + Math.floor(Math.random() * Math.min(3, 1 + n / 8)), grown = 0;
        while (len-- > 0) {
          const opts = [[0, 1, 2], [1, 0, 4], [0, -1, 8], [-1, 0, 1]].filter(([dr, dc]) => inb(r + dr, c + dc) && !want[r + dr][c + dc]);
          if (!opts.length) break;
          const [dr, dc, bit] = opts[Math.floor(Math.random() * opts.length)];
          want[r][c] |= bit; r += dr; c += dc; want[r][c] |= opp[bit]; grown++;
        }
        if (grown) k++;
        let filled = 0; for (let r2 = 0; r2 < N; r2++) for (let c2 = 0; c2 < N; c2++) if (want[r2][c2]) filled++;
        if (filled >= N * N * 0.58) break;
      }
      const T = want.map(row => row.slice());
      const cells = []; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (want[r][c]) cells.push([r, c]);
      // bigger boards get a few conduits bolted in the right direction to start the reasoning from
      if (N >= 6) shuffle(cells.filter(([r, c]) => [5, 10].indexOf(want[r][c]) < 0)).slice(0, Math.min(3, 1 + Math.floor((n - 13) / 6))).forEach(([r, c]) => lock[r][c] = true);
      const spin = Array.from({ length: N }, () => Array(N).fill(0));
      for (const [r, c] of cells) { if (lock[r][c]) continue; const k = 1 + Math.floor(Math.random() * 3); for (let i = 0; i < k; i++) T[r][c] = rot(T[r][c]); }
      const need = (r, c) => { let m = T[r][c]; for (let k = 0; k < 4; k++) { if (m === want[r][c]) return k; m = rot(m); } return 0; };
      // the flow: from the source, along joined arms; solved = trap reached, every conduit lit, no arm left open
      let lit = new Map(), done = 0, openEnds = 0;
      const flow = () => {
        lit = new Map(); openEnds = 0; let reached = false;
        if (T[sr][0] & 8) {
          const q = [[sr, 0, 0]]; lit.set(key(sr, 0), 0);
          while (q.length) {
            const [r, c, d] = q.shift(), m = T[r][c];
            for (const [bit, dr, dc, back] of [[1, -1, 0, 4], [2, 0, 1, 8], [4, 1, 0, 1], [8, 0, -1, 2]]) {
              if (!(m & bit)) continue; const nr = r + dr, nc = c + dc;
              if (r === sr && c === 0 && bit === 8) continue;
              if (r === tr && c === N - 1 && bit === 2) { reached = true; continue; }
              if (!inb(nr, nc) || !(T[nr][nc] & back)) { openEnds++; continue; }
              if (lit.has(key(nr, nc))) continue;
              lit.set(key(nr, nc), d + 1); q.push([nr, nc, d + 1]);
            }
          }
        }
        done = lit.size;
        return reached && openEnds === 0 && lit.size === cells.length;
      };
      let par = 0; for (const [r, c] of cells) par += need(r, c);
      for (let k = 0; k < 6 && flow(); k++) { const cand = cells.filter(([r, c]) => !lock[r][c] && T[r][c] !== 15), [r, c] = cand[Math.floor(Math.random() * cand.length)]; T[r][c] = rot(T[r][c]); par = 0; for (const [a2, b2] of cells) par += need(a2, b2); }
      let solved = flow(), taps = 0, winT = 0;
      const limit = par + Math.max(6, Math.round(cells.length * 0.3), 14 - Math.floor(n / 2.5));
      let geo = null;
      const g = {
        dbg: { at: () => geo && ({ geo, N, S: geo.cs * N, sr, tr, cells, lock, want }), par: () => par, moves: () => { const out = []; for (const [r, c] of cells) { if (lock[r][c]) continue; for (let k = need(r, c); k > 0; k--) out.push([geo.x0 + c * geo.cs + geo.cs / 2, geo.y0 + r * geo.cs + geo.cs / 2]); } return out; } },
        goal: L("목표: 놓인 관을 모두 이어 반물질을 오른쪽 덫까지 보내요"),
        hud: () => L`회전 ${taps}번 · 불 켜진 관 ${done}/${cells.length}`,
        hint: (w, h) => { if (!geo) return null; const cell = path.find(([r, c]) => !lock[r][c] && need(r, c) > 0) || cells.find(([r, c]) => !lock[r][c] && need(r, c) > 0) || path[0]; const x = geo.x0 + cell[1] * geo.cs + geo.cs / 2, y = geo.y0 + cell[0] * geo.cs + geo.cs / 2; return { x0: x, y0: y + 40, x1: x, y1: y, text: L("관을 눌러 돌려요") }; },
        stars: () => taps <= par + 1 ? 3 : taps <= par + Math.ceil((limit - par) / 2) ? 2 : 1,
        meter: () => ({ big: taps, unit: L("번 돌렸어요"), side: L`최소 ${par}번 · 불 켜진 관 ${done}/${cells.length}`, frac: done / cells.length }),
        rules: () => [L`${par + 1}번 안에 돌리기`, L`${par + Math.ceil((limit - par) / 2)}번 안에 돌리기`, L("관을 모두 잇기")],
        starTip: L`놓인 관을 하나도 빼지 않고, 끝이 열린 관 없이 이어야 해요. 별 3개: 최소 횟수(${par}번)에 가깝게.`,
        tap(x, y) {
          if (g.over || !geo || winT) return;
          const c = Math.floor((x - geo.x0) / geo.cs), r = Math.floor((y - geo.y0) / geo.cs);
          if (r < 0 || r >= N || c < 0 || c >= N || !T[r][c]) return;
          subTouched();
          if (lock[r][c]) { sfx.invalid(); spin[r][c] = -performance.now(); return; }
          T[r][c] = rot(T[r][c]); spin[r][c] = performance.now(); taps++; sfx.click(); haptic(6, 1);
          const was = done; solved = flow(); syncSubHud();
          if (done > was) { sfx.coin(); }
          if (solved) { winT = performance.now(); setTimeout(() => subFinish(true), 1100); }
        },
        draw(ctx, w, h, now) {
          const S = Math.min(w - 84, h - 40), cs = S / N, x0 = (w - S) / 2, y0 = (h - S) / 2; geo = { x0, y0, cs };
          ctx.fillStyle = "rgba(6,10,22,0.9)"; ctx.beginPath(); ctx.roundRect(x0 - 8, y0 - 8, S + 16, S + 16, 16); ctx.fill();
          // the flow front races along the route once it's connected
          const flowK = winT ? (now - winT) / 900 : 1, maxD = Math.max(1, ...lit.values());
          for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
            const x = x0 + c * cs + cs / 2, y = y0 + r * cs + cs / 2, d = lit.get(r + "," + c), on = d !== undefined && (!winT || d / maxD <= flowK + 0.02), m = T[r][c];
            ctx.fillStyle = !m ? "rgba(128,160,232,0.035)" : lock[r][c] ? "rgba(128,160,232,0.24)" : "rgba(128,160,232,0.1)"; ctx.beginPath(); ctx.roundRect(x - cs * 0.47, y - cs * 0.47, cs * 0.94, cs * 0.94, 6); ctx.fill();
            if (!m) continue;
            const sp = spin[r][c], k = sp > 0 ? ease3((now - sp) / 160) : 1, a = (1 - k) * -Math.PI / 2, wob = sp < 0 && now + sp < 250 ? Math.sin((now + sp) / 25) * 0.08 : 0;
            ctx.save(); ctx.translate(x, y); ctx.rotate(a + wob);
            ctx.lineCap = "round";
            const arm = (bit, dx, dy) => { if (m & bit) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(dx * cs * 0.5, dy * cs * 0.5); ctx.stroke(); } };
            const all = () => { arm(1, 0, -1); arm(2, 1, 0); arm(4, 0, 1); arm(8, -1, 0); };
            ctx.lineWidth = cs * 0.26; ctx.strokeStyle = "#070B16"; all();
            ctx.lineWidth = cs * 0.18; ctx.strokeStyle = lock[r][c] ? "#6E7FA6" : "#55627E"; all();
            if (on) { ctx.lineWidth = cs * 0.11; ctx.strokeStyle = "rgba(200,150,255,0.95)"; ctx.shadowColor = "#B070FF"; ctx.shadowBlur = cs * 0.25; all(); ctx.shadowBlur = 0;
              ctx.setLineDash([cs * 0.08, cs * 0.14]); ctx.lineDashOffset = -now / 30; ctx.lineWidth = cs * 0.05; ctx.strokeStyle = "#FFFFFF"; all(); ctx.setLineDash([]); }
            else { ctx.lineWidth = cs * 0.055; ctx.strokeStyle = "#DCE6F8"; all(); }
            ctx.fillStyle = on ? "#F2E0FF" : "#DCE6F8"; ctx.beginPath(); ctx.arc(0, 0, cs * 0.09, 0, TAU); ctx.fill();
            ctx.restore();
            if (lock[r][c]) { const u = cs * 0.1, lx = x + cs * 0.31, ly = y - cs * 0.27; ctx.fillStyle = ctx.strokeStyle = "#FFFFFF"; ctx.beginPath(); ctx.roundRect(lx - u, ly, u * 2, u * 1.5, 2); ctx.fill(); ctx.lineWidth = Math.max(1.2, u * 0.4); ctx.beginPath(); ctx.arc(lx, ly, u * 0.62, Math.PI, 0); ctx.stroke(); }
          }
          // sources (antimatter orbs) and traps (Penning rings)
          for (const rt of routes) {
            const sy = y0 + rt.sr * cs + cs / 2, ty = y0 + rt.tr * cs + cs / 2, sx = x0 - 26, tx = x0 + S + 26;
            const og = ctx.createRadialGradient(sx, sy, 2, sx, sy, 22); og.addColorStop(0, "#FFFFFF"); og.addColorStop(0.35, "#C890FF"); og.addColorStop(1, "rgba(120,60,200,0)");
            ctx.fillStyle = og; ctx.beginPath(); ctx.arc(sx, sy, 22, 0, TAU); ctx.fill();
            for (let i = 0; i < 5; i++) { const a = now / 500 + i * TAU / 5; ctx.fillStyle = "#E8C8FF"; ctx.beginPath(); ctx.arc(sx + Math.cos(a) * 14, sy + Math.sin(a) * 6, 1.6, 0, TAU); ctx.fill(); }
            const full = solved && winT && now - winT > 700;
            if (pcReady) { if (full) { const fg = ctx.createRadialGradient(tx, ty, 2, tx, ty, 30); fg.addColorStop(0, "rgba(232,205,255,0.95)"); fg.addColorStop(1, "rgba(160,100,255,0)"); ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(tx, ty, 30, 0, TAU); ctx.fill(); } ctx.save(); ctx.translate(tx, ty); pic(ctx, "trap", 15.5 + (full ? Math.sin(now / 160) : 0)); ctx.restore(); continue; }
            ctx.strokeStyle = full ? "#E8C8FF" : "#7FD4D8"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(tx, ty, 14, 0, TAU); ctx.stroke();
            ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(tx, ty, 18, 6 + 2 * Math.sin(now / 200), 0, 0, TAU); ctx.stroke();
            if (full) { const fg = ctx.createRadialGradient(tx, ty, 1, tx, ty, 14); fg.addColorStop(0, "#FFFFFF"); fg.addColorStop(1, "rgba(200,150,255,0.2)"); ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(tx, ty, 13, 0, TAU); ctx.fill(); }
          }
        }
      };
      return g;
    }

    // =====================================================
    // 3) BLOCK FIT — drag shape pieces onto an 8×8 hull; full rows and columns clear
    // =====================================================
    // Shapes of the block puzzle, drawn as rows ("#" = a cell); every turned and mirrored form is made from the one drawing.
    // [first stage, weight at stage 1, weight from stage 20, drawing]: long and large ones turn up from the start, but rarely, and grow more common.
    const BLOCK_KINDS = [
      [1, 7, 5, "#"], [1, 14, 9, "##"], [1, 16, 11, "###"], [1, 17, 11, "#./##"], [1, 11, 9, "##/##"],
      [1, 7, 8, "####"], [1, 5, 9, "#../###"], [1, 4, 7, ".#./###"], [3, 2, 6, "##./.##"], [1, 4, 6, "###/###"],
      [1, 4, 6, "#####"], [1, 3, 5, "###/###/###"], [4, 1, 5, "#../#../###"], [6, 1, 4, "#./.#"], [10, 0, 3, "#../.#./..#"], [12, 0, 3, "#.#/###"], [14, 0, 2, ".#./###/.#."],
    ].map(([from, w0, w1, art]) => {
      const base = art.split("/").flatMap((row, r) => [...row].map((ch, c) => ch === "#" ? [r, c] : null).filter(Boolean)), forms = new Map();
      const tidy = (cells) => { const r0 = Math.min(...cells.map(q => q[0])), c0 = Math.min(...cells.map(q => q[1])); return cells.map(([r, c]) => [r - r0, c - c0]).sort((x, y) => x[0] - y[0] || x[1] - y[1]); };
      let f = base; for (let m = 0; m < 2; m++) { for (let k = 0; k < 4; k++) { f = tidy(f.map(([r, c]) => [c, -r])); forms.set(JSON.stringify(f), f); } f = f.map(([r, c]) => [r, -c]); }
      return { from, w0, w1, size: base.length, forms: [...forms.values()] };
    });
    const PIECE_COL = ["#E8C77E", "#7FD4D8", "#EE8A7A", "#A88BE8", "#9FD08A", "#F0A0C8"];
    function blockCell(ctx, x, y, s, col, a = 1) {
      ctx.globalAlpha = a;
      if (pcReady) { ctx.save(); ctx.translate(x + s / 2, y + s / 2); pic(ctx, "t" + [2, 1, 0, 3, 4, 5][Math.max(0, PIECE_COL.indexOf(col))], s / 2 - 0.8, 1); ctx.restore(); ctx.globalAlpha = 1; return; }
      const g = ctx.createLinearGradient(x, y, x + s, y + s); g.addColorStop(0, "#FFFFFF"); g.addColorStop(0.18, col); g.addColorStop(1, col);
      ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x + 1.5, y + 1.5, s - 3, s - 3, Math.max(3, s * 0.18)); ctx.fill();
      ctx.fillStyle = "rgba(0,0,0,0.18)"; ctx.beginPath(); ctx.roundRect(x + s * 0.12, y + s * 0.62, s * 0.76, s * 0.24, s * 0.1); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.35)"; ctx.beginPath(); ctx.roundRect(x + s * 0.16, y + s * 0.12, s * 0.42, s * 0.12, s * 0.06); ctx.fill();
      ctx.globalAlpha = 1;
    }
    function rockCell(ctx, x, y, s, seed) {
      if (pcReady) { ctx.save(); ctx.translate(x + s / 2, y + s / 2); ctx.rotate((seed % 5) * 0.8); pic(ctx, seed % 2 ? "rock" : "rock2", s * 0.52); ctx.restore(); return; }
      const rng = mulberry32(seed); ctx.fillStyle = "#5E5850"; ctx.beginPath(); ctx.roundRect(x + 2, y + 2, s - 4, s - 4, s * 0.3); ctx.fill();
      for (let i = 0; i < 3; i++) { ctx.fillStyle = "rgba(0,0,0,0.28)"; ctx.beginPath(); ctx.arc(x + s * (0.25 + rng() * 0.5), y + s * (0.25 + rng() * 0.5), s * (0.07 + rng() * 0.07), 0, TAU); ctx.fill(); }
      ctx.fillStyle = "rgba(255,255,255,0.12)"; ctx.beginPath(); ctx.arc(x + s * 0.35, y + s * 0.3, s * 0.18, 0, TAU); ctx.fill();
    }
    // twelve boards, no two alike: the shape of the board and what has to be done on it change from stage to stage
    //   lines: lines to clear · marks: star cells to clear a line through · rocks: asteroid pieces to clear away (hard: how many need two lines)
    //   dbl: clearing two or more lines with one piece, so many times · drop: a meteor lands on the marked cell every so many pieces
    //   par: pieces for three stars (from bot runs)
    const BLOCK_STAGES = [
      { shape: "full", lines: 4, par: 12 }, { shape: "full", marks: 5, par: 15 }, { shape: "disc", lines: 7, par: 14 }, { shape: "full", rocks: 8, par: 18 },
      { shape: "full", dbl: 2, par: 15 }, { shape: "ring", marks: 7, par: 19 }, { shape: "full", lines: 8, drop: 4, par: 20 }, { shape: "disc", rocks: 8, hard: 4, par: 24 },
      { shape: "full", marks: 9, drop: 5, par: 24 }, { shape: "moon", lines: 10, par: 20 }, { shape: "full", dbl: 4, rocks: 5, par: 31 }, { shape: "ring", marks: 9, lines: 14, drop: 4, par: 30 }];
    const BLOCK_SHAPE = {
      full: () => true, disc: (r, c) => Math.hypot(r - 3.5, c - 3.5) < 4.2,
      ring: (r, c) => Math.hypot(r - 3.5, c - 3.5) < 4.7 && !(r > 2 && r < 5 && c > 2 && c < 5),
      moon: (r, c) => Math.hypot(r - 3.5, c - 3.5) < 4.7 && Math.hypot(r - 3.5, c - 8.4) > 3.4
    };
    const blockGoalText = (q, l = q) => [q.marks ? L`별 칸 ${l.marks}개 지우기` : "", q.rocks ? L`소행성 조각 ${l.rocks}개 치우기` : "", q.dbl ? L`한 번에 두 줄 이상 지우기 ${l.dbl}번` : "", q.lines ? L`줄 ${l.lines}개 지우기` : ""].filter(Boolean).join(" · ");
    const blockNote = (q) => [q.hard ? L("초록 조각은 두 번 지워야 해요") : "", q.drop ? L`조각 ${q.drop}개마다 표시된 칸에 운석이 떨어져요` : ""].filter(Boolean).join(" · ");
    function blocksGame(n) {
      const N = 8, stage = SG.n, Q = BLOCK_STAGES[stage - 1], run = save.subRun.blocks[stage];
      const B = run ? run.b.map(r => r.slice()) : Array.from({ length: N }, () => Array(N).fill(0)), on = (r, c) => r >= 0 && r < N && c >= 0 && c < N && BLOCK_SHAPE[Q.shape](r, c);
      const rowFull = (k) => { let any = false; for (let c = 0; c < N; c++) if (on(k, c)) { any = true; if (!B[k][c]) return false; } return any; };
      const colFull = (k) => { let any = false; for (let r = 0; r < N; r++) if (on(r, k)) { any = true; if (!B[r][k]) return false; } return any; };
      const rnd = () => Math.floor(Math.random() * N), marks = new Set(run ? run.m : []);
      if (!run) {
        for (let k = 0, t = 0; k < (Q.rocks || 0) && t < 600; t++) { const r = rnd(), c = rnd(); if (!on(r, c) || B[r][c]) continue; B[r][c] = k < (Q.hard || 0) ? -2 : -1; if (rowFull(r) || colFull(c)) { B[r][c] = 0; continue; } k++; }
        for (let t = 0; marks.size < (Q.marks || 0) && t < 600; t++) { const r = rnd(), c = rnd(); if (!on(r, c) || B[r][c] || (t < 300 && [...marks].some(m => { const [a, b2] = m.split(",").map(Number); return a === r && b2 === c || Math.abs(a - r) + Math.abs(b2 - c) < 2; }))) continue; marks.add(r + "," + c); }
      }
      const rocksLeft = () => B.flat().reduce((t, v) => t + (v < 0 ? 1 : 0), 0);
      let dbls = run ? run.d : 0, drop = run ? run.dp : null;
      let lines = run ? run.l : 0, pieces = run ? run.p : 0, streak = 0, sel = -1, geo = null, flash = [], drag = null;
      const grow = Math.min(1, (n - 1) / 19), kinds = BLOCK_KINDS.filter(k => n >= k.from).map(k => ({ k, w: k.w0 + (k.w1 - k.w0) * grow })).filter(o => o.w > 0), wSum = kinds.reduce((t, o) => t + o.w, 0);
      const BIG = 5, bigMax = n < 10 ? 1 : 2;   // at most this many large pieces in the hand at once
      const pickKind = (max) => { for (let t = 0; t < 30; t++) { let x = Math.random() * wSum; for (const o of kinds) if ((x -= o.w) < 0) { if (o.k.size <= max) return o.k; break; } } return BLOCK_KINDS[1]; };
      // a new piece for the hand; "hand" = the pieces that stay
      const newPiece = (hand = []) => {
        const make = (max) => { const k = pickKind(max); return { cells: k.forms[Math.floor(Math.random() * k.forms.length)], col: 1 + Math.floor(Math.random() * PIECE_COL.length), used: false, born: performance.now() }; };
        let p = make(hand.filter(q => q && !q.used && q.cells.length >= BIG).length >= bigMax ? BIG - 1 : 9);
        // the game never ends because a large piece was drawn: if nothing in the hand can be put down, that one is drawn again as a smaller one
        if (p.cells.length >= BIG - 1 && ![...hand, p].some(q => q && !q.used && canPut(q))) p = make(BIG - 2);
        return p;
      };
      const fits = (p, r0, c0) => p.cells.every(([r, c]) => on(r0 + r, c0 + c) && !B[r0 + r][c0 + c]);
      const canPut = (p) => { for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (fits(p, r, c)) return true; return false; };
      const anyFit = () => tray.some(p => !p.used && canPut(p));
      let tray = run ? run.t.map(([cells, col]) => ({ cells, col, used: false, born: 0 })) : []; while (tray.length < 3) tray.push(newPiece(tray));
      const avg = kinds.reduce((t, o) => t + o.w * o.k.size, 0) / wSum, par3 = Q.par, par2 = Math.ceil(par3 * 1.45);
      const left = () => ({ lines: Math.max(0, (Q.lines || 0) - lines), marks: marks.size, rocks: Q.rocks ? rocksLeft() : 0, dbl: Math.max(0, (Q.dbl || 0) - dbls) });
      const won = () => { const l = left(); return !l.lines && !l.marks && !l.rocks && !l.dbl; };
      const keep = () => { save.subLast.blocks = stage; save.subRun.blocks[stage] = { b: B, m: [...marks], t: tray.map(p => [p.cells, p.col]), l: lines, p: pieces, d: dbls, dp: drop, moves: pieces }; persistSave(); };
      const aim = () => { const e = []; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (on(r, c) && !B[r][c]) e.push([r, c]); return e.length ? e[Math.floor(Math.random() * e.length)] : null; };
      if (Q.drop && !run) drop = aim();
      const dry = () => {
        if (save.subMoves > 0 || g.over) return;
        $("sg-msg").textContent = L("이동 횟수를 다 썼어요. 이 판은 그대로 저장했어요."); $("sg-retry").textContent = L("메인 퍼즐 하러 가기"); $("sg-retry").hidden = false;
        g.retry = () => { endSubGame(); updateLobby(); };
      };
      const place = (i, r, c) => {
        const p = tray[i]; if (!p || p.used || !fits(p, r, c)) { sfx.invalid(); return false; }
        if (save.subMoves <= 0) { dry(); sfx.invalid(); return false; }
        save.subMoves--;
        for (const [dr, dc] of p.cells) B[r + dr][c + dc] = p.col;
        p.used = true; sel = -1; pieces++; sfx.click(); haptic(8, 1); subTouched();
        // the meteor comes down on its marked cell, unless a piece is already there
        if (Q.drop && pieces % Q.drop === 0) {
          if (drop && !B[drop[0]][drop[1]]) { B[drop[0]][drop[1]] = -1; haptic(20, 2); if (geo) subBurst(geo.x0 + (drop[1] + 0.5) * geo.cs, geo.y0 + (drop[0] + 0.5) * geo.cs, "#FFB070", 12, 120); }
          drop = null;
        }
        const fr = [], fc = [], cells = new Set();
        for (let k = 0; k < N; k++) { if (rowFull(k)) fr.push(k); if (colFull(k)) fc.push(k); }
        for (const k of fr) for (let j = 0; j < N; j++) if (on(k, j)) cells.add(k + "," + j);
        for (const k of fc) for (let j = 0; j < N; j++) if (on(j, k)) cells.add(j + "," + k);
        const cleared = [...cells].map(q => { const [a, b2] = q.split(",").map(Number); return [a, b2, B[a][b2]]; });
        for (const [a, b2, v] of cleared) { B[a][b2] = v === -2 ? -1 : 0; marks.delete(a + "," + b2); }
        const nl = fr.length + fc.length;
        if (nl) {
          if (nl >= 2) { dbls++; save.subMoves += nl - 1; }   // several lines at once give moves back
          lines += nl; streak++; flash = [performance.now(), fr, fc];
          sfx.match(Math.min(4, nl + streak - 1));
          if (geo) { for (const [a, b2, col] of cleared) { const x = geo.x0 + b2 * geo.cs + geo.cs / 2, y = geo.y0 + a * geo.cs + geo.cs / 2; subBurst(x, y, col > 0 ? PIECE_COL[col - 1] : "#9A8E80", 3, 110); }
            const cx = geo.x0 + geo.S / 2, cy = geo.y0 + geo.S / 2;
            if (nl >= 2) subFloat(cx, cy, L`${nl}줄 한 번에! 이동 +${nl - 1}`, "#FFE6A0"); else if (streak >= 2) subFloat(cx, cy, L`연속 ${streak}`, "#7FD4D8"); }
        } else streak = 0;
        tray[i] = newPiece(tray.filter((q, j) => j !== i));
        if (Q.drop && !drop) drop = aim();
        syncSubHud();
        if (won() || !anyFit()) { delete save.subRun.blocks[stage]; persistSave(); subFinish(won()); } else { keep(); dry(); }
        return true;
      };
      const trayAt = (x, y) => { if (!geo) return -1; for (let i = 0; i < 3; i++) { const t = geo.tray[i]; if (!tray[i].used && x >= t.x && x <= t.x + t.w && y >= t.y && y <= t.y + t.h) return i; } return -1; };
      // where a dragged piece would land: its top-left cell under the lifted piece
      const dropCell = (x, y, p) => { const mr = Math.max(...p.cells.map(q => q[0])) + 1, mc = Math.max(...p.cells.map(q => q[1])) + 1; return [Math.round((y - geo.cs * (mr + 1.1) - geo.y0) / geo.cs), Math.round((x - geo.cs * mc / 2 - geo.x0) / geo.cs)]; };
      const g = {
        failNote: L("처음부터 다시 해 볼 수 있어요."),
        dbg: { at: () => geo, B, on, Q, left, marks, drop: () => drop, won, tray: () => tray, setTray: (cells) => { tray = cells.map((q, j) => ({ cells: q, col: 1 + j, used: false, born: 0 })); }, avg, fits, place, lines: () => lines, pieces: () => pieces, par3, par2, geo: () => geo },
        goal: blockGoalText(Q), goalNow: () => blockGoalText(Q, left()) + (blockNote(Q) ? "\n" + blockNote(Q) : ""), failMsg: L("더 놓을 자리가 없어요."),
        hud: () => L`쓴 조각 ${pieces}개`,
        hint: (w, h) => { if (!geo || tray[0].used) return null; const t = geo.tray[0]; return { x0: t.x + t.w / 2, y0: t.y + t.h / 2, x1: geo.x0 + geo.cs * 2, y1: geo.y0 + geo.cs * 5, text: L("조각을 판으로 끌어다 놓아요") }; },
        stars: () => pieces <= par3 ? 3 : pieces <= par2 ? 2 : 1,
        meter: () => { const l = left(); let a = 0, b2 = 0; for (const k of ["lines", "marks", "rocks", "dbl"]) if (Q[k]) { a += Math.min(1, l[k] / Q[k]); b2++; }
          return { big: save.subMoves, unit: L("번 더 놓을 수 있어요"), side: L`쓴 조각 ${pieces}개`, frac: Math.max(0, 1 - a / b2), low: save.subMoves <= 5 }; },
        rules: () => [L`조각 ${par3}개 이내`, L`조각 ${par2}개 이내`, L("목표 채우기")],
        starTip: L`별 3개: 조각 ${par3}개 이내로 목표를 채워요 (여러 줄을 한 번에 지우면 유리해요).`,
        down(x, y) { if (g.over || !geo) return; const i = trayAt(x, y); if (i >= 0) { drag = { i, x, y, moved: false }; subTouched(); } },
        drag(x, y) { if (drag) { drag.x = x; drag.y = y; drag.moved = true; } },
        up(x, y) {
          if (g.over || !geo) { drag = null; return; }
          if (drag && drag.moved && Math.hypot(x - geo.tray[drag.i].x - geo.tray[drag.i].w / 2, y - geo.tray[drag.i].y - geo.tray[drag.i].h / 2) > 20) {
            const p = tray[drag.i], [r, c] = dropCell(x, y, p); place(drag.i, r, c); drag = null; return;
          }
          // a plain tap: choose a piece, then tap where its top-left cell goes
          const i = drag ? drag.i : trayAt(x, y); drag = null;
          if (i >= 0) { sel = sel === i ? -1 : i; sfx.click(); return; }
          if (sel < 0) return;
          const c = Math.floor((x - geo.x0) / geo.cs), r = Math.floor((y - geo.y0) / geo.cs);
          if (r >= 0 && r < N && c >= 0 && c < N) place(sel, r, c);
        },
        draw(ctx, w, h, now) {
          const S = Math.min(w - 20, h * 0.66), cs = S / N, x0 = (w - S) / 2, y0 = 10;
          const ty = y0 + S + 16, tw = (w - 30) / 3;
          geo = { x0, y0, cs, S, tray: [0, 1, 2].map(i => ({ x: 15 + i * tw, y: ty, w: tw - 8, h: Math.min(h - ty - 6, tw * 0.95) })) };
          // the hull: dark plates with rivets
          if (Q.shape === "full") { ctx.fillStyle = "rgba(6,10,22,0.9)"; ctx.beginPath(); ctx.roundRect(x0 - 6, y0 - 6, S + 12, S + 12, 14); ctx.fill(); }
          if (Q.shape === "ring" && pcReady) { ctx.save(); ctx.translate(x0 + S / 2, y0 + S / 2); if (!pic(ctx, "p_jupiter", cs * 0.86, 1.02)) drawCelestial(ctx, 0, 0, cs * 0.86, DEST_MAP.jupiter, 0); ctx.restore(); }
          for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
            if (!on(r, c)) continue;
            const v = B[r][c], x = x0 + c * cs, y = y0 + r * cs;
            if (v > 0) blockCell(ctx, x, y, cs, PIECE_COL[v - 1]);
            else if (v < 0) { if (pcReady && PC[v === -2 ? "rk3" : "rk1"]) { ctx.save(); ctx.translate(x + cs / 2, y + cs / 2); pic(ctx, v === -2 ? "rk3" : "rk1", cs * 0.5, 1); ctx.restore(); } else rockCell(ctx, x, y, cs, r * 13 + c); }
            else { ctx.fillStyle = (r + c) % 2 ? "rgba(128,160,232,0.075)" : "rgba(128,160,232,0.12)"; ctx.beginPath(); ctx.roundRect(x + 2, y + 2, cs - 4, cs - 4, 5); ctx.fill(); }
          }
          // star cells: a gold frame and star that stay visible under a piece too
          for (const m of marks) { const [r, c] = m.split(",").map(Number), x = x0 + (c + 0.5) * cs, y = y0 + (r + 0.5) * cs, R = cs * (B[r][c] ? 0.2 : 0.29);
            ctx.strokeStyle = "#FFD97A"; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(x - cs / 2 + 2, y - cs / 2 + 2, cs - 4, cs - 4, 5); ctx.stroke();
            ctx.fillStyle = "#FFE08A"; ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? R * 0.45 : R; ctx[k ? "lineTo" : "moveTo"](x + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.closePath(); if (B[r][c]) { ctx.strokeStyle = "#1A1405"; ctx.lineWidth = 3; ctx.stroke(); } ctx.fill(); }
          // where the next meteor lands, and in how many pieces
          if (drop) { const x = x0 + (drop[1] + 0.5) * cs, y = y0 + (drop[0] + 0.5) * cs, R = cs * (0.36 + 0.04 * Math.sin(now / 160)), k = Q.drop - pieces % Q.drop;
            ctx.strokeStyle = "#FF9A6A"; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.stroke(); for (let q = 0; q < 4; q++) { const a = q * Math.PI / 2; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * R * 0.75, y + Math.sin(a) * R * 0.75); ctx.lineTo(x + Math.cos(a) * R * 1.3, y + Math.sin(a) * R * 1.3); ctx.stroke(); }
            ctx.fillStyle = "#FFC2A0"; ctx.font = `800 ${Math.round(cs * 0.4)}px Pretendard Variable, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(k, x, y + 1); ctx.textBaseline = "alphabetic"; }
          if (flash[0] && now - flash[0] < 380) { const a = 1 - (now - flash[0]) / 380; ctx.fillStyle = `rgba(255,241,204,${a * 0.55})`; for (const r of flash[1]) for (let c = 0; c < N; c++) if (on(r, c)) ctx.fillRect(x0 + c * cs, y0 + r * cs, cs, cs); for (const c of flash[2]) for (let r = 0; r < N; r++) if (on(r, c)) ctx.fillRect(x0 + c * cs, y0 + r * cs, cs, cs); }
          // ghost of where the dragged (or selected) piece would land
          if (drag && drag.moved) { const p = tray[drag.i], [r, c] = dropCell(drag.x, drag.y, p), ok = fits(p, r, c);
            for (const [dr, dc] of p.cells) { const rr = r + dr, cc = c + dc; if (!on(rr, cc)) continue; ctx.fillStyle = ok ? "rgba(159,208,138,0.35)" : "rgba(238,138,122,0.35)"; ctx.fillRect(x0 + cc * cs + 2, y0 + rr * cs + 2, cs - 4, cs - 4); }
            // lines this drop would clear glow softly
            if (ok) { const T2 = B.map(row => row.slice()); for (const [dr, dc] of p.cells) T2[r + dr][c + dc] = 1; ctx.strokeStyle = "rgba(255,230,160,0.8)"; ctx.lineWidth = 2;
              for (let k = 0; k < N; k++) { const a = [], b2 = []; for (let j = 0; j < N; j++) { if (on(k, j)) a.push(j); if (on(j, k)) b2.push(j); } if (a.length && a.every(j => T2[k][j])) ctx.strokeRect(x0 + a[0] * cs + 1, y0 + k * cs + 1, (a[a.length - 1] - a[0] + 1) * cs - 2, cs - 2); if (b2.length && b2.every(j => T2[j][k])) ctx.strokeRect(x0 + k * cs + 1, y0 + b2[0] * cs + 1, cs - 2, (b2[b2.length - 1] - b2[0] + 1) * cs - 2); } } }
          // the tray
          tray.forEach((p, i) => {
            const t = geo.tray[i]; if (p.used) return;
            const lifted = drag && drag.moved && drag.i === i;
            ctx.fillStyle = i === sel ? "rgba(134,182,255,0.22)" : "rgba(0,0,0,0)"; ctx.strokeStyle = i === sel ? "#FFFFFF" : "rgba(0,0,0,0)"; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.roundRect(t.x, t.y, t.w, t.h, 12); ctx.fill(); ctx.stroke();
            if (lifted) return;
            const mr = Math.max(...p.cells.map(q => q[0])) + 1, mc = Math.max(...p.cells.map(q => q[1])) + 1, u = Math.min(t.w / (mc + 0.8), t.h / (mr + 0.8), cs * 0.62);
            const pop = p.born ? Math.min(1, (now - p.born) / 220) : 1, k = pop < 1 ? 0.6 + 0.4 * (1 - Math.pow(1 - pop, 3)) * 1.06 : 1;
            ctx.save(); ctx.translate(t.x + t.w / 2, t.y + t.h / 2); ctx.scale(k, k); ctx.translate(-(t.x + t.w / 2), -(t.y + t.h / 2));
            const px = t.x + (t.w - mc * u) / 2, py = t.y + (t.h - mr * u) / 2;
            for (const [r, c] of p.cells) blockCell(ctx, px + c * u, py + r * u, u, PIECE_COL[p.col - 1]);
            ctx.restore();
          });
          // the piece in the hand, full size, lifted above the finger
          if (drag && drag.moved) { const p = tray[drag.i], mr = Math.max(...p.cells.map(q => q[0])) + 1, mc = Math.max(...p.cells.map(q => q[1])) + 1;
            const px = drag.x - cs * mc / 2, py = drag.y - cs * (mr + 1.1);
            for (const [r, c] of p.cells) blockCell(ctx, px + c * cs, py + r * cs, cs, PIECE_COL[p.col - 1], 0.92); }
          if (sel >= 0 && !drag) { ctx.fillStyle = "#F4F8FF"; ctx.font = "600 13px Pretendard Variable, sans-serif"; ctx.textAlign = "center"; ctx.fillText(L("판에서 놓을 칸(조각의 왼쪽 위)을 누르세요"), w / 2, h - 4); }
        }
      };
      setTimeout(() => { if (SG.game === g) dry(); }, 60);
      return g;
    }

    // =====================================================
    // 4) CONNECT THE STARS — join a real constellation's lines; star sizes follow their real brightness
    // =====================================================
    let SKY_IDX = null;
    function skyStarsNear(ra0, de0, rad) {
      const S = window.SKY_STARS; if (!S || !S.s) return [];
      if (!SKY_IDX) { SKY_IDX = []; for (let i = 0; i < S.s.length; i += 4) SKY_IDX.push([S.s[i] / 100, S.s[i + 1] / 100, S.s[i + 2] / 100]); }
      const out = [], R = Math.PI / 180, c0 = Math.cos(de0 * R);
      for (const s of SKY_IDX) { const dra = ((s[0] - ra0 + 540) % 360 - 180) * c0, dde = s[1] - de0; if (dra * dra + dde * dde < rad * rad) out.push(s); }
      return out;
    }
    // in the night sky: on first reaching a constellation its stars are joined once, by the picture in the corner.
    // No chips, no gift, no failing; resolves when the screen is closed.
    const skyJoinHas = (d) => !!(d && d.render === "constellation" && d.lines && d.lines.length);
    function skyJoin(d) { return new Promise(res => startSubGame("cons", 1, { sky: d, onEnd: res })); }
    const SKY_MAX = 10;   // big figures: after ten lines by hand the rest join by themselves
    function consGame(n, sky) {
      const pool = (sky ? [sky] : DESTS.filter(skyJoinHas)).map(d => {
        // the same star can appear with slightly different coordinates in different polylines: merge points closer than 0.2°
        const pts = [], edges = new Set();
        const find = (p) => { for (let i = 0; i < pts.length; i++) if (Math.abs(((pts[i][0] - p[0] + 540) % 360) - 180) * Math.cos(p[1] * Math.PI / 180) < 0.2 && Math.abs(pts[i][1] - p[1]) < 0.2) return i; pts.push(p); return pts.length - 1; };
        for (const line of d.lines) { let prev = -1; for (let i = 0; i < line.length; i++) { const k = find(line[i]); if (prev >= 0 && prev !== k) edges.add(Math.min(prev, k) + "-" + Math.max(prev, k)); prev = k; } }
        return { d, pts, edges };
      }).filter(o => sky || o.edges.size >= 3 && o.edges.size <= 30).sort((a, b2) => a.edges.size - b2.edges.size);
      const pick = pool[Math.min(pool.length - 1, Math.floor((n - 1) / 30 * pool.length + Math.random() * 4))];
      const R = Math.PI / 180;
      // the middle of the figure as a direction in space (a plain average of right ascensions breaks at 0h and near the poles)
      const mv = pick.pts.reduce((t, p) => { const a = p[0] * R, b = p[1] * R; return [t[0] + Math.cos(b) * Math.cos(a), t[1] + Math.cos(b) * Math.sin(a), t[2] + Math.sin(b)]; }, [0, 0, 0]);
      const ra0 = (Math.atan2(mv[1], mv[0]) / R + 360) % 360, de0 = Math.atan2(mv[2], Math.hypot(mv[0], mv[1])) / R;
      const proj = ([ra, de]) => { const dra = ((ra - ra0 + 540) % 360 - 180) * R, d = de * R, d0 = de0 * R, cosc = (1 + Math.sin(d0) * Math.sin(d) + Math.cos(d0) * Math.cos(d) * Math.cos(dra)) / 2; return [-(Math.cos(d) * Math.sin(dra)) / cosc, (Math.cos(d0) * Math.sin(d) - Math.sin(d0) * Math.cos(d) * Math.cos(dra)) / cosc]; };
      // magnitudes from the star catalogue; background stars of the same field become decoys as stages rise
      const span = Math.max(...pick.pts.map(p => Math.hypot(((p[0] - ra0 + 540) % 360 - 180) * Math.cos(de0 * R), p[1] - de0))) + 2;
      const field = skyStarsNear(ra0, de0, span * 1.15);
      const magOf = (p) => { let best = 9, bd = 0.6; for (const s of field) { const dd = Math.hypot(((s[0] - p[0] + 540) % 360 - 180) * Math.cos(p[1] * R), s[1] - p[1]); if (dd < bd) { bd = dd; best = s[2]; } } return best; };
      const fig = pick.pts.map(p => ({ p, m: magOf(p), real: true }));
      const limit = 3.6 + Math.min(1.8, n * 0.06), nDecoy = sky ? 0 : Math.min(18, Math.floor(n / 2) + 2);
      const decoys = field.filter(s => s[2] < limit && !fig.some(f => Math.hypot(f.p[0] - s[0], f.p[1] - s[1]) < 0.8)).sort((a, b2) => a[2] - b2[2]).slice(0, nDecoy).map(s => ({ p: [s[0], s[1]], m: s[2], real: false }));
      const faint = field.filter(s => s[2] >= limit && s[2] < 6).slice(0, 140);
      const stars = [...fig, ...decoys], P = stars.map(s => proj(s.p)), FP = faint.map(s => [proj([s[0], s[1]]), s[2]]);
      const done = new Set(); let sel = -1, miss = 0, hints = 0, geo = null, bad = null, hintE = null, drawFrom = -1, pointer = null, finT = 0;
      const info = ((LANG === "en" ? window.DEST_INFO_EN : window.DEST_INFO) || {})[pick.d.id];
      const story = info && info.t && info.t[0] ? info.t[0].split(/(?<=[.!?])\s/)[0] : "";
      let mine = 0, preset = false;
      const finish = () => { finT = performance.now(); $("sg-goal").textContent = L`${pick.d.name} 완성!`; if (sky) { $("sg-msg").textContent = story; sfx.win(); haptic(60, 3); syncSubHud(); } };
      const fillRest = () => { const left = [...pick.edges].filter(k => !done.has(k)); left.forEach((k, i) => setTimeout(() => { if (SG.game !== g) return; done.add(k); if (i % 3 === 0) sfx.click(); syncSubHud(); if (done.size >= pick.edges.size && !finT) finish(); }, 160 + i * 70)); };
      const tryEdge = (a, b2) => {
        if (sky) {
          const k = Math.min(a, b2) + "-" + Math.max(a, b2); if (done.has(k)) return true;
          if (!pick.edges.has(k)) { bad = [a, b2, performance.now()]; sfx.click(); return false; }
          done.add(k); mine++; sfx.coin(); haptic(8, 1); subBurst(geo.S[b2][0], geo.S[b2][1], "#FFE6A0", 6, 60); syncSubHud();
          if (done.size >= pick.edges.size) finish(); else if (mine === SKY_MAX) fillRest();
          return true;
        }
        const k = Math.min(a, b2) + "-" + Math.max(a, b2);
        if (pick.edges.has(k) && !done.has(k)) { done.add(k); sfx.coin(); haptic(8, 1); const [x, y] = geo.S[b2]; subBurst(x, y, "#FFE6A0", 6, 60); syncSubHud();
          if (done.size >= pick.edges.size) { finT = performance.now(); $("sg-goal").textContent = L`${pick.d.name} 완성!`; g.doneNote = story ? `${pick.d.name} — ${story}` : pick.d.name; setTimeout(() => subFinish(true), 1300); }
          return true; }
        if (done.has(k)) return true;
        miss++; bad = [a, b2, performance.now()]; sfx.invalid(); haptic(30, 1); syncSubHud(); if (miss >= 3) subFinish(false); return false;
      };
      const nearest = (x, y, rr = 26) => { let hit = -1, bd = rr; geo.S.forEach((p, i) => { const dd = Math.hypot(p[0] - x, p[1] - y); if (dd < bd) { bd = dd; hit = i; } }); return hit; };
      const g = {
        dbg: { done, fin: () => !!finT, at: () => geo, edges: () => [...pick.edges], pt: (i) => geo.S[i], name: pick.d.name, n: stars.length, decoys: decoys.length },
        goal: sky ? L("왼쪽 위 그림을 보고 별을 이어 보세요") : L`목표: 별자리 선 ${pick.edges.size}개 잇기 · 틀려도 되는 횟수 3번`, failMsg: L("세 번 틀렸어요."),
        hud: () => L`이은 선 ${done.size}/${pick.edges.size} · 틀린 횟수 ${miss}/3` + (hints ? " · " + L`힌트 ${hints}` : ""),
        action: () => sky && finT ? { label: L("계속"), on: true } : { label: L("힌트"), on: !g.over && !finT },
        act() { if (sky && finT) { sfx.click(); subLeave(); return; } if (g.over || finT) return; const left = [...pick.edges].filter(k => !done.has(k)); if (!left.length) return; hintE = [left[Math.floor(Math.random() * left.length)], performance.now()]; hints++; sfx.click(); syncSubHud(); },
        hint: (w, h) => { if (!geo) return null; const [k] = [...pick.edges]; const [a, b2] = k.split("-").map(Number); return { x0: geo.S[a][0], y0: geo.S[a][1], x1: geo.S[b2][0], y1: geo.S[b2][1], text: L("별에서 별로 그어서 이어요") }; },
        stars: () => { const e = miss + hints; return e === 0 ? 3 : e <= 1 ? 2 : 1; },
        meter: () => ({ big: pick.edges.size - done.size, unit: L("선 남았어요"), side: sky ? "" : L`틀린 횟수 ${miss}/3` + (hints ? " · " + L`힌트 ${hints}` : ""), frac: sky ? done.size / pick.edges.size : 1 - done.size / pick.edges.size }),
        rules: sky ? null : () => [L("틀림·힌트 없이"), L("틀림·힌트 1번까지"), L("별자리 완성")],
        starTip: L("별 3개: 틀리지 않고 힌트 없이 모두 이어요."),
        down(x, y) { if (g.over || !geo || finT) return; subTouched(); const i = nearest(x, y); pointer = [x, y];
          if (i < 0) { sel = -1; return; }
          if (sel >= 0 && sel !== i) { const ok = tryEdge(sel, i); sel = ok ? i : -1; drawFrom = ok ? i : -1; return; }
          sel = i; drawFrom = i; sfx.click(); },
        drag(x, y) { if (drawFrom < 0 || g.over || finT) return; pointer = [x, y]; const i = nearest(x, y, 20); if (i >= 0 && i !== drawFrom) { if (sky && !pick.edges.has(Math.min(i, drawFrom) + "-" + Math.max(i, drawFrom))) return; const ok = tryEdge(drawFrom, i); drawFrom = ok ? i : -1; sel = ok ? i : -1; } },
        up() { pointer = null; drawFrom = -1; },
        draw(ctx, w, h, now) {
          const xs = P.map(p => p[0]), ys = P.map(p => p[1]), mnx = Math.min(...xs), mxx = Math.max(...xs), mny = Math.min(...ys), mxy = Math.max(...ys);
          const top = sky ? 118 : 0, sc = Math.min((w - 60) / Math.max(1e-6, mxx - mnx), (h - 70 - top) / Math.max(1e-6, mxy - mny)), cx = (mnx + mxx) / 2, cy = (mny + mxy) / 2;
          const to = (p) => [w / 2 + (p[0] - cx) * sc, top + (h - top) / 2 - (p[1] - cy) * sc];
          const S = P.map(to); geo = { S };
          // stars too close together for a finger are already joined
          if (sky && !preset) { preset = true; for (const k of pick.edges) { const [a, b2] = k.split("-").map(Number); if (Math.hypot(S[a][0] - S[b2][0], S[a][1] - S[b2][1]) < 26) done.add(k); } if (done.size >= pick.edges.size) done.delete([...done][0]); syncSubHud(); }
          // faint field stars for depth
          for (const [p, m] of FP) { const [x, y] = to(p); if (x < 0 || x > w || y < 0 || y > h) continue; ctx.fillStyle = `rgba(226,234,255,${0.12 + (6 - m) * 0.06})`; ctx.beginPath(); ctx.arc(x, y, 0.7, 0, TAU); ctx.fill(); }
          // finished: the whole figure glows
          const fin = finT ? ease3((now - finT) / 700) : 0;
          if (sky && fin < 1) {   // the finished figure on a small card; lines already joined turn blue-green there too
            const cw = 116, ch = 106, m = 14, k = Math.min((cw - 2 * m) / Math.max(1e-6, mxx - mnx), (ch - 2 * m) / Math.max(1e-6, mxy - mny)), q = (i) => [8 + cw / 2 + (P[i][0] - cx) * k, 6 + ch / 2 - (P[i][1] - cy) * k];
            ctx.save(); ctx.globalAlpha = 1 - fin; ctx.fillStyle = "rgba(14,24,58,0.94)"; ctx.strokeStyle = "#8FB8FF"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(8, 6, cw, ch, 14); ctx.fill(); ctx.stroke();
            ctx.lineCap = "round"; for (const e of pick.edges) { const [a, b2] = e.split("-").map(Number); ctx.strokeStyle = done.has(e) ? "#7FD4D8" : "#F2EAD6"; ctx.lineWidth = done.has(e) ? 2.4 : 1.6; ctx.beginPath(); ctx.moveTo(...q(a)); ctx.lineTo(...q(b2)); ctx.stroke(); }
            ctx.fillStyle = "#FFFFFF"; fig.forEach((_, i) => { ctx.beginPath(); ctx.arc(...q(i), 2.2, 0, TAU); ctx.fill(); }); ctx.restore();
          }
          ctx.lineCap = "round";
          for (const k of done) { const [a, b2] = k.split("-").map(Number); ctx.strokeStyle = `rgba(127,212,216,${0.75 + 0.25 * fin})`; ctx.lineWidth = 2 + fin * 1.5; ctx.shadowColor = "#7FD4D8"; ctx.shadowBlur = 6 + fin * 10; ctx.beginPath(); ctx.moveTo(...S[a]); ctx.lineTo(...S[b2]); ctx.stroke(); }
          ctx.shadowBlur = 0;
          if (bad && now - bad[2] < 650) { ctx.strokeStyle = `rgba(238,138,122,${1 - (now - bad[2]) / 650})`; ctx.lineWidth = 2; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.moveTo(...S[bad[0]]); ctx.lineTo(...S[bad[1]]); ctx.stroke(); ctx.setLineDash([]); }
          if (hintE && now - hintE[1] < 1600) { const [a, b2] = hintE[0].split("-").map(Number); ctx.strokeStyle = `rgba(255,230,160,${0.6 * (0.5 + 0.5 * Math.sin(now / 90))})`; ctx.lineWidth = 2; ctx.setLineDash([3, 6]); ctx.beginPath(); ctx.moveTo(...S[a]); ctx.lineTo(...S[b2]); ctx.stroke(); ctx.setLineDash([]); }
          if (drawFrom >= 0 && pointer) { ctx.strokeStyle = "rgba(255,230,160,0.6)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(...S[drawFrom]); ctx.lineTo(...pointer); ctx.stroke(); }
          stars.forEach((s, i) => {
            const [x, y] = S[i], on = i === sel, r = Math.max(1.6, 5.4 - s.m * 0.85) * (on ? 1.3 : 1), tw = 0.85 + 0.15 * Math.sin(now / 500 + i);
            const gl = ctx.createRadialGradient(x, y, 0, x, y, r * 3.2); gl.addColorStop(0, `rgba(255,248,230,${0.5 * tw})`); gl.addColorStop(1, "rgba(255,248,230,0)");
            ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x, y, r * 3.2, 0, TAU); ctx.fill();
            ctx.fillStyle = on ? "#FFE6A0" : "#F8F2E4"; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
            if (on) { ctx.strokeStyle = "rgba(255,230,160,0.7)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, r + 9, 0, TAU); ctx.stroke(); }
          });
          if (fin > 0) { ctx.globalAlpha = fin; ctx.fillStyle = "#F2F4F8"; ctx.font = "800 22px Pretendard Variable, sans-serif"; ctx.textAlign = "center"; ctx.fillText(pick.d.name, w / 2, 26); ctx.globalAlpha = 1; }
        }
      };
      return g;
    }

    // =====================================================
    // 6) GRAVITY SLINGSHOT — planets really orbit, so timing matters; passing behind a moving planet gains speed
    // =====================================================
    // what is new in each stage. nP planets · boost: pushes while flying · move: the target drifts · rocks · hole: a wormhole pair · wind: a stream of
    // solar wind · sun: a star in the middle · rings: numbered gates to pass in order · see: how far the dotted preview reaches (steps)
    const SLING_STAGES = [
      { nP: 1, see: 60 }, { nP: 2, see: 56 }, { nP: 1, move: 1, see: 52 }, { nP: 1, rocks: 2, see: 50 }, { nP: 1, hole: 1, see: 46 }, { nP: 2, boost: 2, wind: 1, see: 42 },
      { nP: 2, sun: 1, boost: 1, see: 40 }, { nP: 2, move: 1, rocks: 3, see: 38 }, { nP: 2, rings: 1, boost: 2, see: 36 }, { nP: 2, hole: 1, move: 1, rocks: 2, see: 34 }, { nP: 2, sun: 1, wind: 1, rocks: 2, boost: 2, see: 30 }, { nP: 3, sun: 1, rings: 2, move: 1, boost: 3, see: 28 }];
    const slingNote = (q) => [q.rings ? L`번호 고리를 차례로 지나요` : "", q.move ? L("목표가 움직여요") : "", q.rocks ? L("떠도는 바위를 피해요") : "", q.hole ? L("웜홀에 들어가면 짝 웜홀로 나와요") : "", q.wind ? L("태양풍이 옆으로 밀어요") : "", q.boost ? L("날아가는 중에 누르면 가속") : ""].filter(Boolean).join(" · ");
    const SLING_RATE = 40, SLING_MAX = 420;   // steps a second while the probe flies (it was 60: too quick to watch the path bend) · steps before a shot is called lost
    const SLING_BODIES = ["mars", "jupiter", "saturn", "neptune", "venus", "uranus"];
    function slingGame(n) {
      const rnd = Math.random;
      // world: x in [0,1], y in [0,A]; A is fixed from the screen shape when the stage starts
      const A = Math.max(1.05, Math.min(2.0, (innerHeight - 200) / Math.max(200, innerWidth - 28)));
      // gravity a hand-thrown probe can ride: it bends the path a long way without whipping the probe across the screen
      const G = 0.000026, Q = SLING_STAGES[SG.n - 1], fuelMax = Q.boost || 0;
      let sun, planets, tgt, start, cps, rocks = [], hole = null, wind = null, dust = [];
      const tpos = (t) => tgt.amp ? [tgt.x, tgt.y + Math.sin(t * 0.9 + tgt.ph) * tgt.amp] : [tgt.x, tgt.y];
      const pos = (p, t) => [p.cx + Math.cos(p.ph + p.w * t) * p.R, p.cy + Math.sin(p.ph + p.w * t) * p.R];
      const accel = (x, y, t) => { let ax = 0, ay = 0, hit = false;
        const add = (px, py, m, rr) => { const dx = px - x, dy = py - y, d2 = dx * dx + dy * dy, d = Math.sqrt(d2); if (d < rr) hit = true; const a = G * m / Math.max(d2, 0.0015); ax += a * dx / d; ay += a * dy / d; };
        if (sun) add(sun.x, sun.y, sun.m * 3, 0.05);
        for (const p of planets) { const [px, py] = pos(p, t); add(px, py, p.m, p.r); }
        for (const p of rocks) { const [px, py] = pos(p, t); if (Math.hypot(px - x, py - y) < p.r + 0.012) hit = true; }
        if (wind && y > wind.y0 && y < wind.y1) ax += wind.a;
        return [ax, ay, hit]; };
      // into one mouth of the wormhole, out of the other with the same speed; once a flight
      const warp = (x, y) => { for (const [i, k] of [[0, 1], [1, 0]]) if (Math.hypot(x - hole[i].x, y - hole[i].y) < hole[i].r) return hole[k]; return null; };
      const sim = (vx, vy, t0, steps, cb) => { let x = start.x, y = start.y, t = t0, through = false; for (let i = 0; i < steps; i++) { const [ax, ay, hit] = accel(x, y, t); if (hit) return cb(x, y, "hit"); vx += ax; vy += ay; x += vx; y += vy; t += 1 / 60; if (hole && !through) { const o = warp(x, y); if (o) { x = o.x; y = o.y; through = true; } } if (cb(x, y, null, t) === false) return; if (x < -0.15 || x > 1.15 || y < -0.15 || y > A + 0.15) return cb(x, y, "out"); } };
      const launchV = (dx, dy) => { const pw = Math.min(0.32, Math.hypot(dx, dy)), ang = Math.atan2(dy, dx), v = pw * 0.034; return [Math.cos(ang) * v, Math.sin(ang) * v, pw]; };
      // how many random shots from the start reach the target (through the checkpoints), from time t0
      const shoot = (a, pw, t0, keep) => { const [vx, vy] = launchV(Math.cos(a) * pw, Math.sin(a) * pw); let cp = 0, res = null; const pts = keep ? [] : null;
        sim(vx, vy, t0, SLING_MAX, (x, y, why, t) => { if (why) { res = why; return false; } if (pts) pts.push([x, y]); const c = cps[cp]; if (c && Math.hypot(x - c.x, y - c.y) < c.r) cp++; const T = tpos(t); if (Math.hypot(x - T[0], y - T[1]) < tgt.r) { res = cp >= cps.length ? "win" : "early"; return false; } }); return { res, pts }; };
      const search = (tries, t0) => { let ok = 0; const wins = []; for (let i = 0; i < tries; i++) { const a = rnd() * TAU, pw = 0.04 + rnd() * 0.28; if (shoot(a, pw, t0).res === "win") { ok++; wins.push([a, pw]); } } return { ok, tries, wins }; };
      const layout = () => {
        sun = Q.sun ? { x: 0.5, y: A * 0.5, m: 0.3 } : null;
        const nP = Q.nP; planets = [];
        for (let i = 0; i < nP; i++) {
          const cx = 0.3 + rnd() * 0.4, cy = A * (0.3 + rnd() * 0.45), R = SG.n < 4 ? 0.02 + rnd() * 0.03 : 0.07 + rnd() * 0.09, w = (rnd() < 0.5 ? -1 : 1) * (0.35 + rnd() * 0.45) * (SG.n < 4 ? 0.4 : 1);
          planets.push({ cx: sun ? sun.x : cx, cy: sun ? sun.y : cy, R: sun ? 0.16 + i * 0.12 : R, w: sun ? (0.5 - i * 0.12) * (i % 2 ? -1 : 1) : w, ph: rnd() * TAU, m: 0.5 + rnd() * 0.6, r: 0.035 + rnd() * 0.018, body: SLING_BODIES[(i + n) % SLING_BODIES.length] });
        }
        tgt = { x: 0.85, y: A * (0.12 + rnd() * 0.4), r: Math.max(0.045, 0.078 - n * 0.0011) };
        if (Q.move) { tgt.amp = 0.1 + rnd() * 0.05; tgt.ph = rnd() * TAU; tgt.y = Math.max(tgt.amp + 0.08, tgt.y); }
        start = { x: 0.1, y: A * (0.72 + rnd() * 0.18) };
        rocks = Array.from({ length: Q.rocks || 0 }, () => ({ cx: 0.25 + rnd() * 0.5, cy: A * (0.15 + rnd() * 0.6), R: 0.05 + rnd() * 0.08, w: (rnd() < 0.5 ? -1 : 1) * (0.6 + rnd() * 0.6), ph: rnd() * TAU, r: 0.024 }));
        hole = Q.hole ? [{ x: 0.3 + rnd() * 0.35, y: A * (0.7 + rnd() * 0.18), r: 0.05 }, { x: 0.3 + rnd() * 0.3, y: A * (0.08 + rnd() * 0.2), r: 0.05 }] : null;
        wind = Q.wind ? { y0: A * (0.3 + rnd() * 0.2), a: (rnd() < 0.5 ? -1 : 1) * 0.00006 } : null; if (wind) wind.y1 = wind.y0 + A * 0.16;
        cps = [];
      };
      // pick a layout whose difficulty suits the stage: easy stages need many winning shots, late ones only a few
      // every layout is checked by real test shots; a stage is never handed out unless enough of them land
      const need = Math.max(7, Math.round(36 - n));
      const build = () => {
      dust = []; let best = null;
      for (let k = 0; k < 60; k++) {
        layout(); const r = search(260, 0);
        if (r.ok >= need) { best = null; break; }
        if (!best || r.ok > best.ok) best = { ok: r.ok, sun, planets, tgt, start, rocks, hole, wind };
      }
      if (best) {
        ({ sun, planets, tgt, start, rocks, hole, wind } = best);
        // still too few ways in: soften gravity and widen the target until there are
        for (let k = 0; k < 6 && search(260, 0).ok < 4; k++) { for (const p of planets) p.m *= 0.75; if (sun) sun.m *= 0.75; tgt.r *= 1.12; }
      }
      // some stages: the probe must pass numbered rings placed along one real winning path (a small grand tour)
      if (Q.rings) {
        const r = search(400, 0);
        if (r.wins.length) {
          // the rings sit on a shot whose near neighbours also work, so a human hand can repeat it
          const k = Q.rings > 1 ? [0.38, 0.7] : [0.5]; let bestW = null;
          for (const [a, pw] of r.wins.slice(0, 40)) {
            const P = shoot(a, pw, 0, true).pts; if (!P || P.length < 20) continue;
            const ring = k.map(f => { const q = P[Math.floor(P.length * f)]; return { x: q[0], y: q[1], r: 0.085 }; });
            cps = ring; let rob = 0; for (const [da, dp] of [[0.03, 0], [-0.03, 0], [0, 0.012], [0, -0.012], [0.015, 0.006], [-0.015, -0.006]]) if (shoot(a + da, pw + dp, 0).res === "win") rob++;
            if (!bestW || rob > bestW.rob) bestW = { rob, ring };
          }
          cps = bestW && bestW.rob >= 2 ? bestW.ring : [];
        }
        if (cps.length && search(600, 0).ok < 4) cps = [];
      }
      // three star shards lie on one real path to the target: of the shots a hand can repeat, the one that bends the most
      {
        let bestP = null;
        for (const [a, pw] of search(500, 0).wins.slice(0, 60)) {
          const P = shoot(a, pw, 0, true).pts; if (!P || P.length < 24 || P.some(q => q[0] < 0.03 || q[0] > 0.97 || q[1] < 0.03 || q[1] > A - 0.03)) continue;
          const at = [0.3, 0.55, 0.8].map(f => P[Math.floor(P.length * f)]); if (hole && at.some(q => hole.some(o => Math.hypot(q[0] - o.x, q[1] - o.y) < o.r + 0.04))) continue;
          let rob = 0, len = 0; for (const [da, dp] of [[0.02, 0], [-0.02, 0], [0, 0.008], [0, -0.008]]) if (shoot(a + da, pw + dp, 0).res === "win") rob++;
          for (let i = 1; i < P.length; i++) len += Math.min(0.05, Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
          const E = P[P.length - 1], v = rob * 0.6 + Math.min(SG.n < 3 ? 1.2 : 1.6, len / Math.max(0.2, Math.hypot(E[0] - start.x, E[1] - start.y)));
          if (!bestP || v > bestP.v) bestP = { v, P, a, pw };
        }
        if (bestP) { dust = [0.3, 0.55, 0.8].map(f => { const q = bestP.P[Math.floor(bestP.P.length * f)]; return { x: q[0], y: q[1], r: 0.05, got: false }; }); dust.shot = [bestP.a, bestP.pw]; }
      }
      return dust.length === 3; };
      // now and then no shot of a layout stays on the screen all the way, and there would be nowhere to put the shards: take another one
      for (let k = 0; k < 8 && !build(); k++);
      let shots = 3, used = 0, aim = null, fly = null, trails = [], geo = null, clock = 0, last = 0;
      const preview = Q.see, got = () => dust.filter(o => o.got).length;
      const newFly = (vx, vy) => { fly = { x: start.x, y: start.y, vx, vy, t: clock, pts: [[start.x, start.y]], cp: 0, fuel: fuelMax, steps: 0, dust: [], v0: Math.hypot(vx, vy), near: null }; };
      const g = {
        dbg: { at: () => geo && ({ geo, A, start, tgt: tpos(clock), tr: tgt.r, sun, planets: planets.map(p => [...pos(p, clock), p.r]), rocks: rocks.map(p => [...pos(p, clock), p.r]), hole, wind, cps, dust, aim }), Q, dust, state: () => ({ fly: !!fly, shots, used, got: got(), cps: cps.length }), search: (t = 500) => search(t, clock), aim: (a, pw) => { const [vx, vy] = launchV(Math.cos(a) * pw, Math.sin(a) * pw); newFly(vx, vy); shots--; used++; } },
        goal: L("별 조각을 모으며 탐사선을 목표 고리까지 보내요") + (slingNote(Q) ? "\n" + slingNote({ ...Q, rings: cps.length }) : ""),
        hud: () => L`남은 발사 ${shots}번` + (fly && fuelMax ? " · " + L`가속 ${fly.fuel}/${fuelMax}` : fuelMax ? " · " + L`가속 ${fuelMax}번` : ""),
        hint: (w, h) => geo ? { x0: geo.X(start.x) + 50, y0: geo.Y(start.y) - 30, x1: geo.X(start.x) - 10, y1: geo.Y(start.y) + 40, text: L("누른 채 뒤로 당겼다 놓아요") } : null,
        stars: () => got() >= 3 ? 3 : got() === 2 || used <= 1 ? 2 : 1,
        starsNow: () => got() >= 3 ? 3 : got() === 2 || used <= 1 ? 2 : 1,
        meter: () => ({ big: shots, unit: L("번 더 쏠 수 있어요"), side: L`별 조각 ${got()}/3` + (fuelMax ? " · " + L`가속 ${fly ? fly.fuel : fuelMax}/${fuelMax}` : ""), frac: shots / Math.max(1, shots + used), low: shots <= 1 }),
        rules: () => [L("별 조각 3개"), L("2개 · 또는 한 번에"), L("목표에 닿기")],
        starTip: L("별 3개: 별 조각 3개를 모두 모아요. 모은 조각은 다음 발사에도 남아요. 행성 뒤쪽을 스치면 속도를 얻어요."),
        down(x, y) {
          if (g.over || !geo) return; subTouched();
          if (fly) { if (fly.fuel > 0) { fly.fuel--; fly.boost = performance.now(); const sp = Math.hypot(fly.vx, fly.vy) || 1e-6; fly.vx += fly.vx / sp * 0.0045; fly.vy += fly.vy / sp * 0.0045; sfx.warp(); haptic(20, 1); syncSubHud(); } return; }
          aim = { x, y };
        },
        drag(x, y) { if (aim) aim.cur = { x, y }; },
        up(x, y) {
          if (!aim || fly || g.over) { aim = null; return; }
          const [vx, vy, pw] = launchV((aim.x - x) / geo.W, (aim.y - y) / geo.W); aim = null;
          if (pw < 0.03) return;
          newFly(vx, vy); shots--; used++; sfx.warp(); syncSubHud();
        },
        draw(ctx, w, h, now) {
          const dt = SG.hold ? 0 : Math.min(0.05, (now - (last || now)) / 1000); last = now;
          // the world keeps its shape on any screen; time runs only while the probe flies, so the preview is exact
          const W = Math.min(w, h / A), ox = (w - W) / 2, oy = (h - A * W) / 2, X = (v) => ox + v * W, Y = (v) => oy + v * W; geo = { W, X, Y };
          
          if (sun && pcReady) { ctx.save(); ctx.translate(X(sun.x), Y(sun.y)); pic(ctx, "g0", W * 0.066); ctx.restore(); }
          else if (sun) { const sx = X(sun.x), sy = Y(sun.y); const gg = ctx.createRadialGradient(sx, sy, 2, sx, sy, W * 0.09); gg.addColorStop(0, "#FFFFFF"); gg.addColorStop(0.3, "#FFE6A0"); gg.addColorStop(1, "rgba(255,170,80,0)"); ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(sx, sy, W * 0.09, 0, TAU); ctx.fill(); }
          for (const p of planets) {
            ctx.strokeStyle = "rgba(242,234,214,0.1)"; ctx.setLineDash([3, 6]); ctx.beginPath(); ctx.arc(X(p.cx), Y(p.cy), p.R * W, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
            const [px, py] = pos(p, clock);
            for (let k = 1; k <= 3; k++) { ctx.strokeStyle = `rgba(127,212,216,${0.09 - k * 0.02})`; ctx.beginPath(); ctx.arc(X(px), Y(py), p.r * W * (1.6 + k * 0.9 * p.m), 0, TAU); ctx.stroke(); }
            if (pcReady && PC["p_" + p.body]) { ctx.save(); ctx.translate(X(px), Y(py)); pic(ctx, "p_" + p.body, p.r * W * (p.body === "saturn" ? 1.66 : 1.06), p.body === "saturn" ? 1.35 : 1.02); ctx.restore(); continue; }
            const sz = p.r * W * 2.6, spr = bodySprite(p.body, Math.round(sz * 2));
            ctx.drawImage(spr, X(px) - sz * 0.695, Y(py) - sz * 0.695, sz * 1.39, sz * 1.39);
          }
          if (wind) { const x0 = X(-0.15), x1 = X(1.15); ctx.fillStyle = "rgba(255,196,107,0.10)"; ctx.fillRect(0, Y(wind.y0), w, (wind.y1 - wind.y0) * W); ctx.strokeStyle = "rgba(255,210,140,0.75)"; ctx.lineWidth = 2; const d = Math.sign(wind.a);
            for (let i = 0; i < 10; i++) { const u = ((i * 0.37 + d * now / 2600) % 1 + 1) % 1, yy = Y(wind.y0 + (wind.y1 - wind.y0) * (0.1 + 0.09 * i)), xx = x0 + (x1 - x0) * u; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx - d * 26, yy); ctx.stroke(); } }
          for (const p of rocks) { const [px, py] = pos(p, clock); ctx.strokeStyle = "rgba(255,196,150,0.28)"; ctx.lineWidth = 1; ctx.setLineDash([3, 6]); ctx.beginPath(); ctx.arc(X(p.cx), Y(p.cy), p.R * W, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
            ctx.save(); ctx.translate(X(px), Y(py)); ctx.rotate(clock * p.w * 1.5); if (!pic(ctx, "rock", p.r * W * 1.2)) { ctx.fillStyle = "#A08C78"; ctx.beginPath(); ctx.arc(0, 0, p.r * W, 0, TAU); ctx.fill(); } ctx.restore(); }
          if (hole) hole.forEach((o, i) => { ctx.save(); ctx.translate(X(o.x), Y(o.y)); const R0 = o.r * W, hg = ctx.createRadialGradient(0, 0, 1, 0, 0, R0); hg.addColorStop(0, "#05060E"); hg.addColorStop(0.55, "#1A1440"); hg.addColorStop(1, "#8C7BFF"); ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(0, 0, R0, 0, TAU); ctx.fill(); ctx.rotate(now / (i ? -600 : 600)); ctx.strokeStyle = "#C9C0FF"; ctx.lineWidth = 2; for (let k = 0; k < 3; k++) { ctx.rotate(TAU / 3); ctx.beginPath(); ctx.arc(0, 0, R0 * 0.72, 0, 1.3); ctx.stroke(); } ctx.restore(); });
          for (const o of dust) if (!o.got && !(fly && fly.dust.includes(o))) { const R0 = W * 0.024 * (1 + 0.1 * Math.sin(now / 260 + o.x * 9)); ctx.save(); ctx.translate(X(o.x), Y(o.y)); ctx.fillStyle = "#FFE07A"; ctx.strokeStyle = "#7A5410"; ctx.lineWidth = 1.5; ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? R0 * 0.48 : R0; k ? ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q) : ctx.moveTo(Math.cos(a) * q, Math.sin(a) * q); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
          const TG = tpos(clock); if (tgt.amp) { ctx.strokeStyle = "rgba(127,212,216,0.55)"; ctx.lineWidth = 2; ctx.setLineDash([3, 6]); ctx.beginPath(); ctx.moveTo(X(tgt.x), Y(tgt.y - tgt.amp)); ctx.lineTo(X(tgt.x), Y(tgt.y + tgt.amp)); ctx.stroke(); ctx.setLineDash([]); }
          cps.forEach((c, i) => { const passed = fly && fly.cp > i; ctx.strokeStyle = passed ? "rgba(159,208,138,0.9)" : "rgba(240,211,148,0.85)"; ctx.lineWidth = 2; ctx.setLineDash([6, 4]); ctx.beginPath(); ctx.arc(X(c.x), Y(c.y), c.r * W, 0, TAU); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = ctx.strokeStyle; ctx.font = "800 14px Pretendard Variable, sans-serif"; ctx.textAlign = "center"; ctx.fillText(String(i + 1), X(c.x), Y(c.y) + 5); });
          ctx.strokeStyle = "#7FD4D8"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(X(TG[0]), Y(TG[1]), tgt.r * W, 0, TAU); ctx.stroke();
          ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(X(TG[0]), Y(TG[1]), tgt.r * W * (0.45 + 0.2 * Math.sin(now / 200)), 0, TAU); ctx.stroke();
          if (aim && aim.cur) {
            const dx = (aim.x - aim.cur.x) / W, dy = (aim.y - aim.cur.y) / W, [vx, vy] = launchV(dx, dy);
            ctx.fillStyle = "rgba(240,211,148,0.8)"; let k = 0;
            sim(vx, vy, clock, preview, (px, py, why) => { if (why) return false; if (k++ % 3 === 0) { ctx.beginPath(); ctx.arc(X(px), Y(py), 2.2, 0, TAU); ctx.fill(); } });
            ctx.strokeStyle = "rgba(240,211,148,0.5)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(X(start.x), Y(start.y)); ctx.lineTo(X(start.x) - dx * W, Y(start.y) - dy * W); ctx.stroke();
          }
          for (const tp of trails.slice(-2)) { ctx.strokeStyle = "rgba(200,220,255,0.45)"; ctx.lineWidth = 1.5; ctx.beginPath(); let up = true; for (const q of tp) { if (!q) { up = true; continue; } up ? ctx.moveTo(X(q[0]), Y(q[1])) : ctx.lineTo(X(q[0]), Y(q[1])); up = false; } ctx.stroke(); }
          let px = start.x, py = start.y, ang = -0.6;
          if (fly) {
            fly.acc = Math.min(3, (fly.acc || 0) + dt * SLING_RATE); const nStep = Math.floor(fly.acc + 1e-6); fly.acc -= nStep;   // even steps, whatever the screen's refresh rate
            for (let s = 0; s < nStep && fly; s++) {
              const [ax, ay, hit] = accel(fly.x, fly.y, fly.t); fly.vx += ax; fly.vy += ay; fly.x += fly.vx; fly.y += fly.vy; fly.t += 1 / 60; fly.steps++;
              if (hole && !fly.through) { const o = warp(fly.x, fly.y); if (o) { subBurst(X(fly.x), Y(fly.y), "#C9C0FF", 14, 110); fly.x = o.x; fly.y = o.y; fly.through = true; fly.pts.push(null); subBurst(X(o.x), Y(o.y), "#C9C0FF", 14, 110); subFloat(X(o.x), Y(o.y) - 26, L("웜홀!"), "#D9D2FF"); sfx.warp(); } }
              for (const o of dust) if (!o.got && !fly.dust.includes(o) && Math.hypot(fly.x - o.x, fly.y - o.y) < o.r) { fly.dust.push(o); o.got = true; sfx.coin(); subBurst(X(o.x), Y(o.y), "#FFE07A", 12, 90); syncSubHud(); }
              // a real fly-by: how much faster (or slower) the planet's pull left the probe
              { let nb = null; for (const p of planets) { const [qx, qy] = pos(p, fly.t); if (Math.hypot(fly.x - qx, fly.y - qy) < p.r * 3.2) nb = p; }
                const v = Math.hypot(fly.vx, fly.vy); if (nb && !fly.near) { fly.near = nb; fly.v0 = v; } else if (!nb && fly.near) { const d = Math.round((v / fly.v0 - 1) * 100); fly.near = null; if (Math.abs(d) >= 5) { subFloat(X(fly.x), Y(fly.y) - 18, d > 0 ? L`스윙바이! 속도 +${d}%` : L`속도 ${d}%`, d > 0 ? "#9FF0C0" : "#FFC2A0"); if (d > 0) haptic(15, 1); } } }
              fly.pts.push([fly.x, fly.y]); clock = fly.t;
              const c = cps[fly.cp]; if (c && Math.hypot(fly.x - c.x, fly.y - c.y) < c.r) { fly.cp++; sfx.coin(); subBurst(X(c.x), Y(c.y), "#9FD08A", 10, 80); }
              let res = null;
              if (hit) res = "hit"; else if (fly.x < -0.15 || fly.x > 1.15 || fly.y < -0.15 || fly.y > A + 0.15 || fly.steps > SLING_MAX) res = "out";
              else if (Math.hypot(fly.x - tpos(fly.t)[0], fly.y - tpos(fly.t)[1]) < tgt.r) res = fly.cp >= cps.length ? "win" : "early";
              if (res) {
                trails.push(fly.pts); const fx = fly.x, fy = fly.y; fly = null; clock = 0; syncSubHud();
                if (res === "win") { subBurst(X(fx), Y(fy), "#7FD4D8", 24, 140); subFinish(true); }
                else { if (res === "hit") subBurst(X(fx), Y(fy), "#EE8A7A", 16, 120); if (res === "early") subFloat(X(fx), Y(fy) - 10, L("번호 고리를 먼저!"), "#F0D394"); sfx.invalid(); if (shots <= 0) subFinish(false); }
              }
            }
            if (fly) {
              ctx.strokeStyle = "rgba(255,214,150,0.65)"; ctx.lineWidth = 2; ctx.beginPath(); const P = fly.pts, s0 = Math.max(0, P.length - 220); let up = true; for (let i = s0; i < P.length; i++) { const q = P[i]; if (!q) { up = true; continue; } up ? ctx.moveTo(X(q[0]), Y(q[1])) : ctx.lineTo(X(q[0]), Y(q[1])); up = false; }
              px = fly.x + fly.vx * fly.acc; py = fly.y + fly.vy * fly.acc; if (!up) ctx.lineTo(X(px), Y(py)); ctx.stroke(); ang = Math.atan2(fly.vy, fly.vx);
              if (fly.boost && now - fly.boost < 350) { ctx.fillStyle = "rgba(127,212,216,0.8)"; ctx.beginPath(); ctx.arc(X(px) - Math.cos(ang) * 10, Y(py) - Math.sin(ang) * 10, 6 * (1 - (now - fly.boost) / 350), 0, TAU); ctx.fill(); }
            }
          }
          ctx.save(); ctx.translate(X(px), Y(py)); ctx.rotate(ang);
          if (!pic(ctx, "probe", 17)) { ctx.fillStyle = "#D9B26A"; ctx.fillRect(-4, -4, 8, 8); ctx.fillStyle = "#3A5A9A"; ctx.fillRect(-2, -13, 4, 8); ctx.fillRect(-2, 5, 4, 8); ctx.fillStyle = "#F2EAD6"; ctx.beginPath(); ctx.arc(5, 0, 2.5, 0, TAU); ctx.fill(); }
          ctx.restore();
          if (!fly && !aim && shots > 0) { ctx.strokeStyle = "rgba(240,211,148,0.4)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(X(start.x), Y(start.y), 16 + 3 * Math.sin(now / 250), 0, TAU); ctx.stroke(); }
        }
      };
      return g;
    }

    // =====================================================
    // shared for the three piloting games: on-canvas buttons that several fingers can hold at once
    // =====================================================
    function padButtons(defs, w, h) {
      const gap = 8, bh = 62, y = h - bh - 10, tw = w - 20, sum = defs.reduce((t, d) => t + (d.wgt || 1), 0);
      let x = 10;
      return defs.map(d => { const bw = (tw - gap * (defs.length - 1)) * (d.wgt || 1) / sum, b = { ...d, x, y, w: bw, h: bh }; x += bw + gap; return b; });
    }
    function drawPadButtons(ctx, btns, held) {
      for (const b of btns) {
        const on = held.has(b.key);
        ctx.fillStyle = b.main ? (on ? "#FFFFFF" : "#E6ECF8") : on ? "rgba(134,182,255,0.45)" : "rgba(3,5,11,0.75)";
        ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 16); ctx.fill();
        ctx.strokeStyle = on ? "#FFFFFF" : b.main ? "#FFFFFF" : "#86B6FF"; ctx.lineWidth = on ? 3 : 1.5; ctx.stroke();
        ctx.fillStyle = b.main ? "#05070F" : "#F4F8FF"; ctx.font = "800 16px Pretendard Variable, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1); ctx.textBaseline = "alphabetic";
      }
    }
    // pointer id -> button key, so a thumb can hold the engine while the other taps a side jet
    function padInput(getBtns) {
      const held = new Map(), keys = new Set();
      const sync = () => { keys.clear(); for (const k of held.values()) if (k) keys.add(k); };
      const hit = (x, y) => { const b = getBtns().find(b => x >= b.x && x <= b.x + b.w && y >= b.y - 6 && y <= b.y + b.h + 6); return b ? b.key : null; };
      return {
        keys,
        pdown(id, x, y) { held.set(id, hit(x, y)); sync(); return held.get(id); },
        pmove(id, x, y) { if (held.has(id)) { held.set(id, hit(x, y)); sync(); } },
        pup(id) { held.delete(id); sync(); },
        clear() { held.clear(); sync(); }
      };
    }
    // frame time for the piloting games; a frame older than the last one does nothing (the test bots run ahead of the clock)
    const pilotDt = (g, now) => { if (SG.hold) { g.last = now; return 0; } if (g.last && now <= g.last) return 0; const dt = g.last ? Math.min(0.033, (now - g.last) / 1000) * SG.slow : 0; g.last = now; return dt; };

    // =====================================================
    // 7) LANDER — fly a lander down onto the pad: the Moon (1–10), Mars (11–20), Titan (21–30)
    //    hold the main engine to slow the fall, side jets to slide; land slow, on the pad, before the fuel runs out
    // =====================================================
    // twelve descents: four worlds' worth of air and gravity, and something new in the way on nearly every one.
    //   vy / vx: the green range of the two dials (m/s) · pad: its width · alt: start height · v0: sideways drift at the start · calm: how much the
    //   lander steadies itself sideways · canyon: cliffs round the pad, this share of the start height · ledges, rocks, devils, wind: how many / how strong
    const LAND_STAGES = [
      { vy: 4.5, vx: 3.2, pad: 0.30, alt: 85, v0: 1, calm: 0.7 }, { vy: 4.2, vx: 3, pad: 0.27, alt: 95, v0: 5, calm: 0.6 }, { vy: 4, vx: 2.8, pad: 0.26, alt: 110, v0: 3, calm: 0.55, rocks: 2 }, { vy: 4, vx: 2.8, pad: 0.26, alt: 115, v0: 3, calm: 0.55, canyon: 0.42 },
      { vy: 4.4, vx: 3, pad: 0.26, alt: 100, v0: 3, calm: 0.45, wind: 0.8 }, { vy: 4.2, vx: 2.8, pad: 0.24, alt: 110, v0: 3, calm: 0.5, devils: 2 }, { vy: 4, vx: 2.8, pad: 0.24, alt: 120, v0: 3, calm: 0.5, ledges: 1 }, { vy: 3.8, vx: 2.6, pad: 0.22, alt: 130, v0: 4, calm: 0.45, canyon: 0.4, devils: 1 },
      { vy: 3.8, vx: 2.8, pad: 0.24, alt: 100, v0: 2, calm: 0.5, ledges: 2 }, { vy: 3.6, vx: 2.6, pad: 0.22, alt: 115, v0: 2, calm: 0.45, ledges: 3 }, { vy: 3.5, vx: 2.5, pad: 0.22, alt: 130, v0: 3, calm: 0.45, rocks: 3, canyon: 0.3, wind: 0.6 }, { vy: 3.3, vx: 2.4, pad: 0.2, alt: 125, v0: 3, calm: 0.42, ledges: 2, rocks: 1, canyon: 0.18, wind: 0.6 }];
    const landNote = (q) => [q.canyon ? L("절벽 사이로 내려가요") : "", q.ledges ? L("튀어나온 바위 선반을 돌아가요") : "", q.rocks ? L("지나가는 돌을 피해요") : "", q.devils ? L("먼지 회오리는 옆으로 밀어내요") : "", q.wind ? L("바람이 불어요") : ""].filter(Boolean).join(" · ");
    function landerGame(n) {
      const stage = SG.n, Q = LAND_STAGES[stage - 1], world = stage <= 4 ? "moon" : stage <= 8 ? "mars" : "titan";
      // Titan's thick air is thinned for the game: with the real drag a descent crawls along at under 4 m/s
      const W0 = { moon: { g: 1.62, drag: 0, name: L("달"), ground: "#8E8A86", rim: "#B8B2AA", sky: null },
                   mars: { g: 3.71, drag: 0.012, name: L("화성"), ground: "#B0603A", rim: "#D98A5E", sky: "rgba(190,110,70,0.18)" },
                   titan: { g: 1.35, drag: 0.032, name: L("타이탄"), ground: "#8A6A3A", rim: "#C2964E", sky: "rgba(220,160,70,0.22)" } }[world];
      const thrust = W0.g * 2.5 + 1.2, side = 2.2 + W0.g * 0.15, padW = Q.pad, alt0 = Q.alt, k = (stage - 1) / 11;
      // the tank always shows 100%; how long it lasts = what a careful descent needs × a margin that shrinks from stage to stage
      const needSec = alt0 / 4 * (W0.g / thrust) + 6 + (Q.ledges || 0) * 4 + (Q.canyon ? 3 : 0), burnMain = 100 / (needSec * (3 - k * 1.1)), burnSide = burnMain * 0.35, fuel0 = 100;
      const N = 60, padC = 0.24 + Math.random() * 0.52, ph = Math.random() * 9, rough = 1 + k * 0.4 + (world === "mars" ? 0.2 : 0);
      const terrain = []; for (let i = 0; i <= N; i++) { const x = i / N, d = Math.abs(x - padC) - padW / 2, hill = (14 + 9 * Math.sin(x * 7 + ph) + 5 * Math.sin(x * 19 + ph * 2) + 3 * Math.sin(x * 41 + ph)) * rough; const cliff = Q.canyon ? Math.max(0, Math.min(1, (d - 0.035) / 0.05)) * alt0 * Q.canyon : 0; terrain.push([x, d < 0 ? 0 : hill * Math.min(1, d / 0.06) * (Q.canyon ? 0.35 : 1) + cliff]); }
      const ground = (x) => { const f = Math.max(0, Math.min(N - 0.0001, x * N)), i = Math.floor(f), t = f - i; return terrain[i][1] * (1 - t) + terrain[i + 1][1] * t; };
      const SPAN = 200;   // metres across the screen
      const dir0 = padC < 0.5 ? 1 : -1, s = { x: Math.min(0.88, Math.max(0.12, padC + dir0 * (0.16 + k * 0.14))), alt: alt0, vy: 0, vx: 0, fuel: fuel0, flame: 0, t: 0, hit: -9 };
      s.vx = dir0 * Q.v0 * (Math.random() < 0.5 ? 1 : -1);
      // what is in the way. Touching it only knocks the lander about and spills some fuel; the descent goes on
      const ledges = Array.from({ length: Q.ledges || 0 }, (_, i) => { const gap = 0.42, L0 = (i % 2 === 0) === (dir0 > 0); return { a: alt0 * ((Q.ledges > 2 ? 0.76 : Q.ledges > 1 ? 0.66 : 0.52) - i * (Q.ledges > 2 ? 0.22 : 0.27)), x0: L0 ? gap : -0.02, x1: L0 ? 1.02 : 1 - gap, gx: L0 ? gap - 0.12 : 1.12 - gap }; });
      const rocks = Array.from({ length: Q.rocks || 0 }, (_, i) => ({ a: alt0 * ((Q.ledges ? 0.525 : 0.66) - i * 0.2), v: (i % 2 ? -1 : 1) * (11 + i * 2), p: i * 0.37 + Math.random() * 0.2, r: 6 }));
      const devils = Array.from({ length: Q.devils || 0 }, (_, i) => ({ c: Q.canyon ? padC : 0.25 + i * 0.5, w: 0.13, h: alt0 * 0.62, p: i * 2.1 + ph, base: Q.canyon ? alt0 * (Q.canyon + 0.05) : 0 }));
      const rockX = (o) => ((o.p + o.v * s.t / SPAN) % 1.2 + 1.2) % 1.2 - 0.1, devilX = (o) => o.c + Math.sin(s.t * 0.5 + o.p) * 0.13;
      const bump = (vx, vy) => { if (s.t - s.hit < 0.5) return; s.hit = s.t; s.vx = vx; s.vy = vy; s.fuel = Math.max(0, s.fuel - 7); haptic(40, 2); sfx.crack(); if (scr) { subBurst(scr[0], scr[1], "#FFB080", 10, 110); subFloat(scr[0], scr[1] - 24, L("쿵! 연료 -7%"), "#FFC2A0"); } };
      let scr = null, view = null;
      let btns = [], over = false, res = null; const pad = padInput(() => btns), stick = { id: null, v: 0, x: 0, y: 0, r: 40 };
      const stickAt = (x) => { const v = Math.max(-1, Math.min(1, (x - stick.x) / stick.r)); stick.v = Math.abs(v) < 0.14 ? 0 : v; };
      const LIM = { vy: Q.vy, vx: Q.vx };
      const high = () => Math.max(0, s.alt - ground(s.x)), stopM = () => s.vy < 0 ? s.vy * s.vy / (2 * (thrust - W0.g)) : 0;
      const g = {
        goal: L`바늘이 초록일 때 ${W0.name}의 노란 착륙장에 내려앉아요` + (landNote(Q) ? "\n" + landNote(Q) : ""),
        failMsg: L("착륙에 실패했어요."), failNote: L("다시 해 볼까요?"),
        hud: () => L`연료 ${Math.round(s.fuel)}% · 고도 ${high().toFixed(0)}m`,
        hint: (w, h) => btns[0] ? { x0: btns[0].x + btns[0].w / 2, y0: btns[0].y + 44, x1: btns[0].x + btns[0].w / 2, y1: btns[0].y + 44, ty: btns[0].y - 26, text: L("엔진을 누르고 있으면 바늘이 초록 쪽으로 돌아와요") } : null,
        stars: () => res && res.fuel >= 35 && res.vy < LIM.vy * 0.7 ? 3 : res && res.fuel >= 15 ? 2 : 1,
        meter: () => ({ big: Math.round(s.fuel), unit: L("% 연료"), side: L`고도 ${high().toFixed(0)}m`, frac: s.fuel / 100, low: s.fuel < 20 }),
        starsNow: () => s.fuel >= 35 ? 3 : s.fuel >= 15 ? 2 : 1,
        rules: () => [L("연료 35%↑ · 살살"), L("연료 15%↑"), L("착륙 성공")],
        starTip: L("별 3개: 연료를 35% 넘게 남기고, 바늘이 초록 안쪽 깊숙이 있을 때 내려앉기."),
        doneNote: world === "moon" ? L("달의 중력은 지구의 약 6분의 1(1.62m/s²)이에요. 아폴로 11호의 이글도 연료 경고등이 켜진 채 손으로 조종해 내려앉았어요.")
          : world === "mars" ? L("화성의 중력은 지구의 약 38%(3.71m/s²)예요. 대기가 아주 옅어서 낙하산만으로는 충분히 느려지지 않아, 마지막은 엔진(또는 에어백·스카이 크레인)으로 내려앉아요.")
          : L("타이탄은 중력이 달보다 약하고(1.35m/s²) 대기는 지구보다 짙어요. 하위헌스 탐사선은 낙하산을 타고 2시간 넘게 내려갔어요."),
        dbg: { at: () => view, s, padC, padW, ground, thrust, gr: W0.g, keys: pad.keys, auto: null, LIM, Q, world,
          // the way down for the test pilot: where to be, and how low it may go before it is there
          way: () => { const e = ledges.find(o => s.alt > o.a - 6); if (e) return { x: e.gx, floor: e.a + 14, tol: 0.09 }; return { x: padC, floor: Q.canyon ? alt0 * Q.canyon + 14 : 0, tol: padW * 0.3 }; } },
        // the right half of the controls is the stick: wherever the thumb lands there, it steers from the middle of the stick
        pdown(id, x, y) {
          if (btns[0] && y > btns[0].y - 24 && x > btns[0].x + btns[0].w + 6) { stick.id = id === undefined ? 0 : id; stickAt(x); subTouched(); g.started = true; return; }
          if (pad.pdown(id, x, y)) { subTouched(); g.started = true; } },
        pmove(id, x, y) { if (stick.id !== null && (id === undefined ? 0 : id) === stick.id) stickAt(x); else pad.pmove(id, x, y); },
        pup(id) { if (id === undefined || id === stick.id) { stick.id = null; stick.v = 0; } pad.pup(id); }, pclear() { stick.id = null; stick.v = 0; pad.clear(); },
        draw(ctx, w, h, now) {
          const dt = g.started || g.dbg.auto ? pilotDt(g, now) : (g.last = now, 0);
          btns = [{ key: "E", label: L("주 엔진"), main: true, x: 12, y: h - 98, w: Math.round(w * 0.46), h: 88 }]; stick.x = w - 12 - w * 0.23; stick.y = h - 54; stick.r = Math.min(44, w * 0.13);
          const auto = g.dbg.auto && g.dbg.auto(s), keys = auto || new Set([...pad.keys, ...(stick.v < 0 ? ["L"] : stick.v > 0 ? ["R"] : [])]), push = auto ? 1 : Math.abs(stick.v);
          if (!over && dt) {
            s.t += dt;
            let ay = -W0.g - W0.drag * s.vy * Math.abs(s.vy), ax = -W0.drag * s.vx * Math.abs(s.vx) + (Q.wind ? Q.wind * Math.sin(s.t * 0.8 + ph) : 0);
            if (!keys.has("L") && !keys.has("R")) ax -= s.vx * Q.calm;   // it steadies itself while no side jet is held
            for (const o of devils) { const dx = s.x - devilX(o); if (Math.abs(dx) < o.w / 2 && s.alt < o.h + o.base && s.alt > o.base * 0.9) ax += (dx < 0 ? -1 : 1) * 3.2; }
            const burn = (on, f) => on && s.fuel > 0 ? (s.fuel = Math.max(0, s.fuel - f * dt), true) : false;
            if (burn(keys.has("E"), burnMain)) { ay += thrust; s.flame = 1; if (Math.random() < 0.25) sfx.tone(90 + Math.random() * 40, 0.05, "sawtooth", 0.012); } else s.flame *= 0.8;
            if (burn(keys.has("L"), burnSide * push)) ax -= side * push;
            if (burn(keys.has("R"), burnSide * push)) ax += side * push;
            s.vy += ay * dt; s.vx += ax * dt; s.alt += s.vy * dt; s.x += s.vx * dt / SPAN;
            if (s.alt > alt0 * 1.15) { s.alt = alt0 * 1.15; s.vy = Math.min(0, s.vy); }
            if (s.x < 0.03) { s.x = 0.03; s.vx = Math.abs(s.vx) * 0.3; } if (s.x > 0.97) { s.x = 0.97; s.vx = -Math.abs(s.vx) * 0.3; }
            for (const o of ledges) if (s.x > o.x0 - 0.035 && s.x < o.x1 + 0.035 && s.alt < o.a + 7 && s.alt > o.a - 9) {
              const out = o.x0 > 0 ? -1 : 1, edge = o.x0 > 0 ? o.x0 : o.x1, inside = (s.x - edge) * -out * SPAN;
              if (inside < 3) { bump(out * 3.5, Math.min(0, s.vy) * 0.5); s.x = edge + out * 0.036; }
              else if (s.alt > o.a) { bump(out * 3, 2.2); s.alt = o.a + 7; if (s.vy < 0) s.vy = 0; } else { bump(out * 3, -1); s.alt = o.a - 9; }
            }
            for (const o of rocks) { const dx = (s.x - rockX(o)) * SPAN, dy = s.alt - o.a; if (s.t > (o.cool || 0) && Math.hypot(dx, dy) < o.r + 7) { o.cool = s.t + 4; bump(Math.sign(o.v) * 5, Math.max(-2.5, s.vy * 0.4)); } }
            const gh = ground(s.x);
            // a cliff is no landing place: the lander glances off towards the pad
            if (s.alt <= gh && gh > 12) { const to = Math.sign(padC - s.x) || 1; bump(to * 4, 1.5); s.x += to * 0.012; s.alt = Math.max(ground(s.x), gh - 3) + 0.5; }
            else
            if (s.alt <= gh) {
              s.alt = gh; over = true; const onPad = Math.abs(s.x - padC) < padW / 2, soft = -s.vy < LIM.vy;
              res = { fuel: s.fuel, vy: -s.vy, vx: Math.abs(s.vx), ok: onPad && soft };
              if (res.ok) { sfx.coin(); subBurst(s.x * w, h * 0.5, "#FFE6A0", 16, 120); subFinish(true); }
              else { g.failMsg = !onPad ? L("착륙장을 벗어났어요.") : L("너무 빨리 닿았어요. 바늘이 초록을 벗어났어요."); haptic(80, 2); subFinish(false); }
              syncSubHud();
            }
            if (Math.floor(s.t * 5) !== Math.floor((s.t - dt) * 5)) syncSubHud();
          }
          // scene
          const top = 4, DR = Math.min(40, h * 0.1, w * 0.11), sceneTop = DR + 8, bottom = btns[0].y - 30, scale = (bottom - sceneTop - 20) / (alt0 + 20), Y = (a) => bottom - a * scale;
          if (W0.sky) { const sg = ctx.createLinearGradient(0, 0, 0, bottom); sg.addColorStop(0, "rgba(3,5,11,0)"); sg.addColorStop(1, W0.sky); ctx.fillStyle = sg; ctx.fillRect(0, 0, w, bottom + 70); }
          const far = world === "moon" ? "p_earth" : world === "titan" ? "p_saturn" : null;
          if (pcReady) { if (far) { ctx.save(); ctx.translate(w * 0.82, top + 66); pic(ctx, far, far === "p_saturn" ? 30 : 20, far === "p_saturn" ? 1.35 : 1.02); ctx.restore(); } }
          else if (world === "moon") { const ex = w * 0.82, ey = top + 50, eg = ctx.createRadialGradient(ex - 5, ey - 5, 2, ex, ey, 18); eg.addColorStop(0, "#CDE8FF"); eg.addColorStop(0.7, "#3E7FD0"); eg.addColorStop(1, "#1C3E80"); ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(ex, ey, 16, 0, TAU); ctx.fill(); }
          else if (world === "titan") { ctx.fillStyle = "rgba(240,190,100,0.8)"; ctx.beginPath(); ctx.ellipse(w * 0.82, top + 36, 30, 7, -0.25, 0, TAU); ctx.fill(); ctx.fillStyle = "#E8C890"; ctx.beginPath(); ctx.arc(w * 0.82, top + 36, 12, 0, TAU); ctx.fill(); }
          { const gg = ctx.createLinearGradient(0, bottom - 60, 0, bottom + 70); gg.addColorStop(0, W0.rim); gg.addColorStop(0.3, W0.ground); gg.addColorStop(1, "#05070D"); ctx.fillStyle = gg; } ctx.beginPath(); ctx.moveTo(0, bottom + 70); for (const [x, hh] of terrain) ctx.lineTo(x * w, Y(hh)); ctx.lineTo(w, bottom + 70); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = W0.rim; ctx.lineWidth = 1.5; ctx.beginPath(); terrain.forEach(([x, hh], i) => i ? ctx.lineTo(x * w, Y(hh)) : ctx.moveTo(x * w, Y(hh))); ctx.stroke();
          // what is in the way
          for (const o of devils) { const x = devilX(o) * w, y1 = Y(o.base ? 0 : ground(Math.max(0, Math.min(1, devilX(o))))), y0 = Y(o.h + o.base), hw = o.w * w / 2;
            for (let i = 0; i < 9; i++) { const u = i / 8, yy = y1 + (y0 - y1) * u, rw = hw * (0.35 + 0.65 * u), sw = Math.sin(now / 170 + i * 0.9) * hw * 0.18; ctx.strokeStyle = `rgba(255,190,140,${0.75 - u * 0.35})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x + sw, yy, rw, 5 + rw * 0.12, 0, now / 200 + i, now / 200 + i + 4.4); ctx.stroke(); } }
          for (const o of ledges) { const a = Math.max(-0.02, o.x0) * w, b2 = Math.min(1.02, o.x1) * w, y = Y(o.a), left = o.x0 <= 0, tip = left ? b2 : a, root = left ? a : b2, d = left ? -1 : 1;
            const lg = ctx.createLinearGradient(0, y - 6, 0, y + 26); lg.addColorStop(0, W0.rim); lg.addColorStop(0.3, W0.ground); lg.addColorStop(1, "#0A0C14"); ctx.fillStyle = lg;
            ctx.beginPath(); ctx.moveTo(root, y - 4); for (let i = 1; i < 6; i++) ctx.lineTo(root + (tip - root) * i / 6, y - 4 + Math.sin(i * 2.3 + ph) * 2); ctx.lineTo(tip, y); ctx.lineTo(tip + d * 10, y + 8); ctx.lineTo(root + (tip - root) * 0.4, y + 17); ctx.lineTo(root, y + 26); ctx.closePath(); ctx.fill(); }
          for (const o of rocks) { const x = rockX(o) * w, y = Y(o.a) - 5, r = o.r * w / SPAN * 1.25; ctx.strokeStyle = "rgba(255,196,140,0.7)"; ctx.lineWidth = 2; for (const q of [-0.4, 0.4]) { ctx.beginPath(); ctx.moveTo(x - Math.sign(o.v) * r * 1.3, y + q * r); ctx.lineTo(x - Math.sign(o.v) * r * 2.5, y + q * r); ctx.stroke(); }
            ctx.save(); ctx.translate(x, y); ctx.rotate(now / 700 * Math.sign(o.v)); if (!pic(ctx, "rock", r)) { ctx.fillStyle = "#8A8178"; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); } ctx.restore(); }
          view = { w, h, stick, btn: btns[0], dial: [12 + DR, top + DR + 2, DR], pad: [(padC - padW / 2) * w, Y(0) - 26, padW * w, 34], ship: [s.x * w, Y(s.alt) - 12], ledge: ledges.map(o => [Math.max(0, o.x0) * w, Y(o.a) - 10, (Math.min(1, o.x1) - Math.max(0, o.x0)) * w, 40])[0], rock: rocks.map(o => [rockX(o) * w - 42, Y(o.a) - 28, 84, 46]).sort((p, q) => Math.abs(p[0] + 42 - w / 2) - Math.abs(q[0] + 42 - w / 2))[0], devil: devils.map(o => [devilX(o) * w - o.w * w / 2 - 8, Y(o.h + o.base) - 6, o.w * w + 16, Y(o.base) - Y(o.h + o.base) + 6])[0], canyon: Q.canyon ? [Math.max(0, (padC - padW / 2 - 0.16) * w), Y(alt0 * Q.canyon) - 8, Math.min(w, (padW + 0.32) * w), Y(0) - Y(alt0 * Q.canyon) + 14] : null };
          const px0 = (padC - padW / 2) * w, px1 = (padC + padW / 2) * w, py = Y(0), bl = 0.5 + 0.5 * Math.sin(now / 200);
          ctx.fillStyle = "#FFC46B"; ctx.fillRect(px0, py - 3, px1 - px0, 4);
          ctx.fillStyle = `rgba(255,196,107,${0.4 + bl * 0.6})`; ctx.beginPath(); ctx.arc(px0, py - 7, 3, 0, TAU); ctx.arc(px1, py - 7, 3, 0, TAU); ctx.fill();
          const lx = s.x * w, ly = Y(s.alt) - 12;
          scr = [lx, ly];
          ctx.save(); ctx.translate(lx, ly); if (s.t - s.hit < 0.5 && !over) ctx.rotate(Math.sin((s.t - s.hit) * 30) * 0.25 * (1 - (s.t - s.hit) * 2));
          if (s.flame > 0.05 && !over) { const fl = 10 + Math.random() * 10 * s.flame, fg = ctx.createLinearGradient(0, 8, 0, 8 + fl); fg.addColorStop(0, "#FFFFFF"); fg.addColorStop(0.4, "#FFC46B"); fg.addColorStop(1, "rgba(255,120,60,0)"); ctx.fillStyle = fg; ctx.beginPath(); ctx.moveTo(-4, 8); ctx.lineTo(4, 8); ctx.lineTo(0, 8 + fl); ctx.closePath(); ctx.fill(); }
          if (keys.has("L") && s.fuel > 0 && !over) { ctx.fillStyle = "#BFE8FF"; ctx.fillRect(14, -2, 6 + Math.random() * 5, 2); }
          if (keys.has("R") && s.fuel > 0 && !over) { ctx.fillStyle = "#BFE8FF"; ctx.fillRect(-14, -2, -6 - Math.random() * 5, 2); }
          ctx.save(); ctx.translate(0, -5.5); const lp = pic(ctx, "lander", 20); ctx.restore();
          if (!lp) {
          ctx.strokeStyle = "#D9D2C2"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-8, 4); ctx.lineTo(-13, 12); ctx.moveTo(8, 4); ctx.lineTo(13, 12); ctx.moveTo(-15, 12); ctx.lineTo(-11, 12); ctx.moveTo(11, 12); ctx.lineTo(15, 12); ctx.stroke();
          ctx.fillStyle = "#E8B84A"; ctx.fillRect(-9, -1, 18, 8);
          ctx.fillStyle = "#D8DCE4"; ctx.beginPath(); ctx.moveTo(-7, -1); ctx.lineTo(-5, -10); ctx.lineTo(5, -10); ctx.lineTo(7, -1); ctx.closePath(); ctx.fill();
          ctx.fillStyle = "#1E2A44"; ctx.fillRect(-3, -8, 6, 3);
          }
          ctx.restore();
          if (!over && s.alt - ground(s.x) < 45) { ctx.strokeStyle = "rgba(127,224,230,0.7)"; ctx.setLineDash([3, 4]); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(lx, ly + 14); ctx.lineTo(lx, Y(ground(s.x))); ctx.stroke(); ctx.setLineDash([]); }
          // a small dial with a green range: the speed down
          const MAX = LIM.vy * 3, A0 = Math.PI * 0.8, A1 = Math.PI * 2.2, down = Math.max(0, -s.vy), ang = (v) => A0 + (A1 - A0) * Math.max(0, Math.min(1, v / MAX)), cx = 12 + DR, cy = top + DR + 2;
          const arc = (x, y, r, a, b2, col, lw) => { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = "butt"; ctx.beginPath(); ctx.arc(x, y, r, a, b2); ctx.stroke(); };
          const vyOk = down < LIM.vy, late = !over && s.vy < -LIM.vy && high() < stopM() * 1.35 + 5, blink = late && Math.floor(now / 140) % 2 === 0;
          ctx.fillStyle = "rgba(5,8,18,0.88)"; ctx.beginPath(); ctx.arc(cx, cy, DR, 0, TAU); ctx.fill(); if (blink) arc(cx, cy, DR - 1, 0, TAU, "#FF6A55", 3);
          arc(cx, cy, DR * 0.82, A0, ang(LIM.vy), "#5FD08A", DR * 0.2); arc(cx, cy, DR * 0.82, ang(LIM.vy) + 0.03, ang(LIM.vy * 1.8), "#E8B95A", DR * 0.13); arc(cx, cy, DR * 0.82, ang(LIM.vy * 1.8) + 0.03, A1, "#E8604C", DR * 0.13);
          const needle = (x, y, r, a) => { ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = Math.max(2.5, r * 0.06); ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x - Math.cos(a) * r * 0.16, y - Math.sin(a) * r * 0.16); ctx.lineTo(x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78); ctx.stroke(); ctx.fillStyle = "#FFFFFF"; ctx.beginPath(); ctx.arc(x, y, r * 0.09, 0, TAU); ctx.fill(); };
          needle(cx, cy, DR, ang(down));
          ctx.textAlign = "center"; ctx.fillStyle = blink || late ? "#FF9A88" : vyOk ? "#8FE6B0" : "#FFD08A"; ctx.font = `800 12px Pretendard Variable, sans-serif`;
          ctx.fillText(late ? L("엔진!") : s.vy > 0.3 ? L("올라가요") : vyOk ? L("좋아요") : L("빨라요"), cx, cy + DR * 0.72);
          drawPadButtons(ctx, btns, keys);
          { const q = auto ? (keys.has("L") ? -1 : keys.has("R") ? 1 : 0) : stick.v, bw = stick.r + 34, live = q !== 0;   // the stick in its slot, with an arrow at each end
            ctx.fillStyle = "rgba(3,5,11,0.8)"; ctx.strokeStyle = live ? "#FFFFFF" : "#86B6FF"; ctx.lineWidth = live ? 2.5 : 1.5; ctx.beginPath(); ctx.roundRect(stick.x - bw, stick.y - 34, bw * 2, 68, 34); ctx.fill(); ctx.stroke();
            for (const d of [-1, 1]) { ctx.fillStyle = q * d > 0 ? "#FFFFFF" : "#86B6FF"; ctx.beginPath(); ctx.moveTo(stick.x + d * (bw - 9), stick.y); ctx.lineTo(stick.x + d * (bw - 19), stick.y - 8); ctx.lineTo(stick.x + d * (bw - 19), stick.y + 8); ctx.closePath(); ctx.fill(); }
            const kx = stick.x + q * (stick.r - 6), kg = ctx.createRadialGradient(kx - 8, stick.y - 10, 3, kx, stick.y, 27); kg.addColorStop(0, "#FFFFFF"); kg.addColorStop(0.5, "#C9D6EC"); kg.addColorStop(1, "#7F93B8");
            ctx.fillStyle = kg; ctx.beginPath(); ctx.arc(kx, stick.y, 26, 0, TAU); ctx.fill(); ctx.strokeStyle = "#0B1426"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(kx, stick.y, 16, 0, TAU); ctx.stroke(); }
          if (!g.started && !g.dbg.auto) startCue(ctx, w, bottom - 40, L("버튼을 누르면 내려가기 시작해요"));
        }
      };
      return g;
    }
    function startCue(ctx, w, y, text) { if (coachNow) return; subLine(ctx, text, w / 2, y + 5, w - 20); }

    // =====================================================
    // 9) ASTEROID BELT SHOOTER — hold to fire, drag to fly; a broken asteroid throws its pieces at the ship one by one,
    //    and one of the pieces is fuel or missiles, because both only last about ten seconds
    // =====================================================
    // small baked rocks. The look says how many hits are left: 1 a heap of rubble, 2 a cratered stone, 3 a sharp-edged slab, 4 an iron block
    // with a bright rim and crossed bands; the fifth is the gas pocket. The second five are the same ones, white for a moment after a hit
    let beltSpr = null;
    function beltSprites() {
      if (beltSpr || !pcReady || !PC.rock || !PC.rock2) return beltSpr;
      const poly = (x, m, f) => { x.beginPath(); for (let i = 0; i < m; i++) { const a = i * TAU / m - 0.3, q = f(i); i ? x.lineTo(Math.cos(a) * q, Math.sin(a) * q) : x.moveTo(Math.cos(a) * q, Math.sin(a) * q); } x.closePath(); };
      const tint = (x, col) => { x.save(); x.globalCompositeOperation = "source-atop"; x.fillStyle = col; x.fillRect(-60, -60, 120, 120); x.restore(); };
      const looks = [
        (x) => { for (const [a, b, q] of [[-27, -16, 19], [-4, -31, 13], [24, -18, 22], [35, 10, 12], [-33, 13, 11], [17, 26, 18], [-14, 25, 20], [-36, -1, 9], [2, 38, 9], [1, 0, 25]]) { x.save(); x.translate(a, b); x.rotate(a); pic(x, "rock2", q); x.restore(); } tint(x, "rgba(214,160,96,0.42)"); },
        (x) => { pic(x, "rock", 44); },
        (x) => { const q = [47, 34, 45, 38, 48, 33, 43], f = (i) => q[i % 7]; x.save(); poly(x, 7, f); x.clip(); pic(x, "rock", 62); tint(x, "rgba(58,84,120,0.55)");
          for (let i = 0; i < 7; i++) { const a = i * TAU / 7 - 0.3, b = (i + 1) * TAU / 7 - 0.3; x.beginPath(); x.moveTo(-5, -4); x.lineTo(Math.cos(a) * 50, Math.sin(a) * 50); x.lineTo(Math.cos(b) * 50, Math.sin(b) * 50); x.closePath(); x.fillStyle = `rgba(${i % 2 ? "205,226,255" : "8,14,30"},${[0.3, 0.34, 0.16, 0.44, 0.22, 0.3, 0.42][i]})`; x.fill(); }
          x.restore(); poly(x, 7, f); x.strokeStyle = "#A9C2E4"; x.lineWidth = 2.5; x.lineJoin = "round"; x.stroke(); },
        (x) => { const f = () => 46; x.save(); poly(x, 8, f); x.clip(); pic(x, "rock2", 66); const m = x.createLinearGradient(-40, -40, 40, 40); m.addColorStop(0, "rgba(236,242,250,0.8)"); m.addColorStop(0.45, "rgba(92,104,122,0.8)"); m.addColorStop(1, "rgba(24,30,42,0.88)"); x.fillStyle = m; x.fillRect(-60, -60, 120, 120);
          x.lineWidth = 3; x.strokeStyle = "rgba(240,246,255,0.5)"; x.beginPath(); for (const u of [-24, 0, 24]) { x.moveTo(u - 40, 40); x.lineTo(u + 40, -40); x.moveTo(u - 40, -40); x.lineTo(u + 40, 40); } x.stroke(); x.restore(); poly(x, 8, () => 43); x.strokeStyle = "#F2F6FC"; x.lineWidth = 6; x.lineJoin = "round"; x.stroke(); },
        (x) => { pic(x, "rock2", 44); tint(x, "rgba(20,8,6,0.62)"); x.lineCap = "round"; x.lineJoin = "round"; for (const [c, lw] of [["#FF7A2E", 7], ["#FFE9B0", 3]]) { x.strokeStyle = c; x.lineWidth = lw; x.beginPath(); for (const l of [[-30, -14, -12, -6, 0, 0, 12, -14, 26, -20], [0, 0, 4, 16, -6, 32], [4, 16, 24, 20]]) { x.moveTo(l[0], l[1]); for (let i = 2; i < l.length; i += 2) x.lineTo(l[i], l[i + 1]); } x.stroke(); } x.fillStyle = "#FFE9B0"; x.beginPath(); x.arc(0, 0, 8, 0, TAU); x.fill(); }];
      const mk = (f, white) => { const c = document.createElement("canvas"); c.width = c.height = 120; const x = c.getContext("2d"); x.translate(60, 60); f(x); if (white) tint(x, "rgba(255,246,228,0.8)"); return c; };
      return beltSpr = [...looks.map(f => mk(f)), ...looks.map(f => mk(f, 1))];
    }
    // twelve stages, each with something of its own. w: weights of 1- to 4-hit asteroids; bin/gas/moon/wall: chance that an arrival is that kind;
    // comet: seconds between comets; split: pieces that break again; two: pieces that take two hits; look: the picture on the start card
    const BELT_ROWS = {
      1: { w: [1, 0, 0, 0], every: 2.0, loose: 0, target: 140, look: 0, tip: L("한 번에 부서지는 돌무더기") },
      3: { w: [0.3, 0.7, 0, 0], every: 2.0, loose: 0, target: 170, look: 1, tip: L("두 번 맞아야 깨지는 돌") },
      6: { w: [0.4, 0.6, 0, 0], every: 2.0, loose: 0, comet: 3.2, target: 200, look: "comet", tip: L("옆에서 스쳐 가는 혜성") },
      8: { w: [0.15, 0.25, 0.6, 0], every: 1.9, loose: 0.2, target: 220, look: 2, tip: L("세 번 맞아야 깨지는 모난 돌") },
      11: { w: [0.3, 0.45, 0.25, 0], every: 1.9, loose: 0, split: 0.5, target: 260, look: 0, tip: L("파편이 한 번 더 쪼개져요") },
      14: { w: [0.25, 0.5, 0.25, 0], every: 2.3, loose: 0.2, bin: 0.65, target: 280, look: "bin", tip: L("서로 도는 쌍둥이 소행성") },
      17: { w: [0.1, 0.15, 0.2, 0.55], every: 1.75, loose: 0.5, two: 0.3, target: 290, look: 3, tip: L("네 번 맞아야 깨지는 쇳덩이") },
      20: { w: [0.2, 0.4, 0.3, 0.1], every: 1.3, loose: 1.1, gas: 0.35, target: 360, look: 4, tip: L("맞으면 주변까지 터지는 가스 소행성") },
      23: { w: [0.2, 0.4, 0.3, 0.1], every: 1.7, loose: 0.3, wall: 0.38, target: 270, look: "wall", tip: L("틈이 하나뿐인 돌 벽") },
      25: { w: [0, 0.4, 0.4, 0.2], every: 1.8, loose: 0.4, moon: 0.6, target: 360, look: "moon", tip: L("작은 돌을 두르고 오는 소행성") },
      28: { w: [0.2, 0.35, 0.3, 0.15], every: 1.5, loose: 0.45, comet: 1.1, bin: 0.25, gas: 0.12, target: 380, look: "comets", tip: L("쉴 새 없이 지나가는 혜성 떼") },
      30: { w: [0.15, 0.3, 0.3, 0.25], every: 1.26, loose: 0.85, comet: 2.2, split: 0.25, two: 0.15, bin: 0.14, gas: 0.12, moon: 0.13, wall: 0.1, target: 400, look: "all", tip: L("지금까지 나온 게 모두 몰려와요") }
    };
    // our own ship, painted once from the hangar's model (only from act 3 on: before that the story's probe flies)
    function beltShip() {
      if (!(save.voy && save.voy.act >= 3)) return null;
      const c = document.createElement("canvas"); c.width = c.height = 240; const x = c.getContext("2d"); x.scale(3, 3); x.beginPath(); x.arc(40, 40, 37.5, 0, TAU); x.clip();
      try { drawPlayerShip(x, 40, 40, -Math.PI / 2, 1.6, getSkin(), 0, 0.15); } catch (_) { return null; }
      return c;
    }
    // three ways open in front of the ship from time to time, each a real kind of thing in space. Two of them change (and strengthen) the weapon,
    // the third is a rest or a gamble
    const BELT_WAY = {
      nebula: { name: L("성운"), get: L("확산탄"), col: "#FF8FC8", wp: "fan" }, pulsar: { name: L("펄서"), get: L("관통탄"), col: "#7FE6FF", wp: "beam" }, magnetar: { name: L("마그네타"), get: L("유도탄"), col: "#B9A2FF", wp: "seek" },
      star: { name: L("아기별"), get: L("보급 가득"), col: "#FFD36B" }, hole: { name: L("블랙홀"), get: L("무기 +2 · 선체 -1"), col: "#FF7A5C" } };
    let beltArtC = null;
    // painted once: the two supplies, the missile in its colours, and the five ways
    function beltArt() {
      if (beltArtC) return beltArtC;
      const mk = (w, h, f) => { const c = document.createElement("canvas"); c.width = w * 3; c.height = h * 3; const x = c.getContext("2d"); x.scale(3, 3); x.translate(w / 2, h / 2); x.lineJoin = x.lineCap = "round"; f(x); return c; };
      const metal = (x, w, a = "#F4F8FF", b = "#8593AC", d = "#3B465C") => { const q = x.createLinearGradient(-w, 0, w, 0); q.addColorStop(0, d); q.addColorStop(0.28, a); q.addColorStop(0.55, b); q.addColorStop(1, d); return q; };
      const missile = (x, col, s = 1) => { x.save(); x.scale(s, s); x.fillStyle = col; for (const d of [-1, 1]) { x.beginPath(); x.moveTo(d * 2.6, 4); x.lineTo(d * 7, 10.5); x.lineTo(d * 2.6, 9); x.closePath(); x.fill(); }
        x.fillStyle = metal(x, 3.4); x.beginPath(); x.moveTo(-3.2, 9); x.lineTo(-3.2, -5); x.quadraticCurveTo(-3, -9.5, 0, -13); x.quadraticCurveTo(3, -9.5, 3.2, -5); x.lineTo(3.2, 9); x.closePath(); x.fill();
        x.save(); x.clip(); x.fillStyle = col; x.fillRect(-4, -14, 8, 7); x.fillRect(-4, 2, 8, 2); x.restore(); x.fillStyle = "#1B2436"; x.fillRect(-2.2, 9, 4.4, 1.8); x.restore(); };
      const glow = (x, r, col) => { const q = x.createRadialGradient(0, 0, r * 0.3, 0, 0, r); q.addColorStop(0, col + "AA"); q.addColorStop(1, col + "00"); x.fillStyle = q; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill(); };
      const A = { missile: {}, way: {} };
      for (const [k, col] of [["", "#FF7A3C"], ["fan", "#FF6FB5"], ["beam", "#38C6EE"], ["seek", "#9B7BFF"]]) A.missile[k] = mk(18, 30, x => missile(x, col));
      // fuel: a steel flask with a window, the liquid shining inside
      A.fuel = mk(52, 60, x => { glow(x, 26, "#46E0EC"); x.fillStyle = metal(x, 13); x.beginPath(); x.roundRect(-13, -16, 26, 37, 8); x.fill(); x.fillStyle = metal(x, 6, "#FFFFFF", "#7686A3", "#2A3448"); x.fillRect(-5, -22, 10, 6); x.beginPath(); x.roundRect(-8, -26, 16, 5, 2); x.fill();
        x.fillStyle = "#062B38"; x.beginPath(); x.roundRect(-8, -10, 16, 25, 5); x.fill(); x.save(); x.clip(); const q = x.createLinearGradient(0, -6, 0, 15); q.addColorStop(0, "#C8FDFF"); q.addColorStop(0.3, "#46E0EC"); q.addColorStop(1, "#0C8FA8"); x.fillStyle = q; x.beginPath(); x.moveTo(-9, -4); x.quadraticCurveTo(-4, -7, 0, -4); x.quadraticCurveTo(4, -1, 9, -4); x.lineTo(9, 16); x.lineTo(-9, 16); x.fill(); x.fillStyle = "#FFFFFF"; for (const [a, b, r] of [[-3, 6, 1.5], [3, 2, 1.1], [2, 10, 1.7]]) { x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); } x.restore();
        x.strokeStyle = "#EAF6FF"; x.lineWidth = 1.2; x.beginPath(); x.roundRect(-8, -10, 16, 25, 5); x.stroke(); });
      // missiles: a launcher pod with three noses showing
      A.ammo = mk(56, 60, x => { glow(x, 27, "#FFA03C"); for (const d of [-9, 0, 9]) { x.save(); x.translate(d, -7); missile(x, "#FF7A3C", 0.95); x.restore(); } x.fillStyle = metal(x, 17, "#DCE4F2", "#6E7C97", "#2B3548"); x.beginPath(); x.roundRect(-17, -4, 34, 24, 5); x.fill(); x.save(); x.beginPath(); x.rect(-17, 2, 34, 7); x.clip(); x.fillStyle = "#15120C"; x.fillRect(-17, 2, 34, 7); x.fillStyle = "#FFC23C"; for (let i = -4; i < 6; i++) { x.beginPath(); x.moveTo(i * 8 - 4, 9); x.lineTo(i * 8, 9); x.lineTo(i * 8 + 5, 2); x.lineTo(i * 8 + 1, 2); x.fill(); } x.restore(); x.strokeStyle = "#F4F8FF"; x.lineWidth = 1; x.beginPath(); x.roundRect(-17, -4, 34, 24, 5); x.stroke(); });
      const rnd = mulberry32(77);
      A.way.nebula = mk(90, 90, x => { for (let i = 0; i < 46; i++) { const a = rnd() * TAU, r = rnd() * 27, q = 8 + rnd() * 12; x.save(); x.translate(Math.cos(a) * r, Math.sin(a) * r * 0.8); glow(x, q, ["#FF6FB5", "#8A6BFF", "#FFB3DA", "#4FA8FF"][i % 4]); x.restore(); } x.fillStyle = "#FFFFFF"; for (let i = 0; i < 16; i++) { x.beginPath(); x.arc((rnd() - 0.5) * 54, (rnd() - 0.5) * 48, 0.6 + rnd(), 0, TAU); x.fill(); } });
      A.way.pulsar = mk(90, 90, x => { x.rotate(0.5); for (const d of [-1, 1]) { const q = x.createLinearGradient(0, 0, 0, d * 40); q.addColorStop(0, "#EFFFFF"); q.addColorStop(1, "rgba(80,210,255,0)"); x.fillStyle = q; x.beginPath(); x.moveTo(-2, 0); x.lineTo(-10, d * 40); x.lineTo(10, d * 40); x.lineTo(2, 0); x.fill(); } glow(x, 20, "#7FE6FF"); x.strokeStyle = "#7FE6FF"; x.lineWidth = 1.3; for (const r of [12, 20]) { x.beginPath(); x.ellipse(0, 0, r * 1.5, r * 0.55, 0, 0, TAU); x.stroke(); } x.fillStyle = "#FFFFFF"; x.beginPath(); x.arc(0, 0, 7, 0, TAU); x.fill(); });
      A.way.magnetar = mk(90, 90, x => { glow(x, 36, "#7B5CFF"); x.strokeStyle = "#CDBDFF"; x.lineWidth = 1.6; for (const d of [-1, 1]) for (const k of [12, 21, 31]) { x.beginPath(); x.moveTo(0, -7); x.bezierCurveTo(d * k * 1.25, -k * 1.15, d * k * 1.25, k * 1.15, 0, 7); x.stroke(); } const q = x.createRadialGradient(-3, -3, 1, 0, 0, 10); q.addColorStop(0, "#FFFFFF"); q.addColorStop(1, "#8D6BFF"); x.fillStyle = q; x.beginPath(); x.arc(0, 0, 9.5, 0, TAU); x.fill(); });
      A.way.star = mk(90, 90, x => { glow(x, 40, "#FFC04D"); x.fillStyle = "rgba(255,170,80,0.55)"; x.beginPath(); x.ellipse(0, 0, 36, 10, -0.3, 0, TAU); x.fill(); const q = x.createRadialGradient(-4, -4, 2, 0, 0, 18); q.addColorStop(0, "#FFFFFF"); q.addColorStop(0.5, "#FFE9A6"); q.addColorStop(1, "#FFA938"); x.fillStyle = q; x.beginPath(); x.arc(0, 0, 17, 0, TAU); x.fill(); });
      A.way.hole = mk(90, 90, x => { glow(x, 40, "#FF7A3C"); const q = x.createLinearGradient(-38, 0, 38, 0); q.addColorStop(0, "#7A2410"); q.addColorStop(0.35, "#FFE3B0"); q.addColorStop(1, "#C24A1C"); x.strokeStyle = q; x.lineWidth = 4; x.beginPath(); x.arc(0, 0, 20, 0, TAU); x.stroke(); x.fillStyle = "#000000"; x.beginPath(); x.arc(0, 0, 18, 0, TAU); x.fill(); x.lineWidth = 6; x.beginPath(); x.ellipse(0, 3, 37, 6, 0, 0, Math.PI); x.stroke(); });
      return beltArtC = A;
    }
    function beltGame(n) {
      const k = (n - 1) / 29, HP = 5, CAP = 64;
      const M = BELT_ROWS[n] || BELT_ROWS[Object.keys(BELT_ROWS).map(Number).reduce((a, b) => Math.abs(b - n) < Math.abs(a - n) ? b : a)];
      const target = Math.round(M.target * (1.3 - 0.15 * k) / 10) * 10, every = M.every * 0.92, loose = M.loose, split = M.split || 0, aim = 135 + 84 * k, fall = 62 + 48 * k, burn = 100 / (12 - 2 * k);
      const s = { x: 0, y: 0, tx: 0, ty: 0, hp: HP, score: 0, fuel: 100, ammo: 100, rocks: [], items: [], shots: [], rings: [], inv: 0, held: false, big: 0.2, small: 2, fire: 0, need: 0, gap: 0, shake: 0, t: 0, idle: 0, comets: [], comet: M.comet ? 2.5 : 0, wp: "", lv: 0, way: null, wayIn: 5, flash: 0, used: 0 };
      const ship = beltShip(), streaks = Array.from({ length: 26 }, () => [Math.random(), Math.random(), 0.4 + Math.random() * 0.6]);
      let W = 390, H = 600, main = null, ox = 0, oy = 0, dirty = 0, beat = 0;
      const R = (a, b) => a + Math.random() * (b - a), heat = () => Math.min(1, s.score / target);
      const place = (x, y) => { s.tx = Math.max(22, Math.min(W - 22, x)); s.ty = Math.max(H * 0.42, Math.min(H - 40, y)); };
      const end = (won, msg) => { if (g.done) return; g.done = true; if (msg) g.failMsg = msg; syncSubHud(); subFinish(won); };
      // the lower of the two supplies is the likelier one
      const item = (x, y, vx, vy, wait) => { const lowFuel = s.fuel < s.ammo; const kind = Math.random() < 0.72 ? (lowFuel ? "fuel" : "ammo") : (lowFuel ? "ammo" : "fuel"); s.items.push({ kind, x, y, vx, vy, wait, r: 14 }); };
      const rock = (x, y, r, vx, vy, hp, o) => { if (s.rocks.length < CAP) s.rocks.push(Object.assign({ x, y, r, vx, vy, hp, max: hp, rot: R(0, 6), vr: R(-2, 2), wait: 0, hit: 0, size: 0 }, o)); };
      const strength = () => { let q = Math.random() * M.w.reduce((a, b) => a + b, 0); for (let i = 0; i < 4; i++) if ((q -= M.w[i]) <= 0 && M.w[i]) return i + 1; return 2; };
      function smash(o) {
        if (o.dead) return; o.dead = true; s.rings.push({ x: o.x, y: o.y, r: o.r, t: 0 });
        const was = Math.floor(s.score / 120); s.score += o.size === 2 ? 3 + o.max : o.size === 1 ? 2 : o.max; dirty = 1;
        if (Math.floor(s.score / 120) > was && s.hp < HP && s.score < target) { s.hp++; subFloat(s.x, s.y - 58, L("선체 +1"), "#A9F0AE"); sfx.star(1); }   // every hundred and twenty points mend one plate
        if (SG.fx.length < 120) subBurst(o.x, o.y, o.size === 2 ? "#FFC07A" : "#E8D3B4", o.size === 2 ? 14 : 5, o.size === 2 ? 170 : 90);
        if (o.size === 2) { sfx.boom(); haptic(18, 1); s.shake = Math.max(s.shake, 0.16); } else sfx.tone(170, 0.09, "triangle", 0.03);
        // whatever was circling it (or with it) is let go
        if (o.orb) { let j = 0; for (const q of s.rocks) if (q !== o && !q.dead && q.orb && q.orb.c === o.orb.c && (o.size === 2)) { q.orb = null; if (q.size === 2) { q.vx = R(-35, 35); q.vy = fall; } else q.wait = 0.25 + 0.16 * j++; } }
        if (o.gas) {   // a gas pocket: the blast breaks everything near it and leaves one supply behind
          s.rings.push({ x: o.x, y: o.y, r: 74, t: 0 }); s.shake = 0.25; sfx.impact(); item(o.x, o.y, 0, 20, 0.6);
          for (const q of s.rocks.slice()) if (!q.dead && Math.hypot(q.x - o.x, q.y - o.y) < 118 + q.r) smash(q);
          return;
        }
        if (o.size === 0) return;
        // about one piece in five is a supply, flying at the ship with the others
        const cnt = o.size === 2 ? 5 + Math.round(k * 2) : 3, a0 = R(0, 6), gifts = new Set(); if (o.size === 2) { gifts.add(Math.floor(Math.random() * cnt)); if (Math.random() < cnt / 5 - 1) gifts.add(Math.floor(Math.random() * cnt)); }
        for (let i = 0; i < cnt; i++) {
          const a = a0 + i * TAU / cnt, v = o.size === 2 ? 95 : 70, wait = 0.38 + i * (0.24 - 0.12 * k), vx = Math.cos(a) * v, vy = Math.sin(a) * v;
          if (gifts.has(i)) { item(o.x, o.y, vx, vy, wait); continue; }
          const mid = o.size === 2 && Math.random() < split, hard = mid || Math.random() < (M.two || 0);
          rock(o.x + Math.cos(a) * o.r * 0.4, o.y + Math.sin(a) * o.r * 0.4, mid ? R(15, 18) : hard ? 12 : R(8, 11 + 2 * k), vx, vy, hard ? 2 : 1, { size: mid ? 1 : 0, wait, vr: R(-6, 6) });
        }
      }
      // one arrival: plain, a circling pair, a gas pocket, one with small moons, or a wall with a gap
      function arrive(h01) {
        let q = Math.random(); const kind = ["bin", "gas", "moon", "wall"].find(z => (q -= M[z] || 0) < 0) || "one", vy = fall * R(0.85, 1.2) * (1 + 0.25 * h01), r = R(25, 34 + 5 * k);
        if (kind === "wall") {
          const m = Math.max(6, Math.round(W / 46)), gap = 1 + Math.floor(Math.random() * (m - 2)), cw = W / m;
          for (let i = 0; i < m; i++) if (i !== gap) rock((i + 0.5) * cw, -30, cw * 0.4, 0, 105, Math.random() < 0.5 ? 2 : 1, { size: 0, vr: R(-1, 1) });
          s.items.push({ kind: s.fuel < s.ammo ? "fuel" : "ammo", x: (gap + 0.5) * cw, y: -30, vx: 0, vy: 105, wait: 0, r: 14 }); s.big += 1; return;
        }
        if (kind === "gas") { rock(R(40, W - 40), -34, 27, R(-14, 14), vy, 1, { size: 2, gas: 1, vr: R(-0.8, 0.8) }); return; }
        if (kind === "one") { rock(R(r, W - r), -r, r, R(-14, 14) * (1 + 2 * k), vy, strength(), { size: 2, vr: R(-0.9, 0.9) }); return; }
        const c = { x: R(86, W - 86), y: -90, vx: 0, vy: vy * 0.9, t: s.t }, sp = (Math.random() < 0.5 ? -1 : 1) * (kind === "bin" ? 1.9 : 1.6);
        if (kind === "bin") for (let i = 0; i < 2; i++) rock(c.x, c.y, 24, 0, 0, strength(), { size: 2, orb: { c, a: i * Math.PI, R: 36, sp }, vr: R(-1, 1) });
        else { rock(c.x, c.y, 28, 0, 0, Math.max(2, strength()), { size: 2, orb: { c, a: 0, R: 0, sp }, vr: 0.5 }); for (let i = 0; i < 6; i++) rock(c.x, c.y, 10, 0, 0, 1, { size: 0, orb: { c, a: i * TAU / 6, R: 54, sp }, vr: 2 }); }
      }
      // a loose piece waits a moment, then flies straight at where the ship is now
      const launch = (o, v) => { const d = Math.hypot(s.x - o.x, s.y - o.y) || 1; if (o.y > s.y - 40) { o.vy = v; o.vx *= 0.5; return; } o.vx = (s.x - o.x) / d * v; o.vy = Math.max(60, (s.y - o.y) / d * v); };
      const drift = (o, dt, v) => { if (o.wait > 0) { o.wait -= dt; const f = Math.exp(-dt * 2.4); o.vx *= f; o.vy *= f; if (o.wait <= 0) launch(o, v); } o.x += o.vx * dt; o.y += o.vy * dt; };
      function hurt() {
        s.hp--; s.inv = 1.3; s.shake = 0.3; dirty = 1; haptic(80, 2); sfx.impact(); subBurst(s.x, s.y, "#FF9A88", 14, 150);
        s.flash = 0.45; subFloat(s.x, s.y - 50, s.lv > 0 ? L("선체 -1 · 무기 -1") : L("선체 -1"), "#FF9A88"); if (s.lv > 0 && --s.lv === 0) s.wp = "";
        if (s.hp <= 0) { subBurst(s.x, s.y, "#FFC46B", 30, 240); sfx.boom(); end(false, L`부딪혀서 부서졌어요. ${s.score}점까지 갔어요.`); }
      }
      // one volley costs the same whatever the weapon
      function volley() {
        const L0 = s.lv, add = (dx, vx, o) => s.shots.push(Object.assign({ x: s.x + dx, y: s.y - 26, vx, vy: -640, k: s.wp, dmg: 1, left: 0 }, o));
        if (s.wp === "fan") for (const a of [[-0.05, 0.05], [-0.16, 0, 0.16], [-0.3, -0.14, 0, 0.14, 0.3]][L0 - 1]) add(a * 60, a * 640);
        else if (s.wp === "beam") add(0, 0, { vy: -860, left: L0, dmg: L0 > 1 ? 2 : 1, met: new Set() });
        else if (s.wp === "seek") for (let i = 0; i < L0; i++) add((i - (L0 - 1) / 2) * 16, (i - (L0 - 1) / 2) * 120, { vy: -470 });
        else add(0, 0);
      }
      const WAYS = ["nebula", "pulsar", "magnetar"];
      function openWays() { const w3 = WAYS.slice().sort(() => Math.random() - 0.5).slice(0, 2); w3.splice(Math.floor(Math.random() * 3), 0, s.hp > 2 && s.lv < 3 && Math.random() < 0.5 ? "hole" : "star"); s.way = { y: -60, k: w3 }; sfx.tone(520, 0.25, "sine", 0.04); }
      function takeWay(k) {
        const D = BELT_WAY[k]; sfx.star(2); haptic(30, 1); s.rings.push({ x: s.x, y: s.y, r: 46, t: 0 }); subBurst(s.x, s.y, D.col, 22, 190); s.used++;
        if (k === "star") { s.fuel = s.ammo = 100; subFloat(s.x, s.y - 54, L("연료와 미사일 가득!"), D.col); return; }
        if (k === "hole") { s.hp--; dirty = 1; s.shake = 0.4; s.wp = s.wp || ["fan", "beam", "seek"][Math.floor(Math.random() * 3)]; s.lv = Math.min(3, s.lv + 2); subFloat(s.x, s.y - 54, L`무기 ${s.lv}단계 · 선체 -1`, D.col); return; }
        s.wp = D.wp; s.lv = Math.min(3, s.lv + 1); subFloat(s.x, s.y - 54, L`${D.get} ${s.lv}단계`, D.col);
      }
      function step(dt) {
        s.flash = Math.max(0, s.flash - dt);
        if (s.way) { const y0 = s.way.y; s.way.y += 120 * dt; if (y0 < s.y && s.way.y >= s.y) { takeWay(s.way.k[Math.max(0, Math.min(2, Math.floor(s.x / W * 3)))]); s.way = null; s.wayIn = 11; } }
        else if ((s.wayIn -= dt) <= 0) openWays();
        const h01 = heat(); s.t += dt; s.inv = Math.max(0, s.inv - dt); s.shake = Math.max(0, s.shake - dt); s.gap -= dt;
        const f = 1 - Math.exp(-dt * 26); s.x += (s.tx - s.x) * f; s.y += (s.ty - s.y) * f;
        s.fuel -= burn * dt;
        if (s.fuel <= 0) { s.fuel = 0; end(false, L`연료가 떨어졌어요. ${s.score}점까지 갔어요.`); return; }
        // firing: ten seconds of missiles
        s.fire -= dt; s.idle = s.held ? 0 : s.idle + dt;
        if (s.held && s.fire <= 0) {
          if (s.ammo > 0) { s.fire = 0.125; s.ammo = Math.max(0, s.ammo - 1.25); volley(); if (beat++ % 2 === 0) sfx.tone(620, 0.05, "triangle", 0.014); if (s.ammo <= 0) { subFloat(s.x, s.y - 46, L("미사일 없음"), "#FFB06A"); sfx.tone(200, 0.2, "sine", 0.05); s.need = 0.9; } }
          else s.fire = 0.05;
        }
        // never stuck: with no missiles left a crate always comes, and a low tank gets one now and then
        s.need -= dt;
        if (s.ammo <= 0 && s.need <= 0 && !s.items.some(i => i.kind === "ammo")) { s.items.push({ kind: "ammo", x: R(0.2, 0.8) * W, y: -20, vx: 0, vy: 210, wait: 0, r: 14 }); s.need = 1.5; }
        if (s.fuel < 45 && s.gap <= 0 && !s.items.some(i => i.kind === "fuel")) { s.items.push({ kind: "fuel", x: R(0.12, 0.88) * W, y: -20, vx: 0, vy: 230, wait: 0, r: 14 }); s.gap = 4 + 2 * k; }
        // arrivals
        s.big -= dt; s.small -= dt;
        if (s.big <= 0) { s.big = every * R(0.8, 1.2) / (1 + 0.5 * h01 + 0.16 * s.lv); arrive(h01); }
        if (loose && s.small <= 0) { s.small = R(0.7, 1.3) / (loose * (1 + 0.8 * h01)); const o = { x: R(0, W), y: -14, vx: 0, vy: 0 }; launch(o, aim * R(0.9, 1.2)); rock(o.x, o.y, R(9, 14), o.vx + R(-30, 30), o.vy, 1, { size: 0, vr: R(-4, 4) }); }
        if (M.comet && (s.comet -= dt) <= 0) { s.comet = M.comet * R(0.7, 1.2); const L0 = Math.random() < 0.5, y = R(0.08, 0.5) * H; s.comets.push({ left: L0, y, t: 0.75 }); }
        for (const c of s.comets) if ((c.t -= dt) <= 0 && !c.dead) { c.dead = true; const v = 300 + 60 * k; rock(c.left ? -14 : W + 14, c.y, 12, c.left ? v : -v, R(110, 210), 1, { size: 0, comet: 1, vr: 5 }); sfx.tone(300, 0.18, "sine", 0.02); }
        s.comets = s.comets.filter(c => !c.dead);
        for (const b of s.shots) {
          if (b.k === "seek") {   // turns towards the nearest rock ahead of it
            let q = null, best = 1e9; for (const o of s.rocks) if (!o.dead && o.y > 0 && o.y < b.y + 20) { const d = Math.hypot(o.x - b.x, o.y - b.y) - o.size * 40; if (d < best) { best = d; q = o; } }
            if (q) { const v = 520, want = Math.atan2(q.y - b.y, q.x - b.x), at = Math.atan2(b.vy, b.vx); let da = want - at; da = Math.atan2(Math.sin(da), Math.cos(da)); const a = at + Math.max(-5 * dt, Math.min(5 * dt, da)); b.vx = Math.cos(a) * v; b.vy = Math.sin(a) * v; } }
          b.x += b.vx * dt; b.y += b.vy * dt; }
        for (const o of s.rocks) {
          if (o.orb) { const u = o.orb, a = u.a + (s.t - u.c.t) * u.sp, x = u.c.x + Math.cos(a) * u.R, y = u.c.y + u.c.vy * (s.t - u.c.t) + Math.sin(a) * u.R; o.vx = (x - o.x) / dt; o.vy = (y - o.y) / dt; if (Math.abs(o.vy) > 400) o.vx = o.vy = 0; o.x = x; o.y = y; } else drift(o, dt, aim * (0.9 + 0.35 * h01));
          o.rot += o.vr * dt; o.hit = Math.max(0, o.hit - dt);
          for (const b of s.shots) if (!b.dead && b.y > -10 && Math.abs(b.x - o.x) < o.r + 4 && Math.abs(b.y - o.y) < o.r + (b.k === "beam" ? 12 : 7) && !(b.met && b.met.has(o))) { if (b.left > 0) { b.left--; b.met.add(o); } else b.dead = true; o.hp -= b.dmg; o.hit = 0.06; if (o.hp <= 0) { smash(o); break; } o.r *= 0.95; if (SG.fx.length < 120) subBurst(b.x, o.y + o.r * 0.7, "#D9E2F0", 4, 80); }
          if (o.dead) continue; if (!s.inv && !g.done && Math.hypot(o.x - s.x, o.y - s.y) < o.r * 0.85 + 8) { o.dead = true; s.rings.push({ x: o.x, y: o.y, r: o.r, t: 0 }); hurt(); if (g.done) break; }
        }
        for (const i of s.items) {
          drift(i, dt, 165 + 30 * k); const d = Math.hypot(i.x - s.x, i.y - s.y);
          if (d < 74 && i.wait <= 0) { i.x += (s.x - i.x) / d * 260 * dt; i.y += (s.y - i.y) / d * 260 * dt; }
          if (d < 32) { i.dead = true; if (i.kind === "fuel") { s.fuel = Math.min(100, s.fuel + 38); subFloat(i.x, i.y - 22, L("연료 +"), "#8FE9EE"); } else { s.ammo = Math.min(100, s.ammo + 38); subFloat(i.x, i.y - 22, L("미사일 +"), "#FFC98A"); } sfx.coin(); haptic(12, 1); }
        }
        for (const r of s.rings) r.t += dt;
        const out = (o) => o.dead || o.y > H + 50 || o.x < -70 || o.x > W + 70 || o.y < -120;
        s.rocks = s.rocks.filter(o => !out(o)); s.items = s.items.filter(o => !out(o)); s.shots = s.shots.filter(b => !b.dead && b.y > -14 && b.y < H + 20 && b.x > -20 && b.x < W + 20); s.rings = s.rings.filter(r => r.t < 0.3);
        if (!g.done && s.score >= target) { for (const o of s.rocks) { s.rings.push({ x: o.x, y: o.y, r: o.r, t: 0 }); if (SG.fx.length < 160) subBurst(o.x, o.y, "#FFC07A", 5, 120); } s.rocks = []; s.items = []; s.way = null; s.held = false; sfx.boom(); end(true); }
      }
      // fuel: a glass tube with the liquid moving in it. Missiles: ten of them in a rack, used up one by one. Hull: five plates
      const glass = (ctx, x, y, w, h) => { ctx.fillStyle = "#0A1222"; ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2.6); ctx.fill(); };
      function fuelTube(ctx, x, y, w, v, now) {
        const h = 24, low = v < 25, blink = low && Math.floor(now / 220) % 2, r = h / 2.6; glass(ctx, x, y, w, h); ctx.save(); ctx.beginPath(); ctx.roundRect(x + 2, y + 2, w - 4, h - 4, r - 1); ctx.clip();
        const e = x + 2 + (w - 4) * v / 100, q = ctx.createLinearGradient(0, y, 0, y + h); if (low) { q.addColorStop(0, blink ? "#FFE3DA" : "#FFB09E"); q.addColorStop(1, "#C93A28"); } else { q.addColorStop(0, "#C8FDFF"); q.addColorStop(0.4, "#46E0EC"); q.addColorStop(1, "#0B7F98"); }
        ctx.fillStyle = q; ctx.beginPath(); ctx.moveTo(x, y); for (let i = 0; i <= 6; i++) ctx.lineTo(e + Math.sin(now / 160 + i * 1.1) * 2.2, y + h * i / 6); ctx.lineTo(x, y + h); ctx.fill();
        ctx.fillStyle = "#FFFFFF"; for (let i = 0; i < 6; i++) { const u = (now / 2600 + i * 0.17) % 1, bx = x + u * w; if (bx < e - 4) { ctx.beginPath(); ctx.arc(bx, y + 8 + (i * 5) % 12, 1.2, 0, TAU); ctx.fill(); } }
        ctx.fillStyle = "rgba(255,255,255,0.35)"; ctx.fillRect(x + 6, y + 4, w - 12, 2.5); ctx.restore();
        ctx.strokeStyle = low ? "#FF9A88" : "#BFD4F2"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.stroke(); for (const u of [0.25, 0.5, 0.75]) { ctx.beginPath(); ctx.moveTo(x + w * u, y + h - 6); ctx.lineTo(x + w * u, y + h - 1); ctx.stroke(); }
      }
      function missileRack(ctx, x, y, w, v, now) {
        const h = 24, low = v < 25, A = beltArt(), img = A.missile[s.wp] || A.missile[""], cw = (w - 8) / 10; glass(ctx, x, y, w, h);
        for (let i = 0; i < 10; i++) { const f = Math.max(0, Math.min(1, v / 10 - i)); ctx.fillStyle = "#24314C"; ctx.fillRect(x + 4 + cw * i + cw / 2 - 1, y + 7, 2, 11); if (f > 0) { ctx.save(); ctx.translate(x + 4 + cw * (i + 0.5), y + h / 2); if (f < 1) ctx.scale(1, 0.55 + 0.45 * f); ctx.drawImage(img, -6.4, -10.6, 12.8, 21.2); ctx.restore(); } }
        ctx.strokeStyle = low && Math.floor(now / 220) % 2 ? "#FF7A66" : low ? "#FF9A88" : "#BFD4F2"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2.6); ctx.stroke();
      }
      function hullPlates(ctx, x, y) {
        for (let i = 0; i < HP; i++) { const on = i < s.hp, a = x + i * 19; ctx.beginPath(); ctx.moveTo(a, y); ctx.lineTo(a + 15, y); ctx.lineTo(a + 15, y + 8); ctx.quadraticCurveTo(a + 14, y + 14, a + 7.5, y + 17); ctx.quadraticCurveTo(a + 1, y + 14, a, y + 8); ctx.closePath();
          if (on) { const q = ctx.createLinearGradient(a, y, a + 15, y + 17); q.addColorStop(0, s.hp <= 1 ? "#FFD2C8" : "#F4F8FF"); q.addColorStop(1, s.hp <= 1 ? "#E0503C" : "#6F9BE0"); ctx.fillStyle = q; } else ctx.fillStyle = "#0A1222"; ctx.fill(); ctx.strokeStyle = on ? "#FFFFFF" : "#5B719C"; ctx.lineWidth = 1.2; ctx.stroke();
          if (!on) { ctx.beginPath(); ctx.moveTo(a + 9, y + 1); ctx.lineTo(a + 5, y + 7); ctx.lineTo(a + 10, y + 9); ctx.lineTo(a + 6, y + 15); ctx.stroke(); } }
      }
      const g = {
        goal: L`소행성을 부숴 ${target}점을 모아요 · 부딪히면 선체 한 칸이 깨져요`,
        failMsg: L("더 날 수 없어요."),
        hud: () => L`${s.score}/${target}점 · 선체 ${s.hp}/${HP}`,
        hint: (w, h) => ({ x0: w * 0.3, y0: h - 80, x1: w * 0.7, y1: h - 80, text: L("누르고 있으면 쏘고, 끌면 움직여요"), ty: Math.max(h * 0.54, h * 0.27 + 86) }),
        stars: () => s.hp >= HP - 1 ? 3 : s.hp >= 2 ? 2 : 1,
        meter: () => ({ big: s.score, unit: L`/ ${target}점`, side: L`선체 ${s.hp}/${HP}`, frac: heat(), low: s.hp <= 1 }),
        rules: () => [L("선체 4칸 이상"), L("선체 2칸 이상"), L("목표 점수 채우기")],
        starTip: L("별 3개: 선체를 4칸 이상 남기고 목표 점수 채우기."),
        doneNote: L("실제 소행성대는 소행성 사이가 평균 100만 km 안팎으로 멀어서, 탐사선이 부딪힐 일은 거의 없어요. 1972~73년 파이어니어 10호가 처음 무사히 건넜어요."),
        dbg: { M, at: () => s.x ? { w: W, h: H } : null, s, target, auto: null, openWays, takeWay, hurt },
        // the ship moves as much as the finger does, so the finger never has to cover it
        pdown(id, x, y) { subTouched(); g.started = true; main = id; s.held = true; ox = s.tx - x; oy = s.ty - y; },
        pmove(id, x, y) { if (id !== main || !s.held) return; const ux = x + ox, uy = y + oy; place(ux, uy); ox = s.tx - x; oy = s.ty - y; },
        pup(id) { if (id === undefined || id === main) { s.held = false; main = null; } },
        draw(ctx, w, h, now) {
          if (!s.x) { s.x = s.tx = w / 2; s.y = s.ty = h - 84; } W = w; H = h;
          let dt = g.last && now > g.last && !SG.hold ? Math.min(0.1, (now - g.last) / 1000) * SG.slow : 0; g.last = now;
          const run = (g.started || g.dbg.auto) && !g.done;
          if (run && g.dbg.auto) { const a = g.dbg.auto(s, w, h); place(a.x, a.y); s.held = a.fire !== false; }
          const sky = dt * (run ? 1 : 0.3);
          if (run) { while (dt > 0.0001 && !g.done) { const d = Math.min(1 / 60, dt); step(d); dt -= d; } } else if (g.done) { for (const r of s.rings) r.t += dt; s.rings = s.rings.filter(r => r.t < 0.3); }
          if (dirty && now - (g.hudT || 0) > 90) { dirty = 0; g.hudT = now; syncSubHud(); }
          ctx.save(); if (s.shake > 0) ctx.translate(Math.sin(now / 11) * s.shake * 14, Math.cos(now / 13) * s.shake * 14);
          ctx.fillStyle = "#AFC3E6"; for (const q of streaks) { q[1] += sky * q[2] * 0.42; if (q[1] > 1) { q[1] = 0; q[0] = Math.random(); } ctx.fillRect(q[0] * w, q[1] * h, 1.2, 5 + q[2] * 9); }
          const S = beltSprites(), stone = (o) => S[(o.gas ? 4 : Math.max(0, Math.min(3, o.hp - 1))) + (o.hit > 0 ? 5 : 0)];
          for (const o of s.rocks) if (o.comet) { const v = Math.hypot(o.vx, o.vy) || 1, ux = o.vx / v, uy = o.vy / v; ctx.fillStyle = "#9FD4F2"; ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.moveTo(o.x - uy * 9, o.y + ux * 9); ctx.lineTo(o.x + uy * 9, o.y - ux * 9); ctx.lineTo(o.x - ux * 74, o.y - uy * 74); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; }
          for (const c of s.comets) if (Math.floor(c.t * 9) % 2 === 0) { const x = c.left ? 8 : w - 8, z = c.left ? 1 : -1; ctx.fillStyle = "#BFE6FF"; ctx.beginPath(); ctx.moveTo(x, c.y - 13); ctx.lineTo(x + 15 * z, c.y); ctx.lineTo(x, c.y + 13); ctx.closePath(); ctx.fill(); }
          for (const o of s.rocks) {
            const c = Math.cos(o.rot), n1 = Math.sin(o.rot); ctx.save(); ctx.transform(c, n1, -n1, c, o.x, o.y);
            if (S) { const d = o.r * 2.62; ctx.drawImage(stone(o), -d / 2, -d / 2, d, d); } else { ctx.fillStyle = "#8A7B6C"; ctx.beginPath(); ctx.arc(0, 0, o.r, 0, TAU); ctx.fill(); }
            ctx.restore();
          }
          const ART = beltArt();
          if (s.way) {   // the three ways, side by side
            const y = s.way.y, w3 = w / 3, now3 = Math.max(0, Math.min(2, Math.floor(s.x / w * 3)));
            s.way.k.forEach((k, i) => { const D = BELT_WAY[k], x = w3 * (i + 0.5), on = i === now3, q = Math.min(88, w3 * 0.72) * (on ? 1.08 : 1);
              ctx.strokeStyle = D.col; ctx.lineWidth = on ? 3 : 1.5; ctx.beginPath(); ctx.ellipse(x, y, w3 * 0.44, 40, 0, 0, TAU); ctx.stroke(); ctx.drawImage(ART.way[k], x - q / 2, y - q / 2, q, q);
              ctx.textAlign = "center"; ctx.fillStyle = "#FFFFFF"; ctx.strokeStyle = "#05070F"; ctx.lineWidth = 4; ctx.lineJoin = "round"; ctx.font = `800 ${w < 350 ? 12 : 13}px Pretendard Variable, sans-serif`; const t1 = D.wp ? L`${D.get} +1` : D.get; ctx.strokeText(D.name, x, y - 46); ctx.fillText(D.name, x, y - 46); ctx.strokeText(t1, x, y + 58); ctx.fillStyle = D.col; ctx.fillText(t1, x, y + 58); });
          }
          // missiles with their fire; the piercing ones are bolts of light
          for (const b of s.shots) {
            if (b.k === "beam") { ctx.lineCap = "round"; ctx.strokeStyle = "#38C6EE"; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(b.x, b.y - 14); ctx.lineTo(b.x, b.y + 22); ctx.stroke(); ctx.strokeStyle = "#F2FFFF"; ctx.lineWidth = 3; ctx.stroke(); continue; }
            const a = Math.atan2(b.vx, -b.vy), fl = 9 + (now + b.y * 3) % 60 / 9; ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(a); ctx.fillStyle = "#FF8A3C"; ctx.beginPath(); ctx.moveTo(-3, 9); ctx.lineTo(3, 9); ctx.lineTo(0, 10 + fl); ctx.closePath(); ctx.fill(); ctx.fillStyle = "#FFF3C8"; ctx.beginPath(); ctx.moveTo(-1.6, 9); ctx.lineTo(1.6, 9); ctx.lineTo(0, 10 + fl * 0.55); ctx.closePath(); ctx.fill(); ctx.drawImage(ART.missile[b.k] || ART.missile[""], -8, -13.3, 16, 26.6); ctx.restore();
          }
          for (const r of s.rings) { const p = r.t / 0.3; if (p < 0.4) { ctx.globalAlpha = 1 - p * 2; ctx.fillStyle = "#FFE9C4"; ctx.beginPath(); ctx.arc(r.x, r.y, r.r * (0.7 + p), 0, TAU); ctx.fill(); } ctx.globalAlpha = 1 - p; ctx.strokeStyle = "#FFC07A"; ctx.lineWidth = 2.5 * (1 - p) + 0.5; ctx.beginPath(); ctx.arc(r.x, r.y, r.r * (0.9 + p * 1.1), 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; }
          // supplies: a flask of fuel or a pod of missiles, swaying a little
          for (const i of s.items) { const im = i.kind === "fuel" ? ART.fuel : ART.ammo, q = 1 + Math.sin(now / 170) * 0.05; ctx.save(); ctx.translate(i.x, i.y); ctx.rotate(Math.sin(now / 330 + i.x) * 0.16); ctx.scale(q, q); ctx.drawImage(im, -im.width / 6 * 0.9, -im.height / 6 * 0.9, im.width / 3 * 0.9, im.height / 3 * 0.9); ctx.restore(); }
          if (s.hp > 0 && !(s.inv && Math.floor(now / 90) % 2)) {
            if (s.hp <= 2) for (let i = 0; i < 4; i++) { const u = (now / 700 + i / 4) % 1; ctx.fillStyle = `rgba(150,160,180,${0.6 * (1 - u)})`; ctx.beginPath(); ctx.arc(s.x + Math.sin(i * 3 + now / 300) * 6, s.y + 8 + u * 46, 3 + u * 8, 0, TAU); ctx.fill(); }   // a battered ship trails smoke
            ctx.save(); ctx.translate(s.x, s.y);
            if (ship) ctx.drawImage(ship, -40, -40, 80, 80);
            else {
              if (!g.done || s.fuel > 0) { ctx.fillStyle = "#FFC46B"; ctx.beginPath(); ctx.moveTo(-4, 14); ctx.lineTo(4, 14); ctx.lineTo(0, 24 + (now % 90) / 11); ctx.closePath(); ctx.fill(); }
              ctx.rotate(-Math.PI / 2); if (!pic(ctx, "probe", 25)) { ctx.fillStyle = "#E8B84A"; ctx.fillRect(-10, -8, 20, 16); }
            }
            ctx.restore();
          }
          ctx.restore();
          if (!g.started && !g.dbg.auto && S) {   // the start card: what is new in this stage
            const y = h * 0.27, put = (i, x, yy, q) => ctx.drawImage(S[i], x - q, yy - q, q * 2, q * 2), tail = (x, yy) => { ctx.fillStyle = "#6E9DBD"; ctx.beginPath(); ctx.moveTo(x - 5, yy - 9); ctx.lineTo(x + 5, yy + 9); ctx.lineTo(x - 62, yy + 24 - 50); ctx.closePath(); ctx.fill(); put(0, x, yy, 17); }, u = M.look, m = w / 2;
            if (typeof u === "number") put(u, m, y, 46); else if (u === "comet") tail(m + 20, y); else if (u === "comets") { tail(m - 40, y - 12); tail(m + 28, y + 14); tail(m + 96, y - 14); }
            else if (u === "bin") { put(1, m - 34, y - 8, 36); put(2, m + 34, y + 8, 36); } else if (u === "wall") { for (let i = 0; i < 7; i++) if (i !== 4) put(i % 2, m + (i - 3) * 38, y, 21); }
            else if (u === "moon") { put(3, m, y, 38); for (let i = 0; i < 6; i++) put(0, m + Math.cos(i * TAU / 6) * 58, y + Math.sin(i * TAU / 6) * 58 * 0.7, 14); } else for (let i = 0; i < 5; i++) put(i, m + (i - 2) * 58, y, 30);
            ctx.font = "800 15px Pretendard Variable, sans-serif"; ctx.textAlign = "center"; ctx.fillStyle = "#F4F8FF"; ctx.fillText(M.tip, m, y + 66);
          }
          if (s.flash > 0) { const q = ctx.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, h * 0.72); q.addColorStop(0, "rgba(255,60,40,0)"); q.addColorStop(1, `rgba(255,60,40,${s.flash * 1.3})`); ctx.fillStyle = q; ctx.fillRect(0, 0, w, h); }
          const gw = Math.min(170, (w - 40) / 2); fuelTube(ctx, 14, 8, gw, s.fuel, now); missileRack(ctx, w - 14 - gw, 8, gw, s.ammo, now); hullPlates(ctx, 15, 40);
          if (s.lv > 0) { const D = Object.values(BELT_WAY).find(z => z.wp === s.wp); ctx.textAlign = "right"; ctx.font = "800 13px Pretendard Variable, sans-serif"; ctx.fillStyle = D.col; ctx.fillText(L`${D.get} ${s.lv}단계`, w - 15, 53); }
          if (!SG.hint && !g.done && !g.dbg.auto) { if (!g.started) startCue(ctx, w, Math.max(h * 0.5, h * 0.27 + 104), L("화면을 누르고 있으면 출발해요")); else if (!s.held && s.idle > 0.7) startCue(ctx, w, h * 0.5, L("누르고 있어야 쏘고 움직여요")); }
        }
      };
      return g;
    }

    // input on the mini-game canvas: swipes (merge), taps, presses and drags
    function subInput() {
      const cv = $("sg-canvas"); if (!cv) return;
      let p0 = null;
      // the piloting games take every finger separately (hold the engine and tap a side jet at once)
      const multi = () => SG.game && SG.game.pdown;
      cv.addEventListener("pointerdown", e => { if (multi()) { if (SG.hold === 1) return; SG.hold = 0; if (!SG.game.over) SG.game.pdown(e.pointerId, e.offsetX, e.offsetY); try { cv.setPointerCapture(e.pointerId); } catch (_) {} return; } }, true);
      cv.addEventListener("pointermove", e => { if (multi()) { SG.game.pmove(e.pointerId, e.offsetX, e.offsetY); e.stopImmediatePropagation(); } }, true);
      for (const ev of ["pointerup", "pointercancel", "lostpointercapture"]) cv.addEventListener(ev, e => { if (multi()) { SG.game.pup(e.pointerId); e.stopImmediatePropagation(); } }, true);
      // leaving the app (home gesture, call, tab switch) lets go of every held button
      const letGo = () => { if (SG.game && SG.game.pclear) SG.game.pclear(); };
      document.addEventListener("visibilitychange", letGo); window.addEventListener("pagehide", letGo); window.addEventListener("blur", letGo);
      cv.addEventListener("pointerdown", e => { if (multi()) return; p0 = { x: e.offsetX, y: e.offsetY }; if (SG.game && SG.game.down) SG.game.down(e.offsetX, e.offsetY); try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
      cv.addEventListener("pointermove", e => { if (p0 && SG.game && SG.game.drag) SG.game.drag(e.offsetX, e.offsetY); });
      cv.addEventListener("pointerup", e => {
        if (!p0 || !SG.game) return; const dx = e.offsetX - p0.x, dy = e.offsetY - p0.y; p0 = null;
        if (SG.game.up) { SG.game.up(e.offsetX, e.offsetY); return; }
        if (SG.id === "merge") { if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return; if (Math.abs(dx) > Math.abs(dy)) SG.game.move(0, dx > 0 ? 1 : -1); else SG.game.move(dy > 0 ? 1 : -1, 0); }
        else if (Math.hypot(dx, dy) < 14 && SG.game.tap) SG.game.tap(e.offsetX, e.offsetY);
      });
      window.addEventListener("keydown", e => {
        if (!SG.game || SG.id !== "merge" || SG.hold) return;
        const k = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key]; if (k) { e.preventDefault(); SG.game.move(...k); }
      });
      $("sg-close").addEventListener("click", () => { sfx.click(); subLeave(); });
      $("sg-retry").addEventListener("click", () => { sfx.click(); if (SG.game && SG.game.retry) { SG.game.retry(); return; } startSubGame(SG.id, SG.n, SG.opt); });
      $("sg-act").addEventListener("click", () => { if (SG.game && SG.game.act) { SG.game.act(); syncSubHud(); } });
      $("sgr-path").addEventListener("click", () => { sfx.click(); const id = SG.id; endSubGame(); openSub(id); });
      $("sgr-again").addEventListener("click", () => { sfx.click(); startSubGame(SG.id, SG.n, SUB_OPEN ? { test: 1 } : { replay: 1 }); });
      $("sgr-next").addEventListener("click", () => {
        sfx.click(); const id = SG.id, nn = SG.n + 1, st = subState();
        if (SUB_OPEN) { startSubGame(id, nn, { test: 1 }); return; }
        if (nn <= (st.done[id] || 0)) { startSubGame(id, nn, { replay: 1 }); return; }
        if (subFree(id)) { startSubGame(id, nn, {}); return; }
        if (st.paid[id] !== nn) { const need = captureCost(nn); if (save.subMoves < need) { toast(L`이동이 ${need - save.subMoves}번 더 필요해요. 메인 퍼즐을 깨면 모여요.`); endSubGame(); openSub(id); return; } save.subMoves -= need; st.paid[id] = nn; persistSave(); }
        startSubGame(id, nn, {});
      });
    }
