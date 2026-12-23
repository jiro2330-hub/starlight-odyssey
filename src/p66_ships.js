// ---- fleet: five ships, ten modules that change the hull itself, so a finished ship is one clean shape (three r158, all geometry and textures are procedural) ----
const ShipLab = (() => {
  const THREE = window.THREE;
  if (!THREE) return null;
  const T = THREE, PI = Math.PI, FZ = PI / 2;
  const V3 = (x, y, z) => new T.Vector3(x, y, z);
  const SHIP_TIERS = [
    { tier: 1, code: 'TIER 01 · PIONEER', name: L('개척기 셔틀'), enName: 'Pioneer Shuttle', propulsion: L('화학 로켓 추진 · 쌍발 엔진'),
      description: L('통통한 유선형 선체로 시작하는 첫 탐사선입니다. 모듈을 달 때마다 선체와 날개가 길게 자라고, 옆구리의 빛줄기가 하나씩 켜집니다.'), accentHex: '#f59e0b', accentColor: 0xf59e0b },
    { tier: 2, code: 'TIER 02 · SWIFT', name: L('궤도 쾌속선'), enName: 'Orbital Swift', propulsion: L('쌍발 이온 추력기'),
      description: L('갈라진 뱃머리와 앞으로 뻗은 날개를 가진 밝은 티타늄 쾌속 탐사선입니다. 모듈을 달수록 더 길고 날카로운 화살 모양이 됩니다.'), accentHex: '#38bdf8', accentColor: 0x38bdf8 },
    { tier: 3, code: 'TIER 03 · CRUISER', name: L('성계 순항선'), enName: 'System Cruiser', propulsion: L('4연장 플라즈마 엔진'),
      description: L('층층이 쌓인 갑판과 옆이 열린 작업실을 갖춘 장거리 탐사선입니다. 모듈을 달수록 갑판이 하나의 매끈한 곡선으로 이어져 긴 여객선처럼 바뀝니다.'), accentHex: '#2dd4bf', accentColor: 0x2dd4bf },
    { tier: 4, code: 'TIER 04 · EXPEDITION', name: L('심우주 원정선'), enName: 'Deep Expedition Ship', propulsion: L('조각 워프 링'),
      description: L('두 갈래 뱃머리와 조각난 워프 링을 가진 대형 원정선입니다. 모듈을 달 때마다 고리의 틈이 좁아지고, 10개를 모두 달면 하나의 원으로 이어집니다.'), accentHex: '#c084fc', accentColor: 0xc084fc },
    { tier: 5, code: 'TIER 05 · CELESTIAL ARK', name: L('차원 방주'), enName: 'Celestial Ark', propulsion: L('인공 항성 심장'),
      description: L('초승달 선체가 작은 인공 항성을 품은 마지막 탐사선입니다. 모듈을 달 때마다 꽃잎이 자라며 열려, 마지막에는 커다란 왕관이 됩니다.'), accentHex: '#fde047', accentColor: 0xfde047 }
  ];
  // the same ten modules in the same order on every ship
  const MOD_NAMES = [L('안테나'), L('연료통'), L('태양 전지판'), L('망원경'), L('화물칸'), L('스캐너'), L('항법 컴퓨터'), L('착륙 장치'), L('탐사 로봇'), L('엔진')], TIER_UPGRADES = {};
  for (let t = 1; t <= 5; t++) TIER_UPGRADES[t] = MOD_NAMES.map((name) => ({ name }));

  // hull skin per ship. stripes [u, v0, v1, px], bands [v, px], windows [u, v0, v1, count, px]; u runs around from the belly, v from nose to tail
  const LOOK = {
    1: { trim: 0xe8861f, line: 0x35c4ff, flame: 0xff7a1e, core: 0xffe6bf, tint: 0xffffff, base: '#e4e6e8', nose: .085, tail: .925, belly: .155, stripes: [[.345, .34, .92, 20]], bands: [[.085, 8], [.865, 20]], windows: [], seed: 7 },
    2: { trim: 0x1f8fe0, line: 0x45d0ff, flame: 0x2f9dff, core: 0xdaf4ff, tint: 0xc2d2e2, base: '#b4c3d2', nose: .05, tail: .93, belly: .12, stripes: [[.36, .12, .9, 14], [.30, .55, .9, 34]], bands: [[.05, 8], [.5, 10]], windows: [], seed: 21 },
    3: { trim: 0x18b9a6, line: 0x3dffdc, flame: 0x20d8c0, core: 0xe0fff8, tint: 0xb4c4d2, base: '#a8b9c9', nose: .04, tail: .95, belly: .13, stripes: [[.33, .06, .94, 16]], bands: [[.12, 14], [.9, 14]], windows: [[.27, .14, .86, 26, 9], [.232, .2, .8, 20, 9]], seed: 5 },
    4: { trim: 0xd0884a, line: 0xa866ff, flame: 0xa45cff, core: 0xf3e2ff, tint: 0x747f96, base: '#5d6880', nose: .05, tail: .94, belly: .12, stripes: [[.345, .04, .96, 20]], bands: [[.16, 16], [.6, 10], [.88, 16]], windows: [[.27, .2, .85, 30, 8], [.235, .2, .85, 30, 8]], seed: 33 },
    5: { trim: 0xe2b04c, line: 0xffb52e, visor: 0x2f8fe0, flame: 0xffc443, core: 0xfffbe6, tint: 0xfff4e2, base: '#f4eee2', nose: .03, tail: .97, belly: 0, stripes: [[.36, .03, .97, 16], [.14, .03, .97, 16]], bands: [[.25, 10], [.38, 10], [.62, 10], [.75, 10]], windows: [[.75, .14, .86, 44, 9]], seed: 12 }
  };
  const COL = { dk: 0x4b5666, md: 0x77828f, mt: 0xb9c3ce, bl: 0x6a666a, gd: 0xe9ab3c, bk: 0x1d232c, wh: 0xffffff, warm: 0xffd79a, cy: 0x7fe9ff, red: 0xff5a4a, gr: 0x5dffa0 };

  // ---------- shared textures (made once per ship type) ----------
  const seeded = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const cvs = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return c; };
  const tex = (c, srgb) => { const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; if (srgb) t.colorSpace = T.SRGBColorSpace; return t; };
  function panels(rnd, W, H, n) { // irregular plating, mirrored left/right
    const out = [], cut = (x, y, w, h, d) => {
      if (d <= 0 || (w < W * .06 && h < H * .06) || (d < n - 2 && rnd() < .18)) { out.push([x, y, w, h, rnd(), rnd()]); return; }
      const f = .35 + rnd() * .3;
      if (w / W > h / H * (.7 + rnd() * .6)) { const k = Math.round(w * f); cut(x, y, k, h, d - 1); cut(x + k, y, w - k, h, d - 1); }
      else { const k = Math.round(h * f); cut(x, y, w, k, d - 1); cut(x, y + k, w, h - k, d - 1); }
    };
    cut(0, 0, W / 2, H, n); return out.concat(out.map(p => [W - p[0] - p[2], p[1], p[2], p[3], p[4], p[5]]));
  }
  const TEX = {};
  function hullTex(tier) {
    if (TEX[tier]) return TEX[tier];
    const K = LOOK[tier], S = 1024, rnd = seeded(K.seed), P = panels(rnd, S, S, 5), B = K.belly * S;
    // both(u, w, fn): the same rectangle on the right and the left side
    const both = (u, w, fn) => { fn(S * u - w / 2, w, 0); fn(S * (1 - u) - w / 2, w, 1); };
    const map = cvs(S, S, (c) => {
      c.fillStyle = K.base; c.fillRect(0, 0, S, S);
      for (const [x, y, w, h, r, q] of P) { c.fillStyle = r < .1 ? 'rgba(70,84,104,.12)' : r < .2 ? 'rgba(70,84,104,.07)' : q > .5 ? `rgba(255,255,255,${.04 + q * .1})` : `rgba(80,92,110,${.03 + q * .12})`; c.fillRect(x, y, w, h); }
      c.fillStyle = '#39424f'; c.fillRect(0, 0, S, S * K.nose); c.fillRect(0, S * K.tail, S, S);
      if (B) { c.fillStyle = '#2b313b'; c.fillRect(0, 0, B, S); c.fillRect(S - B, 0, B, S); }
      // holes in the paint (alpha 0) take the trim colour in the shader
      for (const [u, a, b, w] of K.stripes) both(u, w, (x) => { c.clearRect(x, a * S, w, (b - a) * S); c.fillStyle = '#2b3340'; c.fillRect(x + w + 3, a * S, 4, (b - a) * S); });
      for (const [v, h] of K.bands) c.clearRect(B, v * S, S - 2 * B, h);
      c.strokeStyle = 'rgba(34,44,60,.34)'; c.lineWidth = 1.5; c.beginPath(); for (const [x, y, w, h] of P) c.rect(x, y, w, h); c.stroke();
      if (B) for (let y = 0; y < S; y += 32) for (let x = -16; x < S; x += 32) { const X = x + (y / 32 % 2) * 16; if (X + 16 > B && X + 16 < S - B) continue; const g = 34 + rnd() * 24 | 0; c.fillStyle = `rgb(${g},${g + 3},${g + 9})`; c.fillRect(X + 1, y + 1, 30, 30); }
      for (const [u, a, b, n, w] of K.windows) both(u, w * 1.7, (x, q) => { c.fillStyle = '#2b3340'; for (let i = 0; i < n; i++) c.fillRect(x, (a + (b - a) * (i + .5) / n) * S - w * .7, q, w * 1.4); });
    });
    const bump = cvs(S, S, (c) => {
      for (const [x, y, w, h, r] of P) { const g = 118 + r * 34 | 0; c.fillStyle = `rgb(${g},${g},${g})`; c.fillRect(x, y, w, h); }
      c.strokeStyle = '#202020'; c.lineWidth = 3; c.beginPath(); for (const [x, y, w, h] of P) c.rect(x, y, w, h); c.stroke();
    });
    const lit = cvs(S, S, (c) => {
      c.fillStyle = '#000'; c.fillRect(0, 0, S, S);
      for (const [u, a, b, n, w] of K.windows) both(u, w * 1.7, (x, q) => { for (let i = 0; i < n; i++) { if (n > 6 && rnd() < .3) continue; c.fillStyle = rnd() < .8 ? '#ffdf9e' : '#cfe9ff'; c.fillRect(x + 1, (a + (b - a) * (i + .5) / n) * S - w * .6, q - 2, w * 1.2); } });
    });
    const m = tex(map, 1); m.premultiplyAlpha = true;
    return TEX[tier] = { map: m, bump: tex(bump), lit: tex(lit, 1) };
  }
  function kitTex() {
    if (TEX.kit) return TEX;
    const rnd = seeded(91);
    TEX.kit = tex(cvs(256, 256, (c) => { c.fillStyle = '#e8e8e8'; c.fillRect(0, 0, 256, 256); for (const [x, y, w, h, r] of panels(rnd, 256, 256, 5)) { c.fillStyle = r > .5 ? 'rgba(255,255,255,.35)' : 'rgba(0,0,0,.07)'; c.fillRect(x, y, w, h); c.strokeStyle = 'rgba(20,28,40,.5)'; c.lineWidth = 1.5; c.strokeRect(x, y, w, h); } }), 1);
    TEX.cell = tex(cvs(256, 256, (c) => { c.fillStyle = '#0b1c44'; c.fillRect(0, 0, 256, 256); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const g = c.createLinearGradient(x * 64, y * 64, x * 64 + 64, y * 64 + 64); g.addColorStop(0, '#17367c'); g.addColorStop(1, '#0a1a42'); c.fillStyle = g; c.fillRect(x * 64 + 1, y * 64 + 1, 62, 62); } c.strokeStyle = '#c99a45'; c.lineWidth = 2; for (let i = 0; i < 4; i++) { c.strokeRect(i * 64, -4, 64, 264); c.strokeRect(-4, i * 64, 264, 64); } }), 1);
    TEX.array = tex(cvs(128, 128, (c) => { c.fillStyle = '#141d29'; c.fillRect(0, 0, 128, 128); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { c.fillStyle = (x + y) % 2 ? '#3d5566' : '#6b8799'; c.fillRect(x * 16 + 4, y * 16 + 4, 8, 8); } }), 1);
    TEX.halo = tex(cvs(64, 4, (c) => { const g = c.createLinearGradient(0, 0, 64, 0); for (const [p, q] of [[0, '#000'], [.35, '#222'], [.5, '#888'], [.65, '#222'], [1, '#000']]) g.addColorStop(p, q); c.fillStyle = g; c.fillRect(0, 0, 64, 4); }), 1);
    return TEX;
  }

  // ---------- materials: one set per ship so that paint stays its own ----------
  const FLAME_V = `attribute vec3 aF; uniform float uF; varying vec2 vF;
    void main() { vF = aF.xy; vec3 p = position; p.z -= aF.z * (uF - 1.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`;
  const FLAME_F = `uniform vec3 uOut; uniform vec3 uIn; uniform float uOp; varying vec2 vF;
    void main() { vec3 c = mix(uOut, uIn, vF.y); float a = pow(1.0 - vF.x, mix(1.7, 1.2, vF.y)) * mix(0.75, 0.95, vF.y); gl_FragColor = vec4(c, a * uOp);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`;
  // soft glows as camera-facing quads in one mesh. aK: kind (0 steady, 1 engine, 2 blink, 3 thruster puff, 4 in the colour of the light lines), phase
  const GLOW_V = `attribute vec3 aQ; attribute vec3 aC; attribute vec2 aK; uniform float uT, uE, uCalm; uniform vec3 uOut, uLine; varying vec2 vQ; varying vec4 vC;
    void main() { float s = aQ.z * length(modelMatrix[0].xyz), a = 0.9; vec3 c = aC;
      if (aK.x > 3.5) c = uLine;
      else if (aK.x > 2.5) a = mix(step(0.55, sin(uT * 1.7 + aK.y)), 0.4, uCalm) * 0.9;
      else if (aK.x > 1.5) a = mix(0.15 + 0.85 * pow(max(0.0, sin(uT * 3.2 + aK.y)), 3.0), 0.7, uCalm);
      else if (aK.x > 0.5) { c = uOut; s *= 0.7 + 0.3 * uE; a = min(1.0, 0.25 + 0.6 * uE); }
      vQ = aQ.xy; vC = vec4(c, a); vec4 p = modelViewMatrix * vec4(position, 1.0); p.xy += aQ.xy * s * 0.5; gl_Position = projectionMatrix * p; }`;
  const GLOW_F = `varying vec2 vQ; varying vec4 vC;
    void main() { float d = max(0.0, 1.0 - length(vQ)); gl_FragColor = vec4(vC.rgb, vC.a * (d * d * 0.55 + pow(d, 6.0) * 0.8));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`;
  const STAR_V = `varying vec3 vP; varying vec3 vN; void main() { vP = position; vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
  const STAR_F = `uniform float uT; varying vec3 vP; varying vec3 vN;
    float h3(vec3 p) { p = fract(p * 0.3183099 + 0.1) * 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
    float ns(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
    void main() { float n = ns(vP * 5.0 + vec3(uT * 0.5, -uT * 0.35, uT * 0.25)) * 0.65 + ns(vP * 11.0 - uT * 0.7) * 0.35, e = 1.0 - abs(vN.z);
      vec3 c = mix(vec3(0.95, 0.2, 0.01), vec3(1.0, 0.62, 0.16), smoothstep(0.25, 0.75, n)); c = mix(c, vec3(1.0, 0.5, 0.1), e * e * 0.7); gl_FragColor = vec4(c * 1.25, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`;
  function makeMats(tier, lite, env, envI) {
    const K = LOOK[tier], H = hullTex(tier), X = kitTex(), trim = new T.Color(K.trim), out = new T.Color(K.flame), core = new T.Color(K.core);
    const std = (o) => { const m = new T.MeshStandardMaterial(o); if (env) { m.envMap = env; m.envMapIntensity = envI; } return m; };
    const add = { transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide };
    const uTrim = { value: trim.clone() }, uOut = { value: out.clone() }, uIn = { value: core.clone() }, uT = { value: 0 }, uF = { value: 1 }, uE = { value: 1 }, uLine = { value: new T.Color(K.line) };
    const hull = std(Object.assign({ map: H.map, metalness: .22, roughness: .44, emissive: 0xffffff, emissiveMap: H.lit, emissiveIntensity: 1.4 }, lite ? {} : { bumpMap: H.bump, bumpScale: 1.5 }));
    hull.onBeforeCompile = (s) => { s.uniforms.uTrim = uTrim; s.fragmentShader = 'uniform vec3 uTrim;\n' + s.fragmentShader.replace('#include <map_fragment>', 'vec4 hx = texture2D(map, vMapUv); diffuseColor.rgb = diffuseColor.rgb * hx.rgb + uTrim * (1.0 - hx.a);'); };
    hull.customProgramCacheKey = () => 'shiphull';
    const M = {
      hull, plate: std({ map: X.kit, color: K.tint, vertexColors: true, metalness: .22, roughness: .44, side: T.DoubleSide }), trim: std({ color: trim, metalness: tier > 3 ? .5 : .2, roughness: .42, side: T.DoubleSide }),
      kit: std({ map: X.kit, vertexColors: true, metalness: .5, roughness: .4, side: T.DoubleSide }), cell: std({ map: X.cell, metalness: .45, roughness: .28, emissive: 0x0a1c50, emissiveIntensity: .5, side: T.DoubleSide }),
      skin: std({ color: K.tint, vertexColors: true, metalness: .25, roughness: .38, side: T.DoubleSide }), visor: std({ color: 0x081a2c, metalness: .4, roughness: .1, emissive: K.visor || K.line, emissiveIntensity: .09, side: T.DoubleSide }), array: std({ map: X.array, metalness: .3, roughness: .4, emissive: K.line, emissiveMap: X.array, emissiveIntensity: 1.2, side: T.DoubleSide }),
      line: new T.MeshBasicMaterial({ color: new T.Color(K.line).lerp(new T.Color(1, 1, 1), .22), side: T.DoubleSide }), halo: new T.MeshBasicMaterial(Object.assign({ color: K.line, map: X.halo, opacity: .8 }, add)),
      glass: std({ color: 0x0b1a2c, metalness: .3, roughness: .12, emissive: 0x0d3f66, emissiveIntensity: .55 }), lamp: new T.MeshBasicMaterial({ vertexColors: true }), burn: new T.MeshBasicMaterial({ color: out.clone().lerp(core, .55), side: T.DoubleSide }),
      flame: new T.ShaderMaterial(Object.assign({ uniforms: { uF, uOut, uIn, uOp: { value: 1 } }, vertexShader: FLAME_V, fragmentShader: FLAME_F }, add)),
      glow: new T.ShaderMaterial(Object.assign({ uniforms: { uT, uE, uOut, uLine, uCalm: { value: calm() ? 1 : 0 } }, vertexShader: GLOW_V, fragmentShader: GLOW_F }, add))
    };
    if (tier === 5) M.star = new T.ShaderMaterial({ uniforms: { uT }, vertexShader: STAR_V, fragmentShader: STAR_F });
    for (const k in M) M[k].userData.role = k;
    M.u = { uLine, uTrim, uOut, uIn, uT, uF, uE }; M.orig = { trim, out, core, tint: new T.Color(K.tint), line: new T.Color(K.line) };
    return M;
  }
  const calm = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (_) { return false; } };

  // ---------- geometry ----------
  function grid(nu, nv, f, wrap) { // f(a, b) -> [Vector3, u, v]
    const p = [], uv = [], ix = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = f(i / nu, j / nv); p.push(q[0].x, q[0].y, q[0].z); uv.push(q[1], q[2]); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; ix.push(a, c, b, b, c, d); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
    if (wrap) { const n = g.attributes.normal; for (let j = 0; j <= nv; j++) { const a = j * (nu + 1), b = a + nu, q = V3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, q.x, q.y, q.z); n.setXYZ(b, q.x, q.y, q.z); } }
    return g;
  }
  const cr = (a, b, c, d, t) => .5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  // smooth body through stations [z, cx, cy, half width, height up, height down, squareness]; with arc = radius the first number is an angle instead (0 = stern)
  function loft(ST, arc) {
    const n = ST.length - 1, z0 = ST[0][0], z1 = ST[n][0], at = (k) => ST[Math.max(0, Math.min(n, k))];
    const frame = (v) => {
      const z = z0 + (z1 - z0) * v; let i = 0; while (i < n - 1 && (z - ST[i + 1][0]) * (z1 - z0) > 0) i++;
      const t = Math.min(1, Math.max(0, (z - ST[i][0]) / (ST[i + 1][0] - ST[i][0]))), q = [z]; for (let k = 1; k < 7; k++) q.push(cr(at(i - 1)[k], at(i)[k], at(i + 1)[k], at(i + 2)[k], t)); return q;
    };
    const P = (u, v) => {
      const [z, cx, cy, w, ht, hb, e] = frame(v), a = u * PI * 2 - FZ, c = Math.cos(a), s = Math.sin(a), p = 2 / Math.max(1.6, e);
      const x = cx + w * Math.sign(c) * Math.pow(Math.abs(c), p), y = cy + (s > 0 ? ht : hb) * Math.sign(s) * Math.pow(Math.abs(s), p);
      return arc ? V3((arc - x) * Math.sin(z), y, -(arc - x) * Math.cos(z)) : V3(x, y, z);
    };
    const N = (u, v) => { const e = .004, a = P(u + e, v).sub(P(u - e, v)), b = P(u, Math.min(1, v + e)).sub(P(u, Math.max(0, v - e))); return b.cross(a).normalize(); };
    const geo = (nu, nv) => grid(nu, nv, (a, b) => [P(a, b), a, 1 - b], true);
    const cap = (v, dz) => { const m = 24, p = [], o = V3(0, 0, 0); for (let i = 0; i <= m; i++) { p.push(P(i / m, v)); if (i < m) o.add(p[i]); } o.multiplyScalar(1 / m); o.z += dz || 0; return grid(m, 1, (a, b) => [b ? o : p[Math.round(a * m)], a, b]); };
    return { P, N, geo, cap };
  }
  // plate that follows a body's skin
  function plateGeo(B, u0, u1, v0, v1, off, nu, nv, taper) {
    return grid(nu + 2, nv + 2, (a, b) => {
      const I = Math.round(a * (nu + 2)), J = Math.round(b * (nv + 2)), edge = I === 0 || J === 0 || I === nu + 2 || J === nv + 2;
      let s = Math.min(1, Math.max(0, (I - 1) / nu)), t = Math.min(1, Math.max(0, (J - 1) / nv)); if (!edge) { s = s * .94 + .03; t = t * .94 + .03; }
      const k = (taper || 0) * (1 - t) * .5, u = u0 + (u1 - u0) * (k + s * (1 - 2 * k)), v = v0 + (v1 - v0) * t;
      return [B.P(u, v).addScaledVector(B.N(u, v), edge ? -.012 : off), a, 1 - b];
    });
  }
  const cyl = (r0, r1, h, s, open) => new T.CylinderGeometry(r0, r1, h, s, 1, !!open);
  const cbox = (w, h, d, b) => { b = b || .03; const s = new T.Shape(), x = w / 2 - b, y = h / 2 - b; s.moveTo(-x, -y - b); s.lineTo(x, -y - b); s.lineTo(x + b, -y); s.lineTo(x + b, y); s.lineTo(x, y + b); s.lineTo(-x, y + b); s.lineTo(-x - b, y); s.lineTo(-x - b, -y); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelSize: b * .6, bevelThickness: b, bevelSegments: 1 }); g.translate(0, 0, -d / 2 + b); return g; };

  // ---------- part collector: everything still is merged by material, moving parts get a group of their own ----------
  const mtx = (x, y, z, rx, ry, rz, sx, sy, sz) => new T.Matrix4().compose(V3(x || 0, y || 0, z || 0), new T.Quaternion().setFromEuler(new T.Euler(rx || 0, ry || 0, rz || 0)), V3(sx == null ? 1 : sx, sy == null ? (sx == null ? 1 : sx) : sy, sz == null ? (sx == null ? 1 : sx) : sz));
  const _c = new T.Color();
  function kitOf(tier, lite) {
    const root = new T.Group(), S = { tier, lite, lineCol: LOOK[tier].line };
    const mk = (g) => ({ g, b: {}, m: new T.Matrix4() }); let cur = mk(root); const base = cur, nodes = [cur];
    S.n = (k) => lite ? Math.max(4, Math.round(k * .36)) : k; // segment count
    S.putM = (geo, role, col, m) => {
      const mm = cur.m.clone().multiply(m), B = cur.b[role] || (cur.b[role] = { p: [], n: [], u: [], c: [], i: [] }); geo.applyMatrix4(mm);
      const at = geo.attributes, off = B.p.length / 3, cnt = at.position.count, push = (d, s) => { for (let i = 0; i < s.length; i++) d.push(s[i]); };
      push(B.p, at.position.array); push(B.n, at.normal.array); if (at.uv) push(B.u, at.uv.array); else for (let i = 0; i < cnt; i++) B.u.push(0, 0);
      _c.set(col == null ? 0xffffff : col); for (let i = 0; i < cnt; i++) B.c.push(_c.r, _c.g, _c.b);
      if (geo.index) for (let i = 0; i < geo.index.count; i++) B.i.push(geo.index.array[i] + off); else for (let i = 0; i < cnt; i++) B.i.push(i + off);
      return geo;
    };
    S.put = (geo, role, col, x, y, z, rx, ry, rz, sx, sy, sz) => S.putM(geo, role, col, mtx(x, y, z, rx, ry, rz, sx, sy, sz));
    S.at = (m, fn) => { const o = cur.m; cur.m = o.clone().multiply(m); fn(); cur.m = o; };
    S.node = (name, m, data, fn) => { // moving part; the light version keeps it in its final pose
      if (lite) return S.at(m, fn);
      const g = new T.Group(); g.name = name; g.userData = Object.assign({}, data); cur.m.clone().multiply(m).decompose(g.position, g.quaternion, g.scale); g.userData.p0 = g.position.clone(); g.userData.q0 = g.quaternion.clone();
      cur.g.add(g); const o = cur; cur = mk(g); nodes.push(cur); fn(); cur = o;
    };
    S.rod = (a, b, r, col, role, k) => { const d = b.clone().sub(a), l = d.length(); S.putM(cyl(r, r, l, S.n(k || 6)), role || 'kit', col == null ? COL.mt : col, new T.Matrix4().compose(a.clone().addScaledVector(d, .5), new T.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.normalize()), V3(1, 1, 1))); };
    S.glow = (x, y, z, s, col, kind, ph) => {
      const B = base.b.glow || (base.b.glow = { p: [], q: [], c: [], k: [], i: [] }), v = V3(x, y, z).applyMatrix4(cur.m); if (cur !== base) { cur.g.updateMatrixWorld(true); v.applyMatrix4(cur.g.matrixWorld); }
      const o = B.p.length / 3; _c.set(col == null ? 0xffffff : col); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { B.p.push(v.x, v.y, v.z); B.q.push(a, b, s); B.c.push(_c.r, _c.g, _c.b); B.k.push(kind || 0, ph || 0); } B.i.push(o, o + 1, o + 2, o, o + 2, o + 3);
    };
    S.lampBall = (x, y, z, col, ph, r) => { S.put(new T.SphereGeometry(r || .028, S.n(8), S.n(6)), 'lamp', col, x, y, z); S.glow(x, y, z, .4, col, 2, ph); };
    S.plume = (x, y, z, r, len, sx, sharp) => {
      const B = base.b.flame || (base.b.flame = { p: [], f: [], i: [] }), nr = S.n(16), nt = lite ? 4 : 8;
      for (const [k, l, inn, tz] of sharp ? [[1, .8, 0, .62], [.86, .92, .1, .5], [.7, 1, .3, .42], [.52, .82, .7, .3], [.34, .62, 1, .1]] : [[1, 1, 0, 0], [.55, .62, 1, 0]]) { const o = B.p.length / 3;
        for (let j = 0; j <= nt; j++) for (let i = 0; i <= nr; i++) { const t = j / nt, a = i / nr * PI * 2, q = r * k * (sharp ? Math.pow(1 - t, .8) + .015 : (1 + .22 * Math.sin(t * 3)) * (1 - t * t * .92)); B.p.push(x + Math.cos(a) * q * (sx || 1), y + Math.sin(a) * q, z - len * l * t); B.f.push(tz + (1 - tz) * t, inn, len * l * t); }
        for (let j = 0; j < nt; j++) for (let i = 0; i < nr; i++) { const a = o + j * (nr + 1) + i, b = a + nr + 1; B.i.push(a, b, a + 1, a + 1, b, b + 1); } }
      S.glow(x, y, z - .03, r * 5.5, 0, 1);
    };
    S.plate = (B, u0, u1, v0, v1, off, role, col, nu, nv, taper) => S.put(plateGeo(B, u0, u1, v0, v1, off, S.n(nu || 6), S.n(nv || 6), taper), role || 'plate', col);
    S.box = (w, h, d, role, col, x, y, z, rx, ry, rz) => S.put(lite ? new T.BoxGeometry(w, h, d) : cbox(w, h, d, Math.min(.03, w * .2, h * .2, d * .2)), role, col, x, y, z, rx, ry, rz);
    S.clutter = (B, u0, u1, v0, v1, n, s, seed) => { if (lite) return; const rnd = seeded(seed || 17); for (let i = 0; i < n; i++) { const u = u0 + (u1 - u0) * rnd(), v = v0 + (v1 - v0) * rnd(), N = B.N(u, v), h = .03 + rnd() * .05; S.putM(new T.BoxGeometry(s * (.4 + rnd()), h * 2, s * (.5 + rnd() * 1.4)), rnd() < .6 ? 'kit' : 'plate', rnd() < .5 ? COL.md : COL.mt, new T.Matrix4().compose(B.P(u, v), new T.Quaternion().setFromUnitVectors(V3(0, 1, 0), N), V3(1, 1, 1))); } };
    S.nodes = nodes;
    // from = the same ship before its new modules grew; grow collects what has to move
    S.finish = (M, from, grow) => {
      nodes.forEach((N, j) => { for (const role in N.b) {
        const B = N.b[role], g = new T.BufferGeometry(), set = (k, a, n) => g.setAttribute(k, new T.Float32BufferAttribute(a, n)); set('position', B.p, 3); g.setIndex(B.i);
        if (role === 'glow') { set('aQ', B.q, 3); set('aC', B.c, 3); set('aK', B.k, 2); } else if (role === 'flame') set('aF', B.f, 3);
        else { set('normal', B.n, 3); set('uv', B.u, 2); if (M[role].vertexColors) set('color', B.c, 3); }
        const o = new T.Mesh(g, M[role]); o.name = role; if (role === 'glow' || role === 'flame') o.frustumCulled = false; N.g.add(o);
        const a = from && from.nodes[j] && from.nodes[j].b[role]; if (a && a.p.length === B.p.length) grow.push({ at: g.attributes.position, a: Float32Array.from(a.p), b: Float32Array.from(B.p) });
      } });
      return root;
    };
    return S;
  }

  // ---------- pieces shared by the ships ----------
  // Modules never sit on the ship: each one reshapes or lights a part of the hull. k runs 0..1 while a new part grows in.
  const C = COL, lp = (a, b, k) => a + (b - a) * k, lpA = (a, b, k) => a.map((v, i) => Array.isArray(v) ? lpA(v, b[i], k) : lp(v, b[i], k));
  const mir = (m, a, b) => m ? [1 - b, 1 - a] : [a, b];
  let LINE = .02;
  // ribbon that lies on a surface: f(t) -> {p, n}
  function ribbon(S, f, seg, w, role, col, off) {
    seg = S.lite ? Math.max(2, Math.round(seg * .4)) : seg; const P = []; for (let i = 0; i <= seg; i++) P.push(f(i / seg));
    const side = P.map((q, i) => P[Math.min(seg, i + 1)].p.clone().sub(P[Math.max(0, i - 1)].p).normalize().cross(q.n).normalize());
    S.put(grid(1, seg, (a, t) => { const i = Math.round(t * seg); return [P[i].p.clone().addScaledVector(P[i].n, off).addScaledVector(side[i], (a - .5) * w), a, t]; }), role, col);
  }
  // accent line: a dark groove until its module is there, then a bright core with a soft halo that runs along it
  function light(S, f, seg, k, w, off) {
    w = w || LINE; off = off || 0; if (k == null) return ribbon(S, f, seg, w, 'kit', C.dk, .006 + off);
    const g = (t) => f(t * Math.max(k, .002)); if (!S.lite) ribbon(S, g, seg, w * 2.4, 'kit', C.bk, .008 + off); ribbon(S, g, seg, S.lite ? w * 1.5 : w, 'line', null, .014 + off); ribbon(S, g, seg, w * (w > .03 ? 5 : 8), 'halo', null, .022 + off);
  }
  const onHull = (B, u0, u1, v0, v1) => (t) => { const u = u0 + (u1 - u0) * t, v = v0 + (v1 - v0) * t; return { p: B.P(u, v), n: B.N(u, v) }; };
  const frame = (S, B, u0, u1, v0, v1, w, role, col, off) => { const o = w * .5 / 4; for (const [a, b, c, d, n] of [[u0 - o, u1 + o, v0, v0, 8], [u0 - o, u1 + o, v1, v1, 8], [u0, u0, v0, v1, 12], [u1, u1, v0, v1, 12]]) ribbon(S, onHull(B, a, b, c, d), n, w, role, col, off); };
  // stowed landing gear: two closed leaves with a crisp accent edge
  function doors(S, B, u0, u1, v0, v1, k) {
    const c = (v0 + v1) / 2, h = (v1 - v0) / 2 * lp(.1, 1, k); S.plate(B, u0, u1, c - h, c + h, .012, 'skin', 0xaeb8c4, 6, 10);
    frame(S, B, u0, u1, c - h, c + h, .036, 'kit', C.bk, .019); frame(S, B, u0, u1, c - h, c + h, .016, 'trim', null, .025); ribbon(S, onHull(B, u0, u1, c, c), 8, .012, 'kit', C.bk, .019);
  }
  // small service robot, facing +z
  function robot(S, s) {
    S.at(mtx(0, 0, 0, 0, 0, 0, s), () => { S.box(.36, .24, .24, 'trim', null, 0, .2, 0); S.box(.2, .1, .02, 'plate', null, 0, .19, .125); S.put(cyl(.05, .06, .08, S.n(10)), 'kit', C.mt, 0, .35, 0); S.box(.3, .17, .2, 'plate', null, 0, .46, 0); S.box(.24, .1, .02, 'kit', C.bk, 0, .46, .1);
      for (const d of [-1, 1]) { S.put(new T.SphereGeometry(.026, S.n(10), S.n(8)), 'lamp', C.cy, d * .06, .465, .112); S.put(cyl(.09, .09, .07, S.n(16)), 'kit', C.bk, d * .19, .09, .02, 0, 0, FZ); S.box(.05, .2, .07, 'kit', C.md, d * .225, .2, .02); } });
  }
  // body with a real opening of cells [i0, i1, j0, j1] in an nu x nv grid; back = lamp colour of the back wall (dark if missing)
  function bodyBay(S, B, nu, nv, role, h, depth, back) {
    if (S.lite || !h) { S.put(B.geo(S.n(nu), S.n(nv)), role); if (!h) return null; const q = [h[0] / nu, h[1] / nu, h[2] / nv, h[3] / nv]; S.plate(B, ...q, .02, 'kit', C.bk, 6, 6); return { lite: 1, u: q, c: B.P((q[0] + q[1]) / 2, (q[2] + q[3]) / 2) }; }
    const g = B.geo(nu, nv), ix = g.index.array, out = []; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { if (i >= h[0] && i < h[1] && j >= h[2] && j < h[3]) continue; const k = (j * nu + i) * 6; for (let q = 0; q < 6; q++) out.push(ix[k + q]); }
    g.setIndex(out); S.put(g, role);
    const [u0, u1, v0, v1] = [h[0] / nu, h[1] / nu, h[2] / nv, h[3] / nv], N = B.N((u0 + u1) / 2, (v0 + v1) / 2), lu = h[1] - h[0], lv = h[3] - h[2], loop = [];
    for (let i = 0; i < lu; i++) loop.push([u0 + (u1 - u0) * i / lu, v0]); for (let i = 0; i < lv; i++) loop.push([u1, v0 + (v1 - v0) * i / lv]); for (let i = 0; i < lu; i++) loop.push([u1 - (u1 - u0) * i / lu, v1]); for (let i = 0; i <= lv; i++) loop.push([u0, v1 - (v1 - v0) * i / lv]);
    S.put(grid(loop.length - 1, 1, (a, b) => { const q = loop[Math.round(a * (loop.length - 1))]; return [B.P(q[0], q[1]).addScaledVector(N, -b * depth), a, b]; }), 'kit', back ? C.md : 0x2b333f);
    S.put(grid(lu, lv, (a, b) => [B.P(u0 + (u1 - u0) * a, v0 + (v1 - v0) * b).addScaledVector(N, -depth), a, b]), back ? 'lamp' : 'kit', back || 0x161b23);
    return { c: B.P((u0 + u1) / 2, (v0 + v1) / 2), N, u: [u0, u1, v0, v1] };
  }
  const cells = (len, body, nv) => Math.max(3, Math.round(len / body * nv)); // grid rows for an opening of a given length
  // robot bay: dark recess, thin warm edge, the robot parked inside
  function bayFit(S, B, b, s, k) { const u = b.u; frame(S, B, u[0], u[1], u[2], u[3], .03, 'kit', C.dk, .016); frame(S, B, u[0], u[1], u[2], u[3], S.lite ? .024 : .013, 'lamp', 0xff9d3c, .023); if (b.lite) return; S.at(new T.Matrix4().makeTranslation(b.c.x - .15, b.c.y - .36 * s, b.c.z).multiply(mtx(0, 0, 0, 0, FZ - .15, 0)), () => robot(S, s * lp(.3, .88, k))); }
  // smooth wing through sections [x, y, zLead, zTrail, thickness]; o.cells = solar fields [c0, c1, s0, s1] in the upper skin
  const AF = [[0, 0], [.03, .35], [.12, .72], [.3, 1], [.55, .85], [.8, .42], [1, .04], [1, -.04], [.7, -.4], [.3, -.6], [.08, -.35], [0, 0]];
  function wing(S, d, sec, o) {
    const m = sec.length - 1, at = (s) => { const i = Math.min(m - 1, Math.floor(s * m)), t = s * m - i; return lpA(sec[i], sec[i + 1], t); }, na = AF.length - 1, ns = S.n(o.ns || 15);
    const up = (s) => { const a = at(Math.max(0, s - .02)), b = at(Math.min(1, s + .02)), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; };
    const pt = (c, h, s, lift) => { const q = at(s), n = up(s), y = h * q[4] + (lift || 0); return V3(d * (q[0] + n[0] * y), q[1] + n[1] * y, q[2] + (q[3] - q[2]) * c); };
    const top = (c) => { for (let i = 0; i < 6; i++) if (c <= AF[i + 1][0]) return AF[i][1] + (AF[i + 1][1] - AF[i][1]) * (c - AF[i][0]) / (AF[i + 1][0] - AF[i][0]); return 0; }, ring = (a) => AF[Math.round((d > 0 ? a : 1 - a) * na)];
    const e1 = 1 - (o.tip || 0); S.put(grid(na, ns, (a, s) => { const q = ring(a); return [pt(q[0], q[1], s * e1), a, s]; }), 'skin');
    if (o.tip) S.put(grid(na, 3, (a, s) => { const q = ring(a); return [pt(q[0], q[1], e1 + s * o.tip), a, s]; }), 'trim');
    S.put(grid(na, 1, (a, b) => { const q = b ? [.5, 0] : ring(a); return [pt(q[0], q[1], 1), a, b]; }), o.tip ? 'trim' : 'skin'); // closed end
    const patch = (c0, c1, s0, s1, lift, role) => S.put(grid(S.n(8), S.n(12), (a, b) => { const s = s0 + (s1 - s0) * b, c = (d > 0 ? a : 1 - a) * (c1 - c0) + c0, p = pt(c, top(c), s, lift); return [p, p.x * 1.6, p.z * 1.6]; }), role);
    for (const [c0, c1, s0, s1] of o.cells || []) { const k = o.k, c = (s0 + s1) / 2, h = (s1 - s0) / 2 * lp(.05, 1, k); patch(c0 - .012, c1 + .012, c - h - .008, c + h + .008, .006, 'trim'); patch(c0, c1, c - h, c + h, .011, 'cell'); }
    if (o.line != null) light(S, (t) => { const s = .02 + t * .965, n = up(s); return { p: pt(.05, top(.05), s), n: V3(d * n[0], n[1], 0) }; }, 24, o.line, LINE * .85);
    if (o.side != null) for (const c of [0, 1]) light(S, (t) => { const s = .08 + t * (e1 - .1), n = up(s), h = c ? -.6 : 1; return { p: pt(.3, h, s), n: V3(d * n[0], n[1], 0).multiplyScalar(c ? -1 : 1) }; }, 8, o.side, LINE * .8);
    return { pt, top };
  }
  function bell(S, x, y, z, r, len, sx) {
    const pts = []; for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push(new T.Vector2(r * (.42 + .58 * Math.sqrt(t)), -len * t)); }
    S.at(mtx(x, y, z, 0, 0, 0, sx || 1, 1, 1), () => { S.put(new T.LatheGeometry(pts, S.n(24)), 'kit', C.bl, 0, 0, 0, FZ); S.put(new T.TorusGeometry(r * .99, r * .06, S.n(6), S.n(24)), 'kit', C.mt, 0, 0, -len); S.put(new T.CircleGeometry(r * .62, S.n(20)), 'burn', null, 0, 0, -len * .28, 0, PI); });
  }
  const bells = (S, list, sx) => { for (const [x, y, z, r] of list) { bell(S, x, y, z, r, r * 1.7, sx); S.plume(x, y, z - r * 1.25, r * .76, r * 4.2, sx); } };
  // engine module: the tail grows into one wide sculpted block with a recessed slot and a single long flame
  function engineBlock(S, z0, z1, w0, w1, h, y, k, fl) {
    z1 = lp(z0 - .45, z1, k); const L = z0 - z1, B = loft([[z0 + .02, 0, y, w0 * .9, h * 1.05, h * .85, 3], [z0 - L * .3, 0, y, w0, h * 1.25, h, 3.2], [z0 - L * .75, 0, y, lp(w0, w1, .8), h * 1.02, h * .9, 3.6], [z1, 0, y, w1, h * .74, h * .68, 3.6]]); S.put(B.geo(S.n(52), S.n(20)), 'skin');
    S.plate(B, .3, .7, .55, 1, .02, 'kit', C.dk, 20, 5); S.plate(B, .82, 1.18, .5, 1, .02, 'kit', C.dk, 20, 5); if (!S.lite) for (const v of [.62, .7, .78]) ribbon(S, onHull(B, .32, .68, v, v), 20, .02, 'trim', null, .028);
    const rim = (v, q, dz) => (a) => { const p = B.P(a, v); return V3(p.x * q, y + (p.y - y) * q, p.z + dz); }, r0 = rim(1, 1.012, 0), r1 = rim(1, .9, .02), r2 = rim(1, .78, L * .3), c = V3(0, y, z1 + L * .3), n = S.n(48);
    S.put(grid(n, 1, (a, b) => [(b ? r1 : r0)(a), a, b]), 'trim'); S.put(grid(n, 1, (a, b) => [(b ? r2 : r1)(a), a, b]), 'kit', C.bk); S.put(grid(n, 1, (a, b) => [b ? c : r2(a), a, b]), 'burn');
    for (const q of [-.5, 0, .5]) S.box(.035, h * 1.1, L * .22, 'kit', C.dk, q * w1 * 1.45, y, z1 + L * .17);
    S.plume(0, y, z1 + L * .2, h * .62, (fl || 4.6) * lp(.3, 1, k), w1 * .72 / (h * .62), true); for (const q of [-.55, .55]) S.glow(q * w1, y, z1, h * 4.5 * k, 0, 1);
    for (const m of [0, 1]) light(S, onHull(B, m ? .7 : .3, m ? .72 : .28, .06, .97), 14, k); return B;
  }
  // flat phased-array panels set into the spine
  function arrayPanels(S, B, uh, v0, v1, n, k, uc) { for (let i = 0; i < n; i++) { const a = v0 + (v1 - v0) * (i + .06) / n, b = v0 + (v1 - v0) * (i + .94) / n; S.plate(B, (uc || .5) - uh * lp(.15, 1, k), (uc || .5) + uh * lp(.15, 1, k), a, b, .016, 'array', null, 4, 3); } }
  const ribs = (S, B, u0, u1, v0, v1, n, col, k) => { for (let i = 0; i < n; i++) { const q = v0 + (v1 - v0) * i / (n - 1), w = Math.min(.012, (v1 - v0) / n * .45); for (const m of [0, 1]) S.plate(B, ...mir(m, u0, u1), q, q + w, .022 * lp(.3, 1, k), 'skin', col, 8, 1); } };
  // side body that flows out of the hull; k pulls it back inside
  const sponson = (st, d, k, k9) => { const e = st[st.length - 1], q = lp(.2, .9, k9); return loft([...st, [e[0] - lp(.55, .06, k9), e[1] * .95, e[2], e[3] * q, e[4] * q, e[5] * q, 2.4]].map(([z, x, y, w, a, b, e]) => [z, d * lp(x * .72, x, k), y, w * lp(.4, 1, k), a * lp(.5, 1, k), b * lp(.5, 1, k), e])); };
  // seg = [module, v0, v1] along a body: the ship's light line, lit piece by piece
  const chain = (S, B, u, seg, K) => { for (const m of [0, 1]) for (const [i, a, b] of seg) if (b > a) light(S, (t) => { const q = a + (b - a) * t, x = m ? 1 - u(q) : u(q); return { p: B.P(x, q), n: B.N(x, q) }; }, 12, K.has(i) ? K[i] : null); };

  // ---------- the five ships: K[i] = how far module i has grown (0..1), K.has(i), K.n = sum ----------
  const SHIPS = {};
  // clear lens instead of the painted nose
  function lensNose(S, B, e, k, r) { S.put(grid(S.n(36), S.n(12), (a, b) => [B.P(a, b * e).addScaledVector(B.N(a, Math.max(.004, b * e)), .012), a, b]), 'visor'); ribbon(S, onHull(B, 0, 1, e, e), 36, .05, 'trim', null, .018); light(S, onHull(B, 0, 1, e + .012, e + .012), 36, k, LINE * .9); const p = B.P(0, .02); S.glow(p.x, B.P(.5, .02).y * .5 + p.y * .5, p.z, r * k, S.lineCol, 4); }

  SHIPS[1] = (S, K) => { // explorer shuttle -> long blended delta
    LINE = .015 + K.n * .0017; const has = K.has, gw = Math.max(0, K.n - 4) / 6, k9 = K[9];
    const L4 = .95 * K[4], L3 = .62 * K[3], X = (z) => z > 1.3 ? z + (z - 1.3) / .82 * L3 : z > .25 ? z : z > -.35 ? z - (.25 - z) / .6 * L4 : z - L4;
    const B = loft([[2.12, 0, -.13, .028, .022, .022, 2], [2.05, 0, -.13, .17, .10, .09, 2], [1.85, 0, -.11, .31, .18, .15, 2.1], [1.5, 0, -.08, .46, .29, .20, 2.2], [1.05, 0, -.04, .60, .46, .25, 2.3], [.5, 0, 0, .70, .58, .28, 2.5], [-.2, 0, 0, .75, .61, .30, 2.7], [-.9, 0, 0, .75, .58 - k9 * .06, .30, 2.8], [-1.4, 0, 0, .69, .52 - k9 * .16, .28, 2.7], [-1.7, 0, .02, .60, .44 - k9 * .26, .25, 2.6]].map(q => [X(q[0]), ...q.slice(1)]));
    const zN = X(2.12), zT = X(-1.7), v = (z) => (zN - X(z)) / (zN - zT), nu = 56, nv = 60, j0 = Math.round(v(1.02) * nv), rows = cells(.5, 3.82 + (has(4) ? .95 : 0) + (has(3) ? .62 : 0), nv);
    const bay = bodyBay(S, B, nu, nv, 'hull', has(8) ? [13, 18, j0, j0 + rows] : null, .3); S.put(B.cap(1, .08), 'kit', C.dk); if (bay) bayFit(S, B, bay, .5, K[8]);
    const c0 = v(1.36), c1 = v(lp(.68, .2, K[6])), gl = has(6) ? 'visor' : 'glass'; S.plate(B, .332, .668, c0, c1 + .012, .018, 'kit', C.dk, 20, 8, .3);
    for (const [a, b] of [[.352, .402], [.408, .468], [.474, .526], [.532, .592], [.598, .648]]) S.plate(B, a, b, c0 + .016, c1, .04, gl, null, 5, 8, .1 * K[6]);
    if (has(3)) lensNose(S, B, v(1.72), K[3], .9);
    if (has(0)) arrayPanels(S, B, .03, c1 + .045, .9, 7, K[0]); else S.plate(B, .475, .525, c1 + .05, .93, .02, 'kit', C.md, 4, 10);
    chain(S, B, (q) => .318 + .012 * Math.sin(q * 3), [[3, has(3) ? v(1.72) + .012 : v(1.84), v(1.36)], [5, v(1.36), v(1.02)], [6, v(1.02), v(.5)], [8, v(.5), v(.1)], [4, v(.1), v(-.45)], [0, v(-.45), v(-.8)], [1, v(-.8), v(-1.15)], [7, v(-1.15), v(-1.4)], [9, v(-1.4), .995]], K);
    if (has(4)) ribs(S, B, .345, .455, v(.2), v(-.34), 7, 0xc9d1da, K[4]); if (has(5)) light(S, onHull(B, -.32, .32, v(1.34), v(1.34)), 48, K[5], .036);
    for (const d of [-1, 1]) {
      const R = (a, b) => d > 0 ? [a, b] : [1 - b, 1 - a];
      if (has(1)) { const P = sponson([[X(.42), .60, -.06, .02, .02, .02, 2], [X(.1), .68, -.07, .16, .1, .12, 2.2], [X(-.4), .78, -.05, .32, .2, .2, 2.4], [X(-1.1), .84, -.02, .42, .29, .24, 2.6], lpA([X(-1.75), .8, 0, .36, .24, .2, 2.8], [X(-1.75), .66, .02, .30, .2, .18, 3], k9)], d, K[1], k9); S.put(P.geo(S.n(30), S.n(28)), 'skin'); S.put(P.cap(1, .05), 'kit', C.dk); light(S, onHull(P, d > 0 ? .33 : .67, d > 0 ? .33 : .67, .12, .98), 22, K[1]); S.plate(P, ...R(.03, .175), .12, .98, .01, 'kit', C.dk, 8, 14); S.plate(P, ...R(.28, .312), .42, .94, .012, 'trim', null, 2, 12); if (has(7)) doors(S, P, ...R(.19, .268), .38, .72, K[7]); }
      else if (has(7)) doors(S, B, ...R(.2, .285), v(.35), v(-.3), K[7]);
      const k2 = K[2], a = [[.6, -.12, X(-.35), X(-1.57), .075], [.9, -.147, X(-.61), X(-1.59), .06], [1.2, -.173, X(-.86), X(-1.6), .048], [1.5, -.2, X(-1.12), X(-1.62), .035]], b = [[.5, -.08, X(.6), X(-1.55), .1], [1.1, -.09, X(-.3), X(-1.75), .085], [1.8 + gw * .5, -.06, X(-1) - gw * .2, X(-1.95) - gw * .25, .05], [2.5 + gw * 1.2, .02 + gw * .1, X(-1.8) - gw * .8, X(-2.2) - gw * .8, .018]], w = lpA(a, b, k2), tp = w[3];
      wing(S, d, w, { tip: lp(.2, .07, k2), line: has(2) ? k2 : null, k: k2, cells: has(2) ? [[.13, .5, .36, .64], [.53, .86, .36, .64], [.16, .82, .67, .91]] : null }); S.lampBall(d * tp[0], tp[1], (tp[2] + tp[3]) / 2, d > 0 ? C.gr : C.red, 0, .022);
      const k6 = K[6], e = .45 * k6 * k9, F = lpA([[.44, .42, X(-.92), X(-1.74), .055], [.8, 1.12, X(-1.55), X(-1.91), .024]], [[.54, .28, X(-.55), X(-1.9) - e, .06], [1.04 + e * .3, 1.22 + e * .5, X(-2.15) - e * 1.3, X(-2.5) - e * 1.4, .02]], k6); wing(S, d, F, { tip: lp(.28, .16, k6), ns: 6, side: has(6) ? k6 : null });
      if (has(6)) { const q = F[1]; S.put(new T.CapsuleGeometry(.02, .26, 4, S.n(8)), 'line', null, d * q[0], q[1] + .01, (q[2] + q[3]) / 2, FZ); S.glow(d * q[0], q[1], (q[2] + q[3]) / 2, .6 * k6, S.lineCol, 4); }
    }
    if (has(9)) engineBlock(S, X(-1), X(-2.5) - .45, lp(.66, .98, K[1]), lp(.76, 1.06, K[1]), .27, .03, k9, 5.6); else bells(S, [[-.28, .08, X(-1.6), .21], [.28, .08, X(-1.6), .21]]);
  };
  SHIPS[2] = (S, K) => { // split-nose dart -> longer, sharper dart with wide forward wings
    LINE = .013 + K.n * .0013; const has = K.has, gw = Math.max(0, K.n - 4) / 6, k9 = K[9], L4 = .9 * K[4], X = (z) => z > 0 ? z : z > -.5 ? z + z / .5 * L4 : z - L4;
    const B = loft([[1.15, 0, .02, .16, .08, .08, 2.2], [.8, 0, .02, .36, .22, .14, 2.3], [.3, 0, .02, .56, .31, .17, 2.4], [-.4, 0, .02, .66, .31, .18, 2.8], [-1.1, 0, .02, .66, .26, .17, 3], [-1.65, 0, .02, .56, .2 - k9 * .08, .15, 3]].map(q => [X(q[0]), ...q.slice(1)])), zN = 1.15, zT = X(-1.65), v = (z) => (zN - X(z)) / (zN - zT);
    S.put(B.geo(S.n(48), S.n(42)), 'hull'); S.put(B.cap(1, .08), 'kit', C.dk); S.put(B.cap(0), 'kit', C.dk);
    const c1 = v(lp(-.02, -.42, K[6])), gl = has(6) ? 'visor' : 'glass'; S.plate(B, .345, .655, .1, c1 + .02, .016, 'kit', C.dk, 16, 8, .3); for (const [a, b] of [[.365, .43], [.437, .563], [.57, .635]]) S.plate(B, a, b, .13, c1, .045, gl, null, 6, 8);
    if (has(0)) arrayPanels(S, B, .036, c1 + .05, .95, 6, K[0]); else S.plate(B, .465, .535, c1 + .05, .95, .02, 'kit', C.md, 4, 8);
    if (has(4)) ribs(S, B, .33, .45, v(-.03), v(-.48), 7, 0xaebccb, K[4]);
    chain(S, B, () => .305, [[8, v(.25), v(-.15)], [4, v(-.15), v(-.48)], [0, v(-.48), v(-.8)], [1, v(-.8), v(-1.1)], [7, v(-1.1), v(-1.35)], [9, v(-1.35), .99]], K);
    for (const d of [-1, 1]) {
      const R = (a, b) => d > 0 ? [a, b] : [1 - b, 1 - a], k3 = K[3] * .95, p = loft([[2.55 + k3, d * (.5 - k3 * .06), -.02, .007, .006, .006, 2], [2.3 + k3 * .85, d * (.5 - k3 * .05), -.02, .08, .055, .045, 2.2], [1.7 + k3 * .5, d * .49, 0, .16, .115, .09, 2.4], [.9, d * .46, 0, .22, .17, .12, 2.6], [.1, d * .42, 0, .22, .18, .12, 2.6], [-.3, d * .36, 0, .16, .1, .08, 2.6]]), pv = (z) => (2.55 + k3 - z) / (2.85 + k3);
      const bay = bodyBay(S, p, 36, 34, 'hull', has(8) && d > 0 ? [7, 11, 17, 22] : null, .17); if (bay) bayFit(S, p, bay, .3, K[8]); S.plate(p, ...R(.4, .6), pv(1.75 + k3 * .5), pv(.5), .022, 'trim', null, 4, 10); if (has(3)) lensNose(S, p, .2, K[3], .6); else S.lampBall(d * .5, -.02, 2.54, C.cy, 1.5, .02);
      const u = d > 0 ? .32 : .68, l0 = has(3) ? .215 : .08; light(S, onHull(p, u, u, l0, .48), 16, has(3) ? K[3] : null); light(S, onHull(p, u, u, .48, pv(.32)), 14, has(5) ? K[5] : null); light(S, onHull(p, d > 0 ? .69 : .31, d > 0 ? .69 : .31, l0, pv(.95)), 16, has(6) ? K[6] : null); if (has(5)) light(S, onHull(p, -.31, .31, .47, .47), 26, K[5], .03);
      if (has(1)) { const P = sponson([[.55, .5, -.03, .03, .03, .03, 2], [.1, .6, -.04, .14, .1, .1, 2.2], [X(-.4), .72, -.03, .26, .17, .15, 2.5], [X(-1.1), .74, 0, .3, .19, .16, 2.8], lpA([X(-1.7), .66, .02, .24, .15, .13, 3], [X(-1.7), .52, .02, .26, .15, .13, 3], k9)], d, K[1], k9); S.put(P.geo(S.n(28), S.n(26)), 'skin'); S.put(P.cap(1, .05), 'kit', C.dk); light(S, onHull(P, u, u, .1, .98), 22, K[1]); S.plate(P, ...R(.03, .17), .14, .98, .01, 'kit', C.dk, 8, 12); }
      if (has(7)) doors(S, p, ...R(.205, .295), .7, .84, K[7]);
      const k2 = K[2], y = L4, a = [[.5, .02, -.5 - y, -1.55 - y, .07], [1, .045, -.16 - y, -.98 - y, .055], [1.55, .07, .21 - y, -.36 - y, .04], [2.05, .1, .55 - y, .21 - y, .024]], b = [[.45, .02, .0 - y * .7, -1.6 - y, .1], [1.1, .03, .05 - y * .7, -1.3 - y, .08], [1.95 + gw * .4, .06, .55 - y * .7 + gw * .1, -.55 - y * .8, .05], [2.6 + gw * .9, .1, 1.2 - y * .7 + gw * .55, .72 - y * .7 + gw * .5, .018]], w = lpA(a, b, k2), t = w[3];
      wing(S, d, w, { tip: lp(.18, .07, k2), line: has(2) ? k2 : null, k: k2, cells: has(2) ? [[.14, .5, .36, .64], [.53, .85, .36, .64], [.16, .8, .67, .91]] : null }); S.lampBall(d * t[0], t[1], (t[2] + t[3]) / 2, d > 0 ? C.gr : C.red, 0, .02);
      const k6 = K[6], e = .4 * k6 * k9, F = lpA([[.4, .15, -1 - y, -1.62 - y, .045], [.62, .78, -1.6 - y, -1.9 - y, .02]], [[.44, .12, -.65 - y, -1.75 - y - e, .05], [.8 + e * .3, .98 + e * .4, -1.95 - y - e * 1.2, -2.25 - y - e * 1.2, .017]], k6); wing(S, d, F, { tip: lp(.3, .16, k6), ns: 6, side: has(6) ? k6 : null });
      if (has(6)) { const q = F[1]; S.put(new T.CapsuleGeometry(.017, .2, 4, S.n(8)), 'line', null, d * q[0], q[1] + .01, (q[2] + q[3]) / 2, FZ); S.glow(d * q[0], q[1], (q[2] + q[3]) / 2, .5 * k6, S.lineCol, 4); }
    }
    if (has(9)) engineBlock(S, X(-1), X(-2.4) - .35, lp(.64, .84, K[1]), lp(.7, .9, K[1]), .19, .03, k9, 5); else bells(S, [[-.32, .04, X(-1.56), .17], [.32, .04, X(-1.56), .17]], 1.35);
  };
  SHIPS[3] = (S, K) => { // stacked cruiser -> long liner whose decks melt into one line
    LINE = .014 + K.n * .0014; const has = K.has, m = K.n / 10, gw = Math.max(0, K.n - 4) / 6, k9 = K[9], k6 = K[6], L4 = 1.35 * K[4], L3 = .95 * K[3], X = (z) => z > 1.4 ? z + (z - 1.4) / 1.35 * L3 : z > -.5 ? z : z > -1.05 ? z - (-.5 - z) / .55 * L4 : z - L4;
    const B = loft([[2.75, 0, -.08, .03, .025, .035, 2.4], [2.5, 0, -.06, .24, .15, .19, 2.8], [1.9, 0, 0, .48, .28, .32, 3.4], [1.1, 0, 0, .6, .34, .38, 4], [-.55, 0, 0, .64, .37, .4, 4.2], [-1.4, 0, 0, .66, .4, .42, 4.2], [-2, 0, 0, .56, .34 - k9 * .1, .34 - k9 * .06, 4]].map(q => [X(q[0]), ...q.slice(1)])), zN = X(2.75), zT = X(-2), v = (z) => (zN - X(z)) / (zN - zT);
    const nu = 60, nv = 64, j0 = Math.round(v(.5) * nv), rows = cells(.86, 4.75 + (has(3) ? .95 : 0) + (has(4) ? 1.35 : 0), nv), bay = bodyBay(S, B, nu, nv, 'hull', [13, 19, j0, j0 + rows], .34, has(8) ? null : 0xd08a48); S.put(B.cap(1, .06), 'kit', C.dk);
    if (has(8)) bayFit(S, B, bay, .62, K[8]); else { const u = bay.u; frame(S, B, u[0], u[1], u[2], u[3], .04, 'trim', null, .016); if (!bay.lite) { S.put(new T.CapsuleGeometry(.09, .3, S.n(5), S.n(12)), 'plate', null, bay.c.x - .16, bay.c.y - .06, bay.c.z, FZ); S.box(.3, .02, .14, 'trim', null, bay.c.x - .16, bay.c.y - .06, bay.c.z - .1); } }
    const deck = (a, b, nv2) => { const q = loft(lpA(a, b, m)); S.put(q.geo(S.n(32), S.n(nv2)), 'hull'); S.put(q.cap(0), 'skin'); S.put(q.cap(1), 'skin'); return q; };
    const D1 = deck([[1.75, 0, .36, .28, .1, .1, 4], [1.4, 0, .38, .54, .15, .12, 5], [.2, 0, .38, .6, .17, .12, 5], [X(-1.6), 0, .38, .62, .17, .12, 5], [X(-1.95), 0, .36, .5, .13, .1, 4]], [[X(2.15), 0, .1, .1, .06, .1, 2.6], [1.45, 0, .28, .38, .17, .12, 3], [.2, 0, .36, .54, .26, .12, 3.2], [X(-1.45), 0, .34, .56, .26, .12, 3.2], [X(-2.05) - .1 * k9, 0, .2, .3, .08, .1, 3]], 26);
    const D2 = deck([[.62, 0, .56, .3, .12, .1, 4], [.3, 0, .58, .44, .17, .1, 5], [-.5, 0, .58, .47, .18, .1, 5], [X(-1.45), 0, .58, .47, .18, .1, 5], [X(-1.72), 0, .56, .34, .13, .1, 4]], [[1.3, 0, .38, .06, .05, .08, 2.4], [.7, 0, .52, .25, .16, .1, 2.6], [-.3, 0, .58, .36, .26, .1, 2.8], [X(-1.2), 0, .54, .34, .22, .1, 2.8], [X(-1.95), 0, .36, .12, .06, .1, 2.4]], 24);
    if (has(6)) { const H = loft([[lp(.2, .75, m), 0, .6, .05, .04, .06, 2.2], [lp(-.02, .35, m), 0, .68, .19, .13 * k6, .08, 2.4], [-.3, 0, .74, .24, .24 * k6, .08, 2.6], [-1, 0, .74, .2, .2 * k6, .08, 2.6], [X(-1.5), 0, .62, .05, .05, .06, 2.2]]); S.put(H.geo(S.n(28), S.n(20)), 'skin'); S.plate(H, .29, .71, .1, .46, .018, 'visor', null, 14, 8, .45); light(S, onHull(H, .27, .27, .08, .95), 18, k6, LINE * .8); light(S, onHull(H, .73, .73, .08, .95), 18, k6, LINE * .8); }
    else S.at(mtx(-.12, .72, -.85), () => { S.box(.44, .2, .78, 'plate', null, 0, .08, 0); S.box(.36, .22, .56, 'plate', null, 0, .26, -.02); S.box(.5, .14, .44, 'plate', null, 0, .42, .03); S.box(.51, .07, .4, 'glass', null, 0, .425, .06); S.box(.54, .035, .48, 'trim', null, 0, .505, .03); });
    if (has(0)) { const z0 = has(6) ? -1.62 : -1.25; arrayPanels(S, D2, .05, (lp(.62, 1.3, m) - X(z0)) / (lp(.62, 1.3, m) - lp(X(-1.72), X(-1.95), m)), .95, 3, K[0]); arrayPanels(S, D1, .034, .1, lp(.28, .2, m), 4, K[0]); }
    if (has(3)) lensNose(S, B, v(2.42), K[3], .9); else S.lampBall(0, -.08, 2.77, C.cy, 1, .022);
    chain(S, B, () => .3 + .02 * m, [[3, has(3) ? v(2.42) + .014 : v(2.6), v(1.95)], [5, v(1.95), v(1.4)], [6, v(1.4), v(.95)], [8, v(.95), v(.56)], [0, bay.u[3] + .012, v(-.5)], [4, v(-.5), v(-1.05)], [1, v(-1.05), v(-1.4)], [7, v(-1.4), v(-1.7)], [9, v(-1.7), .99]], K);
    if (has(4)) ribs(S, B, .17, .285, v(-.52), v(-1.03), 9, 0xa9b6c4, K[4]); if (has(5)) light(S, onHull(B, -.3, .3, v(1.95), v(1.95)), 44, K[5], .034);
    for (const d of [-1, 1]) {
      const R = (a, b) => d > 0 ? [a, b] : [1 - b, 1 - a], k2 = K[2];
      if (has(1)) { const P = sponson([[-.42, .6, -.1, .02, .03, .03, 2], [-.75 - L4 * .3, .7, -.1, .16, .15, .15, 2.3], [X(-1.2), .78, -.08, .27, .23, .22, 2.6], [X(-1.65), .76, -.06, .28, .23, .22, 2.8], lpA([X(-2.05), .66, -.04, .22, .18, .18, 3], [X(-2.05), .56, -.02, .24, .18, .18, 3], k9)], d, K[1], k9); S.put(P.geo(S.n(30), S.n(28)), 'skin'); S.put(P.cap(1, .05), 'kit', C.dk); light(S, onHull(P, d > 0 ? .33 : .67, d > 0 ? .33 : .67, .1, .98), 22, K[1]); S.plate(P, ...R(.03, .17), .14, .98, .01, 'kit', C.dk, 8, 12); }
      if (has(7)) doors(S, B, ...R(.17, .25), v(1.75), v(1.05), K[7]);
      const a = [[.55, -.1, X(-1.2), X(-1.95), .06], [.72, -.193, X(-1.42), X(-2.05), .052], [.88, -.287, X(-1.63), X(-2.15), .042], [1.05, -.38, X(-1.85), X(-2.25), .03]], b = [[.5, -.12, X(-.55) + L4 * .35, X(-1.75), .1], [1.1, -.12, X(-1.1) + L4 * .2, X(-1.95), .08], [1.8 + gw * .4, -.08, X(-1.65), X(-2.2) - gw * .1, .05], [2.4 + gw * .9, 0, X(-2.2) - gw * .4, X(-2.5) - gw * .4, .018]], w = lpA(a, b, k2), t = w[3];
      wing(S, d, w, { tip: lp(.3, .07, k2), line: has(2) ? k2 : null, k: k2, cells: has(2) ? [[.14, .5, .36, .64], [.53, .85, .36, .64], [.16, .8, .67, .91]] : null }); S.lampBall(d * t[0], t[1], (t[2] + t[3]) / 2, d > 0 ? C.gr : C.red, 0, .022);
    }
    if (has(9)) engineBlock(S, X(-1.45), X(-2.75) - .3, lp(.66, .88, K[1]), lp(.74, .98, K[1]), .29, -.02, k9, 5.4); else bells(S, [[-.27, .16, X(-1.93), .16], [.27, .16, X(-1.93), .16], [-.27, -.17, X(-1.93), .16], [.27, -.17, X(-1.93), .16]]);
  };
  SHIPS[4] = (S, K) => { // two prongs and a broken warp ring -> long spear, the ring closes into one circle held by the wings
    LINE = .015 + K.n * .0013; const has = K.has, gw = Math.max(0, K.n - 4) / 6, k9 = K[9], k2 = K[2], k6 = K[6], L4 = K[4], k3 = .95 * K[3], X = (z) => z > -.2 ? z : z > -.8 ? z - (-.2 - z) / .6 * L4 : z - L4;
    const B = loft([[.75, 0, 0, .5, .2, .22, 4], [.4, 0, 0, .74, .36, .34, 4.2], [-.6, 0, 0, .82, .44, .4, 4.2], [-1.5, 0, 0, .78, .42 - k9 * .06, .38, 4], [-2, 0, 0, .62, .32 - k9 * .12, .3, 4]].map(q => [X(q[0]), ...q.slice(1)])), zT = X(-2), v = (z) => (.75 - X(z)) / (.75 - zT);
    S.put(B.geo(S.n(48), S.n(38)), 'hull'); S.put(B.cap(1, .06), 'kit', C.dk); S.put(B.cap(0), 'skin', 0xb0b8c6);
    const h1 = .35 + .55 * k6, H = loft([[h1, 0, .36, .1, .06, .1, 2.4], [.27 * k6, 0, .42, .34, .2, .1, 2.8], [X(-.9), 0, .42, .4, .28, .1, 3.2], [X(-1.5), 0, .4, .3, .2, .1, 3], [X(-1.95), 0, .3 - k9 * .04, .16, .08, .1, 2.6]]); S.put(H.geo(S.n(34), S.n(28)), 'skin');
    const cv = lp(.3, .4, k6); S.plate(H, .34, .66, .05, cv, .02, has(6) ? 'visor' : 'glass', null, 12, 8, .35); if (has(6)) for (const s of [0, 1]) light(S, onHull(H, s ? .625 : .375, s ? .672 : .328, .06, cv + .02), 12, k6, LINE * .8);
    if (has(0)) arrayPanels(S, H, .07, cv + .06, .93, 6, K[0]); else S.plate(H, .44, .56, cv + .07, .9, .018, 'kit', C.dk, 4, 8);
    if (has(4)) ribs(S, B, .225, .4, v(-.2), v(-.78), 7, 0xc4ccd8, K[4]);
    chain(S, B, () => .325, [[8, .14, v(0)], [4, v(0), v(-.8)], [1, v(-.8), v(-1.4)], [9, v(-1.4), .98]], K);
    for (const d of [-1, 1]) {
      const R = (a, b) => d > 0 ? [a, b] : [1 - b, 1 - a], z0 = 2.85 + k3, p = loft([[z0, d * (.5 - k3 * .1), -.02, .012, .012, .012, 2.2], [2.6 + k3 * .75, d * (.54 - k3 * .06), 0, .13 - k3 * .02, .12, .11, 2.8], [1.8 + k3 * .3, d * .64, 0, .23, .24, .22, 3.6], [.7, d * .66, 0, .28, .3, .27, 4], [.1, d * .6, 0, .28, .3, .27, 4], [-.25, d * .5, 0, .24, .22, .2, 4]]), pv = (z) => (z0 - z) / (z0 + .25);
      const bay = bodyBay(S, p, 34, 38, 'hull', has(8) && d > 0 ? [8, 11, 24, 30] : null, .2); if (bay) bayFit(S, p, bay, .34, K[8]); S.plate(p, .4, .6, .15, pv(.72), .035, 'trim', null, 6, 14); S.lampBall(d * (.5 - k3 * .1), -.02, z0 + .02, d > 0 ? C.gr : C.red, 0, .02);
      const u = d > 0 ? .33 : .67, ui = d > 0 ? .72 : .28; light(S, onHull(p, u, u, .06, .46), 20, has(3) ? K[3] : null); light(S, onHull(p, u, u, .46, .62), 10, has(5) ? K[5] : null); light(S, onHull(p, u, u, .62, pv(.5)), 12, has(7) ? K[7] : null); light(S, onHull(p, ui, ui, .1, pv(.95)), 20, has(3) ? K[3] : null);
      if (has(5)) light(S, onHull(p, -.31, .31, .46, .46), 30, K[5], .034); if (has(7)) doors(S, p, ...R(.17, .235), .6, .8, K[7]);
      if (has(1)) { const P = sponson([[.6, .82, -.03, .03, .03, .03, 2], [.2, .9, -.03, .17, .16, .16, 2.4], [X(-.5), 1, -.02, .32, .26, .26, 2.8], [X(-1.4), .98, 0, .34, .28, .26, 3], lpA([X(-2.02), .84, 0, .26, .21, .19, 3], [X(-2.05), .7, 0, .3, .2, .18, 3], k9)], d, K[1], k9); S.plate(P, ...R(.03, .165), .14, .98, .01, 'kit', C.dk, 8, 12);
        S.put(P.geo(S.n(32), S.n(30)), 'skin'); S.put(P.cap(1, .05), 'kit', C.dk); light(S, onHull(P, u, u, .1, .97), 26, K[1]); S.plate(P, ...R(.355, .39), .3, .92, .012, 'trim', null, 2, 14); }
    }
    if (has(3)) { const E = loft([[1.75, 0, .02, .2, .2, .2, 2], [1.5, 0, .02, .27, .26, .26, 2], [.9, 0, .02, .34, .3, .28, 2.6], [.4, 0, 0, .42, .3, .28, 3]].map(q => [lp(.7, q[0], K[3]), ...q.slice(1)])), z = lp(.7, 1.75, K[3]); S.put(E.geo(S.n(34), S.n(12)), 'skin'); S.put(new T.SphereGeometry(.2, S.n(28), S.n(12), 0, 7, 0, FZ), 'visor', null, 0, .02, z - .01, FZ, 0, 0, 1, .7, 1); S.put(new T.TorusGeometry(.212, .025, S.n(8), S.n(36)), 'trim', null, 0, .02, z); S.put(new T.TorusGeometry(.12, .009, S.n(6), S.n(30)), 'line', null, 0, .02, z + .115); S.glow(0, .02, z + .14, .95 * K[3], S.lineCol, 4); }
    else { S.rod(V3(0, 0, .6), V3(0, 0, 2.5), .05, C.mt, 'kit', 10); for (const [z, r] of [[.95, .22], [1.3, .19], [1.65, .16], [2, .13]]) { S.put(new T.TorusGeometry(r, .03, S.n(8), S.n(28)), 'trim', null, 0, 0, z); for (let i = 0; i < 3; i++) S.rod(V3(0, 0, z), V3(Math.cos(i * 2.094) * r, Math.sin(i * 2.094) * r, z), .012, C.md, 'kit', 5); } S.put(new T.SphereGeometry(.08, S.n(14), S.n(10)), 'lamp', 0xe6ccff, 0, 0, 2.52); S.glow(0, 0, 2.52, .9, 0xb070ff, 0); }
    // ring: the gaps close with every module; the wings and two blades carry it once the solar module is in
    const R = 1.5 + K.n * .022, RZ = X(-1.05) + .3 * (1 - K.n / 10), full = K.n > 9.999 || K.all, da = full ? lp(2, 2.0945, Math.min(1, K.n / 10)) : 1.7 + K.n * .03, w = .2;
    if (!has(2)) for (let i = 0; i < 3; i++) { const a = FZ + i * 2.094, q = i ? .5 : .55; S.at(mtx(Math.cos(a) * q, Math.sin(a) * q, RZ, 0, 0, a - FZ), () => { S.box(.2, .5, .5, 'plate', null, 0, .32, 0); S.box(.26, .07, .56, 'trim', null, 0, .58, 0); S.box(.16, .03, .4, 'lamp', 0xd9b3ff, 0, .63, 0); }); }
    const ring = () => { for (let i = 0; i < 3; i++) { const a0 = i * 2.0944 + (has(2) ? FZ + .17 : .2), sg = S.lite ? 14 : 32, lt = (pts, a, b, role, col) => S.put(new T.LatheGeometry(pts.map(q => new T.Vector2(q[0], q[1])), sg, a, b), role, col, 0, 0, 0, FZ);
      const pr = [[R, -w * .7], [R + .03, -w], [R + .1, -w * 1.15], [R + .17, -w * .55], [R + .19, 0], [R + .17, w * .55], [R + .1, w * 1.15], [R + .03, w], [R, w * .7], [R, -w * .7]]; for (let j = 0; j < pr.length - 1; j++) lt([pr[j], pr[j + 1]], a0, da, j === 3 || j === 4 ? 'trim' : 'skin');
      lt([[R - .008, -.05], [R - .008, .05]], a0 + .02, da - (full ? 0 : .04), 'line'); if (!S.lite) lt([[R - .016, -.2], [R - .016, 0], [R - .016, .2]], a0, da, 'halo'); lt([[R + .108, w * 1.19], [R + .135, w * .98]], a0, da, K.count > 4 ? 'line' : 'kit', C.dk);
      if (!full) for (const e of [a0, a0 + da]) S.at(mtx(0, 0, 0, FZ).multiply(mtx(0, 0, 0, 0, e, 0)), () => S.box(.24, w * 2.5, .1, 'trim', null, 0, 0, R + .1)); } };
    if (has(2)) S.at(mtx(0, 0, RZ), ring); else S.node('ring', mtx(0, 0, RZ), {}, ring);
    if (has(2)) {
      for (const d of [-1, 1]) { const ws = lpA([[.6, 0, X(-.3), X(-1.75), .1], [.7, 0, X(-.5), X(-1.7), .08], [.8, 0, RZ + .4, RZ - .3, .05], [.9, 0, RZ + .1, RZ - .2, .02]], [[.6, 0, .55, X(-1.75), .1], [1.05, -.01, X(-.12), X(-1.72), .08], [R + .1, 0, RZ + .5, RZ - .42, .05], [R + .75 + gw * .95, .08, RZ - .5 - gw * .75, RZ - .82 - gw * .75, .02]], k2); wing(S, d, ws, { tip: .06, line: k2, k: k2, cells: [[.16, .86, .345, .62], [.16, .84, .72, .925]] }); }
      for (const [y0, y1, l] of [[.5, R + .02, 1.15], [-.3, -R - .02, 1]]) { const e = lp(y0 + (y1 - y0) * .3, y1, k2), F = [[0, y0, RZ + l, RZ - .6, .055], [.001, y0 + (e - y0) * .82, RZ + .34, RZ - .27, .04], [.002, e, RZ + .16, RZ - .2, .034]], b = wing(S, 1, F, { tip: .16, ns: 8, side: k2 });
        for (const c of [0, 1]) S.put(grid(3, S.n(8), (a, t) => [b.pt(.52 + a * .16, c ? -.5 : b.top(.52 + a * .16), .1 + t * .72, c ? -.012 : .01), a, t]), 'trim'); }
    }
    if (has(9)) engineBlock(S, X(-1.4), X(-2.95) - .25, lp(.76, 1.06, K[1]), lp(.8, 1.06, K[1]), .3, 0, k9, 5.4); else bells(S, [[-.38, .06, X(-1.94), .2], [0, -.08, X(-1.94), .23], [.38, .06, X(-1.94), .2]]);
  };
  SHIPS[5] = (S, K) => { // crescent with a small star: the petals open into one crown
    LINE = .015 + K.n * .0012; const has = K.has, m = K.n / 10, k9 = K[9], k1 = K[1], k6 = K[6], A = 2.3 + .24 * K[3], R = 1.42, g = 1 + .3 * k1, e5 = (a) => Math.pow(Math.sin(PI * Math.min(1, Math.max(0, a))), .8);
    const B = loft([[-A, 0, 0, .012, .012, .012, 2], [-A * .86, 0, 0, .13, .1, .1, 2.2], [-A * .5, 0, 0, .27 * g, .2 * g, .2 * g, 2.4], [0, 0, 0, .4 * g, .3 * g, .3 * g, 2.6], [A * .5, 0, 0, .27 * g, .2 * g, .2 * g, 2.4], [A * .86, 0, 0, .13, .1, .1, 2.2], [A, 0, 0, .012, .012, .012, 2]], R), vA = (a) => (a + A) / (2 * A), nu = 36, nv = 84, j0 = Math.round(vA(1.12) * nv);
    const bay = bodyBay(S, B, nu, nv, 'hull', has(8) ? [24, 29, j0, j0 + 7] : null, .2); if (bay) { const u = bay.u; frame(S, B, u[0], u[1], u[2], u[3], .03, 'kit', C.dk, .016); frame(S, B, u[0], u[1], u[2], u[3], S.lite ? .024 : .013, 'lamp', 0xff9d3c, .023); if (!bay.lite) S.at(new T.Matrix4().makeTranslation(bay.c.x - bay.N.x * .12, bay.c.y - .14, bay.c.z - bay.N.z * .12).multiply(mtx(0, 0, 0, 0, Math.atan2(bay.N.x, bay.N.z), 0)), () => robot(S, .42 * lp(.3, 1, K[8]))); }
    S.plate(B, .2, .3, .1, .9, .012, 'lamp', 0xffcf7a, 2, 30);
    // light line along the outer shoulder, from the stern to both tips
    const at = (i) => .5 + i * .052, seg = [9, 4, 6, 1, 0, 7, 8, 5, 3]; seg.forEach((id, i) => { for (const d of [-1, 1]) { const a = at(i), b = Math.min(at(i + 1), has(3) ? .925 : .96); if (b > a) light(S, onHull(B, .625, .625, d > 0 ? a : 1 - a, d > 0 ? b : 1 - b), 8, has(id) ? K[id] : null); } });
    if (has(0)) for (const [a, b] of [[.2, .4], [.6, .8]]) arrayPanels(S, B, .045, a, b, 6, K[0]); if (has(5)) for (const d of [-1, 1]) light(S, onHull(B, .87, .87, d > 0 ? .56 : .44, d > 0 ? .94 : .06), 40, K[5], .03); if (has(7)) for (const d of [-1, 1]) doors(S, B, .69, .81, d > 0 ? vA(.5) : vA(-.95), d > 0 ? vA(.95) : vA(-.5), K[7]);
    if (has(3)) for (const d of [-1, 1]) { const e = .055, q = (b) => d > 0 ? 1 - b * e : b * e; S.put(grid(S.n(20), S.n(8), (a, b) => [B.P(a, q(b)).addScaledVector(B.N(a, d > 0 ? Math.min(.996, q(b)) : Math.max(.004, q(b))), .014), a, b]), 'visor'); ribbon(S, onHull(B, 0, 1, q(1), q(1)), 24, .045, 'trim', null, .02); const p = B.P(.25, q(.1)); S.glow(p.x, 0, p.z, .7 * K[3], S.lineCol, 4); }
    // stern
    const L4 = .5 * K[4], Q = loft([[-1.25, 0, .04, lp(.3, .95, k9), .2, .26, 2.6], [-1.75, 0, .02, lp(.46, .86, k9), .33, .35, 3], [-2 - L4 * .7, 0, 0, lp(.46, .76, k9), .32, .34, 3], [-2.3 - L4, 0, 0, lp(.4, .66, k9), .26 - k9 * .1, .28 - k9 * .07, 3]]), zE = -2.3 - L4, qv = (z) => (-1.25 - z) / (-1.25 - zE); S.put(Q.geo(S.n(32), S.n(18)), 'hull'); S.put(Q.cap(1, .06), 'kit', C.dk);
    if (has(4)) ribs(S, Q, .27, .4, qv(-1.95), qv(-2.05 - L4 * .8), 6, 0xe4d9c2, K[4]); S.put(new T.SphereGeometry(.27, S.n(24), S.n(10), 0, 7, 0, FZ), has(6) ? 'visor' : 'glass', null, 0, .32, -1.72 - .2 * k6, 0, 0, 0, 1, lp(1, .85, k6), lp(1, 1.9, k6)); S.put(new T.TorusGeometry(.275, .03, S.n(6), S.n(28)), 'trim', null, 0, .33, -1.72 - .2 * k6, FZ, 0, 0, 1, lp(1, 1.88, k6), 1);
    // star and its cradle
    S.put(new T.IcosahedronGeometry(.5, S.lite ? 2 : 4), 'star'); S.glow(0, 0, 0, 2.4 + m * 1.1, 0xff9a30, 0); S.node('gyro', mtx(0, 0, 0, .35), { s: 1 }, () => { S.put(new T.TorusGeometry(.78, .028, S.n(8), S.n(60)), 'trim'); for (let i = 0; i < 4; i++) S.put(new T.OctahedronGeometry(.075, 0), 'lamp', 0xfff0c0, Math.cos(i * FZ) * .78, Math.sin(i * FZ) * .78, 0); });
    S.node('gyro', mtx(0, 0, 0, FZ - .25), { s: -1 }, () => S.put(new T.TorusGeometry(.92, .02, S.n(8), S.n(60)), 'trim')); for (const a of [-1.2, 0, 1.2]) S.rod(V3(Math.sin(a) * 1.15, 0, -Math.cos(a) * 1.15), V3(Math.sin(a) * .93, 0, -Math.cos(a) * .93), .04, null, 'trim', 8);
    const petal = (a, r0, y0, len, w, lean, curl, up) => {
      const e = V3(Math.sin(a), 0, -Math.cos(a)), q = V3(Math.cos(a), 0, Math.sin(a)), nt = S.lite ? 7 : 16, path = [[r0, y0]]; for (let i = 0; i < 48; i++) { const h = lean + curl * i / 48, l = path[i]; path.push([l[0] + Math.sin(h) * len / 48, l[1] + up * Math.cos(h) * len / 48]); }
      const f = (s, t, k) => { const i = Math.min(47.99, t * 48), i0 = Math.floor(i), p = lpA(path[i0], path[i0 + 1], i - i0), wd = w * Math.pow(Math.sin(PI * Math.min(1, .16 + .84 * t)), .75) + .004, h = lean + curl * t, c = s * s * wd * .45; return e.clone().multiplyScalar(p[0] - Math.cos(h) * (c + k)).add(q.clone().multiplyScalar(s * wd)).setY(p[1] + up * Math.sin(h) * (c + k)); };
      S.put(grid(S.lite ? 4 : 8, nt, (s, t) => [f(s * 2 - 1, t, 0), s, t]), 'skin'); for (const d of [-1, 1]) S.put(grid(1, nt, (s, t) => [f(d * (.93 + s * .13), t, 0), s, t]), 'trim');
      if (has(2)) { const k = K[2]; S.put(grid(S.lite ? 4 : 8, nt, (s, t) => { return [f((s * 2 - 1) * .82 * lp(.06, 1, k), .1 + t * .8, .014), s * 1.6, t * len * 1.6]; }), 'cell'); }
      for (const k of has(2) ? [.022, -.012] : [.012, -.012]) S.put(grid(1, nt, (s, t) => [f((s - .5) * .09, t * .84, k), s, t]), k > 0 && has(2) ? 'trim' : 'lamp', 0xffdf8a);
      if (has(6)) { const p = f(0, .985, 0); S.put(new T.SphereGeometry(.026, S.n(10), S.n(8)), 'line', null, p.x, p.y, p.z); S.glow(p.x, p.y, p.z, .42 * k6, S.lineCol, 4); }
    };
    for (const a of [-1.8, -.95, 0, .95, 1.8]) petal(a, a ? R + .05 + k1 * .05 : lp(R + .3, R + .12, m), .14 + k1 * .05, lp(a ? 1.45 : 1.75, a ? 2 : 2.25, m), lp(.44, .56, m), -.28 + m * .55, .75, 1); for (const a of [-1.35, -.5, .5, 1.35]) petal(a, R + .02, -.12 - k1 * .05, lp(1.05, 1.3, m), lp(.34, .4, m), -.2 + m * .7, .5, -1);
    for (const d of [-1, 1]) if (!has(3)) { const p = B.P(.5, d > 0 ? .995 : .005); S.lampBall(p.x, p.y + .02, p.z, d > 0 ? C.gr : C.red, 0, .022); }
    if (has(9)) engineBlock(S, -1.8 - L4 * .8, -2.95 - L4, .76, .84, .25, 0, k9, 5); else bells(S, [[-.24, 0, zE + .06, .16], [.24, 0, zE + .06, .16], [0, .02, zE + .06, .2]]);
  };

  // ---------- environment: bright soft panels so that hulls have something to reflect ----------
  function createSpaceEnvironmentMap(renderer) {
    const pm = new T.PMREMGenerator(renderer), s = new T.Scene(); s.background = new T.Color(0x0d1428);
    for (const [x, y, z, w, h, c, k] of [[0, 30, 5, 50, 26, 0xffffff, 3], [34, 8, 14, 20, 34, 0xffe8cc, 3], [-34, 6, -6, 18, 34, 0x7fb4ff, 2.4], [0, -30, 0, 60, 60, 0x24406e, 1], [0, 6, -36, 40, 12, 0xbfd4ff, 1.6]]) { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); }
    const rt = pm.fromScene(s, .03); pm.dispose(); s.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); return rt.texture;
  }
  const envCache = new WeakMap(), lastFull = {};

  // builds (or rebuilds) the contents of a ship group
  function fill(root) {
    const D = root.userData, { tier, mods, lite, fresh } = D, make = (f) => { const S = kitOf(tier, lite), K = { n: 0, has: (i) => mods.includes(i), all: mods.length === 10, count: mods.length }; for (let i = 0; i < 10; i++) { K[i] = mods.includes(i) ? (fresh.includes(i) ? f : 1) : 0; K.n += K[i]; } SHIPS[tier](S, K); return S; };
    const S = make(1), grow = []; const g = S.finish(D.mats, fresh.length && !calm() ? make(0) : null, grow); root.add(g); D.inner = g; D.t0 = null; D.grow = grow; D.nodes = []; D.parts = Array.from({ length: 10 }, () => []);
    g.traverse(o => { if (o.isGroup && o !== g) D.nodes.push(o); });
    // frame: solid parts plus the flames, not the glows
    const box = new T.Box3(), b = new T.Box3(); g.updateMatrixWorld(true); const inv = new T.Matrix4().copy(root.matrixWorld).invert();
    g.traverse(o => { if (!o.isMesh || o.name === 'glow' || o.name === 'halo') return; o.geometry.computeBoundingBox(); o.geometry.computeBoundingSphere(); box.union(b.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld).applyMatrix4(inv)); });
    const size = box.getSize(V3(0, 0, 0)); D.center = box.getCenter(V3(0, 0, 0)); D.len = Math.max(size.z, size.x * .85, 1e-3);
    // view: a snug sphere around the solid, fully grown parts, for framing the camera (tall = radius needed up and down)
    const solid = [], q = V3(0, 0, 0); box.makeEmpty(); g.traverse(o => { if (o.isMesh && !['glow', 'halo', 'flame'].includes(o.name)) { solid.push(o); box.union(b.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld).applyMatrix4(inv)); } });
    const vc = box.getCenter(V3(0, 0, 0)); let vr = 0; for (const o of solid) { const a = o.geometry.attributes.position, mm = o.matrixWorld.clone().premultiply(inv); for (let i = 0; i < a.count; i += 3) vr = Math.max(vr, q.fromBufferAttribute(a, i).applyMatrix4(mm).distanceToSquared(vc)); } D.view = new T.Sphere(vc, Math.sqrt(vr)); D.view.tall = Math.min(D.view.radius, box.getSize(q).y * .38 + D.view.radius * .6);
    D.setup = 1; pose(D, 0, false); D.setup = 0; return root;
  }
  // mods: installed module indices. opts: envI, lite (light version for small pictures), instant (new parts are fully grown at once)
  function build(tier, mods, renderer, opts) {
    const o = opts || {}; let env = null; if (renderer) { env = envCache.get(renderer); if (!env) { env = createSpaceEnvironmentMap(renderer); envCache.set(renderer, env); } }
    const root = new T.Group(), D = root.userData; D.tier = tier; D.lite = !!o.lite; D.mods = (mods || []).slice(); D.mats = makeMats(tier, D.lite, env, o.envI || .85);
    // only modules that are new since the last full build of this ship grow in
    const prev = lastFull.tier === tier ? lastFull.mods : []; D.fresh = D.lite || o.instant ? [] : D.mods.filter(i => !prev.includes(i)); if (!D.lite) { lastFull.tier = tier; lastFull.mods = D.mods.slice(); }
    return fill(root);
  }
  function setMods(root, mods) {
    const D = root.userData; D.fresh = D.lite ? [] : mods.filter(i => !D.mods.includes(i)); D.mods = mods.slice(); if (D.inner) { root.remove(D.inner); D.inner.traverse(o => { if (o.geometry) o.geometry.dispose(); }); } fill(root);
  }
  const _q = new T.Quaternion(), _e = new T.Euler();
  function pose(D, t, still) { // t = seconds since the build
    if (D.grow.length) { const k = still ? 1 : Math.min(1, Math.max(0, t / 1.5)), e = 1 - (1 - k) ** 3; for (const { at, a, b } of D.grow) { const p = at.array; for (let i = 0; i < p.length; i++) p[i] = a[i] + (b[i] - a[i]) * e; at.needsUpdate = true; } if (k === 1 && !D.setup) D.grow = []; }
    for (const o of D.nodes) { const u = o.userData; let z = 0; if (!still) z = o.name === 'ring' ? t * .12 + (D.spin || 0) : o.name === 'gyro' ? t * .35 * u.s : 0; o.quaternion.copy(u.q0).multiply(_q.setFromEuler(_e.set(0, 0, z))); }
  }
  // per-frame animation: flames follow thrust and warp
  function animate(root, elapsed, warp, thrust) {
    const D = root.userData, U = D.mats.u, still = calmNow(), p = (warp ? 2.1 : 1) * (thrust == null ? 1 : .25 + thrust);
    if (D.t0 == null) D.t0 = elapsed; if (warp && !still) D.spin = (D.spin || 0) + .03;
    U.uT.value = elapsed % 4000; U.uE.value = Math.min(1.6, p); U.uF.value = p * (still ? 1 : 1 + Math.sin(elapsed * 31) * .05 + Math.sin(elapsed * 17) * .05); pose(D, elapsed - D.t0, still);
  }
  let calmQ = null, calmAt = 0; const calmNow = () => { const n = performance.now(); if (calmQ == null || n - calmAt > 2000) { calmQ = calm(); calmAt = n; } return calmQ; };
  // paint from the shipyard: plates take the hull colour, stripes and rims the trim colour, engines the flame colour; classic = the ship's own colours
  function paint(root, skin) {
    const D = root.userData, M = D.mats, O = M.orig, plain = !skin || skin.key === 'classic', white = new T.Color(1, 1, 1);
    const hull = plain ? white : white.clone().lerp(new T.Color(skin.hull), .97), trim = plain ? O.trim : new T.Color(skin.trim), fl = plain ? O.out : new T.Color(skin.flame), core = plain ? O.core : fl.clone().lerp(white, .75);
    M.hull.color.copy(hull); M.plate.color.copy(hull).multiply(plain ? O.tint : white.clone().lerp(O.tint, .5)); M.skin.color.copy(M.plate.color);
    const ln = plain ? O.line : fl.clone().lerp(white, .1); M.line.color.copy(ln).lerp(white, .22); M.halo.color.copy(ln); M.u.uLine.value.copy(ln); M.array.emissive.copy(ln); M.visor.emissive.copy(ln); if (plain && LOOK[D.tier].visor) M.visor.emissive.set(LOOK[D.tier].visor); M.trim.color.copy(trim); M.u.uTrim.value.copy(trim); M.u.uOut.value.copy(fl); M.u.uIn.value.copy(core); M.burn.color.copy(fl).lerp(core, .55); D.paint = plain ? 'classic' : skin.key;
  }
  return { TIERS: SHIP_TIERS, UPGRADES: TIER_UPGRADES, build, setMods, animate, paint };
})();
