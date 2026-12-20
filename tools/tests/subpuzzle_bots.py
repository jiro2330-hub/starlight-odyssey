import asyncio, json, sys
from playwright.async_api import async_playwright
import pathlib as _pl
ROOT = _pl.Path(__file__).resolve().parents[2].as_uri() + '/'   # 저장소 폴더 (index.html 이 있는 곳)
BOT_BLOCKS = """async (n)=>{ __so.startSubGame('blocks', n, {test:1}); await new Promise(r=>setTimeout(r,300));
  const g=__so.SG.game, D=g.dbg, N=8; let guard=0;
  while(!g.over && guard++<400){
    const tray=D.tray(); let best=null;
    tray.forEach((p,i)=>{ if(p.used) return; for(let r=0;r<N;r++)for(let c=0;c<N;c++){ if(!D.fits(p,r,c)) continue;
      const B=D.B.map(x=>x.slice()); for(const [dr,dc] of p.cells) B[r+dr][c+dc]=1; let L=0; for(let k=0;k<N;k++){ if(B[k].every(Boolean))L++; if(B.every(row=>row[k]))L++; }
      // prefer clearing, then filling rows/cols that are nearly full
      let fill=0; for(let k=0;k<N;k++){ const a=B[k].filter(Boolean).length, b=B.map(rw=>rw[k]).filter(Boolean).length; fill+=a*a+b*b; }
      const sc=L*1000+fill; if(!best||sc>best.sc) best={sc,i,r,c}; } });
    if(!best) break; D.place(best.i,best.r,best.c); await new Promise(r=>setTimeout(r,5)); }
  return { n, won: D.lines()>=D.goal, pieces: D.pieces(), par3: D.par3, par2: D.par2, lines: D.lines(), goal: D.goal }; }"""
BOT_CAPTURE = """async (n)=>{ __so.startSubGame('capture', n, {test:1}); await new Promise(r=>setTimeout(r,500));
  const g=__so.SG.game; const mv=g.dbg.moves(); for(const [x,y] of mv){ g.tap(x,y); } await new Promise(r=>setTimeout(r,1400));
  return { n, taps: mv.length, par: g.dbg.par(), over: !!g.over, won: document.getElementById('sg-retry').hidden, stars: g.stars() }; }"""
BOT_CONS = """async (n)=>{ __so.startSubGame('cons', n, {test:1}); await new Promise(r=>setTimeout(r,500));
  const g=__so.SG.game; const E=g.dbg.edges(); for(const k of E){ const [a,b]=k.split('-').map(Number); const A=g.dbg.pt(a), B=g.dbg.pt(b); g.down(A[0],A[1]); g.up(); g.down(B[0],B[1]); g.up(); g.down(-99,-99); g.up(); } await new Promise(r=>setTimeout(r,1600));
  return { n, edges: E.length, name: g.dbg.name, stars: g.dbg.n, decoys: g.dbg.decoys, over: !!g.over, s: g.stars() }; }"""
BOT_SPEC = """async (n)=>{ __so.startSubGame('spectrum', n, {test:1}); await new Promise(r=>setTimeout(r,500));
  const g=__so.SG.game; const kinds=[]; let guard=0; while(!g.over && guard++<160){ await new Promise(r=>setTimeout(r,60)); const a=g.dbg.ans(); if(!a) continue; kinds.push(g.dbg.kind()); g.tap(a[0],a[1]); await new Promise(r=>setTimeout(r,450)); g.tap(5,5); }
  return { n, kinds: kinds.join(','), over: !!g.over, s: g.stars() }; }"""
BOT_SLING = """async (n)=>{ __so.startSubGame('sling', n, {test:1}); await new Promise(r=>setTimeout(r,500));
  const g=__so.SG.game; const r=g.dbg.search(500); return { n, ok: r.ok, tries: r.tries }; }"""
async def main():
    which=sys.argv[1]; stages=[int(x) for x in sys.argv[2].split(',')]; reps=int(sys.argv[3]) if len(sys.argv)>3 else 1
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg=await (await b.new_context(viewport={'width':390,'height':844},device_scale_factor=1,locale='ko-KR')).new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(ROOT+'index_테스트용.html?debug'); await pg.wait_for_timeout(2500)
        bot={'blocks':BOT_BLOCKS,'capture':BOT_CAPTURE,'cons':BOT_CONS,'spectrum':BOT_SPEC,'sling':BOT_SLING}[which]
        for n in stages:
            for _ in range(reps):
                r=await pg.evaluate(bot, n); print(json.dumps(r, ensure_ascii=False))
                await pg.evaluate("()=>{document.getElementById('sg-result').hidden=true}")
        print('ERR',errs[:4]); await b.close()
asyncio.run(main())
