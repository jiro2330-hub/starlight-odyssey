# 발사 영상 여러 편을 이어서 틀어도 앞 영상의 탐사선·단이 무대에 남지 않는지 (보기: SHOT=폴더 를 주면 화면 저장)
import asyncio, sys, os, pathlib
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2].as_uri() + '/'
KEYS = ['falcon9', 'starship16', 'sputnik1', 'mariner2', 'voyager1', 'hubble', 'lucy', 'dart']   # plain, fairing, shuttle bay, and a first stage that comes home
async def main():
    bad = []; shot = os.environ.get('SHOT')
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        pg = await (await b.new_context(viewport={'width': 240, 'height': 420}, locale='ko-KR')).new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); await pg.goto(ROOT + 'index.html?debug&story'); await pg.wait_for_timeout(2500)
        await pg.evaluate("()=>document.querySelectorAll('.modal.show,.show#story-ov').forEach(m=>m.classList.remove('show'))")
        for i, k in enumerate(KEYS):
            ok = await pg.evaluate("""k=>{const e=__so.VOY_HIST.find(e=>e.p&&e.p.key===k);if(!e)return 0;window.__lxFt=0;window.__lxHold=0;window.__lxDt=0.12;window.__fin=0;__so.playLaunch({name:e.p.name,date:'',p:e.p}).then(()=>window.__fin=1);return 1}""", k)
            if not ok: print('없음', k); bad.append(k); continue
            await pg.wait_for_function("()=>window.__lxFt>0.3", timeout=60000)
            n0 = await pg.evaluate("()=>__so.lxExtra")
            if shot: await pg.evaluate("()=>{window.__lxHold=2}"); await pg.wait_for_timeout(1200); await pg.screenshot(path=f'{shot}/{i}a.png')
            await pg.evaluate("()=>{window.__lxHold=window.__lxEnd-1.4}")
            await pg.wait_for_function("()=>window.__lxFt>=window.__lxEnd-1.4", timeout=120000); await pg.wait_for_timeout(500)
            if shot: await pg.screenshot(path=f'{shot}/{i}b.png')
            n1 = await pg.evaluate("()=>__so.lxExtra"); print(k, '시작 때 남은 것', n0, '· 궤도에서', n1)
            if n0: bad.append(k)
            await pg.evaluate("()=>{window.__lxHold=0}"); await pg.wait_for_function("()=>window.__fin", timeout=60000)
        print('ERR', errs); print('실패' if bad else '통과', bad); await b.close()
    sys.exit(1 if bad or errs else 0)
asyncio.run(main())
