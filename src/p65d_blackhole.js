    // =====================================================
    // 9d. BLACK HOLES — light is traced backwards through the bent space around the hole (Schwarzschild), so the far side of the
    //     disc folds up over the shadow, the side turning towards us is brighter and bluer, and the stars behind are pulled into arcs.
    //     Lengths are in units of the hole's own radius (event horizon = 1). A drawing from the equations, not a photograph.
    // =====================================================
    const BlackHole = (() => {
      const VS = "varying vec2 vP; void main(){ vP = position.xy; gl_Position = vec4(position.xy, 0.9999, 1.0); }";
      const FS = `precision highp float; varying vec2 vP;
        uniform vec3 uO, uR, uU, uF, uTint, uStarP, uStarC; uniform vec2 uZ, uC; uniform float uT, uDisc, uJet, uIn, uOut, uStarR, uFade, uSky;
        float h1(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
        float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1.0, 0.0)), f.x), mix(h1(i + vec2(0.0, 1.0)), h1(i + vec2(1.0, 1.0)), f.x), f.y); }
        float fb(vec2 p){ return ns(p) * 0.5 + ns(p * 2.03 + 7.1) * 0.27 + ns(p * 4.1 + 3.7) * 0.15 + ns(p * 8.3 + 1.3) * 0.08; }
        float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); vec2 a = i.xy + i.z * vec2(37.0, 17.0), b = a + vec2(37.0, 17.0);
          return mix(mix(mix(h1(a), h1(a + vec2(1.0, 0.0)), f.x), mix(h1(a + vec2(0.0, 1.0)), h1(a + vec2(1.0, 1.0)), f.x), f.y), mix(mix(h1(b), h1(b + vec2(1.0, 0.0)), f.x), mix(h1(b + vec2(0.0, 1.0)), h1(b + vec2(1.0, 1.0)), f.x), f.y), f.z); }
        vec3 sky(vec3 d){
          vec3 a = abs(d); vec2 q; float f; if (a.x > a.y && a.x > a.z) { q = d.yz / a.x; f = d.x > 0.0 ? 1.0 : 2.0; } else if (a.y > a.z) { q = d.xz / a.y; f = d.y > 0.0 ? 3.0 : 4.0; } else { q = d.xy / a.z; f = d.z > 0.0 ? 5.0 : 6.0; }
          vec3 c = vec3(0.0);
          for (int k = 0; k < 2; k++) { float s = k == 0 ? 26.0 : 60.0; vec2 g = q * s + f * 17.0, i = floor(g), u = fract(g) - 0.5; float h = h1(i); if (h > 0.86) { vec2 o = vec2(h1(i + 3.1), h1(i + 8.7)) * 0.7 - 0.35; float r = length(u - o), b = pow((h - 0.86) / 0.14, 3.0); float w = k == 0 ? 0.075 : 0.1; c += mix(vec3(1.0, 0.82, 0.62), vec3(0.7, 0.82, 1.0), h1(i + 5.5)) * smoothstep(w, 0.0, r) * (0.25 + 1.3 * b); } }
          float m = dot(d, normalize(vec3(0.25, 0.9, 0.36))); float band = exp(-m * m * 14.0);
          float n = n3(d * 3.4) * 0.55 + n3(d * 7.1 + 4.0) * 0.3 + n3(d * 15.0 + 9.0) * 0.15, n2 = n3(d * 11.0 + 2.0) * 0.6 + n3(d * 24.0) * 0.4;
          c += band * (vec3(0.17, 0.14, 0.15) + vec3(0.12, 0.08, 0.05) * n2) * smoothstep(0.25, 0.75, n) * 1.3;
          return c * uSky;
        }
        vec3 heat(float t){ return t < 1.0 ? mix(vec3(0.55, 0.07, 0.01), vec3(1.0, 0.45, 0.12), smoothstep(0.25, 1.0, t)) : mix(vec3(1.0, 0.45, 0.12), t < 2.2 ? vec3(1.0, 0.86, 0.68) : vec3(0.82, 0.9, 1.0), smoothstep(1.0, 2.6, t)); }
        vec4 disc(vec3 p, vec3 v){
          float r = length(p.xz); if (r < uIn || r > uOut) return vec4(0.0);
          float a = atan(p.z, p.x), w = 3.4 / pow(r, 1.5), P = 9.0, t0 = fract(uT / P), t1 = fract(uT / P + 0.5), x = log(r) * 9.0;
          float ka = a / 6.2831853 * 14.0;
          #define ST(tt, s) fb(vec2(x * 2.4 + s, abs(fract((ka - w * (tt - 0.5) * P * 2.2) / 14.0) - 0.5) * 22.0 + s))
          float n = mix(ST(t0, 1.0), ST(t1, 40.0), abs(t0 * 2.0 - 1.0));
          float ed = smoothstep(uIn, uIn * 1.16, r) * smoothstep(uOut, uOut * 0.45, r);
          vec3 vel = normalize(vec3(-p.z, 0.0, p.x)); float be = clamp(sqrt(0.5 / max(0.6, r - 1.0)), 0.0, 0.62), mu = dot(vel, -normalize(v));
          float g = sqrt(max(0.02, 1.0 - 1.5 / r)) / (1.0 - be * mu); g = clamp(g, 0.25, 2.0);
          float T = 2.1 * pow(uIn / r, 0.75) * g; float I = pow(uIn / r, 1.6) * g * g * g * (0.35 + 1.5 * n * n * 2.2) * ed * 2.6;
          return vec4(heat(T) * mix(vec3(1.0), uTint, 0.6) * I * uDisc, clamp(ed * (0.35 + n) * 1.15, 0.0, 0.93) * min(1.0, uDisc));
        }
        void main(){
          vec2 s = (vP - uC) * uZ; vec3 d = normalize(uF + s.x * uR + s.y * uU), p = uO, col = vec3(0.0); float al = 1.0, alive = 1.0;
          float R = max(uOut, 9.0) * 1.35, b2 = dot(cross(p, d), cross(p, d)), pd = -dot(p, d), glow = 0.0;
          vec3 v = d;
          float far = step(R * R, dot(p, p));
          if (far > 0.5) { if (b2 > R * R || pd < 0.0) { float b = sqrt(b2); if (pd > 0.0) v = normalize(d - normalize(p + d * pd) * 2.0 / b); alive = 0.0; } else p += d * (pd - sqrt(R * R - b2)); }
          float h2 = dot(cross(p, v), cross(p, v)), hit = 0.0;
          for (int i = 0; i < 96; i++) {
            if (alive < 0.5 || al < 0.03) break;
            float r = length(p); if (r < 1.02) { hit = 1.0; break; } if (r > R * 1.02 && dot(p, v) > 0.0) break;
            float dt = clamp(0.10 * (r - 0.55), 0.03, 1.2); if (uDisc > 0.0 && abs(p.y) < 0.6) dt = min(dt, max(0.05, abs(p.y) / max(0.12, abs(v.y)) * 0.9 + 0.05));
            vec3 q = p; v += -1.5 * h2 * p / pow(r, 5.0) * dt; p += v * dt;
            if (uDisc > 0.0 && q.y * p.y < 0.0) { float k = q.y / (q.y - p.y); vec4 c = disc(mix(q, p, k), v); col += al * c.rgb; al *= 1.0 - c.a; }
            if (uJet > 0.0) { float jr = length(p.xz), jy = abs(p.y); if (jy > 1.2) { float w = 0.22 + jy * 0.055; glow += exp(-jr * jr / (w * w)) * dt * exp(-jy * 0.085) * (0.6 + 0.6 * ns(vec2(jy * 1.1 - uT * 1.6, jr * 3.0))); } }
          }
          vec3 dv = normalize(v);
          if (hit < 0.5) {
            vec3 bg = sky(dv);
            if (uStarR > 0.0) { float c = dot(dv, uStarP), ang = acos(clamp(c, -1.0, 1.0)), e = ang / uStarR; vec3 sc = uStarC * (e < 1.0 ? (0.75 + 0.5 * sqrt(1.0 - e * e)) : 0.0) * (0.93 + 0.14 * fb(dv.xy * 60.0)); bg += (e < 1.0 ? sc * 1.6 : vec3(0.0)) * smoothstep(1.0, 0.94, e) + uStarC * (0.5 * exp(-max(e - 0.97, 0.0) * 2.6) + 0.05 * exp(-max(e - 1.0, 0.0) * 0.45)) * smoothstep(0.92, 1.0, e); }
            col += al * bg;
          }
          col += vec3(0.45, 0.62, 1.0) * glow * uJet * 0.16;
          col = 1.0 - exp(-col * 1.25); gl_FragColor = vec4(pow(col, vec3(0.86)) * uFade, 1.0);
        }`;
      // o: disc 0..1 · jet · inner, outer (in horizon radii) · tint · star {r, color} (angular size as seen from the camera)
      function make(o) {
        const T = window.THREE, V = (x, y, z) => new T.Vector3(x, y, z), C = (c) => { const k = new T.Color(c); return V(k.r, k.g, k.b); };
        const u = { uO: { value: V(0, 3, 26) }, uR: { value: V(1, 0, 0) }, uU: { value: V(0, 1, 0) }, uF: { value: V(0, 0, -1) }, uZ: { value: new T.Vector2(0.4, 0.4) }, uC: { value: new T.Vector2() }, uT: { value: 0 }, uTint: { value: C(o.tint || "#ffffff") },
          uDisc: { value: o.disc == null ? 1 : o.disc }, uJet: { value: o.jet || 0 }, uIn: { value: o.inner || 2.7 }, uOut: { value: o.outer || 12 }, uStarP: { value: V(0, 0, -1) }, uStarC: { value: C(o.star ? o.star.color : "#000000") }, uStarR: { value: o.star ? o.star.r : 0 }, uFade: { value: 1 }, uSky: { value: o.sky == null ? 1 : o.sky } };
        const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: FS, depthWrite: false, depthTest: false })); m.frustumCulled = false; m.renderOrder = -10;
        // look from `pos` (horizon radii, y = the disc's axis) at `at`; roll turns the picture; cy lifts the picture's centre (-1..1)
        m.userData.look = (pos, at, fov, aspect, t, roll, cy) => {
          const f = V(at[0] - pos[0], at[1] - pos[1], at[2] - pos[2]).normalize(), r = f.clone().cross(V(0, 1, 0)).normalize(), w = r.clone().cross(f);
          const c = Math.cos(roll || 0), s = Math.sin(roll || 0); u.uR.value.copy(r).multiplyScalar(c).addScaledVector(w, s); u.uU.value.copy(w).multiplyScalar(c).addScaledVector(r, -s);
          u.uO.value.set(pos[0], pos[1], pos[2]); u.uF.value.copy(f); const k = Math.tan(fov * Math.PI / 360); u.uZ.value.set(k * aspect, k); u.uC.value.set(0, cy || 0); u.uT.value = t;
        };
        m.userData.u = u; return m;
      }
      // draw into a smaller buffer and stretch it: the light tracing is the costly part, and the picture is soft anyway
      // and if the phone still cannot keep up, the buffer shrinks step by step (never the speed of anything)
      // `pace` is how often the caller means to draw (ms): the home draws every other frame on purpose, and that is not slowness
      const sets = new WeakMap();
      function draw(R, scene, cam, max, pace) {
        const T = window.THREE, sz = R.getDrawingBufferSize(new T.Vector2()), nw = performance.now();
        let B = sets.get(R); if (!B) sets.set(R, B = { last: 0, slow: 0, cut: 1, w: 0, h: 0 });
        const gap = nw - B.last; B.last = nw; if (gap > 600) { B.cut = 1; B.slow = 0; }   // a new view starts sharp
        else { B.slow = B.slow * 0.95 + gap * 0.05; if (B.slow > Math.max(43, (pace || 17) * 1.5) && B.cut > 0.6) { B.cut *= 0.8; B.slow = 0; } }
        const k = Math.min(1, max * B.cut / Math.max(sz.x, sz.y));
        if (k > 0.98) { R.render(scene, cam); return; }
        if (!B.rt) { const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: { t: { value: null } }, vertexShader: VS, fragmentShader: "uniform sampler2D t; varying vec2 vP; void main(){ gl_FragColor = vec4(texture2D(t, vP * 0.5 + 0.5).rgb, 1.0); }", depthTest: false, depthWrite: false })); m.frustumCulled = false; const s = new T.Scene(); s.add(m); Object.assign(B, { rt: new T.WebGLRenderTarget(4, 4), m, s }); }
        const w = Math.round(sz.x * k), h = Math.round(sz.y * k); if (B.w !== w || B.h !== h) { B.rt.setSize(w, h); B.w = w; B.h = h; }
        R.setRenderTarget(B.rt); R.render(scene, cam); R.setRenderTarget(null); B.m.material.uniforms.t.value = B.rt.texture; R.render(B.s, cam);
      }
      return { make, draw };
    })();
