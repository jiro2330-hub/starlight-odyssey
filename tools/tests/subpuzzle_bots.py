import asyncio, json, sys
from playwright.async_api import async_playwright
import pathlib as _pl
ROOT = _pl.Path(__file__).resolve().parents[2].as_uri() + '/'   # 저장소 폴더 (index.html 이 있는 곳)
BOT_BLOCKS = """async (n)=>{ __so.save.subMoves=1e6; delete __so.save.subRun.blocks[n]; __so.startSubGame('blocks', n, {test:1}); await new Promise(r=>setTimeout(r,80));
  const g=__so.SG.game, D=g.dbg, N=8, on=D.on, Q=D.Q; let guard=0;
  const val=(B)=>{ let s=0; for(let k=0;k<N;k++){ let a=0,b=0,A=0,C=0; for(let j=0;j<N;j++){ if(on(k,j)){A++;if(B[k][j])a++} if(on(j,k)){C++;if(B[j][k])b++} } s+=(A?Math.pow(a/A,3)*6:0)+(C?Math.pow(b/C,3)*6:0); }
    for(let r=0;r<N;r++)for(let c=0;c<N;c++) if(on(r,c)&&!B[r][c]){ let w=0; for(const [a,b] of [[0,1],[1,0],[0,-1],[-1,0]]) if(!on(r+a,c+b)||B[r+a][c+b]) w++; if(w===4) s-=5; else if(w===3) s-=1.6; s+=0.35; } return s; };
  while(!g.over && guard++<400){
    const tray=D.tray(); let best=null;
    tray.forEach((p,i)=>{ if(p.used) return; for(let r=0;r<N;r++)for(let c=0;c<N;c++){ if(!D.fits(p,r,c)) continue;
      const B=D.B.map(x=>x.slice()); for(const [dr,dc] of p.cells) B[r+dr][c+dc]=1; let L=0; const S=new Set();
      for(let k=0;k<N;k++){ let a=1,b=1,x=0,y=0; for(let j=0;j<N;j++){ if(on(k,j)){x=1;if(!B[k][j])a=0} if(on(j,k)){y=1;if(!B[j][k])b=0} } if(x&&a){L++;for(let j=0;j<N;j++)if(on(k,j))S.add(k+','+j)} if(y&&b){L++;for(let j=0;j<N;j++)if(on(j,k))S.add(j+','+k)} }
      let mk=0,rk=0; for(const q of S){ const [a,b]=q.split(',').map(Number); if(D.marks.has(q))mk++; if(D.B[a][b]<0)rk++; B[a][b]=D.B[a][b]===-2?-1:0; }
      let near=0; for(const q of D.marks){ const [a,b]=q.split(',').map(Number); let x=0,y=0; for(let j=0;j<N;j++){ if(on(a,j)&&B[a][j])x++; if(on(j,b)&&B[j][b])y++; } near+=Math.max(x,y)*0.5; }
      if(Q.rocks) for(let a=0;a<N;a++)for(let b=0;b<N;b++) if(B[a][b]<0){ let x=0,y=0; for(let j=0;j<N;j++){ if(on(a,j)&&B[a][j])x++; if(on(j,b)&&B[j][b])y++; } near+=Math.max(x,y)*0.4; }
      const sc=val(B)+near+L*(Q.lines?9:3)+mk*14+rk*12+(Q.dbl?(L>=2?60:-L*4):L>=2?6:0); if(!best||sc>best.sc) best={sc,i,r,c}; } });
    if(!best) break; D.place(best.i,best.r,best.c); if(guard%8===0) await new Promise(r=>setTimeout(r,0)); }
  return { n, won: D.won(), pieces: D.pieces(), lines: D.lines(), stars: g.stars(), left: D.left() }; }"""
BOT_CAPTURE = """async (n)=>{ __so.startSubGame('capture', n, {test:1}); await new Promise(r=>setTimeout(r,500));
  const g=__so.SG.game; const mv=g.dbg.moves(); for(const [x,y] of mv){ g.tap(x,y); } await new Promise(r=>setTimeout(r,1400));
  return { n, taps: mv.length, par: g.dbg.par(), over: !!g.over, won: document.getElementById('sg-retry').hidden, stars: g.stars() }; }"""
BOT_CONS = """async (n)=>{ __so.startSubGame('cons', n, {test:1}); await new Promise(r=>setTimeout(r,500));
  const g=__so.SG.game; const E=g.dbg.edges(); for(const k of E){ const [a,b]=k.split('-').map(Number); const A=g.dbg.pt(a), B=g.dbg.pt(b); g.down(A[0],A[1]); g.up(); g.down(B[0],B[1]); g.up(); g.down(-99,-99); g.up(); } await new Promise(r=>setTimeout(r,1600));
  return { n, edges: E.length, name: g.dbg.name, stars: g.dbg.n, decoys: g.dbg.decoys, over: !!g.over, s: g.stars() }; }"""
