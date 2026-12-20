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
        await pg.evaluate("()=>{const v=__so.save.voy;v.act=1;v.hi=40;v.launched={};for(const e of __so.VOY_HIST){if(e.kind==='L'&&e.at<=40)v.launched[e.p.key]=1};}")
        await pg.evaluate("()=>{document.getElementById('open-atlas').click()}"); await pg.wait_for_timeout(500)
        await pg.evaluate("()=>{__so.openHistory('probes')}"); await pg.wait_for_timeout(5000)
        await pg.screenshot(path='v98a.png')
        await pg.evaluate("()=>{__so.openHistory('rockets')}"); await pg.wait_for_timeout(8000)
        await pg.screenshot(path='v98b.png')
        await pg.evaluate("()=>{__so.openVehicle('rocket',__so.ROCKET.saturn5)}"); await pg.wait_for_timeout(1500)
        await pg.screenshot(path='v98c.png')
        await pg.evaluate("()=>{__so.openVehicle('probe',__so.VOY_PROBES.mariner4)}"); await pg.wait_for_timeout(1500)
        await pg.screenshot(path='v98d.png')
        await pg.evaluate("()=>document.getElementById('vh-map').click()"); await pg.wait_for_timeout(3500)
        await pg.screenshot(path='v98e.png')
        print('ERR',errs); await b.close()
asyncio.run(main())
