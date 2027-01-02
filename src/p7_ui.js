
    // =====================================================
    // 10. UI
    // =====================================================
    const $ = (id) => document.getElementById(id);
    function goalCurrent(g) {
      if (!progress) return 0;
      if (g.type === "energy") return progress.energy;
      if (g.type === "gem") return progress.gems[g.gemId] || 0;
      return progress[g.type] || 0;
    }
    const allGoalsDone = () => cfg && cfg.goals.every(g => goalCurrent(g) >= g.target);
    function setStatus(t) { $("status-line").textContent = t; }
    let toastTimer = null;
    function toast(msg) {
      if (window.__boot && !window.__boot.over) { window.__boot.gone.then(() => toast(msg)); return; }   // still behind the loading screen
      const el = $("toast"); el.textContent = msg; el.classList.add("show");
      clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("show"), 2400);
    }
    function syncWallet() {
      for (const id of ["wallet-lobby", "wallet-lobby2", "wallet-shop"]) if ($(id)) $(id).textContent = save.wallet.toLocaleString();
      for (const id of ["tp-lobby", "tp-map", "tp-shop"]) if ($(id)) $(id).textContent = save.tp.toLocaleString();
      for (const id of ["am-lobby", "am-lobby2", "am-shop"]) if ($(id)) $(id).textContent = save.am.toLocaleString();
      if ($("chips-lobby")) $("chips-lobby").textContent = save.subMoves.toLocaleString();
      syncHearts();
    }
    function syncTools() {
      // none left: the badge turns into a coral "+" (the shipyard sells more)
      for (const k of ["hammer", "shuffle", "meteor", "drone", "swap"]) {
        const n = save.tools[k] || 0, c = $("cnt-" + k);
        c.textContent = n > 0 ? n : "+"; c.classList.toggle("zero", n <= 0); $("tool-" + k).classList.toggle("empty", n <= 0);
      }
      for (const k of ["hammer", "meteor", "swap"]) $("tool-" + k).classList.toggle("armed", armedTool === k);
    }
    function goalChip(g, cls = "goal-chip", text = null) {
      const el = document.createElement("span"); el.className = cls + " tnum";
      el.appendChild(goalIcon(g));
      const s = document.createElement("span"); s.textContent = text != null ? text : `${GOAL_LABEL[g.type](g)} ${g.target}`;
      el.appendChild(s); return el;
    }
    function updateHUD() {
      if (!cfg) return;
      $("game-level").textContent = cfg.photo ? L("사진 임무") : L`레벨 ${cfg.level.toLocaleString()}${cfg.isBoss ? L(" · 보스") : ""}`;
      $("game-sector").textContent = cfg.trip ? cfg.trip.name : sentDest().name;
      const gb = $("goal-board"); gb.replaceChildren();
      const remain = cfg.goals.reduce((n, g) => n + Math.max(0, g.target - goalCurrent(g)), 0);
      gb.classList.toggle("near", remain > 0 && remain <= 2);
      if (remain > 0 && remain <= 2 && !cfg.photo && !cfg._near && !roundEnded) { cfg._near = 1; setStatus(remain === 1 ? L("목표까지 1개!") : L("목표까지 2개!")); sfx.star(1); }
      for (const g of cfg.goals) {
        const cur = Math.min(g.target, goalCurrent(g)), done = cur >= g.target;
        gb.appendChild(goalChip(g, "goal-pill" + (done ? " done" : ""), done ? L("완료") : `${g.target - cur}`));
      }
      if (cfg.photo && litNow()) { const e = goalChip({ type: "gem", gemId: PHOTO_LIT[PH.n][0] }, "goal-pill lit", L("빛 2배")); e.insertBefore(goalIcon({ type: "gem", gemId: PHOTO_LIT[PH.n][1] }), e.lastChild); e.style.setProperty("--lit", PHOTO_COL[PH.n]); gb.appendChild(e); }   // what this filter lets through best
      if (boss && boss.hp > 0) {   // what the boss has thrown: a warning once it starts to cost stars
        const n = bossIceLeft(), pn = bossPenalty(); if (n) gb.appendChild(goalChip({ type: BOSS_SAY[boss.kind].icon, dust: 1 }, "goal-pill" + (pn ? " cost" : ""), pn ? `${n} · ★−${pn}` : String(n)));
      }
      $("moves-left").textContent = Math.max(0, movesLeft);
      $("moves-box").classList.toggle("low", movesLeft <= 4);
      { // warp charge: the craft goes round the front of the world from left to right
        const f = Math.max(0, Math.min(100, fever)), A = $("warp-arc"), q = A.getPointAtLength(A.getTotalLength() * f / 100);
        $("warp-pct").textContent = Math.round(f) + "%"; A.style.strokeDashoffset = 100 - f; $("warp-ship").style.transform = `translate(${q.x}px, ${q.y}px)`; }
      $("score-tag").textContent = L`${score.toLocaleString()}점`;
    }

    function showScreen(id) { for (const s of ["lobby-screen", "map-screen", "game-screen"]) $(s).classList.toggle("active", s === id); }
    function openModal(id) { $(id).classList.add("show"); if (id === "result-modal") { $(id).classList.toggle("behind", $("card-veil").classList.contains("show")); cardVeil(false); } }   // behind the veil it is simply there: only the veil fades
    function closeModal(id) { $(id).classList.remove("show"); }
    document.querySelectorAll("[data-close]").forEach(b => b.addEventListener("click", () => { sfx.click(); closeModal(b.dataset.close); }));
    document.querySelectorAll(".modal").forEach(m => m.addEventListener("click", e => { if (e.target === m && m.id !== "result-modal") closeModal(m.id); }));
    function todayStr(offset = 0) {
      const d = new Date(); d.setDate(d.getDate() + offset);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    }
    const canClaimDaily = () => save.daily.last !== todayStr();

    // =====================================================
    // 11. EXPLORATION STATE
    // =====================================================
    const curDest = () => DEST_MAP[save.loc] || DEST_MAP.earth;
    const isVisited = (d) => save.visited.includes(d.id);
    const isKnown = (d) => isVisited(d) || scopeShot(d);   // its name and looks may be shown: we have been there, or a telescope has photographed it
    const shotLabel = (d) => PHOTO_CUT.has(d.id) ? L("망원경이 찍은 모습") : L("망원경이 찍은 곳 · 그림");   // only these have the real photograph in the game
    const foundCount = (d) => Math.min(d.cards.length, save.foundN[d.id] || 0);
    const canReach = (d) => spineOK(d) && d.zi <= save.ship.engine && d.range <= save.ship.tank;
    // its name may be shown and its looks only as a blur (2026-12-31, the user's choice, in place of "?"). Still a riddle: the constellations, found by looking up, and the unknown universe
    const isNamed = (d) => isKnown(d) || (isDetected(d) && !isCons(d) && d.id !== "unknown");
    // the blur: the ready-made small picture from the "whole stretch" sheet, shrunk to a few pixels and spread out again (Safari has no canvas filter). Its own colours until the sheet is here
    const blurCache = {};
    function blurPic(d) {
      const had = blurCache[d.id]; if (had) return had;
      const z = stretchOf(d.id), far = z === "deep", sheet = far ? null : photoCut("zs_" + z), i = sheet && window.__zoneIds && window.__zoneIds[z] ? window.__zoneIds[z].indexOf(d.id) : -1;   // the far galaxies have no sheet
      const mk = (n) => { const c = document.createElement("canvas"); c.width = c.height = n; const g = c.getContext("2d"); g.imageSmoothingQuality = "high"; return [c, g]; };
      const [a, ga] = mk(32), [b, gb] = mk(11), [c, gc] = mk(96);
      if (i >= 0) ga.drawImage(sheet, i % 8 * 128, (i >> 3) * 128, 128, 128, 0, 0, 32, 32);
      else { const q = ga.createRadialGradient(13, 12, 1, 16, 16, 13); q.addColorStop(0, d.p1 || "#C9D6F2"); q.addColorStop(0.7, d.p2 || d.p1 || "#5C7BB5"); q.addColorStop(1, "rgba(0,0,0,0)"); ga.fillStyle = q; ga.fillRect(0, 0, 32, 32); }
      gb.drawImage(a, 1, 1, 9, 9); { const q = gc.createRadialGradient(48, 48, 4, 48, 48, 44); q.addColorStop(0, "rgba(195,203,216,0.3)"); q.addColorStop(1, "rgba(195,203,216,0)"); gc.fillStyle = q; gc.fillRect(0, 0, 96, 96); }   // so that a dark moon is not lost on the black
      gc.drawImage(b, 0, 0, 96, 96);
      gc.globalCompositeOperation = "destination-in"; const m = gc.createRadialGradient(48, 48, 18, 48, 48, 48); m.addColorStop(0, "#000"); m.addColorStop(1, "rgba(0,0,0,0)"); gc.fillStyle = m; gc.fillRect(0, 0, 96, 96);
      if (sheet || far) blurCache[d.id] = c;
      return c;
    }
    const drawBlur = (ctx, x, y, r, d) => { ctx.save(); ctx.globalAlpha *= 0.8; ctx.imageSmoothingQuality = "high"; ctx.drawImage(blurPic(d), x - r * 1.3, y - r * 1.3, r * 2.6, r * 2.6); ctx.restore(); };
    function paintBlur(cv, d, k = 0.4, again = 0) {
      const s = sizeCanvas(cv); if (!s) return; const { ctx, w, h } = s; ctx.clearRect(0, 0, w, h); drawBlur(ctx, w / 2, h / 2, Math.min(w, h) * k, d);
      if (!blurCache[d.id] && again < 8) setTimeout(() => { if (cv.isConnected && cv.offsetParent) paintBlur(cv, d, k, again + 1); }, 500);
    }
    // shown on the map: places visited, places we can fly to, and signals sent back by probes and telescopes
    function isDetected(d) {
      return voyShown(d);
    }
    function recommendDest() {
      const nx = voyComplete() && voyNext() ? DEST_MAP[voyNext().dest] : null;
      if (nx && !isVisited(nx) && canReach(nx)) return nx;
      return DESTS.find(d => !isVisited(d) && canReach(d)) || null;
    }
    function nextBlocker() {
      const nx = voyComplete() && voyNext() ? DEST_MAP[voyNext().dest] : null;
      const d = nx && !isVisited(nx) ? nx : DESTS.find(x => !isVisited(x) && spineOK(x));
      if (!d) return null;
      if (d.zi > save.ship.engine) return { dest: d, part: "engine", need: d.zi };
      if (d.range > save.ship.tank) return { dest: d, part: "tank", need: d.range };
      return null;
    }
    // cards are revealed in a fixed order (famous & Korean names first, then larger features first)
    function perLevel(d) {
      const nC = d.cards.length;
      const T = Math.max(5, Math.min(50, Math.round(5 + 3.2 * Math.log2(nC + 1))));
      return Math.max(1, Math.ceil(nC / T));
    }
    let starSetCache = null;
    function discoverCards(d, stars, scanChance) {
      const base = perLevel(d), ev = eventFor(d);
      let n = base + (stars === 3 ? Math.max(1, Math.round(base * 0.5)) : 0) + (Math.random() < scanChance ? Math.max(1, Math.round(base * 0.3)) : 0);
      if (ev) { n *= evMul(); n = Math.floor(n + 1e-6) + (Math.random() < n - Math.floor(n + 1e-6) ? 1 : 0); }   // a fraction is the chance of one more
      const f = foundCount(d);
      n = Math.min(n, d.cards.length - f);
      // lucky find: a famous or legendary card jumps the queue (guaranteed by the 10th level at this place, fewer with the navigation computer)
      let lucky = null;
      if (f + n < d.cards.length) {
        const miss = save.luckMiss[d.id] || 0;
        if (miss >= 9 - modLv("nav") || Math.random() < luckyChance(stars, ev)) {
          const j = luckyPick(d, f + n);
          if (j >= 0) { moveCard(d, j, f + n); lucky = d.cards[f + n]; n += 1; save.luckMiss[d.id] = 0; }
          else save.luckMiss[d.id] = miss + 1;
        } else save.luckMiss[d.id] = miss + 1;
      }
      const got = d.cards.slice(f, f + n);
      save.foundN[d.id] = f + got.length;
      markNew(d, f, f + got.length);
      starSetCache = null;
      let sc = 0, rare = 0; for (const c of got) { if (c.s) sc++; if (c.r) rare++; }
      if (sc) track("setcard", sc); if (rare) track("rare", rare);
      let completedNow = false;
      if (d.cards.length && !save.completed[d.id] && save.foundN[d.id] >= d.cards.length) { save.completed[d.id] = 1; completedNow = true; }
      return { got, completedNow, lucky, ev };
    }
    function foundStarNames() {
      if (starSetCache) return starSetCache;
      const set = new Set();
      for (const d of DESTS) {
        const f = foundCount(d); if (!f) continue;
        for (let i = 0; i < f; i++) { const c = d.cards[i]; if (c[2] === "별") set.add(c[1].split(" · ")[0]); }
      }
      return (starSetCache = set);
    }
    const cardSub = (c) => c[3] || (c[1] ? L`소행성 번호 ${c[1]}` : "");
    const enNum = (x, unit) => x >= 1e9 ? `${(x / 1e9).toFixed(x >= 1e10 ? 0 : 1)} billion ${unit}` : x >= 1e6 ? `${(x / 1e6).toFixed(x >= 1e7 ? 0 : 1)} million ${unit}` : `${Math.round(x).toLocaleString("en")} ${unit}`;
    function fmtKm(km) {
      if (LANG === "en") return km < 1.5e10 ? enNum(km, "km") : `${(km / 1.496e8).toFixed(0)} AU`;
      if (km < 1e4) return `${Math.round(km).toLocaleString()} km`;
      if (km < 1e8) return L`${Math.round(km / 1e4).toLocaleString()}만 km`;
      if (km < 1.5e10) return L`${(km / 1e8).toFixed(km < 1e9 ? 1 : 0)}억 km`;
      return `${(km / 1.496e8).toFixed(0)} AU`;
    }
    function fmtLy(ly) {
      if (LANG === "en") return ly < 1 ? `${ly.toFixed(2)} ly` : enNum(ly, "ly");
      if (ly < 1) return L`${ly.toFixed(2)} 광년`;
      if (ly < 1e4) return L`${Math.round(ly).toLocaleString()} 광년`;
      if (ly < 1e8) return L`${Math.round(ly / 1e4).toLocaleString()}만 광년`;
      return L`${(ly / 1e8).toFixed(ly < 1e9 ? 1 : 0)}억 광년`;
    }
    const isSolar = (d) => d.zi <= 6;
    const isSky = (d) => d.render === "constellation";
    // distance for travel: {value 0..1 for animation, text(k)}
    function travelSpan(a, b) {
      if (isSolar(a) && isSolar(b)) {
        let km = Math.abs((a.num || 0) - (b.num || 0));
        if (km < 2e4) km = a.parent === b.parent || a.id === b.parent || b.id === a.parent ? 4e5 : 2e6;
        return { total: km, fmt: fmtKm };
      }
      if (isSky(b) && isSky(a)) {
        const r = Math.PI / 180;
        const cosd = Math.sin(a.dec * r) * Math.sin(b.dec * r) + Math.cos(a.dec * r) * Math.cos(b.dec * r) * Math.cos((a.ra - b.ra) * r);
        const deg = Math.acos(Math.max(-1, Math.min(1, cosd))) / r;
        return { total: Math.max(1, deg), fmt: (v) => L`하늘에서 ${Math.round(v)}° 이동` };
      }
      const lyOf = (d) => isSolar(d) ? 0 : isSky(d) ? 300 : (d.num || 0);
      return { total: Math.max(0.5, Math.abs(lyOf(b) - lyOf(a)) || lyOf(b)), fmt: fmtLy };
    }

    // =====================================================
    // 12. LOBBY
    // =====================================================
    function updateLobby() {
      albumCheck(); photoHome();
      const d = curDest(), z = zoneOf(d);
      lobbyBody = d; applySkyMood(d); music.setChapter(d.order);
      $("obs-kicker").textContent = `${z.name} · ${d.catLabel}`;
      $("obs-name").replaceChildren(d.name);
      if (LANG !== "en") { const sm = document.createElement("small"); sm.textContent = d.en; $("obs-name").append(sm); }
      { const el = $("obs-name"); el.style.fontSize = ""; const fit = () => { const w = el.parentElement.clientWidth, rg = document.createRange(); if (!w || !el.firstChild) return; rg.selectNode(el.firstChild); const t = rg.getBoundingClientRect().width; if (t > w - 24) el.style.fontSize = Math.max(1.125, parseFloat(getComputedStyle(el).fontSize) / 16 * (w - 24) / t).toFixed(3) + "rem"; }; const kc = () => { const k = $("obs-kicker"); if (k.scrollWidth > k.clientWidth + 1 || k.getBoundingClientRect().width > innerWidth - 16) k.textContent = d.catLabel; }; fit(); kc(); requestAnimationFrame(() => { fit(); kc(); }); }
      $("obs-fact").textContent = d.fact;
      const f = foundCount(d), t = d.cards.length;
      $("exp-zone").textContent = L`${d.name} 탐사`;
      $("exp-found").textContent = f; $("exp-total").textContent = t;
      $("exp-fill").style.width = (t ? f / t * 100 : 100) + "%";
      const recent = d.cards.slice(Math.max(0, f - 3), f).reverse();
      const rc = $("exp-recent"); rc.replaceChildren();
      if (!recent.length) { const e = document.createElement("span"); e.className = "empty"; e.textContent = t ? L("레벨을 깨면 이곳의 이름 붙은 천체를 하나씩 발견해요.") : L("이곳에는 더 찾을 이름이 없어요."); rc.appendChild(e); }
      else for (const c of recent) { const s = document.createElement("span"); s.textContent = cardName(c); rc.appendChild(s); }
      if (f === t && t) { const s = document.createElement("span"); s.textContent = L("탐사 완료"); s.style.color = "var(--teal)"; rc.prepend(s); }

      const nd = $("next-dest"); nd.replaceChildren();
      const goal = nextGoal();
      const txt = document.createElement("div"); txt.className = "nd-text";
      txt.innerHTML = `<small></small><b></b>`; txt.querySelector("small").textContent = goal.label; txt.querySelector("b").textContent = goal.text;
      const ic = document.createElement("span"); ic.className = "nd-icon"; ic.innerHTML = ICONS[goal.icon] || ICONS.compass;
      const btn = document.createElement("button"); btn.type = "button"; btn.className = "nd-btn" + (goal.hot ? " need" : ""); btn.textContent = goal.btn;
      btn.addEventListener("click", (e) => { e.stopPropagation(); sfx.click(); goal.act(); });
      nd.append(ic, txt, btn);
      renderLobbyMeta();

      $("launch-label").textContent = L`Level ${save.level.toLocaleString()}`;
      renderHomeHero(d);
      $("atlas-count").textContent = save.visited.length > 99 ? L`도감 ${save.visited.length}` : L`도감 ${save.visited.length}/${DESTS.length}`;
      $("daily-badge").hidden = !(canClaimDaily() || missionsClaimable());
      syncSideIcons(); syncProfileChip();
      syncWallet();
    }
    function openLobby() { histTry = null; photoLeave(); clearHint(); armedTool = null; showScreen("lobby-screen"); updateLobby(); homeIntroMaybe(); signalMaybe(); setTimeout(() => { if (homeDue() && $("lobby-screen").classList.contains("active") && !document.querySelector(".modal.show, .story-ov.show, .launch-ov.show")) coachHome(); else newFilmMaybe().then(coachShipHome); }, 700); }

    // =====================================================
    // 13. SPACE MAP
    // =====================================================
    const SCALES = [
      { key: "solar", name: L("태양계"), zones: [0, 1, 2, 3, 4, 5, 6] },
      { key: "stars", name: L("이웃 별"), zones: [7] },
      { key: "sky", name: L("밤하늘"), zones: [8, 9, 10] },
      { key: "galaxy", name: L("우리은하"), zones: [11] },
      { key: "deep", name: L("심우주"), zones: [12, 13] }
    ];
    const scaleOfDest = (d) => SCALES.find(s => s.zones.includes(d.zi)).key;
    const PLANET_EL = { // mean longitude at J2000 (deg), rate (deg/day), a (AU)
      mercury: [252.25, 4.09233, 0.387], venus: [181.98, 1.60213, 0.723], earth: [100.46, 0.98561, 1.0], mars: [355.43, 0.52403, 1.524],
      jupiter: [34.40, 0.08309, 5.203], saturn: [49.94, 0.03346, 9.537], uranus: [313.23, 0.01173, 19.19], neptune: [304.88, 0.00598, 30.07]
    };
    const MOON_OF = { moon: "earth", phobos: "mars", deimos: "mars", io: "jupiter", europa: "jupiter", ganymede: "jupiter", callisto: "jupiter",
      pan: "saturn", janus: "saturn", mimas: "saturn", enceladus: "saturn", tethys: "saturn", dione: "saturn", rhea: "saturn", titan: "saturn", hyperion: "saturn", iapetus: "saturn", charon: "pluto",
      miranda: "uranus", ariel: "uranus", umbriel: "uranus", titania: "uranus", oberon: "uranus", triton: "neptune" };
    const SMALL_AU = { eros: 1.46, itokawa: 1.32, ryugu: 1.19, bennu: 1.13, didymos: 1.64, vesta: 2.36, ceres: 2.77, belt: 3.0, flyby: 2.5,
      pluto: 34.5, arrokoth: 44, haumea: 50, makemake: 53, quaoar: 43, eris: 96, sedna: 84, halley: 35, "67p": 3.5, oumuamua: 115, hartley2: 3.5 };
    // orbital inclination (deg) of small bodies, so they float above or below the planets' plane
    const INCL = { pluto: 17.1, eris: 44, sedna: 11.9, makemake: 29, haumea: 28, quaoar: 8, halley: 162, oumuamua: 123, "67p": 7, eros: 10.8, vesta: 7.1, ceres: 10.6, didymos: 3.4, ryugu: 5.9, bennu: 6, itokawa: 1.6 };
    const daysJ2000 = (Date.now() - Date.UTC(2000, 0, 1, 12)) / 86400000;
    // simulated clock for orbits: starts at today's real positions, then runs faster
    // index 0 = stopped; 1.. = a ladder from fastest rewind to fastest forward (the ◀◀ / ▶▶ buttons step along it)
    const SIM_SPEEDS = [[0, L("멈춤")], [-365, L("1초에 1년 되감기")], [-30, L("1초에 한 달 되감기")], [-1, L("1초에 하루 되감기")],
      [1 / 86400, L("실제 시간")], [1 / 1440, L("1초에 1분")], [1 / 24, L("1초에 1시간")], [1, L("1초에 하루")], [5, L("1초에 5일")], [30, L("1초에 한 달")], [365, L("1초에 1년")]];
    const sim = { idx: 8, resume: 8, days: daysJ2000, vis: 0, last: performance.now(), orb: {}, spin: 0, moonA: null, moonC: null };
    const simMs = () => Date.UTC(2000, 0, 1, 12) + sim.days * 86400000;
    // how fast something with period P (days) turns on screen: its true speed when that is watchable, otherwise slowed
    // (gently, so faster things still look faster); the cap is one turn in about 5 seconds
    const ORB_CAP = TAU / 5;
    const orbRate = (P, sp) => { const w = TAU * Math.abs(sp) / P; return Math.sign(sp) * (w <= ORB_CAP ? w : ORB_CAP * (1 + 0.25 * Math.log(w / ORB_CAP))); };
    // the Moon's true direction from Earth for the map date (cached per date)
    function moonDir() {
      if (!sim.moonC || sim.moonC.days !== sim.days) { const g = moonGeoMs(simMs()); sim.moonC = { days: sim.days, lon: g.lon * Math.PI / 180, lat: g.lat * Math.PI / 180 }; }
      return { lon: sim.moonA != null ? sim.moonA : sim.moonC.lon, lat: sim.moonC.lat };
    }
    function tickSim(now) {
      const dt = Math.min(0.1, Math.max(0, (now - sim.last) / 1000)); sim.last = now;
      const sp = SIM_SPEEDS[sim.idx][0];
      sim.days += dt * sp;
      if (sp !== 0) sim.vis += Math.sign(sp) * dt * (0.5 + Math.log10(1 + Math.abs(sp)) * 0.35);
      // Earth satellites: each turns at its own (true, or gently slowed) rate
      for (const id in craft) { const o = craft[id].info.orbit; if (o && o.P) sim.orb[id] = (sim.orb[id] || 0) + dt * orbRate(o.P, sp); }
      // the Moon follows its real position while that is watchable; when time runs fast it keeps turning from there at a slowed rate
      if (TAU * Math.abs(sp) / 27.32 <= ORB_CAP) sim.moonA = null;
      else { if (sim.moonA == null) sim.moonA = moonDir().lon; sim.moonA += dt * orbRate(27.32, sp); }
      // Earth's spin: its true angle (sidereal time) when slow enough to follow, otherwise a calm visual turn
      if (TAU * Math.abs(sp) / 0.99727 <= ORB_CAP) sim.spin = lstOf(simMs(), 0) * Math.PI / 180;
      else sim.spin += Math.sign(sp) * dt * 0.12;
      if (Space3D.ok) Space3D.spinSet.earth = sim.spin;
      sim.days = Math.max(jdToDays(1957, 10, 4), Math.min(jdToDays(2100, 1, 1), sim.days));
    }
    const simDate = () => { const t = new Date(Date.UTC(2000, 0, 1, 12) + sim.days * 86400000), d = L`${t.getFullYear()}년 ${t.getMonth() + 1}월 ${t.getDate()}일`;
      return Math.abs(SIM_SPEEDS[sim.idx][0]) < 1 ? `${d} ${t.getHours()}:${String(t.getMinutes()).padStart(2, "0")}` : d; };
    const auR = (a) => Math.max(0.04, Math.log10(a / 0.22) / Math.log10(130 / 0.22));
    const mapPosCache = {};
    // ---- real orbits: JPL Horizons elements for the planets, MPC elements for minor bodies (epoch 2026-12-13) ----
    const ORB = window.ORBITS || null;
    const JREF = ORB ? ORB.jref : 9842.5;              // days from J2000 to the element epoch
    if (ORB && Space3D.ok) Space3D.setPhys(ORB.phys);
    const D2R = Math.PI / 180, GK = 0.9856076686;
    const MOON_KM = { moon: 384400, phobos: 9376, deimos: 23463, io: 421700, europa: 671034, ganymede: 1070412, callisto: 1882709, mimas: 185539,
      enceladus: 237948, tethys: 294619, dione: 377396, rhea: 527108, titan: 1221870, iapetus: 3560820, miranda: 129390, ariel: 191020,
      umbriel: 266000, titania: 435910, oberon: 583520, triton: 354759, pan: 133584, janus: 151460, hyperion: 1481010, charon: 19596 };
    const elemOf = (id) => ORB ? (ORB.planets[id] ? { el: ORB.planets[id] } : ORB.dest[id] || null) : null;
    function perifocalToEcl(xv, yv, i, O, w) {
      const cO = Math.cos(O), sO = Math.sin(O), cw = Math.cos(w), sw = Math.sin(w), ci = Math.cos(i), si = Math.sin(i);
      return [xv * (cw * cO - sw * ci * sO) + yv * (-sw * cO - cw * ci * sO),
              xv * (cw * sO + sw * ci * cO) + yv * (-sw * sO + cw * ci * cO),
              xv * (sw * si) + yv * (cw * si)];
    }
    // heliocentric ecliptic position in AU, t = days since the element epoch
    function eclPos(E0, t) {
      if (E0.el) {
        const [a, e, i, O, w, M0] = E0.el, n = GK / Math.pow(a, 1.5);
        const M = ((M0 + n * t) % 360) * D2R;
        let E = M + e * Math.sin(M);
        for (let k = 0; k < 8; k++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
        return perifocalToEcl(a * (Math.cos(E) - e), a * Math.sqrt(1 - e * e) * Math.sin(E), i * D2R, O * D2R, w * D2R);
      }
      const [q, e, i, O, w, tp] = E0.hyp, a = q / (e - 1), n = GK / Math.pow(a, 1.5), M = n * D2R * (t - tp);
      let H = Math.asinh(M / e);
      for (let k = 0; k < 20; k++) H -= (e * Math.sinh(H) - H - M) / (e * Math.cosh(H) - 1);
      return perifocalToEcl(a * (e - Math.cosh(H)), a * Math.sqrt(e * e - 1) * Math.sinh(H), i * D2R, O * D2R, w * D2R);
    }
    // AU -> map world: log-compressed distance (normal) or linear (real scale)
    function eclToWorld(v) {
      if (Space3D.real) { const k = Space3D.LIN; return [v[0] * k, -v[1] * k, v[2] * k]; }
      const r = Math.max(1e-9, Math.hypot(v[0], v[1], v[2])), s = auR(r) / r;
      return [v[0] * s, -v[1] * s, v[2] * s];
    }
    // ---- spacecraft (JPL Horizons vectors; near a planet or small body the path is stored relative to it) ----
    const CP = window.CRAFT_PATHS || null;
    const jdToDays = (y, m, d) => (Date.UTC(y, m - 1, d, 12) - Date.UTC(2000, 0, 1, 12)) / 86400000;
    const CRAFT_INFO = {
      voyager1: { name: L("보이저 1호"), en: "Voyager 1", model: "voyager", launch: [1977, 9, 5], color: 0x7FD4D8, desc: L("목성과 토성을 지나 2012년 태양권 경계(태양권계면)를 넘었습니다. 사람이 만든 물체 가운데 가장 멀리 간 탐사선입니다.") },
      voyager2: { name: L("보이저 2호"), en: "Voyager 2", model: "voyager", launch: [1977, 8, 20], color: 0x9FE8F0, desc: L("목성·토성·천왕성·해왕성을 모두 가까이 지나간 유일한 탐사선입니다. 2018년 성간 공간에 들어섰습니다.") },
      pioneer10: { name: L("파이어니어 10호"), en: "Pioneer 10", model: "pioneer", launch: [1972, 3, 3], color: 0xB8C4E0, desc: L("처음으로 소행성대를 건너 목성을 가까이 지나갔습니다. 2003년 통신이 끊겨, 이후 위치는 계산으로 추정한 경로입니다.") },
      pioneer11: { name: L("파이어니어 11호"), en: "Pioneer 11", model: "pioneer", launch: [1973, 4, 6], color: 0xC9B8E0, desc: L("목성에 이어 처음으로 토성을 가까이 지나갔습니다. 1995년 통신이 끊겨, 이후 위치는 계산으로 추정한 경로입니다.") },
      newhorizons: { name: L("뉴호라이즌스"), en: "New Horizons", model: "newhorizons", launch: [2006, 1, 19], color: 0xF0D394, desc: L("2015년 명왕성, 2019년 카이퍼대 천체 아로코스를 지나간 탐사선입니다.") },
      parker: { name: L("파커 태양 탐사선"), en: "Parker Solar Probe", model: "parker", launch: [2018, 8, 12], color: 0xF6B53C, desc: L("금성의 중력을 여러 번 빌려 태양에 점점 가까이 다가가는 탐사선입니다. 사람이 만든 물체 가운데 태양에 가장 가까이 갔습니다.") },
      juno: { name: L("주노"), en: "Juno", model: "juno", launch: [2011, 8, 5], color: 0xE8B87A, desc: L("2016년부터 목성의 극궤도를 돌며 목성의 속과 대기를 관측했습니다.") },
      clipper: { name: L("유로파 클리퍼"), en: "Europa Clipper", model: "clipper", launch: [2024, 10, 14], color: 0xB8D8F0, desc: L("얼음 위성 유로파의 바다를 조사하러 가는 탐사선입니다. 경로의 앞부분은 계획된 예측입니다.") },
      juice: { name: L("주스(JUICE)"), en: "JUICE", model: null, launch: [2023, 4, 14], color: 0xA8C8F0, desc: L("유럽우주국의 목성 얼음 위성 탐사선입니다. 가니메데 궤도에 들어갈 계획이며, 앞부분 경로는 예측입니다.") },
      lucy: { name: L("루시"), en: "Lucy", model: "lucy", launch: [2021, 10, 16], color: 0xE0C8F0, desc: L("목성 트로이 소행성들을 처음으로 찾아가는 탐사선입니다. 가는 길에 딘키네시와 도널드조핸슨을 지나갔습니다.") },
      psyche: { name: L("프시케"), en: "Psyche", model: null, launch: [2023, 10, 13], color: 0xC0C0D0, desc: L("금속으로 이루어졌을 것으로 보이는 소행성 16 프시케로 가는 탐사선입니다. 앞부분 경로는 예측입니다.") },
      bepi: { name: L("베피콜롬보"), en: "BepiColombo", model: null, launch: [2018, 10, 20], color: 0xD8B890, desc: L("유럽과 일본이 함께 보낸 수성 탐사선입니다. 지구·금성·수성 곁을 여러 번 지나며 속도를 줄였고, 2026년 11월 수성 궤도에 들어갔습니다.") },
      hera: { name: L("헤라"), en: "Hera", model: null, launch: [2024, 10, 7], color: 0xF0A890, desc: L("다트(DART) 탐사선이 충돌해 궤도를 바꾼 디모르포스를 조사하는 유럽우주국 탐사선입니다. 2026년 11월 디디모스에 도착했습니다.") },
      cassini: { name: L("카시니"), en: "Cassini", model: "cassini", launch: [1997, 10, 15], color: 0xE8D8A0, desc: L("2004년부터 13년 동안 토성을 돌며 고리와 위성을 관측했고, 2017년 9월 토성 대기로 뛰어들어 임무를 마쳤습니다.") },
      rosetta: { name: L("로제타"), en: "Rosetta", model: "rosetta", launch: [2004, 3, 2], color: 0xA0B8E0, desc: L("67P 혜성을 2년 동안 따라다니며 착륙선 필레를 내려보냈고, 2016년 혜성 표면에 내려앉으며 임무를 마쳤습니다.") },
      dawn: { name: L("던"), en: "Dawn", model: "dawn", launch: [2007, 9, 27], color: 0x9FD0C0, desc: L("소행성 베스타와 왜소행성 세레스를 차례로 돈 탐사선입니다. 2018년 연료가 다해 세레스 궤도에 남아 있습니다.") },
      osirisrex: { name: L("오시리스-렉스"), en: "OSIRIS-REx", model: "osirisrex", launch: [2016, 9, 8], color: 0xC8A880, desc: L("소행성 베누의 표본을 채취해 2023년 지구에 떨어뜨렸습니다. 이후 '오시리스-에이펙스'라는 이름으로 소행성 아포피스로 향합니다.") },
      jwst: { name: L("제임스 웹 우주망원경"), en: "James Webb Space Telescope", model: "jwst", launch: [2021, 12, 25], color: 0xF0D394, scope: 1, orbit: { kind: "l2", ph: 4.2, P: 180, xfer: 30, amp: 0.45 }, desc: L("지구에서 약 150만 km 떨어진 라그랑주점(L2) 주위를 돌며 적외선으로 우주를 관측합니다. 지도에서는 지구와의 거리를 줄여서 보여 줍니다.") },
      hubble: { name: L("허블 우주망원경"), en: "Hubble Space Telescope", model: "hubble", launch: [1990, 4, 24], color: 0xD8E4F0, scope: 1, orbit: { kind: "leo", km: 540, inc: 28.5, node: 1.2, ph: 1, P: 0.06625 }, orbitTxt: L(" · 지구 위 약 540 km · 약 95분에 한 바퀴"), desc: L("1990년 4월 24일 우주왕복선 디스커버리호에 실려 지구 위 약 540 km 궤도에 올라간 우주망원경입니다. 주거울에 결함이 발견되어 1993년 첫 수리 임무에서 보정 장치를 달았고, 2009년까지 우주비행사들이 다섯 번 찾아와 고치고 새 장비를 달았습니다. 약 95분마다 지구를 한 바퀴 돕니다.") },
      iss: { name: L("국제우주정거장"), en: "International Space Station", model: "iss", launch: [1998, 11, 20], color: 0xE8E0C8, scope: 1, orbit: { kind: "leo", km: 420, inc: 51.6, node: 3.9, ph: 3.2, P: 0.06437 }, orbitTxt: L(" · 지구 위 약 420 km · 약 92분에 한 바퀴"), desc: L("1998년 첫 모듈을 시작으로 미국·러시아·유럽·일본·캐나다가 함께 지은 우주정거장입니다. 지구 위 약 400 km를 약 92분마다 돌고, 2000년 11월부터 사람이 쉬지 않고 머물고 있습니다.") },
      chandra: { name: L("찬드라 X선 망원경"), en: "Chandra X-ray Observatory", model: "chandra", launch: [1999, 7, 23], color: 0xE8C070, scope: 1, orbit: { kind: "ellipse", peri: 16000, apo: 133000, inc: 28.5, w: 0.8, node: 0.4, P: 2.675 }, orbitTxt: L(" · 지구에서 1만 6천~13만 km를 오가는 타원 궤도 · 약 64시간에 한 바퀴"), desc: L("1999년 7월 우주왕복선 컬럼비아호가 올린 X선 우주망원경입니다. 지구 대기는 X선을 막기 때문에 우주에서만 볼 수 있는 블랙홀 주변, 초신성 잔해, 은하단의 수백만 도 가스를 관측합니다.") },
      spitzer: { name: L("스피처 우주망원경"), en: "Spitzer Space Telescope", model: "spitzer", launch: [2003, 8, 25], end: [2020, 1, 30], color: 0xE09870, scope: 1, orbit: { kind: "trail", deg: 116, yrs: 16.4 }, orbitTxt: L(" · 지구를 뒤따라 태양을 도는 궤도"), desc: L("2003년 발사된 적외선 우주망원경입니다. 지구를 뒤따라 태양을 도는 궤도에서 16년 넘게 먼지 속에 숨은 아기별, 행성이 생기는 원반, 외계 행성을 관측했고 2020년 1월 임무를 마쳤습니다.") },
      kepler: { name: L("케플러 우주망원경"), en: "Kepler Space Telescope", model: "kepler", launch: [2009, 3, 7], end: [2018, 10, 30], color: 0xB0C8E8, scope: 1, orbit: { kind: "trail", deg: 61, yrs: 9.6 }, orbitTxt: L(" · 지구를 뒤따라 태양을 도는 궤도"), desc: L("2009년 발사되어 별빛이 행성에 가려 아주 살짝 어두워지는 순간을 찾는 방법으로 외계 행성 2,600여 개를 확인했습니다. 연료가 떨어진 2018년 10월 임무를 마쳤습니다.") },
      tess: { name: L("테스(TESS)"), en: "TESS", model: "tess", launch: [2018, 4, 18], color: 0x98D8C8, scope: 1, orbit: { kind: "ellipse", peri: 108000, apo: 375000, inc: 37, w: 2.4, node: 5.1, P: 13.7 }, orbitTxt: L(" · 달과 맞물린 13.7일 주기의 길쭉한 궤도"), desc: L("2018년 발사된 외계 행성 탐색 위성입니다. 달과 2:1로 맞물려 13.7일마다 도는 길쭉한 궤도에서 하늘을 구역별로 훑으며, 가까운 밝은 별 둘레의 행성을 찾습니다.") },
      gaia: { name: L("가이아"), en: "Gaia", model: "gaia", launch: [2013, 12, 19], end: [2025, 3, 27], color: 0xC8B8F0, scope: 1, orbit: { kind: "l2", ph: 0, P: 180, xfer: 20 }, orbitTxt: L(" · L2 지점(지구에서 약 150만 km)"), desc: L("유럽우주국이 2013년 L2 지점으로 보낸 별 측량 위성입니다. 별 약 18억 개의 위치·거리·움직임을 재어 우리은하의 가장 정밀한 3D 지도를 만들었고, 2025년 관측을 마쳤습니다.") },
      euclid: { name: L("유클리드"), en: "Euclid", model: "euclid", launch: [2023, 7, 1], color: 0xF0C8D8, scope: 1, orbit: { kind: "l2", ph: 1.0, P: 180, xfer: 27, amp: 0.28 }, orbitTxt: L(" · L2 지점(지구에서 약 150만 km)"), desc: L("유럽우주국이 2023년 7월 L2 지점으로 보낸 우주망원경입니다. 하늘의 3분의 1에 있는 은하 수십억 개를 찍어, 암흑물질과 암흑에너지가 우주의 모습을 어떻게 빚었는지 지도로 그립니다.") },
      danuri: { name: L("다누리"), en: "Danuri (KPLO)", model: null, launch: [2022, 8, 5], color: 0xF0B0C8, desc: L("한국 최초의 달 탐사선입니다. 2022년 12월 달 궤도에 들어가 달 표면을 관측하고 있습니다. 지도에서는 달과의 거리를 줄여서 보여 줍니다.") }
    };
    // probes from the story that have no recorded path: flown along their computed path, shown and clickable like the others
    for (const p of VOY_SYNTH) CRAFT_INFO[p.key] = { name: p.name, en: p.en || p.key, model: p.key, launch: p.launch, color: 0xD9B26A, desc: p.desc || "", synth: p, end: p.end };
    const craft = {};
    if (CP && Space3D.ok) {
      const dec = (b64) => { const bin = atob(b64), buf = new ArrayBuffer(bin.length), u8 = new Uint8Array(buf); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); return new Float32Array(buf); };
      for (const id in CRAFT_INFO) {
        const p = CP.craft[id], inf = CRAFT_INFO[id];
        craft[id] = { id, info: inf, d: p ? dec(p.d) : null, n: p ? p.n : 0, t0: jdToDays(...inf.launch) - JREF,
          dest: { id: "craft:" + id, craft: id, name: inf.name, zi: 0, p1: "#" + inf.color.toString(16).padStart(6, "0") } };
        const c = craft[id];
        c.tEnd = c.d ? c.d[(c.n - 1) * 5] : 1e9;
        if (id === "danuri") { c.tIns = jdToDays(2022, 12, 27) - JREF; c.tEnd = 1e9; }
        if (inf.orbit) { c.tIns = c.t0 + 1; c.tEnd = 1e9; c.tOff = inf.end ? jdToDays(...inf.end) - JREF : 1e9; }
        if (inf.synth) { c.tEnd = inf.end ? jdToDays(...inf.end) - JREF : 1e9; c.tOff = c.tEnd; }
      }
    }
    if (Space3D.ok) Object.assign(Space3D.craftScale, { iss: 0.00037, hubble: 0.00036 });
    const craftBodyId = (b) => CP.bodies[b];
    const localMap = (bodyId, rel, real) => {
      // near a body: keep direction, compress distance in units of the body's radius so the path stays outside the drawn globe
      const km = Math.hypot(rel[0], rel[1], rel[2]) * 149597870.7, R = Space3D.R_KM[bodyId] || 100;
      const f = 1.15 + 2.2 * Math.log10(Math.max(1, km / R)), s = Space3D.r3(bodyId) * f / Math.max(1e-12, Math.hypot(rel[0], rel[1], rel[2]));
      return [rel[0] * s, -rel[1] * s, rel[2] * s];
    };
    // near-body zones used when the paths were built (AU); inside them the map is inflated around the body
    const CRAFT_INFL = { mercury: 0.012, venus: 0.02, earth: 0.03, mars: 0.02, jupiter: 0.4, saturn: 0.45, uranus: 0.12, neptune: 0.15 };
    const smoothStep = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
    // heliocentric ecliptic position of sample k (body-relative samples use the body's position at that sample's own time)
    function craftSampleEcl(c, k) {
      const o = k * 5, b = c.d[o + 1], v = [c.d[o + 2], c.d[o + 3], c.d[o + 4]];
      if (b < 0) return v;
      const E0 = elemOf(craftBodyId(b)); if (!E0) return v;
      const p = eclPos(E0, c.d[o]); return [p[0] + v[0], p[1] + v[1], p[2] + v[2]];
    }
    // map a heliocentric position to the map: plain heliocentric far away, body-relative close in, blended smoothly in between
    function craftMapEcl(P, t, bodyNow, hint) {
      const H = eclToWorld(P);
      if (Space3D.real) return H;
      let best = null;
      const cand = hint ? [hint] : CP.bodies;
      for (const bid of cand) {
        const E0 = elemOf(bid); if (!E0) continue;
        const lim = CRAFT_INFL[bid] || 0.003, q = eclPos(E0, t), rel = [P[0] - q[0], P[1] - q[1], P[2] - q[2]], d = Math.hypot(rel[0], rel[1], rel[2]);
        if (d < lim && (!best || d / lim < best.k)) best = { bid, rel, k: d / lim, q };
      }
      if (!best) return H;
      // keep the true (scaled) path and only push it gently outward so it clears the enlarged globe;
      // the push fades to nothing at the edge of the zone, so there is no seam and no spike
      const bw = eclToWorld(best.q), O = [H[0] - bw[0], H[1] - bw[1], (H[2] || 0) - (bw[2] || 0)];
      const m = Math.hypot(O[0], O[1], O[2]), a = Space3D.r3(best.bid) * 1.25 * (1 - smoothStep(0.35, 1, best.k));
      if (a <= 0 || m < 1e-12) return H;
      const g = Math.sqrt(m * m + a * a) / m, base = bodyNow && DEST_MAP[best.bid] ? worldPos(DEST_MAP[best.bid]) : bw;
      return [base[0] + O[0] * g, base[1] + O[1] * g, (base[2] || 0) + O[2] * g];
    }
    // heliocentric position at time t: inside one body's run interpolate the relative vector (smooth flybys), otherwise the absolute one
    function craftEclAt(c, lo, hi, t) {
      const t0 = c.d[lo * 5], t1 = c.d[hi * 5], f = t1 > t0 ? Math.max(0, Math.min(1, (t - t0) / (t1 - t0))) : 0;
      const b0 = c.d[lo * 5 + 1], b1 = c.d[hi * 5 + 1];
      if (b0 >= 0 && b0 === b1) {
        const E0 = elemOf(craftBodyId(b0));
        if (E0) {
          const q = eclPos(E0, t), v = [0, 1, 2].map(j => c.d[lo * 5 + 2 + j] * (1 - f) + c.d[hi * 5 + 2 + j] * f);
          return { P: [q[0] + v[0], q[1] + v[1], q[2] + v[2]], hint: craftBodyId(b0) };
        }
      }
      const a = craftSampleEcl(c, lo), b = craftSampleEcl(c, hi);
      return { P: [0, 1, 2].map(j => a[j] + (b[j] - a[j]) * f), hint: null };
    }
    // distance from Earth's centre on the map (km -> world units): the true ratio up to 1.5 Earth radii, so low orbits skim the surface
    // as they really do; beyond that squeezed (logarithmically) so the Moon lands exactly on its drawn orbit (2.5 radii)
    const EARTH_KM = 6371, EARTH_LOGK = (2.5 - 1.5) / Math.log(60.27 / 1.5);
    const earthRad = (km) => { const R = Space3D.r3("earth"), x = km / EARTH_KM; return R * (Space3D.real || x <= 1.5 ? x : 1.5 + EARTH_LOGK * Math.log(x / 1.5)); };
    // Earth-equator direction -> map world (equator tilted 23.44 deg to the ecliptic; the map flips the ecliptic y)
    const OBL = 23.44 * Math.PI / 180;
    const eqToWorld = (q) => [q[0], -(q[1] * Math.cos(OBL) + q[2] * Math.sin(OBL)), -q[1] * Math.sin(OBL) + q[2] * Math.cos(OBL)];
    // the station's attitude in low orbit: up = away from Earth, forward = along its path
    function craftAttitude(id) {
      const o = craft[id].info.orbit, inc = o.inc * Math.PI / 180, N = o.node || 0, u = (sim.orb[id] || 0) + (o.ph || 0);
      const q = [Math.cos(u) * Math.cos(N) - Math.sin(u) * Math.cos(inc) * Math.sin(N), Math.cos(u) * Math.sin(N) + Math.sin(u) * Math.cos(inc) * Math.cos(N), Math.sin(u) * Math.sin(inc)];
      const dq = [-Math.sin(u) * Math.cos(N) - Math.cos(u) * Math.cos(inc) * Math.sin(N), -Math.sin(u) * Math.sin(N) + Math.cos(u) * Math.cos(inc) * Math.cos(N), Math.cos(u) * Math.sin(inc)];
      return { up: eqToWorld(q), fwd: eqToWorld(dq) };
    }
    // probes that are circling the body they reached: when their path data runs out they stay with it instead of vanishing
    const CRAFT_STAYS = { hera: "didymos", bepi: "mercury" };
    function craftWorld(id, t) {
      const c = craft[id]; if (!c) return null;
      if (c.info.synth) { const q = voyProbeEcl(c.info.synth, t + JREF); return q ? craftMapEcl(q, t, true, null) : null; }
      if (c.info.orbit) {
        if (t < c.tIns) return null;
        const o = c.info.orbit;
        if (o.kind === "trail") {
          // drifting behind Earth on its own solar orbit: the gap grows a little every year (still drifting after the mission ended)
          const yrs = (t - c.t0) / 365.25, th = -(o.deg / o.yrs) * yrs * Math.PI / 180;
          const E = eclPos(elemOf("earth"), t), P = [E[0] * Math.cos(th) - E[1] * Math.sin(th), E[0] * Math.sin(th) + E[1] * Math.cos(th), E[2]];
          return craftMapEcl(P, t, true, null);
        }
        if (o.kind === "l2") {
          if (t > c.tOff) {
            // retired (Gaia, March 2025): pushed off L2 onto its own path round the Sun, it slowly falls behind Earth.
            // The drift rate is a rough picture, not a published orbit.
            const yrs = (t - c.tOff) / 365.25, th = -(o.retireDeg || 4) * yrs * Math.PI / 180;
            const E0 = eclPos(elemOf("earth"), t), k = 1.01, E = [E0[0] * k, E0[1] * k, E0[2]];
            return craftMapEcl([E[0] * Math.cos(th) - E[1] * Math.sin(th), E[0] * Math.sin(th) + E[1] * Math.cos(th), E[2]], t, true, null);
          }
          // the Sun-Earth L2 point straight out from Earth (about 1.5 million km), with a slow halo loop around it;
          // in the first weeks after launch the telescope climbs out to it
          const e = worldPos(DEST_MAP.earth), n = V.norm(e), R = Space3D.r3("earth");
          const f = o.xfer && t < c.t0 + o.xfer ? Math.sqrt(Math.max(0, (t - c.t0) / o.xfer)) : 1;
          const r = earthRad((1.2 + 234.3 * f) * EARTH_KM), a = (sim.orb[id] || 0) + o.ph;
          const side = V.norm([-n[1], n[0], 0]), hk = R * f * (Space3D.real ? 120 : 1);
          const amp = o.amp || 0.35;
          return V.add(V.add(e, V.mul(n, r)), V.add(V.mul(side, Math.cos(a) * amp * hk), [0, 0, Math.sin(a) * amp * 0.6 * hk]));
        }
        // around Earth: low circular orbits and long ellipses, tilted to Earth's equator; true distances close in, squeezed beyond
        const e = worldPos(DEST_MAP.earth), inc = (o.inc || 0) * Math.PI / 180, N = o.node || 0, ph = (sim.orb[id] || 0) + (o.ph || 0);
        let u, km;
        if (o.kind === "leo") { u = ph; km = EARTH_KM + o.km; }
        else {
          const ra = EARTH_KM + o.apo, rp = EARTH_KM + o.peri, a0 = (ra + rp) / 2, ec = (ra - rp) / (ra + rp);
          let E2 = ph; for (let k = 0; k < 8; k++) E2 = E2 - (E2 - ec * Math.sin(E2) - ph) / (1 - ec * Math.cos(E2));
          const x = a0 * (Math.cos(E2) - ec), y = a0 * Math.sqrt(1 - ec * ec) * Math.sin(E2);
          u = Math.atan2(y, x) + (o.w || 0); km = Math.hypot(x, y);
        }
        const q = [Math.cos(u) * Math.cos(N) - Math.sin(u) * Math.cos(inc) * Math.sin(N), Math.cos(u) * Math.sin(N) + Math.sin(u) * Math.cos(inc) * Math.cos(N), Math.sin(u) * Math.sin(inc)];
        return V.add(e, V.mul(eqToWorld(q), earthRad(km)));
      }
      if (id === "danuri") {
        if (t < c.tIns) return null;
        const m = worldPos(DEST_MAP.moon), r = Space3D.r3("moon") * (Space3D.real ? 1.08 : 1.6), a = sim.vis * 2.2;
        return [m[0] + Math.cos(a) * r, m[1], (m[2] || 0) + Math.sin(a) * r];
      }
      if (c.d && t > c.tEnd && CRAFT_STAYS[id]) { const B = CRAFT_STAYS[id], m = worldPos(DEST_MAP[B]), r = Space3D.r3(B) * 1.35, a = sim.vis * 2.2; return [m[0] + Math.cos(a) * r, m[1], (m[2] || 0) + Math.sin(a) * r]; }
      if (!c.d || t < c.d[0] || t > c.tEnd) return null;
      let lo = 0, hi = c.n - 1;
      while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (c.d[mid * 5] <= t) lo = mid; else hi = mid; }
      const r = craftEclAt(c, lo, hi, t);
      return craftMapEcl(r.P, t, true, r.hint);
    }
    function craftTrail(c) {
      // dense, evenly mapped points: each leg is split by how far it moves on screen, so long legs follow the compressed curve
      const pts = [], ts = [];
      for (let k = 0; k < c.n; k++) {
        const t = c.d[k * 5];
        if (k > 0) {
          const tp = c.d[(k - 1) * 5], a = eclToWorld(craftSampleEcl(c, k - 1)), b = eclToWorld(craftSampleEcl(c, k));
          const near = c.d[k * 5 + 1] >= 0 || c.d[(k - 1) * 5 + 1] >= 0;
          const steps = Math.min(40, Math.max(near ? 8 : 3, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], (b[2] || 0) - (a[2] || 0)) / 0.01)));
          for (let s = 1; s < steps; s++) {
            const tt = tp + (t - tp) * s / steps, r = craftEclAt(c, k - 1, k, tt);
            pts.push(craftMapEcl(r.P, tt, false, r.hint)); ts.push(tt);
          }
        }
        const r = craftEclAt(c, k, k, t);
        pts.push(craftMapEcl(r.P, t, false, r.hint)); ts.push(t);
      }
      return { pts, ts };
    }
    // the computed path of a probe without path data, with the bodies where they really were on each day
    function synthTrail(c) {
      const p = c.info.synth, P = voyPathOf(p), pts = [], ts = [];
      const last = P[P.length - 1], tail = p.end ? 0 : Math.min(3 * 365, 365.25 * Math.pow(last.r, 1.5));
      const t0 = P[0].t, t1 = p.end ? Math.min(last.t, daysOf(p.end)) : last.t + tail;
      const marks = P.map(q => q.t).concat([t1]).filter((x, i, a) => x >= t0 && x <= t1 && a.indexOf(x) === i).sort((x, y) => x - y);
      for (let i = 1; i < marks.length; i++) {
        const a = marks[i - 1], b = marks[i], n = Math.max(12, Math.min(90, Math.ceil((b - a) / 4)));
        for (let k = i === 1 ? 0 : 1; k <= n; k++) {
          const tt = a + (b - a) * k / n, q = voyProbeEcl(p, tt); if (!q) continue;
          pts.push(craftMapEcl(q, tt - JREF, false, null)); ts.push(tt - JREF);
        }
      }
      return { pts, ts };
    }
    function syncCraft3D(hiId, allTrails, hide) {
      const t = sim.days - JREF, out = [];
      for (const id in craft) {
        const c = craft[id], vis = !hide && voyCraftShown(id), pos = vis ? craftWorld(id, t) : null, show = !!pos;
        Space3D.mapCraft(id, c.info.model, pos || [0, 0, 0], show, c.info.color, pos && id === "iss" ? craftAttitude(id) : null, hiId === id);
        if ((c.d || c.info.synth) && !c.info.orbit) {
          // a probe's path is drawn only while it is selected (tap it on the map, or open it from the catalog);
          // in the history act only the part already flown, not where it is going
          const story = !!mapState.probeSync, launched = t >= c.t0, hi = hiId === id;
          Space3D.mapTrail(id + (Space3D.real ? ":real" : ""), () => c.info.synth ? synthTrail(c) : craftTrail(c), { show: vis && launched && hi, hi, now: t, color: c.info.color, cut: story });
          Space3D.mapTrail(id + (Space3D.real ? "" : ":real"), () => ({ pts: [], ts: [] }), { show: false });
        }
        if (pos) out.push({ c, pos });
      }
      return out;
    }
    function orbitPoints(E0) {
      const pts = [];
      if (E0.el) {
        const [a, e, i, O, w] = E0.el, N = e > 0.6 ? 360 : 200;
        for (let k = 0; k < N; k++) {
          const E = k / N * Math.PI * 2;
          pts.push(eclToWorld(perifocalToEcl(a * (Math.cos(E) - e), a * Math.sqrt(1 - e * e) * Math.sin(E), i * D2R, O * D2R, w * D2R)));
        }
      } else {
        const [q, e, i, O, w] = E0.hyp, a = q / (e - 1);
        for (let k = -120; k <= 120; k++) { const H = k / 30; pts.push(eclToWorld(perifocalToEcl(a * (e - Math.cosh(H)), a * Math.sqrt(e * e - 1) * Math.sinh(H), i * D2R, O * D2R, w * D2R))); }
      }
      return pts;
    }
    function moonOrbit(d) {
      const pid = MOON_OF[d.id];
      const sibs = Object.keys(MOON_OF).filter(k => MOON_OF[k] === pid && DEST_MAP[k]);
      const i = sibs.indexOf(d.id), pr = Space3D.ok ? Space3D.r3(pid) : 0.012;
      if (Space3D.ok && Space3D.real) return { i, n: sibs.length, rr: (MOON_KM[d.id] || 400000) / 149597870.7 * Space3D.LIN };
      return { i, n: sibs.length, rr: Space3D.ok ? pr * (pid === "saturn" ? 2.9 : 2.5) + pr * 0.95 * i : 0.035 + (i % 2) * 0.012 };
    }
    const ringPts = (n, f) => { const a = []; for (let k = 0; k < n; k++) a.push(f(k / n * Math.PI * 2)); return a; };
    // one 3D solar-system scene shared by the space map and the lobby close-up
    // the player's 3D ship circling a body (lobby and map)
    function orbitShip3D(d, now, k, sz) {
      const p = worldPos(d), r = Space3D.r3(d.id), R = r * (d.id === "saturn" ? 2.6 : 1.55), a = now * 0.00032 * (k || 1), inc = 0.38;
      const pos = [p[0] + Math.cos(a) * R, p[1] + Math.sin(a) * R * Math.cos(inc), (p[2] || 0) + Math.sin(a) * R * Math.sin(inc)];
      const dir = [-Math.sin(a), Math.cos(a) * Math.cos(inc), Math.cos(a) * Math.sin(inc)];
      const sk = getSkin();
      return { pos, dir, size: r * (sz || 0.75), thrust: 0.35, tier: save.fleet.tier, mods: save.fleet.mods[save.fleet.tier], flame: sk.flame, roll: 0.25 };
    }
    function draw3DScene(now, hiD, camState, w, h, forceShow) {
      const home = camState === lobbyCam;
      Space3D.mapBuild({ belt: [auR(2.1), auR(3.3)], kuiper: [auR(30), auR(55)], beltB64: ORB && ORB.belt, beltN: ORB && ORB.beltN, logA: Math.log10(0.22), logB: Math.log10(130 / 0.22) });
      syncOrbits3D(hiD, camState, home);
      Space3D.mapSkyTexture();
      const meshed = new Set();
      for (const d of DESTS) {
        if (d.zi > 6) continue;
        const o = Space3D.mapBody(d, worldPos(d), (home ? d === hiD || d.id === "sun" : isVisited(d) || d.id === "moon" || (forceShow && forceShow.has(d.id))) && Space3D.isSphere(d));
        if (o && o.grp.visible) meshed.add(d.id);
      }
      // home: only the craft that live around this body (the ISS and Hubble around Earth) keep going round it, no trails
      const crafts = CP ? syncCraft3D(hiD && hiD.craft, camState === mapState && D0 / camState.zoom > 0.12, home) : [];
      if (Space3D.mapBeltShow) Space3D.mapBeltShow(!home && save.visited.includes("belt"));
      const cam = camState.look ? Space3D.mapCameraLook(camState.pos, camState.look, camState.up, camState.fov || 42, w, h) : Space3D.mapCamera(camState, w, h, D0);
      Space3D.mapShip(!home && (save.voy.act >= 3 || camState === travelCam) ? (camState.ship || null) : null);   // no ship of our own until act 3
      Space3D.mapRender(now, sim.days - JREF);
      return { cam, meshed, crafts };
    }
    function syncOrbits3D(hiD, camState, home) {
      const fol = camState.follow || (camState === mapState ? null : hiD), trk = !!camState.trackMode || !!home;   // riding along in low orbit: no Sun-centred orbit lines across the sky
      for (const d of DESTS) {
        if (d.zi > 6) continue;
        const hi = hiD === d;
        const E0 = elemOf(d.id), mode = Space3D.real ? ":real" : "";
        if (E0) {
          const isPlanet = !!PLANET_EL[d.id], comet = d.render === "comet" || d.id === "halley" || d.id === "67p" || d.id === "hartley2" || d.id === "oumuamua";
          Space3D.mapOrbit(d.id + mode, () => orbitPoints(E0), { show: !trk && (isVisited(d) || d.id === "moon"), hi, open: !!E0.hyp,
            color: isPlanet ? d.p1 : comet ? 0x7FD4D8 : 0xC8B8A0, base: isPlanet ? 0.34 : 0.24 });
          Space3D.mapOrbit(d.id + (mode ? "" : ":real"), () => [], { show: false });
        } else if (PLANET_EL[d.id]) {
          const r = auR(PLANET_EL[d.id][2]);
          Space3D.mapOrbit(d.id, () => ringPts(192, a => [Math.cos(a) * r, Math.sin(a) * r, 0]), { show: !trk && isVisited(d), hi, color: d.p1, base: 0.34 });
        } else if (MOON_OF[d.id]) {
          const par = DEST_MAP[MOON_OF[d.id]];
          const near = fol && (fol === par || MOON_OF[fol.id] === par.id);
          Space3D.mapOrbit(d.id, () => ringPts(128, a => [Math.cos(a), Math.sin(a), 0]),
            { show: !home && (isVisited(d) || d.id === "moon") && isVisited(par), center: worldPos(par), scale: moonOrbit(d).rr, hi, color: 0xC9D6F2, base: near ? 0.32 : 0.16 });
        } else if (SMALL_AU[d.id] && d.id !== "belt" && d.id !== "flyby") {
          const a0 = SMALL_AU[d.id], r = auR(a0), inc = (INCL[d.id] || 0) * Math.PI / 180, node = (hashStr(d.id + "n") % 360) * Math.PI / 180;
          Space3D.mapOrbit(d.id, () => ringPts(160, a => [Math.cos(a) * r, -Math.sin(a) * r, Math.sin(inc) * Math.sin(a - node) * r * 0.8]),
            { show: !trk && isVisited(d), hi, color: d.render === "comet" ? 0x7FD4D8 : 0xB6A898, base: 0.22 });
        }
      }
    }
    // world position [x, y, height]; the map plane is x/y, height points "up" out of it
    function worldPos(d) {
      if (d.craft) return craftWorld(d.craft, sim.days - JREF) || d.lastPos || [0, 0, 0];
      if (mapPosCache[d.id]) return mapPosCache[d.id];
      let p;
      const sc = scaleOfDest(d);
      const sky3 = (r, raDeg, decDeg) => { const a = (raDeg || 0) * Math.PI / 180, b = (decDeg || 0) * Math.PI / 180; return [Math.cos(a) * Math.cos(b) * r, -Math.sin(a) * Math.cos(b) * r, Math.sin(b) * r]; };
      if (sc === "solar" && elemOf(d.id)) {
        p = eclToWorld(eclPos(elemOf(d.id), sim.days - JREF));
      } else if (sc === "solar") {
        if (PLANET_EL[d.id]) {
          const [L, n, a] = PLANET_EL[d.id]; const ang = (L + n * sim.days) * Math.PI / 180;
          p = [Math.cos(ang) * auR(a), -Math.sin(ang) * auR(a), 0];
        } else if (d.id === "moon" && Space3D.ok) {
          // our Moon sits where it really is in the sky for the map date (direction true, distance on the drawn orbit)
          const par = worldPos(DEST_MAP.earth), rr = moonOrbit(d).rr, m = moonDir();
          return [par[0] + Math.cos(m.lat) * Math.cos(m.lon) * rr, par[1] - Math.cos(m.lat) * Math.sin(m.lon) * rr, (par[2] || 0) + Math.sin(m.lat) * rr];
        } else if (MOON_OF[d.id]) {
          const pid = MOON_OF[d.id], par = worldPos(DEST_MAP[pid]);
          const { i, n: nSib, rr } = moonOrbit(d);
          const ang = (i / nSib) * Math.PI * 2 + 0.6 + sim.vis * 0.5 / (1 + i * 0.6);
          return [par[0] + Math.cos(ang) * rr, par[1] + Math.sin(ang) * rr, par[2]];
        } else if (d.id === "trojans") {
          const [L, n] = PLANET_EL.jupiter; const ang = (L + n * sim.days + 60) * Math.PI / 180;
          p = [Math.cos(ang) * auR(5.2), -Math.sin(ang) * auR(5.2), 0];
        } else {
          const a = SMALL_AU[d.id] || 3, r = auR(a);
          const ang = ((hashStr(d.id) % 360) + 0.9856 * Math.pow(a, -1.5) * (sim.days - daysJ2000) * (d.id === "halley" ? -1 : 1)) * Math.PI / 180;
          const inc = (INCL[d.id] || 0) * Math.PI / 180, node = ((hashStr(d.id + "n") % 360) * Math.PI / 180);
          p = [Math.cos(ang) * r, -Math.sin(ang) * r, Math.sin(inc) * Math.sin(ang - node) * r * 0.8];
        }
      } else if (sc === "stars") {
        p = sky3(Math.log10(1 + d.num) / Math.log10(1 + 700), d.ra, d.dec);
      } else if (sc === "sky") {
        p = [-(((d.ra + 180) % 360) - 180) / 180 * 1.6, -d.dec / 90 * 0.8, 0];
      } else if (sc === "galaxy") {
        const l = (d.l || 0) * Math.PI / 180, k = (d.num || 1000) / 50000;
        p = [-Math.sin(l) * k, 0.53 - Math.cos(l) * k, ((hashStr(d.id) % 9) - 4) * 0.004];
      } else {
        p = sky3(d.id === "cmb" ? 1 : Math.log10(Math.max(1, d.num / 5e4)) / Math.log10(5e10 / 5e4), d.ra, d.dec);
      }
      if (sc !== "solar") mapPosCache[d.id] = p;
      return p;
    }
    const PITCH_DEF = { solar: 0.78, stars: 0.8, sky: 0, galaxy: 0.9, deep: 0.8 };
    const PITCH_MAX = 1.25;
    const mapState = { scale: "solar", zoom: 1, target: [0, 0], targetH: 0, yaw: 0, pitch: PITCH_DEF.solar, sel: null, nodes: [], ptrs: new Map(), gest: null, anim: null, follow: null };
    const mapCanvas = $("map-canvas"), mapGL = $("map-gl");
    const D0 = 2.6;
    const use3D = () => mapState.scale === "solar" && Space3D.ok && !Space3D.mapFailed && Space3D.mapReady(mapGL);
    // one continuous map: solar system → neighbour stars → Milky Way → deep space. Each view sits as a dot at `at` in the next, wider one.
    // zooming out below `out` hands over to the wider view at zoom `enter`; zooming in there past `back` around that dot returns.
    const CHAIN = ["solar", "stars", "galaxy", "deep"], LINK = { solar: { out: 0.17, at: [0, 0] }, stars: { out: 0.32, at: [0, 0.53] }, galaxy: { out: 0.32, at: [0, 0] } };
    const LINK_ENTER = 9, LINK_BACK = 11, LOCK_MIN = 0.34;
    const scaleLocked = (key) => key !== "solar" && key !== "sky" && !solarDone();
    LINK.stars.home = LINK.solar.at; LINK.galaxy.home = LINK.stars.at; LINK.deep = { home: LINK.galaxy.at };
    const chainOn = () => use3Dcam();
    const zMin = () => !chainOn() ? ZMIN : mapState.scale === "deep" ? 0.35 : mapState.scale === "solar" && scaleLocked("stars") ? LOCK_MIN : LINK[mapState.scale].out * 0.9;
    // the dot of the narrower view is near the middle of the screen
    // (and nearer than any place found so far: zooming in on a star must stay with that star)
    const nearHome = () => {
      const H = LINK[mapState.scale] && LINK[mapState.scale].home; if (!H || mapState.sel) return null;
      const T = mapState.target, dh = Math.hypot(T[0] - H[0], T[1] - H[1]); if (dh >= D0 / mapState.zoom * 0.45) return null;
      for (const d of DESTS) if (scaleOfDest(d) === mapState.scale && isDetected(d)) { const p = worldPos(d); if (Math.hypot(T[0] - p[0], T[1] - p[1]) < dh) return null; }
      return H;
    };
    // while zooming, drift gently towards the point the next view opens from
    function zoomDrift(z0, z1) {
      if (!chainOn() || mapState.follow) return;
      const i = CHAIN.indexOf(mapState.scale), T = mapState.target;
      let P = null, k = 0;
      if (z1 < z0 && z1 < 1 && i < 3) { P = LINK[mapState.scale].at; if (mapState.scale !== "solar") P = [0, 0]; k = 1 - Math.pow(z1 / z0, 2); }
      else if (z1 > z0 && z1 > 2.5 && i > 0 && (P = nearHome())) k = 1 - Math.pow(z0 / z1, 1.6);
      if (P) { mapState.target = [T[0] + (P[0] - T[0]) * k, T[1] + (P[1] - T[1]) * k]; mapState.targetH = (mapState.targetH || 0) * (1 - k); }
    }
    // the last picture of the old view stays on top for a moment, shrinking (or growing) with the zoom around the shared dot, and melts away
    const linkCv = document.createElement("canvas"); let linkFx = null, linkTab = null;
    function linkSnap(w, h, x, y, z, dir) {
      const r = mapCanvas.width / w; linkCv.width = mapCanvas.width; linkCv.height = mapCanvas.height; const c = linkCv.getContext("2d");
      c.fillStyle = "#03060f"; c.fillRect(0, 0, linkCv.width, linkCv.height);
      if (!mapGL.hidden) c.drawImage(mapGL, 0, 0, linkCv.width, linkCv.height); c.drawImage(mapCanvas, 0, 0);
      c.globalCompositeOperation = "destination-in"; const g = c.createRadialGradient(x * r, y * r, Math.min(w, h) * r * 0.3, x * r, y * r, Math.max(w, h) * r * 0.62); g.addColorStop(0, "#000"); g.addColorStop(1, "rgba(0,0,0,0)");
      if (dir) { c.fillStyle = g; c.fillRect(0, 0, linkCv.width, linkCv.height); } c.globalCompositeOperation = "source-over";
      linkFx = { t0: performance.now(), x, y, z, dir };
    }
    function linkDraw(ctx, w, h, now, proj) {
      const f = linkFx; if (!f) return;
      const k = (now - f.t0) / (f.dir ? 620 : 260); if (k >= 1) { linkFx = null; return; }
      const s = f.dir ? mapState.zoom / f.z : 1, H = f.dir > 0 ? LINK[mapState.scale].home : f.dir < 0 ? [0, 0] : null, p = H && proj([H[0], H[1], 0]), x = p && p[2] ? p[0] : f.x, y = p && p[2] ? p[1] : f.y;
      ctx.save(); ctx.globalAlpha = 1 - k * k * (3 - 2 * k); ctx.translate(x, y); ctx.scale(s, s); ctx.drawImage(linkCv, -f.x, -f.y, w, h); ctx.restore();
    }
    // called after a frame is drawn: is it time to pass into the neighbouring view?
    function linkCheck(w, h, proj, now) {
      if (!chainOn() || linkFx && linkFx.dir) return;
      const i = CHAIN.indexOf(mapState.scale), z = mapState.zoom; let to = null, dir = 0, home = null;
      if (i < 3 && z <= LINK[mapState.scale].out * 1.02 && !scaleLocked(CHAIN[i + 1])) { to = CHAIN[i + 1]; dir = 1; home = LINK[mapState.scale].at; }
      else if (i > 0 && z >= LINK_BACK && nearHome()) { to = CHAIN[i - 1]; dir = -1; home = to === "galaxy" ? [0, 0.53] : [0, 0]; }   // coming back in, the Milky Way is centred on our own Sun
      if (!to) { if (i < 3 && z < LINK[mapState.scale].out * 4 && !scaleLocked(CHAIN[i + 1])) Space3D.deepWarm(CHAIN[i + 1]); return; }
      const c = proj(dir > 0 ? [0, 0, 0] : [LINK[mapState.scale].home[0], LINK[mapState.scale].home[1], 0]);
      const nz = dir > 0 ? LINK_ENTER : LINK[to].out * 1.18;
      linkSnap(w, h, c[2] ? c[0] : w / 2, c[2] ? c[1] : h / 2, nz, dir);
      Object.assign(mapState, { scale: to, sel: null, anim: null, follow: null, trackOut: null, target: home.slice(), targetH: 0, zoom: nz });
      if (mapState.gest) mapState.gest.moved = true;
      else animMap({ zoom: dir > 0 ? nz / 1.7 : nz * 1.7 }, 700);   // nobody is pinching: glide on by itself
      if (to === "solar" && !Space3D.has("sun")) Space3D.preload(["sun", "mercury", "venus", "earth", "moon", "mars", "jupiter", "saturn", "uranus", "neptune", "milkyway"]);
      const rb = $("map-real"); if (rb) rb.hidden = to !== "solar";
      $("map-ground").hidden = true; renderScaleTabs(); showMapInfo(null); sync3dButton();
    }
    // still locked: beyond the last planets there is only mist
    function drawLockMist(ctx, w, h, proj) {
      if (mapState.scale !== "solar" || !scaleLocked("stars") || !use3D()) return;
      const a = Math.min(1, Math.max(0, (0.72 - mapState.zoom) / 0.34)); if (a <= 0) return;
      const c = proj([0, 0, 0]), x = c[2] ? c[0] : w / 2, y = c[2] ? c[1] : h / 2, R = Math.hypot(w, h), g = ctx.createRadialGradient(x, y, Math.min(w, h) * 0.4, x, y, R * 0.62);
      g.addColorStop(0, "rgba(44,58,96,0)"); g.addColorStop(0.45, `rgba(44,58,96,${0.72 * a})`); g.addColorStop(1, `rgba(30,42,78,${0.96 * a})`);
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      if (a > 0.6) { ctx.globalAlpha = (a - 0.6) / 0.4; ctx.fillStyle = "#F2EAD6"; ctx.font = "600 13px Pretendard Variable, sans-serif"; ctx.textAlign = "center"; ctx.fillText(L("태양계 탐사를 마치면 열려요"), w / 2, h * 0.3); ctx.textAlign = "start"; ctx.globalAlpha = 1; }
    }
    const zMax = () => use3D() ? D0 / (mapState.follow ? Space3D.r3(mapState.follow.id) * 2.1 : 0.006) : 14;
    const flyZoom = (d) => D0 / (Space3D.r3(d.id) * (d.craft ? 3.2 : d.id === "saturn" ? 9 : 6.5 * Math.max(1, Space3D.extent ? Space3D.extent(d.id) : 1)));
    function flyTo(d, close = true) {
      const p = worldPos(d), ob = d.craft && craft[d.craft] && craft[d.craft].info.orbit;
      mapState.trackOut = null;
      if (close && ob && ob.kind === "leo" && !Space3D.real) {
        // low Earth orbit: ride along just behind the spacecraft with Earth's surface below, at the real pace (time slowed to 1 minute a second)
        Object.assign(mapState, { trkFrom: orbitView(mapState), trkT0: performance.now(), trkRel: null, trkDir: null, follow: d, trackOut: d, anim: null, zoom: flyZoom(d) / 2.2 });
        if (Math.abs(SIM_SPEEDS[sim.idx][0]) > 1 / 1440) { setSpeed(SIM_SPEEDS.findIndex(s => s[0] === 1 / 1440)); toast(L("실제 속도를 볼 수 있게 시간을 1초에 1분으로 바꿨어요")); }
        return;
      }
      mapState.follow = d;
      animMap({ target: [p[0], p[1]], targetH: p[2] || 0, zoom: close ? flyZoom(d) : Math.min(mapState.zoom, D0 / (Space3D.r3(d.id) * 40)), pitch: Math.max(0.9, Math.min(1.25, mapState.pitch)) }, 1500);
    }
    // camera riding along with a low-orbit spacecraft: a little behind and above it, looking along its path, Earth's horizon across the view
    function trackPose(now) {
      const f = mapState.follow, cp = worldPos(f), e = worldPos(DEST_MAP.earth), rel = V.sub(cp, e), u = V.norm(rel);
      if (mapState.trkRel) {
        const dv = V.sub(rel, mapState.trkRel);
        if (V.len(dv) > 1e-10) { const tt = V.norm(V.sub(dv, V.mul(u, dv[0] * u[0] + dv[1] * u[1] + dv[2] * u[2]))); mapState.trkDir = mapState.trkDir ? V.norm(V.lerp(mapState.trkDir, tt, 0.25)) : tt; }
      }
      mapState.trkRel = rel;
      let tg = mapState.trkDir || V.norm([-u[1], u[0], 0]);
      tg = V.norm(V.sub(tg, V.mul(u, tg[0] * u[0] + tg[1] * u[1] + tg[2] * u[2])));
      const dist = D0 / mapState.zoom;
      let pose = { pos: V.add(cp, V.add(V.mul(tg, -0.79 * dist), V.mul(u, 0.62 * dist))), look: V.add(cp, V.mul(tg, 0.1 * dist)), up: u };
      const k = smooth01((now - (mapState.trkT0 || 0)) / 1500), fr = mapState.trkFrom;
      if (k < 1 && fr) pose = { pos: V.lerp(fr.pos, pose.pos, k), look: V.lerp(fr.look, pose.look, k), up: V.norm(V.lerp(fr.up, pose.up, k)) };
      mapState.trkPose = pose;
      return Object.assign({ fov: 42, follow: f, ship: mapState.ship, zoom: mapState.zoom, trackMode: true }, pose);
    }
    function stopTrack() {
      const pz = mapState.trkPose; mapState.trackOut = null; if (!pz) return;
      const off = V.norm(V.sub(pz.pos, pz.look));
      mapState.pitch = Math.max(0, Math.min(1.5, Math.acos(Math.max(-1, Math.min(1, off[2])))));
      mapState.yaw = Math.atan2(off[0], off[1]);
    }
    const isFlat = () => mapState.scale === "sky";
    // beyond the solar system the map is a WebGL scene too (stars, the Milky Way, deep space); the night sky stays a flat chart
    const glDeep = () => mapState.scale !== "solar" && mapState.scale !== "sky" && Space3D.ok && !Space3D.mapFailed && Space3D.mapReady(mapGL);
    const use3Dcam = () => use3D() || glDeep();
    function deepItems() {
      const sc = SCALES.find(x => x.key === mapState.scale), sz = { stars: 0.06, galaxy: 0.06, deep: 0.035 }[mapState.scale] || 0.06;
      return DESTS.filter(d => sc.zones.includes(d.zi) && d.id !== "cmb" && isDetected(d)).map(d => ({ id: d.id + (isKnown(d) ? "+" : ""), pos: worldPos(d), color: d.p1, size: sz * (d.cat === "star" ? 1.2 : 1), visited: isKnown(d) }));
    }
    function mapFocus(d, smooth = false) {
      const p = worldPos(d);
      if (smooth) animMap({ target: [p[0], p[1]] }); else mapState.target = [p[0], p[1]];
    }
    function mapBase() { const r = mapCanvas.getBoundingClientRect(); return Math.min(r.width, r.height) * 0.46; }
    // camera: yaw around the up axis, pitch tilts the plane away from the viewer, mild perspective
    function camera(w, h) {
      if (use3Dcam()) return Space3D.mapCamera(mapState, w, h, D0);
      const k = mapBase() * mapState.zoom, cyw = Math.cos(mapState.yaw), syw = Math.sin(mapState.yaw);
      const cp = Math.cos(mapState.pitch), sp = Math.sin(mapState.pitch), T = mapState.target;
      const cx = w / 2, cy = h / 2 - sp * h * 0.04, pk = 0.28 * mapState.zoom;
      const proj = (p) => {
        const x = p[0] - T[0], y = p[1] - T[1], hh = p[2] || 0;
        const xr = x * cyw - y * syw, yr = x * syw + y * cyw;
        const depth = -(yr * sp + hh * cp);
        const den = 1 + depth * pk;
        const f = den < 0.18 ? 0 : 1 / den;
        return [cx + xr * k * f, cy + (yr * cp - hh * sp) * k * f, f, depth];
      };
      const unproj = (sx, sy) => { // screen -> map plane, ignoring perspective (used for pan/zoom anchoring)
        const xr = (sx - cx) / k, yr = (sy - cy) / (k * Math.max(0.3, cp));
        return [T[0] + xr * cyw + yr * syw, T[1] - xr * syw + yr * cyw];
      };
      return { proj, unproj, k, cx, cy, cp, sp, cyw, syw };
    }
    function animMap(goal, ms = 450) { mapState.anim = { from: { target: mapState.target.slice(), targetH: mapState.targetH, yaw: mapState.yaw, pitch: mapState.pitch, zoom: mapState.zoom }, goal, t0: performance.now(), ms }; }
    function stepMapAnim(now) {
      const a = mapState.anim; if (!a) return;
      const t = Math.min(1, (now - a.t0) / a.ms), e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const lerp1 = (x, y) => x + (y - x) * e;
      if (a.goal.target) mapState.target = [lerp1(a.from.target[0], a.goal.target[0]), lerp1(a.from.target[1], a.goal.target[1])];
      if (a.goal.yaw != null) mapState.yaw = lerp1(a.from.yaw, a.goal.yaw);
      if (a.goal.pitch != null) mapState.pitch = lerp1(a.from.pitch, a.goal.pitch);
      if (a.goal.zoom != null) { const z0 = mapState.zoom; mapState.zoom = a.from.zoom * Math.pow(a.goal.zoom / a.from.zoom, e); if (!a.goal.target) zoomDrift(z0, mapState.zoom); }
      if (a.goal.targetH != null) mapState.targetH = lerp1(a.from.targetH, a.goal.targetH);
      if (a.goal.target && mapState.follow && t > 0.6) { const p = worldPos(mapState.follow); a.goal.target = [p[0], p[1]]; }
      if (t >= 1) mapState.anim = null;
    }
    function setScaleView(key) {
      mapState.scale = key; mapState.sel = null; mapState.anim = null; mapState.follow = null; mapState.targetH = 0;
      mapState.yaw = 0; mapState.pitch = PITCH_DEF[key];
      const d = curDest();
      mapState.zoom = key === "solar" ? (d.zi <= 1 ? 2.4 : 1.25) : key === "sky" ? 1.4 : 1.45;
      if (scaleOfDest(d) === key) mapFocus(d); else mapState.target = key === "galaxy" ? [0, 0.2] : [0, 0];
      if (use3D()) {
        Space3D.preload(["sun", "mercury", "venus", "earth", "moon", "mars", "jupiter", "saturn", "uranus", "neptune", "milkyway",
          "io", "ganymede", "titan", "triton", "phobos", "deimos", "ariel", "miranda", "oberon", "titania", "umbriel"]);
        mapState.pitch = 1.05;
        if (scaleOfDest(d) === "solar") { const p = worldPos(d); mapState.follow = d; mapState.target = [p[0], p[1]]; mapState.targetH = p[2] || 0; mapState.zoom = D0 / (Space3D.r3(d.id) * 26); }
        else mapState.zoom = 1;
      }
      if (glDeep()) { mapState.pitch = key === "galaxy" ? 1.0 : 0.95; mapState.zoom = key === "galaxy" ? 1.15 : 0.85; if (scaleOfDest(d) === key) mapFocus(d); }
      mapGL.hidden = !use3Dcam();
      $("map-ground").hidden = key !== "sky";
      const rb = $("map-real"); if (rb) rb.hidden = !use3D();
      sync3dButton();
    }
    function openMap(scale = null) {
      mapRetSet(null);
      const d = curDest();
      showScreen("map-screen");
      requestAnimationFrame(() => { setScaleView(scale || scaleOfDest(d)); renderScaleTabs(); showMapInfo(null); voyMapOpen(); });
      if (!save.tips.map3d) {
        save.tips.map3d = 1; persistSave();
        const hint = $("map-hint"); hint.classList.remove("gone");
        if (Space3D.ok) hint.textContent = L("한 손가락으로 돌려 보기 · 두 손가락으로 확대 · 천체를 눌러 가까이 가 보세요");
        setTimeout(() => hint.classList.add("gone"), 5000);
      }
      syncWallet();
    }
    function renderScaleTabs() {
      const host = $("scale-tabs"); host.replaceChildren();
      for (const s of SCALES) {
        const b = document.createElement("button"); b.type = "button"; b.textContent = s.name;
        const sky = s.key === "sky", any = sky || !scaleLocked(s.key), why = L("태양계 탐사를 마치면 열려요");   // the constellations are looked up at from the ground, not flown to: always open
        if (!any) { b.classList.add("locked"); b.insertAdjacentHTML("afterbegin", ICONS.lock); b.setAttribute("aria-label", s.name + ", " + why); }
        b.classList.toggle("active", s.key === mapState.scale);
        b.addEventListener("click", () => {
          sfx.click(); if (sky) { openSkyView({}); return; } if (!any) { toast(why); return; }
          if (s.key !== mapState.scale) { linkTab = s.key; return; }
          setScaleView(s.key);
          renderScaleTabs(); showMapInfo(null);
        });
        host.appendChild(b);
      }
      const sc = SCALES.find(s => s.key === mapState.scale);
      $("map-title").textContent = sc.name;
      const vis = DESTS.filter(d => sc.zones.includes(d.zi) && isVisited(d)).length, tot = DESTS.filter(d => sc.zones.includes(d.zi)).length;
      $("map-sub").textContent = L`가 본 곳 ${vis} / ${tot}`;
    }
    const fogCanvas = document.createElement("canvas");
    // a circle on the map plane (or tilted plane) drawn through the camera
    function planeRing(ctx, proj, cx0, cy0, r, n = 96, h0 = 0) {
      let started = false;
      for (let i = 0; i <= n; i++) {
        const a = i / n * TAU, q = proj([cx0 + Math.cos(a) * r, cy0 + Math.sin(a) * r, h0]);
        if (!q[2]) { started = false; continue; }
        if (!started) { ctx.moveTo(q[0], q[1]); started = true; } else ctx.lineTo(q[0], q[1]);
      }
    }
    function planeLabel(ctx, proj, x, y, text) {
      const q = proj([x, y, 0]); if (!q[2]) return;
      ctx.fillStyle = "#A9C8FF"; ctx.font = "500 10px Pretendard Variable, sans-serif"; ctx.textAlign = "center"; ctx.fillText(text, q[0], q[1] - 4); ctx.textAlign = "start";
    }
    function renderMap(now) {
      if (mapGL.parentNode !== $("map-body")) { glHome("map"); mapGL.style.visibility = ""; }
      const s = sizeCanvas(mapCanvas); if (!s) return;
      stepMapAnim(now);
      tickSim(now);
      const { ctx, w, h } = s;
      const is3 = use3D(), isD = !is3 && glDeep(), anyGL = is3 || isD; if (mapGL.hidden === anyGL) mapGL.hidden = !anyGL;
      if (mapState.follow && !mapState.anim) { const fp = worldPos(mapState.follow); mapState.target = [fp[0], fp[1]]; mapState.targetH = fp[2] || 0; }
      if (mapState.zoom > zMax()) mapState.zoom = zMax();
      mapState.offY = 0;
      let cam, meshed = new Set();
      let crafts = [];
      if (is3) { const cd = curDest(); mapState.ship = cd && cd.zi <= 6 && !Space3D.real ? orbitShip3D(cd, now, 1.4, 0.6) : null;
        if (mapState.trackOut && mapState.trackOut !== mapState.follow) mapState.trackOut = null;
        const camSt = mapState.trackOut ? trackPose(now) : mapState;
        // seen from low orbit the Sun should look about as small as it really does (here 2 degrees across, real 0.5), not map-sized
        Space3D.sunScale = mapState.trackOut && !Space3D.real ? 0.0175 * V.len(worldPos(DEST_MAP.earth)) / Space3D.r3("sun") : 1;
        const r3d = draw3DScene(now, mapState.sel || mapState.follow, camSt, w, h); cam = r3d.cam; meshed = r3d.meshed; crafts = r3d.crafts || []; }
      else if (isD) cam = Space3D.deepRender(mapState.scale, mapState, w, h, D0, { items: deepItems(), cmb: mapState.scale === "deep" && isDetected(DEST_MAP.cmb) });
      else cam = camera(w, h);
      const proj = cam.proj, z = Math.min(14, mapState.zoom);
      const toScr = (p) => proj(p.length === 2 ? [p[0], p[1], 0] : p);
      const sc = SCALES.find(x => x.key === mapState.scale);
      const tilted = Math.abs(mapState.pitch) > 0.05;
      ctx.clearRect(0, 0, w, h);

      // ---- backdrop per scale ----
      ctx.save();
      const discXform = (o, f) => { ctx.translate(o[0], o[1]); ctx.transform(cam.cyw * f, cam.syw * cam.cp * f, -cam.syw * f, cam.cyw * cam.cp * f, 0, 0); };
      if (is3) {
        // the WebGL layer underneath draws the sun, orbits, belts and the sky
      } else if (sc.key === "solar") {
        ctx.strokeStyle = "rgba(242,234,214,0.15)"; ctx.lineWidth = 1;
        for (const k of Object.keys(PLANET_EL)) { ctx.beginPath(); planeRing(ctx, proj, 0, 0, auR(PLANET_EL[k][2])); ctx.stroke(); }
        ctx.fillStyle = "rgba(182,168,152,0.09)";
        ctx.beginPath(); planeRing(ctx, proj, 0, 0, auR(3.3)); ctx.closePath(); planeRing(ctx, proj, 0, 0, auR(2.1)); ctx.closePath(); ctx.fill("evenodd");
        ctx.fillStyle = "rgba(159,184,240,0.06)";
        ctx.beginPath(); planeRing(ctx, proj, 0, 0, auR(55)); ctx.closePath(); planeRing(ctx, proj, 0, 0, auR(30)); ctx.closePath(); ctx.fill("evenodd");
        if (tilted) { // faint radial spokes make the plane read as a surface
          ctx.strokeStyle = "rgba(242,234,214,0.04)";
          for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, p1 = proj([Math.cos(a) * 0.08, Math.sin(a) * 0.08, 0]), p2 = proj([Math.cos(a) * 1.02, Math.sin(a) * 1.02, 0]); if (p1[2] && p2[2]) { ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke(); } }
        }
        const sun = proj([0, 0, 0]);
        if (sun[2]) { ctx.save(); ctx.translate(sun[0], sun[1]); glow(ctx, 26 * Math.min(1.8, sun[2]), "#FFF4C2", "#F6B53C66");
          ctx.fillStyle = "#FFE9A8"; ctx.beginPath(); ctx.arc(0, 0, 6 * Math.min(1.8, sun[2]), 0, TAU); ctx.fill(); ctx.restore(); }
      } else if (sc.key === "stars" || sc.key === "deep") {
        const rings = sc.key === "stars" ? [10, 50, 100, 500].map(ly => [Math.log10(1 + ly) / Math.log10(701), L`${ly}광년`])
          : [1e6, 1e7, 1e8, 1e9].map(ly => [Math.log10(ly / 5e4) / Math.log10(1e6), fmtLy(ly)]);
        ctx.strokeStyle = "rgba(217,178,106,0.18)"; ctx.setLineDash([2, 5]);
        for (const [r, lab] of rings) { ctx.beginPath(); planeRing(ctx, proj, 0, 0, r); ctx.stroke(); planeLabel(ctx, proj, r * 0.7071, r * 0.7071, lab); }
        ctx.setLineDash([]);
        if (tilted) {
          ctx.strokeStyle = "rgba(217,178,106,0.06)";
          for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, p2 = proj([Math.cos(a) * rings[rings.length - 1][0], Math.sin(a) * rings[rings.length - 1][0], 0]), p1 = proj([0, 0, 0]); if (p1[2] && p2[2]) { ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke(); } }
        }
        const o = proj([0, 0, 0]);
        if (o[2]) {
          if (isD) { /* drawn by the WebGL layer */ }
          else if (sc.key === "stars") { ctx.save(); ctx.translate(o[0], o[1]); glow(ctx, 14, "#FFF4C2", "#F6B53C55"); ctx.restore(); }
          else { ctx.save(); discXform(o, 1); spiralArms(ctx, 16, { id: "mw2", p1: "#E8E0FF", p2: "#9FB8F0", p3: "#F0D394" }, now, 0.5, 2, 0.0003); ctx.restore(); }
          ctx.fillStyle = "rgba(242,234,214,0.7)"; ctx.font = "600 11px Pretendard Variable, sans-serif"; ctx.textAlign = "center"; ctx.fillText(sc.key === "stars" ? L("태양계") : L("우리은하"), o[0], o[1] + (sc.key === "stars" ? 22 : 30)); ctx.textAlign = "start";
        }
        if (sc.key === "deep" && !isD && isDetected(DEST_MAP.cmb)) { ctx.strokeStyle = "rgba(240,160,112,0.5)"; ctx.lineWidth = 5; ctx.beginPath(); planeRing(ctx, proj, 0, 0, 1); ctx.stroke(); }
      } else if (sc.key === "sky") {
        ctx.strokeStyle = "rgba(242,234,214,0.07)"; ctx.lineWidth = 1;
        for (let dec = -60; dec <= 60; dec += 30) { const a = toScr([-1.6, -dec / 90 * 0.8]), b = toScr([1.6, -dec / 90 * 0.8]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
        for (let ra = 0; ra < 360; ra += 30) { const x = -(((ra + 180) % 360) - 180) / 180 * 1.6; const a = toScr([x, -0.8]), b = toScr([x, 0.8]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
        const eq = [toScr([-1.6, 0]), toScr([1.6, 0])]; ctx.strokeStyle = "rgba(217,178,106,0.25)"; ctx.beginPath(); ctx.moveTo(eq[0][0], eq[0][1]); ctx.lineTo(eq[1][0], eq[1][1]); ctx.stroke();
        for (const [name, pos] of Object.entries(U.starPos)) {
          if (!foundStarNames().has(name)) continue;
          const p = toScr([-(((pos[0] + 180) % 360) - 180) / 180 * 1.6, -pos[1] / 90 * 0.8]);
          ctx.fillStyle = "rgba(255,248,230,0.95)"; ctx.beginPath(); ctx.arc(p[0], p[1], Math.max(1.2, 3 - (pos[2] || 4) * 0.35), 0, TAU); ctx.fill();
        }
      } else if (sc.key === "galaxy") {
        const gc = proj([0, 0, 0]);
        if (gc[2] && !isD) { ctx.save(); discXform(gc, gc[2]); ctx.rotate(now * 0.00002);
          spiralArms(ctx, cam.k * 0.62, { id: "milkyway", p1: "#E8E0FF", p2: "#9FB8F0", p3: "#F0D394" }, 0, 0.9, 4, 0); ctx.restore(); }
        const sun = proj([0, 0.53, 0]);
        if (sun[2]) { ctx.fillStyle = "#F0D394"; ctx.beginPath(); ctx.arc(sun[0], sun[1], isD ? 2.5 : 3.5, 0, TAU); ctx.fill();
          ctx.fillStyle = "rgba(242,234,214,0.75)"; ctx.font = "600 11px Pretendard Variable, sans-serif"; ctx.fillText(L("태양"), sun[0] + 6, sun[1] + 4); }
      }
      ctx.restore();

      // ---- fog of war ----
      const fw = Math.round(w), fh = Math.round(h);
      if (fogCanvas.width !== fw || fogCanvas.height !== fh) { fogCanvas.width = fw; fogCanvas.height = fh; }
      const fctx = fogCanvas.getContext("2d");
      fctx.globalCompositeOperation = "source-over"; fctx.clearRect(0, 0, fw, fh);
      fctx.fillStyle = `rgba(3,6,15,${is3 && Space3D.real ? 0 : is3 ? Math.max(0, 0.62 - Math.log10(Math.max(1, mapState.zoom)) * 0.32).toFixed(3) : isD ? 0.5 : 0.9})`; fctx.fillRect(0, 0, fw, fh);
      fctx.globalCompositeOperation = "destination-out";
      const shown = DESTS.filter(d => sc.zones.includes(d.zi) && isDetected(d));
      const hole = (p, r, a) => { if (!p[2]) return; r *= Math.min(1.6, Math.max(0.6, p[2])); const g = fctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], r); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, "rgba(0,0,0,0)"); fctx.fillStyle = g; fctx.beginPath(); fctx.arc(p[0], p[1], r, 0, TAU); fctx.fill(); };
      if (sc.key === "solar") hole(proj([0, 0, 0]), 40 + 30 * z, 1);
      if (sc.key === "stars" || sc.key === "deep") hole(proj([0, 0, 0]), 50, 1);
      if (sc.key === "galaxy") hole(proj([0, 0.53, 0]), 50, 1);
      for (const d of shown) hole(proj(worldPos(d)), isKnown(d) ? 70 + 10 * z : 34, isKnown(d) ? 1 : 0.75);
      if (is3) hole([w / 2, h / 2, 1], Math.min(w, h) * 0.2, 0.6);
      ctx.drawImage(fogCanvas, 0, 0, w, h);
      if (sc.key === "solar" && !(is3 && Space3D.real)) drawGuideProbe(ctx, proj, now);


      // ---- nodes, far to near ----
      mapState.nodes = [];
      // close-up of one body: only things in its neighbourhood are named (around Earth: the Moon, the space telescopes and the station),
      // and nothing hidden behind the globe is marked
      const fol = is3 ? mapState.follow : null, fpos = fol ? worldPos(fol) : null;
      const closeUp = !!fol && D0 / mapState.zoom < Space3D.r3(fol.id) * (fol.craft ? 400 : 60);
      const nearR = !closeUp ? 0 : fol.craft ? Space3D.r3("earth") * (Space3D.real ? 300 : 4) : Space3D.r3(fol.id) * (Space3D.real ? 300 : fol.id === "earth" ? 3.6 : 9);
      const isNear = (wp) => !closeUp || Math.hypot(wp[0] - fpos[0], wp[1] - fpos[1], (wp[2] || 0) - (fpos[2] || 0)) <= nearR;
      const occ = closeUp ? (fol.craft ? (Math.hypot(...V.sub(fpos, worldPos(DEST_MAP.earth))) < Space3D.r3("earth") * 4 ? DEST_MAP.earth : null) : fol) : null;
      const occP = occ ? proj(worldPos(occ)) : null, occR = occ && occP[2] ? cam.pxR(Space3D.r3(occ.id), occP) : 0;
      const behind = (p) => occR > 0 && Math.hypot(p[0] - occP[0], p[1] - occP[1]) < occR * 0.98 && p[3] > occP[3];
      const labels = [];
      const cur = curDest(), rec = recommendDest();
      const items = [];
      for (const d of shown) {
        const wp = worldPos(d), p = proj(wp);
        if (!p[2] || p[0] < -60 || p[0] > w + 60 || p[1] < -60 || p[1] > h + 60) continue;
        items.push({ d, wp, p });
      }
      items.sort((a, b) => b.p[3] - a.p[3]);
      // small pictures that would cover each other step aside; a thin line leads back to the true place
      if (sc.key === "galaxy" || sc.key === "stars") {
        const li = items.filter(o => isNamed(o.d)).sort((a, b) => a.d.order - b.d.order), rad = (o) => (PHOTO_CUT.has(o.d.id) || FarScene.has(o.d.id) ? 14 : 9) * Math.min(1.7, Math.max(0.55, o.p[2]));
        // each picture keeps a plot of its own, wide enough for the name under it, while there is room on the screen
        const inn = li.filter(o => o.p[0] > 0 && o.p[0] < w && o.p[1] > 0 && o.p[1] < h), tight = Math.min(1, Math.sqrt(w * h * 0.34 / Math.max(1, inn.length * 64 * 46)));
        for (const o of li) { o.q0 = [o.p[0], o.p[1]]; o.p = [...o.p]; o.in = inn.includes(o); }
        for (let k = 0; k < 90; k++) {
          for (let i = 0; i < li.length; i++) for (let j = i + 1; j < li.length; j++) {
            const A = li[i].p, B = li[j].p, r = rad(li[i]) + rad(li[j]), wx = Math.max(r + 5, 64 * tight), wy = Math.max(r + 5, 46 * tight); let dx = (B[0] - A[0]) / wx, dy = (B[1] - A[1]) / wy, n = Math.hypot(dx, dy); if (n >= 1) continue; if (n < 0.01) { dx = Math.cos(j); dy = Math.sin(j); n = 1; }
            const f = (1 - Math.min(1, n)) * 0.3 / n || 0.02; A[0] -= dx * f * wx; A[1] -= dy * f * wy; B[0] += dx * f * wx; B[1] += dy * f * wy;
          }
          for (const o of inn) { o.p[0] = Math.min(w - 26, Math.max(26, o.p[0])); if (o.p[0] > w - 70 && o.p[1] < 290) o.p[0] = w - 70; o.p[1] = Math.min(h - 60, Math.max(118, o.p[1])); }
        }
        ctx.strokeStyle = "#5C7BB5"; ctx.fillStyle = "#C3CBD8"; ctx.lineWidth = 1;
        for (const o of li) if (Math.hypot(o.p[0] - o.q0[0], o.p[1] - o.q0[1]) > 7) { ctx.beginPath(); ctx.moveTo(...o.q0); ctx.lineTo(o.p[0], o.p[1]); ctx.stroke(); ctx.beginPath(); ctx.arc(...o.q0, 1.8, 0, TAU); ctx.fill(); }
      }
      ctx.textAlign = "center";
      for (const { d, wp, p } of items) {
        const sz = Math.min(1.7, Math.max(0.55, p[2]));
        const in3 = meshed.has(d.id), phR = isD ? Space3D.deepPhotoR(d.id) : 0, pr3 = is3 ? cam.pxR(Space3D.r3(d.id), p) : phR ? cam.pxR(phR, p) : 0;
        mapState.nodes.push({ d, x: p[0], y: p[1], r: Math.max(26, pr3 * 1.05) });
        const v = isKnown(d);
        // height stem down to the map plane
        if (tilted && Math.abs(wp[2] || 0) > 0.004 && !MOON_OF[d.id] && !(is3 && pr3 > 3)) {
          const b = proj([wp[0], wp[1], 0]);
          if (b[2]) {
            ctx.strokeStyle = (wp[2] > 0 ? "rgba(127,212,216," : "rgba(238,138,122,") + (v ? "0.45)" : "0.25)"); ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(p[0], p[1]); ctx.stroke();
            ctx.fillStyle = ctx.strokeStyle; ctx.beginPath(); ctx.ellipse(b[0], b[1], 3 * b[2], 3 * b[2] * Math.max(0.3, cam.cp), 0, 0, TAU); ctx.fill();
          }
        }
        if (sc.key === "sky" && v) {
          ctx.save(); ctx.translate(p[0], p[1]);
          drawCelestial(ctx, 0, 0, 8 + 4 * Math.min(2.5, z), d, now); ctx.restore();
        } else if (is3 && d.id === "belt") {
          // the belt itself is the point cloud; only its label is drawn
        } else if (in3) {
          // drawn by the 3D layer; when it is smaller than a few pixels, mark where it is
          if (pr3 < 2.5) {
            ctx.fillStyle = d.p1 || "#E8E0D0"; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.arc(p[0], p[1], 2.4, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
            ctx.strokeStyle = "rgba(242,234,214,0.35)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(p[0], p[1], 6, 0, TAU); ctx.stroke();
          }
        } else if (phR && pr3 > 5) {
          // the galaxy's photograph is drawn by the 3D layer
        } else if (v) {
          drawCelestial(ctx, p[0], p[1], (d.render === "comet" ? 5 : MOON_OF[d.id] ? 4.5 : PHOTO_CUT.has(d.id) || FarScene.has(d.id) ? 13 : 7.5) * sz, d, now);
        } else if (isNamed(d)) {
          drawBlur(ctx, p[0], p[1], (MOON_OF[d.id] ? 6 : 10) * sz, d);
        } else {
          ctx.fillStyle = "rgba(159,184,240,0.25)"; ctx.beginPath(); ctx.arc(p[0], p[1], 9 * sz, 0, TAU); ctx.fill();
          ctx.fillStyle = "#C9D6F2"; ctx.font = "800 11px Pretendard Variable, sans-serif"; ctx.fillText("?", p[0], p[1] + 4);
        }
        if (v && !isVisited(d)) { ctx.save(); ctx.strokeStyle = "#86B6FF"; ctx.lineWidth = 1.2; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.arc(p[0], p[1], Math.max(16 * sz, phR ? pr3 * 1.05 : 0), 0, TAU); ctx.stroke(); ctx.restore(); }   // seen by a telescope, not been to yet
        const ringR = Math.max(15 * sz, pr3 * (d.id === "saturn" ? 2.4 : 1.15) + 6);
        if (d === rec) { ctx.strokeStyle = `rgba(134,182,255,${(0.55 + 0.4 * Math.sin(now * 0.005)).toFixed(2)})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(p[0], p[1], ringR, 0, TAU); ctx.stroke(); }
        if (mapState.sel === d) { ctx.strokeStyle = "#86B6FF"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p[0], p[1], ringR + 4, 0, TAU); ctx.stroke(); }
        if ((v || isNamed(d)) && (d === fol || (isNear(wp) && !behind(p)))) labels.push({ d, color: v ? null : "#C3CBD8", py: p[1], x: p[0], y: p[1] + Math.max(14 + 7 * sz, pr3 * (d.id === "saturn" ? 1.3 : 1.05) + 13), pri: d === cur || d === mapState.sel ? 3 : PLANET_EL[d.id] ? 2 : v ? 1 : 0.7 });
        if (d === cur && save.voy.act >= 3 && !(is3 && mapState.ship) && !(is3 && pr3 > 45 && !Space3D.real)) {
          const a = now * 0.002, orb = Math.max(16 * sz, pr3 * (d.id === "saturn" ? 2.5 : 1.35) + 10);
          drawPlayerShip(ctx, p[0] + Math.cos(a) * orb, p[1] + Math.sin(a) * orb * (tilted ? Math.max(0.45, cam.cp) : 1), a + Math.PI / 2, pr3 > 60 ? 0.8 : 0.5, getSkin(), now);
        }
      }
      // spacecraft markers (diamond) and labels
      for (const { c, pos } of crafts) {
        const p = proj(pos); if (!p[2] || p[0] < -30 || p[0] > w + 30 || p[1] < -30 || p[1] > h + 30) continue;
        c.dest.lastPos = pos;
        if (fol !== c.dest && (!isNear(pos) || behind(p))) continue;
        // around Earth the squeezed map can put a passing probe close by; name it only when it really is within about 2.5 million km
        if (closeUp && fol === DEST_MAP.earth && c.d && !c.info.orbit) { const ce = craftEcl(c, sim.days - JREF), ee = eclPos(elemOf("earth"), sim.days - JREF); if (!ce || Math.hypot(ce[0] - ee[0], ce[1] - ee[1], ce[2] - ee[2]) * 149597870.7 > 2.5e6) continue; }
        const prc = cam.pxR(Space3D.r3("craft:" + c.id), p), col = c.dest.p1, sel = mapState.sel === c.dest || mapState.follow === c.dest;
        if (prc >= 2.2 && prc < 14 && !sel) {
          // the model is visible but small: a thin ring helps find it without covering it
          ctx.strokeStyle = col; ctx.globalAlpha = 0.6; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(p[0], p[1], prc * 1.5 + 5, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1;
        } else if (prc < 2.2) {
          ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(Math.PI / 4);
          ctx.fillStyle = col; ctx.globalAlpha = 0.95; ctx.fillRect(-2.6, -2.6, 5.2, 5.2); ctx.globalAlpha = 1;
          if (sel) { ctx.strokeStyle = "#86B6FF"; ctx.lineWidth = 1.5; ctx.strokeRect(-6, -6, 12, 12); }
          ctx.restore();
        } else if (sel && prc < 30) { ctx.strokeStyle = "#86B6FF"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(p[0], p[1], prc * 1.4 + 6, 0, TAU); ctx.stroke(); }
        mapState.nodes.push({ d: c.dest, x: p[0], y: p[1], r: Math.max(22, prc) });
        labels.push({ d: c.dest, x: p[0], y: p[1] + Math.max(14, prc * 1.5 + 17), pri: sel ? 3 : closeUp ? 0.9 : 0.5, color: col });
      }
      // labels without overlap (current & planets first)
      // real clusters, superclusters, Bootes void and quasar 3C 273 on the deep-space map
      if (isD && sc.key === "deep" && Space3D.deepLabels) for (const lb of Space3D.deepLabels()) {
        if (lb.minor && mapState.zoom < 1.6) continue;
        const q = proj(lb.pos); if (!q[2] || q[0] < 30 || q[0] > w - 30 || q[1] < 30 || q[1] > h - 30) continue;
        labels.push({ d: { name: LANG === "en" ? lb.en : lb.ko }, x: q[0], y: q[1] + 4, pri: 0.2, color: lb.faint ? "rgba(170,180,210,0.45)" : "rgba(196,206,232,0.62)" });
      }
      labels.sort((a, b) => b.pri - a.pri);
      const placed = [];
      ctx.font = "600 11px Pretendard Variable, sans-serif";
      for (const lb of labels) {
        const wdt = ctx.measureText(lb.d.name).width + 6;
        const at = lb.d.id && !is3 && lb.py != null ? [[lb.x, lb.y], [lb.x, 2 * lb.py - lb.y + 9], [lb.x + (lb.y - lb.py) + wdt / 2 - 4, lb.py + 4], [lb.x - (lb.y - lb.py) - wdt / 2 + 4, lb.py + 4]] : [[lb.x, lb.y]];
        const boxOf = ([x, y]) => [x - wdt / 2, y - 11, x + wdt / 2, y + 3], ok = at.find(q => { const b = boxOf(q); return !(at.length > 1 && (b[0] < 4 || b[2] > w - 4)) && !placed.some(q => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]) && !(at.length > 1 && labels.some(o => o !== lb && o.py != null && b[0] < o.x + 9 && b[2] > o.x - 9 && b[1] < o.py + 9 && b[3] > o.py - 9)); });
        if (!ok) continue; [lb.x, lb.y] = ok; placed.push(boxOf(ok));
        ctx.fillStyle = "rgba(5,9,24,0.75)"; ctx.fillText(lb.d.name, lb.x + 1, lb.y + 1);
        ctx.fillStyle = lb.d === cur ? "#86B6FF" : lb.color || "#F2F4F8"; ctx.fillText(lb.d.name, lb.x, lb.y);
      }
      ctx.textAlign = "start";
      // compass hint for rotated views
      const nb = $("map-3d"); if (nb) nb.style.setProperty("--yaw", `${-mapState.yaw}rad`);
      const tb = $("map-time");
      if (sc.key === "solar") {
        if (tb.hidden) { tb.hidden = false; $("map-body").classList.add("has-time"); }
        const d = simDate(), txt = `${d}|${sim.idx}`;
        if (tb.dataset.t !== txt) {
          tb.dataset.t = txt; $("mt-date").textContent = d; tb.classList.toggle("paused", sim.idx === 0);
          $("mt-speed").textContent = sim.idx === 0 ? L`멈춤 (${SIM_SPEEDS[sim.resume || 8][1]})` : SIM_SPEEDS[sim.idx][1];
          const pb = $("mt-play"), ic = sim.idx === 0 ? "play" : "pause";
          if (pb.dataset.icon !== ic) { pb.dataset.icon = ic; pb.innerHTML = ICONS[ic]; pb.setAttribute("aria-label", sim.idx === 0 ? L("다시 흐르게") : L("멈추기")); }
          $("mt-slow").disabled = (sim.idx || sim.resume) <= 1; $("mt-fast").disabled = (sim.idx || sim.resume) >= SIM_SPEEDS.length - 1;
        }
      } else if (!tb.hidden) { tb.hidden = true; $("map-body").classList.remove("has-time"); }
      drawLockMist(ctx, w, h, proj);
      linkDraw(ctx, w, h, now, proj);
      if (linkTab) { const to = linkTab; linkTab = null; linkSnap(w, h, w / 2, h / 2, 1, 0); setScaleView(to); renderScaleTabs(); showMapInfo(null); }   // a tab: a short dissolve
      else linkCheck(w, h, proj, now);
    }
    // ---- lobby: close-up of the current body inside the same 3D space ----
    const lobbyCam = { zoom: 1, target: [0, 0], targetH: 0, yaw: 0.5, pitch: 1.2, offY: 0, follow: null };
    // photographer's credit under each observatory photograph on the main screen
    const PHOTO_CREDIT = { orion: "NASA, ESA, M. Robberto (STScI/ESA), Hubble Orion Treasury Project Team", horsehead: "NASA, ESA, Hubble Heritage Team (STScI/AURA)",
      pleiades: "NASA/JPL-Caltech/J. Stauffer (SSC/Caltech) · Spitzer", crab: "NASA, ESA, J. Hester, A. Loll (ASU) · Hubble", ring: "ESA/Webb, NASA, CSA, M. Barlow, N. Cox, R. Wesson",
      pillars: "NASA, ESA, Hubble Heritage Team (STScI/AURA)", carina: "NASA, ESA, CSA, STScI · Webb", sgrA: "NASA/CXC/UMass/D. Wang et al. · Chandra",
      antennae: "NASA, ESA, Hubble Heritage Team (STScI/AURA)-ESA/Hubble Collaboration", omegacen: "NASA, ESA, Hubble SM4 ERO Team", m87: "NASA, ESA, Hubble Heritage Team (STScI/AURA); P. Cote, E. Baltz",
      lmc: "NASA/JPL-Caltech/M. Meixner (STScI) & SAGE Team · Spitzer", andromeda: "NASA/JPL-Caltech · GALEX", m33: "NASA/JPL-Caltech · GALEX",
      whirlpool: "NASA, ESA, S. Beckwith (STScI), Hubble Heritage Team (STScI/AURA)", sombrero: "NASA, Hubble Heritage Team (STScI/AURA)" };
    const lobbyFade = (ctx, w, h, avail) => {
      ctx.save(); ctx.globalCompositeOperation = "destination-in";
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(0.07, "rgba(0,0,0,1)");
      g.addColorStop(Math.min(0.9, avail / h), "rgba(0,0,0,1)"); g.addColorStop(1, "rgba(0,0,0,0.15)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); ctx.restore();
    };
    let lobbyGL = false;
    // full-screen map: keep the in-map controls where they sat before (below the tabs, above the info card)
    function syncMapInsets() {
      const scr = $("map-screen"), body = $("map-body"), info = $("map-info");
      if (!scr.classList.contains("active")) return;
      const top0 = scr.getBoundingClientRect().top, top = $($("map-ret").hidden ? "scale-tabs" : "map-ret").getBoundingClientRect().bottom - top0 + 8;
      const pb = parseFloat(getComputedStyle(scr).paddingBottom) || 12, bot = info.hidden ? 0 : info.offsetHeight;
      scr.style.setProperty("--map-pad", pb + "px"); scr.style.setProperty("--map-side", getComputedStyle(scr).paddingLeft); scr.classList.toggle("info", !info.hidden);
      body.style.setProperty("--map-top", Math.round(top) + "px"); body.style.setProperty("--map-bot", Math.round(bot) + "px");
    }
    if (window.ResizeObserver) { const ro = new ResizeObserver(syncMapInsets); ["map-screen", "scale-tabs", "map-info"].forEach(id => ro.observe($(id))); }
    new MutationObserver(syncMapInsets).observe($("map-screen"), { attributes: true, attributeFilter: ["class"] });
    new MutationObserver(syncMapInsets).observe($("map-info"), { attributes: true, attributeFilter: ["hidden"] });
    function glHome(where) {
      const host = where === "lobby" ? $("observatory") : $("map-body");
      if (mapGL.parentNode !== host) host.insertBefore(mapGL, host.firstChild);
      if (where === "lobby") { mapGL.hidden = false; mapGL.style.visibility = ""; }
      else if (sim.homeReal) { sim.homeReal = false; sim.idx = sim.mapIdx; sim.days = sim.mapDays; sim.moonA = sim.mapMoonA; }   // the map gets its own (fast) clock back
    }
    const DRAWN = new Set(["charon", "hyperion", "janus", "pan", "hartley2"]);   // small worlds drawn by hand from their measured shapes (tools/make_shapes.py)
    const HOME_LONG = new Set(["halley", "67p", "oumuamua", "eros", "itokawa", "arrokoth", "hyperion", "janus", "hartley2"]);
    lobbyHook = (ctx, w, h, now, cx, cy, pr, avail) => {
      const d = lobbyBody;
      // beyond the Solar System: the destination's real photograph, made 3D, with the ship circling it
      if (d && d.zi > 6 && Space3D.ok && !Space3D.mapFailed && Space3D.photoHas && Space3D.photoHas(d.id) && Space3D.mapReady(mapGL)) {
        if (!Space3D.photoRender(d.id, w, h, now, h / 2 - cy, avail)) return false;
        glHome("lobby"); lobbyGL = true;
        drawHomeOrbit(ctx, w, h, cx, cy, Math.min(w * 0.3, avail * 0.3), now, 0);   // the photograph has no hard edge: nothing is hidden behind it
        const cr = d.id === "unknown" ? L("그림: 이 게임이 지어낸 행성") : FarScene.has(d.id) ? L("그림: 알려진 사실에 맞춰 그린 상상도") : d.id === "cmb" ? L("우주 배경 복사: 실제 측정과 같은 통계로 만든 지도") : ["cygx1", "sgrA", "m87"].includes(d.id) ? L("그림: 빛이 휘는 정도를 계산해 그린 모습") : PHOTO_CREDIT[d.id];
        if (cr) { ctx.font = "500 9.5px Pretendard Variable, sans-serif"; ctx.textAlign = "right"; ctx.fillStyle = "rgba(242,234,214,0.5)"; ctx.fillText((["cmb", "cygx1", "sgrA", "m87"].includes(d.id) || FarScene.has(d.id) ? "" : L("사진: ")) + cr + (PHOTO_CREDIT[d.id] && !["cygx1", "sgrA", "m87"].includes(d.id) ? L(" · 선명하게 가공") : ""), w - 10, Math.min(h - 6, avail - 4)); ctx.textAlign = "start"; }
        return true;
      }
      if (Space3D.ok && Space3D.real) setRealScale(false);
      if (!d || d.zi > 6 || !Space3D.ok || Space3D.mapFailed || !Space3D.mapReady(mapGL)) return false;
      if (Space3D.textured(d.id) && !Space3D.has(d.id)) { Space3D.preload([d.id, "milkyway"]); return false; }
      // the home shows this very moment: its own real-time clock (the map keeps its fast one), so day and night on Earth are true
      if (!sim.homeReal) { sim.mapIdx = sim.idx; sim.mapDays = sim.days; sim.mapMoonA = sim.moonA; sim.homeReal = true; }
      sim.idx = 4; sim.days = (Date.now() - Date.UTC(2000, 0, 1, 12)) / 86400000; sim.moonA = null;
      tickSim(now);
      homeTick(Math.min(0.1, (now - (lobbyHook.last || now)) / 1000)); lobbyHook.last = now;
      const p = worldPos(d), r = Space3D.r3(d.id), tanH = Math.tan(21 * Math.PI / 180);
      // home v8 (design H2 "quiet sphere"): the whole body, small in a lot of dark, half day and half night; the orbit, stations and ship are 2D on top
      const hg = homeGeom(w, h);
      const prT = d.id === "saturn" ? hg.er * 0.5 : HOME_LONG.has(d.id) || d.render === "comet" ? hg.er * 0.6 : hg.er, cyT = hg.ey;   // long or two-lobed nuclei reach well past their mean radius
      const dist = r * h / (2 * prT * tanH);
      // opening approach: falls in from far away, turning, then settles
      let zk = 1, yk = 0;
      if (homeView.introT && matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) homeView.introT = 0;
      if (homeView.introT) { const k = Math.min(1, (now - homeView.introT) / 850), e = 1 - Math.pow(1 - k, 3); zk = 0.22 + 0.78 * e; yk = (1 - e) * 1.1; if (k >= 1) homeView.introT = 0; }
      const yawC = Math.atan2(-p[0], -p[1]) - 0.5 * Math.PI + homeView.yaw + yk, pitchC = 1.18 + homeView.pitch;
      Object.assign(lobbyCam, { target: [p[0], p[1]], targetH: p[2] || 0, zoom: D0 / dist * zk, yaw: yawC, pitch: pitchC, offY: h / 2 - cyT, follow: d, ship: null });
      const { cam, meshed } = draw3DScene(now, d, lobbyCam, w, h);
      if (!meshed.has(d.id)) return false;
      glHome("lobby"); lobbyGL = true;
      const sc0 = cam.proj(p), bodyPx = cam.pxR(r, sc0);
      if (sc0[2]) {
        // which way, on screen, lies L2 (straight away from the Sun) and the path behind Earth (against its motion round the Sun)
        let far = null;
        if (d.id === "earth") {
          const dirOf = v => { const q = cam.proj([p[0] + v[0], p[1] + v[1], (p[2] || 0) + v[2]]), dx = q[0] - sc0[0], dy = q[1] - sc0[1], m = Math.hypot(dx, dy); return m > 1 ? [dx / m, dy / m] : null; };
          const n = Math.hypot(p[0], p[1]) || 1, s0 = r * 3;
          far = { l2: dirOf([p[0] / n * s0, p[1] / n * s0, 0]), trail: dirOf([p[1] / n * s0, -p[0] / n * s0, 0]) };
        }
        drawHomeOrbiters(ctx, sc0[0], sc0[1], bodyPx, d, now, far);
      }
      if (sc0[2]) { const lg = HOME_LONG.has(d.id) || d.render === "comet"; drawHomeOrbit(ctx, w, h, sc0[0], sc0[1], d.id === "saturn" ? bodyPx * 2.1 : lg ? bodyPx / 0.6 : bodyPx, now, lg ? bodyPx * 1.5 : bodyPx); }
      ctx.textAlign = "start";
      return true;
    };
    function craftEcl(c, t) {
      if (c.info.synth) return voyProbeEcl(c.info.synth, t + JREF);
      if (c.d && t > c.tEnd && CRAFT_STAYS[c.id]) { const E = elemOf(CRAFT_STAYS[c.id]); return E ? eclPos(E, t) : null; }
      if (!c.d || t < c.d[0] || t > c.tEnd) return null;
      let lo = 0, hi = c.n - 1;
      while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (c.d[mid * 5] <= t) lo = mid; else hi = mid; }
      const at = (k) => { const o = k * 5, b = c.d[o + 1], v = [c.d[o + 2], c.d[o + 3], c.d[o + 4]]; if (b < 0) return v; const be = eclPos(elemOf(CP.bodies[b]), t); return [be[0] + v[0], be[1] + v[1], be[2] + v[2]]; };
      const t0 = c.d[lo * 5], t1 = c.d[hi * 5], f = t1 > t0 ? (t - t0) / (t1 - t0) : 0, a = at(lo), b = at(hi);
      return [0, 1, 2].map(j => a[j] + (b[j] - a[j]) * f);
    }
    function showCraftInfo(dd) {
      const c = craft[dd.craft], inf = c.info, box = $("map-info");
      box.hidden = false; box.replaceChildren(); box.classList.add("craft");
      const nm = document.createElement("div"); nm.className = "mi-name"; nm.textContent = inf.name; box.appendChild(nm);
      const sub = document.createElement("div"); sub.className = "mi-sub";
      const t = sim.days - JREF, e = craftEcl(c, t), ee = eclPos(elemOf("earth"), t);
      const lau = inf.launch;
      let line = L`${inf.en} · ${lau[0]}년 ${lau[1]}월 ${lau[2]}일 발사`;
      if (e) {
        const rs = Math.hypot(...e), re = Math.hypot(e[0] - ee[0], e[1] - ee[1], e[2] - ee[2]);
        const e2 = craftEcl(c, t + 1), v = e2 ? Math.hypot(e2[0] - e[0], e2[1] - e[1], e2[2] - e[2]) * 149597870.7 / 86400 : 0;
        const km = re * 149597870.7, kmTxt = LANG === "en" ? enNum(km, "km") : km >= 1e8 ? L`${(km / 1e8).toFixed(km >= 1e10 ? 0 : 1)}억 km` : L`${Math.round(km / 1e4).toLocaleString()}만 km`;
        line += L` · 태양에서 ${rs.toFixed(rs < 10 ? 2 : 1)} AU · 지구에서 ${kmTxt}` + (v ? L` · 태양 기준 초속 ${v.toFixed(1)} km` : "");
      } else if (inf.orbitTxt) line += t < c.t0 ? L(" · 아직 발사 전") : inf.orbitTxt;
      else if (c.id !== "danuri") line += t < c.t0 ? L(" · 아직 발사 전") : L(" · 이 날짜에는 경로 자료가 없어요");
      if (inf.end && t > c.tOff) line += L` · ${inf.end[0]}년 임무 종료`;
      sub.textContent = line; box.appendChild(sub);
      const ds = document.createElement("div"); ds.className = "mi-desc"; ds.textContent = inf.desc; box.appendChild(ds);
      const row = document.createElement("div"); row.className = "btn-row";
      const b1 = document.createElement("button"); b1.type = "button"; b1.className = "btn"; b1.textContent = L("발사부터 다시 보기");
      b1.addEventListener("click", () => {
        sfx.click(); sim.days = c.t0 + JREF + 2; setSpeed(SIM_SPEEDS.findIndex(s => s[0] === 30));
        const p = worldPos(c.dest); mapState.follow = c.dest; mapState.sel = c.dest; mapState.target = [p[0], p[1]]; mapState.targetH = p[2] || 0;
        mapState.zoom = D0 / 0.35; mapState.anim = null;
        toast(L`${inf.name}의 여정을 ${lau[0]}년부터 다시 봐요 (1초에 한 달)`);
      });
      const b2 = document.createElement("button"); b2.type = "button"; b2.className = "btn primary"; b2.textContent = L("가까이 보기");
      b2.disabled = !craftWorld(c.id, t);
      b2.addEventListener("click", () => { sfx.click(); flyTo(c.dest); });
      if (c.d) row.appendChild(b1);
      if (inf.scope && ALBUM.some(p => p.scope === c.id)) { const b3 = document.createElement("button"); b3.type = "button"; b3.className = "btn"; b3.textContent = L("관측 앨범"); b3.addEventListener("click", () => { sfx.click(); openAlbum(c.id); }); row.appendChild(b3); }
      row.appendChild(b2); box.appendChild(row);
    }
    function showMapInfo(d) {
      if (d && d.craft) { showCraftInfo(d); return; }
      $("map-info").classList.remove("craft");
      const box = $("map-info");
      if (!d) { box.hidden = true; return; }
      box.hidden = false; box.replaceChildren();
      const been = isVisited(d), v = isKnown(d), named = isNamed(d), here = d.id === save.loc, z = zoneOf(d);
      const cv = document.createElement("canvas"); box.appendChild(cv);
      const nm = document.createElement("div"); nm.className = "mi-name"; nm.textContent = named ? d.name : L("미확인 천체"); box.appendChild(nm);
      const sub = document.createElement("div"); sub.className = "mi-sub";
      if (v && !been) sub.textContent = L`${z.name} · ${d.catLabel} · ${shotLabel(d)}, 아직 안 가 본 곳`;
      else if (v) sub.textContent = L`${z.name} · ${d.catLabel} · 이름 ${foundCount(d)}/${d.cards.length} 발견`;
      else if (isCons(d)) sub.textContent = L("밤하늘에서 관측하면 이름이 밝혀져요");
      else if (named) sub.textContent = L`${z.name} · 아직 안 가 본 곳` + (canReach(d) ? "" : ` · ${!spineOK(d) ? voyBlockMsg(d) : d.zi > save.ship.engine ? L`엔진 ${engNo(d.zi)}단계(${ZONES[d.zi].engine}) 필요` : L`항속 거리 ${d.range}단계 필요`}`);
      else if (canReach(d)) sub.textContent = L`${z.name} · 가 보면 정체가 드러나요`;
      else if (!spineOK(d)) sub.textContent = `${z.name} · ${voyBlockMsg(d)}`;   // no ship yet, or not its turn: an upgrade would not help
      else sub.textContent = `${z.name} · ${d.zi > save.ship.engine ? L`엔진 ${engNo(d.zi)}단계(${ZONES[d.zi].engine}) 필요` : L`항속 거리 ${d.range}단계 필요`}`;
      box.appendChild(sub);
      const inf = v && ((LANG === "en" ? window.DEST_INFO_EN : window.DEST_INFO) || {})[d.id];
      if (inf && inf.f) { const f = document.createElement("div"); f.className = "mi-found"; f.textContent = (d.cat === "constellation" ? L("기원: ") : L("발견: ")) + inf.f; box.appendChild(f); }
      const row = document.createElement("div"); row.className = "btn-row";
      if (v && use3D() && d.zi <= 6) { const b = document.createElement("button"); b.type = "button"; b.className = "btn"; b.textContent = L("가까이 보기"); b.addEventListener("click", () => { sfx.click(); flyTo(d); }); row.appendChild(b); }
      if (v) { const b = document.createElement("button"); b.type = "button"; b.className = "btn"; b.textContent = L("기록 보기"); b.addEventListener("click", () => { sfx.click(); openDetail(d); }); row.appendChild(b); }
      if (been && skyJoinHas(d)) { const b = document.createElement("button"); b.type = "button"; b.className = "btn"; b.style.wordBreak = "keep-all"; b.textContent = L("별 이어 보기"); b.addEventListener("click", () => { sfx.click(); skyJoin(d); }); row.appendChild(b); }
      if (been && flyInHas(d)) { const b = document.createElement("button"); b.type = "button"; b.className = "btn"; b.style.wordBreak = "keep-all"; b.textContent = L("들어가 보기"); b.addEventListener("click", () => { sfx.click(); playFlyIn(d); }); row.appendChild(b); }
      const go = document.createElement("button"); go.type = "button"; go.className = "btn primary";
      if (isCons(d)) { go.textContent = L("밤하늘에서 찾기"); go.addEventListener("click", () => { sfx.click(); openSkyView({ focus: d }); }); }
      else if (here) { go.textContent = L("지금 여기 있어요"); go.disabled = true; }
      else if (canReach(d)) { go.textContent = L("출발"); go.addEventListener("click", () => { sfx.click(); startTravel(d); }); }
      else if (!spineOK(d)) { go.textContent = L("퍼즐 풀기"); go.addEventListener("click", () => { sfx.click(); openLobby(); openPreLevel(); }); }
      else { go.textContent = L("정비소로"); go.addEventListener("click", () => { sfx.click(); openShop("upgrade"); }); }
      row.appendChild(go); box.appendChild(row);
      requestAnimationFrame(() => named && !v ? paintBlur(cv, d) : paintBodyThumb(cv, v ? d : null, 0.3, !v));
    }
    // ---- touch / mouse control: 1 finger pans, 2 fingers pinch-zoom + twist-rotate, 2 fingers up/down tilt ----
    const ZMIN = 0.5, ZMAX = 14;
    const mapRect = () => mapCanvas.getBoundingClientRect();
    function keepUnder(sx, sy, change) { // apply a camera change while the map point under (sx, sy) stays put
      if (edgeOn()) { change(); return; }
      const r = mapRect(), W = camera(r.width, r.height).unproj(sx, sy);
      change();
      const W2 = camera(r.width, r.height).unproj(sx, sy);
      mapState.target = [mapState.target[0] + W[0] - W2[0], mapState.target[1] + W[1] - W2[1]];
    }
    function zoomAt(f, sx, sy) {
      const r = mapRect(); if (sx == null) { const c = camera(r.width, r.height); sx = c.cx; sy = c.cy; }
      const z0 = mapState.zoom, nz = Math.max(zMin(), Math.min(zMax(), z0 * f));
      if (use3D() && mapState.follow) { mapState.zoom = nz; if (nz < 1.6) mapState.follow = null; return; }
      if (chainOn() && nz < z0 && nz < 1) mapState.zoom = nz; else keepUnder(sx, sy, () => { mapState.zoom = nz; });
      zoomDrift(z0, nz);
    }
    function panBy(dx, dy) {
      if (Math.abs(dx) + Math.abs(dy) > 0.5) mapState.follow = null;
      if (edgeOn()) {   // slide in the plane of the screen instead
        const r = mapRect(), k = camera(r.width, r.height).k, y = mapState.yaw, cp = Math.cos(mapState.pitch), sp = Math.sin(mapState.pitch);
        mapState.target = [mapState.target[0] + (-dx * Math.cos(y) - dy * Math.sin(y) * cp) / k, mapState.target[1] + (dx * Math.sin(y) - dy * Math.cos(y) * cp) / k]; mapState.targetH = (mapState.targetH || 0) + dy * sp / k; return;
      }
      const r = mapRect(), c = camera(r.width, r.height), a = c.unproj(c.cx, c.cy), b = c.unproj(c.cx + dx, c.cy + dy);
      mapState.target = [mapState.target[0] - (b[0] - a[0]), mapState.target[1] - (b[1] - a[1])];
    }
    const setPitch = (p) => { if (mapState.trackOut) { stopTrack(); return; } mapState.pitch = isFlat() ? 0 : use3Dcam() ? p : Math.max(0, Math.min(PITCH_MAX, p)); sync3dButton(); };   // the 3D maps turn all the way round, under the plane and back over the top
    const pitchNorm = (p) => { p %= TAU; return p > Math.PI ? p - TAU : p <= -Math.PI ? p + TAU : p; };
    const edgeOn = () => use3Dcam() && Math.abs(Math.cos(mapState.pitch)) < 0.35;   // the plane seen nearly from the side: a finger no longer points at a place on it
    const LEVEL = 1.05;   // the slanting view from above that the map opens with
    function levelMap() {
      stopTrack(); let p = pitchNorm(mapState.pitch); if (p < LEVEL - Math.PI) p += TAU; mapState.pitch = p;
      animMap(Object.assign({ pitch: LEVEL }, mapState.follow ? {} : { target: mapState.target.slice(), targetH: 0 }), 700);
    }
    const angDiff = (a, b) => { let d = a - b; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return d; };
    const localXY = (e) => { const r = mapRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    function twoInfo() {
      const [a, b] = [...mapState.ptrs.values()];
      return { mid: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], dist: Math.max(10, Math.hypot(b[0] - a[0], b[1] - a[1])), ang: Math.atan2(b[1] - a[1], b[0] - a[0]) };
    }
    mapCanvas.addEventListener("contextmenu", e => e.preventDefault());
    mapCanvas.addEventListener("pointerdown", e => {
      try { mapCanvas.setPointerCapture(e.pointerId); } catch (_) {}
      mapState.anim = null; replayFrame = false;
      const xy = localXY(e); mapState.ptrs.set(e.pointerId, xy);
      if (mapState.ptrs.size === 1) mapState.gest = { type: "one", start: xy, last: xy, moved: false, rotate: e.button === 2 || e.shiftKey, side: Math.sin(mapState.pitch) < -0.02 ? -1 : 1 };
      else if (mapState.ptrs.size === 2) { const t = twoInfo(); mapState.gest = { type: "two", mode: null, start: t, last: t, moved: true }; }
    });
    mapCanvas.addEventListener("pointermove", e => {
      if (!mapState.ptrs.has(e.pointerId)) return;
      const xy = localXY(e); mapState.ptrs.set(e.pointerId, xy);
      const g = mapState.gest; if (!g) return;
      if (g.type === "one") {
        const dx = xy[0] - g.last[0], dy = xy[1] - g.last[1];
        if (Math.hypot(xy[0] - g.start[0], xy[1] - g.start[1]) > 6) g.moved = true;
        if (g.moved) {
          if ((g.rotate || use3Dcam()) && !isFlat()) {
            if (use3Dcam()) { mapState.yaw -= dx * 0.007 * (g.side || 1); setPitch(mapState.pitch - dy * 0.006); }
            else { const r = mapRect(), c = camera(r.width, r.height); keepUnder(c.cx, c.cy, () => { mapState.yaw += dx * 0.008; }); setPitch(mapState.pitch - dy * 0.006); }
          }
          else panBy(dx, dy);
        }
        g.last = xy;
      } else if (g.type === "two" && mapState.ptrs.size >= 2) {
        const t = twoInfo();
        if (!g.mode) {
          const dd = Math.abs(t.dist - g.start.dist), da = Math.abs(angDiff(t.ang, g.start.ang)) * g.start.dist / 2;
          const mx = t.mid[0] - g.start.mid[0], my = t.mid[1] - g.start.mid[1];
          if (Math.max(dd, da, Math.abs(mx), Math.abs(my)) > 12)
            g.mode = !isFlat() && Math.abs(my) > Math.max(dd, da) * 1.4 && Math.abs(my) > Math.abs(mx) * 1.5 ? "tilt" : "zoom";
        }
        if (g.mode === "tilt") setPitch(mapState.pitch - (t.mid[1] - g.last.mid[1]) * 0.007);
        else if (g.mode === "zoom") {
          if (!(use3D() && mapState.follow)) panBy(t.mid[0] - g.last.mid[0], t.mid[1] - g.last.mid[1]);
          zoomAt(t.dist / g.last.dist, t.mid[0], t.mid[1]);
          if (!isFlat()) { const da = angDiff(t.ang, g.last.ang); keepUnder(t.mid[0], t.mid[1], () => { mapState.yaw += da; }); }
        }
        g.last = t;
      }
    });
    function endPointer(e, cancelled) {
      if (!mapState.ptrs.has(e.pointerId)) return;
      mapState.ptrs.delete(e.pointerId);
      const g = mapState.gest;
      if (mapState.ptrs.size === 1) { const xy = [...mapState.ptrs.values()][0]; mapState.gest = { type: "one", start: xy, last: xy, moved: true }; return; }
      if (mapState.ptrs.size > 0) return;
      mapState.gest = null;
      if (cancelled || !g || g.type !== "one" || g.moved) return;
      const [x, y] = localXY(e);
      let best = null, bd = Infinity;
      for (const n of mapState.nodes) { const dd = Math.hypot(n.x - x, n.y - y); if (dd < (n.r || 26) && dd < bd) { bd = dd; best = n.d; } }
      mapState.sel = best; if (best) sfx.click(); showMapInfo(best);
    }
    twoTaps(mapCanvas, () => voyReplayEnd());
    mapCanvas.addEventListener("pointerup", e => endPointer(e, false));
    mapCanvas.addEventListener("pointercancel", e => endPointer(e, true));
    mapCanvas.addEventListener("wheel", e => {
      e.preventDefault(); mapState.anim = null;
      const [x, y] = localXY(e);
      if (e.shiftKey && !isFlat()) { const r = mapRect(), c = camera(r.width, r.height); keepUnder(c.cx, c.cy, () => { mapState.yaw += e.deltaY * 0.003; }); return; }
      zoomAt(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0018)), x, y);
    }, { passive: false });
    function zoomMap(f) { const nz = Math.max(zMin(), Math.min(zMax(), mapState.zoom * f)); if (mapState.follow && nz < 1.6) mapState.follow = null; animMap({ zoom: nz }, 260); }
    function sync3dButton() {
      const b = $("map-3d"); if (!b) return;
      b.hidden = isFlat();
      const on = Math.abs(pitchNorm(mapState.pitch)) > 0.05;
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.setAttribute("aria-label", on ? L("평면으로 보기") : L("입체로 보기"));
      b.classList.toggle("on", on);
    }
    $("map-ground").addEventListener("click", () => { sfx.click(); const d = mapState.sel && mapState.sel.cat === "constellation" ? mapState.sel : null; openSkyView({ focus: d }); });
    $("map-level").addEventListener("click", () => { sfx.click(); if (!isFlat()) levelMap(); });
    $("map-3d").addEventListener("click", () => {
      sfx.click(); if (isFlat()) return;
      const on = Math.abs(pitchNorm(mapState.pitch)) > 0.05;
      mapState.pitch = pitchNorm(mapState.pitch);
      animMap(on ? { pitch: 0, yaw: Math.round(mapState.yaw / TAU) * TAU } : { pitch: PITCH_DEF[mapState.scale] });
      setTimeout(sync3dButton, 470);
    });
    function setRealScale(on) {
      if (!Space3D.ok || Space3D.real === on) return;
      Space3D.real = on;
      const f = mapState.follow;
      if (f) { const p = worldPos(f); mapState.target = [p[0], p[1]]; mapState.targetH = p[2] || 0; mapState.zoom = flyZoom(f); }
      else { mapState.target = [0, 0]; mapState.targetH = 0; mapState.zoom = on ? 1.1 : 1; }
      mapState.anim = null;
      const b = $("map-real"); b.classList.toggle("on", on); b.setAttribute("aria-pressed", on ? "true" : "false");
    }
    $("map-real").addEventListener("click", () => {
      sfx.click(); setRealScale(!Space3D.real);
      toast(Space3D.real ? L("실제 크기와 거리 비율이에요. 행성도 점보다 작아요 — 천체를 눌러 가까이 가 보세요.") : L("보기 쉬운 비율로 돌아왔어요"));
    });
    // ---- time controls (solar-system map) ----
    function setSpeed(i) {
      mapState.probeSync = false;
      sim.idx = i; if (i > 0) sim.resume = i;
      $("mt-list").hidden = true; $("mt-speed").setAttribute("aria-expanded", "false");
      $("map-time").dataset.t = "";
    }
    $("mt-play").addEventListener("click", () => { sfx.click(); setSpeed(sim.idx === 0 ? (sim.resume || 8) : 0); });
    $("mt-slow").addEventListener("click", () => { sfx.click(); const from = sim.idx || sim.resume || 8; setSpeed(Math.max(1, from - 1)); });
    $("mt-fast").addEventListener("click", () => { sfx.click(); const from = sim.idx || sim.resume || 8; setSpeed(Math.min(SIM_SPEEDS.length - 1, from + 1)); });
    $("mt-now").addEventListener("click", () => { sfx.click(); mapState.probeSync = false; sim.days = (Date.now() - Date.UTC(2000, 0, 1, 12)) / 86400000; sim.moonA = null; if (SIM_SPEEDS[sim.idx][0] < 0) setSpeed(8); toast(L("오늘 날짜로 돌아왔어요")); $("map-time").dataset.t = ""; });
    $("mt-speed").addEventListener("click", () => {
      sfx.click(); const ls = $("mt-list"), open = ls.hidden;
      if (open) {
        // forward speeds first, then rewinds
        const order = [4, 5, 6, 7, 8, 9, 10, 3, 2, 1];
        ls.innerHTML = order.map(i => `<button type="button" data-i="${i}" class="${i === sim.idx ? "on" : ""}${SIM_SPEEDS[i][0] < 0 ? " back" : ""}">${SIM_SPEEDS[i][1]}</button>`).join("");
      }
      ls.hidden = !open; $("mt-speed").setAttribute("aria-expanded", String(open));
    });
    $("mt-list").addEventListener("click", e => { const b = e.target.closest("button[data-i]"); if (!b) return; sfx.click(); setSpeed(+b.dataset.i); });
    $("mt-slow").setAttribute("aria-label", L("시간 느리게 · 되감기")); $("mt-fast").setAttribute("aria-label", L("시간 빠르게"));
    $("map-zoom-in").addEventListener("click", () => { sfx.click(); zoomMap(1.5); });
    $("map-zoom-out").addEventListener("click", () => { sfx.click(); zoomMap(1 / 1.5); });
    $("map-here").addEventListener("click", () => {
      sfx.click(); const d = curDest();
      if (scaleOfDest(d) !== mapState.scale) { setScaleView(scaleOfDest(d)); renderScaleTabs(); showMapInfo(null); }
      else if (use3D()) flyTo(d);
      else mapFocus(d, true);
    });
    $("map-back").addEventListener("click", () => { sfx.click(); if (mapRet) mapToList(); else openLobby(); });
    $("open-map").addEventListener("click", () => { sfx.click(); openMap(); });


    // =====================================================
    // 14. TRAVEL CINEMATIC
    // =====================================================
    const TRAVEL_COL = { chem: "#F6B53C", ion: "#7FD4D8", nuclear: "#A88BE8", fusion: "#FFFFFF", warp: "#9FD8FF", wormhole: "#C8A8FF" };
    let travel = null, travelFF = false;
    // One rule for every scene: it runs faster only while a finger rests on the screen, and goes back to normal when it lifts.
    // A tap never jumps ahead; only the skip button does that.
    // two quick taps on a scene
    function twoTaps(el, go, not) {
      let down = 0, last = -1e9; not = not ? not + ", .lx-guide" : ".lx-guide";
      const d = (e) => { down = e.isPrimary === false || (e.target.closest && e.target.closest(not)) ? 0 : e.timeStamp; };
      const u = (e) => { const n = e.timeStamp;   // when the finger really touched, however late a busy phone gets round to it
        if (!down || n - down > 260) { last = -1e9; return; } if (n - last < 420) { last = -1e9; go(); } else last = n; };
      el.addEventListener("pointerdown", d, true); el.addEventListener("pointerup", u, true);
      return () => { el.removeEventListener("pointerdown", d, true); el.removeEventListener("pointerup", u, true); };
    }
    function holdFF(el, set, when, not) {
      let id = null, timer = 0;
      const off = () => { if (id == null) return; id = null; clearTimeout(timer); set(false); };
      el.addEventListener("pointerdown", e => {
        if (id != null || !when() || (not && e.target.closest && e.target.closest(not))) return;
        id = e.pointerId; timer = setTimeout(() => { if (id != null && when()) set(true); }, 180);
      }, true);
      const up = e => { if (e.pointerId === id) off(); };
      addEventListener("pointerup", up, true); addEventListener("pointercancel", up, true); addEventListener("blur", off);
      document.addEventListener("visibilitychange", () => { if (document.hidden) off(); });
      return off;
    }
    const travelStars = Array.from({ length: 200 }, () => ({ a: Math.random() * TAU, d: Math.random(), s: 0.4 + Math.random() }));
    function startTravel(dest) {
      const from = curDest();
      if (!dest || dest.id === from.id) return;
      if (!canReach(dest) && !isVisited(dest)) { toast(voyBlockMsg(dest)); return; }
      if (!canReach(dest) && isVisited(dest) && dest.zi > save.ship.engine) { toast(L("엔진이 부족해요.")); return; }
      closeModal("detail-modal"); closeModal("atlas-modal");
      const engineZone = ZONES[Math.min(save.ship.engine, ZONES.length - 1)];
      const style = engineZone.style;
      const span = travelSpan(from, dest);
      const in3 = Space3D.ok && !Space3D.mapFailed && from.zi <= 6 && dest.zi <= 6 && Space3D.mapReady(mapGL);
      if (in3 && Space3D.real) setRealScale(false);
      travel = { from, to: dest, start: performance.now(), dur: in3 ? 11000 : 4300, el: 0, last: 0, style, span, done: false, in3 };
      $("travel-engine").textContent = engineZone.engine;
      $("travel-to").textContent = `${from.name} → ${isNamed(dest) ? dest.name : L("미확인 천체")}`;
      $("travel").classList.add("show");
      sfx.warp(); warpSpeed = 14;
    }
    function finishTravel() {
      if (!travel || travel.done) return;
      travel.done = true;
      const dest = travel.to;
      $("travel").classList.remove("show");
      const first = !isVisited(dest);
      save.loc = dest.id;
      if (first) { save.visited.push(dest.id); track("newdest"); }
      const lt = first && modLv("lander") ? moduleNames(dest, 2 * modLv("lander")) : null;
      const va = voyOnArrive(dest), vSteps = va.entered ? [va.entered.key, ...voyNormalize()] : [];
      persistSave();
      travel = null;
      const after = async () => {
        if (first && BH_FILM[dest.id] && !(save.voy.seen || {})["bh_" + dest.id]) await playBlackHole(dest.id, true);
        else if (first && flyInHas(dest) && save.launchFilm !== "off" && !(save.voy.seen || {})["fly_" + dest.id]) await playFlyIn(dest, true);
        else if (first && skyJoinHas(dest) && !storyOff()) await skyJoin(dest);
        openLobby();
        for (const k of vSteps) await voyStoryFor(k);
        if (lt) toast(lt.k ? L`착륙 장치로 ${dest.name}에서 이름 ${lt.k}개를 찾았어요` + bonusText(lt) : L`착륙 탐사 완료 · 탐사 포인트 +${lt.tp}`);
        if (va.added.length) toast(L`${dest.name} 주변에서 신호 ${va.added.length}곳이 잡혔어요`);
        updateLobby();
      };
      if (first) showArrival(dest, after);
      else { after(); toast(L`${dest.name}에 도착했어요.`); }
    }
    $("travel-skip").addEventListener("click", () => { sfx.click(); finishTravel(); });
    twoTaps($("travel"), () => { if (travel) finishTravel(); }, "#travel-skip");
    holdFF($("travel"), (on) => { travelFF = on; $("travel").classList.toggle("ff", on); }, () => !!travel, "#travel-skip");
    // ---- cinematic 3D flight: zoom in on the departure body, swing behind the ship, warp, arrive and enter orbit ----
    const travelCam = { look: null, pos: null, up: null, fov: 42, ship: null, follow: null, zoom: 1 };
    const smooth01 = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
    const V = { add: (a, b) => [a[0] + b[0], a[1] + b[1], (a[2] || 0) + (b[2] || 0)], sub: (a, b) => [a[0] - b[0], a[1] - b[1], (a[2] || 0) - (b[2] || 0)],
      mul: (a, k) => [a[0] * k, a[1] * k, (a[2] || 0) * k], len: (a) => Math.hypot(a[0], a[1], a[2] || 0), lerp: (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, (a[2] || 0) + ((b[2] || 0) - (a[2] || 0)) * k] };
    V.norm = (a) => { const l = V.len(a) || 1; return V.mul(a, 1 / l); };
    // orbit-camera parameters -> position / look / up in map-world coordinates
    function orbitView(st) {
      const dist = D0 / st.zoom, a = st.yaw, p = st.pitch, T0 = [st.target[0], st.target[1], st.targetH || 0];
      return { pos: [T0[0] + Math.sin(a) * dist * Math.sin(p), T0[1] + Math.cos(a) * dist * Math.sin(p), T0[2] + dist * Math.cos(p)], look: T0,
        up: [-Math.sin(a) * Math.cos(p), -Math.cos(a) * Math.cos(p), Math.sin(p)] };
    }
    const blendView = (a, b, k) => ({ pos: V.lerp(a.pos, b.pos, k), look: V.lerp(a.look, b.look, k), up: V.norm(V.lerp(a.up, b.up, k)) });
    function travelPhaseU(t) {
      // fraction of the path covered
      if (t < 0.27) return 0;
      if (t < 0.36) return 0.015 * Math.pow((t - 0.27) / 0.09, 2);
      if (t < 0.41) return 0.015 + 0.045 * Math.pow((t - 0.36) / 0.05, 2);
      if (t < 0.72) return 0.06 + 0.88 * smooth01((t - 0.41) / 0.31);
      if (t < 0.78) return 0.94 + 0.045 * smooth01((t - 0.72) / 0.06);
      if (t < 0.9) return 0.985 + 0.015 * smooth01((t - 0.78) / 0.12);
      return 1;
    }
    function renderTravel3D(ctx, w, h, now, T, t, col, speed) {
      tickSim(now);
      const A = worldPos(T.from), B = worldPos(T.to), rA = Space3D.r3(T.from.id), rB = Space3D.r3(T.to.id);
      if (!T.init) {
        const fromMap = $("map-screen").classList.contains("active");
        T.startView = orbitView(fromMap && mapState.scale === "solar" ? mapState : lobbyCam);
        const d0 = V.sub(B, A); T.yawC = Math.atan2(-d0[0], -d0[1]);
        T.size = Math.max(0.0007, Math.min(0.006, rA * 0.3));
        T.init = true;
      }
      const dAB = V.norm(V.sub(B, A)), dLen = V.len(V.sub(B, A)), S = T.size, UP = [0, 0, 1];
      const P0 = V.add(V.add(A, V.mul(dAB, rA * 1.9)), [0, 0, rA * 0.35]);
      const P1 = V.sub(B, V.mul(dAB, rB * 5 + S * 6));
      const uP = travelPhaseU(t);
      const path = (k) => V.add(V.lerp(P0, P1, k), [0, 0, Math.sin(Math.PI * k) * dLen * 0.035]);
      let shipPos = path(uP);
      const ahead = path(Math.min(1, uP + 0.004)), dirT = V.len(V.sub(ahead, shipPos)) > 1e-9 ? V.norm(V.sub(ahead, shipPos)) : dAB;
      const dirS = V.norm(V.lerp(dirT, V.norm(V.sub(B, shipPos)), 0.65));   // nose kept on the destination
      // camera
      const closeView = orbitView({ target: [A[0], A[1]], targetH: A[2] || 0, zoom: D0 / (rA * 7.5), yaw: T.yawC + 1.0, pitch: 1.2 });
      const chase = (p, d, back, high, fwd) => ({ pos: V.add(V.sub(p, V.mul(d, S * back)), V.mul(UP, S * high)), look: V.add(p, V.mul(d, S * fwd)), up: UP });
      const arriveView = orbitView({ target: [B[0], B[1]], targetH: B[2] || 0, zoom: flyZoom(T.to) * 0.85, yaw: T.yawC + 0.8 + (t - 0.88) * 2.4, pitch: 1.12 });
      let view, fov = 42, thrust = 0.05, shake = 0;
      if (t < 0.13) view = blendView(T.startView, closeView, easeInOutQuad(t / 0.13));
      else if (t < 0.27) view = blendView(closeView, chase(shipPos, dirS, 6, 1.8, 8), easeInOutQuad((t - 0.13) / 0.14));
      else if (t < 0.88) {
        const warpK = t < 0.36 ? 0 : t < 0.41 ? smooth01((t - 0.36) / 0.05) : t < 0.72 ? 1 : t < 0.78 ? 1 - smooth01((t - 0.72) / 0.06) : 0;
        view = chase(shipPos, dirS, 6 + warpK * 3, 1.8 - warpK * 0.6, 8);
        if (t > 0.7) view.look = V.lerp(view.look, B, smooth01((t - 0.7) / 0.18) * 0.85);   // look up at the destination as we drop out of warp
        fov = 42 + 34 * warpK; thrust = t < 0.36 ? 0.3 + 0.7 * smooth01((t - 0.27) / 0.09) : t < 0.78 ? 1 : 0.35;
        shake = (t < 0.41 && t > 0.3 ? 0.25 : 0) + warpK * 0.15;
      } else {
        const k = easeInOutQuad((t - 0.88) / 0.12);
        view = blendView(chase(shipPos, dirS, 6, 1.8, 8), arriveView, k); thrust = 0.2 * (1 - k);
      }
      if (shake) { const j = S * shake; view.pos = V.add(view.pos, [(Math.random() - 0.5) * j, (Math.random() - 0.5) * j, (Math.random() - 0.5) * j]); }
      const sk = getSkin();
      Object.assign(travelCam, { pos: view.pos, look: view.look, up: view.up, fov,
        ship: { pos: shipPos, dir: dirS, size: S * 1.8, thrust, hull: sk.hull, trim: sk.trim, flame: col, tier: save.fleet.tier, mods: save.fleet.mods[save.fleet.tier], warp: t > 0.38 && t < 0.76, roll: t > 0.27 && t < 0.88 ? Math.sin(now * 0.002) * 0.08 : 0 } });
      const { cam } = draw3DScene(now, T.to, travelCam, w, h, new Set([T.to.id]));
      ctx.drawImage(mapGL, 0, 0, w, h);
      // ---- warp effects ----
      const warp = t < 0.36 ? 0 : t < 0.41 ? smooth01((t - 0.36) / 0.05) : t < 0.72 ? 1 : t < 0.78 ? 1 - smooth01((t - 0.72) / 0.06) : 0;
      const vp = cam.proj(V.add(shipPos, V.mul(dirS, S * 400)));
      const cx = vp[2] ? vp[0] : w / 2, cy = vp[2] ? vp[1] : h / 2, R = Math.hypot(w, h) * 0.7;
      const streak = Math.max(warp, t > 0.27 && t < 0.88 ? 0.18 : 0);
      if (streak > 0.01) {
        ctx.save(); ctx.globalCompositeOperation = "lighter";
        for (const st of travelStars) {
          st.d += (0.004 + streak * 0.045) * st.s;
          if (st.d > 1) { st.d = 0.03 + Math.random() * 0.1; st.a = Math.random() * TAU; }
          const r1 = st.d * st.d * R, len = (12 + 160 * warp) * st.d * st.s + 1;
          ctx.strokeStyle = st.s > 1.15 ? col : "#DCE6FF"; ctx.globalAlpha = Math.min(1, 0.25 + streak * 0.75) * Math.min(1, st.d * 3);
          ctx.lineWidth = 0.6 + st.d * 1.6;
          ctx.beginPath(); ctx.moveTo(cx + Math.cos(st.a) * r1, cy + Math.sin(st.a) * r1); ctx.lineTo(cx + Math.cos(st.a) * (r1 + len), cy + Math.sin(st.a) * (r1 + len)); ctx.stroke();
        }
        if (warp > 0.05) {
          // tunnel rings rushing past
          for (let i = 0; i < 8; i++) {
            const k = ((now * 0.0016 + i / 8) % 1), rr = k * k * R;
            ctx.globalAlpha = 0.28 * warp * (1 - k);
            ctx.strokeStyle = T.style === "wormhole" ? (i % 2 ? "#C8A8FF" : "#7FD4D8") : col; ctx.lineWidth = 1 + 5 * k;
            ctx.beginPath();
            if (T.style === "wormhole") ctx.ellipse(cx, cy, rr, rr * 0.7, now * 0.002 + i, 0, TAU); else ctx.arc(cx, cy, rr, 0, TAU);
            ctx.stroke();
          }
          const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.35);
          g.addColorStop(0, `rgba(230,240,255,${(0.35 * warp).toFixed(3)})`); g.addColorStop(1, "rgba(0,0,0,0)");
          ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
          // vignette that pulls the eye to the centre
          const vg = ctx.createRadialGradient(cx, cy, R * 0.25, cx, cy, R * 0.9);
          vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, `rgba(8,20,48,${(0.55 * warp).toFixed(3)})`);
          ctx.globalCompositeOperation = "source-over"; ctx.fillStyle = vg; ctx.fillRect(0, 0, w, h);
        }
        ctx.restore();
      }
      // entry / exit flashes
      const flash = Math.max(0, 1 - Math.abs(t - 0.385) / 0.022) + Math.max(0, 1 - Math.abs(t - 0.745) / 0.02) * 0.8;
      if (flash > 0) { ctx.fillStyle = `rgba(235,245,255,${Math.min(0.9, flash).toFixed(3)})`; ctx.fillRect(0, 0, w, h); }
      if (!T.flashed1 && t > 0.37) { T.flashed1 = true; sfx.warp(); haptic(40); }
      if (!T.flashed2 && t > 0.735) { T.flashed2 = true; haptic(30); }
      // names of bodies outside warp
      if (warp < 0.2) {
        ctx.font = "600 11px Pretendard Variable, sans-serif"; ctx.textAlign = "center";
        for (const d of [T.from, T.to]) {
          const q = cam.proj(worldPos(d)); if (!q[2] || q[0] < 0 || q[0] > w || q[1] < 40 || q[1] > h - 40) continue;
          const qr = cam.pxR(Space3D.r3(d.id), q);
          ctx.fillStyle = d === T.to ? "#86B6FF" : "#F2F4F8";
          ctx.fillText(d === T.to && !isNamed(d) ? L("미확인 천체") : d.name, q[0], q[1] + Math.max(10, qr * 1.08) + 13);
        }
        ctx.textAlign = "start";
      }
      T.u = uP;
    }
    function renderTravel(now) {
      const s = sizeCanvas($("travel-canvas")); if (!s) return;
      const { ctx, w, h } = s;
      const T = travel; T.el += Math.min(100, Math.max(0, now - (T.last || now))) * (travelFF ? 3 : 1); T.last = now;
      const t = T.frozen != null ? T.frozen : Math.min(1, T.el / T.dur);
      const col = TRAVEL_COL[T.style] || "#FFFFFF";
      const speed = t < 0.2 ? t / 0.2 : t > 0.78 ? Math.max(0, (1 - t) / 0.22) : 1;
      if (T.in3) {
        renderTravel3D(ctx, w, h, now, T, t, col, speed);
        const shown3 = T.span.total * (T.u || 0);
        $("travel-dist").textContent = T.span.fmt(shown3);
        if (t >= 1) finishTravel();
        return;
      }
      ctx.fillStyle = "#03060F"; ctx.fillRect(0, 0, w, h);
      const cx = w / 2, cy = h * 0.42, R = Math.hypot(w, h) * 0.6;
      // streaking stars
      for (const st of travelStars) {
        st.d += (0.002 + speed * (T.style === "warp" || T.style === "wormhole" ? 0.03 : 0.012)) * st.s;
        if (st.d > 1) { st.d = 0.02; st.a = Math.random() * TAU; }
        const r1 = st.d * st.d * R, len = (T.style === "warp" ? 90 : T.style === "wormhole" ? 40 : 30) * speed * st.d + 1.5;
        ctx.strokeStyle = (st.s > 1.1 ? col : "#E2EAFF") + (speed > 0.3 ? "cc" : "88"); ctx.lineWidth = 1 + st.d;
        ctx.beginPath(); ctx.moveTo(cx + Math.cos(st.a) * r1, cy + Math.sin(st.a) * r1); ctx.lineTo(cx + Math.cos(st.a) * (r1 + len), cy + Math.sin(st.a) * (r1 + len)); ctx.stroke();
      }
      if (T.style === "warp") {
        for (let i = 0; i < 6; i++) {
          const k = ((now * 0.0012 * (0.4 + speed) + i / 6) % 1);
          ctx.strokeStyle = `rgba(159,216,255,${(0.35 * (1 - k) * speed).toFixed(2)})`; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(cx, cy, k * k * R * 0.8, 0, TAU); ctx.stroke();
        }
      } else if (T.style === "wormhole") {
        ctx.save(); ctx.translate(cx, cy);
        for (let i = 0; i < 9; i++) {
          const k = ((now * 0.0008 + i / 9) % 1);
          ctx.save(); ctx.rotate(now * 0.002 + i * 0.7);
          ctx.strokeStyle = i % 2 ? `rgba(200,168,255,${(0.6 * (1 - k)).toFixed(2)})` : `rgba(127,212,216,${(0.5 * (1 - k)).toFixed(2)})`;
          ctx.lineWidth = 3 * (1 - k) + 0.5;
          ctx.beginPath(); ctx.ellipse(0, 0, (1 - k) * R * 0.7, (1 - k) * R * 0.45, 0, 0, TAU); ctx.stroke();
          ctx.restore();
        }
        ctx.restore();
      }
      // origin recedes, destination approaches
      if (t < 0.4) { const k = t / 0.4; ctx.globalAlpha = 1 - k; drawCelestial(ctx, cx, h * (0.95 + k * 0.4), Math.min(w, h) * (0.45 - k * 0.3), T.from, now); ctx.globalAlpha = 1; }
      if (t > 0.55) {
        const k = (t - 0.55) / 0.45, e = easeOutCubic(k);
        ctx.globalAlpha = Math.min(1, k * 2);
        const vis = isVisited(T.to) ? T.to : { ...T.to, render: T.to.render === "constellation" ? "constellation" : T.to.render };
        drawCelestial(ctx, cx, cy, Math.min(w, h) * (0.02 + 0.2 * e), vis, now);
        ctx.globalAlpha = 1;
      }
      // ship with engine-coloured exhaust
      const shipY = h * 0.66 + Math.sin(now * 0.004) * 4;
      drawPlayerShip(ctx, cx, shipY, -Math.PI / 2, 2.1, { ...getSkin(), flame: col }, now, 1);
      if (T.style === "ion" || T.style === "nuclear" || T.style === "fusion") {
        const g = ctx.createLinearGradient(cx, shipY + 20, cx, h);
        g.addColorStop(0, col + "aa"); g.addColorStop(1, col + "00");
        ctx.fillStyle = g; ctx.fillRect(cx - 3, shipY + 18, 6, h - shipY);
      }
      const shown = T.span.total * (t < 0.15 ? 0 : Math.min(1, easeInOutQuad((t - 0.15) / 0.75)));
      $("travel-dist").textContent = T.span.fmt(shown);
      if (t >= 1) finishTravel();
    }

    // =====================================================
    // 15. ARRIVAL
    // =====================================================
    let arrival = null;
    function showArrival(body, done) {
      const el = $("arrival");
      $("arrival-kicker").textContent = L`${zoneOf(body).name} · 새 천체 도착`;
      $("arrival-name").textContent = body.name;
      $("arrival-en").textContent = LANG === "en" ? body.dist : `${body.en} · ${body.dist}`;
      $("arrival-fact").textContent = body.fact;
      $("arrival-go").textContent = body.cards.length ? L`탐사 시작 · 이름 ${body.cards.length.toLocaleString()}개` : L("탐사 시작");
      el.classList.remove("show"); void el.offsetWidth; el.classList.add("show");
      arrival = { body, start: performance.now(), done };
      applySkyMood(body); music.setChapter(body.order); sfx.warp(); warpSpeed = 20;
    }
    $("arrival-go").addEventListener("click", () => {
      sfx.click(); $("arrival").classList.remove("show");
      const d = arrival && arrival.done; arrival = null; if (d) d();
    });
    function renderArrival(now) {
      const s = sizeCanvas($("arrival-canvas")); if (!s) return;
      const { ctx, w, h } = s; ctx.clearRect(0, 0, w, h);
      const t = Math.min(1, (now - arrival.start) / 1800), e = easeOutCubic(t);
      const pr = Math.min(w * 0.32, h * 0.22) * (0.15 + 0.85 * e);
      ctx.globalAlpha = Math.min(1, t * 2.5);
      drawCelestial(ctx, w / 2, h * 0.36, pr, arrival.body, now);
      ctx.globalAlpha = 1;
      const a = now * 0.0006;
      const ox = Math.cos(a) * pr * 1.7, oy = Math.sin(a) * pr * 0.45;
      if (t > 0.6) drawPlayerShip(ctx, w / 2 + ox, h * 0.36 + oy, a + Math.PI / 2 + 0.3, 1.3, getSkin(), now);
    }

    // =====================================================
    // 16. PRE-LEVEL / LAUNCH / RESULT
    // =====================================================
    const preSel = { laser: false, plusMoves: false, blackhole: false };
    function openPreLevel() {
      if (homeDue()) { coachHome().then(() => { if ($("lobby-screen").classList.contains("active")) openPreLevel(); }); return; }   // the home screen is shown round first
      const level = save.level, d = curDest();
      const c = getLevelConfig(level, d);
      const vg = voyGoal();
      $("pre-sector").textContent = c.sent ? L`${c.sent.year}년 · ${DEST_MAP[c.sent.id].name}` : L`${d.name} 궤도 · ${zoneOf(d).name}`;
      if (vg.sub) { const n = document.createElement("div"); n.textContent = vg.sub; $("pre-sector").appendChild(n); }
      const kind = (c.hist ? L(" · 역사 임무") : c.isBoss ? L(" · 보스") : c.shower ? L(" · 유성우 보너스") : c.hard ? L(" · 어려운 판") : "");
      const ti = $("pre-title"); ti.textContent = L`레벨 ${level.toLocaleString()}`;
      if (kind) { const k = document.createElement("span"); k.className = "pre-kind"; k.textContent = kind.replace(/^[ ·]+/, ""); ti.append(" ", k); }
      const pg = $("pre-goals"); pg.replaceChildren();
      // each goal as a picture, how many, and what; the moves stand beside them as a plain number
      const was = cfg; cfg = c;   // names and pictures of a boss come from the level being shown, not the last one played
      for (const g of c.goals) {
        const el = document.createElement("div"), n = document.createElement("b"), t = document.createElement("small"); el.className = "pg";
        n.className = "tnum"; n.textContent = g.target.toLocaleString(); t.textContent = GOAL_LABEL[g.type](g); el.append(goalIcon(g), n, t); pg.appendChild(el);
      }
      cfg = was;
      const mv = document.createElement("div"); mv.className = "pg moves"; mv.setAttribute("aria-label", L`이동 ${c.moves}회`);
      { const n = document.createElement("b"), t = document.createElement("small"); n.className = "tnum"; n.textContent = c.moves; t.textContent = L("이동"); mv.append(n, t); } pg.appendChild(mv);
      $("pre-best").textContent = c.intro ? MECH_TIPS[c.intro] : (foundCount(d) < d.cards.length ? L`깨면 ${d.name}의 이름 붙은 천체를 ${perLevel(d) > 1 ? L`약 ${perLevel(d).toLocaleString()}개` : L("하나")} 발견해요.` : save.voy.act === 3 ? L("이곳의 이름은 모두 찾았어요. 탐사 포인트를 모아 다음 목적지로 가 보세요.") : L("이곳의 이름은 모두 찾았어요. 깨면 탐사 포인트를 받아요."));
      const skM = save.lastRes === "fail" ? 0 : Math.min(3, Math.floor((save.streak || 0) / 2));   // the same moves the level will start with (see launchLevel)
      $("pre-stars").textContent = L`별 3개: 이동 ${starNeed(3, c.moves + skM + stuckMoves() + (preSel.plusMoves ? 3 : 0))}회 이상 남기기`;
      const g = $("booster-grid"); g.replaceChildren();
      for (const [key, label] of [["laser", L("탐사선 2개")], ["plusMoves", L("이동 +3")], ["blackhole", L("초신성")]]) {
        const n = save.boosters[key] || 0;
        if (preSel[key] && n <= 0) preSel[key] = false;
        const b = document.createElement("button"); b.type = "button";
        b.className = "booster" + (preSel[key] ? " on" : "") + (n <= 0 ? " empty" : "");
        const pc = document.createElement("span"); pc.className = "bp"; pc.appendChild(rewardPic(key, 46));
        const ct = document.createElement("span"); ct.className = "count tnum"; if (preSel[key]) ct.innerHTML = CHECK_SVG; else ct.textContent = n;
        pc.appendChild(ct); const lb = document.createElement("small"); lb.textContent = label; b.append(pc, lb); b.setAttribute("aria-label", L`${label} · 보유 ${n}`);
        b.setAttribute("aria-pressed", preSel[key] ? "true" : "false");
        b.addEventListener("click", () => { if (n <= 0) { toast(L("정비소 보급품에서 살 수 있어요.")); return; } sfx.click(); preSel[key] = !preSel[key]; openPreLevel(); });
        g.appendChild(b);
      }
      // hearts: start costs one (given back on a clear); with none left, wait or trade antimatter for one
      heartsTick();
      const ps = $("pre-start"), noHeart = !heartFree() && save.hearts.n <= 0;
      ps.dataset.buy = noHeart ? "1" : "";
      $("pre-start-t").textContent = noHeart ? (save.am >= HEART_PRICE ? L`하트 1개 받기 · 반물질 ${HEART_PRICE}` : L`다음 하트까지 ${mmss(heartLeftMs())}`) : L("출발");
      ps.disabled = noHeart && save.am < HEART_PRICE;
      const skN = save.lastRes === "fail" ? 0 : (save.streak || 0);
      $("pre-hearts").textContent = (c.hard ? L("깨면 반물질 100 · ") : "") + (skN >= 2 ? L`${skN}연승 중 · ` : "") + (stuckMoves() ? L`${stuckN()}번 막힌 판 · 이동 +${stuckMoves()}` + " · " : "") + (heartFree() ? L`처음 ${FREE_LV}판은 하트가 줄지 않아요` : L`하트 ${save.hearts.n}/${heartMax()} · 실패하면 1개가 줄어요` + (save.hearts.n < heartMax() && !ps.disabled ? L` · 다음 하트 ${mmss(heartLeftMs())}` : ""));
      openModal("pre-modal");
    }
    $("pre-start").addEventListener("click", () => {
      if ($("pre-start").dataset.buy) {
        if (save.am < HEART_PRICE) return;
        save.am -= HEART_PRICE; save.hearts.n = Math.min(heartMax(), save.hearts.n + 1); persistSave(); syncWallet(); sfx.coin(); toast(L("하트 1개를 받았어요")); openPreLevel(); return;
      }
      if (!heartsStake()) { openPreLevel(); return; }
      syncWallet();
      closeModal("pre-modal");
      const used = {};
      for (const k in preSel) if (preSel[k] && save.boosters[k] > 0) { save.boosters[k]--; used[k] = true; preSel[k] = false; }
      persistSave(); launchLevel(used);
    });
    $("launch-btn").addEventListener("click", () => { sfx.click(); openPreLevel(); });

    let warpTimer = null;
    function playWarp(caption) {
      const w = $("warp"); $("warp-caption").textContent = caption;
      w.classList.remove("active"); void w.offsetWidth; w.classList.add("active");
      warpSpeed = 12; clearTimeout(warpTimer); warpTimer = setTimeout(() => w.classList.remove("active"), 1350);
    }
    function launchLevel(boosters = {}) {
      speedScale = SPEED_MAP[save.speed] || 1;   // never carry a slow-motion beat into a new level
      const d = curDest();
      cfg = PH ? photoConfig() : getLevelConfig(save.level, d);
      lobbyBody = d; applySkyMood(d);
      showScreen("game-screen"); $("game-screen").classList.toggle("photo", !!cfg.photo);
      // win streak: a few extra moves (the board itself always starts without special blocks)
      if (save.lastRes === "fail") save.streak = 0;
      const sk = cfg.photo ? 0 : save.streak || 0, skMoves = Math.min(3, Math.floor(sk / 2)), help = cfg.photo ? 0 : stuckMoves(); stuckCounted = false;   // the help never meets a streak: a failure ends the streak, a clear ends the help
      movesTotal = cfg.moves + (boosters.plusMoves ? 3 : 0) + skMoves + help; movesLeft = movesTotal;
      progress = { energy: 0, gems: {}, ice: 0, rock: 0, lock: 0, probe: 0, cloud: 0, fog: 0, boss: 0, mission: 0, alien: 0, foe: 0 };
      fever = 0; score = 0; selected = null; drag = null; busy = false; roundEnded = false; askDone(); hintPair = []; armedTool = null; contCount = 0;
      resizeBoard(); buildBoard();
      const free = [];
      for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) if (inBoard(r, c) && isMatchable(grid[r][c]) && !grid[r][c].locked) free.push(grid[r][c]);
      const pickFree = () => free.splice(Math.floor(Math.random() * free.length), 1)[0];
      if (boosters.laser) for (let i = 0; i < 2 && free.length; i++) pickFree().special = i ? "column" : "row";
      if (boosters.blackhole && free.length) pickFree().special = "rainbow";
      const ev = eventFor(d);
      if (ev && ev.kind === "meteor") for (let i = 0; i < 4 && free.length; i++) { const t = pickFree(); t.kind = "rock"; t.hp = 1; t.special = null; }
      drawGameSky(sentDest(), ev); tripStart();
      setTimeout(() => warmDisc(d, resultWorldPx()), 1800);   // the big globe for the end of the level
      updateHUD(); syncTools();
      let tip = L`${sentDest().name} 궤도에서 탐사 중이에요. 같은 색 3개를 맞추세요.`;
      if (cfg.level === 1) tip = L("천체를 옆 칸으로 밀어 같은 색 3개를 맞추세요. 4개는 탐사선, 2×2는 인공위성이 됩니다.");
      else if (cfg.intro) tip = MECH_TIPS[cfg.intro];
      else if (cfg.level === 6) tip = MECH_TIPS.shape;
      else if (cfg.isBoss && !cfg.boss) tip = L("보스 레벨이에요. 특수 블록을 서로 바꾸면 훨씬 강해집니다.");
      const wk = cfg.boss ? cfg.boss.kind : cfg.world;
      // new things are taught by lessonLevel (p7c_lesson.js); this line stays under the board all the while, so the way to beat it comes before the kind of level
      let how = !!cfg.intro; const wt = cfg.boss ? WORLD_TIPS[wk] : placeTip(wk); if (wt && !cfg.intro) { tip = wt; how = true; }
      if (cfg.mission && !cfg.hist) { tip = MISSION_TIP[cfg.mission.kind]; how = true; }
      if (!how && cfg.shower) tip = L("유성우 보너스 판이에요. 판을 하는 동안 특수 블록이 쏟아져요!");
      else if (!how && cfg.hard && !cfg.isBoss) tip = L("어려운 판이에요. 깨면 반물질 100개와 서브 퍼즐 이동을 더 받아요.");
      if (cfg.hist) tip = HIST_MISSIONS[cfg.hist].tip;
      if (sk >= 2) setTimeout(() => toast(L`${sk}연승 · 이동 +${skMoves}`), 700);
      else if (help) { const say = L`${stuckN()}번 막힌 판 · 이동 +${help}`; setTimeout(() => toast(say), 700); }
      if (cfg.trip && cfg.trip.tip && !cfg.hist) tip = how ? tip : cfg.trip.tip;
      setStatus(tip); resetHintTimer();
      const seen = () => Object.keys(save.seenWorld).length + Object.keys(save.voy.seen || {}).length, had = seen();
      histIntro(); if (!cfg.photo) { beingIntro(); lessonLevel(coachLevel(), seen() > had); } else lessonLevel();
      playWarp(cfg.trip ? cfg.trip.title : L`${d.name} · 레벨 ${cfg.level.toLocaleString()}`);
      if (cfg.boss) { const bn = BOSS[cfg.boss.kind]; setTimeout(() => banner(L`보스 · ${bn.name}`, bn.col), 900); }
      else if (cfg.shower) setTimeout(() => banner(L("유성우 보너스!"), "#F0D394"), 900);
      else if (cfg.hard && !cfg.isBoss) setTimeout(() => banner(L("어려운 판"), "#EE8A7A"), 900);
    }

    let finaleOn = false, gameFF = false;
    // holding a finger anywhere on the puzzle screen runs a move's scenes (2x) and the closing fireworks (3x) faster
    holdFF($("game-screen"), (on) => { gameFF = on; setFast(on, finaleOn ? 3 : 2); }, () => finaleOn || (busy && !roundEnded));
    // two quick taps anywhere once the goals are met: on to the result
    { let down = 0, last = -1e9;
      $("game-screen").addEventListener("pointerdown", (e) => { down = e.isPrimary === false ? 0 : e.timeStamp; }, true);
      $("game-screen").addEventListener("pointerup", (e) => {
        const n = e.timeStamp; if (!down || n - down > 260 || roundEnded || cfg.photo || !(finaleOn || (busy && allGoalsDone()))) { last = -1e9; return; }
        if (n - last < 420) { last = -1e9; leavePuzzle(); } else last = n;
      }, true); }
    async function finaleFireworks() {
      const n = Math.min(movesLeft, 8); if (n <= 0) return;
      finaleOn = true; if (gameFF) setFast(true, 3); banner(L("남은 이동 → 불꽃놀이!"), "#F0D394"); setStatus(L("화면을 두 번 터치하면 바로 넘어가요. 누르고 있으면 빨라져요."));
      const pick = (k) => {
        const cand = [];
        for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) { const t = grid[r][c]; if (t && inBoard(r, c) && isMatchable(t) && !t.locked && !t.special) cand.push([r, c]); }
        for (let i = cand.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [cand[i], cand[j]] = [cand[j], cand[i]]; }
        return cand.slice(0, k);
      };
      const arm = (cells) => { for (const [r, c] of cells) { grid[r][c].special = Math.random() < 0.5 ? "row" : "column"; grid[r][c].scaleX = grid[r][c].scaleY = 1.4; } movesLeft -= cells.length; score += 120 * cells.length; updateHUD(); };
      await wait(dur(500));
      let left = n;
      while (left > 0) {
        const cells = pick(Math.min(3, left));   // three at a time: the same speed, a third of the waiting
        if (!cells.length) break;
        arm(cells); left -= cells.length;
        await wait(dur(140));
        try { await resolveCascade(new Set(cells.map(([r, c]) => K(r, c))), [], [], false, true); } catch (e) {}
        busy = true; if (gameFF) setFast(true, 3);   // the end of each cascade puts the clock back to normal
      }
      finaleOn = false; setFast(false);
    }
    // the world at the top of the result: whole for things that are not a ball, otherwise so large that its top runs off the screen
    const resultWorldPx = () => { const wide = innerWidth >= 700 && innerHeight >= 900, w = wide ? Math.min(innerWidth, innerHeight * 0.6) : Math.min(innerWidth * 1.1, innerHeight * 0.56); return Math.round(Math.round(w) * 0.94 * Math.min(3, window.devicePixelRatio || 1)); };
    function paintResultWorld(d) {
      const hero = $("result-modal").querySelector(".rs-hero"), cv = $("result-world");
      const whole = d.id === "saturn" || !(d.cat === "planet" || d.cat === "moon"); hero.classList.toggle("whole", whole);
      paintWorld(cv, d, 0, whole ? (d.id === "saturn" ? 0.62 : 0.72) : 1);
    }
    const resultPart = (k, n) => { const e = document.createElement("div"), b = document.createElement("b"), s = document.createElement("small"); b.className = "tnum"; b.textContent = "+" + n.toLocaleString(); s.textContent = rewardParts(k, n)[0]; e.append(rewardPic(k, 44), b, s); return e; };
    const resultLine = (t, cls) => { const e = document.createElement("div"); e.className = "rc-title" + (cls ? " " + cls : ""); e.textContent = t; $("result-cards").appendChild(e); };
    async function onLevelClear() {
      if (finaleOn) return;
      if (cfg && cfg._slow) { speedScale = SPEED_MAP[save.speed] || 1; }
      if (fastFwd) setFast(false);
      if (cfg.photo) { if (!cfg._sent) { cfg._sent = 1; await photoClear(); } return; }
      busy = true; clearHint();
      const bonusMoves = movesLeft, trip = cfg.trip || null;
      if (trip) await tripArrive();
      await finaleFireworks();
      if (leaving) { await leaveDone; leaveOff(); }
      score += Math.max(0, movesLeft) * 120;   // moves beyond the fireworks still count
      roundEnded = true; busy = false;
      sfx.win();
      const lv = cfg.level, d = curDest(); let penalty = "";
      const iceCost = bossPenalty(), full = starsFor(bonusMoves, movesTotal), stars = Math.max(1, full - iceCost);
      save.stars[lv] = stars; save.best[lv] = score;
      const sun = solarMul(), tp = Math.round((7 + stars * 6 + (cfg.isBoss ? 12 : 0) + Math.floor(lv / 40)) * (1 + 0.05 * modLv("cargo")) * tpMul() * sun);
      const energy = 6 + stars * 4 + (cfg.isBoss ? 15 : 0);
      const scanChance = 0.08 * modLv("scanner");
      const { got, completedNow, lucky, ev } = discoverCards(d, stars, scanChance);
      track("clear"); if (stars === 3) track("star3");
      const robot = robotTrip(), setMsgs = checkSets();
      const evNow = activeEvents(), newBadges = evNow.filter(e => !save.badges[e.key]);
      for (const e of newBadges) save.badges[e.key] = 1;
      let bonus = 0;
      if (completedNow) bonus = Math.round(20 + Math.min(400, Math.sqrt(d.cards.length) * 12));
      save.tp += tp + bonus; save.lifetimeTp += tp + bonus; save.wallet += energy;
      const rw = levelRewards(stars, !!cfg.hard); heartsRefund();
      const pa = passAdd(PASS_PT);
      save.streak = (save.lastRes === "fail" ? 0 : (save.streak || 0)) + 1; save.lastRes = "clear"; stuckClear();
      save.level = lv + 1;
      const vEv = voyOnClear();
      persistSave();

      const starBox = $("result-stars"); starBox.innerHTML = "";
      for (let i = 0; i < 3; i++) starBox.insertAdjacentHTML("beforeend", STAR_SVG(false));
      $("result-title").textContent = trip ? trip.res : L`레벨 ${lv.toLocaleString()} 클리어`;
      $("result-copy").textContent = L`${score.toLocaleString()}점 · 이동 ${bonusMoves}회 남김`;
      if (save.streak >= 2) { const e = document.createElement("em"); e.textContent = L`${save.streak}연승 · 다음 판 이동 +${Math.min(3, Math.floor(save.streak / 2))}`; $("result-copy").append(" · ", e); }
      if (full > stars) penalty = L`치우지 않은 ${BOSS_SAY[boss.kind].left} ${boss.left}개 때문에 별이 ${full - stars}개 줄었어요.`;
      { const row = document.createElement("div"); row.className = "rs-rw"; row.append(resultPart("tp", tp + bonus), resultPart("energy", energy), resultPart("am", rw.am), resultPart("chips", rw.slides)); $("result-reward").replaceChildren(row); }
      const rc = $("result-cards"); rc.replaceChildren();
      // what was found here: the finest name, and how many more
      const fnd = $("result-found"); fnd.hidden = !got.length;
      if (got.length) {
        const top = got.slice().sort((a, b) => (b === lucky) - (a === lucky) || (b.r || 0) - (a.r || 0))[0]; fnd.className = "rs-found r" + (top.r || 0);
        fnd.querySelector("small").textContent = L`${d.name}에서 새로 찾은 이름 ${got.length.toLocaleString()}` + (top === lucky ? " · " + L("행운 발견") : top.r ? " · " + RARITY_NAME[top.r] : "") + (ev ? L` · 이벤트 ${evMulText()}배` : "");
        fnd.querySelector("b").textContent = cardName(top); fnd.querySelector("i").textContent = (got.length > 1 ? L`외 ${(got.length - 1).toLocaleString()}개` : "") + " ›";
        fnd.onclick = () => { sfx.click(); openDetail(d); };
      }
      if (penalty) resultLine(penalty);
      if (pa.after > pa.before) resultLine(L`패스 ${pa.after}단계 열림!`, "set");
      for (const msg of setMsgs) { const tt = document.createElement("div"); tt.className = "rc-title set"; tt.textContent = L`컬렉션 '${msg.set.name}' ${msg.last ? L("완성!") : msg.pct + "%"} · ${msg.text}`; rc.appendChild(tt); }
      for (const e of newBadges) { const tt = document.createElement("div"); tt.className = "rc-title set"; tt.textContent = L`기념 배지: ${e.name}`; rc.appendChild(tt); }
      if (completedNow) { const tt = document.createElement("div"); tt.className = "rc-title"; tt.classList.add("set"); tt.textContent = L`${d.name} 탐사 완료 보너스 +${bonus}${d.render === "constellation" ? L(" · 별자리 선이 이어졌어요") : ""}`; rc.appendChild(tt); }
      if (sun > 1) { const tt = document.createElement("div"); tt.className = "rc-title"; tt.textContent = L("태양 전지판 · 이번 판 탐사 포인트 2배"); rc.appendChild(tt); }
      if (robot) { const tt = document.createElement("div"); tt.className = "rc-title"; tt.textContent = robot; rc.appendChild(tt); }
      if (cfg.hist || cfg.mission) { const mm = document.createElement("div"); mm.className = "rc-title"; mm.style.color = cfg.mission ? MISSION_COL[cfg.mission.kind] : "#F0D394"; mm.textContent = cfg.hist ? HIST_MISSIONS[cfg.hist].done : MISSION_DONE[cfg.mission.kind]; rc.appendChild(mm); }
      const vg = voyGoal(), vline = document.createElement("div"); vline.className = "rc-title voy";
      vline.textContent = vg.line || ""; if (vg.line) rc.appendChild(vline);
      const nxD = vg.nextDest || null;
      if (nxD && !isVisited(nxD) && !canReach(nxD) && !(nxD.zi > save.ship.engine && save.tp >= ENGINE_COST[engNext(save.ship.engine)])) { const tt = document.createElement("div"); tt.className = "rc-title"; tt.textContent = voyBlockMsg(nxD); rc.appendChild(tt); }
      const launches = vEv.filter(x => x.kind === "launch");
      if (launches.length) { const tt = document.createElement("div"); tt.className = "rc-title"; tt.classList.add("set"); tt.textContent = L`발사 준비 완료 · ${launches.map(x => x.e.p.name).join(", ")}`; rc.appendChild(tt); }
      voyNews(vEv, rc); if (rc.querySelector(".rc-news")) coachNews();
      document.querySelector(".rs-hero").classList.toggle("slim", vEv.filter(x => x.kind === "news").length > 1);   // the lines need the room
      const eng = engNext(save.ship.engine);
      if (save.voy.act === 3 && eng < ZONES.length && save.tp >= ENGINE_COST[eng] && !recommendDest()) { const tt = document.createElement("div"); tt.className = "rc-title"; tt.textContent = L`엔진을 ${ZONES[eng].engine}(으)로 강화할 수 있어요`; rc.appendChild(tt); }
      const prim = $("result-primary"), sec = $("result-secondary");
      sec.textContent = L("홈으로"); sec.onclick = () => { sfx.click(); closeModal("result-modal"); openLobby(); };
      $("result-primary-t").textContent = L`레벨 ${(lv + 1).toLocaleString()}`;
      prim.onclick = () => { closeModal("result-modal"); openLobby(); openPreLevel(); };
      if (nxD && !isVisited(nxD) && canReach(nxD)) { $("result-primary-t").textContent = L`${nxD.name}(으)로 출발`; prim.onclick = () => { closeModal("result-modal"); openLobby(); startTravel(nxD); }; }
      if (launches.length) {
        $("result-primary-t").textContent = L("발사!");
        prim.onclick = async () => { closeModal("result-modal"); await voyLaunches(vEv); };
        sec.onclick = async () => { sfx.click(); closeModal("result-modal"); openLobby(); await voyLaunches(vEv); };
      }
      cardFlow = true;   // the cards from here to the result share one black veil
      const legend = got.find(c => c.r === 2);
      if (legend) await showLegend(legend);
      const vOther = vEv.filter(x => x.kind !== "launch" && x.kind !== "news");
      if (vOther.length) await voyPlay(vOther);
      openModal("result-modal"); setTimeout(() => $("game-screen").classList.remove("leaving"), 400); paintResultWorld(d); syncWallet(); if (trip && trip.world) paintResultWorld(DEST_MAP[trip.world]);
      for (let i = 0; i < stars; i++) { await wait(260 + i * 240); starBox.querySelectorAll("svg")[i].outerHTML = STAR_SVG(true); sfx.star(i); }
      await wait(200); sfx.coin();
    }

    function onLevelFail() {
      if (cfg && cfg._slow) { speedScale = SPEED_MAP[save.speed] || 1; }
      if (finaleOn) return;
      if (leaving) leaveOff(true); else if (fastFwd) setFast(false);
      if (cfg.photo) { if (PH) photoFailed(); return; }   // no heart, no streak, no story: just once more
      roundEnded = true; clearHint(); busy = false; sfx.invalid();
      save.lastRes = "fail"; stuckFail(); persistSave();
      $("result-stars").innerHTML = STAR_SVG(false).repeat(3); $("result-cards").replaceChildren();
      $("result-title").textContent = L("이동이 모두 끝났어요");
      const left = cfg.goals.filter(g => goalCurrent(g) < g.target).map(g => L`${GOAL_LABEL[g.type](g)} ${g.target - goalCurrent(g)}개`).join(", ");
      $("result-copy").textContent = cfg.trip && !stuckMoves() ? tripLeft() : stuckMoves() ? L`다음 도전부터 이 판을 깰 때까지 이동을 ${stuckMoves()}회 더 드려요.` : L("특수 블록끼리 바꾸면 한 번에 많이 지울 수 있어요."); $("result-found").hidden = true;
      const cost = contCost(), rw = $("result-reward"); rw.innerHTML = "";
      { const row = document.createElement("div"); row.className = "pre-goals"; row.setAttribute("aria-label", L`남은 목표: ${left}`);   // what was still missing, as pictures
        for (const g of cfg.goals) { const n = g.target - goalCurrent(g); if (n <= 0) continue; const el = document.createElement("div"), b = document.createElement("b"), t = document.createElement("small"); el.className = "pg"; b.className = "tnum"; b.textContent = n.toLocaleString(); t.textContent = GOAL_LABEL[g.type](g); el.append(goalIcon(g), b, t); row.appendChild(el); }
        rw.appendChild(row); }
      const more = document.createElement("button"); more.type = "button"; more.className = "btn"; more.append(rewardPic("am", 28), document.createElement("span")); more.lastChild.textContent = L`이동 5회 더 하기 · 반물질 ${cost.toLocaleString()}`; more.disabled = save.am < cost;
      const note = document.createElement("div"); note.className = "rc-more"; note.style.marginTop = "8px";
      note.textContent = (save.am < cost ? L`반물질 ${save.am.toLocaleString()}개 · 판을 깨면 20~40개, 어려운 판은 100개를 받아요` : L`가진 반물질 ${save.am.toLocaleString()}`) + (heartFree() ? "" : L(" · 그만두면 하트 1개가 줄어요"));
      more.addEventListener("click", () => {
        if (save.am < cost) return;
        save.am -= cost; contCount++; persistSave(); syncWallet(); sfx.coin();
        movesLeft += 5; movesTotal += 5; roundEnded = false;
        closeModal("result-modal"); updateHUD(); setStatus(L("이동 5회가 추가됐어요.")); resetHintTimer();
      });
      rw.appendChild(more); rw.appendChild(note);
      const prim = $("result-primary"), sec = $("result-secondary");
      sec.textContent = L("홈으로"); sec.onclick = () => { sfx.click(); closeModal("result-modal"); openLobby(); };
      $("result-primary-t").textContent = L("다시 하기"); prim.onclick = () => { closeModal("result-modal"); openPreLevel(); };
      openModal("result-modal"); paintResultWorld(curDest());
    }

    // =====================================================
    // 17. ATLAS & DETAIL
    // =====================================================
    let atlasCat = "all";
    const ATLAS_GROUP = (d) => d.zi <= 6 ? "solar" : d.zi === 7 ? "stars" : d.zi <= 10 ? "con" : "deep";
    const normQ = (s) => (s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[\s'’·.\-]/g, "");
    let searchIndex = null;
    function buildIndex() {
      if (searchIndex) return searchIndex;
      searchIndex = [];
      for (const d of DESTS) d.cards.forEach((c, i) => searchIndex.push([normQ(c[0]) + "|" + normQ(c[1]), d, i]));
      return searchIndex;
    }
    function hitRow(d, i, revealed) {
      const c = d.cards[i];
      const it = document.createElement("button"); it.type = "button"; it.className = "card-item hit" + (revealed ? "" : " locked");
      it.innerHTML = "<b></b><span class='k'></span><span class='en'></span><p></p><span class='where'></span>";
      it.querySelector("b").textContent = revealed ? cardName(c) : "???";
      it.querySelector(".k").textContent = kindL(c[2]);
      const en = revealed ? cardAlt(c) : ""; if (en) it.querySelector(".en").textContent = en; else it.querySelector(".en").remove();
      const sub = revealed ? cardSub(c) : ""; if (sub) it.querySelector("p").textContent = sub; else it.querySelector("p").remove();
      it.querySelector(".where").textContent = isVisited(d) || isDetected(d) ? `${d.name} · ${zoneOf(d).name}` : zoneOf(d).name;
      it.addEventListener("click", () => { if (!isKnown(d)) { toast(L("가 보면 발견할 수 있어요.")); return; } sfx.click(); openDetail(d); });
      return it;
    }
    function renderSearch(q) {
      const list = $("atlas-list"); list.replaceChildren(); list.className = "atlas-list rows";
      const nq = normQ(q); let shown = 0, hidden = 0, total = 0;
      for (const [key, d, i] of buildIndex()) {
        if (!key.includes(nq)) continue;
        total++;
        if (i >= foundCount(d)) { hidden++; continue; }
        if (shown < 150) { list.appendChild(hitRow(d, i, true)); shown++; }
      }
      const note = document.createElement("div"); note.className = "atlas-note";
      const found = total - hidden;
      note.textContent = found ? L`발견한 이름 ${found.toLocaleString()}개` + (found > shown ? L`, 앞의 ${shown}개만 보여요` : "") + (hidden ? L` · 아직 못 찾은 이름 ${hidden.toLocaleString()}개도 일치해요` : "")
        : hidden ? L`아직 못 찾은 이름 ${hidden.toLocaleString()}개가 일치해요. 탐사를 계속하면 나타나요.` : L("일치하는 이름이 없어요.");
      list.prepend(note);
    }
    function renderKorea() {
      const list = $("atlas-list"); list.replaceChildren(); list.className = "atlas-list rows";
      let n = 0, f = 0;
      for (const d of DESTS) d.cards.forEach((c, i) => { if (c[4] !== 1) return; n++; const r = i < foundCount(d); if (r) f++; list.appendChild(hitRow(d, i, r)); });
      const note = document.createElement("div"); note.className = "atlas-note";
      note.textContent = L`우주에 붙은 한국 이름 ${n}개 가운데 ${f}개를 찾았어요. 못 찾은 이름은 어느 구간에 있는지 알려 줘요.`;
      list.prepend(note);
    }
    function renderAtlas() {
      const q = $("atlas-search").value.trim();
      const totalCards = DESTS.reduce((n, d) => n + d.cards.length, 0), found = DESTS.reduce((n, d) => n + foundCount(d), 0);
      const cons = DESTS.filter(d => ATLAS_GROUP(d) === "con"), isCon = atlasCat === "con";
      $("atlas-n").innerHTML = isCon ? `<i>${cons.filter(isVisited).length}</i> / ${cons.length}` : `<i>${save.visited.length}</i> ` + L`/ ${DESTS.length}곳`;
      $("atlas-summary").textContent = L`발견한 이름 ${found.toLocaleString()} / ${totalCards.toLocaleString()}`;
      if (atlasCat === "sets") { $("atlas-n").innerHTML = `<i>${SET_DEFS.filter(sd => (save.sets[sd.id] || 0) >= setStages(sd).length).length}</i> / ${SET_DEFS.length}`; $("atlas-summary").textContent = L("완성한 컬렉션"); }
      if (q) { renderSearch(q); return; }
      if (atlasCat === "korea") { renderKorea(); return; }
      if (atlasCat === "sets") { renderSets(); return; }
      if (atlasCat === "probes") { renderProbes(); return; }
      if (atlasCat === "rockets") { renderRockets(); return; }
      const list = $("atlas-list"); list.replaceChildren(); list.className = "atlas-list";
      const seen = DESTS.filter(x => (isVisited(x) || isDetected(x)) && (atlasCat === "all" || ATLAS_GROUP(x) === atlasCat));
      // the sorts of places appear once there are enough of them to be worth sorting
      const sub = $("atlas-sub"); sub.hidden = isCon || save.visited.length < 12; sub.replaceChildren();
      if (!sub.hidden) for (const [k, n] of [["all", L("모든 곳")], ["solar", L("태양계")], ["stars", L("별과 외계 행성")], ["deep", L("성운과 은하")]]) { const b = document.createElement("button"); b.type = "button"; b.textContent = n; b.className = k === atlasCat ? "on" : ""; b.addEventListener("click", () => { sfx.click(); atlasCat = k; renderAtlas(); }); sub.appendChild(b); }
      const todo = [];
      for (const d of seen) {
        const been = isVisited(d), v = isKnown(d), named = isNamed(d), here = d.id === save.loc;
        const card = document.createElement("button"); card.type = "button"; card.className = "atlas-card" + (v ? "" : " locked") + (here ? " current" : "");
        const cv = document.createElement("canvas"); card.appendChild(cv);
        const nm = document.createElement("b"); nm.textContent = named ? d.name : L("미확인"); card.appendChild(nm);
        const sm = document.createElement("small"); sm.textContent = !v ? isCons(d) ? L("밤하늘에서 관측하면 드러나요") : named ? L("아직 안 가 본 곳") : L("가 보면 드러나요") : !been ? shotLabel(d) : (here ? L("지금 여기") + " · " : "") + L`이름 ${foundCount(d).toLocaleString()} / ${d.cards.length.toLocaleString()}`; card.appendChild(sm);
        card.addEventListener("click", () => { if (!v) { if (isCons(d)) { sfx.click(); closeModal("atlas-modal"); openSkyView({ focus: d }); return; } toast(named ? L("가 보면 선명한 모습과 이야기가 나와요.") : L("가 보면 정체가 드러나요.")); return; } sfx.click(); openDetail(d); });
        list.appendChild(card);
        todo.push(() => { if (v) paintWorld(cv, d); else if (named) paintBlur(cv, d, 0.42); else { const s = sizeCanvas(cv); if (s) { const { ctx, w, h } = s; ctx.strokeStyle = "#86B6FF"; ctx.lineWidth = 1.5; ctx.setLineDash([4, 6]); ctx.beginPath(); ctx.arc(w / 2, h / 2, w * 0.4, 0, TAU); ctx.stroke(); } } });
      }
      const step = () => { if (!$("atlas-modal").classList.contains("show")) return; for (let i = 0; i < 4 && todo.length; i++) todo.shift()(); if (todo.length) requestAnimationFrame(step); }; requestAnimationFrame(step);
      if (!seen.length || isCon) { const n = document.createElement("div"); n.className = "atlas-note"; n.textContent = isCon ? L("밤하늘까지 나아가면 별자리를 하나씩 다녀올 수 있어요.") : L("아직 다녀온 곳이 없어요."); if (!seen.length || seen.length < 6) list.appendChild(n); }
    }
    function setAtlasCat(cat) {
      atlasCat = cat; const tab = cat === "con" ? "con" : cat === "sets" || cat === "korea" ? "sets" : "all";
      document.querySelectorAll("#atlas-tabs .tab").forEach(x => x.classList.toggle("active", x.dataset.cat === tab));
      $("atlas-search").value = ""; $("atlas-search-row").hidden = true; $("atlas-sub").hidden = true; renderAtlas(); $("atlas-modal").querySelector(".sheet").scrollTop = 0;
    }
    $("atlas-find").addEventListener("click", () => { sfx.click(); const r = $("atlas-search-row"); r.hidden = !r.hidden; if (r.hidden) { $("atlas-search").value = ""; renderAtlas(); } else $("atlas-search").focus(); });
    $("open-atlas").addEventListener("click", () => { sfx.click(); openModal("atlas-modal"); setAtlasCat("all"); });
    let searchTimer = 0;
    $("atlas-search").addEventListener("input", () => { clearTimeout(searchTimer); searchTimer = setTimeout(renderAtlas, 180); });
    document.querySelectorAll("#atlas-tabs .tab").forEach(t => t.addEventListener("click", () => {
      sfx.click(); setAtlasCat(t.dataset.cat);
    }));
    let detailBody = null;
    $("detail-hubble").addEventListener("keydown", (e) => { if (e.key === "Enter") $("detail-hubble").click(); });
    $("detail-sky").addEventListener("click", () => { sfx.click(); const d = detailBody; closeModal("detail-modal"); openSkyView({ focus: d }); });
    function openDetail(d) {
      detailBody = d;
      $("detail-kicker").textContent = `${zoneOf(d).name} · ${d.catLabel}`;
      $("detail-name").textContent = d.name; $("detail-en").textContent = LANG === "en" ? "" : d.en;
      const dl = $("detail-facts"); dl.replaceChildren();
      const INF = ((LANG === "en" ? window.DEST_INFO_EN : window.DEST_INFO) || {})[d.id];
      const factRows = [[L("분류"), d.catLabel], [L("위치"), d.parent], [L("거리"), d.dist]];
      if (INF) { if (INF.f) factRows.push([d.cat === "constellation" ? L("기원") : L("발견"), INF.f]); for (const kv of INF.k || []) if (!factRows.some(r => r[0] === kv[0])) factRows.push(kv); }
      for (const [k, v] of factRows) { const dt = document.createElement("dt"); dt.textContent = k; const dd = document.createElement("dd"); dd.textContent = v; dl.append(dt, dd); }
      $("detail-fact").textContent = d.fact;
      $("detail-more").textContent = d.more || ""; { let cr = $("detail-credit"); if (!cr) { cr = document.createElement("p"); cr.id = "detail-credit"; cr.className = "note"; $("detail-more").after(cr); } const ph = PHOTO_CUT.has(d.id) ? L("사진: ") + PHOTO_CREDIT[d.id] : d.id === "unknown" ? L("그림: 이 게임이 지어낸 행성") : FarScene.has(d.id) || DRAWN.has(d.id) ? L("그림: 알려진 사실에 맞춰 그린 상상도") : ""; cr.textContent = ph; cr.hidden = !ph; } $("detail-more").hidden = !d.more;
      const hist = $("detail-hist"); hist.replaceChildren();
      for (const para of (INF && INF.t) || []) { if (!para) continue; const p = document.createElement("p"); p.textContent = para; hist.appendChild(p); }
      const been = isVisited(d);
      if (!been && scopeShot(d)) { $("detail-more").textContent = PHOTO_CUT.has(d.id) ? L("망원경이 찍은 모습이에요. 우리 우주선으로 가면 이곳의 이야기와 이름을 더 찾을 수 있어요.") : L("망원경이 찍은 곳이에요. 위 모습은 사진이 아니라 그림이에요. 우리 우주선으로 가면 이곳의 이야기와 이름을 더 찾을 수 있어요."); $("detail-more").hidden = false; hist.replaceChildren(); }
      $("detail-hist-label").hidden = hist.hidden = !hist.childElementCount;
      $("detail-sky").hidden = d.cat !== "constellation";
      // telescope pictures of this place (or, for Earth, the whole album)
      const hb = $("detail-hubble"), aps = d.id === "earth" ? ALBUM : albumFor(d.id);
      hb.hidden = !aps.length;
      if (aps.length) {
        albumCheck();
        const shown = aps.find(albumSeen) || aps[0], open = albumSeen(shown), nOpen = aps.filter(albumSeen).length;
        hb.replaceChildren();
        const im = document.createElement("img"); im.src = `data/tex/hubble/${shown.id}_s.jpg`; im.alt = ""; im.loading = "lazy"; if (!open) im.className = "locked";
        const tx = document.createElement("div"), t1 = document.createElement("strong"), t2 = document.createElement("small");
        if (d.id === "earth") { t1.textContent = L("우주 망원경 관측 앨범"); t2.textContent = L`지구를 도는 망원경과 우주정거장의 사진 ${nOpen}/${aps.length}`; }
        else if (open) { t1.textContent = aps.length > 1 ? L`우주 망원경이 찍은 모습 ${nOpen}/${aps.length}` : L("우주 망원경이 찍은 모습"); t2.textContent = `${shown.title} · ${scopeName(shown.scope)} · ${LANG === "en" ? shown.year : shown.year + "년"}`; }
        else { t1.textContent = L("우주 망원경이 찍은 모습 (잠김)"); t2.textContent = L`${albumHint(shown)}하면 열려요`; }
        tx.append(t1, t2); hb.append(im, tx);
        hb.onclick = () => { sfx.click(); openAlbum(shown.scope, shown.id); };
      }
      const fc = foundCount(d);
      $("detail-cards-label").textContent = L`이름 붙은 천체 ${fc.toLocaleString()} / ${d.cards.length.toLocaleString()}`;
      const list = $("detail-cards"); list.replaceChildren();
      const SHOW = 300;
      const newSet = new Set(save.newCards[d.id] || []);
      const shown = [];
      for (let i = 0; i < Math.min(fc, SHOW); i++) shown.push(i);
      // newest finds first, then legendary/famous, then the rest in order
      shown.sort((a, b) => (newSet.has(b) - newSet.has(a)) || ((d.cards[b].r || 0) - (d.cards[a].r || 0)) || a - b);
      for (const idx of shown) {
        const c = d.cards[idx];
        const it = document.createElement("div"); it.className = `card-item r${c.r || 0}` + (newSet.has(idx) ? " new" : "");
        it.innerHTML = "<b></b><span class='k'></span><span class='en'></span><p></p>";
        it.querySelector("b").textContent = cardName(c); it.querySelector(".k").textContent = kindL(c[2]);
        it.querySelector(".en").textContent = cardAlt(c);
        const sub = cardSub(c); if (sub && c[3]) it.querySelector("p").textContent = sub; else it.querySelector("p").remove();
        it.classList.add("tap"); it.setAttribute("role", "button"); it.tabIndex = 0;
        it.addEventListener("click", () => { sfx.click(); openCard(d, idx, shown); });
        list.appendChild(it);
      }
      if (save.newCards[d.id]) { delete save.newCards[d.id]; persistSave(); }
      if (fc > SHOW) { const it = document.createElement("div"); it.className = "card-item"; it.textContent = L`발견한 이름 ${(fc - SHOW).toLocaleString()}개 더 있음`; list.appendChild(it); }
      if (fc < d.cards.length) {
        const it = document.createElement("div"); it.className = "card-item locked";
        it.innerHTML = "<b>???</b><span class='k'></span>";
        it.querySelector(".k").textContent = L`아직 찾지 못한 이름 ${(d.cards.length - fc).toLocaleString()}개 · 레벨마다 약 ${perLevel(d).toLocaleString()}개씩 발견`;
        list.appendChild(it);
      }
      const go = $("detail-go");
      if (d.id === save.loc) { go.textContent = L("지금 여기 있어요"); go.disabled = true; }
      else if (canReach(d)) { go.textContent = L("이곳으로 출발"); go.disabled = false; }
      else { go.textContent = !been && !spineOK(d) ? L("아직 갈 차례가 아니에요") : L("엔진이 부족해요"); go.disabled = true; }
      openModal("detail-modal");
    }
    // ---- one name card in detail ----
    let CM = null;
    // what a kind of feature is: "루테티아의 크레이터" uses the entry for 크레이터
    function kindInfo(k) {
      const KI = window.KIND_INFO || {};
      if (KI[k]) return { base: k, on: "", e: KI[k] };
      const m = /^(.+)의 (.+)$/.exec(k || "");
      if (m && KI[m[2]]) return { base: m[2], on: m[1], e: KI[m[2]] };
      return null;
    }
    // sizes, places and dates of named features (USGS planetary gazetteer) — loaded the first time a card is opened
    let cardInfoState = 0;
    function needCardInfo() {
      if (window.CARD_INFO || cardInfoState) return;
      cardInfoState = 1; const sc = document.createElement("script"); sc.src = "data/cardinfo.js";
      sc.onload = () => { cardInfoState = 2; if (CM && $("card-modal").classList.contains("show")) openCard(CM.d, CM.idx, CM.order); };
      sc.onerror = () => { cardInfoState = 0; };
      document.head.appendChild(sc);
    }
    // a piece of a spacecraft's global map around a named feature (tiles in data/maps/<body>/x_y.jpg, 512 px)
    const tileCache = new Map();
    const tileImg = (url) => { if (!tileCache.has(url)) tileCache.set(url, new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = url; })); return tileCache.get(url); };
    function mapCrop(mid, lat, lon, dia, cw, ch, zoom = 1) {
      const M = window.CARD_MAPS[mid], W = M.w, H = W / 2, T = 512, kmDeg = M.r * Math.PI / 180;
      const x0 = M.c === "c180" ? (((lon % 360) + 360) % 360) / 360 * W : (lon + 180) / 360 * W, y0 = (90 - lat) / 180 * H;
      const kmPx = 2 * Math.PI * M.r / W;
      let spanKm = Math.max((dia || 0) * 3, kmPx * 110, 30) * zoom;
      const spanDeg = Math.min(spanKm / kmDeg, 150); spanKm = spanDeg * kmDeg;
      const hpx = spanDeg / 180 * H, wpx = hpx * cw / ch / Math.max(0.2, Math.cos(lat * Math.PI / 180));
      const left = x0 - wpx / 2, top = y0 - hpx / 2, sx = cw / wpx, sy = ch / hpx;
      const cv = document.createElement("canvas"); cv.width = cw; cv.height = ch;
      const g = cv.getContext("2d"); g.fillStyle = "#05070f"; g.fillRect(0, 0, cw, ch); g.imageSmoothingQuality = "high";
      const jobs = [], nx = W / T, ny = H / T;
      for (let ty = Math.max(0, Math.floor(top / T)); ty <= Math.min(ny - 1, Math.floor((top + hpx) / T)); ty++)
        for (let tx = Math.floor(left / T); tx <= Math.floor((left + wpx) / T); tx++) {
          const wx = ((tx % nx) + nx) % nx;
          jobs.push(tileImg(`data/maps/${mid}/${wx}_${ty}.jpg`).then(im => { if (im) g.drawImage(im, (tx * T - left) * sx, (ty * T - top) * sy, T * sx + 0.6, T * sy + 0.6); }));
        }
      return Promise.all(jobs).then(() => {
        // a thin dashed circle the size of the feature
        const ry = dia ? dia / 2 / spanKm * ch : 0;
        if (ry > 5 && ry < ch * 0.47) { g.strokeStyle = "rgba(240, 211, 148, 0.85)"; g.lineWidth = Math.max(1.5, ch / 260); g.setLineDash([ch / 40, ch / 60]); g.beginPath(); g.arc(cw / 2, ch / 2, ry, 0, Math.PI * 2); g.stroke(); }
        else if (!ry || ry <= 5) { g.strokeStyle = "rgba(240, 211, 148, 0.9)"; g.lineWidth = Math.max(1.5, ch / 260); const a = ch / 26, b = ch / 70; g.beginPath(); for (const [ux, uy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { g.moveTo(cw / 2 + ux * b, ch / 2 + uy * b); g.lineTo(cw / 2 + ux * a, ch / 2 + uy * a); } g.stroke(); }
        return cv;
      });
    }
    const BODY_KO = { Pluto: "명왕성", Charon: "카론", Nix: "닉스", Didymos: "디디모스", Dimorphos: "디모르포스", Gaspra: "가스프라", Ida: "이다", Dactyl: "닥틸", Mathilde: "마틸드", Lutetia: "루테티아", Steins: "슈테인스", Dinkinesh: "딘키네시", Selam: "셀람", Donaldjohanson: "도널드조핸슨", Amalthea: "아말테아", Thebe: "테베", Phoebe: "포이베", Janus: "야누스", Hyperion: "히페리온", Epimetheus: "에피메테우스", Puck: "퍽" };
    const cardMapId = (d, CI) => { const id = ((CI && CI.t) || d.id).toLowerCase(); return window.CARD_MAPS && window.CARD_MAPS[id] ? id : null; };
    function openCard(d, idx, order) {
      needCardInfo();
      CM = { d, idx, order: order || [idx] };
      const c = d.cards[idx], en = LANG === "en";
      $("cm-where").textContent = L`${d.name}에서 찾은 이름`;
      const rr = $("cm-rarity"); rr.className = `cm-rarity r${c.r || 0}`; rr.textContent = c.r ? RARITY_NAME[c.r] : "";
      $("cm-kind").textContent = kindL(c[2]);
      $("cm-name").textContent = cardName(c);
      const alt = cardAlt(c); $("cm-alt").textContent = alt; $("cm-alt").hidden = !alt;
      // name origin: the description if there is one, otherwise what the name itself tells
      const CI = window.CARD_INFO && window.CARD_INFO[d.id] && window.CARD_INFO[d.id][c[1] || c[0]];
      let origin = c[3] || "";
      // the game's copy of a long origin was cut short: use the full text (translated when there is a Korean version)
      if (CI && CI.o) { const ko = LANG === "ko" && window.CARD_DESC_KO && window.CARD_DESC_KO[CI.o]; if (LANG === "en" || ko) origin = ko || CI.o; }
      if (!origin) {
        if (c[2] === "소행성") origin = c[1] ? L`소행성 번호 ${c[1]}. 발견자가 제안해 국제천문연맹이 승인한 이름입니다. 이름에 얽힌 사연은 아직 게임에 들어 있지 않아요.` : L("발견자가 제안해 국제천문연맹이 승인한 이름입니다.");
        else origin = L("이 이름의 유래는 아직 게임에 들어 있지 않아요.");
      }
      $("cm-origin").textContent = origin;
      const ki = kindInfo(c[2]);
      const kb = ki ? kindL(ki.base) : "", ch = kb.charCodeAt(kb.length - 1), batchim = ch >= 0xAC00 && ch <= 0xD7A3 && (ch - 0xAC00) % 28 > 0;
      $("cm-kind-label").textContent = !ki ? "" : LANG === "en" ? L`${kb}이란?` : `${kb}${batchim || !/[가-힣]$/.test(kb) ? "이란" : "란"}?`;
      $("cm-kind-label").hidden = $("cm-kindtext").hidden = !ki;
      if (ki) $("cm-kindtext").textContent = (ki.on ? (en ? `On ${KIND_EN[c[2]] ? KIND_EN[c[2]].replace(/^.* on /, "") : ki.on}. ` : `${ki.on} 위에 있는 지형입니다. `) : "") + (en ? ki.e[2] : ki.e[1]);
      const term = ki && ki.e[0];
      $("cm-term").textContent = term ? L`국제천문연맹 지명 용어: ${term}` : ""; $("cm-term").hidden = !term;
      // facts and picture come from data/cardinfo.js when it has this card
      const facts = $("cm-facts"); facts.replaceChildren();
      const fact = (k, v) => { const dt = document.createElement("dt"), dd = document.createElement("dd"); dt.textContent = k; dd.textContent = v; facts.append(dt, dd); };
      if (CI) {
        if (CI.dia) fact(L("크기"), L`지름 약 ${CI.dia < 10 ? CI.dia.toFixed(1) : Math.round(CI.dia).toLocaleString()} km`);
        if (CI.t) fact(L("천체"), LANG === "en" ? CI.t : (BODY_KO[CI.t] || CI.t));
        if (CI.lat != null) fact(L("위치"), `${Math.abs(CI.lat).toFixed(1)}°${CI.lat >= 0 ? L("북") : L("남")} · ${Math.abs(CI.lon).toFixed(1)}°${CI.lon >= 0 ? L("동") : L("서")}`);
        if (CI.yr) fact(L("이름 승인"), en ? String(CI.yr) : `${CI.yr}년`);
        if (CI.disc) fact(L("발견"), CI.disc);
      }
      facts.hidden = !facts.children.length;
      const pic = $("cm-pic"); pic.replaceChildren(); pic.hidden = true; pic.onclick = null;
      const mid = CI && CI.lat != null && cardMapId(d, CI);
      if (mid && !(CI && CI.img)) {
        const M = window.CARD_MAPS[mid], token = {}; pic.dataset.tok = ""; CM.tok = token;
        const cap = document.createElement("small"); cap.textContent = L`${M.cr} 지도에서 · 점선 원 = 지형 크기`;
        pic.hidden = false;
        mapCrop(mid, CI.lat, CI.lon, CI.dia, 640, 360).then(cv => { if (CM.tok !== token) return; pic.replaceChildren(cv, cap); });
        pic.onclick = () => { sfx.click(); mapCrop(mid, CI.lat, CI.lon, CI.dia, 1600, 1000, 1.8).then(cv => photoViewer(cv, L`${cardName(c)} · ${M.cr} 지도`)); };
      } else if (CI && CI.img) {
        const im = document.createElement("img"); im.alt = cardName(c); im.src = CI.img; im.loading = "lazy";
        const cap = document.createElement("small"); cap.textContent = CI.cap || "";
        pic.append(im); if (CI.cap) pic.append(cap); pic.hidden = false;
        pic.onclick = () => { sfx.click(); photoViewer(CI.full || CI.img, `${cardName(c)} · ${CI.cap || ""}`); };
      }
      const k = CM.order.indexOf(idx);
      $("cm-prev").disabled = k <= 0; $("cm-next").disabled = k < 0 || k >= CM.order.length - 1;
      openModal("card-modal");
      $("card-modal").querySelector(".sheet").scrollTop = 0;
    }
    $("cm-prev").addEventListener("click", () => { if (!CM) return; const k = CM.order.indexOf(CM.idx); if (k > 0) { sfx.click(); openCard(CM.d, CM.order[k - 1], CM.order); } });
    $("cm-next").addEventListener("click", () => { if (!CM) return; const k = CM.order.indexOf(CM.idx); if (k >= 0 && k < CM.order.length - 1) { sfx.click(); openCard(CM.d, CM.order[k + 1], CM.order); } });
    $("detail-go").addEventListener("click", () => { if (detailBody) { sfx.click(); startTravel(detailBody); } });

    // =====================================================
    // 18. SHOP
    // =====================================================
    let shopTab = "ship";
    // ---- 격납고: 우주선 5단계 + 모듈 10개 ----
    let hangarSel = null, hangarPreview = -1, HG = null;
    function hangarInit() {
      if (HG || !window.THREE || !ShipLab) return HG;
      const T = THREE, cv = document.createElement("canvas");
      let R;
      try { R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (_) { return null; }
      R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.0;
      const scene = new T.Scene(), cam = new T.PerspectiveCamera(36, 1, 0.05, 500);
      const key = new T.DirectionalLight(0xfff0dc, 2.2); key.position.set(4, 7, 5); scene.add(key);
      const rim = new T.DirectionalLight(0x86b8ff, 1.6); rim.position.set(-5, 2, -6); scene.add(rim);
      scene.add(new T.HemisphereLight(0xcfe0ff, 0x3a5a90, 0.7));
      HG = { R, cv, scene, cam, model: null, key: "", yaw: 0.7, pitch: 0.32, dist: 5, auto: !matchMedia("(prefers-reduced-motion: reduce)").matches, drag: null, t0: performance.now(), running: false };
      cv.addEventListener("pointerdown", (e) => { HG.drag = { x: e.clientX, y: e.clientY, yaw: HG.yaw, pitch: HG.pitch }; HG.auto = false; cv.setPointerCapture(e.pointerId); });
      cv.addEventListener("pointermove", (e) => { if (!HG.drag) return; HG.yaw = HG.drag.yaw - (e.clientX - HG.drag.x) * 0.01; HG.pitch = Math.max(-0.9, Math.min(1.2, HG.drag.pitch + (e.clientY - HG.drag.y) * 0.008)); });
      const end = () => { HG.drag = null; }; cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
      return HG;
    }
    function hangarShow(tier, mods) {
      if (!HG) return;
      const k = tier + ":" + mods.join(",") + ":" + save.skin;
      if (HG.key !== k) {
        if (HG.model) { HG.scene.remove(HG.model); HG.model.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
        const m = ShipLab.build(tier, mods, HG.R, { envI: 1 }); ShipLab.paint(m, getSkin());
        // frame what is actually shown: visible solid meshes, not hidden upgrade parts, plumes or shields
        const box = new THREE.Box3(); m.updateMatrixWorld(true); m.traverseVisible(o => { if (o.isMesh && o.geometry && o.material && !(o.material.transparent && o.material.blending === THREE.AdditiveBlending)) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); box.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)); } });
        if (box.isEmpty()) box.setFromObject(m); const sph = m.userData.view || box.getBoundingSphere(new THREE.Sphere());
        m.position.sub(sph.center); const g = new THREE.Group(); g.add(m); HG.scene.add(g);
        HG.model = g; HG.inner = m; HG.rad = sph.radius; HG.tall = sph.tall || sph.radius; HG.dist = sph.radius / Math.sin(36 * Math.PI / 360) * 1.05; HG.key = k;
      }
      if (!HG.running) { HG.running = true; requestAnimationFrame(hangarLoop); }
    }
    function hangarLoop(now) {
      if (!HG) return;
      const open = HG.cv.isConnected && (upgrading || $("shop-modal").classList.contains("show") && shopTab === "ship");
      if (!open) { HG.running = false; return; }
      const w = HG.cv.clientWidth, h = HG.cv.clientHeight;
      if (w && h && (HG.w !== w || HG.h !== h)) { HG.R.setSize(w, h, false); HG.cam.aspect = w / h; HG.cam.updateProjectionMatrix(); HG.w = w; HG.h = h; }
      if (HG.spin) { HG.spin = Math.min(60, HG.spin * 1.035); HG.yaw += 0.004 * HG.spin; } else if (HG.auto) HG.yaw += 0.004;
      // fit the ship in whichever of the two view angles is narrower (a tall phone screen is narrow across)
      if (HG.rad) { const vh = HG.cam.fov * Math.PI / 360, hh = Math.atan(Math.tan(vh) * HG.cam.aspect); HG.dist = Math.max(HG.tall * 0.95 / Math.sin(vh), HG.rad * 1.04 / Math.sin(hh)); }
      const d = HG.dist, cp = Math.cos(HG.pitch);
      HG.cam.position.set(Math.sin(HG.yaw) * cp * d, Math.sin(HG.pitch) * d, Math.cos(HG.yaw) * cp * d); HG.cam.lookAt(0, 0, 0);
      HG.cam.near = d * 0.02; HG.cam.far = d * 20; HG.cam.updateProjectionMatrix();
      if (HG.model) { HG.model.position.y = Math.sin(now * 0.0012) * HG.dist * 0.006; ShipLab.animate(HG.inner, (now - HG.t0) / 1000, false, 0.8); }
      HG.R.render(HG.scene, HG.cam);
      requestAnimationFrame(hangarLoop);
    }
    const hangarTop = () => { const v = document.querySelector("#shop-list .hangar-view"); if (v) v.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); };
    function renderHangar(list, row) {
      const F = save.fleet, TI = ShipLab ? ShipLab.TIERS : [];
      if (!ShipLab) { const p = document.createElement("p"); p.className = "shop-zone"; p.textContent = L("이 기기에서는 3D 격납고를 열 수 없어요."); list.appendChild(p); return; }
      if (!hangarSel) hangarSel = F.tier;
      const t = hangarSel, td = TI[t - 1], owned = F.owned.includes(t), mods = F.mods[t], top = topShip(), n = mods.length, full = owned && shipFull(t);
      list.style.setProperty("--tier-ac", td.accentHex);
      const hg = hangarInit();
      if (hg) { const view = document.createElement("div"); view.className = "hangar-view"; view.appendChild(hg.cv); view.setAttribute("aria-label", L("끌어서 돌려 보기")); list.appendChild(view); }
      else { const p = document.createElement("p"); p.className = "shop-zone"; p.textContent = L("이 기기에서는 3D 격납고를 열 수 없어요."); list.appendChild(p); }
      const nm = document.createElement("div"); nm.className = "sh-name"; nm.innerHTML = `<div><h3>${td.name}</h3><small></small></div>` + (owned ? `<b>${n} / 10</b>` : "");
      nm.querySelector("small").textContent = !owned ? L`${TI[t - 2].name}에 모듈 10개를 모두 달면 열려요` : full ? L("모듈 10개 완성") : t < 5 ? L`돌파까지 모듈 ${10 - n}개 · 다음은 ${TI[t].name}` : L("모듈 10개를 모두 달면 완성");
      list.appendChild(nm);
      const act = document.createElement("div"); act.className = "sh-act hangar-info";
      if (owned && t === top && full && t < 5) {
        const b = document.createElement("button"); b.type = "button"; b.className = "pill up lens-btn"; b.innerHTML = LENS_FILL + "<span></span>"; b.lastChild.textContent = L`돌파 · ${TI[t].name}`;
        b.addEventListener("click", () => { sfx.click(); shipUpgrade(); }); act.appendChild(b);
      }
      if (owned && F.tier !== t) {
        const b = lineBtn(L("이 우주선 타기")); act.appendChild(b);
        b.addEventListener("click", () => { sfx.click(); F.tier = t; persistSave(); toast(L`${td.name}에 탑승했어요.`); renderShop(); updateLobby(); });
      }
      if (act.childElementCount) list.appendChild(act);
      const tr = document.createElement("div"); tr.className = "sh-tiers";
      TI.forEach((x, i) => {
        const k = i + 1, b = document.createElement("button"), own = F.owned.includes(k); b.type = "button"; b.className = (k === t ? "sel " : "") + (own ? "own" : ""); b.textContent = x.name;
        b.addEventListener("click", () => { sfx.click(); hangarSel = k; hangarPreview = -1; renderShop(); }); tr.appendChild(b);
      });
      list.appendChild(tr);
      engineRow(list);
      MODS.forEach((m, i) => {
        const have = mods.includes(i), lv = modLv(m.key);
        const it = row(null, m.name, m.fx(t) + (!have && lv ? `<br>` + L`지금 단 모듈: ${m.fx(lv)}` : "")); it.classList.add("mod-row");
        if (hangarPreview === i) it.classList.add("preview");
        it.addEventListener("click", (ev) => { if (ev.target.closest("button") || have) return; hangarPreview = hangarPreview === i ? -1 : i; renderShop(); if (hangarPreview === i) hangarTop(); });
        if (have) it.appendChild(ownedTag(L("장착됨")));
        else if (owned) {
          const cost = modCost(t), b = costBtn(cost, save.tp, "tp");
          b.addEventListener("click", () => {
            if (mods.includes(i) || save.tp < cost) return;
            const was = voyComplete(); save.tp -= cost; mods.push(i); hangarPreview = -1; persistSave(); sfx.coin(); haptic(30);
            toast(shipFull(t) && t < 5 ? L("모듈 10개를 모두 달았어요. 이제 돌파할 수 있어요!") : L`${m.name} 장착 · ${m.fx(t)}`); renderShop(); updateLobby();
            hangarTop();   // see it appear on the ship
            if (m.key === "engine" && !was && voyComplete()) { const ev = voyNormalize().map(k => ({ kind: "enter", key: k })); if (!ev.length && voyNext()) ev.push({ kind: "open", ch: voyNext() }); persistSave(); setTimeout(() => voyPlay(ev), 1600); }
          });
          it.appendChild(b);
        }
      });
      const note = document.createElement("p"); note.className = "shop-zone";
      note.textContent = L("모듈을 누르면 단 모습을 미리 볼 수 있어요. 효과는 탐사에만 쓰이고, 다음 우주선으로 바꿔도 사라지지 않아요.");
      list.appendChild(note);
      if (hg) hangarShow(t, hangarPreview >= 0 ? [...mods, hangarPreview] : mods);
    }
    // the engine that opens the next stretch of space, and the range: used by the ship tab
    function engineRow(list) {
      const e = save.ship.engine, nx = engNext(e), early = save.voy.act !== 3, last = nx >= ZONES.length;
      const it = dpRow(list, null, L`엔진 · ${ZONES[e].engine}`, last ? L("모든 구간이 열렸어요") : L`다음: ${ZONES[nx].engine} → ${ZONES[nx].name}`, `${engNo(e)} / ${ENG_MAX}`); it.classList.add("eng-row");
      if (last) it.appendChild(ownedTag(L("최대")));
      else {
        const cost = ENGINE_COST[nx], bar = document.createElement("div"); bar.className = "sh-bar"; bar.innerHTML = "<i></i>"; bar.firstChild.style.width = Math.min(100, save.tp / cost * 100) + "%"; it.querySelector(".dt").appendChild(bar);
        if (early) { const s = document.createElement("small"); s.textContent = L("우리 우주선이 완성된 뒤부터 쓰여요"); it.querySelector(".dt").appendChild(s); }
        const b = costBtn(cost, save.tp, "tp");
        b.addEventListener("click", () => {
          if (save.tp < cost) return;
          save.tp -= cost; save.ship.engine = nx; persistSave(); sfx.coin(); haptic(40, 2);
          toast(save.voy.act === 3 ? L`${ZONES[nx].engine} 장착 완료. '${ZONES[nx].name}' 구간까지 날 수 있어요.` : L`${ZONES[nx].engine} 장착 완료. 우리 우주선이 완성되면 쓰여요.`); renderShop(); updateLobby();
        });
        it.appendChild(b);
      }
      for (const [key, p] of Object.entries(PARTS)) {
        const l = save.ship[key], r = dpRow(list, null, p.name, p.desc(l), `${l} / ${p.max}`);
        if (l >= p.max) { r.appendChild(ownedTag(L("최대"))); continue; }
        const cost = p.cost[key === "tank" ? l + 1 : l], b = costBtn(cost, save.tp, "tp");
        b.addEventListener("click", () => { if (save.tp < cost) return; save.tp -= cost; save.ship[key]++; persistSave(); sfx.coin(); toast(L`${p.name} ${save.ship[key]}단계로 강화했어요.`); renderShop(); updateLobby(); });
        r.appendChild(b);
      }
    }
    // the upgrade: the finished ship spins up, vanishes in light, and the next one stands in its place
    let upgrading = false;
    async function shipUpgrade() {
      const F = save.fleet, t = topShip(); if (upgrading || t >= 5 || !shipFull(t)) return;
      upgrading = true;
      F.owned.push(t + 1); F.tier = t + 1; hangarSel = t + 1; hangarPreview = -1; persistSave();   // saved first: closing the game midway loses nothing
      const td = ShipLab.TIERS[t], ov = $("ship-up"), done = $("su-go"), stage = ov.querySelector(".su-stage"), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      ov.querySelector(".su-cap small").textContent = ""; ov.querySelector(".su-cap b").textContent = ""; ov.querySelector(".su-cap p").textContent = ""; ov.querySelector(".su-break b").textContent = L("돌파"); done.hidden = true;
      ov.className = "ship-up show"; ov.style.setProperty("--tier-ac", td.accentHex);
      if (HG) { stage.appendChild(HG.cv); hangarShow(t, [...FULL_MODS]); HG.auto = !calm; HG.pitch = 0.28; if (!calm) HG.spin = 1; }
      sfx.warp(); ov.classList.add("charge"); await wait(calm ? 300 : 2300);
      ov.classList.add("flash"); haptic(60, 3); await wait(calm ? 100 : 380);
      if (HG) { HG.spin = 0; HG.yaw = 0.7; hangarShow(t + 1, []); }
      sfx.win(); sfx.impact(); haptic(90, 3); ov.classList.remove("flash", "charge"); ov.classList.add("burst"); await wait(calm ? 700 : 1500); ov.classList.add("new");
      ov.querySelector(".su-cap small").textContent = L`돌파 성공 · ${t + 1}번째 우주선`; ov.querySelector(".su-cap b").textContent = td.name; ov.querySelector(".su-cap p").textContent = td.description;
      await wait(calm ? 100 : 900); done.hidden = false; done.focus();
      done.onclick = () => { done.onclick = null; sfx.click(); ov.className = "ship-up"; upgrading = false; if ($("shop-modal").classList.contains("show")) renderShop(); updateLobby(); };
    }
    const LENS_LINE = '<svg class="ln" viewBox="0 0 100 44" preserveAspectRatio="none" aria-hidden="true"><path d="M1 22Q50 -20 99 22Q50 64 1 22Z"/></svg>';
    const LENS_FILL = '<svg class="lens" viewBox="0 0 316 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30Q158 -30 316 30Q158 90 0 30Z" fill="#E4E9F1"/></svg>';
    const lineBtn = (t) => { const b = document.createElement("button"); b.type = "button"; b.className = "buy"; b.innerHTML = LENS_LINE + "<span></span>"; b.lastChild.textContent = t; return b; };
    const ownedTag = (t) => { const b = document.createElement("span"); b.className = "buy owned"; b.textContent = t; return b; };
    // a price: the coin's picture and the amount; when it is out of reach, how much is missing instead of a button
    function costBtn(cost, have, coin = "energy") {
      const b = document.createElement("button"); b.type = "button"; b.dataset.cost = cost; b.disabled = have < cost;
      if (have < cost) { b.className = "buy lack"; b.innerHTML = `<span>${cost.toLocaleString()}</span><small></small>`; b.lastChild.textContent = L`${(cost - have).toLocaleString()} 부족`; return b; }
      b.className = "buy"; b.innerHTML = LENS_LINE; const im = new Image(); im.alt = ""; im.src = (window.PIECES || {})[RW_PIC[coin]] || ""; const t = document.createElement("span"); t.textContent = cost.toLocaleString(); b.append(im, t); return b;
    }
    function dpRow(list, pic, title, desc, tag) {
      const it = document.createElement("div"); it.className = "dp-row";
      if (pic) { const c = document.createElement("div"); c.className = "pc"; if (typeof pic === "string") { const im = new Image(); im.alt = ""; im.src = (window.PIECES || {})[pic] || ""; c.appendChild(im); } else c.appendChild(pic); it.appendChild(c); }
      const tx = document.createElement("div"); tx.className = "dt"; tx.innerHTML = `<b>${title}${tag ? `<em>${tag}</em>` : ""}</b><small>${desc}</small>`; it.appendChild(tx); list.appendChild(it); return it;
    }
    // our own ship (hangar and paint) is locked and hidden until every Earth launch is done and the ship is built (act 3)
    const shipUnlocked = () => save.voy.act >= 3;
    function openShop(tab = "ship") {
      const paint = tab === "skin"; if (["upgrade", "hangar", "skin"].includes(tab)) tab = "ship";
      shopTab = tab;
      document.querySelectorAll("#shop-tabs button").forEach(x => { x.classList.toggle("active", x.dataset.shop === tab); if (x.dataset.shop === "ship") x.textContent = shipUnlocked() ? L("우주선") : L("정비"); });
      document.querySelectorAll("#shop-modal [data-pic]").forEach(x => { if (!x.firstChild) { const im = new Image(); im.alt = ""; im.src = (window.PIECES || {})[x.dataset.pic] || ""; x.appendChild(im); } });
      openModal("shop-modal"); renderShop(); $("shop-modal").querySelector(".sheet").scrollTop = 0;
      if (paint) requestAnimationFrame(() => { const h = $("shop-list").querySelector(".dp-h"); if (h) h.scrollIntoView({ block: "center" }); });
      else if (tab === "ship") coachShipShop();
    }
    function renderShop() {
      syncWallet();
      const list = $("shop-list"), sheet = $("shop-modal").querySelector(".sheet"), keep = sheet.scrollTop; list.replaceChildren();
      const row = (pic, title, desc, tag) => dpRow(list, pic, title, desc, tag);
      if (shopTab === "ship") {
        if (shipUnlocked()) { renderHangar(list, row); renderPaint(list, row); }
        else {
          engineRow(list);
          const note = document.createElement("p"); note.className = "shop-zone"; note.textContent = L("탐사 포인트는 판을 깰 때마다 쌓여요. 별을 많이 받을수록 더 많이 받아요."); list.appendChild(note);
        }
      } else if (shopTab === "am") {
        const head = document.createElement("p"); head.className = "shop-zone";
        head.textContent = L("판을 깨면 20~40개, 어려운 판은 100개") + ((save.boostUntil || 0) > Date.now() ? L` · 항해 가속 ${Math.ceil((save.boostUntil - Date.now()) / 3600000)}시간 남음` : "");
        list.appendChild(head);
        const PIC = { heart1: "r_heart", heartfull: "r_heart", b_laser: "probe", b_moves: "r_plus", b_hole: "nova", pulse: "sat", tp: "r_tp", boost24: "station" };
        for (const it of AM_ITEMS) {
          const r0 = row(PIC[it.id], it.name, it.desc), can = !it.ok || it.ok();
          if (!can) { r0.appendChild(ownedTag(it.id.startsWith("heart") ? L("가득 참") : it.id === "boost24" ? L("보유 중") : L("모두 찾음"))); continue; }
          const b = costBtn(it.cost, save.am, "am");
          b.addEventListener("click", () => {
            if (save.am < it.cost || (it.ok && !it.ok())) return;
            save.am -= it.cost; it.give(); persistSave(); sfx.coin(); if (it.id !== "pulse") toast(L`${it.name}을(를) 샀어요.`); renderShop(); syncTools(); updateLobby();
          });
          r0.appendChild(b);
        }
      } else if (shopTab === "store") {
        const head = document.createElement("p"); head.className = "shop-zone";
        head.textContent = TEST_ANY ? L("테스트용: 누르면 결제 없이 바로 받아요.") : L("결제는 출시할 곳(앱인토스 등)이 정해지면 연결돼요. 지금은 둘러보기만 할 수 있어요.");
        list.appendChild(head);
        for (const p of STORE) {
          const owned = p.once && storeOwned(p.id), clash = p.id === "bundle" && !owned && save.bought && (save.bought.captain || save.bought.accel) || p.id === "first" && save.bought && Object.keys(save.bought).length && !save.bought.first;
          const it = document.createElement("div"); it.className = "st-item"; const tx = document.createElement("div"), t = document.createElement("b"); t.textContent = p.name; tx.appendChild(t);
          for (const ln of p.lines) { const l = document.createElement("p"); l.textContent = ln; tx.appendChild(l); }
          it.appendChild(tx);
          if (owned || clash) it.appendChild(ownedTag(owned ? L("보유 중") : p.id === "first" ? L("첫 구매 때만") : L("가진 상품과 겹쳐요")));
          else { const b = lineBtn(LANG === "en" ? "₩" + p.price.toLocaleString() : p.price.toLocaleString() + "원"); b.setAttribute("aria-label", p.name + " " + L("구매")); b.addEventListener("click", () => { sfx.click(); buyStore(p.id); renderShop(); syncWallet(); updateLobby(); }); it.appendChild(b); }
          list.appendChild(it);
        }
      } else {
        const S = { hammer: ["i_hammer", L("한 칸을 바로 부숴요")], drone: ["i_drone", L("장애물 5개를 부숴요")], swap: ["i_swap", L("블록 두 개의 자리를 바꿔요")], meteor: ["i_meteor", L("고른 곳 둘레 9칸을 부숴요")], shuffle: ["i_flip", L("판의 위아래를 뒤집어요")], laser: ["probe", L("시작할 때 놓여요")], plusMoves: ["r_plus", L("이동 횟수가 3회 늘어요")], blackhole: ["nova", L("시작할 때 놓여요")] };
        for (const s of SUPPLIES) {
          const own = save[s.kind][s.key] || 0, it = row(S[s.key][0], s.name, S[s.key][1], L`${own}개`), b = costBtn(s.cost, save.wallet, "energy");
          b.addEventListener("click", () => {
            if (save.wallet < s.cost) return;
            save.wallet -= s.cost; save[s.kind][s.key] = own + 1; persistSave(); sfx.coin(); toast(L`${s.name}을(를) 샀어요.`); renderShop(); syncTools();
          });
          it.appendChild(b);
        }
      }
      sheet.scrollTop = keep;
    }
    // paint: under the ship itself
    function renderPaint(list, row) {
      const h = document.createElement("h3"); h.className = "dp-h"; h.textContent = L("도장"); list.appendChild(h);
      for (const sk of SKINS) {
        const cv = document.createElement("canvas"); cv.width = cv.height = 156;
        const c = cv.getContext("2d"); c.scale(3, 3);
        if (!Space3D.drawFleet(c, 26, 26, -0.6, 48, save.fleet.tier, save.fleet.mods[save.fleet.tier], sk.flame, 0, 0.5, sk)) drawShip(c, 28, 26, -0.5, 1.3, sk, 0);
        const owned = save.skinsOwned.includes(sk.key), on = save.skin === sk.key;
        const it = row(cv, sk.name, sk.captain && !owned ? L("선장 면허 전용 도장") : sk.am && !owned ? L("반물질로만 살 수 있는 도장") : sk.reward && !owned ? L`컬렉션 '${(SET_DEFS.find(x => x.id === sk.reward) || {}).name}' 완성 보상` : "");
        const buy = (cost, key, coin) => { const b = costBtn(cost, save[key], coin); b.addEventListener("click", () => { if (save[key] < cost) return; save[key] -= cost; save.skinsOwned.push(sk.key); save.skin = sk.key; persistSave(); sfx.coin(); toast(L`${sk.name} 도장을 칠했어요.`); renderShop(); syncWallet(); }); it.appendChild(b); };
        if (on) it.appendChild(ownedTag(L("사용 중")));
        else if (owned) { const b = lineBtn(L("사용")); b.addEventListener("click", () => { sfx.click(); save.skin = sk.key; persistSave(); renderShop(); }); it.appendChild(b); }
        else if (sk.captain || sk.reward) it.appendChild(ownedTag(L("잠김")));
        else if (sk.am) buy(sk.am, "am", "am");
        else buy(sk.cost, "wallet", "energy");
      }
    }
    $("open-shop").addEventListener("click", () => { sfx.click(); openShop("upgrade"); });
    document.querySelectorAll("#shop-tabs button").forEach(b => b.addEventListener("click", () => { sfx.click(); openShop(b.dataset.shop); }));

    // =====================================================
    // 19. DAILY, SETTINGS, HELP
    // =====================================================
    function dailyState() {
      // counts every claim (a missed day no longer resets the week)
      const claimable = canClaimDaily();
      const doneUpTo = claimable ? save.daily.streak % 7 : ((save.daily.streak - 1) % 7) + 1;
      return { claimable, doneUpTo, continuing: true };
    }
    const DAILY_PIC = { energy: "energy", hammer: "hammer", compass: "tp", flip: "flip", laser: "laser", hole: "blackhole" };
    function renderDaily() {
      const { claimable, doneUpTo } = dailyState(), g = $("daily-grid"), W = g.clientWidth || 390, H = 176;
      // seven days along an arc; the one to take now (or next) is the large one
      const cx = W / 2, cy = -W * 0.236, rx = W * 0.595, ry = 100 + W * 0.33 - 4, focus = doneUpTo % 7;
      g.innerHTML = `<svg width="${W}" height="${H}" fill="none" aria-hidden="true"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" stroke="#4A6BA3" stroke-width="1.8" stroke-dasharray="1 7" stroke-linecap="round"/></svg>`;
      DAILY_REWARDS.forEach((rw, i) => {
        const a = (142 - i * 17.33) * Math.PI / 180, z = i === focus ? 76 : rw.big ? 60 : 46, d = document.createElement("div"), done = i < doneUpTo;
        const x = Math.max(z / 2 + 6, Math.min(W - z / 2 - 6, cx + rx * Math.cos(a))), y = Math.min(H - z / 2 - 2, cy + ry * Math.sin(a));
        d.className = "sp-d"; d.style.left = x - z / 2 + "px"; d.style.top = y - z / 2 + "px"; d.appendChild(rewardPic(DAILY_PIC[rw.icon], z));
        d.setAttribute("role", "img"); d.setAttribute("aria-label", L`${i + 1}일째` + " · " + (done ? L("받음") : rw.label));
        if (done) { const c = document.createElement("span"); c.className = "ck"; c.innerHTML = CHECK_SVG; d.appendChild(c); }
        g.appendChild(d);
      });
      $("daily-now").textContent = (claimable ? L`${focus + 1}일째` : L("내일")) + " · " + DAILY_REWARDS[focus].label;
      $("daily-big").textContent = focus === 6 ? L("이번 주의 큰 보급이에요") : L`7일째에는 ${DAILY_REWARDS[6].label}`;
      $("daily-claim").disabled = !claimable; $("daily-claim-t").textContent = claimable ? L("오늘 보급 받기") : L("오늘 보급을 받았어요");
      renderMissions();
    }
    $("daily-claim").addEventListener("click", () => {
      const st = dailyState(); if (!st.claimable) return;
      save.daily.streak = save.daily.streak + 1; save.daily.last = todayStr();
      const rw = DAILY_REWARDS[(save.daily.streak - 1) % 7];
      if (rw.give.wallet) save.wallet += rw.give.wallet;
      if (rw.give.tp) save.tp += rw.give.tp;
      if (save.perks && save.perks.captain) { save.am += 100; setTimeout(() => toast(L("선장 면허 · 반물질 100")), 1400); }
      for (const kind of ["tools", "boosters"]) if (rw.give[kind]) for (const k in rw.give[kind]) save[kind][k] = (save[kind][k] || 0) + rw.give[kind][k];
      persistSave(); sfx.coin(); toast(L`${rw.label}을(를) 받았어요.`); renderDaily(); updateLobby();
    });
    $("open-daily").addEventListener("click", () => { sfx.click(); openModal("daily-modal"); renderDaily(); });

    function syncSettings() {
      $("set-music").classList.toggle("on", !!save.music); $("set-music").setAttribute("aria-pressed", String(!!save.music));
      $("set-sound").classList.toggle("on", !!save.sound); $("set-sound").setAttribute("aria-pressed", String(!!save.sound));
      $("set-vibrate").classList.toggle("on", !!save.vibrate); $("set-vibrate").setAttribute("aria-pressed", String(!!save.vibrate));
      $("set-fxshort").classList.toggle("on", !!save.fxShort); $("set-fxshort").setAttribute("aria-pressed", String(!!save.fxShort));
      document.querySelectorAll("#set-speed button").forEach(b => b.classList.toggle("active", b.dataset.speed === save.speed));
      document.querySelectorAll("#set-film button").forEach(b => b.classList.toggle("active", b.dataset.film === (save.launchFilm || "auto")));
      document.querySelectorAll("#set-lang button").forEach(b => b.classList.toggle("active", b.dataset.lang === LANG));
    }
    const openSettings = () => { sfx.click(); syncSettings(); openModal("settings-modal"); };
    $("settings-btn").addEventListener("click", openSettings);
    // the baked pictures arrive a moment after the first screen: repaint what was drawn without them
    pcThen.push(() => { try { syncSideIcons(); } catch (e) { /* not on the home */ } if (cfg && $("game-screen").classList.contains("active")) { updateHUD(); drawGameSky(sentDest(), null); } });
    $("game-settings").addEventListener("click", openSettings);
    $("game-how").addEventListener("click", howOpen); $("goal-board").addEventListener("click", howOpen); $("sg-how").addEventListener("click", subHow);
    $("set-music").addEventListener("click", () => { save.music = !save.music; persistSave(); save.music ? music.start() : music.stop(); syncSettings(); });
    $("set-sound").addEventListener("click", () => { save.sound = !save.sound; persistSave(); sfx.click(); syncSettings(); });
    $("set-fxshort").addEventListener("click", () => { save.fxShort = !save.fxShort; persistSave(); sfx.click(); syncSettings(); });
    $("phen-card").addEventListener("click", () => $("phen-card").classList.remove("show"));
    $("set-vibrate").addEventListener("click", () => { save.vibrate = !save.vibrate; persistSave(); syncSettings(); if (save.vibrate) haptic(40); });
    document.querySelectorAll("#set-lang button").forEach(b => b.addEventListener("click", () => {
      if (b.dataset.lang === LANG) return;
      sfx.click(); persistSave();
      try { localStorage.setItem("starlightLang", b.dataset.lang); } catch (_) {}
      location.reload();
    }));
    document.querySelectorAll("#set-film button").forEach(b => b.addEventListener("click", () => { save.launchFilm = b.dataset.film; persistSave(); sfx.click(); syncSettings(); }));
    document.querySelectorAll("#set-speed button").forEach(b => b.addEventListener("click", () => { save.speed = b.dataset.speed; speedScale = SPEED_MAP[save.speed] || 1; persistSave(); sfx.click(); syncSettings(); }));
    const HELP = [
      ["row", L("탐사선"), L("천체 4개를 한 줄로 맞추면 생겨요. 한 줄을 날아가며 부수고, 끝에서 스윙바이로 꺾여 최대 3칸을 더 부숩니다. 누르고 있으면 날아갈 길이 보여요.")],
      ["plane", L("인공위성"), L("2×2로 맞추면 생겨요. 목표 칸으로 날아가 그 주위를 돌며 십자 5칸을 부숩니다.")],
      ["bomb", L("유성"), L("ㄱ자나 ㅜ자로 맞추면 생겨요. 하늘에서 떨어져 주변 9칸을 부숩니다.")],
      ["rainbow", L("초신성"), L("5개를 한 줄로 맞추면 생겨요. 옆 천체와 바꾸면 폭발해서 그 색 천체를 모두 부숩니다.")],
      ["blackhole", L("블랙홀"), L("6개 이상 이어 맞추거나 워프 게이지를 채우면 생겨요. 주변 12칸(마름모 모양)을 빨아들입니다.")],
      ["ice", L("성간 얼음"), MECH_TIPS.ice.split(": ")[1] + " " + L("테두리의 턱이 남은 겹 수예요.")],
      ["rock", L("운석"), MECH_TIPS.rock.split(": ")[1] + " " + L("돌무더기는 1번, 석질은 2번, 석철질은 3번, 철질은 4번 맞혀야 해요.")],
      ["lock", L("중력 사슬"), MECH_TIPS.lock.split(": ")[1]],
      ["probe", L("착륙선"), MECH_TIPS.probe.split(": ")[1]]
    ];
    // start over / bring the earlier voyage back: asked once more in plain words before anything happens
    { let back = false;
      const ask = (b) => {
        const other = asideSave(); back = b; $("over-ask").hidden = false;
        $("over-t").textContent = b ? L`레벨 ${other.level.toLocaleString()}까지 간 지난 항해로 돌아갈까요?` : L("정말 처음부터 시작할까요?");
        $("over-p").textContent = b ? L`지금 항해(레벨 ${save.level.toLocaleString()})는 보관해 두고, 다시 바꿀 수 있어요.` : L`지금 항해(레벨 ${save.level.toLocaleString()})는 보관해 둬서 나중에 되살릴 수 있어요.` + (other ? " " + L`전에 보관한 레벨 ${other.level.toLocaleString()} 항해는 지워져요.` : "");
        $("over-yes").textContent = b ? L("되살리기") : L("처음부터 시작"); $("over-ask").scrollIntoView({ block: "nearest" });
      };
      const sync = () => { const o = asideSave(); $("over-ask").hidden = true; $("set-aside-row").hidden = !o; if (o) $("set-aside-sub").textContent = L`보관한 항해 · 레벨 ${o.level.toLocaleString()}`; };
      new MutationObserver(() => { if ($("settings-modal").classList.contains("show")) sync(); }).observe($("settings-modal"), { attributes: true, attributeFilter: ["class"] });
      $("set-over").addEventListener("click", () => { sfx.click(); ask(false); }); $("set-aside").addEventListener("click", () => { sfx.click(); ask(true); });
      $("over-no").addEventListener("click", () => { sfx.click(); $("over-ask").hidden = true; }); $("over-yes").addEventListener("click", () => startOver(back)); }
    $("set-tut").addEventListener("click", () => { sfx.click(); coachAgain(); });
    $("set-help").addEventListener("click", () => {
      sfx.click(); closeModal("settings-modal");
      const list = $("help-list"); list.replaceChildren();
      for (const [key, name, desc] of HELP) {
        const cv = document.createElement("canvas"); cv.width = 88; cv.height = 88;
        const c = cv.getContext("2d"); c.scale(2, 2); c.translate(22, 22);
        if (key === "ice") for (let i = 0; i < 4; i++) { c.save(); c.translate(i % 2 ? 10.5 : -10.5, i > 1 ? 10.5 : -10.5); drawGem(c, 1, 7); drawIce(c, 21, i + 1, 5); c.restore(); }
        else if (key === "rock") for (let i = 0; i < 4; i++) { c.save(); c.translate(i % 2 ? 10.5 : -10.5, i > 1 ? 10.5 : -10.5); drawRock(c, 9, i + 1, 2); c.restore(); }
        else if (key === "lock") { drawGem(c, 3, 13); drawLock(c, 13, 0); }
        else if (key === "probe") drawProbe(c, 16, 0);
        else drawSpecial(c, key, 1, 16, 0);
        const it = document.createElement("div"); it.className = "shop-item";
        const ic = document.createElement("div"); ic.className = "ic"; ic.style.background = "rgba(5,9,24,0.4)"; ic.appendChild(cv);
        const tx = document.createElement("div"); tx.innerHTML = `<b>${name}</b><small>${desc}</small>`;
        it.append(ic, tx); list.appendChild(it);
      }
      const cr = document.createElement("div"); cr.className = "atlas-note";
      cr.innerHTML = L("<b>자료 출처</b><br>태양·행성·달 표면 지도, 토성 고리, 은하수 배경: Solar System Scope (CC BY 4.0, NASA 자료 기반)")
        + L("<br>위성 지도(Celestia 프로젝트): 이오 CC BY 4.0 (ItzImcool, AstroChara, NASA/JPL-Caltech/ASI/USGS 등) · 가니메데·타이탄 CC BY 3.0 (Askaniy Anpilogov 외, NASA/JPL-Caltech/ASI/USGS) · 포보스 CC BY 3.0 (Askaniy Anpilogov, Phil Stooke) · 데이모스 CC0 (Phil Stooke) · 미란다·아리엘·엄브리엘·티타니아·오베론 CC BY-SA 4.0 (ItzImcool, Paul Schenk, NASA/JPL/Ted Stryk 외)")
        + L("<br>달·유로파·칼리스토·미마스·엔켈라두스·테티스·디오네·레아·이아페투스·트리톤·명왕성 지도: NASA (LRO, 보이저, 갈릴레오, 카시니, 뉴허라이즌스). 관측하지 못한 곳은 평균 색으로 채움")
        + L("<br>우리은하 지도: NASA/JPL-Caltech/R. Hurt(SSC/Caltech) · 은하 사진: 안드로메다·삼각형자리 은하 NASA/JPL-Caltech(GALEX), 대마젤란은하 NASA/JPL-Caltech/STScI(Spitzer), 소용돌이·솜브레로·더듬이 은하 NASA/ESA 허블 · M87은 빛 분포로 그린 그림 · 우주 배경 복사는 실제 측정과 같은 통계로 만든 지도(실제 하늘 지도 아님) · 은하단 위치: 실제 방향과 거리")
        + L("<br>궤도: 행성 NASA JPL Horizons, 소행성·혜성 국제천문연맹 소행성센터(MPC) · 크기·자전·분광형: NASA JPL 소천체 데이터베이스")
        + L("<br>탐사선 경로: NASA JPL Horizons · 탐사선 3D 모델: NASA 3D Resources(보이저, 파이어니어, 갈릴레오, 카시니, 주노, 허블, 제임스 웹, 국제우주정거장 등 19기, 로고와 국기는 지움). 나머지 탐사선은 공개된 크기를 바탕으로 직접 만든 모형")
        + L("<br>3D 엔진: three.js (MIT) · 천체 이름: 국제천문연맹, 미국 지질조사국 행성 명명 사전, 소행성센터");
      list.appendChild(cr);
      openModal("help-modal");
    });

    // ---------- Game controls ----------
    $("game-back").addEventListener("click", () => { if (busy && !(PH && PH.focus && !PH.focus.hit)) return; sfx.click(); roundEnded = true; toast(L("레벨을 멈추고 항해선으로 돌아왔어요.")); openLobby(); });
    $("tool-hammer").addEventListener("click", () => {
      if (busy || roundEnded) return;
      if (armedTool === "hammer") { armedTool = null; syncTools(); setStatus(L("망치를 내려놓았어요.")); return; }
      if (armedTool && armedTool !== "hammer") { armedTool = null; swapPick = null; selected = null; syncTools(); }
      if (save.tools.hammer <= 0) { toast(L("망치가 없어요. 정비소에서 살 수 있어요.")); return; }
      sfx.click(); armedTool = "hammer"; selected = null; syncTools(); setStatus(L("부술 칸을 누르세요. 다시 누르면 취소됩니다."));
    });
    // gravity flip and the drones act the moment they are pressed: the very first press only says what they do, the next one uses them
    let askTool = null;
    const askDone = () => { askTool = null; for (const k of ["shuffle", "drone"]) $("tool-" + k).classList.remove("armed"); };
    const firstAsk = (k, text, run) => {
      if (busy || roundEnded) return;
      sfx.click(); const first = (save.tools[k] || 0) > 0 && !(save.toolSeen && save.toolSeen[k]) && askTool !== k;
      askDone(); if (!first) { if ((save.tools[k] || 0) > 0) save.toolSeen = Object.assign({}, save.toolSeen, { [k]: 1 }); run(); return; }
      if (armedTool) { armedTool = null; swapPick = null; selected = null; syncTools(); }
      askTool = k; $("tool-" + k).classList.add("armed"); setStatus(text);
    };
    boardCanvas.addEventListener("pointerdown", askDone, true);
    for (const k of ["hammer", "meteor", "swap"]) $("tool-" + k).addEventListener("click", askDone, true);
    $("tool-shuffle").addEventListener("click", () => firstAsk("shuffle", L("중력 반전: 판 전체를 위아래로 뒤집어요. 한 번 더 누르면 써요."), useFlip));
    // aimed tools: tap the button to pick it up, tap again to put it down
    const armTool = (k, have, none, ask) => {
      if (busy || roundEnded) return;
      if (armedTool === k) { armedTool = null; swapPick = null; selected = null; syncTools(); setStatus(L("아이템을 내려놓았어요.")); return; }
      if ((save.tools[k] || 0) <= 0) { toast(none); return; }
      sfx.click(); armedTool = k; swapPick = null; selected = null; syncTools(); setStatus(ask);
    };
    $("tool-meteor").addEventListener("click", () => armTool("meteor", 0, L("유성우가 없어요. 정비소에서 살 수 있어요."), L("큰 유성이 떨어질 칸을 누르세요. 작은 유성 4개가 그 둘레에 쏟아져요.")));
    $("tool-swap").addEventListener("click", () => armTool("swap", 0, L("궤도 교체가 없어요. 정비소에서 살 수 있어요."), L("자리를 바꿀 첫 번째 블록을 누르세요. 떨어져 있어도 돼요.")));
    $("tool-drone").addEventListener("click", () => firstAsk("drone", L("탐사 드론: 얼음·운석 같은 장애물을 5개까지 부숴요. 한 번 더 누르면 써요."), useDrones));

    // =====================================================
    // 20. MAIN LOOP
    // =====================================================
    let last = performance.now(), lastObs = 0;
    // frame-rate watch for the 3D scene: if frames stay slow, render the 3D canvas at fewer pixels (session only)
    const perf3D = { q: 1, ema: 16.7, n: 0 };
    function watch3D(ms) {
      if (ms > 100) return;
      perf3D.ema += (ms - perf3D.ema) * 0.05;
      if (++perf3D.n < 120) return;
      perf3D.n = 0;
      if (perf3D.ema > 24 && perf3D.q > 0.55 && Space3D.mapScale) { perf3D.q *= 0.8; Space3D.mapScale(perf3D.q); perf3D.ema = 16.7; }
    }
    // a full-screen layer or a dialog covers the screens below: nothing underneath needs drawing
    const covered = () => sideways() || SV.open || $("sub-game").classList.contains("show") || $("story-overlay").classList.contains("show") || $("legend-overlay").classList.contains("show") || $("card-veil").classList.contains("show") && !$("card-veil").classList.contains("off") || $("launch-ov").classList.contains("show") || !!document.querySelector(".modal.show");
    // frame meter: shown with ?debug or ?fps, or after tapping the version line in the profile five times
    let fpsEl = null; const fpsS = { n: 0, worst: 0, t: 0 };
    function fpsShow(on) { if (on && !fpsEl) { fpsEl = document.createElement("div"); fpsEl.id = "fps-meter"; document.body.appendChild(fpsEl); } else if (!on && fpsEl) { fpsEl.remove(); fpsEl = null; } }
    function fpsTick(ms, now) {
      fpsS.n++; if (ms < 1000) fpsS.worst = Math.max(fpsS.worst, ms);
      if (now - fpsS.t >= 1000) { fpsEl.textContent = L`${Math.round(1000 * fpsS.n / (now - fpsS.t))} fps · 가장 긴 프레임 ${Math.round(fpsS.worst)}ms`; fpsS.n = 0; fpsS.worst = 0; fpsS.t = now; }
    }
    function loop(now) {
      const ms = now - last, dt = Math.min(0.07, ms / 1000); last = now; runTweens();   // a slow phone frame (down to ~14 fps) no longer makes the game itself run slow
      if (fpsEl) fpsTick(ms, now);
      if (!travel && covered()) {
        if ($("detail-modal").classList.contains("show") && detailBody) {
          const s = sizeCanvas($("detail-canvas"));
          if (s) { s.ctx.clearRect(0, 0, s.w, s.h); drawCelestial(s.ctx, s.w / 2, s.h / 2, Math.min(s.w, s.h) * 0.3, detailBody, now); }
        }
        requestAnimationFrame(loop); return;
      }
      // the home's 3D sky covers the star backdrop: skip drawing it there
      // ...and on the puzzle screen its own opaque sky (game-sky) covers it too
      if (travel || !($("lobby-screen").classList.contains("active") && lobbyGL) && !$("game-screen").classList.contains("active")) renderSpaceBg(now);
      if (travel) renderTravel(now);
      else if ($("arrival").classList.contains("show") && arrival) renderArrival(now);
      else if ($("lobby-screen").classList.contains("active")) { if (now - lastObs > (homeBusy() ? 0 : 30)) { lastObs = now; lobbyGL = false; renderObservatory(now); if (!lobbyGL && mapGL.parentNode === $("observatory")) mapGL.style.visibility = "hidden"; watch3D(ms); } }
      else if ($("map-screen").classList.contains("active")) { renderMap(now); watch3D(ms); }
      else if ($("game-screen").classList.contains("active")) { updatePhysics(dt); renderBoard(now); tripDraw(now); }
      if ($("detail-modal").classList.contains("show") && detailBody) {
        const s = sizeCanvas($("detail-canvas"));
        if (s) { s.ctx.clearRect(0, 0, s.w, s.h); drawCelestial(s.ctx, s.w / 2, s.h / 2, Math.min(s.w, s.h) * 0.3, detailBody, now); }
      }
      requestAnimationFrame(loop);
    }
    let resizeTimer = null;
    addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => { initSpaceBg(); if ($("game-screen").classList.contains("active")) resizeBoard(); }, 120);
    });
    document.addEventListener("pointerdown", () => { getAudio(); music.start(); }, { once: true });
    document.addEventListener("visibilitychange", () => { if (document.hidden) music.stop(); else if (save.music && audioCtx) music.start(); });

    if (/[?&]debug/.test(location.search)) {
      window.__so = { lessonWorlds: Object.keys(WORLD_TIPS).filter(k => k !== "flare" && !BOSS[k]).map(k => k === "flareAt" ? "flare" : k), lessonList, lessonMove, lessonLevel, howOpen, subLessons, subHow, photoStart, photoPlan, photoFull, photoFeed, photoTurn, photoShots, focusAt, get PH() { return PH; }, get TR() { return TR; }, tripArrive, tripNow, setProg: (f) => { for (const g of cfg.goals) { const n = Math.floor(g.target * f); if (g.type === "energy") progress.energy = n; else if (g.type === "gem") progress.gems[g.gemId] = n; else progress[g.type] = n; } updateHUD(); }, isNamed, isKnown, scopeShot, ALBUM, albumSeen, albumOpen, albumCheck, openAlbum, canReach, mapShowProbe, voyLaunches, clockAnim, zoneBake, stretchPlaces, showStory, showLegend, voyStory: voyStoryFor, levelRewards, setFoundFull, setFoundNow: () => { setFoundCache = null; return setFound(); }, subPair, get lxExtra() { return LX ? LX.scene.children.filter(c => !LX.set.has(c) && c !== (LX.rig && LX.rig.root) && c !== (LX.pad && LX.pad.g)).length : 0; },
        subState, probePath, swingCells, tidalCells, diamondKeys, handleSpecialSwap, gameWait: wait, setMoves: (n) => { movesLeft = n; updateHUD(); }, craftWorldAt: craftWorld, setFast, homeView, lobbyCam, get cfg() { return cfg; }, get mark() { return mark; }, setHistTry: (k) => { histTry = k; }, histMissionNow, get ice() { return ice; }, get mask() { return mask; },         get state() { return { busy, roundEnded, fast: fastFwd, movesLeft, level: cfg && cfg.level, progress, goals: cfg && cfg.goals, score }; },
        FarScene, openSkyView, SV, skyBodies, closeSkyView, skyDbg: { onOrient, sensorBasis }, findPossibleMove, litCell, BEING_OF, touchBeing, ringCells, farState: () => FS, FS: () => FS,
        // tests: how many tiles a swap would clear, with a bonus for those beside a being (0 = not a match)
        tryMove: (a, b) => { if (!inBoard(b.r, b.c) || !inBoard(a.r, a.c) || !litCell(a.r, a.c) || !litCell(b.r, b.c) || !isMovable(grid[a.r][a.c]) || !isMovable(grid[b.r][b.c])) return 0; const f = (p, q) => { const t = grid[p.r][p.c]; grid[p.r][p.c] = grid[q.r][q.c]; grid[q.r][q.c] = t; }, m = mirrorPair(a, b); f(a, b); if (m) f(m.a, m.b);
          const hit = findMatches(); let n = hit.size; if (n) { const need = new Set(cfg.goals.filter(g => g.type === "gem" && goalCurrent(g) < g.target).map(g => g.gemId)), tw = new Set(); for (const k of hit) { const [r, c] = parseK(k); if (grid[r][c] && need.has(grid[r][c].gemId)) n += 1; if (ice[r][c]) n += 1; if (farOn()) { const w = cfg.world; if (w === "thread" && grid[r][c].link) n += 4; if (w === "echo" && ringOf(r, c) === FS.ring) n += 2; if (w === "lava" && r >= lavaTop(c) - 1) n += 4; if (w === "dustring" && FS.dust.has(k)) n += 3; if (farX("bot")) n += farX("bot")(r, c); if (w === "slide") for (const [y, x] of beingCells()) if (Math.abs(y - r) + Math.abs(x - c) === 1) { const dr = y - r, dc = x - c; const ok = SLIDE_HOLES.some(h => dr ? h[1] === x : h[0] === y) ? 9 : -1; n += ok; } if (w === "feed") for (const [y, x] of beingCells()) if (Math.abs(y - r) + Math.abs(x - c) === 1 && grid[y][x].want === grid[r][c].gemId) n += 9; if (w === "quad" && !FS.on[(r > 3 ? 2 : 0) + (c > 3 ? 1 : 0)]) n += 3; if (w === "cradle" && FS.cr.some(q => q.r === r && q.c === c)) n += 6; if (w === "order" && grid[r][c].gemId === FS.want) n += 4; if (w === "jet" && grid[r][c].gemId === FS.want && (c === 3 || c === 4)) n -= 1; if (w === "lens" && FS.l.some(([a, b]) => r >= a && r < a + 2 && c >= b && c < b + 2)) n += 3; } for (const [y, x] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) if (inBoard(y, x) && isBeing(grid[y][x]) && !grid[y][x].awake) { if (grid[y][x].who === "twin") { tw.add(K(y, x)); if (tw.has(K(y, 7 - x))) n += 8; } else n += 5; } } }
          if (n && cfg.foes) n += foeBot([...hit].map(k => parseK(k)));
          if (n && farX("botEnd")) n += farX("botEnd")(b);
          if (n && cfg.world === "lure") for (const [r, c] of beingCells()) { const near = (y, x) => Math.min(...FS.pools.map(q => Math.abs(q[0] - y) + Math.abs(q[1] - x))); let y = r, x = c; for (let i = 0; i < 2; i++) { const dy = b.r - y, dx = b.c - x; if (Math.abs(dy) >= Math.abs(dx)) y += Math.sign(dy); else x += Math.sign(dx); } n += 4 * Math.max(0, near(r, c) - near(y, x)); }
          if (m) f(m.a, m.b); f(a, b); return n; }, setPlaceTry: (k) => { placeTry = k; }, setFoeTry: (o) => { foeTry = o; }, setSentTry: (n) => { sentTry = n; }, SENT, SENT_AT, storyLevel, unkPlan, unkName, BEINGS, foeCells, FOE_DO, FOE_KINDS, ink: () => ink, isCons, engNext, syncObserve, voyNext, voyComplete, setSignalTry: (v) => { signalTry = v; }, openSignal, worldOf, FAR_RULES, get frostAim() { return frostAim; }, trySwap, tapSpecial, launchLevel, get grid() { return grid; }, get boss() { return boss; }, get binaryActive() { return binaryActive; }, get fogN() { return fog.flat().filter(Boolean).length; }, save, getLevelConfig, DESTS, startTravel, openMap, openLobby, openShop, persistSave, mapState, flyTo, sim, craft, showMapInfo, craftTrail, openDetail, onLevelClear, openAtlasTab, ensureMissions, track, setTravelT: (f) => { if (travel) { travel.start = performance.now() - f * travel.dur; travel.dur = 1e9 * 0 + travel.dur; travel.frozen = f; } },
        voyPlay, craftWorld, worldPos, DEST_MAP, openCard, onLevelFail, openSub, startSubGame, subFinish, get SG() { return SG; }, SPINE, VOY_HIST, voyNews, voyGoal, voyOnClear, voyPlay, voyLaunches, playLaunch, playApollo, playBlackHole, playFlyIn, solarDone, zoomAt, CraftFile, hitCells: (ks) => applyDamage(new Set(ks), new Set()), hurtBoss, bossPenalty, bossIceLeft, bossAim, bossStrike, setBossTry: (k) => { bossTry = k; }, bossKindOf, BOSS, get fog() { return fog; }, get iceGrid() { return ice; }, skyJoin, skyJoinHas, subWeekPair, flyTo, voyClock, spineOK, showStory, voyStoryFor, MODS, modLv, voyN, shipUpgrade, observe, robotTrip, get Space3D() { return Space3D; }, ROCKET_DB, ROCKET, rocketFor, OUR_ROCKET, get LX() { return LX; }, openVehicle, renderProbes, renderRockets, VOY_PROBES, openRank, openHistory, openPass, openProfile, passAdd, passState, passClaim, get pass() { return save.pass; },
        setSpeed: (s) => { save.speed = s; speedScale = SPEED_MAP[s]; }
      };
    }
    fillIcons();
    subInput();
    catalogInit();
    lobby6Init(); { const b = $("open-photo"); if (b) b.addEventListener("click", () => { sfx.click(); photoPlan(); }); } moveInit();
    labInit();
    if (ALL_OPEN) openEverything();
    initSpaceBg();
    updateLobby();
    syncTools();
    // the loading screen (p1b_boot.html) stays until the home is drawn with its real maps; the first story and the notices wait for it
    const boot = window.__boot, afterBoot = (f, ms) => boot.gone.then(() => setTimeout(f, ms)), bootT = performance.now();
    // the Earth of the loading screen settles onto the Earth of the home; anywhere else the home makes its own approach
    boot.onleave = (ho, el) => {
      if (!lobbyBody || lobbyBody.id !== "earth") { if (!homeView.introT) homeView.introT = performance.now(); return; }
      const g = homeGeom(el.offsetWidth, el.offsetHeight); homeView.introT = 0;
      ho.style.transform = `translateY(${g.ey - ho.offsetTop}px) scale(${g.er / (ho.firstElementChild.offsetWidth * 0.447)})`;   // the globe's radius is 0.447 of its picture's width
    };
    (function homeDrawn() { if (lobbyGL || performance.now() - bootT > 4000) boot.ready(); else setTimeout(homeDrawn, 60); })();
    afterBoot(voyBoot, boot.over ? 700 : 0);   // straight after the loading screen: no moment in which a level could be started under the first story
    if (migratedFromOld) afterBoot(() => toast(L("새 항해가 시작됐어요. 모아 둔 에너지와 도구는 그대로 옮겼어요.")), 800);
    else if (shipRefund) afterBoot(() => toast(L`우주선 방식이 바뀌어 탐사 포인트 ${shipRefund.toLocaleString()}을 돌려드렸어요.`), 900);
    else if (speedMoved) { persistSave(); afterBoot(() => toast(L("연출 속도를 '보통'으로 바꿨어요. 설정에서 바꿀 수 있어요.")), 900); }
    fpsShow(/[?&](debug|fps)/.test(location.search) || !!save.fpsMeter);
    requestAnimationFrame(loop);
  })();
  </script>
</body>
</html>
