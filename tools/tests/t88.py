import asyncio, random
from playwright.async_api import async_playwright
import pathlib as _pl
ROOT = _pl.Path(__file__).resolve().parents[2].as_uri() + '/'   # 저장소 폴더 (index.html 이 있는 곳)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg=await (await b.new_context(viewport={'width':400,'height':860},locale='ko-KR')).new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(ROOT+'index.html?debug'); await pg.wait_for_timeout(2500)
        await pg.evaluate("()=>{__so.save.chips=50; __so.openLobby()}"); await pg.wait_for_timeout(800)
        await pg.screenshot(path='v88_lobby.png')
        await pg.evaluate("()=>document.getElementById('sub-1').click()"); await pg.wait_for_timeout(600)
        await pg.screenshot(path='v88_sub.png')
        await pg.evaluate("()=>document.getElementById('sub-go').click()"); await pg.wait_for_timeout(800)
        await pg.screenshot(path='v88_merge.png')
        for i in range(200):
            over=await pg.evaluate("()=>!__so.SG.game||__so.SG.game.over")
            if over: break
            k=random.choice(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight']); await pg.keyboard.press(k); await pg.wait_for_timeout(20)
        await pg.wait_for_timeout(300); await pg.screenshot(path='v88_merge2.png')
        await pg.wait_for_timeout(1800)
        print(await pg.evaluate("()=>[JSON.stringify(__so.save.sub), __so.save.chips, __so.save.am]"))
        await pg.evaluate("()=>{__so.openSub('capture')}"); await pg.wait_for_timeout(400)
        await pg.evaluate("()=>document.getElementById('sub-go').click()"); await pg.wait_for_timeout(800)
        await pg.screenshot(path='v88_cap.png')
        print('ERR',errs); await b.close()
asyncio.run(main())
