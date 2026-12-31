# 아이폰처럼 크기가 먼저 바뀌고 각도는 늦게(또는 끝내) 알려 줄 때: 뒤집힌 화면이 보이지 않는지, 글자판이 떠도 눕힌 것으로 보지 않는지
import asyncio, sys, pathlib
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2].as_uri() + '/'
UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0 Mobile/15E148 Safari/604.1'
FAKE = "window.__o=0;Object.defineProperty(window,'orientation',{configurable:true,get:()=>__o});Object.defineProperty(screen,'orientation',{configurable:true,get:()=>({angle:(__o+360)%360,type:'',lock:null})})"
LOG = """()=>{window.__log=[];let last='';(function f(){const d=document.documentElement,s=[d.classList.contains('turning')?0:1,d.classList.contains('turned')?d.style.getPropertyValue('--t-a'):'0',innerWidth,innerHeight].join(' ');if(s!==last)__log.push(last=s);requestAnimationFrame(f)})()}"""
UP = '1 0 390 844'
CASES = [('왼쪽, 각도 늦음', [('size', 844, 390), (150, 90)], [UP, '1 -90deg 390 844']), ('오른쪽, 각도 늦음', [('size', 844, 390), (150, -90)], [UP, '1 90deg 390 844']),
         ('오른쪽, 각도 아주 늦음', [('size', 844, 390), (450, -90)], [UP, '1 90deg 390 844']), ('각도를 끝내 안 알려 줌', [('size', 844, 390)], [UP, '1 -90deg 390 844']),
         ('반대쪽으로 바로 뒤집음', [('size', 844, 390), (20, 90), (2000, -90)], [UP, '1 -90deg 390 844', '1 90deg 390 844']), ('눕혔다 세움', [('size', 844, 390), (20, -90), ('size', 390, 844), (20, 0)], [UP, '1 90deg 390 844', UP]),
         ('글자판이 떠서 낮아짐', [('size', 390, 330), ('size', 390, 844)], [UP, '1 0 390 330', UP])]
async def main():
    bad, errs = [], []
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        async def one(nm, seq, want):
            cx = await b.new_context(viewport={'width': 390, 'height': 844}, user_agent=UA, has_touch=True, is_mobile=True, locale='ko-KR'); pg = await cx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); c = await cx.new_cdp_session(pg)
            await pg.add_init_script(FAKE); await pg.goto(ROOT + 'index.html?debug'); await pg.wait_for_timeout(3000); await pg.evaluate(LOG); await pg.wait_for_timeout(200)
            for q in seq:
                if q[0] == 'size':
                    await c.send('Emulation.setDeviceMetricsOverride', {'width': q[1], 'height': q[2], 'deviceScaleFactor': 1, 'mobile': True, 'screenWidth': 390, 'screenHeight': 844, 'screenOrientation': {'type': 'portraitPrimary', 'angle': 0}})
                    if q is not seq[0] or len(seq) == 1: await pg.wait_for_timeout(1500)
                    elif '글자판' in nm: await pg.wait_for_timeout(1500)
                else:
                    await pg.wait_for_timeout(q[0]); await pg.evaluate("o=>{__o=o;dispatchEvent(new Event('orientationchange'))}", q[1])
                    if q is seq[-1] or seq[seq.index(q) + 1][0] == 'size': await pg.wait_for_timeout(1500)
            log = await pg.evaluate('()=>__log'); seen = [x for i, x in enumerate(y for y in log if y[0] == '1')]; seen = [x for i, x in enumerate(seen) if not i or x != seen[i - 1]]
            ok = seen == want and not ('글자판' in nm and any(x[0] == '0' for x in log)); print('OK ' if ok else '실패', nm, '' if ok else log)
            if not ok: bad.append(nm)
            if nm.startswith('왼쪽'):
                t = await pg.evaluate("()=>getComputedStyle(document.documentElement).webkitTextSizeAdjust"); print('OK ' if t == '100%' else '실패', '글자 크기 그대로', t); bad.extend([] if t == '100%' else ['글자 크기'])
            await cx.close()
        for i in range(0, len(CASES), 4): await asyncio.gather(*[one(*c) for c in CASES[i:i + 4]])
        await b.close()
    print('OK ' if not errs else '실패', '오류 없음', errs[:3]); print('실패' if bad or errs else '통과', bad); sys.exit(1 if bad or errs else 0)
asyncio.run(main())
