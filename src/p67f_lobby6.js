    // =====================================================
    // 12f. v6 HOME — profile, ranking (virtual pilots for now), space-history timeline, the 30-tier voyage pass, side icons
    // =====================================================
    // ---- profile ----
    function pfState() {
      if (!save.profile || typeof save.profile !== "object") save.profile = {};
      const P = save.profile;
      if (!P.name) P.name = L`항해사 ${1000 + Math.floor(Math.random() * 9000)}`;
      if (!P.since) P.since = Date.now();
      if (!P.seed) P.seed = 1 + Math.floor(Math.random() * 2147483000);
      return P;
    }
    const pfIcon = () => { const P = pfState(), id = P.icon; return id && DEST_MAP[id] && isVisited(DEST_MAP[id]) ? id : (DEST_MAP[save.loc] ? save.loc : "earth"); };
    // paint a body's picture into a small round canvas
    function paintBodyIcon(cv, id, zoom = 1.25) {
      const px = Math.max(16, Math.round((cv.clientWidth || 40) * Math.min(2, devicePixelRatio || 1)));
      if (cv.width !== px) { cv.width = cv.height = px; }
      const x = cv.getContext("2d"); x.clearRect(0, 0, px, px);
      const spr = bodySprite(id, 160), s = px * zoom; x.drawImage(spr, (px - s) / 2, (px - s) / 2, s, s);
    }
    function openProfile() {
      const P = pfState();
      openModal("profile-modal");
      $("pf-input").value = P.name;
      requestAnimationFrame(() => paintBodyIcon($("pf-big"), pfIcon()));
      $("pf-sub").textContent = save.title ? L`칭호 · ${save.title}` : L("판을 깨고 탐사하면 칭호가 생겨요");
      const box = $("pf-icons"); box.replaceChildren();
      const ids = DESTS.filter(d => isVisited(d) && d.zi <= 7).map(d => d.id).slice(0, 36);
      for (const id of ids) {
        const b = document.createElement("button"); b.type = "button"; b.className = id === pfIcon() ? "on" : ""; b.title = DEST_MAP[id].name;
        const c = document.createElement("canvas"); b.appendChild(c); box.appendChild(b);
        requestAnimationFrame(() => paintBodyIcon(c, id));
        b.addEventListener("click", () => { sfx.click(); P.icon = id; persistSave(); box.querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b)); paintBodyIcon($("pf-big"), id); syncProfileChip(); });
      }
      const dl = $("pf-stats"); dl.replaceChildren();
      const fact = (k, v) => { const dt = document.createElement("dt"); dt.textContent = k; const dd = document.createElement("dd"); dd.textContent = v; dl.append(dt, dd); };
      const stars = Object.values(save.stars || {}).reduce((a, b) => a + b, 0), found = DESTS.reduce((n, d) => n + foundCount(d), 0);
      fact(L("레벨"), save.level.toLocaleString()); fact(L("다녀온 곳"), `${save.visited.length} / ${DESTS.length}`); fact(L("모은 별"), stars.toLocaleString());
      fact(L("발견한 이름"), found.toLocaleString()); fact(L("랭킹 점수"), rankScore(save.level, save.visited.length).toLocaleString());
      fact(L("항해를 시작한 날"), new Date(P.since).toLocaleDateString(LANG === "en" ? "en-US" : "ko-KR"));
      $("pf-ver").textContent = L`별나루 버전 ${GAME_VERSION}`;
    }
    function syncProfileChip() {
      const P = pfState(); $("pf-name").textContent = P.name;
      paintBodyIcon($("pf-avatar"), pfIcon());
    }

    // ---- ranking: level and places visited; virtual pilots until the game is published with a real leaderboard ----
    const rankScore = (lv, places) => places * 10000 + lv;
    const RK_A = [L("푸른"), L("고요한"), L("빛나는"), L("작은"), L("용감한"), L("머나먼"), L("붉은"), L("은빛"), L("새벽"), L("별빛"), L("조용한"), L("날쌘"), L("반짝이는"), L("한밤의"), L("따뜻한")];
    const RK_B = [L("혜성"), L("항해사"), L("탐험가"), L("유성"), L("나침반"), L("고래"), L("여우"), L("등대"), L("돛단배"), L("망원경"), L("궤도"), L("오로라"), L("행성"), L("성운"), L("달토끼")];
    const RK_ICONS = ["moon", "mars", "jupiter", "saturn", "venus", "neptune", "uranus", "mercury", "ceres", "pluto", "europa", "titan", "io", "earth", "sirius", "vega"];
    const placesForLevel = (lv) => lv < 20 ? 1 : lv < 100 ? 2 : Math.min(DESTS.length, 2 + Math.floor((lv - 100) / 11));
    function rankBots() {
      const P = pfState(), rng = mulberry32(P.seed), days = Math.max(0, (Date.now() - P.since) / 86400000);
      if (!P.rankBase) { P.rankBase = Math.max(5, save.level); persistSave(); }
      const used = new Set(), out = [];
      for (let i = 0; i < 99; i++) {
        let nm; do { nm = RK_A[Math.floor(rng() * RK_A.length)] + " " + RK_B[Math.floor(rng() * RK_B.length)]; } while (used.has(nm) && used.size < RK_A.length * RK_B.length); used.add(nm);
        const start = Math.round(P.rankBase * (0.2 + rng() * 1.9)), rate = 1.5 + rng() * rng() * 26;
        const lv = Math.max(1, Math.round(start + rate * days)), pl = Math.max(1, Math.min(DESTS.length, placesForLevel(lv) + Math.floor((rng() - 0.5) * 3)));
        out.push({ name: nm, lv, pl, icon: RK_ICONS[Math.floor(rng() * RK_ICONS.length)], bot: 1 });
      }
      return out;
    }
    function openRank() {
      openModal("rank-modal");
      const me = { name: pfState().name, lv: save.level, pl: save.visited.length, icon: pfIcon(), me: 1 };
      const all = rankBots().concat(me).map(r => ({ ...r, sc: rankScore(r.lv, r.pl) })).sort((a, b) => b.sc - a.sc);
      const myRank = all.findIndex(r => r.me) + 1;
      const icon = (cv, id) => requestAnimationFrame(() => paintWorld(cv, DEST_MAP[id]));
      const lvl = (r) => L`레벨 ${r.lv.toLocaleString()}`;
      // my place, and what the next one takes
      const up = all[myRank - 2], meBox = $("rank-me"); meBox.innerHTML = `<div><b></b><strong></strong></div><canvas></canvas>`;
      meBox.querySelector("b").innerHTML = LANG === "en" ? `<i>#</i>${myRank}` : `${myRank}<i>위</i>`;
      meBox.querySelector("strong").textContent = !up ? L("지금 맨 앞에 있어요") : up.pl <= me.pl ? L`레벨 ${(up.lv + 1).toLocaleString()}부터 ${myRank - 1}위` : L`새로운 곳에 다녀오면 순위가 올라요`;
      icon(meBox.querySelector("canvas"), me.icon);
      const top = $("rank-top"); top.replaceChildren();
      for (const i of [1, 0, 2]) {
        const r = all[i], el = document.createElement("div"); el.className = `p${i + 1}` + (r.me ? " me" : ""); el.innerHTML = `<canvas></canvas><i>${i + 1}</i><b></b><small></small>`;
        el.querySelector("b").textContent = r.name; el.querySelector("small").textContent = lvl(r); icon(el.querySelector("canvas"), r.icon); top.appendChild(el);
      }
      // the places around mine
      const list = $("rank-list"); list.replaceChildren();
      const mixed = all.slice(Math.max(0, myRank - 6), myRank + 6).some(r => r.pl !== me.pl);   // places count more than levels: say so where they differ
      const from = Math.max(3, Math.min(all.length - 8, myRank - 4)); 
      for (let i = from; i < Math.min(all.length, from + 8); i++) {
        const r = all[i], el = document.createElement("div"); el.className = "rank-row" + (r.me ? " me" : "");
        el.innerHTML = `<span class="rk"></span><canvas></canvas><span><b></b>${mixed ? "<small></small>" : ""}</span><span class="sc"></span>`; if (mixed) el.querySelector("small").textContent = L`다녀온 곳 ${r.pl}`;
        el.querySelector(".rk").textContent = i + 1; el.querySelector("b").textContent = r.name; el.querySelector(".sc").textContent = lvl(r); icon(el.querySelector("canvas"), r.icon); list.appendChild(el);
      }
      const note = document.createElement("p"); note.className = "rank-note"; note.textContent = L("상대는 아직 가상 항해사예요. 정식 출시 뒤 실제 순위로 바뀌어요.");
      list.appendChild(note);
    }

    // ---- space-exploration history: a timeline that opens as the story reaches each date ----
    function histEvents() {
      const ev = [];
      for (const r of ROCKET_DB) ev.push({ y: r.year, d: [r.year, 1, 1], k: "rocket", r, title: r.key === "f9land" ? L("팰컨 9 1단, 처음으로 바다 위 배에 착륙") : L`${r.name} 첫 발사`, sub: r.desc, go: () => openVehicle("rocket", r) });
      for (const e of VOY_HIST) {
        const p = e.p;
        if (p.vehicle) { ev.push({ y: e.date[0], d: e.date, k: "rocket", title: p.what, sub: LAUNCH_FACTS[p.key].story, go: () => playLaunch({ name: p.name, date: voyDate(e.date), p }), at: e.at }); continue; }
        if (e.kind === "L") ev.push({ y: e.date[0], d: e.date, k: p.key === "vostok1" ? "human" : "probe", p, title: L`${p.name} 발사`, sub: rocketFor(p.key) ? rocketFor(p.key).name : "", go: () => openVehicle("probe", p), at: e.at });
        else ev.push({ y: e.date[0], d: e.date, k: p.key === "apollo11" ? "human" : "probe", p, title: e.kind === "R" ? voyWhat(e) : (e.to || []).map(t => DEST_MAP[t] ? DEST_MAP[t].name : t).slice(0, 3).join(" · ") + " · " + p.name, sub: e.note || "", go: () => openVehicle("probe", p), at: e.at });
      }
      ev.push({ y: 2027, d: [2027, 1, 1], k: "ours", title: L("우리 우주선 발사"), sub: L("탐사선들이 본 곳으로 사람이 탄 우주선이 떠나요."), ours: 1, go: () => playLaunch({ name: L("우리 우주선"), date: L("2027년"), ours: 1 }) });
      return ev.sort((a, b) => (a.d[0] - b.d[0]) || (a.d[1] - b.d[1]) || (a.d[2] - b.d[2]));
    }
    let histTab = "time";
    function openHistory(tab) {
      histTab = tab || histTab; openModal("history-modal");
      document.querySelectorAll("#hist-tabs button").forEach(b => b.classList.toggle("active", b.dataset.h === histTab));
      $("next-dest").hidden = histTab !== "time" || save.voy.act < 3;
      const list = $("hist-list"); list.replaceChildren(); list.className = "hist-list";
      if (histTab === "probes") { renderProbes(list); return; }
      if (histTab === "rockets") { renderRockets(list); return; }
      if (histTab === "phen") {   // phenomena met through special blocks and their combinations
        const got = save.phen || {}, seen = PHENOMENA.filter(p => got[p.id]), left = PHENOMENA.length - seen.length;
        const h = document.createElement("p"); h.className = "ph-n"; h.innerHTML = `<i>${seen.length}</i> / ${PHENOMENA.length}<br>`; h.append(left ? L`특수 블록을 터뜨리거나 서로 합치면 남은 ${left}가지가 열려요` : L("특수 블록으로 만날 수 있는 현상을 모두 봤어요")); list.appendChild(h);
        if (save.signal) { const b = document.createElement("button"); b.type = "button"; b.className = "ph sig"; b.innerHTML = `<b></b><span>${save.signal} / ${SIGNAL_N} ›</span>`; b.querySelector("b").textContent = L("정체불명의 신호"); b.addEventListener("click", () => { sfx.click(); openSignal(); }); list.appendChild(b); }
        for (const p of seen) {
          const b = document.createElement("div"); b.className = "ph"; b.innerHTML = `<b></b><p></p><small></small>`;
          b.querySelector("b").textContent = p.title; b.querySelector("p").textContent = p.fact; b.querySelector("small").textContent = L`출처: ${p.src}`; list.appendChild(b);
        }
        return;
      }
      // the newest event large at the top, then back through the years; only one line about what is still to come
      const reached = (e) => e.ours ? !!save.voy.seen.shipdone : save.voy.act >= 2 || (e.at != null ? e.at <= save.voy.hi : e.y <= storyYear());
      const all = histEvents(), done = all.filter(reached).reverse(), next = all.find(e => !reached(e));
      const picOf = (el, e) => { if (!e.p) return; const im = document.createElement("img"); im.alt = ""; im.loading = "lazy"; im.onerror = () => im.remove(); im.src = `data/craft/t_${probeModelKey(e.p)}.webp`; el.appendChild(im); };
      const line = document.createElement("div"); line.className = "htl";
      const nx = () => { if (!next) return; const b = document.createElement("div"); b.className = "he nx"; b.innerHTML = `<span class="y">${next.y}</span><div><small></small></div>`; b.querySelector("small").textContent = L("판을 깨면 열리는 다음 사건"); line.appendChild(b); };
      if (done.length) {
        const e = done[0], b = document.createElement("button"); b.type = "button"; b.className = "hn"; b.innerHTML = `<span class="y">${e.y}</span><b></b><small></small>`;
        b.querySelector("b").textContent = e.title; b.querySelector("small").textContent = L("지금 이야기가 닿은 해"); picOf(b, e);
        b.addEventListener("click", () => { sfx.click(); e.go(); }); list.appendChild(b);
      }
      nx();
      for (const e of done.slice(1)) {
        const b = document.createElement("button"); b.type = "button"; b.className = `he k-${e.k}`; b.innerHTML = `<span class="y">${e.y}</span><div><b></b><small></small></div>`;
        b.querySelector("b").textContent = e.title; const sub = e.r ? L`높이 ${e.r.h} m` : e.sub; b.querySelector("small").textContent = sub.length > 60 ? sub.slice(0, 58) + "…" : sub; picOf(b, e);
        b.addEventListener("click", () => { sfx.click(); e.go(); }); line.appendChild(b);
      }
      list.appendChild(line);
    }

    // ---- the voyage pass: four weeks, 30 tiers; points from clearing levels; buying it opens the right column at 3× ----
    const PASS_PRICE = 4900, PASS_TIERS = 30, PASS_WEEKS = 4, PASS_PT = 10;
    const passSeason = () => Math.floor(subWeekId() / PASS_WEEKS);
    const passEndsAt = () => { const s = passSeason(); return new Date(2026, 11, 14 + (s + 1) * PASS_WEEKS * 7).getTime(); };
    const passCost = (n) => 30 + 2 * n;                       // points for tier n; all 30 = 1,830 points ≈ 183 levels in four weeks
    const passNeed = (n) => { let t = 0; for (let i = 1; i <= n; i++) t += passCost(i); return t; };
    const PASS_FREE = [
      ["am", 30], ["energy", 50], ["laser", 1], ["heart", 1], ["inf", 30], ["chips", 15], ["am", 40], ["plusMoves", 1], ["tp", 60], ["blackhole", 1],
      ["am", 50], ["energy", 80], ["heart", 2], ["chips", 20], ["inf", 60], ["laser", 2], ["am", 60], ["tp", 100], ["plusMoves", 2], ["am", 150],
      ["energy", 120], ["chips", 25], ["heart", 3], ["blackhole", 1], ["inf", 120], ["am", 80], ["tp", 150], ["laser", 3], ["chips", 30], ["am", 300]];
    const PASS_ICON = { am: "anti", energy: "energy", laser: "laser", plusMoves: "plus", blackhole: "hole", heart: "heart", inf: "heart", chips: "plus", tp: "compass" };
    function passLabel(k, v) {
      return k === "am" ? L`반물질 ${v}` : k === "energy" ? L`별빛 에너지 ${v}` : k === "laser" ? L`탐사선 부스터 ${v}` : k === "plusMoves" ? L`이동 +3 부스터 ${v}` : k === "blackhole" ? L`초신성 부스터 ${v}`
        : k === "heart" ? L`하트 ${v}` : k === "inf" ? (v >= 60 ? L`무제한 하트 ${v / 60}시간` : L`무제한 하트 ${v}분`) : k === "chips" ? L`서브 퍼즐 이동 ${v}` : L`탐사 포인트 ${v}`;
    }
    // the pictures of rewards: the same lit objects as the pieces on the board (data/pieces.js); a line icon if that file is missing
    const RW_PIC = { am: "trap", energy: "g0", laser: "probe", blackhole: "nova", heart: "r_heart", inf: "r_inf", chips: "r_plus", tp: "r_tp", plusMoves: "r_plus", hammer: "i_hammer", flip: "i_flip", box: "r_box" };
    const RW_ICON = Object.assign({}, PASS_ICON, { hammer: "hammer", flip: "flip", box: "gift" });
    const CHECK_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>`;
    function rewardPic(k, size) {
      const el = document.createElement("span"), src = (window.PIECES || {})[RW_PIC[k]]; el.className = "rw-pic"; el.style.width = el.style.height = size + "px";
      if (src) { const im = new Image(); im.alt = ""; im.src = src; el.appendChild(im); } else el.innerHTML = ICONS[RW_ICON[k]] || ICONS.compass;
      return el;
    }
    const takeBtn = (fn) => { const b = document.createElement("button"); b.type = "button"; b.className = "take"; b.innerHTML = "<i></i>"; b.firstChild.textContent = L("받기"); b.addEventListener("click", fn); return b; };
    // a reward as a name and an amount
    function rewardParts(k, v) {
      const n = { am: L("반물질"), energy: L("별빛 에너지"), laser: L("탐사선 부스터"), plusMoves: L("이동 +3"), blackhole: L("초신성 부스터"), heart: L("하트"), inf: L("무제한 하트"), chips: L("서브 퍼즐 이동"), tp: L("탐사 포인트") }[k];
      return [n, k === "inf" ? (v >= 60 ? L`${v / 60}시간` : L`${v}분`) : v.toLocaleString()];
    }
    function passState() {
      const s = passSeason();
      if (!save.pass || (save.pass.season !== s && save.pass.season !== s + 1)) {   // one season ahead: the clock went back a little; keep it
        subState();   // the new week trims leftover moves first, so moves given below are not cut
        const old = save.pass; save.pass = { season: s, pts: 0, free: {}, prem: {}, bought: false };
        // a season never ends with rewards lost: whatever was earned and not collected is handed over now, once
        let n = 0; const top = old ? passTier(old.pts || 0) : 0;
        for (let i = 1; i <= top; i++) {
          let [k, v] = PASS_FREE[i - 1];
          if (k === "inf") { k = "heart"; v = Math.max(1, Math.round(v / 30)); }   // free-heart time would start running unasked: hearts instead
          if (!(old.free || {})[i]) { passGrant(k, v); n++; }
          if (old.bought && !(old.prem || {})[i]) { passGrant(k, v * 3); n++; }
        }
        persistSave();
        if (n) noteLater(L`지난 시즌에 받지 않은 보상 ${n}개를 모두 넣어 드렸어요`);
      }
      return save.pass;
    }
    const passTier = (pts) => { let n = 0; while (n < PASS_TIERS && pts >= passNeed(n + 1)) n++; return n; };
    function passAdd(pts) { const P = passState(), before = passTier(P.pts); P.pts += pts; persistSave(); const after = passTier(P.pts); return { pts, before, after }; }
    function passClaimable() { const P = passState(), t = passTier(P.pts); let n = 0; for (let i = 1; i <= t; i++) { if (!P.free[i]) n++; if (P.bought && !P.prem[i]) n++; } return n; }
    function passGrant(k, v) {
      if (k === "am") save.am += v; else if (k === "energy") save.wallet += v; else if (k === "tp") save.tp += v; else if (k === "chips") save.subMoves += v;
      else if (k === "heart") { heartsTick(); save.hearts.n = Math.min(heartMax() + 10, save.hearts.n + v); }
      else if (k === "inf") { const H = save.hearts; H.inf = Math.max(Date.now(), H.inf || 0) + v * 60000; }
      else save.boosters[k] = (save.boosters[k] || 0) + v;
    }
    function passClaim(i, prem) {
      const P = passState(); if (passTier(P.pts) < i) return; if (prem && !P.bought) return;
      const box = prem ? P.prem : P.free; if (box[i]) return;
      const [k, v0] = PASS_FREE[i - 1], v = prem ? v0 * 3 : v0;
      passGrant(k, v); box[i] = 1; persistSave(); sfx.coin(); haptic(20, 1); toast(L`받았어요 · ${passLabel(k, v)}`);
      syncWallet(); updateLobby(); renderPass();
    }
    const fmtLeft = (ms) => { const h = Math.max(0, Math.floor(ms / 3600000)), d = Math.floor(h / 24); return d ? L`${d}일 ${h % 24}시간` : L`${h}시간 ${Math.max(0, Math.floor(ms / 60000) % 60)}분`; };
    function openPass() { openModal("pass-modal"); renderPass(true); }
    const PS_H = 96, PS_TOP = 48;   // one stop of the route
    function renderPass(jump) {
      const P = passState(), t = passTier(P.pts), list = $("pass-list"), W = list.clientWidth || 390, keep = list.scrollTop, small = W < 350, pic = small ? 46 : 56;
      $("pass-when").textContent = L`시즌 ${P.season + 1} · ${fmtLeft(passEndsAt() - Date.now())} 남음`;
      $("pass-tier").textContent = t;
      const nx = $("pass-next"); nx.replaceChildren();
      if (t < PASS_TIERS) { const m = document.createElement("em"); m.textContent = L`${Math.ceil((passNeed(t + 1) - P.pts) / PASS_PT)}판`; nx.append(L("다음 보상까지") + " ", m); } else nx.textContent = L("모든 단계를 열었어요!");
      $("pass-buy").disabled = P.bought; $("pass-buy-t").textContent = P.bought ? L("항해 패스 사용 중 · 3배") : L`오른쪽 3배 열기 · ${PASS_PRICE.toLocaleString()}원`;
      // the route: a slow curve; bright as far as the probe has come, dotted ahead
      const amp = small ? 12 : 24, X = (y) => W / 2 + amp * Math.sin(y / PS_H * 0.9 + 0.4), yOf = (i) => PS_TOP + (i - 1) * PS_H, H = yOf(PASS_TIERS) + 60;
      const frac = t >= PASS_TIERS ? 0.5 : (P.pts - passNeed(t)) / (passNeed(t + 1) - passNeed(t)), yP = t ? yOf(t) + 24 + Math.min(1, frac) * (PS_H - 48) : 10 + frac * 10;
      const line = (y0, y1) => { let d = ""; for (let y = y0; y <= y1; y += 6) d += (d ? "L" : "M") + X(y).toFixed(1) + " " + y.toFixed(1); return d; };
      const tr = document.createElement("div"); tr.className = "ps-track"; tr.style.height = H + "px";
      tr.innerHTML = `<svg width="${W}" height="${H}" fill="none" aria-hidden="true"><path d="${line(yP, H)}" stroke="#4A6BA3" stroke-width="1.8" stroke-dasharray="1 7" stroke-linecap="round"/><path d="${line(0, yP)}" stroke="#86B6FF" stroke-width="2.4"/></svg>`;
      for (let i = 1; i <= PASS_TIERS; i++) {
        const [k, v] = PASS_FREE[i - 1], open = t >= i, y = yOf(i), cx = X(y);
        const n = document.createElement("div"); n.className = "ps-n tnum" + (open ? " on" : ""); n.style.left = cx - 17 + "px"; n.style.top = y - 17 + "px"; n.textContent = i;
        const side = (prem) => {
          const c = document.createElement("div"), got = prem ? P.prem[i] : P.free[i], lock = prem && !P.bought, [nm, amt] = rewardParts(k, prem ? v * 3 : v);
          c.className = "ps-r " + (prem ? "prem" : "free"); c.style.top = y - 42 + "px";
          if (prem) { c.style.left = cx + 24 + "px"; c.style.width = W - cx - 30 + "px"; } else { c.style.left = "8px"; c.style.width = cx - 32 + "px"; }
          const tx = document.createElement("div"); tx.className = "ps-t"; const b = document.createElement("b"); b.textContent = nm; const s = document.createElement("strong"); s.className = "tnum"; s.textContent = amt; tx.append(b, s);
          if (got) { const g = document.createElement("small"); g.className = "ps-ok"; g.textContent = L("받음 ✓"); tx.appendChild(g); }
          else if (lock) { const l = document.createElement("span"); l.className = "lk"; l.innerHTML = ICONS.lock; tx.appendChild(l); }
          else if (open) { const w = document.createElement("div"); w.appendChild(takeBtn(() => passClaim(i, prem))); tx.appendChild(w); }
          else if (!prem) { const g = document.createElement("small"); g.className = "tnum"; g.textContent = L`${passNeed(i).toLocaleString()}점`; tx.appendChild(g); }
          const pc = rewardPic(k, pic); c.append(...(prem ? [pc, tx] : [tx, pc])); return c;
        };
        tr.append(n, side(false), side(true));
      }
      const pr = rewardPic("laser", 42), sl = Math.atan2(6, X(yP + 3) - X(yP - 3)) * 180 / Math.PI; pr.classList.add("ps-probe"); pr.style.left = X(yP) - 21 + "px"; pr.style.top = yP - 21 + "px"; pr.style.transform = `rotate(${sl.toFixed(1)}deg)`; tr.appendChild(pr);
      list.replaceChildren(tr);
      // open at the first reward waiting, else where the probe is
      let at = 0; for (let i = 1; i <= t && !at; i++) if (!P.free[i] || (P.bought && !P.prem[i])) at = i;
      list.scrollTop = jump ? Math.max(0, yOf(at || t || 1) - PS_TOP - (at > 1 || t > 1 ? 34 : 0)) : keep;
      syncSideIcons();
    }
    function passBuy() {
      const P = passState(); if (P.bought) return;
      if (!TEST_ANY) { toast(L("결제는 출시할 때 연결돼요. 지금은 살 수 없어요.")); return; }
      P.bought = true; persistSave(); sfx.win(); toast(L("항해 패스를 열었어요 (테스트용: 실제 결제 없음) · 지난 단계 보상도 받을 수 있어요")); renderPass();
    }

    // ---- side icons around the background ----
    function paintSubIcon(cv, id) {
      const px = Math.round((cv.clientWidth || 54) * Math.min(2, devicePixelRatio || 1)); if (cv.width !== px) cv.width = cv.height = px;
      const x = cv.getContext("2d"), c = px / 2, r = px * 0.3; x.clearRect(0, 0, px, px);
      if (pcReady && PC["s_" + id]) { x.imageSmoothingQuality = "high"; x.drawImage(PC["s_" + id], px * 0.06, px * 0.06, px * 0.88, px * 0.88); return; }
      if (id === "merge") { x.drawImage(mergeSprite(6, 160), c - r * 1.5, c - r * 1.5, r * 3, r * 3); }
      else if (id === "capture") { const g = x.createRadialGradient(c, c, 1, c, c, r * 1.2); g.addColorStop(0, "#fff"); g.addColorStop(0.35, "#C890FF"); g.addColorStop(1, "rgba(120,60,200,0)"); x.fillStyle = g; x.beginPath(); x.arc(c, c, r * 1.2, 0, TAU); x.fill(); x.strokeStyle = "#7FD4D8"; x.lineWidth = px * 0.04; x.beginPath(); x.ellipse(c, c, r * 1.3, r * 0.45, -0.4, 0, TAU); x.stroke(); }
      else if (id === "blocks") { const s = r * 0.62; [[0, 0, 0], [1, 0, 1], [0, 1, 2], [1, 1, 3]].forEach(([a, b2, k]) => blockCell(x, c - s + a * s, c - s + b2 * s, s, PIECE_COL[k])); }
      else if (id === "cons") { const pts = [[-0.9, 0.5], [-0.3, -0.2], [0.35, 0.1], [0.9, -0.6], [0.4, 0.8]]; x.strokeStyle = "#7FD4D8"; x.lineWidth = px * 0.03; x.beginPath(); pts.slice(0, 4).forEach(([a, b2], i) => i ? x.lineTo(c + a * r, c + b2 * r) : x.moveTo(c + a * r, c + b2 * r)); x.moveTo(c + 0.35 * r, c + 0.1 * r); x.lineTo(c + 0.4 * r, c + 0.8 * r); x.stroke(); x.fillStyle = "#FFF6E0"; pts.forEach(([a, b2]) => { x.beginPath(); x.arc(c + a * r, c + b2 * r, px * 0.045, 0, TAU); x.fill(); }); }
      else if (id === "lander") { x.fillStyle = "#8E8A86"; x.fillRect(c - r * 1.5, c + r * 0.75, r * 3, r * 0.5); x.fillStyle = "#FFC46B"; x.fillRect(c - r * 0.6, c + r * 0.7, r * 1.2, r * 0.12); x.fillStyle = "#E8B84A"; x.fillRect(c - r * 0.45, c - r * 0.15, r * 0.9, r * 0.4); x.fillStyle = "#D8DCE4"; x.beginPath(); x.moveTo(c - r * 0.35, c - r * 0.15); x.lineTo(c - r * 0.25, c - r * 0.6); x.lineTo(c + r * 0.25, c - r * 0.6); x.lineTo(c + r * 0.35, c - r * 0.15); x.closePath(); x.fill(); x.strokeStyle = "#D9D2C2"; x.lineWidth = px * 0.03; x.beginPath(); x.moveTo(c - r * 0.4, c + r * 0.2); x.lineTo(c - r * 0.7, c + r * 0.62); x.moveTo(c + r * 0.4, c + r * 0.2); x.lineTo(c + r * 0.7, c + r * 0.62); x.stroke(); x.fillStyle = "#FFC46B"; x.beginPath(); x.moveTo(c - r * 0.15, c + r * 0.27); x.lineTo(c + r * 0.15, c + r * 0.27); x.lineTo(c, c + r * 0.62); x.closePath(); x.fill(); }
      else if (id === "belt") { x.fillStyle = "#7A6E62"; for (const [a, b2, rr] of [[-0.8, -0.6, 0.32], [0.7, -0.3, 0.42], [-0.3, 0.15, 0.24], [0.9, 0.7, 0.2]]) { x.beginPath(); x.arc(c + a * r, c + b2 * r, rr * r, 0, TAU); x.fill(); } x.fillStyle = "#E8B84A"; x.fillRect(c - r * 0.14, c + r * 0.55, r * 0.28, r * 0.36); x.fillStyle = "#3E6FD0"; x.fillRect(c - r * 0.5, c + r * 0.68, r * 0.3, r * 0.14); x.fillRect(c + r * 0.2, c + r * 0.68, r * 0.3, r * 0.14); x.fillStyle = "#FFC46B"; x.beginPath(); x.moveTo(c - r * 0.1, c + r * 0.92); x.lineTo(c + r * 0.1, c + r * 0.92); x.lineTo(c, c + r * 1.25); x.closePath(); x.fill(); }
      else if (id === "sling") { x.drawImage(bodySprite("jupiter", 160), c - r * 0.2, c - r * 0.6, r * 1.6, r * 1.6); x.strokeStyle = "#F0D394"; x.setLineDash([px * 0.04, px * 0.04]); x.lineWidth = px * 0.025; x.beginPath(); x.moveTo(c - r * 1.2, c + r * 1.0); x.quadraticCurveTo(c - r * 0.3, c - r * 0.2, c + r * 1.2, c - r * 1.1); x.stroke(); x.setLineDash([]); }
    }
    function syncSideIcons() {
      const st = subState(), pr = subWeekPair();
      // one button for this week's two sub-puzzles (the sheet it opens switches between them)
      ["sub-1", "sub-2"].forEach((bid, i) => { const b = $(bid), id = pr[i]; if (!b) return; b.dataset.sub = id; b.title = SUB_DEFS[id].name; const cv = b.querySelector("canvas"); if (cv) paintSubIcon(cv, id); if (bid === "sub-1") return; b.querySelector(".sb-t").textContent = `${st.done[id] || 0}/${SUB_STAGES}`; });
      const P = passState(), n = passClaimable(), pb = $("pass-badge");
      if (pb) { pb.hidden = !n; pb.textContent = n; }
      // pass: how many levels to its next reward, which is what makes it worth a tap
      if ($("pass-t")) {
        const t = passTier(P.pts), left = Math.max(1, Math.ceil((passNeed(t + 1) - P.pts) / PASS_PT)), plain = !n && t < PASS_TIERS;
        $("pass-t").textContent = n ? L("보상 받기") : t >= PASS_TIERS ? L("항해 패스") : L("다음 보상");
        const ps = $("pass-sub"); if (ps) { ps.hidden = !plain; ps.textContent = plain ? L`${left}판 남음` : ""; }
      }
      const d = curDest(); if ($("map-thumb")) paintBodyIcon($("map-thumb"), d.id, 0.95);
      void P;
    }
    function lobby6Init() {
      pfState();
      $("profile-btn").addEventListener("click", () => { sfx.click(); openProfile(); });
      homeGestures();
      $("home-prog").addEventListener("click", () => { sfx.click(); if (save.voy.act >= 3) openDetail(curDest()); else openHistory("time"); });
      // five taps on the version line turn the frame meter on or off (for checking smoothness on a phone)
      { let n = 0, t = 0; $("pf-ver").addEventListener("click", () => { const now = Date.now(); n = now - t < 900 ? n + 1 : 1; t = now; if (n >= 5) { n = 0; save.fpsMeter = !save.fpsMeter; persistSave(); fpsShow(save.fpsMeter); toast(save.fpsMeter ? L("프레임 표시를 켰어요") : L("프레임 표시를 껐어요")); } }); }
      $("obs-chip").addEventListener("click", () => { sfx.click(); openDetail(curDest()); });
      $("pf-input").addEventListener("change", () => { const v = $("pf-input").value.trim().slice(0, 12); if (v) { pfState().name = v; persistSave(); syncProfileChip(); } });
      $("pf-input").addEventListener("keydown", (e) => { if (e.key === "Enter") e.target.blur(); });
      $("wallet-top").addEventListener("click", (e) => { e.stopPropagation(); sfx.click(); $("wallet-pop").hidden = !$("wallet-pop").hidden; });
      document.addEventListener("click", (e) => { const p = $("wallet-pop"); if (p && !p.hidden && !p.contains(e.target)) p.hidden = true; });
      $("hearts-top").addEventListener("click", () => { sfx.click(); openShop("am"); });
      ["sub-1", "sub-2"].forEach(bid => $(bid).addEventListener("click", () => { sfx.click(); openSub($(bid).dataset.sub); }));
      $("open-pass").addEventListener("click", () => { sfx.click(); openPass(); });
      $("pass-buy").addEventListener("click", () => { sfx.click(); passBuy(); });
      $("open-store").addEventListener("click", () => { sfx.click(); openShop("store"); });
      $("open-rank").addEventListener("click", () => { sfx.click(); openRank(); });
      $("open-history").addEventListener("click", () => { sfx.click(); openHistory(); });
      $("go-home").addEventListener("click", () => { sfx.click(); document.querySelectorAll(".modal.show").forEach(m => m.classList.remove("show")); });
      document.querySelectorAll("#hist-tabs button").forEach(b => b.addEventListener("click", () => { sfx.click(); openHistory(b.dataset.h); }));
      syncProfileChip();
    }

    // =====================================================
    // home v6.2: the real Earth of this moment, turned by hand, ringed by the story's progress
    // =====================================================
    const homeView = { yaw: 0, pitch: 0, vy: 0, drag: null, introT: 0, press: 0 };
    // where the story stands, in the words of the act the player is in (never "to Mars" before we have a ship)
    function voyProgress() {
      const v = save.voy;
      if (v.act === 1) {
        const e = voyBig();
        if (!e) return { big: L("우주 탐사의 역사"), line: L("우리 우주선 개발로 넘어가요"), frac: 1, next: "" };
        const yr = voyYear();
        const what = voyWhat(e), left = Math.max(1, e.at - v.hi), tn = tripNext();
        if (tn) return { big: L`${yr}년`, line: `${tn.name} · ${tn.title}`, frac: Math.min(1, v.hi / VOY_H_TOTAL), next: tn.res };
        return { big: L`${yr}년`, line: L`다음: ${what}까지 ${left}판`, frac: Math.min(1, v.hi / VOY_H_TOTAL), next: left === 1 ? (e.p.what ? e.p.what : e.kind === "L" ? L`${e.p.name} 발사 장면` : e.p.key === "apollo11" ? voyWhat(e) : L`${e.p.name} 소식`) : "" };
      }
      if (v.act === 2) {
        const nm = SHIP_PARTS[v.part] || "", left = Math.max(1, partNeed() - v.done);
        return { big: L`부품 ${v.part}/${SHIP_PARTS.length}`, line: L`${nm} 완성까지 ${left}판`, frac: Math.min(1, v.done / partNeed()), next: left === 1 ? L`${nm} 완성` : "" };
      }
      const c = voyCh(), d = DEST_MAP[c.dest];
      if (c.key === "unknown") { const left = Math.max(1, UNK_LV - v.done); return { big: L`${unkNo()}번째 행성`, line: L`다음 행성까지 ${left}판`, frac: v.done / UNK_LV, next: left === 1 ? L("새 행성") : "" }; }
      if (!voyComplete()) { const cn = voyN(c), left = Math.max(1, cn - v.done); return { big: d.name, line: L`${d.name} 탐사 완료까지 ${left}판`, frac: Math.min(1, v.done / Math.max(1, cn)), next: left === 1 ? L("탐사 완료") : "" }; }
      const nx = voyNext();
      return nx ? { big: L("출항 준비"), line: L`다음 목적지 ${DEST_MAP[nx.dest].name}`, frac: 1, next: "" } : { big: L("대항해"), line: L("모든 목적지를 지났어요"), frac: 1, next: "" };
    }
    // what clearing the next level surely brings (no random bonuses here)
    function rewardPreview(d) {
      const items = [], vp = voyProgress();
      if (vp.next) items.push(vp.next);
      if (foundCount(d) < d.cards.length) { const n = perLevel(d); items.push(n > 1 ? L`이름 ${n.toLocaleString()}개` : L("이름 1개")); }
      items.push(L`패스 +${PASS_PT}`);
      return L`깨면 ${items.join(" · ")}`;
    }
    function renderHomeHero(d) {
      const vp = homeView.vp = voyProgress();
      $("hp-big").textContent = vp.big; $("hp-line").textContent = vp.line;
      const c = getLevelConfig(save.level, d);
      const tag = c.hist ? L("역사 임무") : c.isBoss ? L("보스") : c.shower ? L("유성우") : "";   // 'hard' is no longer named on the home (user, 2026-12-21)
      $("launch-tag").textContent = tag; $("launch-tag").hidden = !tag; $("launch-tag").dataset.kind = c.hist ? "hist" : c.isBoss ? "boss" : c.shower ? "meteor" : "";
      const ls = $("launch-sub"); ls.textContent = ""; ls.hidden = true; $("launch-meta").hidden = !tag;   // the reward line was removed from the home (user, 2026-12-21)
      return vp;
    }
    // brass ring with a scale around the planet; the bright arc is how far the story has come toward its next step
    // where the real Sun is: a sunrise glow on that edge of the horizon (only where the light really comes from)
    // ---- home v8 (design H2 "quiet sphere") ----
    // where the body sits: a little above the middle, small in the dark; the stack below it (name, reward line, the lens button, tabs) is laid out by CSS from the bottom
    let homeGeomKey = "";
    function homeGeom(w, h) {
      const small = h < 760, tiny = h < 620, er = tiny ? Math.min(w * 0.23, h * 0.118) : small ? Math.min(w * 0.25, h * 0.145) : Math.min(w * 0.318, h * 0.147), ey = h * (tiny ? 0.372 : small ? 0.378 : 0.403);
      const g = { ex: w / 2, ey, er, rx: er * 1.42, ry: er * 0.34, tilt: -12 * Math.PI / 180 };
      // the two lower notes sit on the orbit's level just under the body
      const key = `${w}|${h}`;
      if (key !== homeGeomKey) { homeGeomKey = key; const ls = $("lobby-screen"); if (ls) ls.style.setProperty("--ann-low", Math.round(ey + er * (small ? 0.75 : 0.8)) + "px"); homeAnchors.t = 0; }
      return g;
    }
    // a point on the orbit (an ellipse tipped 12 degrees); t in [pi, 2pi] is the far half, hidden behind the body
    function homeOrbitPt(g, t) { const x = g.rx * Math.cos(t), y = g.ry * Math.sin(t); return [g.ex + x * Math.cos(g.tilt) - y * Math.sin(g.tilt), g.ey + x * Math.sin(g.tilt) + y * Math.cos(g.tilt)]; }
    // the four buttons are notes on a star chart: each has a thin leader line down (or up) to a station on the orbit
    const HOME_ST = [["open-map", 1.13], ["open-pass", 1.87], ["sub-1", 0.74], ["open-daily", 0.26]];
    const homeAnchors = { t: 0, pts: [] };
    function homeAnchorPts(cv) {
      const now = performance.now(); if (now - homeAnchors.t < 600) return homeAnchors.pts;
      homeAnchors.t = now; const base = cv.getBoundingClientRect(), out = [];
      for (const [id] of HOME_ST) {
        const b = $(id), ic = b && !b.hidden && b.offsetParent ? b.querySelector(".sb-ic") : null;
        if (!ic) { out.push(null); continue; }
        const r = ic.getBoundingClientRect(); out.push([r.left + r.width / 2 - base.left, r.top - base.top, r.bottom - base.top]);
      }
      return homeAnchors.pts = out;
    }
    // clipR: the radius the body really covers (Saturn's orbit is drawn wider than the planet; a photograph hides nothing)
    function drawHomeOrbit(ctx, w, h, cx, cy, R, now, clipR) {
      if (!(R > 4)) return;
      const CR = clipR === undefined ? R : clipR;
      const g = homeGeom(w, h); g.ex = cx; g.ey = cy; g.rx = R * 1.42; g.ry = R * 0.34;
      const cv = ctx.canvas, an = homeAnchorPts(cv);
      ctx.save(); ctx.lineWidth = 1; ctx.strokeStyle = "rgba(134,182,255,0.55)";
      // far half: only where it is not behind the body
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, h); if (CR > 0) ctx.arc(cx, cy, CR, 0, TAU, true); ctx.clip("evenodd");
      ctx.beginPath(); for (let i = 0; i <= 90; i++) { const q = homeOrbitPt(g, Math.PI + i / 90 * Math.PI); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } ctx.stroke(); ctx.restore();
      ctx.strokeStyle = "rgba(134,182,255,0.85)"; ctx.lineWidth = 1.2;
      ctx.beginPath(); for (let i = 0; i <= 90; i++) { const q = homeOrbitPt(g, i / 90 * Math.PI); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } ctx.stroke();
      // leader lines and stations
      ctx.lineWidth = 1; ctx.strokeStyle = "rgba(134,182,255,0.7)";
      HOME_ST.forEach(([, k], i) => {
        const a = an[i], q = homeOrbitPt(g, k * Math.PI); if (!a) return;
        const up = q[1] > a[2], ay = up ? a[2] + 6 : a[1] - 6;   // a note above the orbit: the line leaves its icon downward
        ctx.beginPath(); ctx.moveTo(a[0], ay); ctx.lineTo(a[0], (ay + q[1]) / 2); ctx.lineTo(q[0], q[1]); ctx.stroke();
        ctx.fillStyle = "#000"; ctx.beginPath(); ctx.arc(q[0], q[1], 3.2, 0, TAU); ctx.fill();
        ctx.lineWidth = 1.4; ctx.stroke(); ctx.lineWidth = 1;
      });
      // our ship (from act 3) goes round once a minute; behind the body it is hidden
      if (save.voy && save.voy.act >= 3) {
        const t = (HOME_CALM ? 0.45 * Math.PI : now * TAU / 60000) % TAU, q = homeOrbitPt(g, t), q2 = homeOrbitPt(g, t + 0.01);
        const far = Math.sin(t) < 0, hid = far && Math.hypot(q[0] - cx, q[1] - cy) < CR + 4;
        if (!hid) { ctx.globalAlpha = far ? 0.6 : 1; drawPlayerShip(ctx, q[0], q[1], Math.atan2(q2[1] - q[1], q2[0] - q[0]), far ? 0.55 : 0.72, getSkin(), now); }
      }
      ctx.restore();
    }
    // famous craft that live around the home body go round it on their own tilted rings, with their names
    // (not to scale: the ISS really skims 420 km above Earth, one lap in 92 minutes; here a lap takes 40 s so that you can watch it).
    // [id, ring tilt in degrees, ms per lap, start phase, ring width and height in body radii]
    const HOME_ORBITERS = { earth: [["iss", 22, 40000, 0.2, 1.1, 0.3], ["tiangong", -8, 44000, 3.4, 1.12, 0.26], ["hubble", -30, 52000, 2.6, 1.16, 0.34], ["chandra", 34, 80000, 4.4, 1.36, 0.56], ["tess", -16, 96000, 1.3, 1.46, 0.62]] };
    // the Chinese station is not one of the map's 3D craft; it is drawn here only (core module launched 29 Apr 2021, crewed since)
    const HOME_EXTRA = { tiangong: { name: L("톈궁 우주정거장"), launch: [2021, 4, 29] } };
    // telescopes far beyond the home body: a marker at the edge of the view pointing the real way to them, with their names.
    // L2 is straight away from the Sun, 1.5 million km out; Spitzer, Kepler and the retired Gaia trail behind Earth on their own paths round the Sun.
    const HOME_FAR = { earth: [["l2", ["jwst", "euclid"], L("L2 · 150만 km")], ["trail", ["spitzer", "kepler", "gaia"], L("지구 뒤 태양 궤도")]] };
    const HOME_SHORT = { jwst: L("제임스 웹"), euclid: L("유클리드"), spitzer: L("스피처"), kepler: L("케플러"), gaia: L("가이아") };
    function homeCraftShown(id) {
      if (HOME_EXTRA[id]) return save.voy && save.voy.act >= 3;
      return !!craft[id] && voyCraftShown(id);
    }
    function homeCraftEnded(id) { const c = craft[id], e = c && c.info.end; return !!e && Date.now() >= new Date(e[0], e[1] - 1, e[2]).getTime(); }
    function homeCraftLabel(ctx, name, x, y, dim) { ctx.lineWidth = 3; ctx.strokeStyle = "rgba(0,0,0,0.75)"; ctx.strokeText(name, x, y); ctx.fillStyle = dim ? "#C3CBD8" : "#E4E9F1"; ctx.fillText(name, x, y); }
    const homeFarSide = {};
    function drawHomeOrbiters(ctx, cx, cy, R, d, now, far) {
      const list = HOME_ORBITERS[d.id]; if (!(R > 8)) return;
      const W = ctx.canvas.clientWidth || 390;
      ctx.save(); ctx.font = "600 12px Pretendard Variable, sans-serif"; ctx.textBaseline = "middle";
      for (const [id, tiltDeg, per, ph, kx, ky] of list || []) {
        if (!homeCraftShown(id)) continue;
        const tl = tiltDeg * Math.PI / 180, rx = R * kx, ry = R * ky, t = (HOME_CALM ? ph : now * TAU / per + ph) % TAU;
        const pt = u => { const x = rx * Math.cos(u), y = ry * Math.sin(u); return [cx + x * Math.cos(tl) - y * Math.sin(tl), cy + x * Math.sin(tl) + y * Math.cos(tl)]; };
        const q = pt(t), q2 = pt(t + 0.02), back = Math.sin(t) < 0;
        if (back && Math.hypot(q[0] - cx, q[1] - cy) < R + 3) continue;   // behind the body
        ctx.globalAlpha = back ? 0.7 : 1;
        drawSatellite(ctx, q[0], q[1], Math.atan2(q2[1] - q[1], q2[0] - q[0]), R * 0.075, now);
        const nm = HOME_EXTRA[id] ? HOME_EXTRA[id].name : craft[id].info.name, wr = ctx.measureText(nm).width, right = q[0] + R * 0.1 + wr < W - 6;
        ctx.textAlign = right ? "left" : "right"; homeCraftLabel(ctx, nm, right ? q[0] + R * 0.1 : q[0] - R * 0.1, q[1] - R * 0.06); ctx.textAlign = "left";   // flip to the left near the screen edge
      }
      ctx.globalAlpha = 1;
      // far groups: a small arrow at the edge of the view in the true direction, the place, and the names (an ended mission says so)
      const groups = HOME_FAR[d.id] || [], used = [];
      for (const [key, ids, title] of groups) {
        const dir = far && far[key]; if (!dir) continue;
        const shown = ids.filter(homeCraftShown); if (!shown.length) continue;
        // keep a side until the direction clearly crosses over (when it points almost along the line of sight it would flicker)
        if (homeFarSide[key] === undefined || Math.abs(dir[0]) > 0.25) homeFarSide[key] = dir[0] < 0;
        const left = homeFarSide[key], ax = left ? 12 : W - 12;
        // stay in the band beside the body, clear of the four notes above and below
        const lo = cy - R * 0.62, hi = cy + R * 0.22;
        let ay = Math.max(lo, Math.min(hi, cy + dir[1] * R * 0.8));
        for (const u of used) if (u[0] === left && Math.abs(u[1] - ay) < 66) ay = ay >= u[1] ? u[1] + 66 : u[1] - 66;
        used.push([left, ay]);
        ctx.fillStyle = "#86B6FF"; ctx.beginPath();
        if (left) { ctx.moveTo(ax - 6, ay); ctx.lineTo(ax, ay - 5); ctx.lineTo(ax, ay + 5); } else { ctx.moveTo(ax + 6, ay); ctx.lineTo(ax, ay - 5); ctx.lineTo(ax, ay + 5); }
        ctx.fill();
        ctx.textAlign = left ? "left" : "right"; const tx = left ? ax + 6 : ax - 6;
        ctx.font = "600 11px Pretendard Variable, sans-serif"; ctx.fillStyle = "#86B6FF"; homeCraftLabel(ctx, title, tx, ay - 16, true);
        ctx.font = "600 12px Pretendard Variable, sans-serif";
        shown.forEach((id, i) => homeCraftLabel(ctx, (HOME_SHORT[id] || craft[id].info.name) + (homeCraftEnded(id) ? " " + L("(종료)") : ""), tx, ay + i * 15, homeCraftEnded(id)));
        ctx.textAlign = "left";
      }
      ctx.restore();
    }
    const HOME_CALM = (() => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (_) { return false; } })();
    // turn the planet by hand (it keeps spinning a little after you let go); hold to open its card
    function homeGestures() {
      const el = $("observatory");
      let hold = 0;
      el.addEventListener("pointerdown", (e) => {
        if (homeView.drag) { clearTimeout(hold); homeView.drag.moved = true; return; }   // a second finger: no long press, the first keeps turning
        if (homeView.introT && performance.now() - homeView.introT < 900) { homeView.introT = 0; return; }   // a tap skips the opening approach
        homeView.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, t: performance.now(), moved: false };
        homeView.vy = 0; el.setPointerCapture && el.setPointerCapture(e.pointerId);
        clearTimeout(hold); hold = setTimeout(() => { if (homeView.drag && !homeView.drag.moved && document.getElementById("lobby-screen").classList.contains("active")) { homeView.drag = null; haptic(20); sfx.click(); openDetail(curDest()); } }, 520);
      });
      el.addEventListener("pointermove", (e) => {
        const g = homeView.drag; if (!g || e.pointerId !== g.id) return;
        const dx = e.clientX - g.lx, dy = e.clientY - g.ly;
        if (!g.moved && Math.hypot(e.clientX - g.x, e.clientY - g.y) > 7) { g.moved = true; clearTimeout(hold); }
        if (!g.moved) return;
        homeView.yaw -= dx * 0.0065; homeView.pitch = Math.max(-0.32, Math.min(0.32, homeView.pitch + dy * 0.004));
        const t = performance.now(); homeView.vy = -dx * 0.0065 / Math.max(8, t - g.t) * 16; g.t = t; g.lx = e.clientX; g.ly = e.clientY;
      });
      const end = (e) => { const g = homeView.drag; if (g && e.pointerId !== g.id) return; clearTimeout(hold); if (g && performance.now() - g.t > 60) homeView.vy = 0; homeView.drag = null; };
      el.addEventListener("pointerup", end); el.addEventListener("pointercancel", end); el.addEventListener("lostpointercapture", end);
    }
    function homeTick(dt) {   // called each home frame: the spin left after a flick dies away
      if (homeView.introT && performance.now() - homeView.introT > 900) homeView.introT = 0;
      if (!homeView.drag && Math.abs(homeView.vy) > 0.0004) { homeView.yaw += homeView.vy * dt * 60; homeView.vy *= Math.pow(0.9, dt * 60); }
      else if (!homeView.drag) homeView.vy = 0;
      if (!homeView.drag && Math.abs(homeView.pitch) > 0.002) homeView.pitch *= Math.pow(0.97, dt * 60);
    }
    // the first time the home opens each day, the camera falls in toward the planet (about 0.8 s, a tap skips it)
    function homeIntroMaybe() {
      const day = todayStr();
      if (save.homeIntroDay === day) return;
      save.homeIntroDay = day; persistSave();
      homeView.introT = performance.now();
    }
    const homeBusy = () => !!(homeView.drag || (homeView.introT && performance.now() - homeView.introT < 900) || Math.abs(homeView.vy) > 0.0004);
