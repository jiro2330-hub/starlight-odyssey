# 발사 장면: 처음 한 번 안내, 두 번 터치로 다음 장면, 길어진 비행 · 탐사선 목록에서 지도로 갔다가 돌아오기
import asyncio, sys, os, pathlib
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2].as_uri() + '/'; SHOT = os.environ.get('SHOT')
async def main():
    bad, errs = [], []
    def ck(n, ok, i=''): print('OK ' if ok else '실패', n, i); bad.extend([] if ok else [n])
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        cx = await b.new_context(viewport={'width': 390, 'height': 844}, locale='ko-KR', has_touch=True, is_mobile=True); pg = await cx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(ROOT + 'index.html?debug&open&guide&story'); await pg.wait_for_timeout(4000)
        shot = lambda n: pg.screenshot(path=f'{SHOT}/lf_{n}.png') if SHOT else asyncio.sleep(0)
        async def two(): await pg.touchscreen.tap(195, 420); await pg.touchscreen.tap(195, 420)
        on = "()=>document.getElementById('launch-ov').classList.contains('show')"; ft = "()=>[window.__lxFt,window.__lxEnd]"
        go = "k=>{const v=__so.VOY_PROBES[k];window.__done=0;__so.playLaunch({name:v.name,date:'',p:v}).then(()=>window.__done=1)}"
        await pg.evaluate(go, 'mariner4'); await pg.wait_for_timeout(3500); await shot('안내')
        t0 = (await pg.evaluate(ft))[0]; ck('첫 발사 안내', await pg.evaluate("()=>!!document.querySelector('.lx-guide')") and not t0, t0)
        await two(); await pg.wait_for_timeout(300); ck('안내 중에는 안 넘어감', await pg.evaluate("()=>!!document.querySelector('.lx-guide')"))
        await pg.touchscreen.tap(*await pg.evaluate("()=>{const r=document.querySelector('.lx-guide button').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}")); await pg.wait_for_timeout(2200); a = await pg.evaluate(ft); ck('안내 뒤 시작', a[0] > 0.5, a)
        await pg.touchscreen.tap(195, 420); await pg.wait_for_timeout(700); b0 = await pg.evaluate(ft); ck('한 번은 안 넘어감', b0[0] < b0[1] - 8.4, b0)
        await two(); await pg.wait_for_timeout(500); c = await pg.evaluate(ft); ck('두 번: 탐사선 비행으로', c[1] - 8.5 < c[0] < c[1] - 6.5, c)
        if SHOT:
            for i, w in enumerate((1200, 1700, 1300, 1300)): await pg.wait_for_timeout(w); await shot(f'비행{i}')
        else: await pg.wait_for_timeout(800)
        await pg.evaluate("()=>0")
        ck('아직 비행 중', await pg.evaluate(on)); await two(); await pg.wait_for_timeout(500); ck('다시 두 번: 끝', not await pg.evaluate(on) and await pg.evaluate("()=>__done") == 1)
        await pg.evaluate(go, 'voyager2'); await pg.wait_for_timeout(3000); ck('안내는 한 번만', not await pg.evaluate("()=>document.querySelector('.lx-guide')")); await two(); await pg.wait_for_timeout(1500); await two(); await pg.wait_for_timeout(600)
        # 목록 → 지도 → 다른 탐사선 → 목록
        show = "i=>document.getElementById(i).classList.contains('show')"
        await pg.evaluate("()=>{document.getElementById('open-history').click();document.querySelector('#hist-tabs [data-h=probes]').click()}"); await pg.wait_for_timeout(900)
        await pg.evaluate("()=>{document.querySelector('#history-modal .sheet').scrollTop=400;const c=[...document.querySelectorAll('#hist-list .atlas-card')].find(x=>/보이저 2/.test(x.textContent));c.click()}"); await pg.wait_for_timeout(1200)
        await pg.evaluate("()=>document.getElementById('vh-map').click()"); await pg.wait_for_timeout(1800); await shot('지도')
        ck('지도가 바로 보임', not await pg.evaluate(show, 'history-modal') and not await pg.evaluate(show, 'vehicle-modal') and await pg.evaluate("()=>document.getElementById('map-screen').classList.contains('active')&&!document.getElementById('map-ret').hidden"))
        n0 = await pg.evaluate("()=>[document.getElementById('mr-name').textContent,document.querySelector('#map-info .mi-name').textContent]"); ck('고른 탐사선', n0[0] == n0[1] and '보이저 2' in n0[0], n0)
        seen = set()
        for i in range(40):
            await pg.evaluate("()=>document.getElementById('mr-next').click()"); await pg.wait_for_timeout(120); q = await pg.evaluate("()=>[document.getElementById('mr-name').textContent,document.querySelector('#map-info .mi-name').textContent]"); seen.add(q[0])
            if q[0] != q[1]: ck('다음 탐사선', q[0][:2] == q[1][:2], q)
            if q[0] == n0[0]: break
            if i == 3: await pg.wait_for_timeout(700); await shot('지도2')
        ck('다음 탐사선으로 한 바퀴', len(seen) > 10 and n0[0] in seen, len(seen))
        await pg.evaluate("()=>document.getElementById('mr-list').click()"); await pg.wait_for_timeout(600); await shot('목록'); ck('목록으로, 보던 자리', await pg.evaluate(show, 'history-modal') and await pg.evaluate("()=>document.querySelector('#history-modal .sheet').scrollTop") > 350)
        await pg.evaluate("()=>{document.querySelector('#history-modal [data-close]').click();document.getElementById('open-map').click()}"); await pg.wait_for_timeout(700); ck('평소 지도에는 단추 없음', await pg.evaluate("()=>document.getElementById('map-ret').hidden"))
        # 실제 흐름: 발사 뒤 지도에서 탐사선이 떠나는 모습, 두 번 터치로 끝
        await cx.close(); cx = await b.new_context(viewport={'width': 390, 'height': 844}, locale='ko-KR', has_touch=True, is_mobile=True); pg = await cx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(ROOT + 'index.html?debug&story'); await pg.wait_for_timeout(3000)
        await pg.evaluate("()=>{const S=__so,s=S.save;s.voy.seen.intro=1;let e=[];while(!e.some(x=>x.kind==='launch'&&x.e.p.key==='mariner4'))e=S.voyOnClear();window.__e=e;document.querySelectorAll('.show').forEach(x=>x.classList.remove('show'));S.voyLaunches(e)}"); await pg.wait_for_timeout(3500)
        await pg.evaluate("()=>document.querySelector('.lx-skip').click()"); await pg.wait_for_timeout(900); cl = "()=>{const c=__so.clockAnim;return [c.dur,(performance.now()-c.t0)/c.dur,__so.mapState.zoom]}"; q = await pg.evaluate(cl); await shot('떠남1'); await pg.wait_for_timeout(600); q2 = await pg.evaluate(cl); await shot('떠남2')
        ck('지도에서 떠나는 모습이 가까이 보임', q[0] == 3500 and q[1] < 0.9 and q[2] > 5, (q, q2)); await pg.touchscreen.tap(195, 330); await pg.touchscreen.tap(195, 330); await pg.wait_for_timeout(400); q = await pg.evaluate(cl); ck('지도도 두 번 터치로 끝', q[1] >= 1, q); await shot('떠남3')
        await b.close()
    ck('오류 없음', not errs, errs[:3]); print('실패' if bad else '통과', bad); sys.exit(1 if bad else 0)
asyncio.run(main())
