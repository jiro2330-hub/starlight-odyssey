# 먼 곳의 장소 규칙 8가지와 정체불명의 신호: 규칙대로 움직이는지, 한 판이 멈추지 않는지, 장소마다 규칙이 붙는지, 3막 전에는 신호가 없는지
import asyncio, sys, pathlib
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2].as_uri() + '/'
PLAY = """async([k,n])=>{const S=__so,W=ms=>new Promise(r=>setTimeout(r,ms)),out={k,moves:0,turned:0,bad:[]};
  S.save.level=243;S.save.loc='earth';S.setPlaceTry(k);S.launchLevel({});S.setPlaceTry(null);await W(2600);
  const idle=async()=>{let i=0;while((S.state.busy||S.grid.flat().some(t=>t&&t.falling))&&!S.state.roundEnded&&i++<900)await W(20);if(i>=900)out.bad.push('stuck')};
  const lit=()=>S.mask.map((m,r)=>m.map((x,c)=>x&&S.litCell(r,c)?1:0).join('')).join('|');
  for(let i=0;i<n;i++){await idle();if(S.state.roundEnded)break;
    const h=S.cfg.holes,a=h&&S.grid[h[0][0]][h[0][1]],L0=lit(),g0=S.cfg.gravity,mv=S.findPossibleMove();if(!mv){out.bad.push('nomove');break}
    if(mv.some(p=>!S.litCell(p.r,p.c)))out.bad.push('hint in shadow');
    // a swap in the dark part must be refused
    if(i===1&&/pulsar|transit|sunpath/.test(k)){let d=null;for(let r=0;r<8;r++)for(let c=0;c<7;c++)if(S.mask[r][c]&&S.mask[r][c+1]&&!S.litCell(r,c))d=d||{r,c};const m=S.state.movesLeft;await S.trySwap(d,{r:d.r,c:d.c+1});if(S.state.movesLeft!==m)out.bad.push('moved in shadow')}
    if(mv.length===1)await S.tapSpecial(mv[0].r,mv[0].c);else await S.trySwap(mv[0],mv[1]);await idle();out.moves++;
    if(k==='pulsar'||k==='transit'||k==='sunpath'){if(lit()!==L0)out.turned++}else if(k==='skyturn'){if(S.cfg.gravity!==g0)out.turned++}
    else if(k==='frost'){if(S.frostAim)out.turned++}else if(k==='dark')out.turned=S.grid.flat().filter(t=>t&&t.dark).length;else out.turned++;
    for(let r=0;r<8;r++)for(let c=0;c<8;c++){const t=S.grid[r][c];if(S.mask[r][c]&&!S.state.roundEnded&&(!t||Math.abs(t.x-c)>0.01||Math.abs(t.y-r)>0.01||t.alpha<0.99||t.scaleX<0.7))out.bad.push([r,c,'odd tile'])}}
  return out}"""
async def main():
    bad = []
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        pg = await (await b.new_context(viewport={'width': 390, 'height': 844}, locale='ko-KR')).new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); await pg.goto(ROOT + 'index.html?debug'); await pg.wait_for_timeout(1800)
        r = await pg.evaluate("""()=>{const S=__so,n={};let boss=0,early=0;for(const d of S.DESTS){const w=S.worldOf(d);n[w]=(n[w]||0)+1;for(const l of [500,510]){const c=S.getLevelConfig(l,d);if(l%10===0&&S.FAR_RULES.includes(c.world))boss++}}
          for(let l=1;l<400;l++)if(S.getLevelConfig(l,S.DEST_MAP.sgrA).signal)early++;S.save.voy.act=3;let late=0;for(let l=1;l<400;l++)if(S.getLevelConfig(l,S.DEST_MAP.pluto).signal)late++;return {n,boss,early,late}}""")
        print(r)
        if r['boss'] or r['early'] or r['late'] < 20 or any(k not in r['n'] for k in ('pulsar', 'transit', 'sunpath', 'skyturn', 'wobble', 'frost', 'dark', 'wormhole')): bad.append('장소')
        for k in ('pulsar', 'transit', 'sunpath', 'skyturn', 'wobble', 'frost', 'dark', 'wormhole'):
            r = await pg.evaluate(PLAY, [k, 7]); print(r)
            if r['bad'] or r['moves'] < 5 or (k not in ('dark',) and not r['turned']): bad.append(k)
        r = await pg.evaluate("""async()=>{const S=__so,W=ms=>new Promise(r=>setTimeout(r,ms));S.save.signal=0;S.save.level=243;S.setSignalTry(true);S.launchLevel({});S.setSignalTry(false);await W(2600);
          let p=null;for(let r=0;r<8;r++)for(let c=0;c<8;c++)if(S.grid[r][c]&&S.grid[r][c].signal)p=[r,c];const w=S.save.wallet;S.hitCells([p.join(',')]);return {p,n:S.save.signal,w:S.save.wallet-w}}"""); print(r)
        if r['n'] != 1 or r['w'] != 15: bad.append('신호')
        print('ERR', errs); print('실패' if bad else '통과', bad); await b.close()
    sys.exit(1 if bad or errs else 0)
asyncio.run(main())
