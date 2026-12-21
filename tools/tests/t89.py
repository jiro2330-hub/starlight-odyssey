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
        for g,n in [('blocks',3),('cons',5),('lander',12),('dock',12),('belt',12),('sling',10)]:
            await pg.evaluate(f"()=>__so.startSubGame('{g}',{n})"); await pg.wait_for_timeout(700)
            if g=='blocks':
                box=await pg.evaluate("()=>{const r=document.getElementById('sg-canvas').getBoundingClientRect();return [r.x,r.y,r.width,r.height]}")
                x,y,w,h=box
                # select first piece then place at top-left cells
                for i in range(3):
                    await pg.mouse.click(x+20+ (w-40)/3*i + 30, y+ min(w-20,h*0.68)+60); await pg.wait_for_timeout(100)
                    await pg.mouse.click(x+(w-min(w-20,h*0.68))/2+ 20 + i*120, y+20+i*40); await pg.wait_for_timeout(150)
            if g=='sling':
                box=await pg.evaluate("()=>{const r=document.getElementById('sg-canvas').getBoundingClientRect();return [r.x,r.y,r.width,r.height]}")
                x,y,w,h=box
                await pg.mouse.move(x+w*0.5,y+h*0.5); await pg.mouse.down(); await pg.mouse.move(x+w*0.35,y+h*0.55,steps=5); await pg.wait_for_timeout(300)
                await pg.screenshot(path=f'v89_{g}_aim.png')
                await pg.mouse.up(); await pg.wait_for_timeout(2500)
            await pg.screenshot(path=f'v89_{g}.png')
        print('ERR',errs); await b.close()
asyncio.run(main())
