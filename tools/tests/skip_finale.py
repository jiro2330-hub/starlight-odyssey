# 목표를 이룬 뒤 화면을 두 번 두드리면: 퍼즐 화면이 천천히 사라지고 결과로. 한 번은 안 넘어감, 목표 전에는 아무 일 없음, 점수는 그대로 셈
import asyncio, sys, time, pathlib
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2].as_uri() + '/'
OP = "()=>+getComputedStyle(document.getElementById('game-screen')).opacity"; RES = "()=>document.getElementById('result-modal').classList.contains('show')"
async def main():
    bad = []
    def ck(n, ok, i=''): print('OK ' if ok else '실패', n, i); bad.extend([] if ok else [n])
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        async def run(mode, lv=5):
            cx = await b.new_context(viewport={'width': 390, 'height': 844}, locale='ko-KR', has_touch=True, is_mobile=True); pg = await cx.new_page(); pg.on('pageerror', lambda e: bad.append(str(e)))
            await pg.goto(ROOT + 'index.html?debug'); await pg.wait_for_timeout(2500); await pg.evaluate("l=>{__so.save.level=l;__so.launchLevel({})}", lv); await pg.wait_for_timeout(2600)
            tap = lambda: pg.touchscreen.tap(195, 420)
            if mode == 'before': await tap(); await tap(); await pg.wait_for_timeout(500); ck('목표 전에는 두 번 두드려도 그대로', await pg.evaluate(OP) == 1); await cx.close(); return
            m = await pg.evaluate("()=>{const m=__so.state.movesLeft;for(const g of __so.state.goals)g.target=0;__so.onLevelClear();return m}"); t = time.time(); await pg.wait_for_timeout(700)
            if mode == 'one': await tap(); await pg.wait_for_timeout(900); ck('한 번은 안 넘어감', await pg.evaluate(OP) == 1); await tap(); await pg.wait_for_timeout(300); ck('느린 두 번도 안 넘어감', await pg.evaluate(OP) == 1)
            if mode == 'two':
                t = time.time(); await tap(); await tap(); ops = []
                for _ in range(5): ops.append(round(await pg.evaluate(OP), 2)); await pg.wait_for_timeout(180)
                ck('천천히 사라짐', ops[0] > 0.7 and any(0.15 < o < 0.85 for o in ops) and all(x >= y - 0.02 for x, y in zip(ops, ops[1:])), ops)
            while not await pg.evaluate(RES) and time.time() - t < 40: await pg.wait_for_timeout(60)
            d = time.time() - t; await pg.wait_for_timeout(2200); r = await pg.evaluate("()=>[__so.state.movesLeft,__so.state.score,document.getElementById('game-screen').className,document.getElementById('result-copy').textContent]")
            if mode == 'two':
                ck('결과까지', d < 4, round(d, 1)); ck('화면이 다시 켜져 있음', 'leaving' not in r[2], r); ck('남긴 이동 그대로', str(m) in r[3], (m, r[3]))
                await pg.evaluate("()=>{__so.save.level=6;__so.launchLevel({})}"); await pg.wait_for_timeout(1500); ck('다음 판이 보임', await pg.evaluate(OP) == 1 and not await pg.evaluate("()=>__so.state.fast"))
            await cx.close(); return d, r[1]
        await run('before'); a = [await run('one') for _ in range(2)]; z = [await run('two') for _ in range(4)]; print('그냥', a, '두 번', z)
        ck('더 빠름', max(x[0] for x in z) < min(x[0] for x in a)); await b.close()
    print('실패' if bad else '통과', bad[:5]); sys.exit(1 if bad else 0)
asyncio.run(main())
