import asyncio
from playwright.async_api import async_playwright
import pathlib as _pl
ROOT = _pl.Path(__file__).resolve().parents[2].as_uri() + '/'   # 저장소 폴더 (index.html 이 있는 곳)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg=await (await b.new_context(viewport={'width':390,'height':844},locale='ko-KR')).new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(ROOT+'index_테스트용.html?debug'); await pg.wait_for_timeout(2500)
        r=await pg.evaluate("""async()=>{__so.startSubGame('capture',20,{test:1}); await new Promise(r=>setTimeout(r,500)); const g=__so.SG.game; const mv=g.dbg.moves(); const [x,y]=mv[0];
          for(let i=0;i<4*200 && !g.over;i++){ g.tap(x,y); } await new Promise(r=>setTimeout(r,600)); return [g.over, document.getElementById('sg-msg').textContent, document.getElementById('sg-hud').textContent]; }""")
        print(r, errs); await b.close()
asyncio.run(main())
