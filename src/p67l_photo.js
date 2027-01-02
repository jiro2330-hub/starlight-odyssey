    // =====================================================
    // 12l. THE PHOTO MISSIONS — the Hubble telescope takes pictures on the board.
    //      A square frame lies on the board; what is matched inside it is the light the camera collects, and the filter in front of the camera
    //      lets two kinds of bodies through twice as well. When the exposure is full a ring falls in on the picture, and the shutter has to go while it is inside the gold band; outside of it there is no picture and the puzzle goes on.
    //      Three exposures, through a red, a green and a blue filter, are laid together into one colour picture, as Hubble does it.
    //      Each of the five pictures asks for something else, and all of it is what the real telescope has to live with:
    //      plain · ray (particles from space leave white streaks) · pair (two targets at once) · drift (the frame slides; a guide star holds it) · orbit (the Earth comes in between)
    //      Four other spacecraft have one mission each, and each takes its picture in the way it really did (the user's choice: only the iconic ones, the rest stay story cards):
    //      line (Mariner 4: numbers coming in strip by strip) · flyby (Voyager: one pass, no way back) · mosaic (Cassini: tile by tile) · mirror (Webb: 18 mirrors brought onto one star, six at a time)
    // =====================================================
    const PHOTO_COL = ["#FF7A66", "#7BE08A", "#7DB2FF"], PHOTO_FILTER = [L("빨간 필터"), L("초록 필터"), L("파란 필터")], PHOTO_LIT = [[0, 2], [0, 4], [1, 3]];
    const PHOTO_AM = 10;   // antimatter for every star not won before
    const PASS = [3, 3, 4, 4, 5, 5, 4, 4, 3, 3], NASA = "NASA/JPL-Caltech";   // how big a planet looks along one flyby
    const PHOTOS = [
      { id: "m4_mars", kind: "line", craft: "mariner4", by: L("매리너 4호"), on: ["mariner4", "mars"], imgs: ["m4_paint"], tag: L("숫자로 온 사진 색칠하기"), need: [14, 16, 18], moves: 30, parts: [L("첫째 숫자 띠"), L("둘째 숫자 띠"), L("셋째 숫자 띠")],
        title: L("처음 가까이 본 화성"), cr: NASA + "/Dan Goods", text: L("1965년 7월 매리너 4호가 보낸 첫 화성 사진입니다. 사진 한 장을 받는 데 10시간쯤 걸렸습니다. 연구원들은 먼저 도착한 숫자를 종이띠에 찍어 나란히 붙이고, 숫자에 맞춰 손으로 색칠했습니다."),
        tip: L("밝은 띠가 신호가 오는 곳이에요. 한 번 움직일 때마다 옆으로 한 칸씩 가요."), how: L("화성에서 숫자가 한 줄씩 날아와요. 밝은 띠 안에서 맞추면 숫자가 색으로 바뀌어요. 띠는 옆으로 한 칸씩 가고, 끝에 닿으면 처음으로 돌아와요.") },
      { id: "vg_tour", kind: "flyby", craft: "voyager", by: L("보이저 1호와 2호"), nm: L("보이저"), on: ["voyager2", "neptune"], imgs: ["vg_1", "vg_2", "vg_3"], tag: L("딱 한 번 지나가며 찍기"), need: [11, 13, 15], moves: PASS.length, parts: [L("목성"), L("토성"), L("해왕성")],
        title: L("보이저의 행성 여행"), cr: "NASA/JPL, USGS", text: L("보이저 1호는 1979년 목성의 대적점을, 2호는 1981년 토성과 1989년 해왕성을 찍었습니다. 행성 곁을 멈추지 않고 지나갔기 때문에 가까이서 찍을 기회는 한 번씩뿐이었습니다. 공개된 사진 세 장을 이어 붙였습니다."),
        tip: L("행성이 지나가요. 가장 커졌을 때는 빛이 2배예요."), how: L("보이저는 멈추거나 되돌아갈 수 없어요. 행성이 커졌다 작아지며 지나가는 이동 10번 안에 찍어야 해요. 가장 클 때 빛이 2배예요.") },
      { id: "m51", kind: "plain", tag: L("필터와 셔터 익히기"), need: [12, 15, 18], moves: 24, at: [[2, 2], [0, 4], [4, 0]],
        tip: L("네모 안에서 맞추면 빛이 모여요. 필터와 맞는 천체는 빛이 2배예요."), how: L("옆 은하가 끌어당겨 나선팔이 또렷한 은하예요. 첫 촬영으로 딱 좋아요.") },
      { id: "crab", kind: "ray", tag: L("흰 줄 지우기"), need: [12, 15, 18], moves: 28, at: [[1, 3], [4, 0], [3, 4]],
        tip: L("우주에서 날아온 입자가 흰 줄을 남겨요. 찰칵 하기 전에 그 칸을 맞춰 지우세요."), how: L("우주를 떠도는 입자가 카메라에 부딪히면 사진에 흰 줄이 생겨요. 흰 줄이 있는 칸을 맞추면 지워져요.") },
      { id: "antennae", kind: "pair", tag: L("두 은하를 함께 찍기"), need: [14, 18, 18], moves: 30, at: [[[0, 0, 3], [5, 5, 3]], [[1, 1, 3], [4, 4, 3]], [[2, 2, 4]]],
        tip: L("은하가 둘이에요. 두 네모에 모두 빛을 채워야 찍을 수 있어요."), how: L("두 은하가 서로 다가가요. 두 네모를 골고루 채우면 마지막에는 하나로 만나요.") },
      { id: "butterfly", kind: "drift", tag: L("흔들리는 네모 붙잡기"), need: [16, 20, 24], moves: 28, at: [[2, 0], [0, 3], [4, 4]],
        tip: L("네모가 한 번에 한 칸씩 흘러가요. 길잡이별을 맞추면 세 번 동안 멈춰요."), how: L("허블은 길잡이별을 보며 자세를 잡아요. 노란 별표가 있는 칸을 맞추면 네모가 세 번 동안 멈춰요.") },
      { id: "catseye", kind: "orbit", tag: L("지구에 가리기 전에"), need: [12, 15, 18], moves: 30, at: [[2, 2], [3, 0], [1, 4]],
        tip: L("네 번 움직이면 지구가 두 번 동안 가려요. 그때는 특수 블록을 만들어 두세요."), how: L("허블은 약 95분마다 지구를 한 바퀴 돌아요. 지구가 앞을 가리는 동안에는 빛이 모이지 않아요.") },
      { id: "cs_mosaic", kind: "mosaic", craft: "cassini", by: L("카시니"), on: ["cassini", "titan"], tag: L("조각을 이어 큰 사진 만들기"), need: [10, 7, 10], moves: 38, parts: [L("왼쪽 고리"), L("토성"), L("오른쪽 고리")],
        title: L("126장을 이은 토성"), cr: "NASA/JPL/Space Science Institute", text: L("2004년 10월 6일, 카시니가 두 시간 동안 126장을 나누어 찍어 타일처럼 이은 토성입니다. 고리의 한쪽 끝부터 반대쪽 끝까지 한 장에 담았습니다."),
        tip: L("빈칸에서 맞추면 사진 조각이 붙어요. 거의 다 채우면 찍을 수 있어요."), how: L("토성은 너무 커서 한 번에 안 담겨요. 점선 안의 빈칸을 한 번씩 맞추면 조각이 붙어요. 세 부분을 차례로 이어요.") },
      { id: "jw_cliffs", kind: "mirror", craft: "jwst", by: L("제임스 웹 우주망원경"), nm: L("제임스 웹"), on: ["jwst", "carina"], tag: L("거울 18개 맞추기"), need: [6, 6, 6], moves: 34, parts: [L("첫 거울 6개"), L("다음 거울 6개"), L("마지막 거울 6개")],
        tip: L("별빛을 품은 천체나 그 바로 옆을 맞추면 거울 하나가 맞춰져요."), how: L("웹의 거울은 18조각이에요. 처음에는 별 하나가 18개로 보였어요. 별빛을 품은 천체나 바로 옆을 맞춰 여섯 개씩 모으세요.") }
    ];
    const PHOTO_BY = Object.fromEntries(PHOTOS.map(p => [p.id, p]));
    const ORB_SEE = 4, ORB_HIDE = 2, GUIDE_HOLD = 3;
    let PH = null;   // the picture being taken
    const albumOf = (id) => { const m = PHOTO_BY[id]; return m && m.title ? m : ALBUM.find(p => p.id === id); };
    const photoCr = (id) => (PHOTO_BY[id] && PHOTO_BY[id].cr) || PHOTO_CR[id];
    const hubbles = (m) => !m.craft, litNow = () => PH && PH.n < 3 && hubbles(PH.m) ? PHOTO_LIT[PH.n] : null;   // only Hubble's filters favour two kinds of bodies
    const photoRec = (id) => save.photos && save.photos[id] || null;
    // a mission is there once its spacecraft has sent the picture home (Hubble's: once it flies)
    const photoOn = (m) => hubbles(m) ? hubbleUp() : !!save.voy && (save.voy.act !== 1 || (!!save.voy.launched[m.on[0]] && save.voy.sig.includes(m.on[1])));
    const photoOpen = () => PHOTOS.filter(photoOn);
    // a line for the story card of a picture that has come home and can now be taken (empty for the others)
    const photoLine = (e) => PHOTOS.some(m => m.on && e.p === VOY_PROBES[m.on[0]] && e.to.includes(m.on[1])) ? L("새 사진 임무가 열렸어요. 홈 화면의 사진 임무에서 직접 찍어 보세요.") : "";
    const photoStars = () => photoOpen().reduce((n, p) => n + (photoRec(p.id) ? photoRec(p.id).s : 0), 0);
    // the missions are there once Hubble flies
    const hubbleUp = () => !!save.voy && (save.voy.act !== 1 || !!save.voy.launched.hubble);
    const photoTrip = () => ({ key: "photo", name: PH.m.nm || PH.m.by || L("허블 우주망원경"), title: L`${albumOf(PH.id).title} 찍기`, from: L("촬영"), to: L("완성"), done: L("사진 완성!"), res: L("사진 완성"), left: L("사진 완성까지"), tip: PH.m.tip, val: photoVal });
    function photoVal() {
      const q = Math.round(100 * photoFull()), k = PH.m.kind; if (PH.n >= 3) return hubbles(PH.m) ? L("세 장을 합쳐 색을 완성했어요") : k === "mirror" ? L("거울 18개를 모두 맞췄어요") : L("사진을 모두 이었어요");
      if (hubbles(PH.m)) return L`${PHOTO_FILTER[PH.n]} ${PH.n + 1}/3장 · 빛 ${q}%`;
      if (k === "mosaic") return L`${PH.m.parts[PH.n]} · 조각 ${PH.got.size}/32`; if (k === "mirror") return L`거울 ${PH.n * 6 + PH.light[0]}/18`;
      return L`${PH.m.parts[PH.n]} · 빛 ${q}%`;
    }
    function photoStart(id) {
      const m = PHOTO_BY[id] || (PH && PH.m) || PHOTOS.find(hubbles); craftImg(m.craft || "hubble");
      const load = (n) => { const img = new Image(), src = `data/tex/hubble/${n}.jpg`;
        img.onerror = () => { if (!PH || !PH.imgs.includes(img)) return; if (!img.again) { img.again = 1; setTimeout(() => { img.src = src + "?again"; }, 1200); } else { toast(L("사진을 불러오지 못했어요. 인터넷 연결을 확인하고 다시 해 주세요.")); photoPlan(); } };
        img.src = src; return img; };
      const imgs = (m.imgs || [m.id]).map(load);
      PH = { id: m.id, m, img: imgs[0], imgs, n: 0, light: [0, 0], shown: [0, 0], frames: null, from: null, t0: -1e9, fly: null, shots: [], rays: new Map(), got: new Map(), stars: [], step: 0, turn: 0, hold: 0, dir: [0, 1], guide: null, hid: 0, hidAt: 0, focus: null, miss: 0, small: document.createElement("canvas") };
      PH.frames = photoAt(0); PH.from = PH.frames;
      launchLevel({}); if (m.kind === "drift") photoGuide(); if (m.kind === "mirror") photoStarlight(6);
    }
    function photoLeave() { if (PH && PH.focus) PH.focus.end(0); PH = null; }
    // a frame: [row, column, height, width when it is not a square]
    const fW = (f) => f[3] || f[2], clampN = (v, a, b) => Math.max(a, Math.min(b, v));
    function photoAt(n) {
      const k = PH.m.kind;
      if (k === "line") return [[0, PH.step % (GRID - 1), GRID, 2]];
      if (k === "flyby") { const i = clampN(PH.step, 0, PASS.length - 1), s = PASS[i]; return [[clampN(Math.round((GRID - s) / 2 + [0.3, -0.35, 0.15][n] * (i - 4.5)), 0, GRID - s), Math.round(i / (PASS.length - 1) * (GRID - s)), s]]; }
      if (k === "mosaic") return [[[2, 0, 4, 3], [2, 3, 4, 2], [2, 5, 4, 3]][n]];
      if (k === "mirror") return [[0, 0, GRID]];
      const a = PH.m.at[n]; return Array.isArray(a[0]) ? a : [[a[0], a[1], 4]];
    }
    // the board of a photo mission: a plain one, nothing but the picture to think about
    function photoConfig() {
      const c = getLevelConfigBase(2, null);
      return Object.assign(c, { ice: [], rocks: [], locks: [], probes: 0, mission: null, boss: null, isBoss: false, intro: null, hist: null, hard: false, shower: false, signal: null, world: null, moves: PH.m.moves, photo: PH.id, goals: [{ type: "mission", kind: "photo", target: 3, label: L("사진") }] });
    }
    // ---- light ----
    const photoNeed = (i) => PHOTO_BY[PH.id].need[PH.n] / PH.frames.length;
    const photoFull = () => PH.n >= 3 ? 1 : PH.frames.reduce((s, _, i) => s + Math.min(1, PH.light[i] / photoNeed(i)), 0) / PH.frames.length;
    const photoAll = () => PH.n >= 3 ? 1 : (PH.n + photoFull()) / 3;
    const frameAt = (r, c) => PH.frames.findIndex(([a, b, s, w]) => r >= a && r < a + s && c >= b && c < b + (w || s));
    // what broke inside the frame is light; returns the cells that gave any
    function photoFeed(cells) {
      if (PH.n >= 3) return []; const hit = [], sum = [0, 0], kind = PH.m.kind; let wiped = 0;
      for (const q of cells) {
        const [r, c, , g] = q, k = K(r, c);
        if (PH.guide && PH.guide[0] === r && PH.guide[1] === c) { PH.guide = null; PH.hold = GUIDE_HOLD + 1; spawnFloat(c, r, L("붙잡았어요!"), "#FFD76A"); sfx.tone(880, 0.16, "sine", 0.05); sfx.tone(1320, 0.2, "sine", 0.04, 0.1); haptic(30, 2); }
        if (PH.rays.delete(k)) { wiped++; spawnRing(c, r, "#FFFFFF", 1); }
        if (kind === "mirror") continue;
        const i = PH.hid ? -1 : frameAt(r, c); if (i < 0) continue;
        if (kind === "mosaic") { if (PH.got.has(k)) continue; PH.got.set(k, performance.now()); spawnRing(c, r, "#FFD76A", 0.7); }
        sum[i] += hubbles(PH.m) ? (PHOTO_LIT[PH.n].includes(g) ? 2 : 1) : kind === "flyby" && PH.frames[0][2] === 5 ? 2 : 1; hit.push(q);
      }
      if (kind === "mirror") {   // the star's light rides on its body: it is home when that body, or one right beside it, is cleared
        const live = new Map(), near = (r, c) => cells.some(q => Math.abs(q[0] - r) + Math.abs(q[1] - c) === 1); for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) if (grid[r][c]) live.set(grid[r][c], [r, c]);
        PH.stars = PH.stars.filter(q => { const at = live.get(q.t); if (at && !near(at[0], at[1])) return true; if (at) { q.r = at[0]; q.c = at[1]; } sum[0]++; PH.dots = (PH.dots || []).concat({ r: q.r, c: q.c, t0: performance.now() }).slice(-8); hit.push([q.r, q.c, "", 1]); return false; });
      }
      if (wiped) { sfx.unlock(); setStatus(L("흰 줄을 지웠어요.")); }
      PH.frames.forEach(([a, b, s], i) => { if (!sum[i]) return; const nd = photoNeed(i), was = PH.light[i]; PH.light[i] = Math.min(nd, was + sum[i]); if (was < nd) { spawnFloat(b + fW(PH.frames[i]) / 2 - 0.5, a + 0.2, kind === "mosaic" ? L`조각 +${sum[i]}` : kind === "mirror" ? L`거울 +${sum[i]}` : L`빛 +${sum[i]}`, "#FFFFFF"); sfx.tone(420 + 480 * PH.light[i] / nd, 0.14, "sine", 0.035); } });
      return hit;
    }
    // ---- the shutter: once the board has come to rest and the exposure is full ----
    async function photoShots() {
      if (!PH || PH.n >= 3 || photoFull() < 1) return; const P = PH, c0 = cfg;
      if (leaving) leaveOff(true); else if (fastFwd) setFast(false);
      const g = await photoFocus(); if (PH !== P || cfg !== c0) return;
      // out of the gold: no picture, half of the light is gone, and the puzzle goes on
      if (!g) { P.miss++; photoLose(); if (movesLeft <= 0 && !P.more && P.m.kind !== "flyby") { P.more = 1; movesLeft += LAST_MOVES; movesTotal += LAST_MOVES; toast(L`마지막 기회예요. 이동 ${LAST_MOVES}번을 더 드려요.`); } updateHUD(); return; }
      const now = performance.now(), R = photoRect(), st = [...PH.rays.values()].map(q => [(q.c - R[1] + 0.5) / R[2], (q.r - R[0] + 0.5) / R[2], q.a]).filter(q => q[0] > 0 && q[0] < 1 && q[1] > 0 && q[1] < 1);
      PH.shots.push({ g, st }); PH.fly = { t0: now, at: FIND_AT, n: PH.n }; PH.from = PH.frames; PH.n++; PH.light = [0, 0]; PH.shown = [0, 0]; PH.rays.clear(); PH.t0 = now; progress.mission = PH.n;
      if (PH.m.kind === "mosaic") { const [a, b, h, w] = PH.frames[0]; for (let r = a; r < a + h; r++) for (let c = b; c < b + w; c++) if (!PH.got.has(K(r, c))) PH.got.set(K(r, c), performance.now()); }   // the last tiles fall into place
      if (PH.n < 3) { if (PH.m.kind === "flyby") { PH.step = -1; movesLeft = PASS.length; movesTotal += PASS.length; } PH.frames = photoAt(PH.n); if (PH.m.kind === "mirror") { PH.stars = []; photoStarlight(6); } } PH.hold = Math.max(PH.hold, 1);
      setStatus(hubbles(PH.m) ? (PH.n < 3 ? L`${PH.n}번째 사진을 찍었어요. 이제 ${PHOTO_FILTER[PH.n]}예요.` : L("세 가지 빛을 모두 찍었어요.")) : PH.n < 3 ? L`찰칵! 다음: ${PH.m.parts[PH.n]}` : L("모두 찍었어요.")); updateHUD(); await wait(900);
    }
    const photoRect = () => PH.frames.length > 1 || PH.frames[0][3] || PH.frames[0][2] === GRID ? [2, 2, 4] : PH.frames[0];
    // a press outside the gold: half of what was collected goes back
    function photoLose() {
      const k = PH.m.kind, full = photoNeed(0), keep = Math.floor(full * MISS_KEEP);
      if (k === "mosaic") { const mine = [...PH.got.keys()].filter(q => { const [r, c] = q.split(",").map(Number); return frameAt(r, c) >= 0; }); shuffleArr(mine).slice(0, mine.length - keep).forEach(q => PH.got.delete(q)); PH.light[0] = keep; setStatus(L("사진이 흔들려 조각이 절반 떨어졌어요. 다시 채워 주세요.")); return; }
      if (k === "mirror") { PH.light[0] = PH.was = keep; PH.still = 0; PH.stars = []; photoStarlight(full - keep); setStatus(L("흔들려서 거울 절반이 어긋났어요. 다시 맞춰 주세요.")); return; }
      PH.light = PH.light.map((v, i) => Math.min(v, photoNeed(i)) * MISS_KEEP); setStatus(L("사진이 흔들려 빛이 절반 날아갔어요. 다시 빛을 모아 주세요."));
    }
    const shuffleArr = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    // Webb: one star seen as many, its light put on bodies spread over the board
    function photoStarlight(n) {
      const all = []; for (let r = 1; r < GRID; r++) for (let c = 0; c < GRID; c++) { const t = grid[r][c]; if (t && t.kind === "gem" && !t.special && !((r === GRID - 1 || r === 0) && (c === 0 || c === GRID - 1)) && !PH.stars.some(q => q.t === t)) all.push({ t, r, c }); }
      shuffleArr(all); for (let gap = 2; gap >= 0 && n > 0; gap--) for (const q of all) { if (n <= 0) break; if (PH.stars.includes(q) || PH.stars.some(o => Math.abs(o.r - q.r) + Math.abs(o.c - q.c) <= gap)) continue; q.t0 = performance.now(); PH.stars.push(q); n--; }
    }
    // The gauge: a ring falls in on the picture, faster with every picture, and the shutter has to go while it is inside the gold band.
    // BAND and CORE are how long (ms) the ring is inside the band, and inside its bright middle; no two falls take the same time. SHOWN_LATE: what is seen on the screen is about a frame old.
    const FIND_AT = [1.5, 1.5, 5], FALL = [1700, 1450, 1250], BAND = [200, 175, 150], CORE = [80, 70, 64], BAND_AT = 0.72, MISS_KEEP = 0.5, SHOWN_LATE = 20, LAST_MOVES = 3, ringR = (k) => 0.78 - 0.74 * k;
    function focusAt(now) {
      const f = PH.focus; if (f.hit) return f.hit; if (f.still) return { k: BAND_AT, d: 0, g: 2 }; if (now >= f.t0 + f.T) { f.t0 = now; f.T = f.base * (0.78 + Math.random() * 0.44); }
      const k = (now - f.t0) / f.T, d = now - f.t0 - BAND_AT * f.T; return { k, d, g: Math.abs(d) <= CORE[PH.n] / 2 ? 2 : Math.abs(d) <= BAND[PH.n] / 2 ? 1 : 0 };
    }
    function photoFocus() {
      return new Promise(res => {
        const P = PH, t1 = performance.now(), el = document.createElement("button"); el.type = "button"; el.className = "ph-shot"; el.innerHTML = `<span>${L("고리가 금색에 들어올 때 탁!")}</span>`; el.style.top = `${$("game-back").getBoundingClientRect().bottom - $("game-screen").getBoundingClientRect().top + 4}px`; $("game-screen").appendChild(el);   // the way out and the settings stay free
        const end = (g) => { if (!P.focus) return; P.focus = null; el.remove(); window.removeEventListener("keydown", key); res(g); };
        const press = (at) => {
          const f = P.focus, now = performance.now(); if (!f || f.hit || f.still || now - f.born < 400 || now < f.t0) return;
          const q = focusAt(Math.max((at > now - 400 && at < now ? at : now) - SHOWN_LATE, f.t0)), g = q.g;
          if (f.tries) {   // the first time ever: a few falls that cost nothing
            if (g || !--f.tries) { f.tries = 0; f.T = f.base; f.t0 = now + 1100; el.firstChild.textContent = L("이제 진짜예요! 금색에 들어올 때 탁!"); } else f.t0 = now + 700;
            if (g) { sfx.coin(); haptic(30, 2); banner(L("바로 그거예요!"), "#FFD76A"); } else { sfx.invalid(); banner(q.d < 0 ? L("조금 빨랐어요!") : L("조금 늦었어요!"), "#FF8A7A"); } return;
          }
          f.hit = Object.assign(q, { t: now }); el.classList.add("hit");
          if (g) {
            sfx.noise(0.05, 0.2, 3200); sfx.noise(0.08, 0.16, 2000, 0.12); sfx.tone(g === 2 ? 180 : 150, 0.16, "triangle", 0.12); if (g === 2) { sfx.tone(1320, 0.2, "sine", 0.05, 0.16); sfx.tone(1980, 0.26, "sine", 0.04, 0.24); }
            haptic(g === 2 ? 60 : 35, 2); setTimeout(() => { if (P.focus === f) { shakeT = Math.max(shakeT, g === 2 ? 0.3 : 0.16); flashT = Math.max(flashT, g === 2 ? 0.8 : 0.5); } }, HIT_STOP);
            banner(g === 2 ? L("완벽해요!") : L("선명해요!"), g === 2 ? "#FFD76A" : "#FFFFFF");
          } else { sfx.invalid(); sfx.tone(120, 0.3, "sawtooth", 0.04); haptic(20); shakeT = Math.max(shakeT, 0.22); banner(q.d < 0 ? L("조금 빨랐어요!") : L("조금 늦었어요!"), "#FF8A7A"); }
          setTimeout(() => end(g), g ? 620 : 1000);
        };
        const key = (e) => { if ((e.code === "Space" || e.code === "Enter") && !e.repeat) { e.preventDefault(); press(0); } };
        P.focus = { born: t1, t0: t1 + 350, T: FALL[P.n], base: FALL[P.n], hit: null, end }; el.addEventListener("pointerdown", (e) => { e.preventDefault(); press(e.timeStamp); }); el.addEventListener("click", (e) => { if (!e.detail) press(0); }); window.addEventListener("keydown", key); sfx.tone(660, 0.1, "sine", 0.04);
        if (coachOn() && !met().p_shutter && !met().off) shutterLesson(P.focus, el.firstChild);
      });
    }
    // ---- after every move: what the telescope lives with ----
    function photoTurn() {
      if (!PH || PH.n >= 3) return; PH.turn++; const k = PH.m.kind, now = performance.now();
      if (k === "ray" && PH.turn % 2 === 0 && PH.rays.size < 4) {
        const [a, b, s] = PH.frames[0], free = []; for (let r = a; r < a + s; r++) for (let c = b; c < b + s; c++) if (!PH.rays.has(K(r, c)) && grid[r][c]) free.push([r, c]);
        if (free.length) { const [r, c] = free[Math.floor(Math.random() * free.length)]; PH.rays.set(K(r, c), { r, c, a: Math.random() * Math.PI, t0: now }); sfx.crack(); haptic(20); setStatus(L("흰 줄이 생겼어요. 그 칸을 맞추면 지워져요.")); }
      } else if (k === "line" || k === "flyby") {
        PH.step++; PH.from = PH.frames; PH.frames = photoAt(PH.n); PH.t0 = now - 500; if (k === "flyby") { const left = PASS.length - 1 - PH.step; setStatus(PH.frames[0][2] === 5 ? L("가장 가까워요! 지금 빛이 2배예요.") : left >= 0 && left <= 2 ? L("행성이 멀어져요. 서두르세요!") : L`${PH.m.parts[PH.n]} 곁을 지나가고 있어요.`); }
      } else if (k === "mirror") {   // a star whose body went without a clear being fed (a shuffle, a special made of it) is put on another one
        const live = new Set(); for (const row of grid) for (const t of row) if (t) live.add(t); PH.stars = PH.stars.filter(q => live.has(q.t));
        if (PH.light[0] !== PH.was) { PH.was = PH.light[0]; PH.still = 0; } else if (++PH.still >= 3) { PH.still = 0; PH.stars = []; setStatus(L("별빛이 다른 천체로 옮겨 갔어요.")); }   // never stuck on one body in an awkward place
        const lack = photoNeed(0) - PH.light[0] - PH.stars.length; if (lack > 0) photoStarlight(lack);
      } else if (k === "drift") {
        if (PH.hold > 0) { PH.hold--; setStatus(PH.hold ? L`네모가 ${PH.hold}번 더 멈춰 있어요.` : L("네모가 다시 흘러가요.")); }
        else { const [a, b, s] = PH.frames[0]; PH.from = PH.frames; PH.frames = [[a + PH.dir[0], b + PH.dir[1], s]]; PH.t0 = now - 500; photoDir(); }
        if (!PH.guide && PH.hold <= 0) photoGuide();
      } else if (k === "orbit") {
        const q = PH.turn % (ORB_SEE + ORB_HIDE), hid = q >= ORB_SEE ? 1 : 0; if (hid !== PH.hid) { PH.hid = hid; PH.hidAt = now; sfx.tone(hid ? 220 : 520, 0.4, "sine", 0.05); }
        setStatus(hid ? L`지구가 가리고 있어요. ${ORB_SEE + ORB_HIDE - q}번 뒤에 다시 보여요.` : L`${ORB_SEE - q}번 뒤에 지구가 앞을 가려요.`);
      }
    }
    // the way the frame slides next: on along its line, turning where the board ends
    function photoDir() {
      const [a, b, s] = PH.frames[0], ok = ([y, x]) => a + y >= 0 && b + x >= 0 && a + y + s <= GRID && b + x + s <= GRID; if (ok(PH.dir) && Math.random() < 0.75) return;
      const o = [[0, 1], [1, 0], [0, -1], [-1, 0]].filter(d => ok(d) && !(d[0] === -PH.dir[0] && d[1] === -PH.dir[1])); PH.dir = o[Math.floor(Math.random() * o.length)] || [-PH.dir[0], -PH.dir[1]];
    }
    function photoGuide() {
      if (!PH) return; photoDir(); const o = []; for (let r = 1; r < GRID - 1; r++) for (let c = 1; c < GRID - 1; c++) if (frameAt(r, c) < 0 || Math.random() < 0.3) o.push([r, c]); PH.guide = o[Math.floor(Math.random() * o.length)]; PH.guideAt = performance.now();
    }
    // ---- drawing ----
    // the picture as the camera has it: sharper with every bit of light, each filter adding its own colour (no pixel is read back, so it works from a file too)
    function photoPaint(x, X, Y, S, a, sharp) {
      const im = PH.img; if (!im.complete || !im.naturalWidth) return; photoDrawn(x, im, PH.small, X, Y, S, a, sharp);
    }
    function photoDrawn(x, im, s, X, Y, S, a, sharp) {
      if (!im.complete || !im.naturalWidth) return;
      const w = im.naturalWidth, h = im.naturalHeight, q = Math.min(w, h), n = Math.max(6, Math.round(8 + (Math.min(560, S * Math.min(2, devicePixelRatio || 1)) - 8) * Math.pow(Math.max(0, sharp), 1.7)));
      const y = s.getContext("2d"); if (s.width !== 560) s.width = s.height = 560;   // one work canvas, never resized: only its corner is used
      y.globalCompositeOperation = "source-over"; y.imageSmoothingQuality = "high"; y.drawImage(im, (w - q) / 2, (h - q) / 2, q, q, 0, 0, n, n);
      y.globalCompositeOperation = "multiply"; y.fillStyle = `rgb(${a.map(v => Math.round(255 * Math.max(0, Math.min(1, v)))).join()})`; y.fillRect(0, 0, n, n);
      x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high"; x.drawImage(s, 0, 0, n, n, X, Y, S, S);
    }
    // the picture of any mission as far as it is: n parts taken, f of the one being taken. o.all: the finished print
    function photoPic(x, X, Y, S, n, f, sharp, o) {
      const k = PH.m.kind, all = o && o.all;
      if (hubbles(PH.m)) { photoPaint(x, X, Y, S, all ? [1, 1, 1] : photoMix((n + f) / 3), sharp); return; }
      if (k === "mirror") { const p = all ? 1 : (n + f) / 3, v = 0.5 + 0.5 * p; photoPaint(x, X, Y, S, [v, v, v], sharp); return; }   // whole in colour from the start, but out of focus until the mirrors are in line
      if (k === "flyby") {
        if (!all) { const im = PH.imgs[Math.min(2, n)], v = 0.35 + 0.65 * f; photoDrawn(x, im, PH.small, X, Y, S, [v, v, v], sharp * (0.3 + 0.7 * f)); return; }
        x.save(); x.beginPath(); x.rect(X, Y, S, S); x.clip(); for (let i = 0; i < 3; i++) { x.save(); x.beginPath(); x.rect(X, Y + i * S / 3, S, S / 3); x.clip(); photoDrawn(x, PH.imgs[i], PH.small, X, i ? Y + (i - 1) * S / 3 : Y - 0.08 * S, S, [1, 1, 1], shotSharp([PH.shots[i] || { g: 2 }])); x.restore(); } x.restore(); return;
      }
      if (k === "line") {   // strips of printed numbers, coloured by hand from the left
        const w = S * Math.min(1, (n + f) / 3); x.fillStyle = "#EFE8D6"; x.fillRect(X, Y, S, S); x.save(); x.beginPath(); x.rect(X + w, Y, S - w, S); x.clip(); const q = S / 16; x.fillStyle = "#2B2A28"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = `600 ${q * 0.5}px monospace`; const rnd = seeded("m4");
        for (let c = 0; c < 16; c++) { for (let r = 0; r < 16; r++) { const v = 10 + Math.floor(rnd() * 53); if (X + (c + 1) * q > X + w) x.fillText(v, X + (c + 0.5) * q, Y + (r + 0.5) * q); } x.fillRect(X + c * q, Y, 1, S); } x.restore();
        if (w > 1) { x.save(); x.beginPath(); x.rect(X, Y, w, S); x.clip(); photoDrawn(x, PH.img, PH.small, X, Y, S, [1, 1, 1], sharp); x.restore(); } return;
      }
      // Cassini: eight by four tiles, each there once it has been matched
      x.fillStyle = "#05070F"; x.fillRect(X, Y, S, S); const q = S / 8, y0 = Y + S / 4; x.save(); x.beginPath(); for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) if (all || n > (c < 3 ? 0 : c < 5 ? 1 : 2) || (o && o.part === (c < 3 ? 0 : c < 5 ? 1 : 2)) || PH.got.has(K(r + 2, c))) x.rect(X + c * q - 0.3, y0 + r * q - 0.3, q + 0.6, q + 0.6); x.clip(); photoWide(x, X, y0, S, S / 2, sharp); x.restore();
      if (!all) { x.strokeStyle = "#4A648F"; x.lineWidth = 1; x.beginPath(); for (let c = 0; c <= 8; c++) { x.moveTo(X + c * q, y0); x.lineTo(X + c * q, y0 + S / 2); } for (let r = 0; r <= 4; r++) { x.moveTo(X, y0 + r * q); x.lineTo(X + S, y0 + r * q); } x.stroke(); }
    }
    function photoWide(x, X, Y, W, H, sharp) {
      const im = PH.img; if (!im.complete || !im.naturalWidth) return; if (sharp > 0.97) { x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high"; x.drawImage(im, X, Y, W, H); return; }
      const s = PH.small, y = s.getContext("2d"), n = Math.max(8, Math.round(8 + 552 * Math.pow(Math.max(0, sharp), 1.7))); if (s.width !== 560) s.width = s.height = 560; y.globalCompositeOperation = "source-over"; y.imageSmoothingQuality = "high"; y.drawImage(im, 0, 0, n, n / 2); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high"; x.drawImage(s, 0, 0, n, n / 2, X, Y, W, H);
    }
    // Webb's mirror: eighteen hexagons round an empty middle, gold where they are in line
    const HEX18 = (() => { const a = []; for (let q = -2; q <= 2; q++) for (let r = -2; r <= 2; r++) if (Math.abs(q + r) <= 2 && (q || r)) a.push([q * 1.5, (r + q / 2) * Math.sqrt(3)]); return a.sort((u, v) => Math.hypot(...u) - Math.hypot(...v)); })();
    function photoMirror(x, cx, cy, R, on) { HEX18.forEach(([u, v], i) => { const g = R / 4.4; x.beginPath(); for (let k = 0; k < 6; k++) x.lineTo(cx + u * g + Math.cos(k * Math.PI / 3) * g * 0.92, cy + v * g + Math.sin(k * Math.PI / 3) * g * 0.92); x.closePath(); x.fillStyle = i < on ? "#FFD76A" : "#14213B"; x.fill(); x.strokeStyle = i < on ? "#FFF3C9" : "#86B6FF"; x.lineWidth = 1.2; x.stroke(); }); }
    const streak = (x, X, Y, l, a, w) => { x.save(); x.translate(X, Y); x.rotate(a); x.lineCap = "round"; x.strokeStyle = "rgba(150,200,255,0.55)"; x.lineWidth = w * 2.6; x.beginPath(); x.moveTo(-l, 0); x.lineTo(l, 0); x.stroke(); x.strokeStyle = "#FFFFFF"; x.lineWidth = w; x.beginPath(); x.moveTo(-l, 0); x.lineTo(-l * 0.1, w * 0.5); x.lineTo(l, 0); x.stroke(); x.restore(); };
    const photoStreaks = (x, X, Y, S, shots) => { for (const s of shots) for (const [u, v, a] of s.st) streak(x, X + u * S, Y + v * S, S * 0.085, a, Math.max(1, S * 0.009)); };
    const photoMix = (v) => { const k = [0, 1, 2].map(i => { const q = Math.max(0, Math.min(1, v * 3 - i)); return q > 0 ? 0.25 + 0.75 * q : 0; }); return [k[0], 0.34 * k[0] + 0.66 * k[1], 0.3 * k[0] + 0.08 * k[1] + 0.62 * k[2]]; };   // a warm print first, then truer with each filter
    const shotSharp = (shots) => shots.length ? 0.62 + 0.38 * shots.reduce((s, q) => s + q.g, 0) / (2 * shots.length) : 1;
    const cornerMarks = (x, X, Y, S, l) => { x.beginPath(); for (const [a, b, u, v] of [[0, 0, 1, 1], [1, 0, -1, 1], [1, 1, -1, -1], [0, 1, 1, -1]]) { const px = X + a * S, py = Y + b * S; x.moveTo(px + u * l, py); x.lineTo(px, py); x.lineTo(px, py + v * l); } x.stroke(); };
    // the scene above the board: the telescope, and the picture it is taking
    function photoScene(x, W, H, X0, p, now) {
      const S = Math.min(H - 26, (W - X0) * (W < 385 ? 0.62 : 0.7), 190), X = W - S - 16, Y = (H - S) / 2, cx = (X0 + X) / 2 + 2, h = Math.min(H * 0.78, 150);
      const rnd = seeded("hubblesky"); x.fillStyle = "#DCE7FF"; for (let i = 0; i < 34; i++) { const r = 0.4 + rnd() * 0.9; x.globalAlpha = 0.35 + 0.6 * rnd(); x.beginPath(); x.arc(X0 - 30 + rnd() * (W - X0 + 30), rnd() * H, r, 0, TAU); x.fill(); } x.globalAlpha = 1;
      x.fillStyle = "rgba(134,182,255,0.13)"; x.beginPath(); x.moveTo(cx + 6, H * 0.5 - h * 0.34); x.lineTo(X, Y); x.lineTo(X, Y + S); x.closePath(); x.fill();
      if (PH.m.kind === "mirror") photoMirror(x, X - h * 0.33 - 4, H * 0.5, h * 0.35, PH.n * 6 + (PH.n < 3 ? PH.light[0] : 0));   // the telescope is its mirror here
      else tripPic(x, PH.m.craft || "hubble", cx, H * 0.5 + Math.sin(now * 0.0009) * 2, h, 0.2);
      x.fillStyle = "#05070F"; x.fillRect(X, Y, S, S); { const px = Math.round(S * Math.min(2, devicePixelRatio || 1)), key = px + ":" + Math.round(p * 300) + ":" + PH.got.size + ":" + PH.n + ":" + Math.round(99 * photoFull()) + ":" + PH.imgs.reduce((a, q) => a + (q.naturalWidth || 0), 0) + ":" + PH.shots.length + ":" + (PH.img.naturalWidth || 0), c = PH.top0 || (PH.top0 = document.createElement("canvas")); if (PH.key !== key) { PH.key = key; if (c.width !== px) c.width = c.height = px; c.getContext("2d").clearRect(0, 0, px, px); photoPic(c.getContext("2d"), 0, 0, px, PH.n >= 3 ? 2 : PH.n, PH.n >= 3 ? 1 : photoFull(), hubbles(PH.m) ? p * shotSharp(PH.shots) : PH.m.kind === "mirror" ? 0.15 + 0.85 * p : 0.98, PH.n >= 3 ? { all: 1 } : null); } x.drawImage(c, X, Y, S, S); }   // painted again only when there is more light
      photoStreaks(x, X, Y, S, PH.shots);
      x.strokeStyle = "#F4F8FF"; x.lineWidth = 2; x.lineCap = "square"; cornerMarks(x, X, Y, S, 14);
      for (let i = 0; i < 3; i++) { const q = hubbles(PH.m) ? PHOTO_COL[i] : "#FFD76A"; x.fillStyle = PH.n > i ? q : "rgba(5,7,15,0.8)"; x.strokeStyle = q; x.lineWidth = 2; x.beginPath(); x.arc(X + S / 2 + (i - 1) * 18, Y + S + 1, 5, 0, TAU); x.fill(); x.stroke(); }
      PH.view = [X, Y, S]; return [X + S / 2, Y + S / 2];
    }
    // on the board: the frame, its edge filling with light, and whatever is in its way
    function photoFrame(x, pad, cell, now) {
      if (!PH || !cfg.photo || PH.n >= 3) return;
      const k = Math.max(0, Math.min(1, (now - PH.t0 - 500) / 500)), e = k * k * (3 - 2 * k), kind = PH.m.kind, col = hubbles(PH.m) ? PHOTO_COL[PH.n] : "#FFD76A", lit = litNow() || [];
      const R = PH.frames.map((f, i) => { const o = PH.from[i] || PH.from[0], W = fW(o) + (fW(f) - fW(o)) * e, v = f.map((n, j) => o[j] + (n - o[j]) * e); return [pad + v[1] * cell, pad + v[0] * cell, v[2] * cell, W * cell]; });
      x.save(); x.lineJoin = "round"; x.lineCap = "round";
      x.fillStyle = "rgba(3,6,14,0.42)"; x.beginPath(); x.rect(pad - 4, pad - 4, cell * GRID + 8, cell * GRID + 8); for (const [X, Y, S, W] of R) x.rect(X + W, Y, -W, S); if (kind !== "mirror") x.fill();
      if (!PH.focus) photoBoard(x, pad, cell, now, R[0]);
      // the bodies this filter lets through best
      if (!PH.hid && !PH.focus && k >= 1) { x.strokeStyle = col; x.lineWidth = 2.5; for (const [a, b, s] of PH.frames) for (let r = a; r < a + s; r++) for (let c = b; c < b + s; c++) { const t = grid[r] && grid[r][c]; if (!t || t.falling || t.kind !== "gem" || t.special || !lit.includes(t.gemId)) continue; x.beginPath(); x.roundRect(pad + t.x * cell + 3.5, pad + t.y * cell + 3.5, cell - 7, cell - 7, 9); x.stroke(); } }
      for (const q of PH.rays.values()) { const n = (now - q.t0) / 300, cx = pad + (q.c + 0.5) * cell, cy = pad + (q.r + 0.5) * cell; if (n < 1) glowAt(x, cx, cy, cell * 1.4 * (1 - n) + 4, "rgba(255,255,255,0.9)"); streak(x, cx, cy, cell * 0.62 * Math.min(1, n * 2), q.a, 3.2); }
      if (PH.guide) { const [r, c] = PH.guide, cx = pad + (c + 0.5) * cell, cy = pad + (r + 0.5) * cell, u = 0.5 + 0.5 * Math.sin(now * 0.005); glowAt(x, cx, cy, cell * 0.95, `rgba(255,215,106,${0.35 + 0.3 * u})`); x.strokeStyle = "#FFD76A"; x.lineWidth = 3; x.beginPath(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; x.moveTo(cx + Math.cos(a) * cell * 0.34, cy + Math.sin(a) * cell * 0.34); x.lineTo(cx + Math.cos(a) * cell * (0.5 + 0.08 * u), cy + Math.sin(a) * cell * (0.5 + 0.08 * u)); } x.stroke(); x.beginPath(); x.arc(cx, cy, cell * 0.42, 0, TAU); x.stroke(); }
      R.forEach(([X, Y, S, W], i) => {
        if (PH.m.kind === "orbit") { const u = Math.min(1, (now - PH.hidAt) / 700), h = PH.hid ? u : 1 - u; if (h > 0.01 && PH.hidAt) { x.save(); x.beginPath(); x.rect(X, Y, S, S); x.clip(); const rr = S * 1.5, cy = Y + S + rr - (S * 1.25) * h, g = x.createRadialGradient(X + S / 2, cy, rr * 0.5, X + S / 2, cy, rr); g.addColorStop(0, "rgba(8,26,66,0.86)"); g.addColorStop(0.93, "rgba(20,62,140,0.8)"); g.addColorStop(1, "rgba(130,195,255,0.95)"); x.fillStyle = g; x.beginPath(); x.arc(X + S / 2, cy, rr, 0, TAU); x.fill(); x.restore(); } }
        PH.shown[i] += (Math.min(1, PH.light[i] / photoNeed(i)) - PH.shown[i]) * 0.12;
        if (PH.focus || kind === "mirror") return;
        x.strokeStyle = "rgba(5,7,15,0.85)"; x.lineWidth = 8; x.strokeRect(X, Y, W, S); x.strokeStyle = "#F4F8FF"; x.lineWidth = 2; x.strokeRect(X, Y, W, S);
        x.strokeStyle = col; x.lineWidth = 5; x.setLineDash([(S + W) * 2 * PH.shown[i], (S + W) * 4]); if (PH.shown[i] > 0.005) x.strokeRect(X, Y, W, S); x.setLineDash([]);
        x.strokeStyle = "#F4F8FF"; x.lineWidth = 5; if (W === S) cornerMarks(x, X, Y, S, cell * 0.45);
        if (((PH.m.kind === "drift" && PH.hold <= 0) || (kind === "line" && PH.frames[0][1] < GRID - 2) || (kind === "flyby" && PH.step < PASS.length - 1)) && !PH.focus) { const [dy, dx] = PH.dir, q = 4 * Math.sin(now * 0.006), ax = X + W / 2 + dx * (W / 2 + 11 + q), ay = Y + S / 2 + dy * (S / 2 + 11 + q); x.save(); x.translate(ax, ay); x.rotate(Math.atan2(dy, dx)); x.fillStyle = "#FFFFFF"; x.strokeStyle = "#05070F"; x.lineWidth = 3; x.beginPath(); x.moveTo(-6, -11); x.lineTo(8, 0); x.lineTo(-6, 11); x.closePath(); x.stroke(); x.fill(); x.restore(); }
      });
      if (PH.focus) photoFinder(x, pad, cell, now);
      x.restore();
    }
    // what lies on the board itself: the tiles in place, the strip's numbers, the star's light
    function photoBoard(x, pad, cell, now, F) {
      const k = PH.m.kind;
      if (k === "mosaic") {
        x.save(); x.beginPath(); for (const [q, t] of PH.got) { const [r, c] = q.split(",").map(Number), u = clampN((now - t) / 260, 0, 1), g = (1 - u) * cell * 0.5; x.rect(pad + c * cell + g, pad + r * cell + g, cell - 2 * g, cell - 2 * g); } x.clip(); x.globalAlpha = 0.62; if (PH.got.size) photoWide(x, pad, pad + 2 * cell, cell * 8, cell * 4, 1); x.restore();
        x.strokeStyle = "#FFFFFF"; x.lineWidth = 2; x.setLineDash([5, 4]); const [a, b, h, w] = PH.frames[0]; for (let r = a; r < a + h; r++) for (let c = b; c < b + w; c++) if (!PH.got.has(K(r, c))) { x.beginPath(); x.roundRect(pad + c * cell + 3, pad + r * cell + 3, cell - 6, cell - 6, 8); x.stroke(); } x.setLineDash([]);
      } else if (k === "line") { const [X, Y, S, W] = F, u = (now * 0.0005) % 1, g = x.createLinearGradient(0, Y + u * S - cell, 0, Y + u * S + cell); g.addColorStop(0, "rgba(255,215,106,0)"); g.addColorStop(0.5, "rgba(255,215,106,0.42)"); g.addColorStop(1, "rgba(255,215,106,0)"); x.fillStyle = g; x.fillRect(X, Y, W, S); }
      else if (k === "flyby" && PH.frames[0][2] === 5) { x.fillStyle = `rgba(255,215,106,${0.1 + 0.06 * Math.sin(now * 0.006)})`; x.fillRect(F[0], F[1], F[2], F[2]); }
      else if (k === "mirror") {
        const at = new Map(); for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) if (grid[r] && grid[r][c]) at.set(grid[r][c], [r, c]);
        const star = (X, Y, l, al) => { x.globalAlpha = al; glowAt(x, X, Y, l * 1.5, "rgba(255,215,106,0.75)"); x.strokeStyle = "#FFFFFF"; x.lineCap = "round"; for (let i = 0; i < 3; i++) { const w = Math.PI / 2 + i * Math.PI / 3; x.lineWidth = 2.6; x.beginPath(); x.moveTo(X - Math.cos(w) * l, Y - Math.sin(w) * l); x.lineTo(X + Math.cos(w) * l, Y + Math.sin(w) * l); x.stroke(); } x.globalAlpha = 1; };
        for (const q of PH.stars) { const p = at.get(q.t); if (!p) continue; q.r = p[0]; q.c = p[1]; const X = pad + (q.t.x + 0.5) * cell, Y = pad + (q.t.y + 0.5) * cell, u = clampN((now - q.t0) / 400, 0, 1); x.strokeStyle = "#FFD76A"; x.lineWidth = 3; x.beginPath(); x.roundRect(pad + q.t.x * cell + 2.5, pad + q.t.y * cell + 2.5, cell - 5, cell - 5, 9); x.stroke(); star(X + cell * 0.22, Y - cell * 0.22, cell * (0.24 + 0.03 * Math.sin(now * 0.005 + q.c)) * u, u); }
      }
    }
    // the exposure is full: the picture comes to the middle of the board, and the ring falls in on it
    const HIT_STOP = 70;
    function photoFinder(x, pad, cell, now) {
      const f = PH.focus, o = photoRect(), u = Math.max(0, Math.min(1, (now - f.born) / 320)), e = u * u * (3 - 2 * u), q = o.map((v, i) => v + (FIND_AT[i] - v) * e), a = focusAt(now), hit = f.hit, ht = hit ? now - hit.t : 0, g = hit ? hit.g : 0;
      const X = pad + q[1] * cell, Y = pad + q[0] * cell, S = q[2] * cell, c = X + S / 2, d = Y + S / 2, rr = (k) => S * ringR(k), r0 = rr(BAND_AT), wide = S * 0.74 * BAND[PH.n] / f.T, core = S * 0.74 * CORE[PH.n] / f.T, far = Math.min(1, Math.abs(a.k - BAND_AT) / 0.5);
      x.fillStyle = `rgba(3,6,14,${0.78 * e})`; x.fillRect(pad - 4, pad - 4, cell * GRID + 8, cell * GRID + 8); x.fillStyle = "#05070F"; x.fillRect(X, Y, S, S);
      const jolt = hit && !g ? Math.max(0, 1 - ht / 500) * 9 : 0, jx = Math.sin(ht * 0.09) * jolt;
      photoPic(x, X + jx, Y, S, PH.n, 1, hit && !g ? 0.22 : hit ? 0.98 : 0.9 - 0.6 * far, { part: PH.n });
      for (const r of PH.rays.values()) { const v = (r.r - o[0] + 0.5) / o[2], h = (r.c - o[1] + 0.5) / o[2]; if (v > 0 && v < 1 && h > 0 && h < 1) streak(x, X + h * S, Y + v * S, S * 0.085, r.a, 2.4); }
      x.strokeStyle = hit && !g ? "#FF8A7A" : g === 2 ? "#FFD76A" : "#F4F8FF"; x.lineWidth = 5; cornerMarks(x, X + jx, Y, S, cell * 0.6); if (e < 1) return;
      const ring = (r, w, col) => { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.arc(c + jx, d, Math.max(0.5, r), 0, TAU); x.stroke(); };
      // the gold band and its bright middle
      if (!hit || ht < HIT_STOP || !g) { const near = !hit && a.g; ring(r0, wide + 4, "rgba(5,7,15,0.75)"); ring(r0, wide, near ? "#FFC83D" : "rgba(214,158,38,0.92)"); ring(r0, core, near ? "#FFFFFF" : "#FFE9A8"); }
      if (!hit || ht < HIT_STOP) { if (a.k >= 0) { ring(rr(a.k), 9, "rgba(5,7,15,0.8)"); ring(rr(a.k), 5, "#8FC0FF"); } return; }
      const t = (ht - HIT_STOP) / 1000;
      if (!g) {   // the ring comes apart where it was, in red
        x.strokeStyle = "#FF8A7A"; x.lineWidth = 5; const r = rr(a.k); for (let i = 0; i < 9; i++) { const w = i / 9 * TAU, m = Math.min(1, t * 1.6), y = d + Math.sin(w) * r + 70 * m * m; x.globalAlpha = Math.max(0, 1 - t * 1.3); x.beginPath(); x.arc(c + jx + Math.cos(w) * 6 * m, y - Math.sin(w) * r, r, w + m * 0.3, w + 0.5 + m * 0.3); x.stroke(); } x.globalAlpha = 1; return;
      }
      // it bursts: the blades of the shutter close over the picture and open again, the ring flies apart
      const shut = t < 0.1 ? t / 0.1 : t < 0.17 ? 1 : Math.max(0, 1 - (t - 0.17) / 0.16);
      if (shut > 0) {
        const h = S * 0.74 * (1 - shut), tw = shut * 0.9; x.save(); x.beginPath(); x.rect(X, Y, S, S); x.clip(); x.fillStyle = "#0B1322"; x.beginPath(); x.rect(X, Y, S, S); for (let i = 6; i >= 0; i--) { const w = tw + i * TAU / 6; x[i === 6 ? "moveTo" : "lineTo"](c + Math.cos(w) * h, d + Math.sin(w) * h); } x.fill("evenodd");
        x.strokeStyle = "#5E7FB4"; x.lineWidth = 2; x.beginPath(); for (let i = 0; i < 6; i++) { const w = tw + i * TAU / 6; x.moveTo(c + Math.cos(w) * h, d + Math.sin(w) * h); x.lineTo(c + Math.cos(w + 1.0) * S, d + Math.sin(w + 1.0) * S); } x.stroke(); x.restore();
      }
      const z = Math.min(1, t / 0.5), out = 1 - (1 - z) * (1 - z), rnd = seeded("burst" + PH.n), n = g === 2 ? 34 : 18, col = g === 2 ? "#FFD76A" : "#CFE2FF"; x.globalAlpha = 1 - z;
      ring(r0 + S * 0.55 * out, 10 * (1 - z) + 1, col); if (g === 2) ring(r0 + S * 0.32 * out, 5 * (1 - z) + 1, "#FFFFFF");
      for (let i = 0; i < n; i++) { const w = i / n * TAU + rnd() * 0.3, v = r0 + S * (0.25 + 0.6 * rnd()) * out, l = S * 0.07 * (1 - z) + 2; x.strokeStyle = i % 3 ? col : "#FFFFFF"; x.lineWidth = 3 + 2 * rnd(); x.beginPath(); x.moveTo(c + Math.cos(w) * v, d + Math.sin(w) * v); x.lineTo(c + Math.cos(w) * (v + l), d + Math.sin(w) * (v + l)); x.stroke(); } x.globalAlpha = 1;
    }
    // the shot just taken leaves the board and flies into the finder
    function photoFly(y, scr, now) {
      const f = PH && PH.fly; if (!f) return; const t = (now - f.t0) / 1000; if (t > 1.15 || !PH.view) { PH.fly = null; return; }
      const m = metrics, b = $("board-canvas").getBoundingClientRect(), u = b.width / m.size, S0 = m.cell * f.at[2] * u, x0 = b.left - scr.left + (m.pad + f.at[1] * m.cell) * u, y0 = b.top - scr.top + (m.pad + f.at[0] * m.cell) * u, [X, Y, S1] = PH.view;
      const k = Math.max(0, Math.min(1, (t - 0.5) / 0.6)), e = k * k * (3 - 2 * k), S = S0 + (S1 - S0) * e, a = x0 + (X - x0) * e, c = y0 + (Y + PH.top - y0) * e, sh = PH.shots[f.n];
      y.save(); y.globalCompositeOperation = "source-over"; y.fillStyle = "#FFFFFF"; y.fillRect(a - 6, c - 6, S + 12, S + 12); y.fillStyle = "#05070F"; y.fillRect(a, c, S, S);
      photoPic(y, a, c, S, f.n, 1, shotSharp([sh]) * 0.98, { part: f.n }); photoStreaks(y, a, c, S, [sh]); y.globalAlpha = Math.max(0, 1 - t / 0.28); y.fillStyle = "#FFFFFF"; y.fillRect(a, c, S, S); y.restore();
    }
    // ---- the result: three stars, one's own picture, and the real one ----
    const photoGoal3 = (m) => m.kind === "ray" ? L("흰 줄 없이 찍기") : m.kind === "flyby" ? L("마지막 행성에서 이동 3번 남기기") : L("이동 5번 남기기");
    const starRow = (n) => `<span class="ph-stars" role="img" aria-label="${L`별 ${n}개`}">${[0, 1, 2].map(i => STAR_SVG(i < n)).join("")}</span>`;
    async function photoClear() {
      const P = PH; busy = true; clearHint(); leaveOff(true); await tripArrive(); if (PH !== P) return; roundEnded = true; busy = false; sfx.win();
      const m = P.m, sum = P.shots.reduce((s, q) => s + q.g, 0), ok = [true, sum >= 5, m.kind === "ray" ? P.shots.every(q => !q.st.length) : movesLeft >= (m.kind === "flyby" ? 3 : 5)], n = ok.filter(Boolean).length;
      if (!save.photos || typeof save.photos !== "object") save.photos = {};
      const old = photoRec(P.id), add = Math.max(0, n - (old ? old.s : 0)) * PHOTO_AM; if (!old || n >= old.s) save.photos[P.id] = { s: n, g: sum, st: P.shots.flatMap(q => q.st).map(q => q.map(v => Math.round(v * 1000) / 1000)) };
      if (add) save.am += add; persistSave(); syncWallet();
      const p = albumOf(P.id), src = `data/tex/hubble/${p.id}.jpg`, el = document.createElement("div"), op = photoOpen(), nx = op[(op.indexOf(m) + 1) % op.length] || m; el.className = "ph-card"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", p.title);
      el.innerHTML = `<div class="ph-top"><canvas width="640" height="640"></canvas><img alt="" hidden></div><div class="ph-tab"><button type="button" class="on" data-a="mine">${L("내가 찍은 사진")}</button><button type="button" data-a="real">${L("공개된 진짜 사진")}</button></div>
        <div class="ph-txt"><h2></h2><div class="ph-got">${[L("사진 완성"), L("선명하게 찍기"), photoGoal3(m)].map((t, i) => `<span class="${ok[i] ? "ok" : ""}">${STAR_SVG(ok[i])}<b>${t}</b></span>`).join("")}</div>${add ? `<strong class="ph-am">${L`반물질 +${add}`}</strong>` : ""}<p></p><i></i></div>
        <div class="ph-btn"><button type="button" class="on" data-a="next"${nx === m ? " hidden" : ""}>${L("다음 촬영")}</button><button type="button" data-a="again">${L("다시 찍기")}</button><button type="button" data-a="home">${L("그만하기")}</button></div>`;
      el.querySelector("h2").textContent = p.title; el.querySelector("p").textContent = p.text; el.querySelector("i").textContent = L("사진: ") + photoCr(p.id);
      const cv = el.querySelector("canvas"), im = el.querySelector("img"), x = cv.getContext("2d"); im.src = src; im.alt = p.title; x.fillStyle = "#05070F"; x.fillRect(0, 0, 640, 640); photoPic(x, 0, 0, 640, 2, 1, shotSharp(P.shots), { all: 1 }); photoStreaks(x, 0, 0, 640, P.shots);
      document.body.appendChild(el); requestAnimationFrame(() => el.classList.add("show"));
      im.addEventListener("click", () => { sfx.click(); photoViewer(src, p.title + " · " + photoCr(p.id)); });
      el.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; sfx.click(); const a = b.dataset.a;
        if (a === "mine" || a === "real") { cv.hidden = a === "real"; im.hidden = a !== "real"; el.querySelectorAll(".ph-tab button").forEach(q => q.classList.toggle("on", q === b)); return; }
        el.remove(); if (a === "again") photoStart(P.id); else if (a === "next") { photoPlan(nx.id); } else { photoLeave(); openLobby(); } });
    }
    function photoFailed() {
      const el = document.createElement("div"), P = PH; roundEnded = true; busy = false; clearHint(); sfx.invalid(); el.className = "ph-card fail"; el.setAttribute("role", "dialog");
      el.innerHTML = `<div class="ph-top"><canvas width="640" height="640"></canvas></div><div class="ph-txt"><h2>${P.m.kind === "flyby" ? L`${P.m.parts[Math.min(2, P.n)]}을(를) 지나쳤어요` : L("이동이 모두 끝났어요")}</h2><p>${tripLeft()} ${P.m.how}</p></div><div class="ph-btn"><button type="button" class="on" data-a="again">${L("다시 찍기")}</button><button type="button" data-a="plan">${L("다른 사진 고르기")}</button><button type="button" data-a="home">${L("그만하기")}</button></div>`;
      const x = el.querySelector("canvas").getContext("2d"), p = photoAll(); x.fillStyle = "#05070F"; x.fillRect(0, 0, 640, 640); if (hubbles(P.m)) photoDrawn(x, P.img, P.small, 0, 0, 640, photoMix(p), p * 0.8); else photoPic(x, 0, 0, 640, Math.min(2, P.n), photoFull(), 0.8);
      document.body.appendChild(el); requestAnimationFrame(() => el.classList.add("show"));
      el.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; sfx.click(); el.remove(); const a = b.dataset.a; if (a === "again") photoStart(P.id); else if (a === "plan") photoPlan(); else { photoLeave(); openLobby(); } });
    }
    // by spacecraft, in the order they flew; Hubble has five pictures
    const photoGroups = () => { const g = []; for (const m of photoOpen()) { const by = m.by || L("허블 우주망원경"), e = g.find(q => q[0] === by); if (e) e[1].push(m); else g.push([by, [m]]); } return g; };
    // ---- the observing plan: what to photograph next ----
    function photoPlan(id, first) {
      photoLeave(); document.querySelectorAll(".ph-plan").forEach(e => e.remove()); if (!$("lobby-screen").classList.contains("active")) openLobby();
      const el = document.createElement("div"); el.className = "ph-plan"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", L("사진 임무")); document.body.appendChild(el);
      const thumb = (m) => `<i class="ph-th${photoRec(m.id) ? "" : " yet"}" style="background-image:url(data/tex/hubble/${m.id}_s.jpg)"></i>`;
      const list = () => { el.innerHTML = `<header><button type="button" class="icon-btn" data-a="close" aria-label="${L("닫기")}">${ICONS.back}</button><strong>${L("사진 임무")}</strong><b class="tnum">★ ${photoStars()}/${photoOpen().length * 3}</b></header>
          <p class="ph-lead">${first ? L("허블이 지구 둘레에 자리를 잡았어요. 이제 무엇을 찍을까요?") : L("사진마다 찍는 방법이 달라요. 하트는 줄지 않아요.")}</p>
          ${photoGroups().map(([by, ms]) => `<h3 class="ph-by">${by}</h3><div class="ph-list">${ms.map(m => `<button type="button" data-id="${m.id}"><span class="ph-cut">${thumb(m)}</span><span class="ph-nm"><b>${albumOf(m.id).title}</b><small>${m.tag}</small>${starRow(photoRec(m.id) ? photoRec(m.id).s : 0)}</span></button>`).join("")}</div>`).join("")}
          ${photoOpen().length < PHOTOS.length ? `<p class="ph-lead">${L("이야기에서 탐사선이 사진을 보내오면 새 임무가 열려요.")}</p>` : ""}`; };
      const brief = (m) => { el.innerHTML = `<header><button type="button" class="icon-btn" data-a="list" aria-label="${L("뒤로")}">${ICONS.back}</button><strong>${m.tag}</strong><b></b></header>
          <div class="ph-brief"><span class="ph-cut big">${thumb(m)}</span><h2>${albumOf(m.id).title}</h2><ol>${hubbles(m) ? `<li>${L("네모 안에서 맞추면 빛이 모여요. 필터와 맞는 천체는 빛이 2배예요.")}</li>` : ""}<li>${m.how}</li><li>${hubbles(m) ? L("빛이 가득 차면 고리가 조여 와요. 금색 띠에 들어온 순간 눌러요. 놓치면 빛이 절반 날아가고 퍼즐을 이어서 해요.") : L("다 모으면 고리가 조여 와요. 금색 띠에 들어온 순간 눌러요. 놓치면 절반을 잃고 이어서 해요. 이렇게 세 번 찍어요.")}</li></ol>
          <div class="ph-want">${[L("사진 완성"), L("선명하게 찍기"), photoGoal3(m)].map(t => `<span>${STAR_SVG(true)}<b>${t}</b></span>`).join("")}</div><p>${L`별 하나를 처음 받을 때마다 반물질 ${PHOTO_AM}`}</p></div>
          <div class="ph-btn"><button type="button" class="on" data-go="${m.id}">${m.kind === "flyby" ? L`촬영 시작 · 행성마다 이동 ${m.moves}번` : L`촬영 시작 · 이동 ${m.moves}번`}</button></div>`; el.scrollTop = 0; };
      if (!save.photoSeen || typeof save.photoSeen !== "object") save.photoSeen = {}; for (const m of photoOpen()) save.photoSeen[m.id] = 1; persistSave();
      if (id && PHOTO_BY[id]) brief(PHOTO_BY[id]); else list();
      el.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; sfx.click(); if (b.dataset.a === "close") { el.remove(); updateLobby(); } else if (b.dataset.a === "list") list(); else if (b.dataset.id) brief(PHOTO_BY[b.dataset.id]); else if (b.dataset.go) { el.remove(); photoStart(b.dataset.go); } });
    }
    // the way in from the home screen, once Hubble flies
    function photoHome() {
      const b = $("open-photo"); if (!b) return; const o = photoOpen(), seen = save.photoSeen || {}; b.hidden = !o.length; $("photo-dot").hidden = !o.some(m => !hubbles(m) && !seen[m.id]);
      if (o.length) $("photo-n").textContent = `★ ${photoStars()}/${o.length * 3}`;
    }
