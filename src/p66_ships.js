// ---- 우주선 5단계 + 모듈 50종 (사용자 제공 '우주선 모형 및 업그레이드.html'에서 옮김, three r158) ----
const ShipLab = (() => {
  const THREE = window.THREE;
  if (!THREE) return null;
  const starCoreUniforms = { uTime: { value: 0 } };
    const SHIP_TIERS = [
      {
        tier: 1,
        code: 'TIER 01 · PIONEER',
        name: L('개척기 셔틀'),
        enName: 'Pioneer Shuttle',
        propulsion: L('화학 로켓 추진 · 태양광 어레이'),
        description: L('백색 세라믹 상부 선체, 흑색 내열 타일, 금박 단열 연료 탱크와 트러스형 태양광 패널을 갖춘 초기 유인 우주 개척선입니다.'),
        visualScale: 1.0,
        scaleLabel: '1x',
        camDist: 6.2,
        accentHex: '#f59e0b',
        accentGlow: 'rgba(245, 158, 11, 0.45)',
        accentColor: 0xf59e0b,
        baseStats: { hull: 150, mob: 45, fire: 20, energy: 40 },
        maxStats: { hull: 320, mob: 95, fire: 75, energy: 110 }
      },
      {
        tier: 2,
        code: 'TIER 02 · INTERCEPTOR',
        name: L('궤도 요격함'),
        enName: 'Orbital Interceptor',
        propulsion: L('듀얼 짐벌 이온 추력기'),
        description: L('다각 브러시드 티타늄 스텔스 델타윙과 고반사 틴팅 캐노피, 측면 흡기 나셀 및 아이스블루 이온 추력기를 탑재한 고속 요격함입니다.'),
        visualScale: 2.0,
        scaleLabel: '2x',
        camDist: 10.2,
        accentHex: '#38bdf8',
        accentGlow: 'rgba(56, 189, 248, 0.45)',
        accentColor: 0x38bdf8,
        baseStats: { hull: 480, mob: 85, fire: 185, energy: 140 },
        maxStats: { hull: 920, mob: 170, fire: 410, energy: 320 }
      },
      {
        tier: 3,
        code: 'TIER 03 · CRUISER',
        name: L('성계 순양함'),
        enName: 'System Cruiser',
        propulsion: L('6연장 장갑 플라즈마 드라이브'),
        description: L('다층 장갑 상부 구조물과 회전 레이더, 조명 격납고, 수많은 승무원 구획 창문 불빛을 갖춘 정통 우주 해군 순양함입니다.'),
        visualScale: 4.5,
        scaleLabel: '4.5x',
        camDist: 18.8,
        accentHex: '#2dd4bf',
        accentGlow: 'rgba(45, 212, 191, 0.45)',
        accentColor: 0x2dd4bf,
        baseStats: { hull: 2400, mob: 62, fire: 740, energy: 580 },
        maxStats: { hull: 4600, mob: 130, fire: 1620, energy: 1250 }
      },
      {
        tier: 4,
        code: 'TIER 04 · DREADNOUGHT',
        name: L('성간 드레드노트'),
        enName: 'Interstellar Dreadnought',
        propulsion: L('알큐비에레 회전 워프 링'),
        description: L('흑요석과 브러시드 다크 브론즈 중장갑, 두 갈래 레일건 가속 트렌치, 선체를 감싸는 거대 회전 워프 링을 갖춘 주력 전함입니다.'),
        visualScale: 9.0,
        scaleLabel: '9x',
        camDist: 36.0,
        accentHex: '#c084fc',
        accentGlow: 'rgba(192, 132, 252, 0.45)',
        accentColor: 0xc084fc,
        baseStats: { hull: 14500, mob: 50, fire: 4200, energy: 3600 },
        maxStats: { hull: 28000, mob: 120, fire: 9100, energy: 8200 }
      },
      {
        tier: 5,
        code: 'TIER 05 · CELESTIAL ARK',
        name: L('차원 방주'),
        enName: 'Celestial Ark',
        propulsion: L('인공 항성 특이점 · 반중력'),
        description: L('진주빛 세라믹과 샴페인 골드 거대 날개, 부유하는 조화 오벨리스크, 중앙에서 소용돌이치는 인공 항성 코어를 품은 최종 기함입니다.'),
        visualScale: 18.5,
        scaleLabel: '20x',
        camDist: 68.0,
        accentHex: '#fde047',
        accentGlow: 'rgba(253, 224, 71, 0.45)',
        accentColor: 0xfde047,
        baseStats: { hull: 95000, mob: 90, fire: 25000, energy: 30000 },
        maxStats: { hull: 185000, mob: 210, fire: 58000, energy: 72000 }
      }
    ];

    // 5단계 × 각 10종 = 총 50종 모듈 업그레이드 마스터 데이터
    const TIER_UPGRADES = {
      1: [
        { name: L('보조 고체 로켓 부스터'), cat: '추진', effect: '기동성 +14', bonus: { mob: 14 } },
        { name: L('확장형 태양광 날개'), cat: '특수', effect: '에너지 +18', bonus: { energy: 18 } },
        { name: L('강화 세라믹 내열 장갑'), cat: '선체', effect: '선체 +65', bonus: { hull: 65 } },
        { name: L('외부 보조 연료 탱크'), cat: '추진', effect: '기동성 +10, 에너지 +10', bonus: { mob: 10, energy: 10 } },
        { name: L('궤도 도킹 어댑터'), cat: '선체', effect: '선체 +35', bonus: { hull: 35 } },
        { name: L('심우주 통신 안테나'), cat: '특수', effect: '에너지 +12', bonus: { energy: 12 } },
        { name: L('자세 제어 RCS 추력기'), cat: '추진', effect: '기동성 +12', bonus: { mob: 12 } },
        { name: L('소형 파편 방어 레이저'), cat: '화력', effect: '화력 +28', bonus: { fire: 28 } },
        { name: L('탐사 스캐너 포드'), cat: '특수', effect: '화력 +12, 에너지 +12', bonus: { fire: 12, energy: 12 } },
        { name: L('과출력 추진 노즐'), cat: '추진', effect: '기동성 +14, 선체 +40', bonus: { mob: 14, hull: 40 } }
      ],
      2: [
        { name: L('카나드 전방 날개'), cat: '추진', effect: '기동성 +18', bonus: { mob: 18 } },
        { name: L('듀얼 이온 부스터'), cat: '추진', effect: '기동성 +22, 에너지 +25', bonus: { mob: 22, energy: 25 } },
        { name: L('날개 끝 펄스 캐논'), cat: '화력', effect: '화력 +75', bonus: { fire: 75 } },
        { name: L('하부 미사일 런처'), cat: '화력', effect: '화력 +85', bonus: { fire: 85 } },
        { name: L('스텔스 복합 장갑판'), cat: '선체', effect: '선체 +180', bonus: { hull: 180 } },
        { name: L('에너지 편향 실드'), cat: '방어', effect: '선체 +210, 에너지 +30', bonus: { hull: 210, energy: 30 } },
        { name: L('전술 타겟팅 포드'), cat: '특수', effect: '화력 +45', bonus: { fire: 45 } },
        { name: L('고출력 이온 컨듀잇'), cat: '특수', effect: '에너지 +55', bonus: { energy: 55 } },
        { name: L('추력 편향 벡터 노즐'), cat: '추진', effect: '기동성 +25', bonus: { mob: 25 } },
        { name: L('오버드라이브 코어'), cat: '추진', effect: '기동성 +20, 에너지 +55', bonus: { mob: 20, energy: 55 } }
      ],
      3: [
        { name: L('중형 플라즈마 포탑'), cat: '화력', effect: '화력 +240', bonus: { fire: 240 } },
        { name: L('측면 브로드사이드 포대'), cat: '화력', effect: '화력 +280', bonus: { fire: 280 } },
        { name: L('함교 장갑 증설'), cat: '선체', effect: '선체 +520', bonus: { hull: 520 } },
        { name: L('회전식 장거리 레이더'), cat: '특수', effect: '화력 +110, 에너지 +90', bonus: { fire: 110, energy: 90 } },
        { name: L('측면 격납고 드론 베이'), cat: '특수', effect: '화력 +190, 기동성 +12', bonus: { fire: 190, mob: 12 } },
        { name: L('보조 플라즈마 추력기'), cat: '추진', effect: '기동성 +28', bonus: { mob: 28 } },
        { name: L('전자전 재밍 안테나'), cat: '방어', effect: '선체 +320, 에너지 +110', bonus: { hull: 320, energy: 110 } },
        { name: L('함수 충각 강화 장갑'), cat: '선체', effect: '선체 +640', bonus: { hull: 640 } },
        { name: L('다층 에너지 방어막'), cat: '방어', effect: '선체 +680, 에너지 +140', bonus: { hull: 680, energy: 140 } },
        { name: L('성계 도약 컨덴서'), cat: '추진', effect: '기동성 +24, 에너지 +260', bonus: { mob: 24, energy: 260 } }
      ],
      4: [
        { name: L('이중 워프 링 증폭기'), cat: '추진', effect: '기동성 +28, 에너지 +950', bonus: { mob: 28, energy: 950 } },
        { name: L('함수 레일건 가속 레일'), cat: '화력', effect: '화력 +1450', bonus: { fire: 1450 } },
        { name: L('초중량 반응 장갑'), cat: '선체', effect: '선체 +4200', bonus: { hull: 4200 } },
        { name: L('대함 빔 포탑 배열'), cat: '화력', effect: '화력 +1350', bonus: { fire: 1350 } },
        { name: L('전술 지휘 첨탑'), cat: '특수', effect: '선체 +1800, 화력 +550', bonus: { hull: 1800, fire: 550 } },
        { name: L('측면 미사일 사일로'), cat: '화력', effect: '화력 +950', bonus: { fire: 950 } },
        { name: L('호위 요격기 편대'), cat: '특수', effect: '화력 +650, 기동성 +18', bonus: { fire: 650, mob: 18 } },
        { name: L('중력자 방어막 생성기'), cat: '방어', effect: '선체 +5400, 에너지 +650', bonus: { hull: 5400, energy: 650 } },
        { name: L('반물질 에너지 도관'), cat: '특수', effect: '에너지 +1450', bonus: { energy: 1450 } },
        { name: L('차원 도약 특이점 코어'), cat: '추진', effect: '기동성 +24, 에너지 +1300', bonus: { mob: 24, energy: 1300 } }
      ],
      5: [
        { name: L('외곽 부유 오벨리스크'), cat: '특수', effect: '선체 +14000, 에너지 +5500', bonus: { hull: 14000, energy: 5500 } },
        { name: L('황금빛 광륜 링'), cat: '추진', effect: '기동성 +28, 에너지 +6800', bonus: { mob: 28, energy: 6800 } },
        { name: L('성간 수호 드론 군집'), cat: '화력', effect: '화력 +7200', bonus: { fire: 7200 } },
        { name: L('차원 공명 파일런'), cat: '특수', effect: '에너지 +7500', bonus: { energy: 7500 } },
        { name: L('인공 항성 코로나 증폭'), cat: '특수', effect: '화력 +6500, 에너지 +8500', bonus: { fire: 6500, energy: 8500 } },
        { name: L('신성 기하학 장갑 문양'), cat: '선체', effect: '선체 +22000', bonus: { hull: 22000 } },
        { name: L('중력 렌즈 왜곡장'), cat: '방어', effect: '선체 +28000', bonus: { hull: 28000 } },
        { name: L('태양광 집속 빔 포대'), cat: '화력', effect: '화력 +11500', bonus: { fire: 11500 } },
        { name: L('아공간 에너지 브릿지'), cat: '추진', effect: '기동성 +36, 에너지 +5200', bonus: { mob: 36, energy: 5200 } },
        { name: L('초월적 각성'), cat: '특수', effect: '전 능력치 대폭 증폭', bonus: { hull: 22000, mob: 46, fire: 7800, energy: 8500 } }
      ]
    };


    function createAerospaceHullMaps(baseHex, seamHex, weathering = 0.05) {
      const size = 512;
      const albedoC = document.createElement('canvas');
      const roughC = document.createElement('canvas');
      albedoC.width = roughC.width = size;
      albedoC.height = roughC.height = size;
      const aCtx = albedoC.getContext('2d');
      const rCtx = roughC.getContext('2d');

      aCtx.fillStyle = baseHex;
      aCtx.fillRect(0, 0, size, size);
      rCtx.fillStyle = '#666666';
      rCtx.fillRect(0, 0, size, size);

      // 장갑판 톤 편차 & 미세 웨더링
      for (let i = 0; i < 42; i++) {
        const x = Math.floor(Math.random() * 8) * 64;
        const y = Math.floor(Math.random() * 8) * 64;
        const w = (1 + Math.floor(Math.random() * 2)) * 64;
        const h = (1 + Math.floor(Math.random() * 2)) * 64;
        aCtx.fillStyle = i % 2 === 0 ? `rgba(255,255,255,${weathering})` : `rgba(0,0,0,${weathering * 1.4})`;
        aCtx.fillRect(x, y, w, h);
        rCtx.fillStyle = i % 2 === 0 ? '#555555' : '#808080';
        rCtx.fillRect(x, y, w, h);
      }

      // 정밀 패널 이음새 & 리벳
      aCtx.strokeStyle = seamHex;
      aCtx.lineWidth = 1.5;
      for (let p = 0; p <= size; p += 64) {
        aCtx.beginPath(); aCtx.moveTo(p, 0); aCtx.lineTo(p, size); aCtx.stroke();
        aCtx.beginPath(); aCtx.moveTo(0, p); aCtx.lineTo(size, p); aCtx.stroke();
      }
      aCtx.fillStyle = seamHex;
      for (let x = 8; x < size; x += 64) {
        for (let y = 8; y < size; y += 64) {
          aCtx.fillRect(x, y, 2, 2);
          aCtx.fillRect(x + 48, y + 48, 2, 2);
        }
      }

      const map = new THREE.CanvasTexture(albedoC);
      const bumpMap = new THREE.CanvasTexture(albedoC);
      const roughnessMap = new THREE.CanvasTexture(roughC);
      [map, bumpMap, roughnessMap].forEach((t) => {
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
      });
      map.colorSpace = THREE.SRGBColorSpace;
      return { map, bumpMap, roughnessMap };
    }

    function createThermalTileMap() {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#111318';
      ctx.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 256; y += 16) {
        for (let x = 0; x < 256; x += 16) {
          const offset = (y / 16) % 2 === 0 ? 0 : 8;
          ctx.fillStyle = Math.random() > 0.5 ? '#161922' : '#0e1015';
          ctx.fillRect((x + offset) % 256, y, 14, 14);
        }
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    }

    function createSolarGridMap() {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#0a1936';
      ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.2;
      for (let x = 0; x <= 256; x += 32) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 256); ctx.stroke();
      }
      for (let y = 0; y <= 256; y += 16) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke();
      }
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    }

    function createCrewWindowMap() {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 128;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, 512, 128);
      for (let r = 0; r < 6; r++) {
        const y = 12 + r * 18;
        for (let col = 0; col < 72; col++) {
          if (Math.random() > 0.42) {
            ctx.fillStyle = Math.random() > 0.35 ? '#fef3c7' : '#bae6fd';
            ctx.fillRect(col * 7 + 1, y, 4, 4);
          }
        }
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      return tex;
    }

    let TEX = null;
    const makeTEX = () => ({
      ceramicWhite: createAerospaceHullMaps('#e8ecf2', 'rgba(30,41,59,0.28)', 0.03),
      titanium: createAerospaceHullMaps('#94a3b8', 'rgba(15,23,42,0.38)', 0.04),
      gunmetal: createAerospaceHullMaps('#334155', 'rgba(15,23,42,0.45)', 0.045),
      navySteel: createAerospaceHullMaps('#243447', 'rgba(148,163,184,0.2)', 0.04),
      obsidian: createAerospaceHullMaps('#14171f', 'rgba(180,130,60,0.22)', 0.035),
      pearlCeramic: createAerospaceHullMaps('#f5f3ee', 'rgba(212,175,55,0.24)', 0.02),
      thermalTiles: createThermalTileMap(),
      solarGrid: createSolarGridMap(),
      crewWindows: createCrewWindowMap()
    });

    // =========================================================================
    // 6. 실사급 5단계 3D 우주선 빌더 (자체 그림자 + 항법등 + 다층 엔진 플룸)
    // =========================================================================
    function addNavStrobe(parent, x, y, z, color, phase = 0) {
      const mat = new THREE.MeshBasicMaterial({ color });
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), mat);
      bulb.position.set(x, y, z);
      bulb.name = 'navStrobe';
      bulb.userData = { phase };
      parent.add(bulb);
    }

    function addEnginePlume(parent, x, y, z, radius, length, outerColor, innerColor = 0xffffff) {
      const outer = new THREE.Mesh(
        new THREE.ConeGeometry(radius, length, 16, 1, true),
        new THREE.MeshBasicMaterial({
          color: outerColor,
          transparent: true,
          opacity: 0.55,
          blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide,
          depthWrite: false
        })
      );
      outer.rotation.x = -Math.PI / 2;
      outer.position.set(x, y, z - length * 0.5);
      outer.name = 'thrusterPlume';
      parent.add(outer);

      const inner = new THREE.Mesh(
        new THREE.ConeGeometry(radius * 0.52, length * 0.62, 12),
        new THREE.MeshBasicMaterial({
          color: innerColor,
          transparent: true,
          opacity: 0.9,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      inner.rotation.x = -Math.PI / 2;
      inner.position.set(x, y, z - length * 0.31);
      inner.name = 'thrusterPlume';
      parent.add(inner);
    }

    function enableShadows(group) {
      group.traverse((obj) => {
        if (obj.isMesh && obj.name !== 'thrusterPlume' && obj.name !== 'navStrobe' && obj.name !== 'starCore') {
          obj.castShadow = true;
          obj.receiveShadow = true;
        }
      });
    }

    function createRealisticShip(tier) {
      const root = new THREE.Group();

      // -----------------------------------------------------------------------
      // TIER 1: 개척기 셔틀 (Pioneer Shuttle) — NASA / SpaceX 실사풍
      // -----------------------------------------------------------------------
      if (tier === 1) {
        const ceramicMat = new THREE.MeshStandardMaterial({
          map: TEX.ceramicWhite.map,
          bumpMap: TEX.ceramicWhite.bumpMap,
          bumpScale: 0.012,
          roughnessMap: TEX.ceramicWhite.roughnessMap,
          metalness: 0.22,
          roughness: 0.48
        });
        const thermalMat = new THREE.MeshStandardMaterial({
          map: TEX.thermalTiles,
          bumpMap: TEX.thermalTiles,
          bumpScale: 0.015,
          metalness: 0.2,
          roughness: 0.72
        });
        const kaptonGold = new THREE.MeshStandardMaterial({ color: 0xd99b26, metalness: 0.92, roughness: 0.28 });
        const darkMetal = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85, roughness: 0.35 });
        const solarMat = new THREE.MeshStandardMaterial({ map: TEX.solarGrid, metalness: 0.88, roughness: 0.16 });
        const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x09111f, metalness: 0.2, roughness: 0.08, clearcoat: 1.0 });

        // 상부 백색 세라믹 선체 + 하부 흑색 내열 타일
        const upperHull = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 1.7, 24), ceramicMat);
        upperHull.rotation.x = Math.PI / 2;
        root.add(upperHull);

        const heatBelly = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.16, 1.75), thermalMat);
        heatBelly.position.set(0, -0.38, -0.02);
        root.add(heatBelly);

        // 노즈콘 + 도킹 칼라 + 콕핏
        const nose = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.82, 24), ceramicMat);
        nose.rotation.x = Math.PI / 2;
        nose.position.z = 1.26;
        root.add(nose);

        const dockingRing = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.035, 10, 20), darkMetal);
        dockingRing.rotation.x = Math.PI / 2;
        dockingRing.position.set(0, 0.43, 0.18);
        root.add(dockingRing);

        const cockpit = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.28), glassMat);
        cockpit.position.set(0, 0.27, 0.88);
        cockpit.rotation.x = 0.28;
        root.add(cockpit);

        // 금박 단열재(Kapton Foil) 외부 연료 탱크 & 파이핑
        [-0.5, 0.5].forEach((x) => {
          const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 1.15, 16), kaptonGold);
          tank.rotation.x = Math.PI / 2;
          tank.position.set(x, -0.06, -0.1);
          root.add(tank);

          const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.2, 8), darkMetal);
          pipe.rotation.x = Math.PI / 2;
          pipe.position.set(x * 0.85, 0.08, -0.1);
          root.add(pipe);
        });

        // 트러스 지지대 & 태양광 어레이
        [-1.38, 1.38].forEach((x) => {
          const truss = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.6, 8), darkMetal);
          truss.rotation.z = Math.PI / 2;
          truss.position.set(x * 0.56, 0.08, 0.12);
          root.add(truss);

          const frame = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.035, 0.56), darkMetal);
          frame.position.set(x, 0.08, 0.12);
          root.add(frame);

          const cell = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.045, 0.48), solarMat);
          cell.position.set(x, 0.08, 0.12);
          root.add(cell);
        });

        // 델타 꼬리 날개 + RCS 블록
        const tailWing = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.07, 0.6), thermalMat);
        tailWing.position.set(0, -0.22, -0.5);
        root.add(tailWing);

        // 화학 로켓 벨 노즐 2기 + 마하 다이아몬드 플룸
        [-0.22, 0.22].forEach((x) => {
          const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.24, 0.42, 20), darkMetal);
          bell.rotation.x = Math.PI / 2;
          bell.position.set(x, -0.02, -1.06);
          root.add(bell);
          addEnginePlume(root, x, -0.02, -1.27, 0.17, 0.85, 0xf97316, 0xe0f2fe);
        });

        addNavStrobe(root, -1.94, 0.08, 0.12, 0xef4444, 0);
        addNavStrobe(root, 1.94, 0.08, 0.12, 0x22c55e, 0);
        addNavStrobe(root, 0, 0.48, -0.7, 0xffffff, 1.5);
      }

      // -----------------------------------------------------------------------
      // TIER 2: 궤도 요격함 (Orbital Interceptor) — 스텔스 항공우주 전투기
      // -----------------------------------------------------------------------
      else if (tier === 2) {
        const titaniumMat = new THREE.MeshStandardMaterial({
          map: TEX.titanium.map,
          bumpMap: TEX.titanium.bumpMap,
          bumpScale: 0.01,
          roughnessMap: TEX.titanium.roughnessMap,
          metalness: 0.88,
          roughness: 0.26
        });
        const gunmetalMat = new THREE.MeshStandardMaterial({
          map: TEX.gunmetal.map,
          bumpMap: TEX.gunmetal.bumpMap,
          bumpScale: 0.012,
          metalness: 0.84,
          roughness: 0.34
        });
        const canopyMat = new THREE.MeshPhysicalMaterial({
          color: 0x0c2438,
          metalness: 0.35,
          roughness: 0.05,
          clearcoat: 1.0,
          clearcoatRoughness: 0.04,
          reflectivity: 1.0
        });
        const ionCoreMat = new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x38bdf8,
          emissiveIntensity: 3.2
        });

        // 스텔스 각진 동체
        const fuselage = new THREE.Mesh(new THREE.ConeGeometry(0.46, 3.0, 6), titaniumMat);
        fuselage.rotation.x = Math.PI / 2;
        fuselage.scale.set(1.05, 0.48, 1.0);
        root.add(fuselage);

        // 고반사 틴팅 유리 콕핏 캐노피
        const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.28, 24, 16), canopyMat);
        canopy.scale.set(0.8, 0.48, 2.1);
        canopy.position.set(0, 0.16, 0.32);
        root.add(canopy);

        // 다각 델타윙
        const wingShape = new THREE.Shape();
        wingShape.moveTo(0, 1.0);
        wingShape.lineTo(1.9, -0.88);
        wingShape.lineTo(1.45, -1.16);
        wingShape.lineTo(0, -0.68);
        wingShape.lineTo(-1.45, -1.16);
        wingShape.lineTo(-1.9, -0.88);
        wingShape.closePath();

        const wing = new THREE.Mesh(
          new THREE.ExtrudeGeometry(wingShape, { depth: 0.065, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02 }),
          gunmetalMat
        );
        wing.rotation.x = Math.PI / 2;
        wing.position.y = 0.01;
        root.add(wing);

        // 측면 흡기 나셀 + 듀얼 짐벌 이온 추력기
        [-0.48, 0.48].forEach((x) => {
          const nacelle = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 1.35), gunmetalMat);
          nacelle.position.set(x, -0.02, -0.58);
          root.add(nacelle);

          const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.3, 16), titaniumMat);
          nozzle.rotation.x = Math.PI / 2;
          nozzle.position.set(x, -0.02, -1.32);
          root.add(nozzle);

          const core = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 10, 24), ionCoreMat);
          core.position.set(x, -0.02, -1.46);
          root.add(core);

          addEnginePlume(root, x, -0.02, -1.48, 0.12, 1.15, 0x38bdf8, 0xf0f9ff);
        });

        // 윙팁 레이저 포드
        [-1.52, 1.52].forEach((x) => {
          const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.048, 0.9, 10), titaniumMat);
          pod.rotation.x = Math.PI / 2;
          pod.position.set(x, 0.02, -0.52);
          root.add(pod);
        });

        addNavStrobe(root, -1.9, 0.0, -0.88, 0xef4444, 0);
        addNavStrobe(root, 1.9, 0.0, -0.88, 0x22c55e, 0);
      }

      // -----------------------------------------------------------------------
      // TIER 3: 성계 순양함 (System Cruiser) — 우주 해군 중순양함
      // -----------------------------------------------------------------------
      else if (tier === 3) {
        const navyMat = new THREE.MeshStandardMaterial({
          map: TEX.navySteel.map,
          bumpMap: TEX.navySteel.bumpMap,
          bumpScale: 0.015,
          roughnessMap: TEX.navySteel.roughnessMap,
          metalness: 0.78,
          roughness: 0.36
        });
        const armorMat = new THREE.MeshStandardMaterial({
          map: TEX.titanium.map,
          bumpMap: TEX.titanium.bumpMap,
          bumpScale: 0.014,
          metalness: 0.84,
          roughness: 0.3
        });
        const windowMat = new THREE.MeshStandardMaterial({
          color: 0x0b1120,
          emissive: 0xffffff,
          emissiveMap: TEX.crewWindows,
          emissiveIntensity: 2.0
        });
        const hangarGlow = new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xfde68a, emissiveIntensity: 2.2 });
        const plasmaGlow = new THREE.MeshStandardMaterial({ color: 0x2dd4bf, emissive: 0x2dd4bf, emissiveIntensity: 2.8 });

        // 다층 쐐기 선체
        const hull = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.5, 3.2), navyMat);
        root.add(hull);

        const bow = new THREE.Mesh(new THREE.ConeGeometry(0.82, 1.3, 4), armorMat);
        bow.rotation.x = Math.PI / 2;
        bow.rotation.y = Math.PI / 4;
        bow.scale.set(1.0, 0.44, 1.0);
        bow.position.z = 2.2;
        root.add(bow);

        // 측면 장갑, 승무원 창문 스트립 & 조명 격납고 베이
        [-0.82, 0.82].forEach((x) => {
          const flank = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.36, 2.2), armorMat);
          flank.position.set(x, -0.02, -0.12);
          root.add(flank);

          const winStrip = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.24, 1.9), windowMat);
          winStrip.position.set(x + (x > 0 ? 0.245 : -0.245), -0.02, -0.12);
          root.add(winStrip);

          const hangar = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.12, 0.42), hangarGlow);
          hangar.position.set(x + (x > 0 ? 0.24 : -0.24), -0.1, 0.55);
          root.add(hangar);
        });

        // 상부 함교 타워 + 회전 레이더 어레이
        const bridgeBase = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.3, 0.92), armorMat);
        bridgeBase.position.set(0, 0.38, -0.52);
        root.add(bridgeBase);

        const bridgeTop = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.22, 0.56), navyMat);
        bridgeTop.position.set(0, 0.6, -0.58);
        root.add(bridgeTop);

        const bridgeWin = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.055, 0.06), hangarGlow);
        bridgeWin.position.set(0, 0.61, -0.28);
        root.add(bridgeWin);

        const radar = new THREE.Group();
        radar.position.set(0, 0.78, -0.62);
        radar.name = 'radarDish';
        radar.add(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.035, 0.045), armorMat));
        root.add(radar);

        // 2연장 포탑 3기
        [[0, 0.29, 1.0], [-0.82, 0.19, 0.45], [0.82, 0.19, 0.45]].forEach(([x, y, z]) => {
          const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.1, 12), armorMat);
          turret.position.set(x, y, z);
          root.add(turret);
          [-0.038, 0.038].forEach((bx) => {
            const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.3, 8), armorMat);
            barrel.rotation.x = Math.PI / 2;
            barrel.position.set(x + bx, y + 0.02, z + 0.16);
            root.add(barrel);
          });
        });

        // 6연장 장갑 플라즈마 추력기
        [[-0.5, 0.12], [0, 0.12], [0.5, 0.12], [-0.5, -0.12], [0, -0.12], [0.5, -0.12]].forEach(([x, y]) => {
          const housing = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.3), armorMat);
          housing.position.set(x, y, -1.68);
          root.add(housing);
          const core = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.11, 0.06), plasmaGlow);
          core.position.set(x, y, -1.84);
          root.add(core);
          addEnginePlume(root, x, y, -1.86, 0.12, 0.9, 0x2dd4bf, 0xccfbf1);
        });

        addNavStrobe(root, -1.08, 0.14, -0.12, 0xef4444, 0);
        addNavStrobe(root, 1.08, 0.14, -0.12, 0x22c55e, 0);
        addNavStrobe(root, 0, 0.86, -0.62, 0xffffff, 1.2);
      }

      // -----------------------------------------------------------------------
      // TIER 4: 성간 드레드노트 (Interstellar Dreadnought) — 흑요석·브론즈 주력 전함
      // -----------------------------------------------------------------------
      else if (tier === 4) {
        const obsidianMat = new THREE.MeshStandardMaterial({
          map: TEX.obsidian.map,
          bumpMap: TEX.obsidian.bumpMap,
          bumpScale: 0.018,
          roughnessMap: TEX.obsidian.roughnessMap,
          metalness: 0.78,
          roughness: 0.38
        });
        const darkBronze = new THREE.MeshStandardMaterial({ color: 0x8c6d3f, metalness: 0.9, roughness: 0.28 });
        const windowMat = new THREE.MeshStandardMaterial({
          color: 0x0b0f19,
          emissive: 0xfef3c7,
          emissiveMap: TEX.crewWindows,
          emissiveIntensity: 1.8
        });
        const railGlow = new THREE.MeshStandardMaterial({ color: 0xe9d5ff, emissive: 0xc084fc, emissiveIntensity: 3.4 });
        const warpFieldGlow = new THREE.MeshStandardMaterial({ color: 0xd8b4fe, emissive: 0xa855f7, emissiveIntensity: 2.8 });

        // 후방 중장갑 선체
        const rearHull = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.72, 2.05), obsidianMat);
        rearHull.position.z = -0.9;
        root.add(rearHull);

        // 두 갈래 레일건 함수 (Twin-Prong Bow)
        [-0.52, 0.52].forEach((x) => {
          const prong = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.54, 2.35), obsidianMat);
          prong.position.set(x, 0, 1.15);
          root.add(prong);

          const bronzeCap = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.11, 2.15), darkBronze);
          bronzeCap.position.set(x, 0.28, 1.15);
          root.add(bronzeCap);

          const winSide = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.2, 1.7), windowMat);
          winSide.position.set(x + (x > 0 ? 0.265 : -0.265), 0, 1.1);
          root.add(winSide);

          // 내부 자기 가속 레일
          const rail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 2.2), railGlow);
          rail.position.set(x + (x > 0 ? -0.27 : 0.27), 0, 1.18);
          root.add(rail);
        });

        // 중앙 주포 레일건 코어
        const railBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 2.2, 16), darkBronze);
        railBarrel.rotation.x = Math.PI / 2;
        railBarrel.position.set(0, 0, 0.95);
        root.add(railBarrel);

        // 알큐비에레 다층 회전 워프 링 (Alcubierre Warp Ring)
        const warpOuter = new THREE.Group();
        warpOuter.name = 'warpRingOuter';
        warpOuter.position.z = -0.35;
        warpOuter.add(new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.11, 16, 64), darkBronze));
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.36), obsidianMat);
          pylon.position.set(Math.cos(a) * 1.48, Math.sin(a) * 1.48, 0);
          pylon.rotation.z = a;
          warpOuter.add(pylon);
        }
        root.add(warpOuter);

        const warpInner = new THREE.Group();
        warpInner.name = 'warpRingInner';
        warpInner.position.z = -0.35;
        warpInner.add(new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.04, 12, 64), warpFieldGlow));
        root.add(warpInner);

        // 후면 대형 추력기 3기
        [-0.5, 0, 0.5].forEach((x) => {
          const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.24, 0.28, 16), darkBronze);
          nozzle.rotation.x = Math.PI / 2;
          nozzle.position.set(x, 0, -2.0);
          root.add(nozzle);
          addEnginePlume(root, x, 0, -2.14, 0.2, 1.25, 0xc084fc, 0xfaf5ff);
        });

        addNavStrobe(root, -0.82, 0.38, 2.25, 0xef4444, 0);
        addNavStrobe(root, 0.82, 0.38, 2.25, 0x22c55e, 0);
      }

      // -----------------------------------------------------------------------
      // TIER 5: 차원 방주 (Celestial Ark) — 진주빛 세라믹 & GLSL 인공 항성 코어
      // -----------------------------------------------------------------------
      else if (tier === 5) {
        const pearlMat = new THREE.MeshPhysicalMaterial({
          map: TEX.pearlCeramic.map,
          bumpMap: TEX.pearlCeramic.bumpMap,
          bumpScale: 0.015,
          metalness: 0.15,
          roughness: 0.18,
          clearcoat: 1.0,
          clearcoatRoughness: 0.08
        });
        const champagneGold = new THREE.MeshPhysicalMaterial({
          color: 0xe6c88a,
          metalness: 0.94,
          roughness: 0.18,
          clearcoat: 0.6
        });
        const goldEmissive = new THREE.MeshStandardMaterial({
          color: 0xfef08a,
          emissive: 0xfacc15,
          emissiveIntensity: 2.6
        });

        // GLSL 커스텀 셰이더 인공 항성 / 특이점 코어
        const starCoreMat = new THREE.ShaderMaterial({
          uniforms: starCoreUniforms,
          vertexShader: `
            varying vec3 vPos;
            varying vec3 vNormal;
            void main() {
              vPos = position;
              vNormal = normalize(normalMatrix * normal);
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `,
          fragmentShader: `
            uniform float uTime;
            varying vec3 vPos;
            varying vec3 vNormal;
            float hash(vec3 p) {
              p = fract(p * 0.3183099 + 0.1);
              p *= 17.0;
              return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
            }
            float noise(vec3 x) {
              vec3 i = floor(x);
              vec3 f = fract(x);
              f = f * f * (3.0 - 2.0 * f);
              return mix(
                mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
                    mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
                mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
                    mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
            }
            void main() {
              float n = noise(vPos * 4.5 + vec3(uTime * 0.9, -uTime * 0.6, uTime * 0.4));
              float n2 = noise(vPos * 9.0 - vec3(uTime * 1.4));
              float plasma = n * 0.65 + n2 * 0.35;
              vec3 col = mix(vec3(1.0, 0.58, 0.12), vec3(1.0, 0.98, 0.85), smoothstep(0.25, 0.8, plasma));
              float rim = pow(1.0 - abs(vNormal.z), 2.0);
              col += vec3(1.0, 0.85, 0.4) * rim * 0.9;
              gl_FragColor = vec4(col * 1.85, 1.0);
            }
          `
        });
        const starCore = new THREE.Mesh(new THREE.IcosahedronGeometry(0.54, 5), starCoreMat);
        starCore.name = 'starCore';
        root.add(starCore);

        // 기울어진 강착 원반 & 자이로 링
        const accretion = new THREE.Mesh(
          new THREE.RingGeometry(0.72, 1.18, 64),
          new THREE.MeshBasicMaterial({
            color: 0xfde047,
            transparent: true,
            opacity: 0.55,
            side: THREE.DoubleSide,
            blending: THREE.AdditiveBlending
          })
        );
        accretion.rotation.x = Math.PI / 2.4;
        accretion.name = 'gyro1';
        root.add(accretion);

        const gyroRing = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.035, 14, 64), champagneGold);
        gyroRing.name = 'gyro2';
        root.add(gyroRing);

        // 상하 대성당풍 모놀리스 첨탑
        const upperSpire = new THREE.Mesh(new THREE.ConeGeometry(0.46, 1.5, 6), pearlMat);
        upperSpire.position.set(0, 1.48, 0);
        upperSpire.name = 'floatPart';
        upperSpire.userData = { baseY: 1.48, phase: 0 };
        root.add(upperSpire);

        const lowerSpire = new THREE.Mesh(new THREE.ConeGeometry(0.46, 1.5, 6), pearlMat);
        lowerSpire.rotation.x = Math.PI;
        lowerSpire.position.set(0, -1.48, 0);
        lowerSpire.name = 'floatPart';
        lowerSpire.userData = { baseY: -1.48, phase: Math.PI };
        root.add(lowerSpire);

        // 대칭형 거대 진주빛 날개 + 샴페인 골드 트림
        [-1, 1].forEach((dir) => {
          const wingGroup = new THREE.Group();
          wingGroup.name = 'floatPart';
          wingGroup.userData = { baseY: 0, phase: dir > 0 ? 0.6 : 2.2 };

          const mainWing = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.22, 3.1), pearlMat);
          mainWing.position.set(dir * 1.98, 0, -0.18);
          mainWing.rotation.y = dir * -0.2;
          wingGroup.add(mainWing);

          const goldTrim = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.06, 3.16), champagneGold);
          goldTrim.position.set(dir * 1.98, 0.13, -0.18);
          goldTrim.rotation.y = dir * -0.2;
          wingGroup.add(goldTrim);

          const lightVein = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.24, 2.5), goldEmissive);
          lightVein.position.set(dir * 1.65, 0, -0.18);
          lightVein.rotation.y = dir * -0.2;
          wingGroup.add(lightVein);

          root.add(wingGroup);
        });

        // 궤도 부유 오벨리스크 & 황금 빛 입자
        const obeliskOrbit = new THREE.Group();
        obeliskOrbit.name = 'obeliskOrbit';
        for (let i = 0; i < 6; i++) {
          const angle = (i * Math.PI * 2) / 6;
          const r = 2.7;
          const obelisk = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), champagneGold);
          obelisk.scale.set(0.62, 2.3, 0.62);
          const yOff = i % 2 === 0 ? 0.85 : -0.85;
          obelisk.position.set(Math.cos(angle) * r, yOff, Math.sin(angle) * r);
          obelisk.name = 'floatPart';
          obelisk.userData = { baseY: yOff, phase: i * 1.05 };
          obeliskOrbit.add(obelisk);
        }
        root.add(obeliskOrbit);
      }

      enableShadows(root);
      return root;
    }

    // =========================================================================
    // 6-2. 50종 실시간 3D 모듈 업그레이드 파츠 빌더 (티어 1~5 × 각 10종)
    // =========================================================================
    function createFresnelShield(radius, colorHex, scaleVec = [1, 1, 1]) {
      const mat = new THREE.ShaderMaterial({
        uniforms: { uColor: { value: new THREE.Color(colorHex) } },
        vertexShader: `
          varying vec3 vNormal;
          varying vec3 vViewDir;
          void main() {
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vNormal = normalize(normalMatrix * normal);
            vViewDir = normalize(-mv.xyz);
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: `
          uniform vec3 uColor;
          varying vec3 vNormal;
          varying vec3 vViewDir;
          void main() {
            float f = pow(1.0 - abs(dot(vNormal, vViewDir)), 2.6);
            gl_FragColor = vec4(uColor * 1.4, f * 0.55);
          }
        `,
        transparent: true,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false
      });
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 32, 24), mat);
      mesh.scale.set(scaleVec[0], scaleVec[1], scaleVec[2]);
      return mesh;
    }

    function createTierUpgradeMesh(tier, idx) {
      const g = new THREE.Group();
      const darkSteel = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85, roughness: 0.3 });
      const brightSteel = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.88, roughness: 0.25 });
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xe6c27a, metalness: 0.94, roughness: 0.22 });
      const thermalMat = new THREE.MeshStandardMaterial({ map: TEX.thermalTiles, metalness: 0.25, roughness: 0.7 });
      const solarMat = new THREE.MeshStandardMaterial({ map: TEX.solarGrid, metalness: 0.88, roughness: 0.16 });

      const glow = (hex, intensity = 2.6) => new THREE.MeshStandardMaterial({ color: hex, emissive: hex, emissiveIntensity: intensity });

      // ---------------- TIER 1 (10종) ----------------
      if (tier === 1) {
        if (idx === 0) { // 보조 고체 로켓 부스터
          [-0.78, 0.78].forEach((x) => {
            const b = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 1.45, 16), brightSteel);
            b.rotation.x = Math.PI / 2; b.position.set(x, -0.18, -0.35); g.add(b);
            const tip = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.35, 16), darkSteel);
            tip.rotation.x = Math.PI / 2; tip.position.set(x, -0.18, 0.55); g.add(tip);
            addEnginePlume(g, x, -0.18, -1.08, 0.13, 0.7, 0xf97316, 0xffffff);
          });
        } else if (idx === 1) { // 확장형 태양광 날개
          [-2.48, 2.48].forEach((x) => {
            const panel = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.04, 0.52), solarMat);
            panel.position.set(x, 0.08, 0.12); g.add(panel);
          });
        } else if (idx === 2) { // 강화 세라믹 내열 장갑
          [-0.45, 0.45].forEach((x) => {
            const plate = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.26, 1.35), thermalMat);
            plate.position.set(x, 0.18, -0.05); g.add(plate);
          });
        } else if (idx === 3) { // 외부 보조 연료 탱크
          [-0.36, 0.36].forEach((x) => {
            const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.95, 14), goldMat);
            pod.rotation.x = Math.PI / 2; pod.position.set(x, -0.5, -0.15); g.add(pod);
          });
        } else if (idx === 4) { // 궤도 도킹 어댑터
          const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.28, 18), brightSteel);
          collar.rotation.x = Math.PI / 2; collar.position.set(0, 0, 1.72); g.add(collar);
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.035, 10, 20), darkSteel);
          ring.position.set(0, 0, 1.86); g.add(ring);
        } else if (idx === 5) { // 심우주 통신 안테나
          const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.35, 8), darkSteel);
          mast.position.set(0, 0.58, -0.32); g.add(mast);
          const dish = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 10, 0, Math.PI * 2, 0, 0.9), brightSteel);
          dish.rotation.x = -Math.PI / 1.5; dish.position.set(0, 0.78, -0.25); g.add(dish);
        } else if (idx === 6) { // 자세 제어 RCS 추력기
          [[-0.42, 0.22, 0.72], [0.42, 0.22, 0.72], [-0.46, 0.22, -0.68], [0.46, 0.22, -0.68]].forEach(([x, y, z]) => {
            const rcs = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.16), darkSteel);
            rcs.position.set(x, y, z); g.add(rcs);
          });
        } else if (idx === 7) { // 소형 파편 방어 레이저
          const base = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.1, 12), darkSteel);
          base.position.set(0, -0.5, 0.65); g.add(base);
          const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.45, 8), glow(0xf59e0b, 2.2));
          barrel.rotation.x = Math.PI / 2; barrel.position.set(0, -0.52, 0.88); g.add(barrel);
        } else if (idx === 8) { // 탐사 스캐너 포드
          const pod = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.32), darkSteel);
          pod.position.set(0, 0.48, 0.56); g.add(pod);
          const lens = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), glow(0xf97316, 3.0));
          lens.position.set(0, 0.48, 0.72); g.add(lens);
        } else if (idx === 9) { // 과출력 추진 노즐
          [-0.22, 0.22].forEach((x) => {
            const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.04, 10, 24), glow(0xf59e0b, 3.2));
            ring.position.set(x, -0.02, -1.26); g.add(ring);
          });
        }
      }

      // ---------------- TIER 2 (10종) ----------------
      else if (tier === 2) {
        if (idx === 0) { // 카나드 전방 날개
          [-0.62, 0.62].forEach((x) => {
            const fin = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.045, 0.26), brightSteel);
            fin.position.set(x, 0.04, 0.86); fin.rotation.y = x > 0 ? -0.38 : 0.38; g.add(fin);
          });
        } else if (idx === 1) { // 듀얼 이온 부스터
          [-0.95, 0.95].forEach((x) => {
            const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.95, 14), darkSteel);
            pod.rotation.x = Math.PI / 2; pod.position.set(x, -0.04, -0.82); g.add(pod);
            addEnginePlume(g, x, -0.04, -1.32, 0.1, 0.95, 0x38bdf8, 0xffffff);
          });
        } else if (idx === 2) { // 날개 끝 펄스 캐논
          [-1.85, 1.85].forEach((x) => {
            const gun = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.045, 1.15, 10), brightSteel);
            gun.rotation.x = Math.PI / 2; gun.position.set(x, 0.03, -0.45); g.add(gun);
            const tip = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 10), glow(0x38bdf8, 3.0));
            tip.position.set(x, 0.03, 0.14); g.add(tip);
          });
        } else if (idx === 3) { // 하부 미사일 런처
          [-0.85, 0.85].forEach((x) => {
            const rack = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.56), darkSteel);
            rack.position.set(x, -0.15, -0.25); g.add(rack);
          });
        } else if (idx === 4) { // 스텔스 복합 장갑판
          [-0.42, 0.42].forEach((x) => {
            const armor = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 1.55), thermalMat);
            armor.position.set(x, 0.16, -0.2); armor.rotation.z = x > 0 ? -0.35 : 0.35; g.add(armor);
          });
        } else if (idx === 5) { // 에너지 편향 실드
          g.add(createFresnelShield(2.15, 0x38bdf8, [1.05, 0.46, 0.92]));
        } else if (idx === 6) { // 전술 타겟팅 포드
          const fin = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.3, 0.65), darkSteel);
          fin.position.set(0, 0.34, -0.45); g.add(fin);
          const optic = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), glow(0x38bdf8, 3.2));
          optic.position.set(0, 0.42, -0.12); g.add(optic);
        } else if (idx === 7) { // 고출력 이온 컨듀잇
          [-1, 1].forEach((d) => {
            const strip = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.08, 0.05), glow(0x38bdf8, 2.8));
            strip.position.set(d * 0.92, 0.04, -0.32); strip.rotation.y = d * -0.78; g.add(strip);
          });
        } else if (idx === 8) { // 추력 편향 벡터 노즐
          [-0.48, 0.48].forEach((x) => {
            [0.14, -0.14].forEach((y) => {
              const vane = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.25), brightSteel);
              vane.position.set(x, y, -1.52); g.add(vane);
            });
          });
        } else if (idx === 9) { // 오버드라이브 코어
          [-0.48, 0.48].forEach((x) => {
            const halo = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.025, 10, 24), glow(0x7dd3fc, 3.4));
            halo.position.set(x, -0.02, -1.56); g.add(halo);
          });
        }
      }

      // ---------------- TIER 3 (10종) ----------------
      else if (tier === 3) {
        if (idx === 0) { // 중형 플라즈마 포탑
          [[-0.36, 0.32, 0.4], [0.36, 0.32, 0.4], [-0.36, 0.32, 1.25], [0.36, 0.32, 1.25]].forEach(([x, y, z]) => {
            const t = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.11, 12), brightSteel);
            t.position.set(x, y, z); g.add(t);
            const b = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.34, 8), glow(0x2dd4bf, 2.2));
            b.rotation.x = Math.PI / 2; b.position.set(x, y + 0.02, z + 0.18); g.add(b);
          });
        } else if (idx === 1) { // 측면 브로드사이드 포대
          [-1.15, 1.15].forEach((x) => {
            const sponson = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 1.35), darkSteel);
            sponson.position.set(x, -0.02, -0.1); g.add(sponson);
          });
        } else if (idx === 2) { // 함교 장갑 증설
          const cit = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.24, 1.05), brightSteel);
          cit.position.set(0, 0.42, -0.52); g.add(cit);
        } else if (idx === 3) { // 회전식 장거리 레이더
          const dish = new THREE.Group();
          dish.position.set(0, 0.92, -0.58); dish.name = 'radarDish';
          dish.add(new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.06, 0.08), glow(0x2dd4bf, 2.0)));
          g.add(dish);
        } else if (idx === 4) { // 측면 격납고 드론 베이 (궤도 호위 드론 2기)
          const orbit = new THREE.Group(); orbit.name = 'upgradeOrbit';
          [-1.7, 1.7].forEach((x) => {
            const d = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0), brightSteel);
            d.position.set(x, 0.28, 0.2); orbit.add(d);
            const e = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), glow(0x2dd4bf, 3.0));
            e.position.set(x, 0.28, 0.08); orbit.add(e);
          });
          g.add(orbit);
        } else if (idx === 5) { // 보조 플라즈마 추력기
          [-0.96, 0.96].forEach((x) => {
            const nac = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 1.25, 14), darkSteel);
            nac.rotation.x = Math.PI / 2; nac.position.set(x, -0.02, -1.25); g.add(nac);
            addEnginePlume(g, x, -0.02, -1.9, 0.14, 1.0, 0x2dd4bf, 0xffffff);
          });
        } else if (idx === 6) { // 전자전 재밍 안테나
          [[0, 0.46, 1.65], [0, 0.88, -1.15]].forEach(([x, y, z]) => {
            const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.04, 0.65, 8), brightSteel);
            spire.position.set(x, y, z); g.add(spire);
          });
        } else if (idx === 7) { // 함수 충각 강화 장갑
          const prow = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.95, 4), brightSteel);
          prow.rotation.x = Math.PI / 2; prow.rotation.y = Math.PI / 4;
          prow.scale.set(1.1, 0.45, 1.0); prow.position.set(0, -0.04, 2.72); g.add(prow);
        } else if (idx === 8) { // 다층 에너지 방어막
          g.add(createFresnelShield(2.85, 0x2dd4bf, [0.58, 0.36, 1.15]));
        } else if (idx === 9) { // 성계 도약 컨덴서
          [0.15, 0.65, 1.15].forEach((z) => {
            const coil = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.1, 0.16), glow(0x2dd4bf, 3.0));
            coil.position.set(0, 0.3, z); g.add(coil);
          });
        }
      }

      // ---------------- TIER 4 (10종) ----------------
      else if (tier === 4) {
        if (idx === 0) { // 이중 워프 링 증폭기
          const r2 = new THREE.Group(); r2.name = 'warpRingInner'; r2.position.z = -0.35;
          r2.add(new THREE.Mesh(new THREE.TorusGeometry(1.78, 0.06, 12, 64), glow(0xc084fc, 2.8)));
          g.add(r2);
        } else if (idx === 1) { // 함수 레일건 가속 레일
          [-0.22, 0.22].forEach((x) => {
            const bar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 1.6), glow(0xe879f9, 3.2));
            bar.position.set(x, 0, 2.35); g.add(bar);
          });
        } else if (idx === 2) { // 초중량 반응 장갑
          [-0.95, 0.95].forEach((x) => {
            const blk = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.46, 1.75), goldMat);
            blk.position.set(x, 0, -0.85); g.add(blk);
          });
        } else if (idx === 3) { // 대함 빔 포탑 배열
          [[-0.5, 0.4, 0.5], [0.5, 0.4, 0.5], [-0.5, 0.4, 1.4], [0.5, 0.4, 1.4], [-0.45, 0.44, -0.8], [0.45, 0.44, -0.8]].forEach(([x, y, z]) => {
            const t = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.28), goldMat);
            t.position.set(x, y, z); g.add(t);
          });
        } else if (idx === 4) { // 전술 지휘 첨탑
          const spire = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.85, 0.52), darkSteel);
          spire.position.set(0, 0.78, -1.15); g.add(spire);
          const cap = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.56), glow(0xc084fc, 2.8));
          cap.position.set(0, 1.15, -1.15); g.add(cap);
        } else if (idx === 5) { // 측면 미사일 사일로
          [-0.92, 0.92].forEach((x) => {
            const vls = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 1.2), darkSteel);
            vls.position.set(x, 0.22, 0.95); g.add(vls);
          });
        } else if (idx === 6) { // 호위 요격기 편대 (4기)
          const orbit = new THREE.Group(); orbit.name = 'upgradeOrbit';
          for (let i = 0; i < 4; i++) {
            const a = (i * Math.PI) / 2;
            const f = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.34, 4), brightSteel);
            f.rotation.x = Math.PI / 2;
            f.position.set(Math.cos(a) * 2.2, (i % 2 === 0 ? 0.55 : -0.55), Math.sin(a) * 2.2);
            orbit.add(f);
          }
          g.add(orbit);
        } else if (idx === 7) { // 중력자 방어막 생성기
          g.add(createFresnelShield(2.85, 0xc084fc, [0.76, 0.65, 1.08]));
        } else if (idx === 8) { // 반물질 에너지 도관
          [-0.84, 0.84].forEach((x) => {
            const c = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 1.85), glow(0xe879f9, 3.2));
            c.position.set(x, 0.12, -0.9); g.add(c);
          });
        } else if (idx === 9) { // 차원 도약 특이점 코어
          const halo = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.03, 10, 64), glow(0xf0abfc, 3.4));
          halo.position.z = -0.35; g.add(halo);
        }
      }

      // ---------------- TIER 5 (10종) ----------------
      else if (tier === 5) {
        if (idx === 0) { // 외곽 부유 오벨리스크 (4기 추가)
          const orb = new THREE.Group(); orb.name = 'obeliskOrbit';
          for (let i = 0; i < 4; i++) {
            const a = (i * Math.PI) / 2 + Math.PI / 4;
            const ob = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), goldMat);
            ob.scale.set(0.55, 2.8, 0.55);
            ob.position.set(Math.cos(a) * 3.6, 0, Math.sin(a) * 3.6);
            orb.add(ob);
          }
          g.add(orb);
        } else if (idx === 1) { // 황금빛 광륜 링
          const halo = new THREE.Mesh(new THREE.TorusGeometry(2.65, 0.055, 14, 80), glow(0xfde047, 2.8));
          halo.name = 'gyro1'; g.add(halo);
        } else if (idx === 2) { // 성간 수호 드론 군집 (6기)
          const swarm = new THREE.Group(); swarm.name = 'upgradeOrbit';
          for (let i = 0; i < 6; i++) {
            const a = (i * Math.PI * 2) / 6;
            const d = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), glow(0xfef08a, 3.0));
            d.position.set(Math.cos(a) * 2.2, Math.sin(a * 2) * 0.9, Math.sin(a) * 2.2);
            swarm.add(d);
          }
          g.add(swarm);
        } else if (idx === 3) { // 차원 공명 파일런
          [-3.25, 3.25].forEach((x) => {
            const py = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 2.1, 6), goldMat);
            py.position.set(x, 0, -0.18); g.add(py);
          });
        } else if (idx === 4) { // 인공 항성 코로나 증폭
          const corona = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.045, 12, 64), glow(0xfacc15, 3.5));
          corona.rotation.x = Math.PI / 2; corona.name = 'gyro2'; g.add(corona);
        } else if (idx === 5) { // 신성 기하학 장갑 문양
          [-1, 1].forEach((d) => {
            const crest = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.72, 6), goldMat);
            crest.position.set(d * 2.0, 0.45, -0.18); crest.rotation.x = Math.PI / 2; g.add(crest);
          });
        } else if (idx === 6) { // 중력 렌즈 왜곡장
          g.add(createFresnelShield(3.75, 0xfef08a, [1.05, 0.72, 0.92]));
        } else if (idx === 7) { // 태양광 집속 빔 포대
          [[-1.6, 0.65, 1.4], [1.6, 0.65, 1.4], [-1.6, -0.65, 1.4], [1.6, -0.65, 1.4]].forEach(([x, y, z]) => {
            const lance = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.95, 6), glow(0xfde047, 2.8));
            lance.rotation.x = Math.PI / 2; lance.position.set(x, y, z); g.add(lance);
          });
        } else if (idx === 8) { // 아공간 에너지 브릿지
          [-1.1, 1.1].forEach((x) => {
            const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.45, 8), glow(0xfef08a, 3.2));
            beam.rotation.z = Math.PI / 2; beam.position.set(x, 0, -0.18); g.add(beam);
          });
        } else if (idx === 9) { // 초월적 각성 (상하 황금 왕관 링)
          [2.15, -2.15].forEach((y) => {
            const crown = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.04, 12, 48), glow(0xfef08a, 3.4));
            crown.rotation.x = Math.PI / 2; crown.position.set(0, y, 0); crown.name = 'gyro1'; g.add(crown);
          });
        }
      }

      enableShadows(g);
      return g;
    }

    // =========================================================================
    // 7. GLB 정규화, 와이어프레임, HUD & 50종 업그레이드 UI 업데이트
    // =========================================================================
    function createSpaceEnvironmentMap(renderer) {
      const pmrem = new THREE.PMREMGenerator(renderer);
      pmrem.compileEquirectangularShader();
      const envScene = new THREE.Scene();
      envScene.background = new THREE.Color(0x03050c);

      // 태양 하이라이트 돔
      const sunOrb = new THREE.Mesh(
        new THREE.SphereGeometry(8, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0xfff7e6 })
      );
      sunOrb.position.set(40, 22, -45);
      envScene.add(sunOrb);

      // 하단 행성 반사광 패널
      const planetBounce = new THREE.Mesh(
        new THREE.SphereGeometry(28, 20, 20),
        new THREE.MeshBasicMaterial({ color: 0x1d4ed8 })
      );
      planetBounce.position.set(-25, -38, -20);
      envScene.add(planetBounce);

      // 은은한 성운 림광
      const nebulaPanel = new THREE.Mesh(
        new THREE.SphereGeometry(18, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0x4c1d95 })
      );
      nebulaPanel.position.set(30, -10, 35);
      envScene.add(nebulaPanel);

      const rt = pmrem.fromScene(envScene, 0.04);
      pmrem.dispose();
      return rt.texture;
    }


  const envCache = new WeakMap();
  // build a ship (tier 1..5) with the installed module indices; envMap comes from the renderer that will draw it
  function build(tier, mods, renderer, opts) {
    if (!TEX) TEX = makeTEX();
    const root = createRealisticShip(tier);
    const parts = [];
    for (let i = 0; i < 10; i++) {
      const p = createTierUpgradeMesh(tier, i); p.visible = !!(mods && mods.includes(i)); root.add(p); parts.push(p);
    }
    let env = null;
    if (renderer) { env = envCache.get(renderer); if (!env) { env = createSpaceEnvironmentMap(renderer); envCache.set(renderer, env); } }
    root.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = o.receiveShadow = false;
      const m = o.material;
      if (env && m && (m.isMeshStandardMaterial || m.isMeshPhysicalMaterial)) { m.envMap = env; m.envMapIntensity = (opts && opts.envI) || 0.85; m.needsUpdate = true; }
    });
    // size: normalize so the ship's length (z) is 1 for in-scene use
    const box = new THREE.Box3().setFromObject(root), size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
    root.userData.len = Math.max(size.z, size.x * 0.7, 1e-3); root.userData.center = c; root.userData.parts = parts; root.userData.tier = tier;
    return root;
  }
  function setMods(root, mods) { root.userData.parts.forEach((p, i) => { p.visible = mods.includes(i); }); }
  // per-frame animation (plumes, strobes, rotating parts)
  function animate(root, elapsed, warp, thrust) {
    starCoreUniforms.uTime.value = elapsed;
    const plumeBoost = (warp ? 2.1 : 1.0) * (thrust == null ? 1 : 0.25 + thrust);
    root.traverse((child) => {
      if (child.name === 'thrusterPlume') { const f = (0.9 + Math.sin(elapsed * 28) * 0.12) * plumeBoost; child.scale.set(1, f, 1); child.visible = plumeBoost > 0.05; }
      else if (child.name === 'navStrobe') child.visible = Math.sin(elapsed * 4.5 + child.userData.phase) > 0.72;
      else if (child.name === 'radarDish') child.rotation.y += 0.03;
      else if (child.name === 'warpRingOuter') child.rotation.z += warp ? 0.055 : 0.012;
      else if (child.name === 'warpRingInner') child.rotation.z -= warp ? 0.08 : 0.018;
      else if (child.name === 'gyro1') child.rotation.z += 0.008;
      else if (child.name === 'gyro2') { child.rotation.x += 0.01; child.rotation.y -= 0.012; }
      else if (child.name === 'obeliskOrbit') child.rotation.y += 0.004;
      else if (child.name === 'upgradeOrbit') child.rotation.y += 0.018;
      else if (child.name === 'floatPart' && child.userData.baseY !== undefined) child.position.y = child.userData.baseY + Math.sin(elapsed * 1.5 + child.userData.phase) * 0.09;
    });
  }
  // paint scheme from the shipyard: hull plates take the paint colour, glowing trim and engine plumes the accent colours.
  // The original colours are kept so the classic scheme (or another paint) can be applied again.
  function paint(root, skin) {
    if (!TEX) TEX = makeTEX();
    const hullMaps = new Set(["ceramicWhite", "titanium", "gunmetal", "navySteel", "obsidian", "pearlCeramic"].map(k => TEX[k] && TEX[k].map).filter(Boolean));
    const plain = !skin || skin.key === "classic";
    const white = new THREE.Color(1, 1, 1);
    const hull = new THREE.Color(plain ? "#ffffff" : skin.hull), trim = new THREE.Color(plain ? "#ffffff" : skin.trim), flame = new THREE.Color(plain ? "#ffffff" : skin.flame);
    const tint = white.clone().lerp(hull, 0.8);
    root.traverse((o) => {
      if (!o.isMesh || !o.material) return;
      for (const m of (Array.isArray(o.material) ? o.material : [o.material])) {
        if (!m.userData) m.userData = {};
        if (!m.userData._orig) m.userData._orig = { c: m.color ? m.color.clone() : null, e: m.emissive ? m.emissive.clone() : null };
        const O = m.userData._orig;
        if (plain) { if (O.c) m.color.copy(O.c); if (O.e) m.emissive.copy(O.e); continue; }
        if (o.name === "thrusterPlume") { if (O.c) m.color.copy(O.c).lerp(flame, 0.7); continue; }
        if (m.map && hullMaps.has(m.map) && O.c) { m.color.copy(O.c).multiply(tint); continue; }
        if (O.e && O.e.getHex() !== 0 && !m.emissiveMap && (m.emissiveIntensity || 0) >= 1) { m.emissive.copy(O.e).lerp(trim, 0.85); if (O.c) m.color.copy(O.c).lerp(trim, 0.6); }
      }
    });
    root.userData.paint = plain ? "classic" : skin.key;
  }
  return { TIERS: SHIP_TIERS, UPGRADES: TIER_UPGRADES, build, setMods, animate, paint };
})();
