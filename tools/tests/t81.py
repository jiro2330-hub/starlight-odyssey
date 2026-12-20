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
        await pg.evaluate("()=>{while(!__so.save.voy.launched.mariner4)__so.voyOnClear(); __so.voyOnClear(); __so.openMap('solar')}"); await pg.wait_for_timeout(2500)
        await pg.screenshot(path='v81_a.png')
        await pg.evaluate("()=>{__so.showMapInfo(__so.craft.mariner4.dest)}"); await pg.wait_for_timeout(600)
        print(await pg.evaluate("()=>document.getElementById('map-info').innerText"))
        await pg.evaluate("()=>{[...document.querySelectorAll('#map-info button')].find(b=>b.textContent.includes('가까이')).click()}"); await pg.wait_for_timeout(4000)
        await pg.screenshot(path='v81_b.png')
        print('ERR',errs); await b.close()
asyncio.run(main())
