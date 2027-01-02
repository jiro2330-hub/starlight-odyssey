# 막힌 판 도움: 같은 판을 연달아 실패했을 때만 이동을 더 주고, 깨면 사라진다. 다른 곳의 판에는 적용되지 않는다
import asyncio, os, pathlib, re, sys
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2]
SHOT = os.environ.get('SHOT')
SRC = (ROOT / 'src/p67b_econ.js').read_text(encoding='utf-8')
AFTER, MOVES = map(int, re.search(r'STUCK_AFTER = (\d+), STUCK_MOVES = (\d+)', SRC).groups())
SETUP = """()=>{const s=__so.save;s.level=27;s.loc='moon';if(!s.visited.includes('moon'))s.visited.push('moon');s.voy.act=3;s.voy.seen.shipdone=1;s.streak=0;s.lastRes='clear';s.hearts.inf=Date.now()+9e6;s.am=9e5;delete s.stuck;}"""
EXTRA = "()=>{__so.launchLevel();return __so.state.movesLeft-__so.cfg.moves}"   # 판이 원래 주는 이동보다 얼마나 많은지
FAIL = "()=>{__so.setMoves(0);__so.onLevelFail();return document.getElementById('result-copy').textContent}"
PRE = "()=>{document.querySelectorAll('.modal.show').forEach(m=>m.classList.remove('show'));document.getElementById('launch-btn').click();const e=document.getElementById('pre-hearts'),b=document.getElementById('pre-start').getBoundingClientRect();return {t:e.textContent,stars:document.getElementById('pre-stars').textContent,fit:e.scrollWidth<=e.clientWidth+1&&b.bottom<=innerHeight+1}}"

async def main():
    bad = []
    def ok(name, got, want):
        print('OK ' if got == want else '실패', name, got, '' if got == want else f'(기대 {want})')
        if got != want: bad.append(name)
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        for w, h, lang in ((390, 844, 'ko-KR'), (320, 568, 'en-US')):
            cx = await b.new_context(viewport={'width': w, 'height': h}, locale=lang, device_scale_factor=2 if SHOT else 1)
            pg = await cx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.goto((ROOT / 'index.html').as_uri() + '?debug'); await pg.wait_for_timeout(2500)
            ev = pg.evaluate
            await ev(SETUP)
            before = await ev(PRE)
            seen = []
            for i in range(AFTER):
                seen.append(await ev(EXTRA)); copy = await ev(FAIL)
                if i == AFTER - 2: early = copy
            ok(f'{lang} 처음부터 {AFTER}번째 도전까지 그대로', seen, [0] * AFTER)
            await pg.wait_for_timeout(700)
            if SHOT: await pg.screenshot(path=f'{SHOT}/stuck_fail_{w}.png')
            word = f'{MOVES}회 더' if lang == 'ko-KR' else f'{MOVES} extra moves'
            ok(f'{lang} 기준에 닿은 실패 화면에만 안내', (word in early, word in copy), (False, True))
            await ev("()=>{const h=__so.save.hearts;h.inf=0;h.n=1;h.t=Date.now()}")   # 하트가 모자랄 때 줄이 가장 길다
            pre = await ev(PRE); await pg.wait_for_timeout(700)
            if SHOT: await pg.screenshot(path=f'{SHOT}/stuck_pre_{w}.png')
            ok(f'{lang} 시작 창 안내', (f'+{MOVES}' in before['t'], f'+{MOVES}' in pre['t'], pre['fit']), (False, True, True))
            print('   ', pre['t'], '|', pre['stars'])
            ok(f'{lang} 켜짐', await ev(EXTRA), MOVES)
            await ev(FAIL)
            ok(f'{lang} 또 실패해도 같은 만큼만', await ev(EXTRA), MOVES)
            if lang != 'ko-KR':
                if errs: bad.append(errs[:2])
                await cx.close(); continue
            # 다시 켜도 이어진다
            await pg.reload(); await pg.wait_for_timeout(2500)
            ok('새로 열어도 이어짐', await ev(EXTRA), MOVES)
            # 깨면 사라진다 (다음 판, 그리고 같은 판으로 되돌려도)
            await ev("async()=>{__so.setMoves(1);await __so.onLevelClear()}")
            ok('깨면 기록 삭제', await ev("()=>[__so.save.level,!__so.save.stuck]"), [28, True])
            await ev("()=>{__so.save.streak=0;__so.save.level=27}")
            ok('깬 뒤에는 꺼짐', await ev(EXTRA), 0)
            # 다른 곳의 판에는 적용되지 않고, 지지 않고 돌아오면 이어지며, 거기서 지면 새로 센다
            await ev(SETUP); await ev("n=>{__so.save.stuck={k:'27@moon',n}}", AFTER)
            await ev("()=>{const s=__so.save;s.loc='mars';if(!s.visited.includes('mars'))s.visited.push('mars')}")
            ok('다른 곳에서는 꺼짐', await ev(EXTRA), 0)
            await ev("()=>{__so.save.loc='moon'}"); ok('지지 않고 돌아오면 이어짐', await ev(EXTRA), MOVES)
            await ev("()=>{__so.save.loc='mars'}"); await ev(EXTRA); await ev(FAIL); await ev("()=>{__so.save.loc='moon'}")
            ok('다른 곳에서 지고 오면 처음부터', await ev(EXTRA), 0)
            # 한 번의 도전은 한 번만 센다: 이동을 사서 이어 하다 또 져도 하나
            await ev(SETUP); await ev(EXTRA); await ev(FAIL)
            await ev("()=>document.querySelector('#result-reward button').click()"); await ev(FAIL)
            ok('이어 하기는 한 번으로 셈', await ev("()=>__so.save.stuck.n"), 1)
            # 그만둔 판은 세지 않는다
            await ev(SETUP); await ev(EXTRA); await ev(EXTRA)
            ok('그만둔 판은 세지 않음', await ev("()=>__so.save.stuck||null"), None)
            # 연승 보너스는 예전 그대로
            await ev(SETUP); await ev("()=>{__so.save.streak=4}")
            ok('연승 보너스 그대로', await ev(EXTRA), 2)
            if errs: bad.append(errs[:2])
            await cx.close()
        await b.close()
    print('실패' if bad else '통과', bad); sys.exit(1 if bad else 0)
asyncio.run(main())
