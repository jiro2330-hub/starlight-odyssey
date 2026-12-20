import asyncio
from playwright.async_api import async_playwright
import pathlib as _pl
ROOT = _pl.Path(__file__).resolve().parents[2].as_uri() + '/'   # 저장소 폴더 (index.html 이 있는 곳)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg=await (await b.new_context(viewport={'width':400,'height':800},locale='ko-KR')).new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(ROOT+'index.html?debug'); await pg.wait_for_timeout(2000)
        await pg.evaluate("()=>{const d=document.documentElement;d.style.setProperty('--app-h','860px');d.classList.add('fullh');dispatchEvent(new Event('x'))}"); await pg.wait_for_timeout(800)
        r=await pg.evaluate("()=>[document.querySelector('.dock5').getBoundingClientRect().bottom, document.querySelector('.app').getBoundingClientRect().height, document.getElementById('obs-canvas').clientHeight]")
        await pg.evaluate("()=>document.getElementById('open-shop').click()"); await pg.wait_for_timeout(500)
        r2=await pg.evaluate("()=>document.querySelector('#shop-modal .sheet').getBoundingClientRect().bottom")
        print(r, r2, errs); await b.close()
asyncio.run(main())
