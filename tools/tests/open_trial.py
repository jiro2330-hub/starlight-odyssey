# 시험용 모두 열기(OPEN_TRIAL): 복사본 저장에서만 열리고 진짜 저장은 그대로 · 화면을 돌며 잠긴 것이 없는지
import asyncio, sys, os, pathlib
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2].as_uri() + '/'; SHOT = os.environ.get('SHOT')
async def main():
    bad = []
    def ck(n, ok, i=''):
        print('OK ' if ok else '실패', n, i)
        if not ok: bad.append(n)
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        cx = await b.new_context(viewport={'width': 390, 'height': 844}, locale='ko-KR'); pg = await cx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        real = "()=>localStorage.getItem('starlightOdysseySave_v5')"
        await pg.goto(ROOT + 'index.html?locked'); await pg.wait_for_timeout(2500)
        await pg.evaluate("()=>{const k='starlightOdysseySave_v5',s=JSON.parse(localStorage.getItem(k)||'{}');s.level=37;localStorage.setItem(k,JSON.stringify(s))}"); await pg.goto('about:blank'); await pg.goto(ROOT + 'index.html?locked'); await pg.wait_for_timeout(2500)
        ck('잠근 상태의 도감', '171/171' not in await pg.evaluate("()=>document.getElementById('atlas-count').textContent"))
        await pg.goto(ROOT + 'index.html?debug&open'); r0 = await pg.evaluate(real); await pg.wait_for_timeout(5000)
        ck('레벨은 이어짐', await pg.evaluate("()=>__so.save.level") == 37)
        async def shot(n):
            if SHOT: await pg.screenshot(path=f'{SHOT}/open_{n}.png')
        async def visit(js, sel, n):
            await pg.evaluate("()=>document.querySelectorAll('.modal.show').forEach(m=>__so.closeModal?__so.closeModal(m.id):m.classList.remove('show'))"); await pg.wait_for_timeout(300)
            await pg.evaluate(js); await pg.wait_for_timeout(1600); k = await pg.evaluate("(s)=>document.querySelectorAll(s).length", sel); ck(n, k == 0, k); await shot(n)
        await visit("()=>document.getElementById('open-atlas').click()", '#atlas-list .locked', '도감')
        await visit("()=>{document.getElementById('open-atlas').click();document.querySelector('#atlas-tabs [data-cat=con]').click()}", '#atlas-list .locked', '별자리')
        await visit("()=>{document.getElementById('open-history').click();document.querySelector('#hist-tabs [data-h=rockets]').click()}", '#hist-list .locked', '로켓')
        await visit("()=>{document.getElementById('open-history').click();document.querySelector('#hist-tabs [data-h=probes]').click()}", '#hist-list .locked', '탐사선')
        await visit("()=>{document.getElementById('open-history').click();document.querySelector('#hist-tabs [data-h=phen]').click()}", '#hist-list .locked', '현상')
        await visit("()=>{document.getElementById('open-shop').click();const t=document.querySelector('#shop-tabs [data-shop=ship]');t&&t.click()}", '#shop-modal .locked', '정비소')
        await visit("()=>document.getElementById('open-pass').click()", '#pass-list .lock', '항해패스')
        await visit("()=>document.getElementById('open-map').click()", '#map-screen .locked', '지도')
        await pg.evaluate("()=>{__so.save.loc='m87' in __so.DEST_MAP?'m87':'andromeda';document.getElementById('go-home').click()}"); await pg.wait_for_timeout(800)
        ck('실험실 단추', await pg.evaluate("()=>!!document.getElementById('lab-btn')"))
        await pg.evaluate("()=>{const x=[...document.querySelectorAll('#lab-panel button')].find(b=>/172/.test(b.textContent));x.click()}"); await pg.wait_for_timeout(2500)
        ck('레벨 바로 가기', await pg.evaluate("()=>__so.save.level") == 172); await shot('레벨')
        await pg.evaluate("()=>document.getElementById('lab-btn').click()"); await pg.wait_for_timeout(400); await shot('실험실')
        await pg.evaluate("()=>[...document.querySelectorAll('#lab-panel button')].find(b=>/전설/.test(b.textContent)).click()"); await pg.wait_for_timeout(1800)
        ck('전설 카드 보기', await pg.evaluate("()=>document.getElementById('legend-overlay').classList.contains('go')")); await shot('전설')
        ck('진짜 저장은 그대로', await pg.evaluate(real) == r0); ck('오류 없음', not errs, errs[:3])
        print('실패' if bad else '통과', bad); await b.close()
    sys.exit(1 if bad else 0)
asyncio.run(main())
