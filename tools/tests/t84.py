import asyncio
from playwright.async_api import async_playwright
import pathlib as _pl
ROOT = _pl.Path(__file__).resolve().parents[2].as_uri() + '/'   # 저장소 폴더 (index.html 이 있는 곳)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg=await (await b.new_context(viewport={'width':400,'height':860},locale='ko-KR')).new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(ROOT+'index.html?debug'); await pg.wait_for_timeout(2500)
        await pg.evaluate("()=>{const s=__so.save; s.level=49; s.streak=3; s.lastRes='clear'; __so.launchLevel({})}"); await pg.wait_for_timeout(1500)
        await pg.screenshot(path='v84_shower.png')
        await pg.evaluate("()=>{__so.onLevelClear(); return 1}"); await pg.wait_for_timeout(1500)
        await pg.screenshot(path='v84_fire.png')
        for i in range(120):
            if await pg.evaluate("()=>document.getElementById('result-modal').classList.contains('show')"): break
            await pg.wait_for_timeout(500)
        await pg.wait_for_timeout(1500); await pg.screenshot(path='v84_res.png')
        print(await pg.evaluate("()=>[document.getElementById('result-copy').textContent, __so.save.streak, __so.state.movesLeft]"))
        print('ERR',errs); await b.close()
asyncio.run(main())
