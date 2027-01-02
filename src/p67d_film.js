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
      const seaU = { uT: { value: 0 }, uDim: { value: 1 } };
      const sea = new T.Mesh(new T.PlaneGeometry(6000, 6000, 1, 1), new T.ShaderMaterial({ uniforms: seaU,
        vertexShader: "varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
        fragmentShader: "uniform float uT, uDim; varying vec3 vW; void main(){ float w = sin(vW.x*0.08 + uT*1.3)*0.5 + sin(vW.z*0.11 - uT*0.9 + vW.x*0.03)*0.5 + sin((vW.x+vW.z)*0.21 + uT*2.1)*0.25; float d = length(vW.xz - cameraPosition.xz); vec3 deep = vec3(0.03,0.14,0.26), lite = vec3(0.12,0.34,0.5); vec3 c = mix(deep, lite, 0.5 + 0.35*w); c += vec3(1.0,0.75,0.5) * pow(max(0.0, w), 6.0) * 0.25; vec3 fogc = vec3(0.62,0.6,0.62); c = mix(c, fogc, clamp(d/2600.0, 0.0, 0.85)); gl_FragColor = vec4(c*uDim,1.0); }" }));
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
      // the engines light up the pad and the smoke (it matters most at night)
      const plume = new T.PointLight(0xFFB060, 0, 0, 1.6); scene.add(plume);
      // xenon floodlights on the pad for night launches: two beams from the ground up the rocket
      const floods = [0, 1].map(() => { const f = new T.SpotLight(0xE8F0FF, 0, 0, 0.32, 0.6, 1.2); scene.add(f); scene.add(f.target); return f; });
      // the Sun's glare: one soft additive sprite far away in the Sun's direction
      const glTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"); const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,250,235,1)"); g.addColorStop(0.08, "rgba(255,236,200,0.9)"); g.addColorStop(0.3, "rgba(255,190,120,0.22)"); g.addColorStop(1, "rgba(255,160,80,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); })();
      const glare = new T.Sprite(new T.SpriteMaterial({ map: glTex, transparent: true, depthWrite: false, depthTest: true, blending: T.AdditiveBlending, opacity: 0.9 }));
      glare.scale.set(900, 900, 1); glare.visible = false; scene.add(glare);
      return { T, R, scene, set: new Set(scene.children), cam, sky, skyU, stars, hemi, sun, ground, sea, seaU, dsh, lz, smoke, smP, smC, parts, earth, chutes, plume, glare, floods, rig: null, pad: null };
    }
    // ----- helpers -----
    const clamp01 = (x) => Math.max(0, Math.min(1, x)), ease = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
    // clear the stage of the last launch: everything that is not part of the set goes, wherever it ended up. The craft set free in
    // orbit and the stages that flew home hang on the scene itself, not on the rocket: they used to stay and pile up, film after film
    function lxDispose(X) {
      const old = new Set([X.rig && X.rig.root, X.pad && X.pad.g, ...(X.drop || []).map(p => p.o), ...X.scene.children.filter(c => !X.set.has(c))]);
      for (const o of old) {
        if (!o) continue; if (o.parent) o.parent.remove(o);
        o.traverse(m => { if (m.geometry) m.geometry.dispose(); if (m.material && !m.material.isShared) { const ms = Array.isArray(m.material) ? m.material : [m.material]; ms.forEach(x => { if (x.map) x.map.dispose(); x.dispose(); }); } });
      }
      X.rig = X.pad = null; X.drop = []; X.home = []; X.orbStage = null;
    }
    function lxSmoke(X, x, y, z, n, sp, life, up, hot, tint) {
      let k = 0;
      for (const p of X.parts) { if (p.on) continue; if (k++ >= n) break;
        const a = Math.random() * Math.PI * 2, s = sp * (0.4 + Math.random());
        Object.assign(p, { on: true, x: x + (Math.random() - 0.5) * sp * 0.2, y, z: z + (Math.random() - 0.5) * sp * 0.2, vx: Math.cos(a) * s, vy: up * (0.4 + Math.random()), vz: Math.sin(a) * s, life: 0, max: life * (0.6 + Math.random() * 0.8), tint: tint || null, hot: hot ? 1 : 0 });
      }
    }
    function lxSmokeStep(X, dt) {
      X.parts.forEach((p, i) => {
        if (!p.on) { X.smP[i * 3 + 1] = -9999; return; }
        p.life += dt; if (p.life > p.max) { p.on = false; return; }
        p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vx *= 0.985; p.vz *= 0.985; p.vy *= 0.995;
        X.smP[i * 3] = p.x; X.smP[i * 3 + 1] = p.y; X.smP[i * 3 + 2] = p.z;
        const hot = p.hot ? Math.max(0, 1 - p.life * 1.4) : 0, g = 0.55 + 0.25 * (1 - p.life / p.max);
        const tn = p.tint || LX_WHITE;
        X.smC[i * 3] = g * tn[0] + hot * 0.35; X.smC[i * 3 + 1] = g * tn[1] + hot * 0.12; X.smC[i * 3 + 2] = g * tn[2];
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
      pm.position.sub(c); const k = (fitR * 1.7) * (CraftFile.view(key).zoom || 1) / Math.max(1e-6, Math.max(sz.x, sz.y, sz.z)); g.scale.setScalar(k); g.userData.k = k; g.userData.r = sz.length() * 0.5 * k / (CraftFile.view(key).zoom || 1);
      return g;
    }
    // ----- the stage: where and when each launch really happened -----
    const LX_WHITE = [1, 1, 1];
    // lat, lon, the way the rockets fly out (degrees from north), ground colour, sea on the downrange side, haze
    const LX_SITES = {
      baikonur: { name: L("바이코누르"), lat: 45.92, lon: 63.34, head: 60, ground: 0x8C7B5C, sea: false, haze: 0xC8B89A },
      ksc: { name: L("케네디 우주센터"), lat: 28.6, lon: -80.6, head: 90, ground: 0x44573A, sea: true, haze: 0xBFD0DA },
      cape: { name: L("케이프커내버럴"), lat: 28.5, lon: -80.6, head: 90, ground: 0x44573A, sea: true, haze: 0xBFD0DA },
      vandenberg: { name: L("반덴버그"), lat: 34.7, lon: -120.6, head: 180, ground: 0x6E6A4C, sea: true, haze: 0xCCD3D6 },
      kourou: { name: L("쿠루"), lat: 5.24, lon: -52.77, head: 90, ground: 0x23402A, sea: true, haze: 0xB8CCBE },
      tanegashima: { name: L("다네가시마"), lat: 30.4, lon: 130.97, head: 100, ground: 0x3B5A38, sea: true, haze: 0xC2D2DA },
      uchinoura: { name: L("우치노우라"), lat: 31.25, lon: 131.08, head: 100, ground: 0x3E5636, sea: true, haze: 0xC2D2DA },
      starbase: { name: L("스타베이스"), lat: 25.99, lon: -97.15, head: 90, ground: 0xB4A57E, sea: true, haze: 0xD6D4C8 }
    };
    // the Sun's height (degrees) and compass direction at a place and moment (simple solar formula, good to about a degree)
    function lxSun(utc, lat, lon) {
      const d = Date.UTC(utc[0], utc[1] - 1, utc[2], utc[3] || 12, utc[4] || 0) / 86400000 + 2440587.5 - 2451545.0;
      const g = (357.529 + 0.98560028 * d) * Math.PI / 180, q = 280.459 + 0.98564736 * d;
      const Lm = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * Math.PI / 180, e = (23.439 - 0.00000036 * d) * Math.PI / 180;
      const ra = Math.atan2(Math.cos(e) * Math.sin(Lm), Math.cos(Lm)), dec = Math.asin(Math.sin(e) * Math.sin(Lm));
      const gmst = (18.697374558 + 24.06570982441908 * d) % 24, ha = ((gmst * 15 + lon) * Math.PI / 180) - ra, la = lat * Math.PI / 180;
      const el = Math.asin(Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(ha));
      const az = Math.atan2(-Math.sin(ha), Math.tan(dec) * Math.cos(la) - Math.sin(la) * Math.cos(ha));
      return { el: el * 180 / Math.PI, az: (az * 180 / Math.PI + 360) % 360 };
    }
    const lxHash = (s) => { let h = 2166136261; for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
    // light the set for this launch: sky colour from the Sun's real height, a coastline on the downrange side, the plume colour of the fuel
    function lxStage(X, RD, lf) {
      const T = X.T, site = LX_SITES[lf.site] || LX_SITES.cape, utc = lf.utc || [RD.year || 2000, 6, 1, site.lon < 0 ? 15 : 6, 0];
      const s = lxSun(utc, site.lat, site.lon), el = s.el, day = clamp01((el + 4) / 22), night = clamp01((-el - 2) / 10);
      X.skyU.uDay.value = day; X.alt0 = 0.86 * night; X.skyU.uAlt.value = X.alt0; X.star0 = 0.9 * night; X.stars.material.opacity = X.star0;
      X.hemi.intensity = 0.18 + 0.85 * day; X.hemi.color.setHex(night > 0.5 ? 0x506890 : 0x9FB8F0);
      const low = clamp01(el / 14);
      X.sun.intensity = 2.0 * clamp01((el + 2) / 10); X.sun.color.setRGB(1, 0.62 + 0.3 * low, 0.36 + 0.5 * low);
      // compass to set: +x is downrange, -z is to the left of the flight
      const a = (s.az - site.head + 90) * Math.PI / 180, ce = Math.cos(el * Math.PI / 180);
      X.sunDir = new T.Vector3(Math.sin(a) * ce, Math.sin(el * Math.PI / 180), -Math.cos(a) * ce).normalize();
      X.sun.position.copy(X.sunDir).multiplyScalar(200); X.sun.target.position.set(0, 0, 0);
      X.glare.visible = el > -3; X.glare.position.copy(X.sunDir).multiplyScalar(3300); X.glare.material.opacity = 0.35 + 0.6 * clamp01((el + 3) / 8) * (1 - 0.6 * day);
      X.ground.material.color.setHex(site.ground).multiplyScalar(0.35 + 0.65 * day);
      X.coast = site.sea; X.sea.position.set(site.sea ? 3000 + 180 : 0, -0.6, 0); X.sea.visible = site.sea;
      X.night = night; X.day = day; X.el = el; X.siteName = site.name; X.seaU.uDim.value = 0.3 + 0.7 * day;
      // pad smoke: white for solid boosters, grey-brown for kerosene, a red-brown nitrogen-dioxide cloud for hypergolic fuel
      const f = RD.fuel || "k", bf = RD.bfuel || (RD.boosters ? "s" : f);
      X.smokeTint = bf === "s" ? [1.08, 1.06, 1.02] : f === "y" ? [1.05, 0.72, 0.5] : f === "k" ? [0.86, 0.82, 0.78] : [1, 1, 1];
      return s;
    }
    // real launch times (UTC), pads and one true line for each launch; filled from primary sources (see the decision notes)
    // checked 2026-12-23 against NASA, ESA, JAXA pages and press kits (times) and Wikipedia where those give only the date; sources are listed in the decision notes
    const LAUNCH_FACTS = {
      sputnik1: { utc: [1957, 10, 4, 19, 28], site: "baikonur", pad: L("사이트 1/5"), story: L("'삐-삐' 신호를 세계 곳곳에서 라디오로 들을 수 있었다.") },
      vostok1: { utc: [1961, 4, 12, 6, 7], site: "baikonur", pad: L("사이트 1/5"), story: L("가가린이 발사 순간 '포예할리!(갑시다!)'라고 외쳤다.") },
      mariner2: { utc: [1962, 8, 27, 6, 53], site: "cape", pad: L("LC-12"), story: L("한 달 전 쌍둥이 매리너 1호는 항로를 벗어나 폭파됐다.") },
      mariner4: { utc: [1964, 11, 28, 14, 22], site: "cape", pad: L("LC-12"), story: L("쌍둥이 3호는 덮개가 안 벗겨져 실패했고, 4호가 처음 화성을 찍었다.") },
      apollo11: { utc: [1969, 7, 16, 13, 32], site: "cape", pad: L("LC-39A"), story: L("해변과 도로에서 약 100만 명(추정)이 발사를 지켜봤다.") },
      mariner9: { utc: [1971, 5, 30, 22, 23], site: "cape", pad: L("LC-36B"), story: L("쌍둥이 8호가 바다에 추락한 뒤 홀로 떠나, 처음 다른 행성 궤도를 돌았다.") },
      pioneer10: { utc: [1972, 3, 3, 1, 49], site: "cape", pad: L("LC-36A"), story: L("처음으로 소행성대를 건너 목성까지 간 탐사선이다.") },
      pioneer11: { utc: [1973, 4, 6, 2, 11], site: "cape", pad: L("LC-36B"), story: L("10호의 쌍둥이로, 처음으로 토성 곁을 지나갔다.") },
      mariner10: { utc: [1973, 11, 3, 5, 45], site: "cape", pad: L("LC-36B"), story: L("처음으로 금성의 중력을 빌려 수성으로 갔다.") },
      voyager2: { utc: [1977, 8, 20, 14, 29], site: "cape", pad: L("LC-41"), story: L("쌍둥이 1호보다 16일 먼저 지구를 떠났다.") },
      voyager1: { utc: [1977, 9, 5, 12, 56], site: "cape", pad: L("LC-41"), story: L("2호보다 늦게 떠났지만 더 빠른 길로 2호를 앞질렀다.") },
      giotto: { utc: [1985, 7, 2, 11, 23], site: "kourou", pad: L("ELA-1"), story: L("핼리 혜성 핵에 약 600km까지 다가가 사진을 찍었다.") },
      hipparcos: { utc: [1989, 8, 8, 23, 25], site: "kourou", pad: L("ELA-2"), story: L("원지점 모터가 불발해 계획 궤도에 못 갔지만 임무를 해냈다.") },
      galileo: { utc: [1989, 10, 18, 16, 53], site: "cape", pad: L("LC-39B"), story: L("셔틀 아틀란티스가 화물칸에 싣고 올라가 궤도에서 내보냈다.") },
      cobe: { utc: [1989, 11, 18, 14, 34], site: "vandenberg", pad: L("SLC-2W"), story: L("챌린저 사고로 셔틀 대신 델타 로켓으로 바꿔 탔다.") },
      hubble: { utc: [1990, 4, 24, 12, 33], site: "cape", pad: L("LC-39B"), story: L("디스커버리호가 화물칸에 싣고 올라가 로봇 팔로 궤도에 내려놓았다.") },
      near: { utc: [1996, 2, 17, 20, 43], site: "cape", pad: L("SLC-17B"), story: L("처음으로 소행성 궤도를 돌고, 그 위에 내려앉았다.") },
      cassini: { utc: [1997, 10, 15, 8, 43], site: "cape", pad: L("SLC-40"), story: L("7년 가까이 날아 2004년에 토성 궤도에 들어갔다.") },
      chandra: { utc: [1999, 7, 23, 4, 31], site: "cape", pad: L("LC-39B"), story: L("아일린 콜린스가 첫 여성 셔틀 선장으로 지휘했다.") },
      hayabusa: { utc: [2003, 5, 9, 4, 29], site: "uchinoura", pad: L("우치노우라 우주공간관측소"), story: L("처음으로 소행성 표본을 지구로 가져왔다.") },
      spitzer: { utc: [2003, 8, 25, 5, 35], site: "cape", pad: L("SLC-17B"), story: L("NASA 대형 관측소 넷 가운데 마지막으로 떠났다.") },
      rosetta: { utc: [2004, 3, 2, 7, 17], site: "kourou", pad: L("ELA-3"), story: L("로켓 사고로 발사가 1년 늦어져 목표 혜성이 바뀌었다.") },
      newhorizons: { utc: [2006, 1, 19, 19, 0], site: "cape", pad: L("SLC-41"), story: L("명왕성 발견자 톰보의 유골 일부를 싣고 떠났다.") },
      dawn: { utc: [2007, 9, 27, 11, 34], site: "cape", pad: L("SLC-17B"), story: L("처음으로 두 천체(베스타·세레스)의 궤도를 돌았다.") },
      kepler: { utc: [2009, 3, 7, 3, 49], site: "cape", pad: L("SLC-17B"), story: L("은퇴할 때까지 외계행성 2,600여 개를 확인했다.") },
      hayabusa2: { utc: [2014, 12, 3, 4, 22], site: "tanegashima", pad: L("요시노부 발사장(LA-Y)"), story: L("류구에 인공 충돌구를 만들고 그 자리의 표본을 가져왔다.") },
      osirisrex: { utc: [2016, 9, 8, 23, 5], site: "cape", pad: L("SLC-41"), story: L("미국 최초로 소행성 표본을 가져온 탐사선이다.") },
      lucy: { utc: [2021, 10, 16, 9, 34], site: "cape", pad: L("SLC-41"), story: L("화석 '루시'에서 이름을 딴 첫 목성 트로이 소행성 탐사선이다.") },
      dart: { utc: [2021, 11, 24, 6, 21], site: "vandenberg", pad: L("SLC-4E"), story: L("소행성에 부딪혀 공전 주기를 약 33분 줄인 첫 행성 방어 시험이다.") },
      jwst: { utc: [2021, 12, 25, 12, 20], site: "kourou", pad: L("ELA-3"), story: L("정확한 발사 덕분에 연료가 남아, 계획한 10년보다 훨씬 오래 쓸 수 있게 됐다.") },
      // the rockets that came home. Checked 2027-01-02: NASASpaceflight and Space.com (Falcon 9, 2015), Wikipedia's flight pages and list (Starship flights 5 and 16)
      falcon9: { utc: [2015, 12, 22, 1, 29], site: "cape", pad: L("SLC-40"), story: L("위성 11기를 올려 보낸 로켓의 1단이 약 10분 뒤 돌아와, 처음으로 땅에 똑바로 내려앉았다.") },
      starship5: { utc: [2024, 10, 13, 12, 25], site: "starbase", pad: "", story: L("이륙 약 7분 뒤, 돌아온 1단을 발사 타워의 두 팔이 처음으로 공중에서 붙잡았다.") },
      starship16: { utc: [2026, 12, 21, 21, 15], site: "starbase", pad: "", story: L("1단에 이어 궤도를 돈 우주선까지 발사 타워가 붙잡아, 처음으로 둘 다 회수했다.") },
      ours: { utc: [2027, 1, 1, 15, 0], site: "starbase", pad: "", story: "" },
    };
    // ----- the film -----
    const NEAR_AT = 3.4, FLY_S = NEAR_AT + 4 + 1;   // the lens reaches the craft, four seconds close beside it, then the fade (2026-12-27, the user's wish)
    const SHIP_HOME = 18, SH_AIR = 4.2, SH_FLIP = 7.4, SH_CATCH = 12;   // the ship's own way home, film seconds: the glow ends, the flip starts, the arms close
    const lxModelKey = (o) => o.p ? (o.p.craft ? (craft[o.p.craft] && craft[o.p.craft].info.model) || o.p.key : o.p.key === "apollo11" ? "apollolm" : o.p.key) : null;
    // the detailed model is fetched first; a slow connection never holds the film up for more than a moment
    // shown once, over the first launch film
    function launchGuide(ov) {
      if (save.tips.launch || (/[?&]debug\b/.test(location.search) && !/[?&]guide\b/.test(location.search))) return null;
      return new Promise(res => {
        const g = document.createElement("div"); g.className = "lx-guide"; g.setAttribute("role", "dialog");
        const row = (cls, b, t) => `<li><i class="lg-ic ${cls}" aria-hidden="true"><u></u></i><span><b>${b}</b>${t}</span></li>`;
        g.innerHTML = `<h3>${L("발사 장면 보는 법")}</h3><ul>${row("two", L("두 번 터치"), L("다음 장면으로 바로 넘어가요"))}${row("hold", L("누르고 있기"), L("누르는 동안 빨라져요"))}${row("skip", L("건너뛰기"), L("발사를 끝까지 넘겨요"))}</ul><button type="button" class="lens-btn"><svg class="lens" viewBox="0 0 316 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30 Q158 -24 316 30 Q158 84 0 30Z" fill="#DCE2EA"/></svg><span>${L("발사 보기")}</span></button>`;
        g.querySelector("button").addEventListener("click", () => { sfx.click(); save.tips.launch = 1; persistSave(); g.remove(); res(); });
        ov.appendChild(g);
      });
    }
    async function playLaunch(o) {
      const mk = lxModelKey(o);
      // one film at a time: a second launch waits for the first to end (they share one stage)
      const run = AP_BUSY.then(async () => {
        if (mk && !storyOff() && !o.ours && !o.demo && CraftFile.KEYS.includes(mk) && !CraftFile.has(mk)) {
          const ov = $("launch-ov"); let skip = null; const skipped = new Promise(r => { skip = () => r("skip"); });
          if (LX) LX.R.clear(); ov.style.setProperty("--lx-fade", "1"); ov.classList.add("show"); const sk = ov.querySelector(".lx-skip"); sk.onclick = () => { sfx.click(); skip(); };
          const how = await Promise.race([CraftFile.load(mk), new Promise(r => setTimeout(r, 1500)), skipped]);
          if (how === "skip") { ov.classList.remove("show"); return; }
        }
        return lxFilm(o);
      });
      AP_BUSY = run.catch(() => {}); return run;
    }
    // engine sound: brown noise through a low-pass, with crackle on top; it fades as the rocket climbs and there is none in space
    function lxRoar() {
      const c = save.sound ? getAudio() : null; if (!c) return { set() {}, stop() {} };
      const n = c.sampleRate * 3, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); let v = 0;
      for (let i = 0; i < n; i++) { v = (v + 0.035 * (Math.random() * 2 - 1)) / 1.06; d[i] = v * 5 + (Math.random() < 0.0009 ? (Math.random() - 0.5) * 1.1 : 0) + (Math.random() - 0.5) * 0.1; }
      const fadeN = 4000; for (let i = 0; i < fadeN; i++) d[i] = d[i] * (i / fadeN) + d[n - fadeN + i] * (1 - i / fadeN);
      const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), comp = c.createDynamicsCompressor();
      src.buffer = b; src.loop = true; src.loopEnd = (n - fadeN) / c.sampleRate; f.type = "lowpass"; f.frequency.value = 200; g.gain.value = 0;
      src.connect(f); f.connect(g); g.connect(comp); comp.connect(c.destination); src.start();
      return { set(vol, hz) { const t = c.currentTime; g.gain.setTargetAtTime(document.hidden ? 0 : vol, t, 0.09); f.frequency.setTargetAtTime(hz, t, 0.15); },
        stop() { const t = c.currentTime; g.gain.setTargetAtTime(0, t, 0.08); try { src.stop(t + 0.5); } catch (_) {} } };
    }
    function lxPlay(ov, sepEv, beeps) {   // sepEv = the first thing that falls away; beeps = the craft calls home from orbit (Sputnik)
      const SEP = sepEv ? sepEv.t : 1e9;
      const el = document.createElement("div"); el.className = "lx-do"; el.setAttribute("role", "status");
      el.innerHTML = '<svg viewBox="-66 -66 132 132" aria-hidden="true"><circle r="46" fill="rgba(0,0,0,.45)" stroke="rgba(244,248,255,.55)" stroke-width="5"/><circle class="a" r="46" fill="none" stroke="#86B6FF" stroke-width="9" stroke-linecap="round" transform="rotate(-90)" stroke-dasharray="289" stroke-dashoffset="289"/><circle class="b" r="46" fill="none" stroke="#fff" stroke-width="4"/><g fill="none" stroke="#fff" stroke-width="2.5"><circle class="w1"/><circle class="w2"/></g><circle class="dot" r="15" fill="#fff"/></svg><p></p>';
      ov.appendChild(el); ov.classList.add("play");
      const q = (x) => el.querySelector(x), tx = q("p"), roar = lxRoar();
      const G = { ev: sepEv, down: false, tapAt: 0, sep: 0, grade: "", beeps: 0, w: 9, hap: 0, nextBeep: 0, taps: 0 };
      const dn = (e) => { if (e.type === "keydown" ? e.code !== "Space" || e.repeat : e.target.closest && e.target.closest(".lx-skip")) return; if (e.type === "keydown") e.preventDefault(); G.down = true; G.tapAt = performance.now(); G.press = true; };
      const up = (e) => { if (e.type === "keyup" && e.code !== "Space") return; G.down = false; };
      const hid = () => { if (document.hidden) { G.down = false; roar.set(0, 120); } };
      const evs = [[document, "visibilitychange", hid], [ov, "pointerdown", dn], [window, "pointerup", up], [window, "pointercancel", up], [window, "blur", up], [window, "keydown", dn], [window, "keyup", up]];
      evs.forEach(([t, k, f]) => t.addEventListener(k, f));
      const beep = () => { sfx.tone(1000, 0.3, "sine", 0.09); G.w = 0; haptic(25, 1); };
      const say = (t) => { if (tx.textContent !== t) tx.textContent = t; };
      // how fast the film runs just now (0 = it waits for the finger)
      G.rate = (ft, slow) => ft < 1.1 ? 1 : ft < 5.2 ? (G.down ? 1.45 : 0) : !G.sep && ft > SEP - 1.3 ? 0.62 : slow;
      G.frame = (ft, rdt, tOrb, tEnd, lt) => {
        G.w += rdt; let show = false; const A = q(".a"), B = q(".b"), W1 = q(".w1"), W2 = q(".w2"), dot = q(".dot"); B.style.display = W1.style.display = W2.style.display = "none"; A.style.display = "none"; dot.setAttribute("r", G.down ? 20 : 15);
        if (ft >= 1.1 && ft < 5.2) { show = true; A.style.display = ""; A.setAttribute("stroke-dashoffset", 289 * (1 - (ft - 1.1) / 4.1)); say(G.down ? L("그대로 누르고 있어요") : ft < 1.3 ? L("꾹 눌러서 점화해요") : L("다시 꾹 눌러요")); }
        else if (!G.sep && ft > SEP - 1.3 && ft < tOrb) { show = true; B.style.display = ""; B.setAttribute("r", 46 + Math.max(-14, (SEP - ft) * 44)); say(L("원이 겹칠 때 터치해요")); }
        else if (beeps && ft >= tOrb + 3 && ft < tEnd - 0.9) { show = true; [W1, W2].forEach((w, i) => { const k = G.w - i * 0.18; if (k > 0 && k < 0.9) { w.style.display = ""; w.setAttribute("r", 18 + k * 60); w.setAttribute("opacity", 1 - k / 0.9); } }); say(L("터치하면 삐- 삐- 신호를 보내요"));
          if (G.press) { beep(); G.taps++; G.nextBeep = ft + 1.2; } else if (ft > G.nextBeep) { beep(); G.nextBeep = ft + 0.75; } }
        el.classList.toggle("show", show); ov.classList.toggle("quiet", ft > 1);
        // sound and shaking follow the engines
        const pw = clamp01((ft - 2.6) / 2) * (ft < 5.2 && !G.down ? 0.5 : 1), high = clamp01(lt / 9);
        if (ft < tOrb) roar.set(pw * (0.42 - 0.28 * high) * (G.sep && ft - G.sep < 0.5 ? 0.45 : 1), 260 + 900 * pw * (1 - 0.7 * high)); else roar.set(0, 120);
        if (pw > 0.05 && lt < 3.5 && G.hap < performance.now()) { haptic(35, 1); G.hap = performance.now() + 170; }
        G.press = false;
      };
      G.wantSep = (ft) => { if (!sepEv || G.sep || ft < SEP - 1.3) return false; const tap = G.press; if (!tap && ft < SEP + 0.35) return false;
        const off = Math.abs(ft - SEP); G.grade = !tap ? L("자동으로 분리했어요") : off < 0.16 ? L("딱 맞았어요!") : off < 0.45 ? L("좋아요!") : ft < SEP ? L("조금 빨랐어요") : L("조금 늦었어요"); G.sep = ft; sfx.impact(); haptic(60, 2); return true; };
      // nothing to do any more: two taps and holding work as in every film
      G.free = (ft) => (!sepEv || (G.sep && ft > G.sep + 0.8)) && ft >= 5.2 && !(beeps && el.classList.contains("show"));
      G.off = () => { evs.forEach(([t, k, f]) => t.removeEventListener(k, f)); roar.stop(); el.remove(); ov.classList.remove("play", "quiet"); };
      return G;
    }
    function lxFilm(o) {
      return new Promise((res) => {
        const ov = $("launch-ov");
        if (!ov || storyOff()) { res(); return; }
        if (!LX) LX = launchInit();
        if (!LX) { showStory({ year: o.date, title: L`${o.name} 발사`, art: "craft", key: o.p ? probeModelKey(o.p) : "sputnik1", text: "" }).then(res); return; }
        const X = LX, T = X.T;
        const RD = o.rocket || (o.ours ? OUR_ROCKET() : o.p ? rocketFor(o.p.key) : null) || Object.assign({}, ROCKET.atlas, { nose: "fairing", stages: 2 });
        lxDispose(X);
        const rig = buildRocket(T, RD), pad = buildPad(T, RD, rig); X.rig = rig; X.pad = pad; X.drop = [];
        const H = rig.H, Rr = Math.max(rig.R, 0.35), lift = rig.lift || 0;
        X.scene.add(pad.g); X.scene.add(rig.root); rig.root.position.set(0, lift, 0);
        // the payload (the real craft's model) sits in the nose; our ship is the Starship itself
        const mk = lxModelKey(o);
        const topR = rig.stages[rig.stages.length - 1].r;
        const payload = (o.ours || rig.noseKind === "ship" || o.demo) ? null : lxPayload(T, mk, rig.noseKind === "orbiter" ? Rr * 0.5 : topR * 0.85);
        if (payload) { payload.position.set(0, rig.slotY, rig.noseKind === "orbiter" ? Rr + Rr * 0.5 * 1.05 : 0); payload.visible = rig.noseKind === "capsule" ? false : false; rig.root.add(payload); }
        const ov2 = ov.querySelector(".lx-cap"), cnt = ov.querySelector(".lx-count"), sub = ov.querySelector(".lx-sub");
        // where and when it really happened, and one true line about it
        const lf = Object.assign({}, (o.p && LAUNCH_FACTS[o.p.key]) || (o.ours ? LAUNCH_FACTS.ours : null) || {});
        if (lf.site === "cape" && /39[AB]/.test(String(lf.pad))) lf.site = "ksc";   // LC-39A/B are Kennedy Space Center's pads, not the Air Force station's
        if (!lf.site) lf.site = RD.site || (RD.base === "r7" || RD.base === "vostok" ? "baikonur" : RD.base === "ariane4" || RD.base === "ariane5" ? "kourou" : RD.base === "h2a" ? "tanegashima" : RD.base === "starship" ? "starbase" : "cape");
        const short = !!o.short && !(o.p && o.p.key === "starship16");   // both catches are the whole point of this one
        // the shots: fixed for each launch (so a launch always looks like itself), different from launch to launch
        const seed = o.shot != null ? o.shot : lxHash((o.p && o.p.key) || RD.key || o.name);
        let G = o.play && !o.short ? {} : null;   // filled in once the schedule is known
        const SH = G ? { intro: 9, lift: 0, climb: 0, side: 1, orbit: 0 } : { intro: seed % 4, lift: (seed >>> 2) % 3, climb: (seed >>> 4) % 3, side: (seed >>> 6) % 2 ? 1 : -1, orbit: (seed >>> 7) % 3 };
        ov2.querySelector("small").textContent = [o.date, lf.pad ? (LX_SITES[lf.site] && !String(lf.pad).includes(LX_SITES[lf.site].name) ? `${LX_SITES[lf.site].name} ${lf.pad}` : lf.pad) : "", RD.name].filter(Boolean).join(" · "); ov2.querySelector("b").textContent = o.name;
        const story = ov.querySelector(".lx-story"); if (story) { story.textContent = lf.story ? (LANG === "en" && lf.storyEn ? lf.storyEn : lf.story) : ""; story.classList.remove("show"); }
        sub.textContent = ""; cnt.textContent = "";
        ov.classList.add("show");
        // reset the set
        X.earth.visible = false; X.ground.visible = true; X.sea.visible = false; X.dsh.visible = false; X.lz.visible = false; X.sky.visible = true; X.chutes.forEach(c => c.visible = false);
        lxStage(X, RD, lf);
        // reflections for metal parts (they render black without them) and the real Earth map once it has loaded
        try { X.scene.environment = apEnv(X); } catch (e) { /* plain lighting */ }
        apPreload(); if (!X.earthMapped) { const em = apTex("earth"); if (em) { X.earth.material.map = em; X.earth.material.color.set(0xffffff); X.earth.material.emissive.set(0x000000); X.earth.material.needsUpdate = true; X.earthMapped = true; } }
        X.parts.forEach(p => p.on = false); X.smoke.visible = true; X.smoke.material.size = 4 + H * 0.16; X.smoke.material.opacity = 0.28;
        for (const f of rig.flames) f.material.uniforms.uP.value = 0;
        rig.stages.forEach(s => { s.flame.material.uniforms.uP.value = 0; });
        rig.legs.forEach(l => l.rotation.z = 0); rig.fins.forEach(f => f.rotation.z = 0);
        // ---- schedule (film seconds) ----
        const T_IGN = G ? 2.6 : 4, T_LIFT = 5.2, ev = [];
        const nS = rig.stages.length, rec = RD.rec && !o.noRec && !short ? RD.rec : null;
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
        if (G) G = lxPlay(ov, ev[0], o.p && o.p.key === "sputnik1");
        const REC = rec ? (rec === "rtls" ? 9.5 : rec === "catch" ? 9.5 : rec === "chute" ? 8 : 9) : 0;
        const T_REC = T_ASC, T_ORB = T_ASC + REC, FAR = !!payload && !o.demo && !short && !(o.p && o.p.key === "apollo11"), BOTH = !!(rec === "catch" && o.p && o.p.key === "starship16"), T_R2 = BOTH ? T_ORB + 4.4 : 1e9, T_END = BOTH ? T_R2 + SHIP_HOME : T_ORB + (short ? 3.2 : FAR ? FLY_S : 4.2);   // Apollo 11 goes on with the docking film
        // the short cut (a rocket you have seen before): ignition at full speed, a time-lapse up to the one moment that matters
        // (the fairing opening on this payload if there is one), the time-lapse again, and the payload set free (about 7-8 s)
        const keyEv = ev.find(e => e.k === "fair") || ev[ev.length - 1] || null;
        // the camera's film clock: slows down around each separation
        let ft = short ? T_IGN : 0, lastNow = 0, done = false, raf = 0, lastCount = "", ign = false, liftDone = false, hold = false;
        const slow = (x) => { for (const e of ev) if (x > e.t - 0.15 && x < e.t + 1.3) return 0.38; return 1; };
        const rate = (x) => {
          if (!short) return slow(x);
          if (x < T_LIFT + 0.9) return 1;
          if (keyEv && x > keyEv.t - 0.2 && x < keyEv.t + 0.7) return 0.6;
          if (x > T_END - 2.6) return 1;
          return 9;
        };
        // hold anywhere (not on the skip button) to run three times faster
        const onDown = (e) => { if (e.target.closest && e.target.closest(".lx-skip, .lx-guide") || (G && !G.free(ft))) return; hold = true; ov.classList.add("ff"); };
        const onUp = () => { hold = false; ov.classList.remove("ff"); };
        const onHide = () => { if (document.hidden) onUp(); };
        ov.addEventListener("pointerdown", onDown); window.addEventListener("pointerup", onUp); window.addEventListener("pointercancel", onUp);
        window.addEventListener("blur", onUp); document.addEventListener("visibilitychange", onHide);
        const fired = new Set();
        const size = () => { const w = ov.clientWidth, h = ov.clientHeight; X.R.setSize(w, h, false); X.cam.aspect = w / h; X.cam.updateProjectionMatrix(); };
        size();
        const finish = () => { if (done) return; done = true; tapsOff(); if (G) { o.grade = G.grade; G.off(); } { const g = ov.querySelector(".lx-guide"); if (g) g.remove(); } cancelAnimationFrame(raf); ov.removeEventListener("pointerdown", onDown); window.removeEventListener("pointerup", onUp); window.removeEventListener("pointercancel", onUp); window.removeEventListener("blur", onUp); document.removeEventListener("visibilitychange", onHide); ov.classList.remove("show", "ff"); if (story) story.classList.remove("show"); ov.querySelector(".lx-skip").onclick = null; window.removeEventListener("resize", size); lxDispose(X); res(); };
        ov.querySelector(".lx-skip").onclick = () => { sfx.click(); finish(); };
        const guide = G ? null : launchGuide(ov); let wait0 = !!guide; if (guide) guide.then(() => { wait0 = false; });   // the first film ever waits until its controls have been explained
        window.addEventListener("resize", size);
        // ascent profile in units; the rocket pitches slowly downrange (+x)
        const altAt = (lt) => lt <= 0 ? 0 : H * (0.05 * lt * lt + 0.012 * lt * lt * lt);
        const velAt = (lt) => lt <= 0 ? 0 : H * (0.1 * lt + 0.036 * lt * lt);
        const pitchAt = (lt) => -Math.min(0.55, Math.max(0, lt) * Math.max(0, lt) * 0.01);
        const dropPart = (obj, kind, extra) => { X.drop.push(Object.assign({ o: obj, kind, t0: ft, p0: obj.position.clone(), r0: obj.rotation.clone() }, extra || {})); };
        const sepCam = { on: false };
        const fireSep = (e, quiet) => {
              fired.add(e.k);
              // in the short cut only the one key moment gets its label, buzz and close-up; the rest go by in the time-lapse
              if (!quiet && (!short || e === keyEv)) { sub.textContent = e.label; haptic(30, 1); sepCam.on = true; sepCam.k = e.k; sepCam.t0 = ft; }
              if (e.k === "bsep") for (const b of rig.boosters) { b.flame.material.uniforms.uP.value = RD.full ? 0 : 0.15; dropPart(b.g, "booster", { dir: b.dir.clone(), b }); }
              if (e.k === "skirt") { dropPart(rig.stages[0].g, "skirt"); }
              if (e.k === "s1") { const s0 = rig.stages[0]; s0.flame.material.uniforms.uP.value = RD.nose === "starship" ? 0.4 : 0; dropPart(s0.g, "stage", { s: s0 }); const s1 = rig.stages[1]; if (s1) { s1.flame.material.uniforms.uP.value = 1; s1.flame.material.uniforms.uT.value = ft; } }
              if (e.k === "s2" || e.k === "s3") { const i = e.k === "s2" ? 1 : 2, si = rig.stages[i]; si.flame.material.uniforms.uP.value = 0; dropPart(si.g, "stage", { s: si }); const nx = rig.stages[i + 1]; if (nx) nx.flame.material.uniforms.uP.value = 1; }
              if (e.k === "les" && rig.les) dropPart(rig.les, "les");
              if (e.k === "fair") { rig.fairing.forEach((f, i) => dropPart(f, "fairing", { side: i ? -1 : 1 })); if (payload) payload.visible = true; }
              if (e.k === "et") { dropPart(rig.stages[0].g, "tank"); rig.top && dropPart(rig.top, "tank"); }
        };
        // two quick taps: from the rise to the craft flying off, and from there to the end
        let cutAt = -1e9;
        const nextScene = () => {
          if (done || (G && !G.free(ft))) return; if (ft >= (BOTH ? T_R2 : T_ORB)) { finish(); return; }
          if (ft >= T_ORB) { ft = T_R2; cutAt = performance.now(); return; }   // on to the ship's own way home
          for (const e of ev) if (!fired.has(e.k)) fireSep(e, true);
          ign = true; sepCam.on = false; lastCount = ""; cnt.textContent = ""; X.recInit = false; ft = T_ORB; cutAt = performance.now();
        };
        const tapsOff = twoTaps(ov, nextScene, ".lx-skip");
        const frame = (now) => {
          if (done) return;
          const rdt = window.__lxDt || Math.min(0.06, Math.max(0.005, (now - (lastNow || now)) / 1000)); lastNow = now;
          if (window.__lxHold && ft >= window.__lxHold) { lxDraw(X, X.scene, X.cam); raf = requestAnimationFrame(frame); return; }
          const dt = wait0 ? 0 : rdt * (G ? G.rate(ft, rate(ft)) : rate(ft)) * (hold ? 3 : 1); ft += dt;
          if (G) { if (G.wantSep(ft)) { G.ev.t = ft; G.ev.label += " · " + G.grade; } }
          if (story && lf.story) story.classList.toggle("show", BOTH ? ft > T_R2 + SH_CATCH + 1.2 && ft < T_END - 0.6 : short ? ft > (keyEv ? keyEv.t - 0.2 : T_LIFT) && ft < T_END - 0.8 : ft > (G ? (G.sep || !G.ev ? (G.sep || T_LIFT) + 1.2 : 1e9) : T_LIFT + 1.2) && ft < (FAR ? T_ORB + 3 : T_END - 0.6)); window.__lxFt = ft; window.__lxEnd = T_END;
          const lt = ft - T_LIFT;
          if (G) G.frame(ft, rdt, T_ORB, T_END, lt);
          // countdown
          const c = ft < 4 ? String(Math.max(1, 4 - Math.floor(ft))) : ft < T_LIFT ? L("점화") : ft < 7.5 ? L("발사!") : "";
          if (c !== lastCount) { lastCount = c; cnt.textContent = c; cnt.classList.remove("pop"); void cnt.offsetWidth; if (c) cnt.classList.add("pop"); if (ft < 4 && c) sfx.click(); }
          if (!ign && ft >= T_IGN) { ign = true; if (!G) sfx.warp(); haptic(90, 3); }
          // pad gimmicks: arms swing away before ignition, tulip arms open and the strongback tilts back at lift-off
          for (const a of pad.anim) {
            if (a.type === "swing") a.o.rotation.y = 1.25 * ease((ft - 1.6 - (1 - a.k) * 1.2) / 1.6);
            else if (a.type === "tulip") a.o.rotation.z = 0.75 * ease((ft - T_LIFT) / 0.7);
            else if (a.type === "strongback") a.o.rotation.z = 0.5 * ease((ft - 3.2) / 1.6);
            else if (a.type === "roll") a.o.position.x = a.s * (Rr * 2.4 + Rr * 6 * ease((ft - 1) / 3));
          }
          if (rig.beacon) rig.beacon.material.color.setRGB(0.4 + 0.6 * (0.5 + 0.5 * Math.sin(now * 0.006)), 0.1, 0.1);
          // engines
          const pw = ft < T_IGN ? 0 : Math.min(1, (ft - T_IGN) / (G ? 2 : 0.8));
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
              if (fired.has(e.k) || ft < e.t || (G && e === G.ev && !G.sep)) continue;
              fireSep(e);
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
          if (pw > 0 && lt < 5) lxSmoke(X, rig.root.position.x, 1 + lift * 0.3, 0, lt < 1.5 ? 12 : 5, (lt < 1.5 ? 1.4 : 0.5) * (5 + H * 0.1), 3.2, 0.6 + H * 0.02, true, X.smokeTint);
          // the coastline belongs to the pad shots; high up it would fill the frame as a flat grey plane, so it goes
          if (inAscent && X.coast) X.sea.visible = rig.root.position.y < H * 1.4;
          // night: the pad floodlights hold the rocket in two white beams until it has cleared the tower
          { const fk = X.night * (ft < T_LIFT + 3 ? 1 : Math.max(0, 1 - (ft - T_LIFT - 3) / 1.5));
            X.floods.forEach((f, i) => { const sx = i ? 1 : -1; f.intensity = fk * 260; f.distance = H * 5 + 80; f.position.set(sx * H * 0.6, 0.5, (i ? -1 : 1) * H * 0.8); f.target.position.set(rig.root.position.x, rig.root.position.y + H * 0.55, 0); }); }
          // the plume lights the pad, the smoke and the rocket from below (brightest at night)
          if (inAscent) { X.plume.position.set(rig.root.position.x, rig.root.position.y + lift - H * 0.05, 0); X.plume.intensity = pw * (1.2 + 5 * X.night) * (lt < 6 ? 1 : Math.max(0, 1 - (lt - 6) / 4)); X.plume.distance = H * 6 + 60; } else X.plume.intensity = 0;
          if (G && inAscent) { const up = clamp01(lt / 4); X.hemi.intensity = 0.55 + 0.75 * up; X.hemi.color.setHex(0xA9BEEA); X.sun.intensity = 0.7 + 1.1 * up; X.sun.color.setRGB(1, 0.93, 0.84); X.sun.position.set(rig.root.position.x - 90, rig.root.position.y + 60, 120); X.sun.target.position.copy(rig.root.position); X.sun.target.updateMatrixWorld();
            if (lt > 0.4 && !fired.has("s1")) lxSmoke(X, rig.root.position.x, rig.root.position.y - H * 0.12, 0, 2, 2.2, 2.2, -2, true, X.smokeTint);
            if (lt > 0) for (const b of rig.boosters) if (!fired.has("bsep")) b.flame.scale.x = b.flame.scale.z = 1.25; }
          lxSmokeStep(X, dt);
          // sky darkens as it climbs, stars come out
          if (inAscent) { const ka = clamp01((ft - (T_LIFT + 1.5)) / 6); X.skyU.uAlt.value = Math.max(X.alt0 || 0, ka); X.stars.material.opacity = Math.max(X.star0 || 0, ka - 0.35); X.glare.material.opacity = Math.max(0, X.glare.material.opacity); }
          // ---- cameras ----
          const cam = X.cam, rp = rig.root.position;
          // shot list. Each launch has its own (SH, from the launch's name): the opening, the lift-off and the climb are each one of several set-ups
          const sd = SH.side;
          if (ft < 4) {
            const k = ease(ft / 4), D = H * 1.6 + 14;
            if (G) { const D = H * 1.05 + 9; cam.position.set(-D * 0.55, H * (0.62 - 0.52 * k) + 1.5, D * (0.95 - 0.1 * k)); cam.lookAt(0, H * (0.7 - 0.6 * k), 0); cam.fov = 46 + 4 * k; const sk = 0.05 + pw * 0.25; if (ft > T_IGN) { cam.position.x += (Math.random() - 0.5) * sk; cam.position.y += (Math.random() - 0.5) * sk; } }
            else if (SH.intro === 0) { cam.position.set(-D * 0.62 + k * D * 0.1, H * 0.12 + 2 + k * 2, sd * (D * 0.95 - k * D * 0.12)); cam.lookAt(0, H * 0.48, 0); cam.fov = 40; }
            // across the water / the plain, long lens, the rocket small against the sky
            else if (SH.intro === 1) { const F = H * 7 + 120; cam.position.set(-F * 0.25, 3 + H * 0.04, sd * F); cam.lookAt(0, H * (0.42 + 0.05 * k), 0); cam.fov = 13 - 2 * k; }
            // slow tilt up the body from the engines to the nose, very close
            else if (SH.intro === 2) { const d = Rr * 7 + H * 0.18; cam.position.set(-d * 0.7, 1.5 + H * 0.06 * k, sd * d); cam.lookAt(0, H * (0.08 + 0.8 * k), 0); cam.fov = 52; }
            // from high above the tower, coming down
            else { const d = H * 1.3 + 16; cam.position.set(-d * 0.35, H * (1.5 - 0.9 * k) + 6, sd * d * 0.8); cam.lookAt(0, H * 0.4, 0); cam.fov = 38; }
          }
          else if (ft < T_LIFT + 1.8) {
            const D = H * 0.9 + 10;
            if (SH.lift === 0) { cam.position.set(-D * 0.55, 2.2, sd * D * 0.95); cam.lookAt(rp.x, rp.y + H * 0.55 + Math.max(0, lt) * H * 0.06, 0); cam.fov = 48; }
            // lying under it: the rocket climbs straight over the lens
            else if (SH.lift === 1) { const d = Rr * 5 + H * 0.22; cam.position.set(-d * 0.8, 0.6, sd * d * 0.6); cam.lookAt(rp.x, rp.y + H * 0.9 + Math.max(0, lt) * H * 0.2, 0); cam.fov = 66; }
            // far off, long lens, the cloud of smoke filling the frame
            else { const F = H * 5 + 80; cam.position.set(-F * 0.3, 2 + H * 0.05, sd * F); cam.lookAt(rp.x, rp.y + H * 0.45 + Math.max(0, lt) * H * 0.1, 0); cam.fov = 17; }
          }
          else if (inAscent) {
            // close cut on a separation, otherwise one of three ways of following the climb
            const sc = sepCam.on && ft - sepCam.t0 < 1.5 ? sepCam : null;
            const up = new T.Vector3(-Math.sin(rig.root.rotation.z) * -1, 1, 0);
            if (sc) {
              const yy = sc.k === "fair" || sc.k === "les" ? rig.slotY : sc.k === "s1" ? rig.stages[0].y1 : sc.k === "s2" ? rig.stages[1].y1 : sc.k === "s3" ? rig.stages[2].y1 : sc.k === "bsep" ? H * 0.35 : H * 0.3;
              rig.root.updateMatrixWorld(true); const focus = rig.root.localToWorld(new T.Vector3(0, yy, 0)), dd = (sc.k === "bsep" ? Rr * 9 + H * 0.25 : Rr * 9 + H * 0.12) * (1 + (ft - sc.t0) * 0.25) * (G ? 1.8 : 1);
              // each separation is seen from a different side and height (above for the fairing, below for the stages)
              const si = G ? 0 : (seed + ev.findIndex(e => e.k === sc.k)) % 3, sx = si === 1 ? -sd : sd, sy = sc.k === "fair" || sc.k === "les" ? 0.35 : si === 2 ? -0.5 : -0.28;
              cam.position.set(focus.x - dd * 0.6, focus.y + dd * sy, focus.z + sx * dd * 0.8); cam.lookAt(focus.x, focus.y - (sc.k === "s1" ? H * 0.05 : 0), focus.z); cam.fov = 42;
            } else if (G) {
              const k = ease((lt - 1.8) / 1.6), D = H * (0.9 + 0.75 * k) + 10; cam.position.set(rp.x - D * 0.55, rp.y - H * 0.12 * k + (1 - k) * (2.2 - rp.y), D * 0.95); cam.lookAt(rp.x, rp.y + H * (0.55 - 0.5 * k), 0); cam.fov = 48 - 2 * k;
            } else if (SH.climb === 1) {
              // chase from below and behind, the plume pouring past the lens
              rig.root.updateMatrixWorld(true); const base = rig.root.localToWorld(new T.Vector3(0, -H * 0.15, 0)), top = rig.root.localToWorld(new T.Vector3(0, H * 0.9, 0)), d = Rr * 8 + H * 0.35;
              cam.position.set(base.x - d * 0.9, base.y - d * 0.55, sd * d * 0.5); cam.lookAt(top); cam.fov = 58;
            } else if (SH.climb === 2) {
              // the camera stays on the ground: the rocket rises away into the sky, the lens zooming in to keep it
              const F = H * 3 + 60, gx = -F * 0.4, gz = sd * F * 0.8; cam.position.set(gx, 3, gz);
              const far = Math.hypot(rp.x - gx, rp.y + H * 0.5, gz); cam.lookAt(rp.x, rp.y + H * 0.5, 0); cam.fov = Math.max(5, Math.min(40, 2 * Math.atan(H * 1.6 / far) * 180 / Math.PI));
            } else {
              const k = ease((ft - (T_LIFT + 1.8)) / 1.4), D = H * 1.1 + 10;
              cam.position.set(rp.x - D * 0.55, rp.y + H * 0.1 - (1 - k) * H * 0.4, sd * D * 0.95 * (1 - 0.15 * k)); cam.lookAt(rp.x + H * 0.08, rp.y + H * 0.55, 0); cam.fov = 46;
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
          if (ft >= T_R2) {
            if (!X.r2Init) { X.r2Init = true; shipSetup(X, rig, sub); }
            shipFrame(X, rig, ft - T_R2, dt, cam, sub, now);
          } else if (ft >= T_ORB) {
            const k = ft - T_ORB;
            if (!X.orbInit) {
              X.orbInit = true; X.recInit = false; X.saidFar = false; lxSunBack(X);
              // a night launch climbs into sunlight: up here the craft must be seen
              if (X.el < 12) { X.hemi.intensity = 0.7; X.hemi.color.setHex(0x9FB8F0); X.sun.color.setRGB(1, 0.95, 0.88); X.sun.intensity = 2; X.sunDir = new T.Vector3(-0.55, 0.6, SH.side * 0.6).normalize(); X.sun.position.copy(X.sunDir).multiplyScalar(200); }
              X.earth.visible = true; X.ground.visible = X.sea.visible = X.dsh.visible = X.lz.visible = false; pad.g.visible = false; X.chutes.forEach(c => c.visible = false);
              X.skyU.uAlt.value = 1; X.stars.material.opacity = 1; X.smoke.visible = false; X.plume.intensity = 0;
              X.glare.visible = true; X.glare.material.opacity = 0.8; X.glare.position.copy(X.sunDir || new T.Vector3(0.6, 0.3, -0.7)).multiplyScalar(3300);
              // keep only what is still attached to the rocket
              for (const p of X.drop) p.o.visible = false;
              rig.root.visible = true; rig.root.position.set(0, 0, 0); rig.root.rotation.set(0, 0, -Math.PI / 2 + 0.25);
              sub.textContent = o.ours ? L("궤도 진입 · 출발") : BOTH ? L("우주선이 지구를 14바퀴 돌아요") : o.p && o.p.vehicle === "falcon9" ? L("위성 11기를 궤도로") : o.p && o.p.key === "starship5" ? L("우주선은 인도양까지 날아갔어요") : payload ? L`${o.name} 분리` : L("궤도 진입");
              rig.root.updateMatrixWorld(true);
              if (rig.noseKind === "cone") rig.fairing.forEach(f => f.visible = false);
              if (payload) { X.scene.attach(payload); payload.visible = true; X.pay0 = payload.position.clone(); }
              const lastStage = rig.stages.slice().reverse().find(s => !X.drop.some(p => p.o === s.g)) || rig.stages[rig.stages.length - 1];
              X.orbStage = lastStage;
              if (rig.orbiter) { X.orbStage = null; }
            }
            rig.root.updateMatrixWorld(true); const top = rig.root.localToWorld(new T.Vector3(0, rig.slotY, 0));
            X.earth.rotation.y = k * 0.03;
            const fu = X.orbStage ? X.orbStage.flame.material.uniforms : null;
            if (fu) { fu.uP.value = o.ours ? 1 : Math.max(0, 1 - k * 0.8); fu.uT.value = ft; }
            if (rig.orbiterFlame) rig.orbiterFlame.material.uniforms.uP.value = 0;
            if (payload) {
              // out of the payload bay (orbiter) or straight ahead off the top of the last stage
              const o0 = rig.root.localToWorld(new T.Vector3(0, 0, 0)), dirW = rig.root.localToWorld(rig.orbiter ? new T.Vector3(0, 0.25, 1) : new T.Vector3(0.15, 1, 0.2)).sub(o0).normalize();
              payload.position.copy(X.pay0).addScaledVector(dirW, Rr * 0.9 * (Math.pow(Math.max(0, Math.min(k, 4.2) - 0.5), 1.2) + (k > 4.2 ? 1.35 * (k - 4.2) : 0))); payload.rotation.set(0.3, k * (FAR ? 0.35 - 0.2 * ease((k - 3) / 4) : 0.35), 0.2);
              if (FAR && k > NEAR_AT && !X.saidFar) { X.saidFar = true; const g = o.p && o.p.legs && o.p.legs.length ? DEST_MAP[o.p.legs[0][0]] : null; const ob = o.p && o.p.craft && craft[o.p.craft] && craft[o.p.craft].info.orbit;
                sub.textContent = o.p && (o.p.earth || (ob && (ob.kind === "leo" || ob.kind === "ellipse"))) ? L("지구 둘레를 돌아요") : g ? L`지구를 떠나 ${g.name} 쪽으로 가요` : o.p && o.p.scope ? L("지구를 떠나 별을 볼 자리로 가요") : L("지구를 떠나 먼 길을 가요"); }
            }
            if (o.ours) rig.root.position.x += 0;
            // frame the last stage together with the payload drifting ahead of it
            const sy0 = X.orbStage ? X.orbStage.y0 : rig.slotY - H * 0.4, mid = rig.root.localToWorld(new T.Vector3(0, (sy0 + rig.slotY) / 2, 0));
            const span = (rig.slotY - sy0) + Rr * 4, D = span * 1.25 + Rr * 6;
            const look = payload ? mid.clone().lerp(payload.position, 0.35) : mid;
            // three ways to see the payload set free: over the shoulder with the Earth below, from ahead looking back at it, or from far off with the Earth's limb
            if (SH.orbit === 1) { cam.position.set(look.x + D * 0.9, look.y + D * 0.15, look.z - SH.side * D * 0.5); cam.fov = 40; }
            else if (SH.orbit === 2) { cam.position.set(look.x - D * 0.6, look.y - D * 0.05, look.z + SH.side * D * 1.8); cam.fov = 28; }
            else { cam.position.set(look.x - D * 0.25, look.y + D * 0.3, look.z + SH.side * D); cam.fov = 45; }
            // then the camera glides over to the craft itself: it is what the whole flight was for
            if (payload && k > 1.2) {
              const e = ease(clamp01((k - 1.2) / 2.2)) * 0.94, o1 = rig.root.localToWorld(new T.Vector3(0, 0, 0)), ahead = rig.root.localToWorld(rig.orbiter ? new T.Vector3(0, 0.25, 1) : new T.Vector3(0.15, 1, 0.2)).sub(o1).normalize();
              const to = cam.position.clone().sub(look).normalize().addScaledVector(ahead, rig.orbiter ? 1.2 : 0.45).normalize().multiplyScalar(payload.userData.r * 2.5 / Math.tan(cam.fov * Math.PI / 360) / Math.min(1, cam.aspect * 1.9));
              cam.position.lerp(to.add(payload.position), e); look.lerp(payload.position, e);
              if (FAR && k > NEAR_AT) {   // close beside it: the lens drifts slowly round the craft as it flies on
                const w = ease((k - NEAR_AT) / 2); look.lerp(payload.position, w);
                const v = cam.position.clone().sub(payload.position), base = payload.userData.r * 2.5 / Math.tan(cam.fov * Math.PI / 360) / Math.min(1, cam.aspect * 1.9);
                const x = k - NEAR_AT, turn = 0.17 * (x - 1 + Math.exp(-x));
                v.setLength(v.length() + (base - v.length()) * w).multiplyScalar(1 - 0.14 * ease(x / 4)).applyAxisAngle(new T.Vector3(0, 1, 0), SH.side * turn); v.y += base * 0.1 * ease(x / 5);
                cam.position.copy(payload.position).add(v); look.copy(payload.position);
              }
            }
            cam.lookAt(look);
            // the Earth goes where the camera can see it: its bright limb across the lower part of the frame, the payload above it in the dark
            { cam.updateMatrixWorld(); const fw = look.clone().sub(cam.position).normalize(), upv = new T.Vector3(0, 1, 0).applyQuaternion(cam.quaternion), dE = 1350 + (FAR && !(o.p && o.p.earth) ? 700 * ease((k - NEAR_AT) / 5) : 0), aR = Math.asin(400 / dE), a = aR + cam.fov * Math.PI / 180 * 0.2;
              X.earth.position.copy(cam.position).addScaledVector(fw, dE * Math.cos(a)).addScaledVector(upv, -dE * Math.sin(a)); }
            if (o.ours) { rig.root.position.x += dt * H * 0.3 * k; }
          }
          cam.updateProjectionMatrix();
          const fade = Math.max(clamp01((ft - (T_END - 1)) / 1), BOTH ? clamp01(1 - Math.abs(ft - T_R2) / 0.6) : 0, clamp01(1 - (now - cutAt) / 500)); ov.style.setProperty("--lx-fade", fade.toFixed(3));
          X.seaU.uT.value = now / 1000;
          lxDraw(X, X.scene, cam, rdt);
          if (ft >= T_END) { X.orbInit = false; X.recInit = false; X.r2Init = false; finish(); return; }
          raf = requestAnimationFrame(frame);
        };
        X.orbInit = false; X.recInit = false; X.r2Init = false;
        raf = requestAnimationFrame(frame);
      });
     // ----- the second catch: the ship itself comes back from orbit to the same tower (Starship flight 16) -----
    // through the air glowing, belly first over the coast, a flip upright on its engines, and into the arms
    function shipSetup(X, rig, sub) {
      const T = X.T, len = rig.H - rig.ship.position.y, R = rig.R, S = { len, R };
      for (const p of X.drop) p.o.visible = false;
      for (const h of X.home || []) h.g.visible = false;
      rig.root.visible = false;
      // turned about its middle: spin = which way the nose points, tilt = lying on its belly (1) or upright (0)
      S.at = new T.Group(); S.at.rotation.y = -Math.PI / 2; S.tilt = new T.Group(); S.at.add(S.tilt); S.tilt.add(rig.ship); rig.ship.position.set(0, -len / 2, 0); X.scene.add(S.at);
      S.flame = rig.stages[rig.stages.length - 1].flame.material.uniforms; S.flame.uVac.value = 0; S.flame.uP.value = 0;
      // the glowing air: a bright skin under the belly, streaming up past the sides
      S.uT = { value: 0 }; S.uP = { value: 0 };
      const mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { uT: S.uT, uP: S.uP },
        vertexShader: "varying float vK; varying float vA; void main(){ vK = uv.y; vA = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
        fragmentShader: "uniform float uT, uP; varying float vK, vA; void main(){ float s = 0.6 + 0.25*sin(vA*91.0 + uT*7.0) + 0.15*sin(vA*223.0 - uT*13.0); float fl = 0.8 + 0.2*sin(vK*17.0 - uT*23.0 + vA*40.0); float a = pow(1.0 - vK, 2.2) * mix(1.0, s*fl, smoothstep(0.0, 0.25, vK)); vec3 c = mix(vec3(1.0,0.86,0.72), vec3(1.0,0.34,0.16), smoothstep(0.0, 0.3, vK)); c = mix(c, vec3(0.75,0.2,0.42), smoothstep(0.3, 1.0, vK)); gl_FragColor = vec4(c * a * uP, a * uP); }" });
      const shell = (grow, tall) => {   // v = 0 under the belly, 1 at the far end of the wake
        const N = 64, M = 24, pos = [], uv = [], idx = [];
        for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const v = j / M, a = i / N * Math.PI * 2, b = Math.min(1, v / 0.22), w = Math.sin(b * Math.PI / 2) * (1 + Math.max(0, v - 0.22) * 0.5), dep = v < 0.22 ? -Math.cos(b * Math.PI / 2) * R * 1.35 * grow : (v - 0.22) * tall;
          pos.push(Math.cos(a) * w * R * 1.3 * grow, Math.sin(a) * w * len * 0.53 * grow, dep); uv.push(i / N, v); }
        for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const q = j * (N + 1) + i; idx.push(q, q + 1, q + N + 1, q + 1, q + N + 2, q + N + 1); }
        const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
        const m = new T.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = 4; S.tilt.add(m); return m; };
      S.glow = [shell(1, R * 9), shell(1.12, R * 16)];
      S.lamp = new T.PointLight(0xFF8A50, 0, len * 5); S.lamp.position.set(0, 0, -R * 4); S.tilt.add(S.lamp);
      X.ship2 = S; S.caught = false; S.low = false; S.said = 0;
      X.skyU.uAlt.value = 1; X.stars.material.opacity = 1; X.smoke.visible = false; X.parts.forEach(p => p.on = false); X.earth.visible = true; X.glare.visible = false;
      lxSunBack(X); sub.textContent = L("다음 날, 우주선이 대기권으로 들어와요");
      if (rig.chop) rig.chop.forEach(c => c.pv.rotation.y = c.s * 0.75);
    }
    function shipFrame(X, rig, tau, dt, cam, sub, now) {
      const T = X.T, S = X.ship2, len = S.len, R = S.R, H = rig.H, say = (n, t) => { if (S.said < n) { S.said = n; sub.textContent = t; } };
      const fit = (half, fov) => half / Math.tan(Math.atan(Math.tan(fov * Math.PI / 360) * Math.min(1, cam.aspect)));
      S.uT.value = S.flame.uT.value = now / 1000;
      if (tau < SH_AIR) {
        const k = tau / SH_AIR, heat = ease(tau / 1.2) * (1 - 0.75 * ease((tau - SH_AIR + 0.9) / 0.9));
        S.at.position.set(0, 0, 0); S.tilt.rotation.set(-Math.PI / 2 + 0.42 - 0.1 * k, 0, Math.sin(tau * 2.1) * 0.05); S.uP.value = heat; S.lamp.intensity = heat * 60; S.flame.uP.value = 0;
        const D = fit(len * (0.86 - 0.12 * k), 42), a = 0.5 - 0.45 * k; cam.position.set(Math.sin(a) * D, -D * 0.22 + D * 0.3 * k, Math.cos(a) * D); cam.fov = 42; cam.lookAt(0, len * 0.06, 0);
        cam.position.x += (Math.random() - 0.5) * 0.12 * heat; cam.position.y += (Math.random() - 0.5) * 0.12 * heat;
        cam.updateMatrixWorld(); const fw = cam.position.clone().multiplyScalar(-1).normalize(), up = new T.Vector3(0, 1, 0).applyQuaternion(cam.quaternion), dE = 1000 - 260 * k, ang = Math.asin(400 / dE) + cam.fov * Math.PI / 180 * 0.24;
        X.earth.position.copy(cam.position).addScaledVector(fw, dE * Math.cos(ang)).addScaledVector(up, -dE * Math.sin(ang)); X.earth.rotation.y = 1 + tau * 0.06;
        return;
      }
      if (!S.low) {   // down in the daylight over the launch site
        S.low = true; X.earth.visible = false; S.glow.forEach(g => g.visible = false); S.lamp.intensity = 0; X.smoke.visible = true;
        X.ground.visible = true; X.sea.visible = X.coast; X.pad.g.visible = true; X.skyU.uAlt.value = Math.max(0.05, X.alt0 || 0); X.stars.material.opacity = X.star0 || 0; X.glare.visible = X.el > -3;
        X.hemi.intensity = 0.95; X.sun.position.copy(X.sunDir).multiplyScalar(200); haptic(20, 1);
      }
      // the hull hangs with the arms under its front flaps
      const armY = H * 0.72, restY = armY - len * 0.72 + len / 2, t1 = tau - SH_AIR, tf = SH_FLIP - SH_AIR, tc = SH_CATCH - SH_AIR, yF = restY + len * 4.2, y0 = yF + 210;
      const fl = clamp01((tau - SH_FLIP) / 1.5), tip = fl < 1 ? ease(fl) + Math.sin(fl * Math.PI) * 0.1 * fl : 1, kb = clamp01((tau - SH_FLIP) / (SH_CATCH - SH_FLIP));
      const y = t1 < tf ? y0 - (y0 - yF) * (t1 / tf) : restY + (yF - restY) * Math.pow(1 - kb, 2.3), x = R * 15 * (1 - ease((tau - SH_FLIP - 0.3) / (SH_CATCH - SH_FLIP - 0.9)));
      S.at.position.set(x, y, 0);
      S.tilt.rotation.set(-Math.PI / 2 * (1 - tip) + 0.06 * Math.sin(tau * 3) * (1 - kb), 0, 0);
      const burn = tau > SH_FLIP - 0.15 && tau < SH_CATCH + 0.1 ? (tau < SH_FLIP + 1.6 ? 1 : 0.75) : 0; S.flame.uP.value = burn;
      say(2, L("배를 아래로 하고 내려와요")); if (tau > SH_FLIP) say(3, L("엔진을 켜고 몸을 똑바로 세워요")); if (tau > SH_FLIP + 2.4) say(4, L("같은 발사 타워로 들어와요"));
      if (rig.chop) { const k = ease((tau - (SH_CATCH - 0.7)) / 0.8); rig.chop.forEach(c => c.pv.rotation.y = c.s * 0.75 * (1 - k) + c.s * 0.05); }
      if (burn && y - len / 2 < len * 1.4) lxSmoke(X, x, 0.6, 0, 4, 12, 1.8, 0.8, true);
      if (!S.caught && tau >= SH_CATCH) { S.caught = true; haptic(90, 3); sfx.impact(); say(5, L("타워 팔이 우주선도 붙잡았어요")); }
      if (tau > SH_CATCH + 2) say(6, L("1단도, 우주선도 모두 돌아왔어요"));
      lxSmokeStep(X, dt);
      const p = S.at.position, sd = 1;
      if (tau < SH_FLIP - 0.9) { const D = fit(len * 0.95, 44); cam.position.set(p.x + D * 0.45, p.y - D * 0.5, sd * D * 0.8); cam.fov = 44; cam.lookAt(p.x, p.y - len * 0.1, 0); }   // falling past the lens, belly down
      else if (tau < SH_FLIP + 1.9) { const k = ease((tau - SH_FLIP + 0.9) / 2.8), D = fit(len * (0.95 + 0.15 * k), 44); cam.position.set(p.x - D * 0.25, p.y - D * 0.18, sd * D); cam.fov = 44; cam.lookAt(p.x, p.y - len * 0.12 * k, 0); }   // the flip, side on
      else {   // the tower and the arms, then slowly round them
        const k = ease((tau - SH_FLIP - 1.9) / 3), k2 = clamp01((tau - SH_CATCH) / 5), D = fit(H * (0.62 - 0.14 * k), 40), a = -0.5 + 0.35 * k + 0.55 * k2;
        cam.position.set(Math.sin(a) * D, H * (0.1 + 0.3 * k2), Math.cos(a) * D * sd); cam.fov = 40; cam.lookAt(p.x * 0.35, Math.min(p.y, H * 1.15) * (1 - 0.25 * k) + H * 0.12 * k, 0);
        const q = tau < SH_CATCH ? 0.12 : tau < SH_CATCH + 0.5 ? 0.35 : 0; cam.position.x += (Math.random() - 0.5) * q; cam.position.y += (Math.random() - 0.5) * q;
      }
    }
   }
    // ----- recovery: who comes back, and how -----
    // flying by hand moves the sun along with the rocket: back to where it really stood
    function lxSunBack(X) { X.sun.position.copy(X.sunDir).multiplyScalar(200); X.sun.target.position.set(0, 0, 0); X.sun.target.updateMatrixWorld(); }
    function recSetup(X, rig, RD, rec, sub) {
      lxSunBack(X);
      const T = X.T;
      X.ground.visible = rec === "rtls" || rec === "pad" || rec === "catch"; X.sea.visible = rec === "droneship" || rec === "chute";
      X.dsh.visible = rec === "droneship"; X.lz.visible = rec === "rtls" || rec === "pad"; X.lz.position.x = rec === "pad" ? 16 : 0; X.lz.children.forEach(c => c.visible = rec !== "pad" || c.position.x < 0);   // one stage comes home to one pad
      X.pad.g.visible = rec === "catch";
      X.skyU.uAlt.value = Math.max(0.08, X.alt0 || 0); X.stars.material.opacity = X.star0 || 0; X.smoke.visible = true; X.parts.forEach(p => p.on = false);   // back down at the same hour of day
      rig.root.visible = false;
      // the pieces coming home, taken out of the falling list and placed in the world
      const home = [];
      if (rec === "rtls") rig.boosters.forEach((b, i) => { X.scene.attach(b.g); b.g.visible = true; b.inner.rotation.set(0, 0, 0); home.push({ g: b.g, flame: b.flame, legs: b.legs, fins: b.fins, h: b.h, r: b.r, x: (i ? 1 : -1) * 16, z: 0 }); });
      else if (rec === "chute" && rig.boosters.length) rig.boosters.forEach((b, i) => { X.scene.attach(b.g); b.g.visible = true; home.push({ g: b.g, flame: b.flame, h: b.h, r: b.r, x: (i ? 1 : -1) * 16, z: i ? -12 : 4 }); });
      else { const s0 = rig.stages[0]; X.scene.attach(s0.g); s0.g.visible = true; home.push({ g: s0.g, flame: s0.flame, legs: rig.legs, fins: rig.fins, h: s0.y1, r: rig.R, x: 0, z: 0 }); }
      for (const p of X.drop) if (!home.some(h => h.g === p.o)) p.o.visible = false; else p.parked = true;
      for (const h of home) { h.g.rotation.set(0, 0, 0); if (h.legs) h.legs.forEach(l => l.rotation.z = 0); if (h.fins) h.fins.forEach(f => f.rotation.z = 0); }
      X.home = home; X.landed = false;
      sub.textContent = rec === "chute" ? L("낙하산으로 바다에 내려와요") : rec === "catch" ? L("1단이 발사 타워로 돌아와요") : rec === "rtls" ? L("양쪽 부스터가 발사장으로 돌아와요") : rec === "pad" ? L("1단이 땅 위 착륙장으로 돌아와요") : L("1단이 바다 위 배로 돌아와요");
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
      // at night the landing place is lit, or the stage would come home as a black shape
      if (X.night > 0.1) { const h0 = X.home[0]; X.floods.forEach((f, i) => { const d = h0.h * 1.4 + 14; f.intensity = X.night * 320; f.distance = d * 6; f.position.set(h0.x + (i ? 1 : -1) * d * 0.7, 0.5, d); f.target.position.set(h0.x, h0.g.position.y + h0.h * 0.5, h0.z); f.target.updateMatrixWorld(); }); }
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
