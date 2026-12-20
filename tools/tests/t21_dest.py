import asyncio, sys
from playwright.async_api import async_playwright
import pathlib as _pl
ROOT = _pl.Path(__file__).resolve().parents[2].as_uri() + '/'   # 저장소 폴더 (index.html 이 있는 곳)
TS=[0.05,0.13,0.22,0.32,0.385,0.5,0.65,0.745,0.84,0.97]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        ctx=await b.new_context(viewport={'width':400,'height':860}, has_touch=True, is_mobile=True, device_scale_factor=2)
        pg=await ctx.new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append('PE '+str(e)))
        await pg.goto(ROOT+'index.html?debug'); await pg.wait_for_timeout(2500)
        await pg.evaluate("()=>{const s=__so.save; s.ship.engine=int=13; s.ship.tank=3; for (const id of ['moon','mars','jupiter']) s.visited.push(id);}".replace("int=",""))
        dest = sys.argv[1] if len(sys.argv)>1 else 'jupiter'
        await pg.evaluate("()=>__so.openMap()"); await pg.wait_for_timeout(1500)
        await pg.evaluate(f"()=>__so.startTravel(__so.DESTS.find(x=>x.id==='{dest}'))"); await pg.wait_for_timeout(200)
        for k,tt in enumerate(TS):
            await pg.evaluate(f"()=>__so.setTravelT({tt})"); await pg.wait_for_timeout(650)
            await pg.screenshot(path=f'cv_{k}.png')
        print('errors', errs); await b.close()
asyncio.run(main())
