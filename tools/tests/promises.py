# 약속 지키기 묶음: 별 계산, 불꽃놀이 세 발씩, 시즌·주가 바뀔 때 보상과 칩, 못 깨는 임무, 우주선 없는 엔진 안내, 창 닫기 버튼, 도구 첫 설명, 새총 속도, 낙하 겹침
import asyncio, sys, pathlib, json
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2].as_uri() + '/'
SHOT = pathlib.Path(__file__).resolve().parent / '_shots'; SHOT.mkdir(exist_ok=True)
CLOCK = """(()=>{const R=Date; let off=0; window.__shift=d=>{off+=d*864e5}; class D extends R{constructor(...a){a.length?super(...a):super(R.now()+off)} static now(){return R.now()+off}} window.Date=D})()"""
async def main():
    bad = []
    def chk(n, ok, v=''): print(n, v, 'OK' if ok else 'X'); (None if ok else bad.append(n))
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        cx = await b.new_context(viewport={'width': 390, 'height': 844}, locale='ko-KR'); pg = await cx.new_page(); pg.on('pageerror', lambda e: bad.append(str(e)))
        await pg.add_init_script(CLOCK); await pg.goto(ROOT + 'index.html?debug'); await pg.wait_for_timeout(2500); E = pg.evaluate
        # 1) stars come from the moves left before the fireworks, and those go three at a time
        for left, want in ((0.45, 3), (0.25, 2), (0.05, 1)):
            r = await E("""async(f)=>{document.querySelectorAll('.modal.show').forEach(m=>m.classList.remove('show'));__so.save.level=7;__so.save.streak=0;__so.launchLevel(7);await new Promise(r=>setTimeout(r,700));
              const tot=__so.state.movesLeft, L=Math.ceil(tot*f); __so.setMoves(L); const steps=[]; let last=L; const iv=setInterval(()=>{const m=__so.state.movesLeft;if(m!==last){steps.push(last-m);last=m}},15);
              const t=performance.now(); await __so.onLevelClear(); clearInterval(iv); return {tot,L,stars:__so.save.stars[7],steps,ms:Math.round(performance.now()-t)}}""", left)
            chk(f'별: {left}', r['stars'] == want and all(x <= 3 for x in r['steps']), r)
        # 2) the season and the week turn over
        r = await E("""()=>{const s=__so.save, P=__so.passState(); P.pts=200; P.free={1:1}; P.bought=true; const a={am:s.am,w:s.wallet,ch:s.subMoves}; const st=__so.subState(); st.paid={belt:9}; s.subMoves=500; s.streak=6; s.lastRes='fail'; window.__shift(28);
          __so.passState(); const b={am:s.am,w:s.wallet}; const pts=s.pass.pts; __so.passState(); const again=s.am; const c0=s.subMoves; __so.subState(); return {am:b.am-a.am,w:b.w-a.w,again:again-b.am,pts,c0,chips:s.subMoves}}""")
        chk('시즌이 바뀌면 안 받은 보상을 넣어 줌', r['am'] > 0 and r['w'] > 0 and r['again'] == 0 and r['pts'] == 0, r); chk('못 깬 단계 이동 환불', r['chips'] >= 390, r['chips'])
        await pg.wait_for_timeout(1500); r = await E("()=>[...document.querySelectorAll('#toast,.toast')].map(e=>e.textContent).join('|')"); chk('안내가 한 번에', '지난 시즌' in r and '이동' in r, r)
        r = await E("()=>{const s=__so.save,P=__so.passState();P.pts=500;P.bought=true;window.__shift(-28);const q=__so.passState();const o=[q.pts,q.bought];window.__shift(28);P.pts=0;P.bought=false;return o}"); chk('시계가 되돌아가도 패스 유지', r == [500, True], r)
        r = await E("()=>{const s=__so.save;s.level=30;document.getElementById('launch-btn').click();const c=__so.getLevelConfig(30,__so.DEST_MAP[s.loc]);return [document.getElementById('pre-stars').textContent,Math.ceil(c.moves*.4)]}"); chk('실패 뒤 별 기준', f'{r[1]}회' in r[0], r)
        # 3) missions: over 60 days nothing that cannot be done from where a new player stands
        r = await E("""()=>{const s=__so.save; s.voy.act=1; s.loc='earth'; s.level=3; const D=new Set(),W=new Set(); for(let i=0;i<60;i++){window.__shift(1); const m=__so.ensureMissions(); m.daily.forEach(x=>D.add(x.k)); W.add(m.weekly.k)} return [[...D],[...W]]}""")
        chk('못 깨는 임무 없음', 'rock' not in r[0] and not ({'newdest', 'setcard', 'rare'} & set(r[1])), r)
        r = await E("""()=>{const s=__so.save; const m=__so.ensureMissions(); m.weekly={k:'newdest',n:2,p:0,c:0}; return __so.ensureMissions().weekly.k}"""); chk('불가능해진 주간 임무는 다시 뽑음', r != 'newdest', r)
        # 4) before there is a ship nothing tells the player to buy an engine to get somewhere
        r = await E("""()=>{const s=__so.save; s.tp=5000; __so.openMap('solar'); __so.showMapInfo(__so.DEST_MAP.moon); return document.getElementById('map-info').textContent}"""); chk('지도: 우주선이 없다고 말함', '우주선이 아직 없어요' in r and '항속' not in r, r)
        # 5) every long sheet keeps its close button in view, 44 px
        await E("()=>__so.openLobby()")
        for sid, op in (('rank-modal', '__so.openRank()'), ('sub-modal', '__so.openSub()'), ('shop-modal', '__so.openShop("supply")'), ('pass-modal', '__so.openPass()'), ('history-modal', '__so.openHistory()')):
            await E("(o)=>{document.querySelectorAll('.modal.show').forEach(m=>m.classList.remove('show')); (0,eval)(o)}", op); await pg.wait_for_timeout(500)
            r = await E("""(id)=>{const m=document.getElementById(id); if(!m) return null; const s=m.querySelector('.sheet'); s.scrollTop=1e6; const x=m.querySelector('[data-close]').getBoundingClientRect(), q=s.getBoundingClientRect(), at=document.elementFromPoint(x.x+x.width/2,x.y+x.height/2); return {w:Math.round(x.width),h:Math.round(x.height),in:x.top>=q.top-1&&x.bottom<=innerHeight,hit:!!(at&&at.closest('[data-close]')),scroll:s.scrollTop}}""", sid)
            chk('닫기 버튼 ' + sid, bool(r) and r['w'] >= 44 and r['h'] >= 44 and r['in'] and r['hit'], r); await pg.screenshot(path=str(SHOT / f'sheet_{sid}.png'))
        # 6) the first press on gravity flip / drones explains, the second uses
        r = await E("""async()=>{document.querySelectorAll('.modal.show').forEach(m=>m.classList.remove('show')); const s=__so.save; s.toolSeen={}; s.tools.shuffle=2; __so.launchLevel(5); await new Promise(r=>setTimeout(r,1600)); const b=document.getElementById('tool-shuffle'), o=[];
          b.click(); o.push(s.tools.shuffle, document.getElementById('status-line').textContent); b.click(); o.push(s.tools.shuffle); await new Promise(r=>setTimeout(r,4000)); b.click(); o.push(s.tools.shuffle); return o}""")
        chk('도구 첫 설명', r[0] == 2 and '한 번 더' in r[1] and r[2] == 1 and r[3] == 0, r)
        # 7) falling tiles never overlap, whichever way they fall
        for lv, loc in ((5, 'earth'), (177, 'uranus'), (20, 'moon')):
            r = await E("""async([lv,loc])=>{const s=__so.save; s.voy.act=3; if(!s.visited.includes(loc))s.visited.push(loc); s.loc=loc; if(loc==='uranus') lv=177; let worst=0, n=0; s.level=lv; for(let k=0;k<3;k++){ __so.launchLevel(lv); await new Promise(r=>setTimeout(r,1500)); const m=__so.findPossibleMove(); if(!m) continue; let run=1;
              const f=()=>{const g=__so.grid; for(let r=0;r<8;r++)for(let c=0;c<8;c++){const t=g[r][c]; if(!t)continue; for(const [dr,dc] of [[1,0],[0,1]]){const u=(g[r+dr]||[])[c+dc]; if(!u||!(t.falling||u.falling))continue; const same=dr?Math.abs(t.x-u.x)<.05:Math.abs(t.y-u.y)<.05; if(!same)continue; const gap=dr?u.y-t.y:u.x-t.x; worst=Math.max(worst,1-gap)}} n++; if(run)requestAnimationFrame(f)}; f();
              await __so.trySwap(...m); run=0; } return {worst:+worst.toFixed(2),n,grav:__so.cfg.gravity||'down'}}""", [lv, loc]); chk(f'낙하 겹침 {loc}', r['worst'] < 0.2 and (loc != 'uranus' or r['grav'] != 'down'), r)
        # 8) a probe whose path data ends stays with the body it reached
        r = await E("""()=>{const out=[]; for(const [id,y] of [['hera',2027.5],['bepi',2028]]){const t=(y-2000)*365.25-(__so.JREF||window.ORBITS.jref); const w=__so.craftWorldAt(id,t), m=__so.worldPos(__so.DEST_MAP[id==='hera'?'didymos':'mercury']); out.push(w?+(Math.hypot(w[0]-m[0],w[2]-(m[2]||0))/__so.Space3D.r3(id==='hera'?'didymos':'mercury')).toFixed(2):null)} return out}"""); chk('헤라·베피콜롬보가 천체 곁에 남음', all(x and 1.2 < x < 1.7 for x in r), r)
        await b.close()
    print('실패' if bad else '통과', bad[:6]); sys.exit(1 if bad else 0)
asyncio.run(main())
