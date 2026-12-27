    // =====================================================
    // 12h. APOLLO 11, LEVEL BY LEVEL — docking with the lander after leaving Earth, the coast to the Moon,
    //      the landing, the lift-off and rendezvous, and the splashdown. Sizes are in metres.
    // =====================================================
    const AP_LM_W = 9.4;   // the lander's width across its legs
    let AP_LATE = [];
    function apTex(name) { try { return Space3D.tex ? Space3D.tex(name) : null; } catch (e) { return null; } }
    function apPreload() { try { if (Space3D.preload) Space3D.preload(["earth", "moon"]); } catch (e) { /* the films fall back to plain colours */ } }
    // the command and service module: cone, cylinder, engine bell, thruster quads, the dish antenna; its nose points along +y
    function apCSM(T) {
      const g = new T.Group(), cm = new T.Group(), sm = new T.Group();
      const R = 1.95, silver = new T.MeshStandardMaterial({ color: 0xDADDE2, metalness: 0.85, roughness: 0.22 });
      const white = new T.MeshStandardMaterial({ color: 0xCFD2D6, metalness: 0.55, roughness: 0.4 });
      const dark = new T.MeshStandardMaterial({ color: 0x2A2C30, metalness: 0.4, roughness: 0.6 });
      const shield = new T.MeshStandardMaterial({ color: 0x8A6A44, metalness: 0.2, roughness: 0.85 });
      const cone = new T.Mesh(new T.CylinderGeometry(0.42, R, 3.2, 40, 1), silver); cone.position.y = 1.6; cm.add(cone);
      const heat = new T.Mesh(new T.SphereGeometry(R * 1.02, 32, 8, 0, Math.PI * 2, Math.PI * 0.86, Math.PI * 0.14), shield); heat.position.y = 0.0; cm.add(heat);
      const probe = new T.Mesh(new T.CylinderGeometry(0.05, 0.16, 0.9, 10), dark); probe.position.y = 3.6; cm.add(probe);
      const tip = new T.Mesh(new T.CylinderGeometry(0.32, 0.42, 0.25, 20), white); tip.position.y = 3.3; cm.add(tip);
      for (let i = 0; i < 2; i++) { const w = new T.Mesh(new T.PlaneGeometry(0.35, 0.3), new T.MeshBasicMaterial({ color: 0x10141c })); const a = 0.5 + i * 0.6; w.position.set(Math.sin(a) * 1.25, 1.5, Math.cos(a) * 1.25); w.lookAt(Math.sin(a) * 4, 1.0, Math.cos(a) * 4); cm.add(w); }
      cm.userData.heat = heat;
      const body = new T.Mesh(new T.CylinderGeometry(R, R, 4.0, 40, 1), silver); body.position.y = -2.0; sm.add(body);
      for (let i = 0; i < 6; i++) { const p = new T.Mesh(new T.BoxGeometry(0.02, 3.6, 0.9), white); const a = i * Math.PI / 3 + 0.26; p.position.set(Math.sin(a) * (R + 0.01), -2.0, Math.cos(a) * (R + 0.01)); p.rotation.y = a; sm.add(p); }
      const bell = new T.Mesh(new T.CylinderGeometry(0.45, 1.25, 3.9, 32, 1, true), new T.MeshStandardMaterial({ color: 0x3A3C40, metalness: 0.7, roughness: 0.35, side: T.DoubleSide })); bell.position.y = -5.75; sm.add(bell);
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4, q = new T.Group(); q.position.set(Math.sin(a) * (R + 0.2), -0.9, Math.cos(a) * (R + 0.2)); q.rotation.y = a;
        q.add(new T.Mesh(new T.BoxGeometry(0.45, 0.45, 0.35), white)); for (const [x, y] of [[0, 0.32], [0, -0.32], [0.32, 0], [-0.32, 0]]) { const n = new T.Mesh(new T.ConeGeometry(0.07, 0.22, 8), dark); n.position.set(x, y, 0.05); n.rotation.z = x ? (x > 0 ? -Math.PI / 2 : Math.PI / 2) : (y > 0 ? 0 : Math.PI); q.add(n); } sm.add(q); }
      const boom = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 1.6, 6), white); boom.position.set(0, -3.9, R + 0.7); boom.rotation.x = Math.PI / 2; sm.add(boom);
      const dish = new T.Group(); dish.position.set(0, -3.9, R + 1.55);
      for (const [x, y] of [[-0.45, 0.45], [0.45, 0.45], [-0.45, -0.45], [0.45, -0.45]]) { const d = new T.Mesh(new T.SphereGeometry(0.42, 16, 6, 0, Math.PI * 2, 0, Math.PI * 0.32), white); d.position.set(x, y, 0); d.rotation.x = -Math.PI / 2; dish.add(d); }
      sm.add(dish);
      g.add(cm); g.add(sm); return { g, cm, sm, len: 11, nose: 3.95 };
    }
    // the lander: the real model, standing on its feet at y = 0
    function apLM(T) {
      const g = lxPayload(T, "apollolm", AP_LM_W / 1.7), b = new T.Box3().setFromObject(g), sz = b.getSize(new T.Vector3());
      g.position.y = -b.min.y; const w = new T.Group(); w.add(g); w.userData.h = sz.y; w.userData.inner = g; return w;
    }
    // the same lander as two copies: one shows only the descent stage, the other only the ascent stage (the model's parts are tagged)
    function apLMSplit(T) {
      const lo = apLM(T), hi = apLM(T), h = lo.userData.h;
      const keep = (grp, st) => grp.traverse(m => { if (m.isMesh && m.userData.stage && m.userData.stage !== st) m.visible = false; });
      keep(lo, "d"); keep(hi, "a");
      // where the ascent stage's underside sits, in the wrapper's coordinates
      let cut = h * 0.45; const bb = new T.Box3(); hi.updateMatrixWorld(true);
      hi.traverse(m => { if (m.isMesh && m.visible && m.userData.stage === "a") bb.expandByObject(m); }); if (!bb.isEmpty()) cut = bb.min.y - hi.position.y;
      return { lo, hi, h, cut, sync() {} };
    }
    // a small reflection map for metal surfaces in the films (without one, metal renders black): dark sky, a grey ground, the Sun
    function apEnv(X) {
      if (X.apEnv) return X.apEnv;
      const T = X.T, pm = new T.PMREMGenerator(X.R), es = new T.Scene(); es.background = new T.Color(0x05070c);
      const add = (r, col, x, y, z) => { const m = new T.Mesh(new T.SphereGeometry(r, 16, 12), new T.MeshBasicMaterial({ color: col })); m.position.set(x, y, z); es.add(m); };
      add(60, 0x5a5854, 0, -80, 0); add(6, 0xfff4e0, -40, 12, -10); add(20, 0x2a3446, 30, 40, 30);
      const rt = pm.fromScene(es, 0.04); pm.dispose(); es.traverse(m => { if (m.geometry) m.geometry.dispose(); if (m.material) m.material.dispose(); });
      return (X.apEnv = rt.texture);
    }
    // ---- the glow on bright light (engine flames, the Sun) for the films ----
    // the picture itself is drawn straight to the screen, exactly as without the glow. The scene is then drawn once more, small,
    // its over-bright parts are blurred, and that is added on top. It turns itself off for good on a device that cannot keep up.
    function lxBloomInit(X) {
      const R = X.R, T = X.T;
      if (!R.capabilities.isWebGL2 || /[?&]nobloom/.test(location.search)) return null;
      if (!R.extensions.has("EXT_color_buffer_float") && !R.extensions.has("EXT_color_buffer_half_float")) return null;
      const mk = (depth) => new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: depth });
      const quad = new T.Mesh(new T.PlaneGeometry(2, 2)), qs = new T.Scene(), qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad.frustumCulled = false; qs.add(quad);
      const vs = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }", base = { vertexShader: vs, depthTest: false, depthWrite: false };
      const bright = new T.ShaderMaterial(Object.assign({ uniforms: { tD: { value: null } },
        fragmentShader: "uniform sampler2D tD; varying vec2 vUv; void main(){ vec3 c = clamp(texture2D(tD, vUv).rgb, 0.0, 4.0); float l = dot(c, vec3(0.3, 0.59, 0.11)); if (!(l >= 0.0 && l <= 4.0)) { c = vec3(0.0); l = 0.0; } gl_FragColor = vec4(c * smoothstep(0.95, 1.5, l), 1.0); }" }, base));
      const blur = new T.ShaderMaterial(Object.assign({ uniforms: { tD: { value: null }, uDir: { value: new T.Vector2() } },
        fragmentShader: "uniform sampler2D tD; uniform vec2 uDir; varying vec2 vUv; void main(){ vec3 c = texture2D(tD, vUv).rgb * 0.227; c += (texture2D(tD, vUv + uDir * 1.38).rgb + texture2D(tD, vUv - uDir * 1.38).rgb) * 0.316; c += (texture2D(tD, vUv + uDir * 3.23).rgb + texture2D(tD, vUv - uDir * 3.23).rgb) * 0.07; gl_FragColor = vec4(c, 1.0); }" }, base));
      const comp = new T.ShaderMaterial(Object.assign({ uniforms: { tD: { value: null } }, transparent: true, blending: T.AdditiveBlending,
        fragmentShader: "uniform sampler2D tD; varying vec2 vUv; void main(){ gl_FragColor = vec4(min(texture2D(tD, vUv).rgb * 0.55, vec3(0.6)), 1.0); }" }, base));
      return { src: mk(true), a: mk(false), b: mk(false), quad, qs, qc, bright, blur, comp, w: 0, h: 0, slow: 0, n: 0 };
    }
    function lxDraw(X, scene, cam, dt) {
      const R = X.R, T = X.T;
      R.setRenderTarget(null); R.render(scene, cam);
      if (X.bloom === undefined) { try { X.bloom = lxBloomInit(X); } catch (e) { X.bloom = null; } }
      const B = X.bloom; if (!B) return;
      const ac = R.autoClear, au = R.shadowMap.autoUpdate;
      try {
      const sz = R.getDrawingBufferSize(new T.Vector2()), w = Math.max(4, sz.x >> 2), h = Math.max(4, sz.y >> 2);
      if (B.w !== w || B.h !== h) { B.w = w; B.h = h; B.src.setSize(w, h); B.a.setSize(w, h); B.b.setSize(w, h); }
      const pass = (mat, target) => { B.quad.material = mat; R.setRenderTarget(target); R.render(B.qs, B.qc); };
      R.shadowMap.autoUpdate = false;
      R.setRenderTarget(B.src); R.render(scene, cam); R.shadowMap.autoUpdate = au;
      B.bright.uniforms.tD.value = B.src.texture; pass(B.bright, B.a);
      for (let i = 1; i <= 2; i++) {
        B.blur.uniforms.tD.value = B.a.texture; B.blur.uniforms.uDir.value.set(i * 1.3 / w, 0); pass(B.blur, B.b);
        B.blur.uniforms.tD.value = B.b.texture; B.blur.uniforms.uDir.value.set(0, i * 1.3 / h); pass(B.blur, B.a);
      }
      B.comp.uniforms.tD.value = B.a.texture; R.autoClear = false; pass(B.comp, null);
      } catch (e) { X.bloom = null; }   // no glow rather than a stopped film
      finally { R.autoClear = ac; R.shadowMap.autoUpdate = au; R.setRenderTarget(null); }
      if (dt && !window.__lxDt && B.n < 90) { B.n++; B.slow += dt; if (B.n === 90 && B.slow / 90 > 0.028) { [B.src, B.a, B.b].forEach(t => t.dispose()); X.bloom = null; } }
    }
    function apStars(T, n, r, op) {
      const gg = new T.BufferGeometry(), p = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, q = Math.sqrt(1 - u * u); p[i * 3] = Math.cos(a) * q * r; p[i * 3 + 1] = u * r; p[i * 3 + 2] = Math.sin(a) * q * r; }
      gg.setAttribute("position", new T.BufferAttribute(p, 3));
      const s = new T.Points(gg, new T.PointsMaterial({ color: 0xF2EAD6, size: 1.5, sizeAttenuation: false, transparent: true, opacity: op == null ? 0.9 : op })); s.frustumCulled = false; return s;
    }
    function apGlobe(T, kind, r, basic) {
      const map = apTex(kind), m = new T.Mesh(new T.SphereGeometry(r, 96, 48), basic ? new T.MeshBasicMaterial(map ? { map } : { color: 0x3A7CC8 }) : new T.MeshStandardMaterial(map ? { map, roughness: 0.95, metalness: 0 } : { color: kind === "earth" ? 0x2B6FB8 : 0x8E8C88, roughness: 0.95, emissive: kind === "earth" ? 0x081830 : 0x000000 }));
      if (!map) AP_LATE.push({ m, kind });   // its real map is still loading: put it on when it arrives
      if (kind === "earth") { const atm = new T.Mesh(new T.SphereGeometry(r * 1.02, 64, 32), new T.MeshBasicMaterial({ color: 0x7FC8F0, transparent: true, opacity: 0.16, side: T.BackSide })); m.add(atm); }
      return m;
    }
    // a soft round sprite for flames, dust and spray
    function apDotTex(T) {
      const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), gr = x.createRadialGradient(32, 32, 1, 32, 32, 31);
      gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.4, "rgba(255,255,255,0.5)"); gr.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
      const t = new T.CanvasTexture(c); return t;
    }
    // particles: dust on the Moon, sea spray, foil flakes
    function apParticles(T, n, color, size, tex, add) {
      const gg = new T.BufferGeometry(), p = new Float32Array(n * 3); gg.setAttribute("position", new T.BufferAttribute(p, 3));
      const pts = new T.Points(gg, new T.PointsMaterial({ color, size, map: tex, transparent: true, depthWrite: false, opacity: 0.6, blending: add ? T.AdditiveBlending : T.NormalBlending }));
      pts.frustumCulled = false;
      const P = Array.from({ length: n }, () => ({ on: false }));
      const api = { pts, P,
        emit(k, f) { let c = 0; for (const q of P) { if (q.on) continue; if (c++ >= k) break; Object.assign(q, { on: true, age: 0 }, f()); } },
        step(dt, grav) { for (let i = 0; i < n; i++) { const q = P[i]; if (q.on) { q.age += dt; if (q.age > q.life) q.on = false; else { q.vy -= (grav || 0) * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.floor != null && q.y < q.floor) { q.y = q.floor; q.vy = 0; } } }
          p[i * 3] = q.on ? q.x : 0; p[i * 3 + 1] = q.on ? q.y : -9999; p[i * 3 + 2] = q.on ? q.z : 0; } gg.attributes.position.needsUpdate = true; } };
      return api;
    }
    // a rocket flame: an additive cone pointing down from the nozzle
    function apFlame(T, r, len, col) {
      // a soft glow, brightest at the nozzle and fading to nothing along its length and at its edges (no hard cone)
      const mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
        uniforms: { uC: { value: new T.Color(col || 0xFFC27A) }, uO: { value: 0 } },
        vertexShader: "varying vec2 vUv; varying float vF; void main(){ vUv = uv; vec3 n = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position,1.0); vF = abs(dot(n, normalize(-mv.xyz))); gl_Position = projectionMatrix * mv; }",
        fragmentShader: "uniform vec3 uC; uniform float uO; varying vec2 vUv; varying float vF; void main(){ float a = pow(clamp(1.0 - vUv.y, 0.0, 1.0), 1.6) * pow(max(vF, 0.0), 1.5) * uO; gl_FragColor = vec4(uC * a, a); }" });
      const m = new T.Mesh(new T.ConeGeometry(r, len, 24, 1, true), mat);
      const o = { get opacity() { return mat.uniforms.uO.value; }, set opacity(v) { mat.uniforms.uO.value = v; } };
      m.rotation.x = Math.PI; m.position.y = -len / 2; const g = new T.Group(); g.add(m); g.userData.m = { material: o }; return g;
    }
    // the grey lunar ground: craters and grain drawn once on a canvas
    function apMoonGround(T) {
      const c = document.createElement("canvas"); c.width = c.height = 1024; const x = c.getContext("2d");
      x.fillStyle = "#8C8A86"; x.fillRect(0, 0, 1024, 1024);
      let s = 12345; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 9000; i++) { const v = 110 + rnd() * 50 | 0; x.fillStyle = `rgba(${v},${v - 2},${v - 5},0.35)`; x.fillRect(rnd() * 1024, rnd() * 1024, 2, 2); }
      for (let i = 0; i < 260; i++) { const cx = rnd() * 1024, cy = rnd() * 1024, r = 3 + Math.pow(rnd(), 3) * 70;
        const gr = x.createRadialGradient(cx - r * 0.2, cy - r * 0.2, r * 0.1, cx, cy, r); gr.addColorStop(0, "rgba(60,58,55,0.55)"); gr.addColorStop(0.75, "rgba(90,88,84,0.25)"); gr.addColorStop(0.92, "rgba(200,197,190,0.55)"); gr.addColorStop(1, "rgba(200,197,190,0)");
        x.fillStyle = gr; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); }
      const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(6, 6); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
      const geo = new T.PlaneGeometry(1600, 1600, 160, 160), pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) { const px = pos.getX(i), py = pos.getY(i), d = Math.hypot(px, py); const k = Math.min(1, Math.max(0, (d - 60) / 260)), w = k * k * (3 - 2 * k); pos.setZ(i, -Math.pow(Math.max(0, d - 450) / 350, 2) * 60 + (Math.sin(px * 0.013) * Math.cos(py * 0.011) * 3 + Math.sin(px * 0.05 + py * 0.03) * 0.8) * w); }
      geo.computeVertexNormals();
      const m = new T.Mesh(geo, new T.MeshStandardMaterial({ map: t, roughness: 1, metalness: 0, color: 0xB8B4AC })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true;
      const g = new T.Group(); g.add(m);
      const rockM = new T.MeshStandardMaterial({ color: 0x77746E, roughness: 1, flatShading: true });
      for (let i = 0; i < 70; i++) { const r = 0.15 + Math.pow(rnd(), 2) * 1.6, a = rnd() * Math.PI * 2, d = 14 + rnd() * 160;
        const b = new T.Mesh(new T.DodecahedronGeometry(r, 0), rockM); b.position.set(Math.cos(a) * d, r * 0.35, Math.sin(a) * d); b.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); b.scale.y = 0.6; b.castShadow = true; b.receiveShadow = true; g.add(b); }
      g.userData.tex = t; return g;
    }
    // the free-return path seen from above the Earth–Moon plane: out round the far side of the Moon and back
    function apPath(T, E, M) {
      const pts = [];
      for (let i = 0; i <= 200; i++) {
        const a = 0.5 + (i / 200) * (Math.PI * 2 - 1);      // a figure eight: out from the Earth, behind the Moon, crossing back
        const x = E.x + (M.x + 1.8 - E.x) * (1 - Math.cos(a)) / 2, z = Math.sin(a * 2) * 4;
        pts.push(new T.Vector3(x, 0, z));
      }
      return pts;
    }
    // ---- the film runner (shares the launch film's canvas and controls) ----
    let AP_BUSY = Promise.resolve();
    function apRun(o) { const run = AP_BUSY.then(() => apRun1(o)); AP_BUSY = run.catch(() => {}); return run; }
    function apRun1(o) {
      return new Promise((res) => {
        const ov = $("launch-ov");
        if (!ov || storyOff()) { res(); return; }
        if (!LX) LX = launchInit();
        if (!LX) { res(); return; }
        const X = LX, T = X.T, R = X.R;
        const scene = new T.Scene(), cam = new T.PerspectiveCamera(40, 1, 0.5, 200000);
        try { scene.environment = apEnv(X); } catch (e) { /* plain lighting */ }
        const S = { T, scene, cam, R, ov, tex: [], capTo(a, b) { const cp = ov.querySelector(".lx-cap"); cp.querySelector("small").textContent = a; cp.querySelector("b").textContent = b; }, sub: ov.querySelector(".lx-sub"), cnt: ov.querySelector(".lx-count") };
        AP_LATE = [];
        const shadowWas = R.shadowMap.enabled, shadowType = R.shadowMap.type; R.shadowMap.enabled = !!o.shadows; R.shadowMap.type = T.PCFShadowMap;
        try { o.build(S); } catch (e) { R.shadowMap.enabled = shadowWas; R.localClippingEnabled = false; scene.traverse(m => { if (m.geometry) m.geometry.dispose(); }); res("error"); return; }
        const cap = ov.querySelector(".lx-cap"); cap.querySelector("small").textContent = o.small || ""; cap.querySelector("b").textContent = o.title || "";
        const story = ov.querySelector(".lx-story"); if (story) { story.textContent = o.story || ""; story.classList.remove("show"); }
        S.sub.textContent = ""; S.cnt.textContent = ""; S.cnt.classList.remove("pop"); S.cnt.style.cssText = "";
        ov.classList.add("show"); ov.style.setProperty("--lx-fade", "1");
        let ft = 0, last = 0, done = false, raf = 0, hold = false;
        const onDown = (e) => { if (e.target.closest && e.target.closest(".lx-skip")) return; hold = true; ov.classList.add("ff"); };
        const onUp = () => { hold = false; ov.classList.remove("ff"); };
        const onHide = () => { if (document.hidden) onUp(); };
        const size = () => { const w = ov.clientWidth, h = ov.clientHeight; R.setSize(w, h, false); cam.aspect = w / Math.max(1, h); cam.updateProjectionMatrix(); };
        ov.addEventListener("pointerdown", onDown); window.addEventListener("pointerup", onUp); window.addEventListener("pointercancel", onUp);
        window.addEventListener("blur", onUp); document.addEventListener("visibilitychange", onHide); window.addEventListener("resize", size);
        size();
        const finish = (how) => {
          if (done) return; done = true; tapsOff(); cancelAnimationFrame(raf);
          ov.removeEventListener("pointerdown", onDown); window.removeEventListener("pointerup", onUp); window.removeEventListener("pointercancel", onUp);
          window.removeEventListener("blur", onUp); document.removeEventListener("visibilitychange", onHide); window.removeEventListener("resize", size);
          ov.classList.remove("show", "ff"); ov.style.setProperty("--lx-fade", "0"); if (story) story.classList.remove("show"); S.cnt.style.cssText = ""; S.cnt.textContent = ""; S.sub.textContent = "";
          // free what this film made (the planet maps belong to the 3D space view and stay)
          scene.traverse(m => { if (m.isLight && m.shadow && m.shadow.map) m.shadow.dispose(); if (m.geometry) m.geometry.dispose(); if (m.material) (Array.isArray(m.material) ? m.material : [m.material]).forEach(x => { if (x.map && S.tex.includes(x.map)) x.map.dispose(); x.dispose(); }); });
          S.tex.forEach(t => t.dispose());
          R.shadowMap.enabled = shadowWas; R.shadowMap.type = shadowType; R.localClippingEnabled = false;
          ov.querySelector(".lx-skip").onclick = null;
          res(how);
        };
        ov.querySelector(".lx-skip").onclick = () => { sfx.click(); finish("skipped"); };
        const tapsOff = twoTaps(ov, () => finish(), ".lx-skip");
        const frame = (now) => {
          if (done) return;
          const rdt = window.__lxDt || Math.min(0.06, Math.max(0.005, (now - (last || now)) / 1000)); last = now;
          if (window.__lxHold && ft >= window.__lxHold) { if (S.draw) S.draw(R, scene, cam); else lxDraw(X, scene, cam); raf = requestAnimationFrame(frame); return; }
          const dt = rdt * (hold ? 3 : 1); ft += dt; window.__lxFt = ft; window.__lxEnd = o.dur;
          ov.style.setProperty("--lx-fade", String(Math.max(S.dip || 0, clamp01(1 - ft / 0.5), clamp01((ft - (o.dur - 0.45)) / 0.45))));
          if (story && o.story) story.classList.toggle("show", ft > (o.storyAt || 1.2) && ft < o.dur - 0.5);
          if (AP_LATE.length) AP_LATE = AP_LATE.filter(g => { const t = apTex(g.kind); if (!t) return true; const mt = g.m.material; mt.map = t; mt.color.set(0xffffff); if (mt.emissive) mt.emissive.set(0x000000); mt.needsUpdate = true; return false; });
          try { o.step(S, ft, dt); } catch (e) { finish("error"); return; }
          if (S.draw) S.draw(R, scene, cam); else lxDraw(X, scene, cam, rdt);
          if (ft >= o.dur) { finish("done"); return; }
          raf = requestAnimationFrame(frame);
        };
        raf = requestAnimationFrame(frame);
      });
    }
    const apFit = (cam, half) => half / Math.tan(Math.atan(Math.tan(cam.fov * Math.PI / 360) * cam.aspect));
    const apDate = (d) => voyDate(d);
    // ---- 1. transposition and docking, on the way out ----
    function apDock(date) {
      return apRun({ dur: 11, small: `${apDate(date)} · ${L("달로 가는 길")}`, title: L("사령선과 착륙선의 도킹"),
        story: L("사령선 컬럼비아가 방향을 돌려 3단 위 어댑터 속의 착륙선 이글과 맞붙은 뒤 끌어냈다."), storyAt: 1.4,
        build(S) {
          const T = S.T, sc = S.scene;
          sc.add(apStars(T, 1600, 60000, 0.85));
          sc.add(new T.HemisphereLight(0x8FA8D8, 0x101014, 0.35));
          const sun = new T.DirectionalLight(0xFFF4E4, 2.6); sun.position.set(-60, 40, 50); sc.add(sun);
          // the Earth fills the bottom of the frame behind the stack (the camera stays on this side)
          const earth = apGlobe(T, "earth", 25484), ed = new T.Vector3(-Math.sin(1.05), 0, -Math.cos(1.05)).multiplyScalar(40000 * Math.cos(0.87)); ed.y = -40000 * Math.sin(0.87); earth.position.copy(ed); earth.rotation.set(0.3, 2.1, 0.2); sc.add(earth);
          const stage = new T.Group(); sc.add(stage);
          const wh = new T.MeshStandardMaterial({ color: 0xE6E4DE, metalness: 0.3, roughness: 0.55 }), bk = new T.MeshStandardMaterial({ color: 0x1E1F22, roughness: 0.7 });
          const s4 = new T.Mesh(new T.CylinderGeometry(3.3, 3.3, 18, 40), wh); s4.position.y = -9; stage.add(s4);
          const band = new T.Mesh(new T.CylinderGeometry(3.32, 3.32, 1.2, 40), bk); band.position.y = -0.8; stage.add(band);
          const j2 = new T.Mesh(new T.CylinderGeometry(0.6, 1.4, 2.4, 20, 1, true), new T.MeshStandardMaterial({ color: 0x45474c, metalness: 0.6, roughness: 0.4, side: T.DoubleSide })); j2.position.y = -19.2; stage.add(j2);
          // the spacecraft adapter: four panels hinged at the bottom, opening like petals
          const panels = [];
          for (let i = 0; i < 4; i++) { const pv = new T.Group(); pv.rotation.y = i * Math.PI / 2; stage.add(pv);
            const hinge = new T.Group(); hinge.position.set(0, 0, 3.3); pv.add(hinge);
            const geo = new T.CylinderGeometry(1.95, 3.3, 8.5, 16, 1, true, -Math.PI / 4 + 0.01, Math.PI / 2 - 0.02); geo.translate(0, 4.25, -3.3);
            const m = new T.Mesh(geo, new T.MeshStandardMaterial({ color: 0xE0DED8, metalness: 0.4, roughness: 0.5, side: T.DoubleSide })); hinge.add(m); panels.push(hinge); }
          const lm = apLM(T); lm.scale.setScalar(0.85); lm.position.y = -0.6; sc.add(lm);   // stowed upright, its docking hatch on top (shown once the panels open: the model's legs are out)
          const hatchY = -0.6 + lm.userData.h * 0.85;
          const c = apCSM(T); c.g.position.y = 8.5 + 4.0; sc.add(c.g);
          const flash = new T.PointLight(0xFFFFFF, 0, 40, 2); sc.add(flash);
          Object.assign(S, { stage, panels, lm, c, earth, flash, hatchY, docked: false });
        },
        step(S, t, dt) { const T = S.T;
          const { cam, panels, lm, c, hatchY } = S;
          const y0 = 12.5, sepY = y0 + 16, yDock = hatchY + c.nose;
          const k1 = ease((t - 1.6) / 2.4), k2 = ease((t - 3.6) / 2.4), k3 = ease((t - 6.0) / 2.4);
          // move away, turn round end over end, come back nose first; then pull the lander out of the adapter
          const pull = t > 9.0 ? ease((t - 9.0) / 2.0) * 10 : 0;
          c.g.position.y = (t < 6 ? y0 + (sepY - y0) * k1 : sepY + (yDock - sepY) * k3) + pull;
          c.g.rotation.x = Math.PI * k2;
          lm.position.y = -0.6 + pull; lm.visible = t > 2.6;
          // the four adapter panels swing open and drift away
          panels.forEach((p, i) => { const o = ease((t - 1.9) / 1.4); p.rotation.x = 1.15 * o; p.position.y = Math.max(0, t - 3.3) * 2.2; p.position.z = 3.3 + Math.max(0, t - 3.3) * 2.6; });
          if (!S.docked && t > 8.4) { S.docked = true; S.flash.intensity = 30; S.flash.position.set(0, hatchY, 2); haptic(40, 1); sfx.warp(); S.sub.textContent = L("도킹 완료 · 착륙선을 끌어내요"); }
          S.flash.intensity *= Math.pow(0.02, dt);
          // the camera: a slow drift round the stack, framing the gap between the two craft
          const top = c.g.position.y + 4, bot = Math.min(lm.position.y, hatchY - 7), mid = (top + bot) / 2, span = Math.max(26, top - bot + 8);
          const a = 0.75 + t * 0.055, d = Math.max(span * 1.6, apFit(cam, span * 0.45));
          cam.position.set(Math.sin(a) * d, mid + 6, Math.cos(a) * d); cam.lookAt(0, mid, 0);
          if (t < 1.6) S.sub.textContent = L("지구 궤도를 떠나 달로 향해요");
          else if (t < 3.6) S.sub.textContent = L("사령선 분리");
          else if (t < 6) S.sub.textContent = L("방향 전환");
          else if (t < 8.4) S.sub.textContent = L("천천히 다가가요");
        } });
    }
    // ---- 2. the coast between the Earth and the Moon (one short scene for each level in between) ----
    function apCoast(x) {
      const ret = !!x.ret, left = x.left;
      const title = ret ? (left ? L`지구까지 ${left}판 남음` : L("지구로 돌아왔어요")) : (left ? L`달까지 ${left}판 남음` : L("달 궤도에 들어섰어요"));
      return apRun({ dur: 3.8, small: `${apDate(x.date)} · ${ret ? L("달 → 지구") : L("지구 → 달")}`, title,
        story: ret ? L("돌아오는 길은 이틀 반쯤 걸렸다.") : L("달까지 약 38만 km, 사흘이 걸렸다."), storyAt: 0.6,
        build(S) {
          const T = S.T, sc = S.scene;
          sc.add(apStars(T, 1400, 4000, 0.8));
          sc.add(new T.AmbientLight(0xffffff, 0.25));
          const sun = new T.DirectionalLight(0xFFF4E4, 2.4); sun.position.set(-30, 20, 40); sc.add(sun);
          const E = new T.Vector3(-14, 0, 0), M = new T.Vector3(14, 0, 0);
          // on a tall screen the trip runs up the screen (the Earth near, the Moon far); on a wide one, left to right
          const G = new T.Group(); sc.add(G); const sc0 = sc;
          const earth = apGlobe(T, "earth", 2.4); earth.position.copy(E); earth.rotation.set(0.4, 1.2, 0); G.add(earth);
          const moon = apGlobe(T, "moon", 0.65); moon.position.copy(M); G.add(moon);
          const pts = apPath(T, E, M);
          // the outbound half runs from the Earth (k 0) to the Moon's far side; the way home is the other half
          const half = pts.slice(0, 101), back = pts.slice(100);
          const way = ret ? back : half;
          const dim = new T.Line(new T.BufferGeometry().setFromPoints(pts), new T.LineDashedMaterial({ color: 0x8FA3C8, dashSize: 0.5, gapSize: 0.35, transparent: true, opacity: 0.55 })); dim.computeLineDistances(); G.add(dim);
          const lit = new T.Line(new T.BufferGeometry().setFromPoints(way), new T.LineBasicMaterial({ color: 0xF6D58A })); G.add(lit);
          const craft = new T.Group(); const c = apCSM(T); c.g.scale.setScalar(0.05); craft.add(c.g);
          if (!ret) { const lm = apLM(T); lm.scale.setScalar(0.05); lm.rotation.x = Math.PI; lm.position.y = c.nose * 0.05 + lm.userData.h * 0.05; craft.add(lm); }
          const glow = new T.Sprite(new T.SpriteMaterial({ map: apDotTex(T), color: 0xFFE2A0, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); glow.scale.set(1.4, 1.4, 1); S.tex.push(glow.material.map); craft.add(glow);
          G.add(craft);
          void sc0; Object.assign(S, { way, lit, craft, earth, moon, G });
        },
        step(S, t) { const T = S.T;
          const { cam, way, lit, craft } = S;
          const k = x.k0 + (x.k1 - x.k0) * ease((t - 0.4) / 2.6), n = way.length - 1, f = k * n, i = Math.min(n - 1, Math.floor(f)), u = f - i;
          const p = way[i].clone().lerp(way[i + 1], u), q = way[Math.min(n, i + 1)].clone().sub(way[i]).normalize();
          craft.position.copy(p); craft.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), q);
          lit.geometry.setDrawRange(0, Math.max(2, Math.ceil(f) + 1));
          S.earth.rotation.y += 0.002; S.moon.rotation.y += 0.0006;
          const tall = cam.aspect < 1; S.G.rotation.y = tall ? Math.PI / 2 : 0;
          const hw = tall ? 7 : 19, hh = tall ? 25 : 8, d = Math.max(apFit(cam, hw), hh / Math.tan(cam.fov * Math.PI / 360));
          cam.position.set(Math.sin(t * 0.15) * 1.5, d * 0.86, d * 0.5); cam.lookAt(0, 0, tall ? 4 : 0.5);
        } });
    }
    // an astronaut in the Apollo suit, 1.85 m tall, feet at y = 0, facing +z; the joints are kept so the films can pose him
    function apAstro(T) {
      const suit = new T.MeshStandardMaterial({ color: 0xE9E7E0, roughness: 0.85 }), grey = new T.MeshStandardMaterial({ color: 0x8E9298, roughness: 0.8 }), boot = new T.MeshStandardMaterial({ color: 0x6E7278, roughness: 0.9 });
      const visor = new T.MeshStandardMaterial({ color: 0xE0A93C, metalness: 0.75, roughness: 0.18 }), red = new T.MeshStandardMaterial({ color: 0xB8322A, roughness: 0.7 });
      const g = new T.Group(), body = new T.Group(); body.position.y = 0.92; g.add(body);
      const add = (par, geo, mat, x, y, z) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; par.add(m); return m; };
      const torso = add(body, new T.CapsuleGeometry(0.23, 0.32, 6, 16), suit, 0, 0.32, 0); torso.scale.z = 0.82;
      add(body, new T.SphereGeometry(0.22, 16, 12), suit, 0, 0.04, 0).scale.set(1, 0.7, 0.85);
      add(body, new T.BoxGeometry(0.24, 0.18, 0.1), grey, 0, 0.42, 0.2);                       // the chest control unit
      add(body, new T.BoxGeometry(0.46, 0.62, 0.24), suit, 0, 0.42, -0.29); add(body, new T.BoxGeometry(0.42, 0.2, 0.22), suit, 0, 0.84, -0.27);   // the life-support backpack
      const head = new T.Group(); head.position.y = 0.76; body.add(head);
      add(head, new T.CylinderGeometry(0.15, 0.17, 0.08, 20), grey, 0, -0.06, 0); add(head, new T.SphereGeometry(0.19, 24, 18), suit, 0, 0.09, 0);
      add(head, new T.SphereGeometry(0.165, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), visor, 0, 0.09, 0.045).rotation.x = Math.PI / 2;
      const limb = (x, y, r, l1, l2, end) => { const a = new T.Group(); a.position.set(x, y, 0); body.add(a); add(a, new T.CapsuleGeometry(r, l1 - r, 4, 12), suit, 0, -l1 / 2, 0);
        const b = new T.Group(); b.position.y = -l1; a.add(b); add(b, new T.CapsuleGeometry(r * 0.9, l2 - r, 4, 12), suit, 0, -l2 / 2, 0); end(b, l2); return { a, b }; };
      const hand = (b, l) => { add(b, new T.CylinderGeometry(0.066, 0.066, 0.05, 14), red, 0, -l + 0.03, 0); add(b, new T.SphereGeometry(0.075, 12, 10), grey, 0, -l - 0.05, 0.01); };
      const foot = (b, l) => { add(b, new T.BoxGeometry(0.17, 0.12, 0.34), boot, 0, -l - 0.02, 0.06); };
      const aL = limb(0.31, 0.6, 0.085, 0.3, 0.27, hand), aR = limb(-0.31, 0.6, 0.085, 0.3, 0.27, hand), lL = limb(0.13, 0, 0.115, 0.42, 0.42, foot), lR = limb(-0.13, 0, 0.115, 0.42, 0.42, foot);
      aL.a.rotation.z = 0.12; aR.a.rotation.z = -0.12;
      // swing: + lifts a limb forward; bend: elbows fold forward, knees fold back
      const pose = (p) => { aL.a.rotation.x = -(p.aL || 0); aL.b.rotation.x = -(p.eL || 0.25); aR.a.rotation.x = -(p.aR || 0); aR.b.rotation.x = -(p.eR || 0.25);
        lL.a.rotation.x = -(p.lL || 0); lL.b.rotation.x = p.kL || 0; lR.a.rotation.x = -(p.lR || 0); lR.b.rotation.x = p.kR || 0; body.rotation.x = p.lean || 0; body.position.y = 0.92 - (p.drop || 0); };
      return { g, pose };
    }
    // the flag: nylon hung from a rod along its top, still creased from being folded, because there is no wind to fly it
    function apFlag(T, S) {
      const c = document.createElement("canvas"); c.width = 380; c.height = 200; const x = c.getContext("2d"), sh = 200 / 13;
      for (let i = 0; i < 13; i++) { x.fillStyle = i % 2 ? "#F4F1EA" : "#B22234"; x.fillRect(0, i * sh, 380, sh + 1); }
      x.fillStyle = "#3C3B6E"; x.fillRect(0, 0, 152, sh * 7); x.fillStyle = "#FFFFFF";
      for (let r = 0; r < 9; r++) for (let k = 0; k < (r % 2 ? 5 : 6); k++) { const sx = 12.7 + k * 25.3 + (r % 2 ? 12.7 : 0), sy = 10.8 + r * 10.8; x.beginPath(); for (let j = 0; j < 10; j++) { const a = -Math.PI / 2 + j * Math.PI / 5, q = j % 2 ? 1.9 : 4.7; x[j ? "lineTo" : "moveTo"](sx + Math.cos(a) * q, sy + Math.sin(a) * q); } x.fill(); }
      const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4; S.tex.push(tx);
      const g = new T.Group(), alu = new T.MeshStandardMaterial({ color: 0xC9CCD2, metalness: 0.5, roughness: 0.4 });
      const pole = new T.Mesh(new T.CylinderGeometry(0.018, 0.018, 2.4, 10), alu); pole.position.y = 1.0; pole.castShadow = true; g.add(pole);
      const rod = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 1.5, 8), alu); rod.rotation.z = Math.PI / 2; rod.position.set(0.75, 2.18, 0); g.add(rod);
      const geo = new T.PlaneGeometry(1.48, 0.88, 36, 14), ps = geo.attributes.position;
      for (let i = 0; i < ps.count; i++) { const u = ps.getX(i) / 1.48 + 0.5, v = 0.5 - ps.getY(i) / 0.88; ps.setZ(i, (Math.sin(u * 19) * 0.035 + Math.sin(u * 7 + 1) * 0.03) * (0.35 + v * 0.65) + Math.sin(v * 9) * 0.008); }
      geo.computeVertexNormals();
      const cloth = new T.Mesh(geo, new T.MeshStandardMaterial({ map: tx, roughness: 0.8, side: T.DoubleSide })); cloth.position.set(0.76, 1.74, 0); cloth.castShadow = true; g.add(cloth);
      return g;
    }
    const AP_FLAG = [-5.2, 0, 9.2];   // where the flag stands, in front of the ladder's side of the lander
    // ---- 3. the landing, the first step and the flag ----
    function apLanding() {
      return apRun({ dur: 28.5, shadows: true, small: L("1969년 7월 20일 20:17 UTC · 고요의 바다"), title: L("이글이 내려앉아요"), story: "",
        build(S) {
          const T = S.T, sc = S.scene;
          const g = apMoonGround(T); sc.add(g); S.tex.push(g.userData.tex);
          sc.add(new T.HemisphereLight(0x4A5468, 0x6A6660, 0.6));
          // the Sun about ten degrees above the eastern horizon: long shadows
          const sun = new T.DirectionalLight(0xFFF6EA, 3.2); sun.position.set(-160, 30, -40); sun.castShadow = true;
          sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 500 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04; sc.add(sun); sc.add(sun.target);
          // from the Moon that day the Earth was more than half lit (gibbous); drawn simply as fully lit
          const earth = apGlobe(T, "earth", 66, true); earth.position.set(300, 1740, -1900); earth.rotation.set(0.2, -0.6, 0.1); sc.add(earth); S.earthP = earth.position;
          const lm = apLM(T); lm.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); sc.add(lm);
          const fl = apFlame(T, 0.6, 2.2, 0xFFD9A0); fl.position.y = 0.9; lm.add(fl);
          const dt0 = apDotTex(T); S.tex.push(dt0);
          // a thin fast sheet of grains along the ground, not puffs (no air on the Moon)
          const dust = apParticles(T, 2600, 0xB9B4AA, 0.6, dt0, false); sc.add(dust.pts);
          const neil = apAstro(T), buzz = apAstro(T), flag = apFlag(T, S); neil.g.visible = buzz.g.visible = flag.visible = false; sc.add(neil.g); sc.add(buzz.g); sc.add(flag);
          Object.assign(S, { lm, fl, dust, sun, neil, buzz, flag, landed: false, quote: false, shot: 0 });
        },
        step(S, t, dt) { const T = S.T;
          const { cam, lm, fl, dust } = S;
          const TL = 8.2, k = clamp01(t / TL);
          // altitude falls fast at first, then a slow hover down: about 150 m to contact
          const h = t < TL ? 150 * Math.pow(1 - k, 2.2) : 0, drift = t < TL ? 40 * Math.pow(1 - k, 3) : 0;
          lm.position.set(drift, h, -drift * 0.4); lm.rotation.z = t < TL ? 0.18 * Math.pow(1 - k, 2) : 0;
          S.sun.target.position.copy(lm.position); S.sun.position.set(lm.position.x - 150, lm.position.y + 28, lm.position.z + 70);
          const burn = t < TL ? 0.75 + Math.sin(t * 40) * 0.08 : Math.max(0, 0.75 - (t - TL) * 3);
          fl.userData.m.material.opacity = burn * 0.9; fl.scale.y = 0.6 + burn * 0.6;
          if (h < 30 && t < TL + 0.3) { const near = 1 - h / 30; dust.emit(Math.ceil(60 * near), () => { const a = Math.random() * Math.PI * 2, s = 16 + Math.random() * 18 * near, r0 = 1 + Math.random() * 3; return { x: lm.position.x + Math.cos(a) * r0, y: 0.08 + Math.random() * 0.25, z: lm.position.z + Math.sin(a) * r0, vx: Math.cos(a) * s, vy: Math.random() * 0.35, vz: Math.sin(a) * s, life: 0.7 + Math.random() * 0.6, floor: 0.05 }; }); }
          dust.pts.material.opacity = 0.35; dust.step(dt, 1.62);
          if (!S.landed && t >= TL) { S.landed = true; haptic(60, 2); sfx.warp(); S.sub.textContent = L("접촉 · 엔진 정지"); }
          if (t < TL) S.sub.textContent = L`고도 ${Math.max(0, Math.round(h)).toLocaleString()} m`;
          if (!S.quote && t > TL + 1.2) { S.quote = true; S.sub.textContent = ""; S.cnt.textContent = L("“휴스턴, 여기는 고요의 기지. 이글이 착륙했다.”"); S.cnt.style.fontSize = "1.375rem"; S.cnt.style.top = "40%"; S.cnt.style.padding = "0 24px"; S.cnt.style.opacity = "1"; S.cnt.style.transition = "opacity 0.6s"; }
          // cameras: high and wide following it down → low beside the legs in the dust → a long, low shot with the Earth above
          const lp = lm.position;
          if (t < 4) { cam.fov = 40; cam.position.set(lp.x - 38, lp.y + 26, lp.z + 40); cam.lookAt(lp.x + 4, lp.y - 7, lp.z - 4); }
          else if (t < TL + 0.8) { cam.fov = 50; cam.position.set(lp.x - 40, 2.5, lp.z + 30); cam.lookAt(lp.x, lp.y * 0.5 + 2, lp.z); }
          else if (t < 13) {   // low, on the Earth's side of the lander, tilting up to the Earth
            const u = ease((t - TL - 0.8) / 3.6), eh = new T.Vector3(S.earthP.x, 0, S.earthP.z).normalize();
            cam.fov = 60; cam.position.set(-eh.x * (26 + u * 8) - 3, 1.3, -eh.z * (26 + u * 8));
            const toE = S.earthP.clone().sub(cam.position).normalize(), toL = new T.Vector3(0, 3.5, 0).sub(cam.position).normalize(); cam.lookAt(cam.position.clone().add(toL.lerp(toE, 0.1 + 0.3 * u).normalize()));
          } else if (t < 21) apFirstStep(S, t - 13, dt); else apPlantFlag(S, t - 21, dt);
          S.dip = Math.max(clamp01(1 - Math.abs(t - 13) / 0.45), clamp01(1 - Math.abs(t - 21) / 0.4));   // through black between the three moments
          cam.updateProjectionMatrix();
        } });
    }
    // the first step: down the ladder backwards, a drop to the footpad, then one boot onto the ground (8 s)
    function apFirstStep(S, t, dt) {
      const { cam, neil, dust } = S, g = neil.g, lx = -0.06;
      if (S.shot !== 1) { S.shot = 1; g.visible = true; S.cnt.textContent = ""; S.sub.textContent = L("착륙 6시간 39분 뒤"); S.capTo(L("1969년 7월 21일 02:56 UTC · 고요의 기지"), L("첫걸음")); dust.P.forEach(q => q.on = false); }
      const rung = (y) => 3.17 + (2.67 - y) * 0.47 + 0.2;    // how far out the ladder is at this height
      g.rotation.y = Math.PI;                                  // he faces the ladder
      if (t < 2.4) { const k = t / 2.4, y = 1.75 - 1.05 * k, w = Math.sin(t * 5.2); g.position.set(lx, y, rung(y) - 0.02); neil.pose({ aL: 1.9 + w * 0.3, aR: 1.9 - w * 0.3, eL: 0.5, eR: 0.5, lL: 0.35 + w * 0.3, kL: 0.6 + w * 0.4, lR: 0.35 - w * 0.3, kR: 0.6 - w * 0.4, lean: 0.12 }); }
      else if (t < 3.1) { const k = (t - 2.4) / 0.7; g.position.set(lx, 0.7 - 0.5 * k * k, rung(0.7) - 0.02 + 0.26 * k); neil.pose({ aL: 1.8 - k * 0.3, aR: 1.8 - k * 0.3, eL: 0.5, eR: 0.5, lL: 0.1, kL: 0.25, lR: 0.1, kR: 0.25, lean: 0.08 }); }
      else { const k = ease((t - 3.3) / 1.2), k2 = ease((t - 4.4) / 1.0);   // the left boot reaches back and down, then he stands on the Moon
        g.position.set(lx + 0.05 * k, 0.2 * (1 - k), rung(0.7) + 0.24 + 0.42 * k + 0.3 * k2); neil.pose({ aL: 1.5 - 1.1 * k2, aR: 1.5 - 0.7 * k2, eL: 0.5, eR: 0.5, lL: -0.45 * k * (1 - k2), kL: 0.2, lR: 0.35 * k * (1 - k2), kR: 0.35 * (1 - k2), lean: 0.08 }); }
      if (!S.stepped && t > 4.4) { S.stepped = true; haptic(40, 1); const z0 = g.position.z;
        dust.emit(70, () => { const a = Math.random() * Math.PI * 2, v = 0.3 + Math.random() * 0.9; return { x: lx + 0.13, y: 0.04, z: z0 + 0.1, vx: Math.cos(a) * v, vy: Math.random() * 0.5, vz: Math.sin(a) * v, life: 0.9, floor: 0.02 }; });
        S.cnt.textContent = L("“한 사람에게는 작은 한 걸음, 인류에게는 위대한 도약.”"); S.cnt.style.top = "17%"; S.cnt.style.fontSize = "1.25rem"; S.cnt.style.textShadow = "0 0 4px #000, 0 1px 12px #000"; }
      dust.pts.material.size = 0.09;
      const u = ease(t / 7.5); cam.fov = 40; cam.position.set(-6.4 + u * 0.8, 0.6 + u * 0.3, 10.4 - u * 0.4); cam.lookAt(-0.1, 1.5 - u * 0.35, 4.2 + u * 0.7);
    }
    // the flag: the two of them work the pole into the hard ground and step back, while the camera rises until they are very small (7.5 s)
    function apPlantFlag(S, t, dt) {
      const { cam, neil, buzz, flag } = S, [fx, , fz] = AP_FLAG;
      if (S.shot !== 2) { S.shot = 2; neil.g.visible = buzz.g.visible = flag.visible = true; S.cnt.textContent = ""; S.sub.textContent = L("버즈 올드린과 함께 깃발을 세웠어요"); S.capTo(L("1969년 7월 21일 · 고요의 기지"), L("달에 선 두 사람")); flag.position.set(fx, 0, fz); flag.rotation.y = 0.25; }
      const work = t < 2.6, push = work ? Math.abs(Math.sin(t * 3.6)) : 0, sink = clamp01(t / 2.6);
      flag.position.y = 0.38 * (1 - Math.floor(sink * 3 + 0.001) / 3 * 1) * (work ? 1 : 0); flag.rotation.z = work ? Math.sin(t * 3.6) * 0.03 : 0;
      const b = ease((t - 2.8) / 1.6), hop = b > 0 && b < 1 ? Math.abs(Math.sin(b * Math.PI * 2)) * 0.16 : 0, w = b > 0 && b < 1 ? Math.sin(b * Math.PI * 4) * 0.4 : 0;
      neil.g.position.set(fx - 0.5 - 0.9 * b, hop, fz + 0.12 + 0.35 * b); neil.g.rotation.y = Math.PI / 2 + 0.1;
      buzz.g.position.set(fx + 0.12 + 2.3 * b, hop, fz - 0.72 - 0.45 * Math.sin(Math.PI * b) + 0.2 * b); buzz.g.rotation.y = -0.1 - 0.9 * b;
      const p = { aL: 1.35 * (1 - b) + 0.15, aR: 1.35 * (1 - b) + 0.15, eL: 0.55, eR: 0.55, lL: 0.1 + w, kL: 0.2 + Math.max(0, -w), lR: -0.05 - w, kR: 0.15 + Math.max(0, w), lean: 0.1 * (1 - b) + push * 0.08, drop: push * 0.03 };
      neil.pose(p);
      // once it stands, Buzz salutes
      const sal = ease((t - 4.6) / 0.7), dn = ease((t - 2.3) / 0.6), arm = 1.35 * (1 - dn) + 0.15; buzz.pose(Object.assign({}, p, { aL: arm, aR: arm + (1.45 - arm) * sal, eR: 0.55 + 1.6 * sal, lean: p.lean * (1 - sal) }));
      const u = ease((t - 0.6) / 6.6); cam.fov = 42;
      cam.position.set(fx - 3 - 8.6 * u, 1.2 + 6.5 * u, fz + 6.8 + 17.4 * u); cam.lookAt(fx + 0.4 + 3.2 * u, 1.25 + 1.6 * u, fz - 5 * u);
    }
    // ---- 4. the lift-off from the Moon and the rendezvous in lunar orbit ----
    function apAscent() {
      return apRun({ dur: 13, shadows: true, small: L("1969년 7월 21일 17:54 UTC · 고요의 기지"), title: L("이글의 이륙"),
        story: L("21시간 36분 동안 달에 머문 뒤 이글의 상승단만 떠올랐다."), storyAt: 0.8,
        build(S) {
          const T = S.T, sc = S.scene;
          const g = apMoonGround(T); sc.add(g); S.tex.push(g.userData.tex);
          const hemi = new T.HemisphereLight(0x303848, 0x222018, 0.25); sc.add(hemi);
          const sun = new T.DirectionalLight(0xFFF6EA, 3.2); sun.position.set(-140, 50, 60); sun.castShadow = true;
          sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 30, bottom: -14, near: 1, far: 600 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04; sc.add(sun); sc.add(sun.target);
          const earth = apGlobe(T, "earth", 66, true); earth.position.set(300, 1740, -1900); sc.add(earth);
          const sp = apLMSplit(T); [sp.lo, sp.hi].forEach(o => o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } })); sc.add(sp.lo); sc.add(sp.hi);
          const fl = apFlame(T, 0.45, 2.4, 0xFFE6B0); fl.position.y = sp.cut + 0.2; sp.hi.add(fl);
          const dt0 = apDotTex(T); S.tex.push(dt0);
          const foil = apParticles(T, 160, 0xD8B060, 0.18, dt0, false); sc.add(foil.pts);
          const flag = apFlag(T, S); flag.position.set(...AP_FLAG); flag.rotation.y = 0.25; sc.add(flag); S.flag = flag;
          // lunar orbit: the Moon below, the command module waiting
          const orbit = new T.Group(); orbit.visible = false; sc.add(orbit);
          const moon = apGlobe(T, "moon", 17370); moon.position.y = -17370 - 900; orbit.add(moon);
          const c = apCSM(T); c.g.rotation.x = Math.PI; c.g.position.set(0, 30, 0); orbit.add(c.g);
          const asc = apLMSplit(T); asc.lo.visible = false; orbit.add(asc.hi); orbit.add(asc.lo);
          orbit.add(apStars(T, 1200, 60000, 0.9));
          Object.assign(S, { sp, fl, foil, orbit, c, asc, ground: g, sun, hemi, earth, lifted: false, docked: false });
        },
        step(S, t, dt) { const T = S.T;
          const { cam, sp, fl, foil } = S;
          const TI = 2.4, TO = 7.4;
          if (t < TO) {
            const lt = Math.max(0, t - TI), y = 3 * lt * lt + 2 * lt;
            sp.hi.position.set(lt * lt * 0.6, y, 0); sp.hi.rotation.z = -Math.min(0.15, lt * lt * 0.02); sp.sync();
            fl.userData.m.material.opacity = t > TI ? 0.16 + Math.sin(t * 50) * 0.03 : 0;
            if (t > TI && !S.lifted) { S.lifted = true; haptic(50, 2); sfx.warp(); S.sub.textContent = L("상승 엔진 점화"); }
            if (t > TI && t < TI + 0.8) foil.emit(6, () => { const a = Math.random() * Math.PI * 2, s = 4 + Math.random() * 9; return { x: Math.cos(a) * 1.2, y: sp.cut, z: Math.sin(a) * 1.2, vx: Math.cos(a) * s, vy: 2 + Math.random() * 7, vz: Math.sin(a) * s, life: 1.3, floor: 0.05 }; });
            foil.step(dt, 1.62);
            const fall = clamp01((t - TI - 0.25) / 1.5); S.flag.rotation.z = 1.5 * fall * fall;   // Buzz Aldrin reported glimpsing the flag blown over
            if (t < 4.4) { cam.fov = 42; cam.position.set(-20, 2.5, 30); cam.lookAt(0, 4 + sp.hi.position.y * 0.6, 0); }
            else { cam.fov = 38; cam.position.set(-30, 2, 40); cam.lookAt(sp.hi.position.x * 0.8, sp.hi.position.y * 0.85, 0); }
            if (t > TI + 1.2) S.sub.textContent = L("하강단은 발사대가 되어 달에 남아요");
          } else {
            if (S.orbit.visible === false) { S.orbit.visible = true; S.ground.visible = false; sp.lo.visible = sp.hi.visible = S.flag.visible = false; foil.pts.visible = false; S.earth.visible = false; S.sub.textContent = L("달 궤도 · 사령선과 다시 만나요"); }
            const { c, asc } = S, k = ease((t - TO) / 4.3);
            const dockY = 30 - c.nose - asc.h;     // the hatch on top of the ascent stage meets the probe
            asc.hi.position.set(0, dockY - 26 * (1 - k), -8 * (1 - k)); asc.sync();
            c.g.position.x = 0;
            if (!S.docked && k >= 1) { S.docked = true; haptic(40, 1); sfx.coin(); S.sub.textContent = L("도킹 완료 · 이제 지구로"); }
            const top = 30 + 7, bot = asc.hi.position.y, mid = (top + bot) / 2, dd = Math.max(38, (top - bot) * 1.9), a = -1.25 + (t - TO) * 0.05;
            cam.fov = 40; cam.position.set(Math.sin(a) * dd, mid + 4, Math.cos(a) * dd); cam.lookAt(0, mid, 0);
          }
          cam.updateProjectionMatrix();
        } });
    }
    // ---- 5. home: the fireball, three parachutes, the Pacific before dawn ----
    function apSplash() {
      const sunEl = lxSun([1969, 7, 24, 16, 50], 13.3, -169.15).el;
      return apRun({ dur: 12, small: L("1969년 7월 24일 16:50 UTC · 하와이 남서쪽 태평양"), title: L("컬럼비아의 귀환"),
        story: L("사령선만 대기권으로 들어와, 해 뜨기 전의 바다에 내려앉았다."), storyAt: 3.4,
        build(S) {
          const T = S.T, sc = S.scene, day = clamp01((sunEl + 8) / 16);
          const skyU = { uDay: { value: day } };
          const sky = new T.Mesh(new T.SphereGeometry(5000, 32, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: skyU,
            vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
            fragmentShader: "uniform float uDay; varying vec3 vP; void main(){ float y = clamp(vP.y,0.0,1.0); float e = smoothstep(-0.2,0.9,vP.x); vec3 top = mix(vec3(0.02,0.03,0.08), vec3(0.18,0.32,0.6), uDay); vec3 hor = mix(vec3(0.10,0.10,0.20), vec3(0.95,0.62,0.42), uDay*0.9 + 0.25*e); vec3 c = mix(hor, top, pow(y,0.45)); c += vec3(0.5,0.25,0.12)*e*(1.0-y)*0.35; gl_FragColor = vec4(c,1.0); }" }));
          sky.frustumCulled = false; sc.add(sky);
          const st = apStars(T, 900, 4800, 0.7 * (1 - day)); sc.add(st);
          sc.add(new T.HemisphereLight(0x6A7CA8, 0x101820, 0.55 + day * 0.4));
          const sun = new T.DirectionalLight(0xFFC89A, 0.6 + day * 1.6); sun.position.set(400, 60, 0); sc.add(sun);
          const seaU = { uT: { value: 0 }, uDay: { value: day } };
          const sea = new T.Mesh(new T.PlaneGeometry(12000, 12000), new T.ShaderMaterial({ uniforms: seaU,
            vertexShader: "varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
            fragmentShader: "uniform float uT, uDay; varying vec3 vW; void main(){ float w = sin(vW.x*0.09+uT*1.2)*0.5 + sin(vW.z*0.13-uT*0.8+vW.x*0.04)*0.5 + sin((vW.x+vW.z)*0.31+uT*2.0)*0.25; float d = length(vW.xz - cameraPosition.xz); float f = clamp(d/1600.0,0.0,1.0); vec3 deep = mix(vec3(0.02,0.05,0.10), vec3(0.05,0.16,0.28), uDay); vec3 hz = mix(vec3(0.10,0.10,0.18), vec3(0.60,0.45,0.40), uDay); vec3 c = mix(deep + w*0.02, hz, pow(f,0.7)); float glint = smoothstep(0.6,1.0,w)*0.08*(1.0-f); c += vec3(glint); gl_FragColor = vec4(c,1.0); }" }));
          sea.rotation.x = -Math.PI / 2; sc.add(sea);
          const c = apCSM(T); c.sm.visible = false; c.cm.rotation.x = 0; const cm = new T.Group(); cm.add(c.cm); sc.add(cm);   // the command module alone, heat shield down
          // three orange-and-white mains on long lines
          const chuteM = [new T.MeshStandardMaterial({ color: 0xF2EEE4, roughness: 0.8, side: T.DoubleSide }), new T.MeshStandardMaterial({ color: 0xE0702E, roughness: 0.8, side: T.DoubleSide })];
          const chutes = new T.Group(); cm.add(chutes);
          for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3, cg = new T.Group(); cg.position.set(Math.sin(a) * 9, 36, Math.cos(a) * 9); cg.rotation.set(Math.cos(a) * 0.25, 0, -Math.sin(a) * 0.25);
            for (let j = 0; j < 8; j++) { const m = new T.Mesh(new T.SphereGeometry(13, 6, 6, j * Math.PI / 4, Math.PI / 4, 0, Math.PI / 2.4), chuteM[j % 2]); cg.add(m); }
            const ln = new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(0, 0, 0), new T.Vector3(-Math.sin(a) * 9, -33, -Math.cos(a) * 9)]), new T.LineBasicMaterial({ color: 0xBDB6A6, transparent: true, opacity: 0.7 })); cg.add(ln);
            chutes.add(cg); }
          // the fireball of re-entry
          const dt0 = apDotTex(T); S.tex.push(dt0);
          const fire = new T.Sprite(new T.SpriteMaterial({ map: dt0, color: 0xFFA050, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); fire.scale.set(18, 18, 1); cm.add(fire);
          const trail = apParticles(T, 600, 0xFF9040, 4, dt0, true); sc.add(trail.pts);
          const spray = apParticles(T, 700, 0xE8F0F4, 0.9, dt0, false); sc.add(spray.pts);
          Object.assign(S, { cm, heat: c.cm.userData.heat, chutes, fire, trail, spray, seaU, splashed: false });
        },
        step(S, t, dt) { const T = S.T;
          const { cam, cm, chutes, fire, trail, spray } = S;
          S.seaU.uT.value = t;
          const TR = 3.2, TS = 9.0;
          if (t < TR) {   // re-entry: high above, plunging, wrapped in fire
            const k = t / TR; cm.position.set(-600 + 700 * k, 2600 - 1700 * k, -900); cm.rotation.set(0, 0, -0.9);
            fire.visible = true; fire.material.opacity = 0.9 - k * 0.3; fire.scale.setScalar(16 + Math.sin(t * 30) * 2);
            trail.emit(14, () => ({ x: cm.position.x + (Math.random() - 0.5) * 3, y: cm.position.y + (Math.random() - 0.5) * 3, z: cm.position.z, vx: -40 - Math.random() * 30, vy: 30 + Math.random() * 20, vz: 0, life: 0.9 }));
            chutes.visible = false;
            cam.fov = 34; cam.position.set(cm.position.x - 70, cm.position.y + 30, cm.position.z + 95); cam.lookAt(cm.position);
            S.sub.textContent = L("시속 약 4만 km로 대기권 진입");
          } else {
            fire.visible = false; chutes.visible = true; cm.rotation.set(0, t * 0.08, 0);
            const k = clamp01((t - TR) / (TS - TR)), y = t < TS ? 320 * Math.pow(1 - k, 1.15) : -0.4 + Math.sin(t * 1.4) * 0.15;
            cm.position.set(0, y, 0);
            const open = clamp01((t - TR) / 0.7); chutes.scale.set(0.3 + 0.7 * open, open, 0.3 + 0.7 * open);
            if (t > TS) { const c = clamp01((t - TS) / 1.4); chutes.position.set(10 * c, -30 * c, 6 * c); chutes.rotation.z = c * 1.2; }
            if (!S.splashed && t >= TS) { S.splashed = true; haptic(60, 2); sfx.warp(); S.sub.textContent = L("착수 · 세 사람 모두 무사해요");
              spray.emit(500, () => { const a = Math.random() * Math.PI * 2, s = 3 + Math.random() * 9; return { x: Math.cos(a) * 2, y: 0.3, z: Math.sin(a) * 2, vx: Math.cos(a) * s, vy: 6 + Math.random() * 10, vz: Math.sin(a) * s, life: 1.8, floor: 0 }; }); }
            else if (t < TS) S.sub.textContent = L("낙하산 세 개가 펼쳐졌어요");
            if (t < 6.2) { cam.fov = 44; cam.position.set(46, y - 34, 70); cam.lookAt(0, y + 16, 0); }
            else { const u = ease((t - 6.2) / 5); cam.fov = 38; cam.position.set(40 + u * 20, 6 + u * 2, 70 + u * 20); cam.lookAt(0, Math.max(4, y * 0.5), 0); }
          }
          trail.step(dt, 0); spray.step(dt, 9.8);
          cam.updateProjectionMatrix();
        } });
    }
    // one beat of the Apollo 11 journey
    async function playApollo(x) {
      if (save.launchFilm === "off" && x.stage !== "coast") return;
      apPreload();
      if (x.stage === "dock") await apDock(x.date || [1969, 7, 16]);
      else if (x.stage === "coast") await apCoast(x);
      else if (x.stage === "landing") await apLanding();
      else if (x.stage === "ascent") { if (await apAscent() !== "skipped") await apCoast({ ret: true, k0: 0, k1: 0.5, left: 1, date: [1969, 7, 22] }); }
      else if (x.stage === "splashfilm") await apSplash();   // the splashdown alone (tests)
      else if (x.stage === "splash") { if (await apCoast({ ret: true, k0: 0.5, k1: 1, left: 0, date: [1969, 7, 24] }) !== "skipped") await apSplash(); }
    }
