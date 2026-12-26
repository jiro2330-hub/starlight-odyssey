# 세로 전용 · 서브 퍼즐 화면이 작은 화면·영어·패드에서 잘리지 않음
import asyncio, sys, pathlib
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2].as_uri() + '/'
async def main():
    bad = []
    def ck(n, ok, i=''):
        print('OK ' if ok else '실패', n, i)
        if not ok: bad.append(n)
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        cx = await b.new_context(viewport={'width': 1366, 'height': 768}, locale='ko-KR'); pg = await cx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(ROOT + 'index.html', wait_until='commit'); await pg.wait_for_timeout(9000); f = pg.frames
        r = len(f) == 2 and await f[1].evaluate("()=>[innerWidth,innerHeight,!!document.getElementById('launch-btn'),document.getElementById('turn-back').classList.contains('show')]"); ck('컴퓨터: 가운데 세로 틀', bool(r) and r[0] < r[1] and r[2] and not r[3], r)
        await f[1].evaluate("()=>localStorage.setItem('up_probe','7')"); ck('저장이 이어짐', await pg.evaluate("()=>localStorage.getItem('up_probe')") == '7'); await cx.close()
        cx = await b.new_context(viewport={'width': 390, 'height': 844}, locale='ko-KR', has_touch=True, is_mobile=True); pg = await cx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); await pg.goto(ROOT + 'index.html'); await pg.wait_for_timeout(4000)
        s = "()=>document.getElementById('turn-back').classList.contains('show')"; a = [await pg.evaluate(s)]
        for v in ((844, 390), (390, 844)): await pg.set_viewport_size({'width': v[0], 'height': v[1]}); await pg.wait_for_timeout(700); a.append(await pg.evaluate(s))
        ck('폰: 눕혀도 안내가 나오지 않음(turned.py 참고)', a == [False, False, False], a); await cx.close()
        for W, H, lang in ((390, 844, 'ko-KR'), (320, 568, 'en-US'), (820, 1180, 'ko-KR')):
            cx = await b.new_context(viewport={'width': W, 'height': H}, locale=lang); pg = await cx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); await pg.goto(ROOT + 'index.html?debug&subweek'); await pg.wait_for_timeout(3500)
            r = await pg.evaluate("""async()=>{const S=__so,p=S.subPair(),st=S.subState();S.save.subMoves=55;st.done[p[1]]=3;st.stars[p[1]]={1:3,2:2,3:1};S.openSub(p[1]);await new Promise(r=>setTimeout(r,900));const q=s=>document.querySelector(s),R=e=>e.getBoundingClientRect(),c=R(q('.sc-card.sel')),g=R(q('#sub-go')),pa=q('#sub-path');
              return {mid:Math.abs((c.left+c.right)/2-innerWidth/2)<3,n:q('.sc-card.sel .sc-n').textContent,go:g.bottom<=innerHeight+1,cut:pa.scrollHeight-pa.clientHeight,wide:document.documentElement.scrollWidth-innerWidth,dots:document.querySelectorAll('#sub-dots .on').length}}""")
            ck(f'서브 퍼즐 화면 {W}', r['mid'] and '4' in r['n'] and r['go'] and r['cut'] <= 1 and r['wide'] <= 0 and r['dots'] == 3, r); await cx.close()
        ck('오류 없음', not errs, errs[:3]); print('실패' if bad else '통과', bad); await b.close()
    sys.exit(1 if bad else 0)
asyncio.run(main())
