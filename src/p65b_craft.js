    // ---- detailed hand-built spacecraft (for craft without a published 3D file) ----
    // Every craft is modelled in metres from published dimensions, then scaled so that its longest side is 2 units.
    // Geometry is written straight into one buffer per material; soft contact shading is baked into the vertex colours.
    const CraftHD = (() => {
      const PI = Math.PI, TAU2 = PI * 2, { sin, cos, sqrt, abs, min, max, floor, ceil, hypot } = Math;
      const seeded = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);

      // ---------- shared textures (8, seeded, made once; three uploads them again after a dispose()) ----------
      let KIT = null;
      function kit() {
        if (KIT) return KIT;
        const T = window.THREE;
        const tex = (n, m, paint, srgb) => {
          const cv = document.createElement("canvas"); cv.width = n; cv.height = m; paint(cv.getContext("2d"), n, m);
          const t = new T.CanvasTexture(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = T.SRGBColorSpace; return t;
        };
        const pixels = (n, f) => (g) => { const im = g.createImageData(n, n), d = im.data; for (let i = 0, o = 0; i < n * n; i++, o += 4) { f(i, d, o); d[o + 3] = 255; } g.putImageData(im, 0, 0); };
        const normalOf = (h, n, k) => pixels(n, (i, d, o) => {
          const x = i % n, y = (i / n) | 0, a = (h[y * n + (x + 1) % n] - h[y * n + (x + n - 1) % n]) * k, b = (h[((y + 1) % n) * n + x] - h[((y + n - 1) % n) * n + x]) * k, l = 127 / sqrt(a * a + b * b + 1);
          d[o] = 128 - a * l; d[o + 1] = 128 + b * l; d[o + 2] = 128 + l;
        });
        // crinkled foil: a sum of folded planes (triangle waves), so the sheet is continuous and made of flat facets with sharp creases
        const N = 256, S = new Float32Array(N * N), tri1 = (x) => { x -= floor(x); return x < 0.5 ? x * 4 - 1 : 3 - x * 4; };
        { const r = seeded(77), W = []; for (let i = 0; i < 13; i++) { const f = i < 8 ? 2 + r() * 4 : 7 + r() * 8, a = i * 2.39996 + r() * 0.5; W.push([Math.round(f * cos(a)) || 1, Math.round(f * sin(a)) || 1, r(), (i < 8 ? 1 : 0.55) / f, r() < 0.5 ? -1 : 1, 0.25 + r() * 0.5]); }
          for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i++) { const u = x / N, v = y / N; let h = 0, q = 0; for (const w of W) { q = tri1(w[0] * u + w[1] * v + w[2] + q * 0.22); h += (q * w[4] > w[5] ? w[5] * w[4] : q) * w[3]; } S[i] = h; } }
        const mliN = tex(N, N, normalOf(S, N, 14));
        const mliC = tex(N, N, pixels(N, (i, d, o) => { const x = i % N, y = i - x, e = (S[y + (x + 1) % N] + S[y + (x + N - 1) % N] + S[(i + N) % (N * N)] + S[(i - N + N * N) % (N * N)] - 4 * S[i]), v = 222 + S[i] * 26 + max(-34, min(26, e * -420)); d[o] = d[o + 1] = d[o + 2] = max(90, min(255, v)); }), true);
        // solar cells: 8 x 8 cells with cut corners, fine fingers, two bus bars and interconnect tabs
        const cells = (rough) => (g, n) => {
          const r = seeded(4021), s = n / 8; g.fillStyle = rough ? "rgb(0,150,0)" : "#858a92"; g.fillRect(0, 0, n, n);
          for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) {
            const x = i * s + 2, y = j * s + 2, w = s - 4, c = 6, a = r(), b = r();
            g.fillStyle = rough ? `rgb(0,${70 + a * 50 | 0},0)` : `rgb(${11 + b * 8 | 0},${19 + a * 10 | 0},${42 + a * 20 | 0})`;
            g.beginPath(); g.moveTo(x + c, y); g.lineTo(x + w - c, y); g.lineTo(x + w, y + c); g.lineTo(x + w, y + w - c); g.lineTo(x + w - c, y + w); g.lineTo(x + c, y + w); g.lineTo(x, y + w - c); g.lineTo(x, y + c); g.closePath(); g.fill();
            g.fillStyle = rough ? "rgba(0,130,0,.4)" : "rgba(150,165,190,.15)"; for (let k = 5; k < w - 2; k += 5) g.fillRect(x + 1, y + k, w - 2, 1);
            g.fillStyle = rough ? "rgb(0,120,0)" : "rgba(196,204,218,.75)"; g.fillRect(x + w * 0.3, y, 1.6, w); g.fillRect(x + w * 0.7, y, 1.6, w);
            g.fillStyle = rough ? "rgb(0,100,0)" : "#c9ced6"; g.fillRect(x + w * 0.3 - 2, y - 3, 5, 4); g.fillRect(x + w * 0.7 - 2, y - 3, 5, 4);
          }
        };
        const solC = tex(512, 512, cells(false), true), solR = tex(512, 512, cells(true));
        // painted panels: plates of slightly different white, seams, rows of rivets, faint streaks
        const plates = (() => { const L = []; let y = 0; const r = seeded(99); for (const h of [150, 106, 160, 96]) { let x = 0; for (const w of [[170, 200, 142], [256, 110, 146], [128, 230, 154], [210, 160, 142]][L.length % 4]) { L.push([x, y, w, h, r()]); x += w; } y += h; } return L; })();
        const panC = tex(512, 512, (g, n) => {
          const r = seeded(31); g.fillStyle = "#eee"; g.fillRect(0, 0, n, n);
          for (const [x, y, w, h, a] of plates) { const v = 232 + a * 20 | 0; g.fillStyle = `rgb(${v},${v},${v - 3})`; g.fillRect(x, y, w, h); g.strokeStyle = "rgba(40,42,48,.55)"; g.lineWidth = 2; g.strokeRect(x, y, w, h);
            g.fillStyle = "rgba(70,72,80,.5)"; for (let k = 12; k < w - 6; k += 20) { g.fillRect(x + k, y + 8, 3, 3); g.fillRect(x + k, y + h - 11, 3, 3); } for (let k = 12; k < h - 6; k += 20) { g.fillRect(x + 8, y + k, 3, 3); g.fillRect(x + w - 11, y + k, 3, 3); } }
          for (let i = 0; i < 260; i++) { const a = r(); g.fillStyle = a > 0.5 ? "rgba(255,255,255,.10)" : "rgba(90,88,84,.07)"; g.fillRect(r() * n, r() * n, 2 + r() * 8, 12 + r() * 90); }
        }, true);
        const ph = new Float32Array(N * N).fill(1); for (const [x, y, w, h, a] of plates) for (let j = y >> 1; j < (y + h) >> 1; j++) for (let i = x >> 1; i < (x + w) >> 1; i++) {
          const u = i - (x >> 1), v = j - (y >> 1), U = (w >> 1) - 1 - u, V = (h >> 1) - 1 - v, e = min(u, v, U, V); ph[j * N + i] = (e < 1 ? 0 : 1) + (((min(v, V) === 4 && u % 10 === 6) || (min(u, U) === 4 && v % 10 === 6)) ? 0.8 : 0) + a * 0.15 * u / w; }
        const panN = tex(N, N, normalOf(ph, N, 0.55));
        // brushed aluminium
        const bruC = tex(N, N, (g, n) => { const r = seeded(555); g.fillStyle = "#d2d2d2"; g.fillRect(0, 0, n, n); for (let i = 0; i < 1500; i++) { const v = r() > 0.5 ? 255 : 110; g.fillStyle = `rgba(${v},${v},${v},${0.05 + r() * 0.1})`; const y = floor(r() * n), x = r() * n, w = 20 + r() * 200; g.fillRect(x, y, w, 1); g.fillRect(x - n, y, w, 1); } }, true);
        // wire mesh (opacity)
        const mesA = tex(128, 128, (g, n) => { g.fillStyle = "#4a4a4a"; g.fillRect(0, 0, n, n); g.fillStyle = "#fff"; for (let i = 0; i < n; i += 16) { g.fillRect(i, 0, 5, n); g.fillRect(0, i, n, 5); } });
        return (KIT = { mliC, mliN, solC, solR, panC, panN, bruC, mesA });
      }
      // materials are new for every build, so the caller may dispose them freely. A barely visible emissive keeps callers that
      // give "unlit" models a glow from tinting these.
      const MATS = {
        foil: (k) => ({ map: k.mliC, normalMap: k.mliN, metalness: 0.7, roughness: 0.34 }),
        film: (k) => ({ map: k.mliC, normalMap: k.mliN, metalness: 0.25, roughness: 0.5 }),
        sheet: (k) => ({ map: k.mliC, normalMap: k.mliN, metalness: 0.4, roughness: 0.42 }),
        solar: (k) => ({ map: k.solC, roughnessMap: k.solR, metalness: 0.35, roughness: 0.75 }),
        paint: (k) => ({ map: k.panC, normalMap: k.panN, metalness: 0, roughness: 0.55 }),
        metal: (k) => ({ map: k.bruC, metalness: 0.7, roughness: 0.36 }),
        polish: () => ({ metalness: 0.7, roughness: 0.1 }),
        plain: () => ({ metalness: 0.08, roughness: 0.6 }),
        glass: () => ({ metalness: 0.5, roughness: 0.06 }),
        mesh: (k) => ({ alphaMap: k.mesA, transparent: true, side: 2, metalness: 0.6, roughness: 0.4 })
      };
      const TILE = { foil: 0.42, film: 0.42, sheet: 0.42, paint: 0.8, metal: 0.4, polish: 1, plain: 1, glass: 1, mesh: 0.16, solar: 0.2 };   // texture size in model units

      // ---------- geometry writer ----------
      const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
      const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = (a) => hypot(a[0], a[1], a[2]);
      const nrm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, lerp3 = (a, b, t) => add(a, sub(b, a), t);
      class Maker {
        constructor(span, fold = 1) { this.fold = fold; const T = window.THREE; this.T = T; this.u = 2 / span; this.k = {}; this.m = new T.Matrix4(); this.st = []; this.occ = 1; this.off = [0, 0]; this.cc = {}; this.flip = false; }
        // run f inside a moved / turned / scaled frame
        at(p, r, f, s) {
          const T = this.T, q = new T.Matrix4().compose(new T.Vector3(p[0], p[1], p[2]), new T.Quaternion().setFromEuler(new T.Euler(r ? r[0] : 0, r ? r[1] : 0, r ? r[2] : 0)), new T.Vector3(s ? s[0] : 1, s ? s[1] : 1, s ? s[2] : 1));
          this.push(q, f); return this;
        }
        // frame whose y axis runs along d
        along(p, d, f) { const T = this.T, q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(d[0], d[1], d[2]).normalize()); this.push(new T.Matrix4().compose(new T.Vector3(p[0], p[1], p[2]), q, new T.Vector3(1, 1, 1)), f); return this; }
        push(q, f) { this.st.push(this.m); this.m = new this.T.Matrix4().multiplyMatrices(this.m, q); this.flip = this.m.determinant() < 0; f(); this.m = this.st.pop(); this.flip = this.m.determinant() < 0; }
        ring(n, f, a0 = 0) { for (let i = 0; i < n; i++) this.at([0, 0, 0], [0, -(a0 + i / n * TAU2), 0], () => f(i)); return this; }   // copies round y, each with its own +x outwards
        col(c) { let v = this.cc[c]; if (!v) { const q = new this.T.Color(c); v = this.cc[c] = [q.r, q.g, q.b]; } return v; }
        tile(kind) { return this.u / TILE[kind] * (kind === "foil" || kind === "film" || kind === "sheet" ? this.fold : 1); }   // fold: finer creases for craft that are small beside their wings
        buf(kind) { return this.k[kind] || (this.k[kind] = { p: [], n: [], t: [], c: [], o: [], i: [], v: 0 }); }
        v(b, x, y, z, nx, ny, nz, s, t, c) {
          const e = this.m.elements; b.p.push(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]);
          // inverse-transpose by cofactors: right for uneven scales too
          const X = (e[5] * e[10] - e[6] * e[9]) * nx + (e[2] * e[9] - e[1] * e[10]) * ny + (e[1] * e[6] - e[2] * e[5]) * nz, Y = (e[6] * e[8] - e[4] * e[10]) * nx + (e[0] * e[10] - e[2] * e[8]) * ny + (e[2] * e[4] - e[0] * e[6]) * nz, Z = (e[4] * e[9] - e[5] * e[8]) * nx + (e[1] * e[8] - e[0] * e[9]) * ny + (e[0] * e[5] - e[1] * e[4]) * nz;
          const l = (this.flip ? -1 : 1) / (sqrt(X * X + Y * Y + Z * Z) || 1); b.n.push(X * l, Y * l, Z * l); b.t.push(s, t); b.c.push(c[0], c[1], c[2]); b.o.push(this.occ); return b.v++;
        }
        tri(b, i, j, k) { if (this.flip) b.i.push(i, k, j); else b.i.push(i, j, k); }
        // flat patch from corner o along a and b (a x b points out), split into cells for the shading
        patch(kind, c, o, a, b, uv) {
          if (len(a) < 1e-6 || len(b) < 1e-6) return this;
          const B = this.buf(kind), q = this.col(c), n = nrm(cross(a, b)), la = len(a), lb = len(b), s = this.tile(kind), step = 0.24 / this.u, nu = max(1, min(12, ceil(la / step))), nv = max(1, min(12, ceil(lb / step))), z = B.v;
          const su = uv ? uv[0] : la * s, sv = uv ? uv[1] : lb * s, ou = uv ? uv[2] || 0 : (o[0] + o[2] * 0.7) * s, ov = uv ? uv[3] || 0 : (o[1] + o[2] * 0.3) * s;
          for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const x = i / nu, y = j / nv; this.v(B, o[0] + a[0] * x + b[0] * y, o[1] + a[1] * x + b[1] * y, o[2] + a[2] * x + b[2] * y, n[0], n[1], n[2], ou + x * su, ov + y * sv, q); }
          for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = z + j * (nu + 1) + i; this.tri(B, k, k + 1, k + nu + 2); this.tri(B, k, k + nu + 2, k + nu + 1); }
          return this;
        }
        // any flat convex polygon (corners counter-clockwise seen from outside)
        poly(kind, c, P, two) {
          if (len(cross(sub(P[1], P[0]), sub(P[P.length - 1], P[0]))) < 1e-9) return this;
          const B = this.buf(kind), q = this.col(c), n = nrm(cross(sub(P[1], P[0]), sub(P[P.length - 1], P[0]))), a = nrm(sub(P[1], P[0])), b = cross(n, a), s = this.tile(kind), z = B.v;
          for (const p of P) { const d = sub(p, P[0]); this.v(B, p[0], p[1], p[2], n[0], n[1], n[2], (d[0] * a[0] + d[1] * a[1] + d[2] * a[2] + this.off[0]) * s, (d[0] * b[0] + d[1] * b[1] + d[2] * b[2] + this.off[1]) * s, q); }
          for (let i = 1; i < P.length - 1; i++) this.tri(B, z, z + i, z + i + 1);
          if (two) this.poly(kind, two === true ? c : two, P.slice().reverse()); return this;
        }
        // box with chamfered edges; o.faces overrides single faces: { px, nx, py, ny, pz, nz: [kind, colour] }
        box(kind, c, w, h, d, o = {}) {
          const e = min(o.ch === undefined ? min(w, h, d) * 0.06 : o.ch, w / 2, h / 2, d / 2), X = w / 2, Y = h / 2, Z = d / 2, x = X - e, y = Y - e, z = Z - e, F = o.faces || {}, f = (n) => F[n] || [kind, c];
          this.patch(...f("px"), [X, -y, z], [0, 0, -2 * z], [0, 2 * y, 0]).patch(...f("nx"), [-X, -y, -z], [0, 0, 2 * z], [0, 2 * y, 0]).patch(...f("py"), [-x, Y, z], [2 * x, 0, 0], [0, 0, -2 * z]).patch(...f("ny"), [-x, -Y, -z], [2 * x, 0, 0], [0, 0, 2 * z]).patch(...f("pz"), [-x, -y, Z], [2 * x, 0, 0], [0, 2 * y, 0]).patch(...f("nz"), [x, -y, -Z], [-2 * x, 0, 0], [0, 2 * y, 0]);
          if (e > 0) for (const s of [1, -1]) for (const t of [1, -1]) {
            const q = (P) => this.poly(kind, c, s * t > 0 ? P : P.slice().reverse());
            q([[s * x, t * Y, -z], [s * x, t * Y, z], [s * X, t * y, z], [s * X, t * y, -z]]); q([[-x, s * Y, t * z], [-x, s * y, t * Z], [x, s * y, t * Z], [x, s * Y, t * z]]); q([[s * X, -y, t * z], [s * X, y, t * z], [s * x, y, t * Z], [s * x, -y, t * Z]]);
            for (const r of [1, -1]) { const P = [[s * X, t * y, r * z], [s * x, t * Y, r * z], [s * x, t * y, r * Z]]; this.poly(kind, c, s * t * r > 0 ? P : P.reverse()); }
          }
          return this;
        }
        // turned shape round y. prof: [r, y] points; going up = facing out, going down = facing in. Corners sharper than 35 deg stay sharp.
        lathe(kind, c, prof, seg = 32, o = {}) {
          const B = this.buf(kind), q = this.col(c), a0 = o.a0 === undefined ? (seg <= 12 ? PI / seg : 0) : o.a0, a1 = o.a1 === undefined ? a0 + TAU2 : o.a1, m = prof.length, N = [], s = this.tile(kind); let run = 0;
          for (let i = 0; i < m - 1; i++) { const dr = prof[i + 1][0] - prof[i][0], dy = prof[i + 1][1] - prof[i][1], l = hypot(dr, dy) || 1; N.push([dy / l, -dr / l, l]); }
          const rm = max(...prof.map(p => p[0])), nu = o.nu || max(1, Math.round((a1 - a0) * rm * s));
          for (let i = 0; i < m - 1; i++) {
            const smooth = (j) => j >= 0 && j < m - 1 && N[i][0] * N[j][0] + N[i][1] * N[j][1] > 0.82, mix = (j) => { if (!smooth(j)) return N[i]; const x = N[i][0] + N[j][0], y = N[i][1] + N[j][1], l = hypot(x, y); return [x / l, y / l]; };
            const na = mix(i - 1), nb = mix(i + 1), z = B.v, A = prof[i], C = prof[i + 1], v0 = o.nv ? i / (m - 1) * o.nv : run * s, v1 = o.nv ? (i + 1) / (m - 1) * o.nv : (run + N[i][2]) * s; run += N[i][2];
            const fl = !o.nv && abs(N[i][1]) > 0.75;   // near-flat rings take a flat texture, so nothing pinches at the axis
            const qi = o.cols ? this.col(o.cols[i]) : q;
            if (o.flat || (seg <= 12 && rm * this.u > 0.05 && !o.round)) { for (let k = 0; k < seg; k++) {   // few sides: flat faces with real corners
              const a = a0 + (a1 - a0) * k / seg, d = a + (a1 - a0) / seg, h = (a + d) / 2, X = cos(h), Z = -sin(h), g = cos((d - a) / 2), nn = nrm([N[i][0], N[i][1] * g, 0]), wd = (r) => 2 * r * sin((d - a) / 2) * s, w = fl ? s : 0, t = z + k * 4;
              for (const [Q, g2, v, e] of [[A, a, v0, -1], [A, d, v0, 1], [C, d, v1, 1], [C, a, v1, -1]]) this.v(B, Q[0] * cos(g2), Q[1], -Q[0] * sin(g2), nn[0] * X, nn[1], nn[0] * Z, w ? Q[0] * cos(g2) * w : o.nu ? (k + (e + 1) / 2) / seg * nu : k * 0.37 + e * wd(Q[0]) / 2, w ? -Q[0] * sin(g2) * w : v, qi);
              if (A[0] > 1e-9) this.tri(B, t, t + 1, t + 2); if (C[0] > 1e-9) this.tri(B, t, t + 2, t + 3); }
              continue; }
            for (let k = 0; k <= seg; k++) { const a = a0 + (a1 - a0) * k / seg, x = cos(a), y = -sin(a), u = k / seg * nu, w = fl ? s : 0; this.v(B, A[0] * x, A[1], A[0] * y, na[0] * x, na[1], na[0] * y, w ? A[0] * x * w : u, w ? A[0] * y * w : v0, qi); this.v(B, C[0] * x, C[1], C[0] * y, nb[0] * x, nb[1], nb[0] * y, w ? C[0] * x * w : u, w ? C[0] * y * w : v1, qi); }
            for (let k = 0; k < seg; k++) { const j = z + k * 2; if (A[0] > 1e-9) this.tri(B, j, j + 2, j + (C[0] > 1e-9 ? 3 : 1)); if (C[0] > 1e-9) this.tri(B, j, j + 3, j + 1); }
          }
          return this;
        }
        cyl(kind, c, r1, r2, h, seg = 24, o = {}) {
          const e = o.ch || 0, p = []; if (!o.open) p.push([0, -h / 2]); if (e) p.push([r1 - e, -h / 2], [r1, -h / 2 + e], [r2, h / 2 - e], [r2 - e, h / 2]); else p.push([r1, -h / 2], [r2, h / 2]); if (!o.open) p.push([0, h / 2]);
          return this.lathe(kind, c, p, seg, o);
        }
        ball(kind, c, r, seg = 24, o = {}) { const n = max(6, seg >> 1), t0 = o.t0 || 0, t1 = o.t1 === undefined ? PI : o.t1, p = []; for (let i = 0; i <= n; i++) { const t = t1 + (t0 - t1) * i / n; p.push([abs(sin(t)) < 1e-6 ? 0 : r * sin(t), r * cos(t)]); } return this.lathe(kind, c, p, seg, o); }
        torus(kind, c, R, r, seg = 32, n = 8) { const p = []; for (let i = 0; i <= n; i++) { const t = i / n * TAU2 - PI / 2; p.push([R + r * cos(t), r * sin(t)]); } return this.lathe(kind, c, p, seg); }
        tube(kind, c, a, b, r, seg = 6, cap) { const l = len(sub(b, a)), was = this.occ; if (r * this.u < 0.012) this.occ = 0; this.along(lerp3(a, b, 0.5), sub(b, a), () => this.cyl(kind, c, r, r, l, seg, { open: !cap })); this.occ = was; return this; }
        // bent cable or hose through points
        cable(kind, c, P, r, seg = 5, n = 5) {
          const T = this.T, cv = new T.CatmullRomCurve3(P.map(p => new T.Vector3(...p))), Q = cv.getPoints((P.length - 1) * n).map(p => [p.x, p.y, p.z]), B = this.buf(kind), q = this.col(c), was = this.occ; this.occ = 0;
          let a = nrm(cross(nrm(sub(Q[1], Q[0])), [0.31, 0.87, 0.38])), z = B.v;
          Q.forEach((p, i) => { const t = nrm(sub(Q[min(i + 1, Q.length - 1)], Q[max(0, i - 1)])), b = nrm(cross(t, a)); a = cross(b, t); for (let k = 0; k <= seg; k++) { const f = k / seg * TAU2, x = cos(f), y = sin(f), n3 = [a[0] * x + b[0] * y, a[1] * x + b[1] * y, a[2] * x + b[2] * y]; this.v(B, p[0] + n3[0] * r, p[1] + n3[1] * r, p[2] + n3[2] * r, ...n3, k / seg, i * 0.2, q); }
            if (i) for (let k = 0; k < seg; k++) { const j = z + (i - 1) * (seg + 1) + k; this.tri(B, j, j + 1, j + seg + 2); this.tri(B, j, j + seg + 2, j + seg + 1); } });
          this.occ = was; return this;
        }
        // lattice boom from a to b with 3 or 4 rails
        truss(kind, c, a, b, w, bays, r, sides = 3, c2) {
          const L = len(sub(b, a)); return this.along(a, sub(b, a), () => { const R = w / 2 / sin(PI / sides), pt = (i, y) => { const t = (i + 0.5) / sides * TAU2; return [cos(t) * R, y, sin(t) * R]; };
            for (let i = 0; i < sides; i++) { this.tube(kind, c, pt(i, 0), pt(i, L), r, 4); for (let k = 0; k <= bays; k++) { const y = L * k / bays; this.tube(kind, c2 || c, pt(i, y), pt(i + 1, y), r * 0.75, 3); if (k < bays) this.tube(kind, c2 || c, pt(i + (k & 1), y), pt(i + 1 - (k & 1), y + L / bays), r * 0.6, 3); } } });
        }
        // parabolic dish opening to +y: front skin, back skin, rolled rim; f = depth at the rim
        dish(kind, c, R, f, o = {}) {
          const n = o.n || 9, t = o.t || R * 0.025, F = [], K = [], r0 = o.hole || 0; for (let i = 0; i <= n; i++) { const r = r0 + (R - r0) * i / n; F.unshift([r, f * (r / R) ** 2]); K.push([r, f * (r / R) ** 2 - t]); }
          this.lathe(kind, c, F, o.seg || 56, o); this.lathe(o.backKind || kind, o.back || c, K, o.seg || 56, o); this.at([0, f - t / 2, 0], null, () => this.torus(o.rimKind || kind, o.rim || c, R, t * 0.8, o.seg || 56, 6)); return this;
        }
        // rocket nozzle opening to -y with a dark throat and a real wall
        bell(kind, c, r0, r1, L, seg = 28, inside = 0x26262a) {
          const p = [], q = [], n = 7; for (let i = 0; i <= n; i++) { const k = i / n, r = r0 + (r1 - r0) * sin(k * PI / 2) ** 0.9; p.unshift([r, -L * k]); q.push([r * 0.93, -L * k]); }
          this.lathe(kind, c, p.concat([[r0 * 1.5, r0], [r0 * 1.5, r0 * 2.4], [0, r0 * 2.4]]), seg); this.lathe("plain", inside, [[0, 0.02 * L]].concat(q), seg); this.lathe(kind, c, [[r1 * 0.93, -L], [r1, -L]], seg); return this;
        }
        // tube open at +y with a dark inside and a glass at its bottom (camera, star tracker, telescope)
        scope(kind, c, r, L, o = {}) {
          const w = r * (o.wall || 0.1), g = L * (o.glass === undefined ? 0.35 : o.glass), S = o.seg || 24; this.lathe(kind, c, [[0, 0], [r, 0], [r, L], [r - w, L]], S); this.lathe("plain", o.inside || 0x0b0c10, [[r - w, L], [r - w, L - g]], S); this.lathe("glass", o.lens || 0x1a1f45, [[r - w, L - g], [(r - w) * 0.6, L - g + r * 0.1], [0, L - g + r * 0.14]], S); return this;
        }
        // little attitude thrusters: n cones on a block, block at the origin, pointing round +y
        jets(c, s, dirs) { this.box("metal", c, s, s * 0.7, s); for (const d of dirs) this.along([d[0] * s * 0.5, d[1] * s * 0.35, d[2] * s * 0.5], d, () => { this.lathe("metal", 0xb9b2a8, [[s * 0.12, 0], [s * 0.3, s * 0.65]], 8, { round: 1 }); this.lathe("plain", 0x202024, [[s * 0.28, s * 0.65], [s * 0.1, 0.05 * s], [0, 0.05 * s]], 8, { round: 1 }); }); return this; }
        // flat solar panel in the xz plane, cells on +y: w along x, d along z, nx * nz cells
        solar(w, d, nx, nz, o = {}) {
          const t = o.t || 0.025, b = o.edge === undefined ? min(w, d) * 0.03 : o.edge, k = o.split || 1, ks = o.splitz || 1, fc = o.frame || 0xb9bdc4, gx = o.gap || b * 0.8;
          this.box(o.frameKind || "metal", fc, w, t, d, { ch: o.ch === undefined ? t * 0.25 : o.ch, faces: { ny: [o.backKind || "plain", o.back || 0x2b2c30] } });
          const cw = (w - 2 * b - gx * (k - 1)) / k, cd = (d - 2 * b - gx * (ks - 1)) / ks, y = t / 2 + t * 0.08;
          for (let i = 0; i < k; i++) for (let j = 0; j < ks; j++) { const x0 = -w / 2 + b + i * (cw + gx), z0 = -d / 2 + b + j * (cd + gx); this.patch("solar", o.tint || 0xffffff, [x0, y, z0 + cd], [cw, 0, 0], [0, 0, -cd], [nx / k / 8, nz / ks / 8, (i * 3 % 8) / 8, (j * 5 % 8) / 8]); }
          if (o.ribs) { const rk = o.ribKind || "metal", rc = o.rib || 0x9a9da4, rh = o.ribH || t * 1.4; for (let i = 0; i < o.ribs; i++) this.at([0, -t / 2 - rh / 2, -d / 2 + d * (i + 0.5) / o.ribs], null, () => this.box(rk, rc, w * 0.96, rh, t * 0.7, { ch: 0 })); for (let i = 0; i < (o.ribsx || 0); i++) this.at([-w / 2 + w * (i + 0.5) / o.ribsx, -t / 2 - rh / 2, 0], null, () => this.box(rk, rc, t * 0.7, rh * 0.96, d * 0.96, { ch: 0 })); }
          return this;
        }
        // row of louvre blades on a frame, in the xy plane facing +z
        louvre(w, h, n, c = 0xd4d7dc, open = 0.35) {
          const t = min(w, h) * 0.05; this.patch("plain", 0x17181c, [-w / 2, -h / 2, t * 0.2], [w, 0, 0], [0, h, 0]);
          for (const s of [-1, 1]) { this.at([s * w / 2, 0, t / 2], null, () => this.box("metal", c, t, h + t, t * 1.6, { ch: 0 })); this.at([0, s * h / 2, t / 2], null, () => this.box("metal", c, w, t, t * 1.6, { ch: 0 })); }
          for (let i = 0; i < n; i++) this.at([0, -h / 2 + h * (i + 0.5) / n, t * 0.7], [-open - (i * 7 % 5) * 0.04, 0, 0], () => this.box("polish", c, w - t, h / n * 0.94, t * 0.12, { ch: 0 })); return this;
        }
        // soft contact shading: count how much of the sky above each corner is blocked by other parts (coarse grid)
        shade(lo, size) {
          const N = 44, cell = size / N, O = new Uint8Array(N * N * N), ks = Object.values(this.k), id = (x, y, z) => { const i = (x - lo[0]) / cell | 0, j = (y - lo[1]) / cell | 0, k = (z - lo[2]) / cell | 0; return i >= 0 && j >= 0 && k >= 0 && i < N && j < N && k < N ? (k * N + j) * N + i : -1; };
          for (const b of ks) { const p = b.p; for (let t = 0; t < b.i.length; t += 3) { const A = b.i[t] * 3, B = b.i[t + 1] * 3, C = b.i[t + 2] * 3; if (!b.o[b.i[t]]) continue;
            const ax = p[A], ay = p[A + 1], az = p[A + 2], ux = p[B] - ax, uy = p[B + 1] - ay, uz = p[B + 2] - az, vx = p[C] - ax, vy = p[C + 1] - ay, vz = p[C + 2] - az, m = min(40, ceil(max(abs(ux) + abs(uy) + abs(uz), abs(vx) + abs(vy) + abs(vz)) / cell));
            for (let i = 0; i <= m; i++) for (let j = 0; j <= m - i; j++) { const f = i / m, g = j / m, q = id(ax + ux * f + vx * g, ay + uy * f + vy * g, az + uz * f + vz * g); if (q >= 0) O[q] = 1; } } }
          const D = []; for (let i = 0; i < 18; i++) { const y = 1 - 2 * (i + 0.5) / 18, r = sqrt(1 - y * y), a = i * 2.39996; D.push([r * cos(a), y, r * sin(a)]); }
          for (const b of ks) { const p = b.p, n = b.n; for (let i = 0; i < b.v; i++) { const o = i * 3, X = p[o] + n[o] * cell * 1.5, Y = p[o + 1] + n[o + 1] * cell * 1.5, Z = p[o + 2] + n[o + 2] * cell * 1.5; let w = 0, h = 0;
            for (const d of D) { const c = d[0] * n[o] + d[1] * n[o + 1] + d[2] * n[o + 2]; if (c < 0.12) continue; w += c; for (let s = 0; s < 6; s++) { const l = cell * (0.4 + s * 1.15), q = id(X + d[0] * l, Y + d[1] * l, Z + d[2] * l); if (q >= 0 && O[q]) { h += c * (1 - s * 0.13); break; } } }
            const a = 1 - 0.78 * h / w; b.c[o] *= a; b.c[o + 1] *= a; b.c[o + 2] *= a; } }
        }
        done(key) {
          const T = this.T, K = kit(), g = new T.Group(), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; g.name = key;
          for (const b of Object.values(this.k)) for (let i = 0; i < b.p.length; i++) { const a = i % 3, v = b.p[i]; if (v < lo[a]) lo[a] = v; if (v > hi[a]) hi[a] = v; }
          const size = max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]), s = 2 / size, c = [0, 1, 2].map(a => (lo[a] + hi[a]) / 2);
          this.shade(c.map(x => x - size / 2), size * 1.0001);
          for (const kind of Object.keys(this.k)) {
            const b = this.k[kind], G = new T.BufferGeometry(), p = new Float32Array(b.p.length); for (let i = 0; i < p.length; i++) p[i] = (b.p[i] - c[i % 3]) * s;
            G.setAttribute("position", new T.BufferAttribute(p, 3)); G.setAttribute("normal", new T.BufferAttribute(new Float32Array(b.n), 3)); G.setAttribute("uv", new T.BufferAttribute(new Float32Array(b.t), 2)); G.setAttribute("color", new T.BufferAttribute(new Float32Array(b.c), 3));
            G.setIndex(new T.BufferAttribute(b.v > 65535 ? new Uint32Array(b.i) : new Uint16Array(b.i), 1));
            const M = new T.MeshStandardMaterial(Object.assign({ color: 0xffffff, vertexColors: true, emissive: 0x010101 }, MATS[kind](K))); M.name = kind; if (M.normalMap) M.normalScale.setScalar({ paint: 0.5, film: 0.32, foil: 0.62, sheet: 0.14 }[kind]);
            const m = new T.Mesh(G, M); m.name = kind; m.castShadow = m.receiveShadow = true; g.add(m);
          }
          return g;
        }
      }
      // paint and foil colours
      const GOLD = 0xe0a544, AMBER = 0xb8742a, SILV = 0xd3d6da, BLACK = 0x23242a, WHITE = 0xf1f0ea, ALU = 0xc3c7cd, GREY = 0x85898f, DARK = 0x1c1d22, STEEL = 0x8e8f94, CFRP = 0x2c2d31;
      const CRAFT = {};
      // Sputnik 1: 58 cm polished sphere of two halves joined by a bolted flange, two pairs of whips (2.4 m and 2.9 m) swept back
      CRAFT.sputnik1 = [3.1, (b) => {
        const R = 0.29; b.at([0, 0, 0], [0, 0, -PI / 2], () => {   // local +y = forward (+x)
          b.ball("polish", 0xdfe1e6, R, 72, { t0: 0, t1: PI / 2 - 0.035 }); b.ball("polish", 0xd6d9df, R, 72, { t0: PI / 2 + 0.035, t1: PI });
          b.lathe("metal", 0xc9ccd2, [[R * 0.985, -0.0105], [R + 0.007, -0.009], [R + 0.007, -0.0012]], 72); b.lathe("metal", 0xc9ccd2, [[R + 0.007, 0.0012], [R + 0.007, 0.009], [R * 0.985, 0.0105]], 72); b.lathe("plain", 0x3a3b40, [[R + 0.003, -0.002], [R + 0.003, 0.002]], 72);
          b.ring(36, () => { for (const s of [-1, 1]) b.at([R + 0.0015, s * 0.0125, 0], null, () => b.cyl("metal", 0xb4b7bd, 0.0052, 0.0045, 0.006, 6)); });
          // front heat shield: the thin second skin and its edge
          b.lathe("metal", 0xb9bcc2, [[R * sin(1.02), R * cos(1.02)], [R * sin(1.02) + 0.0022, R * cos(1.02) + 0.0016], [R * sin(1.0), R * cos(1.0) + 0.0024]], 72);
          b.ring(12, () => b.at([(R + 0.001) * sin(0.96), (R + 0.001) * cos(0.96), 0], [0, 0, -0.96], () => b.cyl("metal", 0xa2a5ab, 0.0036, 0.003, 0.003, 6)));
          b.at([0, R, 0], null, () => { b.cyl("metal", 0xa9acb3, 0.02, 0.017, 0.006, 24); b.cyl("plain", 0x44464c, 0.008, 0.008, 0.009, 12); });
          // antenna mounts on the front half, 90 degrees apart; the whips leave at 35 degrees from the axis
          [0, 1, 2, 3].forEach(i => b.at([0, 0, 0], [0, PI / 4 + i * PI / 2, 0], () => {
            const a = 0.92, L = i & 1 ? 2.4 : 2.9, e = 0.60, base = [R * sin(a), R * cos(a), 0], dir = [sin(e), -cos(e), 0], n = [sin(a), cos(a), 0];
            b.at(base, [0, 0, -a], () => { b.lathe("metal", 0xb2b5bb, [[0.043, -0.006], [0.043, 0.004], [0.036, 0.011], [0.026, 0.014], [0.02, 0.03], [0, 0.032]], 28); b.ring(6, () => b.at([0.034, 0.013, 0], null, () => b.cyl("polish", 0x9a9da3, 0.0034, 0.003, 0.004, 6))); });
            const k = add(base, n, 0.03); b.along(k, dir, () => {
              b.lathe("polish", 0xb0b3b9, [[0, -0.022], [0.015, -0.018], [0.0165, 0.02], [0.0135, 0.05], [0.0135, 0.1], [0.01, 0.108], [0, 0.108]], 16); b.lathe("plain", 0x9b8f7a, [[0.0148, 0.056], [0.0148, 0.07]], 16);
              b.lathe("polish", 0xd9dbe0, [[0.0062, 0.1], [0.0058, L * 0.5], [0.0046, L - 0.02], [0.0046, L]], 10); for (const s of [0.33, 0.66]) b.at([0, L * s, 0], null, () => b.cyl("metal", 0xa8abb1, 0.0082, 0.0082, 0.03, 10)); b.at([0, L, 0], null, () => b.ball("polish", 0xc8cbd1, 0.0085, 10)); });
          }));
        });
      }];
      // Vostok 1: 2.3 m descent sphere held by steel straps on the double-cone instrument module, sixteen gas bottles, retro engine behind
      CRAFT.vostok1 = [5.2, (b) => b.at([0, 0, 0], [0, 0, -PI / 2], () => {   // local +y = forward (+x)
        const S = 1.15, cy = 1.02, r = seeded(7);
        // sphere wrapped in foil gores over the ablator
        b.at([0, cy, 0], null, () => {
          b.ball("foil", 0xc9c6bd, S, 54); for (let i = 0; i < 12; i++) b.at([0, 0, 0], [0, i / 12 * TAU2, 0], () => b.lathe("metal", 0x8f8c84, Array.from({ length: 17 }, (_, k) => { const t = 2.9 - k / 16 * 2.7; return [sin(t) * (S + 0.004), cos(t) * (S + 0.004)]; }), 1, { a0: 0, a1: 0.012 }));
          for (const t of [0.5, 1.05, 2.05]) b.at([0, cos(t) * S, 0], null, () => b.torus("metal", 0xa9a596, sin(t) * S, 0.009, 56, 4));
          // four retaining straps meeting at the lock plate on the nose
          b.ring(4, () => { const p = []; for (let i = 0; i <= 26; i++) { const t = 0.05 + i / 26 * 1.95; p.push([sin(t) * (S + 0.018), cos(t) * (S + 0.018)]); } for (let i = 0; i < 26; i++) { const [x0, y0] = p[i], [x1, y1] = p[i + 1]; b.poly("metal", 0xcfd2d6, [[x0, y0, 0.032], [x1, y1, 0.032], [x1, y1, -0.032], [x0, y0, -0.032]], true); } }, PI / 4);
          b.at([0, S + 0.015, 0], null, () => { b.cyl("metal", 0x9a9da2, 0.13, 0.11, 0.05, 28); b.ring(8, () => b.at([0.085, 0.03, 0], null, () => b.cyl("metal", 0x6e7076, 0.014, 0.014, 0.02, 6))); });
          // hatches: round covers with bolt rings (crew hatch, parachute hatch, equipment hatch) and the porthole
          for (const [az, el, R] of [[1.57, 0.45, 0.52], [-1.57, 0.35, 0.5], [0, -0.1, 0.43]]) b.at([0, 0, 0], [0, az, 0], () => b.at([0, 0, 0], [0, 0, el], () => b.at([S * cos(R / S) - 0.004, 0, 0], [0, 0, -PI / 2], () => {
            const cap = []; for (let i = 0; i <= 6; i++) { const q = R * (1 - i / 6); cap.push([q, sqrt(S * S - q * q) - S * cos(R / S) + 0.02]); } b.lathe("foil", 0xcac5b6, cap, 40); b.lathe("metal", 0x8f8b80, [[R + 0.035, 0.0], [R + 0.035, 0.018], [R, 0.024]], 40); b.ring(16, () => b.at([R + 0.017, 0.026, 0], null, () => b.cyl("metal", 0x6b6a66, 0.011, 0.011, 0.012, 5))); })));
          b.at([0, 0, 0], [0, 0.8, 0], () => b.at([0, 0, 0], [0, 0, 0.55], () => b.at([S - 0.02, 0, 0], [0, 0, -PI / 2], () => { b.scope("metal", 0xb1b3b8, 0.14, 0.07, { glass: 0.4, lens: 0x20304a }); b.ring(10, () => b.at([0.165, 0.02, 0], null, () => b.cyl("metal", 0x77797e, 0.014, 0.014, 0.03, 6))); })));
        });
        // instrument module: ring frame, two truncated cones, equator flange
        const y0 = 0.12, yE = -0.55, yB = -1.62; b.lathe("paint", 0xb9beb6, [[1.2, yE + 0.06], [1.16, yE + 0.16], [0.74, y0], [0.6, y0 + 0.02]], 56); b.lathe("paint", 0xaeb4ac, [[0.5, yB], [0.62, yB + 0.05], [1.16, yE - 0.12], [1.2, yE - 0.05]], 56);
        b.lathe("metal", 0xa3a7a9, [[1.2, yE - 0.06], [1.235, yE - 0.05], [1.235, yE + 0.05], [1.2, yE + 0.06]], 56); b.ring(24, () => b.at([1.238, yE, 0], [0, 0, PI / 2], () => b.cyl("metal", 0x73767a, 0.016, 0.016, 0.02, 5)));
        // sixteen green-grey gas bottles round the joint, with plumbing
        b.ring(16, (i) => { const y = y0 - 0.1, R = 0.98; b.at([R, y, 0], null, () => { b.ball("metal", i % 4 === 3 ? 0xc3c6ca : 0x93a48a, 0.158, 16); b.torus("metal", 0x9da19c, 0.16, 0.008, 14, 3); b.at([0, 0.165, 0], null, () => b.cyl("metal", 0xc0b48e, 0.022, 0.016, 0.04, 8)); }); b.cable("metal", 0xb99a62, [[R, y + 0.18, 0], [R - 0.12, y + 0.23, 0.05], [R - 0.27, y + 0.13, 0.1]], 0.011, 5, 4); b.tube("metal", 0x8b9088, [R - 0.12, y - 0.06, 0], [0.78, y0 - 0.02, 0], 0.016); });
        b.at([0, y0 + 0.04, 0], null, () => b.torus("metal", 0xb99a62, 0.72, 0.014, 48, 5));
        // louvred radiator round the rear cone, access boxes and the cable mast to the sphere
        b.ring(22, () => b.at([0.9, -1.09, 0], [0, 0, -0.535], () => b.box("polish", 0xc9ccd0, 0.022, 0.62, 0.17, { ch: 0.004 })), 0.3);
        b.ring(5, (i) => b.at([0.99, -0.27, 0], [0, 0, 0.9], () => b.box("paint", [0xd9dad4, 0x9fa79c][i & 1], 0.09, 0.2, 0.26, { ch: 0.015 })), 0.45);
        b.at([0, 0, 0], [0, -0.35, 0], () => { const P = [[1.16, -0.45, 0], [1.33, -0.05, 0], [1.36, 0.45, 0], [1.24, 0.92, 0]]; b.cable("paint", 0x8d9388, P, 0.062, 10, 6); b.cable("metal", 0xb5b8bc, P.map(p => [p[0] + 0.02, p[1], 0.075]), 0.016, 5, 6); b.at([1.2, 1.0, 0], [0, 0, 0], () => b.box("metal", 0x9ea2a6, 0.14, 0.26, 0.24, { ch: 0.03 })); });
        // attitude jets, sun sensor, whip and ribbon antennas
        b.ring(8, () => b.at([1.25, yE - 0.12, 0], [0, 0, -PI / 2], () => b.jets(0x9a9ea0, 0.06, [[0, 0.7, 0.7], [0, 0.7, -0.7]])), 0.2);
        for (const [a, L, up] of [[0.9, 1.7, 0.75], [2.25, 1.7, 0.75], [3.9, 1.25, -0.5], [5.4, 1.25, -0.5]]) b.at([0, 0, 0], [0, -a, 0], () => { const p = [1.22, yE, 0], d = nrm([1, up, 0]); b.at(p, null, () => b.box("metal", 0xa1a4a8, 0.07, 0.09, 0.09, { ch: 0.01 })); b.tube("polish", 0xd2d4d8, p, add(p, d, L * 0.62), 0.012, 7, true); });
        b.at([0, 0, 0], [0, -4.65, 0], () => { b.truss("metal", 0xb8bbc0, [0.8, y0 + 0.02, 0], [1.42, 0.4, 0], 0.07, 4, 0.008); b.at([1.45, 0.41, 0], null, () => b.box("plain", 0x33363a, 0.1, 0.1, 0.16, { ch: 0.02 })); });
        // retro engine: heat-shield disc, main nozzle and four small steering nozzles
        b.at([0, yB, 0], null, () => { b.lathe("foil", 0xa79f90, [[0.24, -0.03], [0.5, -0.0]], 40); b.at([0, -0.02, 0], null, () => b.torus("metal", 0x8b8d90, 0.5, 0.02, 40, 6)); b.at([0, 0.02, 0], null, () => b.bell("metal", 0x77706a, 0.075, 0.23, 0.3, 28)); b.ring(4, () => b.at([0.37, -0.02, 0], [0, 0, 0.12], () => b.bell("metal", 0x847d75, 0.022, 0.06, 0.12, 10)), PI / 4); });
      })];
      // electronics bays of a polygonal bus: [n sides, apothem, height] with a frame, bay covers, bolts and optional louvres
      function bays(b, n, R, H, face) {
        const w = 2 * R * Math.tan(PI / n), e = 0.022;
        b.cyl("plain", 0x1b1c20, R * 0.985 / cos(PI / n), R * 0.985 / cos(PI / n), H * 0.96, n);
        b.ring(n, (i) => {
          b.at([R, 0, 0], [0, PI / 2, 0], () => {
            for (const s of [-1, 1]) b.at([0, s * (H / 2 - e / 2), 0], null, () => b.box("metal", 0xb7bac0, w, e, e * 1.3, { ch: 0.004 })); for (const s of [-1, 1]) b.at([s * (w / 2 - e * 0.35), 0, 0], null, () => b.box("metal", 0xb7bac0, e * 0.8, H, e * 1.3, { ch: 0.003 }));
            const [kind, c, lv] = face[i % face.length], W = w - 2.6 * e, h = H - 3.2 * e;
            if (lv) b.at([0, 0, 0.004], null, () => b.louvre(W, h, lv, c)); else { b.at([0, 0, 0.004], null, () => b.box(kind, c, W, h, 0.02, { ch: 0.006 })); for (const x of [-1, 0, 1]) for (const y of [-1, 1]) b.at([x * W * 0.45, y * h * 0.43, 0.015], [PI / 2, 0, 0], () => b.cyl("metal", 0x8c8f95, 0.007, 0.006, 0.007, 6)); }
          });
        });
      }
      // Mariner 2: 1.04 m hexagonal bus, tall open tower, 1.83 x 0.76 m panels (one with a dacron sail), mesh dish below
      CRAFT.mariner2 = [5.05, (b) => {
        bays(b, 6, 0.46, 0.36, [["paint", 0xf0efe8], ["metal", 0xd6d8dc], ["paint", 0xf0efe8, 9], ["foil", GOLD], ["paint", 0xf0efe8], ["metal", 0xd9dbdf]]);
        b.at([0, 0.185, 0], null, () => b.cyl("foil", 0xd9dce0, 0.5, 0.48, 0.02, 6)); b.at([0, -0.19, 0], null, () => b.cyl("film", 0xcfd2d6, 0.48, 0.5, 0.03, 6));
        // tower: four legs drawn together, cross-braced in five bays
        const lv = [[0.2, 0.33], [0.62, 0.265], [1.0, 0.205], [1.36, 0.15], [1.7, 0.1], [2.0, 0.062]], c4 = (r, i) => [r * cos(i * PI / 2 + PI / 4), 0, r * sin(i * PI / 2 + PI / 4)], P = (k, i) => { const q = c4(lv[k][1] * 1.25, i); q[1] = lv[k][0]; return q; };
        for (let k = 0; k < 5; k++) for (let i = 0; i < 4; i++) { b.tube("metal", 0xd2d5da, P(k, i), P(k + 1, i), 0.0125, 8); b.tube("metal", 0xc6c9cf, P(k + 1, i), P(k + 1, i + 1), 0.0085, 6); b.tube("metal", 0xb9bcc3, P(k, i + (k & 1)), P(k + 1, i + 1 - (k & 1)), 0.007, 5); }
        // omni antenna: white cylinder on a ground plate; magnetometer can below it
        b.at([0, 2.0, 0], null, () => { b.cyl("metal", 0xc2c5ca, 0.09, 0.09, 0.02, 24); b.at([0, 0.09, 0], null, () => b.cyl("paint", 0xe9e7df, 0.065, 0.065, 0.15, 28, { ch: 0.012 })); b.at([0, 0.185, 0], null, () => b.cyl("metal", 0xc8cbd0, 0.13, 0.13, 0.014, 32)); b.at([0, 0.32, 0], null, () => b.cyl("paint", 0xf4f2ea, 0.1, 0.1, 0.25, 32, { ch: 0.018 })); b.at([0, 0.455, 0], null, () => b.cyl("metal", 0xc8cbd0, 0.105, 0.09, 0.02, 32)); });
        b.at([0, 1.86, 0], null, () => { b.cyl("foil", 0xd8b56a, 0.055, 0.055, 0.17, 20, { ch: 0.012 }); });
        // particle instruments half way up: ionisation chamber ball, three small tubes, detector box
        b.at([0.02, 1.36, 0.02], null, () => { b.box("metal", 0xb6b9bf, 0.36, 0.02, 0.36); b.at([0.02, 0.12, 0.04], null, () => { b.ball("polish", 0xcfd2d8, 0.1, 28); b.torus("metal", 0xa5a8ae, 0.101, 0.005, 28, 5); }); for (const x of [-0.14, -0.1, -0.06]) b.at([x, 0.07, -0.1], null, () => b.cyl("polish", 0xb7bac0, 0.013, 0.013, 0.12, 10)); b.at([0.1, 0.05, -0.12], null, () => b.box("paint", 0xdedcd4, 0.12, 0.08, 0.1)); });
        // microwave radiometer: 48 cm dish that nods on a yoke, twin feeds, reference horns, infrared radiometer on its edge
        b.at([0.31, 0.72, 0], [0, 0, -1.2], () => { b.dish("paint", 0xf2f1ec, 0.24, 0.085, { back: 0xd9d8d0, rim: 0xcfd1d5, rimKind: "metal", seg: 48, hole: 0.03 }); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU2; b.tube("metal", 0xb8bbc1, [0.21 * cos(a), 0.07, 0.21 * sin(a)], [0, 0.24, 0], 0.005, 5); } b.at([0, 0.235, 0], null, () => b.cyl("metal", 0xaeb1b7, 0.03, 0.022, 0.05, 16)); b.at([0, -0.07, 0], null, () => b.box("paint", 0xe6e4dc, 0.2, 0.11, 0.22, { ch: 0.012 })); for (const z of [-1, 1]) b.at([-0.07, 0.03, z * 0.27], [z * 0.5, 0, 0], () => b.lathe("metal", 0xc4b27e, [[0.014, -0.06], [0.036, 0.07], [0.03, 0.07], [0.01, -0.04]], 16)); b.at([0.02, 0.09, 0.265], null, () => b.scope("paint", 0xdcdad2, 0.032, 0.1)); });
        b.tube("metal", 0xbfc2c8, [0.12, 0.66, 0.15], [0.12, 0.66, -0.15], 0.018, 8); b.tube("metal", 0xb0b3b9, [0.1, 0.66, 0], [0.28, 0.7, 0], 0.022, 8);
        // solar wings: twelve modules in each, hinged at the bus, held by two struts
        for (const s of [-1, 1]) b.at([0, 0.17, 0], [0, s > 0 ? 0 : PI, 0], () => {
          b.at([1.5, 0, 0], null, () => b.solar(1.83, 0.76, 48, 20, { split: 6, splitz: 2, t: 0.022, back: 0xd9d8d1, backKind: "paint", ribs: 3, ribsx: 5, rib: 0xaeb1b6, ribH: 0.03, tint: 0xd5ddff }));
          for (const z of [-0.2, 0.2]) { b.tube("metal", 0xaeb1b7, [0.44, -0.02, z], [0.62, -0.02, z], 0.018, 8, true); b.at([0.56, -0.02, z], [PI / 2, 0, 0], () => b.cyl("metal", 0x8d9096, 0.028, 0.028, 0.06, 14)); b.tube("metal", 0xc2c5ca, [0.4, -0.3, z * 0.6], [1.0, -0.035, z], 0.009, 6); }
          if (s > 0) { b.at([2.57, 0, 0], null, () => b.box("film", 0xe8e6df, 0.29, 0.006, 0.74, { ch: 0 })); for (const z of [-0.36, 0, 0.36]) b.tube("metal", 0xb4b7bd, [2.4, 0.006, z], [2.72, 0.006, z], 0.006, 5); }
          b.at([s > 0 ? 2.38 : 2.44, 0.02, 0.33], null, () => { b.cyl("metal", 0xc8b27a, 0.012, 0.012, 0.06, 8); b.at([0, 0.03, 0], null, () => b.cyl("metal", 0xc8b27a, 0.035, 0.035, 0.005, 16)); });
        });
        // main dish: wire mesh over rings and ribs, on a swinging arm under the bus
        b.at([0, -0.4, 0.42], [PI - 0.75, 0, 0], () => { const R = 0.6, f = 0.2; b.lathe("mesh", 0xd6d9de, Array.from({ length: 9 }, (_, i) => [R - (R - 0.1) * i / 8, f * ((R - (R - 0.1) * i / 8) / R) ** 2]), 56); for (const r of [0.22, 0.41, 0.6]) b.at([0, f * (r / R) ** 2 - 0.006, 0], null, () => b.torus("metal", 0xc4c7cd, r, r === 0.6 ? 0.012 : 0.007, 56, 6)); b.at([0, 0.004, 0], null, () => b.cyl("metal", 0xc9ccd1, 0.12, 0.12, 0.012, 32)); b.ring(12, () => { for (let i = 0; i < 5; i++) { const q = (k) => 0.1 + 0.1 * k, y = (r) => f * (r / R) ** 2 - 0.01; b.tube("metal", 0xb7bac0, [q(i), y(q(i)), 0], [q(i + 1), y(q(i + 1)), 0], 0.007, 5); } });
          b.ring(3, () => b.tube("metal", 0xbfc2c8, [0.42, f * 0.49, 0], [0.03, 0.47, 0], 0.007, 6)); b.at([0, 0.47, 0], null, () => { b.cyl("metal", 0xb2b5bb, 0.055, 0.055, 0.03, 20); b.cyl("paint", 0xe8e6de, 0.02, 0.02, 0.16, 10); }); b.at([0, -0.07, 0], null, () => b.cyl("metal", 0xa4a7ad, 0.05, 0.07, 0.12, 18)); });
        for (const x of [-0.14, 0.14]) b.tube("metal", 0xbcbfc5, [x, -0.18, 0.34], [x * 0.4, -0.44, 0.36], 0.014, 8);
        b.at([0, -0.2, 0], null, () => { b.bell("metal", 0x9a948c, 0.03, 0.075, 0.13, 24); b.lathe("foil", 0xcfd1d5, [[0.09, -0.06], [0.16, 0.0]], 24); });
        b.ring(6, (i) => b.at([0.5, -0.2, 0], null, () => b.jets(0xa6a9af, 0.035, [[1, -0.3, 0], [0, -1, 0]])), PI / 6);
        b.cable("plain", 0x1d1d20, [[0.2, 0.2, 0.24], [0.2, 0.7, 0.2], [0.13, 1.2, 0.13], [0.06, 1.8, 0.06]], 0.009, 5, 6); b.cable("plain", 0x7a4a2a, [[-0.2, 0.2, 0.24], [-0.19, 0.7, 0.2], [-0.13, 1.2, 0.13]], 0.007, 5, 6);
      }];
      // four wings with cells up, seen from Mariner 4 and 9
      const wing4 = (b, x0, L, W, n, o) => { b.at([x0 + L / 2, 0, 0], null, () => { b.solar(L, W, n * 8, 16, Object.assign({ split: n, splitz: 2, t: 0.022, back: 0x3a3c42, ribs: 2, ribsx: 0, rib: 0xaeb1b7, ribH: 0.045, tint: 0xd8dfff }, o)); for (let i = 0; i <= 5; i++) b.at([-L / 2 + L * (0.04 + 0.92 * i / 5), -0.018, 0], null, () => b.box("metal", 0xa8abb1, 0.012, 0.018, W * 0.95, { ch: 0 })); }); for (const z of [-1, 1]) { b.at([x0, 0, z * W * 0.25], [PI / 2, 0, 0], () => b.cyl("metal", 0x9a9da3, 0.02, 0.02, 0.1, 12)); b.tube("metal", 0xb2b5bb, [x0 - 0.1, 0, z * W * 0.25], [x0, 0, z * W * 0.25], 0.013, 7); } };
      // Mariner 4: 1.27 m octagonal bus, four 1.76 x 0.9 m panels with sail vanes, oval dish, 2.2 m omni mast with two science balls
      CRAFT.mariner4 = [6.88, (b) => {
        bays(b, 8, 0.587, 0.457, [["polish", 0xc4c7cc, 10], ["paint", 0xefeee8], ["polish", 0xc4c7cc, 10], ["metal", 0xd5d7db]]);
        b.at([0, 0.245, 0], null, () => { b.cyl("film", 0x4a4d57, 0.62, 0.6, 0.04, 8); b.at([0, 0.022, 0], null, () => b.torus("metal", 0xbfc2c8, 0.56, 0.008, 8, 5)); }); b.at([0, -0.245, 0], null, () => b.cyl("foil", 0xc9ccd1, 0.6, 0.62, 0.04, 8));
        b.ring(4, () => {
          b.at([0, 0.25, 0], null, () => {
            wing4(b, 0.74, 1.76, 0.9, 7);
            for (const z of [-1, 1]) b.tube("metal", 0xc2c5ca, [0.6, -0.42, z * 0.12], [1.3, -0.05, z * 0.3], 0.01, 6);
            // sail vane: aluminised fan on thin spars, tilted
            b.at([2.56, 0.02, 0], [0, 0, 0.32], () => { const w0 = 0.2, w1 = 0.5, L = 0.72, F = 6; for (let i = 0; i < F; i++) { const z = (k, w) => -w + 2 * w * k / F, y = (k) => (k & 1) * 0.03; b.poly("foil", 0xdfe2e6, [[0, y(i), z(i, w0)], [0, y(i + 1), z(i + 1, w0)], [L, y(i + 1), z(i + 1, w1)], [L, y(i), z(i, w1)]], 0xc9ccd2); } for (let i = 0; i <= F; i += 2) b.tube("metal", 0xb1b4ba, [0, 0, -w0 + 2 * w0 * i / F], [L, 0, -w1 + 2 * w1 * i / F], 0.0075, 5); b.tube("metal", 0xb1b4ba, [L, 0.01, -w1], [L, 0.01, w1], 0.0075, 5); b.at([-0.03, 0, 0], [PI / 2, 0, 0], () => b.cyl("metal", 0x94979d, 0.03, 0.03, 0.36, 12)); });
            b.at([2.47, 0.03, 0.4], null, () => b.jets(0xa9acb2, 0.045, [[0, 1, 0], [0, -1, 0], [0, 0, 1]])); b.cable("plain", 0x242428, [[0.62, -0.03, 0.3], [1.2, -0.05, 0.42], [2.4, -0.03, 0.42]], 0.008, 4, 5);
          });
        }, PI / 8);
        // oval high-gain dish on a tripod, tilted, white face; helix feed on legs
        b.at([-0.1, 0.42, -0.02], [0.2, 0.5, 0.35], () => { b.at([0, 0.02, 0], null, () => b.dish("paint", 0xeff0ec, 0.5, 0.12, { back: 0xb9bcc1, backKind: "metal", rim: 0xc6c9ce, rimKind: "metal", seg: 64 }), [1.17, 1, 0.64]); b.ring(4, () => b.tube("metal", 0xb7babf, [0.32, 0.06, 0], [0.02, 0.36, 0], 0.007, 6), PI / 4); b.at([0, 0.36, 0], null, () => { b.cyl("metal", 0xb8bbc0, 0.05, 0.05, 0.02, 24); b.at([0, -0.05, 0], null, () => b.cyl("metal", 0xc6b582, 0.022, 0.03, 0.09, 16)); }); b.at([0, -0.03, 0], null, () => b.cyl("metal", 0xa7aab0, 0.09, 0.12, 0.05, 24)); });
        for (const [x, z] of [[-0.35, 0.1], [0.12, 0.18], [-0.1, -0.24]]) b.tube("metal", 0xb9bcc2, [x * 1.1, 0.26, z * 1.2], [x * 0.8, 0.42, z * 0.8], 0.012, 7);
        // omni mast: smooth waveguide tube with the ionisation chamber and the magnetometer ball
        b.at([0.36, 0.26, 0.3], null, () => { b.lathe("paint", 0xf0eee7, [[0.075, 0], [0.075, 0.03], [0.05, 0.05], [0.05, 2.1], [0, 2.1]], 24); b.at([0, 2.12, 0], null, () => { b.lathe("metal", 0xcfd2d7, [[0.05, 0], [0.05, 0.02], [0.14, 0.05], [0.14, 0.062], [0, 0.07]], 32); b.at([0, 0.11, 0], null, () => b.cyl("metal", 0xb8a878, 0.03, 0.03, 0.08, 14)); });
          b.at([0, 1.66, 0], null, () => { b.cyl("metal", 0xb4b7bd, 0.066, 0.066, 0.08, 20); b.at([0.12, 0.02, 0], null, () => { b.ball("paint", 0xf0eee8, 0.088, 24); b.tube("metal", 0xb0b3b9, [-0.09, -0.01, 0], [-0.04, -0.01, 0], 0.025, 8); }); }); b.at([0, 1.02, 0], null, () => { b.cyl("metal", 0xb4b7bd, 0.066, 0.066, 0.08, 20); b.at([-0.13, 0.03, 0], null, () => { b.ball("polish", 0xd4d7dc, 0.098, 24); b.at([0, -0.1, 0.06], null, () => b.cyl("metal", 0xb9bcc2, 0.012, 0.012, 0.12, 8)); }); });
          for (const a of [0.4, 2.5, 4.6]) b.tube("metal", 0xbabdc3, [0.22 * cos(a), 0, 0.22 * sin(a)], [0.045 * cos(a), 0.6, 0.045 * sin(a)], 0.008, 6); b.cable("plain", 0x2a2a2e, [[0.06, 0.02, 0.03], [0.058, 0.6, 0.02], [0.056, 1.2, 0.02], [0.058, 1.64, 0.02]], 0.007, 4, 4); });
        // scan platform with the television telescope below, midcourse motor on one side
        b.at([0.02, -0.33, 0.02], null, () => { b.cyl("metal", 0xb2b5ba, 0.17, 0.14, 0.1, 28); b.at([0, -0.12, 0], null, () => { b.box("film", 0x585b63, 0.34, 0.16, 0.24, { ch: 0.02 }); b.at([0.05, -0.05, 0.02], [PI - 0.35, 0, 0], () => b.scope("metal", 0xcfd1d5, 0.075, 0.34, { lens: 0x243050 })); b.at([-0.1, -0.05, 0.03], [PI - 0.35, 0, 0], () => b.scope("paint", 0xe4e2da, 0.035, 0.2)); }); });
        b.at([0, 0, 0], [0, PI / 8 * 3, 0], () => { b.at([0.66, -0.02, 0], [0, 0, 1.45], () => { b.bell("metal", 0x9d9184, 0.025, 0.07, 0.12, 22); }); b.at([0.61, 0, 0], null, () => b.box("foil", 0xcfd1d5, 0.05, 0.3, 0.3, { ch: 0.015 })); });
        for (const a of [1.2, 4.3]) b.at([0, 0, 0], [0, a, 0], () => b.at([0.5, 0.3, 0], [0, 0, -0.6], () => b.scope("plain", 0x33353a, 0.03, 0.09)));
        b.at([-0.42, 0.29, 0.34], null, () => b.box("paint", 0xe6e4dc, 0.14, 0.08, 0.12, { ch: 0.01 }));
      }];
      // Mariner 9: same bus family, propulsion module with two big tanks and the orbit engine on top, 1 m dish, scan platform below
      CRAFT.mariner9 = [6.89, (b) => {
        bays(b, 8, 0.64, 0.457, [["polish", 0xc6c9ce, 11], ["polish", 0xc6c9ce, 11], ["metal", 0xd2d4d8], ["polish", 0xc6c9ce, 11]]);
        b.at([0, 0.245, 0], null, () => b.cyl("film", 0x3a3c44, 0.68, 0.64, 0.045, 8)); b.at([0, -0.25, 0], null, () => b.cyl("film", 0x3a3c44, 0.62, 0.68, 0.05, 8));
        b.ring(4, () => b.at([0, 0.2, 0], null, () => {
          wing4(b, 1.2, 2.15, 0.9, 8);
          // outrigger from the bus to the panel hinge
          for (const z of [-1, 1]) { b.tube("metal", 0xc4c7cc, [0.64, 0.02, z * 0.2], [1.2, 0, z * 0.23], 0.018, 8); b.tube("metal", 0xb9bcc2, [0.64, -0.38, z * 0.2], [1.2, -0.02, z * 0.23], 0.013, 7); b.tube("metal", 0xb9bcc2, [0.64, 0.02, -z * 0.2], [1.18, 0, z * 0.21], 0.01, 6); }
          b.at([3.3, 0.03, 0.4], null, () => b.jets(0xa9acb2, 0.045, [[0, 1, 0], [0, -1, 0], [0, 0, 1]])); b.at([3.3, 0.03, -0.4], null, () => b.box("plain", 0x2a2c30, 0.05, 0.04, 0.05)); b.cable("plain", 0x242428, [[0.7, 0.0, 0.3], [1.3, -0.05, 0.42], [3.2, -0.03, 0.42]], 0.008, 4, 5);
        }));
        // propulsion module: truss ring, two 0.76 m tanks in blankets, pressurant bottles, engine through a white heat blanket
        b.at([0, 0.27, 0], null, () => {
          b.cyl("film", 0xd9d8d2, 0.5, 0.42, 0.1, 8);
          for (const z of [-1, 1]) { b.at([0, 0.36, z * 0.37], null, () => { b.ball("foil", 0xd5d3ca, 0.35, 40); b.torus("metal", 0xb4b7bc, 0.352, 0.012, 40, 6); b.at([0, 0.35, 0], null, () => b.cyl("metal", 0xa7aab0, 0.05, 0.04, 0.04, 16)); }); for (const x of [-1, 1]) { b.tube("metal", 0xc4c7cc, [x * 0.42, 0.02, z * 0.12], [x * 0.33, 0.36, z * 0.4], 0.014, 7); b.tube("metal", 0xc4c7cc, [x * 0.3, 0.02, z * 0.5], [x * 0.33, 0.36, z * 0.4], 0.014, 7); } }
          for (const x of [-1, 1]) b.at([x * 0.4, 0.2, 0], null, () => { b.ball("polish", 0xa89a80, 0.13, 24); b.torus("metal", 0x9a9da2, 0.131, 0.006, 24, 5); });
          b.at([0, 0.3, 0], null, () => { b.lathe("foil", 0xdcdad3, [[0.24, -0.2], [0.24, 0.12], [0.13, 0.3], [0.1, 0.3]], 36); b.at([0, 0.33, 0], [PI, 0, 0], () => b.bell("metal", 0x77706a, 0.05, 0.17, 0.34, 40)); b.at([0, 0.31, 0], null, () => b.torus("metal", 0xa9acb1, 0.12, 0.014, 28, 6)); });
          b.cable("metal", 0xb99c68, [[0.4, 0.33, 0], [0.24, 0.52, 0.06], [0.05, 0.62, 0.16], [0, 0.72, 0.34]], 0.011, 5, 6); b.cable("metal", 0xb99c68, [[-0.4, 0.33, 0], [-0.24, 0.52, -0.06], [-0.05, 0.62, -0.16], [0, 0.72, -0.34]], 0.011, 5, 6);
        });
        // antennas: 1 m dish on the rim, horn, and a tall omni mast
        b.at([0, 0, 0], [0, -PI / 4, 0], () => {
          b.at([0.76, 0.42, 0], [0, 0, -0.72], () => { b.dish("paint", 0xf1f0eb, 0.51, 0.16, { back: 0xd2d1ca, rim: 0xc7cacf, rimKind: "metal" }); b.ring(3, () => b.tube("metal", 0xbfc2c8, [0.4, 0.1, 0], [0.03, 0.4, 0], 0.008, 6)); b.at([0, 0.4, 0], null, () => { b.cyl("metal", 0xb8bbc0, 0.06, 0.06, 0.02, 24); b.at([0, -0.05, 0], null, () => b.cyl("metal", 0xc6b582, 0.02, 0.032, 0.1, 16)); }); b.at([0, -0.05, 0], null, () => b.cyl("metal", 0xa7aab0, 0.07, 0.1, 0.08, 24)); });
          for (const z of [-0.14, 0.14]) { b.tube("metal", 0xb9bcc2, [0.6, 0.2, z], [0.72, 0.34, z * 0.4], 0.014, 7); b.tube("metal", 0xb9bcc2, [0.66, -0.15, z], [0.76, 0.34, z * 0.4], 0.012, 7); } });
        b.at([0, 0, 0], [0, PI * 0.75, 0], () => { b.at([0.62, 0.26, 0], null, () => { b.lathe("paint", 0xf0eee7, [[0.06, 0], [0.045, 0.03], [0.045, 1.35], [0, 1.35]], 22); b.at([0, 1.37, 0], null, () => b.lathe("metal", 0xcfd2d7, [[0.045, 0], [0.12, 0.04], [0.12, 0.052], [0, 0.06]], 28)); for (const a of [0.5, 2.6, 4.7]) b.tube("metal", 0xbabdc3, [0.13 * cos(a), 0, 0.13 * sin(a)], [0.04 * cos(a), 0.45, 0.04 * sin(a)], 0.007, 5); }); });
        b.at([0, 0, 0], [0, PI * 1.25, 0], () => b.at([0.66, 0.34, 0], [0, 0, -0.5], () => b.lathe("metal", 0xc6b582, [[0.03, -0.1], [0.03, 0.02], [0.08, 0.16], [0.072, 0.16], [0.024, 0.03]], 24)));
        // scan platform: post, yoke, blanketed box with two cameras, two spectrometers and a radiometer looking sideways
        b.at([0, -0.28, 0], null, () => { b.cyl("metal", 0xb0b3b8, 0.16, 0.12, 0.12, 28); b.at([0, -0.12, 0], null, () => b.cyl("metal", 0x94979d, 0.08, 0.08, 0.16, 20)); b.at([0, -0.32, 0.02], [0.5, 0, 0], () => { b.box("film", 0xe0dfd9, 0.6, 0.26, 0.3, { ch: 0.03 });
          b.at([-0.2, 0, 0.15], [PI / 2, 0, 0], () => b.scope("paint", 0xe9e7e0, 0.1, 0.34, { lens: 0x20304c, seg: 32 })); b.at([0.0, 0.05, 0.15], [PI / 2, 0, 0], () => b.scope("paint", 0xe0ded6, 0.045, 0.16)); b.at([0.0, -0.07, 0.15], [PI / 2, 0, 0], () => b.scope("plain", 0x2b2d32, 0.036, 0.1)); b.at([0.18, 0.0, 0.2], null, () => { b.box("metal", 0xb9a066, 0.18, 0.2, 0.12, { ch: 0.015 }); b.at([0, 0.02, 0.06], [PI / 2, 0, 0], () => b.scope("metal", 0xcfd1d5, 0.05, 0.05)); }); for (const s of [-1, 1]) b.at([s * 0.325, 0.03, 0], null, () => b.box("metal", 0xaeb1b6, 0.03, 0.3, 0.12)); }); });
        b.at([0.3, 0.3, 0.52], [0.6, 0, -0.4], () => b.scope("plain", 0x2e3035, 0.045, 0.16));
      }];
      // Mariner 10: octagonal bus behind a white cloth sunshade, two 2.69 x 0.97 m wings, dish and 5.8 m magnetometer booms, twin telescopes
      CRAFT.mariner10 = [8.4, (b) => {
        bays(b, 8, 0.642, 0.457, [["polish", 0xcaccd1, 11], ["film", 0x33353c], ["polish", 0xcaccd1, 11], ["polish", 0xcaccd1, 11], ["film", 0x33353c]]);
        b.at([0, -0.25, 0], null, () => b.cyl("film", 0x2c2e35, 0.6, 0.68, 0.06, 8));
        // sunshade: cloth umbrella on eight ribs with the engine poking through
        b.at([0, 0.42, 0], null, () => { const R0 = 0.17, R1 = 0.98, y = (r) => 0.1 - 0.17 * (r / R1) ** 2; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU2, d = (i + 1) / 8 * TAU2; let P = null; for (let k = 0; k <= 4; k++) { const r = R0 + (R1 - R0) * k / 4, q = [[r * cos(a), y(r), r * sin(a)], [r * cos((a + d) / 2) * 0.955, y(r) - 0.028 * k / 4, r * sin((a + d) / 2) * 0.955], [r * cos(d), y(r), r * sin(d)]]; if (P) for (const j of [0, 1]) b.poly("film", 0xf5f3ec, [P[j], P[j + 1], q[j + 1], q[j]], 0xc9cace); P = q; } let u = null; for (let k = 0; k <= 4; k++) { const r = R0 + (R1 - R0) * k / 4, q = [r * cos(a), y(r) + 0.004, r * sin(a)]; if (u) b.tube("plain", 0xd6d4cb, u, q, 0.011, 5); u = q; } b.tube("metal", 0xb4b7bd, [0.6 * cos(a), -0.16, 0.6 * sin(a)], [0.8 * cos(a), y(0.8) - 0.02, 0.8 * sin(a)], 0.011, 6); }
          b.at([0, 0.1, 0], null, () => { b.lathe("foil", 0xdfe1e4, [[0.17, 0], [0.13, 0.05], [0.09, 0.05]], 28); b.at([0, 0.02, 0], [PI, 0, 0], () => b.bell("metal", 0x7d756d, 0.032, 0.1, 0.2, 30)); }); });
        // wings on outrigger trusses, tilted a little about their long axis
        for (const s of [0, 1]) b.at([0, 0.2, 0], [0, s * PI, 0], () => { for (const z of [-1, 1]) { b.tube("metal", 0xc4c7cc, [0.62, 0.0, z * 0.24], [1.31, 0, 0], 0.017, 8); b.tube("metal", 0xb9bcc2, [0.62, -0.4, z * 0.2], [1.28, -0.02, 0], 0.013, 7); } b.at([1.3, 0, 0], [0, 0, PI / 2], () => b.cyl("metal", 0x9da0a6, 0.045, 0.045, 0.14, 18));
          b.at([0, 0, 0], [s ? -0.22 : 0.22, 0, 0], () => { b.tube("metal", 0xb4b7bd, [1.3, -0.02, -0.4], [1.3, -0.02, 0.4], 0.016, 8, true); wing4(b, 1.33, 2.69, 0.97, 9, { back: 0xd3d2ca, backKind: "paint" }); b.at([4.04, 0.03, 0.38], null, () => b.jets(0xa9acb2, 0.05, [[0, 1, 0], [0, -1, 0], [0, 0, 1]])); b.at([4.04, 0.03, -0.38], null, () => b.jets(0xa9acb2, 0.05, [[0, 1, 0], [0, -1, 0], [0, 0, -1]])); b.cable("plain", 0x242428, [[1.3, -0.03, 0.3], [2, -0.05, 0.45], [3.9, -0.03, 0.45]], 0.009, 4, 5); }); });
        // 1.37 m dish on a two-joint boom
        b.tube("metal", 0xc8cbd0, [0, -0.1, 0.64], [0, -0.16, 1.22], 0.032, 12); b.tube("metal", 0xb4b7bd, [0.26, -0.18, 0.6], [0, -0.16, 1.18], 0.013, 7); b.tube("metal", 0xb4b7bd, [-0.26, -0.18, 0.6], [0, -0.16, 1.18], 0.013, 7);
        b.at([0, -0.16, 1.24], [PI / 2, 0, 0], () => b.cyl("metal", 0x95989e, 0.06, 0.06, 0.13, 20)); b.at([0, -0.16, 1.24], [0, 0, PI / 2], () => b.cyl("metal", 0x9da0a6, 0.05, 0.05, 0.2, 18));
        b.at([0, -0.16, 1.4], [PI / 2 - 0.35, 0, 0], () => { b.dish("paint", 0xf2f1ec, 0.685, 0.2, { back: 0xdbdad3, rim: 0xc7cacf, rimKind: "metal", seg: 64 }); b.ring(3, () => b.tube("metal", 0xcfd2d6, [0.5, 0.11, 0], [0.04, 0.54, 0], 0.011, 6)); b.at([0, 0.54, 0], null, () => { b.lathe("metal", 0xc3c6cb, [[0, -0.05], [0.04, -0.045], [0.085, 0], [0.085, 0.012], [0, 0.02]], 28); }); b.lathe("metal", 0xb9bcc1, [[0.09, 0.0], [0.05, 0.1], [0.03, 0.1]], 24); b.at([0, -0.06, 0], null, () => b.cyl("metal", 0xaaadb2, 0.07, 0.14, 0.09, 24)); b.ring(8, () => b.tube("metal", 0xb1b4b9, [0.12, -0.03, 0], [0.45, 0.055, 0], 0.01, 5)); });
        // hinged magnetometer boom with two sensors in small sunshades
        b.truss("metal", 0xc4c7cc, [0, 0.05, -0.64], [0, 0.05, -5.0], 0.11, 26, 0.012); b.tube("metal", 0xb4b7bd, [0.24, 0.1, -0.6], [0, 0.05, -1.15], 0.012, 6); b.tube("metal", 0xb4b7bd, [-0.24, -0.1, -0.6], [0, 0.05, -1.15], 0.012, 6);
        for (const z of [-2.75, -5.0]) b.at([0, 0.05, z], null, () => { b.box("film", 0xe9e7df, 0.17, 0.17, 0.2, { ch: 0.03 }); b.at([0, 0.13, 0], null, () => b.box("film", 0xf3f1ea, 0.28, 0.01, 0.28, { ch: 0 })); });
        // scan platform: two long Cassegrain telescopes in black and white sleeves, airglow spectrometer between
        b.at([0, -0.34, 0], null, () => { b.cyl("metal", 0xaaadb2, 0.13, 0.1, 0.14, 24); b.at([0, -0.17, 0], [0.75, 0.25, 0], () => { b.box("film", 0x34363d, 0.5, 0.18, 0.26, { ch: 0.02 }); for (const x of [-0.16, 0.16]) b.at([x, 0.0, -0.32], [PI / 2, 0, 0], () => { b.scope("film", 0xe9e8e2, 0.105, 0.95, { seg: 32, glass: 0.12, lens: 0x27365c }); b.at([0, 0.9, 0], null, () => b.cyl("plain", 0x202126, 0.04, 0.04, 0.02, 20)); for (const y of [0.18, 0.6, 0.9]) b.at([0, y, 0], null, () => b.torus("metal", 0xafb2b7, 0.107, 0.007, 32, 5)); for (const a of [0, 1, 2]) b.at([0, 0.9, 0], [0, a * PI / 1.5, 0], () => b.box("plain", 0x202126, 0.19, 0.012, 0.007, { ch: 0 })); }); b.at([0, -0.12, 0.08], null, () => b.box("metal", 0xb7a673, 0.12, 0.1, 0.34, { ch: 0.012 })); }); });
        // omni antenna boom on the shaded side, plasma sensor boom, infrared radiometer
        b.at([0.42, -0.28, -0.3], null, () => { b.tube("metal", 0xcfd2d7, [0, 0.05, 0], [0.1, -2.5, -0.1], 0.018, 8); b.at([0.1, -2.5, -0.1], [PI, 0, 0], () => { b.lathe("metal", 0xc6c9ce, [[0.03, -0.04], [0.12, 0.04], [0.12, 0.052], [0, 0.06]], 28); b.at([0, 0.1, 0], null, () => b.cyl("paint", 0xeeece4, 0.04, 0.034, 0.1, 16)); }); });
        b.at([0, 0, 0], [0, -2.3, 0], () => { b.tube("metal", 0xc4c7cc, [0.66, -0.05, 0], [1.35, -0.1, 0], 0.015, 7); b.at([1.4, -0.1, 0], null, () => { b.box("film", 0xb98a3c, 0.16, 0.14, 0.16, { ch: 0.02 }); b.at([0, 0.07, 0], null, () => b.scope("metal", 0xc6c9ce, 0.05, 0.05)); }); });
        b.at([0, 0, 0], [0, 0.8, 0], () => b.at([0.72, 0.0, 0], null, () => { b.box("film", 0xe3e2dc, 0.12, 0.2, 0.26, { ch: 0.02 }); b.at([0.06, 0, 0], [0, 0, -PI / 2], () => b.scope("plain", 0x2b2d32, 0.045, 0.05)); }));
      }];
      // Giotto: 1.86 m solar-cell drum, despun 1.47 m dish tilted 44 degrees under a tripod, two-sheet dust shield below
      CRAFT.giotto = [2.9, (b) => {
        const R = 0.93, H = 0.86;
        b.lathe("solar", 0xe4e8ff, [[R, -H / 2], [R, H / 2]], 72, { nu: 9, nv: 1.75 });
        for (const y of [-H / 2, -0.005, H / 2]) b.at([0, y, 0], null, () => b.lathe("metal", 0xc4c7cc, [[R - 0.01, -0.02], [R + 0.012, -0.018], [R + 0.012, 0.018], [R - 0.01, 0.02]], 72)); b.ring(12, () => b.at([R + 0.002, 0, 0], null, () => b.box("metal", 0xaeb1b7, 0.012, H - 0.03, 0.022, { ch: 0 })));
        b.ring(4, () => { b.at([R + 0.006, 0.19, 0], null, () => { b.box("foil", GOLD, 0.02, 0.22, 0.24, { ch: 0.006 }); b.at([0.012, 0, 0], [0, 0, -PI / 2], () => b.scope("metal", 0xb9bcc2, 0.045, 0.03)); }); }, 0.13); b.ring(4, () => b.at([R + 0.02, -0.24, 0], null, () => b.jets(0xa9acb2, 0.05, [[0.3, 0, 1], [0.3, 0, -1]])), 0.7);
        // top deck: gold blankets, boxes, star mapper
        b.at([0, H / 2 + 0.03, 0], null, () => { b.lathe("foil", 0xd9a24a, [[R - 0.02, -0.03], [R - 0.03, 0.02], [0.3, 0.05], [0.24, 0.05]], 64); b.ring(5, (i) => b.at([0.68, 0.07, 0], null, () => b.box(["foil", "paint", "film"][i % 3], [GOLD, 0xe6e4dc, 0x3a3c43][i % 3], 0.2, 0.1, 0.3, { ch: 0.015 })), 0.5); b.at([0.45, 0.05, -0.55], [0, 0, 0], () => b.scope("plain", 0x2e3035, 0.06, 0.2)); });
        // despun antenna: bearing, elbow, dish turned towards Earth, feed on struts
        b.at([0, H / 2 + 0.08, 0], null, () => { b.lathe("metal", 0xb7babf, [[0.2, 0], [0.2, 0.05], [0.13, 0.08], [0.13, 0.16], [0.16, 0.18], [0.16, 0.24], [0, 0.26]], 40); b.at([0, 0.32, 0], null, () => b.box("metal", 0xa9acb2, 0.16, 0.2, 0.22, { ch: 0.02 }));
          b.at([-0.1, 0.56, 0], [0, 0, -0.773], () => { b.dish("paint", 0xf3f2ed, 0.735, 0.24, { back: 0x2e3036, backKind: "film", rim: 0xd4d6da, rimKind: "metal", seg: 72, n: 11, t: 0.02 }); b.ring(6, () => { b.tube("metal", 0x9fa2a8, [0.1, -0.05, 0], [0.55, 0.1, 0], 0.013, 6); }); b.at([0, -0.05, 0], null, () => b.cyl("metal", 0xaeb1b6, 0.12, 0.16, 0.08, 28)); b.ring(3, () => b.tube("metal", 0xe2e2de, [0.52, 0.12, 0], [0.05, 0.5, 0], 0.01, 7)); b.at([0, 0.5, 0], null, () => { b.cyl("metal", 0xc6c9ce, 0.075, 0.075, 0.03, 28); b.at([0, -0.06, 0], null, () => b.cyl("metal", 0xc7b27a, 0.03, 0.05, 0.09, 20)); }); b.lathe("metal", 0xc7b27a, [[0.045, 0], [0.03, 0.15], [0.022, 0.15]], 20); }); });
        // tripod over the dish, low-gain antenna and magnetometers on top
        const top = 1.86; b.ring(3, (i) => { b.tube("plain", 0x34363c, [0.86, H / 2 + 0.03, 0], [0.05, top, 0], 0.021, 10); b.at([0.86, H / 2 + 0.03, 0], null, () => b.box("metal", 0xb4b7bc, 0.09, 0.06, 0.09, { ch: 0.01 })); if (i < 2) b.at([0.43, 1.2, 0], [0, 0, 0.62], () => b.cyl("foil", GOLD, 0.045, 0.045, 0.14, 18, { ch: 0.01 })); }, 0.55);
        b.at([0, top, 0], null, () => { b.cyl("metal", 0xb8bbc0, 0.09, 0.09, 0.03, 28); b.at([0, 0.09, 0], null, () => b.cyl("paint", 0xf0eee6, 0.045, 0.055, 0.15, 24, { ch: 0.012 })); b.at([0, 0.18, 0], null, () => b.cyl("metal", 0xc8cbd0, 0.075, 0.03, 0.03, 24)); });
        // experiment platform below the drum, boxes looking past the shield, then the Kevlar and aluminium sheets
        b.at([0, -H / 2 - 0.02, 0], null, () => { b.lathe("foil", 0xc98f3e, [[0.3, -0.14], [0.82, -0.13], [0.86, 0.0]], 64); b.ring(7, (i) => b.at([0.88, -0.07, 0], null, () => { b.box(["foil", "film", "metal"][i % 3], [GOLD, 0x32343b, 0xc0c3c8][i % 3], 0.16, 0.13, [0.24, 0.17, 0.2][i % 3], { ch: 0.012 }); b.at([0.08, 0, 0], [0, 0, -PI / 2], () => b.scope("plain", 0x2a2c31, 0.035, 0.05)); }), 0.2); });
        b.at([0, -H / 2 - 0.2, 0], null, () => { b.lathe("film", 0xc7a55c, [[0.17, -0.02], [0.9, -0.02], [0.92, -0.005], [0.92, 0.012], [0.9, 0.02], [0.17, 0.02]], 72); b.ring(12, () => b.tube("metal", 0xbdc0c6, [0.84, -0.02, 0], [0.84, -0.22, 0], 0.011, 6)); b.at([0, -0.23, 0], null, () => b.lathe("metal", 0xe0e2e6, [[0.19, -0.004], [0.95, -0.004], [0.96, 0.001], [0.95, 0.006], [0.19, 0.006]], 72)); b.at([0, -0.234, 0], null, () => { for (const r of [0.45, 0.72]) b.torus("metal", 0xa5a8ae, r, 0.003, 64, 4); }); });
        b.at([0, -H / 2 - 0.18, 0], null, () => b.bell("metal", 0x6f6a64, 0.05, 0.16, 0.34, 36));
      }];
      // Hipparcos: hexagonal body in blankets, payload shade with two telescope baffles 58 degrees apart, three panels round the base
      CRAFT.hipparcos = [5.2, (b) => {
        const R = 0.98; b.at([0, -0.62, 0], null, () => {
          b.cyl("film", 0xd4d3cc, R, R, 0.8, 6, { ch: 0.03 });
          b.ring(6, (i) => { b.at([R * cos(PI / 6) + 0.008, 0, 0], null, () => { b.box(i & 1 ? "metal" : "paint", i & 1 ? 0xd7d9dd : 0xf2f1ec, 0.02, 0.64, 0.74, { ch: 0.006 }); b.at([0.012, 0, 0], [0, PI / 2, 0], () => { if (i & 1) { for (const x of [-0.18, 0.18]) for (const y of [-0.16, 0.16]) b.at([x, y, 0], null, () => b.box("polish", 0xc9d0dc, 0.33, 0.29, 0.008, { ch: 0.002 })); } else { b.at([0.12, 0.08, 0.02], null, () => b.box("film", 0x3a3c43, 0.24, 0.2, 0.05, { ch: 0.01 })); b.at([-0.22, -0.16, 0.02], null, () => b.box("metal", 0xb6b9bf, 0.14, 0.12, 0.05, { ch: 0.01 })); } }); }); });
          for (const y of [-0.41, 0.41]) b.at([0, y, 0], null, () => b.cyl("metal", 0xbdc0c6, R + 0.02, R + 0.02, 0.03, 6));
          b.ring(6, () => b.at([R + 0.01, -0.3, 0], null, () => b.jets(0xa9acb2, 0.05, [[0, 0, 1], [0, 0, -1], [0.4, -1, 0]])), PI / 6);
        });
        // shade structure over the payload: amber blanket, taped seams
        b.lathe("foil", 0xc98a35, [[0.93, -0.2], [0.93, 0.62], [0.72, 0.92], [0, 0.95]], 6); b.lathe("metal", 0xc9ccd1, [[0.95, -0.21], [0.95, -0.17]], 6);
        b.ring(6, () => { b.tube("film", 0xe0b565, [0.935, -0.18, 0], [0.935, 0.62, 0], 0.014, 5); b.tube("film", 0xe0b565, [0.935, 0.62, 0], [0.722, 0.925, 0], 0.014, 5); b.at([0.81, 0.2, 0], [0, 0, 0], () => 0); }, PI / 6);
        b.ring(6, () => { for (const y of [0.08, 0.36]) b.at([0.93 * cos(PI / 6) + 0.003, y, 0], null, () => b.box("film", 0xd9ab58, 0.006, 0.022, 0.9, { ch: 0 })); });
        // baffles: tapered round hoods with rings and a black inside
        for (const s of [-1, 1]) b.at([0, 0.3, 0], [0, -PI / 2 + s * 0.506, 0], () => b.at([0.62, 0.0, 0], [0, 0, -PI / 2], () => {
          b.lathe("foil", 0xd5d7db, [[0.24, 0], [0.31, 0.7]], 44); b.lathe("metal", 0xc4c7cc, [[0.31, 0.69], [0.325, 0.695], [0.325, 0.72], [0.3, 0.722]], 44); b.lathe("plain", 0x0c0d11, [[0.3, 0.722], [0.255, 0.37], [0, 0.36]], 44); for (let k = 3; k < 5; k++) b.lathe("plain", 0x17181d, [[0.2 + k * 0.018, 0.1 + k * 0.13], [0.17 + k * 0.018, 0.1 + k * 0.13]].reverse(), 40); for (const y of [0.25, 0.48]) b.at([0, y, 0], null, () => b.torus("metal", 0xafb2b8, 0.241 + y * 0.1, 0.008, 44, 5));
        }));
        // three deployed panels, hinged at the lower deck, cells up
        b.ring(3, () => b.at([0, -0.98, 0], null, () => { b.at([1.94, 0, 0], null, () => { b.solar(1.69, 1.19, 40, 28, { split: 4, splitz: 2, t: 0.024, back: 0x2f3137, ribs: 3, ribsx: 0, rib: 0x4b4d54, tint: 0xe2e6ff }); }); for (const z of [-0.32, 0.32]) { b.at([1.06, 0.0, z], [PI / 2, 0, 0], () => b.cyl("metal", 0x9fa2a8, 0.035, 0.035, 0.12, 14)); b.at([0.96, 0.02, z], null, () => b.box("metal", 0xb4b7bc, 0.2, 0.03, 0.08, { ch: 0.006 })); } b.cable("plain", 0x202024, [[0.92, 0.12, 0.1], [1.05, 0.05, 0.12], [1.16, 0.02, 0.14]], 0.01, 5, 4); }), PI / 6 + 0);
        // antennas above and below, apogee motor, sun sensors
        b.at([0, 0.95, 0], null, () => { b.lathe("metal", 0xc6c9ce, [[0.13, 0], [0.13, 0.03], [0.05, 0.05], [0.05, 0.3]], 28); b.at([0, 0.38, 0], null, () => b.cyl("paint", 0xf2f0e9, 0.075, 0.075, 0.18, 28, { ch: 0.02 })); b.at([0, 0.49, 0], null, () => b.cyl("metal", 0xbfc2c7, 0.05, 0.02, 0.04, 20)); for (const a of [0.4, 2.5, 4.6]) b.at([0.45 * cos(a), 0.0, 0.45 * sin(a)], null, () => b.scope("plain", 0x33353a, 0.035, 0.1)); });
        b.at([0, -1.03, 0], null, () => { b.lathe("foil", 0xc9ccd1, [[0.26, -0.06], [0.86, 0.0]], 6); b.at([0, 0.03, 0], null, () => b.bell("metal", 0x77716a, 0.07, 0.24, 0.42, 44)); b.at([0, -0.05, 0], null, () => b.torus("metal", 0xa6a9ae, 0.26, 0.016, 40, 6)); for (const s of [-1, 1]) b.at([s * 0.58, -0.05, 0.1], [PI, 0, 0], () => { b.cyl("metal", 0xb9bcc1, 0.03, 0.03, 0.12, 12); b.at([0, 0.14, 0], null, () => b.cyl("paint", 0xf2f0e9, 0.05, 0.05, 0.16, 22, { ch: 0.012 })); }); });
      }];
      // COBE: helium dewar and six microwave horns inside a flared shield, three double-sided wings standing edge-on to the spin axis
      CRAFT.cobe = [8.53, (b) => {
        // lower half: twelve-sided bus with equipment boxes
        b.at([0, -1.35, 0], null, () => { b.cyl("film", 0xcbccca, 1.02, 1.02, 1.6, 12, { ch: 0.03 }); for (const y of [-0.78, 0, 0.78]) b.at([0, y, 0], null, () => b.cyl("metal", 0xb9bcc2, 1.05, 1.05, 0.05, 12)); b.ring(12, (i) => { for (const y of [-0.39, 0.39]) b.at([1.0, y, 0], null, () => { const k = (i * 5 + (y > 0 ? 3 : 0)) % 7; b.box(["paint", "foil", "metal", "film", "paint", "foil", "metal"][k], [0xf2f1ec, GOLD, 0xc9ccd1, 0x35373e, 0xe2e0d8, 0xd8dade, 0xb6b9bf][k], [0.16, 0.1, 0.22, 0.12, 0.2, 0.08, 0.14][k], [0.6, 0.55, 0.42, 0.6, 0.5, 0.62, 0.36][k], [0.42, 0.38, 0.34, 0.4, 0.3, 0.44, 0.4][k], { ch: 0.02 }); }); }); });
        b.at([0, -2.2, 0], null, () => { b.lathe("foil", 0xc9ccd0, [[0.0, -0.12], [0.55, -0.1], [0.98, 0.02]], 48); b.at([0, -0.06, 0], null, () => b.torus("metal", 0xa9acb2, 0.8, 0.035, 48, 7)); });
        // truss between the bus and the dewar; dewar with girth rings
        b.ring(8, () => { b.tube("metal", 0xc0c3c8, [0.95, -0.55, 0], [0.88 * cos(0.39), -0.2, 0.88 * sin(0.39)], 0.03, 7); b.tube("metal", 0xc0c3c8, [0.95 * cos(0.785), -0.55, 0.95 * sin(0.785)], [0.88 * cos(0.39), -0.2, 0.88 * sin(0.39)], 0.03, 7); });
        b.lathe("foil", 0xd7d9dc, [[0.5, -0.45], [0.92, -0.22], [0.92, 1.35], [0.78, 1.62], [0.52, 1.7]], 56); for (const y of [-0.1, 0.55, 1.2]) b.at([0, y, 0], null, () => b.torus("metal", 0xb4b7bc, 0.925, 0.018, 56, 6));
        b.lathe("metal", 0xd3d5d9, [[0.52, 1.7], [0.52, 1.95], [0.47, 1.95]], 44); b.lathe("plain", 0x101116, [[0.47, 1.95], [0.44, 1.55], [0, 1.52]], 44);
        b.at([0.12, 1.52, 0], null, () => b.lathe("polish", 0xcdb67c, [[0.06, 0], [0.09, 0.2], [0.21, 0.42], [0.2, 0.42], [0.08, 0.2], [0.04, 0.02]], 32)); b.at([-0.25, 1.52, 0], [0, 0, 0.3], () => b.scope("polish", 0xc8cbd0, 0.13, 0.34, { glass: 0.5, lens: 0x30405c }));
        // three radiometer boxes with pairs of horns, 120 degrees apart
        b.ring(3, (i) => b.at([1.08, 1.32, 0], null, () => { b.box("film", [0xe9e8e2, 0xdfddd5, 0xe9e8e2][i], 0.36, 0.52, 0.66, { ch: 0.03 }); for (const s of [-1, 1]) b.at([0, 0.24, s * 0.18], [s * 0.42, 0, 0], () => { const r = [0.12, 0.09, 0.07][i]; b.lathe("metal", 0xcab27a, [[r * 0.4, 0], [r, 0.26], [r * 0.9, 0.26]], 28); b.lathe("plain", 0x17181c, [[r * 0.9, 0.26], [r * 0.3, 0.02], [0, 0.02]], 28); }); b.at([0.19, -0.05, 0], null, () => b.box("metal", 0xb7bac0, 0.05, 0.3, 0.4, { ch: 0.01 })); }), 0.5);
        // sun and Earth shield: pleated cone on twelve ribs, silver outside, white inside
        { const n = 24, r0 = 1.18, r1 = 2.05, y0 = -0.35, y1 = 2.15, P = (i, k) => { const a = i / n * TAU2, d = (i & 1 ? -0.055 : 0.02) * (0.5 + k * 0.5), r = r0 + (r1 - r0) * k + d; return [r * cos(a), y0 + (y1 - y0) * k + (i & 1 && k === 1 ? -0.07 : 0), r * sin(a)]; };
          for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { b.off = [i * 0.37, k * 0.67]; const q = [P(i + 1, k / 4), P(i, k / 4), P(i, (k + 1) / 4), P(i + 1, (k + 1) / 4)]; b.poly("foil", 0xe1e3e6, [q[0], q[1], q[2]]); b.poly("foil", 0xe1e3e6, [q[0], q[2], q[3]]); b.poly("sheet", 0xe9e6dc, [q[2], q[1], q[0]]); b.poly("sheet", 0xe9e6dc, [q[3], q[2], q[0]]); }
          b.off = [0, 0];
          for (let i = 0; i < n; i += 2) { b.tube("metal", 0xb9bcc1, P(i, 0), P(i, 1), 0.021, 6); b.tube("metal", 0xb9bcc1, [0.94 * cos(i / n * TAU2), -0.32, 0.94 * sin(i / n * TAU2)], P(i, 0), 0.018, 5); } for (let i = 0; i < n; i++) b.tube("metal", 0xc6c9ce, P(i, 1), P(i + 1, 1), 0.013, 5); }
        // wings: three hinged panels each, cells on both faces
        b.ring(3, () => { b.at([1.35, -1.35, 0], null, () => { for (const y of [-0.55, 0.55]) { b.tube("metal", 0xb9bcc2, [-0.36, y * 1.2, 0.2], [0.1, y, 0], 0.03, 7); b.tube("metal", 0xb9bcc2, [-0.36, y * 1.2, -0.2], [0.1, y, 0], 0.03, 7); b.tube("metal", 0xb9bcc2, [-0.36, y * 0.4, 0], [0.1, y, 0], 0.022, 6); } });
          for (let k = 0; k < 3; k++) b.at([1.93 + k * 0.945, -1.35, 0], [PI / 2, 0, 0], () => { const w = 0.91, h = 1.75, o = { t: 0.03, edge: 0.04, split: 1, splitz: 2, tint: 0xe2e6ff, gap: 0.035 }; b.at([0, 0.012, 0], null, () => b.solar(w, h, 14, 26, o)); b.at([0, -0.012, 0], [PI, 0, 0], () => b.solar(w, h, 14, 26, o)); for (const z of [-0.6, 0.6]) b.at([-w / 2 - 0.018, 0, z], [PI / 2, 0, 0], () => b.cyl("metal", 0x9da0a6, 0.03, 0.03, 0.14, 10)); }); }, 0.5);
        // antenna mast below with two omni antennas, momentum wheel housings, sensors
        b.at([0, -2.3, 0], null, () => { b.cyl("metal", 0xb1b4b9, 0.09, 0.13, 0.12, 20); b.tube("metal", 0xc9ccd1, [0, 0, 0], [0, -0.75, 0], 0.03, 10); b.at([0, -0.78, 0], null, () => b.cyl("metal", 0xc4c7cc, 0.16, 0.16, 0.02, 32)); b.at([0, -0.89, 0], null, () => b.lathe("paint", 0xf3f1ea, [[0, -0.15], [0.05, -0.14], [0.09, -0.08], [0.09, 0.1]], 28)); b.at([0, -0.4, 0], null, () => b.cyl("paint", 0xf3f1ea, 0.07, 0.07, 0.15, 24, { ch: 0.015 })); for (const a of [0.3, 2.4, 4.5]) b.tube("metal", 0xb0b3b8, [0.4 * cos(a), 0.1, 0.4 * sin(a)], [0.03, -0.35, 0], 0.014, 6); });
      }];
      // the pair of Japanese asteroid samplers: 1.0 x 1.6 m boxes, each wing three panels in a row along the body's short side (an H from above)
      function samplerBus(b, H, foil, o) {
        const W = 1.6, D = 1.0; b.box("foil", foil, W, H, D, { ch: 0.03, faces: { py: ["foil", o.top || foil] } });
        // blanket seams and corner strips
        for (const s of [-1, 1]) for (const t of [-1, 1]) { b.at([s * W / 2, 0, t * D / 2], null, () => b.box("plain", o.seam, 0.035, H * 0.98, 0.035, { ch: 0.008 })); b.at([0, s * H / 2, t * D / 2], null, () => b.box("plain", o.seam, W * 0.98, 0.03, 0.03, { ch: 0.008 })); b.at([s * W / 2, t * H / 2, 0], null, () => b.box("plain", o.seam, 0.03, 0.03, D * 0.98, { ch: 0.008 })); }
        // wings: yoke, hinge line, three panels each
        for (const s of [0, 1]) b.at([0, H / 2 - 0.12, 0], [0, s * PI, 0], () => { b.at([W / 2 + 0.03, 0, 0], null, () => { b.box("metal", 0xb4b7bc, 0.08, 0.16, 0.3, { ch: 0.012 }); b.at([0.06, 0, 0], [0, 0, PI / 2], () => b.cyl("metal", 0x9b9ea4, 0.055, 0.055, 0.08, 20)); });
          const x1 = W / 2 + 0.74; for (const z of [-1, 1]) b.tube("plain", 0x2f3136, [W / 2 + 0.1, 0, z * 0.06], [x1, 0, z * 0.5], 0.024, 8); b.tube("plain", 0x2f3136, [W / 2 + 0.42, 0, -0.28], [W / 2 + 0.42, 0, 0.28], 0.018, 7); b.tube("plain", 0x2f3136, [x1, 0, -0.62], [x1, 0, 0.62], 0.02, 7, true);
          b.at([x1 + 0.71, 0, 0], null, () => { for (const k of [-1, 0, 1]) b.at([0, 0, k * 1.425], null, () => b.solar(1.36, 1.39, 24, 24, { split: 2, splitz: 3, t: 0.026, edge: 0.04, gap: 0.022, frame: 0xc8b98c, frameKind: "film", back: 0x26272b, ribs: 0, tint: o.tint })); for (const z of [-0.712, 0.712]) for (const x of [-0.45, 0.45]) b.at([x, -0.006, z], [0, 0, PI / 2], () => b.cyl("metal", 0xa7aab0, 0.02, 0.02, 0.14, 10)); });
          b.cable("plain", 0x1c1c20, [[W / 2 + 0.05, 0.05, 0.1], [W / 2 + 0.3, 0.03, 0.2], [x1 + 0.05, 0.02, 0.42]], 0.012, 5, 4); });
        // twelve attitude thrusters: corners and edges
        for (const x of [-1, 1]) for (const z of [-1, 1]) for (const y of [-1, 1]) b.at([x * 0.72, y * (H / 2 - 0.05), z * (D / 2 + 0.03)], null, () => b.jets(0x9fa2a8, 0.065, [[x * 0.5, y * 0.9, z * 0.6]])); 
      }
      const ionDeck = (b, y, o) => b.at([0, y, -0.5], [0, PI, 0], () => {   // four round grids on a gimballed plate
        b.at([0, 0, 0.03], null, () => b.box("film", 0x2b2d33, 0.84, 0.66, 0.05, { ch: 0.02 })); b.at([0, 0, 0.1], [0.06, 0, 0], () => { b.box("metal", 0xc0c3c8, 0.66, 0.54, 0.05, { ch: 0.03 });
          for (const x of [-0.155, 0.155]) for (const v of [-0.125, 0.125]) b.at([x, v, 0.025], [PI / 2, 0, 0], () => { b.lathe("metal", 0xd2d4d8, [[0.108, 0], [0.108, 0.07], [0.098, 0.085], [0.074, 0.085]], 36); b.lathe("plain", 0x4a4238, [[0.074, 0.085], [0.074, 0.055], [0, 0.066]], 36); for (const r of [0.025, 0.05]) b.at([0, 0.066, 0], null, () => b.torus("metal", 0x776a58, r, 0.0035, 28, 4)); b.at([0.12, 0.05, 0.05], [0, 0, -0.4], () => { b.cyl("metal", 0xb9ab90, 0.021, 0.017, 0.09, 12); }); });
          for (const s of [-1, 1]) b.at([s * 0.34, 0, 0], null, () => b.box("metal", 0x8c8f95, 0.05, 0.22, 0.1, { ch: 0.012 })); }); });
      const horn = (b, x, y, z, L, c, r = 0.105) => b.at([x, y, z], null, () => {   // sampler: motor box, ribbed cloth tube, flared metal mouth
        b.at([0, -0.03, 0], null, () => b.cyl("metal", 0xb9bcc1, 0.16, 0.18, 0.08, 32)); const p = [], n = 13; for (let i = 0; i <= n; i++) { const k = i / n; p.push([r * (0.8 + 0.22 * k) + (i & 1 ? 0.009 : 0), -0.07 - (L - 0.3) * k]); } b.lathe("film", c, p.slice().reverse(), 36); for (let i = 1; i < 5; i++) b.at([0, -0.07 - (L - 0.3) * i / 5, 0], null, () => b.torus("metal", 0xa9acb2, r * (0.81 + 0.044 * i) + 0.01, 0.007, 36, 5));
        const y0 = -0.07 - (L - 0.3); b.lathe("metal", 0xd4d6da, [[r * 1.72, y0 - 0.23], [r * 1.72, y0 - 0.21], [r * 1.04, y0]], 40); b.lathe("plain", 0x2a2b30, [[r * 0.98, y0], [r * 1.66, y0 - 0.21], [r * 1.66, y0 - 0.23]], 40); b.lathe("metal", 0xb1b4b9, [[r * 1.66, y0 - 0.23], [r * 1.72, y0 - 0.23]], 40);
        for (const a of [0.3, 2.4, 4.5]) b.tube("metal", 0xb1b4b9, [0.15 * cos(a), -0.04, 0.15 * sin(a)], [r * 1.05 * cos(a), y0 * 0.6, r * 1.05 * sin(a)], 0.007, 5); });
      const capsule = (b, x, y) => b.at([x, y, 0.5], [PI / 2, 0, 0], () => { b.cyl("metal", 0xb4b7bc, 0.25, 0.23, 0.04, 40); b.lathe("film", 0xa9814e, [[0.2, 0.02], [0.205, 0.06], [0.17, 0.13], [0.1, 0.17], [0, 0.185]], 44); b.torus("metal", 0x84878d, 0.215, 0.012, 40, 6); });
      CRAFT.hayabusa = [5.72, (b) => {
        const H = 1.1; samplerBus(b, H, 0xd49a3c, { seam: 0xa8742c, tint: 0xe6e9ff }); ionDeck(b, 0.05);
        // 1.6 m dish on a short cone, feed on a tripod
        b.at([0, H / 2 + 0.1, 0], null, () => { b.dish("paint", 0xf4f3ee, 0.8, 0.27, { back: 0xd9d8d1, rim: 0xd6d8dc, rimKind: "metal", seg: 72, n: 11, t: 0.022 }); b.lathe("film", 0x35373d, [[0.3, -0.1], [0.22, 0.0]], 32); b.ring(6, () => b.tube("plain", 0x3a3c42, [0.42, -0.1, 0], [0.55, 0.1, 0], 0.012, 6)); b.ring(3, () => b.tube("plain", 0xe8e6de, [0.6, 0.15, 0], [0.05, 0.6, 0], 0.011, 7), 0.5); b.at([0, 0.6, 0], null, () => { b.lathe("paint", 0xeceae2, [[0, -0.07], [0.05, -0.06], [0.09, 0], [0.09, 0.02], [0, 0.03]], 32); b.at([0, 0.07, 0], null, () => b.cyl("paint", 0xf0eee6, 0.03, 0.04, 0.09, 16)); }); b.lathe("metal", 0xc6b27c, [[0.06, 0], [0.04, 0.14], [0.03, 0.14]], 22); });
        horn(b, 0.3, -H / 2, 0.1, 1.02, 0xe9e7df); capsule(b, -0.35, 0.1);
        // earthward side of the box: star tracker, spectrometers, camera, laser altimeter, target markers
        b.at([0.42, 0.18, 0.5], null, () => { b.box("film", 0x2d2f35, 0.34, 0.3, 0.12, { ch: 0.02 }); b.at([0.05, 0.04, 0.06], [PI / 2 - 0.4, 0, 0], () => b.scope("plain", 0x26282c, 0.075, 0.18, { lens: 0x28345c })); }); b.at([0.4, -0.24, 0.5], null, () => { b.box("metal", 0xb9bcc2, 0.38, 0.22, 0.1, { ch: 0.015 }); });
        b.at([-0.35, -H / 2, 0.12], [PI, 0, 0], () => { b.box("paint", 0xe9e7df, 0.36, 0.1, 0.3, { ch: 0.012 }); b.at([-0.08, 0.05, 0], null, () => b.scope("metal", 0xc5c8cd, 0.075, 0.1, { lens: 0x3a2850 })); b.at([0.1, 0.05, 0.03], null, () => b.scope("plain", 0x26282c, 0.04, 0.07)); });
        for (const [x, z] of [[-0.62, -0.25], [-0.05, -0.32], [0.62, -0.28]]) b.at([x, -H / 2 - 0.05, z], null, () => { b.ball("polish", 0xe3e5e8, 0.06, 20); b.torus("metal", 0x8b8e94, 0.062, 0.006, 20, 4); });
        for (const s of [-1, 1]) b.at([s * 0.66, H / 2 + 0.02, 0.36], null, () => { b.cyl("metal", 0xb9bcc2, 0.03, 0.03, 0.08, 12); b.at([0, 0.07, 0], null, () => b.cyl("paint", 0xf2f0e8, 0.055, 0.04, 0.05, 20)); });
      }];
      CRAFT.hayabusa2 = [6.05, (b) => {
        const H = 1.25; samplerBus(b, H, 0xdfb25c, { seam: 0xb98a3c, top: 0x3b3d44, tint: 0xd9deff }); ionDeck(b, 0.08);
        // two flat slot-array antennas on the top deck, mushroom antenna between them, steerable horn on a gold ball
        for (const [x, z, R] of [[-0.4, 0.02, 0.45], [0.46, -0.04, 0.39]]) b.at([x, H / 2 + 0.09, z], null, () => { b.cyl("metal", 0xc4c7cc, R, R, 0.028, 64, { ch: 0.006 }); b.at([0, 0.016, 0], null, () => { b.lathe("paint", 0xeff0ee, [[R * 0.97, 0], [R * 0.97, 0.004], [0, 0.006]], 64); for (let k = 1; k < 7; k++) b.at([0, 0.005, 0], null, () => b.torus("plain", 0xb9bdc4, R * 0.95 * k / 7, 0.0022, 48, 3)); b.at([0, 0.008, 0], null, () => b.cyl("metal", 0xc2a96a, 0.03, 0.025, 0.012, 18)); }); b.ring(6, () => b.tube("metal", 0xa6a9af, [R * 0.7, -0.09, 0], [R * 0.6, -0.01, 0], 0.012, 6)); });
        b.at([0.02, H / 2, 0.36], null, () => { b.cyl("metal", 0xb9bcc2, 0.025, 0.03, 0.14, 12); b.at([0, 0.1, 0], null, () => b.lathe("paint", 0xf2f0e8, [[0, -0.02], [0.06, -0.02], [0.065, 0.0], [0.045, 0.035], [0, 0.045]], 24)); });
        b.at([-0.06, H / 2 + 0.02, -0.42], null, () => { b.cyl("metal", 0x9fa2a8, 0.07, 0.07, 0.05, 20); b.at([0, 0.12, 0], null, () => { b.ball("foil", GOLD, 0.095, 24); b.at([0, 0, 0], [0.4, 0, -0.9], () => { b.lathe("plain", 0x26272b, [[0.03, 0.08], [0.03, 0.12], [0.06, 0.24], [0.054, 0.24]], 22); b.lathe("plain", 0x101114, [[0.054, 0.24], [0.025, 0.1], [0, 0.1]], 22); }); }); }); b.at([-0.7, H / 2 + 0.05, 0.4], null, () => b.box("plain", 0x35508a, 0.08, 0.09, 0.08, { ch: 0.012 }));
        horn(b, 0.3, -H / 2, 0.12, 1.05, 0xe9e7df, 0.1); capsule(b, -0.35, 0.02);
        // capsule side: star trackers, near-infrared spectrometer, laser altimeter
        for (const x of [0.12, 0.34]) b.at([x, 0.42, 0.5], [PI / 2 - 0.55, 0, x < 0.2 ? 0.25 : -0.25], () => { b.scope("plain", 0x2a2c30, 0.07, 0.2, { lens: 0x24305c }); b.at([0, 0.04, 0], null, () => b.cyl("metal", 0xb4b7bc, 0.09, 0.09, 0.03, 22)); }); b.at([0.36, 0.06, 0.53], null, () => { b.box("metal", 0xa7aab0, 0.5, 0.3, 0.1, { ch: 0.015 }); b.at([-0.13, 0, 0.05], null, () => b.box("plain", 0x44464c, 0.16, 0.2, 0.02)); }); b.at([-0.05, -0.38, 0.52], null, () => { b.box("film", 0x292b31, 0.32, 0.26, 0.1, { ch: 0.015 }); b.at([0.05, 0, 0.05], [PI / 2, 0, 0], () => b.scope("metal", 0xb9bcc1, 0.08, 0.05, { lens: 0x3a2850 })); });
        // underside: impactor can, lander, rover boxes, target markers, cameras
        b.at([-0.42, -H / 2, 0.02], [PI, 0, 0], () => { b.lathe("metal", 0xb1b4b9, [[0.19, 0], [0.19, 0.04], [0.15, 0.06], [0.15, 0.2], [0.135, 0.22]], 40); b.lathe("metal", 0xb87345, [[0.135, 0.22], [0.08, 0.195], [0, 0.185]], 40); b.ring(8, () => b.at([0.17, 0.05, 0], null, () => b.cyl("metal", 0x7d8086, 0.01, 0.01, 0.02, 6))); });
        b.at([0.81, -0.34, 0.12], null, () => { b.box("paint", 0xe5e3da, 0.12, 0.28, 0.3, { ch: 0.012 }); b.at([0.062, 0, 0], null, () => b.box("foil", 0xd6d8dc, 0.01, 0.2, 0.22)); }); b.at([-0.02, -H / 2 - 0.09, -0.33], null, () => b.cyl("metal", 0xc4c7cc, 0.1, 0.1, 0.18, 8, { ch: 0.01 }));
        for (let i = 0; i < 5; i++) b.at([-0.68 + i * 0.13 + (i > 2 ? 0.55 : 0), -H / 2 - 0.04, 0.36 - (i & 1) * 0.02], null, () => { b.ball("polish", 0xe3e5e8, 0.05, 18); b.torus("metal", 0x8b8e94, 0.052, 0.006, 18, 4); }); b.at([0.62, -H / 2, -0.2], [PI, 0, 0], () => { b.box("film", 0x2d2f35, 0.24, 0.12, 0.24, { ch: 0.015 }); b.at([0, 0.06, 0.04], null, () => b.scope("plain", 0x26282c, 0.05, 0.1)); b.at([0.0, 0.06, -0.07], null, () => b.scope("metal", 0xb9bcc2, 0.04, 0.06, { lens: 0x4a3a20 })); });
      }];
      // DART: 1.2 x 1.3 x 1.3 m box, two 8.5 m roll-out wings, telescope in front, round flat antenna on top, ion engine behind
      CRAFT.dart = [19, (b) => {
        b.box("foil", 0xc7c9cc, 1.3, 1.3, 1.2, { ch: 0.05, faces: { px: ["film", 0x33353b], nx: ["film", 0x33353b], ny: ["foil", 0xd9a548] } });
        for (const s of [-1, 1]) for (const t of [-1, 1]) { b.at([s * 0.64, 0, t * 0.59], null, () => b.box("metal", 0xb4b7bc, 0.06, 1.3, 0.06, { ch: 0.01 })); b.at([0, s * 0.64, t * 0.59], null, () => b.box("metal", 0xb4b7bc, 1.28, 0.06, 0.06, { ch: 0.01 })); }
        for (const s of [0, 1]) b.at([0, 0.1, 0], [0, s * PI, 0], () => {
          // wing root: gimbal, yoke, fixed bar; then two slit-tube booms, the blanket in bays, the roller at the tip
          b.at([0.72, 0, 0], [0, 0, PI / 2], () => b.cyl("metal", 0x9da0a6, 0.16, 0.13, 0.18, 28)); b.tube("metal", 0xc1c4c9, [0.78, 0, 0], [1.05, 0, 0.98], 0.045, 9); b.tube("metal", 0xc1c4c9, [0.78, 0, 0], [1.05, 0, -0.98], 0.045, 9);
          b.at([1.08, 0, 0], null, () => b.box("metal", 0xd2d4d8, 0.16, 0.12, 2.36, { ch: 0.025 })); const L = 8.1;
          for (const z of [-1.1, 1.1]) { b.tube("plain", 0x26272c, [1.1, 0, z], [1.2 + L, 0, z], 0.06, 12); for (let i = 0; i <= 10; i++) b.at([1.2 + L * i / 10, 0.0, z * 0.955], null, () => b.box("metal", 0xb9bcc1, 0.05, 0.03, 0.1, { ch: 0 })); }
          for (let i = 0; i < 10; i++) b.at([1.2 + L * (i + 0.5) / 10, 0.01 + (i & 1) * 0.012, 0], [0, 0, (i & 1 ? 1 : -1) * 0.012], () => b.solar(L / 10 - 0.03, 2.04, 7, 18, { split: 1, splitz: 3, t: 0.02, edge: 0.03, gap: 0.03, frameKind: "film", frame: 0xb9a878, back: 0xb8843a, backKind: "film", tint: i === 1 && s ? 0xd2c4ff : 0xe0e4ff }));
          b.at([1.32 + L, 0, 0], [PI / 2, 0, 0], () => { b.cyl("metal", 0xd2d4d8, 0.13, 0.13, 2.36, 32, { ch: 0.015 }); for (const y of [-1, 0, 1]) b.at([0, y * 1.1, 0], null, () => b.cyl("metal", 0x8f9298, 0.15, 0.15, 0.05, 28)); });
        });
        // telescope: stepped tube with a door ring and spider, radiator beside it
        b.at([-0.1, 0.12, 0.6], [PI / 2, 0, 0], () => { b.lathe("metal", 0xb3b6bb, [[0.32, 0], [0.32, 0.06], [0.24, 0.1]], 44); b.at([0, 0.08, 0], null, () => b.scope("film", 0x2f3137, 0.2, 0.62, { seg: 44, glass: 0.6, lens: 0x243462, wall: 0.08 })); b.at([0, 0.7, 0], null, () => b.torus("metal", 0xc9ccd1, 0.192, 0.014, 44, 6)); b.at([0, 0.62, 0], null, () => { b.cyl("plain", 0x18191d, 0.06, 0.06, 0.03, 20); for (const a of [0, PI / 1.5, PI / 0.75]) b.at([0, 0, 0], [0, a, 0], () => b.at([0.12, 0, 0], null, () => b.box("plain", 0x18191d, 0.14, 0.02, 0.01, { ch: 0 }))); }); });
        b.at([0.38, -0.3, 0.62], null, () => { b.box("paint", 0xf1f0ea, 0.36, 0.5, 0.05, { ch: 0.012 }); }); b.at([-0.42, -0.38, 0.62], null, () => b.box("film", 0xc99a4a, 0.3, 0.32, 0.08, { ch: 0.015 }));
        for (const x of [0.3, 0.48]) b.at([x, 0.35, 0.58], [PI / 2 - 0.5, 0, x > 0.4 ? -0.4 : 0.1], () => b.scope("plain", 0x33353a, 0.065, 0.26, { lens: 0x24305c }));
        // flat antenna on a two-axis mount; low-gain cones; cubesat box on the side
        b.at([0.06, 0.65, 0], null, () => { b.cyl("metal", 0xa9acb2, 0.14, 0.1, 0.16, 24); b.at([0, 0.17, 0], [0.18, 0, 0.1], () => { b.cyl("metal", 0xb9bcc2, 0.5, 0.5, 0.05, 64, { ch: 0.012 }); b.at([0, 0.026, 0], null, () => { b.lathe("plain", 0xe6dfc9, [[0.48, 0], [0.48, 0.006], [0, 0.008]], 64); for (let k = 1; k < 7; k++) b.at([0, 0.008, 0], null, () => b.torus("plain", 0x8f8a78, 0.47 * k / 7, 0.0045, 48, 3)); }); }); });
        for (const [x, z] of [[-0.5, -0.45], [0.52, 0.42]]) b.at([x, 0.65, z], null, () => { b.cyl("metal", 0xb4b7bc, 0.03, 0.03, 0.16, 10); b.at([0, 0.12, 0], null, () => b.cyl("paint", 0xf0eee6, 0.07, 0.05, 0.09, 20)); });
        b.at([-0.25, -0.1, -0.66], null, () => { b.box("metal", 0xb6b9be, 0.42, 0.62, 0.16, { ch: 0.02 }); b.at([0, 0, -0.082], null, () => b.box("film", 0x2b2d33, 0.32, 0.5, 0.01)); });
        // ion engine below, hydrazine thrusters at the corners
        b.at([0, -0.66, 0], null, () => { b.lathe("metal", 0xc7cacf, [[0.31, -0.26], [0.33, -0.22], [0.3, -0.08], [0.18, 0.02]], 48); b.lathe("metal", 0x9a8a72, [[0, -0.225], [0.2, -0.235], [0.255, -0.25]], 48); b.lathe("metal", 0xb4b7bc, [[0.255, -0.25], [0.31, -0.26]], 48); for (const r of [0.07, 0.14, 0.2]) b.at([0, -0.238, 0], null, () => b.torus("plain", 0x544a3e, r, 0.004, 40, 3)); b.at([0.36, -0.14, 0], [0, 0, 0.3], () => b.cyl("metal", 0xb9ab90, 0.035, 0.05, 0.16, 16)); });
        for (const x of [-1, 1]) for (const z of [-1, 1]) b.at([x * 0.6, -0.68, z * 0.55], null, () => b.jets(0x9fa2a8, 0.1, [[x * 0.4, -1, z * 0.4], [x, 0, 0], [0, 0, z]]));
      }, 2.6];
      // Lucy: tall narrow body between two 7.3 m round fan arrays, 2 m dish towards the Sun side (+z), pointing platform on top
      CRAFT.lucy = [15.8, (b) => {
        b.at([0, -0.5, 0], null, () => { b.box("foil", 0xd6d8db, 1.15, 1.3, 1.3, { ch: 0.05 }); b.at([0, 1.32, 0], null, () => b.box("foil", 0xc3c5c9, 1.05, 1.28, 1.2, { ch: 0.05 })); for (const y of [-0.65, 0.66, 1.97]) b.at([0, y, 0], null, () => b.box("metal", 0xb9bcc2, 1.2, 0.05, 1.34, { ch: 0.012 }));
          for (const s of [-1, 1]) { b.at([s * 0.54, 1.45, -0.05], null, () => b.box("paint", 0xf3f2ed, 0.05, 0.8, 0.9, { ch: 0.012 })); b.at([s * 0.6, -0.1, 0.25], null, () => b.box("film", 0x33353c, 0.07, 0.5, 0.5, { ch: 0.015 })); }
          b.at([0, 1.3, -0.62], null, () => b.box("paint", 0xf3f2ed, 0.8, 0.9, 0.05, { ch: 0.012 })); b.at([0.2, 0.0, -0.68], null, () => b.box("metal", 0xb7babf, 0.42, 0.5, 0.1, { ch: 0.015 })); });
        // round arrays: ten gores of cells between ribs, slightly pleated, on a short arm with a gimbal
        for (const s of [-1, 1]) { b.at([s * 0.72, 0.35, 0], [0, 0, PI / 2], () => { b.cyl("metal", 0x9da0a6, 0.13, 0.13, 0.26, 24); }); b.tube("metal", 0xc4c7cc, [s * 0.6, 0.35, 0], [s * 4.2, 0.35, -0.07], 0.05, 10);
          b.at([s * 4.25, 0.35, 0], [PI / 2, 0, 0], () => { const R = 3.65, G = 10, r0 = 0.34, pt = (r, a, y) => [r * cos(a), y, r * sin(a)];
            for (let i = 0; i < G; i++) { const a = i / G * TAU2 + PI / G, d = TAU2 / G; for (const h of [0, 1]) { const a0 = a + h * d / 2 + 0.008, a1 = a + (h + 1) * d / 2 - 0.004, y = (q) => (abs(q - a - d / 2) < 0.1 ? 0.06 : 0), RR = (q) => R * (1 - 0.012 * (1 - abs(q - a - d / 2) / (d / 2)));
                for (let k = 0; k < 3; k++) { const f0 = r0 + 0.12 + (R - 0.3 - r0) * k / 3 + (k ? 0.02 : 0), f1 = r0 + 0.12 + (R - 0.3 - r0) * (k + 1) / 3; const F = [pt(f0, a1, y(a1)), pt(f0, a0, y(a0)), pt(f1, a0, y(a0)), pt(f1, a1, y(a1))]; b.poly("solar", 0xdfe4ff, F.reverse()); }
                const e = -0.06, E = [pt(r0, a1, y(a1) + e), pt(r0, a0, y(a0) + e), pt(RR(a0), a0, y(a0) + e), pt(RR(a1), a1, y(a1) + e)]; b.poly("film", 0xd8c79c, E.reverse(), 0xc39a4c); }
              b.tube("metal", 0xc2c5ca, pt(0.2, a, 0.01), pt(R, a, 0.01), 0.03, 6); b.tube("metal", 0xb4b7bc, pt(R, a, 0), pt(R * 0.995, a + d / 2, 0.05), 0.02, 5); b.tube("metal", 0xb4b7bc, pt(R * 0.995, a + d / 2, 0.05), pt(R, a + d, 0), 0.02, 5); b.at(pt(R, a, 0), null, () => b.box("metal", 0x9fa2a8, 0.11, 0.08, 0.11, { ch: 0.015 })); }
            b.cyl("metal", 0xcdd0d5, r0, r0, 0.09, 40, { ch: 0.02 }); b.at([0, 0.06, 0], null, () => b.cyl("metal", 0x94979d, 0.15, 0.13, 0.06, 28)); }); }
        // dish, feed and struts; low and medium gain antennas
        b.at([0, 0.35, 0.72], [PI / 2, 0, 0], () => { b.dish("paint", 0xf3f2ed, 1.0, 0.3, { back: 0x36383e, rim: 0xd9dade, rimKind: "metal", seg: 72, n: 11, t: 0.03 }); b.ring(3, () => b.tube("plain", 0xe3e1d9, [0.78, 0.19, 0], [0.09, 0.78, 0], 0.02, 7)); b.at([0, 0.78, 0], null, () => b.lathe("paint", 0xe9e7df, [[0, -0.08], [0.07, -0.07], [0.15, 0], [0.15, 0.02], [0, 0.04]], 36)); b.lathe("metal", 0xc7b27a, [[0.1, 0], [0.065, 0.2], [0.05, 0.2]], 26); b.at([0, -0.07, 0], null, () => b.cyl("metal", 0xaeb1b6, 0.3, 0.38, 0.1, 32)); });
        // pointing platform: two-axis gimbal arm with a panel carrying four instruments, looking sideways past the body
        b.at([0, 1.52, 0], null, () => { b.cyl("metal", 0xb1b4b9, 0.26, 0.2, 0.16, 32); b.at([0, 0.2, 0], null, () => b.cyl("metal", 0x94979d, 0.14, 0.14, 0.26, 28)); b.at([0, 0.58, 0], [-0.35, 0.5, 0], () => { b.box("plain", 0x2b2c31, 1.15, 0.09, 0.9, { ch: 0.02 }); b.at([0, -0.18, 0], [0, 0, PI / 2], () => b.cyl("metal", 0xa7aab0, 0.12, 0.12, 0.5, 24));
          b.at([-0.33, 0.27, -0.32], [PI / 2, 0, 0], () => { b.scope("foil", 0xd9dbde, 0.2, 0.86, { seg: 40, glass: 0.5, lens: 0x243462 }); for (const y of [0.05, 0.84]) b.at([0, y, 0], null, () => b.torus("metal", 0xb1b4b9, 0.202, 0.014, 40, 6)); }); b.at([0.16, 0.28, 0.0], null, () => { b.box("foil", 0xc9ccd0, 0.44, 0.46, 0.56, { ch: 0.03 }); b.at([-0.02, 0.05, 0.28], null, () => { b.box("metal", 0xb9bcc2, 0.3, 0.26, 0.12, { ch: 0.02 }); b.at([0, 0, 0.055], null, () => b.box("glass", 0x121424, 0.24, 0.2, 0.014, { ch: 0 })); }); b.at([0, 0.28, -0.05], [-0.3, 0, 0], () => b.box("paint", 0xf4f3ee, 0.4, 0.03, 0.42, { ch: 0.006 })); });
          b.at([0.47, 0.19, 0.1], null, () => { b.box("film", 0xc99a4a, 0.17, 0.28, 0.34, { ch: 0.02 }); b.at([0, 0.03, 0.17], [PI / 2, 0, 0], () => b.scope("metal", 0xc4c7cc, 0.075, 0.1)); }); for (const x of [-0.06, 0.06]) b.at([x, -0.1, 0.34], [PI / 2, 0, 0], () => b.scope("plain", 0x2b2c31, 0.04, 0.2)); }); });
        // main engine and thrusters below, star trackers, low-gain horns
        b.at([0, -1.18, 0], null, () => { b.lathe("foil", 0xc9a04e, [[0.2, -0.06], [0.52, 0.0]], 36); b.bell("metal", 0x756f68, 0.07, 0.25, 0.55, 40); }); for (const x of [-1, 1]) for (const z of [-1, 1]) b.at([x * 0.52, -1.18, z * 0.58], null, () => { b.jets(0x9fa2a8, 0.12, [[x * 0.4, -1, z * 0.4], [x, 0, 0], [0, 0, z]]); }); for (const x of [-0.3, -0.08]) b.at([x, 1.2, -0.62], [-PI / 2 + 0.6, 0, 0], () => b.scope("plain", 0x303238, 0.08, 0.3, { lens: 0x24305c })); b.at([0.4, 1.5, 0.45], null, () => b.lathe("metal", 0xc7b27a, [[0.04, 0], [0.05, 0.1], [0.1, 0.22], [0.09, 0.22]], 22));
      }, 2];
      // Gaia: 10.2 m twelve-sided sunshield, service module and thermal tent with two telescope openings on the shaded side, cells and phased-array antenna on the sunny side
      CRAFT.gaia = [10.2, (b) => b.at([0, 0, 0], [-PI / 4, 0, 0], () => {
        const n = 12, R = 5.1, r0 = 1.55, hw = 0.42, d = PI / n, pt = (r, a, y) => [r * cos(a), y, r * sin(a)];
        for (let i = 0; i < n; i++) { const a = i / n * TAU2 + d;   // rigid frame at a, folding triangle between a and the next
          b.at([0, 0, 0], [0, -a, 0], () => { const L = R * 0.985;
            for (const [y, kind, c, up] of [[0.07, "sheet", 0xe0c88f, 1], [0.0, "sheet", 0xcfc8b4, 1], [-0.07, "sheet", 0xd3d6dc, 0]]) { b.off = [i * 0.9, y * 9]; const P = [[r0, y, -hw], [r0, y, hw], [L, y, hw], [L, y, -hw]]; b.poly(kind, c, up ? P : P.reverse()); if (y === 0) b.poly(kind, c, P.reverse()); } b.off = [0, 0];
            for (const z of [-hw, hw]) b.tube("plain", 0x2b2c31, [r0 - 0.1, 0, z], [L, 0, z], 0.032, 6); for (const x of [r0 + 0.15, (r0 + L) / 2, L]) b.tube("plain", 0x2b2c31, [x, 0, -hw], [x, 0, hw], 0.028, 6); for (const x of [r0 + 0.85, L - 0.85]) b.at([x, 0.075, 0], null, () => b.box("film", 0xb99a55, 0.03, 0.006, hw * 1.9, { ch: 0 }));
            for (const z of [-hw, hw]) for (const x of [2.6, 3.8, 4.9]) b.at([x, 0, z], null, () => b.cyl("metal", 0xb4b7bc, 0.045, 0.045, 0.17, 8)); b.at([r0 - 0.05, 0.0, 0], [PI / 2, 0, 0], () => b.cyl("metal", 0xa7aab0, 0.06, 0.06, hw * 2.1, 14));
            if (i % 3) b.at([3.05, -0.105, 0], [PI, 0, 0], () => b.solar(2.7, hw * 1.86, 30, 9, { split: 3, splitz: 1, t: 0.03, edge: 0.035, gap: 0.05, tint: 0xe3e7ff })); });
          // folding part: two creased halves meeting at a slightly inset middle, on both sides
          const q = a + TAU2 / n, edge = (r, s, y) => add([0, y, 0], [r * cos(s > 0 ? a : q) - s * hw * sin(s > 0 ? a : q), 0, r * sin(s > 0 ? a : q) + s * hw * cos(s > 0 ? a : q)]);
          for (const [y, c, up] of [[0.07, 0xe3cb92, 1], [-0.07, 0xced1d7, 0]]) { const m0 = pt(r0 * 0.99, a + d, y * 0.6), m1 = pt(R * 0.955, a + d, y * 0.35), A0 = edge(r0, 1, y), A1 = edge(R * 0.985, 1, y), B0 = edge(r0, -1, y), B1 = edge(R * 0.985, -1, y); b.off = [i * 1.3, 0.5]; for (const P of [[m1, A1, A0, m0], [B1, m1, m0, B0]]) b.poly("sheet", c, up ? P : P.slice().reverse()); } b.off = [0, 0];
          const E0 = edge(R * 0.985, 1, 0), E1 = edge(R * 0.985, -1, 0), M = pt(R * 0.955, a + d, 0); b.tube("film", 0xd8c48c, E0, M, 0.03, 5); b.tube("film", 0xd8c48c, M, E1, 0.03, 5); }
        // service module: twelve-sided cone of panels, white radiators, boxes, micro thrusters
        b.at([0, 0.52, 0], null, () => { b.cyl("foil", 0xd8a64a, 1.62, 1.5, 0.9, 12, { ch: 0.04 }); b.ring(12, (i) => b.at([1.51, 0, 0], [0, 0, 0.13], () => { b.box(i & 1 ? "film" : "paint", i & 1 ? 0x2d2f35 : 0xf3f2ed, 0.05, 0.62, 0.6, { ch: 0.012 }); if (i & 1) b.at([0.03, 0.05, 0], null, () => b.box("metal", 0xb9bcc1, 0.03, 0.26, 0.34, { ch: 0.008 })); })); for (const y of [-0.47, 0.47]) b.at([0, y, 0], null, () => b.cyl("metal", 0xb7babf, y < 0 ? 1.66 : 1.54, y < 0 ? 1.66 : 1.54, 0.05, 12)); b.ring(6, () => b.at([1.62, -0.38, 0], null, () => b.jets(0x9fa2a8, 0.11, [[1, 0.3, 0], [0.4, 0, 1], [0.4, 0, -1]])), 0.2); });
        // bipods and thermal tent
        b.ring(3, () => { b.tube("plain", 0x2f3136, [1.35 * cos(0.35), 0.95, 1.35 * sin(0.35)], [1.2, 1.3, 0], 0.05, 8); b.tube("plain", 0x2f3136, [1.35 * cos(0.35), 0.95, -1.35 * sin(0.35)], [1.2, 1.3, 0], 0.05, 8); });
        b.at([0, 1.18, 0], null, () => { b.lathe("film", 0x4a4b51, [[1.38, -0.08], [1.45, 0.05], [1.42, 1.25], [1.12, 1.75], [0.5, 1.92], [0, 1.94]], 12, { flat: 1 }); b.ring(12, () => { b.tube("film", 0x7d7566, [1.452, 0.05, 0], [1.422, 1.25, 0], 0.022, 5); b.tube("film", 0x7d7566, [1.422, 1.25, 0], [1.122, 1.75, 0], 0.022, 5); }, d);
          for (const s of [-1, 1]) b.at([0, 0.72, 0], [0, -PI / 2 + s * 0.785, 0], () => b.at([1.3, 0, 0], null, () => { b.box("film", 0xd9d2bd, 0.42, 0.98, 0.74, { ch: 0.03 }); b.at([0.2, 0, 0], null, () => b.box("plain", 0x08090c, 0.03, 0.84, 0.6, { ch: 0 })); b.at([0.225, 0.42, 0], null, () => b.box("metal", 0xb7babf, 0.05, 0.03, 0.7)); b.at([0.225, -0.42, 0], null, () => b.box("metal", 0xb7babf, 0.05, 0.03, 0.7)); for (const z of [-0.33, 0.33]) b.at([0.225, 0, z], null, () => b.box("metal", 0xb7babf, 0.05, 0.84, 0.03)); }));
          b.at([0, 0.75, 0], [0, PI / 2, 0], () => b.at([1.39, 0, 0], null, () => { b.box("paint", 0xf2f1ec, 0.06, 0.8, 0.66, { ch: 0.012 }); for (let k = 0; k < 6; k++) b.at([0.035, -0.32 + k * 0.128, 0], null, () => b.box("metal", 0xc4c7cc, 0.03, 0.014, 0.6, { ch: 0 })); })); });
        // sunny side: fixed cells round the middle, faceted antenna in the centre
        b.at([0, -0.03, 0], null, () => { b.lathe("film", 0xc7cad0, [[0, -0.07], [1.6, -0.07], [1.62, 0.04]], 12); b.ring(6, () => b.at([1.02, -0.09, 0], [PI, 0, 0], () => b.solar(0.8, 0.86, 9, 9, { t: 0.03, edge: 0.03, tint: 0xe3e7ff })), PI / 6); b.lathe("metal", 0xb4b7bc, [[0.5, -0.12], [0.55, -0.06]], 28); b.lathe("paint", 0xf0eee6, [[0, -0.46], [0.24, -0.46], [0.46, -0.1]], 14, { flat: 1 }); b.ring(14, () => { for (let k = 0; k < 3; k++) b.at([0.425 - k * 0.055, -0.17 - k * 0.09, 0], [0, 0, 0.55], () => b.box("metal", 0xbda566, 0.014, 0.06, 0.06, { ch: 0 })); }, PI / 14 * 3); });
      })];
      // Euclid: 1.2 m telescope in a baffle on the payload plate, six-sided service module, tall sunshield with cells facing the Sun (+z)
      CRAFT.euclid = [4.7, (b) => b.at([0, 0, 0], [0, -PI / 2, 0], () => {   // local +x = towards the Sun
        // service module: panels with radiators, star trackers, thrusters, dish
        b.at([0, -1.7, 0], null, () => { b.cyl("foil", 0xd1a04a, 1.3, 1.3, 0.86, 6, { ch: 0.04 }); for (const y of [-0.45, 0.45]) b.at([0, y, 0], null, () => b.cyl("metal", 0xbfc2c7, 1.33, 1.33, 0.05, 6)); b.ring(6, (i) => b.at([1.126, 0, 0], null, () => { const w = i % 3 === 1; b.box(w ? "paint" : "polish", w ? 0xf4f3ee : 0xc6cedb, 0.04, 0.62, 1.02, { ch: 0.01 }); if (!w) for (const z of [-0.255, 0, 0.255]) b.at([0.022, 0, z], null, () => b.box("metal", 0x8f9298, 0.006, 0.62, 0.012, { ch: 0 })); if (w) b.at([0.05, 0.05, -0.2], null, () => b.box("film", 0x34363c, 0.1, 0.26, 0.34, { ch: 0.02 })); })); b.ring(6, () => b.at([1.31, -0.28, 0], null, () => b.jets(0x9fa2a8, 0.08, [[1, -0.3, 0], [0.3, 0, 1], [0.3, 0, -1]])), PI / 6); });
        b.at([-0.55, -2.2, 0.3], null, () => { b.cyl("metal", 0xa9acb2, 0.09, 0.12, 0.14, 20); b.at([0, -0.14, 0], [PI - 0.5, 0, 0.3], () => { b.dish("paint", 0xf3f2ed, 0.35, 0.1, { back: 0xcfcec7, rim: 0xc7cacf, rimKind: "metal", seg: 52 }); b.ring(3, () => b.tube("metal", 0xb9bcc1, [0.26, 0.055, 0], [0.02, 0.26, 0], 0.008, 6)); b.at([0, 0.26, 0], null, () => b.cyl("metal", 0xb9bcc1, 0.045, 0.03, 0.04, 20)); }); }); b.at([0.35, -2.15, -0.1], null, () => { b.bell("metal", 0x77716a, 0.03, 0.08, 0.14, 22); b.torus("metal", 0xb1b4b9, 0.62, 0.03, 48, 6); });
        // payload plate, warm radiator boxes, instruments with white radiators on the shaded side
        b.ring(3, () => { b.tube("plain", 0x33353a, [1.05, -1.25, 0.25], [0.95, -0.98, 0], 0.035, 8); b.tube("plain", 0x33353a, [1.05, -1.25, -0.25], [0.95, -0.98, 0], 0.035, 8); }, 0.5); b.at([-0.05, -0.92, 0], null, () => { b.cyl("film", 0xcfd1d4, 1.08, 1.08, 0.14, 12, { ch: 0.02 }); });
        b.at([-0.72, -0.62, 0.22], null, () => { b.box("film", 0xd9dadb, 0.5, 0.52, 0.62, { ch: 0.03 }); b.at([-0.27, 0.0, 0], null, () => b.box("paint", 0xf6f5f0, 0.04, 0.56, 0.7, { ch: 0.01 })); }); b.at([-0.66, -0.64, -0.46], null, () => { b.box("film", 0x3a3c42, 0.44, 0.44, 0.5, { ch: 0.03 }); b.at([-0.24, 0, 0], null, () => b.box("paint", 0xf6f5f0, 0.04, 0.48, 0.56, { ch: 0.01 })); }); for (const z of [-0.5, 0.62]) b.at([0.35, -0.78, z * 1.25], [z > 0 ? 0.8 : -0.8, 0, 0], () => b.scope("plain", 0x2e3035, 0.09, 0.3, { lens: 0x24305c }));
        // telescope tube: blanketed, ring stiffened, cut on a slant, black inside with vanes and the secondary mirror on a spider
        b.at([-0.1, 0, 0], null, () => { const r = 0.7, y0 = -0.85, y1 = 1.95; b.lathe("sheet", 0xe4e4e1, [[r * 1.06, y0], [r * 1.06, y0 + 0.5], [r, y0 + 0.62], [r, y1], [r - 0.05, y1]], 60); for (const y of [-0.28, 0.45, 1.18, 1.93]) b.at([0, y, 0], null, () => b.torus("metal", 0xbfc2c7, r + 0.004, 0.016, 60, 6)); b.ring(8, () => b.at([r + 0.004, 0.85, 0], null, () => b.box("film", 0xc6c7c6, 0.012, 2.1, 0.05, { ch: 0 })), 0.2);
          b.lathe("plain", 0x0d0e12, [[r - 0.05, y1], [r - 0.05, 0.2]], 60); b.lathe("glass", 0x8c93a4, [[r - 0.05, 0.2], [0.2, 0.12], [0, 0.11]], 60); for (const y of [0.7, 1.15, 1.6]) b.lathe("plain", 0x15161b, [[r - 0.05, y], [r - 0.1, y]], 56); b.at([0, 1.5, 0], null, () => { b.cyl("plain", 0x202126, 0.19, 0.19, 0.18, 32); b.ring(3, () => { for (const z of [-0.09, 0.09]) b.tube("plain", 0x202126, [0.17, 0, z], [r - 0.06, 0, z * 0.2], 0.012, 6); }); }); });
        // sunshield: three tall flat leaves, cells in front, silver blanket and trusses behind
        for (const [k, w] of [[-1, 0.82], [0, 1.44], [1, 0.82]]) b.at([1.3 - abs(k) * 0.125, 0.12, k * 1.12], [0, -k * 0.3, 0], () => { b.box("film", 0xd9dadc, 0.05, 4.1, w, { ch: 0.012, faces: { nx: ["sheet", 0xc9ccd1] } }); for (let j = 0; j < 4; j++) b.at([0.035, -1.55 + j * 0.92, 0], [0, 0, -PI / 2], () => b.solar(0.88, w - 0.06, 9, Math.round(w * 11), { split: 1, splitz: k ? 1 : 2, t: 0.03, edge: 0.03, gap: 0.03, tint: 0xe3e7ff })); b.at([0.03, 1.72, 0], null, () => b.box("polish", 0xd3d8e0, 0.012, 0.56, w - 0.08, { ch: 0.003 })); for (const y of [-1.5, -0.6, 0.3, 1.2, 1.9]) b.at([-0.05, y, 0], null, () => b.box("plain", 0x34363b, 0.05, 0.04, w, { ch: 0.006 })); });
        for (const z of [-1, 1]) { b.tube("plain", 0x34363b, [1.22, 1.2, z * 0.6], [0.4, -0.82, z * 0.72], 0.028, 8); b.tube("plain", 0x34363b, [1.22, -0.6, z * 0.6], [0.5, -0.86, z * 0.66], 0.028, 8); b.tube("plain", 0x34363b, [1.22, 0.3, z * 0.6], [0.5, 0.35, z * 0.4], 0.02, 7); }
      })];
      // Tiangong, complete T: Tianhe core along z with its node at +z, Wentian and Mengtian on either side (x), two crewed ships and a cargo ship
      CRAFT.tiangong = [55, (b) => {
        const W1 = 0xf2f1ec, W2 = 0xdfe0de, G1 = 0x9ea2a8;
        // roll-out wing: L long, w wide along local +x, cells up, gold back, lattice mast behind, boxes at both ends
        const wing = (L, w, n, tint = 0xeadff0) => { b.at([0.3, 0, 0], null, () => b.box("metal", 0xc7cacf, 0.4, 0.36, w, { ch: 0.05 })); b.at([L, 0, 0], null, () => b.box("metal", 0xc7cacf, 0.3, 0.24, w, { ch: 0.04 }));
          for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const d = (L - 0.75) / n; b.at([0.55 + d * (i + 0.5), 0, s * (w / 4 + 0.05)], [0, 0, (i & 1 ? 1 : -1) * 0.025], () => b.solar(d - 0.05, w / 2 - 0.16, Math.max(3, Math.round(d * 5)), 8, { ch: 0, t: 0.05, edge: 0.05, frameKind: "film", frame: 0xb98f4c, back: 0xc08a3c, backKind: "film", tint })); }
          b.truss("metal", 0xc9ccd1, [0.4, -0.22, 0], [L - 0.1, -0.22, 0], 0.26, Math.round(L / 1.9), 0.045, 3); };
        // rails, seams and small boxes on a module of radius R from y0 to y1
        const dress = (R, y0, y1, seed) => { const r = seeded(seed), L = y1 - y0; b.ring(6, () => { for (let y = y0 + 0.4; y < y1 - 1.4; y += 2.1) { b.tube("plain", 0xc9a13a, [R + 0.13, y, 0], [R + 0.13, y + 1.3, 0], 0.035, 4); } }, 0.35); for (let y = y0; y <= y1 + 0.01; y += L / Math.round(L / 2.2)) b.at([0, y, 0], null, () => b.torus("metal", 0xb4b7bc, R + 0.012, 0.04, 24, 3)); for (let i = 0; i < 10; i++) { const a = r() * TAU2, y = y0 + 0.5 + r() * (L - 1); b.at([0, y, 0], [0, a, 0], () => b.at([R + 0.08, 0, 0], null, () => b.box(["paint", "film", "metal", "plain"][i & 3], [W2, 0xcfa352, G1, 0x3c3e44][i & 3], 0.2 + r() * 0.18, 0.3 + r() * 0.6, 0.3 + r() * 0.5, { ch: 0.03 }))); } };
        const radiator = (R, y0, y1, n, a0) => { for (let i = 0; i < n; i++) b.at([0, (y0 + y1) / 2, 0], [0, a0 + i * 0.42, 0], () => b.at([R + 0.1, 0, 0], null, () => b.box("paint", 0xfafaf6, 0.05, y1 - y0, R * 0.38, { ch: 0.015 }))); };
        const port = (r) => { b.lathe("metal", 0xb7babf, [[0, 0.3], [r * 0.5, 0.3]].reverse(), 28); b.lathe("metal", 0xc3c6cb, [[r, 0], [r, 0.22], [r * 0.86, 0.3], [r * 0.5, 0.3]], 22); b.torus("plain", 0x54565c, r * 0.98, 0.05, 22, 3); };
        // ---- Tianhe: local +y = forward (+z); node ball centre at the origin
        b.at([0, 0, 0], [PI / 2, 0, 0], () => {
          b.ball("paint", W1, 1.55, 36); for (const s of [-1, 1]) { b.at([s * 1.35, 0, 0], [0, 0, -s * PI / 2], () => port(0.95)); b.at([0, 0, s * 1.35], [s * PI / 2, 0, 0], () => port(0.95)); } b.at([0, 1.35, 0], null, () => port(0.95)); b.ring(4, () => b.at([1.12, 1.12, 0], [0, 0, -PI / 4], () => { b.cyl("metal", 0xb1b4b9, 0.32, 0.32, 0.14, 24); b.at([0, 0.08, 0], null, () => b.cyl("glass", 0x1b2338, 0.22, 0.22, 0.03, 24)); }), PI / 4);
          b.lathe("paint", W1, [[2.1, -14.2], [2.1, -7.2], [1.42, -6.2], [1.42, -1.7], [1.2, -1.1]], 56); b.lathe("paint", W2, [[0, -14.9], [1.25, -14.9], [1.6, -14.7], [2.1, -14.2]], 48); dress(2.1, -13.9, -7.4, 11); dress(1.42, -6.0, -1.9, 12); radiator(2.1, -13.4, -8.0, 4, -2.3); radiator(2.1, -13.4, -8.0, 4, 0.65); radiator(1.42, -5.8, -4.7, 3, 1.2);
          b.at([0, -14.9, 0], [PI, 0, 0], () => port(0.95)); b.ring(4, () => { b.at([1.62, -14.75, 0], null, () => b.bell("metal", 0x8b857d, 0.08, 0.24, 0.42, 10)); b.at([2.15, -13.6, 0], null, () => b.jets(0xa7aab0, 0.24, [[0, 0, 1], [0, 0, -1], [0.5, -1, 0]])); }, PI / 4);
          // wings on turntables on the narrow section
          for (const s of [0, 1]) b.at([0, -3.7, 0], [0, s * PI, 0], () => { b.at([1.5, 0, 0], [0, 0, -PI / 2], () => { b.cyl("metal", 0xb4b7bc, 0.55, 0.45, 0.36, 28); b.at([0, 0.3, 0], null, () => b.cyl("metal", 0x8d9096, 0.3, 0.3, 0.4, 20)); }); b.at([2.0, 0, 0], [s ? PI / 2 : -PI / 2, 0, 0], () => wing(11.6, 3.3, 9)); });
          // ten-metre arm folded along the hull, dishes on masts
          const J = [[0, -7.6, -2.35], [0.35, -9.6, -3.5], [1.3, -13.1, -3.0], [1.7, -13.9, -2.2]]; b.at(J[0], null, () => b.box("metal", 0xb9bcc1, 0.7, 0.5, 0.5, { ch: 0.06 })); for (let i = 0; i < 3; i++) { b.tube("paint", W1, J[i], J[i + 1], 0.17, 14, true); b.at(J[i + 1], [0, 0, PI / 2], () => { b.cyl("metal", 0x8f9298, 0.24, 0.24, 0.6, 20, { ch: 0.03 }); }); }
          for (const s of [-1, 1]) { b.tube("metal", 0xb9bcc1, [s * 1.5, -11.2, -1.4], [s * 2.6, -11.2, -2.6], 0.05, 6); b.at([s * 2.65, -11.2, -2.7], [-PI / 2, 0, s * 0.3], () => { b.dish("paint", W1, 0.62, 0.18, { seg: 48, n: 4, back: 0xc7c8c6, rimKind: "metal", rim: 0xb9bcc1 }); b.ring(3, () => b.tube("metal", 0xb1b4b9, [0.42, 0.08, 0], [0, 0.48, 0], 0.025, 4)); b.at([0, 0.48, 0], null, () => b.cyl("metal", 0xb1b4b9, 0.08, 0.05, 0.08, 12)); }); }
        });
        // ---- the two laboratories: local +y = outwards from the node
        for (const s of [-1, 1]) b.at([s * 1.65, 0, 0], [0, 0, -s * PI / 2], () => {
          b.lathe("paint", W2, [[1.0, 0], [1.05, 0.35], [1.75, 0.75], [2.1, 1.3]], 48); b.lathe("paint", W1, [[2.1, 1.3], [2.1, 8.9]], 56); b.lathe("paint", W2, [[2.1, 8.9], [1.4, 9.7]], 56); dress(2.1, 1.5, 8.7, s > 0 ? 21 : 22); radiator(2.1, 2.0, 8.2, 4, s * 1.2 - 0.6); radiator(2.1, 2.0, 8.2, 3, s * 1.2 + 2.6);
          // Wentian: airlock drum; Mengtian: cargo airlock bay with an outer platform
          b.lathe("paint", W1, [[1.4, 9.7], [1.4, 13.6], [1.1, 13.9], [0, 13.9]], 48); dress(1.4, 9.9, 13.4, s > 0 ? 31 : 32);
          if (s > 0) b.at([0, 11.6, -1.38], [-PI / 2, 0, 0], () => { b.cyl("metal", 0xb9bcc1, 0.72, 0.68, 0.16, 32); b.cyl("paint", W2, 0.5, 0.5, 0.24, 28); }); else b.at([0, 11.6, -1.5], null, () => { b.box("metal", 0xb9bcc1, 1.5, 1.9, 0.3, { ch: 0.05 }); b.at([0, 0, -0.17], null, () => b.box("paint", W1, 1.2, 1.6, 0.06, { ch: 0.02 })); });
          b.at([0, 3.6, 2.12], null, () => { b.cyl("metal", 0xb1b4b9, 0.3, 0.3, 0.2, 20); }); if (s > 0) { b.tube("paint", W1, [0.9, 2.4, 2.1], [0.9, 4.8, 2.75], 0.12, 10, true); b.tube("paint", W1, [0.9, 4.8, 2.75], [0.9, 7.0, 2.2], 0.12, 10, true); for (const p of [[0.9, 2.4, 2.1], [0.9, 4.8, 2.75], [0.9, 7.0, 2.2]]) b.at(p, null, () => b.ball("metal", 0x94979d, 0.2, 14)); } else for (let i = 0; i < 6; i++) b.at([-0.9 + (i % 2) * 0.8, 3 + (i >> 1) * 1.5, 2.12], null, () => b.box(["film", "paint", "metal"][i % 3], [0xcfa352, W2, G1][i % 3], 0.6, 0.9, 0.35, { ch: 0.04 }));
          // open truss at the end with the big rotating wings
          b.truss("metal", 0xc4c7cc, [0, 13.9, 0], [0, 16.0, 0], 1.7, 3, 0.055, 4); b.at([0, 16.1, 0], null, () => b.cyl("metal", 0xb4b7bc, 0.75, 0.75, 0.35, 32, { ch: 0.05 })); b.at([0, 16.5, 0], null, () => b.box("metal", 0xa7aab0, 0.9, 0.6, 1.3, { ch: 0.08 }));
          for (const t of [-1, 1]) b.at([0, 16.5, t * 0.6], null, () => b.push(new b.T.Matrix4().makeBasis(new b.T.Vector3(0, 0, t), new b.T.Vector3(-s, 0, 0), new b.T.Vector3(0, -s * t, 0)), () => { b.at([0.35, 0, 0], [0, 0, PI / 2], () => b.cyl("metal", 0x8d9096, 0.26, 0.26, 0.9, 20)); b.at([0.7, 0, 0], null, () => wing(26.1, 4.3, 20)); }));
        });
        // ---- visiting ships. Shenzhou: orbital module, bell-shaped capsule, service module with two wings; local +y = nose
        const shenzhou = () => { b.at([0, -0.15, 0], [0, 0, 0], () => port(0.7)); b.lathe("paint", 0xc9cbc4, [[1.12, -2.6], [1.12, -0.75], [0.7, -0.15]], 40); b.at([0, -2.68, 0], null, () => b.cyl("metal", 0x9ea1a6, 0.98, 0.98, 0.16, 36)); b.lathe("film", 0xa9aaa2, [[1.26, -4.85], [1.24, -4.4], [0.95, -2.76]], 40); b.lathe("paint", W2, [[1.38, -7.4], [1.26, -7.0], [1.26, -4.9]], 40); b.lathe("metal", 0xa1a4a9, [[0.35, -7.3], [1.38, -7.4]], 40); for (const y of [-0.8, -4.88, -7.0]) b.at([0, y, 0], null, () => b.torus("metal", 0xb4b7bc, y < -1 ? 1.27 : 1.12, 0.035, 36, 4)); b.ring(4, () => b.at([0.45, -7.3, 0], null, () => b.bell("metal", 0x857f77, 0.07, 0.24, 0.42, 10))); radiator(1.26, -6.8, -5.1, 3, 1.15); radiator(1.26, -6.8, -5.1, 3, -1.95);
          for (const s of [0, 1]) b.at([0, -5.9, 0], [0, s * PI, 0], () => { b.tube("metal", 0xb1b4b9, [1.2, 0, 0], [2.0, 0, 0], 0.07, 8); for (let i = 0; i < 4; i++) b.at([2.85 + i * 1.75, 0, 0], [s ? -PI / 2 : PI / 2, 0, 0], () => b.solar(1.68, 1.95, 10, 12, { t: 0.05, edge: 0.05, back: 0x55575c, tint: 0xdfe4ff })); }); };
        b.at([0, 0, 1.7], [PI / 2, 0, 0], () => b.at([0, 7.6, 0], [PI, 0, 0], () => b.at([0, 7.6, 0], null, shenzhou)));
        b.at([0, -1.7, 0], [0, 0, 0], shenzhou);
        // Tianzhou at the back: cargo cylinder and narrower propulsion section
        b.at([0, 0, -15.2], [PI / 2, 0, 0], () => { port(0.9); b.lathe("paint", 0xe9eae8, [[1.67, -7.2], [1.67, -1.1], [0.95, -0.1]], 48); b.lathe("paint", W2, [[1.4, -10.3], [1.4, -7.7], [1.67, -7.2]], 48); b.lathe("metal", 0xa1a4a9, [[0, -10.3], [1.4, -10.3]], 40); for (const y of [-1.1, -3.1, -5.1, -7.2, -10.2]) b.at([0, y, 0], null, () => b.torus("metal", 0xb4b7bc, y < -10 ? 1.4 : 1.68, 0.04, 40, 4)); b.ring(4, () => b.at([0.7, -10.3, 0], null, () => b.bell("metal", 0x857f77, 0.07, 0.24, 0.4, 10)));
          for (const s of [0, 1]) b.at([0, -8.7, 0], [0, s * PI, 0], () => { b.tube("metal", 0xb1b4b9, [1.35, 0, 0], [2.0, 0, 0], 0.07, 8); for (let i = 0; i < 3; i++) b.at([2.95 + i * 1.9, 0, 0], [s ? PI / 2 : -PI / 2, 0, 0], () => b.solar(1.83, 2.3, 11, 14, { t: 0.05, edge: 0.05, back: 0x55575c, tint: 0xdfe4ff })); }); });
      }, 2.4];
      return { keys: Object.keys(CRAFT), build(key) { const c = CRAFT[key]; if (!c) return null; const b = new Maker(c[0], c[2]); c[1](b); return b.done(key); } };
    })();
