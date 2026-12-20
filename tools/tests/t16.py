import asyncio
from playwright.async_api import async_playwright
import pathlib as _pl
ROOT = _pl.Path(__file__).resolve().parents[2].as_uri() + '/'   # 저장소 폴더 (index.html 이 있는 곳)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        ctx=await b.new_context(viewport={'width':400,'height':860}, has_touch=True, is_mobile=True, device_scale_factor=2)
        pg=await ctx.new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append('PE '+str(e)))
        await pg.goto(ROOT+'index.html?debug'); await pg.wait_for_timeout(1500)
        await pg.evaluate("()=>{__so.save.ship.engine=13; for (const id of ['moon','mercury','venus','mars','jupiter','io','europa','ganymede','callisto','saturn','titan','rhea','enceladus']) __so.save.visited.push(id);}")
        await pg.wait_for_timeout(3000); await pg.screenshot(path='l_earth.png')
        for did in ['saturn','jupiter','moon']:
            await pg.evaluate(f"()=>{{__so.save.loc='{did}'; __so.openLobby();}}"); await pg.wait_for_timeout(3500)
            await pg.screenshot(path=f'l_{did}.png')
        await pg.evaluate("()=>__so.openMap()"); await pg.wait_for_timeout(2500); await pg.screenshot(path='l_map.png')
        print('errors', errs); await b.close()
asyncio.run(main())
