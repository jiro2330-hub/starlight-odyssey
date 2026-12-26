    // =====================================================
    // 9n. LEVELS SENT BACK BY THE PROBES (2026-12-26): before our own ship flies, some levels of the history act and of the building act
    //     are played by the rule of a real place a probe or a telescope had just seen. No made-up beings here: this part is true history.
    //     [levels of the story, place, year, who saw it, what it saw]
    // =====================================================
    const SENT = [
      [[8], "venus", 1962, L("매리너 2호"), L("금성이 아주 뜨거운 곳이라는 것을 알아냈어요. 하늘은 산성 구름으로 덮여 있어요.")],
      [[24, 26], "belt", 1972, L("파이어니어 10호"), L("처음으로 소행성대를 지나갔어요. 걱정과 달리 바위들은 서로 멀리 떨어져 있었어요.")],
      [[29, 31], "jupiter", 1973, L("파이어니어 10호"), L("처음으로 목성 곁을 지나갔어요. 커다란 폭풍이 쉬지 않고 돌고 있어요.")],
      [[36], "saturn", 1979, L("파이어니어 11호"), L("처음으로 토성 곁을 지나갔어요. 고리는 쉬지 않고 토성을 돌아요.")],
      [[41], "uranus", 1986, L("보이저 2호"), L("천왕성은 옆으로 누운 채 태양을 돌아요. 그래서 이 판도 옆으로 떨어져요.")],
      [[42], "halley", 1986, L("조토"), L("약 76년 만에 돌아온 핼리 혜성에 다가가 가스를 뿜는 핵을 찍었어요.")],
      [[44], "neptune", 1989, L("보이저 2호"), L("지금까지 해왕성을 찾아간 탐사선은 보이저 2호뿐이에요. 바람이 아주 세차요.")],
      [[53], "orion", 1995, L("허블 우주망원경"), L("가스 구름 속에서 이제 막 태어나는 별들을 보여 주었어요.")],
      [[54], "crab", 1995, L("허블 우주망원경"), L("폭발한 별의 잔해 한가운데에서 별 하나가 1초에 약 30번 돌고 있어요.")],
      [[55], "etacar", 1996, L("허블 우주망원경"), L("크게 폭발한 별이 내뿜은 두 덩어리 구름을 또렷하게 찍었어요.")],
      [[56], "sirius", 1997, L("히파르코스"), L("별까지의 거리를 정밀하게 쟀어요. 시리우스는 두 별이 서로를 도는 별이에요.")],
      [[59], "m29", 1997, L("허블 우주망원경"), L("두 별이 내뿜은 가스가 나비 날개처럼 펼쳐진 모습을 찍었어요.")],
      [[63], "ngc2392", 2000, L("허블 우주망원경"), L("별이 벗어 던진 가스가 갈기처럼 둘러 있는 모습을 찍었어요.")],
      [[64], "m4", 2002, L("허블 우주망원경"), L("식어 가는 늙은 별들을 찾아 이 별무리의 나이를 쟀어요.")],
      [[66], "v838", 2002, L("허블 우주망원경"), L("갑자기 밝아진 별빛이 둘레의 먼지에 차례로 닿는 모습을 몇 해 동안 지켜봤어요.")],
      [[69], "titan", 2005, L("카시니와 하위헌스"), L("하위헌스가 짙은 구름을 뚫고 타이탄에 내려앉았어요. 이곳에는 메탄 비가 내려요.")],
      [[71], "hyperion", 2005, L("카시니"), L("구멍투성이 달을 가까이에서 찍었어요. 도는 방향이 자꾸 바뀌는 달이에요.")],
      [[72], "janus", 2006, L("카시니"), L("거의 같은 길을 도는 두 달이 또 한 번 자리를 바꿨어요.")],
      [[74], "pan", 2007, L("카시니"), L("고리 틈새를 도는 작은 달의 허리에 둥근 테가 있다는 것을 보여 주었어요.")],
      [[75], "helix", 2007, L("스피처 우주망원경"), L("늙은 별이 겹겹이 벗어 놓은 가스를 적외선으로 찍었어요.")],
      [[81, 82], "67p", 2014, L("로제타"), L("혜성에 도착해 함께 날면서 가스와 먼지가 뿜어 나오는 모습을 지켜봤어요.")],
      [[84, 85], "charon", 2015, L("뉴허라이즌스"), L("명왕성 곁을 지나며 가장 큰 달 카론의 협곡과 붉은 북극을 찍었어요.")],
      [[91], "trappist", 2017, L("스피처 우주망원경"), L("행성이 별 앞을 지날 때마다 별빛이 어두워져요. 이렇게 일곱 행성을 확인했어요.")],
      [[101, 102], "stephan", 2022, L("제임스 웹 우주망원경"), L("모여 있는 다섯 은하를 적외선으로 찍었어요. 웹이 처음 공개한 사진 가운데 하나예요.")],
      [[104, 105], "tarantula", 2022, L("제임스 웹 우주망원경"), L("먼지에 가려 있던 어린 별 수천 개를 드러냈어요.")],
      [[115, 116], "sn1987a", 2023, L("제임스 웹 우주망원경"), L("폭발한 별 둘레에서 구슬처럼 빛나는 고리를 찍었어요.")],
      [[111, 113], "m74", 2022, L("제임스 웹 우주망원경"), L("나선팔을 따라 이어진 가느다란 먼지 줄기를 찍었어요.")],
      [[119], "whirlpool", 2023, L("제임스 웹 우주망원경"), L("소용돌이치는 팔을 따라 새 별이 태어나는 모습을 찍었어요.")],
      [[121], "ngc1365", 2023, L("제임스 웹 우주망원경"), L("커다란 막대가 가스와 먼지를 한가운데로 몰아넣는 모습을 적외선으로 찍었어요.")]
    ].filter(x => DEST_MAP[x[1]]);
    const SENT_AT = {}; for (const x of SENT) for (const l of x[0]) SENT_AT[l] = { id: x[1], year: x[2], by: x[3], text: x[4], first: l === x[0][0] };
    let sentTry = null;   // test build: the story level to play
    // which story level comes next: 1-98 history, 99-122 building the ship
    const storyLevel = () => { const v = save.voy; return !v ? 0 : ALL_OPEN && v.act === 3 && save.level <= 122 ? save.level : v.act === 1 ? v.hi + 1 : v.act === 2 ? VOY_H_TOTAL + v.part * PART_LV + v.done + 1 : 0; };
    function sentFor(level, dest) {
      if (sentTry != null) return SENT_AT[sentTry] || null;
      if (level !== save.level || !dest || dest.id !== "earth" && dest.id !== "moon" || level % 10 === 0) return null;
      try { return SENT_AT[storyLevel()] || null; } catch (_) { return null; }   // the story is not set up yet
    }
    // the first meeting with a rule is a gentle one
    const SENT_K = { layers: 0.8, catch: 0.8, ripen: 0.85, ferry: 1.2, sweep: 1.25, moons: 1.15, tailrun: 1.5, rain: 1.32 };
    function sentEase(c) {
      for (const g of c.goals) {
        if (g.type === "alien") g.target = Math.max(1, Math.round(g.target * (SENT_K[c.world] || 0.95)));
        else if (g.type === "probe") g.target = c.probes = 1;
        else if (g.type === "lock") g.target = c.locks.length = Math.min(c.locks.length, 6);
        else if (g.type === "ice") { while (c.ice.length > 4 && c.ice.reduce((n, x) => n + (x[2] || 1), 0) > 13) c.ice.pop(); g.target = c.ice.reduce((n, x) => n + (x[2] || 1), 0); }
      }
      c.moves = Math.max(14, Math.min(30, c.moves + (c.world === "frost" ? 2 : -1)));
    }
    const sentDest = () => cfg && cfg.sent ? DEST_MAP[cfg.sent.id] : curDest();   // whose sky and name the level shows
    function sentIntro() {
      const S = cfg.sent; if (!S || !S.first || storyOff() || save.seenWorld["s_" + S.id]) return; save.seenWorld["s_" + S.id] = 1; persistSave();
      const d = DEST_MAP[S.id], b = cfg.world && BEING_OF[cfg.world] && BEINGS[BEING_OF[cfg.world]], tip = b ? b.tip : cfg.mission ? MISSION_TIP[cfg.mission.kind] : WORLD_TIPS[cfg.world];
      setTimeout(() => showStory({ year: L`${S.year}년 · ${S.by}`, title: d.name, body: d, text: S.text, extra: tip || "", btn: L("퍼즐 시작") }), 900);
    }
