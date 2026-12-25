# 출시 상태: 잠긴 채로 시작, 시험용 단추 없음 · 처음부터 다시 시작하고 되살리기 · 시험용 복사본은 지워짐
import asyncio, sys, os, pathlib
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2].as_uri() + '/'; SHOT = os.environ.get('SHOT'); K = 'starlightOdysseySave_v5'
async def main():
    bad = []
    def ck(n, ok, i=''):
        print('OK ' if ok else '실패', n, i)
        if not ok: bad.append(n)
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        cx = await b.new_context(viewport={'width': 390, 'height': 844}, locale='ko-KR'); pg = await cx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        async def load(): await pg.wait_for_timeout(4500)
        async def shot(n):
            if SHOT: await pg.screenshot(path=f'{SHOT}/so_{n}.png')
        await pg.goto(ROOT + 'index.html?open'); await load(); await pg.goto(ROOT + 'index.html'); await load(); await shot('home')
        ck('시험용 복사본 지움', await pg.evaluate(f"()=>localStorage.getItem('{K}_open')") is None)
        r = await pg.evaluate("""()=>{const q=s=>document.querySelector(s);return [q('#atlas-count').textContent,q('#launch-btn').innerText.trim(),!!q('#lab-btn'),!!q('#fps-meter'),q('#sub-1')&&q('#sub-1').dataset.sub]}"""); ck('처음 상태', '171/171' not in r[0] and '1' in r[1] and not r[2] and not r[3], r)
        await pg.evaluate("()=>{document.querySelectorAll('.show').forEach(e=>e.id&&/story/.test(e.id)&&e.classList.remove('show'));document.getElementById('sub-1').click()}"); await pg.wait_for_timeout(900); await shot('sub')
        s = await pg.evaluate("()=>[document.querySelectorAll('#sub-tabs button').length,document.querySelectorAll('.sc-card.shut').length,document.getElementById('sub-next').textContent,document.getElementById('sub-go').textContent]"); ck('서브 퍼즐 두 가지, 앞 단계부터', s[0] == 2 and s[1] >= 11 and '시험' not in s[2], s)
        # a voyage at level 37, started over, then brought back
        await pg.evaluate(f"()=>{{const s=JSON.parse(localStorage.getItem('{K}')||'{{}}');s.level=37;s.am=777;s.music=false;window.stop();localStorage.setItem('{K}',JSON.stringify(s))}}"); await pg.goto('about:blank'); await pg.goto(ROOT + 'index.html'); await load()
        ck('레벨 37', '37' in await pg.evaluate("()=>document.getElementById('launch-btn').innerText"))
        await pg.evaluate("()=>document.getElementById('settings-modal').classList.add('show')"); await pg.wait_for_timeout(300); ck('보관한 것이 없으면 숨김', await pg.evaluate("()=>document.getElementById('set-aside-row').offsetHeight===0"))
        await pg.evaluate("()=>document.getElementById('set-over').click()"); await pg.wait_for_timeout(300); await shot('ask'); await pg.evaluate("()=>document.getElementById('over-yes').click()"); await load()
        g = await pg.evaluate(f"()=>{{const s=JSON.parse(localStorage.getItem('{K}')||'{{}}'),a=JSON.parse(localStorage.getItem('{K}_aside'));return [document.getElementById('launch-btn').innerText,s.level||1,s.music,a.level,a.am]}}"); ck('처음부터, 설정은 그대로, 지난 항해 보관', g[1] == 1 and g[2] is False and g[3] == 37 and g[4] == 777, g)
        await pg.evaluate("()=>document.getElementById('settings-modal').classList.add('show')"); await pg.wait_for_timeout(300); await shot('aside'); await pg.evaluate("()=>document.getElementById('set-aside').click()"); await pg.wait_for_timeout(200); await pg.evaluate("()=>document.getElementById('over-yes').click()"); await load()
        ck('되살리기', '37' in await pg.evaluate("()=>document.getElementById('launch-btn').innerText"))
        ck('오류 없음', not errs, errs[:3]); print('실패' if bad else '통과', bad); await b.close()
    sys.exit(1 if bad else 0)
asyncio.run(main())
