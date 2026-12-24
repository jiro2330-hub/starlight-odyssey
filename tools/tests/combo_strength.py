# 특수 블록 짝: 새 현상이 예전(반경 3칸 중력 붕괴)보다 더 많은 칸을 지우지 않는지, 어떤 판에서도 끝나고 흔적(반투명·빈 칸)이 남지 않는지
import asyncio, sys, pathlib
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2].as_uri() + '/'
async def main():
    bad = []
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        pg = await (await b.new_context(viewport={'width': 390, 'height': 844}, locale='ko-KR')).new_page(); pg.on('pageerror', lambda e: bad.append(str(e)))
        await pg.goto(ROOT + 'index_테스트용.html?debug'); await pg.wait_for_timeout(2500)
        r = await pg.evaluate("""async()=>{const out={}; for(const lv of [5,12,47,63,90,117]){ __so.save.level=lv; __so.launchLevel(lv); await new Promise(r=>setTimeout(r,900)); let n=0,o=0,sw=0,ti=0,over=0;
          for(let r=0;r<8;r++)for(let c=0;c<8;c++){ if(!__so.mask[r][c])continue; const d=__so.diamondKeys(r,c,3).length,s=__so.swingCells({r,c}),t=__so.tidalCells({r,c}); const S=s.core.length+s.out.length,T=t.inner.length+t.ring.length; n++;o+=d;sw+=S;ti+=T; if(S>d||T>d)over++; }
          out[lv]={before:+(o/n).toFixed(1),swing:+(sw/n).toFixed(1),tidal:+(ti/n).toFixed(1),over}; } return out}""")
        print(r)
        if any(v['over'] for v in r.values()): bad.append('예전보다 많이 지우는 칸이 있음')
        FIRE = """async([lv,x,y,loc])=>{const s=__so.save; if(loc){s.voy.act=3; if(!s.visited.includes(loc))s.visited.push(loc); s.loc=loc} s.level=lv; __so.launchLevel(lv); await new Promise(r=>setTimeout(r,1300)); let a=null;
          for(let r=2;r<7&&!a;r++)for(let c=1;c<6&&!a;c++){const t=__so.grid[r][c],u=__so.grid[r][c+1]; if(t&&u&&t.kind==='gem'&&u.kind==='gem'&&!t.locked&&!u.locked) a={r,c}} if(!a) return 'no place';
          __so.setMoves(30); for(const g of __so.cfg.goals) g.target+=999; const t=__so.grid[a.r][a.c],u=__so.grid[a.r][a.c+1]; t.special=x; u.special=y; const T=performance.now(); let done=0; __so.trySwap(a,{r:a.r,c:a.c+1}).then(()=>done=1);
          while(!done&&performance.now()-T<20000) await new Promise(r=>setTimeout(r,60)); await new Promise(r=>setTimeout(r,250)); const g=__so.grid; let faint=0,hole=0; for(let r=0;r<8;r++)for(let c=0;c<8;c++) if(__so.mask[r][c]){ if(!g[r][c])hole++; else if((g[r][c].alpha??1)<.9||Math.abs((g[r][c].scaleX??1)-1)>.2||Math.abs(g[r][c].x-c)>.1)faint++ }
          return {done,busy:__so.state.busy,faint,hole,ms:Math.round(performance.now()-T)}}"""
        for lv, loc in ((5, ''), (10, ''), (63, ''), (117, ''), (177, 'uranus')):
            for x, y in (('blackhole', 'plane'), ('row', 'blackhole'), ('blackhole', 'bomb'), ('plane', 'column'), ('bomb', 'plane'), ('rainbow', 'row'), ('plane', 'rainbow'), ('rainbow', 'bomb')):
                q = await pg.evaluate(FIRE, [lv, x, y, loc])
                if q != 'no place' and (not q['done'] or q['busy'] or q['faint'] or q['hole']): bad.append([lv, x, y, q])
        await b.close()
    print('실패' if bad else '통과', bad[:6]); sys.exit(1 if bad else 0)
asyncio.run(main())
