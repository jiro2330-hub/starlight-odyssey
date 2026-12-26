# 새 장소 예순네 곳과 상상의 생물: 규칙대로 움직이는지, 판이 멈추지 않는지, 저장·지도·항해 길에 이어지는지
#   SHOT=폴더  그림 저장   BOT=판수  자동 풀이 성공률(비교용)
import asyncio, os, sys, pathlib, json
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2].as_uri() + '/'
SHOT, BOT = os.environ.get('SHOT'), int(os.environ.get('BOT', '0'))
FAST = "(()=>{const o=performance.now.bind(performance),t0=o(),K=%d;performance.now=()=>t0+(o()-t0)*K;const s=window.setTimeout;window.setTimeout=(f,m,...a)=>s(f,(m||0)/K,...a);const q=window.requestAnimationFrame;window.requestAnimationFrame=f=>q(()=>f(performance.now()))})()"
PLAY = """async([id,lv,n,smart])=>{const S=__so,W=ms=>new Promise(r=>setTimeout(r,ms)),out={id,moves:0,home:0,turned:0,bad:[]};
  S.save.level=lv;S.save.loc=id;if(!S.save.visited.includes(id))S.save.visited.push(id);await W(3500);document.querySelectorAll('.show').forEach(o=>o.classList.remove('show'));S.launchLevel({});await W(2600);
  const idle=async()=>{let i=0;while((S.state.busy||S.grid.flat().some(t=>t&&t.falling))&&!S.state.roundEnded&&i++<1500)await W(20);if(i>=1500)out.bad.push('stuck')};
  const al=()=>{const o=[];S.grid.forEach((q,r)=>q.forEach((t,c)=>{if(t&&t.kind==='alien')o.push([r,c,t])}));return o};
  await idle();const w=S.cfg.world;out.world=w;out.goals=S.cfg.goals.map(g=>[g.type,g.target]);out.start=al().length;
  for(let i=0;i<n;i++){await idle();if(S.state.roundEnded)break;const g0=S.cfg.gravity;let mv=S.findPossibleMove();if(!mv){out.bad.push('nomove');break}
    if(smart&&mv.length===2){let best=-1;for(let r=0;r<8;r++)for(let c=0;c<8;c++)for(const [y,x] of [[r,c+1],[r+1,c]]){const k=S.tryMove({r,c},{r:y,c:x});if(k&&k+Math.random()>best){best=k+Math.random();mv=[{r,c},{r:y,c:x}]}}}
    const m=S.state.movesLeft;if(mv.length===1)await S.tapSpecial(mv[0].r,mv[0].c);else await S.trySwap(mv[0],mv[1]);await idle();out.moves++;
    if(S.state.movesLeft!==m-1&&!S.state.roundEnded)out.bad.push('move not spent');if(S.cfg.gravity!==g0)out.turned++;
    if(!S.state.roundEnded){for(let r=0;r<8;r++)for(let c=0;c<8;c++){const t=S.grid[r][c];if(S.mask[r][c]&&(!t||Math.abs(t.x-c)>0.01||Math.abs(t.y-r)>0.01||t.alpha<0.99))out.bad.push([i,r,c,'odd tile',!t])}
      if(w==='mirror')for(const [r,c] of al())if(!al().some(([y,x])=>y===r&&x===7-c))out.bad.push('lone twin');if(!['thread','lava','echo','dustring','quad','cradle','jet','order','lens','seek','layers','power','charge','spiral','forge','balance','dye','clump','bridge','bar','vine','recipe','rooms','lane','catch','sort','phantom','chain','petal','ash','socket','flap','trail','ripen','variety','ferry','dice','moons','sweep','seesaw','well','crackle','geyser','rain','opposite','tailrun'].includes(w)&&out.goals[0][0]==='alien'&&!al().length&&(S.state.progress.alien||0)<out.goals[0][1])out.bad.push('no being')}
    if(out.bad.length>4)break}
  out.home=S.state.progress.alien||0;out.done=S.state.goals.every(g=>(g.type==='gem'?S.state.progress.gems[g.gemId]||0:S.state.progress[g.type]||0)>=g.target);out.g=S.state.goals.map(g=>[g.type,(g.type==='gem'?S.state.progress.gems[g.gemId]||0:S.state.progress[g.type]||0),g.target]);return out}"""