BOT_SLING = """async (n)=>{ __so.startSubGame('sling', n, {test:1}); await new Promise(r=>setTimeout(r,500));
  const g=__so.SG.game, D=g.dbg, r=D.search(500), t0=performance.now(); let near=0; if(D.dust.length!==3) throw new Error('no shards'); const S=D.dust.shot; D.aim(S[0], S[1]);
  while(D.state().fly && performance.now()-t0<30000) await new Promise(r=>setTimeout(r,60));
  return { n, ok: r.ok, tries: r.tries, won: !!g.over, shards: D.state().got, rings: D.state().cps, flight: +((performance.now()-t0)/1000).toFixed(1), stars: g.stars() }; }"""

# the piloting games run ahead of the clock: the bot calls draw() itself with a fake time, 60 frames a second
PILOT_RUN = """const c=document.createElement('canvas'); c.width=390; c.height=640; const ctx=c.getContext('2d'); let t=performance.now()+1e7, i=0;
  while(!g.over && i++<36000){ g.draw(ctx,390,640,t); t+=16.7; }
  const won = !!g.over && document.getElementById('sg-retry').hidden;"""
BOT_LANDER = """async (n)=>{ __so.startSubGame('lander', n, {test:1}); await new Promise(r=>setTimeout(r,300));
  const g=__so.SG.game, D=g.dbg; let hits=0, last=-9;
  D.auto=(s)=>{ const k=new Set(), W=D.way(), h=s.alt-Math.max(D.ground(s.x),0), dxm=(W.x-s.x)*200, near=Math.abs(dxm)<W.tol*200; if(s.hit!==last){last=s.hit;hits++}
    const tvx = near ? 0 : Math.max(-9, Math.min(9, dxm*0.16));
    if (s.vx < tvx-0.5) k.add('R'); else if (s.vx > tvx+0.5) k.add('L');
    const room = near ? h : Math.min(h, s.alt-W.floor), tvy = room<1 && !near ? 0.6 : -Math.max(D.LIM.vy*0.55, Math.min(13, room*0.16));
    if (s.vy < tvy) k.add('E'); return k; };
  """ + PILOT_RUN + """
  return { n, won, sec: Math.round(D.s.t), hits: hits, fuel: Math.round(D.s.fuel), stars: g.stars(), msg: won ? '' : g.failMsg }; }"""
BOT_BELT = """async (n)=>{ __so.startSubGame('belt', n, {test:1}); await new Promise(r=>setTimeout(r,300));
  const g=__so.SG.game, D=g.dbg; let minAmmo=100, dry=0, most=0, bestX=null, f=0, last={x:195,y:556};
  // holds fire all the time; ten looks a second, like a person: dodge first, then catch supplies, then line up on a rock
  D.auto=(s,w,h)=>{ minAmmo=Math.min(minAmmo,s.ammo); if(s.ammo<=0) dry++; most=Math.max(most,s.rocks.length+s.items.length); if(f++%6) return last;
    let best=null; const aimAt=s.rocks.filter(o=>o.size===2&&o.y>0&&o.y<s.y-120).sort((a,b)=>b.y-a.y)[0];
    for(let iy=0;iy<3;iy++) for(let i=0;i<=16;i++){ const cx=22+(w-44)*i/16, cy=h-60-iy*70; let d=Math.hypot(cx-s.x,cy-s.y)*0.02+iy*0.5;
      for(const o of s.rocks){ for(let t=0;t<=0.8;t+=0.1){ const q=Math.min(1,t*5), xx=s.x+(cx-s.x)*q, yy=s.y+(cy-s.y)*q, dd=Math.hypot(o.x+o.vx*t-xx,o.y+o.vy*t-yy), m=o.r+22; if(dd<m) d+=(m-dd)*(1.1-t); } }
      for(const c of s.items){ const t=Math.max(0,Math.min(1.2,(cy-c.y)/Math.max(60,c.vy))), v=c.kind==='fuel'?s.fuel:s.ammo; d-=Math.max(0,1-Math.hypot(c.x+c.vx*t-cx,c.y+c.vy*t-cy)/120)*(v<45?26:v<80?12:3); }
      if(aimAt) d+=Math.min(1,Math.abs(aimAt.x-cx)/80)*4;
      if(!best||d<best.d) best={d,x:cx,y:cy}; } return last=best; };
  """ + PILOT_RUN + """
  return { n, won, target: D.target, score: D.s.score, sec: Math.round(D.s.t), hp: D.s.hp, stars: g.stars(), dry, most, msg: won ? '' : g.failMsg }; }"""
async def main():
    which=sys.argv[1]; stages=[int(x) for x in sys.argv[2].split(',')]; reps=int(sys.argv[3]) if len(sys.argv)>3 else 1
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg=await (await b.new_context(viewport={'width':390,'height':844},device_scale_factor=1,locale='ko-KR')).new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(ROOT+'index_테스트용.html?debug'); await pg.wait_for_timeout(2500)
        bot={'blocks':BOT_BLOCKS,'capture':BOT_CAPTURE,'cons':BOT_CONS,'lander':BOT_LANDER,'belt':BOT_BELT,'sling':BOT_SLING}[which]
        for n in stages:
            for _ in range(reps):
                r=await pg.evaluate(bot, n); print(json.dumps(r, ensure_ascii=False))
                await pg.evaluate("()=>{document.getElementById('sg-result').hidden=true}")
        print('ERR',errs[:4]); await b.close()
asyncio.run(main())
