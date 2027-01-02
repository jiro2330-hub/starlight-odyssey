
    // =====================================================
    // META: rarity & lucky finds, collection sets & titles, missions, sky events, tonight's sky, next goal
    // =====================================================
    // ---- lucky finds reorder cards; the swaps are saved and replayed so the "found = first N" model still holds ----
    (function applySwaps() {
      for (const id in save.swaps) {
        const d = DEST_MAP[id]; if (!d) continue;
        for (const [a, b] of save.swaps[id]) if (d.cards[a] && d.cards[b]) { const t = d.cards[a]; d.cards[a] = d.cards[b]; d.cards[b] = t; }
      }
    })();
    const RARITY_NAME = [L("흔함"), L("유명"), L("전설")];
    function luckyChance(stars, ev) {
      return 0.12 + (stars === 3 ? 0.08 : 0) + 0.02 * modLv("scope") + (ev ? 0.1 : 0);
    }
    function luckyPick(d, from) {
      const pool = [];
      for (let j = from; j < d.cards.length; j++) if (d.cards[j].r >= 1) pool.push(j);
      if (!pool.length) return -1;
      const legends = pool.filter(j => d.cards[j].r === 2);
      const src = legends.length && Math.random() < 0.35 ? legends : pool;
      return src[Math.floor(Math.random() * src.length)];
    }
    function moveCard(d, from, to) {
      if (from === to) return;
      const t = d.cards[to]; d.cards[to] = d.cards[from]; d.cards[from] = t;
      (save.swaps[d.id] || (save.swaps[d.id] = [])).push([to, from]);
    }
    function markNew(d, from, to) {
      const a = save.newCards[d.id] || (save.newCards[d.id] = []);
      for (let i = from; i < to; i++) a.push(i);
      if (a.length > 400) a.splice(0, a.length - 400);
    }

    // ---- collection sets ----
    const SET_TOTAL = {};
    for (const sd of SET_DEFS) {
      if (sd.dests) SET_TOTAL[sd.id] = sd.dests.length;
      else { let n = 0; for (const d of DESTS) for (const c of d.cards) if (c.s && c.s.includes(sd.id)) n++; SET_TOTAL[sd.id] = n; }
    }
    let setFoundCache = null; const setPart = {};
    const setFoundFull = () => { for (const k in setPart) delete setPart[k]; setFoundCache = null; return setFound(); };   // for the tests: everything from the beginning
    function setFound() {
      if (setFoundCache) return setFoundCache;
      const out = {};
      for (const sd of SET_DEFS) out[sd.id] = 0;
      // 36,000 names: only a place whose count (or order) changed is counted again, so a cleared level does not stall the phone
      for (const d of DESTS) {
        const f = foundCount(d), sw = (save.swaps[d.id] || []).length; let k = setPart[d.id];
        if (!k || k.f !== f || k.sw !== sw) { k = setPart[d.id] = { f, sw, n: {} }; for (let i = 0; i < f; i++) { const s = d.cards[i].s; if (s) for (const id of s) k.n[id] = (k.n[id] || 0) + 1; } }
        for (const id in k.n) out[id] += k.n[id];
      }
      for (const sd of SET_DEFS) if (sd.dests) out[sd.id] = sd.dests.filter(id => sd.mode === "visit" ? save.visited.includes(id) : (DEST_MAP[id] && foundCount(DEST_MAP[id]) >= DEST_MAP[id].cards.length)).length;
      return (setFoundCache = out);
    }
    const setStages = (sd) => SET_TOTAL[sd.id] >= 50 ? [0.25, 0.5, 0.75, 1] : [1];
    function setWhere(sd) {
      // the first destination that still holds a missing card of this set
      if (sd.dests) { const id = sd.dests.find(x => sd.mode === "visit" ? !save.visited.includes(x) : !(DEST_MAP[x] && foundCount(DEST_MAP[x]) >= DEST_MAP[x].cards.length)); return id ? DEST_MAP[id] : null; }
      for (const d of DESTS) { const f = foundCount(d); for (let i = f; i < d.cards.length; i++) if (d.cards[i].s && d.cards[i].s.includes(sd.id)) return d; }
      return null;
    }
    // grant any newly reached stages; returns the messages to show
    function checkSets() {
      setFoundCache = null;
      const F = setFound(), msgs = [];
      for (const sd of SET_DEFS) {
        const st = setStages(sd), have = save.sets[sd.id] || 0, tot = SET_TOTAL[sd.id];
        let k = have;
        while (k < st.length && F[sd.id] >= Math.ceil(tot * st[k])) {
          const last = k === st.length - 1, rw = sd.reward;
          const tp = last ? rw.tp : Math.round(rw.tp * 0.2);
          save.tp += tp; save.lifetimeTp += tp;
          const parts = [L`탐사 포인트 +${tp}`];
          if (last && rw.skin && !save.skinsOwned.includes(rw.skin)) { save.skinsOwned.push(rw.skin); parts.push(L`도장 '${(SKINS.find(s => s.key === rw.skin) || {}).name}'`); }
          if (last && rw.title) parts.push(L`칭호 '${rw.title}'`);
          if (last && rw.perk === "warp3") { save.perks.warp3 = 1; parts.push(L("워프 충전 +3% (영구)")); }
          msgs.push({ set: sd, last, pct: Math.round(st[k] * 100), text: parts.join(" · ") });
          k++;
        }
        save.sets[sd.id] = k;
      }
      return msgs;
    }
    const earnedTitles = () => [...(save.perks && save.perks.captain ? [L("선장")] : []), ...SET_DEFS.filter(sd => sd.reward.title && (save.sets[sd.id] || 0) >= setStages(sd).length).map(sd => sd.reward.title)];

    // ---- missions ----
    const DAILY_TPL = [
      { k: "laser", n: 10, t: (n) => L`탐사선 ${n}번 발사` }, { k: "star3", n: 3, t: (n) => L`별 3개로 ${n}판 깨기` },
      { k: "chain5", n: 2, t: (n) => L`5연쇄 이상 ${n}번` }, { k: "hole", n: 3, t: (n) => L`블랙홀 ${n}번 터뜨리기` },
      { k: "rock", n: 15, t: (n) => L`운석 ${n}개 부수기`, ok: () => save.level >= 12 }, { k: "clear", n: 5, t: (n) => L`레벨 ${n}판 깨기` },
      { k: "plane", n: 6, t: (n) => L`인공위성 ${n}번 발사` }, { k: "bomb", n: 5, t: (n) => L`유성 ${n}번 떨어뜨리기` }
    ];
    // ok = can be finished from where the player stands now; dead = has become impossible (then this week's is drawn again)
    const namesLeft = () => save.voy.act === 3 && !voyGoal().done ? 1e9 : curDest().cards.length - foundCount(curDest());
    const WEEKLY_TPL = [
      { k: "clear", n: 30, t: (n) => L`레벨 ${n}판 깨기` }, { k: "setcard", n: 15, t: (n) => L`컬렉션 카드 ${n}장 찾기`, ok: () => namesLeft() > 300, dead: () => namesLeft() <= 0 },
      { k: "newdest", n: 2, t: (n) => L`새 목적지 ${n}곳 방문`, ok: () => save.voy.act === 3 && !voyGoal().done, dead: () => save.voy.act !== 3 || !!voyGoal().done }, { k: "star3", n: 15, t: (n) => L`별 3개로 ${n}판 깨기` }, { k: "rare", n: 3, t: (n) => L`유명·전설 카드 ${n}장 찾기`, ok: () => save.voy.act === 3 && !voyGoal().done, dead: () => save.voy.act !== 3 && namesLeft() <= 0 }
    ];
    function seeded(str) { let h = 2166136261; for (const ch of str) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 1e6) / 1e6; }; }
    function weekKey() { const d = new Date(); const day = (d.getDay() + 6) % 7; d.setDate(d.getDate() - day); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; }
    function ensureMissions() {
      const today = todayStr(), wk = weekKey();
      let m = save.missions;
      if (!m || m.day !== today) {
        const rnd = seeded("d" + today), pool = DAILY_TPL.filter(t => !t.ok || t.ok()), list = [];
        while (list.length < 3) list.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]);
        m = { day: today, daily: list.map(t => ({ k: t.k, n: t.n, p: 0, c: 0 })), box: 0, week: m && m.week === wk ? m.week : wk, weekly: m && m.week === wk ? m.weekly : null };
      }
      const cur = m.weekly && WEEKLY_TPL.find(t => t.k === m.weekly.k), gone = cur && cur.dead && !m.weekly.c && m.weekly.p < m.weekly.n && cur.dead(), dead = gone && !m.weekly.p;
      if (gone && !dead && m.week === wk) m.weekly.p = m.weekly.n;   // begun, then no longer possible: count it as done
      if (!m.weekly || m.week !== wk || dead) { const pool = WEEKLY_TPL.filter(t => !t.ok || t.ok()), t = pool[Math.floor(seeded("w" + wk)() * pool.length)]; m.week = wk; m.weekly = { k: t.k, n: t.n, p: 0, c: 0 }; }
      save.missions = m; return m;
    }
    function track(k, n = 1) {
      if (PH && cfg && cfg.photo) return;   // a photo mission costs no heart, so it does not count for the daily tasks
      const m = ensureMissions();
      for (const x of [...m.daily, m.weekly]) if (x.k === k && x.p < x.n) x.p = Math.min(x.n, x.p + n);
      save.stats[k] = (save.stats[k] || 0) + n;
    }
    const missionLabel = (x, weekly) => ((weekly ? WEEKLY_TPL : DAILY_TPL).find(t => t.k === x.k) || { t: () => x.k }).t(x.n);
    const missionsClaimable = () => { const m = ensureMissions(); return m.daily.some(x => x.p >= x.n && !x.c) || (m.daily.every(x => x.c) && !m.box) || (m.weekly.p >= m.weekly.n && !m.weekly.c); };

    // ---- sky events (dates checked against NASA eclipse tables, NAOJ / EarthSky opposition lists, ESA / NASA mission pages) ----
    const EVENTS = [
      { id: "qua", kind: "meteor", annual: ["01-01", "01-05"], dest: "con-Boo", name: L("사분의자리 유성우"), dir: L("새벽 북동쪽 하늘") },
      { id: "lyr", kind: "meteor", annual: ["04-20", "04-24"], dest: "con-Lyr", name: L("거문고자리 유성우"), dir: L("자정 넘어 동쪽 하늘") },
      { id: "eta", kind: "meteor", annual: ["05-03", "05-08"], dest: "con-Aqr", name: L("물병자리 에타 유성우"), dir: L("새벽 동쪽 하늘") },
      { id: "per", kind: "meteor", annual: ["08-10", "08-15"], dest: "con-Per", name: L("페르세우스자리 유성우"), dir: L("밤 북동쪽 하늘") },
      { id: "ori", kind: "meteor", annual: ["10-19", "10-23"], dest: "con-Ori", name: L("오리온자리 유성우"), dir: L("자정 넘어 동쪽 하늘") },
      { id: "leo", kind: "meteor", annual: ["11-15", "11-19"], dest: "con-Leo", name: L("사자자리 유성우"), dir: L("새벽 동쪽 하늘") },
      { id: "gem", kind: "meteor", annual: ["12-11", "12-16"], dest: "con-Gem", name: L("쌍둥이자리 유성우"), dir: L("밤 동쪽 하늘") },
      { id: "sol2702", kind: "eclipse", from: "2027-02-05", to: "2027-02-07", dest: "sun", name: L("금환일식 (남아메리카·아프리카)") },
      { id: "lun2702", kind: "eclipse", from: "2027-02-19", to: "2027-02-21", dest: "moon", name: L("반영월식") },
      { id: "lun2707", kind: "eclipse", from: "2027-07-17", to: "2027-07-19", dest: "moon", name: L("반영월식") },
      { id: "sol2708", kind: "eclipse", from: "2027-08-01", to: "2027-08-03", dest: "sun", name: L("개기일식 (스페인·북아프리카·아라비아)") },
      { id: "lun2708", kind: "eclipse", from: "2027-08-16", to: "2027-08-18", dest: "moon", name: L("반영월식") },
      { id: "lun2801", kind: "eclipse", from: "2028-01-11", to: "2028-01-13", dest: "moon", name: L("부분월식") },
      { id: "sol2801", kind: "eclipse", from: "2028-01-25", to: "2028-01-27", dest: "sun", name: L("금환일식 (남아메리카·유럽)") },
      { id: "lun2807", kind: "eclipse", from: "2028-07-05", to: "2028-07-07", dest: "moon", name: L("부분월식") },
      { id: "sol2807", kind: "eclipse", from: "2028-07-21", to: "2028-07-23", dest: "sun", name: L("개기일식 (오스트레일리아·뉴질랜드)") },
      { id: "lun2812", kind: "eclipse", from: "2028-12-30", to: "2029-01-01", dest: "moon", name: L("개기월식") },
      { id: "jup27", kind: "opposition", from: "2027-02-06", to: "2027-02-16", dest: "jupiter", name: L("목성 충 (가장 잘 보이는 때)") },
      { id: "mar27", kind: "opposition", from: "2027-02-14", to: "2027-02-24", dest: "mars", name: L("화성 충 (가장 잘 보이는 때)") },
      { id: "sat27", kind: "opposition", from: "2027-10-13", to: "2027-10-23", dest: "saturn", name: L("토성 충 (가장 잘 보이는 때)") },
      { id: "hera", kind: "mission", from: "2026-11-15", to: "2027-01-31", dest: "didymos", name: L("헤라, 디디모스 탐사 중") },
      { id: "lucy27", kind: "mission", from: "2027-08-09", to: "2027-08-15", dest: "trojans", name: L("루시 탐사선, 트로이 소행성 에우리바테스 통과 (예정)") }
    ];
    function ymd(d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; }
    function activeEvents(date = new Date()) {
      const s = ymd(date), md = s.slice(5), y = date.getFullYear();
      return EVENTS.filter(e => !(e.kind === "mission" && save.voy.act === 1)).filter(e => e.annual ? md >= e.annual[0] && md <= e.annual[1] : s >= e.from && s <= e.to).map(e => ({ ...e, key: e.annual ? `${e.id}-${y}` : e.id }));
    }
    const eventFor = (d) => d && activeEvents().find(e => e.dest === d.id);

    // ---- tonight's sky over Seoul at 21:00 ----
    function tonightSky() {
      const now = new Date(), t = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 21, 0, 0);
      const jd = t.getTime() / 86400000 + 2440587.5, T = (jd - 2451545) / 36525;
      const gmst = (280.46061837 + 360.98564736629 * (jd - 2451545) + 0.000387933 * T * T) % 360;
      const lo = skyLoc(), lst = (gmst + lo.lon + 720) % 360, lat = lo.lat * Math.PI / 180;
      const list = [];
      for (const d of DESTS) {
        if (d.cat !== "constellation" || d.ra == null) continue;
        const H = (lst - d.ra) * Math.PI / 180, dec = d.dec * Math.PI / 180;
        const alt = Math.asin(Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(H)) * 180 / Math.PI;
        if (alt > 25) list.push({ d, alt });
      }
      return list.sort((a, b) => b.alt - a.alt).slice(0, 3).map(x => x.d);
    }
    const evMul = () => 2 + 0.2 * modLv("antenna"), evMulText = () => String(Math.round(evMul() * 10) / 10);
    // find the next n names of a place; returns the names found (.bonus = points paid when that completes the place)
    function addNames(d, n) {
      const f = foundCount(d), got = d.cards.slice(f, f + n); if (!got.length) return got;
      save.foundN[d.id] = f + got.length; markNew(d, f, f + got.length); starSetCache = null; setFoundCache = null;
      const sc = got.filter(c => c.s).length, rare = got.filter(c => c.r).length;
      if (sc) track("setcard", sc); if (rare) track("rare", rare);
      if (!save.completed[d.id] && save.foundN[d.id] >= d.cards.length) { save.completed[d.id] = 1; const b = Math.round(20 + Math.min(400, Math.sqrt(d.cards.length) * 12)); save.tp += b; save.lifetimeTp += b; got.bonus = b; }
      return got;
    }
    // names found by a module; where none are left, a few exploration points instead
    function moduleNames(d, n) { const got = addNames(d, n), k = got.length, tp = (n - k) * SPARE_TP; save.tp += tp; save.lifetimeTp += tp; return { k, tp, bonus: got.bonus || 0 }; }
    const bonusText = (r) => (r.bonus ? L` · 탐사 완료 보너스 +${r.bonus}` : "") + (r.k && r.tp ? L` · 탐사 포인트 +${r.tp}` : "");
    // the exploration robot works once a day, on the first level cleared: this place first, then anywhere already visited
    function robotTrip() {
      const l = modLv("robot"); if (!l || save.robotDay >= todayStr()) return null;
      save.robotDay = todayStr();
      const open = (d) => d && foundCount(d) < d.cards.length, here = curDest();
      const d = open(here) ? here : save.visited.map(id => DEST_MAP[id]).find(open) || here, r = moduleNames(d, l);
      return r.k ? L`탐사 로봇이 ${d.name}에서 이름 ${r.k}개를 찾아왔어요` + bonusText(r) : L`탐사 로봇이 돌아왔어요 · 탐사 포인트 +${r.tp}`;
    }
    // solar panels: the first few clears of the day count double
    function solarMul() {
      const l = modLv("solar"); if (!l) return 1;
      if (!save.solar || save.solar.d < todayStr()) save.solar = { d: todayStr(), n: 0 };
      if (save.solar.n >= l) return 1; save.solar.n++; return 2;
    }
    function observe(d) {
      if (save.obsCons && save.obsCons[d.id] && save.observed === todayStr()) return;
      const gift = save.observed !== todayStr(), first = !isVisited(d); save.observed = todayStr();
      if (!save.obsCons || typeof save.obsCons !== "object") save.obsCons = {};
      save.obsCons[d.id] = 1;
      if (first) { save.visited.push(d.id); track("newdest"); }
      if (foundCount(d) < d.cards.length) {   // one look at it in the real sky brings all its names
        const f = foundCount(d), got = addNames(d, d.cards.length), k = got.length;
        const msgs = checkSets(); persistSave();
        toast(k > 1 ? L`${d.name} 관측: '${cardName(d.cards[f])}' 외 ${k - 1}개를 발견했어요.` : L`${d.name} 관측: '${cardName(d.cards[f])}'을(를) 발견했어요.`);
        if (got.bonus) setTimeout(() => toast(L`${d.name} 탐사 완료 보너스 +${got.bonus}`), 1600);
        msgs.forEach((m, i) => setTimeout(() => toast(L`컬렉션 '${m.set.name}' ${m.last ? L("완성") : m.pct + "%"} · ${m.text}`), 1600 * (i + 1 + (got.bonus ? 1 : 0))));
      } else {
        if (gift) save.wallet += 10; persistSave();
        toast(gift ? L`${d.name}의 이름은 모두 찾았어요. 별빛 에너지 +10` : L`${d.name}의 이름은 모두 찾았어요.`);
      }
      if (first && skyJoinHas(d) && !storyOff()) setTimeout(() => skyJoin(d), 1500);
      updateLobby();
    }

    // ---- the one "next goal" for the lobby ----
    function nextGoal() {
      if (upgradeReady()) return { icon: "ship", label: L("모듈 10개 완성"), text: L("다음 우주선으로 업그레이드할 수 있어요"), btn: L("격납고"), act: () => openShop("hangar"), hot: true };
      // 0) the voyage: history, building the ship, or this place's levels / the next place to fly to
      const vg = voyGoal();
      if (!vg.done) {
        const nd = vg.nextDest;
        if (!nd) return { icon: save.voy.act === 3 ? "compass" : save.voy.act === 2 ? "engine" : "map", label: vg.label, text: vg.text, btn: L("출발"), act: () => openPreLevel() };
        if (canReach(nd)) return { icon: "map", label: vg.label, text: vg.text, btn: L("출발"), act: () => startTravel(nd), hot: true };
        if (nd.zi > save.ship.engine) return { icon: "engine", label: L`${nd.name}에 가려면`, text: L`엔진 ${engNo(nd.zi)}단계 · ${ZONES[nd.zi].engine}`, btn: L("정비소"), act: () => openShop("upgrade"), hot: true };
        return { icon: "engine", label: L`${nd.name}에 가려면`, text: L`항속 거리 ${nd.range}단계`, btn: L("정비소"), act: () => openShop("upgrade"), hot: true };
      }
      const F = setFound();
      // 1) a set that is almost done
      for (const sd of SET_DEFS) {
        const st = setStages(sd), have = save.sets[sd.id] || 0; if (have >= st.length) continue;
        const need = Math.ceil(SET_TOTAL[sd.id] * st[have]) - F[sd.id];
        if (need > 0 && need <= 2) { const w = setWhere(sd); return { icon: "atlas", label: L("곧 완성되는 컬렉션"), text: L`${sd.name} · ${need}개 남음${w ? L` · ${w.name}에 있어요` : ""}`, btn: L("도감"), act: () => openAtlasTab("sets") }; }
      }
      // 2) engine upgrade within reach (about 3 levels)
      const nx = engNext(save.ship.engine);
      if (nx < ZONES.length) {
        const gap = ENGINE_COST[nx] - save.tp;
        if (gap <= 0) return { icon: "engine", label: L("엔진 강화 가능"), text: L`${ZONES[nx].engine} → '${ZONES[nx].name}' 구간 개방`, btn: L("정비소"), act: () => openShop("upgrade"), hot: true };
        if (gap <= 75) return { icon: "engine", label: L("엔진 강화까지"), text: L`탐사 포인트 ${gap} · 약 ${Math.max(1, Math.ceil(gap / 25))}판`, btn: L("출발"), act: () => openPreLevel() };
      }
      // 3) names left here
      const d = curDest(), left = d.cards.length - foundCount(d);
      if (left > 0 && left <= 60) return { icon: "compass", label: L("이곳의 남은 이름"), text: L`${d.name} · ${left.toLocaleString()}개`, btn: L("출발"), act: () => openPreLevel() };
      // 4) the old recommendation / blocker
      const rec = recommendDest(), blk = nextBlocker();
      if (rec) return { icon: "map", label: L`추천 목적지 · ${zoneOf(rec).name}`, text: isNamed(rec) ? rec.name : L("미확인 천체"), btn: L("출발"), act: () => startTravel(rec) };
      if (blk) return { icon: "engine", label: L("다음 목적지로 가려면"), text: blk.part === "engine" ? L`엔진 ${engNo(blk.need)}단계 · ${ZONES[blk.need].engine}` : L`항속 거리 ${blk.need}단계`, btn: L("정비소"), act: () => openShop("upgrade"), hot: true };
      if (left > 0) return { icon: "compass", label: L("이곳의 남은 이름"), text: L`${d.name} · ${left.toLocaleString()}개`, btn: L("출발"), act: () => openPreLevel() };
      return { icon: "map", label: L("대항해 완료"), text: L("모든 목적지를 다녀왔어요"), btn: L("지도"), act: () => openMap() };
    }
    function renderLobbyMeta() {
      // title under the brand
      const sub = $("brand-title"); if (sub) { sub.textContent = save.title || ""; sub.hidden = !save.title; }
      // event banner or tonight's sky
      const box = $("sky-strip"); if (!box) return;
      box.replaceChildren();
      // one line: today's real event (its bonus only when it applies where we are) and tonight's constellations
      const evs = activeEvents(), sky = tonightSky(), here = curDest();
      if (!evs.length && !sky.length) { const mev = $("map-ev"); if (mev) mev.hidden = true; return; }
      const e = evs[0], ed = e && DEST_MAP[e.dest];
      const b = document.createElement("button"); b.type = "button"; b.className = "sky-line";
      b.innerHTML = `<span class="ev-dot"></span><span class="sl-t"></span><span class="sl-go" aria-hidden="true">›</span>`;
      // home v8: the event is written under the space-map button (that is where it happens); this line keeps tonight's sky
      const mev = $("map-ev"); if (mev) { mev.hidden = !e; mev.textContent = e ? (ed && ed === here ? L`${e.name} · 이곳 발견 ${evMulText()}배` : e.name) : ""; }
      if (!sky.length) return;
      b.querySelector(".sl-t").innerHTML = "";
      { const k = document.createElement("b"); k.textContent = L("오늘 밤"); const t = document.createElement("span"); t.textContent = sky.length > 1 ? L`${sky[0].name} 외 ${sky.length - 1}` : sky[0].name; b.querySelector(".sl-t").append(k, " ", t); }
      b.addEventListener("click", () => { sfx.click(); openSkyView({}); });
      box.appendChild(b);
    }

    // ---- the cards that come up after a level (legend, story) ----
    // One black veil stays behind them from the first card until the result is there, so the bright board never shows for a moment in between.
    let cardFlow = false;
    function cardVeil(on) {
      const v = $("card-veil"); clearTimeout(v._t);
      if (on) { if (cardFlow) { v.classList.remove("off"); v.classList.add("show"); } return; }
      cardFlow = false; if (!v.classList.contains("show")) return;
      v.classList.add("off"); v._t = setTimeout(() => v.classList.remove("show", "off"), 360);
    }
    // the exact letters a card is about to show (the font comes in pieces: a piece that arrives late would redraw the card while it moves)
    const cardFonts = (els) => document.fonts && document.fonts.load ? Promise.all(els.filter(e => e && e.textContent).map(e => { const c = getComputedStyle(e); return document.fonts.load(`${c.fontWeight} 16px ${c.fontFamily}`, e.textContent).catch(() => 0); })) : Promise.resolve();
    const cardWait = (job, ms) => Promise.race([job, new Promise(r => setTimeout(r, ms))]);
    const twoFrames = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    // a card opened over another one of the same kind takes its place: the first is counted as closed, or whoever waits for it (and the veil) would wait for ever
    function cardOpen(ov, end) { const was = ov._end; ov._end = end; if (was) was(); ov._n = (ov._n || 0) + 1; ov.classList.remove("go", "out"); ov.classList.add("show"); cardVeil(true); return ov._n; }
    function cardClose(ov, res) { const n = ov._n; ov._end = null; ov.classList.add("out"); setTimeout(() => { if (ov._n === n) ov.classList.remove("show", "go", "out"); res(); }, 220); }

    async function showLegend(c) {
      const ov = $("legend-overlay"), q = (k) => ov.querySelector(k);
      q(".lg-name").textContent = cardName(c); q(".lg-kind").textContent = kindL(c[2]); q(".lg-desc").textContent = cardSub(c) || "";
      let over = false, end; const shut = new Promise(r => { end = r; }), n = cardOpen(ov, () => { over = true; end(); });
      await cardWait(cardFonts([".lg-tag", ".lg-name", ".lg-kind", ".lg-desc", ".lg-hint"].map(q)), 350); await twoFrames();   // drawn once while still hidden, then it only turns
      if (over || ov._n !== n) return;
      const done = () => { ov.removeEventListener("click", done); if (over) return; over = true; cardClose(ov, end); };
      setTimeout(() => { if (!over) ov.addEventListener("click", done); }, 500);
      setTimeout(done, 4200);
      ov.classList.add("go"); sfx.warp(); haptic(60, 3);
      return shut;
    }

    // ---- collection tab ----
    function renderSets() {
      const list = $("atlas-list"); list.replaceChildren(); list.className = "set-list";
      const F = setFound(), titles = earnedTitles();
      const head = document.createElement("div"); head.className = "set-head";
      head.innerHTML = `<small></small>`;
      head.querySelector("small").textContent = titles.length ? L`칭호를 눌러 메인 화면에 달 수 있어요` : L`컬렉션을 완성하면 칭호와 도장을 받아요`;
      list.appendChild(head);
      if (titles.length) {
        const tr = document.createElement("div"); tr.className = "title-row";
        for (const t of ["", ...titles]) {
          const b = document.createElement("button"); b.type = "button"; b.className = "title-chip" + (save.title === t ? " on" : "");
          b.textContent = t || L("칭호 없음");
          b.addEventListener("click", () => { sfx.click(); save.title = t; persistSave(); renderSets(); updateLobby(); });
          tr.appendChild(b);
        }
        list.appendChild(tr);
      }
      { // names given after Korea live here too
        const it = document.createElement("button"); it.type = "button"; it.className = "set-item"; it.innerHTML = `<div class="si-top"><b></b><span></span></div><small class="si-sub"></small>`;
        let n = 0, f = 0; for (const d of DESTS) d.cards.forEach((c, i) => { if (c[4] === 1) { n++; if (i < foundCount(d)) f++; } });
        it.querySelector("b").textContent = L("한국 이름"); it.querySelector("span").textContent = `${f} / ${n} ›`; it.querySelector("small").textContent = L("우주에 붙은 한국 이름을 모두 볼 수 있어요"); it.style.width = "100%";
        it.addEventListener("click", () => { sfx.click(); setAtlasCat("korea"); }); list.appendChild(it);
      }
      const order = SET_DEFS.slice().sort((a, b) => (F[b.id] / SET_TOTAL[b.id]) - (F[a.id] / SET_TOTAL[a.id]));
      for (const sd of order) {
        const tot = SET_TOTAL[sd.id], got = F[sd.id], st = setStages(sd), have = save.sets[sd.id] || 0, done = have >= st.length;
        const it = document.createElement("div"); it.className = "set-item" + (done ? " done" : "");
        const w = done ? null : setWhere(sd);
        const rw = sd.reward, rws = [L`탐사 포인트 ${rw.tp}`];
        if (rw.title) rws.push(L`칭호 '${rw.title}'`);
        if (rw.skin) rws.push(L`도장 '${(SKINS.find(s => s.key === rw.skin) || {}).name}'`);
        if (rw.perk === "warp3") rws.push(L("워프 충전 +3%"));
        it.innerHTML = `<div class="si-top"><b></b><span class="tnum"></span></div><div class="si-bar"><i></i></div><small class="si-sub"></small><small class="si-rw"></small>`;
        it.querySelector("b").textContent = sd.name;
        it.querySelector(".tnum").textContent = `${got.toLocaleString()} / ${tot.toLocaleString()}`;
        it.querySelector(".si-bar i").style.width = (tot ? got / tot * 100 : 0) + "%";
        for (const p of st.slice(0, -1)) { const m = document.createElement("u"); m.style.left = p * 100 + "%"; it.querySelector(".si-bar").appendChild(m); }
        it.querySelector(".si-sub").textContent = done ? L("완성") : sd.dests ? (sd.mode === "visit" ? (() => { const left = sd.dests.map(id => DEST_MAP[id]).filter(x => x && !save.visited.includes(x.id)); const known = left.filter(x => isDetected(x)).map(x => x.name); const unk = left.length - known.length; return L`방문할 곳: ${[...known, ...(unk ? [L`미확인 ${unk}곳`] : [])].join(", ")}`; })() : L`탐사를 끝낼 곳: ${sd.dests.map(id => DEST_MAP[id]).filter(x => x && foundCount(x) < x.cards.length).map(x => x.name).join(", ")}`) : (w ? L`다음 카드가 있는 곳: ${isVisited(w) ? w.name : L("미확인 천체")}` : "");
        it.querySelector(".si-rw").textContent = L`보상: ${rws.join(" · ")}`;
        list.appendChild(it);
      }
    }
    function openAtlasTab(cat) {
      openModal("atlas-modal");
      setAtlasCat(cat);
    }

    // ---- daily modal: supplies + missions ----
    function renderMissions() {
      const box = $("mission-box"); if (!box) return;
      const m = ensureMissions(); box.replaceChildren();
      const line = (k, name, sub, frac, end) => {
        const it = document.createElement("div"); it.className = "ms"; const tx = document.createElement("div"); tx.className = "ms-t";
        const b = document.createElement("b"); b.textContent = name; const s = document.createElement("small"); s.textContent = sub; tx.append(b, s);
        if (frac != null) { const r = document.createElement("div"); r.className = "ms-bar"; r.innerHTML = "<i></i>"; r.firstChild.style.width = Math.min(100, frac * 100) + "%"; tx.appendChild(r); }
        it.append(rewardPic(k, 46), tx, end); return it;
      };
      const tag = (t) => { const s = document.createElement("span"); if (t) { s.className = "tnum"; s.textContent = t; } else { s.className = "ck"; s.innerHTML = CHECK_SVG; s.setAttribute("aria-label", L("받음")); } return s; };
      const mk = (x, weekly) => line(weekly ? "tp" : "energy", missionLabel(x, weekly), weekly ? L("탐사 포인트 300 · 에너지 100") : L("에너지 25"), x.p / x.n, x.c ? tag() : x.p < x.n ? tag(`${x.p}/${x.n}`) : takeBtn(() => {
        if (x.c) return; x.c = 1; if (weekly) { save.tp += 300; save.lifetimeTp += 300; save.wallet += 100; } else save.wallet += 25;
        persistSave(); sfx.coin(); haptic(25); renderMissions(); syncWallet(); updateLobby();
      }));
      const h1 = document.createElement("h3"); h1.textContent = L("오늘의 임무"); box.appendChild(h1);
      m.daily.forEach(x => box.appendChild(mk(x, false)));
      const all = m.daily.every(x => x.c);
      const bx = line("box", L("셋 다 하면 보급 상자"), L("탐사 포인트 50 + 도구 1개"), null, m.box ? tag() : !all ? tag(`${m.daily.filter(x => x.c).length}/3`) : takeBtn(() => {
        if (!all || m.box) return; m.box = 1;
        const tool = ["hammer", "shuffle", "meteor", "drone", "swap"][Math.floor(Math.random() * 5)]; save.tools[tool] = (save.tools[tool] || 0) + 1;
        save.tp += 50; save.lifetimeTp += 50; persistSave(); sfx.coin(); syncTools && syncTools();
        toast(L`보급 상자: 탐사 포인트 +50 · ${tool === "hammer" ? L("망치") : tool === "meteor" ? L("유성우") : tool === "drone" ? L("탐사 드론") : tool === "swap" ? L("궤도 교체") : L("중력 반전")} +1`); renderMissions(); updateLobby();
      })); bx.classList.add("last");
      box.appendChild(bx);
      const h2 = document.createElement("h3"); h2.textContent = L("이번 주 임무"); box.appendChild(h2);
      const wk = mk(m.weekly, true); wk.classList.add("last"); box.appendChild(wk);
    }

    // ---- puzzle backdrop: the same black sky as the home, with the current world small at the upper right ----
    // a lit globe worked out from the body's own surface map: one light from the upper left, dark on the far side
    const discCache = {};
    function worldDisc(d, px) {
      const w = discWork(d, px); let r; do r = w.next(); while (!r.done); return r.value;
    }
    // a large globe takes a phone about a quarter of a second: worked out beforehand a few milliseconds at a time, so nothing ever stops for it
    const BIG_DISC = 800;
    function warmDisc(d, px, gap = 24, done) {
      if (PC["p_" + d.id] || d.render === "star") { if (done) done(); return; } px = Math.min(BIG_DISC, px);
      const w = discWork(d, px), go = () => { const t = performance.now(); let r; do r = w.next(); while (!r.done && performance.now() - t < 3); if (!r.done) setTimeout(go, gap); else if (done) done(); }; go();
    }
    function* discWork(d, px) {
      const id = d.id + ":" + px; if (discCache[id]) return discCache[id];
      const im = Space3D.texImage && Space3D.texImage(d.id); if (!im) { Space3D.preload && Space3D.textured && Space3D.textured(d.id) && Space3D.preload([d.id]); return null; }
      const W = Math.min(1024, im.naturalWidth), H = W >> 1, m = document.createElement("canvas"); m.width = W; m.height = H; const mx = m.getContext("2d", { willReadFrequently: true }); mx.drawImage(im, 0, 0, W, H); const T = mx.getImageData(0, 0, W, H).data;
      const c = document.createElement("canvas"); c.width = c.height = px; const x = c.getContext("2d"), O = x.createImageData(px, px), o = O.data, R = px / 2 - 1, L = [-0.62, 0.56, 0.55], n0 = Math.hypot(...L), ca = Math.cos(0.2), sa = Math.sin(0.2), lon = (hashStr(d.id) % 100) / 100;
      for (let j = 0, k = 0; j < px; j++) { if (j % 8 === 7) yield; for (let i = 0; i < px; i++, k += 4) {
        const X = (i + 0.5 - px / 2) / R, Y = -(j + 0.5 - px / 2) / R, r2 = X * X + Y * Y; if (r2 > 1.02) continue;
        const Z = Math.sqrt(Math.max(0, 1 - r2)), u0 = X * ca - Y * sa, v0 = X * sa + Y * ca, u = ((lon + Math.atan2(u0, Z) / TAU) % 1 + 1) % 1, v = 0.5 - Math.asin(Math.max(-1, Math.min(1, v0))) / Math.PI, q = (Math.min(H - 1, Math.floor(v * H)) * W + Math.floor(u * W)) * 4;
        const lam = Math.max(0, ((X * L[0] + Y * L[1] + Z * L[2]) / n0 + 0.1) / 1.1), g = 0.16 + 0.98 * Math.pow(lam, 0.62);
        o[k] = T[q] * g; o[k + 1] = T[q + 1] * g; o[k + 2] = T[q + 2] * g; o[k + 3] = 255 * Math.max(0, Math.min(1, (1 - Math.sqrt(r2)) * R + 0.5));
      } }
      x.putImageData(O, 0, 0); return (discCache[id] = c);
    }
    // one world on a transparent canvas, as good as we can draw it: ready-made picture, its own map, or the plain drawing
    function paintWorld(cv, d, again = 0, k = 1) {
      const s = sizeCanvas(cv); if (!s) return;
      const { ctx, w, h } = s, R = Math.min(w, h) * 0.47 * k, dpr = Math.min(3, window.devicePixelRatio || 1); ctx.clearRect(0, 0, w, h);
      ctx.save(); ctx.translate(w / 2, h / 2);
      const disc = !PC["p_" + d.id] && d.render !== "star" && worldDisc(d, Math.min(BIG_DISC, Math.round(R * 2 * dpr)));
      if (d.id === "saturn" && pic(ctx, "p_saturn", R)) { /* drawn */ }
      else if (PC["p_" + d.id] && pic(ctx, "p_" + d.id, R, 1.02)) { /* drawn */ }
      else if (disc) { ctx.imageSmoothingQuality = "high"; ctx.drawImage(disc, -R, -R, R * 2, R * 2); }
      else { drawCelestial(ctx, 0, 0, R * (d.render === "comet" ? 0.45 : d.render === "constellation" ? 0.95 : /galaxy|nebula/.test(d.render || "") ? 0.8 : 0.86), d, 1000); if (again < 6 && (Space3D.textured && Space3D.textured(d.id) || cutWait(d.id))) setTimeout(() => { if (cv.isConnected && cv.offsetParent) paintWorld(cv, d, again + 1, k); }, 700); }
      ctx.restore();
    }
    function drawGameSky(d, ev, again) {
      const cv = $("game-sky"); if (!cv) return;
      $("game-screen").classList.toggle("meteors", !!(ev && ev.kind === "meteor"));
      requestAnimationFrame(() => {
        const s = sizeCanvas(cv); if (!s) return;
        const { ctx, w, h } = s; ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = "#03050B"; ctx.fillRect(0, 0, w, h);
        const rnd = seeded("sky" + d.id);
        for (let i = 0; i < 120; i++) { const x = rnd() * w, y = rnd() * h, r = rnd() * 0.9 + 0.2; ctx.globalAlpha = 0.2 + rnd() * 0.55; ctx.fillStyle = "#EAF0FF"; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
        ctx.globalAlpha = 1;
        if (tripNext()) return;   // the journey has its own scene there
        // the world sits inside the orbit line of the header
        const a = $("warp-orbit").getBoundingClientRect(), b = cv.getBoundingClientRect(), k = a.width / 200, X = a.left - b.left + 104 * k, Y = a.top - b.top + 66 * k, R = 54 * k, dpr = Math.min(3, window.devicePixelRatio || 1);
        ctx.save(); ctx.translate(X, Y);
        const disc = !PC["p_" + d.id] && d.render !== "star" && worldDisc(d, Math.min(BIG_DISC, Math.round(R * 2 * dpr)));
        if (d.id === "saturn" && pic(ctx, "p_saturn", R * 1.2)) { /* drawn */ }
        else if (PC["p_" + d.id] && pic(ctx, "p_" + d.id, R, 1.02)) { /* drawn */ }
        else if (disc) { ctx.imageSmoothingQuality = "high"; ctx.drawImage(disc, -R, -R, R * 2, R * 2); }
        else { drawCelestial(ctx, 0, 0, R * (d.render === "constellation" ? 1.05 : 0.96), d, 1000); if ((again || 0) < 8 && (Space3D.textured && (Space3D.textured(d.id) || Space3D.hasShape(d.id)) || cutWait(d.id))) setTimeout(() => { if ($("game-screen").classList.contains("active")) drawGameSky(d, ev, (again || 0) + 1); }, 500); }
        ctx.restore();
      });
    }
