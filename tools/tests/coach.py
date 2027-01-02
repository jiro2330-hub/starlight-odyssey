# 처음 안내: 1판(밀기·목표·이동), 첫 홈, 2판(네 개 → 탐사선 누르기), 3판(도구), 건너뛰기, 이미 하던 사람에게는 안 나옴, 설정에서 다시 보기
import asyncio, sys, os, pathlib
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2].as_uri() + '/'; SHOT = os.environ.get('SHOT')
T = "()=>{const e=document.querySelector('#coach p');return e?e.textContent:''}"
async def main():
    bad, errs = [], []
    def ck(n, ok, i=''): print('OK ' if ok else '실패', n, i); bad.extend([] if ok else [n])
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        for W, H, lang in ((390, 844, 'ko-KR'), (320, 568, 'en-US')):
            cx = await b.new_context(viewport={'width': W, 'height': H}, locale=lang, has_touch=True, is_mobile=True); pg = await cx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); c = await cx.new_cdp_session(pg)
            n = [0]
            async def shot():
                n[0] += 1
                if SHOT: await pg.screenshot(path=f'{SHOT}/co_{W}_{n[0]:02d}.png')
            async def until(old='', t=16):
                for _ in range(t * 10):
                    s = await pg.evaluate(T)
                    if s and s != old: await pg.wait_for_timeout(450); return s
                    await pg.wait_for_timeout(100)
                return ''
            async def push():   # 손이 가리키는 대로
                h = await pg.evaluate("()=>{const e=document.querySelector('.co-hand'),x=parseFloat(e.style.left),y=parseFloat(e.style.top);return [x,y,e.classList.contains('tap')?0:parseFloat(e.style.getPropertyValue('--dx')),e.classList.contains('tap')?0:parseFloat(e.style.getPropertyValue('--dy'))]}")
                await c.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': h[0], 'y': h[1]}]})
                if h[2] or h[3]:
                    for i in range(1, 7): await c.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': h[0] + h[2] * i / 6, 'y': h[1] + h[3] * i / 6}]}); await pg.wait_for_timeout(16)
                await c.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
            fit = "()=>{const w=innerWidth,h=innerHeight,R=s=>document.querySelector(s).getBoundingClientRect(),t=R('.co-tx p'),k=R('.co-skip'),o=R('.co-hole');return t.left>=0&&t.right<=w&&t.top>=0&&t.bottom<=h&&(t.bottom<=o.top+1||t.top>=o.bottom-1)&&(k.top>=t.bottom-2||k.bottom<=t.top+2)&&k.height>=44&&(k.top>=o.bottom-3||k.bottom<=o.top+3)}"
            await pg.goto(ROOT + 'index.html?debug&tut'); await pg.wait_for_timeout(3000); await pg.evaluate("()=>{__so.save.met={off:1}}"); ck(f'{W} 첫 홈에서는 조용함', await pg.evaluate(T) == '')
            await pg.evaluate("()=>__so.launchLevel({})"); s = await until(); await shot(); ck(f'{W} 1판 밀기', bool(s) and await pg.evaluate(fit), s); m = await pg.evaluate("()=>__so.state.movesLeft"); await push()
            s2 = await until(s); await shot(); ck(f'{W} 1판 목표', bool(s2) and await pg.evaluate("()=>__so.state.movesLeft") == m - 1 and await pg.evaluate(fit), s2); await pg.touchscreen.tap(W / 2, H * 0.6)
            s3 = await until(s2); await shot(); ck(f'{W} 1판 이동', bool(s3) and await pg.evaluate(fit), s3); await pg.touchscreen.tap(W / 2, H * 0.6); await pg.wait_for_timeout(700); ck(f'{W} 1판 안내 끝', await pg.evaluate(T) == '')
            await pg.evaluate("()=>{__so.save.level=2;__so.openLobby()}"); s = ''
            for i in range(3): s1 = await until(s); await shot(); ck(f'{W} 홈 {i + 1}', bool(s1) and await pg.evaluate(fit), s1); s = s1; await pg.touchscreen.tap(W / 2, H * 0.5)
            await pg.wait_for_timeout(1500); ck(f'{W} 홈 안내는 한 번', await pg.evaluate(T) == '')
            await pg.evaluate("()=>__so.launchLevel({})"); s = await until(); await shot(); ck(f'{W} 2판 네 개', bool(s) and await pg.evaluate(fit), s); await push(); s2 = await until(s); await shot(); ck(f'{W} 2판 탐사선 누르기', bool(s2) and await pg.evaluate("()=>document.querySelector('.co-hand').classList.contains('tap')"), s2); m = await pg.evaluate("()=>__so.state.movesLeft"); await push(); await pg.wait_for_timeout(1500); ck(f'{W} 탐사선이 날아감', await pg.evaluate("()=>__so.state.movesLeft") == m - 1 and await pg.evaluate(T) == '')
            await pg.evaluate("()=>{__so.save.level=3;__so.launchLevel({})}"); s = await until(); await shot(); ck(f'{W} 3판 도구', bool(s) and await pg.evaluate(fit), s); await pg.touchscreen.tap(W / 2, H * 0.3); await pg.wait_for_timeout(500)
            await pg.evaluate("()=>{__so.save.level=5;__so.launchLevel({})}"); await pg.wait_for_timeout(4500); ck(f'{W} 5판에는 없음', await pg.evaluate(T) == '')
            await pg.evaluate("()=>{__so.openLobby();document.getElementById('set-tut').click();__so.save.met={off:1}}"); s = await until(); ck(f'{W} 설정에서 다시 보기', bool(s), s); await pg.evaluate("()=>document.querySelector('.co-skip').click()"); await pg.wait_for_timeout(1200); await pg.evaluate("()=>__so.launchLevel({})"); await pg.wait_for_timeout(4500); ck(f'{W} 그만 보기', await pg.evaluate(T) == '')
            await cx.close()
        cx = await b.new_context(viewport={'width': 390, 'height': 844}, locale='ko-KR'); pg = await cx.new_page(); await pg.goto(ROOT + 'index.html?debug'); await pg.wait_for_timeout(2500); await pg.evaluate("()=>{const s=__so.save;s.level=12;s.met={off:1};delete s.tut;__so.setMusic;localStorage.setItem('starlightOdysseySave_v5',JSON.stringify(s));window.stop()}"); await pg.goto('about:blank'); await pg.goto(ROOT + 'index.html?debug&tut'); await pg.wait_for_timeout(3000); await pg.evaluate("()=>__so.openLobby()"); await pg.wait_for_timeout(2500); a = await pg.evaluate(T); await pg.evaluate("()=>__so.launchLevel({})"); await pg.wait_for_timeout(4500); ck('하던 사람에게는 안 나옴', a == '' and await pg.evaluate(T) == '')
        await b.close()
    ck('오류 없음', not errs, errs[:3]); print('실패' if bad else '통과', bad); sys.exit(1 if bad else 0)
asyncio.run(main())
