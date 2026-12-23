# 밤하늘 별 잇기: 모든 별자리를 끝까지 이을 수 있는지, 3주 순환에서 도킹·별자리가 빠졌는지
import asyncio, sys, pathlib
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2].as_uri() + '/'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        pg = await (await b.new_context(viewport={'width': 390, 'height': 844}, locale='ko-KR')).new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(ROOT + 'index.html?debug'); await pg.wait_for_timeout(1800)
        r = await pg.evaluate("""async()=>{const out=[],ds=Object.values(__so.DEST_MAP).filter(d=>d.render==='constellation'),chips=__so.save.chips,am=__so.save.am;let noLine=0;
          const nap=t=>new Promise(r=>setTimeout(r,t));
          for(const d of ds){ if(!__so.skyJoinHas(d)){noLine++;continue;}
            let closed=0; __so.skyJoin(d).then(()=>closed=1); await nap(90); const g=__so.SG.game; let hand=0;
            for(const e of g.dbg.edges()){ const [a,c]=e.split('-').map(Number), A=g.dbg.pt(a), C=g.dbg.pt(c); g.down(-99,-99); g.down(A[0],A[1]); g.up(); g.down(C[0],C[1]); g.up(); hand++; }
            let t=0; while(g.action().label!=='계속'&&t++<60) await nap(60);
            const ok=g.action().label==='계속'; if(ok) g.act(); else document.getElementById('sg-close').click(); await nap(10);
            out.push([d.name,g.dbg.edges().length,ok,!!closed]); }
          return {n:out.length,noLine,bad:out.filter(o=>!o[2]||!o[3]),big:Math.max(...out.map(o=>o[1])),free:chips===__so.save.chips&&am===__so.save.am,sub:document.getElementById('sub-modal').classList.contains('show')}}""")
        weeks = []
        for day in ('2026-12-21', '2026-12-28', '2027-01-04', '2027-01-11', '2027-01-18'):
            weeks.append(await pg.evaluate("(d)=>{const R=Date;window.Date=class extends R{constructor(...a){a.length?super(...a):super(d+'T12:00:00')}};const w=__so.subWeekPair().join('+');window.Date=R;return w}", day))
        ok = not errs and not r['bad'] and r['free'] and not r['sub'] and weeks == ['blocks+belt', 'lander+sling', 'merge+capture', 'blocks+belt', 'lander+sling']
        print(r, weeks, errs[:2], '통과' if ok else '실패'); await b.close(); sys.exit(0 if ok else 1)
asyncio.run(main())
