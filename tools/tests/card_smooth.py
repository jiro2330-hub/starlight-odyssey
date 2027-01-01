# 판을 깬 뒤 나오는 카드들: 전설 카드가 한 프레임에 많이 돌지 않음 · 카드에서 결과까지 뒤의 판이 비치지 않음 · 검은 막이 남지 않음 · 일찍 눌러도 다음 카드가 닫히지 않음
import asyncio, sys, pathlib
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2].as_uri() + '/'
PREP = """()=>{window.W=ms=>new Promise(r=>setTimeout(r,ms));const q=x=>document.querySelector(x),op=e=>{const c=getComputedStyle(e);return c.display==='none'?0:+c.opacity};
 // how much of the board can be seen through the layers in front of it, frame by frame
 window.__see=[];const f=()=>{const v=op(q('#card-veil')),s=op(q('#story-overlay')),r=op(q('#result-modal'));__see.push([performance.now(),(1-v)*(1-s)*(1-r)]);requestAnimationFrame(f)};requestAnimationFrame(f);
 const b=q('#story-overlay.show .st-btn');b&&b.click()}"""
CLEAR = """async(lv)=>{const S=__so,s=S.save;s.loc='moon';if(!s.visited.includes('moon'))s.visited.push('moon');s.foundN.moon=S.DEST_MAP.moon.cards.findIndex(c=>c.r===2);s.voy.act=3;s.voy.seen.shipdone=1;s.level=lv;S.launchLevel();await W(1500);S.setMoves(0);
 const ov=document.getElementById('legend-overlay'),card=ov.querySelector('.lg-card');S.onLevelClear();for(let i=0;i<400&&!ov.classList.contains('go');i++)await W(10);
 // the largest turn in one 60 Hz frame, read off the animation itself so a slow test machine does not matter
 const a=card.getAnimations().find(x=>x.animationName==='lgIn');let worst=-1;if(a){a.pause();const D=a.effect.getComputedTiming().duration,ang=t=>{a.currentTime=t;const m=new DOMMatrix(getComputedStyle(card).transform);return Math.atan2(-m.m13,m.m11)*180/Math.PI};let p=ang(0);for(let t=1000/60;t<D;t+=1000/60){const g=ang(t);let d=Math.abs(g-p);if(d>180)d=360-d;worst=Math.max(worst,d);p=g}a.currentTime=0;a.play()}
 return worst}"""
