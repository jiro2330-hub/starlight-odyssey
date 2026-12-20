import asyncio, sys, json
from playwright.async_api import async_playwright
import pathlib as _pl
ROOT = _pl.Path(__file__).resolve().parents[2].as_uri() + '/'   # 저장소 폴더 (index.html 이 있는 곳)
LANG=sys.argv[1]
SCAN="""()=>{const out=new Set();const vis=(e)=>{const r=e.getBoundingClientRect();const st=getComputedStyle(e);return r.width>0&&r.height>0&&st.visibility!=='hidden'&&st.display!=='none'};
const w=(n)=>{ if(n.nodeType===3){ if(/[가-힣]/.test(n.nodeValue)&&n.parentElement&&vis(n.parentElement)) out.add(n.nodeValue.trim().slice(0,90)); return;} if(n.nodeType!==1)return; for(const c of n.childNodes) w(c);};w(document.body);return [...out];}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        ctx=await b.new_context(viewport={'width':400,'height':860},device_scale_factor=2,locale='en-US' if LANG=='en' else 'ko-KR')
        pg=await ctx.new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(ROOT+'index.html?debug'); await pg.wait_for_timeout(2500)
        res={}
        async def snap(name):
            res[name]=await pg.evaluate(SCAN); await pg.screenshot(path=f'i18n_{LANG}_{name}.png')
        await pg.evaluate("()=>{const s=__so.save; s.tp=5000; s.visited.push('moon','mars','titan','con-Ori'); s.foundN={earth:5,moon:40}; __so.persistSave();}")
        await snap('lobby')
        await pg.evaluate("()=>__so.openMap()"); await pg.wait_for_timeout(1500); await snap('map')
        await pg.evaluate("()=>__so.showMapInfo(__so.DESTS.find(d=>d.id==='titan'))"); await pg.wait_for_timeout(600); await snap('mapinfo')
        await pg.evaluate("()=>__so.openDetail(__so.DESTS.find(d=>d.id==='moon'))"); await pg.wait_for_timeout(800); await snap('detail')
        for t in ['upgrade','hangar','supply','skin']:
            await pg.evaluate(f"()=>{{document.querySelectorAll('.modal.show').forEach(m=>m.classList.remove('show')); __so.openShop('{t}')}}"); await pg.wait_for_timeout(1200); await snap('shop_'+t)
        await pg.evaluate("()=>{document.querySelectorAll('.modal.show').forEach(m=>m.classList.remove('show')); document.getElementById('settings-modal').classList.add('show')}"); await pg.wait_for_timeout(500); await snap('settings')
        await pg.evaluate("()=>{document.querySelectorAll('.modal.show').forEach(m=>m.classList.remove('show')); __so.openLobby(); __so.launchLevel(3)}"); await pg.wait_for_timeout(2500); await snap('puzzle')
        json.dump(res,open(f'i18n_{LANG}.json','w'),ensure_ascii=False,indent=0)
        for k,v in res.items(): print(k, len(v), v[:12])
        print('ERR',errs); await b.close()
asyncio.run(main())
