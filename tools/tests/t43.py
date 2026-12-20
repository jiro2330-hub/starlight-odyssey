import asyncio
from playwright.async_api import async_playwright
import pathlib as _pl
ROOT = _pl.Path(__file__).resolve().parents[2].as_uri() + '/'   # 저장소 폴더 (index.html 이 있는 곳)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg=await (await b.new_context(viewport={'width':400,'height':860})).new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.add_init_script("localStorage.setItem('starlightLang','ko')")
        await pg.goto(ROOT+'index.html?debug'); await pg.wait_for_timeout(2500)
        await pg.evaluate("()=>{const s=__so.save; s.ship.engine=7; for(const id of ['jupiter','neptune','carina','crab']) s.visited.push(id); s.skin='ember'; s.skinsOwned.push('ember'); s.voy.act=3; Object.assign(s.voy.launched,{hubble:1,chandra:1,spitzer:1,kepler:1,jwst:1}); __so.openLobby()}"); await pg.wait_for_timeout(2500)
        print('toast', await pg.evaluate("()=>document.getElementById('toast').textContent"))
        await pg.screenshot(path='a_lobby.png', clip={'x':0,'y':60,'width':400,'height':400})
        await pg.evaluate("()=>{__so.openMap()}"); await pg.wait_for_timeout(1200)
        await pg.evaluate("()=>{__so.flyTo(__so.DESTS.find(d=>d.id==='earth'))}"); await pg.wait_for_timeout(4000)
        await pg.screenshot(path='a_earth.png')
        for cid in ['chandra','euclid','iss','spitzer']:
            await pg.evaluate(f"()=>{{const n=__so.mapState.nodes.find(n=>n.d.craft==='{cid}'); __so.showMapInfo(n? n.d : {{craft:'{cid}', id:'craft:{cid}'}});}}"); await pg.wait_for_timeout(300)
            txt=await pg.evaluate("()=>document.getElementById('map-info').innerText.split('\\n').slice(0,2).join(' | ')")
            print(cid, txt[:160])
            await pg.click("#map-info button:has-text('가까이 보기')"); await pg.wait_for_timeout(4000)
            await pg.screenshot(path=f'a_{cid}.png')
        await pg.click("#map-info button:has-text('관측 앨범')"); await pg.wait_for_timeout(1200)
        await pg.screenshot(path='a_album.png')
        await pg.click(".hg-scope:has-text('제임스 웹')"); await pg.wait_for_timeout(800)
        await pg.screenshot(path='a_album2.png')
        await pg.click('#hg-strip button:not(.locked) >> nth=0'); await pg.wait_for_timeout(400)
        print('credit', await pg.evaluate("()=>[document.getElementById('hg-credit').textContent, document.getElementById('hg-count').textContent, [...document.querySelectorAll('.hg-scope')].map(b=>b.textContent).join(',')]"))
        await pg.click('#hg-close')
        await pg.evaluate("()=>__so.openShop('hangar')"); await pg.wait_for_timeout(2500); await pg.screenshot(path='a_hangar.png')
        print(errs); await b.close()
asyncio.run(main())
