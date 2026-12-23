# 보스 혜성: 쓰러뜨리면 뿌린 얼음이 함께 깨지고, 많이 남긴 만큼 별이 줄어드는지 · 판이 머리글·안내글과 겹치지 않는지
import asyncio, sys, pathlib
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2].as_uri() + '/'
SHOT = pathlib.Path(__file__).resolve().parent / '_shots'
async def main():
    SHOT.mkdir(exist_ok=True); bad = []
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        async def page(w, h):
            pg = await (await b.new_context(viewport={'width': w, 'height': h}, locale='ko-KR')).new_page()
            pg.on('pageerror', lambda e: bad.append(str(e))); await pg.goto(ROOT + 'index.html?debug'); await pg.wait_for_timeout(1800)
            await pg.evaluate("()=>{const s=__so.save;s.voy.act=3;s.visited=['earth','moon','venus','mars'];s.loc='mars';__so.openLobby()}"); return pg
        pg = await page(390, 844)
        for n, cost in ((2, 0), (5, 1), (9, 1)):
            r = await pg.evaluate("""async(n)=>{document.querySelectorAll('.modal.show').forEach(m=>m.classList.remove('show'));__so.save.level=60;__so.launchLevel({});await new Promise(r=>setTimeout(r,900));
              const B=__so.boss,g=__so.grid;if(!B||B.kind!=='comet')return 'no comet';let k=0;for(let r=7;r>=0&&k<n;r--)for(let c=0;c<8&&k<n;c++)if(g[r][c]&&g[r][c].kind==='gem'&&!__so.iceGrid[r][c]){__so.iceGrid[r][c]=1;B.thrown.add(r+','+c);k++}
              const before=__so.bossIceLeft();__so.hurtBoss(B.hp);let left=0;for(const q of B.thrown){const [r,c]=q.split(',');left+=__so.iceGrid[r][c]}
              return {before,left,cost:__so.bossPenalty(),kept:B.left}}""", n)
            print(n, r)
            if r != {'before': n, 'left': 0, 'cost': cost, 'kept': n}: bad.append([n, r])
        await pg.wait_for_timeout(300); await pg.screenshot(path=str(SHOT / 'boss_ice.png'))
        for w, h in ((320, 568), (375, 667), (390, 844)):
            pg = await page(w, h)
            for loc, lv in (('earth', 11), ('venus', 12), ('mars', 60)):
                o = await pg.evaluate("""async([l,v])=>{document.querySelectorAll('.modal.show').forEach(m=>m.classList.remove('show'));__so.save.loc=l;__so.save.level=v;__so.launchLevel({});await new Promise(r=>setTimeout(r,900));
                  const q=s=>document.querySelector(s).getBoundingClientRect(),a=q('.game-hud'),c=q('#board-canvas'),s=q('#status-line'),t=q('.tool-row');return [Math.round(c.top-a.bottom),Math.round(s.top-c.bottom),Math.round(t.top-s.bottom),Math.round(innerHeight-t.bottom)]}""", [loc, lv])
                print(w, loc, o)
                if min(o) < -7: bad.append([w, loc, o])
            await pg.screenshot(path=str(SHOT / f'fit_{w}.png'))
        await b.close()
    print('실패' if bad else '통과', bad[:4]); sys.exit(1 if bad else 0)
asyncio.run(main())
