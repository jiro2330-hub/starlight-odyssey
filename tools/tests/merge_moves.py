# 천체 키우기: 모아 둔 이동 횟수를 모든 단계가 함께 씀 · 다 쓰면 판이 저장되고 메인 퍼즐을 깨면 이어짐
import asyncio, sys, os, pathlib
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2].as_uri() + '/'
STEP = """async(n)=>{const S=__so,W=ms=>new Promise(r=>setTimeout(r,ms));let k=0,b=S.save.subMoves;const g=S.SG.game,D=[[1,0],[0,-1],[0,1],[-1,0]];
  for(let i=0;i<n&&!g.over&&S.save.subMoves>0;i++){const m=S.save.subMoves;for(const d of D){g.move(...d);if(S.save.subMoves<m)break}await W(135)}
  return {used:b-S.save.subMoves,left:S.save.subMoves,over:!!g.over,st:g.dbg.st()}}"""
async def main():
    bad = []; shot = os.environ.get('SHOT')
    def ck(name, ok, info=''):
        print('OK ' if ok else '실패', name, info)
        if not ok: bad.append(name)
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        for W, H, lang in ((390, 844, 'ko-KR'), (320, 568, 'en-US')):
            cx = await b.new_context(viewport={'width': W, 'height': H}, locale=lang); pg = await cx.new_page(); errs = []
            pg.on('pageerror', lambda e: errs.append(str(e))); await pg.goto(ROOT + 'index.html?debug'); await pg.wait_for_timeout(2500)
            async def pic(n):
                if shot: await pg.screenshot(path=f'{shot}/{W}_{n}.png')
            ck('처음 40번', await pg.evaluate("()=>__so.save.subMoves") == 40)
            await pg.evaluate("()=>{__so.save.subTut={merge:1};__so.openSub('merge')}"); await pg.wait_for_timeout(700); await pic(1)
            await pg.evaluate("()=>{document.querySelectorAll('.sc-card')[4].click()}"); await pg.wait_for_timeout(900)
            await pg.evaluate("()=>document.getElementById('sub-go').click()"); await pg.wait_for_timeout(500)
            r = await pg.evaluate(STEP, 12); ck('움직인 만큼만 줄어듦', r['used'] == 12 == r['st']['moves'] and r['left'] == 28, (r['used'], r['left'])); await pic(2)
            await pg.evaluate("()=>document.getElementById('sg-close').click()"); await pg.wait_for_timeout(700); await pic(3)
            ck('두고 온 단계가 가운데', '5' in await pg.evaluate("()=>document.getElementById('sub-go').textContent"))
            # another stage uses the same store
            await pg.evaluate("()=>{__so.closeModal&&__so.closeModal('sub-modal');__so.startSubGame('merge',9,{test:1})}"); await pg.wait_for_timeout(200)
            r2 = await pg.evaluate(STEP, 60); await pg.wait_for_timeout(300)
            msg = await pg.evaluate("()=>[document.getElementById('sg-msg').textContent,document.getElementById('sg-retry').hidden]")
            ck('다른 단계도 같은 횟수, 다 쓰면 멈춤', r2['left'] == 0 and not r2['over'] and msg[0] and not msg[1], (r2['used'], msg)); await pic(4)
            r3 = await pg.evaluate(STEP, 3); ck('0번이면 안 움직임', r3['used'] == 0)
            await pg.reload(); await pg.wait_for_timeout(2500)   # the app is closed and opened again
            await pg.evaluate("()=>__so.openSub('merge')"); await pg.wait_for_timeout(500); await pic(5)
            ck('다 쓴 화면의 단추', await pg.evaluate("()=>!document.getElementById('sub-go').disabled"), await pg.evaluate("()=>document.getElementById('sub-go').textContent"))
            g = await pg.evaluate("()=>{const a=__so.save.subMoves,r=__so.levelRewards(2,false),h=__so.levelRewards(3,true);return [a,r.slides,h.slides,__so.save.subMoves]}"); ck('메인 퍼즐을 깨면 늘어남', g == [0, 20, 35, 55], g)
            for n, was in ((5, r['st']), (9, r2['st'])):
                await pg.evaluate(f"()=>__so.startSubGame('merge',{n},{{test:1}})"); await pg.wait_for_timeout(200)
                s = await pg.evaluate("()=>__so.SG.game.dbg.st()"); ck(f'{n}단계 이어서', s == was, s['moves'])
            # a finished stage leaves no board behind; a stuck one starts over
            await pg.evaluate("()=>{const S=__so;S.save.subRun.merge[1]={t:[[3,0,0],[3,0,1]],holes:[],best:3,moves:5,undo:1};S.startSubGame('merge',1,{test:1})}"); await pg.wait_for_timeout(150)
            w = await pg.evaluate("async()=>{const S=__so,g=S.SG.game;g.move(0,-1);await new Promise(r=>setTimeout(r,1200));return [g.over,!S.save.subRun.merge[1],document.getElementById('sg-result').hidden]}"); ck('깨면 판을 비움', w == [True, True, False], w); await pic(6)
            await pg.evaluate("()=>{const S=__so,t=[];for(let r=0;r<4;r++)for(let c=0;c<4;c++)t.push([1+(r+c)%2,r,c]);S.save.subRun.merge[2]={t,holes:[],best:2,moves:9,undo:0};S.startSubGame('merge',2,{test:1})}"); await pg.wait_for_timeout(300)
            w = await pg.evaluate("()=>[__so.SG.game.over,!__so.save.subRun.merge[2],document.getElementById('sg-msg').textContent]"); ck('막힌 판', w[0] and w[1], w[2])
            await pg.evaluate("()=>document.getElementById('sg-retry').click()"); await pg.wait_for_timeout(200)
            ck('새 판', (await pg.evaluate("()=>__so.SG.game.dbg.st().moves")) == 0)
            # the weekly change keeps an unfinished climb and at most 300 moves
            w = await pg.evaluate("()=>{const S=__so,s=S.save;s.subMoves=900;s.sub={week:-5,v:12,done:{merge:4,capture:3},paid:{},stars:{merge:{1:3}}};const t=S.subState();return [s.subMoves,t.done,t.stars]}"); ck('주가 바뀔 때', w == [300, {'merge': 4, 'capture': 3}, {'merge': {'1': 3}}], w)
            ov = await pg.evaluate("()=>document.documentElement.scrollWidth-innerWidth"); ck('가로 넘침 없음', ov <= 0); ck('오류 없음', not errs, errs); await cx.close()
        # the normal weekly way: no chips asked, and clearing goes on to the next stage
        pg = await b.new_page(); await pg.goto(ROOT + 'index.html?debug&subweek'); await pg.wait_for_timeout(2500)
        w = await pg.evaluate("""async()=>{const S=__so,W=ms=>new Promise(r=>setTimeout(r,ms));S.save.chips=0;S.openSub('merge');await W(500);const t=document.getElementById('sub-go');const a=[t.disabled,t.textContent];t.click();await W(200);
          S.save.subRun.merge[1]={t:[[3,0,0],[3,0,1]],holes:[],best:3,moves:5,undo:1};S.startSubGame('merge',1,{});await W(150);S.SG.game.move(0,-1);await W(1500);const n=document.getElementById('sgr-next');const nx=[n.hidden,n.textContent];n.click();await W(300);return [a,nx,S.SG.n,S.save.chips,S.subState().done.merge]}""")
        ck('원래 방식', not w[0][0] and not w[1][0] and w[2] == 2 and w[3] == 0 and w[4] == 1, w)
        if os.environ.get('BOT'):
            for n in (1, 3, 5, 7, 9, 10):
                r = await pg.evaluate("""async(n)=>{const S=__so;let out=[];const st=window.setTimeout;window.setTimeout=(f,t,...a)=>t===120?st(f,0,...a):st(f,t,...a);
                  for(let k=0;k<4;k++){S.save.subMoves=1e6;delete S.save.subRun.merge[n];S.startSubGame('merge',n,{test:1});const g=S.SG.game;let i=0;while(!g.over&&i++<900){const m=S.save.subMoves;for(const d of [[1,0],[0,-1],[0,1],[-1,0]]){g.move(...d);if(S.save.subMoves<m)break}await new Promise(r=>st(r,3))}const s=g.dbg.st();out.push([s.best>=s.target,s.moves])}window.setTimeout=st;return out}""", n); print('봇', n, r)
        print('실패' if bad else '통과', bad); await b.close()
    sys.exit(1 if bad else 0)
asyncio.run(main())