PLACES = [('ltt9779', 'mirror', 243), ('mycn18', 'sandglass', 317), ('cartwheel', 'ripple', 391),
  ('hd189733', 'gale', 251), ('k218', 'lure', 271), ('k2141', 'lava', 281), ('pso318', 'lantern', 301), ('kelt9', 'heat', 311), ('veil', 'thread', 341), ('wasp12', 'tug', 351), ('bubble', 'bubble', 361), ('rspup', 'echo', 371), ('blackeye', 'dustring', 431),
  ('lhs1140', 'slide', 252), ('hd80606', 'tide', 262), ('hr8799', 'quad', 292), ('pds70', 'feed', 322), ('ic63', 'paint', 353), ('westerlund2', 'cradle', 373), ('m82', 'jet', 443), ('stephan', 'order', 463), ('hoag', 'runner', 473), ('abell2218', 'lens', 483),
  ('proxima', 'flare', 242), ('kepler16', 'suns', 265), ('wasp107', 'puff', 295), ('wasp76', 'melt', 315), ('tres2', 'seek', 332), ('helix', 'layers', 345), ('m13', 'power', 382), ('cena', 'charge', 445), ('m101', 'spiral', 455), ('mice', 'herd', 475),
  ('gj367', 'forge', 262), ('osiris', 'timer', 305), ('betapic', 'whirl', 285), ('toi178', 'rhythm', 322), ('etacar', 'balance', 355), ('v838', 'dye', 365), ('m15', 'clump', 385), ('dcluster', 'bridge', 395), ('ngc1300', 'bar', 462), ('pera', 'vine', 482),
  ('wasp17', 'beam', 302), ('kepler452', 'recipe', 275), ('kepler51', 'streak', 312), ('kepler90', 'rooms', 335), ('trifid', 'lane', 352), ('sn1987a', 'catch', 405), ('tuc47', 'sort', 388), ('m74', 'phantom', 452), ('m83', 'chain', 472), ('arp273', 'petal', 478),
  ('ceres', 'well', 152), ('europa', 'crackle', 182), ('enceladus', 'geyser', 232), ('titan', 'rain', 252), ('triton', 'opposite', 312), ('halley', 'tailrun', 382),
  ('hartley2', 'seesaw', 156), ('pan', 'sweep', 192), ('janus', 'moons', 202), ('hyperion', 'dice', 208), ('charon', 'ferry', 256), ('psrb1257', 'ash', 325), ('ngc2392', 'socket', 405), ('m29', 'flap', 432), ('tarantula', 'trail', 462), ('m4', 'ripen', 422), ('ngc1365', 'variety', 535)]
