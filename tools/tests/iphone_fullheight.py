# 아이폰 홈 화면 앱: iOS 가 창을 상태 표시줄만큼 짧게 주면(그 아래는 그릴 수 없음) 아래 버튼이 창 밖으로 밀려 잘리지 않는지, 나중에 창이 커지면 끝까지 따라가는지
import asyncio, sys, pathlib
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2].as_uri() + '/'
Q = """()=>{const b=s=>Math.round(document.querySelector(s).getBoundingClientRect().bottom), c=document.getElementById('obs-canvas');
 return {dock:b('.dock5'), btn:Math.max(...[...document.querySelectorAll('.dock5 .dock-btn')].map(e=>Math.round(e.getBoundingClientRect().bottom))), app:b('.app'), bg:b('#space-bg'), cv:b('#obs-canvas'),
 ratio:+(c.width/c.height/(c.clientWidth/c.clientHeight)).toFixed(2), short:document.documentElement.classList.contains('short'), back:getComputedStyle(document.documentElement).backgroundColor}}"""
async def main():
    bad = []
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        for name, w, full, h, says, alone in (('짧은 창', 402, 874, 812, 812, 1), ('짧은 창인데 높이는 다르게 답함', 402, 874, 812, 874, 1), ('꽉 찬 창', 402, 874, 874, 874, 1), ('작은 아이폰', 375, 667, 647, 647, 1), ('일반 사파리', 402, 874, 740, 740, 0)):
            cx = await b.new_context(viewport={'width': w, 'height': h}, screen={'width': w, 'height': full}, locale='ko-KR'); pg = await cx.new_page()
            pg.on('pageerror', lambda e: bad.append(str(e)))
            await pg.add_init_script("Object.defineProperty(navigator,'standalone',{get:()=>%s});%s" % ('true' if alone else 'false', '' if says == h else "Object.defineProperty(window,'innerHeight',{get:()=>%d});" % says))
            await pg.goto(ROOT + 'index.html?debug'); await pg.wait_for_timeout(2500)
            r = await pg.evaluate(Q); want_short = bool(alone and full - h > 36)
            ok = r['dock'] == r['app'] == r['bg'] == r['cv'] == h and r['btn'] <= h and r['short'] == want_short and r['back'] == 'rgb(0, 0, 0)' and abs(r['ratio'] - 1) < .03
            print(name, r, 'OK' if ok else 'X')
            if not ok: bad.append(name)
            if name == '짧은 창':
                await pg.screenshot(path='/tmp/short.png')
                await pg.evaluate("()=>document.getElementById('open-shop').click()"); await pg.wait_for_timeout(500)
                e = await pg.evaluate("()=>Math.round(document.querySelector('#shop-modal .sheet').getBoundingClientRect().bottom)"); print('  보급 창 아래끝', e)
                if e != h: bad.append('보급 창')
                await pg.reload(); await pg.wait_for_timeout(1500); await pg.set_viewport_size({'width': w, 'height': full}); await pg.wait_for_timeout(1500)
                r = await pg.evaluate(Q); ok = r['dock'] == r['cv'] == r['bg'] == full and not r['short'] and abs(r['ratio'] - 1) < .03; print('  창이 커진 뒤', r, 'OK' if ok else 'X')
                if not ok: bad.append('커진 뒤')
            await cx.close()
        await b.close()
    print('실패' if bad else '통과', bad[:4]); sys.exit(1 if bad else 0)
asyncio.run(main())
