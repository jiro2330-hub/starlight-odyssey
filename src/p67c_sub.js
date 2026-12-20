    // =====================================================
    // 12c. SUB PUZZLES — two a week in a three-week rotation; nav chips pay for each stage (stage n costs 2n−1)
    //      every stage is rated with 1–3 stars; cleared stages can be replayed for free to earn more stars
    // =====================================================
    const SUB_DEFS = {
      merge: { name: L("천체 키우기"), desc: L("같은 천체끼리 밀어 합쳐 먼지를 별로 키워요.") },
      capture: { name: L("반물질 포획"), desc: L("자기장 관을 돌려 반물질이 덫까지 흘러가게 이어요.") },
      blocks: { name: L("블록 맞추기"), desc: L("도형 조각을 끌어다 놓아 줄을 채워 지워요.") },
      cons: { name: L("별자리 잇기"), desc: L("흩어진 별을 실제 별자리 모양대로 이어요.") },
      spectrum: { name: L("스펙트럼 판독"), desc: L("별빛을 무지개로 나눈 띠를 보고 원소·온도·속도를 알아내요.") },
      sling: { name: L("중력 새총"), desc: L("움직이는 행성의 중력을 빌려 탐사선을 목표까지 날려요.") }
    };
    const SUB_WEEKS = [["merge", "capture"], ["blocks", "cons"], ["spectrum", "sling"]];
    const SUB_STAGES = 30, SUB_CARRY = 300;
    // weeks start on Monday 00:00 local time; the rotation starts with the week of 2026-12-14
    function subWeekId() { const now = new Date(), mon = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7)); return Math.round((mon - new Date(2026, 11, 14)) / (7 * 86400000)); }
    // the test build opens all six puzzles at once
    const subPair = () => TEST_BUILD ? Object.keys(SUB_DEFS) : SUB_WEEKS[((subWeekId() % 3) + 3) % 3];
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
      SG.game = ({ merge: mergeGame, capture: captureGame, blocks: blocksGame, cons: consGame, spectrum: spectrumGame, sling: slingGame })[id](n);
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
      const a = $("sg-act"), act = g.action ? g.action() : null;
      a.hidden = !act; if (act) { a.textContent = act.label; a.disabled = !act.on; }
    }
    function endSubGame() { cancelAnimationFrame(SG.raf); SG.game = null; $("sub-game").classList.remove("show"); }
    function subFinish(won) {
      const g = SG.game; if (!g || g.over) return; g.over = true;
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
      if (H.text) { ctx.fillStyle = "rgba(10,16,34,0.75)"; ctx.font = "700 13px Pretendard Variable, sans-serif"; const tw = ctx.measureText(H.text).width + 24; ctx.beginPath(); ctx.roundRect(w / 2 - tw / 2, h - 40, tw, 28, 14); ctx.fill(); ctx.fillStyle = "#FFF1CC"; ctx.textAlign = "center"; ctx.fillText(H.text, w / 2, h - 21); }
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
    // 5) READ THE SPECTRUM — which element, how hot, which way it moves (real wavelengths and real stars)
    // =====================================================
    const ELEM_LINES = { H: [656.3, 486.1, 434.0, 410.2], He: [667.8, 587.6, 501.6, 471.3, 447.1], Na: [589.0, 589.6, 568.8, 616.0], Ca: [393.4, 396.8, 422.7, 443.5], Mg: [516.7, 517.3, 518.4, 470.3], Fe: [438.4, 440.5, 495.8, 527.0, 532.8, 430.8] };
    const ELEM_NAME = { H: L("수소"), He: L("헬륨"), Na: L("나트륨"), Ca: L("칼슘"), Mg: L("마그네슘"), Fe: L("철") };
    const ELEM_NOTE = { H: L("우주에서 가장 흔한 원소예요. 붉은 656nm 선이 가장 뚜렷해요."), He: L("태양 빛에서 처음 발견돼 '태양(헬리오스)'에서 이름을 땄어요."), Na: L("노란 589nm 부근의 두 줄(D선)이 특징이에요."), Ca: L("보라색 끝의 393·397nm 두 줄(H·K선)이 아주 진해요."), Mg: L("초록 517nm 부근에 세 줄이 모여 있어요."), Fe: L("여러 곳에 흩어진 가는 선이 많아요.") };
    // spectral classes: temperature band, typical lines, real example stars
    const STAR_CLS = [
      { k: "B", t: 20000, band: L("약 20,000K · 푸른 별"), lines: ["He", "H"], ex: [[L("스피카"), "B1", 22400], [L("리겔"), "B8", 12100]] },
      { k: "A", t: 9600, band: L("약 9,500K · 흰 별"), lines: ["H", "H"], ex: [[L("베가"), "A0", 9600], [L("시리우스"), "A1", 9900]] },
      { k: "G", t: 5800, band: L("약 5,800K · 노란 별"), lines: ["Ca", "Fe", "Na", "H"], ex: [[L("태양"), "G2", 5800], [L("알파 센타우리 A"), "G2", 5800]] },
      { k: "K", t: 4300, band: L("약 4,300K · 주황 별"), lines: ["Ca", "Fe", "Na", "Mg"], ex: [[L("아크투루스"), "K1", 4300], [L("알데바란"), "K5", 3900]] },
      { k: "M", t: 3500, band: L("약 3,500K · 붉은 별"), lines: ["TiO", "Ca", "Na"], ex: [[L("베텔게우스"), "M1", 3600], [L("안타레스"), "M1", 3600]] }
    ];
    const TIO = [476.1, 495.4, 516.7, 544.8, 586.2, 615.9, 705.4];
    // real line-of-sight speeds (km/s): negative = coming closer
    const MOVERS = [
      { nm: L("안드로메다 은하"), v: -301, kind: 0 }, { nm: L("바너드 별"), v: -110, kind: 0 }, { nm: L("삼각형자리 은하"), v: -179, kind: 0 },
      { nm: L("솜브레로 은하"), v: 1024, kind: 1 }, { nm: L("M87 은하"), v: 1284, kind: 1 }, { nm: L("소용돌이 은하"), v: 463, kind: 1 },
      { nm: L("퀘이사 3C 273"), v: 47000, kind: 2 }, { nm: L("머리털자리 은하단"), v: 6900, kind: 1 }
    ];
    const MOVE_OPT = [L("다가오고 있어요 (청색 이동)"), L("천천히 멀어지고 있어요"), L("아주 빠르게 멀어지고 있어요 (빛의 10% 넘게)")];
    function wlColor(nm) { const t = (nm - 380) / 370; const hue = 270 - Math.max(0, Math.min(1, t)) * 270; return `hsl(${hue},85%,55%)`; }
    function planck(nm, T) { const l = nm * 1e-9; return 1 / (Math.pow(l, 5) * (Math.exp(0.014388 / (l * T)) - 1)); }
    function spectrumGame(n) {
      // harder as it goes: some of an element's lines go missing, stray lines appear, starlight mixes 2–3 elements
      // (pick them all), and from stage 10 the whole pattern is red-shifted, so it's the spacing that gives it away
      const Q = 3 + Math.floor(n / 6), allow = n < 10 ? 2 : 1;
      const kinds = n < 4 ? ["el"] : n < 10 ? ["el", "mix", "mix"] : n < 20 ? ["mix", "el", "temp", "mix"] : ["mix", "el", "temp", "move", "mix"];
      let q = 0, miss = 0, cur = null, geo = null, fb = null, picked = new Set();
      const partial = (ls) => n < 2 ? ls : shuffle(ls.slice()).slice(0, Math.max(2, ls.length - 1 - Math.floor(n / 12))).sort((a, b2) => a - b2);
      const strays = (k) => Array.from({ length: k }, () => 400 + Math.random() * 330);
      const keys = Object.keys(ELEM_LINES);
      const nextQ = () => {
        const kind = kinds[(q + Math.floor(Math.random() * kinds.length)) % kinds.length];
        if (kind === "el") {
          const ans = keys[Math.floor(Math.random() * keys.length)], opts = [ans];
          while (opts.length < (n > 15 ? 4 : 3)) { const k = keys[Math.floor(Math.random() * keys.length)]; if (!opts.includes(k)) opts.push(k); }
          shuffle(opts);
          const noise = n >= 3 ? strays(Math.min(5, 1 + Math.floor(n / 6))) : [];
          const z = n >= 10 ? 0.012 + Math.random() * (0.02 + n * 0.0006) : 0;
          cur = { kind, ans: opts.indexOf(ans), opts, lines: partial(ELEM_LINES[ans]), noise, shift: z, mag: 1, T: 9000, note: `${ELEM_NAME[ans]} — ${ELEM_NOTE[ans]}` + (z ? " " + L`(모든 선이 붉은 쪽으로 ${Math.round(z * 100)}% 밀려 있었어요. 선 사이 간격은 그대로예요.)` : "") };
        } else if (kind === "mix") {
          const k = n >= 20 ? 3 : 2, ans = shuffle(keys.slice()).slice(0, k), opts = ans.slice();
          while (opts.length < Math.min(keys.length, k + (n >= 15 ? 3 : 2))) { const e = keys[Math.floor(Math.random() * keys.length)]; if (!opts.includes(e)) opts.push(e); }
          shuffle(opts); picked = new Set();
          const z = n >= 14 ? 0.01 + Math.random() * 0.02 : 0;
          cur = { kind, multi: true, ansSet: new Set(ans.map(e => opts.indexOf(e))), opts, lines: ans.flatMap(e => partial(ELEM_LINES[e])), noise: n >= 6 ? strays(Math.min(4, Math.floor(n / 6))) : [], shift: z, mag: 1, T: 9000,
            note: L`정답: ${ans.map(e => ELEM_NAME[e]).join(", ")}` + (z ? " " + L`· 선이 붉은 쪽으로 ${Math.round(z * 100)}% 밀려 있었어요.` : "") };
        } else if (kind === "temp") {
          const ci = Math.floor(Math.random() * STAR_CLS.length), c = STAR_CLS[ci], ex = c.ex[Math.floor(Math.random() * c.ex.length)];
          const idx = shuffle([...STAR_CLS.keys()].filter(i => i !== ci)).slice(0, n > 20 ? 3 : 2).concat(ci).sort((a, b2) => a - b2);
          const lines = c.lines.flatMap(e => e === "TiO" ? [] : ELEM_LINES[e].slice(0, e === "H" && c.k === "A" ? 4 : 2));
          cur = { kind, ans: idx.indexOf(ci), opts: idx.map(i => STAR_CLS[i].band), lines, bands: c.lines.includes("TiO") ? TIO : [], T: ex[2], note: L`${ex[0]} — ${ex[1]}형, 표면 약 ${ex[2].toLocaleString()}K. 뜨거울수록 파란 쪽이 밝아요.` };
        } else {
          const m = MOVERS[Math.floor(Math.random() * MOVERS.length)], z = m.v / 299792, mag = Math.abs(m.v) < 10000 ? 20 : 1;
          cur = { kind, ans: m.kind, opts: MOVE_OPT, lines: ELEM_LINES.H, shift: z, mag, T: 6500, note: L`${m.nm} — 초속 ${Math.abs(m.v).toLocaleString()}km로 ${m.v < 0 ? L("다가와요") : L("멀어져요")}.` + (mag > 1 ? " " + L`(그림은 차이를 ${mag}배로 늘렸어요)` : "") };
        }
      };
      nextQ();
      const strip = (ctx, x, y, w2, h2, c, weak) => {
        const T = c.T || 9000, pk = Math.max(...[400, 450, 500, 550, 600, 650, 700].map(l => planck(l, T)));
        for (let i = 0; i < w2; i += 2) { const l = 380 + i / w2 * 370, b = c.kind === "temp" ? Math.max(0.18, Math.min(1, planck(l, T) / pk)) : 1; ctx.globalAlpha = b; ctx.fillStyle = wlColor(l); ctx.fillRect(x + i, y, 2, h2); }
        ctx.globalAlpha = 1;
        const L0 = (nm) => x + (nm - 380) / 370 * w2;
        ctx.fillStyle = "rgba(0,0,0,0.85)";
        const sh = (nm) => c.shift ? nm * (1 + c.shift * (c.mag || 1)) : nm;
        for (const nm of c.lines || []) ctx.fillRect(L0(sh(nm)) - 1.2, y, 2.4, h2);
        if (c.bands) for (const nm of c.bands) { const gr = ctx.createLinearGradient(L0(nm), 0, L0(nm + 12), 0); gr.addColorStop(0, "rgba(0,0,0,0.7)"); gr.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = gr; ctx.fillRect(L0(nm), y, (12 / 370) * w2, h2); }
        if (weak) { ctx.fillStyle = "rgba(0,0,0,0.45)"; for (const nm of weak) ctx.fillRect(L0(nm) - 0.8, y, 1.6, h2); }
      };
      const g = {
        dbg: { ans: () => { if (!geo) return null; if (cur.multi) { const i = [...cur.ansSet].find(k => !picked.has(k)); const o = i != null ? geo.opts[i] : geo.ok; return o ? [o.x + 20, o.y + 10] : null; } return geo.opts[cur.ans] ? [geo.opts[cur.ans].x + 20, geo.opts[cur.ans].y + 10] : null; }, kind: () => cur.kind, fb: () => !!fb },
        goal: L`목표: 별빛 ${Q}개 판독 · 틀려도 되는 횟수 ${allow}번`, failMsg: L("판독을 너무 많이 틀렸어요."),
        hud: () => L`문제 ${Math.min(q + 1, Q)}/${Q} · 틀린 횟수 ${miss}/${allow}`,
        hint: (w, h) => geo && geo.opts[0] ? { x0: w / 2, y0: geo.opts[0].y + 80, x1: w / 2, y1: geo.opts[0].y + geo.opts[0].h / 2, text: L("위의 띠와 같은 위치에 검은 선이 있는 것을 골라요") } : null,
        stars: () => miss === 0 ? 3 : miss === 1 ? 2 : 1,
        starTip: L("별 3개: 하나도 틀리지 않고 모두 맞혀요."),
        tap(x, y) {
          if (g.over || !geo) return;
          if (fb) { if (performance.now() - fb.t > 400) { const ok = fb.ok; fb = null; if (miss > allow) subFinish(false); else if (q >= Q) subFinish(true); else nextQ(); void ok; } return; }
          const inBox = (o) => o && x >= o.x && x <= o.x + o.w && y >= o.y && y <= o.y + o.h;
          if (cur.multi) {
            if (inBox(geo.ok)) {
              if (!picked.size) return;
              subTouched();
              const ok = picked.size === cur.ansSet.size && [...picked].every(i => cur.ansSet.has(i)); fb = { i: -1, ok, t: performance.now() };
              if (ok) { sfx.coin(); q++; subBurst(geo.ok.x + geo.ok.w / 2, geo.ok.y + geo.ok.h / 2, "#9FD08A", 14, 110); } else { sfx.invalid(); miss++; }
              syncSubHud(); return;
            }
            const i = geo.opts.findIndex(inBox); if (i < 0) return;
            subTouched(); sfx.click(); if (picked.has(i)) picked.delete(i); else picked.add(i); return;
          }
          const i = geo.opts.findIndex(inBox); if (i < 0) return;
          subTouched();
          const ok = i === cur.ans; fb = { i, ok, t: performance.now() };
          if (ok) { sfx.coin(); q++; const o = geo.opts[i]; subBurst(o.x + o.w / 2, o.y + o.h / 2, "#9FD08A", 12, 100); } else { sfx.invalid(); miss++; }
          syncSubHud();
        },
        draw(ctx, w, h, now) {
          const sw = w - 40, isT = cur.kind === "temp", isM = cur.kind === "move";
          // the spectrograph: a slit glow and the star's light split into a rainbow
          ctx.fillStyle = "rgba(14,22,50,0.9)"; ctx.beginPath(); ctx.roundRect(12, 8, w - 24, isM ? 150 : 118, 14); ctx.fill(); ctx.strokeStyle = "rgba(217,178,106,0.3)"; ctx.stroke();
          ctx.fillStyle = "#E8DFC6"; ctx.font = "700 13px Pretendard Variable, sans-serif"; ctx.textAlign = "left";
          ctx.fillText(isT ? L("이 별의 빛 · 밝기 곡선과 흡수선") : isM ? L("위: 실험실의 수소 · 아래: 이 천체의 수소") : L`이 별의 빛 (${q + 1}/${Q})`, 22, 28);
          if (isM) { strip(ctx, 20, 38, sw, 40, { lines: ELEM_LINES.H, T: 6500, kind: "el" }); strip(ctx, 20, 86, sw, 40, cur); }
          else { strip(ctx, 20, 38, sw, 56, cur, cur.noise);
            if (isT) { ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineWidth = 1.5; ctx.beginPath(); const pk = Math.max(...[...Array(38).keys()].map(i => planck(380 + i * 10, cur.T))); for (let i = 0; i <= 74; i++) { const l = 380 + i * 5, v = planck(l, cur.T) / pk, xx = 20 + (l - 380) / 370 * sw, yy = 92 - v * 50; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); } }
          const yb = isM ? 140 : 108;
          ctx.fillStyle = "#E8DFC6"; ctx.font = "11px Pretendard Variable, sans-serif"; ctx.fillText("380 nm", 20, yb); ctx.textAlign = "right"; ctx.fillText("750 nm", 20 + sw, yb);
          ctx.textAlign = "left"; ctx.fillStyle = "#E8DFC6"; ctx.font = "700 13px Pretendard Variable, sans-serif";
          const ask = isT ? L("이 별의 표면 온도는?") : isM ? L("이 천체는 어떻게 움직이고 있을까요?") : cur.multi ? L`이 별빛에 들어 있는 원소 ${cur.ansSet.size}개를 모두 고르세요` : cur.shift ? L("선 간격이 같은 원소를 고르세요 (선이 밀려 있어요)") : L("같은 위치에 검은 선이 있는 원소를 고르세요");
          const y0 = yb + 22; ctx.fillText(ask, 20, y0);
          const oh = Math.min(isT || isM ? 56 : 84, (h - y0 - (cur.multi ? 120 : 60)) / cur.opts.length - 10); geo = { opts: [] };
          cur.opts.forEach((o, i) => {
            const y = y0 + 12 + i * (oh + 10), box = { x: 14, y, w: w - 28, h: oh }; geo.opts.push(box);
            const pick = cur.multi ? picked.has(i) && !(fb && !fb.ok && !cur.ansSet.has(i)) : fb && fb.i === i, show = fb && !fb.ok && (cur.multi ? cur.ansSet.has(i) : i === cur.ans);
            const wrongPick = cur.multi && fb && !fb.ok && picked.has(i) && !cur.ansSet.has(i);
            ctx.fillStyle = wrongPick ? "rgba(238,138,122,0.25)" : pick ? (!fb ? "rgba(127,212,216,0.2)" : fb.ok ? "rgba(159,208,138,0.25)" : cur.multi ? "rgba(159,208,138,0.2)" : "rgba(238,138,122,0.25)") : show ? "rgba(159,208,138,0.12)" : "rgba(242,234,214,0.05)";
            ctx.beginPath(); ctx.roundRect(box.x, box.y, box.w, box.h, 12); ctx.fill();
            if (pick || show || wrongPick) { ctx.strokeStyle = wrongPick || (pick && fb && !fb.ok && !cur.multi) ? "#EE8A7A" : !fb ? "#7FD4D8" : "#9FD08A"; ctx.lineWidth = 2; ctx.stroke(); }
            ctx.fillStyle = "#FFF1CC"; ctx.font = "700 14px Pretendard Variable, sans-serif"; ctx.textAlign = "left";
            if (cur.kind === "el" || cur.kind === "mix") { ctx.fillText(`${ELEM_NAME[o]} (${o})`, box.x + 12, box.y + 20); strip(ctx, box.x + 12, box.y + 28, box.w - 24, Math.max(12, oh - 38), { lines: ELEM_LINES[o], kind: "el" }); }
            else { ctx.fillText(o, box.x + 14, box.y + oh / 2 + 5); if (isT) { const c = STAR_CLS.find(s => s.band === o); if (c) { const gg = ctx.createRadialGradient(box.x + box.w - 28, box.y + oh / 2, 1, box.x + box.w - 28, box.y + oh / 2, 14); const col = c.t > 15000 ? "#9FC4FF" : c.t > 8000 ? "#F4F6FF" : c.t > 5000 ? "#FFF1B8" : c.t > 4000 ? "#FFC87A" : "#FF8A5A"; gg.addColorStop(0, "#FFFFFF"); gg.addColorStop(0.4, col); gg.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(box.x + box.w - 28, box.y + oh / 2, 14, 0, TAU); ctx.fill(); } } }
          });
          if (cur.multi && !fb) {
            const b = { x: 14, y: h - 62, w: w - 28, h: 52 }; geo.ok = b; const on = picked.size > 0;
            ctx.fillStyle = on ? "#D9B26A" : "rgba(242,234,214,0.08)"; ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 14); ctx.fill();
            ctx.fillStyle = on ? "#1A1406" : "#E8DFC6"; ctx.font = "800 15px Pretendard Variable, sans-serif"; ctx.textAlign = "center";
            ctx.fillText(on ? L`판독 완료 · ${picked.size}개 골랐어요` : L("원소를 골라 주세요"), w / 2, b.y + 32); ctx.textAlign = "left";
          } else geo.ok = null;
          if (fb) { ctx.fillStyle = "rgba(10,16,34,0.92)"; const ny = h - 70; ctx.beginPath(); ctx.roundRect(12, ny, w - 24, 64, 12); ctx.fill(); ctx.strokeStyle = fb.ok ? "rgba(159,208,138,0.5)" : "rgba(238,138,122,0.5)"; ctx.stroke();
            ctx.fillStyle = fb.ok ? "#9FD08A" : "#EE8A7A"; ctx.font = "700 12px Pretendard Variable, sans-serif"; ctx.textAlign = "left"; ctx.fillText(fb.ok ? L("정답!") : L("아쉬워요"), 22, ny + 18);
            ctx.fillStyle = "#E8DFC6"; ctx.font = "12px Pretendard Variable, sans-serif"; wrapText(ctx, cur.note, 22, ny + 34, w - 48, 15, 2);
            ctx.textAlign = "right"; ctx.fillStyle = "#E8DFC6"; ctx.fillText(L("눌러서 다음"), w - 22, ny + 18); }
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

    // input on the mini-game canvas: swipes (merge), taps, presses and drags
    function subInput() {
      const cv = $("sg-canvas"); if (!cv) return;
      let p0 = null;
      cv.addEventListener("pointerdown", e => { p0 = { x: e.offsetX, y: e.offsetY }; if (SG.game && SG.game.down) SG.game.down(e.offsetX, e.offsetY); try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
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
