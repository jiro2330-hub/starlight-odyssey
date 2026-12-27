# 지도 돌리기: 위아래로 한 바퀴, 아래에서도 볼 수 있고, 수평 단추로 돌아옴 (태양계·이웃 별·우리은하·심우주)
import asyncio, sys, os, math, pathlib
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2].as_uri() + '/'; SHOT = os.environ.get('SHOT')
async def main():
    bad, errs = [], []
    def ck(n, ok, i=''): print('OK ' if ok else '실패', n, i); bad.extend([] if ok else [n])
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        for W, H in ((390, 844), (320, 568)):
            cx = await b.new_context(viewport={'width': W, 'height': H}, locale='ko-KR', has_touch=True, is_mobile=True); pg = await cx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); c = await cx.new_cdp_session(pg)
            await pg.goto(ROOT + 'index.html?debug&open'); await pg.wait_for_timeout(3000); await pg.evaluate("()=>document.getElementById('open-map').click()"); await pg.wait_for_timeout(2500); await pg.evaluate("()=>document.getElementById('mt-play').click()")
            async def drag(x0, y0, x1, y1, n=12):
                await c.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x0, 'y': y0}]})
                for i in range(1, n + 1): await c.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': x0 + (x1 - x0) * i / n, 'y': y0 + (y1 - y0) * i / n}]}); await pg.wait_for_timeout(16)
                await c.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); await pg.wait_for_timeout(350)
            st = "()=>{const m=__so.mapState;return [m.pitch,m.yaw,m.zoom,...m.target,m.targetH]}"; lo, hi = H * 0.3, H * 0.62
            for sc in ('solar', 'stars', 'galaxy', 'deep') if W == 390 else ('solar',):
                await pg.evaluate("s=>__so.openMap(s)", sc); await pg.wait_for_timeout(2500); s0 = await pg.evaluate(st); seen = []
                for i in range(6):
                    await drag(W * 0.4, hi, W * 0.4, lo); s = await pg.evaluate(st); seen.append(s[0])
                    if SHOT and W == 390 and i in (0, 1, 3): await pg.wait_for_timeout(700); await pg.screenshot(path=f'{SHOT}/mt_{sc}_{i}.png')
                ck(f'{W} {sc} 한 바퀴 넘게 돎', seen[-1] - s0[0] > 2 * math.pi and all(x < y for x, y in zip(seen, seen[1:])), [round(x, 2) for x in seen]); ck(f'{W} {sc} 자리는 그대로', all(math.isfinite(x) for x in s) and sum(abs(x - y) for x, y in zip(s[3:], s0[3:])) < 0.3, (s0, s))
                for y0, y1 in ((lo, hi),) * 3: await drag(W * 0.4, y0, W * 0.4, y1)
                await pg.evaluate("()=>document.getElementById('map-level').click()"); await pg.wait_for_timeout(1500); s = await pg.evaluate(st); ck(f'{W} {sc} 수평 단추', abs(s[0] - 1.05) < 0.01, s[0])
            r = await pg.evaluate("()=>{const a=[...document.querySelectorAll('.map-zoom .icon-btn')].filter(x=>!x.hidden).map(x=>x.getBoundingClientRect()),t=document.getElementById('map-time').getBoundingClientRect();return [a.length,Math.max(...a.map(q=>q.bottom)),t.top,a[0].width]}"); ck(f'{W} 단추가 시간 창과 안 겹침', r[1] <= r[2] or r[2] == 0, r)
            if SHOT: await pg.evaluate("()=>__so.openMap('solar')"); await pg.wait_for_timeout(2000); await pg.screenshot(path=f'{SHOT}/mt_btn_{W}.png')
            await cx.close()
        await b.close()
    ck('오류 없음', not errs, errs[:3]); print('실패' if bad else '통과', bad); sys.exit(1 if bad else 0)
asyncio.run(main())
