
    // =====================================================
    // 12. TONIGHT'S SKY FROM THE GROUND
    //     the real sky over the player's place and time: stars, constellations, planets, the Moon
    // =====================================================
    const RAD = Math.PI / 180;
    const SKY_CITIES = {
      kr: [
        ["서울", 37.5665, 126.978], ["부산", 35.1796, 129.0756], ["인천", 37.4563, 126.7052], ["대구", 35.8714, 128.6014], ["대전", 36.3504, 127.3845],
        ["광주", 35.1595, 126.8526], ["울산", 35.5384, 129.3114], ["세종", 36.48, 127.289], ["수원", 37.2636, 127.0286], ["성남", 37.42, 127.1267],
        ["고양", 37.6584, 126.832], ["용인", 37.2411, 127.1776], ["파주", 37.7599, 126.7802], ["의정부", 37.7381, 127.0337], ["춘천", 37.8813, 127.7298],
        ["원주", 37.3422, 127.9202], ["강릉", 37.7519, 128.8761], ["속초", 38.207, 128.5918], ["양양", 38.0754, 128.6189], ["평창", 37.3705, 128.3903],
        ["영월 별마로천문대", 37.1837, 128.4617], ["청주", 36.6424, 127.489], ["충주", 36.991, 127.9259], ["제천", 37.1326, 128.191], ["천안", 36.8151, 127.1139],
        ["공주", 36.4466, 127.119], ["보령", 36.3333, 126.6128], ["서산", 36.7848, 126.4503], ["전주", 35.8242, 127.148], ["군산", 35.9676, 126.7369],
        ["익산", 35.9483, 126.9577], ["나주", 35.016, 126.7108], ["목포", 34.8118, 126.3922], ["순천", 34.9506, 127.4872], ["여수", 34.7604, 127.6622],
        ["해남", 34.5733, 126.5992], ["완도", 34.311, 126.755], ["포항", 36.019, 129.3435], ["경주", 35.8562, 129.2247], ["안동", 36.5684, 128.7294],
        ["구미", 36.1195, 128.3446], ["김천", 36.1398, 128.1136], ["창원", 35.228, 128.6811], ["김해", 35.2285, 128.8894], ["진주", 35.18, 128.1076],
        ["통영", 34.8544, 128.4331], ["거제", 34.8806, 128.6211], ["제주", 33.4996, 126.5312], ["서귀포", 33.2541, 126.56], ["울릉도", 37.4844, 130.9057], ["독도", 37.241, 131.865]
      ].map(c => [...c, "Asia/Seoul"]),
      world: [
        ["도쿄", 35.6762, 139.6503, "Asia/Tokyo"], ["오사카", 34.6937, 135.5023, "Asia/Tokyo"], ["베이징", 39.9042, 116.4074, "Asia/Shanghai"], ["상하이", 31.2304, 121.4737, "Asia/Shanghai"],
        ["홍콩", 22.3193, 114.1694, "Asia/Hong_Kong"], ["타이베이", 25.033, 121.5654, "Asia/Taipei"], ["하노이", 21.0278, 105.8342, "Asia/Bangkok"], ["방콕", 13.7563, 100.5018, "Asia/Bangkok"],
        ["마닐라", 14.5995, 120.9842, "Asia/Manila"], ["싱가포르", 1.3521, 103.8198, "Asia/Singapore"], ["자카르타", -6.2088, 106.8456, "Asia/Jakarta"], ["뉴델리", 28.6139, 77.209, "Asia/Kolkata"],
        ["두바이", 25.2048, 55.2708, "Asia/Dubai"], ["이스탄불", 41.0082, 28.9784, "Europe/Istanbul"], ["모스크바", 55.7558, 37.6173, "Europe/Moscow"], ["카이로", 30.0444, 31.2357, "Africa/Cairo"],
        ["나이로비", -1.2921, 36.8219, "Africa/Nairobi"], ["케이프타운", -33.9249, 18.4241, "Africa/Johannesburg"], ["런던", 51.5074, -0.1278, "Europe/London"], ["파리", 48.8566, 2.3522, "Europe/Paris"],
        ["베를린", 52.52, 13.405, "Europe/Berlin"], ["로마", 41.9028, 12.4964, "Europe/Rome"], ["마드리드", 40.4168, -3.7038, "Europe/Madrid"], ["빈", 48.2082, 16.3738, "Europe/Vienna"],
        ["잘츠부르크", 47.8095, 13.055, "Europe/Vienna"], ["레이캬비크", 64.1466, -21.9426, "Atlantic/Reykjavik"], ["뉴욕", 40.7128, -74.006, "America/New_York"], ["워싱턴 D.C.", 38.9072, -77.0369, "America/New_York"],
        ["토론토", 43.6532, -79.3832, "America/Toronto"], ["시카고", 41.8781, -87.6298, "America/Chicago"], ["로스앤젤레스", 34.0522, -118.2437, "America/Los_Angeles"], ["샌프란시스코", 37.7749, -122.4194, "America/Los_Angeles"],
        ["밴쿠버", 49.2827, -123.1207, "America/Vancouver"], ["앵커리지", 61.2181, -149.9003, "America/Anchorage"], ["하와이 마우나케아", 19.8207, -155.4681, "Pacific/Honolulu"], ["멕시코시티", 19.4326, -99.1332, "America/Mexico_City"],
        ["상파울루", -23.5505, -46.6333, "America/Sao_Paulo"], ["부에노스아이레스", -34.6037, -58.3816, "America/Argentina/Buenos_Aires"], ["산티아고", -33.4489, -70.6693, "America/Santiago"], ["칠레 아타카마", -24.6272, -70.4042, "America/Santiago"],
        ["시드니", -33.8688, 151.2093, "Australia/Sydney"], ["멜버른", -37.8136, 144.9631, "Australia/Melbourne"], ["오클랜드", -36.8485, 174.7633, "Pacific/Auckland"]
      ]
    };
    const cityLabel = (n) => L(n);
    const DEFAULT_SKY_LOC = { name: "서울", lat: 37.5665, lon: 126.978, tz: "Asia/Seoul", gps: false };
    const skyLoc = () => save.skyLoc && typeof save.skyLoc.lat === "number" ? save.skyLoc : DEFAULT_SKY_LOC;

    // ---------- astronomy (Paul Schlyter's low-precision method; about 1-2 arcminutes for planets, ~0.3 degree for the Moon) ----------
    const sind = (x) => Math.sin(x * RAD), cosd = (x) => Math.cos(x * RAD), rev = (x) => ((x % 360) + 360) % 360;
    const dayNum = (ms) => ms / 86400000 + 2440587.5 - 2451543.5;
    const ELEM = {
      sun: d => ({ N: 0, i: 0, w: 282.9404 + 4.70935e-5 * d, a: 1, e: 0.016709 - 1.151e-9 * d, M: 356.047 + 0.9856002585 * d }),
      moon: d => ({ N: 125.1228 - 0.0529538083 * d, i: 5.1454, w: 318.0634 + 0.1643573223 * d, a: 60.2666, e: 0.0549, M: 115.3654 + 13.0649929509 * d }),
      mercury: d => ({ N: 48.3313 + 3.24587e-5 * d, i: 7.0047 + 5e-8 * d, w: 29.1241 + 1.01444e-5 * d, a: 0.387098, e: 0.205635 + 5.59e-10 * d, M: 168.6562 + 4.0923344368 * d }),
      venus: d => ({ N: 76.6799 + 2.4659e-5 * d, i: 3.3946 + 2.75e-8 * d, w: 54.891 + 1.38374e-5 * d, a: 0.72333, e: 0.006773 - 1.302e-9 * d, M: 48.0052 + 1.6021302244 * d }),
      mars: d => ({ N: 49.5574 + 2.11081e-5 * d, i: 1.8497 - 1.78e-8 * d, w: 286.5016 + 2.92961e-5 * d, a: 1.523688, e: 0.093405 + 2.516e-9 * d, M: 18.6021 + 0.5240207766 * d }),
      jupiter: d => ({ N: 100.4542 + 2.76854e-5 * d, i: 1.303 - 1.557e-7 * d, w: 273.8777 + 1.64505e-5 * d, a: 5.20256, e: 0.048498 + 4.469e-9 * d, M: 19.895 + 0.0830853001 * d }),
      saturn: d => ({ N: 113.6634 + 2.3898e-5 * d, i: 2.4886 - 1.081e-7 * d, w: 339.3939 + 2.97661e-5 * d, a: 9.55475, e: 0.055546 - 9.499e-9 * d, M: 316.967 + 0.0334442282 * d }),
      uranus: d => ({ N: 74.0005 + 1.3978e-5 * d, i: 0.7733 + 1.9e-8 * d, w: 96.6612 + 3.0565e-5 * d, a: 19.18171 - 1.55e-8 * d, e: 0.047318 + 7.45e-9 * d, M: 142.5905 + 0.011725806 * d }),
      neptune: d => ({ N: 131.7806 + 3.0173e-5 * d, i: 1.77 - 2.55e-7 * d, w: 272.8461 - 6.027e-6 * d, a: 30.05826 + 3.313e-8 * d, e: 0.008606 + 2.15e-9 * d, M: 260.2471 + 0.005995147 * d })
    };
    function orbitXYZ(o) {
      const M = rev(o.M);
      let E = M + (180 / Math.PI) * o.e * sind(M) * (1 + o.e * cosd(M));
      for (let k = 0; k < 6; k++) E = E - (E - (180 / Math.PI) * o.e * sind(E) - M) / (1 - o.e * cosd(E));
      const xv = o.a * (cosd(E) - o.e), yv = o.a * Math.sqrt(1 - o.e * o.e) * sind(E);
      const v = Math.atan2(yv, xv) / RAD, r = Math.hypot(xv, yv);
      const vw = v + o.w;
      return { x: r * (cosd(o.N) * cosd(vw) - sind(o.N) * sind(vw) * cosd(o.i)), y: r * (sind(o.N) * cosd(vw) + cosd(o.N) * sind(vw) * cosd(o.i)), z: r * sind(vw) * sind(o.i), r };
    }
    // ecliptic (of date) -> equatorial J2000-ish [ra, dec] in degrees; the epoch shift is taken off the longitude
    function eclToEq(x, y, z, d) {
      let lon = Math.atan2(y, x) / RAD, lat = Math.atan2(z, Math.hypot(x, y)) / RAD;
      lon -= 3.82394e-5 * d;
      const ecl = 23.4393 - 3.563e-7 * d;
      const xe = cosd(lon) * cosd(lat), ye = sind(lon) * cosd(lat), ze = sind(lat);
      const yq = ye * cosd(ecl) - ze * sind(ecl), zq = ye * sind(ecl) + ze * cosd(ecl);
      return [rev(Math.atan2(yq, xe) / RAD), Math.atan2(zq, Math.hypot(xe, yq)) / RAD];
    }
    // geocentric ecliptic longitude/latitude (deg, of date) and distance (Earth radii) of the Moon
    function moonGeo(d) {
      const S = ELEM.sun(d), Mo = ELEM.moon(d), mp = orbitXYZ(Mo);
      let lon = Math.atan2(mp.y, mp.x) / RAD, lat = Math.atan2(mp.z, Math.hypot(mp.x, mp.y)) / RAD;
      const Msun = rev(S.M), Mm = rev(Mo.M), Ls = rev(S.M + S.w), Lm = rev(Mo.M + Mo.w + Mo.N), D = Lm - Ls, F = Lm - Mo.N;
      lon += -1.274 * sind(Mm - 2 * D) + 0.658 * sind(2 * D) - 0.186 * sind(Msun) - 0.059 * sind(2 * Mm - 2 * D) - 0.057 * sind(Mm - 2 * D + Msun) + 0.053 * sind(Mm + 2 * D) + 0.046 * sind(2 * D - Msun) + 0.041 * sind(Mm - Msun) - 0.035 * sind(D) - 0.031 * sind(Mm + Msun) - 0.015 * sind(2 * F - 2 * D) + 0.011 * sind(Mm - 4 * D);
      lat += -0.173 * sind(F - 2 * D) - 0.055 * sind(Mm - F - 2 * D) - 0.046 * sind(Mm + F - 2 * D) + 0.033 * sind(F + 2 * D) + 0.017 * sind(2 * Mm + F);
      return { lon, lat, r: mp.r - 0.58 * cosd(Mm - 2 * D) - 0.46 * cosd(2 * D) };
    }
    const moonGeoMs = (ms) => moonGeo(dayNum(ms));
    function skyBodies(ms) {
      const d = dayNum(ms);
      const S = ELEM.sun(d), sp = orbitXYZ(S);   // the Sun as seen from Earth
      const out = { sun: { eq: eclToEq(sp.x, sp.y, sp.z, d), r: sp.r } };
      const Mj = rev(ELEM.jupiter(d).M), Ms = rev(ELEM.saturn(d).M), Mu = rev(ELEM.uranus(d).M);
      for (const k of ["mercury", "venus", "mars", "jupiter", "saturn", "uranus", "neptune"]) {
        const h = orbitXYZ(ELEM[k](d));
        let lon = Math.atan2(h.y, h.x) / RAD, lat = Math.atan2(h.z, Math.hypot(h.x, h.y)) / RAD;
        if (k === "jupiter") lon += -0.332 * sind(2 * Mj - 5 * Ms - 67.6) - 0.056 * sind(2 * Mj - 2 * Ms + 21) + 0.042 * sind(3 * Mj - 5 * Ms + 21) - 0.036 * sind(Mj - 2 * Ms) + 0.022 * cosd(Mj - Ms) + 0.023 * sind(2 * Mj - 3 * Ms + 52) - 0.016 * sind(Mj - 5 * Ms - 69);
        if (k === "saturn") { lon += 0.812 * sind(2 * Mj - 5 * Ms - 67.6) - 0.229 * cosd(2 * Mj - 4 * Ms - 2) + 0.119 * sind(Mj - 2 * Ms - 3) + 0.046 * sind(2 * Mj - 6 * Ms - 69) + 0.014 * sind(Mj - 3 * Ms + 32); lat += -0.02 * cosd(2 * Mj - 4 * Ms - 2) + 0.018 * sind(2 * Mj - 6 * Ms - 49); }
        if (k === "uranus") lon += 0.04 * sind(Ms - 2 * Mu + 6) + 0.035 * sind(Ms - 3 * Mu + 33) - 0.015 * sind(Mj - Mu + 20);
        const hx = h.r * cosd(lon) * cosd(lat), hy = h.r * sind(lon) * cosd(lat), hz = h.r * sind(lat);
        const gx = hx + sp.x, gy = hy + sp.y, gz = hz + sp.z;
        out[k] = { eq: eclToEq(gx, gy, gz, d), r: Math.hypot(gx, gy, gz), rs: h.r };
      }
      // the Moon, with its largest perturbations
      const mg = moonGeo(d), lon = mg.lon, lat = mg.lat, mr = mg.r;
      out.moon = { eq: eclToEq(cosd(lon) * cosd(lat), sind(lon) * cosd(lat), sind(lat), d), r: mr };
      // illuminated fraction from the Sun-Moon elongation
      const sl = Math.atan2(sp.y, sp.x) / RAD, el = Math.acos(cosd(lon - sl) * cosd(lat));
      out.moon.phase = (1 - Math.cos(el)) / 2; out.moon.waxing = rev(lon - sl) < 180;
      return out;
    }
    const lstOf = (ms, lon) => { const jd = ms / 86400000 + 2440587.5, T = (jd - 2451545) / 36525; return rev(280.46061837 + 360.98564736629 * (jd - 2451545) + 0.000387933 * T * T + lon); };
    // equatorial -> local East-North-Up unit vector
    function enu(ra, dec, lst, lat) {
      const H = (lst - ra) * RAD, dr = dec * RAD, la = lat * RAD;
      const cd = Math.cos(dr), sd = Math.sin(dr);
      return [-cd * Math.sin(H), Math.cos(la) * sd - Math.sin(la) * cd * Math.cos(H), Math.sin(la) * sd + Math.cos(la) * cd * Math.cos(H)];
    }
    const altOf = (v) => Math.asin(Math.max(-1, Math.min(1, v[2]))) / RAD;
    const azOf = (v) => rev(Math.atan2(v[0], v[1]) / RAD);
    const DIR8 = () => [L("북"), L("북동"), L("동"), L("남동"), L("남"), L("남서"), L("서"), L("북서")];
    const dirName = (az) => DIR8()[Math.round(az / 45) % 8];

    // time zone helpers (display only; the sky itself uses absolute time)
    function tzOffsetMin(tz, ms) {
      try {
        const p = {}; for (const x of new Intl.DateTimeFormat("en-US", { timeZone: tz, hour12: false, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(new Date(ms))) p[x.type] = x.value;
        const asUTC = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute);
        return Math.round((asUTC - Math.floor(ms / 60000) * 60000) / 60000);
      } catch (_) { return -new Date(ms).getTimezoneOffset(); }
    }
    function fmtSkyTime(ms, tz) {
      const o = tzOffsetMin(tz, ms), t = new Date(ms + o * 60000);
      const h = t.getUTCHours(), m = String(t.getUTCMinutes()).padStart(2, "0");
      return LANG === "en" ? `${t.getUTCMonth() + 1}/${t.getUTCDate()} ${String(h).padStart(2, "0")}:${m}` : `${t.getUTCMonth() + 1}월 ${t.getUTCDate()}일 ${h < 12 ? "오전" : "오후"} ${h % 12 || 12}:${m}`;
    }

    // ---------- the view ----------
    const PLANETS = [
      ["mercury", "수성", "#D8CFC2", 3.2], ["venus", "금성", "#FFF6DA", 5.2], ["mars", "화성", "#FF8A5C", 4], ["jupiter", "목성", "#FFE8C0", 4.8],
      ["saturn", "토성", "#F2DDA0", 4.2], ["uranus", "천왕성", "#B8F0F0", 2.6], ["neptune", "해왕성", "#8FB4FF", 2.4]
    ];
    const SV = { open: false, mode: "drag", az: 180, alt: 35, fov: 90, vfov: 62, off: 0, calib: 0, planets: true, names: true, ground: true, focus: null, basis: null, sens: null, lastCalc: 0, raf: 0, video: null, stream: null };
    let skyCache = null;
    const bvColor = (bv) => bv < 0 ? "#AFC8FF" : bv < 0.3 ? "#DCE6FF" : bv < 0.6 ? "#FFFFFF" : bv < 0.9 ? "#FFF1D6" : bv < 1.3 ? "#FFD9A8" : "#FFBE8A";
    function skyRoot() {
      let el = document.getElementById("skyview");
      if (el) return el;
      el = document.createElement("div"); el.id = "skyview"; el.className = "skyview"; el.hidden = true;
      el.innerHTML = `
        <video id="sv-video" class="sv-video" playsinline muted hidden></video>
        <canvas id="sv-canvas" class="sv-canvas"></canvas>
        <header class="sv-top">
          <button id="sv-close" class="icon-btn" type="button" data-icon="back"></button>
          <div class="sv-title"><strong>${L("지상에서 본 하늘")}</strong><button id="sv-loc" type="button" class="sv-loc"></button></div>
          <button id="sv-now" type="button" class="sv-time tnum"></button>
        </header>
        <div class="sv-modes" role="tablist">
          <button type="button" data-mode="drag">${L("손으로 돌리기")}</button>
          <button type="button" data-mode="sensor">${L("폰 들어 보기")}</button>
          <button type="button" data-mode="ar">${L("카메라")}</button>
        </div>
        <div class="sv-toggles">
          <button type="button" data-tg="planets">${L("행성·달")}</button>
          <button type="button" data-tg="names">${L("이름")}</button>
          <button type="button" data-tg="ground">${L("땅")}</button>
        </div>
        <div id="sv-arrow" class="sv-arrow" hidden></div>
        <div class="sv-bottom">
          <div id="sv-info" class="sv-info"></div>
          <button id="sv-observe" type="button" class="btn primary sv-observe"></button>
          <div class="sv-timebar">
            <button type="button" data-step="-30d">${L("−1달")}</button>
            <button type="button" data-step="-1d">${L("−1일")}</button>
            <input id="sv-slider" type="range" min="-720" max="720" step="10" value="0" aria-label="${L("시각")}">
            <button type="button" data-step="1d">${L("+1일")}</button>
            <button type="button" data-step="30d">${L("+1달")}</button>
          </div>
          <div class="sv-quick"><button type="button" data-q="now">${L("지금")}</button><button type="button" data-q="21">${L("오늘 밤 9시")}</button><button type="button" data-q="4">${L("새벽 4시")}</button></div>
        </div>
        <div id="sv-cities" class="sv-cities" hidden></div>`;
      document.body.appendChild(el);
      if (typeof fillIcons === "function") fillIcons(el);
      bindSky(el);
      return el;
    }
    let svDayOff = 0;   // whole days added with the day/month buttons (ms)
    const skyMs = () => Date.now() + svDayOff + SV.off * 60000;

    function openSkyView(opts = {}) {
      const el = skyRoot();
      el.hidden = false; SV.open = true; SV.focus = opts.focus || null; svDayOff = 0; SV.off = 0;
      document.getElementById("sv-slider").value = 0;
      if (opts.at21) skyQuick("21");
      if (!save.skyLoc || save.skyLoc.gps) locateGPS(!save.skyLoc);
      skyCache = null; recalcSky();
      if (SV.focus) aimAt(SV.focus);
      setSkyMode(SV.mode === "drag" ? "drag" : "drag");
      syncSkyUi();
      cancelAnimationFrame(SV.raf); SV.raf = requestAnimationFrame(skyLoop);
    }
    function closeSkyView() {
      const el = document.getElementById("skyview"); if (!el) return;
      el.hidden = true; SV.open = false; cancelAnimationFrame(SV.raf);
      stopSensors(); stopCamera();
      updateLobby();
    }
    function aimAt(d) {
      if (!skyCache) recalcSky();
      const v = enu(d.ra, d.dec, skyCache.lst, skyCache.loc.lat);
      SV.az = azOf(v); SV.alt = Math.max(5, Math.min(80, altOf(v)));
      if (altOf(v) < 0) SV.alt = 12;
    }

    // ---------- GPS / cities ----------
    function nearestCity(lat, lon) {
      let best = null, bd = 1e9;
      for (const c of [...SKY_CITIES.kr, ...SKY_CITIES.world]) { const dd = Math.hypot(c[1] - lat, (c[2] - lon) * Math.cos(lat * RAD)); if (dd < bd) { bd = dd; best = c; } }
      return bd < 0.6 ? best : null;
    }
    function locateGPS(first) {
      if (!navigator.geolocation) { if (first) gpsFail(); return; }
      navigator.geolocation.getCurrentPosition(p => {
        const lat = p.coords.latitude, lon = p.coords.longitude, near = nearestCity(lat, lon);
        save.skyLoc = { name: near ? near[0] : "", lat, lon, tz: Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Seoul", gps: true };
        persistSave(); skyCache = null; recalcSky(); syncSkyUi();
      }, () => { if (first || !save.skyLoc || save.skyLoc.gps) gpsFail(); }, { enableHighAccuracy: false, timeout: 9000, maximumAge: 30 * 60000 });
    }
    function gpsFail() {
      if (!save.skyLoc || save.skyLoc.gps) { save.skyLoc = { ...(save.skyLoc && !save.skyLoc.gps ? save.skyLoc : DEFAULT_SKY_LOC), gps: false }; persistSave(); }
      toast(L("현재 위치를 가져오지 못해 서울 하늘을 보여 줘요. 위치 이름을 눌러 도시를 고를 수 있어요."));
      skyCache = null; recalcSky(); syncSkyUi();
    }
    function openCities() {
      const box = document.getElementById("sv-cities"); box.replaceChildren(); box.hidden = false;
      const head = document.createElement("div"); head.className = "sv-cities-head";
      const t = document.createElement("strong"); t.textContent = L("관측 위치"); const x = document.createElement("button"); x.type = "button"; x.className = "icon-btn"; x.dataset.icon = "close";
      x.addEventListener("click", () => { box.hidden = true; }); head.append(t, x); box.appendChild(head);
      const gps = document.createElement("button"); gps.type = "button"; gps.className = "sv-city gps"; gps.textContent = L("현재 위치 (GPS)");
      gps.addEventListener("click", () => { box.hidden = true; save.skyLoc = { ...skyLoc(), gps: true }; locateGPS(true); toast(L("현재 위치를 찾는 중이에요…")); });
      box.appendChild(gps);
      for (const [key, label] of [["kr", L("한국")], ["world", L("세계 주요 도시")]]) {
        const lab = document.createElement("div"); lab.className = "section-label"; lab.textContent = label; box.appendChild(lab);
        const grid = document.createElement("div"); grid.className = "sv-city-grid";
        for (const c of SKY_CITIES[key]) {
          const b = document.createElement("button"); b.type = "button"; b.className = "sv-city"; b.textContent = cityLabel(c[0]);
          if (!skyLoc().gps && skyLoc().name === c[0]) b.classList.add("on");
          b.addEventListener("click", () => { save.skyLoc = { name: c[0], lat: c[1], lon: c[2], tz: c[3], gps: false }; persistSave(); box.hidden = true; skyCache = null; recalcSky(); if (SV.focus) aimAt(SV.focus); syncSkyUi(); });
          grid.appendChild(b);
        }
        box.appendChild(grid);
      }
      if (typeof fillIcons === "function") fillIcons(box);
    }

    // ---------- sky state for the chosen moment ----------
    function recalcSky() {
      const ms = skyMs(), loc = skyLoc(), lst = lstOf(ms, loc.lon), lat = loc.lat;
      const S = window.SKY_STARS;
      let stars = skyCache && skyCache.stars;
      const n = S ? S.n : 0;
      if (!stars || stars.length !== n * 3) stars = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { const v = enu(S.s[i * 4] / 100, S.s[i * 4 + 1] / 100, lst, lat); stars[i * 3] = v[0]; stars[i * 3 + 1] = v[1]; stars[i * 3 + 2] = v[2]; }
      const B = skyBodies(ms), bodies = {};
      for (const k in B) {
        let v = enu(B[k].eq[0], B[k].eq[1], lst, lat);
        if (k === "moon") { // topocentric: the Moon sits lower by its parallax (about one degree)
          const alt = altOf(v), az = azOf(v), par = Math.asin(1 / B.moon.r) / RAD, a2 = alt - par * Math.cos(alt * RAD);
          v = [Math.sin(az * RAD) * Math.cos(a2 * RAD), Math.cos(az * RAD) * Math.cos(a2 * RAD), Math.sin(a2 * RAD)];
        }
        bodies[k] = { v, ...B[k] };
      }
      const sunAlt = altOf(bodies.sun.v);
      skyCache = { ms, loc, lst, stars, bodies, sunAlt, cons: DESTS.filter(d => d.cat === "constellation" && d.ra != null) };
      SV.lastCalc = performance.now();
    }
    // the moments a constellation rises and stands highest within the next day
    function riseInfo(d) {
      const loc = skyLoc(), t0 = skyMs(); let rise = null, best = -99, bestT = t0, prev = null;
      for (let m = 0; m <= 24 * 60; m += 10) {
        const t = t0 + m * 60000, a = altOf(enu(d.ra, d.dec, lstOf(t, loc.lon), loc.lat));
        if (prev != null && prev < 10 && a >= 10 && rise == null) rise = t;
        if (a > best) { best = a; bestT = t; }
        prev = a;
      }
      return { rise, best, bestT };
    }

    // ---------- camera basis ----------
    function dragBasis() {
      const az = SV.az * RAD, al = SV.alt * RAD;
      const f = [Math.sin(az) * Math.cos(al), Math.cos(az) * Math.cos(al), Math.sin(al)];
      const r = [Math.cos(az), -Math.sin(az), 0];
      const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
      return { f, r, u, persp: false };
    }
    function sensorBasis() {
      const s = SV.sens; if (!s || s.alpha == null) return dragBasis();
      const a = s.alpha * RAD, b = s.beta * RAD, g = s.gamma * RAD;
      const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cg = Math.cos(g), sg = Math.sin(g);
      // R = Rz(a) Rx(b) Ry(g): device frame -> East-North-Up
      const R = [
        [ca * cg - sa * sb * sg, -sa * cb, ca * sg + sa * sb * cg],
        [sa * cg + ca * sb * sg, ca * cb, sa * sg - ca * sb * cg],
        [-cb * sg, sb, cb * cg]
      ];
      const col = (j, k = 1) => [R[0][j] * k, R[1][j] * k, R[2][j] * k];
      let r = col(0), u = col(1), f = col(2, -1);
      // screen rotation (landscape)
      const sa2 = window.__turn && __turn.on ? 0 : ((screen.orientation && screen.orientation.angle) || window.orientation || 0) * RAD;
      if (sa2) { const c = Math.cos(sa2), s2 = Math.sin(sa2); const r2 = r.map((x, i) => x * c - u[i] * s2), u2 = r.map((x, i) => x * s2 + u[i] * c); r = r2; u = u2; }
      // manual compass correction: turn everything about the vertical
      const k = SV.calib * RAD, ck = Math.cos(k), sk = Math.sin(k), rot = (v) => [v[0] * ck + v[1] * sk, -v[0] * sk + v[1] * ck, v[2]];
      return { f: rot(f), r: rot(r), u: rot(u), persp: true };
    }
    function smoothBasis(nb) {
      const ob = SV.basis; if (!ob || ob.persp !== nb.persp) return (SV.basis = nb);
      const dot = ob.f[0] * nb.f[0] + ob.f[1] * nb.f[1] + ob.f[2] * nb.f[2];
      if (dot < 0.9) return (SV.basis = nb);
      const mix = (a, b) => { const k = 0.45, v = a.map((x, i) => x + (b[i] - x) * k), l = Math.hypot(...v) || 1; return v.map(x => x / l); };
      return (SV.basis = { f: mix(ob.f, nb.f), r: mix(ob.r, nb.r), u: mix(ob.u, nb.u), persp: nb.persp });
    }

    // ---------- drawing ----------
    function skyLoop(now) {
      if (!SV.open) return;
      if (performance.now() - SV.lastCalc > 1000 || !skyCache) recalcSky();
      drawSky(now);
      SV.raf = requestAnimationFrame(skyLoop);
    }
    function drawSky(now) {
      const cv = document.getElementById("sv-canvas"); if (!cv) return;
      const dpr = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight;
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
      const ctx = cv.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const B = SV.mode === "drag" ? (SV.basis = dragBasis()) : smoothBasis(sensorBasis());
      const persp = B.persp, cx = w / 2, cy = h / 2;
      const scale = persp ? (h / 2) / Math.tan(SV.vfov * RAD / 2) : (w / 2) / (2 * Math.tan(SV.fov * RAD / 4));
      const P = (v) => {
        const X = v[0] * B.r[0] + v[1] * B.r[1] + v[2] * B.r[2], Y = v[0] * B.u[0] + v[1] * B.u[1] + v[2] * B.u[2], Z = v[0] * B.f[0] + v[1] * B.f[1] + v[2] * B.f[2];
        if (persp ? Z < 0.03 : Z < -0.6) return null;
        const k = persp ? scale / Z : 2 * scale / (1 + Z);
        return [cx + X * k, cy - Y * k, Z];
      };
      const sunAlt = skyCache.sunAlt, ar = SV.mode === "ar";
      // sky colour from the Sun's height: night, twilight, day
      const day = Math.max(0, Math.min(1, (sunAlt + 6) / 12)), tw = Math.max(0, 1 - Math.abs(sunAlt + 6) / 8);
      ctx.clearRect(0, 0, w, h);
      if (!ar) {
        const top = mixHex("#040817", "#2E64B4", day), bot = mixHex(mixHex("#0B1636", "#6FA0DA", day), "#C9744A", tw * 0.55);
        const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, top); g.addColorStop(1, bot); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      }
      const starA = Math.max(0, Math.min(1, (-sunAlt - 1) / 11)) * (ar ? 1 : 1);
      const zoomK = persp ? 62 / SV.vfov : 90 / SV.fov;
      // horizon line and altitude rings
      ctx.lineWidth = 1;
      for (const [altR, a] of [[0, 0.5], [30, 0.1], [60, 0.1]]) {
        ctx.strokeStyle = altR ? `rgba(160,190,255,${a})` : `rgba(255,214,150,${a})`; ctx.beginPath(); let pen = false;
        for (let az = 0; az <= 360; az += 3) {
          const v = [Math.sin(az * RAD) * Math.cos(altR * RAD), Math.cos(az * RAD) * Math.cos(altR * RAD), Math.sin(altR * RAD)], p = P(v);
          if (!p) { pen = false; continue; } pen ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); pen = true;
        }
        ctx.stroke();
      }
      // constellation lines
      const cons = skyCache.cons, loc = skyCache.loc, lst = skyCache.lst;
      const center = { d: null, ang: 99 };
      for (const d of cons) {
        const seen = isVisited(d), foc = SV.focus === d;
        ctx.strokeStyle = foc ? "#FFFFFF" : seen ? `rgba(242,244,248,${0.55 * Math.max(0.35, starA)})` : `rgba(150,180,240,${0.32 * Math.max(0.35, starA)})`;
        ctx.lineWidth = foc ? 2 : 1.1;
        for (const line of d.lines || []) {
          ctx.beginPath(); let pen = false;
          for (const [ra, dec] of line) {
            const p = P(enu(ra, dec, lst, loc.lat)); if (!p) { pen = false; continue; }
            pen ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); pen = true;
          }
          ctx.stroke();
        }
        const cvv = enu(d.ra, d.dec, lst, loc.lat), ang = Math.acos(Math.max(-1, Math.min(1, cvv[0] * B.f[0] + cvv[1] * B.f[1] + cvv[2] * B.f[2]))) / RAD;
        if (ang < center.ang && altOf(cvv) > -5) { center.ang = ang; center.d = d; }
      }
      // stars
      const S = window.SKY_STARS, st = skyCache.stars;
      if (S) for (let i = 0; i < S.n; i++) {
        const mag = S.s[i * 4 + 2] / 100, lim = 4.2 + Math.min(1.8, (zoomK - 1) * 1.4); if (mag > lim) continue;
        const v = [st[i * 3], st[i * 3 + 1], st[i * 3 + 2]], p = P(v); if (!p || p[0] < -5 || p[0] > w + 5 || p[1] < -5 || p[1] > h + 5) continue;
        const below = v[2] < 0, a = starA * (below ? 0.35 : 1) * Math.max(0.25, Math.min(1, (lim + 0.6 - mag) / 2.4));
        if (a <= 0.02) continue;
        const rr = Math.max(0.6, (5.6 - mag) * 0.55 * Math.min(1.8, Math.sqrt(zoomK)));
        ctx.globalAlpha = a; ctx.fillStyle = bvColor(S.s[i * 4 + 3] / 100);
        if (rr < 1.1) ctx.fillRect(p[0] - rr, p[1] - rr, rr * 2, rr * 2); else { ctx.beginPath(); ctx.arc(p[0], p[1], rr, 0, TAU); ctx.fill(); }
        if (mag < 1.2) { ctx.globalAlpha = a * 0.25; ctx.beginPath(); ctx.arc(p[0], p[1], rr * 2.6, 0, TAU); ctx.fill(); }
      }
      ctx.globalAlpha = 1;
      // bright star names
      if (SV.names && S) {
        ctx.font = "600 11px 'Pretendard Variable', sans-serif"; ctx.textAlign = "left";
        for (const n of S.names) {
          if (n[2] > 1.6 + (zoomK - 1) * 0.8) continue;
          const v = enu(n[0], n[1], lst, loc.lat), p = P(v); if (!p || v[2] < -0.02) continue;
          ctx.fillStyle = `rgba(220,230,255,${0.75 * Math.max(0.3, starA)})`; ctx.fillText(LANG === "en" ? n[4] : n[3], p[0] + 6, p[1] - 4);
        }
      }
      // constellation names
      if (SV.names) {
        ctx.font = "700 12px 'Pretendard Variable', sans-serif"; ctx.textAlign = "center";
        for (const d of cons) {
          const v = enu(d.ra, d.dec, lst, loc.lat), p = P(v); if (!p || v[2] < -0.05) continue;
          const seen = isVisited(d);
          ctx.fillStyle = SV.focus === d ? "#FFFFFF" : seen ? "#F2F4F8" : "#A9C8FF";
          ctx.fillText(d.name, p[0], p[1]);
        }
      }
      // Sun, Moon, planets
      const bodies = skyCache.bodies;
      const sp = P(bodies.sun.v);
      if (sp) { const g = ctx.createRadialGradient(sp[0], sp[1], 0, sp[0], sp[1], 40); g.addColorStop(0, "rgba(255,250,220,1)"); g.addColorStop(0.2, "rgba(255,230,150,0.8)"); g.addColorStop(1, "rgba(255,200,100,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sp[0], sp[1], 40, 0, TAU); ctx.fill(); label(ctx, sp, L("태양"), "#FFE6A0"); }
      if (SV.planets) {
        for (const [k, nm, colr, sz] of PLANETS) {
          const b = bodies[k], p = P(b.v); if (!p) continue;
          const below = b.v[2] < 0;
          ctx.globalAlpha = below ? 0.35 : 1; ctx.fillStyle = colr;
          ctx.shadowColor = colr; ctx.shadowBlur = 8; ctx.beginPath(); ctx.arc(p[0], p[1], sz * Math.min(1.6, Math.sqrt(zoomK)), 0, TAU); ctx.fill(); ctx.shadowBlur = 0;
          if (k === "saturn") { ctx.strokeStyle = colr; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(p[0], p[1], sz * 2.2, sz * 0.8, -0.4, 0, TAU); ctx.stroke(); }
          label(ctx, p, L(nm), colr); ctx.globalAlpha = 1;
        }
        const m = bodies.moon, mp = P(m.v);
        if (mp) {
          const R = 11 * Math.min(1.8, Math.sqrt(zoomK));
          // the lit side faces the Sun
          let ang = 0; if (sp) ang = Math.atan2(sp[1] - mp[1], sp[0] - mp[0]); else { const sv = P(m.v.map((x, i) => x + (bodies.sun.v[i] - x) * 0.05)); if (sv) ang = Math.atan2(sv[1] - mp[1], sv[0] - mp[0]); }
          ctx.save(); ctx.translate(mp[0], mp[1]); ctx.globalAlpha = m.v[2] < 0 ? 0.35 : 1;
          const gl = ctx.createRadialGradient(0, 0, R, 0, 0, R * 3); gl.addColorStop(0, "rgba(240,240,225,0.35)"); gl.addColorStop(1, "rgba(240,240,225,0)"); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(0, 0, R * 3, 0, TAU); ctx.fill();
          ctx.fillStyle = "#2A2C33"; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fill();
          ctx.rotate(ang); ctx.fillStyle = "#F2F0E2";
          const k = m.phase, ex = Math.abs(1 - 2 * k) * R;
          ctx.beginPath(); ctx.arc(0, 0, R, -Math.PI / 2, Math.PI / 2, false);
          ctx.ellipse(0, 0, ex, R, 0, Math.PI / 2, -Math.PI / 2, k < 0.5); ctx.fill();
          ctx.restore();
          label(ctx, mp, L`달 ${Math.round(m.phase * 100)}%`, "#F2F0E2", R);
        }
      }
      // ground below the horizon
      if (SV.ground) {
        ctx.fillStyle = ar ? "rgba(20,14,8,0.35)" : day > 0.5 ? "rgba(34,40,30,0.92)" : "rgba(8,10,14,0.88)";
        for (let alt = 0; alt > -90; alt -= 10) for (let az = 0; az < 360; az += 10) {
          const q = [[az, alt], [az + 10, alt], [az + 10, alt - 10], [az, alt - 10]].map(([a, l]) => P([Math.sin(a * RAD) * Math.cos(l * RAD), Math.cos(a * RAD) * Math.cos(l * RAD), Math.sin(l * RAD)]));
          if (q.some(x => !x)) continue;
          ctx.beginPath(); ctx.moveTo(q[0][0], q[0][1]); for (let i = 1; i < 4; i++) ctx.lineTo(q[i][0], q[i][1]); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 1; ctx.stroke();
        }
      }
      // compass points on the horizon
      ctx.font = "800 13px 'Pretendard Variable', sans-serif"; ctx.textAlign = "center";
      DIR8().forEach((nm, i) => {
        const az = i * 45, p = P([Math.sin(az * RAD), Math.cos(az * RAD), 0.02]); if (!p) return;
        ctx.fillStyle = i % 2 ? "rgba(255,214,150,0.6)" : "#FFD696"; ctx.fillText(nm, p[0], p[1] - 6);
      });
      // centre reticle
      ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(cx, cy, 18, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - 26, cy); ctx.lineTo(cx - 20, cy); ctx.moveTo(cx + 20, cy); ctx.lineTo(cx + 26, cy); ctx.moveTo(cx, cy - 26); ctx.lineTo(cx, cy - 20); ctx.moveTo(cx, cy + 20); ctx.lineTo(cx, cy + 26); ctx.stroke();
      SV.centerCon = center.ang < 14 ? center.d : null;
      // an arrow toward the constellation being looked for
      const arrow = document.getElementById("sv-arrow");
      if (SV.focus) {
        const v = enu(SV.focus.ra, SV.focus.dec, lst, loc.lat), p = P(v);
        const inView = p && p[0] > 30 && p[0] < w - 30 && p[1] > 90 && p[1] < h - 180;
        if (!inView) {
          const X = v[0] * B.r[0] + v[1] * B.r[1] + v[2] * B.r[2], Y = v[0] * B.u[0] + v[1] * B.u[1] + v[2] * B.u[2];
          const a = Math.atan2(-Y, X), rx = w / 2 - 40, ry = h / 2 - 140;
          const t = Math.min(rx / Math.abs(Math.cos(a) || 1e-6), ry / Math.abs(Math.sin(a) || 1e-6));
          arrow.hidden = false; arrow.style.left = (cx + Math.cos(a) * t) + "px"; arrow.style.top = (cy + Math.sin(a) * t) + "px";
          arrow.style.setProperty("--a", a + "rad"); arrow.textContent = SV.focus.name;
        } else arrow.hidden = true;
      } else arrow.hidden = true;
      syncObserve();
    }
    function label(ctx, p, text, color, off = 6) {
      ctx.font = "700 11px 'Pretendard Variable', sans-serif"; ctx.textAlign = "left";
      ctx.fillStyle = "rgba(4,8,20,0.7)"; ctx.fillText(text, p[0] + off + 4, p[1] + 4);
      ctx.fillStyle = color; ctx.fillText(text, p[0] + off + 3, p[1] + 3);
    }
    function mixHex(a, b, k) {
      const pa = [1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16));
      return "#" + pa.map((x, i) => Math.round(x + (pb[i] - x) * k).toString(16).padStart(2, "0")).join("");
    }

    // ---------- the info line and the observe button ----------
    let svLastInfo = "";
    function syncObserve() {
      const btn = document.getElementById("sv-observe"), info = document.getElementById("sv-info");
      const d = SV.centerCon || SV.focus, loc = skyCache.loc;
      let text = "", can = false, why = "";
      if (d) {
        const v = enu(d.ra, d.dec, skyCache.lst, loc.lat), alt = altOf(v), az = azOf(v);
        text = alt > 0 ? L`${d.name} · ${dirName(az)}쪽 하늘 · 고도 ${Math.round(alt)}°` : L`${d.name} · 지금은 지평선 아래`;
        if (alt <= 0 && SV.focus === d && !SV.centerCon) { const ri = riseInfo(d); if (ri.rise) text += L` · ${fmtSkyTime(ri.rise, loc.tz)}쯤 떠오름`; }
        const real = Math.abs(svDayOff + SV.off * 60000) < 45 * 60000;
        if (SV.centerCon && save.obsCons && save.obsCons[SV.centerCon.id] && save.observed === todayStr()) why = L("이미 관측한 별자리예요");
        else if (!SV.centerCon) why = L("별자리를 가운데 원에 맞추세요");
        else if (!real) why = L("관측은 지금 시각에서만 할 수 있어요");
        else if (alt < 10) why = L("지평선에 너무 가까워요");
        else if (skyCache.sunAlt > -6) why = L("해가 져야 별이 보여요");
        else can = true;
      } else { text = L("별자리를 가운데 원에 맞추면 이름과 방향을 알려 줘요"); why = L("별자리를 가운데 원에 맞추세요"); }
      if (text !== svLastInfo) { info.textContent = text; svLastInfo = text; }
      const label = can ? L`${SV.centerCon.name} 관측하기` : why;
      if (btn.textContent !== label) btn.textContent = label;
      btn.disabled = !can;
    }
    function doObserve() {
      const d = SV.centerCon; if (!d) return;
      sfx.star(3); haptic(30, 2);
      observe(d);
    }

    // ---------- modes: drag, phone sensors, camera ----------
    // phone orientation. The Euler angles (alpha, beta, gamma) from one event always belong together, so the
    // rotation is built from them alone. iOS reports alpha from an arbitrary starting direction; its offset to north
    // is learned from webkitCompassHeading only while the phone is held well away from upright, where that heading
    // and alpha describe the same axis. (Near upright the two disagree, which used to flip the view as the phone moved.)
    function onOrient(e) {
      if (e.type === "deviceorientation" && SV.absEvents) return;   // Android: the absolute stream wins
      if (e.type === "deviceorientationabsolute") SV.absEvents = true;
      if (e.alpha == null || e.beta == null) return;
      let alpha = e.alpha;
      const hd = e.webkitCompassHeading;
      if (typeof hd === "number" && isFinite(hd) && hd >= 0) {
        const k = rev(360 - hd - e.alpha);
        const flat = Math.abs(e.beta) < 60 && Math.abs(e.gamma || 0) < 60 && !(e.webkitCompassAccuracy > 35);
        if (SV.kOff == null) { SV.kOff = k; SV.kN = flat ? 1 : 0; }
        else if (flat) { const d = ((k - SV.kOff + 540) % 360) - 180; SV.kOff = rev(SV.kOff + d * (SV.kN < 15 ? 0.35 : 0.02)); SV.kN++; }
        alpha = e.alpha + SV.kOff;
      } else if (!e.absolute && !SV.absEvents) SV.relOnly = true;
      SV.sens = { alpha, beta: e.beta, gamma: e.gamma || 0, t: performance.now() };
    }
    function stopSensors() {
      window.removeEventListener("deviceorientationabsolute", onOrient);
      window.removeEventListener("deviceorientation", onOrient);
      SV.sens = null; SV.absEvents = false; SV.kOff = null; SV.kN = 0; SV.relOnly = false; SV.basis = null;
    }
    async function startSensors() {
      if (!window.isSecureContext) { toast(L("폰 방향 센서와 카메라는 https 주소(예: GitHub Pages)로 열었을 때만 쓸 수 있어요.")); return false; }
      try {
        if (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function") {
          const r = await DeviceOrientationEvent.requestPermission(); if (r !== "granted") { toast(L("방향 센서 사용이 허락되지 않았어요.")); return false; }
        }
      } catch (_) { toast(L("방향 센서 사용이 허락되지 않았어요.")); return false; }
      stopSensors();
      if ("ondeviceorientationabsolute" in window) window.addEventListener("deviceorientationabsolute", onOrient);
      window.addEventListener("deviceorientation", onOrient);
      await wait(1500);
      if (!SV.sens) { toast(L("이 기기에서는 방향 센서를 쓸 수 없어요.")); stopSensors(); return false; }
      return true;
    }
    async function startCamera() {
      const v = document.getElementById("sv-video");
      try {
        SV.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
        v.srcObject = SV.stream; v.hidden = false; await v.play(); return true;
      } catch (_) { toast(L("카메라를 쓸 수 없어요. 카메라 허락을 확인해 주세요.")); return false; }
    }
    function stopCamera() {
      const v = document.getElementById("sv-video");
      if (SV.stream) { SV.stream.getTracks().forEach(t => t.stop()); SV.stream = null; }
      if (v) { v.srcObject = null; v.hidden = true; }
    }
    async function setSkyMode(m) {
      if (m === SV.mode && m === "drag") { syncSkyUi(); return; }
      const prev = SV.mode;
      if (m === "drag") { stopSensors(); stopCamera(); SV.mode = "drag"; }
      else {
        if (!(await startSensors())) { SV.mode = "drag"; syncSkyUi(); return; }
        // the main camera of most phones sees about 66 degrees top to bottom in portrait
        if (m === "ar") { if (!(await startCamera())) { SV.mode = "sensor"; syncSkyUi(); return; } SV.vfov = 66; } else stopCamera();
        SV.mode = m; SV.basis = null;
        if (prev === "drag") toast(SV.relOnly ? L("이 기기는 나침반 값을 주지 않아 처음 방향이 북쪽으로 잡혀요. 화면을 좌우로 밀어 방향을 맞추세요.") : L("폰을 잠깐 눕혀 들었다가 하늘로 올려 보세요. 방향이 어긋나면 화면을 좌우로 밀어 맞출 수 있어요."));
      }
      syncSkyUi();
    }

    function skyQuick(q) {
      const loc = skyLoc(), now = Date.now();
      if (q === "now") { svDayOff = 0; SV.off = 0; }
      else {
        const hr = +q, o = tzOffsetMin(loc.tz, now), local = new Date(now + o * 60000);
        let target = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate(), hr, 0) - o * 60000;
        if (hr < 12 && target < now - 3600000) target += 86400000;
        svDayOff = target - now; SV.off = 0;
      }
      document.getElementById("sv-slider").value = 0; skyCache = null; recalcSky(); syncSkyUi();
    }
    function syncSkyUi() {
      const el = document.getElementById("skyview"); if (!el) return;
      const loc = skyLoc();
      el.querySelector("#sv-loc").textContent = "📍 " + (loc.gps ? (loc.name ? L`현재 위치 · ${cityLabel(loc.name)} 부근` : L("현재 위치")) : cityLabel(loc.name));
      el.querySelector("#sv-now").textContent = fmtSkyTime(skyMs(), loc.tz);
      el.querySelectorAll(".sv-modes button").forEach(b => b.classList.toggle("on", b.dataset.mode === SV.mode));
      el.querySelectorAll(".sv-toggles button").forEach(b => b.classList.toggle("on", !!SV[b.dataset.tg]));
      el.classList.toggle("ar", SV.mode === "ar");
    }
    function bindSky(el) {
      el.querySelector("#sv-close").addEventListener("click", () => { sfx.click(); closeSkyView(); });
      el.querySelector("#sv-loc").addEventListener("click", () => { sfx.click(); openCities(); });
      el.querySelector("#sv-now").addEventListener("click", () => { sfx.click(); skyQuick("now"); });
      el.querySelector("#sv-observe").addEventListener("click", doObserve);
      el.querySelectorAll(".sv-modes button").forEach(b => b.addEventListener("click", () => { sfx.click(); setSkyMode(b.dataset.mode); }));
      el.querySelectorAll(".sv-toggles button").forEach(b => b.addEventListener("click", () => { sfx.click(); SV[b.dataset.tg] = !SV[b.dataset.tg]; syncSkyUi(); }));
      el.querySelectorAll(".sv-quick button").forEach(b => b.addEventListener("click", () => { sfx.click(); skyQuick(b.dataset.q); }));
      el.querySelectorAll(".sv-timebar [data-step]").forEach(b => b.addEventListener("click", () => {
        sfx.click(); const s = b.dataset.step, n = parseInt(s, 10); svDayOff += n * 86400000; skyCache = null; recalcSky(); syncSkyUi();
      }));
      const sl = el.querySelector("#sv-slider");
      sl.addEventListener("input", () => { SV.off = +sl.value; skyCache = null; recalcSky(); syncSkyUi(); });
      // drag to look around (or, with sensors on, to correct the compass); pinch or wheel to zoom
      const cv = el.querySelector("#sv-canvas"), pts = new Map();
      let last = null, pinch = null;
      cv.addEventListener("pointerdown", e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); last = [e.clientX, e.clientY]; if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), fov: SV.fov, vfov: SV.vfov }; } });
      cv.addEventListener("pointermove", e => {
        if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]);
        if (pts.size === 2 && pinch) { const [a, b] = [...pts.values()], k = pinch.d / Math.max(10, Math.hypot(a[0] - b[0], a[1] - b[1])); SV.fov = Math.max(20, Math.min(150, pinch.fov * k)); SV.vfov = Math.max(20, Math.min(100, pinch.vfov * k)); return; }
        const dx = e.clientX - last[0], dy = e.clientY - last[1]; last = [e.clientX, e.clientY];
        const degPx = (SV.mode === "drag" ? SV.fov : SV.vfov) / Math.max(1, cv.clientWidth);
        if (SV.mode === "drag") { SV.az = rev(SV.az - dx * degPx); SV.alt = Math.max(-30, Math.min(89, SV.alt + dy * degPx)); }
        else SV.calib = rev(SV.calib + dx * degPx);
      });
      const up = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; const p = [...pts.values()][0]; if (p) last = p; };
      cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
      cv.addEventListener("wheel", e => { e.preventDefault(); const k = Math.exp(e.deltaY * 0.001); SV.fov = Math.max(20, Math.min(150, SV.fov * k)); SV.vfov = Math.max(20, Math.min(100, SV.vfov * k)); }, { passive: false });
      // tap a constellation name to make it the target
      cv.addEventListener("click", e => {
        if (!skyCache) return; const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        const B = SV.basis || dragBasis(), w = cv.clientWidth, h = cv.clientHeight, persp = B.persp;
        const scale = persp ? (h / 2) / Math.tan(SV.vfov * RAD / 2) : (w / 2) / (2 * Math.tan(SV.fov * RAD / 4));
        let best = null, bd = 28;
        for (const d of skyCache.cons) {
          const v = enu(d.ra, d.dec, skyCache.lst, skyCache.loc.lat);
          const X = v[0] * B.r[0] + v[1] * B.r[1] + v[2] * B.r[2], Y = v[0] * B.u[0] + v[1] * B.u[1] + v[2] * B.u[2], Z = v[0] * B.f[0] + v[1] * B.f[1] + v[2] * B.f[2];
          if (persp ? Z < 0.03 : Z < -0.6) continue;
          const k = persp ? scale / Z : 2 * scale / (1 + Z), dd = Math.hypot(w / 2 + X * k - x, h / 2 - Y * k - y);
          if (dd < bd) { bd = dd; best = d; }
        }
        if (best) { SV.focus = best; sfx.click(); }
      });
    }

    // =====================================================
    // 13. SPACE TELESCOPES AND THE STATION: an album of their landmark pictures (NASA, ESA, CSA, STScI, CXC, JPL-Caltech)
    //     A picture opens when the player reaches what it shows (u.v), reaches a stretch of the journey (u.z = zone index),
    //     or finds its constellation in the real sky (u.o) - whichever comes first. That is what pays the exploration points.
    //     To look at it, it is enough that the story has reached the year it was taken (2026-12-31, the user's wish).
    // =====================================================
    const SCOPES = [
      ["hubble", "허블"], ["chandra", "찬드라"], ["spitzer", "스피처"], ["kepler", "케플러"], ["tess", "테스"],
      ["jwst", "제임스 웹"], ["iss", "국제우주정거장"]
    ];
    const P_ = (id, scope, year, u, title, text, extra = {}) => Object.assign({ id, scope, year, u, title, text }, extra);
    // each photograph's credit, as its publisher asks it to be shown (NASA images; ESA/Hubble and ESA/Webb ones are CC BY 4.0)
    const PHOTO_CR = { sl9: "H. Weaver (JHU), T. Smith (STScI), NASA", hdf: "R. Williams (STScI), Hubble Deep Field Team, NASA", sombrero: "NASA, Hubble Heritage Team (STScI/AURA)",
      hudf: "NASA, ESA, S. Beckwith (STScI), HUDF Team", catseye: "NASA, ESA, HEIC, Hubble Heritage Team (STScI/AURA)", crab: "NASA, ESA, J. Hester, A. Loll (ASU)",
      m51: "NASA, ESA, S. Beckwith (STScI), Hubble Heritage Team (STScI/AURA)", antennae: "NASA, ESA, Hubble Heritage Team (STScI/AURA)-ESA/Hubble Collaboration",
      butterfly: "NASA, ESA, Hubble SM4 ERO Team", mystic: "NASA, ESA, M. Livio, Hubble 20th Anniversary Team (STScI)", pillars: "NASA, ESA, Hubble Heritage Team (STScI/AURA)",
      cxc_casa: "NASA/CXC/SAO", cxc_gc: "NASA/CXC/UMass/D. Wang et al.", ssc_orion: "NASA/JPL-Caltech/T. Megeath (University of Toledo)", ssc_trappist: "NASA/JPL-Caltech",
      kep_field: "NASA/Ames/JPL-Caltech", kep_186f: "NASA Ames/SETI Institute/JPL-Caltech", tess_sky: "NASA/MIT/TESS, Ethan Kruse (USRA)",
      jw_deep: "NASA, ESA, CSA, STScI", jw_cliffs: "NASA, ESA, CSA, STScI", jw_neptune: "NASA, ESA, CSA, STScI", jw_pillars: "NASA, ESA, CSA, STScI; J. DePasquale, A. Koekemoer, A. Pagan (STScI)",
      jw_uranus: "NASA, ESA, CSA, STScI; J. DePasquale (STScI)", jw_ring: "ESA/Webb, NASA, CSA, M. Barlow, N. Cox, R. Wesson", iss_shuttle: "NASA", iss_aurora: "NASA" };
    const ALBUM = [
      P_("sl9", "hubble", 1994, { v: "jupiter" }, L("슈메이커-레비 9 혜성의 조각들"), L("1994년 목성에 부딪치기 전, 목성의 중력에 부서진 혜성 조각 21개가 진주 목걸이처럼 늘어선 모습입니다. 그해 7월 조각들이 차례로 목성에 떨어지자 허블은 목성 대기에 남은 검은 충돌 자국도 찍었습니다.")),
      P_("hdf", "hubble", 1995, { z: 12 }, L("허블 딥 필드"), L("1995년 12월, 큰곰자리에서 아무것도 없어 보이는 하늘 한 점(보름달 지름의 약 12분의 1)을 열흘 동안 찍었더니 은하가 약 3,000개 나타났습니다. 우주가 은하로 가득하다는 것을 처음 눈으로 보여 준 사진입니다.")),
      P_("sombrero", "hubble", 2003, { v: "sombrero", o: "con-Vir" }, L("솜브레로 은하 (M104)"), L("밝게 부푼 중심부와 가장자리의 검은 먼지 띠가 챙 넓은 멕시코 모자를 닮은 은하입니다. 거리 약 2,900만 광년.")),
      P_("hudf", "hubble", 2004, { v: "cmb" }, L("허블 울트라 딥 필드"), L("화로자리의 작은 하늘을 2003~2004년에 모두 약 11일 노출해 은하 약 1만 개를 담았습니다. 가장 희미한 은하들은 우주가 태어난 지 수억 년밖에 안 되었을 때 떠난 빛입니다.")),
      P_("catseye", "hubble", 2004, { z: 11, o: "con-Dra" }, L("고양이 눈 성운"), L("죽어 가는 별이 수천 년에 걸쳐 벗어 던진 가스 껍질이 겹겹이 고리를 이룬 행성상 성운입니다. 거리 약 3,300광년.")),
      P_("crab", "hubble", 2005, { v: "crab", o: "con-Tau" }, L("게 성운"), L("1054년 중국 천문학자들이 기록한 초신성의 잔해입니다. 허블 사진 24장을 이어 붙인 모자이크로, 한가운데의 중성자별(게 펄서)은 1초에 약 30번 돕니다.")),
      P_("m51", "hubble", 2005, { v: "whirlpool", o: "con-CVn" }, L("소용돌이 은하 (M51)"), L("허블 15주년(2005년)에 공개되었습니다. 옆의 작은 은하(NGC 5195)가 끌어당기는 힘 때문에 나선팔이 또렷하게 드러났습니다. 거리 약 3,000만 광년.")),
      P_("antennae", "hubble", 2006, { v: "antennae", o: "con-Crv" }, L("더듬이 은하"), L("두 은하가 부딪치며 별이 폭발적으로 태어나는 모습입니다. 분홍빛 점들이 새로 생긴 거대한 별 무리입니다. 거리 약 4,500만 광년.")),
      P_("butterfly", "hubble", 2009, { z: 11, o: "con-Sco" }, L("나비 성운 (NGC 6302)"), L("2009년 마지막 수리 임무 때 단 새 카메라(WFC3)가 처음 공개한 사진 가운데 하나입니다. 날개처럼 퍼진 가스는 시속 약 95만 km로 날아가고 있습니다.")),
      P_("mystic", "hubble", 2010, { v: "carina", o: "con-Car" }, L("신비의 산 (용골자리 성운)"), L("허블 발사 20주년(2010년)에 공개된 사진입니다. 높이 약 3광년의 가스·먼지 기둥 꼭대기에서 갓 태어난 별이 양쪽으로 제트를 뿜고 있습니다.")),
      P_("pillars", "hubble", 2014, { v: "pillars" }, L("창조의 기둥 (독수리 성운)"), L("1995년 허블이 처음 찍어 가장 유명한 우주 사진이 되었고, 2014년 새 카메라(WFC3)로 다시 찍은 모습입니다. 기둥 끝의 가스 속에서 새 별이 태어나고 있습니다. 거리 약 6,500광년.")),
      P_("cxc_casa", "chandra", 1999, { z: 11, o: "con-Cas" }, L("카시오페이아 A"), L("1999년 찬드라가 첫 관측 대상으로 고른 초신성 잔해입니다. 그 첫 사진에서 한가운데의 중성자별이 처음 발견되었습니다. 약 340년 전에 터졌고 거리는 약 1만 1천 광년이며, 이 사진은 그 뒤 여러 해의 관측을 합친 것입니다.")),
      P_("cxc_gc", "chandra", 2002, { v: "sgrA", o: "con-Sgr" }, L("X선으로 본 우리은하 중심"), L("2002년 공개된 우리은하 중심부의 X선 모자이크입니다. 수백 개의 백색왜성·중성자별·블랙홀과 수백만 도의 가스구름이 보이고, 한가운데에 거대 블랙홀 궁수자리 A*가 있습니다.")),
      P_("ssc_orion", "spitzer", 2006, { v: "orion", o: "con-Ori" }, L("적외선으로 본 오리온 성운 주변"), L("먼지에 가려 보이지 않던 오리온 구름 속을 적외선으로 들여다본 사진입니다. 스피처는 이곳에서 행성이 생겨날 수 있는 원반을 가진 아기별 약 2,300개를 찾았습니다.")),
      P_("ssc_trappist", "spitzer", 2017, { v: "trappist" }, L("트라피스트-1의 일곱 행성 (상상도)"), L("2017년 스피처 관측으로 트라피스트-1 둘레를 도는 지구만 한 행성 7개가 확인되었습니다. 그중 3개는 물이 액체로 있을 수 있는 거리에 있습니다. 실제 사진이 아니라 관측 결과를 바탕으로 그린 그림입니다."), { art: 1 }),
      P_("kep_field", "kepler", 2009, { z: 7, o: "con-Cyg" }, L("케플러의 첫 시야"), L("2009년 케플러가 처음 찍은 전체 시야입니다. 백조자리와 거문고자리 사이 하늘이 검출기 42개에 나뉘어 담겼고, 이 가운데 별 약 15만 개의 밝기를 몇 년 동안 쉬지 않고 재어 행성을 찾았습니다.")),
      P_("kep_186f", "kepler", 2014, { z: 7 }, L("케플러-186f (상상도)"), L("2014년 발표된 케플러-186f는 별의 생명 가능 지대에서 처음 발견된 지구 크기 행성입니다. 거리 약 500광년. 실제 사진이 아니라 관측 결과를 바탕으로 그린 그림입니다."), { art: 1 }),
      P_("tess_sky", "tess", 2020, { z: 7 }, L("TESS가 2년 동안 본 하늘"), L("2018~2020년 TESS가 남쪽 하늘과 북쪽 하늘을 차례로 찍어 하늘의 약 75%를 담은 모자이크입니다. 이 2년 동안 외계 행성 후보를 2,000여 개 찾았습니다.")),
      P_("jw_deep", "jwst", 2022, { z: 13 }, L("웹의 첫 딥 필드 (SMACS 0723)"), L("2022년 7월 공개된 웹의 첫 사진입니다. 팔을 뻗어 든 모래알 하나만 한 하늘에 은하단과 그 뒤의 은하 수천 개가 담겼습니다. 활처럼 휘어진 은하들은 중력렌즈 때문입니다.")),
      P_("jw_cliffs", "jwst", 2022, { v: "carina", o: "con-Car" }, L("우주 절벽 (용골자리 성운)"), L("2022년 7월 첫 공개 사진 가운데 하나입니다. 적외선이 먼지를 뚫고 들어가, 그동안 숨어 있던 아기별 수백 개를 드러냈습니다.")),
      P_("jw_neptune", "jwst", 2022, { v: "neptune" }, L("해왕성과 고리"), L("2022년 웹이 찍은 해왕성입니다. 1989년 보이저 2호가 지나간 뒤 이렇게 선명한 해왕성 고리는 처음이었습니다.")),
      P_("jw_pillars", "jwst", 2022, { v: "pillars" }, L("적외선으로 다시 본 창조의 기둥"), L("2022년 웹이 적외선으로 찍은 창조의 기둥입니다. 허블 사진보다 먼지 뒤의 별이 훨씬 많이 보이고, 기둥 끝의 붉은 점들은 지금 태어나고 있는 별입니다.")),
      P_("jw_uranus", "jwst", 2023, { v: "uranus" }, L("천왕성과 고리"), L("2023년 웹이 찍은 천왕성입니다. 극지방의 밝은 구름 모자와 희미한 안쪽 고리들까지 보입니다.")),
      P_("jw_ring", "jwst", 2023, { v: "ring", o: "con-Lyr" }, L("고리 성운 (M57)"), L("2023년 웹이 찍은 거문고자리의 고리 성운입니다. 죽어 가는 별이 내뿜은 가스 껍질의 섬세한 구조가 드러났습니다. 거리 약 2,600광년.")),
      P_("iss_shuttle", "iss", 2011, { z: 0 }, L("우주왕복선이 도킹한 국제우주정거장"), L("2011년 5월, 지구로 돌아가던 소유스 우주선에서 찍은 사진입니다. 우주왕복선 인데버호가 정거장에 붙어 있는 모습을 밖에서 찍은 유일한 사진입니다.")),
      P_("iss_aurora", "iss", 2017, { z: 0 }, L("우주정거장에서 본 오로라"), L("2017년 국제우주정거장에서 내려다본 오로라입니다. 지구 대기 위로 초록빛 커튼이 펼쳐져 있습니다."))
    ];
    const scopeName = (id) => L((SCOPES.find(s => s[0] === id) || [id, id])[1]);
    const albumFor = (destId) => ALBUM.filter(p => p.u.v === destId);
    const albumOpen = (p) => !!(save.album && save.album[p.id]);   // collected: the points were paid
    const albumTaken = (p) => { const v = save.voy; if (!v) return false; if (v.act !== 1) return true; return new Date(Date.UTC(2000, 0, 1, 12) + voyClock() * 86400000).getUTCFullYear() >= p.year; };
    const albumSeen = (p) => albumOpen(p) || albumTaken(p);        // may be looked at
    function albumMet(p) {
      const u = p.u;
      if (u.v && save.visited.includes(u.v)) return true;
      if (u.z != null && save.ship.engine >= u.z) return true;
      if (u.o && save.obsCons && save.obsCons[u.o]) return true;
      return false;
    }
    function albumHint(p) {
      const u = p.u, parts = [L`이야기 속 ${p.year}년에 도달`];
      if (u.v && DEST_MAP[u.v]) parts.push(L`${DEST_MAP[u.v].name}에 도착`);
      if (u.z != null && ZONES[u.z]) parts.push(L`'${ZONES[u.z].name}' 구간 열기`);
      if (u.o && DEST_MAP[u.o]) parts.push(L`실제 하늘에서 ${DEST_MAP[u.o].name} 관측`);
      return parts.join(L(" 또는 "));
    }
    // open every picture whose condition is met; the first run on an old save opens them quietly
    function albumCheck() {
      if (!save.album || typeof save.album !== "object") { save.album = {}; save._albumQuiet = 1; }
      const fresh = [];
      for (const p of ALBUM) if (!save.album[p.id] && albumMet(p)) { save.album[p.id] = 1; fresh.push(p); }
      if (!fresh.length) { save._albumQuiet = 0; return; }
      if (!save._albumQuiet) {
        save.tp += 20 * fresh.length;
        toast(fresh.length === 1 ? L`망원경 사진 속 장소를 찾았어요: ${fresh[0].title} (탐사 포인트 +20)` : L`망원경 사진 속 장소 ${fresh.length}곳을 찾았어요 (탐사 포인트 +${20 * fresh.length})`);
      } else if (fresh.length) toast(L`관측 앨범이 생겼어요. 사진 ${fresh.length}장이 열려 있어요.`);
      save._albumQuiet = 0;
      if (ALBUM.every(albumOpen) && !save.albumDone) { save.albumDone = 1; save.tp += 500; setTimeout(() => toast(L("관측 앨범 완성! 탐사 포인트 +500")), 1800); }
      persistSave();
    }
    // ---- full-screen photo viewer: pinch or wheel to zoom, drag to move, double-tap to zoom in/out ----
    let PV = null;
    function photoViewer(src, caption) {
      if (!PV) {
        const el = document.createElement("div"); el.className = "pv"; el.hidden = true;
        el.innerHTML = `<img class="pv-img" alt="" draggable="false"><div class="pv-bar"><span class="pv-cap"></span><button type="button" class="pv-btn" data-z="-1" aria-label="${L("축소")}">−</button><button type="button" class="pv-btn" data-z="1" aria-label="${L("확대")}">+</button><button type="button" class="pv-btn pv-close" aria-label="${L("닫기")}">✕</button></div><div class="pv-hint">${L("두 손가락으로 확대 · 끌어서 이동 · 두 번 눌러 확대")}</div>`;
        document.body.appendChild(el);
        const img = el.querySelector(".pv-img"), st = { s: 1, x: 0, y: 0 }, pts = new Map();
        let pinch = null, drag = null, lastTap = 0;
        const W = () => el.clientWidth, H = () => el.clientHeight;
        // the photo's on-screen size at zoom 1 (fitted inside the screen)
        let media = img;   // the shown element: the <img>, or a canvas drawn by the caller
        const fit = () => { const iw = media.naturalWidth || media.width || 1, ih = media.naturalHeight || media.height || 1, k = Math.min(W() / iw, H() / ih); return [iw * k, ih * k]; };
        const clamp = () => {
          st.s = Math.max(1, Math.min(8, st.s)); const [fw, fh] = fit();
          const mx = Math.max(0, (fw * st.s - W()) / 2), my = Math.max(0, (fh * st.s - H()) / 2);
          st.x = Math.max(-mx, Math.min(mx, st.x)); st.y = Math.max(-my, Math.min(my, st.y));
        };
        const apply = () => { clamp(); const [fw, fh] = fit(); media.style.width = fw + "px"; media.style.height = fh + "px"; media.style.transform = `translate(-50%,-50%) translate(${st.x}px,${st.y}px) scale(${st.s})`; el.classList.toggle("zoomed", st.s > 1.01); };
        // zoom by k keeping the screen point (cx, cy) still
        const zoomAt = (k, cx, cy) => { const ns = Math.max(1, Math.min(8, st.s * k)), r = ns / st.s, ox = cx - W() / 2, oy = cy - H() / 2; st.x = ox - (ox - st.x) * r; st.y = oy - (oy - st.y) * r; st.s = ns; apply(); };
        el.addEventListener("pointerdown", e => {
          if (e.target.closest(".pv-bar")) return;
          el.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]);
          if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), s: st.s, cx: (a[0] + b[0]) / 2, cy: (a[1] + b[1]) / 2, x: st.x, y: st.y }; drag = null; }
          else if (pts.size === 1) drag = { x: e.clientX, y: e.clientY, sx: st.x, sy: st.y, moved: false };
        });
        el.addEventListener("pointermove", e => {
          if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]);
          if (pinch && pts.size >= 2) {
            const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2;
            const ns = Math.max(1, Math.min(8, pinch.s * d / Math.max(1, pinch.d))), r = ns / pinch.s, ox = pinch.cx - W() / 2, oy = pinch.cy - H() / 2;
            st.s = ns; st.x = ox - (ox - pinch.x) * r + (cx - pinch.cx); st.y = oy - (oy - pinch.y) * r + (cy - pinch.cy); apply();
          } else if (drag) {
            const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.hypot(dx, dy) > 6) drag.moved = true;
            st.x = drag.sx + dx; st.y = drag.sy + dy; apply();
          }
        });
        const up = e => {
          if (!pts.has(e.pointerId)) return; pts.delete(e.pointerId);
          if (pts.size < 2) pinch = null;
          if (pts.size === 1) { const [p] = [...pts.values()]; drag = { x: p[0], y: p[1], sx: st.x, sy: st.y, moved: true }; return; }
          if (pts.size === 0 && drag) {
            if (!drag.moved) {
              const now = performance.now();
              if (now - lastTap < 320) { if (st.s > 1.01) { st.s = 1; st.x = st.y = 0; apply(); } else zoomAt(2.5, e.clientX, e.clientY); lastTap = 0; }
              else lastTap = now;
            }
            drag = null;
          }
        };
        el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
        el.addEventListener("wheel", e => { e.preventDefault(); zoomAt(Math.exp(-e.deltaY * 0.0015), e.clientX, e.clientY); }, { passive: false });
        el.querySelectorAll(".pv-btn[data-z]").forEach(b => b.addEventListener("click", () => { sfx.click(); zoomAt(b.dataset.z > 0 ? 1.6 : 1 / 1.6, W() / 2, H() / 2); }));
        const close = () => { sfx.click(); el.hidden = true; };
        el.querySelector(".pv-close").addEventListener("click", close);
        document.addEventListener("keydown", e => { if (!el.hidden && e.key === "Escape") close(); });
        img.addEventListener("load", () => { st.s = 1; st.x = st.y = 0; apply(); });
        window.addEventListener("resize", () => { if (!el.hidden) apply(); });
        PV = { el, img, st, apply, setMedia: (m) => { if (media !== img && media !== m) media.remove(); media = m; } };
      }
      PV.el.querySelector(".pv-cap").textContent = caption || "";
      PV.st.s = 1; PV.st.x = PV.st.y = 0;
      PV.el.hidden = false;
      if (typeof src !== "string") {   // a canvas
        src.classList.add("pv-img"); PV.img.hidden = true; PV.setMedia(src); PV.el.insertBefore(src, PV.img); PV.apply(); return;
      }
      PV.setMedia(PV.img); PV.img.hidden = false;
      if (PV.img.getAttribute("src") !== src) PV.img.src = src; else PV.apply();
    }
    let alScope = "hubble", alIdx = 0;
    const alList = () => ALBUM.filter(p => p.scope === alScope);
    function albumRoot() {
      let el = document.getElementById("hubble-gal");
      if (el) return el;
      el = document.createElement("div"); el.id = "hubble-gal"; el.className = "hubble-gal"; el.hidden = true;
      el.innerHTML = `
        <header class="hg-top"><button id="hg-close" class="icon-btn" type="button" data-icon="back"></button><div><strong>${L("관측 앨범")}</strong><small id="hg-count" class="tnum"></small></div></header>
        <div id="hg-scopes" class="hg-scopes"></div>
        <div class="hg-stage"><img id="hg-img" alt=""><div id="hg-lock" class="hg-lock" hidden></div><button id="hg-prev" type="button" class="hg-nav" aria-label="${L("이전 사진")}">‹</button><button id="hg-next" type="button" class="hg-nav right" aria-label="${L("다음 사진")}">›</button></div>
        <div class="hg-text"><div class="hg-head"><strong id="hg-title"></strong><span id="hg-year" class="tnum"></span></div><p id="hg-desc"></p><button id="hg-go" type="button" class="btn ghost" hidden></button><small class="hg-credit" id="hg-credit"></small></div>
        <div id="hg-strip" class="hg-strip"></div>`;
      document.body.appendChild(el);
      if (typeof fillIcons === "function") fillIcons(el);
      el.querySelector("#hg-close").addEventListener("click", () => { sfx.click(); el.hidden = true; });
      el.querySelector("#hg-prev").addEventListener("click", () => { sfx.click(); showAlbum(alIdx - 1); });
      el.querySelector("#hg-next").addEventListener("click", () => { sfx.click(); showAlbum(alIdx + 1); });
      let sx = null; const st = el.querySelector(".hg-stage");
      st.addEventListener("pointerdown", e => { sx = e.clientX; });
      st.addEventListener("pointerup", e => {
        if (sx == null) return; const dx = e.clientX - sx; sx = null;
        if (Math.abs(dx) > 40) showAlbum(alIdx + (dx < 0 ? 1 : -1));
        else if (Math.abs(dx) < 8 && e.target.id === "hg-img") { const p = alList()[alIdx]; if (albumSeen(p)) { sfx.click(); photoViewer(`data/tex/hubble/${p.id}.jpg`, `${p.title} · ${scopeName(p.scope)} · ${LANG === "en" ? p.year : p.year + "년"} · ${L("사진: ")}${PHOTO_CR[p.id] || ""}`); } }
      });
      return el;
    }
    function albumScopes() {
      const el = albumRoot(), box = el.querySelector("#hg-scopes"); box.replaceChildren();
      for (const [id] of SCOPES) {
        const list = ALBUM.filter(p => p.scope === id), n = list.filter(albumSeen).length;
        const b = document.createElement("button"); b.type = "button"; b.className = "hg-scope" + (id === alScope ? " on" : "");
        b.textContent = `${scopeName(id)} ${n}/${list.length}`;
        b.addEventListener("click", () => { sfx.click(); alScope = id; alIdx = 0; albumScopes(); albumStrip(); showAlbum(0); });
        box.appendChild(b);
      }
      const all = ALBUM.filter(albumSeen).length; el.querySelector("#hg-count").textContent = L`사진 ${all}/${ALBUM.length} · 이야기 속에서 망원경이 찍으면 열려요`;
    }
    function albumStrip() {
      const strip = albumRoot().querySelector("#hg-strip"); strip.replaceChildren();
      alList().forEach((p, i) => {
        const b = document.createElement("button"); b.type = "button";
        if (albumSeen(p)) b.style.backgroundImage = `url(data/tex/hubble/${p.id}_s.jpg)`; else b.classList.add("locked");
        b.setAttribute("aria-label", albumSeen(p) ? p.title : L("잠긴 사진"));
        b.addEventListener("click", () => { sfx.click(); showAlbum(i); }); strip.appendChild(b);
      });
    }
    function showAlbum(i) {
      const el = albumRoot(), list = alList(), n = list.length; alIdx = ((i % n) + n) % n; const p = list[alIdx], open = albumSeen(p);
      const img = el.querySelector("#hg-img"); img.src = `data/tex/hubble/${p.id}.jpg`; img.alt = open ? p.title : "";
      img.classList.toggle("locked", !open);
      const lock = el.querySelector("#hg-lock"); lock.hidden = open; if (!open) lock.textContent = L`🔒 ${albumHint(p)}하면 열려요`;
      el.querySelector("#hg-title").textContent = open ? p.title : L("아직 열리지 않은 사진");
      el.querySelector("#hg-year").textContent = LANG === "en" ? String(p.year) : `${p.year}년`;
      el.querySelector("#hg-credit").textContent = open && PHOTO_CR[p.id] ? L("사진: ") + PHOTO_CR[p.id] : "";
      el.querySelector("#hg-desc").textContent = open ? p.text : L`${scopeName(p.scope)}이(가) ${p.year}년에 남긴 사진입니다. ${albumHint(p)}하면 볼 수 있어요.`;
      el.querySelectorAll("#hg-strip button").forEach((b, k) => b.classList.toggle("on", k === alIdx));
      const go = el.querySelector("#hg-go"), d = p.u.v && DEST_MAP[p.u.v] && isKnown(DEST_MAP[p.u.v]) ? DEST_MAP[p.u.v] : null;
      go.hidden = !d || !open;
      if (d && open) { go.textContent = L`게임 속 ${d.name}의 기록 보기`; go.onclick = () => { sfx.click(); el.hidden = true; openDetail(d); }; }
    }
    function openAlbum(scope, photoId) {
      albumCheck();
      const el = albumRoot(); el.hidden = false;
      if (scope) alScope = scope;
      if (photoId) { const ph = ALBUM.find(p => p.id === photoId); if (ph) alScope = ph.scope; }
      albumScopes(); albumStrip();
      showAlbum(Math.max(0, alList().findIndex(p => p.id === photoId)));
    }
    const openHubble = (photoId) => openAlbum("hubble", photoId);
    const hubbleFor = (destId) => albumFor(destId)[0] || null;