async def main():
    bad = []
    def ck(n, ok, x=''):
        print('OK  ' if ok else '실패', n, x)
        if not ok: bad.append(n)
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'])
        async def page():
            pg = await b.new_page(viewport={'width': 390, 'height': 844}, locale='ko-KR'); pg.errs = []; pg.on('pageerror', lambda e: pg.errs.append(str(e)))
            await pg.goto(ROOT + 'index.html?debug&story'); await pg.wait_for_timeout(3000); await pg.evaluate(PREP); await pg.wait_for_timeout(500); return pg
        async def legend():
            pg = await page(); w = await pg.evaluate(CLEAR, 30); ck('전설 카드: 한 프레임에 도는 각도', 0 < w < 12, round(w, 1))
            await pg.wait_for_timeout(700); t0 = await pg.evaluate("()=>performance.now()"); await pg.evaluate("()=>document.getElementById('legend-overlay').click()"); await pg.wait_for_timeout(1500)
            m = await pg.evaluate("(t)=>Math.max(...__see.filter(x=>x[0]>=t).map(x=>x[1]))", t0); ck('전설 카드에서 결과까지 판이 비치지 않음', m < 0.02, m)
            ck('결과가 뜨고 검은 막이 걷힘', await pg.evaluate("()=>document.getElementById('result-modal').classList.contains('show')&&!document.getElementById('card-veil').classList.contains('show')&&!!document.elementFromPoint(195,600).closest('#result-modal')"))
            # a card opened soon after must not be closed by the first one's timer
            await pg.evaluate("()=>{const c=__so.DEST_MAP.moon.cards.find(c=>c.r===2);__so.showLegend(c)}"); await pg.wait_for_timeout(2600)
            await pg.evaluate("()=>{const c=__so.DEST_MAP.moon.cards.find(c=>c.r===2);__so.showLegend(c)}"); await pg.wait_for_timeout(2200)   # 그 위에 하나 더: 앞 카드의 4.2초가 지난 뒤에도 열려 있어야 함
            ck('먼저 닫은 카드의 시계가 다음 카드를 닫지 않음', await pg.evaluate("()=>{const o=document.getElementById('legend-overlay');return o.classList.contains('go')&&!o.classList.contains('out')}")); ck('오류 없음 1', not pg.errs, pg.errs[:2]); await pg.close()
        async def stories():
            pg = await page()
            # two story cards one after the other, then the result: the way 1막 plays them after a level
            r = await pg.evaluate("""async()=>{const S=__so,s=S.save;s.voy.act=1;s.level=5;S.launchLevel();await W(1500);document.querySelectorAll('#story-overlay.show .st-btn').forEach(b=>b.click());await W(400);
              const ov=document.getElementById('story-overlay'),up=async()=>{for(let i=0;i<300&&!(ov.classList.contains('go')&&!ov.classList.contains('out'));i++)await W(10);return ov.classList.contains('go')};
              const e={date:[1965,7,14],to:['mars'],p:{name:'매리너 4호',key:'mariner4'},note:'글'};const run=S.voyPlay([{kind:'photo',e},{kind:'photo',e:{...e,to:['jupiter']}}]);
              const a=await up();const painted=(()=>{const c=ov.querySelector('.st-art'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=404)if(d[i]>40)n++;return n})();await W(500);
              const t=performance.now();ov.querySelector('.st-btn').click();await W(260);const b=await up();const m=Math.max(...__see.filter(x=>x[0]>=t).map(x=>x[1]));await W(300);ov.querySelector('.st-btn').click();await run;await W(500);
              return {a,b,m,painted,left:document.getElementById('card-veil').classList.contains('show')||ov.classList.contains('show')}}""")
            ck('이야기 카드 둘: 모두 나옴', r['a'] and r['b']); ck('그림이 카드보다 먼저 준비됨', r['painted'] > 50, r['painted']); ck('두 카드 사이에 판이 비치지 않음', r['m'] < 0.02, r['m']); ck('끝나면 아무 막도 남지 않음', not r['left'])
            r = await pg.evaluate("""async()=>{const S=__so,ov=document.getElementById('story-overlay'),btn=ov.querySelector('.st-btn'),veil=document.getElementById('card-veil'),st=(t)=>S.showStory({year:'1',title:t,body:S.DEST_MAP.moon,text:'나'}),out={};
              let n=0;st('가').then(()=>n=1);btn.click();await W(1500);out.early=[n,ov.classList.contains('go')];btn.click();await W(500);out.shut=[n,ov.className];
              // one card over another: the first counts as closed, and nothing is left when the last one is gone
              const e={date:[1965,7,14],to:['mars'],p:{name:'매리너 4호',key:'mariner4'},note:'글'};let a=0,b=0;S.voyPlay([{kind:'photo',e}]).then(()=>a=1);await W(1200);S.voyPlay([{kind:'photo',e}]).then(()=>b=1);await W(1500);btn.click();await W(900);out.over=[a,b,ov.className,veil.className];
              // no picture can be made: the words and the button still come
              const cv=ov.querySelector('.st-art'),g=cv.getContext;cv.getContext=()=>null;n=0;st('다').then(()=>n=1);await W(1800);out.bare=+getComputedStyle(ov.querySelector('.st-card')).opacity;cv.getContext=g;btn.click();await W(500);out.bareShut=n;
              // the veil takes the taps until it is gone
              S.voyPlay([{kind:'photo',e}]);await W(1500);btn.click();await W(300);out.tap=document.elementFromPoint(195,700).id;await W(600);out.end=veil.className;return out}""")
            ck('보이기 전에는 단추가 눌리지 않음', r['early'] == [0, True] and r['shut'][0] == 1 and 'show' not in r['shut'][1], r)
            ck('카드가 겹쳐도 검은 막이 남지 않음', r['over'][:2] == [1, 1] and 'show' not in r['over'][2] + r['over'][3], r['over']); ck('그림을 못 그려도 글과 단추가 나옴', r['bare'] == 1 and r['bareShut'] == 1)
            ck('막이 걷히는 동안 뒤의 단추가 눌리지 않음', r['tap'] == 'card-veil' and 'show' not in r['end'], [r['tap'], r['end']]); ck('오류 없음 2', not pg.errs, pg.errs[:2]); await pg.close()
        await asyncio.gather(legend(), stories())
        print('실패' if bad else '통과', bad); await b.close()
    sys.exit(1 if bad else 0)
asyncio.run(main())
