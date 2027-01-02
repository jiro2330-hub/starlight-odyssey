import asyncio, json, sys
from playwright.async_api import async_playwright
import pathlib as _pl
ROOT = _pl.Path(__file__).resolve().parents[2].as_uri() + '/'
LANG = sys.argv[1] if len(sys.argv) > 1 else 'ko'
KEY = 'starlightOdysseySave_v5'
bad = []
def ok(name, c, got=None):
    print(('  ok ' if c else '  NO ') + name, '' if c else got)
    if not c: bad.append(name)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        pg = await (await b.new_context(viewport={'width': 390, 'height': 844}, locale='ko-KR' if LANG == 'ko' else 'en-US')).new_page()
        pg.on('pageerror', lambda e: bad.append(str(e)))
        async def load(sv):
            await pg.goto(ROOT + 'index.html?debug'); await pg.evaluate("([k,s])=>localStorage.setItem(k,JSON.stringify(s))", [KEY, sv])
            await pg.goto(ROOT + 'index.html?debug'); await pg.wait_for_timeout(1800)
        base = dict(level=200, visited=['earth', 'moon', 'venus', 'mars'], loc='mars', tp=1000)
        # 1) old saves: earlier ships count as finished, removed parts and cheaper engines are paid back, once
        await load({**base, 'ship': dict(engine=8, tank=2, scanner=2, hull=1, cargo=3), 'fleet': dict(tier=2, owned=[1, 2], mods={'1': [0, 3], '2': [1, 1, 4], '3': [], '4': [], '5': []})})
        r = await pg.evaluate("()=>({tp:__so.save.tp,m:__so.save.fleet.mods,s:__so.save.ship})")
        want = 1000 + 620 + 200 + 2500 + (1150 - 575) + (1500 - 750)
        ok('환불', r['tp'] == want, [r['tp'], want]); ok('앞 배 완성 처리', len(r['m']['1']) == 10 and r['m']['2'] == [1, 4], r['m'])
        await pg.goto(ROOT + 'index.html?debug'); await pg.wait_for_timeout(1500)
        ok('환불은 한 번만', await pg.evaluate("()=>__so.save.tp") == want)
        # 2) modules never touch the puzzle: moves are the level's own, no free special blocks
        full = {str(t): list(range(10)) for t in range(1, 6)}
        await load({**base, 'fleetV2': 1, 'ship': dict(engine=9, tank=3), 'fleet': dict(tier=5, owned=[1, 2, 3, 4, 5], mods=full)})
        r = await pg.evaluate("()=>{const s=__so.save;s.streak=0;s.lastRes='clear';const o=[];for(const l of [21,57,123]){s.level=l;__so.launchLevel();o.push([__so.state.movesLeft,__so.cfg.moves,__so.grid.flat().filter(t=>t&&t.special).length*(__so.cfg.shower?0:1)])}return o}")
        ok('이동 추가·특수 블록 없음', all(a == c and n == 0 for a, c, n in r), r)
        r = await pg.evaluate("()=>[__so.MODS.map(m=>__so.modLv(m.key)), __so.SPINE.filter(s=>s.n&&s.key!=='unknown').map(s=>[s.n,__so.voyN(s)])]")
        ok('5단계 효과', r[0] == [5] * 10, r[0]); ok('목적지 판 수 -5, 절반 밑으로는 안 내려감', all(m == max(-(-n // 2), n - 5) for n, m in r[1]), r[1])
        # 3) buying the last module and upgrading
        await load({**base, 'fleetV2': 1, 'fleetV3': 1, 'tp': 415, 'ship': dict(engine=4, tank=2), 'fleet': dict(tier=1, owned=[1], mods={'1': list(range(9)), '2': [], '3': [], '4': [], '5': []})})
        await pg.evaluate("()=>__so.openShop('hangar')"); await pg.wait_for_timeout(1500); await pg.screenshot(path=f'fleet_{LANG}_9.png')
        ok('10개 전에는 업그레이드 버튼 없음', await pg.locator('.pill.up').count() == 0)
        await pg.evaluate("()=>[...document.querySelectorAll('#shop-list .mod-row button.buy')].pop().click()"); await pg.wait_for_timeout(900)
        r = await pg.evaluate("()=>[__so.save.tp,__so.save.fleet.mods[1].length]"); ok('마지막 모듈 구매', r == [35, 10], r)
        await pg.screenshot(path=f'fleet_{LANG}_10.png')
        await pg.evaluate("()=>{const b=document.querySelector('.pill.up');b.click();b.click()}"); await pg.wait_for_timeout(1200); await pg.screenshot(path=f'fleet_{LANG}_up1.png')
        await pg.wait_for_selector('#su-go:not([hidden])', timeout=30000); await pg.wait_for_timeout(900); await pg.screenshot(path=f'fleet_{LANG}_up2.png')
        r = await pg.evaluate("()=>[__so.save.fleet.tier,__so.save.fleet.owned,__so.save.tp,__so.modLv('engine')]"); ok('다음 배, 비용 없음, 효과 유지', r == [2, [1, 2], 35, 1], r)
        await pg.click('#su-go'); await pg.wait_for_timeout(900); ok('격납고로 돌아옴', await pg.locator('.hangar-view canvas').count() == 1); await pg.screenshot(path=f'fleet_{LANG}_t2.png')
        # 4) clearing a level with modules: robot, solar panels; both once a day
        await load({**base, 'fleetV2': 1, 'ship': dict(engine=4, tank=2), 'foundN': {'mars': 30, 'venus': 5}, 'fleet': dict(tier=1, owned=[1], mods={'1': list(range(10)), '2': [], '3': [], '4': [], '5': []})})
        async def clear():
            await pg.evaluate("()=>{__so.launchLevel(); setTimeout(()=>__so.onLevelClear(),500)}")
            for _ in range(60):
                await pg.wait_for_timeout(300); await pg.mouse.click(5, 400)
                if await pg.evaluate("()=>document.getElementById('result-modal').classList.contains('show')"): break
            return await pg.evaluate("()=>document.getElementById('result-cards').innerText")
        a = await clear(); await pg.screenshot(path=f'fleet_{LANG}_result.png'); await pg.evaluate("()=>{document.querySelectorAll('.modal.show').forEach(m=>m.classList.remove('show'))}"); c = await clear()
        w = ('탐사 로봇', '태양 전지판') if LANG == 'ko' else ('robot', 'Solar')
        ok('로봇·태양 전지판은 하루 첫 판만', all(x in a and x not in c for x in w), [a, c])
        print('ERR', bad); await b.close()
asyncio.run(main())
