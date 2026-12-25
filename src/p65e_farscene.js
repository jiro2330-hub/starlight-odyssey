    // =====================================================
    // 4e. FAR SCENES — places drawn by a shader instead of a photograph: the mirror planet, the hourglass nebula, the Cartwheel galaxy.
    //     draw(): into a small square texture that the home screen shows as a picture facing us
    //     snap(): one still picture for the 2D screens (result window, atlas, story cards)
    //     To add a place: a function  vec4 body(vec2 u)  → colour (light added) and alpha (1 = solid) at the end of BODIES, a line in KIND, then run tools/farstills.py.
    // =====================================================
    const FarScene = (() => {
      // n: which body function, px: size of the live texture, r: radius of the shape in units of u (the picture spans -1.1 .. 1.1)
      const KIND = { ltt9779: { n: 0, px: 720 }, mycn18: { n: 1, px: 440 }, cartwheel: { n: 2, px: 640 },
        hd189733: { n: 3, px: 720 }, kelt9: { n: 4, px: 720 }, k218: { n: 5, px: 720 }, k2141: { n: 6, px: 720 }, pso318: { n: 7, px: 720 }, wasp12: { n: 8, px: 640 }, veil: { n: 9, px: 560 }, bubble: { n: 10, px: 560 }, rspup: { n: 11, px: 560 }, blackeye: { n: 12, px: 560 } };
      const COMMON = `uniform float T; uniform float flipA; uniform float waveA;
        float h1(vec3 p){ p = fract(p * 0.3183 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
        float n1(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h1(i), h1(i + vec3(1,0,0)), f.x), mix(h1(i + vec3(0,1,0)), h1(i + vec3(1,1,0)), f.x), f.y), mix(mix(h1(i + vec3(0,0,1)), h1(i + vec3(1,0,1)), f.x), mix(h1(i + vec3(0,1,1)), h1(i + vec3(1,1,1)), f.x), f.y), f.z); }
        float fb(vec3 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++) { s += a * n1(p); p = p * 2.03 + 7.1; a *= 0.5; } return s * 1.06; }
        mat2 r2(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
        vec3 env(vec3 d, vec3 l){ float b = fb(d * 2.5 + 3.0), s = max(dot(d, l), 0.0); return vec3(0.02, 0.03, 0.055) + vec3(0.35, 0.5, 0.85) * pow(b, 3.0) * exp(-pow(d.y * 2.6 + d.x * 0.5, 2.0)) * 2.2 + vec3(1.0, 0.93, 0.82) * (pow(s, 40.0) * 1.6 + pow(s, 700.0) * 14.0); }
        vec3 hit(vec2 u, vec3 k, out float a, out float rim){ vec3 rd = normalize(vec3(u * 0.42, -1.0)) / k, ro = vec3(0.0, 0.0, 3.15) / k; float A = dot(rd, rd), b = dot(ro, rd) / A, q = b * b - (dot(ro, ro) - 1.0) / A; rim = sqrt(max(dot(ro, ro) - A * b * b, 0.0)); a = smoothstep(1.004, 0.996, rim); return ro + rd * (-b - sqrt(max(q, 0.0))); }`;
      const BODIES = [
        `vec4 body(vec2 u){   // the mirror planet: bright metal clouds that give back the starlight
          vec3 rd = normalize(vec3(u * 0.42, -1.0)), l = normalize(vec3(-0.82, 0.38, 0.42)), ro = vec3(0.0, 0.0, 3.15); float b = dot(ro, rd), q = b * b - (dot(ro, ro) - 1.0), rim = length(cross(rd, ro));
          vec3 c = vec3(0.45, 0.65, 1.0) * exp(-max(rim - 1.0, 0.0) * 13.0) * 0.4 * smoothstep(-1.0, 0.8, dot(normalize(vec3(u, 0.2)), l)); float a = smoothstep(1.004, 0.996, rim);
          if (q > 0.0) { vec3 p = ro + rd * (-b - sqrt(q)), s = p; s.xz = r2(T * 0.06) * s.xz;
            float w = fb(vec3(s.x * 2.0, s.y * 7.0, s.z * 2.0) + fb(s * 3.0) * 1.6), v = fb(s * 7.0 + w * 2.0), e = 0.018, f0 = fb(s * 6.0); vec3 g = vec3(fb(s * 6.0 + vec3(e,0,0)), fb(s * 6.0 + vec3(0,e,0)), fb(s * 6.0 + vec3(0,0,e))) - f0, nn = normalize(p - g * 3.2);
            float dd = smoothstep(-0.12, 0.5, dot(nn, l)); vec3 base = mix(vec3(0.62, 0.72, 0.88), vec3(0.98, 0.95, 0.9), smoothstep(0.35, 0.7, w)); base = mix(base, vec3(0.86, 0.68, 0.5), smoothstep(0.56, 0.75, v) * 0.55);
            float f = pow(1.0 - max(dot(-rd, p), 0.0), 3.0); vec3 o = base * (dd * 0.72 + 0.012) + env(reflect(rd, nn), l) * (0.35 + 0.75 * f) * (0.25 + dd) + vec3(1.0, 0.95, 0.88) * pow(max(dot(reflect(rd, nn), l), 0.0), 26.0) * 1.5 + vec3(0.5, 0.7, 1.0) * f * smoothstep(-0.2, 0.6, dot(p, l)) * 0.55;
            c = mix(c, o, a); }
          return vec4(c, a); }`,
        `vec4 body(vec2 u){   // the hourglass: two cones of glowing gas with etched rings, a small bright eye in the neck
          vec3 rd = normalize(vec3(u * 0.42, -1.0)), ro = vec3(0.0, 0.0, 4.1), a = vec3(0.0); float t = 2.78 + h1(vec3(gl_FragCoord.xy, 1.0)) * 0.062, tr = 1.0; mat2 A = r2(0.32 + flipA * 3.14159), B = r2(0.62), C = r2(T * 0.12);
          for (int i = 0; i < 43; i++) { vec3 p = ro + rd * t; t += 0.062; p.xy = A * p.xy; p.yz = B * p.yz; float y = abs(p.y); if (y > 1.3) continue; p.xz = C * p.xz; float r = length(p.xz), q = 0.10 + 0.60 * pow(y, 0.72); if (r - q > 0.26) continue;
            float nz = fb(p * 3.4 + vec3(0.0, T * 0.02, 0.0)), z = r - q - (nz - 0.5) * 0.14, s = exp(-z * z * 340.0) * smoothstep(1.28, 0.75, y) * (0.55 + 0.75 * pow(0.5 + 0.5 * sin(y * 26.0 + nz * 5.0), 2.0)) * (0.35 + 1.5 * nz);
            float in1 = exp(-pow(r - q * 0.5, 2.0) * 50.0) * smoothstep(0.75, 0.1, y) * 0.35 * nz; a += tr * (mix(vec3(1.0, 0.36, 0.16), vec3(1.0, 0.74, 0.36), smoothstep(0.55, 0.05, y)) * s * 0.34 + vec3(0.2, 0.85, 0.75) * in1 * 0.25);
            vec3 ey = p * vec3(1.0, 1.7, 1.0); a += vec3(0.35, 0.75, 1.0) * exp(-dot(ey, ey) * 46.0) * 0.18; tr *= 1.0 - s * 0.055; }
          float st = dot(u, u); return vec4(a + vec3(1.0, 0.97, 0.9) * (0.0016 / (st + 0.0012)) * 0.9 * smoothstep(0.5, 0.0, st), 0.0); }`,
        `vec4 body(vec2 u){   // the Cartwheel: a ring of new stars, spokes, and the old yellow heart
          vec3 rd = normalize(vec3(u * 0.42, -1.0)), ro = vec3(0.0, 0.0, 3.6), a = vec3(0.0); mat2 ax = r2(-0.98), C = r2(T * 0.05); ro.yz = ax * ro.yz; rd.yz = ax * rd.yz;
          for (int i = 0; i < 7; i++) { float hh = (float(i) - 3.0) * 0.022, t = (hh - ro.y) / rd.y; if (t < 0.0) continue; vec3 p = ro + rd * t; p.xz = C * p.xz; float r = length(p.xz); if (r > 1.5) continue; float an = atan(p.z, p.x);
            float nz = fb(vec3(p.xz * 5.0, float(i) * 0.6)), kn = fb(vec3(p.xz * 13.0, float(i) + 9.0)), fz = exp(-abs(hh) * 22.0), rr = 1.02 + 0.05 * sin(an * 2.0 + 0.6) + (nz - 0.5) * 0.10, ring = exp(-pow((r - rr) / 0.075, 2.0));
            a += mix(vec3(0.42, 0.62, 1.0), vec3(1.0, 0.42, 0.62), smoothstep(0.56, 0.72, kn)) * ring * (0.25 + 7.8 * pow(kn, 2.4)) * fz * 0.34;
            a += vec3(1.0, 0.72, 0.42) * exp(-pow((r - 0.27 - (nz - 0.5) * 0.04) / 0.045, 2.0)) * (0.4 + nz) * fz * 0.34;
            a += vec3(0.55, 0.66, 0.95) * pow(0.5 + 0.5 * sin(an * 7.0 + r * 5.0 + nz * 4.0), 7.0) * smoothstep(0.28, 0.42, r) * smoothstep(1.0, 0.75, r) * (0.3 + kn) * fz * 0.17;
            a += vec3(1.0, 0.82, 0.58) * exp(-r * r * 38.0) * fz * 0.5 + vec3(0.5, 0.55, 0.75) * exp(-r * 2.6) * nz * fz * 0.09;
            if (waveA > 0.0) a += vec3(0.6, 0.85, 1.0) * exp(-pow((r - waveA * 1.25) / 0.07, 2.0)) * (1.2 - waveA) * fz * 0.6; }
          return vec4(a, 0.0); }`,
        `vec4 body(vec2 u){   // the planet of glass rain: deep blue, white glass clouds pulled out sideways by the wind
          float a, rim; vec3 p = hit(u, vec3(1.0), a, rim), l = normalize(vec3(-0.75, 0.35, 0.55)), s = p; s.xz = r2(T * 0.10) * s.xz;
          float w = fb(vec3(s.x * 1.6, s.y * 5.0, s.z * 1.6) + fb(s * 2.4) * 1.3), k = fb(vec3(s.x * 2.6 + w, s.y * 22.0 + w * 3.0, s.z * 2.6)), d = smoothstep(-0.15, 0.75, dot(p, l));
          vec3 c = mix(vec3(0.015, 0.07, 0.30), vec3(0.05, 0.28, 0.78), smoothstep(0.3, 0.7, w)); c = mix(c, vec3(0.75, 0.9, 1.0), smoothstep(0.52, 0.74, k) * smoothstep(0.35, 0.65, w) * 0.8);
          float gl = pow(max(n1(s * vec3(38.0, 70.0, 38.0)) - 0.72, 0.0) * 3.6, 3.0) * smoothstep(0.45, 0.6, k); c = c * (d * 1.25 + 0.01) + vec3(0.8, 0.95, 1.0) * gl * d * 1.6;
          float f = pow(1.0 - max(p.z, 0.0), 2.6); c += vec3(0.25, 0.55, 1.0) * f * d * 1.1;
          vec3 h = vec3(0.2, 0.5, 1.0) * exp(-max(rim - 1.0, 0.0) * 15.0) * 0.55 * smoothstep(-0.9, 0.8, dot(normalize(vec3(u, 0.2)), l)); return vec4(mix(h, c, a), a); }`,
        `vec4 body(vec2 u){   // the hottest planet: a day side as bright as a star, gas boiling away
          float a, rim; vec3 p = hit(u, vec3(1.0), a, rim), l = normalize(vec3(-0.7, 0.25, 0.65)), s = p; s.xz = r2(T * 0.05) * s.xz;
          float w = fb(s * 3.0 + fb(s * 5.0 + T * 0.03) * 1.8), g = fb(s * 11.0 + w * 2.0), d = smoothstep(-0.55, 0.75, dot(p, l) + (w - 0.5) * 0.35);
          vec3 c = mix(vec3(0.16, 0.015, 0.01), vec3(0.95, 0.20, 0.03), smoothstep(0.0, 0.4, d)); c = mix(c, vec3(1.25, 0.62, 0.16), smoothstep(0.3, 0.7, d)); c = mix(c, vec3(1.7, 1.15, 0.55), smoothstep(0.6, 1.0, d)); c *= 0.14 + 1.5 * pow(g, 1.5) + 0.65 * pow(w, 2.0);
          vec2 q = u; float r = length(q), an = atan(q.y, q.x), fl = fb(vec3(q * 3.2 - normalize(q) * T * 0.05, T * 0.03)); float side = smoothstep(-1.0, 0.6, dot(normalize(vec3(u, 0.1)), l));
          vec3 h = (vec3(1.0, 0.42, 0.12) * exp(-max(rim - 1.0, 0.0) * 9.0) + vec3(1.0, 0.3, 0.12) * exp(-max(rim - 1.0, 0.0) * 3.5) * smoothstep(0.42, 0.8, fl)) * (0.12 + 0.6 * side) * smoothstep(1.35, 1.0, rim); return vec4(mix(h, c, a), a); }`,
        `vec4 body(vec2 u){   // a warm sea under haze, lit by a small red star
          float a, rim; vec3 p = hit(u, vec3(1.0), a, rim), l = normalize(vec3(-0.7, 0.45, 0.55)), s = p; s.xz = r2(T * 0.05) * s.xz;
          float w = fb(vec3(s.x * 2.0, s.y * 3.6, s.z * 2.0) + fb(s * 3.5) * 1.9), k = fb(s * 6.0 + w * 2.6), d = smoothstep(-0.15, 0.7, dot(p, l));
          vec3 c = mix(vec3(0.01, 0.16, 0.24), vec3(0.03, 0.42, 0.46), fb(s * 2.0 + 4.0)); c += vec3(1.0, 0.72, 0.52) * pow(max(dot(reflect(vec3(0.0, 0.0, -1.0), p), l), 0.0), 24.0) * 0.9;
          c = mix(c, vec3(0.95, 0.86, 0.80), smoothstep(0.50, 0.72, w * 0.7 + k * 0.42) * 0.9); c *= d * 1.15 + 0.012; float f = pow(1.0 - max(p.z, 0.0), 2.4); c += vec3(0.35, 0.8, 0.85) * f * d * 0.75;
          vec3 h = vec3(0.3, 0.75, 0.8) * exp(-max(rim - 1.0, 0.0) * 14.0) * 0.5 * smoothstep(-0.9, 0.8, dot(normalize(vec3(u, 0.2)), l)); return vec4(mix(h, c, a), a); }`,
        `vec4 body(vec2 u){   // the lava planet: an ocean of melted rock on the day side, a frozen crust behind it
          float a, rim; vec3 p = hit(u, vec3(1.0), a, rim), l = normalize(vec3(-0.72, 0.22, 0.66)), s = p; float day = dot(p, l) + (fb(s * 3.0) - 0.5) * 0.35;
          float w = fb(s * 4.0 + fb(s * 6.0 + T * 0.03) * 1.2), v = 1.0 - abs(2.0 * fb(s * 5.5 + w * 1.3) - 1.0), v2 = 1.0 - abs(2.0 * fb(s * 12.0 + w) - 1.0), sea = smoothstep(0.15, 0.55, day), rock = fb(s * 9.0);
          vec3 cr = vec3(0.13, 0.10, 0.10) * (0.4 + rock) * (0.12 + smoothstep(-0.2, 0.8, day)); cr += vec3(1.2, 0.28, 0.04) * (pow(v, 14.0) * 1.3 + pow(v2, 16.0) * 0.5) * smoothstep(-0.45, 0.25, day);
          vec3 lv = mix(vec3(0.75, 0.10, 0.01), vec3(1.25, 0.52, 0.08), smoothstep(0.35, 0.7, w)); lv = mix(lv, vec3(1.35, 0.95, 0.42), pow(v, 7.0)); lv = mix(lv, vec3(0.16, 0.07, 0.05), smoothstep(0.55, 0.70, rock) * 0.75);
          vec3 c = mix(cr, lv, sea), h = vec3(1.0, 0.35, 0.10) * exp(-max(rim - 1.0, 0.0) * 14.0) * 0.45 * smoothstep(-0.5, 0.8, dot(normalize(vec3(u, 0.2)), l)); c += vec3(1.0, 0.4, 0.12) * pow(1.0 - max(p.z, 0.0), 3.0) * smoothstep(-0.1, 0.7, day) * 0.5; return vec4(mix(h, c, a), a); }`,
        `vec4 body(vec2 u){   // a planet without a sun: only its own heat glows between the clouds
          float a, rim; vec3 p = hit(u, vec3(1.0), a, rim), s = p; s.xy = r2(0.35) * s.xy; s.xz = r2(T * 0.09) * s.xz;
          float w = fb(vec3(s.x * 1.8, s.y * 6.0, s.z * 1.8) + fb(s * 3.0) * 1.7), k = fb(vec3(s.x * 5.0, s.y * 13.0, s.z * 5.0) + w * 2.0), g = smoothstep(0.62, 0.36, w * 0.62 + k * 0.42);
          vec3 c = mix(vec3(0.045, 0.018, 0.03), vec3(0.85, 0.16, 0.05), g * g); c = mix(c, vec3(1.15, 0.52, 0.16), smoothstep(0.72, 1.0, g)); c *= 0.30 + 0.85 * pow(max(p.z, 0.0), 0.7);
          c += vec3(0.30, 0.42, 0.85) * pow(1.0 - max(p.z, 0.0), 3.5) * 0.35; vec3 h = vec3(0.55, 0.12, 0.10) * exp(-max(rim - 1.0, 0.0) * 12.0) * 0.32; return vec4(mix(h, c, a), a); }`,
        `vec4 body(vec2 u){   // the planet that is being eaten: egg shaped, its gas streaming to the star at the edge of the picture
          vec2 q = (u - vec2(-0.30, -0.06)) * 1.75; float a, rim; vec3 k = vec3(1.22, 0.92, 0.92), p = hit(q, k, a, rim), l = normalize(vec3(0.88, 0.42, 0.25)), n = normalize(p / k);
          float w = fb(p * vec3(1.6, 4.0, 1.6) + fb(p * 3.0) * 1.6 + vec3(T * 0.02, 0.0, 0.0)), d = smoothstep(-0.25, 0.9, dot(n, l)); vec3 c = mix(vec3(0.035, 0.02, 0.035), vec3(0.40, 0.09, 0.05), w); c = mix(c, vec3(1.2, 0.48, 0.14), d * d * (0.45 + w)); c += vec3(1.0, 0.4, 0.15) * pow(1.0 - max(n.z, 0.0), 3.0) * d * 0.7;
          vec2 sc = (u - vec2(0.58, 0.50)) * 1.80; float r = length(sc), gr = fb(vec3(sc * 9.0, T * 0.05)); vec3 st = mix(vec3(1.0, 0.72, 0.30), vec3(1.4, 1.25, 0.95), smoothstep(0.62, 0.2, r)) * (0.8 + 0.4 * gr) * smoothstep(0.625, 0.60, r) + vec3(1.0, 0.55, 0.2) * exp(-max(r - 0.6, 0.0) * 9.0) * smoothstep(0.93, 0.6, r) * 0.6;
          float x = clamp((u.x - 0.12) / 0.62, 0.0, 1.0), yc = -0.06 + 0.40 * x * x - 0.14 * sin(x * 3.14), th = mix(0.15, 0.05, x), sn = fb(vec3(u.x * 5.0 - T * 0.25, (u.y - yc) * 9.0, T * 0.05)); vec3 sm = vec3(1.0, 0.50, 0.20) * exp(-pow((u.y - yc) / th, 2.0)) * smoothstep(0.05, 0.25, u.x) * smoothstep(0.80, 0.62, u.x) * (0.25 + 1.3 * sn * sn) * 0.95;
          vec3 h = vec3(1.0, 0.35, 0.14) * exp(-max(rim - 1.0, 0.0) * 6.0) * 0.28; return vec4(mix(h, c, a) + sm + st * (1.0 - a), a); }`,
        `vec4 body(vec2 u){   // the Veil: thin sheets of gas seen edge on, like threads of silk
          vec2 q = r2(0.5) * u; vec3 a = vec3(0.0);
          for (int i = 0; i < 4; i++) { float z = float(i), x = q.x + 0.22 * sin(q.y * 1.7 + z * 1.3) + (fb(vec3(q * 1.6, z * 3.1 + T * 0.012)) - 0.5) * 0.70 + (z - 1.5) * 0.10 + 0.30 * q.y * q.y - 0.10; float e = fb(vec3(q * vec2(5.0, 2.2) + z * 5.0, T * 0.02)), rg = 1.0 - abs(2.0 * fb(vec3(x * 4.2 + e * 0.6, q.y * 1.15, z * 7.0)) - 1.0), rf = 1.0 - abs(2.0 * fb(vec3(x * 9.0 + e, q.y * 2.4, z * 9.0 + 3.0)) - 1.0);
            float m = exp(-pow(x / (0.13 + 0.07 * z), 2.0)) * smoothstep(1.10, 0.45, abs(q.y)) * smoothstep(1.08, 0.75, length(u)), f = pow(rg, 11.0) * 1.0 + pow(rf, 13.0) * 0.65; vec3 cl = mix(vec3(0.12, 0.72, 0.85), vec3(1.0, 0.26, 0.18), smoothstep(0.42, 0.60, fb(vec3(q * 2.4, z * 4.0 + 8.0)))); cl = mix(cl, vec3(1.0, 0.85, 0.7), pow(rg, 26.0) * 0.6); a += cl * f * m * (0.4 + e) * 1.05 + cl * m * e * e * 0.10; }
          return vec4(a, 0.0); }`,
        `vec4 body(vec2 u){   // the Bubble: a star's wind has blown a ball of gas, brighter where it meets the thick cloud
          vec2 q = u / 0.80; float r = length(q), z = sqrt(max(1.0 - r * r, 0.0)); vec3 p = vec3(q, z), b = vec3(q, -z); float w = fb(p * 2.6 + T * 0.01), w2 = fb(b * 3.4 + 5.0), v = 1.0 - abs(2.0 * fb(p * 4.0 + w * 1.4) - 1.0), in1 = smoothstep(1.0, 0.985, r);
          float shell = min(0.16 / max(z, 0.085), 1.9) * in1; vec3 a = vec3(0.16, 0.50, 0.95) * shell * (0.30 + 0.75 * w) + vec3(0.45, 0.72, 1.0) * pow(v, 3.0) * w * 0.16 * in1 + vec3(0.14, 0.32, 0.62) * w2 * w2 * 0.55 * in1;
          float up = smoothstep(-0.5, 0.95, dot(q, normalize(vec2(-0.45, 0.9)))); a += vec3(0.75, 0.88, 1.0) * exp(-pow((r - 0.985) / 0.028, 2.0)) * (0.25 + 1.1 * up);
          float n = fb(vec3(u * 2.6, 2.0)), n2 = fb(vec3(u * 6.0 + n, 7.0)), cl = smoothstep(0.38, 0.80, n * 0.75 + n2 * 0.40 - 0.10 * dot(u, vec2(0.5, -0.8))) * smoothstep(1.10, 0.70, length(u)) * (0.45 + n2); a += mix(vec3(0.72, 0.30, 0.12), vec3(0.95, 0.66, 0.34), n2) * cl * (0.55 - 0.42 * in1) * (0.7 + up);
          float k = length(q - vec2(-0.30, 0.38)), kn = fb(vec3(q * 7.0, 3.0)); a += vec3(1.0, 0.62, 0.34) * smoothstep(0.30, 0.05, k) * pow(kn, 2.0) * 1.3; vec2 sd = q - vec2(-0.16, 0.30); float st = dot(sd, sd); a += vec3(0.85, 0.94, 1.0) * (0.0011 / (st + 0.0006)) * smoothstep(0.4, 0.0, st) + vec3(0.6, 0.8, 1.0) * (exp(-abs(sd.x) * 90.0) * exp(-abs(sd.y) * 9.0) + exp(-abs(sd.y) * 90.0) * exp(-abs(sd.x) * 9.0)) * 0.7;
          return vec4(a, 0.0); }`,
        `vec4 body(vec2 u){   // RS Puppis: a star that swells and shrinks, its light running outward over the dust
          float r = length(u), an = atan(u.y, u.x), n = fb(vec3(u * 3.2, 1.0)), n2 = fb(vec3(u * 8.0 + n * 2.0, 4.0)), n3 = 1.0 - abs(2.0 * fb(vec3(u * 5.0 + n, 9.0)) - 1.0), dust = smoothstep(0.28, 0.72, n * 0.7 + n2 * 0.4) * smoothstep(1.08, 0.45, r), wv = pow(0.5 + 0.5 * sin(r * 19.0 + (n - 0.5) * 5.0 - T * 0.9), 3.0);
          vec3 a = mix(vec3(0.95, 0.70, 0.42), vec3(0.45, 0.58, 0.85), smoothstep(0.15, 0.8, r)) * dust * (0.10 + 0.85 * wv) * (0.5 + n2) * exp(-r * 1.15) * 1.35 + vec3(0.8, 0.86, 1.0) * pow(n3, 10.0) * dust * (0.25 + wv) * exp(-r * 1.3) * 0.6;
          float pu = 0.85 + 0.15 * sin(T * 0.9), st = r * r; a += vec3(1.0, 0.90, 0.68) * (0.0045 / (st + 0.0022)) * pu * smoothstep(0.6, 0.0, st) * 1.1 + vec3(1.0, 0.86, 0.62) * (exp(-abs(u.x) * 80.0) * exp(-abs(u.y) * 4.6) + exp(-abs(u.y) * 80.0) * exp(-abs(u.x) * 4.6)) * 0.75 * pu; return vec4(a, 0.0); }`,
        `vec4 body(vec2 u){   // the Black Eye galaxy: a smooth old disc with a dark band of dust in front of its bright heart
          vec3 rd = normalize(vec3(u * 0.42, -1.0)), ro = vec3(0.0, 0.0, 3.4), a = vec3(0.0); mat2 tl = r2(0.35); ro.xy = tl * ro.xy; rd.xy = tl * rd.xy; mat2 ax = r2(-0.62); ro.yz = ax * ro.yz; rd.yz = ax * rd.yz; mat2 C = r2(-T * 0.03), Ci = r2(T * 0.05); float t = 1.0, tr = 1.0;
          for (int i = 0; i < 9; i++) { float hh = (4.0 - float(i)) * 0.03; t = (hh - ro.y) / rd.y; if (t < 0.0) continue; vec3 p = ro + rd * t; float r = length(p.xz); if (r > 1.35) continue; vec2 o = C * p.xz, k = Ci * p.xz; float an = atan(o.y, o.x), nz = fb(vec3(o * 4.0, hh * 4.0)), sp = 0.5 + 0.5 * sin(an * 2.0 + log(r + 0.05) * 7.0 + nz * 3.0), fz = exp(-abs(hh) * 14.0);
            a += tr * fz * (vec3(1.0, 0.76, 0.48) * exp(-r * 3.4) * (i < 3 ? 0.10 : 0.85) + mix(vec3(0.62, 0.60, 0.70), vec3(0.55, 0.68, 1.0), sp) * exp(-r * 2.0) * smoothstep(1.3, 0.7, r) * (0.25 + 0.55 * sp * nz) * 0.42 + vec3(1.0, 0.94, 0.82) * exp(-r * r * 90.0) * (i < 3 ? 0.1 : 0.9));
            float ak = atan(k.y, k.x), dn = fb(vec3(k * 7.0, 3.0 + hh * 5.0)), bd = exp(-pow((r - 0.36 - (dn - 0.5) * 0.22) / 0.13, 2.0)), fr = smoothstep(-0.25, 0.20, p.z + p.x * 0.35); tr *= 1.0 - clamp(bd * smoothstep(0.22, 0.48, dn) * (i < 3 ? 0.62 : 0.05) * fr, 0.0, 0.95); a += vec3(1.0, 0.35, 0.40) * bd * pow(fb(vec3(k * 15.0, 9.0)), 5.0) * fz * 0.9 * tr; }
          return vec4(a, 0.0); }`];
      const TAIL = ` vec4 far(vec2 u){ vec4 c = body(u); c.rgb = pow(1.0 - exp(-c.rgb * 1.35), vec3(0.93)); float e = smoothstep(1.1, 0.98, max(abs(u.x), abs(u.y))); return c * e; }`;
      const FRAG = (n) => "uniform vec2 R;\n" + COMMON + BODIES[n] + TAIL + "\nvoid main(){ gl_FragColor = far((gl_FragCoord.xy / R * 2.0 - 1.0) * 1.1); }";
      const VERT = "attribute vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }";
      const snaps = {}; let failed = false;
      function snap(id) {
        const k = KIND[id]; if (!k || failed) return null; if (snaps[id]) return snaps[id];
        const S = 560, c = document.createElement("canvas"); c.width = c.height = S; const gl = c.getContext("webgl", { alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false }); if (!gl) { failed = true; return null; }
        try {
          const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
          const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, "precision highp float;\n" + FRAG(k.n).replace("return c * e;", "c.a = max(c.a, min(1.0, max(c.r, max(c.g, c.b)))); return c * e;"))); gl.bindAttribLocation(p, 0, "a"); gl.linkProgram(p); gl.useProgram(p);
          gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
          gl.uniform2f(gl.getUniformLocation(p, "R"), S, S); gl.uniform1f(gl.getUniformLocation(p, "T"), 4); gl.viewport(0, 0, S, S); gl.drawArrays(gl.TRIANGLES, 0, 3);
          const o = document.createElement("canvas"); o.width = o.height = S; o.getContext("2d").drawImage(c, 0, 0);
          const lose = gl.getExtension("WEBGL_lose_context"); if (lose) lose.loseContext();
          return (snaps[id] = o);
        } catch (e) { console.warn(e); failed = true; return null; }
      }
      // the still picture as a world of radius r around the origin of a 2D canvas. The files are made by tools/farstills.py from snap(): the 2D screens never have to build a shader
      function paint(ctx, id, r) { const s = KIND[id] && photoCut((r * ctx.getTransform().a > 90 ? "fs_" : "fm_") + id); if (!s) return false; const q = r * 1.1 / 0.8; ctx.imageSmoothingQuality = "high"; ctx.drawImage(s, -q, -q, q * 2, q * 2); return true; }
      // for the home: a scene whose picture is redrawn into its own texture before each frame
      function scene(T3, id, bg) {
        const k = KIND[id], rt = new T3.WebGLRenderTarget(k.px, k.px, { depthBuffer: false }), u = { R: { value: new T3.Vector2(k.px, k.px) }, T: { value: 0 }, flipA: { value: 0 }, waveA: { value: 0 } };
        const s0 = new T3.Scene(), quad = new T3.Mesh(new T3.PlaneGeometry(2, 2), new T3.ShaderMaterial({ uniforms: u, vertexShader: "void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }", fragmentShader: FRAG(k.n), depthTest: false, depthWrite: false })); quad.frustumCulled = false; s0.add(quad);
        const sc = new T3.Scene(); sc.add(bg);
        const pic = new T3.Mesh(new T3.PlaneGeometry(2.2, 2.2), new T3.ShaderMaterial({ uniforms: { map: { value: rt.texture } }, transparent: true, depthTest: false, depthWrite: false, blending: T3.CustomBlending, blendSrc: T3.OneFactor, blendDst: T3.OneMinusSrcAlphaFactor, blendEquation: T3.AddEquation,
          vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: "uniform sampler2D map; varying vec2 v; void main(){ gl_FragColor = texture2D(map, v); }" })); pic.renderOrder = 5; sc.add(pic);
        let n = 0; const cam0 = new T3.Camera();
        return { scene: sc, W: 1.9, H: 1.9, spin: [], bg, far: pic, live(R, cam, now) { pic.quaternion.copy(cam.quaternion); if (n++ % 2) return; u.T.value = now / 1000 % 3000; const old = R.getRenderTarget(); R.setRenderTarget(rt); R.render(s0, cam0); R.setRenderTarget(old); }, free() { rt.dispose(); quad.geometry.dispose(); quad.material.dispose(); } };
      }
      return { has: (id) => !!KIND[id], list: Object.keys(KIND), snap, paint, scene };
    })();

