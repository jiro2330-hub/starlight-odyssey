
    // =====================================================
    // 7. DRAWING — background, celestial bodies, ship
    // =====================================================
    const TAU = Math.PI * 2;
    const bgCanvas = document.getElementById("space-bg");
    const bgCtx = bgCanvas.getContext("2d");
    let bgStars = [], motes = [], warpSpeed = 1;
    let viewBody = DEST_MAP.earth; // body whose mood colours the sky

    function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

    function initSpaceBg() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      bgCanvas.width = innerWidth * dpr; bgCanvas.height = (bgCanvas.clientHeight || innerHeight) * dpr;
      bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!bgStars.length) {
        for (let i = 0; i < 140; i++) bgStars.push({ x: Math.random() * innerWidth, y: Math.random() * (bgCanvas.clientHeight || innerHeight), z: 0.3 + Math.random() * 1.7, r: 0.4 + Math.random() * 1.2, tw: Math.random() * TAU, warm: Math.random() < 0.18 });
        for (let i = 0; i < 34; i++) motes.push({ x: Math.random() * innerWidth, y: Math.random() * (bgCanvas.clientHeight || innerHeight), vx: (Math.random() - 0.5) * 0.6, vy: (Math.random() - 0.5) * 0.6, s: 1 + Math.random() * 2.2, p: Math.random() * TAU });
      }
    }

    function renderSpaceBg(now) {
      const w = innerWidth, h = (bgCanvas.clientHeight || innerHeight);
      bgCtx.clearRect(0, 0, w, h);
      warpSpeed += (1 - warpSpeed) * 0.05;
      for (const s of bgStars) {
        s.y += (0.05 + s.z * 0.09) * warpSpeed;
        if (s.y > h + 10) { s.y = -10; s.x = Math.random() * w; }
        const a = 0.3 + 0.6 * (0.5 + 0.5 * Math.sin(now * 0.0016 + s.tw));
        bgCtx.fillStyle = s.warm ? `rgba(240,211,148,${a.toFixed(2)})` : `rgba(226,234,255,${a.toFixed(2)})`;
        if (warpSpeed > 2.2) bgCtx.fillRect(s.x, s.y - warpSpeed * 2.6, s.r, warpSpeed * 4);
        else { bgCtx.beginPath(); bgCtx.arc(s.x, s.y, s.r, 0, TAU); bgCtx.fill(); }
      }
      const amb = viewBody.ambient;
      for (const m of motes) {
        if (amb === "frost") { m.y += 0.35; m.x += Math.sin(now * 0.0012 + m.p) * 0.3; }
        else if (amb === "embers") { m.y -= 0.45; m.x += Math.sin(now * 0.002 + m.p) * 0.4; }
        else if (amb === "wind" || amb === "dust") { m.x += 0.8; m.y += Math.sin(now * 0.001 + m.p) * 0.2; }
        else if (amb === "meteor") { m.x -= 2; m.y += 1.2; }
        else { m.x += m.vx * 0.25; m.y += m.vy * 0.25; }
        if (m.x > w + 20) m.x = -16; if (m.x < -20) m.x = w + 16; if (m.y > h + 20) m.y = -16; if (m.y < -20) m.y = h + 16;
        if (amb === "meteor") {
          bgCtx.strokeStyle = viewBody.a1 + "55"; bgCtx.lineWidth = 1.2;
          bgCtx.beginPath(); bgCtx.moveTo(m.x, m.y); bgCtx.lineTo(m.x + 16, m.y - 10); bgCtx.stroke();
        } else {
          bgCtx.fillStyle = (amb === "frost" ? "#E3F5FF" : viewBody.a1) + "40";
          bgCtx.beginPath(); bgCtx.arc(m.x, m.y, m.s, 0, TAU); bgCtx.fill();
        }
      }
    }

    function applySkyMood(body) {
      viewBody = body;
      document.getElementById("sky-wash").style.setProperty("--wash", body.a1 + "40");
    }

    // ---------- Celestial body renderer ----------
    function sphereGrad(ctx, pr, body) {
      const g = ctx.createRadialGradient(-pr * 0.35, -pr * 0.4, pr * 0.08, 0, 0, pr);
      g.addColorStop(0, body.p1); g.addColorStop(0.6, body.p2); g.addColorStop(1, body.p3);
      return g;
    }
    function terminator(ctx, pr, strength = 0.55) {
      const g = ctx.createRadialGradient(-pr * 0.45, -pr * 0.45, pr * 0.4, -pr * 0.1, -pr * 0.1, pr * 1.45);
      g.addColorStop(0, "rgba(6,10,28,0)"); g.addColorStop(0.62, `rgba(6,10,28,${strength * 0.35})`); g.addColorStop(1, `rgba(6,10,28,${strength})`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, pr * 1.01, 0, TAU); ctx.fill();
    }
    function craters(ctx, pr, seed, n, color = "rgba(10,14,30,0.22)", maxR = 0.17) {
      const rng = mulberry32(seed);
      for (let i = 0; i < n; i++) {
        const a = rng() * TAU, d = Math.sqrt(rng()) * pr * 0.82, cr = pr * (0.04 + rng() * maxR);
        const x = Math.cos(a) * d, y = Math.sin(a) * d;
        ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, cr, 0, TAU); ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.12)"; ctx.lineWidth = Math.max(0.6, cr * 0.12);
        ctx.beginPath(); ctx.arc(x - cr * 0.12, y - cr * 0.12, cr, Math.PI * 0.9, Math.PI * 1.7); ctx.stroke();
      }
    }
    function glow(ctx, r, c1, c2) {
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
      g.addColorStop(0, c1); g.addColorStop(0.45, c2); g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
    }
    function spiralArms(ctx, pr, body, now, flat, arms = 2, rot = 0.0004) {
      ctx.save(); ctx.scale(1, flat);
      for (let arm = 0; arm < arms; arm++) {
        for (let pass = 0; pass < 2; pass++) {
          ctx.strokeStyle = (arm % 2 === 0 ? body.p1 : body.p2) + (pass ? "aa" : "33");
          ctx.lineWidth = pass ? pr * 0.05 : pr * 0.2; ctx.lineCap = "round";
          ctx.beginPath();
          for (let t = 0; t <= 60; t++) {
            const f = t / 60, a = f * Math.PI * 2.4 + arm * TAU / arms + now * rot, rr = f * pr * 1.5;
            const x = Math.cos(a) * rr, y = Math.sin(a) * rr;
            t ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
          }
          ctx.stroke();
        }
      }
      const rng = mulberry32(hashStr(body.id));
      for (let i = 0; i < 70; i++) {
        const f = rng(), a = f * Math.PI * 2.4 + Math.floor(rng() * arms) * TAU / arms + now * rot + (rng() - 0.5) * 0.5;
        const rr = f * pr * 1.5;
        ctx.fillStyle = rng() < 0.3 ? body.p3 + "cc" : "rgba(255,255,255,0.75)";
        ctx.beginPath(); ctx.arc(Math.cos(a) * rr, Math.sin(a) * rr, 0.6 + rng() * 1.3, 0, TAU); ctx.fill();
      }
      ctx.restore();
      glow(ctx, pr * 0.7, "#FFFFFF", body.p1 + "aa");
    }

    const PHOTO_CUT = new Set(["orion", "horsehead", "pleiades", "crab", "ring", "pillars", "carina", "omegacen", "lmc", "andromeda", "m33", "whirlpool", "antennae", "sombrero"]);
    const photoCut = (n) => { const t = Space3D.tex && Space3D.tex(n), im = t && t.image; return im && im.naturalWidth ? im : null; };
    const cutWait = (id) => PHOTO_CUT.has(id) ? !photoCut("pc_" + id) : FarScene.has(id) && id !== "unknown" && !photoCut("fs_" + id);   // its picture is still on the way
    function drawCelestial(ctx, cx, cy, pr, body, now = 0) {
      if (FarScene.has(body.id)) { ctx.save(); ctx.translate(cx, cy); const ok = FarScene.paint(ctx, body.id, pr); ctx.restore(); if (ok) return; }
      // a nebula, a cluster or a galaxy: small on the map the sharpened cut-out, large on a card the untouched photograph
      if (PHOTO_CUT.has(body.id)) { const im = photoCut((pr * ctx.getTransform().a > 110 ? "pc_" : "mk_") + body.id); if (im) { ctx.imageSmoothingQuality = "high"; ctx.drawImage(im, cx - pr * 1.2, cy - pr * 1.2, pr * 2.4, pr * 2.4); return; } }
      if (Space3D.drawGlobe(ctx, cx, cy, pr, body, now)) return;
      if (Space3D.drawProc(ctx, cx, cy, pr, body, now)) return;
      ctx.save(); ctx.translate(cx, cy);
      const seed = hashStr(body.id);
      const R = body.render;

      // soft halo
      glow(ctx, pr * 1.9, body.a1 + "30", body.a2 + "12");

      if (R === "star") {
        const pulse = 0.94 + Math.sin(now * 0.0018) * 0.06;
        ctx.save(); ctx.globalAlpha = pulse;
        glow(ctx, pr * 1.8, body.p1 + "ff", body.p2 + "77");
        ctx.rotate(now * 0.00006);
        for (let i = 0; i < 16; i++) {
          ctx.rotate(TAU / 16);
          ctx.fillStyle = body.p1 + "55";
          ctx.beginPath(); ctx.ellipse(0, -pr * 1.05, pr * 0.04, pr * (i % 2 ? 0.3 : 0.5), 0, 0, TAU); ctx.fill();
        }
        ctx.restore();
        const core = ctx.createRadialGradient(-pr * 0.25, -pr * 0.28, pr * 0.04, 0, 0, pr * 0.8);
        core.addColorStop(0, "#FFFFFF"); core.addColorStop(0.45, body.p1); core.addColorStop(1, body.p2);
        ctx.fillStyle = core; ctx.beginPath(); ctx.arc(0, 0, pr * 0.78, 0, TAU); ctx.fill();
        ctx.save(); ctx.beginPath(); ctx.arc(0, 0, pr * 0.78, 0, TAU); ctx.clip();
        const rng = mulberry32(seed);
        for (let i = 0; i < 14; i++) { ctx.fillStyle = body.p3 + "22"; ctx.beginPath(); ctx.arc((rng() - 0.5) * pr * 1.4, (rng() - 0.5) * pr * 1.4, pr * (0.08 + rng() * 0.16), 0, TAU); ctx.fill(); }
        ctx.restore();
        ctx.restore(); return;
      }

      if (R === "constellation") {
        const segs = body.lines || [];
        const done = !!(save.completed && save.completed[body.id]);
        const ra0 = body.ra || 0, de0 = body.dec || 0, cd = Math.cos(de0 * Math.PI / 180);
        let ext = 1;
        const pts = segs.map(seg => seg.map(([lon, lat]) => {
          const dRa = ((lon - ra0 + 540) % 360) - 180, dDe = lat - de0;
          const x = -dRa * cd, y = -dDe; ext = Math.max(ext, Math.abs(x), Math.abs(y)); return [x, y];
        }));
        const k = pr * 1.55 / ext;
        glow(ctx, pr * 1.6, body.p2 + "22", body.a2 + "10");
        ctx.lineCap = "round"; ctx.lineJoin = "round";
        ctx.strokeStyle = done ? "rgba(240,211,148,0.85)" : "rgba(240,211,148,0.38)";
        ctx.lineWidth = done ? Math.max(1.4, pr * 0.025) : 1;
        if (!done) ctx.setLineDash([3, 4]);
        for (const seg of pts) { ctx.beginPath(); seg.forEach(([x, y], i) => i ? ctx.lineTo(x * k, y * k) : ctx.moveTo(x * k, y * k)); ctx.stroke(); }
        ctx.setLineDash([]);
        const twk = 0.75 + Math.sin(now * 0.003) * 0.25;
        for (const seg of pts) for (const [x, y] of seg) {
          ctx.fillStyle = `rgba(255,248,230,${(0.6 + 0.4 * twk).toFixed(2)})`;
          ctx.beginPath(); ctx.arc(x * k, y * k, Math.max(1.6, pr * 0.035), 0, TAU); ctx.fill();
          ctx.fillStyle = "rgba(240,211,148,0.25)"; ctx.beginPath(); ctx.arc(x * k, y * k, Math.max(4, pr * 0.09), 0, TAU); ctx.fill();
        }
        if (!pts.length) { const rng = mulberry32(seed); for (let i = 0; i < 6; i++) { ctx.fillStyle = "#FFF8E6"; ctx.beginPath(); ctx.arc((rng() - 0.5) * pr * 2, (rng() - 0.5) * pr * 2, 2, 0, TAU); ctx.fill(); } }
        ctx.restore(); return;
      }

      if (R === "system") {
        glow(ctx, pr * 0.9, body.p1 + "ff", body.p2 + "88");
        ctx.fillStyle = body.p2; ctx.beginPath(); ctx.arc(0, 0, pr * 0.32, 0, TAU); ctx.fill();
        const pcols = ["#C9A27A", "#D8B48A", "#8FB0C8", "#6FA0D0", "#B8C8D8", "#A0B8C8", "#8898B0"];
        for (let i = 0; i < 7; i++) {
          const orb = pr * (0.52 + i * 0.17);
          ctx.strokeStyle = "rgba(242,234,214,0.14)"; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.ellipse(0, 0, orb, orb * 0.42, 0, 0, TAU); ctx.stroke();
          const a = now * 0.0006 * (1.6 - i * 0.18) + i * 1.7;
          const x = Math.cos(a) * orb, y = Math.sin(a) * orb * 0.42;
          ctx.fillStyle = pcols[i]; ctx.beginPath(); ctx.arc(x, y, pr * (0.07 + (i % 3) * 0.015), 0, TAU); ctx.fill();
        }
        ctx.restore(); return;
      }

      if (R === "comet") {
        ctx.rotate(-0.42);
        const tail = ctx.createLinearGradient(0, 0, -pr * 3.2, 0);
        tail.addColorStop(0, "#FFFFFF"); tail.addColorStop(0.25, body.p2 + "cc"); tail.addColorStop(0.7, body.p3 + "33"); tail.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = tail;
        ctx.beginPath(); ctx.moveTo(0, -pr * 0.32); ctx.quadraticCurveTo(-pr * 1.6, -pr * 0.5, -pr * 3.2, -pr * 1.0); ctx.lineTo(-pr * 3.2, pr * 0.8); ctx.quadraticCurveTo(-pr * 1.6, pr * 0.4, 0, pr * 0.32); ctx.fill();
        glow(ctx, pr * 0.7, "#FFFFFF", body.p2 + "88");
        ctx.fillStyle = "#FFFFFF"; ctx.beginPath(); ctx.arc(0, 0, pr * 0.24, 0, TAU); ctx.fill();
        ctx.restore(); return;
      }

      if (R === "nebula" || R === "pillars" || R === "horsehead") {
        const rng = mulberry32(seed);
        for (let i = 0; i < 7; i++) {
          const ang = now * 0.00018 * (i % 2 ? 1 : -1) + i * 0.9;
          const ox = Math.cos(ang) * pr * (0.3 + rng() * 0.4), oy = Math.sin(ang) * pr * (0.2 + rng() * 0.3);
          const g = ctx.createRadialGradient(ox, oy, 2, ox, oy, pr * (0.8 + rng() * 0.6));
          g.addColorStop(0, [body.p1, body.p2, body.p3][i % 3] + "88"); g.addColorStop(0.6, body.p3 + "22"); g.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ox, oy, pr * 1.4, 0, TAU); ctx.fill();
        }
        if (R === "pillars") {
          ctx.fillStyle = "rgba(40,24,14,0.85)";
          [[-0.5, 0.95, 0.2], [0.05, 1.25, 0.24], [0.55, 0.8, 0.17]].forEach(([x, h, wdt]) => {
            ctx.beginPath(); ctx.moveTo((x - wdt) * pr, pr * 1.1);
            ctx.quadraticCurveTo((x - wdt * 0.6) * pr, (1.1 - h) * pr, x * pr, (1.0 - h) * pr);
            ctx.quadraticCurveTo((x + wdt * 0.7) * pr, (1.1 - h) * pr, (x + wdt) * pr, pr * 1.1); ctx.fill();
            ctx.strokeStyle = body.p1 + "aa"; ctx.lineWidth = 1.4; ctx.stroke();
          });
        }
        if (R === "horsehead") {
          ctx.fillStyle = "rgba(14,8,24,0.95)";
          ctx.beginPath();
          ctx.moveTo(-pr * 0.2, pr * 1.2); ctx.lineTo(-pr * 0.25, pr * 0.2);
          ctx.quadraticCurveTo(-pr * 0.45, -pr * 0.1, -pr * 0.55, -pr * 0.15);
          ctx.quadraticCurveTo(-pr * 0.6, -pr * 0.35, -pr * 0.3, -pr * 0.42);
          ctx.quadraticCurveTo(-pr * 0.1, -pr * 0.7, pr * 0.08, -pr * 0.55);
          ctx.quadraticCurveTo(pr * 0.3, -pr * 0.35, pr * 0.25, pr * 0.1);
          ctx.quadraticCurveTo(pr * 0.4, pr * 0.5, pr * 0.6, pr * 1.2); ctx.closePath(); ctx.fill();
        }
        const rng2 = mulberry32(seed + 7);
        for (let i = 0; i < 26; i++) { ctx.fillStyle = "rgba(255,255,255,0.8)"; ctx.beginPath(); ctx.arc((rng2() - 0.5) * pr * 2.6, (rng2() - 0.5) * pr * 2.2, 0.5 + rng2() * 1.1, 0, TAU); ctx.fill(); }
        ctx.restore(); return;
      }

      if (R === "ringneb") {
        ctx.rotate(-0.3);
        for (let k = 0; k < 3; k++) {
          ctx.strokeStyle = [body.p3 + "55", body.p1 + "99", body.p2 + "aa"][k];
          ctx.lineWidth = pr * [0.42, 0.24, 0.12][k];
          ctx.beginPath(); ctx.ellipse(0, 0, pr * 0.82, pr * 0.66, 0, 0, TAU); ctx.stroke();
        }
        glow(ctx, pr * 0.5, body.p2 + "55", body.p2 + "22");
        ctx.fillStyle = "#FFFFFF"; ctx.beginPath(); ctx.arc(0, 0, pr * 0.04, 0, TAU); ctx.fill();
        ctx.restore(); return;
      }

      if (R === "blackhole") {
        ctx.rotate(-0.2);
        ctx.save(); ctx.scale(1, 0.3); ctx.rotate(now * 0.0008);
        for (let i = 0; i < 3; i++) { ctx.strokeStyle = [body.p1 + "cc", body.p2 + "99", body.p3 + "66"][i]; ctx.lineWidth = pr * (0.22 - i * 0.05); ctx.beginPath(); ctx.arc(0, 0, pr * (1.1 + i * 0.2), Math.PI, TAU); ctx.stroke(); }
        ctx.restore();
        const lens = ctx.createRadialGradient(0, 0, pr * 0.55, 0, 0, pr * 0.95);
        lens.addColorStop(0, body.p1 + "ff"); lens.addColorStop(0.35, body.p2 + "aa"); lens.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = lens; ctx.beginPath(); ctx.arc(0, 0, pr * 0.95, 0, TAU); ctx.fill();
        ctx.fillStyle = "#020308"; ctx.beginPath(); ctx.arc(0, 0, pr * 0.55, 0, TAU); ctx.fill();
        ctx.save(); ctx.scale(1, 0.3); ctx.rotate(now * 0.0008);
        for (let i = 0; i < 3; i++) { ctx.strokeStyle = [body.p1 + "ee", body.p2 + "bb", body.p3 + "77"][i]; ctx.lineWidth = pr * (0.22 - i * 0.05); ctx.beginPath(); ctx.arc(0, 0, pr * (1.1 + i * 0.2), 0, Math.PI); ctx.stroke(); }
        ctx.restore();
        ctx.restore(); return;
      }

      if (R === "spiral") { ctx.rotate(-0.35); spiralArms(ctx, pr, body, now, 0.5); ctx.restore(); return; }
      if (R === "sombrero") {
        ctx.rotate(-0.12);
        glow(ctx, pr * 1.2, body.p1 + "ee", body.p2 + "55");
        ctx.save(); ctx.scale(1, 0.26);
        ctx.strokeStyle = "rgba(30,18,10,0.85)"; ctx.lineWidth = pr * 0.3; ctx.beginPath(); ctx.arc(0, 0, pr * 1.2, 0, TAU); ctx.stroke();
        ctx.strokeStyle = body.ring + "88"; ctx.lineWidth = pr * 0.06; ctx.beginPath(); ctx.arc(0, 0, pr * 1.38, 0, TAU); ctx.stroke();
        ctx.restore(); ctx.restore(); return;
      }
      if (R === "elliptical") {
        ctx.rotate(0.5); ctx.scale(1, 0.7);
        glow(ctx, pr * 1.4, body.p1 + "ff", body.p2 + "66");
        glow(ctx, pr * 0.5, "#FFFFFF", body.p1);
        ctx.restore(); return;
      }
      if (R === "irregular") {
        const rng = mulberry32(seed);
        for (let i = 0; i < 9; i++) {
          const x = (rng() - 0.5) * pr * 1.8, y = (rng() - 0.5) * pr * 1.1;
          ctx.save(); ctx.translate(x, y); glow(ctx, pr * (0.4 + rng() * 0.5), (i % 3 === 0 ? body.p3 : body.p1) + "99", body.p2 + "33"); ctx.restore();
        }
        for (let i = 0; i < 60; i++) { ctx.fillStyle = "rgba(255,255,255,0.75)"; ctx.beginPath(); ctx.arc((rng() - 0.5) * pr * 2.2, (rng() - 0.5) * pr * 1.3, 0.5 + rng(), 0, TAU); ctx.fill(); }
        ctx.restore(); return;
      }
      if (R === "antennae") {
        ctx.save(); ctx.translate(-pr * 0.35, -pr * 0.1); ctx.rotate(0.6); spiralArms(ctx, pr * 0.55, body, now, 0.6, 2, 0.0003); ctx.restore();
        ctx.save(); ctx.translate(pr * 0.35, pr * 0.15); ctx.rotate(-1.2); spiralArms(ctx, pr * 0.5, { ...body, id: body.id + "b", p1: body.p2, p2: body.p1 }, now, 0.6, 2, 0.0003); ctx.restore();
        ctx.strokeStyle = body.p2 + "55"; ctx.lineWidth = pr * 0.08; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(-pr * 0.4, -pr * 0.2); ctx.quadraticCurveTo(-pr * 1.6, -pr * 0.4, -pr * 1.5, pr * 1.0); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(pr * 0.4, pr * 0.2); ctx.quadraticCurveTo(pr * 1.6, pr * 0.1, pr * 1.3, -pr * 1.0); ctx.stroke();
        ctx.restore(); return;
      }
      if (R === "cluster") {
        const rng = mulberry32(seed);
        glow(ctx, pr * 1.2, body.p1 + "55", body.p2 + "18");
        for (let i = 0; i < 140; i++) {
          const d = Math.pow(rng(), 1.8) * pr * 1.2, a = rng() * TAU;
          const big = rng() < 0.07;
          ctx.fillStyle = big ? "#FFFFFF" : (rng() < 0.5 ? body.p1 : body.p2);
          ctx.globalAlpha = 0.5 + rng() * 0.5;
          ctx.beginPath(); ctx.arc(Math.cos(a) * d, Math.sin(a) * d, big ? 2.4 : 0.6 + rng() * 1.1, 0, TAU); ctx.fill();
          if (big) { ctx.fillRect(Math.cos(a) * d - 6, Math.sin(a) * d - 0.4, 12, 0.8); ctx.fillRect(Math.cos(a) * d - 0.4, Math.sin(a) * d - 6, 0.8, 12); }
        }
        ctx.globalAlpha = 1; ctx.restore(); return;
      }
      if (R === "cmb") {
        ctx.save(); ctx.scale(1.35, 0.78);
        ctx.fillStyle = body.p3; ctx.beginPath(); ctx.arc(0, 0, pr, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(0, 0, pr, 0, TAU); ctx.clip();
        const rng = mulberry32(seed);
        for (let i = 0; i < 160; i++) {
          ctx.fillStyle = [body.p1, body.p2, "#5A8AD0", "#3A4AA8"][Math.floor(rng() * 4)] + "aa";
          ctx.beginPath(); ctx.arc((rng() - 0.5) * pr * 2, (rng() - 0.5) * pr * 2, pr * (0.05 + rng() * 0.12), 0, TAU); ctx.fill();
        }
        ctx.restore();
        ctx.strokeStyle = "rgba(242,234,214,0.5)"; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.ellipse(0, 0, pr * 1.35, pr * 0.78, 0, 0, TAU); ctx.stroke();
        ctx.restore(); return;
      }

      // ---- solid bodies (spheres and odd shapes) ----
      if (R === "egg" || R === "duck" || R === "cigar") {
        ctx.rotate(-0.4 + Math.sin(now * 0.0004) * 0.15);
        const shapePath = () => {
          ctx.beginPath();
          if (R === "egg") ctx.ellipse(0, 0, pr * 1.0, pr * 0.68, 0, 0, TAU);
          else if (R === "cigar") ctx.ellipse(0, 0, pr * 1.25, pr * 0.3, 0, 0, TAU);
          else { ctx.ellipse(-pr * 0.38, pr * 0.08, pr * 0.58, pr * 0.48, 0.2, 0, TAU); ctx.ellipse(pr * 0.48, -pr * 0.12, pr * 0.42, pr * 0.36, -0.3, 0, TAU); }
        };
        shapePath(); ctx.fillStyle = sphereGrad(ctx, pr, body); ctx.fill();
        ctx.save(); shapePath(); ctx.clip(); craters(ctx, pr, seed, 9); terminator(ctx, pr * 1.2, 0.5); ctx.restore();
        ctx.restore(); return;
      }

      const tilt = R === "uranus" ? 1.25 : -0.32;
      const ringW = R === "saturn" ? 0.2 : 0.05;
      const drawRing = (front) => {
        if (!body.ring) return;
        ctx.save(); ctx.rotate(tilt); ctx.scale(1, 0.27);
        const from = front ? 0 : Math.PI, to = front ? Math.PI : TAU;
        ctx.strokeStyle = body.ring + (front ? "dd" : "77"); ctx.lineWidth = pr * ringW;
        ctx.beginPath(); ctx.arc(0, 0, pr * 1.62, from, to); ctx.stroke();
        if (R === "saturn") { ctx.strokeStyle = body.ring + (front ? "88" : "44"); ctx.lineWidth = pr * 0.08; ctx.beginPath(); ctx.arc(0, 0, pr * 1.9, from, to); ctx.stroke(); }
        ctx.restore();
      };
      drawRing(false);

      ctx.fillStyle = sphereGrad(ctx, pr, body);
      ctx.beginPath(); ctx.arc(0, 0, pr, 0, TAU); ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.arc(0, 0, pr, 0, TAU); ctx.clip();
      const drift = (now * 0.006) % (pr * 2.4);
      if (R === "earth") {
        ctx.fillStyle = body.p3 + "cc";
        [[-0.25, -0.15, 0.42, 0.26, 0.3], [0.35, 0.28, 0.32, 0.2, -0.4], [-0.05, 0.55, 0.2, 0.12, 0.2]].forEach(([x, y, a, b, r]) => { ctx.beginPath(); ctx.ellipse(x * pr, y * pr, a * pr, b * pr, r, 0, TAU); ctx.fill(); });
        ctx.fillStyle = "rgba(255,255,255,0.5)";
        ctx.beginPath(); ctx.ellipse(-pr * 0.9 + drift * 0.5, -pr * 0.38, pr * 0.55, pr * 0.08, 0.08, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.ellipse(-pr * 0.4 + drift * 0.35, pr * 0.2, pr * 0.48, pr * 0.07, -0.05, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.ellipse(pr * 0.6 - drift * 0.3, -pr * 0.05, pr * 0.3, pr * 0.05, 0, 0, TAU); ctx.fill();
      } else if (R === "jupiter" || R === "saturn" || R === "neptune" || R === "uranus") {
        const bands = R === "jupiter" ? 8 : 5;
        for (let i = 0; i < bands; i++) {
          ctx.fillStyle = (i % 2 ? body.p3 : body.p1) + (R === "jupiter" ? "55" : "30");
          ctx.fillRect(-pr, -pr + (i + 0.3) * (pr * 2 / bands), pr * 2, pr * 2 / bands * 0.55);
        }
        if (R === "jupiter") { ctx.fillStyle = "#C2553Acc"; ctx.beginPath(); ctx.ellipse(pr * 0.25 - drift * 0.05, pr * 0.32, pr * 0.22, pr * 0.12, 0, 0, TAU); ctx.fill(); }
        if (R === "neptune") { ctx.fillStyle = "#13246Acc"; ctx.beginPath(); ctx.ellipse(-pr * 0.25, pr * 0.1, pr * 0.18, pr * 0.1, 0, 0, TAU); ctx.fill(); }
      } else if (R === "venus" || R === "titan") {
        for (let i = 0; i < 6; i++) { ctx.fillStyle = body.p1 + "30"; ctx.beginPath(); ctx.ellipse(-pr + ((drift * 0.4 + i * pr * 0.5) % (pr * 2.4)), -pr * 0.6 + i * pr * 0.25, pr * 0.7, pr * 0.1, 0.15, 0, TAU); ctx.fill(); }
      } else if (R === "europa" || R === "enceladus") {
        ctx.strokeStyle = R === "europa" ? "#9C5A3A88" : "#5AA6D099"; ctx.lineWidth = Math.max(1, pr * 0.018);
        const rng = mulberry32(seed);
        for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(-pr, (rng() - 0.5) * pr * 2); ctx.bezierCurveTo(-pr * 0.3, (rng() - 0.5) * pr * 2, pr * 0.3, (rng() - 0.5) * pr * 2, pr, (rng() - 0.5) * pr * 2); ctx.stroke(); }
      } else if (R === "io") {
        const rng = mulberry32(seed);
        for (let i = 0; i < 12; i++) { ctx.fillStyle = ["#C2412E99", "#3A2A1A88", "#FFF5B0aa"][i % 3]; ctx.beginPath(); ctx.arc((rng() - 0.5) * pr * 1.8, (rng() - 0.5) * pr * 1.8, pr * (0.05 + rng() * 0.1), 0, TAU); ctx.fill(); }
      } else if (R === "mars") {
        ctx.fillStyle = "#7E2E1A55"; ctx.beginPath(); ctx.ellipse(-pr * 0.1, pr * 0.1, pr * 0.7, pr * 0.16, 0.2, 0, TAU); ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.7)"; ctx.beginPath(); ctx.ellipse(0, -pr * 0.95, pr * 0.32, pr * 0.12, 0, 0, TAU); ctx.fill();
        craters(ctx, pr, seed, 5, "rgba(60,20,10,0.18)", 0.1);
      } else if (R === "pluto") {
        ctx.fillStyle = "#FFF6E2cc"; ctx.beginPath();
        ctx.moveTo(pr * 0.1, pr * 0.45); ctx.bezierCurveTo(-pr * 0.5, pr * 0.05, -pr * 0.25, -pr * 0.45, pr * 0.1, -pr * 0.15);
        ctx.bezierCurveTo(pr * 0.45, -pr * 0.45, pr * 0.7, pr * 0.05, pr * 0.1, pr * 0.45); ctx.fill();
      } else if (R === "twotone") {
        ctx.fillStyle = "rgba(30,22,16,0.85)"; ctx.beginPath(); ctx.ellipse(pr * 0.35, 0, pr * 0.85, pr * 1.1, 0.2, 0, TAU); ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.25)"; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(0, 0, pr, pr * 0.12, 0, 0, TAU); ctx.stroke();
      } else if (R === "mimas") {
        craters(ctx, pr, seed, 10, "rgba(20,26,40,0.18)", 0.1);
        ctx.fillStyle = "rgba(20,26,40,0.3)"; ctx.beginPath(); ctx.arc(pr * 0.3, -pr * 0.1, pr * 0.34, 0, TAU); ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.lineWidth = pr * 0.03; ctx.beginPath(); ctx.arc(pr * 0.3, -pr * 0.1, pr * 0.34, Math.PI * 0.8, Math.PI * 1.8); ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,0.35)"; ctx.beginPath(); ctx.arc(pr * 0.3, -pr * 0.1, pr * 0.06, 0, TAU); ctx.fill();
      } else if (R === "exoplanet") {
        for (let i = 0; i < 5; i++) { ctx.fillStyle = body.p3 + "40"; ctx.fillRect(-pr, -pr * 0.8 + i * pr * 0.38, pr * 2, pr * 0.14); }
        ctx.fillStyle = "rgba(255,255,255,0.18)"; ctx.beginPath(); ctx.ellipse(-pr * 0.2, -pr * 0.1, pr * 0.5, pr * 0.3, 0.4, 0, TAU); ctx.fill();
      } else if (R === "moon" || R === "crater" || R === "rocky") {
        craters(ctx, pr, seed, R === "rocky" ? 7 : 11, "rgba(10,14,30,0.2)", R === "moon" ? 0.2 : 0.14);
        if (R === "moon") { ctx.fillStyle = "rgba(40,48,70,0.22)"; ctx.beginPath(); ctx.ellipse(-pr * 0.2, -pr * 0.15, pr * 0.35, pr * 0.25, 0.4, 0, TAU); ctx.fill(); }
      }
      terminator(ctx, pr, R === "earth" ? 0.5 : 0.62);
      ctx.restore();
      // atmosphere rim
      if (["earth", "venus", "titan", "neptune", "uranus", "jupiter", "saturn", "exoplanet", "mars"].includes(R)) {
        ctx.strokeStyle = body.a1 + "66"; ctx.lineWidth = Math.max(1, pr * 0.035);
        ctx.beginPath(); ctx.arc(0, 0, pr * 1.01, Math.PI * 0.75, Math.PI * 1.75); ctx.stroke();
      }
      if (R === "pluto") { // Charon
        ctx.fillStyle = "#9A9AA6"; ctx.beginPath(); ctx.arc(pr * 1.35, pr * 0.55, pr * 0.32, 0, TAU); ctx.fill();
      }
      drawRing(true);
      ctx.restore();
    }

    // ---------- Ship ----------
    function getSkin() { return SKINS.find(s => s.key === save.skin) || SKINS[0]; }
    // the player's ship: the 3D fleet ship when WebGL is available, otherwise the simple 2D icon
    function drawPlayerShip(ctx, x, y, ang, scale, skin, now, thrust) {
      if (Space3D.drawFleet(ctx, x, y, ang, 40 * scale, save.fleet.tier, save.fleet.mods[save.fleet.tier], skin.flame, now, thrust)) return;
      drawShip(ctx, x, y, ang, scale, skin, now);
    }
    function drawShip(ctx, x, y, ang, scale, skin, now) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(scale, scale);
      const fl = 0.75 + Math.sin(now * 0.03) * 0.25;
      const flame = ctx.createLinearGradient(-10, 0, -34 * fl, 0);
      flame.addColorStop(0, "#FFFFFF"); flame.addColorStop(0.3, skin.flame); flame.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = flame; ctx.beginPath(); ctx.moveTo(-9, -3.4); ctx.quadraticCurveTo(-24 * fl, 0, -34 * fl, 0); ctx.quadraticCurveTo(-24 * fl, 0, -9, 3.4); ctx.fill();
      ctx.fillStyle = skin.trim;
      ctx.beginPath(); ctx.moveTo(-4, -4); ctx.lineTo(-12, -11); ctx.lineTo(-6, -11); ctx.lineTo(4, -4); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-4, 4); ctx.lineTo(-12, 11); ctx.lineTo(-6, 11); ctx.lineTo(4, 4); ctx.fill();
      const hg = ctx.createLinearGradient(0, -6, 0, 6);
      hg.addColorStop(0, "#FFFFFF"); hg.addColorStop(0.5, skin.hull); hg.addColorStop(1, skin.trim);
      ctx.fillStyle = hg;
      ctx.beginPath(); ctx.moveTo(20, 0); ctx.bezierCurveTo(12, -6.5, -4, -6.5, -10, -4.2); ctx.lineTo(-10, 4.2); ctx.bezierCurveTo(-4, 6.5, 12, 6.5, 20, 0); ctx.fill();
      ctx.fillStyle = skin.trim; ctx.beginPath(); ctx.ellipse(7, -0.6, 3.6, 2, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.8)"; ctx.beginPath(); ctx.ellipse(8, -1.2, 1.4, 0.7, 0, 0, TAU); ctx.fill();
      ctx.restore();
    }

    // ---------- Observatory (lobby) ----------
    const obsCanvas = document.getElementById("obs-canvas");
    const obsCtx = obsCanvas.getContext("2d");
    function sizeCanvas(cv) {
      const rect = cv.getBoundingClientRect();
      if (rect.width < 4 || rect.height < 4) return null;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const W = Math.round(rect.width * dpr), H = Math.round(rect.height * dpr);
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      const ctx = cv.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { ctx, w: rect.width, h: rect.height };
    }
    let lobbyBody = DEST_MAP.earth;
    let lobbyHook = null;
    function renderObservatory(now) {
      const s = sizeCanvas(obsCanvas); if (!s) return;
      const { ctx, w, h } = s;
      ctx.clearRect(0, 0, w, h);
      // full-screen home: the current place sits a little above the middle, clear of the bottom panel
      const avail = Math.max(120, h * 0.84);
      // home v8: the same place and size as the 3D body (homeGeom), so the orbit, stations and buttons line up for every kind of body
      const hg = homeGeom(w, h), cx = hg.ex, cy = hg.ey;
      const pr = hg.er;
      if (lobbyBody && lobbyBody.id === "belt") { drawBeltLobby(ctx, w, h, now, cx, cy, avail); return; }
      if (lobbyHook && lobbyHook(ctx, w, h, now, cx, cy, pr, avail)) return;

      // a body drawn in 2D (not a sphere, or not reached yet): the same orbit, stations and ship as the 3D home
      drawCelestial(ctx, cx, cy, pr, lobbyBody, now);
      drawHomeOrbit(ctx, w, h, cx, cy, pr, now);
    }


    // ---------- Lobby: the main asteroid belt on its own, turning, with the ship riding along ----------
    // seen from north of the ecliptic, so everything turns counterclockwise; rocks orbit at Kepler rates (inner edge faster), Kirkwood gaps at 2.50 / 2.82 / 2.95 AU,
    // lit from the sun in the middle; the ship keeps pace with the belt at 2.7 AU
    let BELT = null;
    function beltInit() {
      let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      // a few irregular rock sprites, lit from +x (the side that will face the sun)
      const sprites = [];
      const tints = [[150, 140, 128], [168, 142, 116], [120, 116, 112], [182, 166, 140]];
      for (let k = 0; k < 8; k++) {
        const S = 40, cv = document.createElement("canvas"); cv.width = cv.height = S;
        const c = cv.getContext("2d"), n = 9 + (k % 4), pts = [];
        for (let i = 0; i < n; i++) { const a = i * TAU / n + (rnd() - 0.5) * 0.4, r = S * (0.3 + rnd() * 0.14) * (i % 2 ? 1 : 0.9); pts.push([S / 2 + Math.cos(a) * r * 1.15, S / 2 + Math.sin(a) * r * 0.85]); }
        c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath();
        const [r0, g0, b0] = tints[k % tints.length];
        const g = c.createLinearGradient(S * 0.85, S * 0.4, S * 0.15, S * 0.6);
        g.addColorStop(0, `rgb(${r0 + 60},${g0 + 55},${b0 + 45})`); g.addColorStop(0.45, `rgb(${r0},${g0},${b0})`); g.addColorStop(1, `rgb(${r0 * 0.18 | 0},${g0 * 0.18 | 0},${b0 * 0.2 | 0})`);
        c.fillStyle = g; c.fill();
        c.save(); c.clip();
        for (let j = 0; j < 4; j++) { c.fillStyle = "rgba(0,0,0,0.22)"; c.beginPath(); c.arc(S * (0.3 + rnd() * 0.4), S * (0.3 + rnd() * 0.4), S * (0.04 + rnd() * 0.06), 0, TAU); c.fill(); }
        c.restore();
        sprites.push(cv);
      }
      const gaps = [[2.50, 0.035], [2.82, 0.025], [2.955, 0.025]];
      const rocks = [];
      while (rocks.length < 1300) {
        const a = 2.1 + rnd() * 1.2;
        if (gaps.some(([g, wdt]) => Math.abs(a - g) < wdt)) continue;
        if (rnd() > 0.35 + 0.65 * Math.exp(-((a - 2.7) ** 2) / 0.18)) continue; // denser in the middle
        const big = rnd() < 0.03;
        rocks.push({ a, th: rnd() * TAU, inc: (rnd() - 0.5) * 0.16, node: rnd() * TAU, sz: big ? 2.2 + rnd() * 1.2 : 0.5 + rnd() * rnd() * 1.8, sp: (rnd() * 8) | 0, spin: (rnd() - 0.5) * 0.002, rot: rnd() * TAU });
      }
      // the four largest, a little bigger: Ceres, Vesta, Pallas, Hygiea
      [[2.77, 6.2, 1, "#B8B2AA"], [2.36, 4.6, 3, null], [2.77, 4.2, 2, null], [3.14, 3.9, 0, null]].forEach(([a, sz, sp, tint], i) => rocks.push({ a, th: i * 1.7 + 0.6, inc: (i - 1.5) * 0.03, node: i, sz, sp, spin: 0.0004, rot: i }));
      const stars = [];
      for (let i = 0; i < 260; i++) stars.push([rnd(), rnd(), rnd() * rnd() * 1.3 + 0.3, 0.25 + rnd() * 0.6]);
      BELT = { sprites, rocks, stars };
    }
    function drawBeltLobby(ctx, w, h, now, cx, cy, avail) {
      if (!BELT) beltInit();
      const tilt = 0.36;
      const Ro = Math.min(w * 0.47, (avail * 0.5 - 6) / tilt, 260), unit = Ro / 3.3;
      const sec = now / 1000, w27 = TAU / 46; // one lap at 2.7 AU every 46 s
      const items = [];
      // deep-space backdrop like the other close-up scenes
      ctx.fillStyle = "#03050C"; ctx.fillRect(0, 0, w, h);
      for (const [sx, sy, sr, sa] of BELT.stars) { ctx.fillStyle = `rgba(235,238,255,${sa})`; ctx.fillRect(sx * w, sy * h, sr, sr); }
      // faint dust band
      ctx.save(); ctx.translate(cx, cy); ctx.scale(1, tilt);
      const dg = ctx.createRadialGradient(0, 0, 2.05 * unit, 0, 0, 3.35 * unit);
      dg.addColorStop(0, "rgba(200,180,150,0)"); dg.addColorStop(0.45, "rgba(200,180,150,0.07)"); dg.addColorStop(1, "rgba(200,180,150,0)");
      ctx.fillStyle = dg; ctx.beginPath(); ctx.arc(0, 0, 3.35 * unit, 0, TAU); ctx.fill();
      ctx.restore();
      const proj = (a, th, y) => { const x = Math.cos(th) * a, z = Math.sin(th) * a; const k = 1 + z / 3.3 * 0.12; return [cx + x * unit * k, cy + (z * tilt - y) * unit * k, z, k]; };
      for (const r of BELT.rocks) {
        const th = r.th - w27 * Math.pow(2.7 / r.a, 1.5) * sec;
        const y = r.inc * r.a * Math.sin(th - r.node);
        const [x, yy, z, k] = proj(r.a, th, y);
        items.push([z, 0, r, x, yy, k]);
      }
      items.push([0, 1]); // the sun
      const sa = 2.7, sth = Math.PI * 0.38 - w27 * sec; // ship rides with the belt
      const [shx, shy, shz, shk] = proj(sa, sth, 0.12);
      items.push([shz, 2, null, shx, shy, shk, sth]);
      items.sort((p, q) => p[0] - q[0]);
      for (const it of items) {
        if (it[1] === 1) {
          const sr = Math.max(4, unit * 0.14);
          const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, sr * 6);
          g.addColorStop(0, "rgba(255,244,214,0.95)"); g.addColorStop(0.16, "rgba(255,214,140,0.55)"); g.addColorStop(0.45, "rgba(255,190,110,0.12)"); g.addColorStop(1, "rgba(255,190,110,0)");
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, sr * 6, 0, TAU); ctx.fill();
          ctx.fillStyle = "#FFF6DE"; ctx.beginPath(); ctx.arc(cx, cy, sr, 0, TAU); ctx.fill();
        } else if (it[1] === 0) {
          const [z, , r, x, y, k] = it;
          const s = r.sz * k * (unit / 60) * 1.7;
          if (s < 1.1) { ctx.fillStyle = z < 0 ? "rgba(170,158,140,0.55)" : "rgba(196,182,160,0.8)"; ctx.fillRect(x - s / 2, y - s / 2, s, s); continue; }
          ctx.save(); ctx.translate(x, y);
          ctx.rotate(Math.atan2(cy - y, cx - x)); // lit side towards the sun
          ctx.globalAlpha = z < 0 ? 0.75 : 1;
          ctx.drawImage(BELT.sprites[r.sp], -s, -s, s * 2, s * 2);
          ctx.restore();
        } else {
          const [, , , x, y, k, th] = it;
          // heading along the orbit, projected onto the screen
          const [x2, y2] = proj(sa, th - 0.05, 0.12);
          if (save.voy && save.voy.act >= 3) drawPlayerShip(ctx, x, y, Math.atan2(y2 - y, x2 - x), 1.05 * k, getSkin(), now, 0.5);   // no ship of our own before act 3
        }
      }
      ctx.globalAlpha = 1;
      // soften the edges into the lobby background
      ctx.save(); ctx.globalCompositeOperation = "destination-in";
      const eg = ctx.createLinearGradient(0, 0, 0, h);
      eg.addColorStop(0, "rgba(0,0,0,0)"); eg.addColorStop(0.07, "rgba(0,0,0,1)");
      eg.addColorStop(Math.min(0.9, avail / h), "rgba(0,0,0,1)"); eg.addColorStop(1, "rgba(0,0,0,0.15)");
      ctx.fillStyle = eg; ctx.fillRect(0, 0, w, h); ctx.restore();
    }

    // static snapshot of a body into a small canvas
    function paintBodyThumb(cv, body, scale = 0.34, locked = false) {
      const s = sizeCanvas(cv); if (!s) return;
      const { ctx, w, h } = s; ctx.clearRect(0, 0, w, h);
      if (locked) {
        ctx.strokeStyle = "rgba(242,234,214,0.18)"; ctx.setLineDash([3, 4]);
        ctx.beginPath(); ctx.arc(w / 2, h / 2, Math.min(w, h) * scale, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = "rgba(242,234,214,0.3)"; ctx.font = `700 ${Math.round(w * 0.22)}px Hahmlet, serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText("?", w / 2, h / 2 + 1); return;
      }
      drawCelestial(ctx, w / 2, h / 2, Math.min(w, h) * scale, body, 1000);
    }

    // =====================================================
    // 8. DRAWING — gems, specials, obstacles
    // =====================================================
    // pictures baked once from the real surface maps (data/pieces.js). One light from the upper left, no outlines.
    // Until they are decoded, or without the file, the drawn shapes below stand in.
    const PC = {}; let pcReady = false;
    const pcLoad = Promise.all(Object.keys(PICS).map(k => new Promise(r => { const i = new Image(); i.onload = () => { PC[k] = i; r(); }; i.onerror = r; i.src = PICS[k]; })))
      .then(() => { pcReady = !!PC.g0; stampCache.clear(); for (const f of pcThen) { try { f(); } catch (e) { /* cosmetic */ } } });
    const pcThen = [];
    // draw picture k so that its unit circle has radius r
    function pic(ctx, k, r, ext = 1.35) { const i = PC[k]; if (!pcReady || !i) return false; ctx.imageSmoothingQuality = "high"; const d = r * ext * 2; ctx.drawImage(i, -d / 2, -d / 2, d, d); return true; }
    const GEM_SIZE = [1.34, 1.34, 1.2, 1.18, 1.16, 1.14];   // so that all six weigh the same to the eye
    function gemPath(ctx, shape, rad) {
      ctx.beginPath();
      if (shape === "star") {
        for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? rad * 0.52 : rad * 1.02; i ? ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
        ctx.closePath();
      } else if (shape === "diamond") {
        ctx.moveTo(0, -rad * 1.02); ctx.lineTo(rad * 0.86, -rad * 0.1); ctx.lineTo(0, rad * 1.02); ctx.lineTo(-rad * 0.86, -rad * 0.1); ctx.closePath();
      } else if (shape === "orb") {
        ctx.arc(0, 0, rad * 0.82, 0, TAU);
      } else if (shape === "hex") {
        for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + i * Math.PI / 3; i ? ctx.lineTo(Math.cos(a) * rad * 0.94, Math.sin(a) * rad * 0.94) : ctx.moveTo(Math.cos(a) * rad * 0.94, Math.sin(a) * rad * 0.94); }
        ctx.closePath();
      } else if (shape === "moon") {
        ctx.arc(0, 0, rad * 0.9, Math.PI * 0.32, Math.PI * 1.68, false);
        ctx.arc(rad * 0.42, 0, rad * 0.68, Math.PI * 1.5, Math.PI * 0.5, true);
        ctx.closePath();
      } else {
        ctx.moveTo(0, -rad); ctx.bezierCurveTo(rad * 0.95, -rad * 0.2, rad * 0.82, rad * 0.92, 0, rad * 0.96);
        ctx.bezierCurveTo(-rad * 0.82, rad * 0.92, -rad * 0.95, -rad * 0.2, 0, -rad); ctx.closePath();
      }
    }
    // the board draws every gem every frame: paint each look once per on-screen size and stamp it (about a third of the drawing cost).
    // fn(g, rad) draws at the same units and scale as the real canvas, so line widths and shadowBlur look exactly as before; the blur is paid once.
    const stampCache = new Map();
    function stamp(ctx, key, rad, fn, coarse) {
      const m = ctx.getTransform(), k0 = Math.max(1, Math.hypot(m.a, m.b)), k = coarse ? Math.max(1, Math.round(k0 * 2) / 2) : k0, px = Math.max(4, Math.round(rad * k / 2) * 2), kk = px / rad, id = key + ":" + px;
      let cv = stampCache.get(id);
      if (!cv) {
        if (stampCache.size > 240) stampCache.clear();
        const S = Math.ceil(px * 2.7 + 44); cv = document.createElement("canvas"); cv.width = cv.height = S;
        const g = cv.getContext("2d"); g.translate(S / 2, S / 2); g.scale(kk, kk); fn(g, rad); stampCache.set(id, cv);
      }
      const d = cv.width / kk; ctx.drawImage(cv, -d / 2, -d / 2, d, d);
    }
    function drawGemFast(ctx, gemId, rad) { stamp(ctx, "g" + gemId, rad, (g, r) => drawGem(g, gemId, r)); }
    // a matched gem about to burst: the old soft white edge that follows the gem's own outline
    function drawGemGlow(ctx, gemId, rad) { stamp(ctx, "gg" + gemId, rad, (g, r) => { g.shadowColor = "#FFFFFF"; g.shadowBlur = 14; drawGem(g, gemId, r); }, true); }   // coarse sizes: a blurred stamp is costly to make, so not one per animation step
    function drawGem(ctx, gemId, rad) {
      const g = GEMS[gemId]; if (!g) return;
      if (pic(ctx, "g" + gemId, rad * GEM_SIZE[gemId])) return;
      // drop shadow
      ctx.save(); ctx.translate(0, rad * 0.1); gemPath(ctx, g.shape, rad); ctx.fillStyle = "rgba(4,8,22,0.35)"; ctx.fill(); ctx.restore();
      const grad = ctx.createLinearGradient(-rad, -rad, rad, rad);
      grad.addColorStop(0, g.light); grad.addColorStop(0.38, g.color); grad.addColorStop(1, g.dark);
      gemPath(ctx, g.shape, rad); ctx.fillStyle = grad; ctx.fill();
      // facets
      ctx.save(); gemPath(ctx, g.shape, rad); ctx.clip();
      ctx.fillStyle = "rgba(255,255,255,0.22)";
      ctx.beginPath(); ctx.moveTo(-rad * 1.2, -rad * 1.2); ctx.lineTo(rad * 0.15, -rad * 1.2); ctx.lineTo(-rad * 0.1, -rad * 0.05); ctx.lineTo(-rad * 1.2, rad * 0.1); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(10,12,30,0.16)";
      ctx.beginPath(); ctx.moveTo(rad * 1.2, rad * 1.2); ctx.lineTo(-rad * 0.2, rad * 1.2); ctx.lineTo(rad * 0.1, rad * 0.15); ctx.lineTo(rad * 1.2, -rad * 0.1); ctx.closePath(); ctx.fill();
      ctx.restore();
      gemPath(ctx, g.shape, rad * 0.97);
      ctx.strokeStyle = "rgba(255,255,255,0.45)"; ctx.lineWidth = 1; ctx.stroke();
      if (g.shape === "orb") {
        ctx.save(); ctx.rotate(-0.35); ctx.strokeStyle = "rgba(255,240,236,0.8)"; ctx.lineWidth = Math.max(1.4, rad * 0.08);
        ctx.beginPath(); ctx.ellipse(0, 0, rad * 1.1, rad * 0.28, 0, 0.1, Math.PI - 0.1); ctx.stroke(); ctx.restore();
      }
      // glossy dome: soft light from the upper left, a warm bounce from below, a thin bright rim
      ctx.save(); gemPath(ctx, g.shape, rad); ctx.clip();
      const gl = ctx.createRadialGradient(-rad * 0.35, -rad * 0.45, rad * 0.05, -rad * 0.2, -rad * 0.25, rad * 1.15);
      gl.addColorStop(0, "rgba(255,255,255,0.55)"); gl.addColorStop(0.35, "rgba(255,255,255,0.12)"); gl.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = gl; ctx.fillRect(-rad * 1.3, -rad * 1.3, rad * 2.6, rad * 2.6);
      const bo = ctx.createLinearGradient(0, rad * 0.3, 0, rad * 1.1);
      bo.addColorStop(0, "rgba(255,255,255,0)"); bo.addColorStop(1, g.light + "55");
      ctx.fillStyle = bo; ctx.fillRect(-rad * 1.3, rad * 0.3, rad * 2.6, rad);
      ctx.restore();
      // spark
      ctx.fillStyle = "rgba(255,255,255,0.92)";
      ctx.beginPath(); ctx.ellipse(-rad * 0.32, -rad * 0.4, rad * 0.16, rad * 0.075, -0.6, 0, TAU); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.6)";
      ctx.beginPath(); ctx.arc(rad * 0.3, rad * 0.32, rad * 0.045, 0, TAU); ctx.fill();
    }

    function plateCircle(ctx, rad, ring) {
      ctx.fillStyle = "#0D1636"; ctx.strokeStyle = ring; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, rad * 0.9, 0, TAU); ctx.fill(); ctx.stroke();
    }
    function drawSpecial(ctx, special, gemId, rad, now) {
      const pulse = 1 + Math.sin(now * 0.007) * 0.05;
      ctx.save(); ctx.scale(pulse, pulse);
      const tint = gemId >= 0 && GEMS[gemId] ? GEMS[gemId].color : "#7FD4D8";
      if (pcReady) {
        // a soft glow in the colour of the piece it grew from, then the object itself
        stamp(ctx, "sg" + tint, rad, (g, r) => { const h = g.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.36); h.addColorStop(0, tint + "B0"); h.addColorStop(0.55, tint + "55"); h.addColorStop(1, tint + "00"); g.fillStyle = h; g.beginPath(); g.arc(0, 0, r * 1.36, 0, TAU); g.fill(); });
        if (special === "row" || special === "column") {
          if (special === "column") ctx.rotate(Math.PI / 2);
          const s = rad * (1.24 + 0.05 * Math.sin(now * 0.006)); ctx.fillStyle = "#FFFFFF";
          for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sx * s, 0); ctx.lineTo(sx * (s - rad * 0.24), -rad * 0.2); ctx.lineTo(sx * (s - rad * 0.24), rad * 0.2); ctx.closePath(); ctx.fill(); }
          pic(ctx, "probe", rad * 1.14);
        } else if (special === "plane") { ctx.rotate(Math.sin(now * 0.002) * 0.06); pic(ctx, "sat", rad * 1.26); }
        else if (special === "bomb") pic(ctx, "meteor", rad * 1.3);
        else if (special === "rainbow") { ctx.rotate(now * 0.00025); pic(ctx, "nova", rad * 1.2 * (1 + 0.05 * Math.sin(now * 0.006))); }
        else pic(ctx, "hole", rad * 1.22);
        ctx.restore(); return;
      }
      if (special === "row" || special === "column") {
        // probe, pointing along the line it will fly
        stamp(ctx, "pp" + tint, rad, (g, r) => { g.shadowColor = "#7FD4D8"; g.shadowBlur = 10; plateCircle(g, r, tint); });
        if (special === "column") ctx.rotate(Math.PI / 2);
        ctx.fillStyle = "rgba(232,251,252,0.9)";
        for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sx * rad * 0.98, 0); ctx.lineTo(sx * rad * 0.72, -rad * 0.2); ctx.lineTo(sx * rad * 0.72, rad * 0.2); ctx.closePath(); ctx.fill(); }
        drawProbeCraft(ctx, -rad * 0.05, 0, 0, rad * 0.5, now);
      } else if (special === "plane") {
        // satellite with its panels out
        stamp(ctx, "ps" + tint, rad, (g, r) => { g.shadowColor = "#BFD6FF"; g.shadowBlur = 10; plateCircle(g, r, tint); });
        ctx.rotate(-0.5); drawSatellite(ctx, 0, 0, 0, rad * 0.4, now);
      } else if (special === "bomb") {
        // meteor: a dark rock with glowing cracks and a short fiery tail
        ctx.save(); ctx.rotate(-0.8);
        const tg = ctx.createLinearGradient(0, 0, rad * 1.25, 0); tg.addColorStop(0, "rgba(255,190,100,0.85)"); tg.addColorStop(1, "rgba(255,110,40,0)");
        ctx.fillStyle = tg; ctx.beginPath(); ctx.moveTo(0, -rad * 0.55); ctx.quadraticCurveTo(rad * 0.9, -rad * 0.2 + Math.sin(now * 0.02) * rad * 0.06, rad * 1.25, 0); ctx.quadraticCurveTo(rad * 0.9, rad * 0.2, 0, rad * 0.55); ctx.closePath(); ctx.fill();
        ctx.restore();
        stamp(ctx, "rk", rad, (g, r) => {
          g.shadowColor = "#FFB45A"; g.shadowBlur = 12;
          const bg = g.createRadialGradient(-r * 0.25, -r * 0.25, 1, 0, 0, r * 0.8);
          bg.addColorStop(0, "#9A8270"); bg.addColorStop(0.6, "#5A4636"); bg.addColorStop(1, "#2A1E18");
          g.fillStyle = bg; g.beginPath();
          for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, rr = r * (0.68 + 0.08 * Math.sin(i * 2.7)); i ? g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : g.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
          g.closePath(); g.fill();
        });
        ctx.strokeStyle = `rgba(255,${180 + Math.round(40 * Math.sin(now * 0.008))},90,0.95)`; ctx.lineWidth = Math.max(1.2, rad * 0.07); ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(-rad * 0.35, -rad * 0.2); ctx.lineTo(-rad * 0.05, rad * 0.02); ctx.lineTo(rad * 0.28, -rad * 0.12); ctx.moveTo(-rad * 0.05, rad * 0.02); ctx.lineTo(rad * 0.02, rad * 0.38); ctx.stroke();
        ctx.strokeStyle = tint; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, 0, rad * 0.86, 0, TAU); ctx.stroke();
      } else if (special === "rainbow") {
        // supernova-to-be: a swollen star, breathing, with a violet halo
        const br = 1 + 0.08 * Math.sin(now * 0.006);
        const hg = ctx.createRadialGradient(0, 0, rad * 0.2, 0, 0, rad * 1.05);
        hg.addColorStop(0, "rgba(255,250,235,0.95)"); hg.addColorStop(0.45, "rgba(255,206,120,0.7)"); hg.addColorStop(0.75, "rgba(168,139,232,0.35)"); hg.addColorStop(1, "rgba(168,139,232,0)");
        ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(0, 0, rad * 1.05 * br, 0, TAU); ctx.fill();
        ctx.save(); ctx.rotate(now * 0.0008); ctx.fillStyle = "rgba(255,255,255,0.95)";
        for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 4); ctx.beginPath(); ctx.moveTo(0, -rad * 0.95 * br); ctx.lineTo(rad * 0.09, 0); ctx.lineTo(0, rad * 0.95 * br); ctx.lineTo(-rad * 0.09, 0); ctx.closePath(); ctx.fill(); }
        ctx.restore();
        ctx.fillStyle = "#FFFFFF"; ctx.beginPath(); ctx.arc(0, 0, rad * 0.3, 0, TAU); ctx.fill();
        ctx.strokeStyle = tint; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, 0, rad * 0.86, 0, TAU); ctx.stroke();
      } else if (special === "blackhole" || special === "nuke") {
        // black hole with accretion disk
        ctx.save(); ctx.rotate(-0.35);
        ctx.save(); ctx.scale(1, 0.38); ctx.rotate(now * 0.004);
        const dg = ctx.createRadialGradient(0, 0, rad * 0.3, 0, 0, rad * 1.05);
        dg.addColorStop(0, "#FFF2C8"); dg.addColorStop(0.45, "#F0A040"); dg.addColorStop(1, "rgba(200,70,40,0)");
        ctx.fillStyle = dg; ctx.beginPath(); ctx.arc(0, 0, rad * 1.05, 0, TAU); ctx.fill();
        ctx.restore();
        stamp(ctx, "bh", rad, (g, r) => { g.shadowColor = "#F0A040"; g.shadowBlur = 12; g.fillStyle = "#020308"; g.beginPath(); g.arc(0, 0, r * 0.42, 0, TAU); g.fill(); });
        ctx.strokeStyle = "rgba(255,226,170,0.9)"; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(0, 0, rad * 0.45, 0, TAU); ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }

    const ROCK_PIC = ["rk1", "rock", "rk3", "rk4"], ROCK_COL = ["#B6A898", "#B6A898", "#A8A29C", "#B9BE6A", "#AEB9CC"];
    function drawRock(ctx, rad, hp, seed) {
      if (pcReady) {
        // 1 a loose heap, 2 plain stone, 3 green crystals in metal, 4 iron with a cut, banded face; turned only a little, so the light stays where it is
        const k = ROCK_PIC[Math.max(1, Math.min(4, hp || 1)) - 1];
        ctx.save(); ctx.rotate(((seed % 5) - 2) * 0.09); pic(ctx, PC[k] ? k : "rock", rad * (hp > 1 ? 1.12 : 1.18)); ctx.restore(); return;
      }
      const rng = mulberry32(seed);
      ctx.save(); ctx.translate(0, rad * 0.08);
      ctx.fillStyle = "rgba(4,8,22,0.4)";
      ctx.beginPath(); ctx.ellipse(0, rad * 0.8, rad * 0.8, rad * 0.18, 0, 0, TAU); ctx.fill();
      ctx.restore();
      ctx.beginPath();
      const n = 9;
      for (let i = 0; i < n; i++) { const a = i * TAU / n, rr = rad * (0.82 + rng() * 0.16); i ? ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
      ctx.closePath();
      const g = ctx.createLinearGradient(-rad, -rad, rad, rad);
      g.addColorStop(0, hp > 1 ? "#8E7E70" : "#B6A898"); g.addColorStop(1, hp > 1 ? "#2E2620" : "#4E4238");
      ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.18)"; ctx.lineWidth = 1; ctx.stroke();
      ctx.save(); ctx.clip();
      for (let i = 0; i < 4; i++) { const x = (rng() - 0.5) * rad, y = (rng() - 0.5) * rad, cr = rad * (0.1 + rng() * 0.14); ctx.fillStyle = "rgba(20,14,10,0.35)"; ctx.beginPath(); ctx.arc(x, y, cr, 0, TAU); ctx.fill(); }
      if (hp > 1) { ctx.strokeStyle = "#EE8A7A"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-rad * 0.5, -rad * 0.2); ctx.lineTo(-rad * 0.1, rad * 0.05); ctx.lineTo(rad * 0.15, -rad * 0.25); ctx.lineTo(rad * 0.5, rad * 0.1); ctx.globalAlpha = 0.55; ctx.stroke(); ctx.globalAlpha = 1; }
      ctx.restore();
    }
    function drawProbe(ctx, rad, now) {
      if (pcReady) { ctx.save(); ctx.translate(0, Math.sin(now * 0.004) * rad * 0.05); pic(ctx, "lander", rad * 1.1); ctx.restore(); return; }
      ctx.save(); ctx.translate(0, Math.sin(now * 0.004) * rad * 0.05);
      ctx.strokeStyle = "#D9DEEA"; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(0, -rad * 0.4); ctx.lineTo(0, -rad * 0.85); ctx.stroke();
      ctx.fillStyle = Math.sin(now * 0.01) > 0 ? "#EE8A7A" : "#5A2A2A"; ctx.beginPath(); ctx.arc(0, -rad * 0.88, rad * 0.08, 0, TAU); ctx.fill();
      ctx.fillStyle = "#5A88C8"; ctx.fillRect(-rad * 0.98, -rad * 0.12, rad * 0.42, rad * 0.3); ctx.fillRect(rad * 0.56, -rad * 0.12, rad * 0.42, rad * 0.3);
      ctx.strokeStyle = "rgba(255,255,255,0.4)"; ctx.lineWidth = 0.8; ctx.strokeRect(-rad * 0.98, -rad * 0.12, rad * 0.42, rad * 0.3); ctx.strokeRect(rad * 0.56, -rad * 0.12, rad * 0.42, rad * 0.3);
      const g = ctx.createLinearGradient(-rad * 0.5, 0, rad * 0.5, 0);
      g.addColorStop(0, "#9C7A3C"); g.addColorStop(0.5, "#F0D394"); g.addColorStop(1, "#9C7A3C");
      ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-rad * 0.5, -rad * 0.45, rad, rad * 0.95, rad * 0.16); ctx.fill();
      ctx.fillStyle = "#F2EAD6"; ctx.beginPath(); ctx.ellipse(0, rad * 0.62, rad * 0.45, rad * 0.16, 0, 0, TAU); ctx.fill();
      ctx.restore();
    }
    // Sputnik 1: a polished ball with four long antennas swept back
    function drawSputnik(ctx, x, y, s, now) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(-0.55 + Math.sin(now * 0.002) * 0.08);
      ctx.strokeStyle = "#E8EEF6"; ctx.lineWidth = Math.max(1, s * 0.16); ctx.lineCap = "round";
      for (const a of [-0.34, -0.12, 0.12, 0.34]) { ctx.beginPath(); ctx.moveTo(-s * 0.3, a * s); ctx.lineTo(-s * 2.5, a * s * 4.2); ctx.stroke(); }
      const g = ctx.createRadialGradient(s * 0.3, -s * 0.35, s * 0.08, 0, 0, s); g.addColorStop(0, "#FFFFFF"); g.addColorStop(0.5, "#C9D3E2"); g.addColorStop(1, "#6E7C92");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, s, 0, TAU); ctx.fill();
      ctx.restore();
    }
    // Vostok's descent ball: scorched heat shield, a porthole, straps
    function drawVostok(ctx, rad, now) {
      ctx.save(); ctx.translate(0, Math.sin(now * 0.004) * rad * 0.05);
      const s = rad * 0.8, g = ctx.createRadialGradient(-s * 0.35, -s * 0.4, s * 0.1, 0, 0, s);
      g.addColorStop(0, "#EDE6D6"); g.addColorStop(0.55, "#A99A84"); g.addColorStop(1, "#4A3E34");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, s, 0, TAU); ctx.fill();
      ctx.strokeStyle = "rgba(40,30,24,0.55)"; ctx.lineWidth = Math.max(1, s * 0.1);
      for (const a of [-0.9, 0, 0.9]) { ctx.beginPath(); ctx.ellipse(0, 0, s * Math.abs(Math.cos(a)) + 0.5, s, 0, -Math.PI / 2, Math.PI / 2); ctx.stroke(); }
      ctx.fillStyle = "#1E2A44"; ctx.beginPath(); ctx.arc(s * 0.32, -s * 0.18, s * 0.24, 0, TAU); ctx.fill();
      ctx.strokeStyle = "#E8D9A8"; ctx.lineWidth = Math.max(1, s * 0.08); ctx.stroke();
      ctx.fillStyle = Math.sin(now * 0.01) > 0 ? "#EE8A7A" : "#5A2A2A"; ctx.beginPath(); ctx.arc(0, -s * 1.08, s * 0.1, 0, TAU); ctx.fill();
      ctx.restore();
    }
    const MISSION_COL = { beep: "#8FE3FF", landing: "#F0C060", rover: "#C8663A", storm: "#E07A45", ring: "#E8D39A", tail: "#7FD4D8", starseed: "#E890C8" };
    function drawMissionMark(ctx, size, kind, hp, now, seed) {
      const s = size * 0.48, col = MISSION_COL[kind] || "#F0D394", rng = mulberry32(seed);
      ctx.save();
      ctx.globalAlpha = hp > 1 ? 0.62 : 0.42;
      ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(-s, -s, s * 2, s * 2, size * 0.12); ctx.fill();
      ctx.globalAlpha = 1;
      if (kind === "landing") {   // pad markings: corner brackets
        ctx.strokeStyle = "rgba(255,236,180,0.9)"; ctx.lineWidth = 1.6; const k = s * 0.8, m = s * 0.35;
        for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { ctx.beginPath(); ctx.moveTo(sx * k, sy * (k - m)); ctx.lineTo(sx * k, sy * k); ctx.lineTo(sx * (k - m), sy * k); ctx.stroke(); }
      } else if (kind === "rover") {   // red dust with grains
        ctx.fillStyle = "rgba(90,36,18,0.55)"; for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc((rng() - 0.5) * s * 1.6, (rng() - 0.5) * s * 1.6, 1 + rng() * 1.6, 0, TAU); ctx.fill(); }
      } else if (kind === "storm") {   // swirl
        ctx.strokeStyle = "rgba(255,210,170,0.75)"; ctx.lineWidth = 1.4; const a0 = now * 0.002 + seed;
        ctx.beginPath(); for (let i = 0; i <= 24; i++) { const a = a0 + i * 0.32, rr = s * 0.15 + i * s * 0.03; i ? ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr * 0.7) : ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr * 0.7); } ctx.stroke();
      } else if (kind === "ring") {   // banded ring ice
        ctx.strokeStyle = "rgba(255,244,210,0.6)"; ctx.lineWidth = 1; for (const y of [-0.45, 0, 0.45]) { ctx.beginPath(); ctx.moveTo(-s * 0.9, y * s); ctx.lineTo(s * 0.9, y * s + s * 0.15); ctx.stroke(); }
      } else if (kind === "tail") {   // glowing streak
        const g = ctx.createLinearGradient(-s, -s, s, s); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(0.5, `rgba(220,250,255,${0.55 + 0.25 * Math.sin(now * 0.004 + seed)})`); g.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = g; ctx.fillRect(-s, -s, s * 2, s * 2);
      } else if (kind === "starseed") {   // gas puff with a faint star core
        ctx.fillStyle = `rgba(255,230,250,${0.35 + 0.25 * Math.sin(now * 0.003 + seed)})`; ctx.beginPath(); ctx.arc(0, 0, s * 0.28, 0, TAU); ctx.fill();
      }
      if (hp > 1) { ctx.strokeStyle = "rgba(255,255,255,0.32)"; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.roundRect(-s * 0.86, -s * 0.86, s * 1.72, s * 1.72, size * 0.1); ctx.stroke(); }
      ctx.restore();
    }
    // the buried rover on Mars: faint while covered, bright once dug out
    function drawRover(ctx, size, buried, now) {
      const s = size * 0.3;
      ctx.save(); ctx.globalAlpha = buried ? 0.45 : 1;
      ctx.fillStyle = "#E8E0D0"; ctx.fillRect(-s, -s * 0.35, s * 2, s * 0.6);
      ctx.fillStyle = "#C9A35A"; ctx.fillRect(-s * 0.7, -s * 0.75, s * 1.4, s * 0.35);
      ctx.fillStyle = "#3A3A40"; for (const x of [-0.8, 0, 0.8]) { ctx.beginPath(); ctx.arc(x * s, s * 0.45, s * 0.28, 0, TAU); ctx.fill(); }
      ctx.strokeStyle = "#E8E0D0"; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(s * 0.6, -s * 0.35); ctx.lineTo(s * 0.8, -s * 1.1); ctx.stroke();
      ctx.fillStyle = "#E8E0D0"; ctx.fillRect(s * 0.62, -s * 1.3, s * 0.4, s * 0.25);
      if (!buried) { ctx.globalAlpha = 0.6 + 0.4 * Math.sin(now * 0.006); ctx.fillStyle = "#7FD4D8"; ctx.beginPath(); ctx.arc(s * 0.82, -s * 1.4, 2, 0, TAU); ctx.fill(); }
      ctx.restore();
    }
    function drawIce(ctx, size, layers, seed) {
      const s = size * 0.46;
      if (pcReady && PC.ice1) { const i = PC["ice" + Math.max(1, Math.min(4, layers))]; ctx.imageSmoothingQuality = "high"; ctx.drawImage(i, -s * 1.03, -s * 1.03, s * 2.06, s * 2.06); return; }   // each layer adds a ledge at the edge; three and four grow crystals
      ctx.save();
      // a slab of clear ice: frost gathers at the edge, brighter towards the light; two layers are thicker and whiter
      ctx.beginPath(); ctx.roundRect(-s, -s, s * 2, s * 2, size * 0.18); ctx.clip();
      const fg = ctx.createRadialGradient(0, 0, s * 0.35, 0, 0, s * 1.42), a = layers > 1 ? 1 : 0.72; fg.addColorStop(0, `rgba(190,220,245,${0.16 * a + (layers > 1 ? 0.14 : 0)})`); fg.addColorStop(0.6, `rgba(196,226,248,${0.34 * a})`); fg.addColorStop(1, `rgba(228,243,255,${0.95 * a})`);
      ctx.fillStyle = fg; ctx.fillRect(-s, -s, s * 2, s * 2);
      const lg = ctx.createLinearGradient(-s, -s, s, s); lg.addColorStop(0, "rgba(255,255,255,0.42)"); lg.addColorStop(0.4, "rgba(255,255,255,0)"); lg.addColorStop(1, "rgba(20,50,100,0.28)"); ctx.fillStyle = lg; ctx.fillRect(-s, -s, s * 2, s * 2);
      const rng = mulberry32(seed);
      ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.lineWidth = 0.9;
      for (let i = 0; i < 3; i++) { ctx.beginPath(); const x = (rng() - 0.5) * s * 1.6, y = (rng() - 0.5) * s * 1.6; ctx.moveTo(x, y); ctx.lineTo(x + (rng() - 0.5) * s, y + (rng() - 0.5) * s); ctx.stroke(); }
      ctx.restore();
    }
    function drawLock(ctx, rad, now) {
      ctx.save();
      ctx.strokeStyle = "#DCE6F8"; ctx.lineWidth = Math.max(1.8, rad * 0.11);
      ctx.rotate(0.6 + Math.sin(now * 0.002) * 0.05);
      ctx.beginPath(); ctx.ellipse(0, 0, rad * 1.08, rad * 0.42, 0, 0, TAU); ctx.stroke();
      ctx.rotate(-1.2);
      ctx.beginPath(); ctx.ellipse(0, 0, rad * 1.08, rad * 0.42, 0, 0, TAU); ctx.stroke();
      ctx.restore();
      ctx.fillStyle = "#DCE6F8"; ctx.strokeStyle = "#0B1328"; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.roundRect(rad * 0.38, rad * 0.38, rad * 0.5, rad * 0.42, 3); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#DCE6F8"; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(rad * 0.63, rad * 0.38, rad * 0.15, Math.PI, TAU); ctx.stroke();
    }

    // goal icon painted into a tiny canvas
    // acid cloud (Venus, Titan): a sulphur-yellow puff that cannot be moved
    function drawAcidCloud(ctx, rad, now, seed) {
      const t = now * 0.0015 + (seed % 100);
      const g = ctx.createRadialGradient(-rad * 0.2, -rad * 0.25, rad * 0.1, 0, 0, rad * 1.1);
      g.addColorStop(0, "#EFE6C2"); g.addColorStop(0.5, "#C2AC6C"); g.addColorStop(1, "rgba(98,80,40,0.55)");
      ctx.fillStyle = g;
      ctx.beginPath();
      for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, rr = rad * (0.62 + 0.12 * Math.sin(t + i * 1.7)); ctx.moveTo(Math.cos(a) * rad * 0.42 + rr, Math.sin(a) * rad * 0.42); ctx.arc(Math.cos(a) * rad * 0.42, Math.sin(a) * rad * 0.42, rr, 0, TAU); }
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,230,0.55)";
      for (let i = 0; i < 3; i++) { const a = t * 0.7 + i * 2.1; ctx.beginPath(); ctx.arc(Math.cos(a) * rad * 0.38, Math.sin(a) * rad * 0.3, rad * 0.1, 0, TAU); ctx.fill(); }
    }
    // nebula fog: hides what lies beneath
    function drawNebulaFog(ctx, cell, now, seed, dust = false) {
      const t = now * 0.0009 + seed;
      ctx.save();
      for (let i = 0; i < 4; i++) {
        const a = t * (i % 2 ? 0.6 : -0.5) + i * 1.6, x = Math.cos(a) * cell * 0.14, y = Math.sin(a * 1.3) * cell * 0.12;
        const g = ctx.createRadialGradient(x, y, 0, x, y, cell * 0.62);
        g.addColorStop(0, dust ? (i % 2 ? "rgba(206,146,92,0.9)" : "rgba(236,190,140,0.75)") : i % 2 ? "rgba(150,110,220,0.85)" : "rgba(220,120,170,0.7)"); g.addColorStop(1, dust ? "rgba(110,64,34,0)" : "rgba(60,40,110,0)");
        ctx.fillStyle = g; ctx.fillRect(-cell * 0.62, -cell * 0.62, cell * 1.24, cell * 1.24);
      }
      ctx.fillStyle = dust ? "rgba(92,56,32,0.6)" : "rgba(38,26,74,0.55)"; ctx.beginPath(); ctx.roundRect(-cell / 2 + 2, -cell / 2 + 2, cell - 4, cell - 4, 8); ctx.fill();
      ctx.fillStyle = "rgba(255,240,255,0.75)";
      for (let i = 0; i < 3; i++) { const a = seed * 2.3 + i * 2.1; ctx.beginPath(); ctx.arc(Math.cos(a) * cell * 0.26, Math.sin(a) * cell * 0.22, 1 + (i === 0 ? 0.8 : 0), 0, TAU); ctx.fill(); }
      ctx.restore();
    }
    // bosses: a comet (icy nucleus, glowing coma, swept tail) or a black hole (shadow, photon ring, accretion disc)
    function drawBoss(ctx, x, y, cell, b, now) {
      ctx.save(); ctx.translate(x, y); ctx.globalAlpha = b.alive;
      const R = cell * 0.95, hit = b.flash;
      if (hit > 0) ctx.translate((Math.random() - 0.5) * hit * 5, (Math.random() - 0.5) * hit * 5);
      if (pcReady && PC.b_ast) { bossBody(ctx, R, b, now); bossBar(ctx, R, cell, b); ctx.restore(); return; }
      const flash = (k, r) => { if (hit > 0) { ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = Math.min(1, hit) * 0.8; pic(ctx, k, r); ctx.restore(); } };
      if (pcReady) { const k = b.kind === "comet" ? "g1" : "hole", r = R * (b.kind === "comet" ? 1.42 : 1.12) * (1 + 0.02 * Math.sin(now * 0.003)), o = b.kind === "comet" ? r * 0.26 : 0; ctx.save(); ctx.translate(o, -o); pic(ctx, k, r); flash(k, r); ctx.restore(); }
      else if (b.kind === "comet") {
        const ta = now * 0.0006;
        for (let i = 0; i < 3; i++) {
          ctx.save(); ctx.rotate(-0.6 + Math.sin(ta + i) * 0.05 + i * 0.12);
          const g = ctx.createLinearGradient(0, 0, R * 2.4, 0);
          g.addColorStop(0, i === 1 ? "rgba(140,210,255,0.4)" : "rgba(220,240,255,0.26)"); g.addColorStop(1, "rgba(140,210,255,0)");
          ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -R * 0.3); ctx.quadraticCurveTo(R * 0.9, -R * 0.4, R * 1.6, -R * 0.1 * (i + 1)); ctx.lineTo(R * 1.6, R * 0.14 * (i + 1)); ctx.quadraticCurveTo(R * 0.9, R * 0.38, 0, R * 0.3); ctx.fill(); ctx.restore();
        }
        const co = ctx.createRadialGradient(0, 0, 0, 0, 0, R);
        co.addColorStop(0, "rgba(240,250,255,0.95)"); co.addColorStop(0.35, "rgba(150,215,255,0.5)"); co.addColorStop(1, "rgba(80,150,255,0)");
        ctx.fillStyle = co; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fill();
        ctx.fillStyle = hit > 0 ? "#FFFFFF" : "#5D6678"; ctx.beginPath();
        for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, rr = R * 0.36 * (0.85 + 0.15 * Math.sin(i * 2.7)); i ? ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
        ctx.closePath(); ctx.fill(); ctx.strokeStyle = "rgba(230,245,255,0.7)"; ctx.lineWidth = 1.5; ctx.stroke();
      } else {
        ctx.save(); ctx.scale(1, 0.42); ctx.rotate(now * 0.0012);
        const d = ctx.createRadialGradient(0, 0, R * 0.4, 0, 0, R * 1.15);
        d.addColorStop(0, "rgba(255,220,150,0)"); d.addColorStop(0.35, "rgba(255,190,100,0.9)"); d.addColorStop(0.7, "rgba(230,110,50,0.55)"); d.addColorStop(1, "rgba(160,60,30,0)");
        ctx.fillStyle = d; ctx.beginPath(); ctx.arc(0, 0, R * 1.15, 0, TAU); ctx.fill();
        ctx.strokeStyle = "rgba(255,240,200,0.5)"; ctx.lineWidth = 2; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0, 0, R * (0.65 + i * 0.14), i, i + 2.2); ctx.stroke(); }
        ctx.restore();
        ctx.fillStyle = "#000"; ctx.beginPath(); ctx.arc(0, 0, R * 0.42, 0, TAU); ctx.fill();
        ctx.strokeStyle = hit > 0 ? "#FFFFFF" : "rgba(255,225,170,0.9)"; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(0, 0, R * 0.45, 0, TAU); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      bossBar(ctx, R, cell, b); ctx.restore();
    }
    function bossBar(ctx, R, cell, b) {
      if (b.hp > 0) {
        const w = cell * 1.7, h = 6, y0 = R * 1.02, f = b.hp / b.max;
        ctx.fillStyle = "rgba(5,9,24,0.85)"; ctx.beginPath(); ctx.roundRect(-w / 2 - 2, y0 - 2, w + 4, h + 4, 5); ctx.fill();
        ctx.fillStyle = BOSS[b.kind].col; ctx.beginPath(); ctx.roundRect(-w / 2, y0, w * f, h, 3); ctx.fill();
        ctx.font = "800 10px 'Pretendard Variable', sans-serif"; ctx.textAlign = "center"; const tw = ctx.measureText(String(b.hp)).width + 8; ctx.fillStyle = "rgba(5,9,24,0.72)"; ctx.beginPath(); ctx.roundRect(-tw / 2, y0 - 14, tw, 13, 5); ctx.fill(); ctx.fillStyle = "#F2EAD6"; ctx.fillText(String(b.hp), 0, y0 - 4);
      }
    }
    function goalIcon(g) {
      const cv = document.createElement("canvas");
      cv.width = 112; cv.height = 112;
      const ctx = cv.getContext("2d"); ctx.scale(2.8, 2.8); ctx.translate(20, 20);
      if (g.type === "gem") drawGem(ctx, g.gemId, pcReady ? 11.5 : 15);
      else if (g.type === "ice") drawIce(ctx, 36, 1, 3);
      else if (g.type === "rock") drawRock(ctx, 15, 1, 11);
      else if (g.type === "lock") { drawGem(ctx, 3, 11); drawLock(ctx, 12, 0); }
      else if (g.type === "probe") { if (g.look === "vostok") drawVostok(ctx, 17, 0); else drawProbe(ctx, 17, 0); }
      else if (g.type === "alien" || g.type === "foe") drawBeing(ctx, g.who, 38, 0, { side: 1, awake: 1 });
      else if (g.type === "cloud") drawAcidCloud(ctx, 14, 0, 3);
      else if (g.type === "fog") drawNebulaFog(ctx, 34, 0, 4, !!g.dust);
      else if (g.type === "mission" && g.kind === "photo") { ctx.lineWidth = 2.6; ctx.lineJoin = "round"; ctx.strokeStyle = "#F4F8FF"; ctx.beginPath(); ctx.roundRect(-15, -9, 30, 21, 4); ctx.moveTo(-6, -9); ctx.lineTo(-4, -14); ctx.lineTo(4, -14); ctx.lineTo(6, -9); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 1.5, 6, 0, TAU); ctx.stroke(); }
      else if (g.type === "mission") { drawMissionMark(ctx, 34, g.kind, 1, 0, 5); if (g.kind === "rover") drawRover(ctx, 34, false, 0); if (g.kind === "beep") drawSputnik(ctx, 3, -2, 6.5, 0); }
      else if (g.type === "boss") drawBoss(ctx, 0, 0, 9.5, { kind: cfg && cfg.boss ? cfg.boss.kind : "comet", hp: 0, max: 1, alive: 1, flash: 0 }, 0);
      else {   // starlight energy: the same little sun as its icon
        ctx.fillStyle = ctx.strokeStyle = "#FFDf9A"; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.beginPath(); ctx.arc(0, 0, 7.5, 0, TAU); ctx.fill();
        for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r1 = i % 2 ? 14 : 16; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 11.5, Math.sin(a) * 11.5); ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); ctx.stroke(); }
      }
      return cv;
    }
