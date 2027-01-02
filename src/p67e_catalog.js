    // =====================================================
    // 12e. VEHICLE CATALOG — the probes launched so far and the rockets that carried them (atlas tabs + a 3D viewer)
    // =====================================================
    const storyYear = () => { const c = typeof voyClock === "function" ? voyClock() : null; return c == null ? 2026 : Math.floor(2000 + c / 365.25); };
    const probeOpen = (p) => save.voy.act >= 2 || !!save.voy.launched[p.key];
    const ROCKET_USERS = {}; for (const k in PROBE_ROCKET) { const m = PROBE_ROCKET[k]; if (m) (ROCKET_USERS[m[0]] = ROCKET_USERS[m[0]] || []).push(k); }
    const rocketOpen = (r) => save.voy.act >= 2 || r.year <= storyYear() || (ROCKET_USERS[r.key] || []).some(k => save.voy.launched[k]);
    const probeDate = (p) => voyDate(p.launch);
    const probeCraftId = (p) => p.craft || p.key;
    const probeModelKey = (p) => p.craft ? (craft[p.craft] && craft[p.craft].info.model) || p.key : p.key === "apollo11" ? "apollolm" : p.key;
    const probeDesc = (p) => p.desc || (p.craft && CRAFT_INFO[p.craft] && CRAFT_INFO[p.craft].desc) || "";
    const rocketStages = (r) => { const n = Math.max(1, Math.round(r.stages)), st = r.nose === "shuttle" ? L("궤도선 + 외부 탱크") : n === 1 ? L("1단") : L`${n}단`; return r.boosters ? L`${st} + 부스터 ${r.boosters}개` : st; };
    const REC_NAME = { droneship: L("1단을 바다 위 배에서 회수"), rtls: L("부스터를 발사장에서 회수"), catch: L("1단을 발사 타워 팔로 붙잡아 회수"), chute: L("낙하산으로 바다에서 회수") };

    // ---- one small 3D viewer shared by the catalog (and its thumbnails) ----
    let VW = null;
    function viewerInit() {
      if (VW) return VW;
      const T = window.THREE, cv = $("vh-canvas"); if (!T || !cv) return null;
      let R; try { R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true }); } catch (e) { return null; }
      R.setPixelRatio(Math.min(2, devicePixelRatio || 1)); R.setClearColor(0x000000, 0);
      const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 0.05, 4000);
      R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.4;
      try { scene.environment = CraftFile.env(R); } catch (e) { /* plain lighting */ }
      scene.add(new T.HemisphereLight(0xC8D8FF, 0x2a2018, 0.7));
      const key = new T.DirectionalLight(0xFFF1DC, 2.6); key.position.set(-3, 4, 5); scene.add(key);
      const rim = new T.DirectionalLight(0xD8E4FF, 1.0); rim.position.set(4, 2, -4); scene.add(rim);
      VW = { T, R, cv, scene, cam, obj: null, yaw: 0.6, pitch: 0.12, dist: 10, center: new T.Vector3(), raf: 0, drag: null, auto: true, thumbs: {} };
      cv.addEventListener("pointerdown", (e) => { VW.drag = { x: e.clientX, y: e.clientY, yaw: VW.yaw, pitch: VW.pitch }; VW.auto = false; try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
      cv.addEventListener("pointermove", (e) => { if (!VW.drag) return; VW.yaw = VW.drag.yaw - (e.clientX - VW.drag.x) * 0.01; VW.pitch = Math.max(-0.6, Math.min(1.2, VW.drag.pitch + (e.clientY - VW.drag.y) * 0.006)); });
      cv.addEventListener("pointerup", () => { VW.drag = null; });
      return VW;
    }
    function viewerClear() {
      if (!VW || !VW.obj) return;
      VW.scene.remove(VW.obj);
      VW.obj.traverse(m => { if (m.geometry) m.geometry.dispose(); if (m.material) (Array.isArray(m.material) ? m.material : [m.material]).forEach(x => { if (x.map) x.map.dispose(); x.dispose && x.dispose(); }); });
      VW.obj = null;
    }
    // what to show: a rocket on its pad, or a probe model
    function viewerBuild(kind, item) {
      const T = VW.T; viewerClear();
      let obj;
      if (kind === "rocket") {
        const rig = buildRocket(T, item), pad = buildPad(T, item, rig); obj = new T.Group(); obj.add(pad.g); rig.root.position.y = rig.lift || 0; obj.add(rig.root);
        rig.flames.forEach(f => f.visible = false); rig.stages.forEach(s => s.flame.visible = false);
        obj.userData.h = rig.H + (rig.lift || 0); obj.userData.w = Math.max(rig.R * 6, 4);
      } else {
        const mk = probeModelKey(item), vw = CraftFile.view(mk); let m = null; try { m = Space3D.craftModel ? Space3D.craftModel(mk) : null; } catch (e) { m = null; }
        obj = new T.Group(); if (m) { if (vw.flip && m.userData.hd) m.rotation.x = Math.PI; obj.add(m); }
        const box = new T.Box3().setFromObject(obj), sz = box.getSize(new T.Vector3()), c = box.getCenter(new T.Vector3());
        // a craft with a long thin boom is centred nearer its body
        if (m && vw.zoom) { const mid = new T.Vector3(), q = new T.Vector3(); let n = 0; obj.updateMatrixWorld(true); obj.traverse(x => { const a = x.isMesh && x.geometry.attributes.position; if (a) for (let i = 0; i < a.count; i += 17) { mid.add(q.fromBufferAttribute(a, i).applyMatrix4(x.matrixWorld)); n++; } }); if (n) c.lerp(mid.divideScalar(n), 0.6); }
        if (m) m.position.sub(c); const k = 4 * (vw.zoom || 1) / Math.max(1e-6, Math.max(sz.x, sz.y, sz.z)); obj.scale.setScalar(k);
        obj.userData.h = 4; obj.userData.w = 4; obj.userData.probe = 1;
      }
      VW.scene.add(obj); VW.obj = obj;
      const h = obj.userData.h, w = obj.userData.w;
      VW.center.set(0, obj.userData.probe ? 0 : h * 0.48, 0);
      VW.size = Math.max(h, w);
    }
    function viewerPlace(w, h) {
      const cam = VW.cam; cam.aspect = w / h; cam.updateProjectionMatrix();
      const S = VW.size, vfit = S * 0.62 / Math.tan(cam.fov * Math.PI / 360), hfit = S * 0.45 / (Math.tan(cam.fov * Math.PI / 360) * cam.aspect);
      const d = Math.max(vfit, hfit) * (VW.obj && VW.obj.userData.probe ? 1.08 : 1.0), cp = Math.cos(VW.pitch);
      cam.position.set(VW.center.x + Math.sin(VW.yaw) * cp * d, VW.center.y + Math.sin(VW.pitch) * d, VW.center.z + Math.cos(VW.yaw) * cp * d);
      cam.near = d * 0.01; cam.far = d * 20; cam.updateProjectionMatrix(); cam.lookAt(VW.center);
    }
    function viewerLoop(now) {
      if (!VW || !$("vehicle-modal").classList.contains("show")) { if (VW) { VW.raf = 0; viewerClear(); } return; }
      const w = VW.cv.clientWidth, h = VW.cv.clientHeight;
      if (w && h) { VW.R.setSize(w, h, false); if (VW.auto) VW.yaw += 0.006; viewerPlace(w, h); VW.R.render(VW.scene, VW.cam); }
      VW.raf = requestAnimationFrame(viewerLoop);
    }
    // a still picture for the list, made once with the same viewer
    function vehicleThumb(kind, item) {
      const id = kind + ":" + (item.key);
      if (!viewerInit()) return null;
      if (VW.thumbs[id]) return VW.thumbs[id];
      if ($("vehicle-modal").classList.contains("show")) return null;
      viewerBuild(kind, item); VW.yaw = kind === "rocket" ? 0.75 : 0.6; VW.pitch = kind === "rocket" ? 0.08 : 0.3;
      VW.R.setPixelRatio(1); VW.R.setSize(128, 168, false); viewerPlace(128, 168); VW.R.render(VW.scene, VW.cam);
      VW.thumbs[id] = VW.cv.toDataURL("image/png"); VW.R.setPixelRatio(Math.min(2, devicePixelRatio || 1));
      viewerClear(); VW.yaw = 0.6; VW.pitch = 0.12;
      return VW.thumbs[id];
    }
    // ---- atlas lists ----
    function vehicleCard(kind, item, open, title, sub) {
      const card = document.createElement("button"); card.type = "button"; card.className = "atlas-card" + (open ? "" : " locked");
      const ph = document.createElement("div"); ph.className = "vthumb-ph"; card.appendChild(ph);
      const nm = document.createElement("b"); nm.textContent = open ? title : "???"; card.appendChild(nm);
      const sm = document.createElement("small"); sm.className = "vyear tnum"; sm.textContent = sub; card.appendChild(sm);
      card.addEventListener("click", () => { if (!open) { toast(kind === "rocket" ? L("탐사의 역사가 그 해에 닿으면 열려요.") : L("아직 발사하지 않은 탐사선이에요.")); return; } sfx.click(); openVehicle(kind, item); });
      if (open) card._thumb = () => {
        // probes have ready-made pictures of the detailed models; without the file, one is drawn here from the light model
        if (kind === "probe" && !card._nopic) { const im = document.createElement("img"); im.className = "vthumb"; im.alt = ""; im.onerror = () => { card._nopic = 1; im.replaceWith(ph); card._thumb(); }; im.src = `data/craft/t_${probeModelKey(item)}.webp`; ph.replaceWith(im); return; }
        const u = vehicleThumb(kind, item); if (u) { const im = document.createElement("img"); im.className = "vthumb"; im.alt = ""; im.src = u; ph.replaceWith(im); } };
      return card;
    }
    // pictures are drawn a few at a time so the list opens at once
    function fillThumbs(list) {
      const todo = [...list.querySelectorAll(".atlas-card")].filter(c => c._thumb), modal = list.closest(".modal");
      const step = () => { if (modal && !modal.classList.contains("show")) return; const c = todo.shift(); if (!c) return; if (c.isConnected) c._thumb(); setTimeout(step, 30); };
      setTimeout(step, 60);
    }
    function renderProbes(list = $("atlas-list")) {
      list.replaceChildren(); list.className = "atlas-list";
      const ps = Object.values(VOY_PROBES).filter(p => !p.vehicle); let n = 0;
      for (const p of ps) { const o = probeOpen(p); if (o) n++; list.appendChild(vehicleCard("probe", p, o, p.name, String(p.launch[0]))); }
      const note = document.createElement("div"); note.className = "atlas-note"; note.style.gridColumn = "1 / -1";
      note.textContent = L`발사한 탐사선 ${n} / ${ps.length} · 눌러서 실제 모양과 궤도를 보세요`;
      list.prepend(note); fillThumbs(list);
    }
    function renderRockets(list = $("atlas-list")) {
      list.replaceChildren(); list.className = "atlas-list";
      let n = 0;
      for (const r of ROCKET_DB) { const o = rocketOpen(r); if (o) n++; list.appendChild(vehicleCard("rocket", r, o, r.name, String(r.year))); }
      const note = document.createElement("div"); note.className = "atlas-note"; note.style.gridColumn = "1 / -1";
      note.textContent = L`만난 로켓 ${n} / ${ROCKET_DB.length} · 1944년 V-2부터 다시 쓰는 로켓까지`;
      list.prepend(note); fillThumbs(list);
    }
    // ---- the viewer sheet ----
    let vhItem = null;
    function openVehicle(kind, item) {
      if (!viewerInit()) { toast(L("이 기기에서는 3D 모형을 볼 수 없어요.")); return; }
      vhItem = { kind, item };
      const dl = $("vh-facts"); dl.replaceChildren();
      const fact = (k, v) => { if (!v) return; const dt = document.createElement("dt"); dt.textContent = k; const dd = document.createElement("dd"); dd.textContent = v; dl.append(dt, dd); };
      if (kind === "probe") {
        const r = rocketFor(item.key);
        $("vh-kicker").textContent = item.scope ? L("우주망원경 · 위성") : item.earth ? L("지구 궤도") : L("행성 탐사선");
        $("vh-name").textContent = item.name; $("vh-en").textContent = LANG === "en" ? "" : (item.en || (item.craft && CRAFT_INFO[item.craft] && CRAFT_INFO[item.craft].en) || "");
        fact(L("발사"), probeDate(item)); fact(L("로켓"), r ? r.name : "");
        if (item.legs && item.legs.length) fact(L("만난 곳"), [...new Set(item.legs.map(l => DEST_MAP[l[0]] ? DEST_MAP[l[0]].name : l[0]))].join(" · "));
        $("vh-desc").textContent = probeDesc(item);
        const onMap = !item.earth && !!craft[probeCraftId(item)];
        $("vh-map").hidden = !onMap; $("vh-note").textContent = onMap ? L("지도에서는 이 탐사선을 누를 때만 궤도가 밝게 그려져요.") : item.earth ? L("지구 가까이 도는 위성이라 태양계 지도에는 따로 그리지 않아요.") : "";
      } else {
        $("vh-kicker").textContent = item.era === "pioneer" ? L("초창기 로켓") : item.era === "reusable" ? L("재사용 로켓") : L("현대 로켓");
        $("vh-name").textContent = item.name; $("vh-en").textContent = "";
        fact(L("첫 발사"), L`${item.year}년`); fact(L("높이"), L`${item.h} m`); fact(L("구조"), rocketStages(item)); fact(L("발사대"), item.padName); fact(L("회수"), REC_NAME[item.rec] || L("다시 쓰지 않음"));
        const users = (ROCKET_USERS[item.key] || []).map(k => VOY_PROBES[k]).filter(p => p && !p.vehicle);
        if (users.length) fact(L("이 로켓 계열로 보낸 탐사선"), users.map(p => p.name).join(" · "));
        $("vh-desc").textContent = item.desc; $("vh-map").hidden = true; $("vh-note").textContent = L("모양은 실제 로켓을 단순하게 다시 만든 것이에요.");
      }
      openModal("vehicle-modal");
      VW.auto = true; VW.yaw = 0.6; VW.pitch = kind === "rocket" ? 0.1 : 0.3;
      viewerBuild(kind, item);
      // the detailed model arrives a moment later and takes the light one's place
      if (kind === "probe") { const k = probeModelKey(item); if (!CraftFile.has(k)) CraftFile.load(k).then(ok => { if (ok && vhItem && vhItem.item === item && $("vehicle-modal").classList.contains("show")) viewerBuild(kind, item); }); }
      if (!VW.raf) VW.raf = requestAnimationFrame(viewerLoop);
    }
    // ---- a probe on the map, and the way back to the list it was chosen from ----
    let mapRet = null;   // { item, top }: the map was opened from the list of probes
    const mapProbes = () => Object.values(VOY_PROBES).filter(p => probeOpen(p) && !p.earth && craft[probeCraftId(p)]);
    function mapRetSet(r) { mapRet = r; $("map-ret").hidden = !r; syncMapInsets(); if (r) $("mr-name").textContent = r.item.name; }
    function mapShowProbe(item) {
      const c = craft[probeCraftId(item)]; if (!c) return;
      const sheet = $("history-modal").querySelector(".sheet"), top = mapRet ? mapRet.top : $("history-modal").classList.contains("show") ? sheet.scrollTop : 0, was = !!mapRet;
      for (const id of ["vehicle-modal", "atlas-modal", "history-modal"]) closeModal(id);   // the list used to stay open on top of the map
      if (!was) openMap("solar"); mapRetSet({ item, top });
      setTimeout(() => { if (!mapRet || mapRet.item !== item) return; mapState.sel = c.dest; showMapInfo(c.dest); syncMapInsets(); mapFitCraft(c); }, was ? 0 : 160);
    }
    // frame the whole path of a craft
    function mapFitCraft(c) {
      if (!use3D() || mapState.scale !== "solar") return;
      if (c.info.orbit) { const e = DEST_MAP.earth, p = worldPos(e); mapState.trackOut = null; mapState.follow = e; animMap({ target: [p[0], p[1]], targetH: p[2] || 0, zoom: D0 / (Space3D.r3("earth") * 13) }, 900); return; }   // one that circles the Earth: go there and stay with it
      const now = sim.days - JREF, a = c.t0 + 1, b = Math.min(now > a ? now : 1e9, c.tOff || 1e9, c.tEnd || 1e9), P = [];
      for (let i = 0; i <= 40; i++) { const W = craftWorld(c.id, a + (b - a) * i / 40); if (W && isFinite(W[0])) P.push(W); }
      if (!P.length) return;
      if (Math.cos(mapState.pitch) < 0.3 || Math.sin(mapState.pitch) < 0) mapState.pitch = LEVEL;
      const E = eclToWorld(eclPos(elemOf("earth"), now)); P.push(E);
      // as seen by the camera: across the screen and into it, in the part of the screen the panels leave free
      const T = mapState, H = [Math.sin(T.yaw), Math.cos(T.yaw)], u = P.map(p => p[0] * H[1] - p[1] * H[0]), v = P.map(p => p[0] * H[0] + p[1] * H[1]);
      const u0 = Math.min(...u), u1 = Math.max(...u), v0 = Math.min(...v), v1 = Math.max(...v), r = mapRect(), time = $("map-time");
      const px = (n) => parseFloat($("map-body").style.getPropertyValue(n)) || 0, top = px("--map-top") + 10, bot = r.height - px("--map-bot") - (time.hidden ? 0 : time.offsetHeight + 16), f = Math.max(0.2, (bot - top) / r.height), k = 2 * Math.tan(21 * Math.PI / 180), cp = Math.max(0.25, Math.cos(T.pitch));
      const D = Math.min(D0 / zMin(), Math.max(0.35, (u1 - u0) / (k * r.width / r.height) * 1.25, (v1 - v0) * cp / (k * f) * 1.35)), mu = (u0 + u1) / 2, mv = (v0 + v1) / 2 + (0.5 - (top + bot) / 2 / r.height) * k * D / cp;
      Object.assign(mapState, { follow: null, anim: null, target: [mu * H[1] + mv * H[0], mv * H[1] - mu * H[0]], targetH: 0, zoom: D0 / D });
    }
    function mapToList() { const r = mapRet; mapRetSet(null); openLobby(); openHistory("probes"); if (r) requestAnimationFrame(() => { $("history-modal").querySelector(".sheet").scrollTop = r.top; }); }
    function catalogInit() {
      $("mr-list").addEventListener("click", () => { sfx.click(); mapToList(); });
      for (const [id, d] of [["mr-prev", -1], ["mr-next", 1]]) $(id).addEventListener("click", () => { if (!mapRet) return; sfx.click(); const A = mapProbes(), i = A.indexOf(mapRet.item); mapShowProbe(A[(i + d + A.length) % A.length]); });
      $("vh-play").addEventListener("click", async () => {
        if (!vhItem) return; sfx.click(); const { kind, item } = vhItem;
        closeModal("vehicle-modal");
        if (kind === "probe") await playLaunch({ name: item.name, date: probeDate(item), p: item, force: 1 });
        else await playLaunch({ name: item.name, date: L`${item.year}년`, rocket: item, demo: 1, force: 1 });
        openModal("vehicle-modal"); openVehicle(kind, item);
      });
      $("vh-map").addEventListener("click", () => {
        if (!vhItem || vhItem.kind !== "probe") return; sfx.click();
        const c = craft[probeCraftId(vhItem.item)]; if (!c) return;
        mapShowProbe(vhItem.item);
      });
    }
