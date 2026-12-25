# 판을 깬 뒤 화면(A안): 별 3개·보상 4가지·새 이름·단추가 화면 안에, 잘리지 않게 · 실패 화면 · 이름을 누르면 도감
import asyncio, sys, os, pathlib
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2].as_uri() + '/'; SHOT = os.environ.get('SHOT')
RUN = """async([id,lv,win,rich])=>{const S=__so,s=S.save,W=ms=>new Promise(r=>setTimeout(r,ms));document.querySelectorAll('.modal.show').forEach(m=>m.classList.remove('show'));
 s.loc=id;if(!s.visited.includes(id))s.visited.push(id);s.foundN[id]=0;const D=S.DEST_MAP[id];D.cards.forEach(c=>{if(c.r===2)c.r=1});s.voy.act=3;s.voy.seen.shipdone=1;s.level=lv;s.streak=rich?5:0;s.lastRes='clear';s.am=900;S.launchLevel();await W(900);
 if(win){S.setMoves(3);S.setFast&&S.setFast(true,3);await S.onLevelClear()}else{S.setMoves(0);S.onLevelFail()}await W(1200);
 const V=e=>{const r=e.getBoundingClientRect();return [r.left>=-1,r.right<=innerWidth+1,r.top>=-1,r.bottom<=innerHeight+1,r.width>0].every(Boolean)},q=x=>document.querySelector(x),b=q('.rs-body');
 return {show:q('#result-modal').classList.contains('show'),btn:V(q('#result-primary'))&&V(q('#result-secondary')),title:V(q('#result-title')),over:b.scrollHeight-b.clientHeight,on:document.querySelectorAll('#result-stars .s-on').length,rw:document.querySelectorAll('.rs-rw>div').length,found:!q('#result-found').hidden,wide:document.documentElement.scrollWidth-innerWidth,world:(()=>{const c=q('#result-world'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=4004)if(d[i]>40)n++;return n})(),t:q('.sheet.result').innerText.replace(/\\n+/g,' | ')}}"""
async def main():
    bad = []
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        for W, H, lang, jobs in ((390, 844, 'ko-KR', [('moon', 24, 1, 1), ('saturn', 45, 1, 0), ('orion', 210, 1, 0), ('con-Leo', 220, 1, 0), ('67p', 130, 1, 0), ('moon', 27, 0, 0)]), (320, 568, 'en-US', [('mars', 24, 1, 1), ('moon', 27, 0, 0)]), (820, 1180, 'ko-KR', [('jupiter', 24, 1, 1)])):
            cx = await b.new_context(viewport={'width': W, 'height': H}, locale=lang, device_scale_factor=2 if SHOT else 1); pg = await cx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.goto(ROOT + 'index.html?debug'); await pg.wait_for_timeout(3000)
            for j in jobs:
                r = await pg.evaluate(RUN, list(j)); ok = r['show'] and r['btn'] and r['title'] and r['wide'] <= 0 and r['world'] > 5 and (not j[2] or (1 <= r['on'] <= 3 and r['rw'] == 4 and r['found'])) and (H < 600 or r['over'] <= 0)
                print('OK ' if ok else '실패', W, j, r)
                if not ok: bad.append((W, j[0]))
                await pg.wait_for_timeout(1500)
                if SHOT: await pg.screenshot(path=f'{SHOT}/rs_{W}_{j[0]}_{j[2]}.png')
                if j[2] and j[0] == 'moon':
                    await pg.evaluate("()=>document.getElementById('result-found').click()"); await pg.wait_for_timeout(500)
                    top = await pg.evaluate("()=>!!document.elementFromPoint(innerWidth/2,innerHeight*.6).closest('#detail-modal')")
                    if not top: bad.append('도감')
            if errs: bad.append(errs[:2])
            await cx.close()
        print('실패' if bad else '통과', bad); await b.close()
    sys.exit(1 if bad else 0)
asyncio.run(main())
