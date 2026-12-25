# 여섯 번째 천체(초승달): 61판에서 쉬운 판으로 소개, 처음엔 드물게, 200판까지 서서히 늘어남
import asyncio, sys, os, pathlib
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2].as_uri() + '/'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width': 390, 'height': 844}, locale='ko-KR'); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(ROOT + 'index.html?debug'); await pg.wait_for_timeout(3000)
        r = await pg.evaluate("""()=>{const S=__so,o=[];for(const [a,b] of [[1,60],[62,90],[91,130],[131,170],[200,400]]){let n=0,t=0,h=0;for(const id of ['moon','mars','titan','vesta','jupiter'])for(let i=a;i<=b;i++){const c=S.getLevelConfig(i,S.DEST_MAP[id]);t++;if(c.colors===6){n++;if(i<100&&[7,8,0].includes(i%10))h++}}o.push([n/t,h])}
          const all=Object.values(S.DEST_MAP).map(d=>S.getLevelConfig(61,d));return {o,intro:all.every(c=>c.intro==='color6'&&c.colors===6),moves:Math.min(...all.map(c=>c.moves)),goals:JSON.stringify(S.getLevelConfig(61,S.DEST_MAP.moon).goals)}}""")
        await pg.evaluate("()=>{const s=__so.save;s.loc='moon';s.visited.push('moon');s.voy.act=3;s.level=61;__so.launchLevel()}"); await pg.wait_for_timeout(2500)
        tip = await pg.evaluate("()=>document.getElementById('game-screen').innerText.includes('초승달')")
        if os.environ.get('SHOT'): await pg.screenshot(path=os.environ['SHOT'] + '/n61.png')
        f = [x[0] for x in r['o']]; ok = f[0] == 0 and 0 < f[1] < 0.25 and f[1] < f[2] < f[3] < f[4] and f[4] > 0.5 and not any(x[1] for x in r['o']) and r['intro'] and tip and not errs
        print('통과' if ok else '실패', r, tip, errs); await b.close()
    sys.exit(0 if ok else 1)
asyncio.run(main())
