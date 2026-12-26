# 구역 완주 장면: 태양계·이웃 별·우리은하의 마지막 곳을 끝낸 순간에 한 번씩만 나오는지, 그림에 그 구역의 모든 곳이 들어 있는지
import asyncio, sys, pathlib
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2].as_uri() + '/'
JS = """()=>{const S=__so,s=S.save,v=s.voy,o={};v.act=3;v.seen={intro:1};
 for(let n=0;n<4000;n++){const at=S.SPINE[v.ch].dest;for(const x of S.voyOnClear())if(x.kind==='zone'){(o[x.z]=o[x.z]||[]).push(at);v.seen['z_'+x.z]=1}
  const nx=S.voyNext();if(!nx||nx.key==='unknown')break;if(S.voyComplete()){v.ch=S.SPINE.indexOf(nx);v.done=0;s.loc=nx.dest;s.visited.push(nx.dest)}} return o}"""
async def main():
    bad, errs = [], []
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await (await b.new_context(viewport={'width': 390, 'height': 844}, locale='ko-KR')).new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(ROOT + 'index.html?debug&story'); await pg.wait_for_timeout(2500)
        r = await pg.evaluate(JS); print(r)
        if r != {'solar': ['halley'], 'stars': ['tres2'], 'galaxy': ['sgrA']}: bad.append('자리')
        await pg.evaluate("()=>{__so.save.voy.seen={intro:1}}")
        for z in ('solar', 'stars', 'galaxy'):
            await pg.evaluate("z=>{__so.voyPlay([{kind:'zone',z},{kind:'zone',z}])}", z); await pg.wait_for_timeout(3000)
            same = await pg.evaluate("z=>JSON.stringify((window.__zoneIds||{})[z])===JSON.stringify(__so.stretchPlaces(z))", z)
            if not same: bad.append(z + ' 그림이 옛것 → tools/make_zonepics.py 다시 실행')
            if not await pg.evaluate("()=>!!document.querySelector('.st-btn')"): bad.append(z + ' 장면 없음'); continue
            await pg.evaluate("()=>document.querySelector('.st-btn').click()"); await pg.wait_for_timeout(1200)
            if await pg.evaluate("()=>{const e=document.querySelector('.st-btn');return !!(e&&e.offsetParent)}"): bad.append(z + ' 두 번 나옴')
        await b.close()
    print('ERR', errs); bad += errs; print('통과' if not bad else '실패', bad); sys.exit(1 if bad else 0)
asyncio.run(main())
