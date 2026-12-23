# 빨리 감기: 누르고 있는 동안만 빨라지고 떼면 돌아오는지, 톡 누르기로는 아무 데서도 확 넘어가지 않는지 (불꽃놀이·여행 장면·퍼즐 연출)
import asyncio, sys, time, pathlib
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2].as_uri() + '/'
async def main():
    bad = []
    def chk(n, ok, v=''): print(n, v, 'OK' if ok else 'X'); (None if ok else bad.append(n))
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        async def fire(mode):
            cx = await b.new_context(viewport={'width': 400, 'height': 860}, locale='ko-KR'); pg = await cx.new_page(); pg.on('pageerror', lambda e: bad.append(str(e)))
            await pg.goto(ROOT + 'index.html?debug'); await pg.wait_for_timeout(2500)
            await pg.evaluate("()=>{__so.save.level=5; __so.launchLevel(5)}"); await pg.wait_for_timeout(2500)
            m0 = await pg.evaluate("()=>__so.state.movesLeft")
            await pg.evaluate("()=>{__so.onLevelClear(); return 1}"); t = time.time(); await pg.wait_for_timeout(300)
            await pg.mouse.move(200, 800 if mode == 'tap' else 500)
            if mode == 'tap':
                await pg.mouse.click(200, 500); await pg.wait_for_timeout(900)
                chk('불꽃놀이: 톡 눌러도 한 번에 안 터짐', m0 - await pg.evaluate("()=>__so.state.movesLeft") <= 3, m0 - await pg.evaluate("()=>__so.state.movesLeft"))
            if mode == 'hold':
                await pg.mouse.down(); await pg.wait_for_timeout(1500)
                chk('불꽃놀이: 누르는 동안 표시', await pg.evaluate("()=>getComputedStyle(document.querySelector('#game-screen .ff-mark')).visibility") == 'visible'); await pg.screenshot(path='/tmp/ff_game.png')
            for _ in range(400):
                if await pg.evaluate("()=>document.getElementById('result-modal').classList.contains('show')"): break
                await pg.wait_for_timeout(100)
            d = time.time() - t
            if mode == 'hold': await pg.mouse.up()
            chk('불꽃놀이 뒤 속도 원래대로 (' + mode + ')', not await pg.evaluate("()=>__so.state.fast")); await cx.close(); return d
        a, h = await fire('tap'), await fire('hold'); chk('불꽃놀이 시간 그냥/누름', h < a * .75, (round(a, 1), round(h, 1)))
        cx = await b.new_context(viewport={'width': 400, 'height': 860}, locale='ko-KR'); pg = await cx.new_page(); pg.on('pageerror', lambda e: bad.append(str(e)))
        await pg.goto(ROOT + 'index.html?debug'); await pg.wait_for_timeout(2500)
        async def trip(hold):
            await pg.evaluate("(h)=>{const s=__so.save; s.voy.act=3; s.visited=['earth','moon','mars']; s.loc=h?'moon':'earth'; s.ship.engine=6; __so.startTravel(__so.DEST_BY_ID?__so.DEST_BY_ID[h?'earth':'moon']:__so.DESTS.find(d=>d.id===(h?'earth':'moon')))}", hold)
            t = time.time(); await pg.wait_for_timeout(1200); on = "()=>document.getElementById('travel').classList.contains('show')"
            chk('여행 시작', await pg.evaluate(on))
            if hold: await pg.mouse.move(200, 500); await pg.mouse.down()
            else: await pg.mouse.click(200, 500); await pg.wait_for_timeout(300); chk('여행: 톡 눌러도 안 끝남', await pg.evaluate(on))
            if hold: await pg.wait_for_timeout(700); await pg.screenshot(path='/tmp/ff_travel.png')
            for _ in range(900):
                if not await pg.evaluate(on): break
                await pg.wait_for_timeout(100)
            if hold: await pg.mouse.up()
            return time.time() - t
        a, h = await trip(False), await trip(True); chk('여행 시간 그냥/누름', h < a * .75, (round(a, 1), round(h, 1)))
        await b.close()
    print('실패' if bad else '통과', bad[:5]); sys.exit(1 if bad else 0)
asyncio.run(main())
