    // =====================================================
    // 12b. VOYAGE — act 1: real launches in date order · act 2: building our ship · act 3: our ship visits what the probes saw
    // =====================================================
    // ---- probes: real path data where the map has it (craft), otherwise a computed path through the bodies they met ----
    // legs: [body, date] in order after launch from Earth; the same body twice = staying with it; end = no longer drawn
    const VOY_PROBES = {
      sputnik1: { name: L("스푸트니크 1호"), launch: [1957, 10, 4], earth: 1 },
      vostok1: { name: L("보스토크 1호"), launch: [1961, 4, 12], earth: 1 },
      mariner2: { name: L("매리너 2호"), en: "Mariner 2", desc: L("1962년 금성을 처음으로 가까이 지나간 탐사선입니다. 카메라는 없었지만 금성 표면이 매우 뜨겁다는 것을 알아냈습니다."), launch: [1962, 8, 27], legs: [["venus", [1962, 12, 14]]] },
      mariner4: { name: L("매리너 4호"), en: "Mariner 4", desc: L("1965년 화성을 처음으로 가까이 지나가며 표면 사진 21장을 보낸 탐사선입니다."), launch: [1964, 11, 28], legs: [["mars", [1965, 7, 15]]] },
      apollo11: { name: L("아폴로 11호"), launch: [1969, 7, 16], earth: 1 },
      mariner9: { name: L("매리너 9호"), en: "Mariner 9", desc: L("1971년 다른 행성의 궤도에 처음 들어간 탐사선입니다. 화성 전체 지도와 포보스·데이모스 사진을 남겼습니다."), launch: [1971, 5, 30], legs: [["mars", [1971, 11, 14]], ["mars", [1972, 10, 27]]], end: [1972, 10, 27] },
      pioneer10: { name: L("파이어니어 10호"), craft: "pioneer10", launch: [1972, 3, 3] },
      pioneer11: { name: L("파이어니어 11호"), craft: "pioneer11", launch: [1973, 4, 6] },
      mariner10: { name: L("매리너 10호"), en: "Mariner 10", desc: L("금성의 중력을 빌려 1974년 처음으로 수성에 다가간 탐사선입니다. 그 뒤 태양 둘레를 돌며 수성 곁을 세 번 지나갔습니다."), launch: [1973, 11, 3], legs: [["venus", [1974, 2, 5]], ["mercury", [1974, 3, 29]]] },
      voyager2: { name: L("보이저 2호"), craft: "voyager2", launch: [1977, 8, 20] },
      voyager1: { name: L("보이저 1호"), craft: "voyager1", launch: [1977, 9, 5] },
      giotto: { name: L("지오토"), en: "Giotto", desc: L("유럽우주국이 보낸 혜성 탐사선입니다. 1986년 핼리 혜성의 핵을 처음으로 가까이 찍었습니다."), launch: [1985, 7, 2], legs: [["halley", [1986, 3, 14]]], end: [1992, 7, 23] },
      hipparcos: { name: L("히파르코스 위성"), launch: [1989, 8, 8], scope: 1, earth: 1 },
      galileo: { name: L("갈릴레오"), en: "Galileo", desc: L("1995년부터 8년 동안 목성을 돈 탐사선입니다. 가는 길에 소행성 가스프라와 이다를 처음 가까이 찍었고, 2003년 목성 대기로 뛰어들어 임무를 마쳤습니다."), launch: [1989, 10, 18], legs: [["flyby", [1991, 10, 29]], ["jupiter", [1995, 12, 7]], ["jupiter", [2003, 9, 21]]], end: [2003, 9, 21] },
      cobe: { name: L("코비(COBE) 위성"), launch: [1989, 11, 18], scope: 1, earth: 1 },
      hubble: { name: L("허블 우주망원경"), craft: "hubble", launch: [1990, 4, 24], scope: 1 },
      near: { name: L("니어 슈메이커"), en: "NEAR Shoemaker", desc: L("2000년 소행성 에로스의 궤도에 들어간 첫 탐사선입니다. 2001년 에로스 표면에 내려앉으며 임무를 마쳤습니다."), launch: [1996, 2, 17], legs: [["eros", [2000, 2, 14]], ["eros", [2001, 2, 28]]], end: [2001, 2, 28] },
      cassini: { name: L("카시니-하위헌스"), craft: "cassini", launch: [1997, 10, 15] },
      chandra: { name: L("찬드라 X선 망원경"), craft: "chandra", launch: [1999, 7, 23], scope: 1 },
      hayabusa: { name: L("하야부사"), en: "Hayabusa", desc: L("일본 우주항공연구개발기구(JAXA)의 탐사선입니다. 소행성 이토카와의 먼지를 담아 2010년 지구로 돌아왔습니다."), launch: [2003, 5, 9], legs: [["itokawa", [2005, 9, 12]], ["itokawa", [2007, 4, 25]], ["earth", [2010, 6, 13]]], end: [2010, 6, 13] },
      spitzer: { name: L("스피처 우주망원경"), craft: "spitzer", launch: [2003, 8, 25], scope: 1 },
      rosetta: { name: L("로제타"), craft: "rosetta", launch: [2004, 3, 2] },
      newhorizons: { name: L("뉴호라이즌스"), craft: "newhorizons", launch: [2006, 1, 19] },
      dawn: { name: L("던"), craft: "dawn", launch: [2007, 9, 27] },
      kepler: { name: L("케플러 우주망원경"), craft: "kepler", launch: [2009, 3, 7], scope: 1 },
      hayabusa2: { name: L("하야부사2"), en: "Hayabusa2", desc: L("소행성 류구의 표면과 땅속 돌을 담아 2020년 지구로 보낸 일본 탐사선입니다. 지도에서는 귀환한 뒤의 여정은 그리지 않습니다."), launch: [2014, 12, 3], legs: [["ryugu", [2018, 6, 27]], ["ryugu", [2019, 11, 13]], ["earth", [2020, 12, 5]]], end: [2020, 12, 5] },
      osirisrex: { name: L("오시리스-렉스"), craft: "osirisrex", launch: [2016, 9, 8] },
      lucy: { name: L("루시"), craft: "lucy", launch: [2021, 10, 16] },
      dart: { name: L("다트(DART)"), en: "DART", desc: L("소행성의 궤도를 바꿀 수 있는지 시험하려고 2022년 디모르포스에 일부러 부딪힌 탐사선입니다."), launch: [2021, 11, 24], legs: [["didymos", [2022, 9, 26]]], end: [2022, 9, 26] },
      jwst: { name: L("제임스 웹 우주망원경"), craft: "jwst", launch: [2021, 12, 25], scope: 1 },
      // rockets that came home: milestones of the history, not probes (vehicle = their entry in the rocket list). No page in the list of probes, nothing on the map
      falcon9: { name: L("팰컨 9"), what: L("팰컨 9 첫 1단 착륙"), up: L("돌아온 1단이 처음으로 땅에 내려앉았어요"), launch: [2015, 12, 22], earth: 1, vehicle: "falcon9" },
      starship5: { name: L("스타십 5번째 비행"), what: L("스타십 1단 첫 공중 회수"), up: L("발사 타워가 돌아온 1단을 처음으로 붙잡았어요"), launch: [2024, 10, 13], earth: 1, vehicle: "starship" },
      starship16: { name: L("스타십 16번째 비행"), what: L("스타십 1단·2단 모두 회수"), up: L("1단과 우주선이 모두 발사 타워로 돌아왔어요"), launch: [2026, 12, 21], earth: 1, vehicle: "starship" }
    };
    for (const k in VOY_PROBES) VOY_PROBES[k].key = k;
    // the story in date order: L = launch, F = the probe (or telescope) reaches / sees its targets
    const VOY_HIST = [
      ["L", "sputnik1"], ["L", "vostok1"],
      ["L", "mariner2"], ["F", "mariner2", [1962, 12, 14], ["venus"], L("카메라가 없어서 사진 대신, 금성 표면이 납도 녹을 만큼 뜨겁다는 자료를 보냈어요.")],
      ["L", "mariner4"], ["F", "mariner4", [1965, 7, 15], ["mars"], L("화성 표면을 처음 가까이 찍은 사진 21장을 보냈어요. 구덩이투성이 땅이었어요.")],
      // Apollo 11 is followed the whole way: two levels to the Moon, the landing level, and two levels home
      ["L", "apollo11"], ["F", "apollo11", [1969, 7, 20], ["moon"], L("착륙선 이글이 고요의 바다에 내려앉았어요. 몇 시간 뒤 사람이 처음으로 다른 천체에 발을 디뎠어요.")],
      ["R", "apollo11", [1969, 7, 24], [], L("사령선 컬럼비아가 태평양에 내려앉았어요. 세 사람 모두 무사히 돌아왔어요.")],
      ["L", "mariner9"], ["F", "mariner9", [1971, 11, 14], ["phobos", "deimos"], L("다른 행성의 궤도를 돈 첫 탐사선이에요. 화성의 두 위성을 처음 가까이 찍었어요.")],
      ["L", "pioneer10"], ["F", "pioneer10", [1972, 7, 15], ["belt"], L("처음으로 소행성대에 들어섰어요. 부딪히지 않고 무사히 건너갔어요.")],
      ["L", "pioneer11"], ["L", "mariner10"],
      ["F", "pioneer10", [1973, 12, 3], ["jupiter"], L("처음으로 목성 곁을 지나가며 거대한 줄무늬와 대적점을 찍었어요.")],
      ["F", "mariner10", [1974, 3, 29], ["mercury"], L("금성의 중력을 빌려 방향을 바꾼 뒤, 처음으로 수성에 다가갔어요.")],
      ["L", "voyager2"], ["L", "voyager1"],
      ["F", "voyager1", [1979, 3, 5], ["io", "europa", "ganymede", "callisto"], L("목성의 네 큰 위성을 자세히 찍었어요. 이오에서는 화산이 터지고 있었어요.")],
      ["F", "pioneer11", [1979, 9, 1], ["saturn"], L("처음으로 토성 곁을 지나가며 새로운 고리(F 고리)를 찾았어요.")],
      ["F", "voyager1", [1980, 11, 12], ["mimas", "enceladus", "tethys", "rhea", "dione", "iapetus"], L("토성의 위성들을 가까이 찍었어요. 미마스에는 거대한 구덩이가 있었어요.")],
      ["L", "giotto"],
      ["F", "voyager2", [1986, 1, 24], ["uranus", "miranda", "ariel", "umbriel", "titania", "oberon"], L("천왕성을 지나간 단 하나의 탐사선이에요. 새 위성 10개를 찾았어요.")],
      ["F", "giotto", [1986, 3, 14], ["halley"], L("핼리 혜성의 핵을 처음으로 가까이 찍었어요. 감자 모양의 검은 덩어리였어요.")],
      ["L", "hipparcos"],
      ["F", "voyager2", [1989, 8, 25], ["neptune", "triton"], L("해왕성을 지나간 단 하나의 탐사선이에요. 거대한 어두운 폭풍과 트리톤의 얼음 화산을 찍었어요.")],
      ["L", "galileo"], ["L", "cobe"], ["L", "hubble"],
      ["F", "galileo", [1991, 10, 29], ["flyby"], L("목성으로 가는 길에 소행성 가스프라를 처음으로 가까이 찍었어요.")],
      ["F", "cobe", [1992, 4, 23], ["cmb"], L("우주 배경 복사에서 아주 작은 온도 얼룩을 처음 찾아 발표했어요.")],
      ["F", "hubble", [1995, 11, 2], ["orion", "horsehead", "pleiades", "crab", "omegacen", "lmc", "andromeda", "m33", "whirlpool", "sombrero", "antennae", "m87"], L("수리를 마친 허블이 성운과 이웃 은하들을 선명하게 찍기 시작했어요.")],
      ["L", "near"],
      ["F", "hipparcos", [1997, 6, 1], ["alphacen", "barnard", "sirius", "epseri", "fomalhaut", "vega", "polaris", "betelgeuse", "*con"], L("별 11만여 개의 위치와 거리를 정밀하게 재어 발표했어요. 별자리와 가까운 별들이 정확한 자리를 찾았어요.")],
      ["L", "cassini"], ["L", "chandra"],
      ["F", "chandra", [1999, 8, 26], ["cygx1", "sgrA"], L("X선으로 블랙홀 주변의 뜨거운 가스를 보기 시작했어요.")],
      ["F", "near", [2000, 2, 14], ["eros"], L("소행성 궤도를 돈 첫 탐사선이에요. 1년 뒤에는 에로스 표면에 내려앉았어요.")],
      ["L", "hayabusa"], ["L", "spitzer"], ["L", "rosetta"],
      ["F", "cassini", [2005, 1, 14], ["titan"], L("착륙선 하위헌스가 타이탄의 짙은 구름을 뚫고 내려가, 강바닥 같은 땅을 찍었어요.")],
      ["F", "hayabusa", [2005, 9, 12], ["itokawa"], L("땅콩 모양의 소행성에 내려앉아 먼지를 담아 지구로 가져왔어요.")],
      ["F", "hubble", [2005, 12, 9], ["eris", "haumea", "makemake", "quaoar", "sedna"], L("명왕성 너머의 왜소행성들은 지상 망원경이 찾았고, 허블이 다시 관측해 크기를 쟀어요. 탐사선이 간 적은 없어요.")],
      ["L", "newhorizons"], ["L", "dawn"], ["L", "kepler"],
      ["F", "kepler", [2010, 1, 4], ["51peg", "55cnc", "muara", "upsand", "42dra", "gamcep", "14and", "8umi"], L("케플러가 첫 외계 행성들을 발표하며 외계 행성 찾기의 시대가 열렸어요. 이 행성들은 지상 망원경이 먼저 찾은 것들이에요.")],
      ["F", "dawn", [2011, 7, 16], ["vesta"], L("소행성 베스타의 궤도에 들어가 거대한 충돌 흔적을 찍었어요.")],
      ["F", "rosetta", [2014, 8, 6], ["67p"], L("혜성에 도착해 함께 날며, 오리 모양의 핵에 착륙선 필레를 내려보냈어요.")],
      ["L", "hayabusa2"],
      ["F", "dawn", [2015, 3, 6], ["ceres"], L("왜소행성 세레스의 궤도에 들어가, 구덩이 속에서 빛나는 하얀 점을 찍었어요.")],
      ["F", "newhorizons", [2015, 7, 14], ["pluto"], L("명왕성을 처음 가까이 찍었어요. 하트 모양의 얼음 평원이 있었어요.")],
      ["L", "falcon9"],
      ["L", "osirisrex"],
      ["F", "spitzer", [2017, 2, 22], ["trappist"], L("트라피스트-1 둘레에서 지구만 한 행성 7개를 찾았다고 발표했어요.")],
      ["F", "hubble", [2017, 10, 19], ["oumuamua"], L("태양계 밖에서 온 첫 손님이에요. 지상 망원경이 발견하고 허블이 뒤쫓아 관측했어요.")],
      ["F", "hayabusa2", [2018, 6, 27], ["ryugu"], L("팽이 모양의 소행성 류구에 도착해 표면과 땅속의 돌을 담아 왔어요.")],
      ["F", "osirisrex", [2018, 12, 3], ["bennu"], L("소행성 베누에 도착했어요. 표본을 담아 2023년 지구로 보냈어요.")],
      ["F", "newhorizons", [2019, 1, 1], ["arrokoth"], L("지금까지 탐사선이 가 본 가장 먼 천체예요. 눈사람처럼 두 덩어리가 붙어 있었어요.")],
      ["L", "lucy"], ["L", "dart"], ["L", "jwst"],
      ["F", "jwst", [2022, 7, 12], ["carina", "pillars", "ring"], L("적외선으로 성운 속에 숨은 아기 별들을 찍은 첫 사진들을 공개했어요.")],
      ["F", "dart", [2022, 9, 26], ["didymos"], L("소행성의 위성 디모르포스에 일부러 부딪혀 궤도를 바꾸는 데 성공했어요.")],
      ["L", "starship5"], ["L", "starship16"]
    ].map(e => ({ kind: e[0], p: VOY_PROBES[e[1]], date: e[0] === "L" ? VOY_PROBES[e[1]].launch : e[2], to: e[3] || [], note: e[4] || "" }));
    // the constellations all arrive together with the star catalogue
    for (const e of VOY_HIST) e.to = e.to.flatMap(id => id === "*con" ? DESTS.filter(d => d.render === "constellation").map(d => d.id) : [id]).filter(id => DEST_MAP[id]);
    // v7.1 (the user's wish): only the symbolic events are flown, landed and told with a card of their own; the others happen along the way and
    // are one line on the result ("launched"), with the film behind a button. The history ends with level 40, our ship is ready with level 60.
    // VOY_PLAN: [level, how many events of VOY_HIST, in order, happen when it is cleared]; VOY_BIG: the symbolic ones after the first 17 levels
    const VOY_PLAN = [[1, 1], [2, 1], [4, 1], [5, 1], [8, 1], [10, 1], [12, 1], [15, 1], [17, 1], [18, 2], [19, 2], [20, 2], [21, 2], [22, 2], [23, 1], [24, 2], [25, 3], [26, 2], [27, 3], [28, 3], [29, 3], [30, 3],
      [31, 3], [32, 3], [33, 3], [34, 4], [35, 3], [36, 4], [37, 3], [38, 2], [39, 3], [40, 1]];
    const VOY_BIG = new Set(["Lvoyager1", "Fvoyager1:1979", "Fvoyager1:1980", "Fvoyager2:1989", "Lhubble", "Fhubble:1995", "Lfalcon9", "Ljwst", "Fjwst:2022", "Lstarship16"]);
    { let k = 0, last = 0; for (const [lv, n] of VOY_PLAN) for (let j = 0; j < n; j++) { const e = VOY_HIST[k]; e.at = lv; e.i = k++; e.big = lv <= 17 || VOY_BIG.has(e.kind + e.p.key + (e.kind === "F" ? ":" + e.date[0] : "")); }
      for (const e of VOY_HIST) if (e.big) { e.from = last; e.cost = e.at - last; last = e.at; }   // the levels from the symbolic event before it
      if (k !== VOY_HIST.length) console.error("VOY_PLAN", k, VOY_HIST.length); }
    const VOY_H_TOTAL = VOY_PLAN[VOY_PLAN.length - 1][0];
    // before v7.1: the level after which each event happened (the three rocket landings were not there yet), and the length of the history
    const OLD_AT = [1, 2, 4, 5, 8, 10, 12, 15, 17, 19, 20, 22, 23, 25, 27, 28, 29, 31, 33, 34, 35, 36, 38, 39, 40, 42, 43, 45, 47, 49, 50, 51, 52, 54, 55, 57, 59, 60, 61, 63, 65, 67, 68, 69, 70, 72, 74, 76, 77, 78, 79, 81, 82, 83, 85, 86, 87, 88, 89, 90, 92, 94, 96, 97, 98], OLD_TOTAL = 98;
    // act 2: the parts of our ship
    const SHIP_PARTS = [L("엔진"), L("선체"), L("연료 탱크"), L("항법 컴퓨터"), L("생명 유지 장치"), L("태양 전지판"), L("통신 안테나"), L("착륙 장치")];
    const PART_LV = [2, 2, 2, 2, 3, 3, 3, 3];   // levels for each part: 20 in all, the first ones sooner
    const partNeed = () => PART_LV[save.voy.part] || 1, partsDone = (v) => PART_LV.slice(0, v.part).reduce((a, b) => a + b, 0) + v.done;   // levels of the building act won so far
    const STORY_LV = VOY_H_TOTAL + PART_LV.reduce((a, b) => a + b, 0);   // 60: the level that finishes our ship
    // act 3: where our ship goes, in the order the probes first went (levels to clear at each place before moving on)
    // 2026-12-25: every place there is, one after another. The constellations are not on the way: they are shapes seen from the Earth, found by looking up (p69_sky.js)
    const SPINE = [
      { key: "home", dest: "moon", n: 0 },
      { key: "venus", dest: "venus", n: 8 },
      { key: "mars", dest: "mars", n: 10 },
      { key: "ryugu", dest: "ryugu", n: 3 },
      { key: "bennu", dest: "bennu", n: 3 },
      { key: "itokawa", dest: "itokawa", n: 3 },
      { key: "eros", dest: "eros", n: 3 },
      { key: "didymos", dest: "didymos", n: 3 },
      { key: "vesta", dest: "vesta", n: 3 },
      { key: "ceres", dest: "ceres", n: 8 },
      { key: "belt", dest: "belt", n: 3 },
      { key: "flyby", dest: "flyby", n: 3 },
      { key: "phobos", dest: "phobos", n: 3 },
      { key: "deimos", dest: "deimos", n: 3 },
      { key: "jupiter", dest: "jupiter", n: 12 },
      { key: "seesaw", dest: "hartley2", n: 8 },
      { key: "io", dest: "io", n: 3 },
      { key: "europa", dest: "europa", n: 8 },
      { key: "ganymede", dest: "ganymede", n: 3 },
      { key: "callisto", dest: "callisto", n: 3 },
      { key: "trojans", dest: "trojans", n: 3 },
      { key: "mercury", dest: "mercury", n: 10 },
      { key: "saturn", dest: "saturn", n: 12 },
      { key: "sweep", dest: "pan", n: 8 },
      { key: "moons", dest: "janus", n: 8 },
      { key: "mimas", dest: "mimas", n: 3 },
      { key: "enceladus", dest: "enceladus", n: 8 },
      { key: "tethys", dest: "tethys", n: 3 },
      { key: "dione", dest: "dione", n: 3 },
      { key: "rhea", dest: "rhea", n: 3 },
      { key: "titan", dest: "titan", n: 8 },
      { key: "dice", dest: "hyperion", n: 8 },
      { key: "iapetus", dest: "iapetus", n: 3 },
      { key: "uranus", dest: "uranus", n: 12 },
      { key: "miranda", dest: "miranda", n: 3 },
      { key: "ariel", dest: "ariel", n: 3 },
      { key: "umbriel", dest: "umbriel", n: 3 },
      { key: "titania", dest: "titania", n: 3 },
      { key: "oberon", dest: "oberon", n: 3 },
      { key: "neptune", dest: "neptune", n: 12 },
      { key: "triton", dest: "triton", n: 8 },
      { key: "pluto", dest: "pluto", n: 12 },
      { key: "ferry", dest: "charon", n: 8 },
      { key: "arrokoth", dest: "arrokoth", n: 3 },
      { key: "haumea", dest: "haumea", n: 3 },
      { key: "makemake", dest: "makemake", n: 3 },
      { key: "quaoar", dest: "quaoar", n: 3 },
      { key: "eris", dest: "eris", n: 3 },
      { key: "sedna", dest: "sedna", n: 3 },
      { key: "67p", dest: "67p", n: 3 },
      { key: "oumuamua", dest: "oumuamua", n: 3 },
      { key: "halley", dest: "halley", n: 8 },
      { key: "stars", dest: "alphacen", n: 12, future: 1 },
      { key: "barnard", dest: "barnard", n: 5 },
      { key: "flare", dest: "proxima", n: 8 },
      { key: "sirius", dest: "sirius", n: 5 },
      { key: "mirror", dest: "ltt9779", n: 10 },
      { key: "epseri", dest: "epseri", n: 5 },
      { key: "forge", dest: "gj367", n: 8 },
      { key: "slide", dest: "lhs1140", n: 8 },
      { key: "vega", dest: "vega", n: 5 },
      { key: "fomalhaut", dest: "fomalhaut", n: 5 },
      { key: "gale", dest: "hd189733", n: 8 },
      { key: "tide", dest: "hd80606", n: 8 },
      { key: "51peg", dest: "51peg", n: 5 },
      { key: "suns", dest: "kepler16", n: 8 },
      { key: "55cnc", dest: "55cnc", n: 5 },
      { key: "recipe", dest: "kepler452", n: 8 },
      { key: "whirl", dest: "betapic", n: 8 },
      { key: "lure", dest: "k218", n: 8 },
      { key: "muara", dest: "muara", n: 5 },
      { key: "upsand", dest: "upsand", n: 5 },
      { key: "ash", dest: "psrb1257", n: 8 },
      { key: "lava", dest: "k2141", n: 8 },
      { key: "42dra", dest: "42dra", n: 5 },
      { key: "quad", dest: "hr8799", n: 8 },
      { key: "puff", dest: "wasp107", n: 8 },
      { key: "trappist", dest: "trappist", n: 5 },
      { key: "beam", dest: "wasp17", n: 8 },
      { key: "gamcep", dest: "gamcep", n: 5 },
      { key: "timer", dest: "osiris", n: 8 },
      { key: "lantern", dest: "pso318", n: 8 },
      { key: "14and", dest: "14and", n: 5 },
      { key: "melt", dest: "wasp76", n: 8 },
      { key: "streak", dest: "kepler51", n: 8 },
      { key: "polaris", dest: "polaris", n: 5 },
      { key: "feed", dest: "pds70", n: 8 },
      { key: "rhythm", dest: "toi178", n: 8 },
      { key: "8umi", dest: "8umi", n: 5 },
      { key: "heat", dest: "kelt9", n: 8 },
      { key: "rooms", dest: "kepler90", n: 8 },
      { key: "betelgeuse", dest: "betelgeuse", n: 5 },
      { key: "seek", dest: "tres2", n: 8 },
      { key: "galaxy", dest: "orion", n: 12 },
      { key: "horsehead", dest: "horsehead", n: 5 },
      { key: "pleiades", dest: "pleiades", n: 5 },
      { key: "balance", dest: "etacar", n: 8 },
      { key: "carina", dest: "carina", n: 5 },
      { key: "paint", dest: "ic63", n: 8 },
      { key: "lane", dest: "trifid", n: 8 },
      { key: "ring", dest: "ring", n: 5 },
      { key: "layers", dest: "helix", n: 8 },
      { key: "crab", dest: "crab", n: 5 },
      { key: "thread", dest: "veil", n: 8 },
      { key: "dye", dest: "v838", n: 8 },
      { key: "socket", dest: "ngc2392", n: 8 },
      { key: "sandglass", dest: "mycn18", n: 10 },
      { key: "omegacen", dest: "omegacen", n: 5 },
      { key: "clump", dest: "m15", n: 8 },
      { key: "ripen", dest: "m4", n: 8 },
      { key: "tug", dest: "wasp12", n: 8 },
      { key: "pillars", dest: "pillars", n: 5 },
      { key: "bridge", dest: "dcluster", n: 8 },
      { key: "cradle", dest: "westerlund2", n: 8 },
      { key: "flap", dest: "m29", n: 8 },
      { key: "cygx1", dest: "cygx1", n: 5 },
      { key: "bubble", dest: "bubble", n: 8 },
      { key: "sort", dest: "tuc47", n: 8 },
      { key: "echo", dest: "rspup", n: 8 },
      { key: "power", dest: "m13", n: 8 },
      { key: "sgrA", dest: "sgrA", n: 5 },
      { key: "local", dest: "andromeda", n: 12 },
      { key: "m33", dest: "m33", n: 5 },
      { key: "lmc", dest: "lmc", n: 5 },
      { key: "trail", dest: "tarantula", n: 8 },
      { key: "catch", dest: "sn1987a", n: 8 },
      { key: "deep", dest: "whirlpool", n: 12 },
      { key: "charge", dest: "cena", n: 8 },
      { key: "sombrero", dest: "sombrero", n: 5 },
      { key: "jet", dest: "m82", n: 8 },
      { key: "bar", dest: "ngc1300", n: 8 },
      { key: "dustring", dest: "blackeye", n: 8 },
      { key: "phantom", dest: "m74", n: 8 },
      { key: "antennae", dest: "antennae", n: 5 },
      { key: "spiral", dest: "m101", n: 8 },
      { key: "order", dest: "stephan", n: 8 },
      { key: "chain", dest: "m83", n: 8 },
      { key: "herd", dest: "mice", n: 8 },
      { key: "m87", dest: "m87", n: 5 },
      { key: "ripple", dest: "cartwheel", n: 10 },
      { key: "petal", dest: "arp273", n: 8 },
      { key: "variety", dest: "ngc1365", n: 8 },
      { key: "runner", dest: "hoag", n: 8 },
      { key: "vine", dest: "pera", n: 8 },
      { key: "lens", dest: "abell2218", n: 8 },
      { key: "cmb", dest: "cmb", n: 20 },
      { key: "unknown", dest: "unknown", n: 10 }
    ].filter(s => DEST_MAP[s.dest]);
    SPINE.forEach((s, i) => {
      s.i = i;
    });
    const SPINE_OF = {}; SPINE.forEach(s => { if (SPINE_OF[s.dest] == null) SPINE_OF[s.dest] = s.i; });

    // ---- save ----
    (function voyMigrate() {
      const v0 = save.voy;
      if (v0 && typeof v0 === "object" && v0.act) return;
      const v = { act: 1, sp: 4, hi: 0, part: 0, ch: 0, done: 0, sig: [], seen: {}, launched: {} };
      const vis = (save.visited || ["earth"]).filter(id => id !== "earth" && id !== "moon");
      if (vis.length) {   // an existing voyage: all of history has happened, the ship is built, carry on from the furthest place reached
        v.act = 3; v.hi = VOY_H_TOTAL; v.part = SHIP_PARTS.length;
        for (const e of VOY_HIST) { if (e.kind === "L") v.launched[e.p.key] = 1; else for (const id of e.to) if (!v.sig.includes(id)) v.sig.push(id); }
        let hi = 0; for (const id of save.visited) if (SPINE_OF[id] != null) hi = Math.max(hi, SPINE_OF[id]);
        v.ch = hi; v.seen = { intro: 1, act2: 1, shipdone: 1 };
      } else v.hi = Math.min(4, Math.max(0, (save.level || 1) - 1));
      save.voy = v;
    })();
    // 2026-12-25: stops were put in between, three, ten and ten more; a voyage under way keeps its place by the stop's name
    // from sp 4 on the stop's own name is saved with it (voy.k, written by persistSave), so stops can be put in anywhere without a new list
    if (save.voy.sp !== 4) {
      const old = save.voy.sp === 3 ? ["home", "venus", "mars", "jupiter", "mercury", "saturn", "uranus", "neptune", "pluto", "stars", "mirror", "slide", "north", "gale", "tide", "zodiac", "lure", "lava", "quad", "south", "lantern", "feed", "heat", "galaxy", "paint", "thread", "sandglass", "tug", "cradle", "bubble", "echo", "local", "deep", "jet", "dustring", "order", "ripple", "runner", "lens", "cmb"] : save.voy.sp === 2 ? ["home", "venus", "mars", "jupiter", "mercury", "saturn", "uranus", "neptune", "pluto", "stars", "mirror", "north", "gale", "zodiac", "lure", "lava", "south", "lantern", "heat", "galaxy", "thread", "sandglass", "tug", "bubble", "echo", "local", "deep", "dustring", "ripple", "cmb"] : save.voy.sp === 1 ? ["home", "venus", "mars", "jupiter", "mercury", "saturn", "uranus", "neptune", "pluto", "stars", "mirror", "north", "zodiac", "south", "galaxy", "sandglass", "local", "deep", "ripple", "cmb"] : ["home", "venus", "mars", "jupiter", "mercury", "saturn", "uranus", "neptune", "pluto", "stars", "north", "zodiac", "south", "galaxy", "local", "deep", "cmb"]; save.voy.k = old[save.voy.ch]; save.voy.sp = 4;
    }
    { const gone = { north: "slide", zodiac: "recipe", south: "beam" }[save.voy.k]; if (gone && save.voy.act === 3) { save.voy.k = gone; save.voy.done = 99; } const i = SPINE.findIndex(s => s.key === save.voy.k); if (save.voy.act === 3 && i >= 0) save.voy.ch = i; }
    voyReady = true;
    if (typeof save.voy.unk !== "number") save.voy.unk = 0;   // planets of the unknown universe left behind
    // 2026-12-23: Apollo 11 now takes five levels (two to the Moon, the landing, two home) instead of one; a voyage already past the landing moves on with it
    if (!save.voy.apv) {
      const iF = VOY_HIST.findIndex(e => e.kind === "F" && e.p.key === "apollo11"), oldAtF = VOY_HIST[iF].at - 2;
      if (save.voy.act === 1 ? save.voy.hi >= oldAtF : save.voy.hi > 0) save.voy.hi = Math.min(OLD_TOTAL, save.voy.hi + (save.voy.act === 1 && save.voy.hi === oldAtF ? 2 : 4));   // just landed: fly home with the new levels
      save.voy.apv = 1;
    }
    for (const k of ["sig"]) if (!Array.isArray(save.voy[k])) save.voy[k] = [];
    for (const k of ["seen", "launched"]) if (!save.voy[k] || typeof save.voy[k] !== "object") save.voy[k] = {};
    if (DEST_MAP[save.loc] && isCons(DEST_MAP[save.loc])) { const b = SPINE.slice(0, save.voy.ch + 1).reverse().find(s => save.visited.includes(s.dest)); save.loc = b ? b.dest : "moon"; }
    // v7 moved the first launches to earlier levels: a voyage under way goes on from the same event, so that no launch and no news is skipped (Mariner 4 left at 9 before, now at 8)
    if (!save.voy.v7) { if (save.voy.act === 1) save.voy.hi = [0, 0, 1, 1, 2, 3, 4, 5, 6, 8][save.voy.hi] ?? save.voy.hi; save.voy.v7 = 1; }
    // v7.1 made the history shorter: a voyage under way goes on from the same event. had = how many events (by the old list) it has already been shown, so that none comes twice
    if (!save.voy.v71) {
      const v = save.voy, old = VOY_HIST.filter(e => !e.p.vehicle), was = v.hi;
      if (v.act === 1 && v.hi > 17) { const had = OLD_AT.filter(a => a <= v.hi).length, nx = old[had]; v.had = had; v.hi = nx ? nx.at - 1 : VOY_H_TOTAL - 1; }
      if (v.act === 1) v.shots = Object.entries({ crab: 54, etacar: 55, m29: 59, ngc2392: 63, m4: 64, v838: 66, helix: 75 }).filter(x => x[1] <= was).map(x => x[0]);   // pictures already open stay open
      if (v.act >= 2) { if (v.hi || v.seen.intro) v.newFilm = 1; v.hi = VOY_H_TOTAL; }   // it never met the last launch of the new list: told once on the home screen
      if (v.act === 2) v.done = Math.min(v.done, partNeed() - 1);   // the first parts take fewer levels now
      for (const e of VOY_HIST) if (e.p.vehicle && e.at <= v.hi) v.launched[e.p.key] = 1;
      v.v71 = 1;
    }
    const voyHad = (e) => !!save.voy.had && !e.p.vehicle && VOY_HIST.filter(x => !x.p.vehicle).indexOf(e) < save.voy.had;
    const voyAct = () => save.voy.act;
    const voyFired = () => VOY_HIST.filter(e => e.at <= save.voy.hi).length;
    const voyBig = () => VOY_HIST.find(e => e.big && e.at > save.voy.hi && !voyHad(e));   // the next symbolic event: what the home screen and the cards count down to
    // what the next beat is called
    function voyWhat(e) {
      if (e.p.what) return e.p.what;
      if (e.p.key === "apollo11" && e.kind === "F") return L("아폴로 11호 달 착륙");
      if (e.kind === "R") return L`${e.p.name} 지구 귀환`;
      return e.kind === "L" ? L`${e.p.name} 발사` : L`${e.p.name}의 소식`;
    }
    const daysOf = (d) => jdToDays(d[0], d[1], d[2]);
    // the story clock (days since J2000): it reaches each event's date as that event happens, and moves between them level by level
    function voyClockAt(hi) {
      const k = VOY_HIST.findIndex(e => e.at > hi);
      if (k < 0) return Math.max(daysOf(VOY_HIST[VOY_HIST.length - 1].date) + 30, (Date.now() - Date.UTC(2000, 0, 1, 12)) / 86400000);
      const e = VOY_HIST[k], prev = VOY_HIST[k - 1];
      const a = prev ? daysOf(prev.date) + (prev.kind === "L" ? Math.min(30, (daysOf(e.date) - daysOf(prev.date)) * 0.3) : 0) : daysOf([1957, 9, 20]);
      const b = daysOf(e.date), c0 = prev ? prev.at : 0;
      return a + (b - a) * Math.max(0, Math.min(1, (hi - c0) / (e.at - c0)));
    }
    const voyClock = () => save.voy.act === 1 ? voyClockAt(save.voy.hi) : null;
    const voyYear = () => { const t = tripNext(); return t && t.y || new Date(Date.UTC(2000, 0, 1, 12) + voyClock() * 86400000).getUTCFullYear(); };   // the year on the home screen: that of the journey, not of the wait for the next launch
    const clockAnim = { from: 0, to: 0, t0: 0 };
    function voyClockShown(now) {
      const c = voyClock(); if (c == null) return null;
      if (Math.abs(clockAnim.to - c) > 1e-6) { clockAnim.from = clockAnim.t0 ? voyClockAnimV(now) : c; clockAnim.to = c; clockAnim.t0 = now; clockAnim.dur = 3500; clockAnim.replay = false; }
      return voyClockAnimV(now);
    }
    function voyClockAnimV(now) { const k = Math.max(0, Math.min(1, (now - clockAnim.t0) / (clockAnim.dur || 3500))); const e = 1 - Math.pow(1 - k, 3); return clockAnim.from + (clockAnim.to - clockAnim.from) * e; }

    // ---- act 3: chapters ----
    const voyCh = () => SPINE[Math.min(save.voy.ch, SPINE.length - 1)];
    // levels needed at a stop; the ship's engine module shortens it, never below half
    const voyN = (c) => c.key === "unknown" ? UNK_LV : c.n ? Math.max(Math.ceil(c.n / 2), c.n - modLv("engine")) : 0;
    const voyComplete = () => save.voy.act === 3 && save.voy.done >= voyN(voyCh());
    function voyNext() { if (save.voy.act !== 3) return null; const c = voyCh(); for (let i = c.i + 1; i < SPINE.length; i++) if (SPINE[i].dest !== c.dest) return SPINE[i]; return null; }
    // the Solar System counts as finished once its last stop (Pluto) is done, or the ship is already beyond it
    const solarDone = () => TEST_ANY || save.visited.some(id => DEST_MAP[id] && DEST_MAP[id].zi > 6 && !isCons(DEST_MAP[id])) || (save.voy.act === 3 && (voyCh().i >= SPINE_OF.alphacen || (voyCh().i === SPINE_OF.alphacen - 1 && voyComplete())));
    const voyAfter = () => SPINE[voyCh().i + 1] || null;
    // shown on the map: the Earth and the Moon, every place the ship has been, and the signals the probes sent back
    // the Trojans wait for a probe that arrives in 2027: our ship may go there once it has reached Jupiter. The new places were found from Earth
    const voySignal = (d) => save.voy.sig.includes(d.id) || (save.voy.act === 3 && (NEW_PLACES.has(d.id) || (d.id === "trojans" && save.visited.includes("jupiter"))));
    // places whose picture a space telescope has already sent back in the story (2026-12-31, the user's wish): their name and picture are
    // shown before our ship gets there. Going there still brings the names, the story and the visit itself.
    const SHOT_NEWS = { hubble: 1995, chandra: 1999, jwst: 2022 };   // the news in the history act that is about pictures (the others only measured or counted)
    let shotAt = null;   // place -> the story level after which its picture is known
    function scopeShot(d) {
      if (!shotAt) {
        shotAt = {}; const put = (id, at) => { if (shotAt[id] == null || at < shotAt[id]) shotAt[id] = at; };
        for (const e of VOY_HIST) if (e.kind === "F" && SHOT_NEWS[e.p.key] === e.date[0]) for (const id of e.to) put(id, e.at);
        const eyes = ["hubble", "spitzer", "jwst"].map(k => VOY_PROBES[k].name);
        for (const [lv, id, , by] of SENT) if (eyes.includes(by) && id !== "trappist") put(id, lv[0]);
        for (const id in SENT_SHOT) if (DEST_MAP[id]) put(id, SENT_SHOT[id]);   // Spitzer only saw the light of TRAPPIST-1 dim
      }
      const at = shotAt[d.id], v = save.voy; if (at == null || !v) return false; if (v.shots && v.shots.includes(d.id)) return true;
      return v.act === 3 || at <= (v.act === 1 ? v.hi : VOY_H_TOTAL + partsDone(v));
    }
    function voyShown(d) { return d.id === "earth" || d.id === "moon" || save.visited.includes(d.id) || voySignal(d) || scopeShot(d); }
    // where the ship may fly
    function spineOK(d) {
      if (isCons(d)) return false;   // seen from the Earth, not a place to fly to
      if (save.visited.includes(d.id)) return true;
      const v = save.voy; if (v.act !== 3) return false;
      const i = SPINE_OF[d.id];
      if (i != null) return i <= v.ch || (voyComplete() && voyNext() && voyNext().i === i);
      return voySignal(d);
    }
    function voyAddSig(id) { if (DEST_MAP[id] && !save.voy.sig.includes(id)) save.voy.sig.push(id); }
    function voyNormalize() {
      const out = [];
      while (voyComplete() && voyAfter() && save.visited.includes(voyAfter().dest)) { save.voy.ch++; save.voy.done = 0; out.push(voyCh().key); }
      return out;
    }

    // ---- called when a level is cleared: returns the story beats to show ----
    // the four stretches of the voyage; the end of each is marked with a picture of every place in it
    const stretchOf = (id) => { const z = DEST_MAP[id].zi; return z <= 6 ? "solar" : z === 7 ? "stars" : z <= 11 ? "galaxy" : "deep"; };
    const stretchPlaces = (z) => SPINE.filter(s => s.key !== "unknown" && stretchOf(s.dest) === z).map(s => s.dest);
    function voyOnClear() {
      const v = save.voy, ev = [];
      if (v.act === 1) {
        const f0 = voyFired(); v.hi++;
        const f1 = voyFired();
        for (let k = f0; k < f1; k++) {
          const e = VOY_HIST[k]; if (voyHad(e)) continue;   // shown before the history was made shorter
          if (!e.big) { if (e.kind === "L") v.launched[e.p.key] = 1; else e.to.forEach(voyAddSig); ev.push({ kind: "news", e }); continue; }
          if (e.kind === "L") { v.launched[e.p.key] = 1; ev.push({ kind: "launch", e }); }
          else if (e.kind === "R") { ev.push({ kind: "apollo", stage: "splash", e }); ev.push({ kind: "photo", e }); }
          else {
            if (e.p.key === "apollo11") ev.push({ kind: "apollo", stage: "landing", e });
            e.to.forEach(voyAddSig);
            if (e.to.includes("moon")) { if (!save.visited.includes("moon")) save.visited.push("moon"); save.loc = "moon"; }
            ev.push({ kind: "photo", e });
          }
        }
        // the levels in between: Apollo 11 a step further along its way
        const ap = apolloLeg(v.hi); if (ap) ev.push(ap);
        if (f1 >= VOY_HIST.length) { v.act = 2; v.part = 0; v.done = 0; ev.push({ kind: "act2" }); }
      } else if (v.act === 2) {
        v.done++;
        if (v.done >= partNeed()) {
          v.done = 0; v.part++;
          ev.push({ kind: "part", name: SHIP_PARTS[v.part - 1], k: v.part });
          if (v.part >= SHIP_PARTS.length) { v.act = 3; v.ch = 0; v.done = 0; ev.push({ kind: "shipdone" }); }
        }
      } else {
        const was = voyComplete(), at = voyCh(); v.done++;
        if (at.key === "unknown" && v.unkIn) { if (v.done >= UNK_LV) { v.done = 0; v.unk++; ev.push({ kind: "planet", n: v.unk + 1 }); } return ev; }
        // a black hole on the way, half way through some long stops
        const bk = { stars: "gaiabh1", heat: "a0620" }[at.key];
        if (bk && !v.seen["bh_" + bk] && v.done >= Math.ceil(voyN(at) / 2)) ev.push({ kind: "bh", key: bk });
        if (!was && voyComplete()) {
          const steps = voyNormalize();
          const nx = voyNext() || voyCh(), z0 = stretchOf(at.dest), z1 = stretchOf(nx.dest);
          if (z0 !== z1 && z0 !== "deep" && !v.seen["z_" + z0]) { photoCut("zs_" + z0); ev.push({ kind: "zone", z: z0 }); }
          for (const k of steps) ev.push({ kind: "enter", key: k });
          if (!steps.length && voyNext()) ev.push({ kind: voyNext().key === "unknown" ? "ending" : "open", ch: voyNext() });
        }
      }
      return ev;
    }
    // ---- called when the ship arrives somewhere (act 3) ----
    function voyOnArrive(d) {
      const v = save.voy; let entered = null; const added = [];
      if (v.act !== 3) return { entered, added };
      const a = voyAfter();
      if (a && a.dest === d.id && voyComplete()) { v.ch = a.i; v.done = 0; entered = a; }
      if (d.id === "unknown") v.unkIn = 1;
      else if (SPINE_OF[d.id] != null && SPINE_OF[d.id] > v.ch) { v.ch = SPINE_OF[d.id]; v.done = 0; entered = SPINE[SPINE_OF[d.id]]; }   // test build / old saves
      return { entered, added };
    }
    // ---- history missions: the level whose clear makes a real event happen plays like that mission ----
    let histTry = null;   // test build: play one of them right now
    const HIST_MISSIONS = {
      sputnik1: { kind: "L", year: L("1957년 10월 4일"), title: L("스푸트니크 1호"), body: "earth",
        text: L("사람이 만든 첫 인공위성이 96분마다 지구를 한 바퀴 돌며 '삐-삐' 전파를 보냈어요. 세계 곳곳의 사람들이 라디오로 이 소리를 들었어요."),
        tip: L("판 위를 도는 위성 칸의 천체를 터뜨려 신호를 잡으세요. 위성은 한 번 움직일 때마다 궤도를 따라 한 칸씩 가요."),
        done: L("스푸트니크의 신호를 다 잡았어요!") },
      vostok1: { kind: "L", year: L("1961년 4월 12일"), title: L("보스토크 1호"), body: "earth",
        text: L("유리 가가린이 사람으로는 처음 우주에 나가 지구를 한 바퀴 돌았어요. 108분 비행 뒤 공 모양의 귀환 캡슐이 내려왔고, 가가린은 낙하산을 타고 따로 내렸어요."),
        tip: L("공 모양 귀환 캡슐을 맨 아래 칸까지 내려보내세요. 캡슐 아래 칸의 천체를 터뜨리면 한 칸씩 내려와요."),
        done: L("가가린의 캡슐이 무사히 돌아왔어요!") },
      apollo11: { kind: "F", year: L("1969년 7월 20일"), title: L("아폴로 11호 · 이글 착륙"), art: "moon",
        text: L("닐 암스트롱은 큰 바위가 흩어진 곳을 피해 직접 조종하며 내려앉았어요. 연료 경고등이 켜질 만큼 아슬아슬한 착륙이었어요."),
        tip: L("착륙 지점 칸의 천체를 터뜨려 자리를 고르고, 이글을 맨 아래까지 내려보내세요."),
        done: L("이글이 고요의 바다에 내려앉았어요!") }
    };
    function histMissionNow() {
      if (histTry) return histTry;
      const v = save.voy; if (!v || v.act !== 1) return null;
      if (v.hi < 5) return { 1: "sputnik1", 3: "vostok1" }[v.hi] || null;   // v7: played while the craft is really up there
      const e = voyBig(); if (!e) return null;
      if (v.hi - e.from !== e.cost - 1) return null;   // only the level that makes it happen
      const m = HIST_MISSIONS[e.p.key];
      return m && m.kind === e.kind ? e.p.key : null;
    }
    // the orbit for Sputnik: board cells on an ellipse, in order around the middle
    function histOrbit(c) {
      const G = GRID, m = (G - 1) / 2, out = [];
      for (let r = 0; r < G; r++) for (let q = 0; q < G; q++) {
        if (!c.mask[r][q]) continue;
        const e = ((r - m) / (G * 0.33)) ** 2 + ((q - m) / (G * 0.41)) ** 2;
        if (e > 0.6 && e < 1.25) out.push([r, q, Math.atan2(r - m, q - m)]);
      }
      return out.sort((a, b) => a[2] - b[2]).map(([r, q]) => [r, q]);
    }
    function histApply(c, level) {
      if (level !== save.level || c.isBoss || c.boss || c.intro) return;
      let key = null; try { key = histMissionNow(); } catch (_) { return; }
      if (!key) return;
      const keep = c.goals.find(g => g.type === "energy" || g.type === "gem");
      if (keep) keep.target = Math.max(6, Math.round(keep.target * 0.6));
      if (key === "sputnik1") {
        const orbit = histOrbit(c); if (orbit.length < 10) return;
        const h = orbit.length >> 1;
        c.mission = { kind: "beep", orbit, at: [0, h], cells: [[...orbit[0], 1], [...orbit[h], 1]] };
        c.goals = [keep, { type: "mission", kind: "beep", target: 4 }].filter(Boolean);
        c.probes = 0; c.moves = Math.max(c.moves, 22);
      } else if (key === "vostok1") {
        c.mission = null; c.probes = 1; c.probeLook = "vostok";
        c.goals = [keep, { type: "probe", target: 1, label: L("귀환 캡슐"), look: "vostok" }].filter(Boolean);
        c.ice.length = Math.floor(c.ice.length / 2); c.moves = Math.max(c.moves, 20);
      } else if (key === "apollo11") {
        const cells = missionCells("landing", c, mulberry32(level * 31 + 7)); if (cells.length < 5) return;
        c.mission = { kind: "landing", cells: cells.map(([r, q]) => [r, q, 1]) };
        c.probes = 1; c.ice = [];
        c.goals = [{ type: "probe", target: 1, label: L("이글 착륙") }, { type: "mission", kind: "landing", target: cells.length }];
      }
      c.hist = key;
    }
    function histIntro() {
      const key = cfg && cfg.hist, m = key && HIST_MISSIONS[key]; if (!m) return;
      const seen = save.voy.seen["h_" + key];
      if ((seen && !histTry) || storyOff()) return;
      save.voy.seen["h_" + key] = 1; persistSave();
      setTimeout(() => showStory({ year: m.year, title: m.title, text: m.text, extra: m.tip, art: m.art, body: m.body ? DEST_MAP[m.body] : null, btn: L("임무 시작") }), 1400);
    }
    // ---- what the lobby, the level screen and the result card say ----
    function voyGoal() {
      const v = save.voy;
      if (v.act === 1) {
        const e = voyBig(), from = Math.min(e.from, v.hi), got = v.hi - from, cost = e.at - from;
        const yr = voyYear();
        const what = voyWhat(e);
        const tn = tripNext(); if (tn) return { label: L`${yr}년 · 우주 탐사의 역사`, text: `${tn.name} · ${tn.title}`, sub: `${tn.name} · ${tn.title}`, short: tn.title, line: L`다음 여정: ${tn.name} · ${tn.title}` };
        return { label: L`${yr}년 · 우주 탐사의 역사`, text: L`다음: ${what} · ${got}/${cost}판`, sub: L`${what}까지 ${got}/${cost}판`, short: `${what} ${got}/${cost}`, line: L`${yr}년 · ${what}까지 ${got}/${cost}판` };
      }
      if (v.act === 2) {
        const nm = SHIP_PARTS[v.part] || "";
        return { label: L`우리 우주선 개발 · 부품 ${v.part}/${SHIP_PARTS.length}`, text: L`${nm} ${v.done}/${partNeed()}판`, short: `${nm} ${v.done}/${partNeed()}`, sub: L`${nm} 만드는 중 ${v.done}/${partNeed()}판`, line: L`우리 우주선 · ${nm} ${v.done}/${partNeed()}판` };
      }
      const c = voyCh(), cn = voyN(c), d = DEST_MAP[c.dest], nx = voyNext();
      if (c.key === "unknown") return { label: L`미지의 우주 · ${unkNo()}번째 행성`, text: L`${d.name} ${v.done}/${cn}판`, short: `${d.name} ${v.done}/${cn}`, sub: L`${unkNo()}번째 행성 ${v.done}/${cn}판`, line: L`미지의 우주 ${unkNo()}번째 행성 · ${v.done}/${cn}판` };
      const name = L`${d.name} 탐사`;
      if (!voyComplete()) return { label: name, text: L`${Math.min(v.done, cn)}/${cn}판`, short: `${d.name} ${Math.min(v.done, cn)}/${cn}`, sub: L`${name} ${Math.min(v.done, cn)}/${cn}판`, line: L`${name} ${Math.min(v.done, cn)}/${cn}판` };
      if (!nx) return { label: L("대항해"), text: L("모든 목적지를 지났어요"), line: "" , done: 1 };
      const nd = DEST_MAP[nx.dest];
      return { label: L("다음 목적지"), text: nd.name, nextDest: nd, line: c.n ? L`${name} 완료 · 다음 목적지 ${nd.name}` : L`다음 목적지 ${nd.name}` };
    }
    function voyBlockMsg(dest) {
      if (isCons(dest)) return L("별자리는 지구에서 본 모습이라 갈 수 없어요. 밤하늘에서 찾아보세요.");
      if (save.voy.act !== 3) return L("우리 우주선이 아직 없어요. 메인 퍼즐을 풀어 탐사의 역사를 이어가세요.");
      if (spineOK(dest)) return dest.zi > save.ship.engine ? L`엔진 ${engNo(dest.zi)}단계가 있어야 갈 수 있어요. 정비소에서 강화하세요.` : L("항속 거리를 늘려야 갈 수 있어요. 정비소에서 강화하세요.");
      return voySignal(dest) ? L("앞선 목적지의 탐사를 먼저 마쳐야 갈 수 있어요.") : L("아직 신호가 잡히지 않은 곳이에요. 메인 퍼즐을 풀어 항해를 이어가세요.");
    }
    const voyDate = (d) => L`${d[0]}년 ${d[1]}월 ${d[2]}일`;

    // ---- story cards ----
    let storyArtRaf = 0; const zoneSprite = {};
    // a small picture of one place. Only tools/make_zonepics.py calls this: the finished pictures are kept in data/tex/zs_*.js, so the scene itself has nothing to work out
    function zonePic(id) {
      const had = zoneSprite[id]; if (had && had.done) return had;
      const im = document.createElement("canvas"), g = im.getContext("2d"), d = DEST_MAP[id]; im.width = im.height = 128; g.translate(64, 64);
      const cut = PHOTO_CUT.has(id) && photoCut("mk_" + id); im.done = true;
      if (cut) { g.imageSmoothingQuality = "high"; g.drawImage(cut, -64, -64, 128, 128); }
      else if (!FarScene.paint(g, id, 50)) {
        const o = d.render !== "star" && !PHOTO_CUT.has(id) && !FarScene.has(id) && worldDisc(d, 128);
        if (o) g.drawImage(o, -54, -54, 108, 108);
        else { drawCelestial(g, 0, 0, 34, d, 0); im.done = d.render === "star"; }
      }
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "destination-in"; const m = g.createRadialGradient(64, 64, 50, 64, 64, 64); m.addColorStop(0, "#000"); m.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = m; g.fillRect(0, 0, 128, 128);   // no square edge round a glow
      return zoneSprite[id] = im;
    }
    function zoneBake(z) { const L0 = stretchPlaces(z), c = document.createElement("canvas"), g = c.getContext("2d"); c.width = 1024; c.height = Math.ceil(L0.length / 8) * 128; const wait = L0.filter((id, i) => { const p = zonePic(id); g.drawImage(p, i % 8 * 128, (i >> 3) * 128); return !p.done; }); return { ids: L0, wait, url: c.toDataURL("image/png") }; }
    const storyOff = () => /debug/.test(location.search) && !/story/.test(location.search);
    function showStory(o) {
      return new Promise((res) => {
        const ov = $("story-overlay");
        if (!ov || storyOff()) { res(); return; }
        ov.querySelector(".st-year").textContent = o.year || "";
        ov.querySelector(".st-title").textContent = o.title || "";
        ov.querySelector(".st-text").textContent = o.text || "";
        const ex = ov.querySelector(".st-extra"); ex.textContent = o.extra || ""; ex.hidden = !o.extra;
        const ol = ov.querySelector(".st-list"); ol.replaceChildren(); ol.hidden = !o.list;
        if (o.list) o.list.forEach(([y, t], i) => { const li = document.createElement("li"); li.style.animationDelay = (0.25 + i * 0.32) + "s"; li.innerHTML = "<b></b><span></span>"; li.querySelector("b").textContent = y; li.querySelector("span").textContent = t; ol.appendChild(li); });
        const cv = ov.querySelector(".st-art"); cv.hidden = !o.art && !o.body;
        const btn = ov.querySelector(".st-btn"); btn.textContent = o.btn || L("계속");
        let t0 = performance.now(), alive = true;
        btn.onclick = null;
        const n = cardOpen(ov, () => { alive = false; res(); });
        cancelAnimationFrame(storyArtRaf);
        const paint = (now) => {
          if (!alive) return;
          if (o.body) paintWorld(cv, o.body, 0, o.body.id === "saturn" ? 0.6 : 0.82);
          else if (o.art) drawStoryArt(cv, o.art, (now - t0) / 1000, o.key);
          if (o.art && ov.classList.contains("go")) storyArtRaf = requestAnimationFrame(paint);
        };
        // the letters and the picture are finished behind the black first; only then does the card come up
        cardWait(storyReady(ov, cv, o).catch(e => console.error(e)), 800).then(async () => {
          if (!alive || ov._n !== n) return;
          try { t0 = performance.now(); paint(t0); } catch (e) { console.error(e); }   // without its picture the card still comes, with its words and its button
          await twoFrames();
          if (!alive || ov._n !== n) return;
          setTimeout(() => { if (alive) btn.onclick = () => { sfx.click(); done(); }; }, 200);   // not before it can be seen
          t0 = performance.now(); ov.classList.add("go"); sfx.warp(); haptic(40, 2);
          if (o.art) storyArtRaf = requestAnimationFrame(paint);
        });
        const done = () => { alive = false; cancelAnimationFrame(storyArtRaf); btn.onclick = null; cardClose(ov, res); };
      });
    }
    // everything a story card shows: its letters, the maps of its globe and the pictures laid over it
    async function storyReady(ov, cv, o) {
      const till = performance.now() + 700, until = (ok) => new Promise(r => { const go = () => ok() || performance.now() > till ? r() : setTimeout(go, 30); go(); });
      const globe = (d, px) => until(() => PC["p_" + d.id] || !(Space3D.textured && Space3D.textured(d.id) && !Space3D.texImage(d.id) || cutWait(d.id))).then(() => new Promise(r => warmDisc(d, px, 0, r)));
      const jobs = [new Promise(r => setTimeout(r, 140)), cardFonts([...ov.querySelectorAll(".st-year,.st-title,.st-text,.st-extra,.st-list,.st-btn")])];
      if (o.body) { const b = cv.getBoundingClientRect(); jobs.push(globe(o.body, Math.round(Math.min(b.width, b.height) * 0.94 * (o.body.id === "saturn" ? 0.6 : 0.82) * Math.min(3, window.devicePixelRatio || 1)))); }
      else if (o.art === "zone") jobs.push(until(() => photoCut("zs_" + o.key)));
      else if (o.art === "moon") jobs.push(globe(DEST_MAP.moon, 600), until(() => craftImg("apollolm")));
      else if (o.art === "being") jobs.push(until(() => !cutWait(BEINGS[o.key].home)));
      else if (o.art && o.art !== "signal") { jobs.push(globe(DEST_MAP.earth, 600)); if (o.art === "craft") jobs.push(until(() => craftImg(o.key || "sputnik1"))); }
      return Promise.all(jobs);
    }
    // pictures of the story cards, put together from the game's own globes and spacecraft (nothing here is a photograph)
    const storyImg = {}; const craftImg = (k) => { let im = storyImg[k]; if (!im) { im = storyImg[k] = new Image(); im.src = `data/craft/t_${k}.webp`; } return im.complete && im.naturalWidth ? im : null; };
    function drawStoryArt(cv, kind, t, key) {
      const s = sizeCanvas(cv); if (!s) return;
      const { ctx, w, h } = s; ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < 70; i++) { const x = (i * 97.3) % w, y = (i * 53.7) % h; ctx.fillStyle = `rgba(226,234,255,${0.35 + 0.5 * ((i * 7) % 10) / 10})`; ctx.fillRect(x, y, 1.3, 1.3); }
      const globe = (id, x, y, r) => { ctx.save(); ctx.translate(x, y); if (!pic(ctx, "p_" + id, r, 1.02)) { const d = worldDisc(DEST_MAP[id], 600); if (d) ctx.drawImage(d, -r, -r, r * 2, r * 2); else drawCelestial(ctx, 0, 0, r * 0.94, DEST_MAP[id], 0); } ctx.restore(); };
      const fade = () => { const g = ctx.createLinearGradient(0, h * 0.68, 0, h); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "#000"); ctx.fillStyle = g; ctx.fillRect(0, h * 0.68, w, h * 0.32 + 1); };
      const ship = (k, x, y, q, a) => { const im = craftImg(k); if (!im) return; const z = q / Math.max(im.naturalWidth, im.naturalHeight); ctx.save(); ctx.translate(x, y); ctx.rotate(a || 0); ctx.imageSmoothingQuality = "high"; ctx.drawImage(im, -im.naturalWidth * z / 2, -im.naturalHeight * z / 2, im.naturalWidth * z, im.naturalHeight * z); ctx.restore(); };
      const big = Math.max(w * 0.95, h * 0.9);
      if (kind === "moon") {   // the lander comes down over the Moon
        globe("moon", w / 2, h * 0.52 + big, big); fade();
        const k = Math.min(1, t / 3), y = h * (0.12 + 0.3 * (1 - Math.pow(1 - k, 2))), q = Math.min(120, h * 0.34);
        if (k < 1) { const f = ctx.createLinearGradient(0, y + q * 0.3, 0, y + q * 0.62); f.addColorStop(0, "#FFF3C8"); f.addColorStop(0.4, "rgba(255,170,80,0.8)"); f.addColorStop(1, "rgba(255,120,60,0)"); ctx.fillStyle = f; ctx.beginPath(); ctx.moveTo(w / 2 - 7, y + q * 0.3); ctx.lineTo(w / 2 + 7, y + q * 0.3); ctx.lineTo(w / 2, y + q * (0.55 + Math.random() * 0.08)); ctx.fill(); }
        ship("apollolm", w / 2, y, q); return;
      }
      if (kind === "signal") { paintSignal(cv, SIGNAL_N); return; }
      if (kind === "zone") {   // every place of the stretch comes out one by one along a spiral, joined by the way we flew
        const sheet = photoCut("zs_" + key), ids = (window.__zoneIds || {})[key]; if (!sheet || !ids) return; const L0 = ids, n = L0.length, R = Math.min(w, h) * 0.44, q = R / Math.sqrt(n + 1.5), at = (i) => { const a = i * 2.39996 + t * 0.05, r = q * Math.sqrt(i + 0.6) * 1.02; return [w / 2 + Math.cos(a) * r * Math.min(1.25, w * 0.45 / R), h / 2 + Math.sin(a) * r]; };
        const on = Math.min(n, Math.floor((t - 0.4) / Math.min(0.09, 4.2 / n)) + 1);
        for (let i = 0; i < on; i++) { const id = L0[i], [x, y] = at(i), born = Math.min(1, Math.max(0, (t - 0.4 - i * Math.min(0.09, 4.2 / n)) / 0.35)), z = q * 0.95 * (0.6 + 0.4 * born) * (1 + 0.35 * Math.sin(born * Math.PI)); const k = ids.indexOf(id); if (k < 0) continue;
          ctx.globalAlpha = born; ctx.drawImage(sheet, k % 8 * 128, (k >> 3) * 128, 128, 128, x - z, y - z, z * 2, z * 2); } ctx.globalAlpha = 1; return;
      }
      if (kind === "being") { ctx.save(); ctx.globalAlpha = 0.5; ctx.translate(w / 2, h * 0.46); FarScene.paint(ctx, BEINGS[key].home, Math.min(w, h) * 0.46); ctx.restore(); fade(); ctx.save(); ctx.translate(w / 2, h * (0.46 + 0.015 * Math.sin(t * 1.4))); drawBeing(ctx, key, Math.min(w * 0.6, h * 0.62), t * 1000, { side: 1, awake: 1 }); ctx.restore(); return; }
      globe("earth", w / 2, h * 0.5 + big, big); fade();
      if (kind === "craft") { ship(key || "sputnik1", w * (0.42 + 0.02 * Math.sin(t * 0.5)), h * (0.32 + 0.012 * Math.sin(t * 0.9)), Math.min(w * 0.5, h * 0.5), -0.12 + 0.03 * Math.sin(t * 0.4)); return; }
      if (kind === "parts") {   // one light on the orbit for every part of our ship: the ship itself is not shown before it is built
        const n = SHIP_PARTS.length, on = Math.max(0, save.voy.part);
        ctx.strokeStyle = "#86B6FF"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(w / 2, h * 0.5 + big, big * 1.13, -Math.PI * 0.86, -Math.PI * 0.14); ctx.stroke();
        for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i - (n - 1) / 2) * (0.74 / n) * (w / big), x = w / 2 + Math.cos(a) * big * 1.13, y = h * 0.5 + big + Math.sin(a) * big * 1.13, r = i < n ? 8 : 0; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = i < on ? "#FFCB57" : "#000"; ctx.fill(); ctx.strokeStyle = i < on ? "#FFCB57" : "#86B6FF"; ctx.lineWidth = 2; ctx.stroke(); }
        return;
      }
      ctx.save(); ctx.translate(w / 2, h * (0.3 + 0.01 * Math.sin(t))); try { drawPlayerShip(ctx, 0, 0, -0.5, Math.min(3.4, h / 105), getSkin(), t * 1000, 0.3); } catch (_) {} ctx.restore();
    }
    // where Apollo 11 is after this many levels of history: the two levels out to the Moon and the one level back
    function apolloLeg(hi) {
      const iL = VOY_HIST.findIndex(e => e.kind === "L" && e.p.key === "apollo11"), L0 = VOY_HIST[iL].at, F0 = VOY_HIST[iL + 1].at;
      if (hi === L0 + 1) return { kind: "apollo", stage: "coast", out: true, k0: 0, k1: 0.5, left: F0 - hi, date: [1969, 7, 17] };
      if (hi === L0 + 2) return { kind: "apollo", stage: "coast", out: true, k0: 0.5, k1: 1, left: F0 - hi, date: [1969, 7, 19] };
      if (hi === F0 + 1) return { kind: "apollo", stage: "ascent", left: 1, date: [1969, 7, 21] };
      return null;
    }
    async function voyPlay(events) {   // the veil stays up from the first card or film to the last; after a level the result takes it down (openModal)
      const own = !cardFlow; let ok = false; cardFlow = true;
      if (save.launchFilm !== "off" && events.some(x => ["apollo", "bh", "shipdone"].includes(x.kind)) && !storyOff()) cardVeil(true);   // behind a film too; the cards bring it up themselves
      try { await voyPlayAll(events); ok = true; } finally { if (own || !ok) cardVeil(false); }
    }
    async function voyPlayAll(events) {
      for (const x of events) {
        if (x.kind === "apollo") { await playApollo(x); continue; }
        if (x.kind === "planet") { await showStory({ year: L`미지의 우주 · ${x.n}번째 행성`, title: unkName(x.n), body: DEST_MAP.unknown, text: x.n % 10 === 0 ? L("여기까지 온 사람은 아주 드물어요. 외계인들도 이제 우리를 알아보기 시작했어요.") : L("아무도 와 본 적 없는 행성이에요. 이곳의 규칙과 외계인을 살펴보세요."), extra: L("미지의 우주는 이 게임이 지어낸 곳이에요."), btn: L("퍼즐 풀러 가기") }); updateLobby(); continue; }
        if (x.kind === "zone") {
          if (save.voy.seen["z_" + x.z]) continue; save.voy.seen["z_" + x.z] = 1; persistSave(); const n = stretchPlaces(x.z).length;
          const T = { solar: [L("태양계 완주"), L("태양계를 모두 돌았어요"), L`달에서 시작해 핼리 혜성까지, ${n}곳을 모두 지나왔어요. 이제 태양을 떠나 다른 별로 가요.`], stars: [L("이웃 별 완주"), L("이웃 별들을 모두 돌았어요"), L`가까운 별과 외계 행성 ${n}곳을 모두 지나왔어요. 이제 우리은하의 성운과 별무리로 가요.`], galaxy: [L("우리은하 완주"), L("우리은하를 가로질렀어요"), L`성운과 별무리 같은 ${n}곳을 지나 은하 한가운데까지 왔어요. 이제 은하 바깥으로 나가요.`] }[x.z];
          await showStory({ year: T[0], title: T[1], text: T[2], art: "zone", key: x.z }); continue;
        }
        if (x.kind === "ending") {
          if (save.voy.seen.ending) continue; save.voy.seen.ending = 1; save.signal = SIGNAL_N; persistSave();
          await showStory({ year: L("대항해의 끝"), title: L("알려진 우주를 모두 지났어요"), body: DEST_MAP.cmb, text: L`달에서 시작해 ${SPINE.length - 1}곳을 지나왔어요. 우주에서 가장 오래된 빛 앞에 서 있어요. 사람이 볼 수 있는 우주는 여기까지예요.`, list: [["1957", L("스푸트니크 1호가 첫 신호를 보냈어요")], ["2027", L("우리 우주선이 완성됐어요")], [L("지금"), L("알려진 우주의 끝에 닿았어요")]] });
          await showStory({ year: L("정체불명의 신호"), title: L("마지막 조각이 맞춰졌어요"), art: "signal", text: L("신호는 그림이 아니라 지도였어요. 세 번째 점, 지구에서 출발해 이곳을 지나 바깥으로 이어지는 길이 그려져 있어요. 누군가 우리를 부르고 있어요."), extra: L("여기부터는 이 게임이 지어낸 이야기예요."), btn: L("미지의 우주로") });
          toast(DEST_MAP.unknown.zi > save.ship.engine ? L`미지의 우주에 가려면 엔진 ${engNo(13)}단계가 필요해요` : L("지도에서 미지의 우주로 떠날 수 있어요")); continue;
        }
        if (x.kind === "bh") { await playBlackHole(x.key); continue; }
        if (x.kind === "photo") {
          const e = x.e, shoot = typeof photoLine === "function" && photoLine(e) || "", d = DEST_MAP[e.to[0]], more = e.to.length - 1;
          if (e.kind === "R") { await showStory({ year: voyDate(e.date), title: voyWhat(e), art: "craft", key: probeModelKey(e.p), text: e.note }); continue; }
          const nm = d ? d.name : "";
          if (e.to.includes("moon")) { await showStory({ year: voyDate(e.date), title: L("달 착륙"), art: "moon", text: e.note, extra: L("이제 달에서 퍼즐을 풀며 탐사를 이어가요.") }); continue; }
          const title = e.p.scope ? (more ? L`${e.p.name}이(가) ${nm} 외 ${more}곳을 관측했어요` : L`${e.p.name}이(가) ${nm}을(를) 관측했어요`) : (more ? L`${nm} 외 ${more}곳의 첫 모습이 도착했어요` : L`${nm}의 첫 모습이 도착했어요`);
          await showStory({ year: `${voyDate(e.date)} · ${e.p.name}`, title: e.p.key === "mariner2" ? L("금성 곁을 처음 지나간 탐사선") : title, body: d, text: e.note,
            extra: (d && scopeShot(d) ? L("망원경이 찍은 모습은 지도와 도감에서 바로 볼 수 있어요. 우리 우주선으로 가면 그곳의 이름과 이야기를 찾아요.") : L("지도에 이름과 흐린 모습이 나타나요. 우리 우주선으로 도착하면 선명해져요.")) + (shoot ? " " + shoot : "") });
        } else if (x.kind === "act2") {
          await showStory({ year: L("2027년"), title: L("이제 우리 우주선을 만들 차례예요"), art: "parts", text: L`탐사선들이 보낸 사진으로 갈 곳이 생겼어요. 메인 퍼즐로 부품 ${SHIP_PARTS.length}가지를 모아 사람이 탈 우주선을 만들어요.`, extra: L("탐사선들은 이제 각자의 궤도를 따라 계속 날아가요.") });
        } else if (x.kind === "part") {
          toast(L`${x.name} 완성 · 부품 ${x.k}/${SHIP_PARTS.length}`);
        } else if (x.kind === "shipdone") {
          save.voy.seen.shipdone = 1; persistSave();
          await playLaunch({ name: L("우리 우주선"), date: L("2027년"), ours: 1 });
          await showStory({ year: L("우리 우주선"), title: L("우주선이 완성됐어요"), art: "ship", text: L("이제 탐사선이 먼저 다녀간 곳을 우리 우주선으로 직접 찾아가요. 첫 목적지는 금성이에요."), btn: L("출발 준비") });
        } else if (x.kind === "enter") await voyStoryFor(x.key);
        else if (x.kind === "open") {
          const d = DEST_MAP[x.ch.dest];
          toast(d.zi > save.ship.engine ? L`${d.name}에 가려면 엔진 ${engNo(d.zi)}단계가 필요해요` : L`${d.name}(으)로 떠날 수 있어요`);
        }
      }
    }
    // launches are shown after the result card: the film, then the map with the probe leaving
    async function voyLaunches(events) {
      const ls = events.filter(x => x.kind === "launch");
      // every launch plays in full at its own pace; holding a finger on the screen runs it faster (the user's decision: nothing
      // speeds up by itself). The cut with the time-lapse only plays when "always short" is chosen in the settings.
      const mode = save.launchFilm || "auto";
      if (mode !== "off") {
        for (let i = 0; i < ls.length; i++) {
          const x = ls[i], short = mode === "short";
          await playLaunch({ name: x.e.p.name, date: voyDate(x.e.date), p: x.e.p, short, play: 1 });
          if (x.e.p.key === "apollo11") await playApollo({ stage: "dock", date: [1969, 7, 16] });
        }
      }
      const last = ls.length ? ls[ls.length - 1].e.p : null;
      if (last && !last.earth) { openMap("solar"); setTimeout(() => voyFocusProbe(last), 120); }
      else if (last) { openLobby(); toast(last.up || L`${last.name}이(가) 지구 궤도에 올랐어요`); }
      if (ls.some(x => x.e.p.key === "hubble") && !storyOff()) setTimeout(() => photoPlan(null, true), 900);   // the telescope is up: what shall it look at first?
      return !!last;
    }
    // ---- what else happened with this level: one line each on the result, and the scene for those who want to see it ----
    const voyNewsText = (e) => { const d = DEST_MAP[e.to[0]], more = e.to.length - 1;
      return e.p.what ? e.p.what : e.kind === "L" ? L`${e.p.name} · 발사했습니다` : !d ? e.p.name : more ? L`${e.p.name} · ${d.name} 외 ${more}곳 소식` : L`${e.p.name} · ${d.name} 소식`; };
    // a voyage that was past the history when Starship's double catch came in: the film is offered once
    async function newFilmMaybe() {
      const v = save.voy, p = VOY_PROBES.starship16; if (!v.newFilm || storyOff() || !$("lobby-screen").classList.contains("active") || document.querySelector(".modal.show, .story-ov.show, .launch-ov.show, .travel.show")) return;
      delete v.newFilm; persistSave();
      await showStory({ year: L("새 장면"), title: L("스타십이 둘 다 돌아왔어요"), text: L("2026년 12월, 1단에 이어 궤도를 돈 우주선까지 발사 타워가 붙잡았어요. 이야기의 마지막 발사로 새로 들어왔어요."), btn: L("영상 보기") });
      await playLaunch({ name: p.name, date: voyDate(p.launch), p });
    }
    async function voyNewsOpen(e) {
      if (e.kind === "L") await playLaunch({ name: e.p.name, date: voyDate(e.date), p: e.p }); else await voyPlay([{ kind: "photo", e }]);
    }
    function voyNews(events, box) {
      const ls = events.filter(x => x.kind === "news"); if (!ls.length) return;
      const el = document.createElement("div"), a = ls[0].e.date[0], b = ls[ls.length - 1].e.date[0]; el.className = "rc-news"; el.innerHTML = "<small></small>";
      el.firstChild.textContent = a === b ? L`${a}년` : L`${a}~${b}년`;
      for (const { e } of ls) { const r = document.createElement("button"); r.type = "button"; r.innerHTML = "<b></b><span></span>"; r.firstChild.textContent = voyNewsText(e); r.lastChild.textContent = e.kind === "L" ? L("장면 보기") : L("소식 보기");
        r.addEventListener("click", async () => { if (el.dataset.on) return; el.dataset.on = 1; sfx.click(); try { await voyNewsOpen(e); } finally { delete el.dataset.on; } }); el.appendChild(r); }
      const shoot = ls.map(x => x.e.kind === "F" && typeof photoLine === "function" && photoLine(x.e)).find(Boolean); if (shoot) { const p = document.createElement("p"); p.textContent = shoot; el.appendChild(p); }   // its photo mission is open now
      box.appendChild(el);
    }
    async function voyStoryFor(key) {
      const v = save.voy;
      if (v.seen[key]) return; v.seen[key] = 1; persistSave();
      if (key === "intro") {
        await showStory({ year: "1957", title: L("우주 탐사의 역사를 따라가요"), art: "craft", key: "sputnik1", text: L("인류가 쏘아 올린 탐사선들을 실제 날짜 순서대로 하나씩 발사해요. 퍼즐을 풀 때마다 시간이 흐르고, 탐사선이 실제 궤도를 따라 날아가 처음 보는 천체의 모습을 보내와요."), extra: L("첫 발사는 1957년 10월 4일, 스푸트니크 1호예요.") });
        return;
      }
      const s = SPINE.find(x => x.key === key); if (!s) return;
      if (key === "unknown") { await showStory({ year: L`미지의 우주 · ${1}번째 행성`, title: unkName(1), body: DEST_MAP.unknown, text: L("신호를 따라온 곳은 지도에 없는 우주예요. 외계인들이 모여 살아요. 낯선 손님이 반가운지, 퍼즐에 끼어들어 자꾸 장난을 쳐요."), extra: L("외계인은 바로 옆에서 천체를 터뜨리면 물러나요. 행성마다 열 판을 풀면 다음 행성으로 가요. 끝은 없어요.") }); return; }
      if (s.future && !v.seen.future) {
        v.seen.future = 1; persistSave();
        await showStory({ year: L("2027년 이후"), title: L("여기부터는 아직 아무도 가 보지 못했어요"), art: "ship", text: L("명왕성 너머 별까지 사람이 간 적은 없어요. 이제부터는 상상 속의 미래 기술로 떠나는 항해예요.") });
      }
    }
    function voyBoot() {
      if (!save.voy.seen.intro) voyStoryFor("intro").then(() => updateLobby());
    }

    // ---- the cinematic launch (one rocket for every launch) ----
    // ---- probes on the solar-system map ----
    const VOY_PATH = {};
    function voyPathOf(p) {
      if (VOY_PATH[p.key]) return VOY_PATH[p.key];
      const pts = [["earth", daysOf(p.launch)], ...(p.legs || []).map(([b, d]) => [b, daysOf(d)])];
      const out = pts.map(([b, t]) => { const E = elemOf(b); const q = E ? eclPos(E, t - JREF) : [1, 0, 0]; return { b, t, q, r: Math.hypot(q[0], q[1]), a: Math.atan2(q[1], q[0]), z: q[2] || 0 }; });
      return (VOY_PATH[p.key] = out);
    }
    // heliocentric position of a probe without path data: smooth transfers between the bodies it met, riding along while it stays with one
    function voyProbeEcl(p, days) {
      if (days < daysOf(p.launch) || (p.end && days > daysOf(p.end))) return null;
      const P = voyPathOf(p);
      for (let i = 1; i < P.length; i++) {
        const A = P[i - 1], B = P[i];
        if (days > B.t && i < P.length - 1) continue;
        if (A.b === B.b && A.b !== "earth") { const E = elemOf(A.b); return E ? eclPos(E, days - JREF) : null; }
        let dA = B.a - A.a; while (dA < 0.25) dA += TAU; while (dA > TAU + 0.25) dA -= TAU;
        if (days > B.t) {
          // after its last encounter it keeps going round the Sun on its own orbit (at Kepler's pace for that distance)
          const ang = B.a + (0.9856 * Math.PI / 180) * Math.pow(B.r, -1.5) * (days - B.t);
          return [Math.cos(ang) * B.r, Math.sin(ang) * B.r, B.z];
        }
        const u = (days - A.t) / Math.max(1, B.t - A.t);
        const e = Math.max(0, Math.min(1, u)), s = e * e * (3 - 2 * e), r = A.r + (B.r - A.r) * s, ang = A.a + dA * u;
        return [Math.cos(ang) * r, Math.sin(ang) * r, A.z + (B.z - A.z) * s];
      }
      return null;
    }
    const VOY_SYNTH = Object.values(VOY_PROBES).filter(p => !p.craft && !p.earth && p.legs);
    const voyColor = (p) => 0xD9B26A;
    // real probes from the map's own list appear once the story has launched them (others only once our ship exists)
    const STORY_CRAFT = {}; for (const k in VOY_PROBES) if (VOY_PROBES[k].craft) STORY_CRAFT[VOY_PROBES[k].craft] = k;
    function voyCraftShown(id) {
      const k = STORY_CRAFT[id] || (VOY_PROBES[id] && !VOY_PROBES[id].craft ? id : null);
      if (k) return !!save.voy.launched[k];
      return save.voy.act === 3;
    }
    // called every frame before the 3D map is drawn: place the computed probes
    function voySync3D(t) {
      const out = [];
      for (const p of VOY_SYNTH) {
        const on = !!save.voy.launched[p.key], P = on ? voyProbeEcl(p, t + JREF) : null, pos = P ? eclToWorld(P) : null;

        if (pos) out.push({ p, pos });
      }
      return out;
    }
    // while the story is in its history act the map runs on the story clock (paused) so the planets stand where they really were
    function voyMapOpen() {
      const c = voyClock();
      mapState.probeSync = c != null;
      if (c != null) {
        const keep = clockAnim.t0 ? voyClockAnimV(performance.now()) : c; setSpeed(0); mapState.probeSync = true; sim.days = keep;
        // frame the newest probe still flying, together with the Earth
        const fly = VOY_HIST.slice(0, voyFired()).filter(e => e.kind === "L" && !e.p.earth && !e.p.scope).map(e => e.p).reverse().find(p => voyProbePos(p, c));
        if (fly) voyFrame(fly, c);
      }
    }
    function voyProbePos(p, days) {
      if (p.craft) return craft[p.craft] && craft[p.craft].d ? craftWorld(p.craft, days - JREF) : null;
      // at that day, with the planets where they were then (not where the map clock is now)
      const q = voyProbeEcl(p, days); return q ? craftMapEcl(q, days - JREF, false, null) : null;
    }
    function voyFrame(p, days, min = 0.3) {
      if (!use3D() || mapState.scale !== "solar") return;
      const W = voyProbePos(p, days), E = eclToWorld(eclPos(elemOf("earth"), days - JREF)); if (!W) return;
      const span = Math.max(min, Math.hypot(W[0] - E[0], W[1] - E[1]));
      Object.assign(mapState, { follow: null, anim: null, target: [(W[0] + E[0]) / 2, (W[1] + E[1]) / 2], targetH: 0, zoom: D0 / (span * 2.4) });
      voyLastLaunch = p.key;
    }
    function voyFocusProbe(p) {
      if (!use3D() || mapState.scale !== "solar") return;
      const E = worldPos(DEST_MAP.earth);
      Object.assign(mapState, { follow: null, anim: null, target: [E[0], E[1]], targetH: E[2] || 0, zoom: D0 / 0.9 });
      // replay the departure: the clock eases from the launch day to now
      clockAnim.from = daysOf(p.launch); clockAnim.to = voyClock() || clockAnim.from; clockAnim.t0 = performance.now(); clockAnim.dur = 3500; replayFrame = clockAnim.replay = clockAnim.to > clockAnim.from;
      mapState.probeSync = voyClock() != null;
      voyLastLaunch = p.key;
    }
    let voyLastLaunch = null, replayFrame = false;   // replayFrame: the map keeps the Earth and the departing probe in view until it is touched
    const voyReplayOn = () => !!clockAnim.replay && performance.now() - clockAnim.t0 < clockAnim.dur;
    function voyReplayEnd() { if (!voyReplayOn()) return; clockAnim.replay = false; clockAnim.t0 = performance.now() - 3500; replayFrame = false; if (voyLastLaunch && VOY_PROBES[voyLastLaunch]) voyFrame(VOY_PROBES[voyLastLaunch], clockAnim.to, 0.09); }
    function drawGuideProbe(ctx, proj, now) {
      const c = voyClockShown(now);
      if (c != null && mapState.probeSync) sim.days = c;
      if (replayFrame && voyLastLaunch && voyReplayOn() && VOY_PROBES[voyLastLaunch]) voyFrame(VOY_PROBES[voyLastLaunch], sim.days, 0.09);
      // the path itself is drawn in 3D like every other probe; here only a soft marker on the newest one
      const p = voyLastLaunch && VOY_PROBES[voyLastLaunch];
      if (!p || p.craft || !save.voy.launched[p.key] || !mapState.probeSync) return;
      const W = craftWorld(p.key, sim.days - JREF); if (!W) return;
      const S = proj(W); if (!S || !S[2]) return;
      const pulse = 0.5 + 0.5 * Math.sin(now / 380);
      const gl = ctx.createRadialGradient(S[0], S[1], 0, S[0], S[1], 10); gl.addColorStop(0, `rgba(255,236,190,${0.12 + 0.12 * pulse})`); gl.addColorStop(1, "rgba(255,236,190,0)");
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(S[0], S[1], 10, 0, TAU); ctx.fill();
    }

