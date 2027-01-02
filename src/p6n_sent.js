    // =====================================================
    // 9n. LEVELS SENT BACK BY THE PROBES (2026-12-26): before our own ship flies, some levels of the history act and of the building act
    //     are played by the rule of a real place a probe or a telescope had just seen. No made-up beings here: this part is true history.
    //     [levels of the story, place, year, who saw it, what it saw]
    // =====================================================
    const SENT = [
      [[8], "venus", 1962, L("매리너 2호"), L("금성이 아주 뜨거운 곳이라는 것을 알아냈어요. 하늘은 산성 구름으로 덮여 있어요.")],
      [[21], "belt", 1972, L("파이어니어 10호"), L("처음으로 소행성대를 지나갔어요. 걱정과 달리 바위들은 서로 멀리 떨어져 있었어요.")],
      [[23], "jupiter", 1973, L("파이어니어 10호"), L("처음으로 목성 곁을 지나갔어요. 커다란 폭풍이 쉬지 않고 돌고 있어요.")],
      [[25], "saturn", 1979, L("파이어니어 11호"), L("처음으로 토성 곁을 지나갔어요. 고리는 쉬지 않고 토성을 돌아요.")],
      [[27], "uranus", 1986, L("보이저 2호"), L("천왕성은 옆으로 누운 채 태양을 돌아요. 그래서 이 판도 옆으로 떨어져요.")],
      [[29], "orion", 1995, L("허블 우주망원경"), L("가스 구름 속에서 이제 막 태어나는 별들을 보여 주었어요.")],
      [[33], "titan", 2005, L("카시니와 하위헌스"), L("하위헌스가 짙은 구름을 뚫고 타이탄에 내려앉았어요. 이곳에는 메탄 비가 내려요.")],
      [[36], "charon", 2015, L("뉴허라이즌스"), L("명왕성 곁을 지나며 가장 큰 달 카론의 협곡과 붉은 북극을 찍었어요.")],
      [[38], "trappist", 2017, L("스피처 우주망원경"), L("행성이 별 앞을 지날 때마다 별빛이 어두워져요. 이렇게 일곱 행성을 확인했어요.")],
      [[42], "stephan", 2022, L("제임스 웹 우주망원경"), L("모여 있는 다섯 은하를 적외선으로 찍었어요. 웹이 처음 공개한 사진 가운데 하나예요.")],
      [[45], "tarantula", 2022, L("제임스 웹 우주망원경"), L("먼지에 가려 있던 어린 별 수천 개를 드러냈어요.")],
      [[48], "m74", 2022, L("제임스 웹 우주망원경"), L("나선팔을 따라 이어진 가느다란 먼지 줄기를 찍었어요.")],
      [[51], "sn1987a", 2023, L("제임스 웹 우주망원경"), L("폭발한 별 둘레에서 구슬처럼 빛나는 고리를 찍었어요.")],
      [[54], "whirlpool", 2023, L("제임스 웹 우주망원경"), L("소용돌이치는 팔을 따라 새 별이 태어나는 모습을 찍었어요.")],
      [[57], "ngc1365", 2023, L("제임스 웹 우주망원경"), L("커다란 막대가 가스와 먼지를 한가운데로 몰아넣는 모습을 적외선으로 찍었어요.")]
    ].filter(x => DEST_MAP[x[1]]);
    // places a space telescope showed in the years of the history without a level of their own (v7.1 has fewer levels): the level after which their picture is known
    const SENT_SHOT = { crab: 29, etacar: 29, m29: 30, ngc2392: 31, m4: 32, v838: 32, helix: 33 };
    const SENT_AT = {}; for (const x of SENT) for (const l of x[0]) SENT_AT[l] = { id: x[1], year: x[2], by: x[3], text: x[4], first: l === x[0][0] };
    let sentTry = null;   // test build: the story level to play
    // which story level comes next: 1-40 history, 41-60 building the ship
    const storyLevel = () => { const v = save.voy; return !v ? 0 : ALL_OPEN && v.act === 3 && save.level <= STORY_LV ? save.level : v.act === 1 ? v.hi + 1 : v.act === 2 ? VOY_H_TOTAL + partsDone(v) + 1 : 0; };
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
      const d = DEST_MAP[S.id], b = cfg.world && BEING_OF[cfg.world] && BEINGS[BEING_OF[cfg.world]], tip = b ? b.tip : cfg.mission ? MISSION_TIP[cfg.mission.kind] : placeTip(cfg.world);
      setTimeout(() => showStory({ year: L`${S.year}년 · ${S.by}`, title: d.name, body: d, text: S.text, extra: tip || "", btn: L("퍼즐 시작") }), 900);
    }
