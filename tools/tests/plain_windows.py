# 설정·도움말·항해사·천체·이름·탐사선 창과 이야기 카드가 작은 화면·영어·패드에서 넘치지 않고 단추가 보임
import asyncio, sys, os, pathlib
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2].as_uri() + '/'; SHOT = os.environ.get('SHOT')
OPEN = {'settings-modal': "document.getElementById('settings-btn').click()", 'help-modal': "document.getElementById('set-help').click()", 'profile-modal': "document.getElementById('profile-btn').click()", 'card-modal': "__so.openCard(__so.DEST_MAP.moon,0,[0,1,2])",
        'detail-modal': "document.getElementById('open-atlas').click();setTimeout(()=>document.querySelectorAll('#atlas-list .atlas-card')[1].click(),700)", 'vehicle-modal': "document.getElementById('open-history').click();document.querySelector('#hist-tabs [data-h=probes]').click();setTimeout(()=>document.querySelectorAll('#hist-list .atlas-card')[3].click(),700)"}
STORY = "{const L='In the summer of that year two people walked on another world for the first time, and the whole Earth watched them. '.repeat(3);__so.showStory({year:'1969',title:document.documentElement.lang==='en'?'Two people walk on the Moon for the first time':'우주 탐사의 역사를 따라가요',art:'%s',text:L,extra:'Next: Mars'})}"
async def main():
    bad = []
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        for W, H, lang in ((390, 844, 'ko-KR'), (320, 568, 'en-US'), (820, 1180, 'ko-KR')):
            cx = await b.new_context(viewport={'width': W, 'height': H}, locale=lang); pg = await cx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.goto(ROOT + 'index.html?debug&open&story'); await pg.wait_for_timeout(4500)
            for i, js in OPEN.items():
                await pg.evaluate("()=>{document.querySelectorAll('.modal.show').forEach(m=>m.classList.remove('show'));" + js + "}"); await pg.wait_for_timeout(1500)
                r = await pg.evaluate("""(i)=>{const m=document.getElementById(i),s=m.querySelector('.sheet'),R=s.getBoundingClientRect(),out=[];s.querySelectorAll('button,input,h2,h3,p,small,b,span,dd').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&(r.right>R.right+1||r.left<R.left-1))out.push((e.id||e.className||e.tagName)+' '+Math.round(r.right-R.right))});const x=m.querySelector('[data-close]').getBoundingClientRect();return {show:m.classList.contains('show'),out:out.slice(0,5),close:x.top>=0&&x.right<=innerWidth&&x.width>=44,wide:s.scrollWidth-s.clientWidth}}""", i)
                ok = r['show'] and not r['out'] and r['close'] and r['wide'] <= 0; print('OK ' if ok else '실패', W, i, r)
                if SHOT: await pg.screenshot(path=f'{SHOT}/pw_{W}_{i}.png')
                if not ok: bad.append((W, i))
            await pg.evaluate("()=>document.querySelectorAll('.modal.show').forEach(m=>m.classList.remove('show'))")
            for k in ('craft', 'moon', 'parts', 'ship'):
                await pg.evaluate("()=>{document.getElementById('story-overlay').classList.remove('show');" + STORY % k + "}"); await pg.wait_for_timeout(1500)
                r = await pg.evaluate("()=>{const c=document.querySelector('.st-card'),v=document.querySelector('.st-art');const q=c.scrollTop;c.scrollTop=9999;const e=document.querySelector('.st-btn').getBoundingClientRect();c.scrollTop=q;return {end:e.bottom<=innerHeight+1&&e.height>40,wide:c.scrollWidth-c.clientWidth}}")
                r['paint'] = len((await pg.screenshot(clip={'x': 0, 'y': 0, 'width': W, 'height': int(H * .3)})))   # a black picture packs into almost nothing
                ok = r['end'] and r['wide'] <= 0 and r['paint'] > 12000; print('OK ' if ok else '실패', W, 'story', k, r)
                if SHOT: await pg.screenshot(path=f'{SHOT}/pw_{W}_story_{k}.png')
                if not ok: bad.append((W, k))
            if errs: bad.append(errs[:2])
            await cx.close()
        print('실패' if bad else '통과', bad); await b.close()
    sys.exit(1 if bad else 0)
asyncio.run(main())
