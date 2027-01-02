# 모두 열기(?open): 복사본 저장에서만 열리고 진짜 저장은 그대로 · 화면을 돌며 잠긴 것이 없는지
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
        ck('잠근 상태의 도감', '236/236' not in await pg.evaluate("()=>document.getElementById('atlas-count').textContent"))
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
        r = await pg.evaluate("()=>{const S=__so;return {n:S.SPINE.length,no:S.SPINE.filter(x=>!S.canReach(S.DEST_MAP[x.dest])).map(x=>x.key)}}"); ck('모든 곳에 갈 수 있음', not r['no'], r)
        async def lab(label, n):
            await pg.evaluate("([l,n])=>{const r=[...document.querySelectorAll('#lab-panel .lab-row')].find(r=>r.lastChild.textContent===l);r.firstChild.value=n;r.lastChild.click()}", [label, n]); await pg.wait_for_timeout(1800)
        await lab('이 레벨 하기', 42); ck('이야기 판 42', await pg.evaluate("()=>__so.cfg.sent&&__so.cfg.sent.id") == 'stephan'); await shot('42')
        await lab('이 레벨 하기', 7); ck('어려운 판 7', await pg.evaluate("()=>[__so.cfg.level,__so.cfg.moves]") == [7, 16], await pg.evaluate("()=>[__so.cfg.level,__so.cfg.moves]"))
        await lab('미지의 행성 가기', 15); q = await pg.evaluate("()=>[__so.save.voy.unk,__so.save.loc,__so.cfg.goals.length]"); ck('미지의 행성 15', q[0] == 14 and q[1] == 'unknown' and q[2] > 0, q); await shot('미지')
        for z in ('태양계 완주', '이웃 별 완주', '우리은하 완주', '엔딩'):
            await pg.evaluate("(z)=>[...document.querySelectorAll('#lab-panel button')].find(b=>b.textContent===z).click()", z); await pg.wait_for_timeout(2600); ck(z, await pg.evaluate("()=>!!document.querySelector('.st-btn')"))
            for _ in range(3): await pg.evaluate("()=>{const b=document.querySelector('.st-btn');b&&b.click()}"); await pg.wait_for_timeout(900)
        stuck = await pg.evaluate("""async()=>{const S=__so,o=[];for(const x of S.SPINE){try{S.save.loc=x.dest;S.save.level=x.key==='unknown'?1101:403;S.launchLevel({});for(let i=0;i<40&&!S.findPossibleMove();i++)await new Promise(r=>setTimeout(r,100));if(!S.cfg.goals.length||!S.findPossibleMove())o.push(x.key)}catch(e){o.push(x.key+':'+e.message)}}return o}"""); ck('모든 곳에서 판이 열림', not stuck, stuck[:8])
        await pg.evaluate("()=>document.getElementById('lab-btn').click()"); await pg.wait_for_timeout(400); await shot('실험실2')
        ck('진짜 저장은 그대로', await pg.evaluate(real) == r0); ck('오류 없음', not errs, errs[:3])
        print('실패' if bad else '통과', bad); await b.close()
    sys.exit(1 if bad else 0)
asyncio.run(main())
