# 전설 카드: 뜨는 동안 뒤의 퍼즐 판을 다시 그리지 않음 · 카드가 끝나면 결과 창 · 컬렉션 셈이 처음부터 센 값과 같음
import asyncio, sys, os, pathlib
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2].as_uri() + '/'
async def main():
    bad = []
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width': 390, 'height': 844}, locale='ko-KR'); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(ROOT + 'index.html?debug'); await pg.wait_for_timeout(3000)
        r = await pg.evaluate("""async()=>{const S=__so,s=S.save,W=ms=>new Promise(r=>setTimeout(r,ms));s.loc='moon';s.visited.push('moon');s.foundN.moon=S.DEST_MAP.moon.cards.findIndex(c=>c.r===2);s.voy.act=3;s.voy.seen.shipdone=1;s.level=30;S.launchLevel();await W(1500);S.setMoves(0);
          const ov=document.getElementById('legend-overlay');S.onLevelClear();for(let i=0;i<400&&!ov.classList.contains('go');i++)await W(50);await W(1300);
          let n=0;const P=CanvasRenderingContext2D.prototype,o=P.clearRect;P.clearRect=function(...a){n++;return o.apply(this,a)};await W(500);P.clearRect=o;
          const card=getComputedStyle(ov.querySelector('.lg-card'));const seen=[ov.classList.contains('go'),card.opacity,card.transform];window.__n=n;return {seen,n}}""")
        if os.environ.get('SHOT'): await pg.screenshot(path=os.environ['SHOT'] + '/legend.png')
        await pg.evaluate("()=>document.getElementById('legend-overlay').click()"); await pg.wait_for_timeout(1500)
        q = await pg.evaluate("()=>[document.getElementById('result-modal').classList.contains('show'),JSON.stringify(__so.setFoundNow())===JSON.stringify(__so.setFoundFull())]"); print(r, q, errs)
        if not r['seen'][0] or r['seen'][1] != '1': bad.append('카드')
        if r['n'] > 2: bad.append('뒤에서 판을 그림')
        if not all(q): bad.append('결과')
        print('실패' if bad or errs else '통과', bad); await b.close()
    sys.exit(1 if bad or errs else 0)
asyncio.run(main())
