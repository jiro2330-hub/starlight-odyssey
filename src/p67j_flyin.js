    // =====================================================
    // 12j. INTO THE PICTURE — a short flight into a nebula or a galaxy. The photograph is flat: it is sliced by brightness into
    //      sheets of gas standing at different depths, with its own stars strewn between them. The depth inside is made up, and it says so.
    // =====================================================
    // k: "neb" sheets facing us · "disk" a galaxy seen nearly face-on, laid back onto its real plane (i, pa)
    //    · "glob" a ball of stars. More tilted galaxies would smear when laid flat, so they are flown through as sheets.
    const FLY_IN = { orion: { k: "neb", at: [0.02, 0.02] }, horsehead: { k: "neb", at: [0.1, 0.06] }, pleiades: { k: "neb", at: [0, 0], deep: 0.45 }, crab: { k: "neb", at: [0, 0] }, ring: { k: "neb", at: [0, 0], deep: 0.5 },
      pillars: { k: "neb", at: [0.12, 0.22] }, carina: { k: "neb", at: [0, 0.12] }, antennae: { k: "neb", at: [0, 0.05], deep: 0.5 }, andromeda: { k: "neb", at: [0, 0], deep: 0.4 }, sombrero: { k: "neb", at: [0.12, 0], deep: 0.6 },
      lmc: { k: "neb", at: [0, 0] }, m33: { k: "neb", at: [0, 0], deep: 0.36 }, whirlpool: { k: "disk", i: 22, pa: 10 }, omegacen: { k: "glob" } };
    const flyInHas = (d) => !!(d && FLY_IN[d.id] && Space3D.ok && Space3D.photoTex);
    const FLY_VS = "varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }";
    const FLY_FS = `precision highp float; varying vec2 vUv; varying vec3 vW; uniform sampler2D map; uniform float uLo, uHi, uT, uS, uA, uNear, uGal, uE;
      float h(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y); }
      float fb(vec2 p){ return n(p) * 0.55 + n(p * 2.1 + 5.0) * 0.3 + n(p * 4.3 + 9.0) * 0.15; }
      void main(){
        float dc = distance(vW, cameraPosition), cl = 1.0 - smoothstep(0.25, 1.5, dc);
        vec2 p = vUv * 7.0 + uS * 3.7, w = vec2(fb(p + uT * 0.05), fb(p + 11.0 - uT * 0.04)) - 0.5;
        vec2 uv = vUv + w * (0.006 + 0.02 * cl) * (1.0 - uGal * 0.8);
        vec3 c = pow(texture2D(map, uv).rgb, vec3(0.4545)); float l = dot(c, vec3(0.32, 0.5, 0.18));
        float band = smoothstep(uLo - 0.1 - 0.15 * cl, uLo + 0.07 + 0.15 * cl, l) * (1.0 - smoothstep(uHi - 0.05 - 0.2 * cl, uHi + 0.12 + 0.2 * cl, l) * step(uHi, 0.95));
        float cloud = mix(1.0, 0.35 + 1.25 * smoothstep(0.2, 0.75, fb(vUv * 26.0 + uS * 9.0 + w * 3.0)), cl * 0.85);
        vec2 e = min(vUv, 1.0 - vUv); float ed = smoothstep(0.0, 0.2, e.x) * smoothstep(0.0, 0.2, e.y);
        vec3 o = c * band * cloud * ed * uA * uE * smoothstep(uNear * 0.25, uNear, dc); gl_FragColor = vec4(o * (1.0 - 0.15 * smoothstep(0.6, 1.0, l)), 1.0);
      }`;
    const FLY_PV = "attribute vec3 aC; attribute float aS; varying vec3 vC; uniform float uH; void main(){ vec4 m = modelViewMatrix * vec4(position, 1.0); float d = max(0.02, -m.z); vC = aC * smoothstep(0.03, 0.2, d); gl_PointSize = clamp(aS * uH / d, 1.3, uH * 0.02); gl_Position = projectionMatrix * m; }";
    const FLY_PF = "precision mediump float; varying vec3 vC; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(vC * (exp(-r * r * 5.0) * 0.55 + exp(-r * r * 40.0)) * smoothstep(1.0, 0.7, r), 1.0); }";
    let flyBusy = false;
    // `there`: on arriving (no map behind it); from the map card the film is dropped if the map was closed meanwhile
    async function playFlyIn(d, there) {
      if (flyBusy) return; flyBusy = true;
      try { await flyFilm(d, there); } finally { flyBusy = false; }
    }
    async function flyFilm(d, there) {
      if (!flyInHas(d)) return;
      const F = FLY_IN[d.id]; 
      let tx = null; for (let i = 0; i < (there ? 16 : 40) && !(tx = Space3D.photoTex(d.id)); i++) await new Promise(r => setTimeout(r, 75));
      if (!tx) return;   // the picture did not arrive: no film rather than an empty one
      if (!there && !storyOff() && !$("map-screen").classList.contains("active")) return;
      save.voy.seen = save.voy.seen || {}; save.voy.seen["fly_" + d.id] = 1; persistSave();
      const q = save.launchFilm === "short" ? 0.7 : 1, D = 9.5 * q, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      await apRun({ dur: D, small: L("사진: ") + (PHOTO_CREDIT[d.id] || ""), title: d.name, story: L("평평한 사진 한 장을 여러 겹으로 나눠 만든 입체 장면이에요. 안쪽 깊이는 실제 관측값이 아니에요."), storyAt: 0.8,
        build(S) {
          const T = S.T, img = tx.image, A = img.height / img.width, g = new T.Group(); S.scene.add(g); S.scene.environment = null; S.u = [];
          const u0 = { value: 0 }; S.time = u0; S.exp = { value: 1 }; S.H = { value: 800 };
          const rnd = mulberry32(lxHash(d.id)), gs = () => rnd() + rnd() + rnd() - 1.5;
          const cv = document.createElement("canvas"), M = 200, Mr = Math.round(M * A); cv.width = M; cv.height = Mr; const cx = cv.getContext("2d", { willReadFrequently: true }); cx.drawImage(img, 0, 0, M, Mr);
          const px = cx.getImageData(0, 0, M, Mr).data;
          let mean = 0; for (let i = 0; i < px.length; i += 4) mean += (0.32 * px[i] + 0.5 * px[i + 1] + 0.18 * px[i + 2]) / 255; mean /= px.length / 4;
          const expo = Math.max(0.42, Math.min(1.1, 0.2 / mean));   // bright pictures are held back so that the sheets do not add up to white
          const sheet = (lo, hi, s, a, near) => { const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ uniforms: { map: { value: tx }, uLo: { value: lo }, uHi: { value: hi }, uT: u0, uE: S.exp, uS: { value: s }, uA: { value: a * expo }, uNear: { value: near }, uGal: { value: F.k === "disk" ? 1 : 0 } }, vertexShader: FLY_VS, fragmentShader: FLY_FS, transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, side: T.DoubleSide })); g.add(m); return m; };
          const pos = [], col = [], siz = [], star = (x, y, z, c, s) => { pos.push(x, y, z); col.push(...c); siz.push(s); };
          // a random place in the picture, more often where it is bright
          const pick = (pw) => { for (let k = 0; k < 60; k++) { const x = Math.floor(rnd() * M), y = Math.floor(rnd() * Mr), o = (y * M + x) * 4, r = px[o] / 255, gg = px[o + 1] / 255, b = px[o + 2] / 255, l = 0.32 * r + 0.5 * gg + 0.18 * b; if (rnd() < Math.pow(l, pw) * 1.6) { const m = Math.max(r, gg, b, 0.2); return [(x + rnd()) / M - 0.5, 0.5 - (y + rnd()) / Mr, [r / m, gg / m, b / m], l]; } } return null; };
          if (F.k === "neb") {
            // seen from the start point (z = 0, looking down -z) the sheets line up again into the photograph
            const Z0 = 3.2, HW = 1.55, B = [[0.0, 0.22, 2.3], [0.1, 0.34, 2.9], [0.22, 0.48, 3.6], [0.36, 0.64, 4.4], [0.5, 0.82, 5.3], [0.68, 1.2, 6.3], [0.0, 1.2, 8.0]];   // thin haze in front, the bright heart deep inside, the whole picture faintly behind
            B.forEach(([lo, hi, z], i) => { const m = sheet(lo, hi, i + 1, [0.5, 0.45, 0.45, 0.5, 0.62, 0.95, 0.3][i], 0.9), k = z / Z0; m.position.z = -z; m.scale.set(2 * HW * k, 2 * HW * A * k, 1); });
            for (let i = 0; i < 1500; i++) { const p = pick(1.6); if (!p) continue; const z = 1.0 + rnd() * 6.5, k = z / Z0, big = rnd() < 0.05; star(p[0] * 2 * HW * k, p[1] * 2 * HW * A * k, -z, p[2].map(v => (0.45 + 0.55 * v) * (big ? 1 : 0.5)), big ? 0.03 : 0.009 + rnd() * 0.008); }
          } else if (F.k === "disk") {
            // lay the picture back onto the galaxy's own plane: stretched along the short axis by 1 / cos(tilt)
            const inc = F.i * Math.PI / 180, pa = F.pa * Math.PI / 180, st = 1 / Math.cos(inc), R = 2.4; S.inc = inc;
            for (let i = 0; i < 4; i++) { const m = sheet([0.0, 0.16, 0.32, 0.5][i], 1.2, i + 1, [0.5, 0.36, 0.3, 0.3][i], 0.35), h = [0, 0.05, -0.05, 0.1][i]; m.matrixAutoUpdate = false;
              const a = Math.cos(pa), b = Math.sin(pa); // rows: along the long axis, along the short axis (stretched)
              const X = [a * 2 * R, -b * 2 * R * A], Y = [b * 2 * R * st, a * 2 * R * A * st]; m.matrix.set(X[0], X[1], 0, 0, 0, 0, 1, h, -Y[0], -Y[1], 0, 0, 0, 0, 0, 1); }
            for (let i = 0; i < 9000; i++) { const p = pick(1.8); if (!p) continue; const a = Math.cos(pa), b = Math.sin(pa), x0 = p[0] * 2 * R, y0 = p[1] * 2 * R * A, x = a * x0 - b * y0, z = -(b * x0 + a * y0) * st, c = Math.exp(-(x * x + z * z) * 3), big = rnd() < 0.02;
              star(x, gs() * (0.05 + 0.16 * c), z, p[2].map(v => (0.4 + 0.6 * v) * (big ? 1 : 0.5)), big ? 0.02 : 0.005 + rnd() * 0.005); }
          } else {
            for (let i = 0; i < 16000; i++) { const p = pick(1.2); if (!p) continue; const r = Math.min(3.2, 0.5 / Math.sqrt(Math.pow(Math.max(1e-3, rnd()), -2 / 3) - 1)), c = rnd() * 2 - 1, f = rnd() * 6.2832, s = Math.sqrt(1 - c * c), big = rnd() < 0.03; star(r * s * Math.cos(f), r * c, r * s * Math.sin(f), p[2].map(v => (0.45 + 0.55 * v) * (big ? 1 : 0.6)), big ? 0.03 : 0.008 + rnd() * 0.009); }
          }
          for (let i = 0; i < 700; i++) { const c = rnd() * 2 - 1, f = rnd() * 6.2832, s = Math.sqrt(1 - c * c), b = 0.15 + 0.4 * rnd() * rnd(); star(60 * s * Math.cos(f), 60 * c, 60 * s * Math.sin(f), [b, b, b * 1.1], 0.09); }
          const G = new T.BufferGeometry(); G.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); G.setAttribute("aC", new T.Float32BufferAttribute(col, 3)); G.setAttribute("aS", new T.Float32BufferAttribute(siz, 1));
          const pts = new T.Points(G, new T.ShaderMaterial({ uniforms: { uH: S.H }, vertexShader: FLY_PV, fragmentShader: FLY_PF, transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending })); pts.frustumCulled = false; g.add(pts);
          S.cam.near = 0.01; S.cam.far = 200; S.cam.fov = 50;
          S.draw = (R, sc, cam) => { S.H.value = 900; BlackHole.draw(R, sc, cam, 900); };
        },
        step(S, t) {
          S.time.value = t; const cam = S.cam, u = t / D, sm = (a, b) => { const k = Math.min(1, Math.max(0, (u - a) / (b - a))); return k * k * k * (k * (k * 6 - 15) + 10); };
          const inn = calm ? 0.12 * sm(0, 0.6) : sm(0.08, 0.68) - sm(0.72, 0.99), sw = calm ? 0 : Math.sin(u * 6.2832) * 0.5 * (1 - 0.4 * inn);
          S.exp.value = 1 - 0.42 * inn;   // the eye adapts: the bright heart fills the view
          const wide = Math.max(0, 0.75 - cam.aspect) * 1.2;   // a narrow phone starts a little further back so the whole picture shows
          if (F.k === "neb") {
            const z = 0.55 + wide - (4.0 * (F.deep || 1) + wide) * inn, tx0 = F.at[0] * 3, ty0 = F.at[1] * 3;
            cam.position.set(tx0 * inn + sw * 0.5 * inn, ty0 * inn + sw * 0.12, z); cam.up.set(sw * 0.12, 1, 0); cam.lookAt(tx0 * inn * 0.9, ty0 * inn * 0.9, z - 3);
          } else if (F.k === "disk") {
            const el = Math.PI / 2 - S.inc, e = el + (0.13 - el) * Math.min(1, inn * 1.05), r = (5.4 + wide * 3) * Math.pow(1.15 / 5.4, inn), az = 0.9 * inn + sw * 0.3;
            cam.position.set(Math.sin(az) * Math.cos(e) * r, Math.sin(e) * r, Math.cos(az) * Math.cos(e) * r); cam.up.set(0, 1, 0); cam.lookAt(-0.5 * inn, 0, 0);
          } else {
            const r = 4.2 + wide * 2 - (3.5 + wide * 2) * inn, az = (calm ? 0 : 1.4) * u; cam.position.set(Math.sin(az) * r, 0.35 * r * 0.4, Math.cos(az) * r); cam.up.set(0, 1, 0); cam.lookAt(-Math.sin(az) * inn, 0, -Math.cos(az) * inn);
          }
          cam.updateProjectionMatrix();
          if (!S.hi) { S.hi = 1; S.sub.textContent = F.k === "neb" && d.id !== "andromeda" && d.id !== "sombrero" && d.id !== "antennae" && d.id !== "lmc" && d.id !== "m33" ? L("구름 속으로 들어가요") : F.k === "glob" ? L("별 무리 속으로 들어가요") : L("은하 속으로 들어가요"); }
          if (!S.bye && u > 0.74) { S.bye = 1; S.sub.textContent = L("다시 밖으로 나와요"); }
        } });
    }