if os.environ.get('ONLY'): PLACES = [p for p in PLACES if p[1] in os.environ['ONLY'].split(',')]
BARE = ('thread', 'lava', 'echo', 'dustring', 'quad', 'cradle', 'jet', 'order', 'lens', 'seek', 'layers', 'power', 'charge', 'spiral', 'forge', 'balance', 'dye', 'clump', 'bridge', 'bar', 'vine', 'recipe', 'rooms', 'lane', 'catch', 'sort', 'phantom', 'chain', 'petal', 'ash', 'socket', 'flap', 'trail', 'ripen', 'variety', 'ferry', 'dice', 'moons', 'sweep', 'seesaw', 'well', 'crackle', 'geyser', 'rain', 'opposite', 'tailrun')   # 판 위에 생물 칸이 없는 곳
async def main():
    bad = []
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']); errs = []
        async def page(fast=0, q='', **k):
            pg = await (await b.new_context(viewport={'width': 390, 'height': 844}, locale='ko-KR', **k)).new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
            if fast: await pg.add_init_script(FAST % fast)
            await pg.goto(ROOT + 'index.html?debug' + q); await pg.wait_for_timeout(2500); await pg.evaluate("()=>{__so.save.voy.act=3}"); return pg
        if BOT:
            async def run(sm, ids):
                pg = await page(8)
                for id, lv in ids:
                    w = h = t = 0
                    for i in range(BOT):
                        l = lv + i % 10; l += (l % 10 == 0)
                        r = await pg.evaluate(PLAY, [id, l, 40, sm]); w += r['done']; h += r['home']; t += r['goals'][0][1] if r['goals'][0][0] == 'alien' else 0
                        if r['bad']: print(id, l, r['bad'][:3])
                    print('bot', 'smart' if sm else 'plain', id, f'{w}/{BOT}', 'being', h, '/', t, flush=True)
            L = [(i, v) for i, _, v in PLACES]
            if os.environ.get('REF'): await asyncio.gather(run(1, [('earth', 250), ('con-UMa', 260)]), run(1, [('whirlpool', 390), ('orion', 310)])); return
            await asyncio.gather(run(1, L[::2]), run(1, L[1::2])); print('ERR', errs); return
        pg = await page()
        for id, w, lv in PLACES:
            r = await pg.evaluate(PLAY, [id, lv, 9, int(w in BARE)]); print(json.dumps(r, ensure_ascii=False))
            if r['bad'] or r['world'] != w or (w not in BARE and not r['start']) or (w in BARE and w not in ('cradle', 'seek', 'power', 'clump', 'sort', 'petal', 'bridge', 'ash', 'flap', 'trail', 'variety', 'moons', 'socket') and not r['home']) or (w == 'sandglass' and r['turned'] < 1 and r['moves'] > 4): bad.append(id)
        r = await pg.evaluate("""()=>{const S=__so,D=S.DESTS,o={n:D.length,last:D.slice(-65,-1).map(d=>d.id),spine:S.SPINE.map(s=>s.key),boss:0,cards:D.slice(-65,-1).map(d=>d.cards.length)};for(const d of D.slice(-65,-1)){const c=S.getLevelConfig(400,d);if(!c.boss||c.goals.some(g=>g.type==='alien'))o.boss++}
          S.save.visited=['earth','moon','mars','jupiter'];S.save.voy.act=3;S.save.voy.ch=S.SPINE.findIndex(x=>x.key==='trojans');o.trojans=S.spineOK(S.DEST_MAP.trojans);S.save.visited=['earth','moon','mars'];S.save.voy.ch=2;o.trojans0=S.spineOK(S.DEST_MAP.trojans);return o}"""); print(r)
        if r['n'] != 236 or r['boss'] or not r['trojans'] or r['trojans0']: bad.append('길')
        # a voyage saved before the three stops were put in: it must stay at the same stop
        pg2 = await page(); k = await pg2.evaluate("()=>{const s=__so.save;s.voy.act=3;s.voy.ch=13;s.voy.done=5;delete s.voy.sp;__so.persistSave();return 1}"); await pg2.reload(); await pg2.wait_for_timeout(2000)
        r = await pg2.evaluate("()=>{const v=__so.save.voy;return [__so.SPINE[v.ch].key,v.done]}"); print(r)
        if r != ['galaxy', 5]: bad.append('옛 저장')
        await pg2.evaluate("()=>{const s=__so.save;s.voy.act=3;s.voy.ch=15;s.voy.done=3;s.voy.sp=1;__so.persistSave()}"); await pg2.reload(); await pg2.wait_for_timeout(2000)
        r = await pg2.evaluate("()=>{const v=__so.save.voy;return [__so.SPINE[v.ch].key,v.done]}"); print(r)
        if r != ['sandglass', 3]: bad.append('옛 저장 2')
        await pg2.evaluate("()=>{const s=__so.save;s.voy.act=3;s.voy.ch=23;s.voy.done=4;s.voy.sp=2;__so.persistSave()}"); await pg2.reload(); await pg2.wait_for_timeout(2000)
        r = await pg2.evaluate("()=>{const v=__so.save.voy;return [__so.SPINE[v.ch].key,v.done]}"); print(r)
        if r != ['bubble', 4]: bad.append('옛 저장 3')
        await pg2.evaluate("()=>{const s=__so.save;s.voy.act=3;s.voy.ch=33;s.voy.done=2;s.voy.sp=3;__so.persistSave()}"); await pg2.reload(); await pg2.wait_for_timeout(2000)
        r = await pg2.evaluate("()=>{const v=__so.save.voy;return [__so.SPINE[v.ch].key,v.done]}"); print(r); await pg2.evaluate("()=>__so.persistSave()"); await pg2.reload(); await pg2.wait_for_timeout(2000)
        q = await pg2.evaluate("()=>{const v=__so.save.voy;return [__so.SPINE[v.ch].key,v.done,v.k,v.sp]}"); print(q)
        if r != ['jet', 2] or q != ['jet', 2, 'jet', 4]: bad.append('옛 저장 4')
        await pg2.evaluate("()=>{const s=__so.save;s.voy.act=3;s.voy.ch=12;s.voy.done=2;s.voy.sp=3;__so.persistSave()}"); await pg2.reload(); await pg2.wait_for_timeout(2000)   # 별자리에 있던 옛 저장
        r = await pg2.evaluate("()=>[__so.SPINE[__so.save.voy.ch].key,__so.voyComplete()]"); print(r)
        if r != ['slide', True]: bad.append('옛 저장 5')
        if SHOT:
            pathlib.Path(SHOT).mkdir(parents=True, exist_ok=True)
            pg = await page(q='&story')
            for id, w, lv in PLACES:
                await pg.evaluate("([id,lv])=>{const s=__so.save;s.voy.act=3;s.seenWorld={};s.voy.seen.intro=1;s.level=lv;s.loc=id;s.visited.push(id);document.querySelectorAll('.story-ov').forEach(o=>o.classList.remove('show','go'));__so.openLobby()}", [id, lv]); await pg.wait_for_timeout(4500); await pg.screenshot(path=f'{SHOT}/{w}_1.png')
                await pg.evaluate("()=>__so.launchLevel({})"); await pg.wait_for_timeout(3200); await pg.screenshot(path=f'{SHOT}/{w}_2.png')
                await pg.evaluate("()=>{const b=document.querySelector('.st-btn');b&&b.click()}"); await pg.wait_for_timeout(1500)
                for i in range(2): await pg.evaluate("async()=>{const m=__so.findPossibleMove();if(m.length===1)await __so.tapSpecial(m[0].r,m[0].c);else await __so.trySwap(m[0],m[1])}"); await pg.wait_for_timeout(600)
                await pg.screenshot(path=f'{SHOT}/{w}_3.png')
        print('ERR', errs); print('실패' if bad or errs else '통과', bad); await b.close()
    sys.exit(1 if bad or errs else 0)
if __name__ == "__main__": asyncio.run(main())
