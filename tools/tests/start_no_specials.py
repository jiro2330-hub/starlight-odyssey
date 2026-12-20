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
        await pg.evaluate("()=>{__so.save.streak=7;__so.save.level=12;__so.save.lastRes='win';}")
        r=[]
        for i in range(3):
            await pg.evaluate("()=>__so.launchLevel()"); await pg.wait_for_timeout(1200)
            r.append(await pg.evaluate("()=>{let n='';for(const row of __so.grid)for(const t of row)if(t&&t.special)n+=t.special+'/'+t.kind+',';return [n, __so.state.movesLeft, JSON.stringify(__so.save.fleet), __so.state.level]}"))
        await pg.evaluate("()=>{document.getElementById('game-back')&&0}")
        await pg.goto(ROOT+'index.html?debug'); await pg.wait_for_timeout(2000)
        await pg.evaluate("()=>document.getElementById('open-shop').click()"); await pg.wait_for_timeout(500)
        tabs=await pg.evaluate("()=>[...document.querySelectorAll('#shop-tabs button')].filter(b=>!b.hidden).map(b=>b.textContent)")
        await pg.screenshot(path='w_shop.png')
        print(r, tabs, errs); await b.close()
asyncio.run(main())
