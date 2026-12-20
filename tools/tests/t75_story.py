import asyncio, json
from playwright.async_api import async_playwright
import pathlib as _pl
ROOT = _pl.Path(__file__).resolve().parents[2].as_uri() + '/'   # 저장소 폴더 (index.html 이 있는 곳)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        ctx=await b.new_context(viewport={'width':400,'height':860},locale='en-US')
        pg=await ctx.new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(ROOT+'index.html?debug'); await pg.wait_for_timeout(1500)
        await pg.evaluate("""()=>{localStorage.setItem('starlightOdysseySave_v5', JSON.stringify({level:120, visited:['earth','moon','mars','io'], loc:'mars', ship:{engine:3,tank:2,scanner:0,hull:0,cargo:0}}))}""")
        await pg.goto(ROOT+'index.html?debug&story'); await pg.wait_for_timeout(2500)
        print(await pg.evaluate("()=>{const v=__so.save.voy;return [v.act,v.ch,v.done,v.sig.length, ['venus','jupiter','phobos','europa','saturn'].map(id=>id+':'+__so.spineOK(__so.DEST_MAP[id])).join(' '), document.getElementById('story-overlay').className, document.querySelector('.nd-text').innerText]}"))
        await pg.evaluate("()=>{for(let i=0;i<4;i++)__so.voyOnClear()}")
        await pg.evaluate("()=>{__so.launchLevel(); setTimeout(()=>__so.onLevelClear(),800)}"); await pg.wait_for_timeout(3500)
        await pg.screenshot(path='v75_en.png')
        print('ERR',errs); await b.close()
asyncio.run(main())
