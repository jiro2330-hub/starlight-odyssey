# 첫 로딩 화면: 덜 그려진 홈을 가림 · 준비되면 저절로 넘어감 · 눌러서 넘기기 · 이야기는 그 뒤에 · 고장 나도 갇히지 않음 · 영어·작은 화면·패드
import asyncio, sys, os, re, pathlib
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2].as_uri() + '/'; SHOT = os.environ.get('SHOT')
UP = "()=>{const b=document.getElementById('boot');return !!b&&!b.classList.contains('off')&&document.elementFromPoint(innerWidth/2,innerHeight*.75).closest('#boot')===b}"
STORY = "()=>!!document.querySelector('[id*=story].show')"
async def main():
    bad = []
    def ck(n, ok, i=''):
        print('OK ' if ok else '실패', n, i)
        if not ok: bad.append(n)
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        async def page(w=390, h=844, lang='ko-KR', slow=0, broken=False, **k):
            cx = await b.new_context(viewport={'width': w, 'height': h}, locale=lang, **k); pg = await cx.new_page(); pg.errs = []; pg.on('pageerror', lambda e: pg.errs.append(str(e)))
            async def route(r):
                if broken and 'universe' in r.request.url: return await r.abort()
                if slow: await asyncio.sleep(slow)
                await r.continue_()
            if slow or broken: await pg.route('**/data/*.js', route)
            return pg
        async def gone(pg, ms):
            try: await pg.wait_for_function("()=>window.__boot&&window.__boot.over&&!document.getElementById('boot')", timeout=ms); return True
            except Exception: return False
        async def shot(pg, n):
            if SHOT: await pg.screenshot(path=f'{SHOT}/boot_{n}.png')
        async def plain():
            pg = await page(slow=1.5); await pg.goto(ROOT + 'index.html?boot', wait_until='commit'); await pg.wait_for_selector('#boot', state='attached')
            await pg.wait_for_timeout(700); ck('파일을 읽는 동안 홈을 가림', await pg.evaluate(UP)); await shot(pg, 'early')
            ck('저절로 넘어감', await gone(pg, 30000)); ck('홈이 다 그려진 뒤에 넘어감', await pg.evaluate("()=>{const c=document.querySelector('#observatory canvas');return !!c&&c.offsetWidth>0&&c.style.visibility!=='hidden'}")); await shot(pg, 'home')
            await pg.wait_for_timeout(60); ck('넘어가자마자 첫 이야기: 그 사이에 판을 시작할 수 없음', await pg.evaluate(STORY)); ck('오류 없음', not pg.errs, pg.errs[:3]); await pg.context.close()
        async def taps():
            pg = await page(slow=2); await pg.goto(ROOT + 'index.html?boot', wait_until='commit'); await pg.wait_for_selector('#boot', state='attached'); await pg.wait_for_timeout(300)
            await pg.mouse.click(195, 400); await pg.wait_for_timeout(300); ck('준비 전에 누르면 기다려 달라고 함', await pg.evaluate(UP) and '거의' in await pg.evaluate("()=>document.querySelector('#boot .tip').textContent")); ck('준비되면 넘어감', await gone(pg, 30000)); await pg.context.close()
        async def twice():
            pg = await page(); await pg.goto(ROOT + 'index.html?boot'); await pg.wait_for_selector('#boot.rdy', timeout=20000)
            for y in (640, 640, 700, 790): await pg.mouse.click(195, y); await pg.wait_for_timeout(110)
            await gone(pg, 5000); r = await pg.evaluate("()=>[...document.querySelectorAll('.show,.screen.active')].map(e=>e.id)"); ck('연달아 눌러도 뒤의 홈이 눌리지 않음', [x for x in r if x not in ('lobby-screen', 'toast', 'story-overlay')] == [], r); await pg.context.close()
        async def stuck():
            pg = await page(broken=True); await pg.goto(ROOT + 'index.html?boot', wait_until='load'); ck('게임 파일이 빠져도 갇히지 않음', await gone(pg, 20000), pg.errs[:1]); await pg.context.close()
        async def hang():   # one file never comes: after 25 s (the clock is moved on) a tap opens the page again
            pg = await page(); await pg.clock.install(); n = []
            async def never(r): n.append(1); await (asyncio.sleep(0) if len(n) == 1 else r.continue_())
            await pg.route('**/data/universe.js', never); await pg.goto(ROOT + 'index.html?boot', wait_until='commit'); await pg.wait_for_selector('#boot .bar', state='attached'); await pg.wait_for_timeout(500)
            await pg.clock.run_for(26000); ck('파일이 안 오면 다시 열기를 알려 줌', '다시 열어요' in await pg.evaluate("()=>document.querySelector('#boot .tip').textContent")); await shot(pg, 'slow')
            await pg.mouse.click(195, 400); await pg.wait_for_timeout(2500); ck('누르면 다시 열림', len(n) == 2, len(n)); await pg.context.close()
        async def sizes():
            for n, w, h, lang, k in [('ko', 390, 844, 'ko-KR', {}), ('en', 375, 667, 'en-US', {}), ('pad', 820, 1180, 'en-US', {}), ('calm', 390, 844, 'ko-KR', {'reduced_motion': 'reduce'})]:
                pg = await page(w, h, lang, **k); await pg.goto(ROOT + 'index.html?boot', wait_until='commit'); await pg.wait_for_selector('#boot .tip', state='attached')
                await pg.evaluate("()=>{window.stop()}"); await pg.wait_for_timeout(200); r = []
                for t in ([0] if n == 'calm' else [900, 2400, 4200, 7200]):
                    await pg.evaluate("t=>document.getElementById('boot').getAnimations({subtree:true}).forEach(a=>{a.pause();a.currentTime=t})", t); await shot(pg, f'{n}_{t}')
                    r += await pg.evaluate("""()=>[...document.querySelectorAll('#boot .lab b,#boot .lab span,#boot .name b,#boot .name span,#boot .tip')].filter(e=>{const g=document.createRange();g.selectNodeContents(e);const q=g.getBoundingClientRect();return q.width&&(q.left<4||q.right>innerWidth-4||q.bottom>innerHeight)}).map(e=>e.textContent)""")
                ck(f'글이 화면 안에 ({n})', not r, r)
                if lang == 'en-US': ck(f'영어에 한국어 없음 ({n})', not re.search('[가-힣]', await pg.evaluate("()=>document.getElementById('boot').textContent")))
                await pg.context.close()
        async def off():
            pg = await page(); await pg.goto(ROOT + 'index.html'); ck('다른 자동 검사에서는 바로 홈', await pg.evaluate("()=>!document.getElementById('boot')&&window.__boot.over")); await pg.context.close()
        for f in (plain, taps, twice, stuck, hang, sizes, off): await f()
        await b.close(); print('실패' if bad else '통과', bad)
    sys.exit(1 if bad else 0)
asyncio.run(main())
