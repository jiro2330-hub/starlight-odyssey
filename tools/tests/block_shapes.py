# 블록 맞추기 모양: 긴 4칸·5칸, 3x3 등이 1단계부터 나오는지, 손에 쥔 큰 조각 수 제한, 받침 칸 안에 다 그려지는지, 끌어다 놓기 (너비 390·320)
import asyncio, sys, pathlib
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2].as_uri() + '/'
SHOT = pathlib.Path(__file__).resolve().parent / '_shots'; SHOT.mkdir(exist_ok=True)
line = lambda n, v=0: [[i, 0] if v else [0, i] for i in range(n)]
BIG = [line(5), line(5, 1), [[r, c] for r in range(3) for c in range(3)]]
SEEN = """async (n)=>{const seen={}, bad=[]; let maxBig=0;
  for(let k=0;k<150;k++){ __so.startSubGame('blocks',n,{test:1}); const D=__so.SG.game.dbg, T=D.tray();
    for(const p of T){ seen[JSON.stringify(p.cells)]=(seen[JSON.stringify(p.cells)]||0)+1; if(p.cells.some(q=>q[0]<0||q[1]<0||q[0]>4||q[1]>4)) bad.push(JSON.stringify(p.cells)); }
    maxBig=Math.max(maxBig,T.filter(p=>p.cells.length>=5).length);
    if(!T.some(p=>{for(let r=0;r<8;r++)for(let c=0;c<8;c++)if(D.fits(p,r,c))return true;return false})) bad.push('첫 손패를 놓을 수 없음'); }
  return {seen,maxBig,bad}}"""
async def main():
    bad = []
    def chk(n, ok, v=''): print(n, v, 'OK' if ok else 'X'); (None if ok else bad.append(n))
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        for w, h in ((390, 844), (320, 568)):
            pg = await (await b.new_context(viewport={'width': w, 'height': h}, locale='ko-KR', device_scale_factor=2)).new_page(); pg.on('pageerror', lambda e: bad.append(str(e)))
            await pg.goto(ROOT + 'index_테스트용.html?debug'); await pg.wait_for_timeout(2500)
            if w == 390:
                for n, least in ((1, 25), (12, 45)):
                    r = await pg.evaluate(SEEN, n); s = r['seen']
                    import json
                    has = [json.dumps(q, separators=(',', ':')) in s for q in (line(4), line(4, 1), *BIG)]
                    chk(f'{n}단계 모양', all(has) and len(s) >= least and not r['bad'] and r['maxBig'] <= (1 if n < 5 else 2), (len(s), has, r['maxBig'], r['bad'][:2]))
            await pg.evaluate("()=>{const r=document.getElementById('sg-result'); if(r) r.hidden=true; __so.startSubGame('blocks',2,{test:1})}"); await pg.wait_for_timeout(500)
            await pg.evaluate("(t)=>{const D=__so.SG.game.dbg; D.setTray(t)}", BIG); await pg.wait_for_timeout(700)
            # nothing but the pieces is drawn round the three slots: a piece that spilled out of its slot would leave light between them
            box = await (await pg.query_selector('#sg-canvas')).bounding_box(); g = await pg.evaluate("()=>{const g=__so.SG.game.dbg.geo();return {cs:g.cs,x0:g.x0,y0:g.y0,S:g.S,tray:g.tray}}")
            ok = all(q['x'] >= 0 and q['x'] + q['w'] <= box['width'] and q['y'] + q['h'] <= box['height'] + 1 and q['w'] / 5.8 >= 12 for q in g['tray']); chk(f'받침 {w}', ok, [round(g['tray'][0][k]) for k in 'wh'])
            await pg.screenshot(path=str(SHOT / f'blocks_big_{w}.png'))
            # drag each one so that it lands in a chosen corner of the board
            for i, (cells, (r0, c0)) in enumerate(zip(BIG, ((7, 3), (0, 0), (0, 5)))):
                mr = max(q[0] for q in cells) + 1; mc = max(q[1] for q in cells) + 1; t = g['tray'][i]
                await pg.mouse.move(box['x'] + t['x'] + t['w'] / 2, box['y'] + t['y'] + t['h'] / 2); await pg.mouse.down()
                X = box['x'] + g['x0'] + g['cs'] * (c0 + mc / 2); Y = box['y'] + g['y0'] + g['cs'] * (r0 + mr + 1.1)
                await pg.mouse.move(X, Y - 30, steps=4); await pg.mouse.move(X, Y, steps=3); await pg.wait_for_timeout(120)
                if i == 1: await pg.screenshot(path=str(SHOT / f'blocks_drag_{w}.png'))
                await pg.mouse.up(); await pg.wait_for_timeout(60)
                got = await pg.evaluate("([cs,r,c])=>cs.every(q=>__so.SG.game.dbg.B[q[0]+r][q[1]+c]>0)", [cells, r0, c0]); chk(f'끌어 놓기 {w} {i}', got, round(Y))
            await pg.context.close()
        await b.close()
    print('실패' if bad else '통과', bad[:5]); sys.exit(1 if bad else 0)
asyncio.run(main())
