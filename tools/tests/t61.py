import asyncio
from playwright.async_api import async_playwright
import pathlib as _pl
ROOT = _pl.Path(__file__).resolve().parents[2].as_uri() + '/'   # 저장소 폴더 (index.html 이 있는 곳)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg=await (await b.new_context(viewport={'width':390,'height':844}, has_touch=True)).new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(ROOT+'index_테스트용.html?debug'); await pg.wait_for_timeout(2500)
        far=await pg.evaluate("()=>{const d=__so.DESTS[__so.DESTS.length-1]; __so.startTravel(d); return [d.id,d.zi]}")
        await pg.wait_for_timeout(1500)
        print(far, await pg.evaluate("()=>[!!document.querySelector('.screen.active,#travel-screen:not([hidden])'), localStorage.getItem('starlightOdysseySave_v5'), Object.keys(localStorage)]"))
        await pg.screenshot(path='n61.png')
        await pg.evaluate("()=>document.getElementById('travel-skip').click()"); await pg.wait_for_timeout(3000)
        print(await pg.evaluate("()=>[__so.save.loc, JSON.parse(localStorage.getItem('starlightOdysseySave_v5_TEST')||'{}').loc]"))
        print(errs); await b.close()
asyncio.run(main())
