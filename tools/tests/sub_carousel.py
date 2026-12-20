import asyncio
from playwright.async_api import async_playwright
import pathlib as _pl
ROOT = _pl.Path(__file__).resolve().parents[2].as_uri() + '/'   # 저장소 폴더 (index.html 이 있는 곳)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg=await (await b.new_context(viewport={'width':400,'height':860},locale='ko-KR',device_scale_factor=2)).new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(ROOT+'index.html?debug'); await pg.wait_for_timeout(3000)
        await pg.screenshot(path='w_home.png')
        await pg.evaluate("()=>{const s=__so.save; s.chips=500; __so.subState().done.capture=9; __so.subState().stars.capture={1:3,2:2,3:3,4:1,5:3,6:3,7:2,8:3,9:3}; }")
        await pg.evaluate("()=>{document.getElementById('sub-2').click()}"); await pg.wait_for_timeout(600)
        await pg.screenshot(path='w_sub.png')
        await pg.evaluate("()=>{document.getElementById('sub-go').click()}"); await pg.wait_for_timeout(800)
        await pg.screenshot(path='w_cap.png')
        await pg.evaluate("()=>{document.getElementById('sg-close').click()}"); await pg.wait_for_timeout(600)
        print(errs, await pg.evaluate("()=>document.getElementById('sub-modal').classList.contains('show')"))
        await b.close()
asyncio.run(main())
