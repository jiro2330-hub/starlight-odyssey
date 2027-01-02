
    // =====================================================
    // 5. LEVEL GENERATOR (deterministic per level)
    // =====================================================
    const SHAPES = {
      full: ["########", "########", "########", "########", "########", "########", "########", "########"],
      corners: ["..####..", ".######.", "########", "########", "########", "########", ".######.", "..####.."],
      hourglass: ["########", "########", ".######.", "..####..", "..####..", ".######.", "########", "########"],
      donut: ["########", "########", "########", "###..###", "###..###", "########", "########", "########"],
      twin: ["########", "########", "###..###", "###..###", "###..###", "###..###", "########", "########"],
      cross: ["..####..", "..####..", "########", "########", "########", "########", "..####..", "..####.."],
      arch: ["########", "########", "########", "########", "########", "###..###", "##....##", "##....##"],
      diamond: ["...##...", "..####..", ".######.", "########", "########", ".######.", "..####..", "...##..."]
    };
    // boards drawn for particular places (picked often there, never elsewhere)
    const WORLD_SHAPES = {
      crater: ["..####..", ".######.", "########", "########", "########", "########", ".######.", "..####.."],
      belt: ["##.#####", "########", "#####.##", "########", "########", ".#######", "########", "####.###"],
      band: ["########", "########", "########", ".######.", ".######.", "########", "########", "########"],
      ring: ["..####..", ".######.", "########", "###..###", "###..###", "########", ".######.", "..####.."],
      tilt: ["######..", "#######.", "########", "########", "########", "########", ".#######", "..######"],
      binary: ["###..###", "########", "########", "########", "########", "########", "########", "###..###"],
      nebula: ["..##.##.", ".#######", "########", "#######.", ".#######", "########", ".######.", "..##.##."],
      lens: ["..####..", ".######.", "########", "########", "########", "########", ".######.", "..####.."],
      core: ["########", "########", "########", "###..###", "###..###", "########", "########", "########"]
    };
    // the puzzle rule each place adds (from level 4 on)
    const WORLD_OF = {
      ceres: "well", europa: "crackle", enceladus: "geyser", titan: "rain", triton: "opposite", halley: "tailrun",
      ltt9779: "mirror", mycn18: "sandglass", cartwheel: "ripple", hd189733: "gale", kelt9: "heat", k218: "lure", k2141: "lava", pso318: "lantern", wasp12: "tug", veil: "thread", bubble: "bubble", rspup: "echo", blackeye: "dustring",
      pds70: "feed", hd80606: "tide", hr8799: "quad", lhs1140: "slide", ic63: "paint", westerlund2: "cradle", m82: "jet", stephan: "order", hoag: "runner", abell2218: "lens",
      proxima: "flare", kepler16: "suns", tres2: "seek", wasp76: "melt", wasp107: "puff", helix: "layers", m13: "power", cena: "charge", m101: "spiral", mice: "herd",
      gj367: "forge", osiris: "timer", betapic: "whirl", toi178: "rhythm", etacar: "balance", v838: "dye", m15: "clump", dcluster: "bridge", ngc1300: "bar", pera: "vine",
      wasp17: "beam", kepler452: "recipe", kepler51: "streak", kepler90: "rooms", trifid: "lane", sn1987a: "catch", tuc47: "sort", m74: "phantom", m83: "chain", arp273: "petal",
      psrb1257: "ash", ngc2392: "socket", m29: "flap", tarantula: "trail", m4: "ripen", ngc1365: "variety", charon: "ferry", hyperion: "dice", janus: "moons", pan: "sweep", hartley2: "seesaw",   // new places with a rule and a being of their own (p6f_beings.js)
      moon: "lowgrav", venus: "cloud",
      uranus: "gravR", miranda: "gravR", ariel: "gravR", umbriel: "gravR", titania: "gravR", oberon: "gravR",
      neptune: "gravL",
      cygx1: "blackhole", sgrA: "blackhole", m87: "blackhole",
      // stars that have another star beside them; stars whose planets were found by the star's wobble; two whose planets cross in front of them
      alphacen: "binary", sirius: "binary", polaris: "binary", fomalhaut: "binary",
      barnard: "wobble", epseri: "wobble", "51peg": "wobble", muara: "wobble", upsand: "wobble", "42dra": "wobble", gamcep: "wobble", "14and": "wobble", "8umi": "wobble",
      "55cnc": "transit", trappist: "transit", vega: "skyturn", betelgeuse: "fog",
      // pulsars: Crab, Vela, the first one ever found (in the Little Fox), Centaurus X-3, and the double pulsar in Puppis
      crab: "pulsar", "con-Vel": "pulsar", "con-Vul": "pulsar", "con-Cen": "pulsar", "con-Pup": "pulsar",
      // places where dark matter gave itself away: the Coma cluster, the dwarf galaxies in these constellations, spinning galaxies
      "con-Com": "dark", "con-Scl": "dark", "con-For": "dark", "con-Sex": "dark", "con-Car": "dark", "con-Dra": "dark", "con-Leo": "dark", andromeda: "dark", m33: "dark", sombrero: "dark",
      "con-Cru": "fog", whirlpool: "vortex", antennae: "vortex", omegacen: "wormhole", cmb: "wormhole", "con-Eri": "wormhole", "con-Cyg": "wormhole"
    };
    const WORLD_SHAPE_OF = { lowgrav: ["crater"], drift: ["belt"], vortex: ["band", "full"], conveyor: ["ring"], gravR: ["tilt"], gravL: ["tilt"], binary: ["binary"], fog: ["nebula", "lens"], blackhole: ["lens", "full"], wobble: ["full", "tilt", "band"], pulsar: ["full", "corners"], transit: ["full"], sunpath: ["full", "belt"], cloud: ["full", "corners"] };
    function worldOf(d) {
      if (d && d.id === "unknown") return unkPlan(unkNo(), save.voy.unkIn ? save.voy.done : 0).world;
      if (!d) return null;
      if (WORLD_OF[d.id]) return WORLD_OF[d.id];
      if (d.zi === 2) return "drift";
      if (d.zi === 3) return "vortex";
      if (d.zi === 4) return "conveyor";
      if (d.zi === 6) return "frost";
      if (d.zi === 7) return "binary";
      if (d.zi === 9) return "sunpath";
      if (d.zi === 8 || d.zi === 10) return d.order % 3 === 2 ? "frost" : "skyturn";
      if (d.zi >= 11 && d.id !== "pleiades") return "fog";
      return null;
    }
    const FAR_RULES = ["pulsar", "transit", "sunpath", "skyturn", "wobble", "frost", "dark", "wormhole", "mirror", "sandglass", "ripple", "gale", "heat", "lure", "lava", "lantern", "tug", "thread", "bubble", "echo", "dustring", "feed", "tide", "quad", "slide", "paint", "cradle", "jet", "order", "runner", "lens", "flare", "suns", "seek", "melt", "puff", "layers", "power", "charge", "spiral", "herd", "forge", "timer", "whirl", "rhythm", "balance", "dye", "clump", "bridge", "bar", "vine", "beam", "recipe", "streak", "rooms", "lane", "catch", "sort", "phantom", "chain", "petal", "ash", "socket", "flap", "trail", "ripen", "variety", "ferry", "dice", "moons", "sweep", "seesaw", "well", "crackle", "geyser", "rain", "opposite", "tailrun"];
    const FAR_MOVES = { pulsar: -1, transit: -2, sunpath: -1, dark: 1, skyturn: -2, wobble: -5, wormhole: -1, mirror: 2, sandglass: 3, ripple: 3, gale: 1, heat: 2, lure: 5, lava: 1, lantern: 2, tug: 3, thread: 1, bubble: -1, echo: 2, dustring: -2, feed: 2, tide: 1, quad: 1, slide: 5, paint: -1, cradle: 1, jet: 0, order: 1, runner: 2, lens: 0, flare: -3, suns: 2, seek: 3, melt: 0, puff: 2, layers: 4, power: 1, charge: -2, spiral: 1, herd: 3, forge: 1, timer: 0, whirl: 1, rhythm: 3, balance: 0, dye: 0, clump: 2, bridge: 2, bar: 0, vine: 0, beam: 2, recipe: 1, streak: 2, rooms: 1, lane: 2, catch: 1, sort: 1, phantom: 3, chain: 1, petal: 2, ash: 1, socket: 3, flap: -1, trail: 1, ripen: 1, variety: 0, ferry: 1, dice: 1, moons: 1, sweep: 1, seesaw: 1, well: 1, crackle: 1, geyser: 1, rain: 1, opposite: 1, tailrun: 1 };
    const BEING_NEED = { mirror: 3, sandglass: 6, ripple: 4, gale: 7, heat: 3, lure: 3, lava: 16, lantern: 5, tug: 4, thread: 8, bubble: 4, echo: 44, dustring: 16, feed: 3, tide: 5, quad: 9, slide: 3, paint: 7, cradle: 5, jet: 12, order: 16, runner: 5, lens: 34, flare: 7, suns: 4, seek: 5, melt: 8, puff: 5, layers: 10, power: 6, charge: 4, spiral: 8, herd: 4, forge: 9, timer: 7, whirl: 4, rhythm: 5, balance: 4, dye: 95, clump: 7, bridge: 3, bar: 11, vine: 30, beam: 9, recipe: 4, streak: 6, rooms: 6, lane: 13, catch: 15, sort: 5, phantom: 16, chain: 18, petal: 6, ash: 5, socket: 7, flap: 23, trail: 11, ripen: 26, variety: 8, ferry: 12, dice: 7, moons: 9, sweep: 12, seesaw: 31, well: 44, crackle: 80, geyser: 11, rain: 17, opposite: 16, tailrun: 39 };   // pairs woken, seeds home, riders gone   // evens out how often a simple bot clears the same levels
    let placeTry = null;   // like bossTry: the lab and the tests ask for one rule
    const WORLD_TIPS = {
      pulsar: L("펄서: 빛기둥이 한 수마다 옮겨 다녀요. 빛이 비치는 가로 네 줄에서만 천체를 옮길 수 있어요."),
      transit: L("행성 그림자: 행성이 별 앞을 지나가요. 그림자에 가린 세로 두 줄은 옮길 수 없고, 한 수마다 옆으로 가요."),
      sunpath: L("태양의 길: 태양이 이 별자리를 지나가요. 빛에 묻힌 세로 두 줄은 옮길 수 없고, 한 수마다 옆으로 가요."),
      skyturn: L("도는 하늘: 세 수마다 하늘이 돌아 떨어지는 방향이 바뀌어요. 화살표가 지금 방향이에요."),
      wobble: L("흔들리는 별: 화살표 줄이 한 수마다 오른쪽으로 한 칸, 다음엔 왼쪽으로 한 칸 흔들려요."),
      mirror: L("거울 구름: 한쪽을 옮기면 반대쪽도 거울처럼 같이 움직여요. 마주 보는 비추 둘을 한 수에 함께 깨우세요."),
      sandglass: L("모래시계: 네 수마다 위아래가 뒤집혀요. 또르를 그 전에 아래 끝까지 보내세요."),
      ripple: L("충돌 물결: 세 수마다 고리가 한 칸씩 돌아요. 깨어난 파도리는 물결을 타고 나가요."),
      gale: L("유리 바람: 두 수마다 화살표 줄이 두 칸씩 밀려요. 바람에 박힌 뾰리 옆에서 천체를 터뜨리세요."),
      heat: L("뜨거운 낮: 옆에서 터뜨려 이글이의 불꽃을 모두 끄세요. 네 수마다 다시 뜨거워져요."),
      lure: L("따뜻한 바다: 몰랑이는 방금 맞춘 자리로 두 칸씩 헤엄쳐요. 동그란 샘까지 이끌어 주세요."),
      lava: L("용암 바다: 두 수마다 용암이 차올라요. 용암 바로 위에서 터뜨리면 식어요."),
      lantern: L("별 없는 밤: 깜박이 둘레와 방금 터뜨린 자리만 보여요. 깜박이 옆에서 천체를 터뜨리세요."),
      tug: L("끌어당기는 별: 동동이 옆에서 터뜨려 왼쪽 끝까지 보내세요. 세 수마다 모두 오른쪽으로 끌려가요."),
      thread: L("별실: 실로 이어진 두 천체는 함께 터져요."),
      bubble: L("가스 거품: 거품 옆에서 세 번 터뜨리면 거품이 터지며 둘레를 비워요."),
      echo: L("빛 메아리: 금빛 고리가 한 수마다 넓어져요. 고리 위에서 터뜨린 천체만 모여요."),
      dustring: L("거꾸로 도는 은하: 두 수마다 안팎의 고리가 반대로 돌아요. 가운데에서 터뜨려 먼지를 걷으세요."),
      feed: L("자라는 행성: 오물이가 떠올리는 천체를 바로 옆에서 터뜨려 먹이세요."),
      tide: L("혜성 같은 길: 별에 가까워진 동안에만 빼꼼이가 껍데기를 열어요. 그때 옆에서 터뜨리세요."),
      quad: L("네 행성의 춤: 네 구역에서 모두 터뜨리면 등불이 한 벌 켜져요. 세 수마다 구역이 자리를 바꿔요."),
      slide: L("얼음 세상: 쪼르르는 터뜨린 반대쪽으로 미끄러져요. 물웅덩이에 빠뜨려 주세요."),
      paint: L("유령 성운: 너울이는 한 수마다 한 칸씩 떠다니며 지나간 자리를 자기 천체로 바꿔요."),
      cradle: L("별 요람: 요람 칸에서 두 번 터뜨리면 특수 블록이 태어나고 요람이 옮겨 가요."),
      jet: L("은하 분수: 세 수마다 가운데 두 줄이 뿜어져 나가요. 금빛 고리를 두른 천체를 그 줄에 모아 두세요."),
      order: L("다섯 은하: 금빛 고리를 두른 천체를 차례대로 터뜨리세요."),
      runner: L("푸른 고리: 팽글이는 한 수마다 고리를 따라 세 칸씩 달려요. 옆에서 두 번 터뜨리세요."),
      lens: L("중력 렌즈: 한쪽 렌즈 안에서 터뜨리면 다른 렌즈의 같은 자리도 터져요."),
      flareAt: L("별의 불꽃: 새록이 옆에서 터뜨려 방패를 씌우세요. 세 수마다 표시된 줄로 불꽃이 지나가요."),
      suns: L("두 해의 하늘: 해바리 옆에서 터뜨려 노란 빛과 붉은 빛을 모두 받게 하세요."),
      seek: L("숨바꼭질: 숫자는 둘레 여덟 칸에 숨은 까망이의 수예요. 숨은 칸을 터뜨려 찾으세요."),
      melt: L("쇠 비: 방울이가 밤으로 넘어가 굳기 전에 옆에서 터뜨리세요."),
      puff: L("솜사탕 구름: 몽실이 옆에서 터뜨리면 가까운 친구에게 떠가요. 셋을 뭉치세요."),
      layers: L("겹겹 고리: 맨 바깥 고리부터 가스를 걷어 내세요."),
      power: L("별에게 보내는 편지: 한 수에 정해진 수만큼 터뜨리면 신호가 날아가요."),
      charge: L("블랙홀 제트: 가운데 열여섯 칸에서 터뜨려 힘을 모으세요."),
      spiral: L("바람개비: 금빛 고리를 두른 천체를 가운데 네 칸에 모아 두세요."),
      herd: L("은하 생쥐: 살금이는 맞춘 자리의 반대쪽으로 달아나요. 쥐구멍으로 몰아 주세요."),
      forge: L("쇠 두드리기: 넷 이상 맞추거나 2×2로 모아 특수 블록을 만드세요."),
      timer: L("흩어지는 날개: 숫자가 0이 되기 전에 나풀이 옆에서 터뜨리세요."),
      whirl: L("팽이 행성: 뱅그리는 한 수마다 둘레 여덟 칸을 돌려요. 옆에서 두 번 터뜨리세요."),
      rhythm: L("박자 맞추기: 딸랑이가 금빛으로 빛날 때 옆에서 터뜨리세요."),
      balance: L("두 갈래 폭발: 왼쪽과 오른쪽을 고르게 터뜨려 둘 다 가득 채우세요."),
      dye: L("붉게 물든 별: 세 수마다 고리를 두른 천체가 바뀌어요. 그때 이어서 터진 것만 모여요."),
      clump: L("빽빽한 별 무리: 같은 천체 일곱 개가 모서리로라도 맞닿으면 저절로 터져요."),
      bridge: L("별 무리 잇기: 터뜨린 칸에 불이 켜져요. 두 성단을 불빛으로 이으세요."),
      bar: L("도는 막대: 막대와 같은 방향으로 한 줄을 맞추세요."),
      vine: L("붉은 가스 실: 실이 덮인 칸에서 터뜨려 끊으세요. 끊지 못하면 크게 번져요."),
      beam: L("수정 구름: 수정이 옆에서 터뜨리면 빛이 나가요. 같은 줄의 수정이끼리 비추게 하세요."),
      recipe: L("새 땅 가꾸기: 금빛 고리와 하늘빛 고리의 천체를 아래 칸 수만큼 모으세요."),
      streak: L("솜털 행성: 세 수를 잇달아 보송이 옆에서 터뜨리세요."),
      rooms: L("여덟 방: 또각이가 서 있는 방에서 천체 다섯 개를 터뜨리세요."),
      lane: L("검은 먼지 띠: 띠를 사이에 둔 두 칸을 한꺼번에 터뜨리세요."),
      catch: L("먼저 온 신호: 빛나는 칸은 한 수 동안만 머물러요. 바로 터뜨려 잡으세요."),
      sort: L("가라앉는 별: 고리를 두른 천체를 가운데 열여섯 칸에 네 개 모으세요."),
      phantom: L("유령 은하: 보라 고리의 천체는 한 수 보이고 한 수 숨어요. 기억해서 터뜨리세요."),
      chain: L("이어지는 폭발: 한 수에 이어서 터진 것만 세요. 아래쪽을 노려 보세요."),
      petal: L("은하 장미: 분홍 꽃잎 다섯 칸에서 한 번씩 터뜨려 꽃을 피우세요."),
      ash: L("별의 재: 터뜨린 칸에 재가 남아요. 가로세로 세 칸씩 채워 새 행성을 만드세요."),
      socket: L("사자 갈기: 칸에 그려진 그림과 같은 천체를 바로 그 칸에서 터뜨리세요."),
      flap: L("나비 날개: 왼쪽은 위로, 오른쪽은 아래로 움직여요. 가운데에서 같은 천체를 만나게 하세요."),
      trail: L("별 거미의 실: 실이 지나는 칸을 터뜨려 풀면 거미가 달려가요."),
      ripen: L("나이 드는 별: 숫자가 클수록 많이 모여요. 5를 넘기면 사라지니 그 전에 터뜨리세요."),
      variety: L("소용돌이 솥: 한 수에 서로 다른 천체를 네 가지 이상 터뜨리세요."),
      ferry: L("강 건너기: 가로줄에서 터뜨린 만큼 배가 나아가요. 오른쪽 끝까지 보내세요."),
      dice: L("제멋대로 구르는 달: 위에 나온 모양대로 맞추세요. 모양은 한 수마다 바뀌어요."),
      moons: L("자리 바꾸는 두 달: 고리 길을 도는 달이 서 있는 칸에서 터뜨리세요."),
      sweep: L("고리 속 달: 판이 맞춘 자리로 날아가며 금빛 고리 천체를 쓸어 담아요."),
      seesaw: L("양쪽 분출: 위쪽 절반과 아래쪽 절반을 번갈아 맞추세요."),
      well: L("소금 자국: 터뜨린 칸에 짠물이 고여요. 세 수 안에 그 칸을 다시 터뜨리세요."),
      crackle: L("갈라지는 얼음: 금에 닿은 칸을 터뜨려 금을 뻗어 가세요."),
      geyser: L("얼음 물기둥: 빛나는 세로줄 맨 위 세 칸에 금빛 고리 천체를 두세요."),
      rain: L("메탄 비: 한 칸씩 떨어지는 빗방울을 그 칸에서 터뜨려 받으세요."),
      opposite: L("거꾸로 도는 달: 방금 맞춘 자리의 반대쪽, 밝은 곳에서 맞추세요."),
      tailrun: L("길어지는 꼬리: 같은 천체를 수마다 이어서 터뜨리세요."),
      frost: L("꽁꽁 언 곳: 세 수마다 표시된 두 칸이 얼어요. 먼저 없애면 막을 수 있어요."),
      dark: L("암흑 물질: 검은 천체는 색이 안 보이고 맞춰지지 않아요. 바로 옆에서 매치하면 정체가 드러나요."),
      wormhole: L("웜홀: 이론 속의 지름길이에요. 한 수마다 두 입구 위의 천체가 서로 자리를 바꿔요."),
      lowgrav: L("달의 약한 중력: 천체가 내려앉을 때 둥실 튀어 올라요. 군데군데 운석 구덩이가 파여 있어요."),
      cloud: L("산성 구름: 옆에서 매치하면 걷힙니다. 한 수 동안 하나도 못 걷으면 옆 천체로 번져요."),
      drift: L("떠도는 소행성: 운석이 한 수마다 옆 칸으로 한 칸씩 움직입니다."),
      vortex: L("폭풍 소용돌이: 한 수마다 소용돌이 안의 바깥 8칸이 시계 방향으로 한 칸씩 돕니다."),
      conveyor: L("고리 흐름: 화살표 줄은 한 수마다 오른쪽으로 한 칸씩 흘러갑니다."),
      gravR: L("기울어진 행성: 중력이 오른쪽을 향합니다. 천체가 왼쪽에서 들어와 오른쪽으로 쌓여요."),
      gravL: L("옆으로 당기는 중력: 천체가 오른쪽에서 들어와 왼쪽으로 쌓입니다."),
      binary: L("쌍성: 한 수마다 빛을 받는 쪽이 바뀝니다. 밝은 쪽 절반에서만 천체를 옮길 수 있어요."),
      fog: L("성운 안개: 안개 속 천체는 보이지 않아요. 안개 칸이나 바로 옆에서 매치하면 걷힙니다."),
      blackhole: L("블랙홀: 바로 옆에서 매치해 체력을 깎으세요. 세 수마다 주변 천체를 삼키고 회복합니다."),
      comet: L("보스 혜성: 바로 옆에서 매치해 체력을 깎으세요. 세 수마다 표시된 칸을 얼려요. 그 칸을 먼저 없애면 막아요."),
      asteroid: L("보스 소행성: 바로 옆에서 매치해 체력을 깎으세요. 세 수마다 표시된 칸에 바위를 떨어뜨리고, 절반을 깎으면 둘로 쪼개져요."),
      storm: L("보스 대폭풍: 바로 옆에서 매치해 체력을 깎으세요. 세 수마다 표시된 3×3을 돌리고 먼지로 덮어요."),
      flare: L("보스 플레어: 바로 옆에서 매치해 체력을 깎으세요. 세 수마다 표시된 줄의 색을 바꾸고 특수 블록을 꺼요."),
      volcano: L("보스 화산 위성: 바로 옆에서 매치해 체력을 깎으세요. 세 수마다 표시된 칸을 화산 가스로 덮어요."),
      magnetar: L("보스 마그네타: 바로 옆에서 매치해 체력을 깎으세요. 세 수마다 표시된 칸을 자기력 사슬로 묶어요.")
    };
    const placeTip = (w) => WORLD_TIPS[w === "flare" ? "flareAt" : w];   // "flare" is both a place's rule and a boss: each has its own words
    // ---------- bosses ----------
    // name, the bar's colour, what beating it says, and how much health it has next to the comet (from bot runs: the milder ones get more)
    const BOSS = {
      comet: { name: L("혜성"), hpName: L("혜성 체력"), down: L("혜성 격파!"), col: "#8FD4FF", hp: 1 },
      asteroid: { name: L("소행성"), hpName: L("소행성 체력"), down: L("소행성 분해!"), col: "#D8B48C", hp: 1 },
      storm: { name: L("대폭풍"), hpName: L("대폭풍 체력"), down: L("폭풍 소멸!"), col: "#E9A878", hp: 1.15 },
      flare: { name: L("플레어"), hpName: L("플레어 체력"), down: L("플레어 진정!"), col: "#FF8A54", hp: 1.25 },
      volcano: { name: L("화산 위성"), hpName: L("화산 위성 체력"), down: L("화산 진정!"), col: "#EBC95E", hp: 1.08 },
      magnetar: { name: L("마그네타"), hpName: L("마그네타 체력"), down: L("마그네타 진정!"), col: "#A9B4FF", hp: 1 },
      blackhole: { name: L("블랙홀"), hpName: L("블랙홀 체력"), down: L("블랙홀 봉인!"), col: "#F0A040", hp: 1 }
    };
    // Which boss: odd-numbered boss levels (10, 30, 50 ...) and even-numbered ones (20, 40, 60 ...) draw from two lists with nothing in
    // common, whatever place the player is at, so two bosses in a row are never the same. Black holes and magnetars only live beyond the solar system.
    const BOSS_ROTA = [
      { odd: ["comet", "storm"], even: ["asteroid", "flare", "volcano"] },                       // the solar system
      { odd: ["magnetar", "comet", "storm"], even: ["flare", "blackhole", "asteroid"] },         // among the stars
      { odd: ["magnetar", "storm"], even: ["blackhole", "flare"] }                               // far away
    ];
    let bossTry = null;   // set by the test build's lab and by the tests: the next level gets this boss
    function bossKindOf(level, dest) {
      const zi = dest ? dest.zi : 0, set = BOSS_ROTA[zi >= 11 ? 2 : zi >= 7 ? 1 : 0], i = Math.floor(level / 10) - 1;
      const list = i % 2 ? set.even : set.odd; return list[Math.floor(i / 2) % list.length];
    }
    // ---------- how many hits a rock or a slab of ice takes ----------
    // one new strength at a time: rocks 1 (level 9), 2 (40), 3 (90), 4 (150); ice 1 (3), 2 (26), 3 (110), 4 (170)
    const TOUGH = { rock: [9, 40, 90, 150], ice: [3, 26, 110, 170] };
    const TOUGH_SHOW = { 92: "rock", 112: "ice", 152: "rock", 172: "ice" };   // an easy level soon after each step shows the new one
    // Turns some of the pieces into tougher ones and leaves others out, so the hits in total stay what they were (a little fewer: hits on one spot are harder to get than the same hits spread out)
    function toughen(kind, list, level) {
      const [, , g3, g4] = TOUGH[kind]; if (level < g3 || !list.length) return list;
      const rng = mulberry32(level * 7727 + (kind === "rock" ? 11 : 29)), show = TOUGH_SHOW[level] === kind ? (level >= g4 ? 4 : 3) : 0;
      const p4 = level < g4 ? 0 : Math.min(0.2, 0.08 + (level - g4) / 1500), p3 = Math.min(0.28, 0.12 + (level - g3) / 1000);
      let left = list.reduce((n, x) => n + (x[2] || 1), 0); const out = [];
      for (const [r, c, h] of list) {
        if (left <= 0) break;
        const u = rng(), hp = Math.min(Math.max(1, Math.round(left)), show && out.length < 2 ? show : u < p4 ? 4 : u < p4 + p3 ? 3 : (h || 1));
        out.push([r, c, hp]); left -= [0, 1, 2, 3.5, 5][hp];
      }
      return out;
    }
    const SHAPE_KEYS = Object.keys(SHAPES);
    const MECH_INTRO = { 3: "ice", 9: "rock", 14: "probe", 19: "lock", 61: "color6" }, COLOR6_LV = 61;
    const MECH_TIPS = {
      ice: L("성간 얼음: 얼음에 덮인 천체로 매치하면 얼음이 한 겹씩 깨집니다."),
      rock: L("운석: 바로 옆에서 매치하거나 특수 블록으로 맞히면 부서집니다. 운석은 움직일 수 없어요."),
      probe: L("착륙선: 보드 맨 아래까지 내려보내면 착륙합니다. 아래 블록을 없애 길을 터 주세요."),
      lock: L("중력 사슬: 묶인 천체는 옮길 수 없어요. 그 천체로 매치하면 사슬이 풀립니다."),
      color6: L("새 천체 초승달: 이제 여섯 가지가 섞여 나오는 판이 있어요. 같은 천체 세 개를 맞추는 방법은 같아요."),
      shape: L("보드 모양이 바뀌었어요. 빈 칸 너머로도 블록이 떨어집니다.")
    };

    const TOUGH_TIP = {
      rock2: L("석질 운석: 두 번 맞혀야 부서져요. 지구에 떨어지는 운석은 대부분 이 종류예요."),
      rock3: L("석철질 운석: 세 번 맞혀야 부서져요. 금속 사이에 초록빛 감람석이 박혀 있어요."),
      rock4: L("철질 운석: 네 번 맞혀야 부서져요. 거의 철과 니켈로 된 금속 덩어리예요."),
      ice2: L("두 겹 얼음: 테두리의 턱이 남은 겹 수예요. 그 천체로 두 번 매치하면 깨져요."),
      ice3: L("세 겹 얼음: 모서리에 얼음 가시가 돋았어요. 그 천체로 세 번 매치하면 깨져요."),
      ice4: L("네 겹 얼음: 얼음 가시가 빙 둘러 돋았어요. 그 천체로 네 번 매치하면 깨져요.")
    };
    const boss0 = (b) => b ? 6 : 0;
    const cfgBoss = (goals) => goals.some(g => g.type === "boss");
    // ten-level rhythm: easy (1-3) → normal (4-6) → hard (7-8) → meteor-shower bonus (9) → boss (0); tutorials stay easy
    function rhythmOf(level) {
      if (level < 5) return "easy";
      const d = level % 10;
      return d === 0 ? "boss" : d <= 3 ? "easy" : d <= 6 ? "normal" : d <= 8 ? "hard" : "shower";
    }
    // levels of the first two acts that came out far harder than their neighbours (2026-12-26, measured one by one): [moves more, share of the goals]
    const MEND = { 37: [6, 0.6], 38: [3], 45: [5, 0.8], 47: [5, 0.92], 48: [4], 57: [6, 0.6], 65: [5, 0.5], 67: [3, 0.92], 76: [4], 77: [5], 78: [5], 83: [2], 86: [2], 88: [4], 94: [3], 98: [4], 100: [4], 107: [5, 0.7], 108: [5, 0.7], 117: [5, 0.65] };
    // "hard" levels that were no harder than the ones next to them (measured 2026-12-26: moves the goal-aware bot needs): [moves, share of the bodies to collect]
    const SHARPEN = { 7: [-8, 1.5], 8: [-4, 1.45], 18: [-4, 1.55], 28: [0, 1.12], 58: [2, 1], 87: [2, 1], 88: [5, 1], 108: [-4, 1] };
    function sharpen(c, [m, k]) { c.moves = Math.max(10, c.moves + m); for (const g of c.goals) if (g.type === "gem") g.target = Math.round(g.target * k); }
    function mend(c, [m, k]) {
      c.moves = Math.min(32, c.moves + m); if (!k) return;
      for (const g of c.goals) {
        if (g.type === "gem") g.target = Math.round(g.target * k);
        else if (g.type === "probe") g.target = c.probes = Math.max(1, Math.round(c.probes * k));
        else if (g.type === "rock") g.target = c.rocks.length = Math.max(4, Math.round(c.rocks.length * k));
        else if (g.type === "lock") g.target = c.locks.length = Math.max(4, Math.round(c.locks.length * k));
        else if (g.type === "mission" && c.mission && c.mission.kind === "landing") g.target = c.mission.cells.length = Math.max(6, Math.round(c.mission.cells.length * k));
        else if (g.type === "ice") { const all = g.target * k; while (c.ice.length > 4 && c.ice.reduce((n, x) => n + (x[2] || 1), 0) > all) c.ice.pop(); g.target = c.ice.reduce((n, x) => n + (x[2] || 1), 0); }
      }
    }
    function getLevelConfig(level, dest = null) {
      const sent = sentFor(level, dest); if (sent) dest = DEST_MAP[sent.id];   // a level sent back by a probe: played by the rule of that place
      const c = getLevelConfigBase(level, dest), r = rhythmOf(level);
      const k = r === "easy" ? 0.85 : r === "hard" ? 1.15 : r === "shower" ? 0.8 : 1;
      for (const g of c.goals) if (g.type === "gem" || g.type === "energy") g.target = Math.max(6, Math.round(g.target * k));
      c.moves = Math.max(10, Math.min(30, c.moves + (r === "easy" ? 2 : r === "hard" ? -2 : r === "shower" ? 2 : 0)));
      // easy and bonus levels also carry fewer obstacles (a quarter fewer, one probe less)
      if ((r === "easy" || r === "shower") && level >= 5) {
        const cut = (arr) => { const n = Math.max(1, Math.round(arr.length * 0.75)); arr.length = Math.min(arr.length, n); };
        cut(c.ice); cut(c.rocks); cut(c.locks);
        if (c.probes > 1) c.probes--;
        for (const g of c.goals) {
          if (g.type === "ice") g.target = c.ice.reduce((t, x) => t + (x[2] || 1), 0);
          else if (g.type === "rock") g.target = c.rocks.length;
          else if (g.type === "lock") g.target = c.locks.length;
          else if (g.type === "probe") g.target = c.probes;
        }
      }
      c.rocks = toughen("rock", c.rocks, level); c.ice = toughen("ice", c.ice, level);
      for (const g of c.goals) if (g.type === "rock") g.target = c.rocks.length; else if (g.type === "ice") g.target = c.ice.reduce((t, x) => t + (x[2] || 1), 0);
      c.rhythm = r; c.hard = r === "hard" || r === "boss" || !!c.isBoss; c.shower = r === "shower";
      addMission(c, level, dest);
      histApply(c, level);
      if (dest && (dest.id === "earth" || dest.id === "moon") && !sent && MEND[level]) mend(c, MEND[level]);
      if (dest && (sent || dest.id === "earth" || dest.id === "moon") && SHARPEN[level]) sharpen(c, SHARPEN[level]);
      unkApply(c, dest);
      if (sent) { c.sent = sent; sentEase(c); }
      c.signal = signalFor(c, level, dest);
      return c;
    }
    // ---- place missions: marked cells under the gems; clearing a gem on a mark wears it away (two hits on harder levels) ----
    const MISSION_OF = { moon: "landing", mars: "rover", jupiter: "storm", saturn: "ring", "67p": "tail",
      orion: "starseed", horsehead: "starseed", carina: "starseed", pillars: "starseed", crab: "starseed", ring: "starseed" };
    function missionCells(kind, c, rng) {
      const out = [], G = GRID, ok = (r, q) => r >= 0 && r < G && q >= 0 && q < G && c.mask[r][q] && !(c.boss && r >= c.boss.r && r <= c.boss.r + 1 && q >= c.boss.c && q <= c.boss.c + 1);
      const add = (r, q) => { if (ok(r, q) && !out.some(([a, b]) => a === r && b === q)) out.push([r, q]); };
      if (kind === "landing") { const r0 = 2 + Math.floor(rng() * 3), c0 = 2 + Math.floor(rng() * 3); for (let r = r0; r < r0 + 3; r++) for (let q = c0; q < c0 + 3; q++) add(r, q); add(r0 - 1, c0 + 1); add(r0 + 3, c0 + 1); add(r0 + 1, c0 - 1); add(r0 + 1, c0 + 3); }
      else if (kind === "rover") { const q0 = 2 + Math.floor(rng() * 4); for (let r = 1; r < G; r++) { add(r, q0); if (r >= 4) add(r, q0 + 1); } }
      else if (kind === "storm") { const cr = c.vortex ? c.vortex.r : 3 + Math.floor(rng() * 2), cc = c.vortex ? c.vortex.c : 3 + Math.floor(rng() * 2); for (let r = cr - 2; r <= cr + 2; r++) for (let q = cc - 3; q <= cc + 3; q++) { const e = ((r - cr) / 2.2) ** 2 + ((q - cc) / 3.2) ** 2; if (e <= 1 && e > 0.18) add(r, q); } }
      else if (kind === "ring") { for (let r = 0; r < G; r++) for (let q = 0; q < G; q++) { const e = ((r - 3.5) / 2.2) ** 2 + ((q - 3.5) / 3.6) ** 2; if (e > 0.62 && e < 1.15) add(r, q); } }
      else if (kind === "tail") { const flip = rng() < 0.5; for (let k = 0; k < G; k++) { const q = flip ? G - 1 - k : k; add(k, q); add(k + 1, q); } }
      else if (kind === "starseed") { for (let n = 0, guard = 0; n < 4 && guard < 30; guard++) { const r = 1 + Math.floor(rng() * (G - 2)), q = Math.floor(rng() * (G - 1)); if (ok(r, q) && ok(r, q + 1) && ok(r - 1, q)) { add(r, q); add(r, q + 1); add(r - 1, q); n++; } } }
      return out;
    }
    function addMission(c, level, dest) {
      const kind = dest && MISSION_OF[dest.id];
      if (!kind || level < 6 || c.isBoss || c.boss || c.intro === "color6") return;
      const rng = mulberry32(level * 7919 + 13 + hashStr(dest.id) % 997);
      if (rng() < 0.4) return;   // most, not all, levels at the place carry its mission
      const cells = missionCells(kind, c, rng); if (cells.length < 5) return;
      const hp = c.hard ? 2 : 1;
      // keep at most two goals: the mission takes the place of the last one
      if (c.goals.length >= 2) { const gone = c.goals.pop(); if (gone.type === "probe") c.probes = 0; }
      c.mission = { kind, cells: cells.map(([r, q]) => [r, q, hp]) };
      c.goals.push({ type: "mission", kind, target: cells.length });
    }
    function getLevelConfigBase(level, dest = null) {
      const bias = mechBias(dest);
      const rng = mulberry32(level * 2654435761 + 97 + (dest ? hashStr(dest.id) % 9973 : 0));
      const tier = Math.max(0, Math.min(1, Math.log10(level) / 4));
      const isBoss = level % 10 === 0 || !!bossTry;
      const boss = isBoss ? 1 : 0;

      let world = placeTry || (level >= 4 ? worldOf(dest) : null);
      if (isBoss && !placeTry && FAR_RULES.includes(world)) world = null;   // a boss is enough on its own
      let shapeKey = "full";
      if (world === "mirror") shapeKey = rng() < 0.3 ? "corners" : "full"; else if (world === "sandglass") shapeKey = "hourglass"; else if (world === "ripple") shapeKey = "core"; else if (["heat", "lantern", "thread", "bubble", "feed", "tide", "paint", "cradle", "order", "suns", "power", "timer", "rhythm", "vine", "streak", "catch", "phantom", "ripen", "variety", "dice", "sweep"].includes(world)) shapeKey = rng() < 0.45 ? "corners" : "full"; else if (BEING_NEED[world]) shapeKey = "full";
      else if (level === 6) shapeKey = "corners";
      else if (world && WORLD_SHAPE_OF[world] && rng() < 0.65) { const ks = WORLD_SHAPE_OF[world]; shapeKey = ks[Math.floor(rng() * ks.length)]; }
      else if (level > 6 && (isBoss || rng() < 0.55)) shapeKey = SHAPE_KEYS[1 + Math.floor(rng() * (SHAPE_KEYS.length - 1))];
      const mask = (SHAPES[shapeKey] || WORLD_SHAPES[shapeKey]).map(row => [...row].map(ch => ch === "#"));
      const full = (r, c) => r >= 0 && r < GRID && c >= 0 && c < GRID && mask[r][c];
      // moon: a few craters punched into the board
      if (world === "lowgrav") {
        let n = 2 + Math.floor(rng() * 2);
        for (let k = 0; k < 40 && n; k++) {
          const r = 1 + Math.floor(rng() * (GRID - 2)), c = 1 + Math.floor(rng() * (GRID - 2));
          if (full(r, c) && full(r - 1, c) && full(r + 1, c) && full(r, c - 1) && full(r, c + 1)) { mask[r][c] = false; n--; }
        }
      }
      // a boss (comet, or a black hole far from home) takes a 2x2 hole in the middle of the board
      let bossCfg = null;
      if (world === "blackhole" || (isBoss && level >= 10) || bossTry) {
        const kind = bossTry || (isBoss && level >= 10 ? bossKindOf(level, dest) : "blackhole");   // a black hole's own place has one on its ordinary levels too
        const spots = [];
        for (let r = 1; r <= 5; r++) for (let c = 1; c <= 5; c++) if (Math.abs(r - 3) + Math.abs(c - 3) <= 3 && full(r, c) && full(r + 1, c) && full(r, c + 1) && full(r + 1, c + 1)) spots.push([r, c]);
        if (spots.length) {
          const [r, c] = spots[Math.floor(rng() * spots.length)];
          mask[r][c] = mask[r + 1][c] = mask[r][c + 1] = mask[r + 1][c + 1] = false;
          bossCfg = { kind, r, c, hp: Math.round((12 + tier * 28 + boss0(isBoss) + rng() * 4) * BOSS[kind].hp) };
        }
      }
      let vortex = null, conveyor = null;
      if (world === "vortex") {
        const spots = [];
        for (let r = 1; r < GRID - 1; r++) for (let c = 1; c < GRID - 1; c++) { let ok = true; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if (!full(r + dr, c + dc)) ok = false; if (ok) spots.push([r, c]); }
        if (spots.length) { const [r, c] = spots[Math.floor(rng() * spots.length)]; vortex = { r, c }; } else world = null;
      }
      if (world === "conveyor" || world === "wobble") {
        const rows = []; for (let r = 0; r < GRID; r++) if (mask[r].every(Boolean)) rows.push(r);
        if (rows.length) { conveyor = [rows[Math.floor(rng() * rows.length)]]; if (tier > 0.3 && rows.length > 1) { const o = rows.filter(x => x !== conveyor[0]); conveyor.push(o[Math.floor(rng() * o.length)]); } } else world = null;
      }
      const playable = [];
      for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) if (mask[r][c]) playable.push([r, c]);

      // the sixth kind of body. It used to be on seven levels of ten from 61 on; now one easy level introduces it (61), about one level in ten
      // carries it at first, and the share grows to what it always was by level 200. Before 100 it keeps away from hard and boss levels
      const late = Math.max(0, Math.min(1, (level - 61) / 139)), six0 = 0.1 + tier * 0.75, rh = rhythmOf(level);
      const colors = level >= 61 && (rng() < 0.1 + (six0 - 0.1) * late && !(level < 100 && (rh === "hard" || rh === "boss")) || level === COLOR6_LV) ? 6 : 5;
      const ease = colors === 6 ? 1 - Math.max(0, Math.min(1, (level - 61) / 239)) : 0;   // six kinds: fewer to collect and a few more moves, wearing off by level 300

      const avail = [];
      if (world === "drift") avail.length = 0;
      if (level >= 3) avail.push("ice");
      if (level >= 9) avail.push("rock");
      if (level >= 14 && world !== "skyturn") avail.push("probe");   // a lander needs one fixed way down
      if (level >= 19) avail.push("lock");
      const intro = MECH_INTRO[level] || null;
      let mechanics = [];
      if (intro) mechanics = intro === "color6" ? [] : [intro];
      else if (BEING_NEED[world]) { const u = rng(); mechanics = u < 0.35 ? ["ice"] : u < 0.5 ? ["lock"] : []; }
      else if (world === "drift" || world === "cloud" || world === "fog" || bossCfg) mechanics = world === "drift" ? ["rock"] : [];
      else if (avail.length && level > 2) {
        const pickFrom = [...avail], show = TOUGH_SHOW[level];
        if (show) mechanics.push(pickFrom.splice(pickFrom.indexOf(show), 1)[0]);
        else if (bias && pickFrom.includes(bias) && rng() < 0.6) mechanics.push(pickFrom.splice(pickFrom.indexOf(bias), 1)[0]);
        else mechanics.push(pickFrom.splice(Math.floor(rng() * pickFrom.length), 1)[0]);
        if ((isBoss || level >= 30) && pickFrom.length && rng() < 0.3 + tier * 0.55) {
          mechanics.push(pickFrom.splice(Math.floor(rng() * pickFrom.length), 1)[0]);
        }
        if (level >= 1500 && (isBoss || rng() < tier - 0.6) && pickFrom.length) {
          mechanics.push(pickFrom.splice(Math.floor(rng() * pickFrom.length), 1)[0]);
        }
      }

      // shuffled playable cell pool
      const pool = [...playable];
      for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
      const used = new Set();
      const take = (n, filter = () => true) => {
        const out = [];
        for (const cell of pool) {
          if (out.length >= n) break;
          const k = cell[0] + "," + cell[1];
          if (used.has(k) || !filter(cell)) continue;
          used.add(k); out.push(cell);
        }
        return out;
      };

      const dark = world === "dark" ? take(Math.round(6 + tier * 6 + rng() * 2), ([r]) => r >= 1) : [];
      let holes = null;
      if (world === "wormhole") { const a = take(1, ([r, c]) => r >= 1 && r <= 3 && c >= 1 && c <= 6)[0], b = a && take(1, ([r, c]) => r >= 4 && r <= 6 && Math.abs(c - a[1]) >= 2)[0]; if (b) holes = [a, b]; else world = null; }
      const goals = [];
      const ice = [], rocks = [], locks = [], clouds = [], fog = [];
      let probes = 0;
      if (bossCfg) goals.push({ type: "boss", target: bossCfg.hp });
      if (BEING_NEED[world]) goals.push({ type: "alien", who: BEING_OF[world], target: BEING_NEED[world] });
      if (world === "cloud") {
        const n = Math.round(3 + tier * 6 + rng() * 2);
        for (const [r, c] of take(n, ([r]) => r >= 2)) clouds.push([r, c]);
        goals.push({ type: "cloud", target: clouds.length });
      }
      if (world === "fog") {
        const n = Math.round(7 + tier * 12 + rng() * 3);
        for (const [r, c] of take(n, ([r]) => r >= 1)) fog.push([r, c]);
        goals.push({ type: "fog", target: fog.length });
      }

      if (level === 1) {
        goals.push({ type: "energy", target: 24 });
      } else if (level === 2) {
        goals.push({ type: "gem", gemId: 0, target: 14 });
        goals.push({ type: "energy", target: 30 });
      } else {
        for (const m of mechanics) {
          if (m === "ice") {
            const n = Math.round(4 + tier * 14 + boss * 3 + rng() * 3);
            const dbl = level >= 26 ? 0.1 + tier * 0.55 : 0;
            const cells = [];
            for (const [r, c] of take(n, ([r]) => r >= 1)) {
              const layers = rng() < dbl ? 2 : 1;
              cells.push([r, c, layers]);
            }
            ice.push(...cells);
            goals.push({ type: "ice", target: ice.reduce((t, x) => t + x[2], 0) });
          } else if (m === "rock") {
            const n = Math.round(3 + tier * 9 + boss * 2 + rng() * 2);
            const cells = take(n, ([r]) => r >= 2).map(([r, c]) => [r, c, level >= 40 && rng() < 0.2 + tier * 0.7 ? 2 : 1]);
            rocks.push(...cells);
            goals.push({ type: "rock", target: rocks.length });
          } else if (m === "lock") {
            const n = Math.round(3 + tier * 10 + boss * 2 + rng() * 2);
            for (const [r, c] of take(n)) locks.push([r, c]);
            goals.push({ type: "lock", target: locks.length });
          } else if (m === "probe") {
            probes = 2 + Math.floor(tier * 2.5);
            goals.push({ type: "probe", target: probes });
          }
        }
        if (goals.length < 2 && !bossCfg) {
          const g1 = Math.floor(rng() * colors);
          goals.push({ type: "gem", gemId: intro === "color6" ? 5 : g1, target: Math.round((10 + tier * 28 + boss * 4 + rng() * 5) * (1 - 0.2 * ease)) });
          if (!mechanics.length && rng() < 0.5) {
            let g2 = Math.floor(rng() * colors); if (g2 === g1) g2 = (g1 + 1) % colors;
            goals.push({ type: "gem", gemId: g2, target: Math.round((8 + tier * 24 + rng() * 4) * (1 - 0.2 * ease)) });
          }
        }
      }

      const moves = Math.max(11, Math.min(28, Math.round(
        20 + boss * 3 + (cfgBoss(goals) ? 3 : 0) + (clouds.length ? 1 : 0) + rng() * 4 - tier * 9 + (probes ? 2 : 0) + (colors === 6 ? 1 + ease * 3 : 0) + (mechanics.length - 1) * 2 + (level < 30 ? 2 : 0) + (level < 300 ? 2 : level < 2000 ? 1 : 0) + (FAR_MOVES[world] || 0)
      )));
      const gravity = world === "gravR" ? "right" : world === "gravL" ? "left" : "down";
      return { level, isBoss, moves, goals, mask, shapeKey, colors, ice, rocks, locks, probes, intro, mechanics, world, boss: bossCfg, clouds, fog, vortex, conveyor, dark, holes, gravity, lowgrav: world === "lowgrav", binary: world === "binary" };
    }

    const GOAL_LABEL = {
      energy: () => L("별빛 모으기"),
      gem: (g) => GEMS[g.gemId].name,
      ice: () => L("성간 얼음"),
      rock: () => L("운석"),
      lock: () => L("중력 사슬"),
      probe: (g) => g.label || L("착륙선 착륙"),
      cloud: () => L("산성 구름"),
      fog: () => L("성운 안개"),
      alien: (g) => BEINGS[g.who].name,
      foe: () => L("외계인 쫓아내기"),
      boss: () => BOSS[cfg && cfg.boss ? cfg.boss.kind : "comet"].hpName,
      mission: (g) => g.label || MISSION_NAME[g.kind] || L("임무")
    };
    const MISSION_NAME = { landing: L("착륙 지점 고르기"), rover: L("로버 구출"), storm: L("대적점 잠재우기"), ring: L("고리 조각 모으기"), tail: L("꼬리 샘플 채취"), starseed: L("아기 별 깨우기"), beep: L("삐삐 신호") };
    const MISSION_DONE = { landing: L("착륙 지점을 다 골랐어요!"), rover: L("흙을 다 걷어 로버를 구했어요!"), storm: L("대적점의 폭풍이 잠잠해졌어요!"), ring: L("고리 조각을 다 모았어요!"), tail: L("혜성 꼬리 샘플을 다 담았어요!"), starseed: L("아기 별들이 깨어났어요!"), beep: L("신호를 다 잡았어요!") };
    const MISSION_TIP = { landing: L("착륙 지점: 표시된 칸 위의 천체를 터뜨려 착륙 자리를 깨끗하게 만드세요."), rover: L("로버 구출: 붉은 흙 위의 천체를 터뜨려 흙을 걷으면, 맨 아래 묻힌 로버가 드러나요."),
      storm: L("대적점: 소용돌이 둘레의 폭풍 칸 위에서 터뜨려 폭풍을 약하게 만드세요."), ring: L("고리 조각: 판을 두른 고리 칸 위의 천체를 터뜨려 조각을 모으세요."),
      tail: L("꼬리 샘플: 판을 가로지르는 혜성 꼬리 위에서 터뜨려 샘플을 담으세요."), starseed: L("아기 별: 성운 가스 덩어리 위에서 터뜨려 아기 별을 깨우세요."), beep: L("삐삐 신호: 판 위를 도는 위성 칸의 천체를 터뜨려 신호를 잡으세요.") };

    function starsFor(movesLeft, totalMoves) {
      return movesLeft >= starNeed(3, totalMoves) ? 3 : movesLeft >= starNeed(2, totalMoves) ? 2 : 1;
    }
    // moves that must be left over for 2 or 3 stars: a fifth and two fifths of the level's moves
    function starNeed(n, totalMoves) { return Math.ceil(Math.max(1, totalMoves) * (n === 3 ? 0.4 : 0.2)); }

    const SPEED_MAP = { cozy: 1.0, normal: 0.74, fast: 0.52 };
    let speedScale = SPEED_MAP[save.speed] || 1.0;
    const dur = (ms) => Math.max(40, Math.round(ms * speedScale));

    // =====================================================
    // 6. AUDIO — synthesized SFX + ambient music
    // =====================================================
    let audioCtx = null;
    function getAudio() {
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (Ctx) audioCtx = new Ctx();
      }
      if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
      return audioCtx;
    }

    class Sfx {
      tone(freq, length = 0.16, type = "sine", vol = 0.06, delay = 0) {
        if (!save.sound || leaving === 2) return;
        const ctx = getAudio(); if (!ctx) return;
        const t = ctx.currentTime + delay;
        const osc = ctx.createOscillator(), g = ctx.createGain();
        osc.type = type; osc.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(0.0008, t);
        g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0008, t + length);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(t); osc.stop(t + length + 0.03);
      }
      // filtered noise: rumbles, whooshes and impacts for the special-block scenes
      noise(length = 0.3, vol = 0.08, freq = 800, delay = 0, sweep = 0) {
        if (!save.sound || leaving === 2) return;
        const ctx = getAudio(); if (!ctx) return;
        const t = ctx.currentTime + delay, n = Math.ceil(ctx.sampleRate * length);
        if (!this._nb || this._nb.length < n) { this._nb = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 1.2), ctx.sampleRate); const d = this._nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
        const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
        src.buffer = this._nb; f.type = "lowpass"; f.frequency.setValueAtTime(freq, t); if (sweep) f.frequency.exponentialRampToValueAtTime(Math.max(60, freq * sweep), t + length);
        g.gain.setValueAtTime(0.0008, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.05, length * 0.3)); g.gain.exponentialRampToValueAtTime(0.0008, t + length);
        src.connect(f); f.connect(g); g.connect(ctx.destination); src.start(t, Math.random() * 0.3, length + 0.05);
      }
      ignite() { this.noise(0.45, 0.07, 1800, 0, 0.35); this.tone(220, 0.3, "sawtooth", 0.02); this.tone(660, 0.25, "sine", 0.03, 0.1); }
      whoosh() { this.noise(0.4, 0.06, 500, 0, 4); }
      impact() { this.noise(0.6, 0.16, 1200, 0, 0.12); this.tone(70, 0.5, "sine", 0.14); this.tone(48, 0.6, "triangle", 0.1, 0.03); }
      nova() { this.tone(180, 0.45, "sine", 0.05); this.tone(360, 0.4, "triangle", 0.03, 0.05); this.noise(0.42, 0.05, 300, 0, 6); }
      click() { this.tone(660, 0.05, "sine", 0.04); }
      swap() { this.tone(440, 0.07, "triangle", 0.045); this.tone(560, 0.07, "sine", 0.03, 0.03); }
      invalid() { this.tone(230, 0.1, "sine", 0.05); this.tone(185, 0.12, "sine", 0.045, 0.07); }
      match(combo = 1) {
        const notes = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5];
        const f = notes[Math.min(combo - 1, notes.length - 1)];
        this.tone(f, 0.2, "sine", 0.06); this.tone(f * 1.5, 0.22, "triangle", 0.03, 0.04);
      }
      crack() { this.tone(1400, 0.06, "triangle", 0.04); this.tone(900, 0.08, "sine", 0.035, 0.02); }
      rock() { this.tone(160, 0.14, "triangle", 0.08); this.tone(110, 0.2, "sine", 0.07, 0.02); }
      unlock() { this.tone(880, 0.08, "square", 0.02); this.tone(1320, 0.12, "sine", 0.04, 0.05); }
      probe() { [659.25, 783.99, 987.77, 1318.5].forEach((f, i) => this.tone(f, 0.18, "sine", 0.05, i * 0.06)); }
      plane() { this.tone(460, 0.15, "sine", 0.045); this.tone(720, 0.2, "triangle", 0.04, 0.08); }
      laser() { this.tone(880, 0.12, "sawtooth", 0.028); this.tone(440, 0.16, "sine", 0.045, 0.03); }
      boom() { this.tone(135, 0.25, "sine", 0.12); this.tone(78, 0.32, "triangle", 0.09, 0.03); }
      nuke() { this.tone(92, 0.55, "sawtooth", 0.07); this.tone(58, 0.65, "sine", 0.14, 0.04); this.tone(180, 0.4, "triangle", 0.07, 0.09); }
      warp() { [392, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, 0.22, "sine", 0.045, i * 0.045)); }
      coin() { this.tone(988, 0.08, "square", 0.02); this.tone(1318.5, 0.16, "sine", 0.045, 0.06); }
      win() { [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => this.tone(f, 0.3, "triangle", 0.06, i * 0.09)); }
      star(i) { this.tone([784, 988, 1318.5][i] || 1318.5, 0.32, "triangle", 0.06); }
    }
    const sfx = new Sfx();

    // Haptics: Vibration API (Android) + iOS 18 Safari switch-checkbox fallback
    const haptic = (() => {
      let lbl = null, last = 0;
      const canVibrate = typeof navigator.vibrate === "function";
      function iosTick() {
        if (!lbl) {
          const inp = document.createElement("input");
          inp.type = "checkbox"; inp.setAttribute("switch", ""); inp.id = "haptic-switch";
          inp.setAttribute("aria-hidden", "true"); inp.tabIndex = -1;
          inp.style.cssText = "position:fixed;left:-200px;top:0;width:1px;height:1px;opacity:0;pointer-events:none;";
          lbl = document.createElement("label"); lbl.htmlFor = "haptic-switch"; lbl.setAttribute("aria-hidden", "true");
          lbl.style.cssText = "position:fixed;left:-200px;top:0;width:1px;height:1px;opacity:0;pointer-events:none;";
          document.body.append(inp, lbl);
        }
        try { lbl.click(); } catch (_) {}
      }
      return (ms = 20, ticks = 1) => {
        if (!save.vibrate) return;
        const now = performance.now();
        if (now - last < 45) return;
        last = now;
        if (canVibrate) { try { navigator.vibrate(ms); } catch (_) {} return; }
        iosTick();
        for (let i = 1; i < ticks; i++) setTimeout(iosTick, i * 90);
      };
    })();

    // Slow, airy pad with a sparse bell melody. Root shifts per chapter.
    class Music {
      constructor() { this.master = null; this.timer = null; this.step = 0; this.root = 0; this.playing = false; }
      ensure() {
        const ctx = getAudio(); if (!ctx) return null;
        if (!this.master) {
          this.master = ctx.createGain(); this.master.gain.value = 0;
          this.filter = ctx.createBiquadFilter(); this.filter.type = "lowpass"; this.filter.frequency.value = 1400; this.filter.Q.value = 0.4;
          this.delay = ctx.createDelay(1.5); this.delay.delayTime.value = 0.42;
          this.fb = ctx.createGain(); this.fb.gain.value = 0.32;
          this.filter.connect(this.master);
          this.filter.connect(this.delay); this.delay.connect(this.fb); this.fb.connect(this.delay); this.delay.connect(this.master);
          this.master.connect(ctx.destination);
        }
        return ctx;
      }
      setChapter(ch) { this.root = [0, 5, -2, 3, -5, 2, 7, -3][ch % 8]; }
      voice(freq, start, length, vol, type = "sine") {
        const ctx = audioCtx;
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = type; o.frequency.value = freq;
        g.gain.setValueAtTime(0.0001, start);
        g.gain.linearRampToValueAtTime(vol, start + Math.min(2.2, length * 0.35));
        g.gain.linearRampToValueAtTime(0.0001, start + length);
        o.connect(g); g.connect(this.filter);
        o.start(start); o.stop(start + length + 0.05);
      }
      bell(freq, start) {
        const ctx = audioCtx;
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = "sine"; o.frequency.value = freq;
        g.gain.setValueAtTime(0.0001, start);
        g.gain.exponentialRampToValueAtTime(0.05, start + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, start + 2.4);
        o.connect(g); g.connect(this.filter);
        o.start(start); o.stop(start + 2.5);
      }
      bar() {
        const ctx = audioCtx; if (!ctx || !this.playing) return;
        const prog = [[0, 4, 7, 11], [-3, 0, 4, 7], [5, 9, 12, 16], [2, 5, 9, 12]];
        const chord = prog[this.step % prog.length];
        const base = 130.81 * Math.pow(2, this.root / 12);
        const t = ctx.currentTime + 0.05;
        const len = 7.2;
        chord.forEach((semi, i) => {
          const f = base * Math.pow(2, semi / 12);
          this.voice(f, t, len, 0.022, "sine");
          this.voice(f * 1.003, t, len, 0.012, "triangle");
          if (i === 0) this.voice(f / 2, t, len, 0.03, "sine");
        });
        const penta = [0, 2, 4, 7, 9, 12, 14, 16];
        for (let k = 0; k < 4; k++) {
          if (Math.random() < 0.55) {
            const semi = penta[Math.floor(Math.random() * penta.length)] + chord[0];
            this.bell(base * 4 * Math.pow(2, semi / 12), t + 0.6 + k * 1.6 + Math.random() * 0.3);
          }
        }
        this.step++;
      }
      start() {
        if (!save.music || this.playing) return;
        const ctx = this.ensure(); if (!ctx) return;
        this.playing = true;
        this.master.gain.cancelScheduledValues(ctx.currentTime);
        this.master.gain.setValueAtTime(this.master.gain.value, ctx.currentTime);
        this.master.gain.linearRampToValueAtTime(0.9, ctx.currentTime + 3);
        this.bar();
        this.timer = setInterval(() => this.bar(), 6800);
      }
      stop() {
        this.playing = false;
        if (this.timer) { clearInterval(this.timer); this.timer = null; }
        if (this.master && audioCtx) {
          this.master.gain.cancelScheduledValues(audioCtx.currentTime);
          this.master.gain.setValueAtTime(this.master.gain.value, audioCtx.currentTime);
          this.master.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 1.2);
        }
      }
    }
    const music = new Music();
