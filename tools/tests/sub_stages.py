"""서브 퍼즐 12단계: 이름·난이도 순서, 시험 기간(모두 열림), 원래 방식(?subweek: 한 주 2개, 이동으로 열기), 30단계 시절 저장 옮기기"""
import asyncio, sys
from playwright.async_api import async_playwright
import pathlib as _pl
ROOT = _pl.Path(__file__).resolve().parents[2].as_uri() + '/'
async def main():
    bad=[]
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg=await (await b.new_context(viewport={'width':390,'height':844},locale='ko-KR',device_scale_factor=2)).new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(ROOT+'index.html?debug'); await pg.wait_for_timeout(2800)
        await pg.evaluate("()=>__so.openSub()"); await pg.wait_for_timeout(700)
        r=await pg.evaluate("()=>({tabs:[...document.querySelectorAll('#sub-tabs button')].map(b=>b.textContent), cards:[...document.querySelectorAll('.sc-card')].map(c=>c.querySelector('.sc-sign').textContent), shut:document.querySelectorAll('.sc-card.shut').length, go:document.getElementById('sub-go').disabled})")
        print(r)
        if len(r['tabs'])!=6 or len(r['cards'])!=12 or r['shut'] or r['go'] or len(set(r['cards']))!=12: bad.append('trial')
        await pg.screenshot(path='sub12_a.png')
        for i in range(6):
            await pg.evaluate(f"()=>document.querySelectorAll('#sub-tabs button')[{i}].click()"); await pg.wait_for_timeout(200)
            await pg.evaluate("()=>document.querySelectorAll('.sc-card')[11].click()"); await pg.wait_for_timeout(700)
            await pg.evaluate("()=>document.getElementById('sub-go').click()"); await pg.wait_for_timeout(700)
            q=await pg.evaluate("()=>[__so.SG.id,__so.SG.n,!!__so.SG.game,document.getElementById('sg-stage').textContent, __so.save.chips]"); print(q)
            if not q[2] or q[1]!=12: bad.append(q[0])
            if i==0:
                await pg.evaluate("()=>__so.subFinish(true)"); await pg.wait_for_timeout(1800); await pg.screenshot(path='sub12_b.png')
                if not await pg.evaluate("()=>document.getElementById('sgr-next').hidden"): bad.append('next after 12')
            await pg.evaluate("()=>document.getElementById('sg-close').click()"); await pg.wait_for_timeout(300)
        # the normal way: two a week, chips, one stage after another; a save from the thirty-stage time moves over
        await pg.goto(ROOT+'index.html?debug&subweek'); await pg.wait_for_timeout(2800)
        m=await pg.evaluate("""()=>{const s=__so.save, id=([1,2].map(i=>document.getElementById('sub-'+i).dataset.sub).find(x=>x==='belt'))||document.getElementById('sub-1').dataset.sub, st=__so.subState(); s.chips=100; s.subMoves=0; delete st.v; st.done={[id]:15}; st.paid={[id]:16}; st.stars={[id]:{1:3,3:2,14:1,15:3}}; __so.subState();
          return {id, chips:s.subMoves, left:s.chips, done:st.done[id], stars:st.stars[id], paid:st.paid}}"""); print(m)
        if m['chips']!=131 or m['left']!=0 or m['done']!=6 or m['stars']!={'1':3,'2':2,'6':1} or m['paid']: bad.append('move')
        await pg.evaluate("(id)=>{__so.save.subMoves=300;(document.getElementById('sub-2').dataset.sub===id?document.getElementById('sub-2'):document.getElementById('sub-1')).click()}", m['id']); await pg.wait_for_timeout(500)
        w=await pg.evaluate("()=>({tabs:document.querySelectorAll('#sub-tabs button').length, shut:document.querySelectorAll('.sc-card.shut').length, go:document.getElementById('sub-go').textContent})"); print(w)
        if w['tabs']!=2 or w['shut']!=5 or ('70' if m['id']=='belt' else '7') not in w['go']: bad.append('week')
        await pg.evaluate("()=>document.getElementById('sub-go').click()"); await pg.wait_for_timeout(500)
        c0=await pg.evaluate("()=>[__so.save.subMoves,__so.save.am]")
        await pg.evaluate("()=>__so.subFinish(true)"); await pg.wait_for_timeout(1500)
        c1=await pg.evaluate("()=>[__so.save.subMoves,__so.save.am,__so.subState().done]"); print(c0,c1)
        if c0[0]!=(230 if m['id']=='belt' else 300) or c1[1]<=c0[1]: bad.append('pay')
        print('통과' if not bad and not errs else '실패', bad); print('ERR',errs); await b.close()
    if bad or errs: sys.exit(1)
asyncio.run(main())
