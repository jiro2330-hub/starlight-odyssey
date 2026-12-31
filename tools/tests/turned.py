# 폰을 눕혀도 게임 화면은 폰에 붙은 채 그대로인지: 크기, 배치, 손가락 자리, 목록 넘기기, 눕힌 채 시작하기
import asyncio, sys, pathlib, io, base64
from PIL import Image, ImageChops, ImageStat
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2].as_uri() + '/'; OUT = pathlib.Path('.')
LAY = """()=>{const o={};for(const e of document.querySelectorAll('body *')){if(e.closest('canvas,svg'))continue;const r=e.getBoundingClientRect();if(!r.width||!r.height)continue;const k=(e.id||e.className||e.tagName)+'';if(!(k in o))o[k]=[r.left,r.top,r.width,r.height].map(Math.round)}return o}"""
async def main():
    bad, errs = [], []
    def ck(n, ok, i=''):
        print('OK ' if ok else '실패', n, i if not ok else ''); bad.extend([] if ok else [n])
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        for W, H, lang in ((390, 844, 'ko-KR'), (320, 568, 'en-US'), (820, 1180, 'ko-KR')):
            cx = await b.new_context(viewport={'width': W, 'height': H}, locale=lang, has_touch=True, is_mobile=True, device_scale_factor=1); pg = await cx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); cdp = await cx.new_cdp_session(pg)
            async def hold(a, cut=0):   # a: 0 세움, 90·270 눕힘. cut: 브라우저 막대만큼 낮아진 화면
                w, h = (W, H) if not a else (H, W - cut)
                await cdp.send('Emulation.setDeviceMetricsOverride', {'width': w, 'height': h, 'deviceScaleFactor': 1, 'mobile': True, 'screenWidth': W, 'screenHeight': H, 'screenOrientation': {'type': 'portraitPrimary' if not a else 'landscapePrimary' if a == 90 else 'landscapeSecondary', 'angle': a}}); await pg.wait_for_timeout(1100)   # 검은 동안(약 0.5초)과 밝아지는 시간까지
            async def shot(): return Image.open(io.BytesIO(base64.b64decode((await cdp.send('Page.captureScreenshot', {'format': 'png'}))['data'])))
            def out(a, x, y, cut=0):   # 게임 안의 자리 → 유리 위의 자리
                w, h = H, W - cut; s = min(1, h / W); dx, dy = (x - W / 2) * s, (y - H / 2) * s; return (w / 2 + dy, h / 2 - dx) if a == 90 else (w / 2 - dy, h / 2 + dx)
            async def finger(pts):
                await cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': pts[0][0], 'y': pts[0][1]}]})
                for q in pts[1:]: await cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': q[0], 'y': q[1]}]}); await pg.wait_for_timeout(16)
                await cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
            await hold(0); await pg.goto(ROOT + 'index.html?debug'); await pg.wait_for_timeout(3500)
            await pg.evaluate("()=>{const S=__so;S.save.level=31;S.save.visited=['earth','moon']}")
            for nm, go in (('로비', "()=>__so.openLobby()"), ('상점', "()=>__so.openShop('supply')"), ('판', "()=>{document.querySelectorAll('.modal.show').forEach(m=>m.classList.remove('show'));__so.launchLevel({})}")):
                await hold(0); await pg.evaluate(go); await pg.wait_for_timeout(4500); a0 = await pg.evaluate(LAY); s0 = (await shot()).convert('RGB')
                n0 = await pg.evaluate("()=>{window.__rs=0;if(!window.__rl){window.__rl=1;addEventListener('resize',()=>__rs++)}return 0}")
                for a, cut in ((90, 0), (270, 0), (90, 50)):
                    await hold(a, cut); a1 = await pg.evaluate(LAY); dif = [k for k in a0 if k in a1 and max(abs(x - y) for x, y in zip(a0[k], a1[k])) > 2]; miss = [k for k in a0 if k not in a1]
                    ck(f'{W} {nm} {a} 배치 그대로', len(dif) <= 6 and len(miss) <= 3, (len(a0), [(k, a0[k], a1[k]) for k in dif[:5]], miss[:5]))
                    st = await pg.evaluate("()=>[innerWidth,innerHeight,document.getElementById('turn-back').classList.contains('show'),__rs]"); ck(f'{W} {nm} {a} 크기·안내 없음·다시 그리기 없음', st == [W, H, False, 0], st)
                    im = (await shot()).convert('RGB')
                    if not cut:
                        d = ImageStat.Stat(ImageChops.difference(im.rotate(-a, expand=True), s0)).mean; ck(f'{W} {nm} {a} 그림 그대로', max(d) < 14, d)
                    if W == 390: im.save(OUT / f'turned_{nm}_{a}_{cut}.png')
            # 손가락으로 천체 옮기기
            for a, cut in ((90, 0), (270, 0), (90, 50)):
                await hold(a, cut); await pg.wait_for_timeout(600)
                await pg.evaluate("async()=>{while(__so.state.busy)await new Promise(r=>setTimeout(r,60))}")
                m = await pg.evaluate("()=>{const S=__so,q=S.findPossibleMove(),R=document.getElementById('board-canvas').getBoundingClientRect(),P=o=>[R.left+R.width*(o.c+.5)/8,R.top+R.height*(o.r+.5)/8];return {n:S.state.movesLeft,q:q.map(P)}}")
                (x0, y0), (x1, y1) = (m['q'] * 2)[:2]; await finger([out(a, x0 + (x1 - x0) * k / 6, y0 + (y1 - y0) * k / 6, cut) for k in range(7)]); await pg.wait_for_timeout(1500)
                n = await pg.evaluate("()=>__so.state.movesLeft"); ck(f'{W} {a} {cut} 천체 옮기기', n == m['n'] - 1, (m, n))
            # 목록 넘기기와 단추 누르기
            for a, cut in ((90, 0), (270, 50)):
                await hold(0); await pg.evaluate("()=>{__so.openLobby();__so.openShop('supply')}"); await pg.wait_for_timeout(1500); await hold(a, cut)
                q = "()=>Math.max(0,...[...document.querySelectorAll('.modal.show, .modal.show *')].map(e=>e.scrollTop))"; can = await pg.evaluate("()=>[...document.querySelectorAll('.modal.show, .modal.show *')].some(e=>e.scrollHeight>e.clientHeight+20&&/auto|scroll/.test(getComputedStyle(e).overflowY))")
                await finger([out(a, W / 2, H * 0.75 - k * H * 0.04, cut) for k in range(11)]); await pg.wait_for_timeout(700); t = await pg.evaluate(q); ck(f'{W} {a} 상점 목록 넘기기', t > 20 or not can, (t, can))
                r = await pg.evaluate("()=>{const e=[...document.querySelectorAll('.modal.show button')].find(x=>x.closest('.sheet-head')&&x.offsetParent);if(!e)return null;const b=e.getBoundingClientRect();return [b.left+b.width/2,b.top+b.height/2]}")
                if r: await finger([out(a, *r, cut)]); await pg.wait_for_timeout(700)
                ck(f'{W} {a} 닫기 단추', bool(r) and await pg.evaluate("()=>!document.querySelector('.modal.show')"), r)
            # 캔버스 안 자리(offsetX), 가로 넘기기, 밤하늘 시간 막대
            for a, cut in ((90, 0), (270, 50)):
                await hold(a, cut)
                await pg.evaluate("()=>{const c=document.createElement('canvas');c.id='tp';c.style.cssText='position:fixed;left:40px;top:120px;width:200px;height:300px;z-index:99999;touch-action:none';c.addEventListener('pointerdown',e=>{window.__o=[e.offsetX,e.offsetY]});document.body.append(c);const d=document.createElement('div');d.id='tx';d.style.cssText='position:fixed;left:0;top:440px;width:300px;height:60px;overflow-x:auto;z-index:99999;scroll-snap-type:x mandatory';d.innerHTML='<div style=\"width:1500px;height:40px\"></div>';document.body.append(d)}")
                await finger([out(a, 40 + 30, 120 + 250, cut)]); o = await pg.evaluate("()=>__o"); ck(f'{W} {a} 캔버스 안 자리', abs(o[0] - 30) < 2 and abs(o[1] - 250) < 2, o)
                await finger([out(a, 260 - k * 15, 465, cut) for k in range(11)]); await pg.wait_for_timeout(500); x = await pg.evaluate("()=>document.getElementById('tx').scrollLeft"); ck(f'{W} {a} 가로 넘기기', x > 60, x)
                await pg.evaluate("()=>{const r=document.createElement('input');r.type='range';r.id='tr';r.min=0;r.max=100;r.value=10;r.style.cssText='position:fixed;left:20px;top:510px;width:240px;height:30px;z-index:99999';document.body.append(r)}")
                await finger([out(a, 45 + k * 15, 525, cut) for k in range(11)]); x = await pg.evaluate("()=>+document.getElementById('tr').value"); ck(f'{W} {a} 시간 막대', 60 < x < 90, x)
                await pg.evaluate("()=>['tp','tx','tr'].forEach(i=>document.getElementById(i).remove())")
            await cx.close()
        # 눕힌 채 시작
        cx = await b.new_context(viewport={'width': 844, 'height': 390}, locale='ko-KR', has_touch=True, is_mobile=True); pg = await cx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); cdp = await cx.new_cdp_session(pg)
        await cdp.send('Emulation.setDeviceMetricsOverride', {'width': 844, 'height': 390, 'deviceScaleFactor': 1, 'mobile': True, 'screenWidth': 390, 'screenHeight': 844, 'screenOrientation': {'type': 'landscapePrimary', 'angle': 90}})
        await pg.goto(ROOT + 'index.html?debug'); await pg.wait_for_timeout(3500); r = await pg.evaluate("()=>[innerWidth,innerHeight,document.getElementById('launch-btn').getBoundingClientRect().bottom<=innerHeight]"); ck('눕힌 채 시작', r == [390, 844, True], r); await pg.screenshot(path=str(OUT / 'turned_start.png'))
        await cdp.send('Emulation.setDeviceMetricsOverride', {'width': 390, 'height': 780, 'deviceScaleFactor': 1, 'mobile': True, 'screenWidth': 390, 'screenHeight': 844, 'screenOrientation': {'type': 'portraitPrimary', 'angle': 0}}); await pg.wait_for_timeout(700)
        r = await pg.evaluate("()=>[innerWidth,innerHeight,document.documentElement.classList.contains('turned'),document.getElementById('launch-btn').getBoundingClientRect().bottom<=innerHeight]"); ck('다시 세우기', r == [390, 780, False, True], r)
        await b.close()
    ck('오류 없음', not errs, errs[:3]); print('실패' if bad else '통과', bad); sys.exit(1 if bad else 0)
asyncio.run(main())
