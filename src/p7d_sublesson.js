    // =====================================================
    // THE SAME TEACHING IN THE SUB-PUZZLES AND THE PHOTO MISSIONS (2027-01-02). The first time a sub-puzzle opens, its goal is shown and the
    // hand does one real turn with the player; a stage rule that turns up later (a lock, a meteor, a wormhole …) is taught on the stage where
    // it is met first. Nothing runs while something is being explained (SG.hold), and the piloting games run slowly while a hand shows them.
    // The flags are in save.met like the main puzzle's: g_<game> and g_<game>_<rule>, p_<what> for the photo missions.
    // =====================================================
    const SUB_RULES_A_STAGE = 2;
    const sgRect = (x, y, w, h) => { const R = $("sg-canvas").getBoundingClientRect(), a = Math.max(0, x), b = Math.max(0, y); return { left: R.left + a, top: R.top + b, width: Math.min(R.width, x + w) - a, height: Math.min(R.height, y + h) - b }; };
    const sgPt = (x, y) => { const R = $("sg-canvas").getBoundingClientRect(); return [R.left + x, R.top + y]; };
    const inSub = (g) => SG.game === g && !g.over && $("sub-game").classList.contains("show");
    // what this stage holds, the basics first. steps: as for coachStep (rect, hand, until); d.row: only on the list behind the button; d.when: taught when it comes
    function subLessons(g) {
      const D = g.dbg, a = D.at(), id = SG.id, out = []; if (!a) return out;
      const add = (key, name, steps, o) => out.push(Object.assign({ key: "g_" + id + (key ? "_" + key : ""), name: name || SUB_DEFS[id].name, steps }, o));
      const say = (text, rect) => ({ text, rect }), goalEl = () => elRect("sg-goal"), one = (key, name, text, rect, o) => add(key, name, [say(text, rect)], o);
      if (id === "merge") {
        const q = D.st(), cell = (r, c) => sgRect(a.x0 + c * a.cs, a.y0 + r * a.cs, a.cs, a.cs), dir = mergeDir(q), mid = [a.x0 + a.S / 2, a.y0 + a.S / 2], u = a.S * 0.26;
        add("", "", [
          { text: L("손가락 방향으로 밀어 보세요. 모두 함께 움직이고, 같은 천체끼리 부딪히면 하나로 커져요."), rect: () => sgRect(a.x0, a.y0, a.S, a.S), hand: () => [sgPt(mid[0] - dir[1] * u, mid[1] - dir[0] * u), sgPt(mid[0] + dir[1] * u, mid[1] + dir[0] * u)], until: () => D.st().moves !== q.moves },
          say(L("여기 적힌 천체를 만들면 성공이에요. 판이 꽉 차서 움직일 곳이 없으면 처음부터 해야 해요."), goalEl),
          say(L("한 번 밀 때마다 이동이 1씩 줄어요. 메인 퍼즐을 깨면 다시 모여요."), () => elRect("sg-meter"))]);
        if (q.holes.length) { const [r, c] = q.holes[0].split(",").map(Number); one("hole", L("블랙홀 칸"), L("천체가 지나갈 수 없는 칸이에요. 바로 앞에서 멈추니 벽처럼 쓰면 돼요."), () => cell(r, c), { crop: 1 }); }
        one("undo", L("되돌리기"), L("방금 민 것을 한 번 되돌려요. 판마다 한 번뿐이고, 쓰면 별이 하나 줄어요."), () => elRect("sg-act"), { row: 1 });
      } else if (id === "capture") {
        const G = a.geo, h = g.hint(1, 1), aim = h && [h.x1, h.y1], need = () => D.moves().some(p => Math.abs(p[0] - aim[0]) < 1 && Math.abs(p[1] - aim[1]) < 1), box = (r, c) => sgRect(G.x0 + c * G.cs, G.y0 + r * G.cs, G.cs, G.cs);
        add("", "", [
          say(L("왼쪽에서 나온 반물질이 관을 따라 오른쪽 덫까지 흐르면 성공이에요. 놓인 관을 하나도 빼지 말고 이어야 해요."), () => sgRect(G.x0 - 44, G.y0 - 8, a.S + 88, a.S + 16)),
          ...(aim && need() ? [{ text: L("이 관을 눌러 돌려 보세요. 길이 이어지는 쪽이 될 때까지 눌러요."), rect: () => sgRect(aim[0] - G.cs / 2, aim[1] - G.cs / 2, G.cs, G.cs), hand: () => [sgPt(aim[0], aim[1])], until: () => !need() }] : []),
          say(L("적게 돌릴수록 별을 많이 받아요. 이어진 관에는 불이 켜져요."), () => elRect("sg-rules"))]);
        const cap = a.cells.find(([r, c]) => [1, 2, 4, 8].includes(a.want[r][c]) && !a.lock[r][c]), lk = a.cells.find(([r, c]) => a.lock[r][c]);
        if (cap) one("cap", L("막다른 관"), L("끝이 하나뿐인 관이에요. 옆 관 쪽으로 돌려 여기에도 불이 켜져야 해요."), () => box(...cap), { crop: 1 });
        if (lk) one("lock", L("자물쇠 달린 관"), L("돌아가지 않는 관이에요. 이미 맞는 방향이니 여기에 맞춰 옆 관을 돌리세요."), () => box(...lk), { crop: 1 });
      } else if (id === "blocks") {
        const Q = D.Q, put = blocksPut(D), n0 = D.pieces(), cell = (r, c, w = 1, h = 1) => sgRect(a.x0 + c * a.cs, a.y0 + r * a.cs, a.cs * w, a.cs * h), find = (f) => { for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (D.on(r, c) && f(D.B[r][c])) return [r, c]; return null; }, all = () => sgRect(a.x0, a.y0, a.S, a.S);
        add("", "", [
          ...(put ? [{ text: L("조각을 끌어다 판에 놓아 보세요. 조각은 손가락보다 조금 위에 놓여요."), rect: () => sgRect(a.x0, a.y0, a.S, a.tray[0].y + a.tray[0].h - a.y0), hand: () => [sgPt(...put[0]), sgPt(...put[1])], until: () => D.pieces() !== n0 }] : []),
          say(L("가로나 세로 한 줄을 빈칸 없이 채우면 그 줄이 지워져요. 조각을 하나 놓을 때마다 이동이 1씩 줄어요."), () => cell(5, 0, 8)),
          say(L("여기 적힌 목표를 모두 채우면 성공이에요. 놓을 자리가 없으면 처음부터 해야 해요."), goalEl)]);
        const m = [...D.marks][0], r1 = find(v => v === -1), r2 = find(v => v === -2), dp = D.drop();
        if (Q.marks && m) one("mark", L("별 칸"), L("별이 있는 칸이 들어간 줄을 채워 지우면 별도 지워져요."), () => cell(...m.split(",").map(Number)), { crop: 1 });
        if (Q.rocks && r1) one("rock", L("소행성 조각"), L("이미 차 있는 칸으로 쳐요. 같은 줄의 나머지 칸을 채워 줄을 지우면 함께 치워져요."), () => cell(...r1), { crop: 1 });
        if (Q.hard && r2) one("hard", L("초록 조각"), L("한 번 지우면 보통 소행성 조각이 되고, 한 번 더 지워야 없어져요."), () => cell(...r2), { crop: 1 });
        if (Q.dbl) one("dbl", L("한 번에 두 줄"), L("조각 하나로 두 줄을 함께 지워야 해요. 두 줄을 한 칸씩만 남겨 두었다가 한꺼번에 채우세요. 이동도 돌려받아요."), goalEl);
        if (dp) one("drop", L("떨어지는 운석"), L("숫자만큼 조각을 놓으면 이 칸에 운석이 떨어져요. 떨어질 때 이 칸이 차 있으면 막을 수 있어요."), () => cell(...dp), { crop: 1 });
        if (Q.shape !== "full") one("shape", L("모양이 다른 판"), L("판이 있는 칸만 채우면 한 줄로 쳐요. 줄이 짧은 곳부터 노려 보세요."), all);
      } else if (id === "cons") {
        const n0 = D.done.size, e = D.edges().filter(k => !D.done.has(k)).map(k => k.split("-").map(Number)).map(([i, j]) => [D.pt(i), D.pt(j)]).sort((p, q) => Math.hypot(q[0][0] - q[1][0], q[0][1] - q[1][1]) - Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]))[0], sky = !!SG.opt.sky;
        add("", sky ? L("별자리 잇기") : "", [
          ...(sky ? [say(L("이 그림이 만들 별자리예요. 그림과 똑같이 별을 이으면 돼요."), () => sgRect(8, 6, 116, 106))] : []),
          ...(e ? [{ text: L("한 별에서 누른 채 옆 별까지 그어 보세요."), rect: () => sgRect(Math.min(e[0][0], e[1][0]) - 22, Math.min(e[0][1], e[1][1]) - 22, Math.abs(e[0][0] - e[1][0]) + 44, Math.abs(e[0][1] - e[1][1]) + 44), hand: () => [sgPt(...e[0]), sgPt(...e[1])], until: () => D.done.size > n0 }] : []),
          Object.assign(say(L("어디를 이을지 모르겠으면 힌트를 누르세요. 이을 선이 깜빡여요."), () => elRect("sg-act")), { skip: () => D.fin() })]);
      } else if (id === "lander") {
        const v = () => D.at(), s = D.s, b = v().btn, k = v().stick; let held = 0, slid = 0, last = 0;
        const spend = (on) => { const n = performance.now(), dt = last && n - last < 400 ? n - last : 0; last = n; return on ? dt : 0; };
        add("", "", [
          say(L("노란 착륙장 안에 살살 내려앉으면 성공이에요."), () => sgRect(...v().pad)),
          say(L("내려가는 빠르기예요. 바늘이 초록에 있을 때 땅에 닿아야 해요."), () => { const d = v().dial; return sgRect(d[0] - d[2], d[1] - d[2], d[2] * 2, d[2] * 2); }),
          { text: L("주 엔진을 누르고 있어 보세요. 떨어지는 속도가 줄고, 오래 누르면 다시 올라가요."), rect: () => sgRect(b.x, b.y, b.w, b.h), hand: () => [sgPt(b.x + b.w / 2, b.y + b.h / 2)], until: () => (held += spend(D.keys.has("E"))) > 700 },
          { text: L("이번에는 여기를 옆으로 밀어 보세요. 착륙장 쪽으로 움직여요."), rect: () => sgRect(k.x - k.r - 34, k.y - 34, k.r * 2 + 68, 68), hand: () => [sgPt(k.x, k.y), sgPt(k.x + Math.sign(D.padC - s.x) * k.r, k.y)], until: () => (slid += spend(Math.abs(k.v) > 0.2)) > 450 }]);
        one("fuel", L("연료"), L("엔진을 쓰는 만큼 줄어요. 떨어지면 속도를 줄일 수 없으니, 높은 곳에서는 짧게 끊어 누르세요."), () => elRect("sg-meter"), { row: 1 });
        const w = v(), all = () => sgRect(0, 0, w.w, w.btn.y - 20), R = { rock: [L("지나가는 돌"), L("부딪히면 밀려나고 연료가 7% 줄어요. 돌이 지나간 뒤에 내려가세요.")], canyon: [L("절벽"), L("절벽 사이로 내려가야 해요. 위에서 먼저 착륙장 바로 위로 옮긴 다음 내려가세요.")],
          devil: [L("먼지 회오리"), L("안에 들어가면 옆으로 밀려나요. 회오리가 비켜났을 때 내려가세요.")], ledge: [L("바위 선반"), L("내려앉는 곳이 아니에요. 비어 있는 쪽으로 돌아서 내려가세요.")] };
        for (const q of ["canyon", "rock", "devil", "ledge"]) if (w[q]) one(q, R[q][0], R[q][1], () => sgRect(...(v()[q] || v().pad)), { crop: 1 });
        if (D.Q.wind) one("wind", L("바람"), L("착륙선이 옆으로 조금씩 밀려요. 미는 방향과 반대로 살짝살짝 밀어 주세요."), all);
      } else if (id === "belt") {
        const s = D.s, M = D.M, W = a.w, H = a.h, gw = Math.min(170, (W - 40) / 2); let x0 = 0, held = 0, last = 0;
        const card = () => sgRect(W / 2 - Math.min(W / 2, 160), H * 0.27 - 62, Math.min(W, 320), 140), S = beltSprites(), art = (im) => () => im;
        add("", "", [
          say(L("연료와 미사일이에요. 10초쯤이면 떨어지니, 소행성을 부수면 나오는 파란 연료통과 주황 미사일 상자를 먹어 채우세요."), () => sgRect(8, 2, W - 16, 34)),
          say(L("우리 배의 선체예요. 부딪힐 때마다 한 칸씩 깨지고, 다섯 칸이 다 깨지면 끝나요."), () => sgRect(8, 34, 106, 30)),
          { text: L("배를 누르고 있으면 미사일이 나가요. 누른 채 옆으로 끌어 움직여 보세요."), rect: () => sgRect(0, H * 0.62, W, H * 0.38), hand: () => [sgPt(W * 0.35, H - 84), sgPt(W * 0.68, H - 84)], until: () => { const n = performance.now(); if (s.held) { if (!x0) x0 = s.tx; if (last) held += n - last; } last = n; return held > 500 && Math.abs(s.tx - x0) > 24; } }]);
        const B = { 1: [L("두 번 맞는 돌"), L("두 번 맞혀야 깨져요. 돌의 생김새를 보면 몇 번 맞혀야 하는지 알 수 있어요.")], 2: [L("모난 돌"), L("세 번 맞혀야 깨져요. 배 바로 위에 두고 계속 쏘세요.")], 3: [L("쇳덩이"), L("네 번 맞혀야 깨져요. 가까이 오기 전에 미리 쏘거나 옆으로 비키세요.")], 4: [L("가스 소행성"), L("한 번만 맞혀도 터지면서 가까운 돌까지 부숴요. 돌이 모였을 때 쏘세요.")],
          comet: [L("혜성"), L("화면 옆에서 세모가 깜빡이면 그쪽에서 나와 반대편 아래로 비스듬히 날아가요. 지나갈 길을 비켜 주세요.")], bin: [L("쌍둥이 소행성"), L("둘이 빙글빙글 돌며 내려와요. 하나를 깨면 남은 하나는 다른 쪽으로 흘러가요.")], wall: [L("돌 벽"), L("돌이 한 줄로 내려와요. 하나뿐인 틈으로 지나가거나, 쏘아서 길을 만드세요.")], moon: [L("작은 돌을 두른 소행성"), L("가운데 큰 돌을 깨면 둘레의 작은 돌이 배 쪽으로 날아와요. 깬 다음 바로 비키세요.")] };
        const look = M.split && M.look === 0 ? "split" : M.look; B.split = [L("쪼개지는 파편"), L("큰 파편은 두 번 맞혀 깨면 다시 작은 조각으로 쪼개져요. 깬 다음에도 조금 더 비켜 있으세요.")];
        if (B[look]) one("r" + look, B[look][0], B[look][1], card);
        const pic = { 1: 1, 2: 2, 3: 3, 4: 4 }, has = { 1: M.w[1], 2: M.w[2], 3: M.w[3], 4: M.gas, comet: M.comet, bin: M.bin, wall: M.wall, moon: M.moon, split: M.split };
        for (const q of Object.keys(has)) if (has[q] && String(look) !== q) one("r" + q, B[q][0], B[q][1], card, { row: 1, pic: pic[q] && S ? art(S[pic[q]]) : null });
        if (B[look] && pic[look] && S) out[out.length - 1].pic = art(S[pic[look]]);
        one("way", L("세 갈래 길"), L("세 가지 천체 가운데 하나를 골라 그 아래로 가세요. 무기가 세지거나 연료와 미사일이 가득 차요. 블랙홀은 무기가 두 단계 세지는 대신 선체가 한 칸 깨져요."), () => sgRect(0, s.way ? s.way.y - 62 : 0, W, 128), { when: () => s.way && s.way.y > Math.min(130, s.y * 0.35) && s.way.y < s.y - 60, pic: art(beltArt().way.nebula) });
      } else if (id === "sling") {
        const G = a.geo, ring = (x, y, r) => sgRect(G.X(x) - r * G.W, G.Y(y) - r * G.W, r * G.W * 2, r * G.W * 2), cw = $("sg-canvas").clientWidth, ch = $("sg-canvas").clientHeight, sh = D.dust.shot;
        let p = [G.X(a.start.x), G.Y(a.start.y)], q = null; if (sh) { const d = [-Math.cos(sh[0]) * sh[1] * G.W, -Math.sin(sh[0]) * sh[1] * G.W], in1 = (v, e, m) => Math.max(20 - Math.min(0, e), Math.min(m - 20 - Math.max(0, e), v)); p = [in1(p[0], d[0], cw), in1(p[1], d[1], ch)]; q = [p[0] + d[0], p[1] + d[1]]; }
        const used = D.state().used, near = a.planets[0];
        add("", "", [
          say(L("탐사선을 이 고리까지 보내면 성공이에요. 가는 길에 별 조각 3개를 모두 모으면 별 3개예요."), () => ring(...D.at().tgt, a.tr * 1.3)),
          say(L("행성 가까이 지나면 끌어당기는 힘 때문에 길이 휘어요. 부딪히면 실패예요."), () => ring(near[0], near[1], near[2] * 2.2)),
          ...(q ? [{ text: L("손가락을 따라 누른 채 끌었다가 놓아 보세요. 점선이 날아갈 길이고, 멀리 끌수록 빨라요."), rect: () => sgRect(Math.min(p[0], q[0], G.X(a.start.x)) - 24, Math.min(p[1], q[1], G.Y(a.start.y)) - 24, Math.max(p[0], q[0], G.X(a.start.x)) - Math.min(p[0], q[0], G.X(a.start.x)) + 48, Math.max(p[1], q[1], G.Y(a.start.y)) - Math.min(p[1], q[1], G.Y(a.start.y)) + 48), hand: () => [sgPt(...p), sgPt(...q)], hide: () => !!D.at().aim, until: () => D.state().used > used }] : [])]);
        if (D.Q.move) one("move", L("움직이는 목표"), L("고리가 위아래로 오가요. 탐사선이 닿을 때 고리가 있을 곳을 보고 쏘세요."), () => ring(...D.at().tgt, 0.16));
        if (a.rocks[0]) one("rock", L("떠도는 바위"), L("탐사선이 부딪히면 그 발사는 실패예요. 점선을 따라 도니 비켜 가는 길을 찾으세요."), () => ring(a.rocks[0][0], a.rocks[0][1], 0.06), { crop: 1 });
        if (a.hole) one("hole", L("웜홀"), L("한쪽으로 들어가면 다른 쪽으로 나와요. 빠르기와 방향은 그대로예요."), () => ring(a.hole[0].x, a.hole[0].y, 0.07), { crop: 1 });
        if (a.wind) one("wind", L("태양풍"), L("노란 띠 안에서는 옆으로 밀려요. 밀리는 만큼 반대쪽으로 겨누세요."), () => sgRect(0, G.Y(a.wind.y0), cw, (a.wind.y1 - a.wind.y0) * G.W), { crop: 1 });
        if (D.Q.boost) one("boost", L("가속"), L`날아가는 중에 화면을 누르면 탐사선이 더 빨라져요. 한 번 쏠 때 ${D.Q.boost}번 쓸 수 있어요.`, () => elRect("sg-meter"));
        if (a.sun) one("sun", L("가운데 별"), L("당기는 힘이 아주 세서 길이 크게 휘어요. 가까이 가면 부딪히니 멀리 돌아가세요."), () => ring(a.sun.x, a.sun.y, 0.09), { crop: 1 });
        if (a.cps[0]) one("ring", L("번호 고리"), L("목표에 닿기 전에 번호가 적힌 고리를 차례로 지나야 해요."), () => ring(a.cps[0].x, a.cps[0].y, a.cps[0].r), { crop: 1 });
      }
      return out;
    }
    // the way to push a merge board: one that joins two bodies if there is one, else any that moves something
    function mergeDir({ b, N }) {
      let any = [0, 1], found = null;
      for (const [dr, dc] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
        if (!(b[r][c] > 0)) continue; let y = r + dr, x = c + dc, free = 0; while (b[y] && b[y][x] === 0) { y += dr; x += dc; free++; }
        if (b[y] && b[y][x] === b[r][c]) return [dr, dc]; if (free && !found) found = [dr, dc];
      }
      return found || any;
    }
    // where a piece of the hand can go: [finger on the piece, finger where it is let go]; the spot with the most neighbours, so it looks sensible
    function blocksPut(D) {
      const a = D.geo(), T = D.tray(); let best = null, top = -1;
      T.forEach((p, i) => { if (p.used) return; const mr = Math.max(...p.cells.map(q => q[0])) + 1, mc = Math.max(...p.cells.map(q => q[1])) + 1;
        for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { if (!D.fits(p, r, c)) continue; let v = (i === 0 ? 0.5 : 0) + r * 0.05; for (const [y, x] of p.cells) for (const [j, k] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) { const Y = r + y + j, X = c + x + k; if (!D.on(Y, X) || D.B[Y][X]) v++; }
          if (v > top) { top = v; const t = a.tray[i]; best = [[t.x + t.w / 2, t.y + t.h / 2], [a.x0 + a.cs * (c + mc / 2), a.y0 + a.cs * (r + mr + 1.1)]]; } } });
      return best;
    }
    // called by startSubGame
    async function subLesson() {
      const g = SG.game, sleep = (ms) => new Promise(r => setTimeout(r, ms)); if (!coachOn() || met().off || !g.dbg || !g.dbg.at) return;
      if (subFree(SG.id) && save.subMoves <= 0) return; SG.hint = null;   // the guide takes the place of the small hand
      await sleep(350); while (inSub(g) && (!g.dbg.at() || sideways())) await sleep(120); if (!inSub(g)) return;
      const fresh = (d) => !met()[d.key] && !d.row, list = subLessons(g).filter(d => fresh(d) && !d.when), base = list.filter(d => d.key === "g_" + SG.id), rules = list.filter(d => d.key !== "g_" + SG.id).slice(0, SUB_RULES_A_STAGE);
      const show = async (d) => {
        for (const s of d.steps) {
          if (s.skip && s.skip() || subFree(SG.id) && save.subMoves <= 0) continue; SG.tell = s.until ? 0 : 1; SG.slow = s.until ? 0.4 : 1;
          const how = await coachStep(Object.assign({ lesson: 1, alive: () => inSub(g), tag: L`처음 나왔어요 · ${d.name}` }, s)); if (SG.game === g) { SG.tell = 0; SG.slow = 1; }
          if (how === "gone") return false; if (how === "skip") { met()[d.key] = 1; persistSave(); return null; }
        }
        met()[d.key] = 1; persistSave(); return true;   // only now: who leaves half way sees it again
      };
      for (const d of [...rules, ...base].sort((x, y) => base.includes(y) - base.includes(x))) { const r = await show(d); if (r === false) return; if (r === null) { for (const q of rules) met()[q.key] = 1; persistSave(); break; } }
      for (const d of subLessons(g).filter(d => fresh(d) && d.when)) { while (inSub(g) && (!d.when() || coachNow || SG.hold)) await sleep(60); if (!inSub(g) || await show(d) === false) return; }   // in the middle of a flight
    }
    // the list behind the button, for the sub-puzzle on the screen
    function subHow() {
      const g = SG.game; if (!g || g.over || coachNow) return; sfx.click(); const box = $("how-list"), cv = $("sg-canvas"), R = cv.getBoundingClientRect(), k = cv.width / R.width; box.replaceChildren();
      for (const d of subLessons(g)) {
        let pic = null; const im = d.pic && d.pic(), r = d.crop && d.steps[0].rect();
        if (im || r) { pic = document.createElement("canvas"); pic.width = pic.height = 112; const x = pic.getContext("2d"); if (im) x.drawImage(im, 0, 0, 112, 112); else { const s = Math.min(Math.max(r.width, r.height, 30), 130); x.fillStyle = "#0B1430"; x.beginPath(); x.roundRect(0, 0, 112, 112, 20); x.fill(); x.clip(); x.drawImage(cv, (r.left + r.width / 2 - s / 2 - R.left) * k, (r.top + r.height / 2 - s / 2 - R.top) * k, s * k, s * k, 0, 0, 112, 112); } }
        howRow(pic, d.name, d.steps.map(s => s.text).join("\n"));
      }
      openModal("how-modal");
    }

    // ---- the photo missions: lessons for lessonList() (p7c_lesson.js) ----
    // one line per kind of mission (PH.m.kind); a new kind adds its own here. add(key, name, tip, { cells, … }): see lessonShow
    const own1 = (o) => Object.assign({ goal: "mission", goalAt: 0, inside: (r, c) => frameAt(r, c) >= 0, cells: () => PH.n < 3 ? photoCells(PH.frames) : [], spot: () => PH.n < 3 ? photoCells(PH.frames) : [] }, o);
    const PHOTO_LESSONS = {
      line: (add) => add("p_line", L("신호 띠"), L("화성에서 온 숫자가 이 밝은 띠로 들어와요. 띠 안에서 맞추면 숫자가 색으로 바뀌어요. 한 번 움직일 때마다 띠가 옆으로 한 칸씩 가요."), own1({ say: L("밝은 띠 안에서 세 개를 맞춰 보세요.") })),
      flyby: (add) => add("p_flyby", L("지나가는 행성"), L("이 네모가 행성이에요. 커졌다 작아지며 오른쪽으로 지나가고, 되돌아오지 않아요. 가장 클 때 맞추면 빛이 2배예요."), own1({ say: L("네모 안에서 세 개를 맞춰 보세요.") })),
      mosaic: (add) => add("p_mosaic", L("사진 조각"), L("점선이 있는 빈칸을 맞추면 그 자리에 사진 조각이 붙어요. 붙은 칸은 다시 맞춰도 늘지 않으니 빈칸을 찾으세요."), own1({ cells: () => PH.n < 3 ? photoCells(PH.frames).filter(([r, c]) => !PH.got.has(K(r, c))) : [], say: L("점선이 있는 빈칸에서 세 개를 맞춰 보세요.") })),
      mirror: (add) => add("p_mirror", L("별빛"), L("금색 테두리의 천체가 별빛을 품고 있어요. 이 천체나 바로 옆을 맞추면 거울 한 조각이 맞춰져요. 여섯 조각마다 사진을 찍어요."), { goal: "mission", goalAt: 0, cells: () => { const at = []; for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) if (PH.stars.some(q => q.t === grid[r][c])) at.push([r, c]); return at; }, say: L("금색 테두리의 천체가 들어가게 세 개를 맞춰 보세요.") }),
      ray: (add) => add("p_ray", L("흰 줄"), L("우주를 떠도는 입자가 사진에 남긴 줄이에요. 이 칸을 맞추면 지워져요. 찍기 전에 지우세요."), { bonus: 1, cells: () => [...PH.rays.values()].map(q => [q.r, q.c]), say: L("흰 줄이 있는 칸에서 세 개를 맞춰 보세요.") }),
      pair: (add) => add("p_pair", L("두 네모"), L("네모가 둘이면 둘 다 빛을 가득 채워야 찍을 수 있어요. 덜 찬 쪽을 먼저 맞추세요."), { tell: 1, area: 1, cells: () => PH.frames.length > 1 ? photoCells(PH.frames) : [] }),
      drift: (add) => { add("p_drift", L("흘러가는 네모"), L("한 번 움직일 때마다 네모가 흰 화살표 쪽으로 한 칸 흘러가요. 다음에 올 자리를 보고 맞추세요."), { tell: 1, area: 1, cells: () => photoCells(PH.frames) });
        add("p_guide", L("길잡이별"), L("노란 고리가 있는 칸을 맞추면 네모가 세 번 동안 멈춰요."), { bonus: 1, cells: () => PH.guide ? [PH.guide] : [], say: L("노란 고리가 있는 칸에서 세 개를 맞춰 보세요.") }); },
      orbit: (add) => { add("p_orbit", L("지구에 가리는 시간"), L("네 번 움직이면 지구가 두 번 동안 앞을 가려요. 몇 번 남았는지는 판 아래에 나와요."), { tell: 1, area: 1, cells: () => PH.hid ? [] : photoCells(PH.frames) });
        add("p_hid", L("지구가 가렸을 때"), L("지금은 네모 안을 맞춰도 빛이 모이지 않아요. 이때 특수 블록을 만들어 두었다가 다시 보이면 쓰세요."), { tell: 1, area: 1, cells: () => PH.hid ? photoCells(PH.frames) : [] }); }
    };
    const photoCells = (F) => F.flatMap(([a, b, s, w = s]) => Array.from({ length: s * w }, (_, i) => [a + Math.floor(i / w), b + i % w]));
    const photoLit = () => !litNow() ? [] : photoCells(PH.frames).filter(([r, c]) => { const t = grid[r] && grid[r][c]; return t && t.kind === "gem" && !t.special && PHOTO_LIT[PH.n].includes(t.gemId); });
    function photoLessons(put) {
      const add = (key, name, tip, o) => put(key, name + ": " + tip, o);
      const own = PHOTO_LESSONS[PH.m.kind]; if (!hubbles(PH.m)) { own(add); add("p_shutter", L("셔터"), L("다 모으면 고리가 조여 와요. 금색 띠에 들어온 순간 화면을 누르세요. 놓치면 모은 것이 절반만 남고 퍼즐을 이어서 해요."), { row: 1, cells: () => [] }); return; }   // no filters on the other spacecraft
      add("p_frame", L("사진 네모"), L("이 네모 안에서 천체를 맞추면 카메라에 빛이 모여요. 네모 밖에서 맞추면 빛이 모이지 않아요."), { tell: 1, area: 1, goal: "mission", cells: () => PH.n < 3 ? photoCells(PH.frames.slice(0, 1)) : [] });
      add("p_lit", L("빛이 2배인 천체"), L("색 테두리를 두른 천체는 지금 필터와 맞아요. 이 천체를 맞추면 빛이 두 배로 모여요."), { goal: "mission", goalAt: 0, min: 20, inside: (r, c) => frameAt(r, c) >= 0, cells: photoLit, spot: () => PH.n < 3 ? photoCells(PH.frames.slice(0, 1)) : [], say: L("테두리를 두른 천체를 네모 안에서 세 개 맞춰 보세요."), after: L("빛이 100%가 되면 사진을 한 장 찍어요. 필터를 바꿔 가며 세 장을 찍으면 완성이에요.") });
      if (own) own(add);
      add("p_filter", L("필터 바꾸기"), L("한 장을 찍을 때마다 필터와 네모 자리가 바뀌어요. 이제 다른 천체가 빛을 두 배로 모아요."), { tell: 1, area: 1, cells: () => PH.n > 0 && PH.n < 3 && performance.now() - PH.t0 > 1500 ? photoCells(PH.frames.slice(0, 1)) : [] });
      add("p_shutter", L("셔터"), L("빛이 가득 차면 고리가 조여 와요. 금색 띠에 들어온 순간 화면을 누르세요. 놓치면 빛이 절반만 남고 퍼즐을 이어서 해요."), { row: 1, cells: () => [] });
    }
    // the first shutter: the ring stands still inside the band while it is explained, then up to three falls that cost nothing
    async function shutterLesson(f, line) {
      f.still = 1; const c0 = cfg, on = () => inGame(c0) && PH && PH.focus === f; await new Promise(r => setTimeout(r, 420)); if (!on()) return;
      const at = { r: FIND_AT[0], c: FIND_AT[1] }, how = await coachStep({ lesson: 1, alive: on, tag: L`처음 나왔어요 · ${L("셔터")}`, text: L("파란 고리가 바깥에서 조여 와요. 지금처럼 금색 띠 안에 들어온 순간 화면을 누르면 찰칵! 먼저 연습해 봐요."), rect: () => cellRect(at, { r: at.r + FIND_AT[2] - 1, c: at.c + FIND_AT[2] - 1 }) });
      if (how === "gone" || !on()) return; met().p_shutter = 1; persistSave(); f.t0 = performance.now() + 500; f.T = f.base * (how === "skip" ? 1 : 1.25);
      if (how !== "skip") { f.tries = 3; line.textContent = L("연습이에요. 고리가 금색에 들어올 때 탁!"); } f.still = 0;
    }
