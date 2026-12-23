    // =====================================================
    // 9c. DETAILED SPACECRAFT — NASA's own 3D models with their original surface pictures, one file each (data/craft/<key>.js),
    //     fetched only when somebody looks at that craft. Until then (or offline) the light built-in model stands in.
    // =====================================================
    const CraftFile = (() => {
      const KEYS = ["voyager", "pioneer", "juno", "cassini", "jwst", "dawn", "rosetta", "parker", "newhorizons", "clipper", "osirisrex", "hubble", "spitzer", "iss", "chandra", "kepler", "tess", "galileo", "near"];
      const NO_FOIL = { juno: 1, clipper: 1, iss: 1, hubble: 1, jwst: 1 };   // brown there is solar cells (or gold mirrors), not blanket
      const raw = {}, ready = {}, wait = {}, order = [];
      const dec = (s, C) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new C(u.buffer); };
      window.__craftHD = (k, d) => { raw[k] = d; };
      // golden blanket: wherever the paint is yellow, crinkle the surface and make it a warm, shiny amber
      function finish(M, foil) {
        M.onBeforeCompile = (s) => {
          s.uniforms.uFoil = { value: foil ? 1 : 0 };
          s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vOb;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvOb = position;");
          s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
            varying vec3 vOb; uniform float uFoil; float gFoil = 0.0;
            vec3 fH(vec3 p){ p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
            vec3 fCr(vec3 p){ vec3 i = floor(p), f = fract(p); float b = 9.0; vec3 r = vec3(0.0); for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) { vec3 g = vec3(float(x), float(y), float(z)), h = fH(i + g), d = g + h - f; float q = dot(d, d); if (q < b) { b = q; r = h - 0.5; } } return r; }`)
            .replace("#include <map_fragment>", `#include <map_fragment>
            #ifdef USE_COLOR
              vec3 pc = diffuseColor.rgb * vColor.rgb;
            #else
              vec3 pc = diffuseColor.rgb;
            #endif
            gFoil = uFoil * smoothstep(2.2, 3.4, pc.r / max(pc.b, 0.004)) * smoothstep(0.03, 0.12, pc.r);
            float fl = dot(pc, vec3(0.4, 0.5, 0.1)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 0.60, 0.17) * (0.35 + fl * 0.9), gFoil * 0.85);`)
            .replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, 0.62, gFoil); roughnessFactor = mix(roughnessFactor, 0.3, gFoil);")
            .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\nif (gFoil > 0.01) { float fw = clamp(1.6 - length(fwidth(vOb)) * 60.0, 0.0, 1.0); vec3 cr = fCr(vOb * 21.0) * 0.75 + fCr(vOb * 52.0 + 7.0) * 0.4; normal = normalize(normal + (viewMatrix * vec4(cr, 0.0)).xyz * 0.8 * gFoil * fw); }");
        };
        M.customProgramCacheKey = () => "craft-foil";
      }
      function prepare(k) {
        const T = window.THREE, d = raw[k];
        const tex = d.tex.map(u => { const i = new Image(), t = new T.Texture(i); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; t.userData.keep = 1; i.src = u; return { i, t }; });
        const mats = d.mats, parts = d.parts.map(p => {
          const G = new T.BufferGeometry(), v = dec(p.v, Int16Array), f = new Float32Array(v.length); for (let i = 0; i < v.length; i++) f[i] = v[i] / 32767;
          G.setAttribute("position", new T.BufferAttribute(f, 3)); G.setAttribute("normal", new T.BufferAttribute(dec(p.n, Int8Array), 3, true));
          if (p.u) { const u = dec(p.u, Uint16Array), w = new Float32Array(u.length); for (let i = 0; i < u.length; i += 2) { w[i] = p.ub[0] + u[i] / 65535 * p.ub[2]; w[i + 1] = p.ub[1] + u[i + 1] / 65535 * p.ub[3]; } G.setAttribute("uv", new T.BufferAttribute(w, 2)); }
          if (p.c) G.setAttribute("color", new T.BufferAttribute(dec(p.c, Uint8Array), 3, true));
          G.setIndex(new T.BufferAttribute(p.w === 2 ? dec(p.i, Uint16Array) : dec(p.i, Uint32Array), 1)); return { G, m: p.m };
        });
        delete raw[k];
        return Promise.all(tex.map(x => x.i.decode ? x.i.decode().catch(() => {}) : new Promise(r => { x.i.onload = x.i.onerror = r; }))).then(() => { tex.forEach(x => { x.t.needsUpdate = true; }); ready[k] = { mats, parts, tex: tex.map(x => x.t) }; });
      }
      const has = (k) => !!ready[k];
      // resolves true once the detailed model can be built
      function load(k) {
        if (!KEYS.includes(k)) return Promise.resolve(false);
        if (ready[k]) return Promise.resolve(true);
        return wait[k] || (wait[k] = new Promise(res => {
          const s = document.createElement("script"); s.src = `data/craft/${k}.js`; s.async = true;
          s.onload = () => { s.remove(); if (!raw[k]) { res(false); return; } try { prepare(k).then(() => { trim(k); res(true); }); } catch (e) { res(false); } };
          s.onerror = () => { s.remove(); delete wait[k]; res(false); }; document.head.appendChild(s);
        }));
      }
      // keep the six used last; a phone should not hold all of them at once
      function trim(k) { const i = order.indexOf(k); if (i >= 0) order.splice(i, 1); order.push(k); while (order.length > 6) { const o = order.shift(), r = ready[o]; delete ready[o]; delete wait[o]; if (r) r.tex.forEach(t => t.dispose()); } }
      function build(k) {
        const T = window.THREE, r = ready[k]; if (!r) return null; trim(k);
        const g = new T.Group();
        for (const p of r.parts) {
          const m = r.mats[p.m], vc = !!p.G.attributes.color;
          const M = new T.MeshStandardMaterial({ color: new T.Color(m[0][0] / 255, m[0][1] / 255, m[0][2] / 255).convertSRGBToLinear(), metalness: Math.min(0.45, m[1]), roughness: Math.max(0.38, m[2]), side: T.DoubleSide, vertexColors: vc });
          if (m[3] >= 0) { M.map = r.tex[m[3]]; M.alphaTest = 0.35; } if (m[4]) { M.transparent = true; M.opacity = m[5]; }
          finish(M, !NO_FOIL[k]); g.add(new T.Mesh(p.G.clone(), M));
        }
        g.userData.hd = 1; return g;
      }
      // how to stand each craft for a portrait: zoom past long thin booms; Dawn's and TESS's solar cells are on the lower side of the model
      const VIEW = { voyager: { zoom: 1.7 }, pioneer: { zoom: 1.35 }, cassini: { zoom: 1.5 }, galileo: { zoom: 1.35 }, dawn: { zoom: 1.45, flip: 1 }, tess: { flip: 1 }, juno: { zoom: 1.15 }, rosetta: { zoom: 1.3 }, chandra: { zoom: 1.15 }, spitzer: { zoom: 0.9 }, hubble: { zoom: 0.95 }, kepler: { zoom: 0.92 }, clipper: { zoom: 1.2 } };
      const view = (k) => VIEW[k] || {};
      // soft studio reflections, one per renderer: metal and foil need something to mirror or they go black
      const envs = new WeakMap();
      function env(R) {
        if (envs.has(R)) return envs.get(R);
        const T = window.THREE, pm = new T.PMREMGenerator(R), es = new T.Scene(); es.background = new T.Color(0x0b0e16);
        const add = (r, col, x, y, z) => { const m = new T.Mesh(new T.SphereGeometry(r, 16, 12), new T.MeshBasicMaterial({ color: col })); m.position.set(x, y, z); es.add(m); };
        add(9, 0xfff2de, -26, 22, 24); add(40, 0x2c3a58, 0, -62, 0); add(14, 0x55647e, 34, 18, -20); add(5, 0xffffff, 10, 34, 8);
        const rt = pm.fromScene(es, 0.03); pm.dispose(); es.traverse(m => { if (m.geometry) m.geometry.dispose(); if (m.material) m.material.dispose(); });
        envs.set(R, rt.texture); return rt.texture;
      }
      return { KEYS, has, load, build, view, env };
    })();
