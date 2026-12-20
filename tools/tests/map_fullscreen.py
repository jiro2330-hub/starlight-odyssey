import asyncio
from playwright.async_api import async_playwright
import pathlib as _pl
ROOT = _pl.Path(__file__).resolve().parents[2].as_uri() + '/'   # 저장소 폴더 (index.html 이 있는 곳)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg=await (await b.new_context(viewport={'width':400,'height':860},locale='ko-KR',device_scale_factor=2)).new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(ROOT+'index.html?debug'); await pg.wait_for_timeout(2500)
        await pg.evaluate("()=>document.getElementById('open-map').click()"); await pg.wait_for_timeout(3500)
        await pg.screenshot(path='w_map1.png')
        await pg.wait_for_timeout(4000)
        await pg.screenshot(path='w_map2.png')
        print(errs, await pg.evaluate("()=>{const b=document.getElementById('map-body');const g=document.getElementById('map-gl'),c=document.getElementById('map-canvas');return [g.width,g.height,g.clientWidth,g.clientHeight,c.width,c.height,c.clientHeight, g.style.cssText]}"))
        await b.close()
asyncio.run(main())
