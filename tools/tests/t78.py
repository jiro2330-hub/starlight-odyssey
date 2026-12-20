import asyncio
from playwright.async_api import async_playwright
import pathlib as _pl
ROOT = _pl.Path(__file__).resolve().parents[2].as_uri() + '/'   # 저장소 폴더 (index.html 이 있는 곳)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        ctx=await b.new_context(viewport={'width':400,'height':860},device_scale_factor=1,locale='ko-KR')
        pg=await ctx.new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(ROOT+'index.html?debug&story'); await pg.wait_for_timeout(2500)
        await pg.screenshot(path='v78_intro.png')
        await pg.evaluate("()=>document.querySelector('.st-btn').click()")
        st=lambda: pg.evaluate("()=>{const v=__so.save.voy;const g=__so.voyGoal();return [v.act,v.hi,v.part,v.ch,v.done,g.label,g.text, Object.keys(v.launched).join(','), v.sig.length]}")
        print(await st())
        await pg.evaluate("()=>{window.__ev=[];for(let i=0;i<2;i++)window.__ev.push(...__so.voyOnClear()); __so.playLaunch({name:'스푸트니크 1호',date:'1957년 10월 4일'}); return 1}")
        for t in [1.5,3.5,2.5,3,3.5]:
            await pg.wait_for_timeout(int(t*1000)); await pg.screenshot(path=f'v78_l{t}_{len(errs)}.png')
        await pg.wait_for_timeout(2500)
        print(await st())
        # advance to mariner 2 launch
        r=await pg.evaluate("()=>{let ev=[];while(!__so.save.voy.launched.mariner2){ev.push(...__so.voyOnClear())} window.__ev=ev; return ev.map(x=>x.kind+':'+(x.e?x.e.p.key:'')).join(' ')}")
        print('ev',r, await st())
        await pg.evaluate("()=>{__so.voyLaunches(window.__ev); return 1}"); await pg.wait_for_timeout(1500)
        await pg.evaluate("()=>document.querySelector('.lx-skip').click()"); await pg.wait_for_timeout(1000)
        await pg.evaluate("()=>document.querySelector('.lx-skip').click()"); await pg.wait_for_timeout(1000)
        await pg.evaluate("()=>document.querySelector('.lx-skip').click()"); await pg.wait_for_timeout(4500)
        await pg.screenshot(path='v78_map1.png')
        await pg.evaluate("()=>{__so.voyOnClear(); }"); await pg.wait_for_timeout(4000); await pg.screenshot(path='v78_map2.png')
        print(await st(), await pg.evaluate("()=>document.querySelector('#map-time')?.innerText"))
        # jump to 1979
        await pg.evaluate("()=>{while(!__so.save.voy.sig.includes('saturn'))__so.voyOnClear(); __so.openLobby(); __so.openMap('solar')}"); await pg.wait_for_timeout(1500)
        await pg.evaluate("()=>{for(let i=0;i<9;i++)document.getElementById('map-zoom-out').click()}"); await pg.wait_for_timeout(4500)
        await pg.screenshot(path='v78_map3.png'); print(await st(), await pg.evaluate("()=>document.querySelector('#map-time')?.innerText"))
        r=await pg.evaluate("()=>{let ev=[];while(__so.save.voy.act<3){ev.push(...__so.voyOnClear())} return ev.filter(x=>x.kind!=='launch'&&x.kind!=='photo').map(x=>x.kind).join(' ')}")
        print('tail',r, await st())
        print('reach', await pg.evaluate("()=>['venus','mars','phobos'].map(id=>id+':'+__so.spineOK(__so.DEST_MAP[id])).join(' ')"))
        await pg.evaluate("()=>{__so.openLobby()}"); await pg.wait_for_timeout(800); await pg.screenshot(path='v78_lobby3.png')
        print('ERR',errs); await b.close()
asyncio.run(main())
