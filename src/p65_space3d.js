
    // =====================================================
    // 9b. 3D SPACE (three.js) — real surface maps, globes, solar-system scene
    // =====================================================
    const Space3D = (() => {
      const T = window.THREE;
      let ok = false;
      try { if (T) { const c = document.createElement("canvas"); ok = !!(c.getContext("webgl2") || c.getContext("webgl")); } } catch (_) { ok = false; }
      const api = { ok };
      if (!ok) { api.drawGlobe = () => false; api.drawProc = () => false; api.drawFleet = () => false; api.procKind = () => null; api.has = () => false; return api; }

      // ---------- texture loading (data URIs wrapped in small scripts so file:// works too) ----------
      const TEX_FILES = { sun: ["sun"], mercury: ["mercury"], venus: ["venus"], earth: ["earth", "earth_night", "earth_clouds"], moon: ["moon"],
        mars: ["mars"], jupiter: ["jupiter"], saturn: ["saturn", "saturn_ring"], uranus: ["uranus"], neptune: ["neptune"],
        io: ["io"], ganymede: ["ganymede"], titan: ["titan"], triton: ["triton"], phobos: ["phobos"], deimos: ["deimos"],
        ariel: ["ariel"], miranda: ["miranda"], oberon: ["oberon"], titania: ["titania"], umbriel: ["umbriel"],
        europa: ["europa"], callisto: ["callisto"], mimas: ["mimas"], enceladus: ["enceladus"], tethys: ["tethys"], dione: ["dione"], rhea: ["rhea"], iapetus: ["iapetus"], pluto: ["pluto"], charon: ["charon"] };
      api.addTexture = (id) => { if (!TEX_FILES[id]) TEX_FILES[id] = [id]; };
      const LINEAR = { earth_clouds: 1 };
      const texURL = {}, texObj = {}, requested = {};
      window.__tex = (name, url) => { texURL[name] = url; };
      function request(name) {
        if (requested[name]) return; requested[name] = 1;
        const s = document.createElement("script"); s.src = `data/tex/${name}.js`; s.async = true;
        s.onerror = () => { requested[name] = 2; };
        document.head.appendChild(s);
      }
      function tex(name) {
        const t0 = texObj[name];
        if (t0) return t0.ready ? t0 : null;
        if (!texURL[name]) { request(name); return null; }
        const img = new Image(), t = new T.Texture(img);
        t.ready = false; t.colorSpace = LINEAR[name] ? T.NoColorSpace : T.SRGBColorSpace;
        t.anisotropy = 4;
        if (TEX_FILES[name] || LINEAR[name] || name === "shape:vesta") t.wrapS = T.RepeatWrapping;   // globe maps meet themselves at the date line
        img.onload = () => { t.needsUpdate = true; t.ready = true; };
        img.src = texURL[name]; texObj[name] = t;
        return null;
      }
      const has = (id) => !!TEX_FILES[id] && TEX_FILES[id].every(n => tex(n));
      api.has = has;
      api.texImage = (id) => { if (!has(id)) return null; const t = tex(id), i = t && t.image; return i && i.naturalWidth ? i : null; };
      api.preload = (ids) => ids.forEach(id => (TEX_FILES[id] || [id]).forEach(n => tex(n)));
      api.textured = (id) => !!TEX_FILES[id];
      api.tex = (name) => tex(name);   // a loaded map (or null while it is still loading), for the films

      // ---------- body sizes / tilts (sizes compressed so everything stays visible on the map) ----------
      const R_KM = { sun: 696000, mercury: 2440, venus: 6052, earth: 6371, moon: 1737, mars: 3390, jupiter: 69911, saturn: 58232, uranus: 25362, neptune: 24622,
        io: 1822, europa: 1561, ganymede: 2634, callisto: 2410, titan: 2575, triton: 1353, mimas: 198, enceladus: 252, tethys: 531, dione: 561, rhea: 764, iapetus: 735,
        miranda: 236, ariel: 579, umbriel: 585, titania: 789, oberon: 761, phobos: 11, deimos: 6, pluto: 1188, eris: 1163, ceres: 470, vesta: 263,
        haumea: 816, makemake: 715, sedna: 500, quaoar: 555, arrokoth: 18, eros: 8, itokawa: 0.3, ryugu: 0.45, bennu: 0.25, didymos: 0.4, charon: 606, hyperion: 135, janus: 90, pan: 14, hartley2: 0.8 };
      const TILT = { sun: 7.25, mercury: 0.03, venus: 177.4, earth: 23.4, moon: 6.7, mars: 25.2, jupiter: 3.1, saturn: 26.7, uranus: 97.8, neptune: 28.3, pluto: 122.5, charon: 122.5 };
      const SPIN = { sun: 0.03, mercury: 0.015, venus: -0.01, earth: 0.12, moon: 0.02, mars: 0.11, jupiter: 0.28, saturn: 0.25, uranus: -0.16, neptune: 0.17 };
      // physical data (JPL small-body database) arrives from the map module
      let PHYS = {};
      api.setPhys = (p) => {
        PHYS = p || {};
        for (const k in PHYS) if (PHYS[k] && PHYS[k].D) R_KM[k] = PHYS[k].D / 2;
      };
      // real mode: true sizes with linear distances (1 AU = 1/32 world unit); normal mode: compressed sizes so everything can be seen
      api.real = false;
      api.craftScale = {};   // per-spacecraft model size (world units); low-orbit ones are kept small enough to fly just above the globe
      api.spinSet = {};      // spin angle set from outside (Earth: its true rotation for the map date)
      api.LIN = 1 / 32;
      const AU_KM = 149597870.7;
      const r3 = (id) => {
        if (id.startsWith("craft:")) return api.real ? 0.006 / AU_KM * api.LIN : (api.craftScale[id.slice(6)] || 0.0011);
        const R = R_KM[id] || 50;
        if (api.real) return R / AU_KM * api.LIN;
        return id === "sun" ? 0.032 : 0.0276 * Math.pow(R / 69911, 0.42);
      };
      api.r3 = r3;
      api.R_KM = R_KM;
      // NASA 3D Resources shape models (real shapes with their surface photos)
      const SHAPES = window.SHAPE_MODELS || {};
      for (const k in SHAPES) texURL["shape:" + k] = SHAPES[k].tex;
      const shapeGeoCache = {};
      function nasaShape(id) {
        if (shapeGeoCache[id]) return shapeGeoCache[id];
        const sm = SHAPES[id];
        const dec = (b64, Ctor) => { const bin = atob(b64), buf = new ArrayBuffer(bin.length), u = new Uint8Array(buf); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new Ctor(buf); };
        const q = dec(sm.v, Int16Array), pos = new Float32Array(q.length);
        for (let i = 0; i < q.length; i++) pos[i] = q[i] / 32767 * sm.lim;
        const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(pos, 3));
        if (sm.uv) { const uq = dec(sm.uv, Uint16Array), uv = new Float32Array(uq.length); for (let i = 0; i < uq.length; i++) uv[i] = uq[i] / 65535;
          // Vesta's file lost the west-east position of nearly half its points (stored as 0, which smeared the photo into stripes): work it out from the shape itself
          if (id === "vesta") for (let i = 0; i < uv.length / 2; i++) if (uv[i * 2] < 0.0005) uv[i * 2] = Math.atan2(pos[i * 3 + 2], -pos[i * 3]) / TAU + 0.5992 - 1;
          g.setAttribute("uv", new T.BufferAttribute(uv, 2)); }
        g.setIndex(new T.BufferAttribute(sm.w === 4 ? dec(sm.i, Uint32Array) : dec(sm.i, Uint16Array), 1));
        g.computeVertexNormals();
        return (shapeGeoCache[id] = g);
      }
      api.hasShape = (id) => !!SHAPES[id];
      api.extent = (id) => { if (id.startsWith("craft:")) return 1.6; if (SHAPES[id]) return SHAPES[id].lim * 1.1; const ph = PHYS[id]; if (GROUPS[id]) return 5; if (!ph || !ph.ext) return 1.15; const e = ph.ext.slice().sort((p, q) => q - p); return 1.25 * e[0] / Math.cbrt(e[0] * e[1] * (e[2] || e[1])); };
      const SPHERE_RENDERS = { rocky: 1, moon: 1, crater: 1, europa: 1, enceladus: 1, io: 1, mimas: 1, titan: 1, pluto: 1, twotone: 1, venus: 1, mars: 1, earth: 1,
        jupiter: 1, saturn: 1, uranus: 1, neptune: 1, exoplanet: 1, egg: 1, duck: 1, cigar: 1, irregular: 1, comet: 1 };
      const GROUPS = { flyby: 7, trojans: 6 };
      api.isSphere = (d) => d.id !== "belt" && (!!TEX_FILES[d.id] || !!(window.SHAPE_MODELS && window.SHAPE_MODELS[d.id]) || !!GROUPS[d.id] || !!SPHERE_RENDERS[d.render]);

      // ---------- materials ----------
      const geo = new T.SphereGeometry(1, 64, 32);
      const geoLow = new T.SphereGeometry(1, 32, 16);
      // One shader for every globe and shape model. All shading is done in view space; uL is the direction to the Sun.
      //  uLunar  0 = soft (Lambert) ground .. 1 = dusty airless ground, which looks flat and evenly bright when full (Lommel-Seeliger)
      //  uRelief slope taken from the map's own light and dark (two extra lookups): shows mostly near the day/night line
      //  uGas    limb darkening of cloud-covered giants;  uSoft  how far daylight creeps past the day/night line;  uHaze  bright air at the lit edge
      const planetVS = `varying vec2 vUv; varying vec3 vN; varying vec3 vP; varying vec3 vO; varying vec3 vC;
        void main(){ vUv = uv; vO = position; vN = normalMatrix * normal; vec4 mv = modelViewMatrix * vec4(position, 1.0); vP = mv.xyz;
          vC = (mv.xyz - (modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz) / length(modelViewMatrix[0].xyz); gl_Position = projectionMatrix * mv; }`;
      const planetFS = `uniform sampler2D map; uniform vec3 lightDir; uniform vec3 uTint; uniform float uSat, uGain, uLunar, uRelief, uGas, uSoft, uAmb, uGrain, uTexel; uniform vec4 uHaze;
        varying vec2 vUv; varying vec3 vN; varying vec3 vP; varying vec3 vO; varying vec3 vC;
        #ifdef EARTH
        uniform sampler2D nightMap; uniform sampler2D cloudMap; uniform float uCloud;
        #endif
        #ifdef RINGED
        uniform sampler2D ringMap; uniform mat3 normalMatrix;
        #endif
        const vec3 LW = vec3(0.3, 0.55, 0.15);
        float h31(vec3 p){ p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
        vec4 noised(vec3 x){ vec3 i = floor(x), w = fract(x), u = w * w * (3.0 - 2.0 * w), du = 6.0 * w * (1.0 - w);   // value and slope
          float a = h31(i), b = h31(i + vec3(1,0,0)), c = h31(i + vec3(0,1,0)), d = h31(i + vec3(1,1,0)), e = h31(i + vec3(0,0,1)), f = h31(i + vec3(1,0,1)), g = h31(i + vec3(0,1,1)), h = h31(i + vec3(1,1,1));
          float k1 = b - a, k2 = c - a, k3 = e - a, k4 = a - b - c + d, k5 = a - c - e + g, k6 = a - b - e + f, k7 = -a + b + c - d + e - f - g + h;
          return vec4(a + k1*u.x + k2*u.y + k3*u.z + k4*u.x*u.y + k5*u.y*u.z + k6*u.z*u.x + k7*u.x*u.y*u.z - 0.5,
            du * vec3(k1 + k4*u.y + k6*u.z + k7*u.y*u.z, k2 + k5*u.z + k4*u.x + k7*u.z*u.x, k3 + k6*u.x + k5*u.y + k7*u.x*u.y)); }
        void main(){
          vec3 L = normalize((viewMatrix * vec4(lightDir, 0.0)).xyz), V = normalize(-vP), N0 = normalize(vN), N = N0;
          vec3 col = texture2D(map, vUv).rgb;
          vec3 slope = vec3(0.0);
          #ifdef RELIEF
            vec3 n0 = normalize(vO), E = normalize(vec3(n0.z, 0.0, -n0.x) + vec3(1e-5, 0.0, 0.0)), Q = cross(n0, E); float cl = max(0.12, length(n0.xz));
            float l0 = dot(col, LW), lu = dot(texture2D(map, vUv + vec2(uTexel, 0.0)).rgb, LW), lv = dot(texture2D(map, vUv + vec2(0.0, uTexel * 2.0)).rgb, LW);
            slope = clamp((lu - l0) / (uTexel * 6.2832 * cl) * uRelief, -0.7, 0.7) * E + clamp((lv - l0) / (uTexel * 6.2832) * uRelief, -0.7, 0.7) * Q;
          #endif
          // close up, where the map runs out of pixels, a fine neutral grain keeps the ground from turning to blur (texture only, not mapped features)
          float px = length(fwidth(vO)), nearK = uGrain * (1.0 - smoothstep(uTexel * 1.6, uTexel * 5.0, px));
          if (nearK > 0.01) { vec4 g1 = noised(vO * 0.16 / uTexel), g2 = noised(vO * 0.47 / uTexel);
            col *= 1.0 + nearK * (g1.x * 0.22 + g2.x * 0.2); slope += nearK * (g1.yzw * 0.16 + g2.yzw * 0.14); }
          N = normalize(N0 - normalMatrixV(slope));
          float gl = dot(col, LW); col = max(vec3(0.0), mix(vec3(gl), col, uSat)) * uTint;
          float m0g = dot(N0, L), mu = max(dot(N0, V), 0.0), m0 = dot(N, L);
          float day = smoothstep(-0.02 - uSoft, 0.06, m0g);
          float lam = max(0.0, (m0 + uSoft) / (1.0 + uSoft));
          float ls = min(1.25, 2.0 * max(m0, 0.0) / (max(m0, 0.0) + mu + 0.04));
          float lit = mix(lam, ls * (0.55 + 0.45 * smoothstep(0.0, 0.5, m0)), uLunar) * day;
          lit *= mix(1.0, 1.12 * pow(mu + 0.02, 0.42), uGas);
          #ifdef RINGED   // the rings' shadow across the clouds
            vec3 rn = normalize(normalMatrix * vec3(0.0, 1.0, 0.0)); float k = -dot(vC, rn) / dot(L, rn);
            if (k > 0.0) { float r = length(vC + L * k); if (r > 1.24 && r < 2.27) lit *= 1.0 - 0.82 * texture2D(ringMap, vec2((r - 1.24) / 1.03, 0.5)).a; }
          #endif
          vec3 outc;
          #ifdef EARTH
            float water = smoothstep(0.02, 0.07, col.b - col.r) * (1.0 - smoothstep(0.12, 0.3, col.r));
            vec2 cuv = vUv + vec2(uCloud, 0.0); float cl0 = texture2D(cloudMap, cuv).g;
            vec3 on = normalize(vO), oe = normalize(vec3(on.z, 0.0, -on.x) + vec3(1e-5, 0.0, 0.0)), Lo = L * mat3(vMat0, vMat1, vMat2);
            float sh = texture2D(cloudMap, cuv + vec2(dot(Lo, oe) / max(0.2, length(on.xz)), dot(Lo, cross(on, oe)) * 2.0) * 0.0016 / max(0.3, m0g)).g;
            vec3 sun = mix(vec3(1.0, 0.5, 0.25), vec3(1.0), smoothstep(-0.02, 0.3, m0g));
            vec3 ground = col * (1.0 - 0.55 * sh) * lit * sun * 1.08;
            vec3 H = normalize(L + V); float nh = max(dot(N0, H), 0.0);
            ground += water * day * sun * (0.42 * pow(nh, 90.0) + 0.1 * pow(nh, 14.0)) * (1.0 - cl0) * (0.6 + 0.4 * (1.0 - mu));
            float cb = pow(cl0, 1.1) * 0.94; vec3 cloud = vec3(0.93, 0.95, 0.98) * (0.86 + 0.14 * cl0) * lit * sun;
            vec3 lights = texture2D(nightMap, vUv).rgb; lights = max(lights - vec3(0.012, 0.014, 0.03), 0.0) * vec3(1.9, 1.5, 1.0);
            outc = mix(ground, cloud, cb) + lights * smoothstep(0.08, -0.16, m0g) * (1.0 - 0.75 * cb) + col * uAmb;
          #else
            outc = col * (lit * uGain + uAmb);
          #endif
          // air: blue (or dusty) light added toward the edge of the disc, only where the Sun reaches it
          float rim = pow(1.0 - mu, 3.0), airDay = smoothstep(-0.18, 0.35, m0g);
          outc = mix(outc, uHaze.rgb * airDay, clamp(uHaze.a * (0.1 + 0.9 * rim) * mix(0.35, 1.0, airDay), 0.0, 1.0));
          gl_FragColor = vec4(outc, 1.0);
          #include <colorspace_fragment>
        }`;
      // the matrix columns travel as varyings-free helpers: object -> view for slopes, view -> object for the cloud shadow
      const planetVS2 = planetVS.replace("varying vec3 vC;", "varying vec3 vC; varying vec3 vMat0; varying vec3 vMat1; varying vec3 vMat2;")
        .replace("void main(){", "void main(){ vMat0 = normalize(modelViewMatrix[0].xyz); vMat1 = normalize(modelViewMatrix[1].xyz); vMat2 = normalize(modelViewMatrix[2].xyz);");
      const planetFS2 = planetFS.replace("uniform mat3 normalMatrix;", "").replace("varying vec3 vC;", "varying vec3 vC; varying vec3 vMat0; varying vec3 vMat1; varying vec3 vMat2;")
        .replace("normalize(normalMatrix * vec3(0.0, 1.0, 0.0))", "normalize(vMat1)").replace("normalMatrixV(slope)", "mat3(vMat0, vMat1, vMat2) * slope");
      // look of each world. Colours follow published natural-colour views; where a source map is over-coloured it is toned down here.
      const LOOK = {
        mercury: { relief: 0.012, lunar: 0.85, tint: [1.0, 0.95, 0.89] }, moon: { relief: 0.012, lunar: 0.9, tint: [1.02, 0.98, 0.96] },
        venus: { gas: 0.55, soft: 0.16, haze: [1.0, 0.9, 0.68, 0.35], sat: 0.8, grain: 0 },
        earth: { haze: [0.26, 0.5, 1.0, 0.36], sat: 1.12, soft: 0.03, grain: 0.35, amb: 0.012 },
        mars: { relief: 0.007, lunar: 0.35, sat: 0.8, tint: [1.0, 1.14, 0.8], gain: 1.12, haze: [0.8, 0.6, 0.45, 0.35] },
        jupiter: { gas: 1, soft: 0.05, grain: 0, sat: 0.92 }, saturn: { gas: 1, soft: 0.06, grain: 0, gain: 1.08 },
        uranus: { gas: 0.8, soft: 0.08, grain: 0, sat: 0.85, haze: [0.62, 0.86, 0.9, 0.22] },
        neptune: { gas: 0.8, soft: 0.08, grain: 0, sat: 0.55, tint: [0.88, 1.25, 1.05], gain: 1.35, haze: [0.4, 0.62, 0.85, 0.25] },
        titan: { gas: 0.7, soft: 0.2, sat: 1.25, tint: [1.25, 0.98, 0.62], gain: 1.45, haze: [0.95, 0.62, 0.26, 0.6], grain: 0 },
        io: { relief: 0.004, lunar: 0.6, sat: 1.1, tint: [1.12, 0.99, 0.74] }, europa: { relief: 0.004, lunar: 0.5 }, ganymede: { relief: 0.006, lunar: 0.7, tint: [1.0, 0.95, 0.88] }, callisto: { relief: 0.008, lunar: 0.8, gain: 1.15 },
        mimas: { relief: 0.004, lunar: 0.6 }, enceladus: { relief: 0.004, lunar: 0.45 }, tethys: { relief: 0.004, lunar: 0.6 }, dione: { relief: 0.004, lunar: 0.6 }, rhea: { relief: 0.004, lunar: 0.65 }, iapetus: { relief: 0.004, lunar: 0.7 },
        miranda: { relief: 0.01, lunar: 0.7 }, ariel: { relief: 0.01, lunar: 0.7 }, umbriel: { relief: 0.01, lunar: 0.75, gain: 0.8 }, titania: { relief: 0.01, lunar: 0.7, tint: [1.0, 0.96, 0.92] }, oberon: { relief: 0.01, lunar: 0.7, tint: [1.0, 0.95, 0.9] },
        triton: { relief: 0.006, lunar: 0.5, haze: [0.7, 0.75, 0.85, 0.08] }, pluto: { relief: 0.006, lunar: 0.5, haze: [0.45, 0.6, 0.85, 0.14] }, charon: { relief: 0.006, lunar: 0.6 } };
      const whiteTex = (() => { const t = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); t.needsUpdate = true; return t; })();
      function planetMat(id, map, o = {}) {
        const k = Object.assign({}, LOOK[id], o), defs = {};
        if (k.relief) defs.RELIEF = 1; if (id === "earth") defs.EARTH = 1; if (id === "saturn") defs.RINGED = 1;
        const w = map && map.image && map.image.width || 512, v3 = (a) => new T.Vector3(a[0], a[1], a[2]);
        const u = { map: { value: map || whiteTex }, lightDir: { value: new T.Vector3(1, 0, 0) }, uTint: { value: v3(k.tint || [1, 1, 1]) }, uSat: { value: k.sat != null ? k.sat : 1 }, uGain: { value: k.gain || 1.04 },
          uLunar: { value: k.lunar || 0 }, uRelief: { value: k.relief || 0 }, uGas: { value: k.gas || 0 }, uSoft: { value: k.soft || 0 }, uAmb: { value: k.amb != null ? k.amb : 0.013 }, uGrain: { value: k.grain != null ? k.grain : 1 },
          uTexel: { value: 1 / w }, uHaze: { value: new T.Vector4(...(k.haze || [0, 0, 0, 0])) } };
        if (defs.EARTH) { u.nightMap = { value: tex("earth_night") }; u.cloudMap = { value: tex("earth_clouds") }; u.uCloud = { value: 0 }; }
        if (defs.RINGED) u.ringMap = { value: tex("saturn_ring") };
        return new T.ShaderMaterial({ vertexShader: planetVS2, fragmentShader: planetFS2, uniforms: u, defines: defs });
      }
      // the thin glowing line of air just outside the disc: brightness falls off with height above the edge and follows the sunlight
      const atmoVS = `varying vec3 vP; varying vec3 vC; varying float vR; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vP = mv.xyz; vC = (modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz; vR = length(modelViewMatrix[0].xyz); gl_Position = projectionMatrix * mv; }`;
      const atmoFS = `uniform vec3 color; uniform vec3 lightDir; uniform float uH, uTop, uA; varying vec3 vP; varying vec3 vC; varying float vR;
        void main(){ vec3 d = normalize(vP), q = d * dot(d, vC) - vC; float b = length(q) * uTop / vR; if (b < 0.985) discard;
          vec3 L = normalize((viewMatrix * vec4(lightDir, 0.0)).xyz); float s = dot(q / max(length(q), 1e-9), L);
          float a = uA * smoothstep(0.985, 1.0, b) * exp(-max(b - 1.0, 0.0) / uH) * (1.0 - smoothstep(1.0 + (uTop - 1.0) * 0.6, 1.0 + (uTop - 1.0) * 0.97, b)) * smoothstep(-0.28, 0.4, s);
          gl_FragColor = vec4(color * a, a);
          #include <colorspace_fragment>
        }`;
      function atmosphere(o, color, top, H, A) {
        const m = new T.Mesh(geo, new T.ShaderMaterial({ vertexShader: atmoVS, fragmentShader: atmoFS, uniforms: { color: { value: new T.Color(color) }, lightDir: { value: new T.Vector3(1, 0, 0) }, uH: { value: H }, uTop: { value: top }, uA: { value: A } },
          transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.FrontSide }));
        m.scale.setScalar(top); o.lights.push(m.material.uniforms.lightDir); return m;
      }
      // rings: the planet's shadow falls across them; seen from the side the Sun does not light, dense parts go dark and thin parts glow through
      const ringVS = `varying vec3 vC; varying vec3 vP; varying vec3 vRn; varying float vRr; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vP = mv.xyz; vRr = length(position.xy);
          vC = (mv.xyz - (modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz) / length(modelViewMatrix[0].xyz); vRn = normalize(normalMatrix * vec3(0.0, 0.0, 1.0)); gl_Position = projectionMatrix * mv; }`;
      const ringFS = `uniform vec3 lightDir; varying vec3 vC; varying vec3 vP; varying vec3 vRn; varying float vRr;
        #ifdef THIN
        float line(float r0, float w){ float px = max(fwidth(vRr), 1e-5), ww = max(w, px * 0.7); return clamp(w / ww, 0.12, 1.0) * exp(-pow((vRr - r0) / ww, 2.0)); }
        #else
        uniform sampler2D map;
        #endif
        void main(){ vec3 L = normalize((viewMatrix * vec4(lightDir, 0.0)).xyz), n = normalize(vRn), V = normalize(-vP);
          #ifdef THIN   // Uranus: ten narrow charcoal-dark rings, the outermost (epsilon) the widest
            float a = 0.75 * line(2.0, 0.004) + 0.3 * (line(1.637, 0.0012) + line(1.652, 0.0012) + line(1.666, 0.0012) + line(1.75, 0.0014) + line(1.786, 0.0014) + line(1.834, 0.0012) + line(1.863, 0.0012) + line(1.9, 0.0014) + line(1.957, 0.001));
            vec3 c = vec3(0.17, 0.17, 0.18);
          #else
            vec4 t = texture2D(map, vec2((vRr - 1.24) / 1.03, 0.5)); float a = t.a; vec3 c = t.rgb * vec3(1.5, 1.4, 1.22);
          #endif
          float sl = dot(n, L), sv = dot(n, V), same = smoothstep(-0.02, 0.02, sl * sv);
          float front = 0.62 + 0.38 * smoothstep(0.0, 0.35, abs(sl)), back = 0.1 + 1.1 * a * (1.0 - a);
          float along = dot(vC, L), off = length(vC - L * along); float shade = along < 0.0 ? smoothstep(0.985, 1.02, off) : 1.0;
          gl_FragColor = vec4(c * mix(back, front, same) * mix(0.03, 1.0, shade), a);
          #include <colorspace_fragment>
        }`;
      function ringMesh(o, r0, r1, thin) {
        const u = { lightDir: { value: new T.Vector3(1, 0, 0) } }; if (!thin) u.map = { value: tex("saturn_ring") };
        const m = new T.Mesh(new T.RingGeometry(r0, r1, 160, 1), new T.ShaderMaterial({ vertexShader: ringVS, fragmentShader: ringFS, uniforms: u, defines: thin ? { THIN: 1 } : {}, transparent: true, side: T.DoubleSide, depthWrite: false }));
        m.rotation.x = -Math.PI / 2; o.lights.push(u.lightDir); return m;
      }
      let glowTex = null;
      function glowTexture() {
        if (glowTex) return glowTex;
        const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d");
        const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
        gr.addColorStop(0, "rgba(255,200,110,0.9)"); gr.addColorStop(0.3, "rgba(255,170,70,0.55)"); gr.addColorStop(0.45, "rgba(250,140,50,0.22)"); gr.addColorStop(0.7, "rgba(240,110,40,0.06)"); gr.addColorStop(1, "rgba(240,110,40,0)");
        g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
        glowTex = new T.CanvasTexture(c); glowTex.colorSpace = T.SRGBColorSpace; return glowTex;
      }
      // procedural map for bodies without a real surface map (until one is added)
      const UNSEEN = { eris: "#D9D6D0", makemake: "#C99B7C", haumea: "#DAD9D6", sedna: "#A8583C", quaoar: "#8F6A55", gonggong: "#8A4F3C", orcus: "#8E8E90" };
      const procCache = {};
      function procTexture(d) {
        if (procCache[d.id]) return procCache[d.id];
        const c = document.createElement("canvas"); c.width = 512; c.height = 256; const g = c.getContext("2d");
        let s = hashStr(d.id) || 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
        const p1 = d.p1 || "#B8B8C0", p2 = d.p2 || "#707080", p3 = d.p3 || "#404050";
        g.fillStyle = p2; g.fillRect(0, 0, 512, 256);
        const gas = d.render === "exoplanet";
        if (gas) { for (let y = 0; y < 256; y += 8 + rnd() * 18) { g.fillStyle = (rnd() < 0.5 ? p1 : p3) + "88"; g.fillRect(0, y, 512, 6 + rnd() * 14); } }
        else {
          if (UNSEEN[d.id]) {   // no spacecraft has been there: its measured overall colour with faint, soft mottling, no made-up craters
            g.fillStyle = UNSEEN[d.id]; g.fillRect(0, 0, 512, 256); g.filter = "blur(14px)";
            for (let i = 0; i < 60; i++) { g.fillStyle = rnd() < 0.5 ? "#ffffff12" : "#00000014"; g.beginPath(); g.ellipse(rnd() * 512, rnd() * 256, 20 + rnd() * 60, 10 + rnd() * 26, 0, 0, TAU); g.fill(); }
            g.filter = "none"; const t0 = new T.CanvasTexture(c); t0.colorSpace = T.SRGBColorSpace; return (procCache[d.id] = t0);
          }
          for (let i = 0; i < 90; i++) { g.fillStyle = (rnd() < 0.5 ? p1 : p3) + (rnd() < 0.5 ? "55" : "33"); g.beginPath(); g.ellipse(rnd() * 512, rnd() * 256, 10 + rnd() * 60, 6 + rnd() * 30, rnd() * 3, 0, TAU); g.fill(); }
          if (d.render !== "titan" && d.render !== "venus" && d.render !== "europa") for (let i = 0; i < 140; i++) {
            const x = rnd() * 512, y = 20 + rnd() * 216, r = 1.5 + Math.pow(rnd(), 3) * 16;
            g.fillStyle = p3 + "99"; g.beginPath(); g.ellipse(x, y, r, r, 0, 0, TAU); g.fill();
            g.strokeStyle = p1 + "66"; g.lineWidth = Math.max(1, r * 0.25); g.beginPath(); g.ellipse(x + r * 0.15, y - r * 0.1, r, r, 0, 0, TAU); g.stroke();
          }
          if (d.render === "europa") { g.strokeStyle = "#A0603C88"; g.lineWidth = 1.5; for (let i = 0; i < 40; i++) { g.beginPath(); g.moveTo(rnd() * 512, rnd() * 256); g.bezierCurveTo(rnd() * 512, rnd() * 256, rnd() * 512, rnd() * 256, rnd() * 512, rnd() * 256); g.stroke(); } }
        }
        const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; procCache[d.id] = t; return t;
      }

      // ---------- irregular shapes for small bodies ----------
      // measured extents (JPL) give the proportions; a few well-known silhouettes get their own deformation
      function seeded(seed) { let x = seed % 2147483647 || 7; return () => ((x = (x * 16807) % 2147483647) / 2147483647); }
      const shapeCache = {};
      function shapeGeometry(id, seed) {
        if (shapeCache[id]) return shapeCache[id];
        const g = new T.SphereGeometry(1, 64, 40), pos = g.attributes.position, v = new T.Vector3();
        const ph = PHYS[id] || {}, R = R_KM[id] || 50;
        let sx = 1, sy = 1, sz = 1;
        if (ph.ext && ph.ext.length >= 2) {
          const e = ph.ext.slice().sort((p, q) => q - p), m = Math.cbrt(e[0] * e[1] * (e[2] || e[1]));
          sx = e[0] / m; sz = e[1] / m; sy = (e[2] || e[1]) / m;
        }
        const rnd = seeded(seed || hashStr(id));
        const bumps = [], rough = R > 400 ? 0 : R > 100 ? 0.035 : R > 10 ? 0.09 : 0.13;
        for (let k = 0; k < 26; k++) {
          const u = rnd() * 2 - 1, a = rnd() * TAU, q = Math.sqrt(1 - u * u);
          bumps.push([new T.Vector3(q * Math.cos(a), u, q * Math.sin(a)), 0.15 + rnd() * 0.45, (rnd() < 0.55 ? -1 : 1) * rough * (0.4 + rnd())]);
        }
        // small craters and boulders
        if (rough > 0) for (let k = 0; k < 90; k++) {
          const u = rnd() * 2 - 1, a = rnd() * TAU, q = Math.sqrt(1 - u * u);
          bumps.push([new T.Vector3(q * Math.cos(a), u, q * Math.sin(a)), 0.05 + rnd() * 0.09, (rnd() < 0.8 ? -1 : 0.7) * rough * 0.35]);
        }
        for (let i = 0; i < pos.count; i++) {
          v.fromBufferAttribute(pos, i);
          let r = 1;
          for (const [c, w, A] of bumps) { const d = 1 - v.dot(c); r += A * Math.exp(-d / (w * w)); }
          const ay = Math.abs(v.y);
          if (id === "ryugu" || id === "bennu" || id === "didymos") r *= 1 + 0.12 * (1 - Math.pow(ay, 0.7)) - 0.05;   // spinning-top ridge
          if (id === "itokawa") r *= 1 - 0.3 * Math.exp(-(v.x * v.x) / 0.05);                                        // sea-otter / peanut waist
          if (id === "67p") r *= 1 - 0.34 * Math.exp(-((v.x - 0.12) * (v.x - 0.12)) / 0.04);                          // two-lobed duck
          if (id === "arrokoth") r *= 1 - 0.5 * Math.exp(-((v.x - 0.18) * (v.x - 0.18)) / 0.025);                     // contact binary
          if (id === "vesta" && v.y < -0.55) r *= 1 - 0.16 * ((-v.y - 0.55) / 0.45);                                  // Rheasilvia basin
          let x = v.x * r * sx, y = v.y * r * sy, z = v.z * r * sz;
          if (id === "eros") z += 0.22 * (x * x - 1);                                                                   // banana bend
          if (id === "halley") { x *= 1.35; y *= 0.8; }
          pos.setXYZ(i, x, y, z);
        }
        g.computeVertexNormals();
        return (shapeCache[id] = g);
      }
      // surface tone from spectral class and albedo
      function rockColor(d) {
        const ph = PHYS[d.id] || {}, sp = (ph.spec || "").toUpperCase(), al = ph.alb;
        let c = d.render === "comet" || d.id === "halley" || d.id === "67p" ? [0.36, 0.33, 0.31]
          : sp.startsWith("V") ? [0.62, 0.6, 0.57] : sp.startsWith("S") ? [0.6, 0.5, 0.4] : /^(M|X)/.test(sp) ? [0.55, 0.55, 0.57]
          : /^(C|B|G|F)/.test(sp) ? [0.4, 0.39, 0.38] : /^(P|D)/.test(sp) ? [0.45, 0.33, 0.27] : null;
        if (!c) return null;
        const k = al ? Math.min(1.25, Math.max(0.42, 0.42 + Math.sqrt(al) * 1.25)) : 0.8;
        return new T.Color(c[0] * k, c[1] * k, c[2] * k);
      }

      // ---------- body builder ----------
      function buildBody(d, ctxName) {
        const id = d.id, grp = new T.Group(), tilt = new T.Group(), spin = new T.Group();
        grp.add(tilt); tilt.add(spin);
        const tiltDeg = TILT[id] || 0;
        // Earth's pole leans the way it really does (away from the Sun in December), so seasons and day/night match the date
        if (id === "earth") tilt.rotation.x = -tiltDeg * Math.PI / 180; else tilt.rotation.z = -tiltDeg * Math.PI / 180;
        const o = { grp, tilt, spin, id, lights: [], cloudU: null, sunGlow: null };
        const ground = (map, k) => { const m = planetMat(id, map, k); o.lights.push(m.uniforms.lightDir); return m; };
        if (id === "sun") {
          // granulated surface, warm tint and limb darkening (the edge of the disk is darker and redder)
          const sunMat = new T.ShaderMaterial({ uniforms: { map: { value: tex("sun") } },
            vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
            fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
              void main(){ vec3 t = texture2D(map, vUv).rgb; float mu = clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0);
                float lum = dot(t, vec3(0.3, 0.55, 0.15));
                float detail = clamp(0.5 + (lum - 0.55) * 2.4, 0.0, 1.0);
                vec3 base = mix(vec3(1.0, 0.38, 0.06), vec3(1.0, 0.86, 0.55), detail);
                float limb = 0.5 + 0.5 * pow(mu, 0.5);
                vec3 col = base * 1.35 * limb * mix(vec3(1.0, 0.55, 0.3), vec3(1.0), smoothstep(0.0, 0.6, mu));
                gl_FragColor = vec4(col, 1.0);
                #include <colorspace_fragment>
              }` });
          spin.add(new T.Mesh(geo, sunMat));
          const sp = new T.Sprite(new T.SpriteMaterial({ map: glowTexture(), blending: T.AdditiveBlending, depthWrite: false, transparent: true }));
          sp.scale.setScalar(6.5); sp.material.opacity = 0.75; grp.add(sp); o.sunGlow = sp;
        } else if (id === "earth") {
          const mat = ground(tex("earth")); o.cloudU = mat.uniforms.uCloud;
          spin.add(new T.Mesh(geo, mat));
          grp.add(atmosphere(o, 0x5B9BFF, 1.05, 0.011, 0.75));
        } else if (SHAPES[id]) {
          spin.add(new T.Mesh(nasaShape(id), ground(tex("shape:" + id), { lunar: 0.7, grain: 0.8, gain: 1.1 })));
          if (id === "didymos") { /* no NASA model; handled below */ }
        } else if (TEX_FILES[id]) {
          spin.add(new T.Mesh(geo, ground(tex(id))));
          if (id === "venus") grp.add(atmosphere(o, 0xFFE9B8, 1.04, 0.008, 0.6));
          if (id === "mars") grp.add(atmosphere(o, 0xE0B090, 1.03, 0.006, 0.35));
          if (id === "uranus" || id === "neptune") grp.add(atmosphere(o, id === "uranus" ? 0xA8E4EA : 0x7FB0F0, 1.025, 0.005, 0.4));
          if (id === "titan") grp.add(atmosphere(o, 0xF0A040, 1.09, 0.022, 0.75));
          if (id === "pluto") grp.add(atmosphere(o, 0x7FA8E8, 1.05, 0.012, 0.22));
          if (id === "saturn") tilt.add(ringMesh(o, 1.24, 2.27, false));
          if (id === "uranus" && ctxName !== "globe") tilt.add(ringMesh(o, 1.6, 2.03, true));
        } else if (GROUPS[id]) {
          // a loose swarm of rocks (the flyby targets, the Trojan clouds)
          const rnd = seeded(hashStr(id) + 11);
          for (let k = 0; k < GROUPS[id]; k++) {
            const geoK = shapeGeometry(id + ":" + k, hashStr(id) + k * 97);
            const m = new T.Mesh(geoK, new T.MeshStandardMaterial({ color: rockColor(d) || new T.Color(0.5, 0.45, 0.4), roughness: 1, metalness: 0 }));
            const s0 = k === 0 ? 0.9 : 0.25 + rnd() * 0.45, a = rnd() * TAU, r = k === 0 ? 0 : 1.6 + rnd() * 2.4;
            m.scale.setScalar(s0); m.position.set(Math.cos(a) * r, (rnd() - 0.5) * 1.2, Math.sin(a) * r);
            spin.add(m);
          }
        } else {
          const big = (R_KM[id] || 0) > 400 && SPHERE_RENDERS[d.render] && !/egg|duck|cigar|irregular|comet/.test(d.render);
          const col = rockColor(d);
          const plain = !(big || !col);
          const mat = ground(plain ? null : procTexture(d), { lunar: d.render === "exoplanet" ? 0 : 0.6, tint: plain ? [col.r, col.g, col.b] : [1, 1, 1], grain: d.render === "exoplanet" ? 0 : 1 });
          const m = new T.Mesh(big ? geoLow : shapeGeometry(id), mat);
          if (id === "haumea" && PHYS.haumea && PHYS.haumea.ext) { const e = PHYS.haumea.ext, mm = Math.cbrt(e[0] * e[1] * e[2]); m.scale.set(e[0] / mm, e[2] / mm, e[1] / mm); }
          spin.add(m);
          if (id === "didymos") { // its moonlet Dimorphos
            const dm = new T.Mesh(shapeGeometry("dimorphos", 4242), new T.MeshStandardMaterial({ color: col || 0x998877, roughness: 1, metalness: 0 }));
            dm.scale.setScalar(0.2); dm.position.set(3.0, 0, 0); tilt.add(dm); o.moonlet = dm;
          }
        }
        o.update = (t, lightDirWorld) => {
          const rot = PHYS[id] && PHYS[id].rot;
          spin.rotation.y = api.spinSet[id] != null ? api.spinSet[id] : (SPIN[id] != null ? SPIN[id] : rot ? Math.max(0.01, Math.min(0.7, 0.12 * Math.sqrt(24 / rot))) : 0.05) * t;
          if (o.moonlet) { const a = t * 0.35; o.moonlet.position.set(Math.cos(a) * 3, 0, Math.sin(a) * 3); }
          if (o.cloudU) o.cloudU.value = -(0.012 * t / TAU) % 1;
          if (lightDirWorld) for (const l of o.lights) l.value.copy(lightDirWorld);
        };
        return o;
      }

      // ---------- globe painter: draws one body into any 2D canvas (lobby, detail, arrival, thumbnails) ----------
      const GS = 768;
      let gR = null, gScene, gCam, gLight;
      const gCache = {};
      const gLightDir = new T.Vector3(-0.62, 0.34, 0.71).normalize();
      function globeInit() {
        const cv = document.createElement("canvas");
        gR = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, premultipliedAlpha: true });
        gR.setPixelRatio(1); gR.setSize(GS, GS, false); gR.setClearColor(0x000000, 0);
        gScene = new T.Scene();
        gCam = new T.PerspectiveCamera(18, 1, 0.1, 100);
        gLight = new T.DirectionalLight(0xffffff, 3.2); gLight.position.copy(gLightDir).multiplyScalar(10); gScene.add(gLight);
        gScene.add(new T.AmbientLight(0xffffff, 0.12));
      }
      api.drawGlobe = (ctx, x, y, r, body, now) => {
        if (!body) return false;
        const isShape = !!SHAPES[body.id];
        if (isShape ? !tex("shape:" + body.id) : (!TEX_FILES[body.id] || !has(body.id))) return false;
        if (!gR) { try { globeInit(); } catch (_) { api.drawGlobe = () => false; return false; } }
        let o = gCache[body.id];
        if (!o) { o = gCache[body.id] = buildBody(body, "globe"); o.tilt.rotation.x = 0.32; gScene.add(o.grp); }
        for (const k in gCache) gCache[k].grp.visible = k === body.id;
        for (const k in pCache) pCache[k].grp.visible = false;
        if (fl2) fl2.g.visible = false;
        o.update(now / 1000, gLightDir);
        const ext = body.id === "saturn" ? 2.4 : body.id === "sun" ? 2.3 : isShape ? SHAPES[body.id].lim * 1.05 : 1.12;
        gCam.position.set(0, 0, ext / Math.tan(9 * Math.PI / 180)); gCam.lookAt(0, 0, 0);
        const dpr = Math.min(devicePixelRatio || 1, 2);
        const sz = Math.max(32, Math.min(GS, Math.ceil(2 * r * ext * dpr)));
        gR.setScissorTest(true); gR.setViewport(0, 0, sz, sz); gR.setScissor(0, 0, sz, sz);
        gR.render(gScene, gCam);
        const half = r * ext;
        ctx.drawImage(gR.domElement, 0, GS - sz, sz, sz, x - half, y - half, half * 2, half * 2);
        return true;
      };

      // ---------- solar-system scene for the space map ----------
      let M = null;
      function mapInit(canvas) {
        const R = new T.WebGLRenderer({ canvas, antialias: true, alpha: false });
        R.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
        R.setClearColor(0x03060f, 1);
        const scene = new T.Scene();
        const cam = new T.PerspectiveCamera(42, 1, 0.0004, 3000);
        const sky = new T.Mesh(new T.SphereGeometry(1000, 48, 24), new T.MeshBasicMaterial({ color: 0x8890a8, side: T.BackSide, depthWrite: false }));
        sky.renderOrder = -1; scene.add(sky);
        const light = new T.PointLight(0xffffff, 3.2, 0, 0); scene.add(light);
        scene.add(new T.AmbientLight(0xa8b4d8, 0.16));
        // orbits
        const orbitMat = new T.LineBasicMaterial({ color: 0xF2EAD6, transparent: true, opacity: 0.16 });
        const orbits = new T.Group(); scene.add(orbits);
        // belts as point clouds
        const beltPts = (n, a0, a1, hh, color, size, op) => {
          const arr = new Float32Array(n * 3); let s = 12345 + n;
          const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
          for (let i = 0; i < n; i++) { const a = rnd() * TAU, r = a0 + (a1 - a0) * Math.sqrt(rnd()); arr[i * 3] = Math.cos(a) * r; arr[i * 3 + 1] = (rnd() - 0.5) * hh; arr[i * 3 + 2] = Math.sin(a) * r; }
          const gg = new T.BufferGeometry(); gg.setAttribute("position", new T.BufferAttribute(arr, 3));
          return new T.Points(gg, new T.PointsMaterial({ color, size, sizeAttenuation: false, transparent: true, opacity: op, depthWrite: false }));
        };
        M = { R, scene, cam, sky, light, orbits, orbitMat, beltPts, bodies: {}, built: false, sun: null, w: 0, h: 0, fwd: new T.Vector3(), tmp: new T.Vector3(), ray: new T.Raycaster(), plane: new T.Plane(new T.Vector3(0, 1, 0), 0), hit: new T.Vector3() };
      }
      api.mapReady = (canvas) => { if (!M) { try { mapInit(canvas); } catch (e) { api.mapFailed = true; return false; } } return true; };
      // build once with orbit radii and belt radii given by the map module
      api.mapBuild = (cfg) => {
        if (!M || M.built) return;
        M.built = true;
        if (cfg.beltB64) M.belt = beltCloud(cfg.beltB64, cfg.beltN, cfg.logA, cfg.logB);
        else { M.belt = M.beltPts(1800, cfg.belt[0], cfg.belt[1], 0.03, 0xB6A898, 1.3, 0.38); M.beltStatic = true; }
        M.scene.add(M.belt);
        M.sun = buildBody({ id: "sun" }); M.sun.grp.scale.setScalar(r3("sun")); M.scene.add(M.sun.grp);
      };
      api.mapBeltShow = (v) => { if (M && M.belt) M.belt.visible = !!v; };
      // every named minor planet, moved along its real orbit on the GPU (Kepler's equation in the vertex shader)
      function beltCloud(b64, n, logA, logB) {
        const bin = atob(b64), buf = new ArrayBuffer(bin.length), u8 = new Uint8Array(buf);
        for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
        const f = new Float32Array(buf);
        // add a faint synthetic Kuiper belt so the outer disc reads as a population, not a handful of dots
        const extra = 1400, N = n + extra, e1 = new Float32Array(N * 4), e2 = new Float32Array(N * 4), pos = new Float32Array(N * 3);
        for (let k = 0; k < n; k++) { e1.set([f[k * 7], f[k * 7 + 1], f[k * 7 + 2], f[k * 7 + 3]], k * 4); e2.set([f[k * 7 + 4], f[k * 7 + 5], f[k * 7 + 6], 0], k * 4); }
        const rnd = seeded(99173);
        for (let k = n; k < N; k++) {
          const plutino = rnd() < 0.3, a = plutino ? 39.4 + rnd() * 0.4 : 42 + rnd() * 5.5;
          e1.set([a, rnd() * (plutino ? 0.25 : 0.12), Math.pow(rnd(), 2) * 30, rnd() * 360], k * 4);
          e2.set([rnd() * 360, rnd() * 360, 9.5, 1], k * 4);
        }
        const g = new T.BufferGeometry();
        g.setAttribute("position", new T.BufferAttribute(pos, 3));
        g.setAttribute("el1", new T.BufferAttribute(e1, 4)); g.setAttribute("el2", new T.BufferAttribute(e2, 4));
        g.boundingSphere = new T.Sphere(new T.Vector3(), 1e6);
        const mat = new T.ShaderMaterial({
          uniforms: { uDays: { value: 0 }, uReal: { value: 0 }, uLin: { value: api.LIN }, uLA: { value: logA }, uLB: { value: logB }, uPx: { value: Math.min(devicePixelRatio || 1, 2) } },
          vertexShader: `attribute vec4 el1; attribute vec4 el2; uniform float uDays, uReal, uLin, uLA, uLB, uPx; varying vec3 vCol; varying float vA;
            void main(){
              float a = el1.x, e = el1.y, inc = radians(el1.z), O = radians(el1.w), w = radians(el2.x);
              float n = 0.9856076686 / pow(a, 1.5);
              float M = radians(mod(el2.y + n * uDays, 360.0));
              float E = M + e * sin(M);
              for (int k = 0; k < 7; k++) E -= (E - e * sin(E) - M) / (1.0 - e * cos(E));
              float xv = a * (cos(E) - e), yv = a * sqrt(max(0.0, 1.0 - e * e)) * sin(E);
              float cO = cos(O), sO = sin(O), cw = cos(w), sw = sin(w), ci = cos(inc), si = sin(inc);
              vec3 P = vec3(cw * cO - sw * ci * sO, cw * sO + sw * ci * cO, sw * si);
              vec3 Q = vec3(-sw * cO - cw * ci * sO, -sw * sO + cw * ci * cO, cw * si);
              vec3 r = xv * P + yv * Q;
              float rr = max(length(r), 1e-6);
              float s = uReal > 0.5 ? uLin : max(0.04, (log(rr) / 2.302585 - uLA) / uLB) / rr;
              vec4 mv = modelViewMatrix * vec4(r.x * s, r.z * s, -r.y * s, 1.0);
              gl_Position = projectionMatrix * mv;
              float H = el2.z;
              gl_PointSize = clamp(2.1 - (H - 11.0) * 0.12, 0.9, 3.2) * uPx;
              vCol = a < 1.3 ? vec3(0.95, 0.62, 0.4) : a < 2.0 ? vec3(0.85, 0.78, 0.62) : a < 3.4 ? vec3(0.78, 0.72, 0.64)
                   : a < 5.0 ? vec3(0.8, 0.7, 0.85) : a < 5.6 ? vec3(0.62, 0.86, 0.66) : a < 30.0 ? vec3(0.86, 0.66, 0.9) : vec3(0.62, 0.74, 0.98);
              vA = el2.w > 0.5 ? 0.22 : (a < 30.0 ? 0.42 : 0.7);
            }`,
          fragmentShader: `varying vec3 vCol; varying float vA; void main(){ vec2 c = gl_PointCoord - 0.5; float d = dot(c, c); if (d > 0.25) discard; gl_FragColor = vec4(vCol, vA * (1.0 - d * 3.2));
            #include <colorspace_fragment>
          }`,
          transparent: true, depthWrite: false });
        const pts = new T.Points(g, mat); pts.frustumCulled = false; pts.renderOrder = 2;
        return pts;
      }
      api.mapSkyTexture = () => { if (!M) return; const t = tex("milkyway"); if (t && M.sky.material.map !== t) { M.sky.material.map = t; M.sky.material.color.set(0xb8c0d8); M.sky.material.needsUpdate = true; } };
      // thin orbit lines: pts are local [x, y, h] points (closed loop), placed at center and scaled each frame
      const orbitLines = {};
      api.mapOrbit = (id, makePts, o) => {
        let L = orbitLines[id];
        if (!L) {
          if (!o.show) return;
          const pts = makePts().map(q => new T.Vector3(q[0], q[2] || 0, q[1]));
          const mat = new T.LineBasicMaterial({ color: new T.Color(o.color || 0xF2EAD6), transparent: true, opacity: 0.3, depthWrite: false });
          L = orbitLines[id] = new (o.open ? T.Line : T.LineLoop)(new T.BufferGeometry().setFromPoints(pts), mat);
          L.renderOrder = 1; M.orbits.add(L);
        }
        L.visible = !!o.show; if (!o.show) return;
        if (o.center) L.position.set(o.center[0], o.center[2] || 0, o.center[1]);
        if (o.scale) L.scale.setScalar(o.scale);
        const target = o.hi ? 0.75 : (o.base != null ? o.base : 0.3);
        L.material.opacity += (target - L.material.opacity) * 0.2;
      };
      // keep the scene's body meshes in sync with what should be shown
      api.mapBody = (d, pos, show) => {
        let o = M.bodies[d.id];
        if (!o) {
          if (!show) return null;
          if (SHAPES[d.id]) { if (!tex("shape:" + d.id)) return null; }
          else if (TEX_FILES[d.id] && !has(d.id)) return null; // wait for its real map
          o = M.bodies[d.id] = buildBody(d); M.scene.add(o.grp);
        }
        o.grp.visible = show;
        o.grp.scale.setScalar(r3(d.id));
        if (show) o.grp.position.set(pos[0], pos[2] || 0, pos[1]);
        return o;
      };
      // camera from the map state; returns projection helpers for the 2D overlay
      let mapQ = 1; const baseRatio = () => Math.max(0.75, Math.min(devicePixelRatio || 1, 2) * mapQ);
      api.mapScale = (k) => { if (!M) return; mapQ = k; M.R.setPixelRatio(baseRatio()); M.w = 0; };
      api.mapCamera = (st, w, h, D0) => {
        const cam = M.cam;
        if (M.w !== w || M.h !== h) { M.R.setPixelRatio(baseRatio()); M.R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); M.w = w; M.h = h; }
        const dist = D0 / st.zoom, a = st.yaw, p = st.pitch;
        if (cam.fov !== 42) { cam.fov = 42; cam.updateProjectionMatrix(); }
        const tx = st.target[0], tz = st.target[1], ty = st.targetH || 0;
        const H = new T.Vector3(Math.sin(a), 0, Math.cos(a));
        cam.position.set(tx + H.x * dist * Math.sin(p), ty + dist * Math.cos(p), tz + H.z * dist * Math.sin(p));
        cam.up.set(-H.x * Math.cos(p), Math.sin(p), -H.z * Math.cos(p)).normalize();
        cam.near = dist * 0.01; cam.far = Math.min(4000, dist * 30000); cam.updateProjectionMatrix();
        M.sky.scale.setScalar(Math.min(1, cam.far * 0.45 / 1000));
        if (st.offY) cam.setViewOffset(w, h, 0, st.offY, w, h); else if (cam.view && cam.view.enabled) cam.clearViewOffset();
        cam.lookAt(tx, ty, tz); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
        M.sky.position.copy(cam.position); M.camDist = dist;
        cam.getWorldDirection(M.fwd);
        M.plane.constant = -ty;
        const tanH = Math.tan(cam.fov * Math.PI / 360);
        const v = M.tmp;
        const proj = (q) => {
          v.set(q[0], q[2] || 0, q[1]);
          const along = (v.x - cam.position.x) * M.fwd.x + (v.y - cam.position.y) * M.fwd.y + (v.z - cam.position.z) * M.fwd.z;
          if (along <= cam.near) return [0, 0, 0, 1e9];
          v.project(cam);
          return [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h, dist / along, along - dist];
        };
        const unproj = (sx, sy) => {
          M.ray.setFromCamera({ x: sx / w * 2 - 1, y: -(sy / h * 2 - 1) }, cam);
          const hit = M.ray.ray.intersectPlane(M.plane, M.hit);
          if (!hit) return [tx, tz];
          return [hit.x, hit.z];
        };
        const pxR = (worldR, q) => { const along = dist / Math.max(1e-6, q[2]); return worldR / (along * tanH) * h / 2; };
        return { proj, unproj, pxR, cx: w / 2, cy: h / 2, cp: Math.cos(p), sp: Math.sin(p), cyw: Math.cos(a), syw: Math.sin(a), k: h / 2 / (dist * tanH), dist };
      };
      // ---------- spacecraft: NASA models (where available) and flown paths ----------
      const craftObjs = {}, trails = {};
      function genericProbe(color) {
        const g = new T.Group(), mat = new T.MeshStandardMaterial({ color: 0xc8b070, metalness: 0.6, roughness: 0.35 });
        const bus = new T.Mesh(new T.BoxGeometry(0.5, 0.5, 0.5), mat); g.add(bus);
        const dish = new T.Mesh(new T.CylinderGeometry(0.45, 0.08, 0.18, 24, 1, true), new T.MeshStandardMaterial({ color: 0xe8e8e8, side: T.DoubleSide, roughness: 0.4 }));
        dish.position.y = 0.36; g.add(dish);
        const pmat = new T.MeshStandardMaterial({ color: new T.Color(color || 0x2a3c78), metalness: 0.3, roughness: 0.5 });
        for (const sx of [-1, 1]) { const p = new T.Mesh(new T.BoxGeometry(1.1, 0.04, 0.45), pmat); p.position.x = sx * 0.85; g.add(p); }
        g.scale.setScalar(0.9);
        return g;
      }
      // normals for the NASA meshes: smooth across gentle curves, sharp across real edges (over ~35°), and blind to which way each
      // triangle is wound (the files mix both), so no corner averages to nothing and shows as a black shard
      function creaseNormals(g0) {
        const g = g0.index ? g0.toNonIndexed() : g0, pos = g.attributes.position, n = pos.count, cosC = Math.cos(35 * Math.PI / 180);
        const fn = []; const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
        for (let i = 0; i < n; i += 3) { a.fromBufferAttribute(pos, i); b.fromBufferAttribute(pos, i + 1); c.fromBufferAttribute(pos, i + 2);
          const v = new T.Vector3().subVectors(c, b).cross(new T.Vector3().subVectors(a, b)); const L = v.length(); fn.push(L > 1e-12 ? v.multiplyScalar(1 / L) : null); }
        const key = (i) => `${Math.round(pos.getX(i) * 3000)},${Math.round(pos.getY(i) * 3000)},${Math.round(pos.getZ(i) * 3000)}`;
        const at = new Map(); for (let i = 0; i < n; i++) { const k = key(i); let l = at.get(k); if (!l) at.set(k, l = []); l.push(i); }
        const out = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) {
          const f0 = fn[(i / 3) | 0]; if (!f0) continue; const s2 = new T.Vector3();
          for (const j of at.get(key(i))) { const f = fn[(j / 3) | 0]; if (!f) continue; const d = f.dot(f0); if (Math.abs(d) >= cosC) s2.addScaledVector(f, d < 0 ? -1 : 1); }
          if (s2.lengthSq() < 1e-12) s2.copy(f0); s2.normalize(); out[i * 3] = s2.x; out[i * 3 + 1] = s2.y; out[i * 3 + 2] = s2.z;
        }
        g.setAttribute("normal", new T.BufferAttribute(out, 3));
        if (g !== g0) { g0.setIndex(null); g0.setAttribute("position", g.attributes.position); g0.setAttribute("normal", g.attributes.normal); }
      }
      const partGeo = {};   // decoded meshes with their normals, kept once per model (working the normals out takes tens of ms)
      function nasaModel(key) {
        const md = window.CRAFT_MODELS && window.CRAFT_MODELS[key]; if (!md) return null;
        const g = new T.Group();
        const dec = (b64, Ctor) => { const bin = atob(b64), buf = new ArrayBuffer(bin.length), u = new Uint8Array(buf); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new Ctor(buf); };
        // kept mostly diffuse: views without a reflection map show strong metal as black
        const kept = partGeo[key] || (partGeo[key] = []);
        md.parts.forEach((p, pi) => {
          let geo2 = kept[pi]; if (!geo2) {
          const q = dec(p.v, Int16Array), pos = new Float32Array(q.length); for (let i = 0; i < q.length; i++) pos[i] = q[i] / 32767;
          geo2 = new T.BufferGeometry(); geo2.setAttribute("position", new T.BufferAttribute(pos, 3));
          geo2.setIndex(new T.BufferAttribute(p.w === 4 ? dec(p.i, Uint32Array) : dec(p.i, Uint16Array), 1)); creaseNormals(geo2); kept[pi] = geo2; }
          { const mesh = new T.Mesh(geo2.clone(), new T.MeshStandardMaterial({ color: new T.Color(Math.max(40, p.c[0]) / 255, Math.max(40, p.c[1]) / 255, Math.max(42, p.c[2]) / 255), metalness: Math.min(0.35, p.m * 0.3 + 0.05), roughness: 0.55, side: T.DoubleSide })); if (p.s) mesh.userData.stage = p.s; g.add(mesh); }
        });
        return g;
      }
      // simple stand-in models for telescopes without a NASA 3D file (sizes roughly to scale with each other, longest side ~2)
      function scopeModel(key) {
        const g = new T.Group();
        const M_ = (c, met = 0.5, rough = 0.4, opt = {}) => new T.MeshStandardMaterial(Object.assign({ color: c, metalness: met, roughness: rough, side: T.DoubleSide }, opt));
        const gold = M_(0xd8b45a, 0.8, 0.35), silver = M_(0xc8ccd4, 0.7, 0.3), white = M_(0xe8e8e2, 0.2, 0.6), dark = M_(0x2a2f3a, 0.5, 0.5);
        const panel = M_(0x22346e, 0.4, 0.35, { emissive: 0x0a1230, emissiveIntensity: 0.4 });
        const cyl = (r1, r2, h, m, seg = 32, open = false) => new T.Mesh(new T.CylinderGeometry(r1, r2, h, seg, 1, open), m);
        const box = (x, y, z, m) => new T.Mesh(new T.BoxGeometry(x, y, z), m);
        if (key === "chandra") { // long X-ray mirror tube, sunshade door, two solar wings at the back
          const tube = cyl(0.16, 0.2, 1.8, gold); tube.rotation.z = Math.PI / 2; g.add(tube);
          const door = cyl(0.17, 0.17, 0.05, silver); door.rotation.z = Math.PI / 2; door.position.x = 0.92; g.add(door);
          const bus = box(0.3, 0.32, 0.32, silver); bus.position.x = -0.95; g.add(bus);
          for (const sz of [-1, 1]) { const w = box(0.28, 0.02, 0.9, panel); w.position.set(-0.95, 0, sz * 0.62); g.add(w); }
        } else if (key === "kepler") { // photometer barrel with slanted sunshade, one fixed solar panel
          const barrel = cyl(0.3, 0.3, 1.2, silver); g.add(barrel);
          const shade = cyl(0.31, 0.31, 0.5, dark, 32, true); shade.position.y = 0.82; shade.rotation.x = 0.35; g.add(shade);
          const bus = cyl(0.34, 0.34, 0.25, gold, 6); bus.position.y = -0.72; g.add(bus);
          const sp = box(0.02, 1.3, 1.0, panel); sp.position.set(0.42, -0.2, 0); sp.rotation.y = 0.2; g.add(sp);
        } else if (key === "tess") { // box bus, four wide-field cameras stacked on top, two wings
          const bus = box(0.5, 0.4, 0.5, gold); g.add(bus);
          for (let i = 0; i < 4; i++) { const c = cyl(0.09, 0.11, 0.36, white); c.position.set(-0.15 + (i % 2) * 0.3, 0.38, -0.12 + (i >> 1) * 0.24); c.rotation.x = -0.25 + (i >> 1) * 0.5; g.add(c); }
          for (const sx of [-1, 1]) { const w = box(0.9, 0.02, 0.4, panel); w.position.set(sx * 0.72, -0.05, 0); g.add(w); }
        } else if (key === "gaia") {
          // Gaia: a 10 m twelve-sided sunshield (white on the shaded side, solar cells on the sunlit side), the gold-wrapped
          // service module on it and the dark thermal tent over the telescopes; the shield faces the Sun at 45 degrees
          const r = new T.Group(); g.add(r);
          const shTop = cyl(1.0, 1.0, 0.02, M_(0xdfe3ea, 0.3, 0.55), 12); shTop.position.y = 0.012; r.add(shTop);
          const shBot = cyl(1.0, 1.0, 0.02, M_(0x2c3d78, 0.4, 0.35, { emissive: 0x0a1230, emissiveIntensity: 0.4 }), 12); shBot.position.y = -0.012; r.add(shBot);
          for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2 + Math.PI / 12, rib = box(0.95, 0.03, 0.012, silver); rib.position.set(Math.cos(a) * 0.5, 0.02, Math.sin(a) * 0.5); rib.rotation.y = -a; r.add(rib); }
          const sm = cyl(0.36, 0.38, 0.22, gold, 12); sm.position.y = 0.13; r.add(sm);
          const tent = cyl(0.27, 0.35, 0.42, M_(0x30333b, 0.3, 0.7), 12); tent.position.y = 0.45; r.add(tent);
          const cap = new T.Mesh(new T.SphereGeometry(0.27, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), M_(0x30333b, 0.3, 0.7)); cap.scale.y = 0.35; cap.position.y = 0.66; r.add(cap);
          const ant = box(0.16, 0.05, 0.3, dark); ant.position.set(0, -0.05, 0.55); r.add(ant);
          r.rotation.x = -Math.PI / 4;
        } else if (key === "euclid") {
          // Euclid: white telescope baffle standing on the silver payload baseplate, gold service module below, and the tall
          // curved sunshield along one side, its sunlit face covered in solar cells
          const r = new T.Group(); g.add(r);
          const smod = cyl(0.42, 0.42, 0.36, gold, 6); smod.position.y = -0.66; r.add(smod);
          const base = cyl(0.46, 0.46, 0.05, silver, 24); base.position.y = -0.46; r.add(base);
          const baffle = cyl(0.27, 0.27, 1.0, white, 28); baffle.position.set(-0.08, 0.06, 0); r.add(baffle);
          const mouth = cyl(0.24, 0.24, 0.01, M_(0x05070c, 0.1, 0.9), 28); mouth.position.set(-0.08, 0.565, 0); r.add(mouth);
          const inst = box(0.36, 0.22, 0.3, white); inst.position.set(-0.12, -0.3, 0.2); r.add(inst);
          const arc = 1.15, R = 1.2;
          const shOut = new T.Mesh(new T.CylinderGeometry(R, R, 1.5, 24, 1, true, -arc / 2, arc), M_(0x2c3d78, 0.4, 0.35, { emissive: 0x0a1230, emissiveIntensity: 0.4 }));
          shOut.rotation.y = Math.PI / 2; shOut.position.set(0.48 - R, 0.02, 0); r.add(shOut);
          const shIn = new T.Mesh(new T.CylinderGeometry(R - 0.02, R - 0.02, 1.5, 24, 1, true, -arc / 2, arc), white);
          shIn.rotation.y = Math.PI / 2; shIn.position.set(0.48 - R, 0.02, 0); r.add(shIn);
          const ant = cyl(0.12, 0.02, 0.06, silver, 16); ant.position.set(-0.2, -0.88, -0.15); r.add(ant);
          r.rotation.y = -Math.PI / 2;
        } else if (key === "iss") { // long truss, four pairs of big solar wings, white radiators, modules across the middle
          const truss = box(2.2, 0.08, 0.08, silver); g.add(truss);
          const wing = M_(0x3a3a20, 0.3, 0.5, { emissive: 0x1a1608, emissiveIntensity: 0.4 }), cell = M_(0xb88a3a, 0.6, 0.4);
          for (const x of [-1.0, -0.78, 0.78, 1.0]) for (const sz of [-1, 1]) {
            const w = box(0.13, 0.008, 0.78, wing); w.position.set(x, 0, sz * 0.47); g.add(w);
            const mast = box(0.012, 0.012, 0.78, cell); mast.position.set(x, 0.006, sz * 0.47); g.add(mast);
          }
          for (const x of [-0.42, 0.42]) { const r = box(0.34, 0.006, 0.22, white); r.position.set(x, -0.05, 0.2); g.add(r); }
          const mods = [[0, 0, 0, 0.7], [0, 0, 0.42, 0.36], [0, 0, -0.42, 0.36], [0.16, 0, -0.08, 0.26], [-0.16, 0, 0.08, 0.26]];
          for (const [x, y, z, len] of mods) { const m = cyl(0.055, 0.055, len, white, 20); m.rotation.x = Math.PI / 2; m.position.set(x, y - 0.1, z); g.add(m); }
          const node = box(0.12, 0.12, 0.12, white); node.position.set(0, -0.1, 0); g.add(node);
        } else if (HAND[key]) HAND[key](g, { M_, gold, silver, white, dark, panel, cyl, box });
        else return null;
        g.scale.setScalar(0.85);
        return g;
      }
      // hand-built spacecraft for probes with no public 3D file: built from photographs of the real craft (main shapes,
      // panel layout and antennas match; small detail and markings are left out). Longest side about 2.
      const dishGeo = (r, d, seg = 28) => { const pts = []; for (let i = 0; i <= 10; i++) { const k = i / 10; pts.push(new T.Vector2(r * k, d * k * k)); } return new T.LatheGeometry(pts, seg); };
      const HAND = {
        sputnik1(g, h) {   // polished sphere with four long whip antennas swept back
          const ball = new T.Mesh(new T.SphereGeometry(0.29, 32, 16), h.M_(0xdcdce2, 0.45, 0.25)); g.add(ball);
          for (const [y, z] of [[0.1, 0.1], [-0.1, 0.1], [0.1, -0.1], [-0.1, -0.1]]) {
            const a = h.cyl(0.006, 0.006, 1.6, h.silver, 6); a.position.set(-0.85, y * 1.8, z * 1.8); a.rotation.z = Math.PI / 2 + y * 0.9; a.rotation.y = z * 0.9; g.add(a);
          }
        },
        vostok1(g, h) {   // round descent capsule on top of the instrument module (two cones back to back) with gas bottles around the joint
          const cap = new T.Mesh(new T.SphereGeometry(0.33, 28, 14), h.M_(0x8a8478, 0.4, 0.6)); cap.position.x = 0.42; g.add(cap);
          const c1 = h.cyl(0.18, 0.34, 0.42, h.silver, 28); c1.rotation.z = Math.PI / 2; c1.position.x = -0.05; g.add(c1);
          const c2 = h.cyl(0.34, 0.14, 0.36, h.silver, 28); c2.rotation.z = Math.PI / 2; c2.position.x = -0.42; g.add(c2);
          for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, b = new T.Mesh(new T.SphereGeometry(0.06, 12, 8), h.M_(0x4f6a3a, 0.3, 0.6)); b.position.set(0.1, Math.cos(a) * 0.32, Math.sin(a) * 0.32); g.add(b); }
          const an = h.cyl(0.006, 0.006, 0.5, h.silver, 6); an.position.set(0.6, 0.38, 0); an.rotation.z = -0.6; g.add(an);
        },
        mariner2(g, h) {   // Ranger-style hexagonal bus, two unequal solar wings (one with a solar sail), tall tripod mast, dish below
          const bus = h.cyl(0.32, 0.32, 0.2, h.gold, 6); g.add(bus);
          const pL = h.box(0.66, 0.012, 0.3, h.panel); pL.position.x = -0.66; g.add(pL);
          const pR = h.box(0.66, 0.012, 0.3, h.panel); pR.position.x = 0.66; g.add(pR);
          const sail = h.box(0.3, 0.006, 0.3, h.white); sail.position.x = 1.14; g.add(sail);
          for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2, leg = h.cyl(0.012, 0.012, 0.95, h.silver, 6); leg.position.set(Math.cos(a) * 0.12, 0.55, Math.sin(a) * 0.12); leg.rotation.set(Math.sin(a) * 0.22, 0, -Math.cos(a) * 0.22); g.add(leg); }
          const omni = h.cyl(0.05, 0.02, 0.12, h.white, 12); omni.position.y = 1.06; g.add(omni);
          const rad = new T.Mesh(dishGeo(0.16, 0.06), h.white); rad.rotation.z = Math.PI / 2; rad.position.set(0.14, 0.42, 0); g.add(rad);
          const hg = new T.Mesh(dishGeo(0.22, 0.08), h.silver); hg.rotation.x = Math.PI; hg.position.set(0, -0.36, 0.18); g.add(hg);
          const arm = h.cyl(0.01, 0.01, 0.3, h.silver, 6); arm.position.set(0, -0.22, 0.1); arm.rotation.x = 0.6; g.add(arm);
        },
        mariner4(g, h) {   // octagonal bus, four long solar panels in a cross with sail vanes at the tips, dish and omni mast on top
          const bus = h.cyl(0.36, 0.36, 0.18, h.gold, 8); g.add(bus);
          for (let i = 0; i < 4; i++) {
            const a = i / 4 * Math.PI * 2 + Math.PI / 8, p = new T.Group(); p.rotation.y = -a; g.add(p);
            const w = h.box(0.9, 0.012, 0.3, h.panel); w.position.x = 0.84; p.add(w);
            const v = h.box(0.22, 0.006, 0.16, h.white); v.position.set(1.4, 0.03, 0); v.rotation.x = 0.5; p.add(v);
          }
          const hg = new T.Mesh(dishGeo(0.28, 0.07), h.silver); hg.scale.set(1.25, 1, 0.8); hg.position.y = 0.12; g.add(hg);
          const mast = h.cyl(0.012, 0.012, 0.78, h.white, 6); mast.position.set(0.2, 0.48, 0.12); g.add(mast);
          const plat = h.box(0.16, 0.12, 0.16, h.dark); plat.position.y = -0.18; g.add(plat);
          const camT = h.cyl(0.03, 0.03, 0.14, h.silver, 10); camT.position.set(0.03, -0.3, 0); g.add(camT);
        },
        mariner9(g, h) {   // octagonal bus, four shorter wide panels, propulsion module with two tanks and an engine on top, dish
          const bus = h.cyl(0.38, 0.38, 0.2, h.gold, 8); g.add(bus);
          for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2, p = new T.Group(); p.rotation.y = -a; g.add(p); const w = h.box(0.72, 0.012, 0.38, h.panel); w.position.x = 0.74; p.add(w); }
          for (const z of [-0.13, 0.13]) { const t = new T.Mesh(new T.SphereGeometry(0.12, 16, 10), h.silver); t.position.set(-0.05, 0.22, z); g.add(t); }
          const noz = h.cyl(0.04, 0.12, 0.22, h.dark, 16); noz.position.set(-0.05, 0.44, 0); g.add(noz);
          const hg = new T.Mesh(dishGeo(0.22, 0.06), h.silver); hg.position.set(0.24, 0.12, 0.2); hg.rotation.z = -0.4; g.add(hg);
          const plat = h.box(0.2, 0.12, 0.18, h.dark); plat.position.y = -0.18; g.add(plat);
        },
        mariner10(g, h) {   // octagonal bus, two solar wings, big dish on a boom, sunshade, long magnetometer boom, twin cameras
          const bus = h.cyl(0.34, 0.34, 0.2, h.gold, 8); g.add(bus);
          for (const sx of [-1, 1]) { const w = h.box(0.74, 0.012, 0.36, h.panel); w.position.x = sx * 0.72; g.add(w); }
          const shade = h.box(0.62, 0.02, 0.5, h.white); shade.position.y = 0.16; g.add(shade);
          const arm = h.cyl(0.012, 0.012, 0.42, h.silver, 6); arm.position.set(0, -0.08, 0.38); arm.rotation.x = Math.PI / 2; g.add(arm);
          const hg = new T.Mesh(dishGeo(0.27, 0.07), h.silver); hg.rotation.x = -Math.PI / 2; hg.position.set(0, -0.08, 0.6); g.add(hg);
          const mag = h.cyl(0.008, 0.008, 1.3, h.silver, 6); mag.rotation.x = Math.PI / 2; mag.position.set(0.1, 0, -0.95); g.add(mag);
          for (const sx of [-0.06, 0.06]) { const c = h.cyl(0.035, 0.035, 0.2, h.dark, 10); c.position.set(sx, -0.24, -0.05); g.add(c); }
        },
        giotto(g, h) {   // short drum covered in solar cells, despun dish on top tilted towards Earth, dust shield underneath
          const cells = h.M_(0x1e2f5c, 0.3, 0.45, { emissive: 0x081028, emissiveIntensity: 0.4 });
          const drum = h.cyl(0.46, 0.46, 0.5, cells, 32); g.add(drum);
          for (const y of [-0.25, 0.25]) { const r = h.cyl(0.465, 0.465, 0.03, h.silver, 32); r.position.y = y; g.add(r); }
          const mast = h.cyl(0.04, 0.04, 0.3, h.silver, 10); mast.position.y = 0.4; g.add(mast);
          const hg = new T.Mesh(dishGeo(0.4, 0.12), h.white); hg.position.y = 0.55; hg.rotation.z = 0.77; g.add(hg);
          const shield = h.cyl(0.52, 0.52, 0.04, h.M_(0xd0c8b8, 0.2, 0.7), 32); shield.position.y = -0.36; g.add(shield);
          const box2 = h.box(0.14, 0.12, 0.1, h.gold); box2.position.set(0.3, -0.31, 0.12); g.add(box2);
        },
        hayabusa(g, h) {   // gold box, two three-panel wings, big dish on top, sampler horn below, ion engines at the back
          const bus = h.box(0.5, 0.4, 0.42, h.gold); g.add(bus);
          for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) { const w = h.box(0.32, 0.012, 0.38, h.panel); w.position.set(sx * (0.44 + k * 0.33), 0, 0); g.add(w); }
          const hg = new T.Mesh(dishGeo(0.3, 0.07), h.white); hg.position.y = 0.22; g.add(hg);
          const horn = h.cyl(0.04, 0.07, 0.55, h.silver, 14); horn.position.y = -0.47; g.add(horn);
          for (const [x, y] of [[-0.1, -0.08], [0.1, -0.08], [-0.1, 0.08], [0.1, 0.08]]) { const e = h.cyl(0.05, 0.05, 0.06, h.dark, 12); e.rotation.x = Math.PI / 2; e.position.set(x, y, -0.24); g.add(e); }
        },
        hayabusa2(g, h) {   // like Hayabusa, but two flat high-gain antennas on top, a longer horn and the impactor
          const bus = h.box(0.5, 0.4, 0.42, h.gold); g.add(bus);
          for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) { const w = h.box(0.32, 0.012, 0.38, h.panel); w.position.set(sx * (0.44 + k * 0.33), 0, 0); g.add(w); }
          const a1 = h.cyl(0.13, 0.13, 0.02, h.silver, 24); a1.position.set(-0.1, 0.22, 0.05); g.add(a1);
          const a2 = h.box(0.2, 0.02, 0.2, h.white); a2.position.set(0.13, 0.22, -0.06); g.add(a2);
          const horn = h.cyl(0.04, 0.07, 0.66, h.silver, 14); horn.position.y = -0.53; g.add(horn);
          const imp = h.cyl(0.1, 0.1, 0.12, h.dark, 16); imp.position.set(0.18, -0.26, 0.1); g.add(imp);
        },
        dart(g, h) {   // small box, two long roll-out solar arrays with their rolls at the tips, camera tube, flat antenna
          const bus = h.box(0.34, 0.34, 0.34, h.gold); g.add(bus);
          for (const sx of [-1, 1]) {
            const w = h.box(1.15, 0.01, 0.3, h.panel); w.position.x = sx * 0.78; g.add(w);
            const roll = h.cyl(0.035, 0.035, 0.32, h.silver, 10); roll.rotation.x = Math.PI / 2; roll.position.x = sx * 1.36; g.add(roll);
          }
          const cam = h.cyl(0.07, 0.07, 0.32, h.white, 16); cam.rotation.x = Math.PI / 2; cam.position.z = 0.33; g.add(cam);
          const ant = h.box(0.26, 0.02, 0.26, h.silver); ant.position.y = 0.19; g.add(ant);
        },
        lucy(g, h) {   // two huge round fan-folded solar arrays, box bus with a dish and the instrument platform
          const bus = h.box(0.4, 0.42, 0.36, h.gold); g.add(bus);
          for (const sx of [-1, 1]) {
            const arr = h.cyl(0.58, 0.58, 0.012, h.panel, 20); arr.rotation.z = Math.PI / 2; arr.rotation.y = Math.PI / 2; arr.position.x = sx * 0.85; g.add(arr);
            const yoke = h.cyl(0.012, 0.012, 0.3, h.silver, 6); yoke.rotation.z = Math.PI / 2; yoke.position.x = sx * 0.34; g.add(yoke);
          }
          const hg = new T.Mesh(dishGeo(0.32, 0.08), h.white); hg.position.y = 0.24; g.add(hg);
          const plat = h.box(0.2, 0.14, 0.16, h.dark); plat.position.set(0, -0.1, 0.26); g.add(plat);
        },
        hipparcos(g, h) {   // squat body under a beam-combining telescope baffle, three solar panels around the base
          const body = h.cyl(0.36, 0.42, 0.4, h.gold, 6); g.add(body);
          const top = h.box(0.4, 0.26, 0.3, h.white); top.position.y = 0.33; g.add(top);
          for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2, p = new T.Group(); p.rotation.y = a; g.add(p); const w = h.box(0.62, 0.012, 0.4, h.panel); w.position.set(0.7, -0.18, 0); p.add(w); }
        },
        cobe(g, h) {   // cylinder of instruments inside a flared sun-and-Earth shield, three solar panels folded out below
          const core = h.cyl(0.3, 0.3, 0.8, h.silver, 24); g.add(core);
          const shield = new T.Mesh(new T.CylinderGeometry(0.62, 0.36, 0.5, 24, 1, true), h.M_(0xe8e4da, 0.3, 0.6, { side: T.DoubleSide })); shield.position.y = 0.25; g.add(shield);
          for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2, p = new T.Group(); p.rotation.y = a; g.add(p); const w = h.box(0.8, 0.012, 0.36, h.panel); w.position.set(0.72, -0.4, 0); w.rotation.z = -0.25; p.add(w); }
        }
      };
      const handModel = (key) => typeof CraftHD !== "undefined" && CraftHD.keys.includes(key) ? CraftHD.build(key) : null;
      // the best model at hand: NASA's detailed file if it is loaded, then the finely built one, then the light built-in one
      api.craftModel = (key, color) => { const m = CraftFile.build(key) || handModel(key) || nasaModel(key) || scopeModel(key) || genericProbe(color || 0xD9B26A); return m; };
      const _ax = new T.Vector3(), _ay = new T.Vector3(), _az = new T.Vector3(), _mx = new T.Matrix4();
      // the craft you have picked on the map gets its detailed model; one at a time, the rest stay light
      let hdOn = null;
      function mapCraftHD(o, key, on) {
        if (!on) { if (hdOn === o) { o.grp.remove(o.hd); o.hd.traverse(m => { if (m.geometry) m.geometry.dispose(); if (m.material) m.material.dispose(); }); o.hd = null; o.inner.visible = true; hdOn = null; } return; }
        if (hdOn === o || o.asked) return; o.asked = 1;
        CraftFile.load(key).then(() => {
          o.asked = 0; if (!o.want) return; const g = CraftFile.build(key) || handModel(key); if (!g) { o.asked = 1; return; }
          if (hdOn) mapCraftHD(hdOn, "", false);
          const ev = CraftFile.env(M.R); g.traverse(m => { if (m.material && m.material.isMeshStandardMaterial) { m.material.envMap = ev; m.material.envMapIntensity = 1.8; } });
          o.hd = g; o.grp.add(g); o.inner.visible = false; hdOn = o;
        });
      }
      api.mapCraft = (id, modelKey, pos, show, color, orient, picked) => {
        let o = craftObjs[id];
        if (!o) {
          if (!show) return null;
          const grp = new T.Group(), inner = nasaModel(modelKey) || scopeModel(modelKey) || genericProbe(color);
          // spacecraft are small and mostly metal: tone the metal down and give a faint glow so they read against black space
          inner.traverse(m => { const mm = m.material; if (!mm || !mm.isMeshStandardMaterial) return; mm.metalness = Math.min(mm.metalness, 0.35); if (mm.emissive && mm.emissive.getHex() === 0) { mm.emissive.copy(mm.color).multiplyScalar(0.12); } });
          grp.add(inner); o = craftObjs[id] = { grp, inner }; M.scene.add(grp);
        }
        o.want = !!(show && picked); mapCraftHD(o, modelKey, o.want);
        o.grp.visible = show; if (!show) return o;
        o.grp.position.set(pos[0], pos[2] || 0, pos[1]);
        o.grp.scale.setScalar(r3("craft:" + id));
        if (orient) {
          // flying attitude: model y = away from Earth, z = along the path, x = across it (the station's truss)
          _ay.set(orient.up[0], orient.up[2] || 0, orient.up[1]).normalize(); _az.set(orient.fwd[0], orient.fwd[2] || 0, orient.fwd[1]);
          _az.addScaledVector(_ay, -_az.dot(_ay)).normalize(); _ax.crossVectors(_ay, _az);
          _mx.makeBasis(_ax, _ay, _az); o.grp.quaternion.setFromRotationMatrix(_mx);
        } else o.grp.lookAt(0, 0, 0);
        return o;
      };
      const trailVS = `attribute float aT; attribute float aD; varying float vT; varying float vD; void main(){ vT = aT; vD = aD; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
      const trailFS = `uniform vec3 uC; uniform float uNow, uA, uDash, uCut; varying float vT; varying float vD;
        void main(){ float a = uA; if (vT > uNow) { if (uCut > 0.5 || fract(vD * uDash) > 0.5) discard; a *= 0.65; } gl_FragColor = vec4(uC, a);
          #include <colorspace_fragment>
        }`;
      api.mapTrail = (id, make, o) => {
        let L = trails[id];
        if (!L) {
          if (!o.show) return;
          const { pts, ts } = make();
          const pos = new Float32Array(pts.length * 3), aT = new Float32Array(pts.length), aD = new Float32Array(pts.length);
          let acc = 0;
          for (let i = 0; i < pts.length; i++) {
            const q = pts[i]; pos.set([q[0], q[2] || 0, q[1]], i * 3); aT[i] = ts[i];
            if (i) acc += Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1], (q[2] || 0) - (pts[i - 1][2] || 0)); aD[i] = acc;
          }
          const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(pos, 3));
          g.setAttribute("aT", new T.BufferAttribute(aT, 1)); g.setAttribute("aD", new T.BufferAttribute(aD, 1));
          const mat = new T.ShaderMaterial({ vertexShader: trailVS, fragmentShader: trailFS, transparent: true, depthWrite: false,
            uniforms: { uC: { value: new T.Color(o.color || 0x7FD4D8) }, uNow: { value: 0 }, uA: { value: 0.3 }, uDash: { value: 100 }, uCut: { value: 0 } } });
          L = trails[id] = new T.Line(g, mat); L.frustumCulled = false; L.renderOrder = 1; M.orbits.add(L);
        }
        L.visible = !!o.show; if (!o.show) return;
        const u = L.material.uniforms; u.uNow.value = o.now; u.uCut.value = o.cut ? 1 : 0; u.uA.value += ((o.hi ? 0.85 : 0.32) - u.uA.value) * 0.2;
        u.uDash.value = 1 / Math.max(1e-9, (M.camDist || 1) * 0.025);
      };
      // ---------- the player's ship (3D, for the travel cinematic) ----------
      let ship = null;
      function buildShip() {
        const g = new T.Group(), body = new T.Group(); g.add(body);
        const hull = new T.MeshStandardMaterial({ color: 0xF2EAD6, metalness: 0.35, roughness: 0.4 });
        const trim = new T.MeshStandardMaterial({ color: 0x7FD4D8, metalness: 0.5, roughness: 0.35 });
        const dark = new T.MeshStandardMaterial({ color: 0x2a3348, metalness: 0.6, roughness: 0.5 });
        // the ship points along +Z
        const fus = new T.Mesh(new T.CylinderGeometry(0.16, 0.2, 1.1, 24), hull); fus.rotation.x = Math.PI / 2; body.add(fus);
        const nose = new T.Mesh(new T.ConeGeometry(0.16, 0.55, 24), hull); nose.rotation.x = Math.PI / 2; nose.position.z = 0.82; body.add(nose);
        const win = new T.Mesh(new T.SphereGeometry(0.09, 16, 12), new T.MeshStandardMaterial({ color: 0x9FD8FF, emissive: 0x2a6a90, metalness: 0.2, roughness: 0.1 }));
        win.position.set(0, 0.11, 0.48); win.scale.set(1, 0.7, 1.6); body.add(win);
        for (const sx of [-1, 1]) {
          const wing = new T.Mesh(new T.BoxGeometry(0.62, 0.035, 0.42), trim); wing.position.set(sx * 0.42, -0.02, -0.25); wing.rotation.z = sx * -0.12; body.add(wing);
          const pod = new T.Mesh(new T.CylinderGeometry(0.06, 0.07, 0.5, 14), dark); pod.rotation.x = Math.PI / 2; pod.position.set(sx * 0.72, -0.06, -0.3); body.add(pod);
        }
        const fin = new T.Mesh(new T.BoxGeometry(0.03, 0.32, 0.3), trim); fin.position.set(0, 0.2, -0.42); body.add(fin);
        const noz = new T.Mesh(new T.CylinderGeometry(0.13, 0.17, 0.16, 20, 1, true), dark); noz.rotation.x = Math.PI / 2; noz.position.z = -0.6; body.add(noz);
        const flameMat = new T.MeshBasicMaterial({ color: 0x7FD4D8, transparent: true, opacity: 0.85, blending: T.AdditiveBlending, depthWrite: false });
        const flame = new T.Mesh(new T.ConeGeometry(0.15, 1, 20, 1, true), flameMat); flame.rotation.x = -Math.PI / 2; flame.position.z = -1.1; body.add(flame);
        const core = new T.Mesh(new T.ConeGeometry(0.07, 0.6, 16, 1, true), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, blending: T.AdditiveBlending, depthWrite: false }));
        core.rotation.x = -Math.PI / 2; core.position.z = -0.9; body.add(core);
        const glow = new T.Sprite(new T.SpriteMaterial({ map: glowTexture(), color: 0x9FE8FF, blending: T.AdditiveBlending, depthWrite: false, transparent: true }));
        glow.position.z = -0.72; glow.scale.setScalar(0.55); body.add(glow);
        g.visible = false; M.scene.add(g);
        return { g, body, hull, trim, flame, flameMat, core, glow };
      }
      // pos/dir in map-world [x, y, h]; size = world length of the ship
      // fleet ship (ShipLab) when available; the old simple ship is the fallback
      let fleetShip = null, fleetKey = "";
      const curPaint = () => (typeof getSkin === "function" ? getSkin() : null);
      function fleetBuild(tier, mods) {
        const sk = curPaint(), key = tier + ":" + mods.join(",") + ":" + (sk ? sk.key : "");
        if (fleetShip && fleetKey === key) return fleetShip;
        if (fleetShip) { M.scene.remove(fleetShip.g); fleetShip.g.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
        const model = ShipLab.build(tier, mods, M.R, { envI: 1.1, lite: true }); ShipLab.paint(model, sk);
        const g = new T.Group(), body = new T.Group(); g.add(body); body.add(model);
        const c = model.userData.center; model.position.set(-c.x, -c.y, -c.z);
        const glow = new T.Sprite(new T.SpriteMaterial({ map: glowTexture(), color: 0x9FE8FF, blending: T.AdditiveBlending, depthWrite: false, transparent: true }));
        glow.visible = false;
        g.visible = false; M.scene.add(g);
        fleetShip = { g, body, model, glow, len: model.userData.len }; fleetKey = key;
        return fleetShip;
      }
      api.mapShip = (st) => {
        if (!M) return;
        if (!st) { if (ship) ship.g.visible = false; if (fleetShip) fleetShip.g.visible = false; return; }
        const pos = new T.Vector3(st.pos[0], st.pos[2] || 0, st.pos[1]), d = st.dir;
        const tgt = new T.Vector3(st.pos[0] + d[0], (st.pos[2] || 0) + (d[2] || 0), st.pos[1] + d[1]);
        const th = st.thrust || 0;
        if (typeof ShipLab !== "undefined" && ShipLab && st.tier) {
          if (ship) ship.g.visible = false;
          const s = fleetBuild(st.tier, st.mods || []);
          s.g.visible = true; s.g.position.copy(pos); s.g.lookAt(tgt);
          s.body.rotation.z = st.roll || 0;
          s.g.scale.setScalar(st.size / s.len);
          ShipLab.animate(s.model, performance.now() / 1000, !!st.warp, th);
          s.glow.material.color.set(st.flame || 0x9FE8FF); s.glow.material.opacity = 0.1 + th * 0.4;
          return;
        }
        if (fleetShip) fleetShip.g.visible = false;
        if (!ship) ship = buildShip();
        const s = ship; s.g.visible = true;
        s.g.position.copy(pos);
        s.g.lookAt(tgt);
        s.body.rotation.z = st.roll || 0;
        s.g.scale.setScalar(st.size);
        s.hull.color.set(st.hull || 0xF2EAD6); s.trim.color.set(st.trim || 0x7FD4D8); s.flameMat.color.set(st.flame || 0x7FD4D8); s.glow.material.color.set(st.flame || 0x9FE8FF);
        const fl = 0.8 + Math.sin(performance.now() * 0.05) * 0.2;
        s.flame.scale.set(1, 0.2 + th * 2.4 * fl, 1); s.flame.position.z = -0.6 - (0.1 + th * 1.2 * fl) * 0.5;
        s.core.scale.set(1, 0.2 + th * 1.4 * fl, 1); s.core.position.z = -0.6 - (0.1 + th * 0.7 * fl) * 0.5;
        s.flame.visible = s.core.visible = th > 0.02; s.glow.material.opacity = 0.15 + th * 0.35; s.flameMat.opacity = 0.55 + th * 0.3;
      };
      // free camera: position and look-at point in map-world coordinates
      api.mapCameraLook = (pos, look, up, fov, w, h) => {
        const cam = M.cam;
        if (M.w !== w || M.h !== h) { M.R.setPixelRatio(baseRatio()); M.R.setSize(w, h, false); cam.aspect = w / h; M.w = w; M.h = h; }
        cam.aspect = w / h; cam.fov = fov;
        if (cam.view && cam.view.enabled) cam.clearViewOffset();
        cam.position.set(pos[0], pos[2] || 0, pos[1]);
        cam.up.set(up[0], up[2] || 0, up[1]).normalize();
        const dist = Math.hypot(look[0] - pos[0], look[1] - pos[1], (look[2] || 0) - (pos[2] || 0)) || 1e-6;
        cam.near = Math.max(1e-7, dist * 0.004); cam.far = Math.min(4000, dist * 200000);
        cam.updateProjectionMatrix();
        cam.lookAt(look[0], look[2] || 0, look[1]); cam.updateMatrixWorld();
        M.sky.position.copy(cam.position); M.sky.scale.setScalar(Math.min(1, cam.far * 0.45 / 1000)); M.camDist = dist;
        cam.getWorldDirection(M.fwd);
        const tanH = Math.tan(cam.fov * Math.PI / 360), v = M.tmp;
        const proj = (q) => {
          v.set(q[0], q[2] || 0, q[1]);
          const along = (v.x - cam.position.x) * M.fwd.x + (v.y - cam.position.y) * M.fwd.y + (v.z - cam.position.z) * M.fwd.z;
          if (along <= cam.near) return [0, 0, 0, 1e9];
          v.project(cam);
          return [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h, dist / along, along - dist];
        };
        const pxR = (worldR, q) => { const along = dist / Math.max(1e-6, q[2]); return worldR / (along * tanH) * h / 2; };
        return { proj, unproj: () => [0, 0], pxR, cx: w / 2, cy: h / 2, cp: 1, sp: 0, cyw: 1, syw: 0, k: h / 2 / (dist * tanH), dist };
      };
      api.mapRender = (now, simDays = 0) => {
        const t = now / 1000;
        // belts circle the sun at Kepler rates for their middle distance (2.8 AU and 42 AU)
        if (M.belt && M.beltStatic) M.belt.rotation.y = 0.9856 * Math.pow(2.8, -1.5) * simDays * Math.PI / 180;
        else if (M.belt) { M.belt.material.uniforms.uDays.value = simDays; M.belt.material.uniforms.uReal.value = api.real ? 1 : 0; }
        if (M.sun) M.sun.grp.scale.setScalar(r3("sun") * (api.sunScale || 1));
        if (M.sun) M.sun.update(t);
        const sunPos = new T.Vector3(0, 0, 0), ld = new T.Vector3();
        for (const k in M.bodies) { const o = M.bodies[k]; if (!o.grp.visible) continue; ld.copy(sunPos).sub(o.grp.position).normalize(); o.update(t, ld); }
        M.R.render(M.scene, M.cam);
      };
      // ---------- beyond the solar system: procedural stars, clusters and galaxies ----------
      let dotTex = null;
      function dotTexture() {
        if (dotTex) return dotTex;
        const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d");
        const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.18, "rgba(255,255,255,0.8)"); gr.addColorStop(0.45, "rgba(255,255,255,0.18)"); gr.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
        dotTex = new T.CanvasTexture(c); return dotTex;
      }
      const seedOf = (s) => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return ((h >>> 0) % 2147483645) + 1; };
      const rngOf = (seed) => { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); };
      const gaussOf = (rnd) => () => { const u = Math.max(1e-6, rnd()), v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v); };
      const col = (s) => new T.Color(s || "#ffffff");
      function pointsOf(pos, cols, size, atten, opacity = 1) {
        const g = new T.BufferGeometry();
        g.setAttribute("position", new T.BufferAttribute(new Float32Array(pos), 3));
        g.setAttribute("color", new T.BufferAttribute(new Float32Array(cols), 3));
        return new T.Points(g, new T.PointsMaterial({ size, sizeAttenuation: atten, map: dotTexture(), vertexColors: true, transparent: true, opacity, depthWrite: false, blending: T.AdditiveBlending }));
      }
      // a spiral (or barred, or irregular) galaxy as a cloud of points in the XZ plane, radius 1
      function galaxyCloud(o) {
        const rnd = rngOf(seedOf(o.seed || "g")), gs = gaussOf(rnd);
        const n = o.n || 20000, arms = o.arms || 2, twist = o.twist == null ? 2.6 : o.twist, bulge = o.bulge == null ? 0.16 : o.bulge;
        const cCore = col(o.core || "#FFE2A8"), cArm = col(o.arm || "#A9C2FF"), cHii = col(o.hii || "#FF8FB8"), cDust = col("#6A5A80");
        const pos = [], cols = [], c = new T.Color();
        const bar = o.bar || 0, irr = o.irregular || 0, k = o.bright || 0.55;
        for (let i = 0; i < n; i++) {
          const u = rnd();
          let x, y, z, b = k;
          if (u < (o.bulgeFrac || 0.22)) { // bulge / bar
            const r = Math.abs(gs()) * bulge * 0.55;
            const a = rnd() * TAU, e = Math.acos(rnd() * 2 - 1);
            x = Math.cos(a) * Math.sin(e) * r; z = Math.sin(a) * Math.sin(e) * r; y = Math.cos(e) * r * (o.bulgeFlat || 0.6);
            if (bar) { const t = gs() * bar * 0.45; x += t; z *= 0.5; }
            c.copy(cCore); b *= 1.25;
          } else if (irr) { // clumpy, no arms
            const cl = Math.floor(rnd() * 7), cr = rngOf(seedOf(o.seed + cl)), ca = cr() * TAU, cd = 0.15 + cr() * 0.6;
            x = Math.cos(ca) * cd + gs() * 0.16; z = Math.sin(ca) * cd * 0.7 + gs() * 0.12; y = gs() * 0.06;
            c.copy(cArm).lerp(cCore, rnd() * 0.5); if (rnd() < 0.06) c.copy(cHii);
          } else {
            const r = Math.min(1, 0.06 + Math.pow(rnd(), 0.75) * 0.95);
            const inArm = rnd() < (o.armFrac || 0.72);
            const arm = Math.floor(rnd() * arms);
            const spread = inArm ? gs() * (0.16 + r * 0.12) : rnd() * TAU;
            const th = arm * TAU / arms + Math.log(1 + r * 9) * twist + spread;
            x = Math.cos(th) * r; z = Math.sin(th) * r; y = gs() * (o.thick || 0.022) * (1.2 - r * 0.7);
            if (bar && r < bar) { const t = (rnd() - 0.5) * 2 * bar; x = t; z = gs() * 0.04; }
            c.copy(cCore).lerp(cArm, Math.min(1, r * 1.5));
            if (!inArm) { b *= 0.45; } else if (rnd() < 0.045) { c.copy(cHii); b *= 1.4; }
            if (o.dust && inArm && rnd() < 0.18) { c.copy(cDust); b *= 0.25; }
          }
          b *= 0.6 + rnd() * 0.6;
          pos.push(x, y, z); cols.push(c.r * b, c.g * b, c.b * b);
        }
        const p = pointsOf(pos, cols, o.size || 0.014, o.atten !== false, 1);
        p.renderOrder = 2; return p;
      }
      function clusterCloud(o) {
        const rnd = rngOf(seedOf(o.seed || "c")), gs = gaussOf(rnd), pos = [], cols = [], c = col(o.color || "#FFE9B8");
        for (let i = 0; i < o.n; i++) {
          const r = Math.pow(Math.abs(gs()), o.conc || 1.4) * (o.r || 0.35), a = rnd() * TAU, e = Math.acos(rnd() * 2 - 1);
          const b = (0.5 + rnd() * 0.5) * (o.bright || 0.6);
          pos.push(Math.cos(a) * Math.sin(e) * r, Math.cos(e) * r, Math.sin(a) * Math.sin(e) * r); cols.push(c.r * b, c.g * b, c.b * b);
        }
        return pointsOf(pos, cols, o.size || 0.03, true, 1);
      }
      function glowSprite(color, size, opacity = 0.8) {
        const sp = new T.Sprite(new T.SpriteMaterial({ map: dotTexture(), color: col(color), blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity }));
        sp.scale.setScalar(size); return sp;
      }
      // a star other than the Sun: the Sun's granulation, recoloured to the star's own colours
      function starBody(d) {
        const grp = new T.Group(), spin = new T.Group(); grp.add(spin);
        const giant = d.id === "betelgeuse";
        const mat = new T.ShaderMaterial({ uniforms: { map: { value: tex("sun") }, cHot: { value: col(d.p1) }, cCool: { value: col(d.p3 || d.p2) }, uGiant: { value: giant ? 1 : 0 } },
          vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
          fragmentShader: `uniform sampler2D map; uniform vec3 cHot; uniform vec3 cCool; uniform float uGiant; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
            void main(){ vec3 t = texture2D(map, vUv).rgb; float mu = clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0);
              float lum = dot(t, vec3(0.3, 0.55, 0.15)); float detail = clamp(0.5 + (lum - 0.55) * (uGiant > 0.5 ? 4.0 : 2.4), 0.0, 1.0);
              vec3 hot = mix(cHot, vec3(1.0), 0.15);
              vec3 base = mix(mix(cCool, hot, 0.55), hot, detail);
              float limb = 0.55 + 0.45 * pow(mu, 0.5);
              vec3 c = base * limb * mix(mix(cCool, vec3(1.0), 0.3), vec3(1.0), smoothstep(0.0, 0.5, mu));
              gl_FragColor = vec4(c * 0.95, 1.0);
              #include <colorspace_fragment>
            }` });
        spin.add(new T.Mesh(new T.SphereGeometry(1, 64, 32), mat));
        for (const [c0, sz, op] of [[d.p2 || d.p1, giant ? 4.4 : 4.6, 0.45], [d.p1, 2.5, 0.3]]) { const g = glowSprite(c0, sz, op * 1.6); g.material.blending = T.NormalBlending; g.material.depthTest = false; g.renderOrder = 4; grp.add(g); }
        return { grp, ext: 2.3, update: (t) => { spin.rotation.y = t * 0.04; } };
      }
      const PROC_GAL = {
        andromeda: { arms: 2, twist: 2.3, tilt: 1.32, n: 26000, core: "#FFE0A8", arm: "#B4C8FF", dust: true },
        m33: { arms: 2, twist: 2.0, tilt: 0.95, n: 18000, bulge: 0.08, bulgeFrac: 0.08, core: "#FFF0C8", arm: "#9DB8FF", hii: "#FF7FB0" },
        whirlpool: { arms: 2, twist: 2.9, tilt: 0.38, n: 24000, core: "#FFE6B0", arm: "#A8C0FF", hii: "#FF86B6", dust: true },
        sombrero: { arms: 1, twist: 0.6, tilt: 1.47, n: 22000, bulge: 0.55, bulgeFrac: 0.55, bulgeFlat: 0.75, armFrac: 0.1, core: "#FFE7C0", arm: "#E8D8C0", thick: 0.012, sombrero: true },
        lmc: { irregular: 1, bar: 0.5, tilt: 0.6, n: 14000, bulge: 0.2, bulgeFrac: 0.3, core: "#FFF0D0", arm: "#B8CCFF", hii: "#FF80A8" },
        antennae: { pair: true, tilt: 0.7, n: 12000, core: "#FFE2B8", arm: "#A8C4FF", hii: "#FF7CA8" }
      };
      const PROC_CLU = {
        omegacen: { n: 16000, r: 0.42, conc: 1.6, color: "#FFE6B0", size: 0.022, bright: 0.45 },
        pleiades: { n: 260, r: 0.55, conc: 1, color: "#CFE0FF", size: 0.03, bright: 0.5, blue: true }
      };
      function galaxyBody(d) {
        const grp = new T.Group(), spin = new T.Group(); grp.add(spin);
        const o = Object.assign({ seed: d.id }, PROC_GAL[d.id]);
        if (o.pair) {
          for (const [sx, sz, rot] of [[-0.42, 0.1, 0.4], [0.38, -0.12, -0.9]]) {
            const g = galaxyCloud(Object.assign({}, o, { n: o.n / 2, seed: d.id + sx, arms: 2, twist: 1.6 }));
            g.scale.setScalar(0.55); g.position.set(sx, 0, sz); g.rotation.set(rot, rot * 0.7, 0); spin.add(g);
          }
          const tails = clusterCloud({ seed: d.id + "t", n: 3000, r: 0.9, conc: 0.8, color: "#9DB2E8", size: 0.012, bright: 0.25 });
          tails.scale.set(1.2, 0.3, 0.5); spin.add(tails);
        } else {
          spin.add(galaxyCloud(o));
          if (o.sombrero) { // the dark dust lane in front of the bright bulge
            const lane = new T.Mesh(new T.RingGeometry(0.5, 0.98, 96), new T.MeshBasicMaterial({ color: 0x1a120c, transparent: true, opacity: 0.85, side: T.DoubleSide, depthWrite: false }));
            lane.rotation.x = -Math.PI / 2; lane.renderOrder = 3; spin.add(lane);
          }
        }
        spin.add(glowSprite(o.core || "#FFE2A8", (o.bulge || 0.16) * 3.2, 0.6));
        grp.rotation.x = Math.PI / 2 - (o.tilt || 0.6); grp.rotation.z = 0.35; // tilt: 0 face-on, pi/2 edge-on
        return { grp, ext: 1.12, update: (t) => { spin.rotation.y = t * 0.02; } };
      }
      function clusterBody(d) {
        const grp = new T.Group(), o = Object.assign({ seed: d.id }, PROC_CLU[d.id]);
        const cl = clusterCloud(o); grp.add(cl);
        if (o.blue) { // the seven sisters, and the blue reflection haze around them
          const rnd = rngOf(seedOf("sisters"));
          for (let i = 0; i < 9; i++) { const s = glowSprite("#DDE8FF", 0.16 + rnd() * 0.14, 0.95); s.position.set((rnd() - 0.5) * 1.1, (rnd() - 0.5) * 0.5, (rnd() - 0.5) * 0.9); grp.add(s); }
          for (let i = 0; i < 6; i++) { const s = glowSprite("#4E78D8", 0.7 + rnd() * 0.5, 0.16); s.position.set((rnd() - 0.5) * 0.8, (rnd() - 0.5) * 0.4, (rnd() - 0.5) * 0.6); grp.add(s); }
        } else grp.add(glowSprite(o.color, 0.6, 0.5));
        return { grp, ext: 1.12, update: (t) => { grp.rotation.y = t * 0.03; } };
      }
      const procKind = (d) => !d ? null : (d.render === "star" && d.id !== "sun") ? "star" : PROC_GAL[d.id] ? "galaxy" : PROC_CLU[d.id] ? "cluster" : null;
      api.procKind = procKind;
      function procBody(d) { const k = procKind(d); return k === "star" ? starBody(d) : k === "galaxy" ? galaxyBody(d) : clusterBody(d); }
      const pCache = {};
      api.drawProc = (ctx, x, y, r, body, now) => {
        const k = procKind(body); if (!k) return false;
        if (k === "star" && !tex("sun")) return false;
        if (!gR) { try { globeInit(); } catch (_) { api.drawProc = () => false; return false; } }
        let o = pCache[body.id];
        if (!o) { o = pCache[body.id] = procBody(body); gScene.add(o.grp); }
        for (const kk in gCache) gCache[kk].grp.visible = false;
        for (const kk in pCache) pCache[kk].grp.visible = kk === body.id;
        o.update(now / 1000);
        gCam.position.set(0, 0, o.ext / Math.tan(9 * Math.PI / 180)); gCam.lookAt(0, 0, 0);
        const dpr = Math.min(devicePixelRatio || 1, 2);
        const sz = Math.max(32, Math.min(GS, Math.ceil(2 * r * o.ext * dpr)));
        gR.setScissorTest(true); gR.setViewport(0, 0, sz, sz); gR.setScissor(0, 0, sz, sz);
        gR.clear(); gR.render(gScene, gCam);
        for (const kk in pCache) pCache[kk].grp.visible = false;
        const half = r * o.ext;
        ctx.drawImage(gR.domElement, 0, GS - sz, sz, sz, x - half, y - half, half * 2, half * 2);
        return true;
      };

      // the player's fleet ship painted into a 2D canvas (lobby fallback, arrival, travel, map)
      let fl2 = null, fl2Key = "";
      api.drawFleet = (ctx, x, y, ang, lenPx, tier, mods, flame, now, thrust = 0.35, skin) => {
        if (typeof ShipLab === "undefined" || !ShipLab || !tier) return false;
        if (!gR) { try { globeInit(); } catch (_) { api.drawFleet = () => false; return false; } }
        const sk = skin || curPaint(), key = tier + ":" + (mods || []).join(",") + ":" + (sk ? sk.key : "");
        if (!fl2 || fl2Key !== key) {
          if (fl2) { gScene.remove(fl2.g); fl2.g.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
          let model; try { model = ShipLab.build(tier, mods || [], gR, { envI: 1.1, lite: true }); ShipLab.paint(model, sk); } catch (_) { api.drawFleet = () => false; return false; }
          const g = new T.Group(), body = new T.Group(); g.add(body); body.add(model);
          const c = model.userData.center; model.position.set(-c.x, -c.y, -c.z);
          const glow = new T.Sprite(new T.SpriteMaterial({ map: glowTexture(), color: 0x9FE8FF, blending: T.AdditiveBlending, depthWrite: false, transparent: true }));
          glow.visible = false;
          g.scale.setScalar(1 / model.userData.len); g.up.set(0, 0, 1);
          gScene.add(g); fl2 = { g, body, model, glow }; fl2Key = key;
        }
        for (const k in gCache) gCache[k].grp.visible = false;
        for (const k in pCache) pCache[k].grp.visible = false;
        const s = fl2; s.g.visible = true;
        // nose along the screen direction, top facing the viewer, slightly banked
        s.g.lookAt(Math.cos(ang), -Math.sin(ang), -0.3);
        s.body.rotation.z = 0.35;
        ShipLab.animate(s.model, now / 1000, false, thrust);
        s.glow.material.color.set(flame || 0x9FE8FF); s.glow.material.opacity = 0.1 + thrust * 0.4;
        const ext = 0.62;
        gCam.position.set(0, 0, ext / Math.tan(9 * Math.PI / 180)); gCam.lookAt(0, 0, 0);
        const dpr = Math.min(devicePixelRatio || 1, 2);
        const sz = Math.max(32, Math.min(GS, Math.ceil(2 * lenPx * ext * dpr)));
        gR.setScissorTest(true); gR.setViewport(0, 0, sz, sz); gR.setScissor(0, 0, sz, sz);
        gR.clear(); gR.render(gScene, gCam);
        s.g.visible = false;
        const half = lenPx * ext;
        ctx.drawImage(gR.domElement, 0, GS - sz, sz, sz, x - half, y - half, half * 2, half * 2);
        return true;
      };

      // ---------- space map beyond the solar system: neighbour stars, the Milky Way, deep space ----------
      const DEEP = {};
      function bgStars(n, seed) {
        const rnd = rngOf(seedOf(seed)), pos = [], cols = [], c = new T.Color();
        const tints = ["#FFFFFF", "#CFDCFF", "#FFE9C8", "#FFD2A8", "#BFD0FF"];
        for (let i = 0; i < n; i++) {
          const a = rnd() * TAU, e = Math.acos(rnd() * 2 - 1), r = 400;
          c.set(tints[Math.floor(rnd() * tints.length)]); const b = 0.25 + Math.pow(rnd(), 3) * 0.9;
          pos.push(Math.cos(a) * Math.sin(e) * r, Math.cos(e) * r, Math.sin(a) * Math.sin(e) * r); cols.push(c.r * b, c.g * b, c.b * b);
        }
        const p = pointsOf(pos, cols, 2.4 * Math.min(devicePixelRatio || 1, 2), false, 1); p.renderOrder = -1; return p;
      }
      // world map coordinates [x, y, h] -> three.js (x, h, y), as in mapCamera
      const W3 = (p) => new T.Vector3(p[0], p[2] || 0, p[1]);
      // unit direction of a sky position, in the map's three.js frame (as worldPos' sky3)
      const eqDir = (ra, dec) => { const a = ra * Math.PI / 180, b = dec * Math.PI / 180; return new T.Vector3(Math.cos(a) * Math.cos(b), Math.sin(b), -Math.sin(a) * Math.cos(b)); };
      const deepR = (ly) => Math.min(1, Math.max(0, Math.log10(Math.max(1, ly / 5e4)) / Math.log10(5e10 / 5e4)));
      const MW_SIZE = 2.771; // the picture's width in map units (Sun-centre distance 0.53 = 26,000 ly)
      // the Milky Way disc: the picture, faded when seen edge-on, plus stars drawn from it, a glowing bulge/bar and a dust lane
      function mwDisc(s0) {
        const grp = new T.Group(); grp.scale.setScalar(s0);
        const up = new T.Vector3(0, 1, 0);
        const discMat = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { map: { value: null }, uOp: { value: 1 } },
          vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
          fragmentShader: `uniform sampler2D map; uniform float uOp; varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vec3 c = texture2D(map, vUv).rgb; float f = abs(dot(normalize(vN), normalize(vV)));
            gl_FragColor = vec4(c * mix(0.1, 1.0, smoothstep(0.06, 0.5, f)) * uOp, 1.0); }` });
        const plane = new T.Mesh(new T.PlaneGeometry(MW_SIZE, MW_SIZE), discMat); plane.rotation.x = -Math.PI / 2; plane.visible = false; plane.renderOrder = 1; grp.add(plane);
        // soft volumes: a lens-shaped glow for the stellar disc and the peanut bulge / bar, strongest edge-on
        const volMat = (color, k, edgeOnly) => new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uEdge: { value: 0 }, uC: { value: col(color) }, uK: { value: k } },
          vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
          fragmentShader: `uniform float uEdge; uniform vec3 uC; uniform float uK; varying vec3 vN; varying vec3 vV; void main(){ float f = max(0.0, dot(normalize(vN), normalize(vV)));
            gl_FragColor = vec4(uC * pow(f, 2.2) * uK * ${edgeOnly ? "uEdge" : "mix(0.35, 1.0, uEdge)"}, 1.0); }` });
        const lens = new T.Mesh(new T.SphereGeometry(1, 48, 24), volMat("#C8D2F0", 0.32, true)); lens.scale.set(1.05, 0.035, 1.05); lens.renderOrder = 2; grp.add(lens);
        const bulge = new T.Mesh(new T.SphereGeometry(1, 48, 24), volMat("#FFE0A8", 0.5, false)); bulge.scale.set(0.16, 0.085, 0.1); bulge.rotation.y = Math.PI / 4; bulge.renderOrder = 3; grp.add(bulge);
        // the dust lane that cuts an edge-on galaxy in two
        const dust = new T.Mesh(new T.SphereGeometry(1, 48, 24), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uEdge: { value: 0 } },
          vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
          fragmentShader: `uniform float uEdge; varying vec3 vN; varying vec3 vV; void main(){ float f = max(0.0, dot(normalize(vN), normalize(vV))); gl_FragColor = vec4(0.05, 0.03, 0.02, 0.75 * pow(uEdge, 2.0) * pow(f, 0.6)); }` }));
        dust.scale.set(0.95, 0.007, 0.95); dust.renderOrder = 5; grp.add(dust);
        const D = { grp, plane, lens, bulge, dust, stars: null };
        D.update = (cam) => {
          const t = tex("mw_disc");
          if (t && !plane.visible) { discMat.uniforms.map.value = t; plane.visible = true; }
          if (t && !D.stars && s0 > 0.5 && t.image && t.image.width) { D.stars = discStars(t.image); D.stars.renderOrder = 4; grp.add(D.stars); }
          // how edge-on the disc is seen from the camera
          const n = up.clone().applyQuaternion(grp.getWorldQuaternion(new T.Quaternion()));
          const v = cam.position.clone().sub(grp.getWorldPosition(new T.Vector3())).normalize();
          const e = 1 - Math.min(1, Math.abs(n.dot(v)) / 0.55);
          lens.material.uniforms.uEdge.value = e; bulge.material.uniforms.uEdge.value = e; dust.material.uniforms.uEdge.value = e;
        };
        return D;
      }
      // 45,000 stars placed where the picture is bright, in a thin disc (about 1,000 ly) and a thicker bulge
      function discStars(img) {
        const N = 256, cv = document.createElement("canvas"); cv.width = cv.height = N;
        const g = cv.getContext("2d"); g.drawImage(img, 0, 0, N, N);
        let px; try { px = g.getImageData(0, 0, N, N).data; } catch (_) { return new T.Group(); }
        const rnd = rngOf(seedOf("mwstars")), gs = gaussOf(rnd), pos = [], cols = [];
        let tries = 0;
        while (pos.length < 45000 * 3 && tries++ < 2e6) {
          const i = Math.floor(rnd() * N), j = Math.floor(rnd() * N), o = (j * N + i) * 4;
          const r0 = px[o] / 255, g0 = px[o + 1] / 255, b0 = px[o + 2] / 255, L = 0.3 * r0 + 0.55 * g0 + 0.15 * b0;
          if (rnd() > Math.pow(L, 1.6) * 1.4) continue;
          const x = ((i + rnd()) / N - 0.5) * MW_SIZE, z = ((j + rnd()) / N - 0.5) * MW_SIZE, R = Math.hypot(x, z);
          const hgt = R < 0.2 ? 0.012 + 0.05 * (1 - R / 0.2) : 0.012;
          pos.push(x, gs() * hgt, z);
          const br = 0.55 + rnd() * 0.6, m = Math.max(r0, g0, b0, 0.2);
          cols.push(r0 / m * br, g0 / m * br, b0 / m * br);
        }
        return pointsOf(pos, cols, 0.007, true, 0.9);
      }
      // galaxies as tiny ellipses (spirals and ellipticals at random angles)
      function galaxyPoints(pos, cols, sizes, shapes) {
        const g = new T.BufferGeometry();
        g.setAttribute("position", new T.BufferAttribute(new Float32Array(pos), 3));
        g.setAttribute("color", new T.BufferAttribute(new Float32Array(cols), 3));
        g.setAttribute("aSize", new T.BufferAttribute(new Float32Array(sizes), 1));
        g.setAttribute("aShape", new T.BufferAttribute(new Float32Array(shapes), 2));
        const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexColors: true, uniforms: { uScale: { value: 400 } },
          vertexShader: `attribute float aSize; attribute vec2 aShape; uniform float uScale; varying vec3 vC; varying vec2 vS; varying float vPx;
            void main(){ vC = color; vS = aShape; vec4 mv = modelViewMatrix * vec4(position,1.0); float px = aSize * uScale / -mv.z; vPx = px; gl_PointSize = clamp(px, 1.6, 64.0); if (px < 1.6) vC *= max(0.4, px / 1.6); gl_Position = projectionMatrix * mv; }`,
          fragmentShader: `varying vec3 vC; varying vec2 vS; varying float vPx; void main(){ vec2 p = gl_PointCoord * 2.0 - 1.0; float c = cos(vS.x), s = sin(vS.x);
            p = vec2(c * p.x - s * p.y, s * p.x + c * p.y); p.y /= max(0.18, vS.y); float d = dot(p, p); if (d > 1.0) discard;
            float a = vPx < 3.0 ? exp(-d * 2.0) : exp(-d * 4.0) + 0.7 * exp(-d * 30.0); gl_FragColor = vec4(vC * a, 1.0); }` });
        const pts = new T.Points(g, m); pts.renderOrder = 2; pts.frustumCulled = false; return pts;
      }
      // the large-scale universe: real clusters and superclusters at their true directions and distances, joined by filaments,
      // a void where Bootes' void is, and the field of ever more distant (redder) galaxies out to about 13 billion years ago
      const STRUCT = [ // name, en, RA, Dec, distance (ly), galaxies
        ["처녀자리 은하단", "Virgo Cluster", 187.7, 12.3, 54e6, 380], ["화로자리 은하단", "Fornax Cluster", 54.6, -35.5, 62e6, 160],
        ["바다뱀자리 은하단", "Hydra Cluster", 159.2, -27.5, 160e6, 380], ["센타우루스 은하단", "Centaurus Cluster", 192.2, -41.3, 170e6, 420],
        ["직각자자리 은하단 (거대 끌개)", "Norma Cluster (Great Attractor)", 243.6, -60.9, 220e6, 520], ["페르세우스 은하단", "Perseus Cluster", 49.9, 41.5, 240e6, 520],
        ["머리털자리 은하단", "Coma Cluster", 194.9, 28.0, 321e6, 420], ["헤르쿨레스 은하단", "Hercules Cluster", 241.3, 17.7, 500e6, 380],
        ["섀플리 초은하단", "Shapley Supercluster", 202.0, -31.5, 650e6, 650], ["슬론 장성", "Sloan Great Wall", 195.0, 2.0, 1.0e9, 600],
        ["총알 은하단", "Bullet Cluster", 104.6, -55.9, 3.9e9, 260]];
      const DEEP_LABELS = [];
      function buildCosmicWeb(S, scene) {
        const rnd = rngOf(seedOf("cosmos")), gs = gaussOf(rnd), pos = [], cols = [], sizes = [], shapes = [];
        const real = (ra, dec, ly) => eqDir(ra, dec).multiplyScalar(ly);
        const VOID_C = real(218, 46, 700e6), VOID_R = 165e6;
        const put = (v, kind) => { // v: real position in ly
          const D = v.length(); if (D < 3e6) return;
          if (v.distanceTo(VOID_C) < VOID_R) return;
          const r = deepR(D); if (r > 0.9) return;
          const d = v.clone().normalize().multiplyScalar(r);
          pos.push(d.x, d.y, d.z);
          // nearer galaxies white-blue, the far ones reddened by the expansion and fainter
          const far = Math.min(1, Math.max(0, (r - 0.55) / 0.35)), ell = kind === 1 ? rnd() < 0.6 : rnd() < 0.25;
          const c = ell ? [1.0, 0.86, 0.66] : [0.82, 0.88, 1.0];
          const br = (0.5 + rnd() * 0.6) * (1 - far * 0.5) * (kind === 1 ? 0.75 : 1);
          cols.push(c[0] * br * (1 + far * 0.25), c[1] * br * (1 - far * 0.35), c[2] * br * (1 - far * 0.6));
          sizes.push((0.0025 + rnd() * rnd() * 0.006) * (1 - far * 0.5));
          shapes.push(rnd() * Math.PI, ell ? 0.6 + rnd() * 0.4 : 0.2 + rnd() * 0.8);
        };
        const C = STRUCT.map(([ko, en, ra, dec, ly, n]) => ({ ko, en, v: real(ra, dec, ly), n, sig: Math.max(4e6, ly * 0.025) }));
        C.push({ v: new T.Vector3(0, 0, 0), n: 0, sig: 2e6 }); // the Local Group, joined to Virgo by the Local Sheet
        for (const c of C) for (let i = 0; i < c.n; i++) put(c.v.clone().add(new T.Vector3(gs(), gs(), gs()).multiplyScalar(c.sig * (rnd() < 0.7 ? 0.6 : 1.8))), 1);
        // filaments: each cluster to its two nearest neighbours
        for (const a of C) {
          const near = C.filter(b => b !== a).sort((p, q) => p.v.distanceTo(a.v) - q.v.distanceTo(a.v)).slice(0, 2);
          for (const b of near) {
            const L = a.v.distanceTo(b.v), m = Math.round(Math.min(380, 80 + L / 3e6));
            const bend = new T.Vector3(gs(), gs(), gs()).multiplyScalar(L * 0.12);
            for (let i = 0; i < m; i++) { const t = rnd(), q = a.v.clone().lerp(b.v, t).add(bend.clone().multiplyScalar(Math.sin(t * Math.PI))); put(q.add(new T.Vector3(gs(), gs(), gs()).multiplyScalar(Math.max(2.5e6, L * 0.025))), 0); }
          }
        }
        // the wider web: random nodes joined by filaments, filling distances out to about 30 billion ly (comoving)
        const nodes = [];
        for (let i = 0; i < 160; i++) { const D = Math.pow(10, 8.3 + rnd() * 2.2); nodes.push({ v: new T.Vector3(gs(), gs(), gs()).normalize().multiplyScalar(D) }); }
        for (let i = 0; i < 16000; i++) {
          const A = nodes[Math.floor(rnd() * nodes.length)];
          if (rnd() < 0.35) { put(A.v.clone().add(new T.Vector3(gs(), gs(), gs()).multiplyScalar(A.v.length() * 0.03)), 1); continue; }
          let B = null, best = 1e30; for (let k = 0; k < 6; k++) { const c = nodes[Math.floor(rnd() * nodes.length)]; const dd = c.v.distanceTo(A.v); if (c !== A && dd < best) { best = dd; B = c; } }
          const t = rnd(); put(A.v.clone().lerp(B.v, t).add(new T.Vector3(gs(), gs(), gs()).multiplyScalar(best * 0.03)), 0);
        }
        // an even sprinkling of the most distant galaxies (we see them as they were up to ~13 billion years ago)
        for (let i = 0; i < 6000; i++) put(new T.Vector3(gs(), gs(), gs()).normalize().multiplyScalar(Math.pow(10, 9.6 + Math.sqrt(rnd()) * 0.92)), rnd() < 0.5 ? 1 : 0);
        scene.add(galaxyPoints(pos, cols, sizes, shapes));
        S.web = scene.children[scene.children.length - 1];
        // quasar 3C 273, the first quasar found (2.4 billion ly)
        const q = glowSprite("#CFE0FF", 0.03, 0.95); q.position.copy(eqDir(187.28, 2.05).multiplyScalar(deepR(2.4e9))); scene.add(q);
        DEEP_LABELS.length = 0;
        const MAJOR = ["Virgo Cluster", "Coma Cluster", "Shapley Supercluster", "Sloan Great Wall", "Norma Cluster (Great Attractor)", "Bullet Cluster"];
        for (const c of C) if (c.ko) { const d = c.v.clone().normalize().multiplyScalar(deepR(c.v.length())); DEEP_LABELS.push({ ko: c.ko, en: c.en, pos: [d.x, d.z, d.y], minor: !MAJOR.includes(c.en) }); }
        const vd = VOID_C.clone().normalize().multiplyScalar(deepR(VOID_C.length())); DEEP_LABELS.push({ ko: "목동자리 거대 공동", en: "Boötes Void", pos: [vd.x, vd.z, vd.y], faint: 1 });
        const qd = q.position; DEEP_LABELS.push({ ko: "퀘이사 3C 273", en: "Quasar 3C 273", pos: [qd.x, qd.z, qd.y] });
      }
      api.deepLabels = () => DEEP_LABELS;
      function deepScene(key) {
        if (DEEP[key]) return DEEP[key];
        const scene = new T.Scene(), S = { scene, bg: bgStars(key === "deep" ? 1800 : 3200, key), marks: new T.Group(), sig: "" };
        scene.add(S.bg); scene.add(S.marks);
        if (key === "stars") {
          // the solar neighbourhood: real stars thin out with distance, drawn on the map's log-distance scale
          const rnd = rngOf(seedOf("nbr")), pos = [], cols = [], c = new T.Color();
          const tints = ["#FFD2A0", "#FFE6C0", "#FFF6E8", "#DCE6FF", "#FFB890", "#FF9E80"];
          for (let i = 0; i < 2600; i++) {
            const ly = 700 * Math.cbrt(rnd()), r = Math.log10(1 + ly) / Math.log10(701);
            const a = rnd() * TAU, b = Math.asin(rnd() * 2 - 1);
            c.set(tints[Math.floor(rnd() * tints.length)]); const br = 0.35 + Math.pow(rnd(), 4) * 0.8;
            pos.push(Math.cos(a) * Math.cos(b) * r, Math.sin(b) * r, -Math.sin(a) * Math.cos(b) * r); cols.push(c.r * br, c.g * br, c.b * br);
          }
          scene.add(pointsOf(pos, cols, 0.022, true, 1));
          const sun = new T.Group(); sun.add(glowSprite("#FFF2C0", 0.09, 1)); sun.add(glowSprite("#F6B53C", 0.22, 0.45)); scene.add(sun);
        } else if (key === "galaxy") {
          // the Milky Way as mapped from Spitzer/WISE (NASA/JPL-Caltech/R. Hurt): bar, two major arms, Orion spur;
          // the picture lies in the galactic plane with the centre at the origin and the Sun 26,000 ly towards +z
          S.disc = mwDisc(1); scene.add(S.disc.grp);
          const halo = clusterCloud({ seed: "halo", n: 160, r: 0.75, conc: 1.1, color: "#FFE4B0", size: 0.035, bright: 0.5 }); scene.add(halo);
          scene.add(glowSprite("#FFE2A8", 0.2, 0.3));
          const sun = new T.Group(); sun.position.set(0, 0, 0.53); sun.add(glowSprite("#FFF2C0", 0.05, 1)); scene.add(sun);
        } else if (key === "deep") {
          // our galaxy, tilted as it really sits in the sky (galactic north pole RA 192.86°, Dec +27.13°; centre towards RA 266.4°, Dec -28.94°)
          const s0 = 0.03; S.disc = mwDisc(s0);
          const n = eqDir(192.86, 27.13), gc = eqDir(266.40, -28.94), back = gc.clone().negate(), X = new T.Vector3().crossVectors(n, back).normalize();
          const B = new T.Matrix4().makeBasis(X, n, back);
          S.disc.grp.quaternion.setFromRotationMatrix(B);
          S.disc.grp.position.copy(new T.Vector3(0, 0, 0.53 * s0).applyMatrix4(B).negate()); // the Sun, not the galactic centre, sits at the origin
          scene.add(S.disc.grp);
          buildCosmicWeb(S, scene);
          // the cosmic microwave background as the edge of the observable universe (statistically real sky, see cmb_map)
          const shell = new T.Mesh(new T.SphereGeometry(1, 96, 48), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.BackSide,
            uniforms: { map: { value: null }, uHas: { value: 0 } },
            vertexShader: `varying vec3 vN; varying vec3 vV; varying vec2 vUv; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
            fragmentShader: `uniform sampler2D map; uniform float uHas; varying vec3 vN; varying vec3 vV; varying vec2 vUv; void main(){ float f = 1.0 - abs(dot(normalize(vN), normalize(vV)));
              vec3 m = uHas > 0.5 ? texture2D(map, vUv).rgb : vec3(1.0, 0.55, 0.32);
              gl_FragColor = vec4(m * (0.035 + 0.3 * pow(f, 4.0)), 1.0); }` }));
          shell.visible = false; scene.add(shell); S.cmb = shell;
        }
        return (DEEP[key] = S);
      }
      // marks: a soft glow under every destination already reached or detected in this view
      // real photographs (NASA) of the galaxies on the map; M87 is drawn from its light profile
      const GAL_PHOTO = { lmc: 0.075, andromeda: 0.13, m33: 0.075, whirlpool: 0.085, sombrero: 0.08, antennae: 0.085, m87: 0.1 };
      const photoReady = (id) => GAL_PHOTO[id] && tex("gal_" + id);
      api.deepPhotoR = (id) => (photoReady(id) && DEEP.deep && DEEP.deep.photos && DEEP.deep.photos[id]) ? GAL_PHOTO[id] * 0.32 : 0;
      // marks: a soft glow under every destination already reached or detected in this view, or its photograph
      function deepMarks(S, items) {
        const sig = items.map(i => i.id + (photoReady(i.id.replace("+", "")) ? "p" : "")).join(",");
        if (sig === S.sig) return; S.sig = sig;
        while (S.marks.children.length) { const m = S.marks.children.pop(); m.material.dispose(); }
        S.photos = {};
        for (const it of items) {
          const id = it.id.replace("+", ""), t = photoReady(id);
          if (t) {
            const sp = new T.Sprite(new T.SpriteMaterial({ map: t, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: it.visited ? 1 : 0.45 }));
            sp.scale.setScalar(GAL_PHOTO[id]); sp.position.copy(W3(it.pos)); sp.renderOrder = 6; S.marks.add(sp); S.photos[id] = 1;
          } else { const s = glowSprite(it.color, it.size, it.visited ? 0.7 : 0.3); s.position.copy(W3(it.pos)); S.marks.add(s); }
        }
      }
      // a flat observatory photograph for the fly-in film (null while it loads)
      api.photoTex = (id) => PHOTO[id] ? tex("ph_" + id) : null;
      // build the next, wider view ahead of time so that passing into it does not stutter
      const warmed = {};
      api.deepWarm = (key) => { if (warmed[key] || !M) return; warmed[key] = 1; const S = deepScene(key); if (key === "deep") Object.keys(GAL_PHOTO).forEach(id => tex("gal_" + id)); try { M.R.compile(S.scene, M.cam); } catch (e) { /* it will compile on first sight */ } };
      api.deepRender = (key, st, w, h, D0, opt = {}) => {
        const cam = api.mapCamera(st, w, h, D0);
        const S = deepScene(key);
        if (key === "deep") Object.keys(GAL_PHOTO).forEach(id => tex("gal_" + id));
        deepMarks(S, opt.items || []);
        if (S.disc) S.disc.update(M.cam);
        if (S.web) S.web.material.uniforms.uScale.value = h * M.R.getPixelRatio() * 0.5 / Math.tan(M.cam.fov * Math.PI / 360);
        if (S.cmb) {
          S.cmb.visible = !!opt.cmb;
          const t = S.cmb.visible && tex("cmb_map"); if (t && !S.cmb.material.uniforms.uHas.value) { S.cmb.material.uniforms.map.value = t; S.cmb.material.uniforms.uHas.value = 1; }
        }
        S.bg.position.copy(M.cam.position);
        M.R.render(S.scene, M.cam);
        return cam;
      };

      // ---------- main screen beyond the Solar System: real observatory photographs turned into 3D ----------
      // nebulae and clusters become a relief whose depth follows the cloud's brightness (stars scattered through the volume),
      // galaxies are de-projected onto their real disc tilt, ellipticals and globular clusters fill a sphere;
      // the camera drifts a little so the depth shows. Cygnus X-1 and the CMB are drawn, not photographed.
      const PHOTO = { orion: { t: "neb", k: 0.34 }, horsehead: { t: "neb", k: 0.3 }, pleiades: { t: "neb", k: 0.24 }, crab: { t: "neb", k: 0.32 },
        ring: { t: "neb", k: 0.26 }, pillars: { t: "neb", k: 0.38 }, carina: { t: "neb", k: 0.36 }, sgrA: { t: "neb", k: 0.2 }, antennae: { t: "neb", k: 0.3 },
        omegacen: { t: "glob" }, m87: { t: "sph" },
        lmc: { t: "disk", i: 35, pa: 8 }, andromeda: { t: "disk", i: 77, pa: -28 }, m33: { t: "disk", i: 55, pa: 75 }, whirlpool: { t: "disk", i: 22, pa: 10 }, sombrero: { t: "disk", i: 84, pa: -4 } };
      const PH = { id: null, S: null, cam: null };
      api.photoHas = (id) => !!PHOTO[id] || !!BHV[id] || FarScene.has(id) || id === "cmb";
      // black holes: traced light instead of a photograph (the discs are far too small on the sky for a sharp real picture)
      const BHV = { cygx1: { o: { disc: 1, outer: 11, jet: 0.6, tint: "#d5e4ff", star: { r: 0.26, color: "#a9c6ff" } }, r: 27, el: 0.13, roll: 0.2 }, sgrA: { o: { disc: 0.75, outer: 12, inner: 3, tint: "#ffcf9a", sky: 1.7 }, r: 28, el: 0.3, roll: -0.25 }, m87: { o: { disc: 1.1, outer: 15, inner: 2.8, jet: 1.2, tint: "#ffd9b0", sky: 0.55 }, r: 36, el: 0.24, roll: 0.3 } };
      function bhScene(id) { const scene = new T.Scene(), m = BlackHole.make(BHV[id].o); scene.add(m); return { scene, W: 2, H: 2, spin: [], bh: m, bg: m }; }
      function phDispose() {
        if (!PH.S) return; if (PH.S.free) PH.S.free();
        PH.S.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material !== PH.keep) o.material.dispose(); });
        PH.S = null; PH.id = null;
      }
      const phVert = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
      function photoScene(id) {
        const P = PHOTO[id], t = tex("ph_" + id);
        if (!t || !t.image || !t.image.width) return null;
        const img = t.image, A = img.height / img.width, W = 2, H = 2 * A;
        const scene = new T.Scene(), S = { scene, W, H, spin: [] };
        S.bg = bgStars(1400, "photo" + id); scene.add(S.bg);
        if (P.t === "glob") { // a globular cluster: the photograph's own star colours, placed in a 3D Plummer sphere
          const cv0 = document.createElement("canvas"); cv0.width = 256; cv0.height = Math.round(256 * A);
          const g0 = cv0.getContext("2d"); g0.drawImage(img, 0, 0, cv0.width, cv0.height);
          let d0; try { d0 = g0.getImageData(0, 0, cv0.width, cv0.height).data; } catch (_) { return null; }
          const rnd = rngOf(seedOf("glob" + id)), gp = [], gc = [], R0 = 0.24;
          while (gp.length < 28000 * 3) {
            const o = Math.floor(rnd() * d0.length / 4) * 4, r0 = d0[o] / 255, g1 = d0[o + 1] / 255, b0 = d0[o + 2] / 255, l = Math.max(r0, g1, b0);
            if (l < 0.25) continue;
            const r = R0 / Math.sqrt(Math.pow(Math.max(1e-4, rnd()), -2 / 3) - 1); if (r > 1.1) continue;
            const u = rnd() * 2 - 1, ph = rnd() * TAU, q = Math.sqrt(1 - u * u);
            gp.push(r * q * Math.cos(ph), r * u, r * q * Math.sin(ph)); const br = (0.3 + rnd() * 0.45) * Math.min(1, 0.2 + r * 2.5); gc.push(r0 / l * br, g1 / l * br, b0 / l * br);
          }
          const gpts = pointsOf(gp, gc, 0.013, true, 0.8); scene.add(gpts); S.spin.push([gpts, 0.25]);
          scene.add(glowSprite("#FFE9C8", 0.9, 0.18)); S.W = 2.1; S.H = 2.1;
          return S;
        }
        // brightness grid (blurred) drives the depth
        const N = 112, Nr = Math.max(8, Math.round(N * A));
        const cv = document.createElement("canvas"); cv.width = N; cv.height = Nr;
        const g = cv.getContext("2d"); g.drawImage(img, 0, 0, N, Nr);
        let px; try { px = g.getImageData(0, 0, N, Nr).data; } catch (_) { return null; }
        let L = new Float32Array(N * Nr);
        for (let i = 0; i < N * Nr; i++) L[i] = (0.3 * px[i * 4] + 0.55 * px[i * 4 + 1] + 0.15 * px[i * 4 + 2]) / 255;
        const raw = L.slice();
        for (let pass = 0; pass < 4; pass++) { const B = new Float32Array(N * Nr); for (let y = 0; y < Nr; y++) for (let x = 0; x < N; x++) { let s2 = 0, c = 0; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= N || yy >= Nr) continue; s2 += L[yy * N + xx]; c++; } B[y * N + x] = s2 / c; } L = B; }
        let mean = 0, mx = 0; for (const v of L) { mean += v; mx = Math.max(mx, v); } mean /= L.length;
        const sinI = P.i ? Math.tan(Math.min(80, P.i) * Math.PI / 180) : 0, pa = (P.pa || 0) * Math.PI / 180, ms = Math.sin(pa), mc = Math.cos(pa);
        const depthAt = (x, y, b) => { // x,y plane coords (y up), b = blurred brightness
          if (P.t === "neb") { const k = P.k * 1.4; return Math.max(-k, Math.min(k, (b - mean) / Math.max(0.05, mx - mean) * k)); }
          if (P.t === "sph") { const R = Math.min(W, H) * 0.48, r = Math.hypot(x, y) / R; return r < 1 ? Math.sqrt(1 - r * r) * R * 0.35 : 0; }
          return Math.max(-0.75, Math.min(0.75, (x * ms + y * mc) * sinI)); // disc: depth grows along the minor axis
        };
        const geo = new T.PlaneGeometry(W, H, N - 1, Nr - 1), pos = geo.attributes.position;
        for (let iy = 0; iy < Nr; iy++) for (let ix = 0; ix < N; ix++) { const k = iy * N + ix; pos.setZ(k, depthAt(pos.getX(k), pos.getY(k), L[k])); }
        geo.computeVertexNormals();
        const mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { map: { value: t }, uM: { value: P.t === "neb" ? 0.2 : 0.14 }, uRound: { value: P.t === "sph" ? 1 : 0 }, uA: { value: A } },
          vertexShader: phVert, fragmentShader: `uniform sampler2D map; uniform float uM; uniform float uRound; uniform float uA; varying vec2 vUv; void main(){ vec2 e = min(vUv, 1.0 - vUv); float f = smoothstep(0.0, uM, e.x) * smoothstep(0.0, uM * 1.0, e.y);
            if (uRound > 0.5) { vec2 q = (vUv - 0.5) * vec2(1.0, uA); f = smoothstep(0.5, 0.3, length(q)); } gl_FragColor = vec4(texture2D(map, vUv).rgb * f, 1.0); }` });
        const mesh = new T.Mesh(geo, mat); scene.add(mesh); S.mesh = mesh;
        // sparkle: points drawn from the photograph, bright stars spread through the depth
        const M2 = 256, M2r = Math.max(8, Math.round(M2 * A)); cv.width = M2; cv.height = M2r; g.drawImage(img, 0, 0, M2, M2r);
        const p2 = g.getImageData(0, 0, M2, M2r).data, rnd = rngOf(seedOf("ph" + id)), gs = gaussOf(rnd), ppos = [], pcol = [];
        let tries = 0;
        while (ppos.length < 14000 * 3 && tries++ < 1.5e6) {
          const ix = Math.floor(rnd() * M2), iy = Math.floor(rnd() * M2r), o = (iy * M2 + ix) * 4;
          const r0 = p2[o] / 255, g0 = p2[o + 1] / 255, b0 = p2[o + 2] / 255, l = 0.3 * r0 + 0.55 * g0 + 0.15 * b0;
          if (l < 0.1 || rnd() > Math.pow(l, 2.2) * 2.2) continue;
          const ex = Math.min(ix, M2 - 1 - ix) / M2, ey = Math.min(iy, M2r - 1 - iy) / M2r; if (Math.min(ex, ey / Math.max(0.3, A)) < 0.1 * rnd() + 0.04) continue;
          const x = ((ix + rnd()) / M2 - 0.5) * W, y = (0.5 - (iy + rnd()) / M2r) * H;
          const gx = Math.min(N - 1, Math.floor(ix / M2 * N)), gy = Math.min(Nr - 1, Math.floor(iy / M2r * Nr)), b = L[gy * N + gx];
          const star = l - raw[gy * N + gx] > 0.28 && P.t !== "sph";
          let z = depthAt(x, y, b);
          if (star) z = (rnd() - 0.5) * (P.t === "neb" ? 1.2 : 0.5);
          else if (P.t === "sph") z *= (rnd() * 2 - 1) * 1.6;
          else z += gs() * (P.t === "disk" ? 0.012 : 0.035);
          ppos.push(x, y, z);
          const m = Math.max(r0, g0, b0, 0.15), br = star ? 1.1 : 0.55;
          pcol.push(r0 / m * br, g0 / m * br, b0 / m * br);
        }
        const pts = pointsOf(ppos, pcol, 0.012, true, 0.5); scene.add(pts);
        return S;
      }
      // Cygnus X-1: a blue supergiant feeding a black hole's accretion disc (an illustration, not a photograph)
      // the cosmic microwave background as the whole sky around us (statistically real map)
      function cmbScene() {
        const t = tex("cmb_map"); if (!t) return null;
        const scene = new T.Scene(), S = { scene, W: 2, H: 2, spin: [] };
        S.bg = bgStars(1000, "photocmb"); scene.add(S.bg);
        const sph = new T.Mesh(new T.SphereGeometry(0.92, 96, 64), new T.MeshBasicMaterial({ map: t }));
        sph.rotation.x = 0.35; scene.add(sph); S.spin.push([sph, 0.08]);
        const halo = new T.Mesh(new T.SphereGeometry(0.98, 64, 32), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.BackSide,
          vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
          fragmentShader: `varying vec3 vN; varying vec3 vV; void main(){ float f = 1.0 - abs(dot(normalize(vN), normalize(vV))); gl_FragColor = vec4(vec3(1.0, 0.6, 0.35) * pow(f, 3.0) * 0.6, 1.0); }` }));
        scene.add(halo);
        return S;
      }
      // render the current destination's scene into the map canvas; false while its photograph is still loading
      api.photoRender = (id, w, h, now, offY, availH) => {
        if (!M) return false;
        if (PH.id !== id) {
          if (PHOTO[id] && !BHV[id]) tex("ph_" + id);
          const S = BHV[id] ? bhScene(id) : FarScene.has(id) ? FarScene.scene(T, id, bgStars(1400, "photo" + id)) : PHOTO[id] ? photoScene(id) : id === "cmb" ? cmbScene() : null;
          if (!S) return false;
          phDispose(); PH.S = S; PH.id = id;
        }
        const S = PH.S;
        if (!PH.cam) PH.cam = new T.PerspectiveCamera(38, 1, 0.01, 1000);
        const cam = PH.cam, tanH = Math.tan(19 * Math.PI / 180);
        const pr = PHOTO[id] && !BHV[id] && mapQ === 1 ? Math.min(devicePixelRatio || 1, 3) : baseRatio();   // a photograph costs little to draw: the phone's full sharpness
        if (PH.w !== w || PH.h !== h || M.w !== -1 || PH.pr !== pr) { PH.pr = pr; M.R.setPixelRatio(pr); M.R.setSize(w, h, false); PH.w = w; PH.h = h; M.w = -1; }
        cam.aspect = w / h;
        if (S.bh) {
          const v = BHV[id], t = now / 1000, az = 0.35 * Math.sin(t * 0.06), el = v.el + 0.05 * Math.sin(t * 0.045), fov = 2 * Math.atan(Math.tan(24 * Math.PI / 180) * Math.max(1, h / w * 0.62)) * 180 / Math.PI;
          S.bh.userData.look([Math.sin(az) * Math.cos(el) * v.r, Math.sin(el) * v.r, Math.cos(az) * Math.cos(el) * v.r], [0, 0, 0], fov, w / h, t, v.roll, 2 * offY / h);
          if (v.o.star) S.bh.userData.u.uStarP.value.set(-0.5, 0.32, -1).normalize();
          BlackHole.draw(M.R, S.scene, cam, 700, 34); return true;
        }
        const upp = Math.max(S.W / (w * 0.9), S.H / (availH * 0.86)), dist = upp * h / (2 * tanH);
        const P = PHOTO[id] || {}, amp = P.t === "disk" ? 0.28 : P.t === "sph" ? 0.6 : 0.42;
        const yaw = amp * Math.sin(now * 0.00011), pitch = 0.14 * Math.sin(now * 0.00007 + 1);
        cam.position.set(dist * Math.sin(yaw) * Math.cos(pitch), dist * Math.sin(pitch), dist * Math.cos(yaw) * Math.cos(pitch));
        cam.near = dist * 0.02; cam.far = 1000; cam.up.set(0, 1, 0); cam.lookAt(0, 0, 0);
        if (offY) cam.setViewOffset(w, h, 0, offY, w, h); else if (cam.view && cam.view.enabled) cam.clearViewOffset();
        cam.updateProjectionMatrix();
        for (const [o, sp] of S.spin) { if (o.geometry && o.geometry.type === "RingGeometry") o.rotation.z = now * 0.0001 * sp; else o.rotation.y = now * 0.0001 * sp; }
        if (S.upd) S.upd(now / 1000);
        S.bg.position.copy(cam.position); if (S.live) { cam.updateMatrixWorld(); S.live(M.R, cam, now); }
        M.R.render(S.scene, cam);
        return true;
      };
      return api;
    })();
