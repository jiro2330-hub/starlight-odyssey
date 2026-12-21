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
BOT_SLING = """async (n)=>{ __so.startSubGame('sling', n, {test:1}); await new Promise(r=>setTimeout(r,500));
  const g=__so.SG.game; const r=g.dbg.search(500); return { n, ok: r.ok, tries: r.tries }; }"""

# the piloting games run ahead of the clock: the bot calls draw() itself with a fake time, 60 frames a second
PILOT_RUN = """const c=document.createElement('canvas'); c.width=390; c.height=640; const ctx=c.getContext('2d'); let t=performance.now()+1e7, i=0;
  while(!g.over && i++<36000){ g.draw(ctx,390,640,t); t+=16.7; }
  const won = !!g.over && document.getElementById('sg-retry').hidden;"""
BOT_LANDER = """async (n)=>{ __so.startSubGame('lander', n, {test:1}); await new Promise(r=>setTimeout(r,300));
  const g=__so.SG.game, D=g.dbg;
  D.auto=(s)=>{ const k=new Set(), h=s.alt-D.ground(s.x), dxm=(D.padC-s.x)*200, near=Math.abs(dxm)<D.padW*200*0.3;
    const tvx = near ? 0 : Math.max(-6, Math.min(6, dxm*0.12));
    if (s.vx < tvx-0.25) k.add('R'); else if (s.vx > tvx+0.25) k.add('L');
    const tvy = (!near && h < 45) ? 0.3 : -Math.max(0.9, Math.min(9, h*0.09));
    if (s.vy < tvy) k.add('E'); return k; };
  """ + PILOT_RUN + """
  return { n, won, fuel: Math.round(D.s.fuel), stars: g.stars(), msg: won ? '' : g.failMsg }; }"""
BOT_DOCK = """async (n)=>{ __so.startSubGame('dock', n, {test:1}); await new Promise(r=>setTimeout(r,300));
  const g=__so.SG.game, D=g.dbg; let plan=null, left=0;
  // cruise at vc, then brake (1.1 m/s²) to vf so that we touch at vf; pick the pair that meets the port and misses debris
  const sim=(s,vc,vf)=>{ let a=s.a, d=s.d, t=s.t, v=s.v, hit=false; const dt=0.05; const dB=(vc*vc-vf*vf)/2.2+0.4;
    while(d>0 && t-s.t<240){ const tgt = d>dB ? vc : vf; if(v<tgt) v=Math.min(tgt,v+1.1*dt); else if(v>tgt) v=Math.max(tgt,v-1.1*dt); a+=D.spinAt(t)*dt; d-=v*dt; t+=dt;
      for(const q of D.debris) if(Math.abs(d-q.at)<q.r+0.4 && Math.abs(D.debrisX(q,t))<0.16) hit=true; }
    return hit?9:Math.abs(Math.atan2(Math.sin(a),Math.cos(a))); };
  D.auto=(s)=>{ const k=new Set(); if(left<=0){ let best=null; for(let i=0;i<14;i++) for(let j=0;j<5;j++){ const vc=0.4+i*0.14, vf=D.vmax*(0.45+0.1*j), o=(Math.max(0,vc-s.v)+(vc-vf))/1.1*D.burnRate>s.fuel*0.85?9:sim(s,vc,vf); if(!best||o<best.o) best={vc,vf,o}; }
      plan = best.o>=9 ? {vc:0,vf:0} : best; left=0.4; } left-=1/60;
    const dB=(plan.vc*plan.vc-plan.vf*plan.vf)/2.2+0.4, tgt = s.d>dB ? plan.vc : plan.vf;
    if(s.v<tgt-0.015) k.add('F'); else if(s.v>tgt+0.015) k.add('B'); return k; };
  """ + PILOT_RUN + """
  return { n, won, fuel: Math.round(D.s.fuel), stars: g.stars(), msg: won ? '' : g.failMsg }; }"""
BOT_BELT = """async (n)=>{ __so.startSubGame('belt', n, {test:1}); await new Promise(r=>setTimeout(r,300));
  const g=__so.SG.game, D=g.dbg;
  D.auto=(s,w,h,py)=>{ let best=null; for(let i=0;i<=24;i++){ const cx=0.06+0.88*i/24; let d=Math.abs(cx-s.x)*0.6;
      for(const o of s.rocks){ for(let tt=0;tt<=0.9;tt+=0.1){ const ox=o.x*w+o.vx*tt, oy=o.y+200*tt; const xx=s.x*w+(cx*w-s.x*w)*Math.min(1,tt*6); const dd=Math.hypot(ox-xx,oy-py); if(dd<o.r+26) d+=(o.r+26-dd)*(1.2-tt); } }
      for(const c of s.cells){ if(c.y<py+10 && c.y>py-300) d-=Math.max(0,1-Math.abs(c.x-cx)*6)*(s.fuel<60?30:6); }
      if(!best||d<best.d) best={d,cx}; } return best.cx; };
  """ + PILOT_RUN + """
  return { n, won, hp: D.s.hp, stars: g.stars(), msg: won ? '' : g.failMsg }; }"""
async def main():
    which=sys.argv[1]; stages=[int(x) for x in sys.argv[2].split(',')]; reps=int(sys.argv[3]) if len(sys.argv)>3 else 1
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg=await (await b.new_context(viewport={'width':390,'height':844},device_scale_factor=1,locale='ko-KR')).new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(ROOT+'index_테스트용.html?debug'); await pg.wait_for_timeout(2500)
        bot={'blocks':BOT_BLOCKS,'capture':BOT_CAPTURE,'cons':BOT_CONS,'lander':BOT_LANDER,'dock':BOT_DOCK,'belt':BOT_BELT,'sling':BOT_SLING}[which]
        for n in stages:
            for _ in range(reps):
                r=await pg.evaluate(bot, n); print(json.dumps(r, ensure_ascii=False))
                await pg.evaluate("()=>{document.getElementById('sg-result').hidden=true}")
        print('ERR',errs[:4]); await b.close()
asyncio.run(main())
