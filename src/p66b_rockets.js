    // =====================================================
    // 11c. ROCKETS — 30 launch vehicles from 1944 to today (procedural 3D, built from the user's "로켓 30종 3d" asset sheet)
    // =====================================================
    // h, r in metres (r = core radius); stages: core stages; boosters: strap-ons; fuel: k kerosene · h hydrogen · s solid · m methane · y hypergolic
    // rec: how the first stage comes back — droneship / rtls (side boosters to land pads) / catch (tower arms) / chute (parachutes into the sea)
    const ROCKET_DB = [
      { id: 1, key: "v2", name: L("V-2 (A-4)"), year: 1944, era: "pioneer", h: 14, r: 0.85, stages: 1, color: 0xe2e8f0, stripe: 0x1e293b, nose: "cone", fins: 4, eng: 1, fuel: "k", pad: "simple_table", checker: 1,
        desc: L("1944년 처음으로 고도 100km 우주 경계를 넘은 로켓입니다. 무기로 만들어졌지만, 이후 여러 나라 우주 로켓의 출발점이 되었습니다."), padName: L("이동식 발사 테이블과 화염 분산 원뿔") },
      { id: 2, key: "r7", name: L("R-7 (스푸트니크)"), year: 1957, era: "pioneer", h: 30, r: 1.1, stages: 1, color: 0x7b8798, stripe: 0xf1f5f9, nose: "cone", boosters: 4, taper: 1, eng: 1, fuel: "k", pad: "tulip",
        desc: L("1957년 첫 인공위성 스푸트니크 1호를 올린 로켓입니다. 원뿔 모양 부스터 4개가 가운데 몸체를 감쌉니다."), padName: L("바이코누르 튤립형 발사대 (점화하면 지지대가 꽃잎처럼 벌어짐)") },
      { id: 3, key: "juno1", name: L("주노 I"), year: 1958, era: "pioneer", h: 21.2, r: 0.9, stages: 4, color: 0xf8fafc, stripe: 0x0f172a, nose: "spire", fins: 4, eng: 1, fuel: "k", pad: "gantry",
        desc: L("1958년 미국의 첫 인공위성 익스플로러 1호를 올렸습니다. 위쪽에 작은 고체 로켓 묶음이 들어 있습니다."), padName: L("케이프커내버럴 철골 서비스 타워") },
      { id: 4, key: "vostok", name: L("보스토크-K"), year: 1961, era: "pioneer", h: 38.4, r: 1.2, stages: 2, color: 0xA3ABB3, stripe: 0xf97316, nose: "bulb", boosters: 4, taper: 1, eng: 1, fuel: "k", pad: "tulip",
        desc: L("1961년 유리 가가린을 태우고 사람의 첫 우주 비행을 한 로켓입니다. R-7에 위 단을 더했습니다."), padName: L("바이코누르 가가린 발사대 (튤립형)") },
      { id: 5, key: "redstone", name: L("머큐리-레드스톤"), year: 1961, era: "pioneer", h: 25.4, r: 0.95, stages: 1, color: 0xf8fafc, stripe: 0x0f172a, nose: "capsule_les", fins: 4, eng: 1, fuel: "k", pad: "gantry",
        desc: L("1961년 앨런 셰퍼드를 태우고 미국의 첫 유인 우주 비행(탄도 비행)을 했습니다. 맨 위 빨간 탑은 비상 탈출 로켓입니다."), padName: L("LC-5 철골 발사대") },
      { id: 6, key: "atlas", name: L("아틀라스"), year: 1962, era: "pioneer", h: 28.7, r: 1.5, stages: 1.5, color: 0xd5dbe3, stripe: 0x334155, nose: "capsule_les", skirt: 1, eng: 3, fuel: "k", pad: "gantry",
        desc: L("얇은 스테인리스 '풍선 탱크'로 만든 로켓입니다. 아래쪽 엔진 치마만 떨어지는 1.5단 구조로, 존 글렌의 궤도 비행과 초기 매리너 탐사선들을 쏘았습니다."), padName: L("LC-14 홀드다운 발사대") },
      { id: 7, key: "titan2", name: L("타이탄 II (제미니)"), year: 1965, era: "pioneer", h: 33, r: 1.5, stages: 2, color: 0x9aa6b6, stripe: 0xf8fafc, nose: "capsule", eng: 2, fuel: "y", pad: "umbilical",
        desc: L("2인승 제미니 우주선을 올린 2단 로켓입니다. 섞기만 하면 불이 붙는 연료를 써서 불꽃이 거의 투명합니다."), padName: L("LC-19 흰색 엄빌리컬 타워") },
      { id: 8, key: "saturn1b", name: L("새턴 IB"), year: 1966, era: "pioneer", h: 68, r: 3.3, stages: 2, color: 0xf8fafc, stripe: 0x0f172a, nose: "apollo_les", fins: 8, cluster: 1, eng: 8, fuel: "k", fuel2: "h", pad: "milkstool",
        desc: L("아폴로 우주선을 지구 궤도에서 시험한 로켓입니다. 1단은 탱크 9개를 묶은 다발 모양입니다."), padName: L("밀크스툴(우유 의자) 받침대 — 새턴 V용 발사대 높이에 맞춘 철제 다리") },
      { id: 9, key: "saturn5", name: L("새턴 V"), year: 1967, era: "pioneer", h: 110.6, r: 5.0, stages: 3, stageR: [1, 1, 0.65], slaTop: 0.39, color: 0xf8fafc, stripe: 0x0f172a, nose: "apollo_les", fins: 4, eng: 5, fuel: "k", fuel2: "h", pad: "lut", checker: 1,
        desc: L("사람을 달에 보낸 3단 로켓입니다. 1단의 F-1 엔진 5개가 내는 힘은 지금도 손꼽힙니다."), padName: L("LC-39A 이동식 발사대(LUT)와 빨간 타워") },
      { id: 10, key: "n1", name: L("N1"), year: 1969, era: "pioneer", h: 105, r: 6.5, stages: 4, color: 0x6b7686, stripe: 0x334155, nose: "apollo_les", conical: 1, eng: 7, fuel: "k", pad: "heavy_truss",
        desc: L("소련의 달 로켓입니다. 1단에 엔진 30개를 달았지만 네 번의 시험 발사가 모두 실패했습니다."), padName: L("바이코누르 110번 쌍둥이 회전 타워") },
      { id: 11, key: "soyuz", name: L("소유즈"), year: 1966, era: "modern", h: 49.5, r: 1.4, stages: 2, color: 0xA3ABB3, stripe: 0xf97316, nose: "capsule_les", boosters: 4, taper: 1, eng: 1, fuel: "k", pad: "tulip",
        desc: L("가장 많이 발사된 로켓 가족입니다. R-7에서 이어진 모양 그대로 지금도 사람을 우주정거장에 보냅니다."), padName: L("튤립형 트러스 발사대") },
      { id: 12, key: "proton", name: L("프로톤"), year: 1965, era: "modern", h: 58.2, r: 2.1, stages: 3, color: 0xf8fafc, stripe: 0x1e293b, nose: "fairing", boosters: 6, eng: 6, fuel: "y", pad: "umbilical",
        desc: L("가운데 탱크 둘레에 연료 탱크 6개가 붙은 러시아의 대형 로켓입니다. 우주정거장 모듈들을 올렸습니다."), padName: L("바이코누르 200번 발사대") },
      { id: 13, key: "shuttle", name: L("우주왕복선"), year: 1981, era: "modern", h: 56.1, r: 4.2, stages: 2, color: 0xf8fafc, stripe: 0x1e293b, nose: "shuttle", boosters: 2, srb: 0xf2f2ee, tank: 0xc2571a, eng: 3, fuel: "h", bfuel: "s", pad: "shuttle", rec: "chute",
        desc: L("날개 달린 궤도선, 주황색 외부 탱크, 흰색 고체 부스터 2개로 이뤄졌습니다. 부스터는 낙하산으로 바다에 내려 다시 썼습니다. 허블과 갈릴레오도 이것으로 올라갔습니다."), padName: L("LC-39A 고정 타워와 이동식 발사 플랫폼") },
      { id: 14, key: "ariane4", name: L("아리안 4"), year: 1988, era: "modern", h: 58.7, r: 1.9, stages: 3, color: 0xf8fafc, stripe: 0x0284c7, nose: "fairing", boosters: 4, eng: 4, fuel: "y", pad: "umbilical",
        desc: L("유럽의 상업 위성 발사를 이끈 로켓입니다. 부스터를 0~4개까지 골라 달 수 있었습니다."), padName: L("기아나 ELA-2 발사대") },
      { id: 15, key: "delta2", name: L("델타 II"), year: 1989, era: "modern", h: 38.9, r: 1.2, stages: 3, color: 0x2b8fd0, stripe: 0xf8fafc, nose: "fairing", boosters: 9, eng: 1, fuel: "k", bfuel: "s", pad: "gantry",
        desc: L("하늘색 몸체 아래에 작은 고체 부스터 9개가 둘러 붙은 로켓입니다. 화성 탐사 로버와 여러 행성 탐사선을 보냈습니다."), padName: L("SLC-17 철골 갠트리 발사대") },
      { id: 16, key: "titan4", name: L("타이탄 IV"), year: 1989, era: "modern", h: 62.2, r: 1.5, stages: 2, color: 0xf2f2ee, stripe: 0x334155, nose: "fairing", boosters: 2, srb: 0xe8e6df, eng: 2, fuel: "y", bfuel: "s", pad: "umbilical",
        desc: L("양옆에 거대한 고체 부스터 2개를 단 미국의 대형 로켓입니다. 토성 탐사선 카시니를 이것으로 보냈습니다."), padName: L("SLC-40 대형 부스터용 타워") },
      { id: 17, key: "atlas5", name: L("아틀라스 V"), year: 2002, era: "modern", h: 58.3, r: 1.9, stages: 2, color: 0xc08a4a, stripe: 0xf8fafc, nose: "fairing", boosters: 5, srb: 0xf2f2ee, eng: 2, fuel: "k", bfuel: "s", pad: "mlp",
        desc: L("구릿빛 단열재를 입힌 1단에 고체 부스터를 0~5개 붙이는 로켓입니다. 뉴호라이즌스, 루시 등을 보냈습니다."), padName: L("SLC-41 이동식 발사 플랫폼") },
      { id: 18, key: "ariane5", name: L("아리안 5"), year: 1996, era: "modern", h: 53, r: 2.7, stages: 2, bh: 0.8, color: 0xf8fafc, stripe: 0x1d4ed8, nose: "fairing", boosters: 2, srb: 0xf2f2ee, eng: 1, fuel: "h", bfuel: "s", pad: "mlp",
        desc: L("유럽의 대형 로켓입니다. 굵은 가운데 탱크와 고체 부스터 2개로, 로제타와 제임스 웹 우주망원경을 올렸습니다."), padName: L("기아나 ELA-3 발사대") },
      { id: 19, key: "delta4h", name: L("델타 IV 헤비"), year: 2004, era: "modern", h: 72, r: 2.5, stages: 2, color: 0xd0692a, stripe: 0xf8fafc, nose: "fairing", boosters: 2, full: 1, eng: 1, fuel: "h", bfuel: "h", pad: "umbilical",
        desc: L("주황색 단열재를 입힌 같은 크기의 1단 3개를 나란히 묶은 로켓입니다. 점화 때 몸체가 불길에 그을리는 모습이 유명합니다."), padName: L("SLC-37B 발사대") },
      { id: 20, key: "h2a", name: L("H-IIA"), year: 2001, era: "modern", h: 53, r: 2.0, stages: 2, color: 0xf8fafc, stripe: 0xf97316, nose: "fairing", boosters: 2, srb: 0xf2f2ee, eng: 1, fuel: "h", bfuel: "s", pad: "mlp",
        desc: L("일본의 주력 로켓입니다. 하야부사2를 소행성 류구로 보냈습니다."), padName: L("다네가시마 요시노부 발사장") },
      { id: 21, key: "lm5", name: L("창정 5호"), year: 2016, era: "modern", h: 57, r: 2.5, stages: 2, color: 0xf8fafc, stripe: 0xdc2626, nose: "fairing", boosters: 4, eng: 2, fuel: "h", bfuel: "k", pad: "umbilical",
        desc: L("중국의 대형 로켓입니다. 굵은 5m 1단과 액체 부스터 4개로 달 샘플 귀환선과 우주정거장 모듈을 올렸습니다."), padName: L("원창 우주발사장 타워") },
      { id: 22, key: "pslv", name: L("PSLV"), year: 1993, era: "modern", h: 44, r: 1.4, stages: 4, color: 0xf8fafc, stripe: 0xdc2626, nose: "fairing", boosters: 6, eng: 1, fuel: "s", bfuel: "s", pad: "gantry",
        desc: L("인도의 4단 로켓입니다. 고체·액체 단을 번갈아 쓰며, 화성 궤도선 망갈리안을 보냈습니다."), padName: L("사티시 다완 우주센터 발사대") },
      { id: 23, key: "sls", name: L("SLS"), year: 2022, era: "modern", h: 98, r: 4.2, stages: 2, color: 0xe0782e, stripe: 0xf8fafc, nose: "apollo_les", boosters: 2, srb: 0xf2f2ee, eng: 4, fuel: "h", bfuel: "s", pad: "lut",
        desc: L("아르테미스 달 탐사를 위한 미국의 초대형 로켓입니다. 주황색 1단과 5분절 고체 부스터 2개로 오리온 우주선을 올립니다."), padName: L("이동식 발사대 ML-1") },
      { id: 24, key: "ariane6", name: L("아리안 6"), year: 2024, era: "modern", h: 62, r: 2.7, stages: 2, color: 0xf8fafc, stripe: 0x0f172a, nose: "fairing", boosters: 4, srb: 0xf2f2ee, eng: 1, fuel: "h", bfuel: "s", pad: "mlp",
        desc: L("아리안 5의 뒤를 이은 유럽 로켓입니다. 고체 부스터 4개와 다시 켤 수 있는 위 단을 씁니다."), padName: L("기아나 ELA-4 발사대") },
      { id: 25, key: "electron", name: L("일렉트론"), year: 2017, era: "reusable", h: 18, r: 0.6, stages: 2, color: 0x111827, stripe: 0xdc2626, nose: "fairing", eng: 9, fuel: "k", pad: "strongback", rec: "chute",
        desc: L("탄소 복합재로 만든 검은색 소형 로켓입니다. 1단을 낙하산으로 바다에 내려 건져 올리는 회수를 시험했습니다."), padName: L("마히아 반도 스트롱백 발사대") },
      { id: 26, key: "newglenn", name: L("뉴 글렌"), year: 2025, era: "reusable", h: 98, r: 3.5, stages: 2, color: 0xf8fafc, stripe: 0x1e3a8a, nose: "fairing", fins: 4, legs: 6, eng: 7, fuel: "m", fuel2: "h", pad: "mlp", rec: "droneship",
        desc: L("7m 페어링을 가진 대형 로켓입니다. 1단이 바다 위 배에 내려앉아 다시 쓰이도록 만들었습니다."), padName: L("LC-36 발사대") },
      { id: 27, key: "falcon9", name: L("팰컨 9"), year: 2010, era: "reusable", h: 70, r: 1.85, stages: 2, color: 0xf8fafc, stripe: 0x0f172a, nose: "fairing", gridFins: 4, legs: 4, eng: 9, fuel: "k", pad: "strongback", rec: "droneship",
        desc: L("궤도 로켓 1단을 처음으로 다시 쓰기 시작한 로켓입니다. 그리드 핀으로 방향을 잡고 다리를 펴서 배나 땅에 내려앉습니다. 다트(DART)를 쏘았습니다."), padName: L("유압식 스트롱백 발사대") },
      { id: 28, key: "f9land", name: L("팰컨 9 1단 회수"), year: 2016, era: "reusable", h: 70, r: 1.85, stages: 2, color: 0xe2e8f0, stripe: 0x0f172a, nose: "fairing", gridFins: 4, legs: 4, eng: 9, fuel: "k", pad: "strongback", rec: "droneship", soot: 1,
        desc: L("2016년 처음으로 바다 위 무인 배(드론십)에 1단이 내려앉았습니다. 다시 쓴 1단은 재진입 그을음이 남아 있습니다."), padName: L("바다 위 드론십") },
      { id: 29, key: "falconheavy", name: L("팰컨 헤비"), year: 2018, era: "reusable", h: 70, r: 1.85, stages: 2, color: 0xf8fafc, stripe: 0x0f172a, nose: "fairing", gridFins: 4, legs: 4, boosters: 2, full: 1, eng: 9, fuel: "k", bfuel: "k", pad: "strongback", rec: "rtls",
        desc: L("팰컨 9 1단 3개를 나란히 묶은 로켓입니다. 양옆 부스터 2개가 발사장으로 돌아와 나란히 동시에 내려앉습니다."), padName: L("LC-39A 3중 코어 발사대") },
      { id: 30, key: "starship", name: L("스타십"), year: 2023, era: "reusable", h: 121, r: 4.5, stages: 2, color: 0xc9d1dc, stripe: 0x1e293b, nose: "starship", gridFins: 4, eng: 9, fuel: "m", pad: "mechazilla", rec: "catch", steel: 1,
        desc: L("가장 크고 힘센 완전 재사용 로켓입니다. 돌아오는 1단(슈퍼 헤비)을 발사 타워의 두 팔이 공중에서 붙잡습니다. 2024년 처음 성공했습니다."), padName: L("스타베이스 발사·회수 타워 (젓가락 팔)") }
    ];
    const ROCKET = {}; for (const r of ROCKET_DB) ROCKET[r.key] = r;
    // which rocket each probe really rode (a few family members share one model with small changes)
    const PROBE_ROCKET = {
      sputnik1: ["r7"], vostok1: ["vostok"],
      mariner2: ["atlas", { name: L("아틀라스-아제나 B"), nose: "fairing", stages: 2 }], mariner4: ["atlas", { name: L("아틀라스-아제나 D"), nose: "fairing", stages: 2 }],
      apollo11: ["saturn5"], mariner9: ["atlas", { name: L("아틀라스-센타우르"), nose: "fairing", stages: 2, h: 36, fuel2: "h" }],
      pioneer10: ["atlas", { name: L("아틀라스-센타우르"), nose: "fairing", stages: 2, h: 40, fuel2: "h" }], pioneer11: ["atlas", { name: L("아틀라스-센타우르"), nose: "fairing", stages: 2, h: 40, fuel2: "h" }],
      mariner10: ["atlas", { name: L("아틀라스-센타우르"), nose: "fairing", stages: 2, h: 36, fuel2: "h" }],
      voyager2: ["titan4", { name: L("타이탄 IIIE-센타우르"), h: 48.8, stages: 3, fuel2: "h" }], voyager1: ["titan4", { name: L("타이탄 IIIE-센타우르"), h: 48.8, stages: 3, fuel2: "h" }],
      giotto: ["ariane4", { name: L("아리안 1"), boosters: 0, h: 47.4 }], hipparcos: ["ariane4", { name: L("아리안 4") }],
      galileo: ["shuttle", { name: L("우주왕복선 아틀란티스") }], cobe: ["delta2", { name: L("델타 5920"), color: 0xe8edf2, boosters: 9 }],
      hubble: ["shuttle", { name: L("우주왕복선 디스커버리") }], near: ["delta2", { name: L("델타 II") }], cassini: ["titan4", { name: L("타이탄 IVB-센타우르"), fuel2: "h" }],
      chandra: ["shuttle", { name: L("우주왕복선 컬럼비아") }], hayabusa: ["h2a", { name: L("M-V"), h: 30.8, r: 1.25, stages: 3, boosters: 0, fuel: "s", fuel2: "s", color: 0xf2f2ee, stripe: 0x1d4ed8 }],
      spitzer: ["delta2", { name: L("델타 II 헤비") }], rosetta: ["ariane5", { name: L("아리안 5 G+") }], newhorizons: ["atlas5", { name: L("아틀라스 V 551") }],
      dawn: ["delta2", { name: L("델타 II 헤비") }], kepler: ["delta2", { name: L("델타 II") }], hayabusa2: ["h2a", { name: L("H-IIA") }],
      osirisrex: ["atlas5", { name: L("아틀라스 V 411"), boosters: 1 }], lucy: ["atlas5", { name: L("아틀라스 V 401"), boosters: 0 }],
      dart: ["falcon9", { name: L("팰컨 9") }], jwst: ["ariane5", { name: L("아리안 5 ECA") }], hipparcos2: null,
      falcon9: ["falcon9", { rec: "pad" }], starship5: ["starship"], starship16: ["starship"]
    };
    const rocketFor = (key) => { const m = PROBE_ROCKET[key]; if (!m) return null; return Object.assign({}, ROCKET[m[0]], m[1] || {}, { base: m[0] }); };
    const OUR_ROCKET = () => Object.assign({}, ROCKET.starship, { name: L("스타십 · 우리 우주선"), base: "starship", ours: 1 });

    // ---------- the procedural builder ----------
    const RK = { U: 0.5 };   // scene units per metre
    function rkTexture(T, d) {
      const c = document.createElement("canvas"); c.width = 256; c.height = 512; const x = c.getContext("2d");
      const hex = (n) => "#" + n.toString(16).padStart(6, "0");
      x.fillStyle = hex(d.color); x.fillRect(0, 0, 256, 512);
      x.strokeStyle = "rgba(0,0,0,0.13)"; x.lineWidth = 2;
      for (let y = 0; y < 512; y += 48) { x.beginPath(); x.moveTo(0, y); x.lineTo(256, y); x.stroke(); }
      for (let xx = 0; xx < 256; xx += 64) { x.beginPath(); x.moveTo(xx, 0); x.lineTo(xx, 512); x.stroke(); }
      x.fillStyle = hex(d.stripe);
      if (d.checker) { for (let i = 0; i < 4; i++) if (i % 2 === 0) x.fillRect(i * 64, 440, 64, 72); x.fillRect(0, 0, 256, 30); }
      else if (!d.steel) { x.fillRect(0, 70, 256, 14); }
      if (d.steel) { const g = x.createLinearGradient(0, 0, 256, 0); g.addColorStop(0, "rgba(255,255,255,0.0)"); g.addColorStop(0.5, "rgba(255,255,255,0.18)"); g.addColorStop(1, "rgba(0,0,0,0.12)"); x.fillStyle = g; x.fillRect(0, 0, 256, 512); }
      if (d.soot) { const g = x.createLinearGradient(0, 80, 0, 512); g.addColorStop(0, "rgba(20,24,32,0)"); g.addColorStop(0.55, "rgba(20,24,32,0.5)"); g.addColorStop(1, "rgba(10,12,18,0.85)"); x.fillStyle = g; x.fillRect(0, 0, 256, 512); }
      const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; if (T.SRGBColorSpace) t.colorSpace = T.SRGBColorSpace; return t;
    }
    // one mesh from many boxes (lattice towers) so a tower is a single draw call
    function rkBoxes(T, list, mat) {
      const pos = [], nor = [];
      for (const [w, h, dd, x, y, z, ry] of list) {
        const g = new T.BoxGeometry(w, h, dd).toNonIndexed(); if (ry) g.rotateY(ry); g.translate(x, y, z);
        pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); g.dispose();
      }
      const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(nor, 3));
      return new T.Mesh(g, mat);
    }
    function rkLattice(T, w, h, mat) {
      const L0 = [], c = Math.max(w * 0.07, 0.06), n = Math.max(3, Math.floor(h / (w * 0.9)));
      for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) L0.push([c * 2, h, c * 2, sx * (w / 2 - c), h / 2, sz * (w / 2 - c)]);
      for (let i = 1; i <= n; i++) { const y = i * h / n;
        for (const s of [-1, 1]) { L0.push([w, c * 1.4, c * 1.4, 0, y, s * (w / 2 - c)]); L0.push([c * 1.4, c * 1.4, w, s * (w / 2 - c), y, 0]); }
        const dy = h / n, dl = Math.hypot(w, dy), a = Math.atan2(dy, w);
        for (const s of [-1, 1]) { const m = [w * 0.98, c, c, 0, y - dy / 2, s * (w / 2 - c)]; L0.push(m); }
        void dl; void a;
      }
      const g = new T.Group(); g.add(rkBoxes(T, L0, mat));
      const mast = new T.Mesh(new T.CylinderGeometry(0.03, c, h * 0.15, 6), mat); mast.position.y = h * 1.075; g.add(mast);
      const bea = new T.Mesh(new T.SphereGeometry(Math.max(0.12, w * 0.06), 8, 6), new T.MeshBasicMaterial({ color: 0xff4040 })); bea.position.y = h * 1.15; g.add(bea); g.userData.beacon = bea;
      return g;
    }
    // exhaust plume: a cone with a soft shader; colour by fuel
    const FUEL_COL = { k: [1.0, 0.45, 0.12], h: [0.75, 0.82, 1.0], s: [1.0, 0.78, 0.42], m: [0.55, 0.6, 1.0], y: [1.0, 0.55, 0.45] };
    function rkFlame(T, r, len, fuel) {
      const c = FUEL_COL[fuel] || FUEL_COL.k, faint = fuel === "h" || fuel === "y" || fuel === "m" ? 0.55 : 1;
      const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
        uniforms: { uT: { value: 0 }, uP: { value: 0 }, uC: { value: new T.Vector3(...c) }, uF: { value: faint }, uVac: { value: 0 } },
        vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
        fragmentShader: "uniform float uT, uP, uF, uVac; uniform vec3 uC; varying vec2 vUv; void main(){ float y = clamp(1.0 - vUv.y, 0.0, 1.0); float flick = 0.82 + 0.18*sin(uT*47.0 + y*23.0) * sin(uT*29.0 + vUv.x*40.0); float diamonds = 1.0 + 0.25*(1.0-uVac)*uF*sin(y*38.0 - uT*9.0); vec3 col = mix(uC, vec3(1.0,0.97,0.9), pow(y, 2.6)); float a = clamp(pow(y, 0.85 + uVac) * flick * diamonds * uP * (0.55 + 0.6*uF), 0.0, 1.0); gl_FragColor = vec4(col*a, a); }" });
      const f = new T.Mesh(new T.ConeGeometry(r, len, 24, 1, true), m); f.rotation.x = Math.PI; f.position.y = -len / 2; f.renderOrder = 3;
      return f;
    }
    // d: rocket data (metres) → rig in scene units, standing on y = 0
    function buildRocket(T, d) {
      const U = RK.U, H = d.h * U, R = d.r * U, root = new T.Group();
      const tex = rkTexture(T, d);
      const body = new T.MeshStandardMaterial({ map: tex, metalness: d.steel ? 0.75 : 0.25, roughness: d.soot ? 0.75 : d.steel ? 0.3 : 0.45 });
      const stripe = new T.MeshStandardMaterial({ color: d.stripe, metalness: 0.3, roughness: 0.45 });
      const dark = new T.MeshStandardMaterial({ color: 0x1c2230, metalness: 0.7, roughness: 0.35 });
      const nozM = new T.MeshStandardMaterial({ color: 0x2a2622, metalness: 0.85, roughness: 0.35, side: T.DoubleSide });
      const rig = { root, H, R, d, stages: [], boosters: [], legs: [], fins: [], fairing: [], les: null, top: null, flames: [], mats: [body, stripe, dark, nozM] };
      const n = Math.max(1, Math.round(d.stages)), coreH = H * (d.nose === "starship" ? 0.6 : 0.72), base = R * 0.35;
      const ratios = d.nose === "starship" || d.nose === "shuttle" ? [1] : d.skirt ? (n >= 3 ? [0.12, 0.62, 0.26] : [0.14, 0.86]) : n === 1 ? [1] : n === 2 ? [0.68, 0.32] : n === 3 ? [0.54, 0.28, 0.18] : [0.48, 0.24, 0.16, 0.12];
      const nStage = d.nose === "starship" || d.nose === "shuttle" ? 1 : n;
      let y = base;
      const shuttle = d.nose === "shuttle";
      const tankMat = shuttle ? new T.MeshStandardMaterial({ color: d.tank, roughness: 0.8 }) : null;
      for (let s = 0; s < nStage; s++) {
        const g = new T.Group(), sh = coreH * ratios[s];
        // stageR: each stage's own radius (the Saturn V's third stage is 6.6 m wide on a 10.1 m rocket); the stage below narrows to it with a cone
        const sR = d.stageR ? R * d.stageR[s] : null, sNext = d.stageR && s + 1 < nStage ? R * d.stageR[s + 1] : null;
        const rb = sR || (d.conical ? R * (1 - s * 0.18) : R), rt = sR ? (sNext && sNext < sR ? sNext : sR) : d.conical ? R * (1 - (s + 1) * 0.18) : (s === n - 1 && n >= 3 ? R * 0.88 : R);
        if (sR && rt < rb) {   // a straight body, then the interstage cone
          const ch = Math.min(sh * 0.3, (rb - rt) * 1.6), m0 = new T.Mesh(new T.CylinderGeometry(rb, rb, sh - ch, 32), body); m0.position.y = y + (sh - ch) / 2; g.add(m0);
          const m1 = new T.Mesh(new T.CylinderGeometry(rt, rb, ch, 32), body); m1.position.y = y + sh - ch / 2; g.add(m1);
        } else { const m = new T.Mesh(new T.CylinderGeometry(rt, rb, sh, 32), shuttle ? tankMat : body); m.position.y = y + sh / 2; g.add(m); }
        if (s < nStage - 1 || nStage === 1) { const ring = new T.Mesh(new T.CylinderGeometry(rt * 1.02, rt * 1.02, Math.min(sh * 0.08, R * 0.5), 32), d.key === "falcon9" || d.key === "f9land" || d.key === "falconheavy" ? dark : stripe); ring.position.y = y + sh - Math.min(sh * 0.04, R * 0.25); g.add(ring); }
        if (!shuttle && !d.conical) { const tp = sR && rt < rb, pl = tp ? sh * 0.6 : sh * 0.86, pr = tp ? rb : rt, pipe = new T.Mesh(new T.BoxGeometry(pr * 0.12, pl, pr * 0.14), stripe); pipe.position.set(0, tp ? y + sh * 0.36 : y + sh / 2, pr * 1.01); g.add(pipe); }
        if (d.cluster && s === 0) for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; const t = new T.Mesh(new T.CylinderGeometry(R * 0.3, R * 0.3, sh * 0.96, 14), body); t.position.set(Math.cos(a) * R * 0.92, y + sh / 2, Math.sin(a) * R * 0.92); g.add(t); }
        // engines and their plume
        const ne = s === 0 ? Math.max(1, Math.min(9, d.eng || 1)) : 1, nr = s === 0 ? (ne === 1 ? R * 0.62 : ne <= 3 ? R * 0.42 : R * 0.3) : rb * 0.5;
        const fuel = s === 0 ? d.fuel : (d.fuel2 || d.fuel);
        for (let i = 0; i < ne; i++) {
          const bell = new T.Mesh(new T.CylinderGeometry(nr * 0.45, nr, nr * (s === 0 ? 1.4 : 2.0), 18, 1, true), nozM);
          const a = (i - 1) / Math.max(1, ne - 1) * Math.PI * 2, rr = ne === 1 || i === 0 ? 0 : R * 0.6;
          bell.position.set(Math.cos(a) * rr, y - nr * (s === 0 ? 0.55 : 0.9), Math.sin(a) * rr); g.add(bell);
        }
        const fl = rkFlame(T, (s === 0 ? R * (ne > 1 ? 0.95 : 0.7) : rb * 0.55) * (d.skirt && s === 0 ? 1.2 : 1), (s === 0 ? H * 0.42 : H * 0.3), fuel);
        fl.position.y += y - nr * (s === 0 ? 1.2 : 1.9); if (s > 0) fl.material.uniforms.uVac.value = 1; g.add(fl);
        // fins, grid fins, legs on the first stage
        if (s === 0) {
          for (let i = 0; i < (d.fins || 0); i++) { const a = i / d.fins * Math.PI * 2; const f = new T.Mesh(new T.BoxGeometry(R * 0.9, sh * (d.key === "v2" ? 0.28 : 0.14), Math.max(0.05, R * 0.06)), stripe); f.position.set(Math.cos(a) * R * 1.3, y + sh * 0.1, Math.sin(a) * R * 1.3); f.rotation.y = -a; g.add(f); }
          if (d.gridFins) for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4, pv = new T.Group(); pv.position.set(Math.cos(a) * R, y + sh * 0.94, Math.sin(a) * R); pv.rotation.y = -a;
            const gf = new T.Mesh(new T.BoxGeometry(R * 0.08, R * 0.55, R * 0.5), dark); gf.position.set(R * 0.05, -R * 0.2, 0); pv.add(gf); pv.userData.gf = gf; g.add(pv); rig.fins.push(pv); }
          // landing legs: hinged at the base, folded up against the body; deploying swings them down and out
          if (d.legs) for (let i = 0; i < d.legs; i++) { const a = i / d.legs * Math.PI * 2 + Math.PI / d.legs, pv = new T.Group(), ll = sh * 0.26; pv.position.set(Math.cos(a) * R * 1.03, y + sh * 0.015, Math.sin(a) * R * 1.03); pv.rotation.y = -a;
            const leg = new T.Mesh(new T.BoxGeometry(R * 0.16, ll, R * 0.26), dark); leg.position.set(R * 0.06, ll / 2, 0); pv.add(leg); pv.userData.len = ll; g.add(pv); rig.legs.push(pv); }
          if (d.skirt) { const sk = new T.Mesh(new T.CylinderGeometry(R * 1.02, R * 1.15, sh * 0.12, 32), stripe); sk.position.y = y + sh * 0.06; g.add(sk); }
        }
        root.add(g); rig.stages.push({ g, y0: y, y1: y + sh, r: rt, rb, flame: fl, fuel, len: sh });
        y += sh;
      }
      // the top: fairing / capsule with escape tower / Starship / orbiter
      const top = new T.Group(), noseH = H - coreH - base, tr = rig.stages[rig.stages.length - 1].r;
      if (d.nose === "fairing" || d.nose === "cone" || d.nose === "spire" || d.nose === "bulb") {
        const fr = d.nose === "fairing" ? tr * 1.15 : tr, pts = [];
        const cyl = d.nose === "fairing" ? 0.5 : 0.05;
        for (let i = 0; i <= 20; i++) { const k = i / 20; const yy = k * noseH; let rr;
          if (d.nose === "bulb") rr = k < 0.35 ? tr * (0.75 + k) : fr * 1.0 * Math.sqrt(Math.max(0, 1 - Math.pow((k - 0.35) / 0.65, 2))) * 1.05;
          else rr = k < cyl ? (d.nose === "fairing" ? (k < 0.08 ? tr + (fr - tr) * k / 0.08 : fr) : tr) : fr * Math.sqrt(Math.max(0, 1 - Math.pow((k - cyl) / (1 - cyl), 1.6)));
          pts.push(new T.Vector2(Math.max(0.001, rr), yy)); }
        for (const side of [0, 1]) {
          const half = new T.Mesh(new T.LatheGeometry(pts, 24, side * Math.PI, Math.PI), body); const hg = new T.Group(); hg.add(half); hg.position.y = y; top.add(hg);
          if (d.nose === "fairing") rig.fairing.push(hg); else if (side === 1) rig.fairing.push(hg); else rig.fairing.push(hg);
        }
        if (d.nose === "spire") { const sp = new T.Mesh(new T.CylinderGeometry(tr * 0.12, tr * 0.25, noseH * 0.9, 12), stripe); sp.position.y = y + noseH * 1.1; top.add(sp); }
        rig.slotY = y + noseH * 0.35; rig.noseKind = d.nose === "fairing" ? "fairing" : "cone";
      } else if (d.nose === "capsule" || d.nose === "capsule_les" || d.nose === "apollo_les") {
        // the adapter narrows from the third stage to the 3.9 m service module
        const slaTop = d.slaTop ? R * d.slaTop : tr * 0.72;
        const sla = d.nose === "apollo_les" ? new T.Mesh(new T.CylinderGeometry(slaTop, tr, noseH * 0.32, 32), body) : null;
        let yy = y; if (sla) { sla.position.y = y + noseH * 0.16; top.add(sla); yy += noseH * 0.32; rig.sla = sla; }
        // Apollo's command module rode up under a white boost protective cover
        const cap = new T.Mesh(new T.ConeGeometry(sla ? slaTop * 0.98 : tr * 0.8, noseH * 0.32, 32), d.nose === "capsule" ? stripe : d.nose === "apollo_les" ? new T.MeshStandardMaterial({ color: 0xEDEDE8, roughness: 0.5 }) : new T.MeshStandardMaterial({ color: 0x2a2f38, metalness: 0.6, roughness: 0.4 }));
        cap.position.y = yy + noseH * 0.16; top.add(cap); rig.capsule = cap;
        if (d.nose !== "capsule") { const les = new T.Group(), red = new T.MeshStandardMaterial({ color: 0xc8352c, roughness: 0.5 });
          const tw = new T.Mesh(new T.CylinderGeometry(tr * 0.06, tr * 0.2, noseH * 0.34, 8), red); tw.position.y = noseH * 0.17; les.add(tw);
          const mot = new T.Mesh(new T.CylinderGeometry(tr * 0.1, tr * 0.1, noseH * 0.12, 12), red); mot.position.y = noseH * 0.4; les.add(mot);
          les.position.y = yy + noseH * 0.32; top.add(les); rig.les = les; }
        rig.slotY = yy + noseH * 0.2; rig.noseKind = "capsule";
      } else if (d.nose === "starship") {
        const sh = H - coreH - base, ship = new T.Group();
        const m = new T.Mesh(new T.CylinderGeometry(R, R, sh * 0.72, 32), body); m.position.y = sh * 0.36; ship.add(m);
        const pts = []; for (let i = 0; i <= 16; i++) { const k = i / 16; pts.push(new T.Vector2(R * Math.sqrt(Math.max(0, 1 - k * k)), sh * 0.72 + k * sh * 0.28)); }
        ship.add(new T.Mesh(new T.LatheGeometry(pts, 32), body));
        const tps = new T.Mesh(new T.CylinderGeometry(R * 1.008, R * 1.008, sh * 0.72, 32, 1, true, Math.PI * 0.5, Math.PI), new T.MeshStandardMaterial({ color: 0x15181f, roughness: 0.8, side: T.DoubleSide })); tps.position.y = sh * 0.36; ship.add(tps);
        for (const [yy, s, w] of [[sh * 0.82, 1, 0.5], [sh * 0.82, -1, 0.5], [sh * 0.12, 1, 0.75], [sh * 0.12, -1, 0.75]]) { const f = new T.Mesh(new T.BoxGeometry(R * w, sh * 0.16, R * 0.08), dark); f.position.set(s * R * 1.12, yy, 0); ship.add(f); }
        const vb = new T.Mesh(new T.CylinderGeometry(R * 0.2, R * 0.38, R * 0.6, 16, 1, true), nozM); vb.position.y = -R * 0.2; ship.add(vb);
        const fl = rkFlame(T, R * 0.7, H * 0.3, "m"); fl.position.y -= R * 0.5; fl.material.uniforms.uVac.value = 1; ship.add(fl);
        ship.position.y = y; top.add(ship); rig.ship = ship; rig.stages.push({ g: top, y0: y, y1: y + sh, r: R, rb: R, flame: fl, fuel: "m", len: sh, isShip: 1 });
        rig.slotY = y + sh * 0.5; rig.noseKind = "ship";
      } else if (shuttle) {
        const cone = new T.Mesh(new T.ConeGeometry(R, noseH * 0.75, 32), tankMat); cone.position.y = y + noseH * 0.37; top.add(cone);
        // the orbiter on the tank's side, belly to the tank
        const orb = new T.Group(), wht = new T.MeshStandardMaterial({ color: 0xf2f1ec, roughness: 0.55 }), blk = new T.MeshStandardMaterial({ color: 0x1b1d22, roughness: 0.7 });
        const L0 = coreH * 0.78, rr = R * 0.5;
        const fus = new T.Mesh(new T.CylinderGeometry(rr, rr * 1.05, L0, 8), wht); fus.scale.x = 1.18; fus.rotation.y = Math.PI / 8; fus.position.y = L0 / 2; orb.add(fus);   // a squarer body
        const nose = new T.Mesh(new T.SphereGeometry(rr, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), wht); nose.scale.set(1.1, 1.6, 1); nose.position.y = L0; orb.add(nose);
        const tip = new T.Mesh(new T.SphereGeometry(rr * 0.42, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), blk); tip.scale.set(1.1, 1.4, 1); tip.position.y = L0 + rr * 1.0; orb.add(tip);   // the black nose cap
        const ws = new T.Shape(), W = R * 1.9; ws.moveTo(-rr * 0.9, 0); ws.lineTo(-W, 0); ws.lineTo(-W * 0.98, L0 * 0.08); ws.lineTo(-W * 0.42, L0 * 0.4); ws.lineTo(-rr * 0.95, L0 * 0.7); ws.lineTo(rr * 0.95, L0 * 0.7); ws.lineTo(W * 0.42, L0 * 0.4); ws.lineTo(W * 0.98, L0 * 0.08); ws.lineTo(W, 0); ws.lineTo(rr * 0.9, 0);   // the double-delta planform
        const wing = new T.Mesh(new T.ExtrudeGeometry(ws, { depth: R * 0.08, bevelEnabled: false }), wht); wing.position.z = -rr * 0.55; orb.add(wing);
        const belly = new T.Mesh(new T.ExtrudeGeometry(ws, { depth: R * 0.05, bevelEnabled: false }), blk); belly.position.z = -rr * 0.6 - R * 0.05; belly.scale.set(1.01, 1.01, 1); orb.add(belly);
        const fb = new T.Mesh(new T.CylinderGeometry(rr * 1.01, rr * 1.06, L0 * 0.98, 20, 1, true, Math.PI * 0.75, Math.PI * 0.5), blk); fb.position.y = L0 / 2; orb.add(fb);
        const fin = new T.Mesh(new T.BoxGeometry(R * 0.08, L0 * 0.28, R * 1.1), wht); fin.position.set(0, L0 * 0.14, rr * 1.2); orb.add(fin);
        for (let i = 0; i < 3; i++) { const b = new T.Mesh(new T.CylinderGeometry(rr * 0.12, rr * 0.3, rr * 0.5, 12, 1, true), nozM); b.position.set((i - 1) * rr * 0.55, -rr * 0.2, i === 1 ? rr * 0.35 : 0); orb.add(b); }
        const ofl = rkFlame(T, rr * 0.8, H * 0.32, "h"); ofl.position.y -= rr * 0.4; orb.add(ofl);
        orb.position.set(0, base + R * 0.2, R + rr * 1.05); root.add(orb); rig.orbiter = orb; rig.orbiterFlame = ofl;
        rig.slotY = base + L0 * 0.55; rig.noseKind = "orbiter";
        rig.stages[0].flame.material.uniforms.uP.value = 0; rig.stages[0].flame.visible = false;   // the tank has no engines: the orbiter's three do the work
      }
      top.position.y = 0; root.add(top); rig.top = top; rig.topY = y;
      // strap-on boosters
      const nb = d.boosters || 0;
      if (nb) {
        const br = d.full ? R : shuttle ? R * 0.42 : d.taper ? R * 0.55 : R * (nb > 4 ? 0.32 : 0.45), bh = d.full ? coreH * (d.key === "falconheavy" ? 0.68 : 1) : shuttle ? coreH * 0.92 : d.bh ? coreH * d.bh : coreH * (nb > 4 ? 0.42 : 0.6);
        const bm = d.srb ? new T.MeshStandardMaterial({ color: d.srb, roughness: 0.5 }) : body;
        for (let i = 0; i < nb; i++) {
          const g = new T.Group(), inner = new T.Group(); g.add(inner);
          const geo = d.taper ? new T.CylinderGeometry(br * 0.32, br * 1.05, bh, 24) : new T.CylinderGeometry(br, br, bh, 24);
          const m = new T.Mesh(geo, bm); m.position.y = base + bh / 2; inner.add(m);
          const cone = new T.Mesh(new T.ConeGeometry(d.taper ? br * 0.32 : br, d.taper ? br * 0.8 : br * 2.2, 24), bm); cone.position.y = base + bh + (d.taper ? br * 0.4 : br * 1.1); inner.add(cone);
          const bell = new T.Mesh(new T.CylinderGeometry(br * 0.35, br * 0.75, br * 0.9, 16, 1, true), nozM); bell.position.y = base - br * 0.3; inner.add(bell);
          const fl = rkFlame(T, br * 0.85, H * (d.bfuel === "s" ? 0.45 : 0.35), d.bfuel || d.fuel); fl.position.y += base - br * 0.7; inner.add(fl);
          let a, dist;
          if (nb === 2) { a = i ? 0 : Math.PI; dist = R + br * 1.02; } else { a = i / nb * Math.PI * 2 + (nb === 9 ? 0.2 : 0); dist = R + br * (d.taper ? 0.75 : 0.98); }
          if (shuttle) { a = i ? 0 : Math.PI; dist = R + br * 1.1; }
          const p = new T.Vector3(Math.cos(a) * dist, 0, Math.sin(a) * dist); g.position.copy(p);
          const bfins = [];
          if (d.full && d.gridFins) for (let k = 0; k < 4; k++) { const fa = k * Math.PI / 2 + Math.PI / 4, pv = new T.Group(); pv.position.set(Math.cos(fa) * br, base + bh * 0.94, Math.sin(fa) * br); pv.rotation.y = -fa;
            const gf = new T.Mesh(new T.BoxGeometry(br * 0.08, br * 0.55, br * 0.5), dark); gf.position.set(br * 0.05, -br * 0.2, 0); pv.add(gf); inner.add(pv); bfins.push(pv); }
          const legs = [];
          if (d.full && d.legs) for (let k = 0; k < 4; k++) { const la = k * Math.PI / 2 + Math.PI / 4, pv = new T.Group(), ll = bh * 0.26; pv.position.set(Math.cos(la) * br * 1.03, base + bh * 0.015, Math.sin(la) * br * 1.03); pv.rotation.y = -la;
            const leg = new T.Mesh(new T.BoxGeometry(br * 0.16, ll, br * 0.26), dark); leg.position.set(br * 0.06, ll / 2, 0); pv.add(leg); pv.userData.len = ll; inner.add(pv); legs.push(pv); }
          root.add(g); rig.boosters.push({ g, inner, base: p.clone(), dir: new T.Vector3(Math.cos(a), 0, Math.sin(a)), flame: fl, h: bh, r: br, legs, fins: bfins });
        }
      }
      // all plumes in one list for ignition
      rig.flames = [rig.stages[0].flame, ...rig.boosters.map(b => b.flame)]; if (rig.orbiterFlame) rig.flames.push(rig.orbiterFlame);
      return rig;
    }
    // the pad each rocket stands on; returns moving parts for the countdown
    function buildPad(T, d, rig) {
      const U = RK.U, H = rig.H, R = Math.max(rig.R, 0.4), g = new T.Group(), anim = [];
      const conc = new T.MeshStandardMaterial({ color: 0x6f7076, roughness: 0.95 }), red = new T.MeshStandardMaterial({ color: 0xb4442e, roughness: 0.65 }), steel = new T.MeshStandardMaterial({ color: 0x9aa3ae, metalness: 0.6, roughness: 0.4 }), yel = new T.MeshStandardMaterial({ color: 0xe0a030, roughness: 0.5 });
      const bw = Math.max(R * 7, 5 + H * 0.12);
      const deck = new T.Mesh(new T.BoxGeometry(bw, 1.2, bw), conc); deck.position.y = -0.6; g.add(deck);
      const trench = new T.Mesh(new T.BoxGeometry(R * 2.6, 1.24, bw * 0.95), new T.MeshStandardMaterial({ color: 0x2a2c30, roughness: 1 })); trench.position.y = -0.6; g.add(trench);
      const pt = d.pad;
      if (pt === "simple_table") { const c = new T.Mesh(new T.ConeGeometry(R * 1.1, R * 0.8, 20), steel); c.position.y = R * 0.1; g.add(c); }
      else if (pt === "tulip") {
        for (let i = 0; i < 4; i++) { const ct = new T.Group(); ct.rotation.y = i * Math.PI / 2 + Math.PI / 4; const pv = new T.Group(); pv.position.set(R * 2.4, 0, 0);
          const arm = new T.Mesh(new T.BoxGeometry(0.25 + R * 0.12, H * 0.3, 0.3 + R * 0.12), red); arm.position.set(-R * 0.5, H * 0.15, 0); arm.rotation.z = 0.2; pv.add(arm); ct.add(pv); g.add(ct); anim.push({ type: "tulip", o: pv }); }
      } else if (pt === "gantry" || pt === "umbilical" || pt === "mlp" || pt === "lut" || pt === "shuttle") {
        const big = pt === "lut" || pt === "shuttle", tw = Math.max(1.2, R * (big ? 1.4 : 1.2)), th = H * (big ? 1.08 : 1.02);
        const tower = rkLattice(T, tw, th, pt === "gantry" || big ? red : steel); const tx = -(R * (pt === "shuttle" ? 2.3 : 1.6) + tw * 0.8);
        tower.position.set(tx, 0, 0); g.add(tower); rig.beacon = tower.userData.beacon;
        const arms = big ? 6 : 3;
        for (let i = 1; i <= arms; i++) { const pv = new T.Group(), len = Math.abs(tx) - R * 0.9; pv.position.set(tx + tw / 2, th * (big ? i / (arms + 1) : [0.35, 0.62, 0.84][i - 1]), 0);
          const arm = new T.Mesh(new T.BoxGeometry(len, 0.2 + R * 0.05, 0.3 + R * 0.08), big ? steel : yel); arm.position.x = len / 2; pv.add(arm); g.add(pv); anim.push({ type: "swing", o: pv, k: i / arms }); }
      } else if (pt === "milkstool") {
        const sh = H * 0.28, top = new T.Mesh(new T.BoxGeometry(R * 2.8, 0.4, R * 2.8), red); top.position.y = sh; g.add(top);
        for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = new T.Mesh(new T.CylinderGeometry(0.2 + R * 0.05, 0.3 + R * 0.06, sh, 10), red); l.position.set(sx * R * 1.2, sh / 2, sz * R * 1.2); g.add(l); }
        rig.lift = sh + 0.2;
        const tower = rkLattice(T, R * 1.3, H * 1.25 + sh, red); tower.position.set(-R * 3.2, 0, 0); g.add(tower); rig.beacon = tower.userData.beacon;
        for (let i = 1; i <= 4; i++) { const pv = new T.Group(), len = R * 2.4; pv.position.set(-R * 2.6, sh + H * i / 5, 0); const arm = new T.Mesh(new T.BoxGeometry(len, 0.3, 0.4), steel); arm.position.x = len / 2; pv.add(arm); g.add(pv); anim.push({ type: "swing", o: pv, k: i / 4 }); }
      } else if (pt === "heavy_truss") {
        for (const s of [-1, 1]) { const t = rkLattice(T, R * 0.7, H * 1.02, steel); const pv = new T.Group(); pv.position.set(s * R * 2.4, 0, 0); pv.add(t); g.add(pv); anim.push({ type: "roll", o: pv, s }); }
      } else if (pt === "strongback") {
        const pv = new T.Group(); pv.position.set(-R * 1.7, 0.2, 0); const sb = rkLattice(T, Math.max(0.6, R * 0.55), H * 0.96, steel); pv.add(sb);
        for (const k of [0.3, 0.62, 0.88]) { const cr = new T.Mesh(new T.TorusGeometry(R * 1.15, 0.08 + R * 0.04, 8, 20, Math.PI), yel); cr.rotation.x = Math.PI / 2; cr.rotation.z = -Math.PI / 2; cr.position.set(R * 1.7, H * k, 0); pv.add(cr); }
        g.add(pv); anim.push({ type: "strongback", o: pv }); rig.beacon = sb.userData.beacon;
      } else if (pt === "mechazilla") {
        const th = H * 1.18, tw = R * 1.1, tx = -R * 2.6, tower = rkLattice(T, tw, th, steel); tower.position.set(tx, 0, 0); g.add(tower); rig.beacon = tower.userData.beacon;
        const olm = new T.Mesh(new T.CylinderGeometry(R * 1.45, R * 1.6, H * 0.16, 24, 1, true), new T.MeshStandardMaterial({ color: 0x3a3f48, metalness: 0.6, roughness: 0.5, side: T.DoubleSide })); olm.position.y = H * 0.08; g.add(olm);
        for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = new T.Mesh(new T.BoxGeometry(R * 0.3, H * 0.16, R * 0.3), steel); l.position.set(sx * R * 1.3, H * 0.08, sz * R * 1.3); g.add(l); }
        rig.lift = H * 0.16;
        const carr = new T.Group(); carr.position.set(tx + tw / 2, H * 0.72, 0); g.add(carr); rig.chopCarriage = carr; rig.chop = [];
        for (const s of [-1, 1]) { const pv = new T.Group(); pv.position.set(0, 0, s * R * 0.9); const ch = new T.Mesh(new T.BoxGeometry(R * 3.4, R * 0.35, R * 0.3), yel); ch.position.x = R * 1.7; pv.add(ch); pv.rotation.y = s * 0.5; carr.add(pv); rig.chop.push({ pv, s }); }
      }
      rig.lift = rig.lift || 0;
      return { g, anim };
    }
