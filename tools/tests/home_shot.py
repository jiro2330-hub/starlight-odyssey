import asyncio
from playwright.async_api import async_playwright
import pathlib as _pl
ROOT = _pl.Path(__file__).resolve().parents[2].as_uri() + '/'   # 저장소 폴더 (index.html 이 있는 곳)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        for loc,fn in (('ko-KR','v6_home_v3.png'),('en-US','v6_home_v3en.png')):
            pg=await (await b.new_context(viewport={'width':400,'height':860},locale=loc,device_scale_factor=2)).new_page(); errs=[]
            pg.on('pageerror',lambda e:errs.append(str(e)))
            await pg.goto(ROOT+'index.html?debug'); await pg.wait_for_timeout(3500)
            await pg.evaluate("()=>{__so.passAdd&&__so.passAdd(200)}"); await pg.wait_for_timeout(300)
            await pg.screenshot(path=fn); print(loc,errs, await pg.evaluate("()=>document.getElementById('launch-label').textContent+'|'+document.getElementById('launch-sub').hidden"))
        await b.close()
asyncio.run(main())
