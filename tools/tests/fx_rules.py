import asyncio, json
from playwright.async_api import async_playwright
import pathlib as _pl
ROOT = _pl.Path(__file__).resolve().parents[2].as_uri() + '/'   # 저장소 폴더 (index.html 이 있는 곳)
# 레드팀이 찾은 문제가 다시 생기지 않는지:
#  1) 얼음 판에서 인공위성이 돈 뒤 반투명 보석이 남지 않는다
#  2) 모양이 불규칙한 판에서 탐사선 경로가 판 밖(빈 칸)을 지나지 않는다
#  3) 연출 중 화면을 누르면 그 수가 실제로 빨리 끝난다
LAB = "async (nm)=>{document.getElementById('lab-btn').click(); await new Promise(r=>setTimeout(r,150)); [...document.querySelectorAll('#lab-panel button')].find(b=>b.textContent===nm).click();}"
IDLE = "async ()=>{ await new Promise(r=>setTimeout(r,400)); for(let i=0;i<80;i++){ if(!__so.state.busy) return true; await new Promise(r=>setTimeout(r,150)); } return false; }"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        pg = await (await b.new_context(viewport={'width': 390, 'height': 844}, locale='ko-KR')).new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(ROOT + 'index_테스트용.html?debug'); await pg.wait_for_timeout(2500)
        res = {}
        # 1) satellite on an all-ice board
        faded = []
        for rep in range(3):
            await pg.evaluate("()=>__so.launchLevel(5)"); await pg.wait_for_timeout(2000)
            await pg.evaluate("()=>{const I=__so.ice; for(let r=0;r<8;r++)for(let c=0;c<8;c++) if(__so.mask[r][c]) I[r][c]=1;}")
            await pg.evaluate(LAB, "인공위성"); await pg.evaluate(IDLE); await pg.wait_for_timeout(400)
            faded.append(await pg.evaluate("()=>__so.grid.flat().filter(t=>t&&t.alpha<0.9).length"))
        res['faded_after_satellite'] = faded
        # 2) probe paths stay on the board, on every shaped board between levels 1 and 120
        off = await pg.evaluate("""async ()=>{ let off=0, total=0, zeroTurn=0;
          for (const lv of [6, 12, 47, 63, 90, 117]) { __so.launchLevel(lv); await new Promise(r=>setTimeout(r,900));
            const M=__so.mask; for(let r=0;r<8;r++)for(let c=0;c<8;c++){ if(!M[r][c]) continue; for (const ax of ['row','column']) { total++;
              const p=__so.probePath(r,c,ax); for (const [rr,cc] of p.cells) if(!M[rr]||!M[rr][cc]) off++; } } }
          return [off,total]; }""")
        res['probe_cells_off_board'] = off
        # 3) fast-forward: holding a finger during a scene runs the game clock at double speed, a tap does not,
        #    and a 1-second wait on that clock then takes about half a second
        await pg.evaluate("()=>__so.launchLevel(5)"); await pg.wait_for_timeout(2000)
        await pg.evaluate(LAB, "극초신성"); await pg.wait_for_timeout(700)
        box = await (await pg.query_selector('#board-canvas')).bounding_box()
        await pg.mouse.click(box['x'] + box['width'] / 2, box['y'] + box['height'] / 2)
        await pg.wait_for_timeout(250); res['fast_after_tap'] = await pg.evaluate("()=>__so.state.fast")
        await pg.mouse.down(); await pg.wait_for_timeout(300); res['fast_while_held'] = await pg.evaluate("()=>__so.state.fast")
        await pg.mouse.up(); res['fast_after_release'] = await pg.evaluate("()=>__so.state.fast")
        await pg.evaluate(IDLE)
        res['fast_after_move'] = await pg.evaluate("()=>__so.state.fast")
        res['ms_wait1000_fast'] = await pg.evaluate("async ()=>{ __so.setFast(true); const t=performance.now(); await __so.gameWait(1000); const d=performance.now()-t; __so.setFast(false); return Math.round(d); }")
        res['ms_wait1000_normal'] = await pg.evaluate("async ()=>{ const t=performance.now(); await __so.gameWait(1000); return Math.round(performance.now()-t); }")
        print(json.dumps(res))
        print('ERR', errs[:5]); await b.close()
asyncio.run(main())
