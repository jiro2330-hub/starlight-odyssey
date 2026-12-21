    // =====================================================
    // 12c. SUB PUZZLES — two a week in a three-week rotation; nav chips pay for each stage (stage n costs 2n−1)
    //      every stage is rated with 1–3 stars; cleared stages can be replayed for free to earn more stars
    // =====================================================
    const SUB_DEFS = {
      merge: { name: L("천체 키우기"), desc: L("같은 천체끼리 밀어 합쳐 먼지를 별로 키워요.") },
      capture: { name: L("반물질 포획"), desc: L("자기장 관을 돌려 반물질이 덫까지 흘러가게 이어요.") },
      blocks: { name: L("블록 맞추기"), desc: L("도형 조각을 끌어다 놓아 줄을 채워 지워요.") },
      cons: { name: L("별자리 잇기"), desc: L("흩어진 별을 실제 별자리 모양대로 이어요.") },
      lander: { name: L("착륙선 조종"), desc: L("엔진을 끊어 뿜으며 달·화성·타이탄의 착륙장에 살짝 내려앉아요.") },
      dock: { name: L("정거장 도킹"), desc: L("도는 우주정거장의 도킹 문에 속도와 때를 맞춰 붙어요.") },
      belt: { name: L("소행성대 통과"), desc: L("쏟아지는 소행성 사이로 탐사선을 몰아 소행성대를 빠져나가요.") },
      sling: { name: L("중력 새총"), desc: L("움직이는 행성의 중력을 빌려 탐사선을 목표까지 날려요.") }
    };
    // four weeks: the week of 2026-12-21 keeps blocks + constellations, as it was
    const SUB_WEEKS = [["merge", "capture"], ["blocks", "cons"], ["lander", "sling"], ["dock", "belt"]];
    const SUB_STAGES = 30, SUB_CARRY = 300;
    // design B: each puzzle has its own colour
    const SUB_COL = { merge: "#F2B45A", capture: "#A98BFF", blocks: "#7FD4D8", cons: "#F2EAD6", lander: "#FFC46B", dock: "#9FE0A0", belt: "#FF9A7E", sling: "#8CC8FF" };
    // weeks start on Monday 00:00 local time; the rotation starts with the week of 2026-12-14
    function subWeekId() { const now = new Date(), mon = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7)); return Math.round((mon - new Date(2026, 11, 14)) / (7 * 86400000)); }
    // this week's two puzzles; the test build opens all of them at once
    const subWeekPair = () => SUB_WEEKS[((subWeekId() % SUB_WEEKS.length) + SUB_WEEKS.length) % SUB_WEEKS.length];
    const subPair = () => TEST_BUILD ? Object.keys(SUB_DEFS) : subWeekPair();
    function subState() {
      const wk = subWeekId();
      if (!save.sub || save.sub.week !== wk) {
        if (save.sub) save.chips = Math.min(save.chips, SUB_CARRY);   // leftover chips carry over, up to 300
        save.sub = { week: wk, done: {}, paid: {}, stars: {} }; persistSave();
      }
      if (!save.sub.stars) save.sub.stars = {};
      return save.sub;
    }
    const subCost = (n) => 2 * n - 1;
    function subReward(n) {
      if (n === 30) return { am: 400, energy: 300, txt: L("반물질 400 · 별빛 에너지 300") };
      if (n === 10 || n === 20) return { am: 200, boost: "blackhole", txt: L("반물질 200 · 초신성 부스터") };
      if (n % 10 === 5) return { am: 100, boost: "laser", txt: L("반물질 100 · 탐사선 부스터") };
      const am = n < 10 ? 15 + (n % 3) * 5 : n < 20 ? 30 + (n % 3) * 10 : 60 + (n % 3) * 10;
      const extra = n < 10 ? (n % 2 ? { energy: 30, t: L("별빛 에너지 30") } : { heart: 1, t: L("하트 1개") }) : n < 20 ? { boost: "plusMoves", t: L("이동 +3 부스터") } : { boost: n % 2 ? "laser" : "plusMoves", t: n % 2 ? L("탐사선 부스터") : L("이동 +3 부스터") };
      return { am, ...extra, txt: L`반물질 ${am} · ${extra.t}` };
    }
    function giveSubReward(n) {
      const r = subReward(n);
      save.am += r.am || 0; save.wallet += r.energy || 0;
      if (r.heart) save.hearts.n = Math.min(heartMax(), save.hearts.n + 1);
      if (r.boost) save.boosters[r.boost] = (save.boosters[r.boost] || 0) + 1;
      persistSave(); return r;
    }
    const SUB_STAR_AM = 5;   // antimatter for each new star earned on a stage

    // ---- the sub-puzzle screen: the week's puzzles, each a path of 30 stages ----
    let subTab = null;
    function openSub(tab) {
      const st = subState(), pair = subPair();
      subTab = tab || subTab && pair.includes(subTab) && subTab || pair[0];
      openModal("sub-modal");
      $("sub-chips").textContent = TEST_BUILD ? "∞" : save.chips.toLocaleString();
      const tabs = $("sub-tabs"); tabs.replaceChildren(); tabs.classList.toggle("wrap", pair.length > 2);
      for (const id of pair) { const b = document.createElement("button"); b.type = "button"; b.textContent = SUB_DEFS[id].name; b.className = id === subTab ? "active" : ""; b.addEventListener("click", () => { sfx.click(); openSub(id); }); tabs.appendChild(b); }
      const def = SUB_DEFS[subTab], done = st.done[subTab] || 0, next = done + 1, stars = st.stars[subTab] || {};
      const starSum = Object.values(stars).reduce((a, b) => a + b, 0);
      $("sub-desc").textContent = def.desc + " " + L`이번 주 ${done}/${SUB_STAGES}단계 · 별 ${starSum}/${SUB_STAGES * 3}`;
      // stages as a row of cards: the one to play sits in the middle, its neighbours peek in by half
      const path = $("sub-path"); path.replaceChildren();
      const cards = [];
      for (let n = 1; n <= SUB_STAGES; n++) {
        const open = TEST_BUILD || n <= next, sN = stars[n] || 0;
        const el = document.createElement("button"); el.type = "button";
        el.className = "sc-card" + (n <= done ? " done" : n === next ? " cur" : "") + (n % 5 === 0 ? " big" : "") + (open ? "" : " shut");
        el.innerHTML = `<span class="sc-tag"></span><canvas class="sc-ic" aria-hidden="true"></canvas><b class="sc-n tnum"></b><span class="sc-stars"></span><small class="sc-gift"></small>`;
        el.querySelector(".sc-tag").textContent = n <= done ? L("완료") : n === next ? L("이번 단계") : open ? L("열림") : L("잠김");
        el.querySelector(".sc-n").textContent = L`${n}단계`;
        el.querySelector(".sc-stars").innerHTML = [0, 1, 2].map(i => `<i class="${i < sN ? "on" : ""}">★</i>`).join("");
        el.querySelector(".sc-gift").textContent = n % 5 === 0 ? L`큰 선물 · ${subReward(n).txt}` : L`선물 · ${subReward(n).txt}`;
        el.addEventListener("click", () => { const i = n - 1; if (i !== sel) { sfx.click(); go2(i, true); } else $("sub-go").click(); });
        path.appendChild(el); cards.push(el);
      }
      cards.forEach(c => paintSubIcon(c.querySelector("canvas"), subTab));
      const info = $("sub-next"), go = $("sub-go");
      let sel = Math.min(next, SUB_STAGES) - 1;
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
        const m = sel + 1, paid = st.paid[subTab] === m, cost = subCost(m);
        cards.forEach((c, i) => c.classList.toggle("sel", i === sel));
        go.onclick = null; go.disabled = false;
        if (TEST_BUILD) {
          info.textContent = L("테스트용: 아무 단계나 골라 바로 해 볼 수 있어요 (칩 안 씀).");
          go.textContent = L`${m}단계 시작`;
          go.onclick = () => { sfx.click(); closeModal("sub-modal"); startSubGame(subTab, m, { test: 1 }); };
        } else if (m <= done) {
          info.textContent = L`깬 단계예요 · 다시 해서 별을 채울 수 있어요 (칩 안 씀)`;
          go.textContent = L`${m}단계 다시 하기`;
          go.onclick = () => { sfx.click(); closeModal("sub-modal"); startSubGame(subTab, m, { replay: 1 }); };
        } else if (m === next) {
          info.textContent = L`깨면 선물: ${subReward(m).txt}`;
          go.disabled = !paid && save.chips < cost;
          go.textContent = paid ? L`${m}단계 이어서 하기` : save.chips < cost ? L`항법 칩 ${cost - save.chips}개 더 필요 · 메인 퍼즐을 깨면 모여요` : L`${m}단계 시작 · 항법 칩 ${cost}`;
          go.onclick = () => {
            if (!paid) { if (save.chips < cost) return; save.chips -= cost; st.paid[subTab] = m; persistSave(); }
            sfx.click(); closeModal("sub-modal"); startSubGame(subTab, m, {});
          };
        } else {
          info.textContent = L("앞 단계를 먼저 깨면 열려요.");
          go.disabled = true; go.textContent = L`${next}단계부터 깨요`;
        }
      }
      paintSel();
      const fit = () => { const W = path.clientWidth; path.style.setProperty("--sp-cw", Math.round(W * 0.5) + "px"); path.style.setProperty("--sp-pad", Math.round(W * 0.25) + "px"); };
      fit(); cards.forEach(c => paintSubIcon(c.querySelector("canvas"), subTab));
      requestAnimationFrame(() => { fit(); path.scrollLeft = center(sel); scaleCards(); });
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
    const SG = { id: null, n: 0, game: null, raf: 0, fx: [], txt: [], bg: null, opt: {}, hintT0: 0 };
    function startSubGame(id, n, opt) {
      const ov = $("sub-game"); ov.classList.add("show");
      $("sg-title").textContent = SUB_DEFS[id].name; $("sg-stage").textContent = L`${n}단계` + (opt && opt.replay ? " · " + L("다시 하기") : opt && opt.test ? " · " + L("테스트") : "");
      $("sg-msg").textContent = ""; $("sg-retry").hidden = true; $("sg-result").hidden = true;
      SG.id = id; SG.n = n; SG.opt = opt || {}; SG.fx = []; SG.txt = []; SG.t0 = performance.now();
      ov.style.setProperty("--sgc", SUB_COL[id] || "#F2CC7A");
      try { paintSubIcon($("sg-emblem"), id); } catch (_) {}
      SG.game = ({ merge: mergeGame, capture: captureGame, blocks: blocksGame, cons: consGame, lander: landerGame, dock: dockGame, belt: beltGame, sling: slingGame })[id](n);
      $("sg-goal").textContent = SG.game.goal;
      save.subTut = save.subTut || {};
      SG.hint = !save.subTut[id] && SG.game.hint ? SG.game.hint : null; SG.hintT0 = performance.now();
      syncSubHud();
      cancelAnimationFrame(SG.raf);
      const cv = $("sg-canvas");
      const loop = (now) => {
        const s = sizeCanvas(cv);
        if (s && SG.game) {
          const { ctx, w, h } = s; ctx.clearRect(0, 0, w, h);
          subBg(ctx, w, h, now);
          SG.game.draw(ctx, w, h, now);
          subFx(ctx, now);
          if (SG.hint) subHint(ctx, w, h, now);
        }
        SG.raf = requestAnimationFrame(loop);
      };
      SG.raf = requestAnimationFrame(loop);
    }
    function syncSubHud() {
      const g = SG.game; if (!g) return;
      $("sg-hud").textContent = g.hud ? g.hud() : "";
      const m = g.meter ? g.meter() : null, mb = $("sg-meter");
      mb.hidden = !m; $("sg-hud").hidden = !!m;
      if (m) { $("sgm-big").textContent = m.big; $("sgm-unit").textContent = m.unit; $("sgm-side").textContent = m.side || ""; $("sgm-fill").style.width = Math.max(0, Math.min(1, m.frac)) * 100 + "%"; mb.classList.toggle("low", !!m.low); }
      const rl = g.rules ? g.rules() : null, rb = $("sg-rules");
      rb.hidden = !rl;
      if (rl) {
        const now = g.over ? 0 : Math.max(1, Math.min(3, g.starsNow ? g.starsNow() : g.stars ? g.stars() : 3)), key = rl.join("|") + now;
        if (rb.dataset.k !== key) { rb.dataset.k = key; rb.replaceChildren(...rl.map((t, i) => { const d = document.createElement("div"); d.className = "sgr-rule" + (3 - i === now ? " on" : ""); const s = document.createElement("b"); s.textContent = "★".repeat(3 - i) + "☆".repeat(i); const p = document.createElement("span"); p.textContent = t; d.append(s, p); return d; })); }
      }
      const a = $("sg-act"), act = g.action ? g.action() : null;
      a.hidden = !act; if (act) { a.textContent = act.label; a.disabled = !act.on; }
    }
    function endSubGame() { cancelAnimationFrame(SG.raf); SG.game = null; $("sub-game").classList.remove("show"); }
    function subFinish(won) {
      const g = SG.game; if (!g || g.over) return; g.over = true;
      try { const rb = $("sg-rules"); rb.dataset.k = ""; [...rb.children].forEach((d, i) => d.classList.toggle("on", won && 3 - i === Math.max(1, Math.min(3, g.stars ? g.stars() : 3)))); } catch (_) {}
      if (won) {
        const s = Math.max(1, Math.min(3, g.stars ? g.stars() : 3));
        const res = SG.opt.test ? { r: subReward(SG.n), gain: 0, first: true, test: 1 } : subWon(SG.id, SG.n, s);
        sfx.win(); haptic(60, 3);
        setTimeout(() => subResult(s, res), 650);
      } else { $("sg-msg").textContent = (g.failMsg || L("더 움직일 수 없어요.")) + " " + (SG.opt.replay || SG.opt.test ? "" : L("칩은 이미 냈으니 다시 해도 돼요.")); $("sg-retry").hidden = false; sfx.invalid(); }
    }
    function subResult(s, res) {
      const box = $("sg-result"); box.hidden = false;
      const stars = box.querySelector(".sgr-stars"); stars.replaceChildren();
      for (let i = 0; i < 3; i++) { const e = document.createElement("i"); e.textContent = "★"; e.className = i < s ? "on" : ""; e.style.animationDelay = (0.15 + i * 0.22) + "s"; stars.appendChild(e); if (i < s) setTimeout(() => sfx.star(i), 150 + i * 220); }
      box.querySelector(".sgr-title").textContent = s === 3 ? L("완벽해요!") : s === 2 ? L("잘했어요!") : L("성공!");
      const g = SG.game, lines = [];
      if (g && g.doneNote) lines.push(g.doneNote);
      if (res.test) lines.push(L`테스트용이라 선물은 받지 않아요 · 원래 선물: ${res.r.txt}`);
      else { if (res.first && res.r) lines.push(L`선물: ${res.r.txt}`); if (res.gain) lines.push(L`새로 얻은 별 · 반물질 +${res.gain}`); else if (!res.first) lines.push(res.prev >= s ? L("이전 기록과 같거나 낮아요.") : ""); }
      if (s < 3 && g && g.starTip) lines.push(g.starTip);
      box.querySelector(".sgr-rew").textContent = lines.filter(Boolean).join("\n");
      const st = subState(), nextN = SG.n + 1, nb = $("sgr-next");
      const canNext = nextN <= SUB_STAGES && (TEST_BUILD || nextN <= (st.done[SG.id] || 0) + 1);
      nb.hidden = !canNext;
      nb.textContent = TEST_BUILD || nextN <= (st.done[SG.id] || 0) ? L`${nextN}단계` : L`${nextN}단계 · 칩 ${subCost(nextN)}`;
    }
    // background: slow twinkling stars
    function subBg(ctx, w, h, now) {
      if (!SG.bg || SG.bg.w !== w || SG.bg.h !== h) { SG.bg = { w, h, s: Array.from({ length: 90 }, () => [Math.random() * w, Math.random() * h, 0.4 + Math.random() * 1.1, Math.random() * 6]) }; }
      for (const [x, y, r, p] of SG.bg.s) { ctx.fillStyle = `rgba(226,234,255,${0.15 + 0.25 * (0.5 + 0.5 * Math.sin(now / 900 + p))})`; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
    }
    // effects: sparks and floating words
    function subBurst(x, y, col, n = 14, sp = 120) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = sp * (0.3 + Math.random()); SG.fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t0: performance.now(), life: 450 + Math.random() * 350, col, r: 1.5 + Math.random() * 2 }); } }
    function subFloat(x, y, text, col = "#FFF1CC") { SG.txt.push({ x, y, text, col, t0: performance.now() }); }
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
      if (press) { ctx.strokeStyle = "rgba(255,241,204,0.5)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 16 + 4 * Math.sin(now / 120), 0, TAU); ctx.stroke(); }
      ctx.translate(x + 6, y + 8); ctx.rotate(-0.35);
      ctx.fillStyle = "#FFF1CC"; ctx.strokeStyle = "rgba(20,20,30,0.6)"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.roundRect(-5, -16, 10, 22, 5); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(-9, 2, 22, 20, 8); ctx.fill(); ctx.stroke();
      ctx.restore();
      if (H.text) { ctx.fillStyle = "rgba(10,16,34,0.75)"; ctx.font = "700 13px Pretendard Variable, sans-serif"; const tw = ctx.measureText(H.text).width + 24; const ty = H.ty != null ? H.ty : h - 40; ctx.beginPath(); ctx.roundRect(w / 2 - tw / 2, ty, tw, 28, 14); ctx.fill(); ctx.fillStyle = "#FFF1CC"; ctx.textAlign = "center"; ctx.fillText(H.text, w / 2, ty + 19); }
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
    function mergeSprite(v, px) { const t = MERGE_TIERS[v - 1]; return t[2] && DEST_MAP[t[2]] ? bodySprite(t[2], px) : bodySprite("merge" + v, px, mergePaint(v)); }
    function mergeGame(n) {
      const N = n >= 13 ? 5 : 4, target = Math.min(9, 4 + Math.floor((n - 1) / 5));   // stage 1: asteroid … stage 26+: brown dwarf
      const holes = new Set(); const nh = n >= 13 ? 1 : 0;
      while (holes.size < nh) { const r = 1 + Math.floor(Math.random() * (N - 2)), c = 1 + Math.floor(Math.random() * (N - 2)); if (![...holes].some(k => { const [a, b2] = k.split(",").map(Number); return Math.abs(a - r) + Math.abs(b2 - c) < 2; })) holes.add(r + "," + c); }
      const isHole = (r, c) => holes.has(r + "," + c);
      let tiles = [], uid = 0, best = 1, moves = 0, undoLeft = 1, usedUndo = false, prev = null, anim = 0;
      const cellAt = (r, c) => tiles.find(t => t.r === r && t.c === c && !t.gone);
      const spawn = () => { const e = []; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (!isHole(r, c) && !cellAt(r, c)) e.push([r, c]); if (!e.length) return; const [r, c] = e[Math.floor(Math.random() * e.length)]; tiles.push({ id: ++uid, v: Math.random() < 0.9 ? 1 : 2, r, c, fr: r, fc: c, born: performance.now() }); };
      spawn(); spawn();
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
        dbg: { st: () => ({ N, target, best, moves, holes: [...holes], b: Array.from({ length: N }, (_, r) => Array.from({ length: N }, (_, c) => isHole(r, c) ? -1 : (cellAt(r, c) || {}).v || 0)) }) },
        goal: L`목표: ${MERGE_TIERS[target - 1][0]} 만들기` + (nh ? " · " + L("블랙홀 칸은 지나갈 수 없어요") : ""),
        hud: () => L`이동 ${moves} · 가장 큰 천체 ${MERGE_TIERS[best - 1][0]}`,
        action: () => ({ label: L`되돌리기 ${undoLeft}`, on: undoLeft > 0 && !!prev && !g.over }),
        act() { if (!prev || undoLeft <= 0 || g.over) return; tiles = prev.tiles; best = prev.best; moves = prev.moves; prev = null; undoLeft--; usedUndo = true; anim = 0; sfx.click(); syncSubHud(); },
        hint: (w, h) => geo ? { x0: w * 0.3, y0: geo.y0 + geo.S * 0.5, x1: w * 0.75, y1: geo.y0 + geo.S * 0.5, text: L("밀어서 같은 천체를 합쳐요") } : null,
        stars: () => { const free = N * N - holes.size - tiles.filter(t => !t.gone).length, ratio = free / (N * N - holes.size); const s = ratio >= 0.5 ? 3 : ratio >= 0.25 ? 2 : 1; return usedUndo ? Math.max(1, s - 1) : s; },
        meter: () => { const all = N * N - holes.size, free = all - tiles.filter(t => !t.gone).length; return { big: free, unit: L("칸 비어 있어요"), side: L`이동 ${moves}번`, frac: free / all, low: free / all < 0.25 }; },
        rules: () => [L("되돌리기 없이 절반 비우기"), L("4분의 1 이상 비우기"), L("목표 천체 만들기")],
        starTip: L("별 3개: 되돌리기 없이, 판의 절반 이상을 비운 채로 목표 천체를 만들어요."),
        move(dr, dc) {
          if (g.over) return; subTouched();
          if (slide(dr, dc)) {
            moves++; sfx.click(); haptic(8, 1);
            setTimeout(() => { if (g.over) return; spawn(); syncSubHud();
              for (const t of tiles) if (t.pop && !t.gone && t.pop > performance.now() - 200 && geo) { const p = geo.at(t.r, t.c); subBurst(p[0], p[1], MERGE_TIERS[t.v - 1][1], 10, 90); if (t.v >= 5) subFloat(p[0], p[1] - geo.cs * 0.3, MERGE_TIERS[t.v - 1][0]); }
              if (best >= target) subFinish(true); else if (!canMove()) subFinish(false);
            }, 120);
          }
        },
        draw(ctx, w, h, now) {
          const S = Math.min(w - 24, h - 30), cs = S / N, x0 = (w - S) / 2, y0 = (h - S) / 2;
          geo = { S, cs, x0, y0, at: (r, c) => [x0 + c * cs + cs / 2, y0 + r * cs + cs / 2] };
          // board: a dark observatory plate with soft cells
          const bg = ctx.createLinearGradient(0, y0, 0, y0 + S); bg.addColorStop(0, "rgba(20,32,72,0.92)"); bg.addColorStop(1, "rgba(10,18,44,0.92)");
          ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(x0 - 8, y0 - 8, S + 16, S + 16, 18); ctx.fill();
          ctx.strokeStyle = "rgba(217,178,106,0.35)"; ctx.lineWidth = 1.5; ctx.stroke();
          for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
            const [x, y] = geo.at(r, c);
            if (isHole(r, c)) {
              const gg = ctx.createRadialGradient(x, y, 1, x, y, cs * 0.48); gg.addColorStop(0, "#000"); gg.addColorStop(0.45, "#05030c"); gg.addColorStop(0.62, "rgba(255,170,90,0.75)"); gg.addColorStop(0.75, "rgba(140,80,255,0.25)"); gg.addColorStop(1, "rgba(0,0,0,0)");
              ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(x, y, cs * 0.48, 0, TAU); ctx.fill();
              ctx.save(); ctx.translate(x, y); ctx.rotate(now / 1400); ctx.strokeStyle = "rgba(255,200,140,0.35)"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(0, 0, cs * 0.42, cs * 0.12, 0, 0, TAU); ctx.stroke(); ctx.restore();
              continue;
            }
            ctx.fillStyle = "rgba(242,234,214,0.045)"; ctx.beginPath(); ctx.roundRect(x - cs * 0.46, y - cs * 0.46, cs * 0.92, cs * 0.92, 12); ctx.fill();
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
        dbg: { par: () => par, moves: () => { const out = []; for (const [r, c] of cells) { if (lock[r][c]) continue; for (let k = need(r, c); k > 0; k--) out.push([geo.x0 + c * geo.cs + geo.cs / 2, geo.y0 + r * geo.cs + geo.cs / 2]); } return out; } },
        goal: L("목표: 놓인 관을 모두 이어 반물질을 오른쪽 덫까지 보내요"),
        hud: () => L`남은 회전 ${Math.max(0, limit - taps)}번 · 불 켜진 관 ${done}/${cells.length}`,
        hint: (w, h) => { if (!geo) return null; const cell = path.find(([r, c]) => !lock[r][c] && need(r, c) > 0) || cells.find(([r, c]) => !lock[r][c] && need(r, c) > 0) || path[0]; const x = geo.x0 + cell[1] * geo.cs + geo.cs / 2, y = geo.y0 + cell[0] * geo.cs + geo.cs / 2; return { x0: x, y0: y + 40, x1: x, y1: y, text: L("관을 눌러 돌려요") }; },
        stars: () => taps <= par + 1 ? 3 : taps <= par + Math.ceil((limit - par) / 2) ? 2 : 1,
        meter: () => ({ big: Math.max(0, limit - taps), unit: L("번 더 돌릴 수 있어요"), side: L`최소 ${par}번 · 불 켜진 관 ${done}/${cells.length}`, frac: Math.max(0, limit - taps) / limit, low: limit - taps <= 3 }),
        rules: () => [L`${par + 1}번 안에 돌리기`, L`${par + Math.ceil((limit - par) / 2)}번 안에 돌리기`, L`${limit}번 안에 돌리기`],
        failMsg: L("회전 횟수를 다 썼어요."),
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
          else if (taps >= limit) { setTimeout(() => subFinish(false), 300); }
        },
        draw(ctx, w, h, now) {
          const S = Math.min(w - 84, h - 40), cs = S / N, x0 = (w - S) / 2, y0 = (h - S) / 2; geo = { x0, y0, cs };
          const bg = ctx.createLinearGradient(0, y0, 0, y0 + S); bg.addColorStop(0, "rgba(22,30,58,0.95)"); bg.addColorStop(1, "rgba(12,16,36,0.95)");
          ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(x0 - 8, y0 - 8, S + 16, S + 16, 14); ctx.fill(); ctx.strokeStyle = "rgba(127,212,216,0.3)"; ctx.lineWidth = 1.5; ctx.stroke();
          // the flow front races along the route once it's connected
          const flowK = winT ? (now - winT) / 900 : 1, maxD = Math.max(1, ...lit.values());
          for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
            const x = x0 + c * cs + cs / 2, y = y0 + r * cs + cs / 2, d = lit.get(r + "," + c), on = d !== undefined && (!winT || d / maxD <= flowK + 0.02), m = T[r][c];
            ctx.fillStyle = !m ? "rgba(242,234,214,0.02)" : lock[r][c] ? "rgba(217,178,106,0.12)" : "rgba(242,234,214,0.06)"; ctx.beginPath(); ctx.roundRect(x - cs * 0.47, y - cs * 0.47, cs * 0.94, cs * 0.94, 6); ctx.fill();
            if (!m) continue;
            const sp = spin[r][c], k = sp > 0 ? ease3((now - sp) / 160) : 1, a = (1 - k) * -Math.PI / 2, wob = sp < 0 && now + sp < 250 ? Math.sin((now + sp) / 25) * 0.08 : 0;
            ctx.save(); ctx.translate(x, y); ctx.rotate(a + wob);
            ctx.lineCap = "round";
            const arm = (bit, dx, dy) => { if (m & bit) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(dx * cs * 0.5, dy * cs * 0.5); ctx.stroke(); } };
            const all = () => { arm(1, 0, -1); arm(2, 1, 0); arm(4, 0, 1); arm(8, -1, 0); };
            ctx.lineWidth = cs * 0.26; ctx.strokeStyle = "#2B2A33"; all();
            ctx.lineWidth = cs * 0.18; ctx.strokeStyle = lock[r][c] ? "#8C7140" : "#6B5A3A"; all();
            if (on) { ctx.lineWidth = cs * 0.11; ctx.strokeStyle = "rgba(200,150,255,0.95)"; ctx.shadowColor = "#B070FF"; ctx.shadowBlur = cs * 0.25; all(); ctx.shadowBlur = 0;
              ctx.setLineDash([cs * 0.08, cs * 0.14]); ctx.lineDashOffset = -now / 30; ctx.lineWidth = cs * 0.05; ctx.strokeStyle = "#FFFFFF"; all(); ctx.setLineDash([]); }
            else { ctx.lineWidth = cs * 0.06; ctx.strokeStyle = "#D9B26A"; all(); }
            ctx.fillStyle = on ? "#F2E0FF" : "#C8A050"; ctx.beginPath(); ctx.arc(0, 0, cs * 0.09, 0, TAU); ctx.fill();
            ctx.restore();
            if (lock[r][c]) { ctx.fillStyle = "#F0D394"; ctx.font = `700 ${Math.round(cs * 0.2)}px sans-serif`; ctx.textAlign = "center"; ctx.fillText("⚿", x + cs * 0.3, y - cs * 0.24); }
          }
          // sources (antimatter orbs) and traps (Penning rings)
          for (const rt of routes) {
            const sy = y0 + rt.sr * cs + cs / 2, ty = y0 + rt.tr * cs + cs / 2, sx = x0 - 26, tx = x0 + S + 26;
            const og = ctx.createRadialGradient(sx, sy, 2, sx, sy, 22); og.addColorStop(0, "#FFFFFF"); og.addColorStop(0.35, "#C890FF"); og.addColorStop(1, "rgba(120,60,200,0)");
            ctx.fillStyle = og; ctx.beginPath(); ctx.arc(sx, sy, 22, 0, TAU); ctx.fill();
            for (let i = 0; i < 5; i++) { const a = now / 500 + i * TAU / 5; ctx.fillStyle = "#E8C8FF"; ctx.beginPath(); ctx.arc(sx + Math.cos(a) * 14, sy + Math.sin(a) * 6, 1.6, 0, TAU); ctx.fill(); }
            const full = solved && winT && now - winT > 700;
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
    const PIECES = [[[0,0]],[[0,0],[0,1]],[[0,0],[1,0]],[[0,0],[0,1],[0,2]],[[0,0],[1,0],[2,0]],[[0,0],[0,1],[1,0],[1,1]],[[0,0],[1,0],[1,1]],[[0,1],[1,0],[1,1]],[[0,0],[0,1],[1,1]],
      [[0,0],[0,1],[0,2],[0,3]],[[0,0],[1,0],[2,0],[3,0]],[[0,0],[1,0],[2,0],[2,1]],[[0,0],[0,1],[0,2],[1,1]],[[0,1],[1,0],[1,1],[1,2]],[[0,0],[0,1],[0,2],[1,0],[1,1],[1,2],[2,0],[2,1],[2,2]],[[0,0],[0,1],[0,2],[0,3],[0,4]]];
    const PIECE_COL = ["#E8C77E", "#7FD4D8", "#EE8A7A", "#A88BE8", "#9FD08A", "#F0A0C8"];
    function blockCell(ctx, x, y, s, col, a = 1) {
      ctx.globalAlpha = a;
      const g = ctx.createLinearGradient(x, y, x + s, y + s); g.addColorStop(0, "#FFFFFF"); g.addColorStop(0.18, col); g.addColorStop(1, col);
      ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x + 1.5, y + 1.5, s - 3, s - 3, Math.max(3, s * 0.18)); ctx.fill();
      ctx.fillStyle = "rgba(0,0,0,0.18)"; ctx.beginPath(); ctx.roundRect(x + s * 0.12, y + s * 0.62, s * 0.76, s * 0.24, s * 0.1); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.35)"; ctx.beginPath(); ctx.roundRect(x + s * 0.16, y + s * 0.12, s * 0.42, s * 0.12, s * 0.06); ctx.fill();
      ctx.globalAlpha = 1;
    }
    function rockCell(ctx, x, y, s, seed) {
      const rng = mulberry32(seed); ctx.fillStyle = "#5E5850"; ctx.beginPath(); ctx.roundRect(x + 2, y + 2, s - 4, s - 4, s * 0.3); ctx.fill();
      for (let i = 0; i < 3; i++) { ctx.fillStyle = "rgba(0,0,0,0.28)"; ctx.beginPath(); ctx.arc(x + s * (0.25 + rng() * 0.5), y + s * (0.25 + rng() * 0.5), s * (0.07 + rng() * 0.07), 0, TAU); ctx.fill(); }
      ctx.fillStyle = "rgba(255,255,255,0.12)"; ctx.beginPath(); ctx.arc(x + s * 0.35, y + s * 0.3, s * 0.18, 0, TAU); ctx.fill();
    }
    function blocksGame(n) {
      const N = 8, goal = 3 + Math.floor(n * 0.5), B = Array.from({ length: N }, () => Array(N).fill(0));
      // from stage 8 some cells start filled with asteroid rubble (it clears with its line)
      const rocks = n >= 8 ? Math.min(12, 2 + Math.floor((n - 8) / 2)) : 0;
      for (let k = 0, tries = 0; k < rocks && tries < 400; tries++) { const r = Math.floor(Math.random() * N), c = Math.floor(Math.random() * N); if (B[r][c]) continue; B[r][c] = -1; if (B[r].every(Boolean) || B.every(row => row[c])) { B[r][c] = 0; continue; } k++; }
      let lines = 0, pieces = 0, streak = 0, sel = -1, geo = null, flash = [], drag = null;
      const pool = n < 6 ? 9 : n < 14 ? 14 : PIECES.length;
      const newPiece = () => ({ cells: PIECES[Math.floor(Math.random() * pool)], col: 1 + Math.floor(Math.random() * PIECE_COL.length), used: false, born: performance.now() });
      const deal = () => Array.from({ length: 3 }, newPiece);
      let tray = deal();
      const fits = (p, r0, c0) => p.cells.every(([r, c]) => r0 + r >= 0 && r0 + r < N && c0 + c >= 0 && c0 + c < N && !B[r0 + r][c0 + c]);
      const anyFit = () => tray.some(p => !p.used && [...Array(N * N).keys()].some(k => fits(p, Math.floor(k / N), k % N)));
      // pieces a tidy player needs: the cells to fill divided by the average piece size of this stage's pool
      const avg = PIECES.slice(0, pool).reduce((t, p) => t + p.length, 0) / pool, par3 = Math.ceil(goal * 8 / avg * 1.1), par2 = Math.ceil(par3 * 1.45);
      const place = (i, r, c) => {
        const p = tray[i]; if (!p || p.used || !fits(p, r, c)) { sfx.invalid(); return false; }
        for (const [dr, dc] of p.cells) B[r + dr][c + dc] = p.col;
        p.used = true; sel = -1; pieces++; sfx.click(); haptic(8, 1); subTouched();
        const fr = [], fc = [];
        for (let k = 0; k < N; k++) { if (B[k].every(Boolean)) fr.push(k); if (B.every(row => row[k])) fc.push(k); }
        const cleared = [];
        for (const k of fr) for (let j = 0; j < N; j++) cleared.push([k, j, B[k][j]]);
        for (const k of fc) for (let j = 0; j < N; j++) cleared.push([j, k, B[j][k]]);
        for (const [a, b2] of cleared) B[a][b2] = 0;
        const nl = fr.length + fc.length;
        if (nl) {
          lines += nl; streak++; flash = [performance.now(), fr, fc];
          sfx.match(Math.min(4, nl + streak - 1));
          if (geo) { for (const [a, b2, col] of cleared) { const x = geo.x0 + b2 * geo.cs + geo.cs / 2, y = geo.y0 + a * geo.cs + geo.cs / 2; subBurst(x, y, col > 0 ? PIECE_COL[col - 1] : "#9A8E80", 3, 110); }
            const cx = geo.x0 + geo.S / 2, cy = geo.y0 + geo.S / 2;
            if (nl >= 2) subFloat(cx, cy, L`콤보 ×${nl}`, "#FFE6A0"); else if (streak >= 2) subFloat(cx, cy, L`연속 ${streak}`, "#7FD4D8"); }
        } else streak = 0;
        tray[i] = newPiece();
        syncSubHud();
        if (lines >= goal) subFinish(true); else if (!anyFit()) subFinish(false);
        return true;
      };
      const trayAt = (x, y) => { if (!geo) return -1; for (let i = 0; i < 3; i++) { const t = geo.tray[i]; if (!tray[i].used && x >= t.x && x <= t.x + t.w && y >= t.y && y <= t.y + t.h) return i; } return -1; };
      // where a dragged piece would land: its top-left cell under the lifted piece
      const dropCell = (x, y, p) => { const mr = Math.max(...p.cells.map(q => q[0])) + 1, mc = Math.max(...p.cells.map(q => q[1])) + 1; return [Math.round((y - geo.cs * (mr + 1.1) - geo.y0) / geo.cs), Math.round((x - geo.cs * mc / 2 - geo.x0) / geo.cs)]; };
      const g = {
        dbg: { B, tray: () => tray, fits, place, goal, lines: () => lines, pieces: () => pieces, par3, par2, geo: () => geo },
        goal: L`목표: 줄 ${goal}개 지우기` + (rocks ? " · " + L("소행성 조각도 줄과 함께 지워져요") : ""), failMsg: L("더 놓을 자리가 없어요."),
        hud: () => L`지운 줄 ${lines}/${goal} · 쓴 조각 ${pieces}`,
        hint: (w, h) => { if (!geo || tray[0].used) return null; const t = geo.tray[0]; return { x0: t.x + t.w / 2, y0: t.y + t.h / 2, x1: geo.x0 + geo.cs * 2, y1: geo.y0 + geo.cs * 5, text: L("조각을 판으로 끌어다 놓아요") }; },
        stars: () => pieces <= par3 ? 3 : pieces <= par2 ? 2 : 1,
        meter: () => ({ big: Math.max(0, goal - lines), unit: L("줄 남았어요"), side: L`쓴 조각 ${pieces}개`, frac: 1 - lines / goal }),
        rules: () => [L`조각 ${par3}개 이내`, L`조각 ${par2}개 이내`, L`줄 ${goal}개 지우기`],
        starTip: L`별 3개: 조각 ${par3}개 이내로 줄을 모두 지워요 (여러 줄을 한 번에 지우면 유리해요).`,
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
          ctx.fillStyle = "rgba(14,22,50,0.92)"; ctx.beginPath(); ctx.roundRect(x0 - 6, y0 - 6, S + 12, S + 12, 14); ctx.fill(); ctx.strokeStyle = "rgba(127,212,216,0.28)"; ctx.lineWidth = 1.5; ctx.stroke();
          for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
            const v = B[r][c], x = x0 + c * cs, y = y0 + r * cs;
            if (v > 0) blockCell(ctx, x, y, cs, PIECE_COL[v - 1]);
            else if (v < 0) rockCell(ctx, x, y, cs, r * 13 + c);
            else { ctx.fillStyle = (r + c) % 2 ? "rgba(242,234,214,0.04)" : "rgba(242,234,214,0.065)"; ctx.beginPath(); ctx.roundRect(x + 2, y + 2, cs - 4, cs - 4, 5); ctx.fill(); }
          }
          if (flash[0] && now - flash[0] < 380) { const a = 1 - (now - flash[0]) / 380; ctx.fillStyle = `rgba(255,241,204,${a * 0.55})`; for (const r of flash[1]) ctx.fillRect(x0, y0 + r * cs, S, cs); for (const c of flash[2]) ctx.fillRect(x0 + c * cs, y0, cs, S); }
          // ghost of where the dragged (or selected) piece would land
          if (drag && drag.moved) { const p = tray[drag.i], [r, c] = dropCell(drag.x, drag.y, p), ok = fits(p, r, c);
            for (const [dr, dc] of p.cells) { const rr = r + dr, cc = c + dc; if (rr < 0 || rr >= N || cc < 0 || cc >= N) continue; ctx.fillStyle = ok ? "rgba(159,208,138,0.35)" : "rgba(238,138,122,0.35)"; ctx.fillRect(x0 + cc * cs + 2, y0 + rr * cs + 2, cs - 4, cs - 4); }
            // lines this drop would clear glow softly
            if (ok) { const T2 = B.map(row => row.slice()); for (const [dr, dc] of p.cells) T2[r + dr][c + dc] = 1; ctx.strokeStyle = "rgba(255,230,160,0.8)"; ctx.lineWidth = 2;
              for (let k = 0; k < N; k++) { if (T2[k].every(Boolean)) ctx.strokeRect(x0 + 1, y0 + k * cs + 1, S - 2, cs - 2); if (T2.every(row => row[k])) ctx.strokeRect(x0 + k * cs + 1, y0 + 1, cs - 2, S - 2); } } }
          // the tray
          tray.forEach((p, i) => {
            const t = geo.tray[i]; if (p.used) return;
            const lifted = drag && drag.moved && drag.i === i;
            ctx.fillStyle = i === sel ? "rgba(240,211,148,0.16)" : "rgba(242,234,214,0.04)"; ctx.strokeStyle = i === sel ? "#F0D394" : "rgba(242,234,214,0.12)";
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
          if (sel >= 0 && !drag) { ctx.fillStyle = "rgba(240,211,148,0.85)"; ctx.font = "12px Pretendard Variable, sans-serif"; ctx.textAlign = "center"; ctx.fillText(L("판에서 놓을 칸(조각의 왼쪽 위)을 누르세요"), w / 2, h - 4); }
        }
      };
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
    function consGame(n) {
      const pool = DESTS.filter(d => d.render === "constellation" && d.lines && d.lines.length).map(d => {
        // the same star can appear with slightly different coordinates in different polylines: merge points closer than 0.2°
        const pts = [], edges = new Set();
        const find = (p) => { for (let i = 0; i < pts.length; i++) if (Math.abs(((pts[i][0] - p[0] + 540) % 360) - 180) * Math.cos(p[1] * Math.PI / 180) < 0.2 && Math.abs(pts[i][1] - p[1]) < 0.2) return i; pts.push(p); return pts.length - 1; };
        for (const line of d.lines) { let prev = -1; for (let i = 0; i < line.length; i++) { const k = find(line[i]); if (prev >= 0 && prev !== k) edges.add(Math.min(prev, k) + "-" + Math.max(prev, k)); prev = k; } }
        return { d, pts, edges };
      }).filter(o => o.edges.size >= 3 && o.edges.size <= 30).sort((a, b2) => a.edges.size - b2.edges.size);
      const pick = pool[Math.min(pool.length - 1, Math.floor((n - 1) / 30 * pool.length + Math.random() * 4))];
      const ra0 = pick.pts.reduce((t, p) => t + p[0], 0) / pick.pts.length, de0 = pick.pts.reduce((t, p) => t + p[1], 0) / pick.pts.length, R = Math.PI / 180;
      const proj = ([ra, de]) => { const dra = ((ra - ra0 + 540) % 360 - 180) * R, d = de * R, d0 = de0 * R, cosc = Math.sin(d0) * Math.sin(d) + Math.cos(d0) * Math.cos(d) * Math.cos(dra); return [-(Math.cos(d) * Math.sin(dra)) / cosc, (Math.cos(d0) * Math.sin(d) - Math.sin(d0) * Math.cos(d) * Math.cos(dra)) / cosc]; };
      // magnitudes from the star catalogue; background stars of the same field become decoys as stages rise
      const span = Math.max(...pick.pts.map(p => Math.hypot(((p[0] - ra0 + 540) % 360 - 180) * Math.cos(de0 * R), p[1] - de0))) + 2;
      const field = skyStarsNear(ra0, de0, span * 1.15);
      const magOf = (p) => { let best = 9, bd = 0.6; for (const s of field) { const dd = Math.hypot(((s[0] - p[0] + 540) % 360 - 180) * Math.cos(p[1] * R), s[1] - p[1]); if (dd < bd) { bd = dd; best = s[2]; } } return best; };
      const fig = pick.pts.map(p => ({ p, m: magOf(p), real: true }));
      const limit = 3.6 + Math.min(1.8, n * 0.06), nDecoy = Math.min(18, Math.floor(n / 2) + 2);
      const decoys = field.filter(s => s[2] < limit && !fig.some(f => Math.hypot(f.p[0] - s[0], f.p[1] - s[1]) < 0.8)).sort((a, b2) => a[2] - b2[2]).slice(0, nDecoy).map(s => ({ p: [s[0], s[1]], m: s[2], real: false }));
      const faint = field.filter(s => s[2] >= limit && s[2] < 6).slice(0, 140);
      const stars = [...fig, ...decoys], P = stars.map(s => proj(s.p)), FP = faint.map(s => [proj([s[0], s[1]]), s[2]]);
      const done = new Set(); let sel = -1, miss = 0, hints = 0, geo = null, bad = null, hintE = null, drawFrom = -1, pointer = null, finT = 0;
      const info = ((LANG === "en" ? window.DEST_INFO_EN : window.DEST_INFO) || {})[pick.d.id];
      const story = info && info.t && info.t[0] ? info.t[0].split(/(?<=[.다요])\s/)[0] : "";
      const tryEdge = (a, b2) => {
        const k = Math.min(a, b2) + "-" + Math.max(a, b2);
        if (pick.edges.has(k) && !done.has(k)) { done.add(k); sfx.coin(); haptic(8, 1); const [x, y] = geo.S[b2]; subBurst(x, y, "#FFE6A0", 6, 60); syncSubHud();
          if (done.size >= pick.edges.size) { finT = performance.now(); $("sg-goal").textContent = L`${pick.d.name} 완성!`; g.doneNote = story ? `${pick.d.name} — ${story}` : pick.d.name; setTimeout(() => subFinish(true), 1300); }
          return true; }
        if (done.has(k)) return true;
        miss++; bad = [a, b2, performance.now()]; sfx.invalid(); haptic(30, 1); syncSubHud(); if (miss >= 3) subFinish(false); return false;
      };
      const nearest = (x, y, rr = 26) => { let hit = -1, bd = rr; geo.S.forEach((p, i) => { const dd = Math.hypot(p[0] - x, p[1] - y); if (dd < bd) { bd = dd; hit = i; } }); return hit; };
      const g = {
        dbg: { edges: () => [...pick.edges], pt: (i) => geo.S[i], name: pick.d.name, n: stars.length, decoys: decoys.length },
        goal: L`목표: 별자리 선 ${pick.edges.size}개 잇기 · 틀려도 되는 횟수 3번`, failMsg: L("세 번 틀렸어요."),
        hud: () => L`이은 선 ${done.size}/${pick.edges.size} · 틀린 횟수 ${miss}/3` + (hints ? " · " + L`힌트 ${hints}` : ""),
        action: () => ({ label: L("힌트"), on: !g.over && !finT }),
        act() { if (g.over || finT) return; const left = [...pick.edges].filter(k => !done.has(k)); if (!left.length) return; hintE = [left[Math.floor(Math.random() * left.length)], performance.now()]; hints++; sfx.click(); syncSubHud(); },
        hint: (w, h) => { if (!geo) return null; const [k] = [...pick.edges]; const [a, b2] = k.split("-").map(Number); return { x0: geo.S[a][0], y0: geo.S[a][1], x1: geo.S[b2][0], y1: geo.S[b2][1], text: L("별에서 별로 그어서 이어요") }; },
        stars: () => { const e = miss + hints; return e === 0 ? 3 : e <= 1 ? 2 : 1; },
        meter: () => ({ big: pick.edges.size - done.size, unit: L("선 남았어요"), side: L`틀린 횟수 ${miss}/3` + (hints ? " · " + L`힌트 ${hints}` : ""), frac: 1 - done.size / pick.edges.size }),
        rules: () => [L("틀림·힌트 없이"), L("틀림·힌트 1번까지"), L("별자리 완성")],
        starTip: L("별 3개: 틀리지 않고 힌트 없이 모두 이어요."),
        down(x, y) { if (g.over || !geo || finT) return; subTouched(); const i = nearest(x, y); pointer = [x, y];
          if (i < 0) { sel = -1; return; }
          if (sel >= 0 && sel !== i) { const ok = tryEdge(sel, i); sel = ok ? i : -1; drawFrom = ok ? i : -1; return; }
          sel = i; drawFrom = i; sfx.click(); },
        drag(x, y) { if (drawFrom < 0 || g.over || finT) return; pointer = [x, y]; const i = nearest(x, y, 20); if (i >= 0 && i !== drawFrom) { const ok = tryEdge(drawFrom, i); drawFrom = ok ? i : -1; sel = ok ? i : -1; } },
        up() { pointer = null; drawFrom = -1; },
        draw(ctx, w, h, now) {
          const xs = P.map(p => p[0]), ys = P.map(p => p[1]), mnx = Math.min(...xs), mxx = Math.max(...xs), mny = Math.min(...ys), mxy = Math.max(...ys);
          const sc = Math.min((w - 60) / Math.max(1e-6, mxx - mnx), (h - 70) / Math.max(1e-6, mxy - mny)), cx = (mnx + mxx) / 2, cy = (mny + mxy) / 2;
          const to = (p) => [w / 2 + (p[0] - cx) * sc, h / 2 - (p[1] - cy) * sc];
          const S = P.map(to); geo = { S };
          // faint field stars for depth
          for (const [p, m] of FP) { const [x, y] = to(p); if (x < 0 || x > w || y < 0 || y > h) continue; ctx.fillStyle = `rgba(226,234,255,${0.12 + (6 - m) * 0.06})`; ctx.beginPath(); ctx.arc(x, y, 0.7, 0, TAU); ctx.fill(); }
          // finished: the whole figure glows
          const fin = finT ? ease3((now - finT) / 700) : 0;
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
          if (fin > 0) { ctx.globalAlpha = fin; ctx.fillStyle = "#FFF1CC"; ctx.font = "800 22px Pretendard Variable, sans-serif"; ctx.textAlign = "center"; ctx.fillText(pick.d.name, w / 2, 26); ctx.globalAlpha = 1; }
        }
      };
      return g;
    }

    // =====================================================
    // 6) GRAVITY SLINGSHOT — planets really orbit, so timing matters; passing behind a moving planet gains speed
    // =====================================================
    const SLING_BODIES = ["mars", "jupiter", "saturn", "neptune", "venus", "uranus"];
    function slingGame(n) {
      const rnd = Math.random;
      // world: x in [0,1], y in [0,A]; A is fixed from the screen shape when the stage starts
      const A = Math.max(1.05, Math.min(2.0, (innerHeight - 200) / Math.max(200, innerWidth - 28)));
      const G = 0.00045, fuelMax = n >= 8 ? (n >= 20 ? 3 : 2) : 0;
      let sun, planets, tgt, start, cps;
      const pos = (p, t) => [p.cx + Math.cos(p.ph + p.w * t) * p.R, p.cy + Math.sin(p.ph + p.w * t) * p.R];
      const accel = (x, y, t) => { let ax = 0, ay = 0, hit = false;
        const add = (px, py, m, rr) => { const dx = px - x, dy = py - y, d2 = dx * dx + dy * dy, d = Math.sqrt(d2); if (d < rr) hit = true; const a = G * m / Math.max(d2, 0.0015); ax += a * dx / d; ay += a * dy / d; };
        if (sun) add(sun.x, sun.y, sun.m * 3, 0.05);
        for (const p of planets) { const [px, py] = pos(p, t); add(px, py, p.m, p.r); }
        return [ax, ay, hit]; };
      const sim = (vx, vy, t0, steps, cb) => { let x = start.x, y = start.y, t = t0; for (let i = 0; i < steps; i++) { const [ax, ay, hit] = accel(x, y, t); if (hit) return cb(x, y, "hit"); vx += ax; vy += ay; x += vx; y += vy; t += 1 / 60; if (cb(x, y) === false) return; if (x < -0.15 || x > 1.15 || y < -0.15 || y > A + 0.15) return cb(x, y, "out"); } };
      const launchV = (dx, dy) => { const pw = Math.min(0.32, Math.hypot(dx, dy)), ang = Math.atan2(dy, dx), v = pw * 0.034; return [Math.cos(ang) * v, Math.sin(ang) * v, pw]; };
      // how many random shots from the start reach the target (through the checkpoints), from time t0
      const shoot = (a, pw, t0, keep) => { const [vx, vy] = launchV(Math.cos(a) * pw, Math.sin(a) * pw); let cp = 0, res = null; const pts = keep ? [] : null;
        sim(vx, vy, t0, 1400, (x, y, why) => { if (why) { res = why; return false; } if (pts) pts.push([x, y]); const c = cps[cp]; if (c && Math.hypot(x - c.x, y - c.y) < c.r) cp++; if (Math.hypot(x - tgt.x, y - tgt.y) < tgt.r) { res = cp >= cps.length ? "win" : "early"; return false; } }); return { res, pts }; };
      const search = (tries, t0) => { let ok = 0; const wins = []; for (let i = 0; i < tries; i++) { const a = rnd() * TAU, pw = 0.04 + rnd() * 0.28; if (shoot(a, pw, t0).res === "win") { ok++; wins.push([a, pw]); } } return { ok, tries, wins }; };
      const layout = () => {
        sun = n >= 13 ? { x: 0.5, y: A * 0.55, m: 0.35 } : null;
        const nP = n < 6 ? 1 : n < 13 ? 2 : 3; planets = [];
        for (let i = 0; i < nP; i++) {
          const cx = 0.3 + rnd() * 0.4, cy = A * (0.3 + rnd() * 0.45), R = n < 6 ? 0.02 + rnd() * 0.03 : 0.07 + rnd() * 0.09, w = (rnd() < 0.5 ? -1 : 1) * (0.35 + rnd() * 0.45) * (n < 6 ? 0.4 : 1);
          planets.push({ cx: sun ? sun.x : cx, cy: sun ? sun.y : cy, R: sun ? 0.16 + i * 0.12 : R, w: sun ? (0.5 - i * 0.12) * (i % 2 ? -1 : 1) : w, ph: rnd() * TAU, m: 0.5 + rnd() * 0.6, r: 0.035 + rnd() * 0.018, body: SLING_BODIES[(i + n) % SLING_BODIES.length] });
        }
        tgt = { x: 0.85, y: A * (0.12 + rnd() * 0.4), r: Math.max(0.04, 0.075 - n * 0.0012) };
        start = { x: 0.1, y: A * (0.72 + rnd() * 0.18) };
        cps = [];
      };
      // pick a layout whose difficulty suits the stage: easy stages need many winning shots, late ones only a few
      // every layout is checked by real test shots; a stage is never handed out unless enough of them land
      const need = Math.max(8, Math.round(40 - n * 1.1));
      let best = null;
      for (let k = 0; k < 60; k++) {
        layout(); const r = search(260, 0);
        if (r.ok >= need) { best = null; break; }
        if (!best || r.ok > best.ok) best = { ok: r.ok, sun, planets, tgt, start };
      }
      if (best) {
        ({ sun, planets, tgt, start } = best);
        // still too few ways in: soften gravity and widen the target until there are
        for (let k = 0; k < 6 && search(260, 0).ok < 4; k++) { for (const p of planets) p.m *= 0.75; if (sun) sun.m *= 0.75; tgt.r *= 1.12; }
      }
      // from stage 21 the probe must pass numbered rings placed along one real winning path (a small grand tour)
      if (n >= 21) {
        const r = search(400, 0);
        if (r.wins.length) {
          // the rings sit on a shot whose near neighbours also work, so a human hand can repeat it
          const k = n >= 27 ? [0.38, 0.7] : [0.5]; let bestW = null;
          for (const [a, pw] of r.wins.slice(0, 40)) {
            const P = shoot(a, pw, 0, true).pts; if (!P || P.length < 20) continue;
            const ring = k.map(f => { const q = P[Math.floor(P.length * f)]; return { x: q[0], y: q[1], r: 0.075 }; });
            cps = ring; let rob = 0; for (const [da, dp] of [[0.03, 0], [-0.03, 0], [0, 0.012], [0, -0.012], [0.015, 0.006], [-0.015, -0.006]]) if (shoot(a + da, pw + dp, 0).res === "win") rob++;
            if (!bestW || rob > bestW.rob) bestW = { rob, ring };
          }
          cps = bestW && bestW.rob >= 3 ? bestW.ring : [];
        }
        if (cps.length && search(600, 0).ok < 6) cps = [];
      }
      let shots = 3, used = 0, aim = null, fly = null, trails = [], geo = null, clock = 0, last = 0;
      const preview = n < 10 ? 150 : n < 20 ? 100 : 70;
      const g = {
        dbg: { search: (t = 500) => search(t, clock), aim: (a, pw) => { const [vx, vy] = launchV(Math.cos(a) * pw, Math.sin(a) * pw); fly = { x: start.x, y: start.y, vx, vy, t: clock, pts: [[start.x, start.y]], cp: 0, fuel: fuelMax, steps: 0 }; shots--; used++; } },
        goal: L`목표: 탐사선을 고리 안으로` + (cps.length ? " · " + L`번호 고리를 차례로 지나서` : "") + (fuelMax ? " · " + L("날아가는 중에 누르면 가속") : ""),
        hud: () => L`남은 발사 ${shots}번` + (fly && fuelMax ? " · " + L`가속 ${fly.fuel}/${fuelMax}` : fuelMax ? " · " + L`가속 ${fuelMax}번` : ""),
        hint: (w, h) => geo ? { x0: geo.X(start.x) + 50, y0: geo.Y(start.y) - 30, x1: geo.X(start.x) - 10, y1: geo.Y(start.y) + 40, text: L("누른 채 뒤로 당겼다 놓아요") } : null,
        stars: () => used <= 1 ? 3 : used === 2 ? 2 : 1,
        meter: () => ({ big: shots, unit: L("번 더 쏠 수 있어요"), side: fuelMax ? L`가속 ${fly ? fly.fuel : fuelMax}/${fuelMax}` : "", frac: shots / Math.max(1, shots + used), low: shots <= 1 }),
        rules: () => [L("한 번에 성공"), L("두 번 만에"), L("목표에 닿기")],
        starTip: L("별 3개: 한 번에 성공해요. 행성 뒤쪽을 스치면 속도를 얻어요."),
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
          fly = { x: start.x, y: start.y, vx, vy, t: clock, pts: [[start.x, start.y]], cp: 0, fuel: fuelMax, steps: 0 }; shots--; used++; sfx.warp(); syncSubHud();
        },
        draw(ctx, w, h, now) {
          const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
          // the world keeps its shape on any screen; time runs only while the probe flies, so the preview is exact
          const W = Math.min(w, h / A), ox = (w - W) / 2, oy = (h - A * W) / 2, X = (v) => ox + v * W, Y = (v) => oy + v * W; geo = { W, X, Y };
          ctx.strokeStyle = "rgba(127,212,216,0.08)"; ctx.strokeRect(ox + 0.5, oy + 0.5, W - 1, A * W - 1);
          if (sun) { const sx = X(sun.x), sy = Y(sun.y); const gg = ctx.createRadialGradient(sx, sy, 2, sx, sy, W * 0.09); gg.addColorStop(0, "#FFFFFF"); gg.addColorStop(0.3, "#FFE6A0"); gg.addColorStop(1, "rgba(255,170,80,0)"); ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(sx, sy, W * 0.09, 0, TAU); ctx.fill(); }
          for (const p of planets) {
            ctx.strokeStyle = "rgba(242,234,214,0.1)"; ctx.setLineDash([3, 6]); ctx.beginPath(); ctx.arc(X(p.cx), Y(p.cy), p.R * W, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
            const [px, py] = pos(p, clock);
            for (let k = 1; k <= 3; k++) { ctx.strokeStyle = `rgba(127,212,216,${0.09 - k * 0.02})`; ctx.beginPath(); ctx.arc(X(px), Y(py), p.r * W * (1.6 + k * 0.9 * p.m), 0, TAU); ctx.stroke(); }
            const sz = p.r * W * 2.6, spr = bodySprite(p.body, Math.round(sz * 2));
            ctx.drawImage(spr, X(px) - sz * 0.695, Y(py) - sz * 0.695, sz * 1.39, sz * 1.39);
          }
          cps.forEach((c, i) => { const passed = fly && fly.cp > i; ctx.strokeStyle = passed ? "rgba(159,208,138,0.9)" : "rgba(240,211,148,0.85)"; ctx.lineWidth = 2; ctx.setLineDash([6, 4]); ctx.beginPath(); ctx.arc(X(c.x), Y(c.y), c.r * W, 0, TAU); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = ctx.strokeStyle; ctx.font = "800 14px Pretendard Variable, sans-serif"; ctx.textAlign = "center"; ctx.fillText(String(i + 1), X(c.x), Y(c.y) + 5); });
          ctx.strokeStyle = "#7FD4D8"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(X(tgt.x), Y(tgt.y), tgt.r * W, 0, TAU); ctx.stroke();
          ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(X(tgt.x), Y(tgt.y), tgt.r * W * (0.45 + 0.2 * Math.sin(now / 200)), 0, TAU); ctx.stroke();
          if (aim && aim.cur) {
            const dx = (aim.x - aim.cur.x) / W, dy = (aim.y - aim.cur.y) / W, [vx, vy] = launchV(dx, dy);
            ctx.fillStyle = "rgba(240,211,148,0.8)"; let k = 0;
            sim(vx, vy, clock, preview, (px, py, why) => { if (why) return false; if (k++ % 5 === 0) { ctx.beginPath(); ctx.arc(X(px), Y(py), 1.8, 0, TAU); ctx.fill(); } });
            ctx.strokeStyle = "rgba(240,211,148,0.5)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(X(start.x), Y(start.y)); ctx.lineTo(X(start.x) - dx * W, Y(start.y) - dy * W); ctx.stroke();
          }
          for (const tp of trails.slice(-2)) { ctx.strokeStyle = "rgba(242,234,214,0.14)"; ctx.lineWidth = 1; ctx.beginPath(); tp.forEach(([a, b2], i) => i ? ctx.lineTo(X(a), Y(b2)) : ctx.moveTo(X(a), Y(b2))); ctx.stroke(); }
          let px = start.x, py = start.y, ang = -0.6;
          if (fly) {
            const nStep = Math.max(1, Math.min(3, Math.round(dt * 60)));
            for (let s = 0; s < nStep && fly; s++) {
              const [ax, ay, hit] = accel(fly.x, fly.y, fly.t); fly.vx += ax; fly.vy += ay; fly.x += fly.vx; fly.y += fly.vy; fly.t += 1 / 60; fly.steps++;
              fly.pts.push([fly.x, fly.y]); clock = fly.t;
              const c = cps[fly.cp]; if (c && Math.hypot(fly.x - c.x, fly.y - c.y) < c.r) { fly.cp++; sfx.coin(); subBurst(X(c.x), Y(c.y), "#9FD08A", 10, 80); }
              let res = null;
              if (hit) res = "hit"; else if (fly.x < -0.15 || fly.x > 1.15 || fly.y < -0.15 || fly.y > A + 0.15 || fly.steps > 1400) res = "out";
              else if (Math.hypot(fly.x - tgt.x, fly.y - tgt.y) < tgt.r) res = fly.cp >= cps.length ? "win" : "early";
              if (res) {
                trails.push(fly.pts); const fx = fly.x, fy = fly.y; fly = null; clock = 0; syncSubHud();
                if (res === "win") { subBurst(X(fx), Y(fy), "#7FD4D8", 24, 140); subFinish(true); }
                else { if (res === "hit") subBurst(X(fx), Y(fy), "#EE8A7A", 16, 120); if (res === "early") subFloat(X(fx), Y(fy) - 10, L("번호 고리를 먼저!"), "#F0D394"); sfx.invalid(); if (shots <= 0) subFinish(false); }
              }
            }
            if (fly) {
              ctx.strokeStyle = "rgba(255,214,150,0.65)"; ctx.lineWidth = 2; ctx.beginPath(); const P = fly.pts, s0 = Math.max(0, P.length - 220); for (let i = s0; i < P.length; i++) { const [a, b2] = P[i]; i > s0 ? ctx.lineTo(X(a), Y(b2)) : ctx.moveTo(X(a), Y(b2)); } ctx.stroke();
              px = fly.x; py = fly.y; ang = Math.atan2(fly.vy, fly.vx);
              if (fly.boost && now - fly.boost < 350) { ctx.fillStyle = "rgba(127,212,216,0.8)"; ctx.beginPath(); ctx.arc(X(px) - Math.cos(ang) * 10, Y(py) - Math.sin(ang) * 10, 6 * (1 - (now - fly.boost) / 350), 0, TAU); ctx.fill(); }
            }
          }
          ctx.save(); ctx.translate(X(px), Y(py)); ctx.rotate(ang);
          ctx.fillStyle = "#D9B26A"; ctx.fillRect(-4, -4, 8, 8); ctx.fillStyle = "#3A5A9A"; ctx.fillRect(-2, -13, 4, 8); ctx.fillRect(-2, 5, 4, 8); ctx.fillStyle = "#F2EAD6"; ctx.beginPath(); ctx.arc(5, 0, 2.5, 0, TAU); ctx.fill();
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
        ctx.fillStyle = b.main ? (on ? "#FFE0A0" : "#F2B95A") : on ? "rgba(127,212,216,0.35)" : "rgba(16,26,60,0.92)";
        ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 16); ctx.fill();
        ctx.strokeStyle = on ? "#7FD4D8" : b.main ? "#FFE0A0" : "rgba(238,244,255,0.3)"; ctx.lineWidth = on ? 3 : 1.5; ctx.stroke();
        ctx.fillStyle = b.main ? "#1B1204" : "#EEF4FF"; ctx.font = "800 16px Pretendard Variable, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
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
    const pilotDt = (g, now) => { if (g.last && now <= g.last) return 0; const dt = g.last ? Math.min(0.033, (now - g.last) / 1000) : 0; g.last = now; return dt; };

    // =====================================================
    // 7) LANDER — fly a lander down onto the pad: the Moon (1–10), Mars (11–20), Titan (21–30)
    //    hold the main engine to slow the fall, side jets to slide; land slow, on the pad, before the fuel runs out
    // =====================================================
    function landerGame(n) {
      const world = n <= 10 ? "moon" : n <= 20 ? "mars" : "titan", k = ((n - 1) % 10) / 9;
      const W0 = { moon: { g: 1.62, drag: 0, name: L("달"), ground: "#8E8A86", rim: "#B8B2AA", sky: null, gust: 0 },
                   mars: { g: 3.71, drag: 0.012, name: L("화성"), ground: "#B0603A", rim: "#D98A5E", sky: "rgba(190,110,70,0.18)", gust: 0.5 },
                   titan: { g: 1.35, drag: 0.09, name: L("타이탄"), ground: "#8A6A3A", rim: "#C2964E", sky: "rgba(220,160,70,0.22)", gust: 1.1 } }[world];
      const thrust = W0.g * 2.5 + 1.2, side = 1.5 + W0.g * 0.15;
      const padW = 0.24 - k * 0.13, alt0 = 110 + k * 70 + (world === "titan" ? 40 : 0), vx0 = 3 + k * 11;
      // the tank always shows 100%; how long it lasts = what a careful descent needs × a margin (2.1 at the start of each world, 1.3 at its end)
      const needSec = alt0 / 3 * (W0.g / thrust) * (world === "titan" ? 0.6 : 1) + 7 + vx0 * 0.5, margin = 2.1 - k * 0.8, burnMain = 100 / (needSec * margin), burnSide = burnMain * 0.45, fuel0 = 100;
      const N = 60, padC = 0.22 + Math.random() * 0.56, ph = Math.random() * 9, rough = 1 + k * 0.6 + (world === "mars" ? 0.4 : 0);
      const terrain = []; for (let i = 0; i <= N; i++) { const x = i / N, d = Math.abs(x - padC) - padW / 2, hill = (14 + 9 * Math.sin(x * 7 + ph) + 5 * Math.sin(x * 19 + ph * 2) + 3 * Math.sin(x * 41 + ph)) * rough; terrain.push([x, d < 0 ? 0 : hill * Math.min(1, d / 0.06)]); }
      const ground = (x) => { const f = Math.max(0, Math.min(N - 0.0001, x * N)), i = Math.floor(f), t = f - i; return terrain[i][1] * (1 - t) + terrain[i + 1][1] * t; };
      const SPAN = 200;   // metres across the screen
      const s = { x: Math.min(0.9, Math.max(0.1, padC + (Math.random() < 0.5 ? -1 : 1) * (0.2 + k * 0.15))), alt: alt0, vy: 0, vx: 0, fuel: fuel0, flame: 0, t: 0 };
      s.vx = (s.x < padC ? 1 : -1) * vx0 * (Math.random() < 0.5 ? 1 : -0.4);
      let btns = [], over = false, res = null; const pad = padInput(() => btns);
      const LIM = { vy: 2, vx: 1 };
      const g = {
        goal: L`목표: ${W0.name}의 노란 착륙장에 아래로 2m/s, 옆으로 1m/s보다 느리게 내려앉아요`,
        failMsg: L("착륙에 실패했어요."),
        hud: () => L`연료 ${Math.round(s.fuel)}% · 고도 ${Math.max(0, s.alt - ground(s.x)).toFixed(0)}m`,
        hint: (w, h) => btns[1] ? { x0: btns[1].x + btns[1].w / 2, y0: btns[1].y + 30, x1: btns[1].x + btns[1].w / 2, y1: btns[1].y + 30, ty: btns[1].y - 40, text: L("엔진을 누르고 있으면 떨어지는 속도가 줄어요") } : null,
        stars: () => res && res.fuel >= fuel0 * 0.35 && res.vy < 1.2 ? 3 : res && res.fuel >= fuel0 * 0.15 ? 2 : 1,
        meter: () => ({ big: Math.round(s.fuel), unit: L("% 연료"), side: L`고도 ${Math.max(0, s.alt - ground(s.x)).toFixed(0)}m`, frac: s.fuel / 100, low: s.fuel < 20 }),
        starsNow: () => s.fuel >= fuel0 * 0.35 && !(s.vy > 1.2 && s.alt - ground(s.x) < 30) ? 3 : s.fuel >= fuel0 * 0.15 ? 2 : 1,
        rules: () => [L("연료 35%↑ · 1.2m/s↓"), L("연료 15%↑"), L("착륙 성공")],
        starTip: L("별 3개: 연료를 35% 넘게 남기고, 아래로 1.2m/s보다 살살 내려앉기."),
        doneNote: world === "moon" ? L("달의 중력은 지구의 약 6분의 1(1.62m/s²)이에요. 아폴로 11호의 이글도 연료 경고등이 켜진 채 손으로 조종해 내려앉았어요.")
          : world === "mars" ? L("화성의 중력은 지구의 약 38%(3.71m/s²)예요. 대기가 아주 옅어서 낙하산만으로는 충분히 느려지지 않아, 마지막은 엔진(또는 에어백·스카이 크레인)으로 내려앉아요.")
          : L("타이탄은 중력이 달보다 약하고(1.35m/s²) 대기는 지구보다 짙어요. 하위헌스 탐사선은 낙하산을 타고 2시간 넘게 내려갔어요."),
        dbg: { s, padC, padW, ground, thrust, gr: W0.g, keys: pad.keys, auto: null },
        pdown(id, x, y) { if (pad.pdown(id, x, y)) { subTouched(); g.started = true; } }, pmove: pad.pmove, pup: pad.pup, pclear: pad.clear,
        draw(ctx, w, h, now) {
          const dt = g.started || g.dbg.auto ? pilotDt(g, now) : (g.last = now, 0);
          btns = padButtons([{ key: "L", label: L("◀ 옆 분사") }, { key: "E", label: L("주 엔진"), main: true, wgt: 1.5 }, { key: "R", label: L("옆 분사 ▶") }], w, h);
          const keys = g.dbg.auto ? g.dbg.auto(s) : pad.keys;
          if (!over && dt) {
            s.t += dt;
            let ay = -W0.g - W0.drag * s.vy * Math.abs(s.vy), ax = -W0.drag * s.vx * Math.abs(s.vx) + (W0.gust && n % 10 >= 3 ? W0.gust * k * Math.sin(s.t * 0.9 + ph) : 0);
            const burn = (on, f) => on && s.fuel > 0 ? (s.fuel = Math.max(0, s.fuel - f * dt), true) : false;
            if (burn(keys.has("E"), burnMain)) { ay += thrust; s.flame = 1; if (Math.random() < 0.25) sfx.tone(90 + Math.random() * 40, 0.05, "sawtooth", 0.012); } else s.flame *= 0.8;
            if (burn(keys.has("L"), burnSide)) ax -= side;
            if (burn(keys.has("R"), burnSide)) ax += side;
            s.vy += ay * dt; s.vx += ax * dt; s.alt += s.vy * dt; s.x += s.vx * dt / SPAN;
            if (s.alt > alt0 * 1.15) { s.alt = alt0 * 1.15; s.vy = Math.min(0, s.vy); }
            if (s.x < 0.03) { s.x = 0.03; s.vx = Math.abs(s.vx) * 0.3; } if (s.x > 0.97) { s.x = 0.97; s.vx = -Math.abs(s.vx) * 0.3; }
            const gh = ground(s.x);
            if (s.alt <= gh) {
              s.alt = gh; over = true; const onPad = Math.abs(s.x - padC) < padW / 2, soft = -s.vy < LIM.vy && Math.abs(s.vx) < LIM.vx;
              res = { fuel: s.fuel, vy: -s.vy, vx: Math.abs(s.vx), ok: onPad && soft };
              if (res.ok) { sfx.coin(); subBurst(s.x * w, h * 0.5, "#FFE6A0", 16, 120); subFinish(true); }
              else { g.failMsg = !onPad ? L("착륙장을 벗어났어요.") : -s.vy >= LIM.vy ? L`아래로 ${(-s.vy).toFixed(1)}m/s로 닿았어요. 2m/s보다 느려야 해요.` : L`옆으로 ${Math.abs(s.vx).toFixed(1)}m/s로 닿았어요. 1m/s보다 느려야 해요.`; haptic(80, 2); subFinish(false); }
              syncSubHud();
            }
            if (Math.floor(s.t * 5) !== Math.floor((s.t - dt) * 5)) syncSubHud();
          }
          // scene
          const top = 8, sceneTop = 70, bottom = btns[0].y - 70, scale = (bottom - sceneTop - 20) / (alt0 + 20), Y = (a) => bottom - a * scale;
          if (W0.sky) { ctx.fillStyle = W0.sky; ctx.fillRect(0, 0, w, bottom + 70); }
          if (world === "moon") { const ex = w * 0.82, ey = top + 50, eg = ctx.createRadialGradient(ex - 5, ey - 5, 2, ex, ey, 18); eg.addColorStop(0, "#CDE8FF"); eg.addColorStop(0.7, "#3E7FD0"); eg.addColorStop(1, "#1C3E80"); ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(ex, ey, 16, 0, TAU); ctx.fill(); }
          if (world === "titan") { ctx.fillStyle = "rgba(240,190,100,0.8)"; ctx.beginPath(); ctx.ellipse(w * 0.82, top + 36, 30, 7, -0.25, 0, TAU); ctx.fill(); ctx.fillStyle = "#E8C890"; ctx.beginPath(); ctx.arc(w * 0.82, top + 36, 12, 0, TAU); ctx.fill(); }
          ctx.fillStyle = W0.ground; ctx.beginPath(); ctx.moveTo(0, bottom + 70); for (const [x, hh] of terrain) ctx.lineTo(x * w, Y(hh)); ctx.lineTo(w, bottom + 70); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = W0.rim; ctx.lineWidth = 1.5; ctx.beginPath(); terrain.forEach(([x, hh], i) => i ? ctx.lineTo(x * w, Y(hh)) : ctx.moveTo(x * w, Y(hh))); ctx.stroke();
          const px0 = (padC - padW / 2) * w, px1 = (padC + padW / 2) * w, py = Y(0), bl = 0.5 + 0.5 * Math.sin(now / 200);
          ctx.fillStyle = "#FFC46B"; ctx.fillRect(px0, py - 3, px1 - px0, 4);
          ctx.fillStyle = `rgba(255,196,107,${0.4 + bl * 0.6})`; ctx.beginPath(); ctx.arc(px0, py - 7, 3, 0, TAU); ctx.arc(px1, py - 7, 3, 0, TAU); ctx.fill();
          const lx = s.x * w, ly = Y(s.alt) - 12;
          ctx.save(); ctx.translate(lx, ly);
          if (s.flame > 0.05 && !over) { const fl = 10 + Math.random() * 10 * s.flame, fg = ctx.createLinearGradient(0, 8, 0, 8 + fl); fg.addColorStop(0, "#FFFFFF"); fg.addColorStop(0.4, "#FFC46B"); fg.addColorStop(1, "rgba(255,120,60,0)"); ctx.fillStyle = fg; ctx.beginPath(); ctx.moveTo(-4, 8); ctx.lineTo(4, 8); ctx.lineTo(0, 8 + fl); ctx.closePath(); ctx.fill(); }
          if (keys.has("L") && s.fuel > 0 && !over) { ctx.fillStyle = "#BFE8FF"; ctx.fillRect(14, -2, 6 + Math.random() * 5, 2); }
          if (keys.has("R") && s.fuel > 0 && !over) { ctx.fillStyle = "#BFE8FF"; ctx.fillRect(-14, -2, -6 - Math.random() * 5, 2); }
          ctx.strokeStyle = "#D9D2C2"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-8, 4); ctx.lineTo(-13, 12); ctx.moveTo(8, 4); ctx.lineTo(13, 12); ctx.moveTo(-15, 12); ctx.lineTo(-11, 12); ctx.moveTo(11, 12); ctx.lineTo(15, 12); ctx.stroke();
          ctx.fillStyle = "#E8B84A"; ctx.fillRect(-9, -1, 18, 8);
          ctx.fillStyle = "#D8DCE4"; ctx.beginPath(); ctx.moveTo(-7, -1); ctx.lineTo(-5, -10); ctx.lineTo(5, -10); ctx.lineTo(7, -1); ctx.closePath(); ctx.fill();
          ctx.fillStyle = "#1E2A44"; ctx.fillRect(-3, -8, 6, 3);
          ctx.restore();
          if (!over && s.alt - ground(s.x) < 45) { ctx.strokeStyle = "rgba(127,224,230,0.7)"; ctx.setLineDash([3, 4]); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(lx, ly + 14); ctx.lineTo(lx, Y(ground(s.x))); ctx.stroke(); ctx.setLineDash([]); }
          // gauges: down speed / side speed, green when safe
          const vyOk = -s.vy < LIM.vy, vxOk = Math.abs(s.vx) < LIM.vx;
          ctx.font = "800 14px Pretendard Variable, sans-serif"; ctx.textAlign = "left";
          const tag = (x, label, val, ok) => { const t = `${label} ${val}`, tw = ctx.measureText(t).width + 18; ctx.fillStyle = "rgba(10,16,40,0.85)"; ctx.beginPath(); ctx.roundRect(x, top, tw, 26, 13); ctx.fill(); ctx.fillStyle = ok ? "#9FE0A0" : "#FF9A88"; ctx.fillText(t, x + 9, top + 18); return tw; };
          let tx = 10; tx += tag(tx, s.vy > 0 ? L("위로") : L("아래로"), Math.abs(s.vy).toFixed(1) + "m/s", vyOk) + 6; tag(tx, L("옆으로"), Math.abs(s.vx).toFixed(1) + "m/s", vxOk);
          // fuel bar
          ctx.fillStyle = "rgba(10,16,40,0.85)"; ctx.beginPath(); ctx.roundRect(10, top + 32, 120, 10, 5); ctx.fill();
          ctx.fillStyle = s.fuel < 20 ? "#FF9A88" : "#FFC46B"; ctx.beginPath(); ctx.roundRect(10, top + 32, 120 * s.fuel / 100, 10, 5); ctx.fill();
          drawPadButtons(ctx, btns, keys);
          if (!g.started && !g.dbg.auto) startCue(ctx, w, bottom - 40, L("버튼을 누르면 내려가기 시작해요"));
        }
      };
      return g;
    }
    function startCue(ctx, w, y, text) { ctx.font = "800 15px Pretendard Variable, sans-serif"; const tw = ctx.measureText(text).width + 28; ctx.fillStyle = "rgba(10,16,40,0.9)"; ctx.beginPath(); ctx.roundRect(w / 2 - tw / 2, y - 18, tw, 36, 18); ctx.fill(); ctx.fillStyle = "#FFE0A0"; ctx.textAlign = "center"; ctx.fillText(text, w / 2, y + 5); }

    // =====================================================
    // 8) DOCKING — the station turns; push in, brake, and touch its port while it faces you
    //    from stage 11, debris crosses the approach; from stage 21 the station also wobbles faster and slower
    // =====================================================
    function dockGame(n) {
      const k = (n - 1) / 29;
      // a full tank is about 25 s of thrust at the start, 18 s at stage 30
      const spin0 = 0.2 + k * 0.32, tol = 0.44 - k * 0.18, vmax = 0.65 - k * 0.25, fuel0 = 100, burnRate = 4 * (1 + k * 0.4), D0 = 60 + k * 30;
      const s = { d: D0, v: 0, a: Math.random() * TAU, fuel: fuel0, t: 0 };
      const nd = n >= 11 ? Math.min(2, 1 + Math.floor((n - 11) / 8)) : 0;
      const debris = Array.from({ length: nd }, (_, i) => ({ at: D0 * (0.3 + 0.5 * (i + 0.5) / nd), ph: Math.random(), per: 14 - k * 4 + Math.random() * 3, r: 1.6, dir: Math.random() < 0.5 ? 1 : -1 }));
      const spinAt = (t) => spin0 * (n >= 21 ? 1 + 0.25 * Math.sin(t * 0.6) : 1);
      let btns = [], over = false, res = null; const pad = padInput(() => btns);
      // debris i is in the corridor when its sweep phase is near the middle
      const debrisX = (d, t) => d.dir * (((t / d.per + d.ph) % 1) * 3 - 1.5);   // one pass per period, from one side to the other; 0 = on the approach line
      const g = {
        goal: L`목표: 초록 도킹 문이 이쪽을 볼 때, ${vmax.toFixed(2)}m/s보다 느리게 닿아요`,
        failMsg: L("도킹에 실패했어요."),
        hud: () => L`연료 ${Math.round(s.fuel)}% · 거리 ${s.d.toFixed(1)}m`,
        hint: () => btns[1] ? { x0: btns[1].x + btns[1].w / 2, y0: btns[1].y + 30, x1: btns[1].x + btns[1].w / 2, y1: btns[1].y + 30, ty: btns[1].y - 40, text: L("짧게 눌러 밀고, 나머지는 흘러가게 두세요") } : null,
        stars: () => res && res.fuel >= fuel0 * 0.45 && res.v < vmax * 0.6 ? 3 : res && res.fuel >= fuel0 * 0.2 ? 2 : 1,
        meter: () => ({ big: Math.round(s.fuel), unit: L("% 연료"), side: L`거리 ${s.d.toFixed(1)}m`, frac: s.fuel / 100, low: s.fuel < 20 }),
        starsNow: () => s.fuel >= fuel0 * 0.45 ? 3 : s.fuel >= fuel0 * 0.2 ? 2 : 1,
        rules: () => [L`연료 45%↑ · ${(Math.floor(vmax * 60) / 100).toFixed(2)}m/s↓`, L("연료 20%↑"), L("도킹 성공")],
        starTip: L`별 3개: 연료를 45% 넘게 남기고, ${(Math.floor(vmax * 60) / 100).toFixed(2)}m/s보다 살살 닿기.`,
        doneNote: L("국제우주정거장에 다가가는 우주선도 마지막 몇 미터는 초속 10센티미터 안팎으로 아주 천천히 붙어요."),
        dbg: { s, tol, vmax, spinAt, debris, debrisX, burnRate, keys: pad.keys, auto: null },
        pdown(id, x, y) { if (pad.pdown(id, x, y)) { subTouched(); g.started = true; } }, pmove: pad.pmove, pup: pad.pup, pclear: pad.clear,
        draw(ctx, w, h, now) {
          const dt = g.started || g.dbg.auto ? pilotDt(g, now) : (g.last = now, 0);
          btns = padButtons([{ key: "B", label: L("역분사 (감속)") }, { key: "F", label: L("앞으로 분사"), main: true }], w, h);
          const keys = g.dbg.auto ? g.dbg.auto(s) : pad.keys;
          const off = () => Math.abs(Math.atan2(Math.sin(s.a), Math.cos(s.a)));
          if (!over && dt) {
            s.t += dt; s.a = (s.a + spinAt(s.t) * dt) % TAU;
            const burn = (on) => on && s.fuel > 0 ? (s.fuel = Math.max(0, s.fuel - burnRate * dt), true) : false;
            if (burn(keys.has("F"))) { s.v += 1.1 * dt; if (Math.random() < 0.25) sfx.tone(140, 0.04, "sawtooth", 0.012); }
            if (burn(keys.has("B"))) s.v = s.v - 1.1 * dt;
            s.d -= s.v * dt; if (s.d > D0 + 15) { s.d = D0 + 15; s.v = 0; }
            for (const d of debris) if (Math.abs(s.d - d.at) < d.r && Math.abs(debrisX(d, s.t)) < 0.12) { over = true; res = null; g.failMsg = L("우주 쓰레기에 부딪혔어요. 지나갈 때를 기다렸다가 건너요."); haptic(80, 2); subFinish(false); }
            if (!over && s.d <= 0) {
              s.d = 0; over = true; const aligned = off() < tol, soft = s.v > 0 && s.v < vmax;
              res = { fuel: s.fuel, v: s.v, ok: aligned && soft };
              if (res.ok) { sfx.coin(); subBurst(w / 2, h * 0.36, "#9FE0A0", 16, 110); subFinish(true); }
              else { g.failMsg = !aligned ? L("도킹 문이 다른 쪽에 있었어요. 문이 이쪽으로 돌아올 때에 맞춰 닿아요.") : L`${s.v.toFixed(2)}m/s로 부딪혔어요. ${vmax.toFixed(2)}m/s보다 느려야 해요.`; haptic(80, 2); subFinish(false); }
            }
            if (!over && s.fuel <= 0 && (s.v <= 0.02 || s.d / s.v > 45)) { over = true; g.failMsg = L("연료가 떨어져 더 다가갈 수 없어요."); subFinish(false); }
            if (Math.floor(s.t * 5) !== Math.floor((s.t - dt) * 5)) syncSubHud();
          }
          const cx = w / 2, cy = Math.min(h * 0.27, 150), R = Math.min(w, h) * 0.17;
          // the approach corridor and the "port faces you" wedge
          ctx.fillStyle = off() < tol ? "rgba(159,224,160,0.14)" : "rgba(159,224,160,0.06)"; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R * 1.6, Math.PI / 2 - tol, Math.PI / 2 + tol); ctx.closePath(); ctx.fill();
          ctx.save(); ctx.translate(cx, cy); ctx.rotate(s.a);
          ctx.fillStyle = "#2A3B6E"; ctx.fillRect(-R * 2.1, -R * 0.12, R * 0.9, R * 0.24); ctx.fillRect(R * 1.2, -R * 0.12, R * 0.9, R * 0.24);
          ctx.strokeStyle = "#5C7FD8"; ctx.lineWidth = 1; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-R * 2.1 + i * R * 0.15, -R * 0.12); ctx.lineTo(-R * 2.1 + i * R * 0.15, R * 0.12); ctx.moveTo(R * 1.2 + i * R * 0.15, -R * 0.12); ctx.lineTo(R * 1.2 + i * R * 0.15, R * 0.12); ctx.stroke(); }
          ctx.strokeStyle = "#D8DEEA"; ctx.lineWidth = R * 0.16; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.stroke();
          ctx.strokeStyle = "#9AA6BE"; ctx.lineWidth = 2; for (let i = 0; i < 8; i++) { const a = i * TAU / 8; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * R, Math.sin(a) * R); ctx.stroke(); }
          ctx.fillStyle = "#E8ECF4"; ctx.beginPath(); ctx.arc(0, 0, R * 0.25, 0, TAU); ctx.fill();
          ctx.fillStyle = `rgba(159,224,160,${0.6 + 0.4 * Math.sin(now / 160)})`; ctx.beginPath(); ctx.roundRect(-R * 0.17, R * 0.93, R * 0.34, R * 0.24, 4); ctx.fill();
          ctx.restore();
          // where the port will be if you keep this speed: a dashed ghost on the ring
          if (s.v > 0.05 && !over) {
            let a = s.a, t = s.t, d = s.d; const st = 0.1; for (let i = 0; i < 3000 && d > 0; i++) { a += spinAt(t) * st; t += st; d -= s.v * st; }
            const ok = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < tol;
            ctx.save(); ctx.translate(cx, cy); ctx.rotate(a); ctx.strokeStyle = ok ? "#9FE0A0" : "#FF9A88"; ctx.lineWidth = 2; ctx.setLineDash([3, 3]);
            ctx.beginPath(); ctx.roundRect(-R * 0.2, R * 0.9, R * 0.4, R * 0.3, 4); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
            ctx.font = "800 13px Pretendard Variable, sans-serif"; ctx.textAlign = "center"; ctx.fillStyle = ok ? "#9FE0A0" : "#FF9A88";
            ctx.fillText(ok ? L("이 속도면 문에 딱 맞아요") : L("이 속도면 문이 비켜나 있어요"), cx, cy + R * 1.75);
          }
          const top = cy + R * 1.25, bot = btns[0].y - 40, Yd = (d) => top + (bot - top) * (d / (D0 + 15));
          ctx.fillStyle = "#EEF4FF"; ctx.font = "700 12px Pretendard Variable, sans-serif"; ctx.textAlign = "left";
          for (let m = 0; m <= D0 + 15; m += 20) { const yy = Yd(m); ctx.fillRect(12, yy, 10, 1.5); ctx.fillText(m + "m", 26, yy + 4); }
          for (const d of debris) { const yy = Yd(d.at), xx = cx + debrisX(d, s.t) * w * 0.45; ctx.strokeStyle = "rgba(255,154,136,0.35)"; ctx.setLineDash([4, 6]); ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(w, yy); ctx.stroke(); ctx.setLineDash([]);
            ctx.fillStyle = "#B8A898"; ctx.save(); ctx.translate(xx, yy); ctx.rotate(s.t * 2 + d.ph * 9); ctx.fillRect(-9, -4, 18, 8); ctx.fillStyle = "#6E6258"; ctx.fillRect(-4, -7, 6, 14); ctx.restore(); }
          const y = Yd(s.d);
          ctx.save(); ctx.translate(cx, y);
          if (keys.has("F") && s.fuel > 0 && !over) { ctx.fillStyle = "#FFC46B"; ctx.beginPath(); ctx.moveTo(-5, 14); ctx.lineTo(5, 14); ctx.lineTo(0, 24 + Math.random() * 8); ctx.closePath(); ctx.fill(); }
          if (keys.has("B") && s.fuel > 0 && !over) { ctx.fillStyle = "#BFE8FF"; ctx.fillRect(-14, -12, 3, -6 - Math.random() * 4); ctx.fillRect(11, -12, 3, -6 - Math.random() * 4); }
          ctx.fillStyle = "#E4E8F0"; ctx.beginPath(); ctx.moveTo(-11, 14); ctx.lineTo(-8, -10); ctx.lineTo(8, -10); ctx.lineTo(11, 14); ctx.closePath(); ctx.fill();
          ctx.fillStyle = "#1E2A44"; ctx.fillRect(-4, -4, 8, 5); ctx.fillStyle = "#9FE0A0"; ctx.fillRect(-4, -14, 8, 4);
          ctx.restore();
          const vOk = s.v > 0 && s.v < vmax, t = `${L("다가가는 속도")} ${s.v.toFixed(2)}m/s`;
          ctx.font = "800 14px Pretendard Variable, sans-serif"; const tw = ctx.measureText(t).width + 18;
          ctx.fillStyle = "rgba(10,16,40,0.85)"; ctx.beginPath(); ctx.roundRect(w - tw - 10, y - 13, tw, 26, 13); ctx.fill(); ctx.fillStyle = vOk ? "#9FE0A0" : s.v >= vmax ? "#FF9A88" : "#EEF4FF"; ctx.fillText(t, w - tw + 9 - 10, y + 5);
          ctx.fillStyle = "rgba(10,16,40,0.85)"; ctx.beginPath(); ctx.roundRect(w - 130, 8, 120, 10, 5); ctx.fill();
          ctx.fillStyle = s.fuel < 20 ? "#FF9A88" : "#FFC46B"; ctx.beginPath(); ctx.roundRect(w - 130, 8, 120 * s.fuel / 100, 10, 5); ctx.fill();
          drawPadButtons(ctx, btns, keys);
          if (!g.started && !g.dbg.auto) startCue(ctx, w, btns[0].y - 70, L("버튼을 누르면 시작해요"));
        }
      };
      return g;
    }

    // =====================================================
    // 9) ASTEROID BELT RUN — drag to weave a probe through falling rocks to the far side of the belt
    //    from stage 6 the probe burns fuel and needs the blue cells; from 16 some rocks drift sideways fast
    // =====================================================
    function beltGame(n) {
      const k = (n - 1) / 29;
      const len = 1400 + k * 1600, rate = 1.3 + k * 2.0, speed = 140 + k * 110, fuelOn = n >= 6, drift = n >= 16 ? 30 + k * 60 : 20;
      const s = { x: 0.5, tx: 0.5, dist: 0, hp: 3, rocks: [], cells: [], got: 0, inv: 0, spawn: 0.6, cspawn: 1.2, fuel: 100 };
      let over = false, W = 390, H = 600;
      const g = {
        goal: fuelOn ? L("목표: 소행성을 피해 끝까지 가요 · 파란 연료 전지로 연료를 채워요") : L("목표: 소행성을 피해 소행성대 끝까지 가요"),
        failMsg: L("탐사선이 멈췄어요."),
        hud: () => L`진행 ${Math.min(100, Math.round(s.dist / len * 100))}% · 선체 ${s.hp}/3` + (fuelOn ? " · " + L`연료 ${Math.round(s.fuel)}%` : ""),
        hint: (w, h) => ({ x0: w * 0.3, y0: h - 90, x1: w * 0.7, y1: h - 90, text: L("화면을 좌우로 끌어 피해요") }),
        stars: () => s.hp >= 3 ? 3 : s.hp === 2 ? 2 : 1,
        meter: () => ({ big: Math.min(100, Math.round(s.dist / len * 100)), unit: L("% 지났어요"), side: L`선체 ${s.hp}/3` + (fuelOn ? " · " + L`연료 ${Math.round(s.fuel)}%` : ""), frac: Math.min(1, s.dist / len), low: s.hp <= 1 || (fuelOn && s.fuel < 20) }),
        rules: () => [L("한 번도 안 부딪히기"), L("1번까지 부딪히기"), L("끝까지 가기")],
        starTip: L("별 3개: 한 번도 부딪히지 않고 지나가기."),
        doneNote: L("실제 소행성대는 소행성 사이가 평균 100만 km 안팎으로 멀어서, 탐사선이 부딪힐 일은 거의 없어요. 1972~73년 파이어니어 10호가 처음 무사히 건넜어요."),
        dbg: { s, len, auto: null },
        pdown(id, x) { subTouched(); g.started = true; s.tx = Math.max(0.06, Math.min(0.94, x / W)); }, pmove(id, x) { s.tx = Math.max(0.06, Math.min(0.94, x / W)); }, pup() {},
        draw(ctx, w, h, now) {
          W = w; H = h; const dt = g.started || g.dbg.auto ? pilotDt(g, now) : (g.last = now, 0), py = h - 80;
          if (g.dbg.auto) s.tx = g.dbg.auto(s, w, h, py);
          if (!over && dt) {
            s.x += (s.tx - s.x) * Math.min(1, dt * 12);
            const sp = speed * (1 + s.dist / len * 0.4);
            s.dist += sp * dt * 0.6; s.spawn -= dt; s.cspawn -= dt; s.inv = Math.max(0, s.inv - dt);
            if (fuelOn) { s.fuel -= dt * (9 + k * 3.5); if (s.fuel <= 0) { s.fuel = 0; over = true; g.failMsg = L("연료가 떨어졌어요. 파란 연료 전지를 챙겨요."); subFinish(false); } }
            if (s.spawn <= 0) { s.spawn = 1 / (rate * (1 + s.dist / len * 0.6)); const fast = n >= 16 && Math.random() < 0.3; s.rocks.push({ x: Math.random(), y: -40, r: 12 + Math.random() * 22, vx: (Math.random() - 0.5) * (fast ? drift * 3 : drift), rot: Math.random() * TAU, vr: (Math.random() - 0.5) * 2, seed: Math.random() * 99 }); }
            if (s.cspawn <= 0) { s.cspawn = (fuelOn ? 1.9 : 2.6) + Math.random() * 1.4; s.cells.push({ x: 0.1 + Math.random() * 0.8, y: -20 }); }
            const px = s.x * w;
            for (const o of s.rocks) { o.y += sp * dt; o.x += o.vx * dt / w; o.rot += o.vr * dt; if (o.x < -0.1 || o.x > 1.1) o.y = h + 999;
              if (!over && !s.inv && Math.hypot(o.x * w - px, o.y - py) < o.r + 11) { s.hp--; s.inv = 1.2; haptic(80, 2); sfx.invalid(); subBurst(px, py, "#FF9A88", 12, 120); o.y = h + 999; syncSubHud();
                if (s.hp <= 0) { over = true; g.failMsg = L`탐사선이 부서졌어요. 소행성대를 ${Math.round(s.dist / len * 100)}%까지 지났어요.`; subFinish(false); } } }
            for (const c of s.cells) { c.y += sp * dt; if (Math.hypot(c.x * w - px, c.y - py) < 24) { c.y = h + 999; s.got++; s.fuel = Math.min(100, s.fuel + 25); sfx.coin(); subFloat(c.x * w, py - 20, fuelOn ? L("연료 +25") : L("연료 전지"), "#7FD4D8"); } }
            s.rocks = s.rocks.filter(o => o.y < h + 60); s.cells = s.cells.filter(c => c.y < h + 40);
            if (!over && s.dist >= len) { over = true; sfx.coin(); subFinish(true); }
            if (Math.floor(s.dist / 50) !== Math.floor((s.dist - sp * dt * 0.6) / 50)) syncSubHud();
          }
          for (const o of s.rocks) {
            ctx.save(); ctx.translate(o.x * w, o.y); ctx.rotate(o.rot);
            ctx.fillStyle = "#7A6E62"; ctx.beginPath(); for (let i = 0; i < 9; i++) { const a = i * TAU / 9, rr = o.r * (0.78 + 0.22 * Math.sin(o.seed + i * 2.3)); i ? ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill();
            ctx.fillStyle = "rgba(30,22,16,0.4)"; ctx.beginPath(); ctx.arc(o.r * 0.2, -o.r * 0.1, o.r * 0.22, 0, TAU); ctx.arc(-o.r * 0.3, o.r * 0.25, o.r * 0.14, 0, TAU); ctx.fill();
            ctx.fillStyle = "rgba(255,240,220,0.18)"; ctx.beginPath(); ctx.arc(-o.r * 0.25, -o.r * 0.3, o.r * 0.3, 0, TAU); ctx.fill();
            ctx.restore();
          }
          for (const c of s.cells) { ctx.fillStyle = `rgba(127,224,230,${0.6 + 0.4 * Math.sin(now / 150)})`; ctx.beginPath(); ctx.roundRect(c.x * w - 8, c.y - 11, 16, 22, 4); ctx.fill(); ctx.fillStyle = "#04171A"; ctx.fillRect(c.x * w - 3, c.y - 7, 6, 2); }
          const px = s.x * w;
          if (!(s.inv && Math.floor(now / 90) % 2)) {
            ctx.save(); ctx.translate(px, py);
            if (!over) { ctx.fillStyle = "#FFC46B"; ctx.beginPath(); ctx.moveTo(-4, 14); ctx.lineTo(4, 14); ctx.lineTo(0, 24 + Math.random() * 8); ctx.closePath(); ctx.fill(); }
            ctx.strokeStyle = "#D8DCE4"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(0, -22); ctx.stroke();
            ctx.fillStyle = "#E8ECF4"; ctx.beginPath(); ctx.arc(0, -24, 6, Math.PI, 0); ctx.fill();
            ctx.fillStyle = "#E8B84A"; ctx.fillRect(-8, -6, 16, 18); ctx.fillStyle = "#3E6FD0"; ctx.fillRect(-20, 0, 10, 6); ctx.fillRect(10, 0, 10, 6);
            ctx.restore();
          }
          const left = len - s.dist; if (left < 420) { const y = (1 - left / 420) * (py - 30); ctx.fillStyle = "rgba(159,224,160,0.85)"; ctx.fillRect(0, y, w, 3); ctx.fillStyle = "#9FE0A0"; ctx.font = "800 14px Pretendard Variable, sans-serif"; ctx.textAlign = "center"; ctx.fillText(L("소행성대 끝"), w / 2, y - 8); }
          // progress rail and fuel
          ctx.fillStyle = "rgba(10,16,40,0.85)"; ctx.beginPath(); ctx.roundRect(w - 14, 10, 6, h - 120, 3); ctx.fill();
          ctx.fillStyle = "#9FE0A0"; const ph2 = (h - 120) * Math.min(1, s.dist / len); ctx.beginPath(); ctx.roundRect(w - 14, 10 + (h - 120) - ph2, 6, ph2, 3); ctx.fill();
          if (fuelOn) { ctx.fillStyle = "rgba(10,16,40,0.85)"; ctx.beginPath(); ctx.roundRect(10, 10, 120, 10, 5); ctx.fill(); ctx.fillStyle = s.fuel < 25 ? "#FF9A88" : "#7FD4D8"; ctx.beginPath(); ctx.roundRect(10, 10, 120 * s.fuel / 100, 10, 5); ctx.fill(); }
          if (!g.started && !g.dbg.auto) startCue(ctx, w, h * 0.45, L("화면을 누르면 출발해요"));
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
      cv.addEventListener("pointerdown", e => { if (multi()) { if (!SG.game.over) SG.game.pdown(e.pointerId, e.offsetX, e.offsetY); try { cv.setPointerCapture(e.pointerId); } catch (_) {} return; } }, true);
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
        if (!SG.game || SG.id !== "merge") return;
        const k = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key]; if (k) { e.preventDefault(); SG.game.move(...k); }
      });
      $("sg-close").addEventListener("click", () => { sfx.click(); const id = SG.id; endSubGame(); openSub(id); });
      $("sg-retry").addEventListener("click", () => { sfx.click(); startSubGame(SG.id, SG.n, SG.opt); });
      $("sg-act").addEventListener("click", () => { if (SG.game && SG.game.act) { SG.game.act(); syncSubHud(); } });
      $("sgr-path").addEventListener("click", () => { sfx.click(); const id = SG.id; endSubGame(); openSub(id); });
      $("sgr-again").addEventListener("click", () => { sfx.click(); startSubGame(SG.id, SG.n, TEST_BUILD ? { test: 1 } : { replay: 1 }); });
      $("sgr-next").addEventListener("click", () => {
        sfx.click(); const id = SG.id, nn = SG.n + 1, st = subState();
        if (TEST_BUILD) { startSubGame(id, nn, { test: 1 }); return; }
        if (nn <= (st.done[id] || 0)) { startSubGame(id, nn, { replay: 1 }); return; }
        const cost = subCost(nn);
        if (st.paid[id] !== nn) { if (save.chips < cost) { toast(L`항법 칩 ${cost - save.chips}개가 더 필요해요.`); endSubGame(); openSub(id); return; } save.chips -= cost; st.paid[id] = nn; persistSave(); }
        startSubGame(id, nn, {});
      });
    }
