# 아이폰 홈 화면 앱: 페이지가 상태 표시줄 높이만큼 짧게 깔려도(innerHeight 는 정상이라고 답해도) 화면 끝까지 채우는지
import asyncio, sys, pathlib
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2].as_uri() + '/'
async def main():
    bad = []
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        # name, innerHeight says, the page really is (viewport), when standalone, late = the page shrinks after launch
        for name, says, alone, late, want in (('답은 정상, 실제는 짧음', 956, 1, 0, 956), ('둘 다 짧음', 894, 1, 0, 956), ('켜진 뒤에 짧아짐', 956, 1, 1, 956), ('일반 사파리', 894, 0, 0, 894)):
            cx = await b.new_context(viewport={'width': 440, 'height': 956 if late else 894}, screen={'width': 440, 'height': 956}, locale='ko-KR'); pg = await cx.new_page()
            pg.on('pageerror', lambda e: bad.append(str(e)))
            await pg.add_init_script("Object.defineProperty(navigator,'standalone',{get:()=>%s});Object.defineProperty(window,'innerHeight',{get:()=>%d});Object.defineProperty(screen,'height',{get:()=>956});Object.defineProperty(screen,'width',{get:()=>440})" % ('true' if alone else 'false', says))
            await pg.goto(ROOT + 'index.html?debug'); await pg.wait_for_timeout(700)
            if late:
                await pg.evaluate("()=>window.addEventListener('resize',e=>{if(e.isTrusted)e.stopImmediatePropagation()},true)"); await pg.set_viewport_size({'width': 440, 'height': 894})
            await pg.wait_for_timeout(2600)
            r = await pg.evaluate("()=>{const q=s=>Math.round(document.querySelector(s).getBoundingClientRect().bottom);__so.openShop&&0;return [q('.dock5'),q('.app'),q('#space-bg'),document.getElementById('obs-canvas').clientHeight,getComputedStyle(document.documentElement).backgroundColor]}")
            await pg.evaluate("()=>document.getElementById('open-shop').click()"); await pg.wait_for_timeout(400)
            r.append(await pg.evaluate("()=>Math.round(document.querySelector('#shop-modal .sheet').getBoundingClientRect().bottom)"))
            ok = r[0] == r[1] == r[2] == r[5] == want and r[4] == 'rgb(0, 0, 0)'; print(name, r, 'OK' if ok else 'X')
            if not ok: bad.append([name, r])
            await cx.close()
        await b.close()
    print('실패' if bad else '통과', bad[:3]); sys.exit(1 if bad else 0)
asyncio.run(main())
