    // =====================================================
    // 12i. BLACK HOLES ON THE WAY — a short film at the middle of some long stops of the voyage, and on first arriving at one
    // =====================================================
    const BH_FILM = {
      gaiabh1: { o: { disc: 0, sky: 1.15, star: { r: 0.045, color: "#ffe7b4" } }, from: 46, to: 11, tilt: [0.10, 0.02], roll: [0.25, -0.1], sweep: 1,
        name: L("가이아 BH1"), small: L("지구에서 약 1,560광년 · 땅꾼자리"),
        story: L("지금까지 알려진 가장 가까운 블랙홀이다. 삼키는 가스가 없어 보이지 않고, 뒤에서 오는 별빛만 휘어 보인다.") },
      a0620: { o: { disc: 0.8, outer: 10, inner: 3, tint: "#ffd2a0", star: { r: 0.11, color: "#ff9a55" } }, from: 52, to: 17, tilt: [0.55, 0.14], roll: [-0.35, 0.12], sweep: -1,
        name: L("외뿔소자리 A0620-00"), small: L("지구에서 약 3,500광년 · 외뿔소자리"),
        story: L("태양보다 작은 별이 8시간도 안 걸려 블랙홀을 한 바퀴 돈다. 별에서 끌려온 가스가 원반을 이룬다.") },
      cygx1: { o: { disc: 1, outer: 12, jet: 0.7, tint: "#d5e4ff", star: { r: 0.3, color: "#a9c6ff" } }, from: 60, to: 22, tilt: [0.32, 0.12], roll: [0.3, 0.08], sweep: 1,
        name: L("백조자리 X-1"), small: L("지구에서 약 7,200광년 · 백조자리"),
        story: L("푸른 초거성의 가스를 끌어당기는 블랙홀이다. 1964년 로켓에 실은 X선 측정기로 처음 발견했다.") },
      sgrA: { o: { disc: 0.75, outer: 12, inner: 3, tint: "#ffcf9a", sky: 1.9 }, from: 58, to: 18, tilt: [0.05, 0.42], roll: [-0.15, -0.3], sweep: -1,
        name: L("궁수자리 A*"), small: L("지구에서 약 2만 7천 광년 · 우리은하 한가운데"),
        story: L("태양 430만 개만큼 무거운 블랙홀이다. 우리은하의 별들이 모두 이 중심을 둘러싸고 있다.") },
      m87: { o: { disc: 1.1, outer: 16, inner: 2.8, jet: 1.3, tint: "#ffd9b0", sky: 0.55 }, from: 70, to: 25, tilt: [0.75, 0.2], roll: [0.1, 0.35], sweep: 1,
        name: L("M87 블랙홀"), small: L("지구에서 약 5,500만 광년 · 처녀자리"),
        story: L("태양 65억 개만큼 무겁다. 인류가 처음 사진에 담은 블랙홀로, 가운데에서 빛에 가까운 속도로 물질을 뿜어낸다.") }
    };
    async function playBlackHole(key, there) {
      const F = BH_FILM[key]; if (!F || save.launchFilm === "off") return;
      save.voy.seen = save.voy.seen || {}; save.voy.seen["bh_" + key] = 1; persistSave();
      const q = save.launchFilm === "short" ? 0.6 : 1;   // the short-film setting: the same flight in 8 seconds
      const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      await apRun({ dur: 13 * q, small: F.small, title: F.name, story: F.story, storyAt: 2.4 * q,
        build(S) { S.bh = BlackHole.make(F.o); S.scene.add(S.bh); S.scene.environment = null; S.draw = (R, sc, cam) => BlackHole.draw(R, sc, cam, 900); },
        step(S, t) {
          if (!S.hi) { S.hi = 1; S.sub.textContent = there ? L("블랙홀에 도착했어요") : L("항해 중에 블랙홀을 만났어요"); }
          const k = calm ? 0.8 : ease(t / (11.5 * q)), r = F.from * Math.pow(F.to / F.from, k), el = F.tilt[0] + (F.tilt[1] - F.tilt[0]) * k, az = F.sweep * (calm ? 0.3 : -0.55 + 1.25 * k);
          const pos = [Math.sin(az) * Math.cos(el) * r, Math.sin(el) * r, Math.cos(az) * Math.cos(el) * r];
          S.bh.userData.look(pos, [0, 0, 0], 52, S.cam.aspect, t * (calm ? 0.3 : 1), F.roll[0] + (F.roll[1] - F.roll[0]) * k, 0.12);
          // the companion star sits well behind, a little to one side; for the lone hole it passes right behind it
          if (F.o.star) { const sa = key === "gaiabh1" ? -0.34 + 0.62 * k : key === "cygx1" ? 0.72 : -0.5 + 0.25 * k; S.bh.userData.u.uStarP.value.set(Math.sin(sa), 0.16 - 0.1 * k, -Math.cos(sa)).normalize(); }
          if (t > 9 * q && !S.said) { S.said = 1; S.sub.textContent = L("빛이 휘는 정도를 물리식으로 계산해 그렸어요"); }
        } });
    }
