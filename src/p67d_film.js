    // =====================================================
    // 12d. LAUNCH FILM — the probe's real rocket on its own pad: countdown, lift-off, staging in slow motion,
    //      the first stage coming home (drone ship · landing pads · tower arms · parachutes), then the payload in orbit
    // =====================================================
    let LX = null;
    function launchInit() {
      const T = window.THREE, ov = $("launch-ov"); if (!T || !ov) return null;
      const cv = ov.querySelector("canvas");
      let R; try { R = new T.WebGLRenderer({ canvas: cv, antialias: true }); } catch (e) { return null; }
      R.setPixelRatio(Math.min(1.5, devicePixelRatio || 1)); R.setClearColor(0x000000, 1);
      const scene = new T.Scene(), cam = new T.PerspectiveCamera(50, 1, 0.1, 9000);
      const skyU = { uAlt: { value: 0 }, uDay: { value: 0 } };
      const sky = new T.Mesh(new T.SphereGeometry(4000, 32, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: skyU,
        vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
        fragmentShader: "uniform float uAlt, uDay; varying vec3 vP; void main(){ float y = clamp(vP.y*0.5+0.5,0.0,1.0); vec3 lowD = mix(vec3(0.98,0.62,0.38), vec3(0.72,0.84,0.95), uDay); vec3 highD = mix(vec3(0.12,0.22,0.48), vec3(0.22,0.46,0.82), uDay); vec3 low = mix(lowD, vec3(0.03,0.05,0.12), uAlt); vec3 high = mix(highD, vec3(0.0,0.0,0.02), uAlt); vec3 c = mix(low, high, pow(y,0.55)); gl_FragColor = vec4(c,1.0); }" }));
      sky.frustumCulled = false; scene.add(sky);
      const sg = new T.BufferGeometry(), sp = new Float32Array(1500 * 3);
      for (let i = 0; i < 1500; i++) { const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, r = Math.sqrt(1 - u * u); sp[i * 3] = Math.cos(a) * r * 3500; sp[i * 3 + 1] = Math.abs(u) * 3500; sp[i * 3 + 2] = Math.sin(a) * r * 3500; }
      sg.setAttribute("position", new T.BufferAttribute(sp, 3));
      const stars = new T.Points(sg, new T.PointsMaterial({ color: 0xF2EAD6, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0 })); stars.frustumCulled = false;
      scene.add(stars);
      const hemi = new T.HemisphereLight(0x9FB8F0, 0x302018, 1.0); scene.add(hemi);
      const sun = new T.DirectionalLight(0xFFD8A8, 1.8); sun.position.set(-40, 30, 60); scene.add(sun); scene.add(sun.target);
      const ground = new T.Mesh(new T.CircleGeometry(2500, 48), new T.MeshStandardMaterial({ color: 0x3a3a3c, roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.position.y = -1.2; scene.add(ground);
      // the sea for the drone ship and the parachutes
      const seaU = { uT: { value: 0 } };
      const sea = new T.Mesh(new T.PlaneGeometry(6000, 6000, 1, 1), new T.ShaderMaterial({ uniforms: seaU,
        vertexShader: "varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
        fragmentShader: "uniform float uT; varying vec3 vW; void main(){ float w = sin(vW.x*0.08 + uT*1.3)*0.5 + sin(vW.z*0.11 - uT*0.9 + vW.x*0.03)*0.5 + sin((vW.x+vW.z)*0.21 + uT*2.1)*0.25; float d = length(vW.xz - cameraPosition.xz); vec3 deep = vec3(0.03,0.14,0.26), lite = vec3(0.12,0.34,0.5); vec3 c = mix(deep, lite, 0.5 + 0.35*w); c += vec3(1.0,0.75,0.5) * pow(max(0.0, w), 6.0) * 0.25; vec3 fogc = vec3(0.62,0.6,0.62); c = mix(c, fogc, clamp(d/2600.0, 0.0, 0.85)); gl_FragColor = vec4(c,1.0); }" }));
      sea.rotation.x = -Math.PI / 2; sea.position.y = -0.6; sea.visible = false; scene.add(sea);
      // drone ship, landing pads (set dressing, shown only in the recovery shots)
      const dsh = new T.Group(), deckM = new T.MeshStandardMaterial({ color: 0x6a6f78, roughness: 0.85, metalness: 0.2 });
      const deck = new T.Mesh(new T.BoxGeometry(46, 3, 26), deckM); deck.position.y = -1.6; dsh.add(deck);
      const ring = new T.Mesh(new T.RingGeometry(6.5, 7.6, 48), new T.MeshBasicMaterial({ color: 0xF0C040 })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.02; dsh.add(ring);
      const xm = new T.MeshBasicMaterial({ color: 0xE8E4D8 }); for (const a of [0.785, -0.785]) { const b = new T.Mesh(new T.PlaneGeometry(9, 1.1), xm); b.rotation.x = -Math.PI / 2; b.rotation.z = a; b.position.y = 0.03; dsh.add(b); }
      for (const s of [-1, 1]) { const w = new T.Mesh(new T.BoxGeometry(30, 4, 0.8), deckM); w.position.set(0, 1, s * 13); dsh.add(w); }
      const thr = new T.MeshStandardMaterial({ color: 0x23262c, roughness: 0.7 }); for (const [x, z] of [[-20, -11], [20, -11], [-20, 11], [20, 11]]) { const t = new T.Mesh(new T.CylinderGeometry(1.2, 1.4, 3, 12), thr); t.position.set(x, 0.6, z); dsh.add(t); }
      dsh.visible = false; scene.add(dsh);
      const lz = new T.Group(); for (const s of [-1, 1]) { const p = new T.Mesh(new T.CylinderGeometry(9, 9, 0.4, 40), new T.MeshStandardMaterial({ color: 0x8c8b86, roughness: 0.95 })); p.position.set(s * 16, -0.2, 0); lz.add(p);
        const rr = new T.Mesh(new T.RingGeometry(6, 6.8, 40), new T.MeshBasicMaterial({ color: 0xF0C040 })); rr.rotation.x = -Math.PI / 2; rr.position.set(s * 16, 0.02, 0); lz.add(rr); }
      lz.visible = false; scene.add(lz);
      // exhaust smoke and spray: soft round sprites
      const smTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"); const g = x.createRadialGradient(32, 32, 2, 32, 32, 30); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
      const SN = 1200, smG = new T.BufferGeometry(), smP = new Float32Array(SN * 3), smC = new Float32Array(SN * 3);
      smG.setAttribute("position", new T.BufferAttribute(smP, 3)); smG.setAttribute("color", new T.BufferAttribute(smC, 3));
      const smoke = new T.Points(smG, new T.PointsMaterial({ size: 9, map: smTex, transparent: true, depthWrite: false, opacity: 0.34, vertexColors: true }));
      smoke.frustumCulled = false; scene.add(smoke);
      const parts = Array.from({ length: SN }, () => ({ on: false }));
      // the Earth from orbit
      const earth = new T.Mesh(new T.SphereGeometry(400, 64, 32), new T.MeshStandardMaterial({ color: 0x2B6FB8, roughness: 0.8, emissive: 0x081830 }));
      const atm = new T.Mesh(new T.SphereGeometry(412, 64, 32), new T.MeshBasicMaterial({ color: 0x7FD4D8, transparent: true, opacity: 0.18, side: T.BackSide }));
      earth.add(atm); earth.visible = false; scene.add(earth);
      // parachutes (three mains + a drogue), reused for each falling piece
      const chuteM = new T.MeshStandardMaterial({ color: 0xE8E2D2, roughness: 0.8, side: T.DoubleSide }), chuteM2 = new T.MeshStandardMaterial({ color: 0xD9682E, roughness: 0.8, side: T.DoubleSide });
      const mkChute = () => { const g = new T.Group(); for (let i = 0; i < 3; i++) { const c = new T.Mesh(new T.SphereGeometry(1, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2.2), i === 1 ? chuteM2 : chuteM); c.position.set((i - 1) * 1.7, 0, i === 1 ? 0.8 : 0); c.rotation.z = (i - 1) * -0.18; g.add(c); }
        const lm = new T.LineBasicMaterial({ color: 0xcfc8b8, transparent: true, opacity: 0.6 }); const pts = []; for (let i = 0; i < 3; i++) { pts.push(new T.Vector3((i - 1) * 1.7, 0, i === 1 ? 0.8 : 0), new T.Vector3(0, -3.4, 0)); } g.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(pts), lm)); g.visible = false; scene.add(g); return g; };
      const chutes = [mkChute(), mkChute()];
      return { T, R, scene, cam, sky, skyU, stars, hemi, sun, ground, sea, seaU, dsh, lz, smoke, smP, smC, parts, earth, chutes, rig: null, pad: null };
    }
    // ----- helpers -----
    const clamp01 = (x) => Math.max(0, Math.min(1, x)), ease = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
    function lxDispose(X) {
      for (const o of [X.rig && X.rig.root, X.pad && X.pad.g]) {
        if (!o) continue; X.scene.remove(o);
        o.traverse(m => { if (m.geometry) m.geometry.dispose(); if (m.material && !m.material.isShared) { const ms = Array.isArray(m.material) ? m.material : [m.material]; ms.forEach(x => { if (x.map) x.map.dispose(); x.dispose(); }); } });
      }
      if (X.drop) for (const p of X.drop) { if (p.o.parent) p.o.parent.remove(p.o); }
      X.rig = X.pad = null; X.drop = [];
    }
    function lxSmoke(X, x, y, z, n, sp, life, up, hot) {
      let k = 0;
      for (const p of X.parts) { if (p.on) continue; if (k++ >= n) break;
        const a = Math.random() * Math.PI * 2, s = sp * (0.4 + Math.random());
        Object.assign(p, { on: true, x: x + (Math.random() - 0.5) * sp * 0.2, y, z: z + (Math.random() - 0.5) * sp * 0.2, vx: Math.cos(a) * s, vy: up * (0.4 + Math.random()), vz: Math.sin(a) * s, life: 0, max: life * (0.6 + Math.random() * 0.8), hot: hot ? 1 : 0 });
      }
    }
    function lxSmokeStep(X, dt) {
      X.parts.forEach((p, i) => {
        if (!p.on) { X.smP[i * 3 + 1] = -9999; return; }
        p.life += dt; if (p.life > p.max) { p.on = false; return; }
        p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vx *= 0.985; p.vz *= 0.985; p.vy *= 0.995;
        X.smP[i * 3] = p.x; X.smP[i * 3 + 1] = p.y; X.smP[i * 3 + 2] = p.z;
        const hot = p.hot ? Math.max(0, 1 - p.life * 1.4) : 0, g = 0.55 + 0.25 * (1 - p.life / p.max);
        X.smC[i * 3] = g + hot * 0.35; X.smC[i * 3 + 1] = g + hot * 0.12; X.smC[i * 3 + 2] = g;
      });
      X.smoke.geometry.attributes.position.needsUpdate = true; X.smoke.geometry.attributes.color.needsUpdate = true;
    }
    // payload model that fits inside the nose (or a small generic probe)
    function lxPayload(T, key, fitR) {
      let pm = null;
      try { pm = key && Space3D.craftModel ? Space3D.craftModel(key) : null; } catch (e) { pm = null; }
      if (!pm) { pm = new T.Group(); const gold = new T.MeshStandardMaterial({ color: 0xD9B26A, metalness: 0.7, roughness: 0.35 }), panel = new T.MeshStandardMaterial({ color: 0x23407A, metalness: 0.3, roughness: 0.4, emissive: 0x0A1530 });
        pm.add(new T.Mesh(new T.BoxGeometry(1.4, 1.2, 1.4), gold)); for (const s of [-1, 1]) { const p = new T.Mesh(new T.BoxGeometry(3.2, 0.06, 1.1), panel); p.position.x = s * 2.4; pm.add(p); } }
      const g = new T.Group(); g.add(pm);
      const box = new T.Box3().setFromObject(pm), sz = box.getSize(new T.Vector3()), c = box.getCenter(new T.Vector3());
      pm.position.sub(c); const k = (fitR * 1.7) / Math.max(1e-6, Math.max(sz.x, sz.y, sz.z)); g.scale.setScalar(k); g.userData.k = k;
      return g;
    }
    // ----- the film -----
    function playLaunch(o) {
      return new Promise((res) => {
        const ov = $("launch-ov");
        if (!ov || storyOff()) { res(); return; }
        if (!LX) LX = launchInit();
        if (!LX) { showStory({ year: o.date, title: L`${o.name} 발사`, art: "moon", text: "" }).then(res); return; }
        const X = LX, T = X.T;
        const RD = o.rocket || (o.ours ? OUR_ROCKET() : o.p ? rocketFor(o.p.key) : null) || Object.assign({}, ROCKET.atlas, { nose: "fairing", stages: 2 });
        lxDispose(X);
        const rig = buildRocket(T, RD), pad = buildPad(T, RD, rig); X.rig = rig; X.pad = pad; X.drop = [];
        const H = rig.H, Rr = Math.max(rig.R, 0.35), lift = rig.lift || 0;
        X.scene.add(pad.g); X.scene.add(rig.root); rig.root.position.set(0, lift, 0);
        // the payload (the real craft's model) sits in the nose; our ship is the Starship itself
        const mk = o.p ? (o.p.craft ? (craft[o.p.craft] && craft[o.p.craft].info.model) || o.p.key : o.p.key === "apollo11" ? "apollolm" : o.p.key) : null;
        const topR = rig.stages[rig.stages.length - 1].r;
        const payload = (o.ours || rig.noseKind === "ship" || o.demo) ? null : lxPayload(T, mk, rig.noseKind === "orbiter" ? Rr * 0.5 : topR * 0.85);
        if (payload) { payload.position.set(0, rig.slotY, rig.noseKind === "orbiter" ? Rr + Rr * 0.5 * 1.05 : 0); payload.visible = rig.noseKind === "capsule" ? false : false; rig.root.add(payload); }
        const ov2 = ov.querySelector(".lx-cap"), cnt = ov.querySelector(".lx-count"), sub = ov.querySelector(".lx-sub");
        ov2.querySelector("small").textContent = [o.date, RD.name].filter(Boolean).join(" · "); ov2.querySelector("b").textContent = o.name;
        sub.textContent = ""; cnt.textContent = "";
        ov.classList.add("show");
        // reset the set
        X.earth.visible = false; X.ground.visible = true; X.sea.visible = false; X.dsh.visible = false; X.lz.visible = false; X.sky.visible = true; X.chutes.forEach(c => c.visible = false);
        X.skyU.uAlt.value = 0; X.skyU.uDay.value = RD.year >= 2000 ? 0.65 : 0.15; X.stars.material.opacity = 0;
        X.parts.forEach(p => p.on = false); X.smoke.visible = true; X.smoke.material.size = 4 + H * 0.16; X.smoke.material.opacity = 0.28;
        for (const f of rig.flames) f.material.uniforms.uP.value = 0;
        rig.stages.forEach(s => { s.flame.material.uniforms.uP.value = 0; });
        rig.legs.forEach(l => l.rotation.z = 0); rig.fins.forEach(f => f.rotation.z = 0);
        // ---- schedule (film seconds) ----
        const T_IGN = 4, T_LIFT = 5.2, ev = [];
        const nS = rig.stages.length, rec = RD.rec && !o.noRec ? RD.rec : null;
        let t = T_LIFT;
        if (rig.boosters.length) ev.push({ k: "bsep", t: t += RD.full ? 6 : 5, label: RD.nose === "shuttle" ? L("고체 부스터 분리") : L("부스터 분리") });
        if (RD.skirt && nS === 1) ev.push({ k: "skirt", t: t += 1.6, label: L("엔진 치마 분리") });
        if (nS >= 2 && RD.nose !== "shuttle") ev.push({ k: "s1", t: t = Math.max(t + 1.6, T_LIFT + 7), label: RD.nose === "starship" ? L("핫 스테이징 · 1단 분리") : L("1단 분리") });
        if (rig.les) ev.push({ k: "les", t: t += 1.2, label: L("비상 탈출탑 분리") });
        if (rig.noseKind === "fairing") ev.push({ k: "fair", t: t += 1.4, label: L("페어링 분리") });
        if (nS >= 3 && RD.nose !== "starship") ev.push({ k: "s2", t: t += 1.4, label: L("2단 분리") });
        if (nS >= 4 && RD.nose !== "starship") ev.push({ k: "s3", t: t += 1.2, label: L("3단 분리") });
        if (RD.nose === "shuttle") ev.push({ k: "et", t: t += 1.6, label: L("외부 탱크 분리") });
        const T_ASC = t + 1.6;
        const REC = rec ? (rec === "rtls" ? 9.5 : rec === "catch" ? 9.5 : rec === "chute" ? 8 : 9) : 0;
        const T_REC = T_ASC, T_ORB = T_ASC + REC, T_END = T_ORB + 4.2;
        // the camera's film clock: slows down around each separation
        let ft = 0, lastNow = 0, done = false, raf = 0, lastCount = "", ign = false, liftDone = false;
        const slow = (x) => { for (const e of ev) if (x > e.t - 0.15 && x < e.t + 1.3) return 0.38; return 1; };
        const fired = new Set();
        const size = () => { const w = ov.clientWidth, h = ov.clientHeight; X.R.setSize(w, h, false); X.cam.aspect = w / h; X.cam.updateProjectionMatrix(); };
        size();
        const finish = () => { if (done) return; done = true; cancelAnimationFrame(raf); ov.classList.remove("show"); ov.querySelector(".lx-skip").onclick = null; window.removeEventListener("resize", size); lxDispose(X); res(); };
        ov.querySelector(".lx-skip").onclick = () => { sfx.click(); finish(); };
        window.addEventListener("resize", size);
        // ascent profile in units; the rocket pitches slowly downrange (+x)
        const altAt = (lt) => lt <= 0 ? 0 : H * (0.05 * lt * lt + 0.012 * lt * lt * lt);
        const velAt = (lt) => lt <= 0 ? 0 : H * (0.1 * lt + 0.036 * lt * lt);
        const pitchAt = (lt) => -Math.min(0.55, Math.max(0, lt) * Math.max(0, lt) * 0.01);
        const dropPart = (obj, kind, extra) => { X.drop.push(Object.assign({ o: obj, kind, t0: ft, p0: obj.position.clone(), r0: obj.rotation.clone() }, extra || {})); };
        const sepCam = { on: false };
        const frame = (now) => {
          if (done) return;
          const rdt = window.__lxDt || Math.min(0.06, Math.max(0.005, (now - (lastNow || now)) / 1000)); lastNow = now;
          if (window.__lxHold && ft >= window.__lxHold) { X.R.render(X.scene, X.cam); raf = requestAnimationFrame(frame); return; }
          const dt = rdt * slow(ft); ft += dt; window.__lxFt = ft; window.__lxEnd = T_END;
          const lt = ft - T_LIFT;
          // countdown
          const c = ft < 4 ? String(Math.max(1, 4 - Math.floor(ft))) : ft < T_LIFT ? L("점화") : ft < 7.5 ? L("발사!") : "";
          if (c !== lastCount) { lastCount = c; cnt.textContent = c; cnt.classList.remove("pop"); void cnt.offsetWidth; if (c) cnt.classList.add("pop"); if (ft < 4 && c) sfx.click(); }
          if (!ign && ft >= T_IGN) { ign = true; sfx.warp(); haptic(90, 3); }
          // pad gimmicks: arms swing away before ignition, tulip arms open and the strongback tilts back at lift-off
          for (const a of pad.anim) {
            if (a.type === "swing") a.o.rotation.y = 1.25 * ease((ft - 1.6 - (1 - a.k) * 1.2) / 1.6);
            else if (a.type === "tulip") a.o.rotation.z = 0.75 * ease((ft - T_LIFT) / 0.7);
            else if (a.type === "strongback") a.o.rotation.z = 0.5 * ease((ft - 3.2) / 1.6);
            else if (a.type === "roll") a.o.position.x = a.s * (Rr * 2.4 + Rr * 6 * ease((ft - 1) / 3));
          }
          if (rig.beacon) rig.beacon.material.color.setRGB(0.4 + 0.6 * (0.5 + 0.5 * Math.sin(now * 0.006)), 0.1, 0.1);
          // engines
          const pw = ft < T_IGN ? 0 : Math.min(1, (ft - T_IGN) / 0.8);
          const inAscent = ft < T_ASC;
          if (inAscent) {
            const st0 = rig.stages[0];
            if (!fired.has("s1")) { st0.flame.material.uniforms.uP.value = RD.nose === "shuttle" ? 0 : pw; st0.flame.material.uniforms.uT.value = ft; st0.flame.scale.set(1, 0.6 + pw * 0.5 + Math.min(1.4, Math.max(0, lt) * 0.12), 1); }
            for (const b of rig.boosters) if (!fired.has("bsep")) { const bp = RD.nose === "shuttle" || (b.flame.material.uniforms && RD.bfuel === "s") ? (ft >= T_LIFT - 0.05 ? 1 : 0) : pw; b.flame.material.uniforms.uP.value = bp; b.flame.material.uniforms.uT.value = ft; b.flame.scale.set(1, 0.7 + Math.min(1.3, Math.max(0, lt) * 0.12), 1); }
            if (rig.orbiterFlame && !fired.has("et_done")) { rig.orbiterFlame.material.uniforms.uP.value = pw; rig.orbiterFlame.material.uniforms.uT.value = ft; }
            // motion
            const alt = altAt(lt), pit = pitchAt(lt);
            rig.root.position.set(Math.sin(-pit) * alt * 0.35, lift + alt, 0); rig.root.rotation.set(0, 0, pit);
            // separations
            for (const e of ev) {
              if (fired.has(e.k) || ft < e.t) continue;
              fired.add(e.k); sub.textContent = e.label; haptic(30, 1);
              sepCam.on = true; sepCam.k = e.k; sepCam.t0 = ft;
              if (e.k === "bsep") for (const b of rig.boosters) { b.flame.material.uniforms.uP.value = RD.full ? 0 : 0.15; dropPart(b.g, "booster", { dir: b.dir.clone(), b }); }
              if (e.k === "skirt") { dropPart(rig.stages[0].g, "skirt"); }
              if (e.k === "s1") { const s0 = rig.stages[0]; s0.flame.material.uniforms.uP.value = RD.nose === "starship" ? 0.4 : 0; dropPart(s0.g, "stage", { s: s0 }); const s1 = rig.stages[1]; if (s1) { s1.flame.material.uniforms.uP.value = 1; s1.flame.material.uniforms.uT.value = ft; } }
              if (e.k === "s2" || e.k === "s3") { const i = e.k === "s2" ? 1 : 2, si = rig.stages[i]; si.flame.material.uniforms.uP.value = 0; dropPart(si.g, "stage", { s: si }); const nx = rig.stages[i + 1]; if (nx) nx.flame.material.uniforms.uP.value = 1; }
              if (e.k === "les" && rig.les) dropPart(rig.les, "les");
              if (e.k === "fair") { rig.fairing.forEach((f, i) => dropPart(f, "fairing", { side: i ? -1 : 1 })); if (payload) payload.visible = true; }
              if (e.k === "et") { dropPart(rig.stages[0].g, "tank"); rig.top && dropPart(rig.top, "tank"); }
            }
            // upper-stage plumes keep burning
            for (let i = 1; i < rig.stages.length; i++) { const f = rig.stages[i].flame.material.uniforms; f.uT.value = ft; }
          }
          // dropped pieces fall behind in the rocket's frame (they stop pushing, the rocket keeps accelerating)
          for (const p of X.drop) {
            if (p.parked) continue;
            const tau = ft - p.t0, gap = 0.5 * (H * 0.55) * tau * tau + 0.04 * H * tau;
            if (p.kind === "booster") { p.o.position.copy(p.p0).addScaledVector(p.dir, Rr * 0.6 * tau + Rr * 0.8 * tau * tau); p.o.position.y -= gap; p.o.rotation.set(p.dir.z * tau * 0.5, 0, -p.dir.x * tau * 0.5); }
            else if (p.kind === "fairing") { p.o.rotation.z = -p.side * Math.min(1.2, tau * 1.3); p.o.position.x = p.p0.x + p.side * (Rr * 0.8 * tau + Rr * 1.4 * tau * tau); p.o.position.y = p.p0.y - gap * 0.5; }
            else if (p.kind === "les") { p.o.position.y = p.p0.y + H * 0.2 * tau + H * 0.15 * tau * tau; p.o.position.x = p.p0.x + Rr * 2 * tau * tau; p.o.rotation.z = -tau * 0.4; }
            else { p.o.position.y = p.p0.y - gap; p.o.rotation.z = tau * 0.05; p.o.rotation.x = tau * 0.03; }
          }
          // smoke at the pad
          if (pw > 0 && lt < 5) lxSmoke(X, rig.root.position.x, 1 + lift * 0.3, 0, lt < 1.5 ? 12 : 5, (lt < 1.5 ? 1.4 : 0.5) * (5 + H * 0.1), 3.2, 0.6 + H * 0.02, true);
          lxSmokeStep(X, dt);
          // sky darkens as it climbs, stars come out
          if (inAscent) { const ka = clamp01((ft - (T_LIFT + 1.5)) / 6); X.skyU.uAlt.value = ka; X.stars.material.opacity = Math.max(0, ka - 0.35); }
          // ---- cameras ----
          const cam = X.cam, rp = rig.root.position;
          if (ft < 4) { const k = ft / 4, D = H * 1.6 + 14; cam.position.set(-D * 0.62 + k * D * 0.1, H * 0.12 + 2 + k * 2, D * 0.95 - k * D * 0.12); cam.lookAt(0, H * 0.48, 0); cam.fov = 40; }
          else if (ft < T_LIFT + 1.8) { const D = H * 0.9 + 10; cam.position.set(-D * 0.55, 2.2, D * 0.95); cam.lookAt(rp.x, rp.y + H * 0.55 + Math.max(0, lt) * H * 0.06, 0); cam.fov = 48; }
          else if (inAscent) {
            // close cut on a separation, otherwise tracking alongside
            const sc = sepCam.on && ft - sepCam.t0 < 1.5 ? sepCam : null;
            const up = new T.Vector3(-Math.sin(rig.root.rotation.z) * -1, 1, 0);
            if (sc) {
              const yy = sc.k === "fair" || sc.k === "les" ? rig.slotY : sc.k === "s1" ? rig.stages[0].y1 : sc.k === "s2" ? rig.stages[1].y1 : sc.k === "s3" ? rig.stages[2].y1 : sc.k === "bsep" ? H * 0.35 : H * 0.3;
              rig.root.updateMatrixWorld(true); const focus = rig.root.localToWorld(new T.Vector3(0, yy, 0)), dd = (sc.k === "bsep" ? Rr * 9 + H * 0.25 : Rr * 9 + H * 0.12) * (1 + (ft - sc.t0) * 0.25);
              cam.position.set(focus.x - dd * 0.6, focus.y - dd * 0.28, focus.z + dd * 0.8); cam.lookAt(focus.x, focus.y - (sc.k === "s1" ? H * 0.05 : 0), focus.z); cam.fov = 42;
            } else {
              const k = ease((ft - (T_LIFT + 1.8)) / 1.4), D = H * 1.1 + 10;
              cam.position.set(rp.x - D * 0.55, rp.y + H * 0.1 - (1 - k) * H * 0.4, D * 0.95 * (1 - 0.15 * k)); cam.lookAt(rp.x + H * 0.08, rp.y + H * 0.55, 0); cam.fov = 46;
            }
            void up;
            const shake = ft > T_IGN && ft < T_LIFT + 4 ? (1 - clamp01((ft - T_IGN) / 5)) * (0.15 + H * 0.004) : 0;
            cam.position.x += (Math.random() - 0.5) * shake; cam.position.y += (Math.random() - 0.5) * shake;
          }
          // ---- recovery ----
          if (rec && ft >= T_REC && ft < T_ORB) {
            const tau = ft - T_REC;
            if (!X.recInit) { X.recInit = true; recSetup(X, rig, RD, rec, sub); }
            recFrame(X, rig, RD, rec, tau, dt, cam, sub, now);
          }
          // ---- orbit: the Earth below, the payload drifts free ----
          if (ft >= T_ORB) {
            const k = ft - T_ORB;
            if (!X.orbInit) {
              X.orbInit = true; X.recInit = false;
              X.earth.visible = true; X.ground.visible = X.sea.visible = X.dsh.visible = X.lz.visible = false; pad.g.visible = false; X.chutes.forEach(c => c.visible = false);
              X.skyU.uAlt.value = 1; X.stars.material.opacity = 1; X.smoke.visible = false;
              // keep only what is still attached to the rocket
              for (const p of X.drop) p.o.visible = false;
              rig.root.visible = true; rig.root.position.set(0, 0, 0); rig.root.rotation.set(0, 0, -Math.PI / 2 + 0.25);
              sub.textContent = o.ours ? L("궤도 진입 · 출발") : payload ? L`${o.name} 분리` : L("궤도 진입");
              rig.root.updateMatrixWorld(true);
              if (rig.noseKind === "cone") rig.fairing.forEach(f => f.visible = false);
              if (payload) { X.scene.attach(payload); payload.visible = true; X.pay0 = payload.position.clone(); }
              const lastStage = rig.stages.slice().reverse().find(s => !X.drop.some(p => p.o === s.g)) || rig.stages[rig.stages.length - 1];
              X.orbStage = lastStage;
              if (rig.orbiter) { X.orbStage = null; }
            }
            rig.root.updateMatrixWorld(true); const top = rig.root.localToWorld(new T.Vector3(0, rig.slotY, 0));
            X.earth.position.set(top.x + 40, top.y - 430, -260); X.earth.rotation.y = k * 0.03;
            const fu = X.orbStage ? X.orbStage.flame.material.uniforms : null;
            if (fu) { fu.uP.value = o.ours ? 1 : Math.max(0, 1 - k * 0.8); fu.uT.value = ft; }
            if (rig.orbiterFlame) rig.orbiterFlame.material.uniforms.uP.value = 0;
            if (payload) {
              // out of the payload bay (orbiter) or straight ahead off the top of the last stage
              const o0 = rig.root.localToWorld(new T.Vector3(0, 0, 0)), dirW = rig.root.localToWorld(rig.orbiter ? new T.Vector3(0, 0.25, 1) : new T.Vector3(0.15, 1, 0.2)).sub(o0).normalize();
              payload.position.copy(X.pay0).addScaledVector(dirW, Rr * 0.9 * Math.pow(Math.max(0, k - 0.5), 1.2)); payload.rotation.set(0.3, k * 0.35, 0.2);
            }
            if (o.ours) rig.root.position.x += 0;
            // frame the last stage together with the payload drifting ahead of it
            const sy0 = X.orbStage ? X.orbStage.y0 : rig.slotY - H * 0.4, mid = rig.root.localToWorld(new T.Vector3(0, (sy0 + rig.slotY) / 2, 0));
            const span = (rig.slotY - sy0) + Rr * 4, D = span * 1.25 + Rr * 6;
            const look = payload ? mid.clone().lerp(payload.position, 0.35) : mid;
            cam.position.set(look.x - D * 0.25, look.y + D * 0.3, look.z + D); cam.lookAt(look); cam.fov = 45;
            if (o.ours) { rig.root.position.x += dt * H * 0.3 * k; }
          }
          cam.updateProjectionMatrix();
          const fade = clamp01((ft - (T_END - 1)) / 1); ov.style.setProperty("--lx-fade", fade.toFixed(3));
          X.seaU.uT.value = now / 1000;
          X.R.render(X.scene, cam);
          if (ft >= T_END) { X.orbInit = false; X.recInit = false; finish(); return; }
          raf = requestAnimationFrame(frame);
        };
        X.orbInit = false; X.recInit = false;
        raf = requestAnimationFrame(frame);
      });
    }
    // ----- recovery: who comes back, and how -----
    function recSetup(X, rig, RD, rec, sub) {
      const T = X.T;
      X.ground.visible = rec === "rtls" || rec === "catch"; X.sea.visible = rec === "droneship" || rec === "chute";
      X.dsh.visible = rec === "droneship"; X.lz.visible = rec === "rtls";
      X.pad.g.visible = rec === "catch";
      X.skyU.uAlt.value = 0.08; X.stars.material.opacity = 0; X.smoke.visible = true; X.parts.forEach(p => p.on = false);
      rig.root.visible = false;
      // the pieces coming home, taken out of the falling list and placed in the world
      const home = [];
      if (rec === "rtls") rig.boosters.forEach((b, i) => { X.scene.attach(b.g); b.g.visible = true; b.inner.rotation.set(0, 0, 0); home.push({ g: b.g, flame: b.flame, legs: b.legs, fins: b.fins, h: b.h, r: b.r, x: (i ? 1 : -1) * 16, z: 0 }); });
      else if (rec === "chute" && rig.boosters.length) rig.boosters.forEach((b, i) => { X.scene.attach(b.g); b.g.visible = true; home.push({ g: b.g, flame: b.flame, h: b.h, r: b.r, x: (i ? 1 : -1) * 16, z: i ? -12 : 4 }); });
      else { const s0 = rig.stages[0]; X.scene.attach(s0.g); s0.g.visible = true; home.push({ g: s0.g, flame: s0.flame, legs: rig.legs, fins: rig.fins, h: s0.y1, r: rig.R, x: 0, z: 0 }); }
      for (const p of X.drop) if (!home.some(h => h.g === p.o)) p.o.visible = false; else p.parked = true;
      for (const h of home) { h.g.rotation.set(0, 0, 0); if (h.legs) h.legs.forEach(l => l.rotation.z = 0); if (h.fins) h.fins.forEach(f => f.rotation.z = 0); }
      X.home = home; X.landed = false;
      sub.textContent = rec === "chute" ? L("낙하산으로 바다에 내려와요") : rec === "catch" ? L("1단이 발사 타워로 돌아와요") : rec === "rtls" ? L("양쪽 부스터가 발사장으로 돌아와요") : L("1단이 바다 위 배로 돌아와요");
      if (rec === "catch" && X.rig.chop) X.rig.chop.forEach(c => c.pv.rotation.y = c.s * 0.75);
      void T;
    }
    function recFrame(X, rig, RD, rec, tau, dt, cam, sub, now) {
      const T = X.T, U = RK.U;
      // descent profile: falling fast, landing burn from 2.6 s, touchdown at TD
      const TD = rec === "chute" ? 6.2 : 6.4, H0 = rec === "chute" ? 220 : 260;
      for (const h of X.home) {
        const l0 = h.legs && h.legs[0], footY = l0 ? l0.userData.len * Math.cos(0.55) - l0.position.y : 0;
        const restY = rec === "catch" ? X.rig.H * 0.72 + (X.rig.lift || 0) * 0 - h.h * 0.9 : footY;
        let y, burn = 0;
        if (rec === "chute") {
          const k = clamp01(tau / TD); y = restY + H0 * Math.pow(1 - k, 1.3) - (tau > TD ? 0 : 0);
          if (tau > TD) y = -h.h * 0.35 + Math.sin(now / 600) * 0.3;
          h.g.rotation.z = tau < 1.2 ? Math.PI * 0.5 * (1 - tau / 1.2) : 0;
        } else {
          const k = clamp01(tau / TD); const e = 1 - Math.pow(1 - k, 2.4); y = restY + (H0 - restY) * (1 - e);
          burn = tau > 0.4 && tau < 1.3 ? 0.55 : tau > 2.6 && tau < TD ? 0.9 : 0;
          if (tau >= TD) y = restY;
        }
        h.g.position.set(h.x, y, h.z);
        if (h.flame) { const u = h.flame.material.uniforms; u.uP.value = burn; u.uT.value = now / 1000; h.flame.scale.set(1, 0.6, 1); }
        if (h.fins) h.fins.forEach(f => f.rotation.z = (Math.PI / 2) * ease(tau / 0.8));
        if (h.legs) h.legs.forEach(l => l.rotation.z = -(Math.PI - 0.55) * ease((tau - (TD - 1.6)) / 1.0));
        if (burn > 0.5 && y - restY < h.h * 0.8) lxSmoke(X, h.x, 0.6, h.z, 4, 4 + 10 * (1 - (y - restY) / (h.h * 0.8)), 1.6, 0.8, true);
        if (!X.landed && tau >= TD) { X.landed = true; haptic(50, 2); sfx.warp(); }
        if (tau >= TD && tau < TD + 0.25) lxSmoke(X, h.x, 0.6, h.z, 10, 14, 2, 1.2, false);
      }
      if (rec === "chute") {
        X.home.forEach((h, i) => { const c = X.chutes[i]; if (!c) return; const open = clamp01((tau - 1.4) / 0.8); c.visible = tau > 1.2 && tau < TD + 0.4; const top = h.g.position.y + h.h + 6; c.position.set(h.g.position.x, top + open * 6, h.g.position.z); c.scale.setScalar(1 + open * (2.5 + h.r * 1.5)); });
        if (!X.splash && tau >= TD) { X.splash = true; X.home.forEach(h => lxSmoke(X, h.x, 0.2, h.z, 120, 20, 2.6, 6, false)); }
      } else X.splash = false;
      if (rec === "catch" && X.rig.chop) { const k = ease((tau - (TD - 0.5)) / 0.7); X.rig.chop.forEach(c => c.pv.rotation.y = c.s * 0.75 * (1 - k) + c.s * 0.05); }
      lxSmokeStep(X, dt);
      if (X.landed && !X.saidOK) { X.saidOK = true; sub.textContent = rec === "chute" ? L("바다에 내려앉았어요 · 배가 건져 올려요") : rec === "catch" ? L("타워 팔이 1단을 붙잡았어요") : L("착륙 성공 · 다시 쓸 수 있어요"); }
      if (!X.landed) X.saidOK = false;
      // cameras: from below looking up at the incoming stage → close chase → low wide at the landing spot
      const h = X.home[0], hp = new T.Vector3(h.g.position.x, h.g.position.y + h.h * 0.5, h.g.position.z);
      // distance that fits a half-width on screen whatever the screen's shape
      const fit = (half, fov) => half / Math.tan(Math.atan(Math.tan(fov * Math.PI / 360) * cam.aspect));
      const half = rec === "rtls" ? 24 : rec === "droneship" ? 26 : Math.max(16, h.h * 0.7), wide = fit(half, 40);
      if (tau < 2.2) { cam.position.set(-wide * 0.3, 4, wide * 0.95); cam.lookAt(hp.x * 0.3, Math.min(hp.y, 180), hp.z); cam.fov = 40; }
      else if (tau < 4.2 && rec !== "rtls") { const cd = rec === "chute" ? h.h * 1.8 + 20 : h.r * 14 + h.h * 0.3; cam.position.set(hp.x - cd * 0.6, hp.y - h.h * 0.15, hp.z + cd * 0.8); cam.lookAt(hp.x, hp.y + (rec === "chute" ? h.h * 0.4 : -h.h * 0.2), hp.z); cam.fov = 44; }
      else { const k = ease((tau - 4.2) / 4); cam.position.set(-wide * (0.3 - 0.08 * k), 3 + h.h * 0.12, wide * (0.95 - 0.12 * k)); cam.lookAt(rec === "rtls" ? 0 : hp.x, Math.max(h.h * 0.45, Math.min(hp.y, h.h * 2) * 0.6), 0); cam.fov = 40; }
      void U;
    }
