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
        await pg.evaluate("()=>{const s=__so.save; s.level=20; s.hearts={n:1,t:Date.now()-60000}; s.am=900; __so.persistSave(); __so.openLobby()}"); await pg.wait_for_timeout(1500)
        await pg.screenshot(path='v82_lobby.png')
        await pg.evaluate("()=>document.getElementById('launch-btn').click()"); await pg.wait_for_timeout(600)
        print('pre', await pg.evaluate("()=>[document.getElementById('pre-start').textContent, document.getElementById('pre-hearts').textContent]"))
        await pg.evaluate("()=>document.getElementById('pre-start').click()"); await pg.wait_for_timeout(1500)
        print('after start hearts', await pg.evaluate("()=>JSON.stringify(__so.save.hearts)"))
        await pg.evaluate("()=>__so.onLevelFail()"); await pg.wait_for_timeout(800)
        await pg.screenshot(path='v82_fail.png')
        print('fail', await pg.evaluate("()=>document.getElementById('result-reward').innerText"))
        await pg.evaluate("()=>document.querySelector('#result-reward .btn').click()"); await pg.wait_for_timeout(500)
        print('after cont am', await pg.evaluate("()=>[__so.save.am, __so.state.movesLeft]"))
        await pg.evaluate("()=>__so.onLevelClear()"); await pg.wait_for_timeout(2500)
        await pg.screenshot(path='v82_clear.png')
        print('clear', await pg.evaluate("()=>[JSON.stringify(__so.save.hearts), __so.save.am, __so.save.chips, document.getElementById('result-reward').innerText]"))
        # now no hearts case
        await pg.evaluate("()=>{const s=__so.save; s.hearts={n:0,t:Date.now()}; s.am=100; document.querySelectorAll('.modal.show').forEach(m=>m.classList.remove('show')); __so.openLobby(); document.getElementById('launch-btn').click()}"); await pg.wait_for_timeout(600)
        print('nohearts', await pg.evaluate("()=>[document.getElementById('pre-start').textContent, document.getElementById('pre-start').disabled]"))
        await pg.screenshot(path='v82_pre.png')
        print('ERR',errs); await b.close()
asyncio.run(main())
