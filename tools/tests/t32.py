import asyncio, sys
from playwright.async_api import async_playwright
import pathlib as _pl
ROOT = _pl.Path(__file__).resolve().parents[2].as_uri() + '/'   # 저장소 폴더 (index.html 이 있는 곳)
LANG=sys.argv[1] if len(sys.argv)>1 else 'ko'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg=await (await b.new_context(viewport={'width':400,'height':860},device_scale_factor=2,locale='ko-KR' if LANG=='ko' else 'en-US')).new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(ROOT+'index.html?debug'); await pg.wait_for_timeout(2500)
        await pg.evaluate("()=>{const s=__so.save; s.tp=900; s.visited.push('moon'); s.loc='moon'; s.foundN.moon=20; __so.persistSave(); __so.openLobby();}"); await pg.wait_for_timeout(2500)
        await pg.screenshot(path=f'm_{LANG}_lobby.png')
        await pg.evaluate("()=>__so.launchLevel(5)"); await pg.wait_for_timeout(2500)
        await pg.screenshot(path=f'm_{LANG}_puzzle.png')
        # force a clear with a legend: move a legend card next
        await pg.evaluate("()=>{const d=__so.DESTS.find(x=>x.id==='moon'); __so.save.luckMiss.moon=10;}")
        await pg.evaluate("()=>{__so.onLevelClear()}"); await pg.wait_for_timeout(900)
        await pg.screenshot(path=f'm_{LANG}_legend.png')
        await pg.mouse.click(200,400); await pg.wait_for_timeout(2600)
        await pg.screenshot(path=f'm_{LANG}_result.png')
        await pg.evaluate("()=>{document.querySelectorAll('.modal.show').forEach(m=>m.classList.remove('show')); __so.openLobby(); __so.openAtlasTab('sets')}"); await pg.wait_for_timeout(1200)
        await pg.screenshot(path=f'm_{LANG}_sets.png')
        await pg.evaluate("()=>{document.querySelectorAll('.modal.show').forEach(m=>m.classList.remove('show')); document.getElementById('open-daily').click()}"); await pg.wait_for_timeout(1000)
        await pg.screenshot(path=f'm_{LANG}_daily.png')
        await pg.evaluate("()=>{document.querySelectorAll('.modal.show').forEach(m=>m.classList.remove('show')); __so.openShop('upgrade')}"); await pg.wait_for_timeout(1000)
        await pg.screenshot(path=f'm_{LANG}_shop.png')
        await pg.evaluate("()=>{document.querySelectorAll('.modal.show').forEach(m=>m.classList.remove('show')); __so.openShop('supply')}"); await pg.wait_for_timeout(800)
        await pg.screenshot(path=f'm_{LANG}_supply.png')
        print('ERR',errs); await b.close()
asyncio.run(main())
