# 새 장치 안내: 처음 나온 장치마다 어디를 어떻게 깨는지, 손이 가리키는 수가 진짜로 그 장치를 깨는지, 목표 안내, 한 번만 나옴, 깨는 법 목록
import asyncio, sys, os, pathlib
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2].as_uri() + '/'; SHOT = os.environ.get('SHOT'); ALL = '--all' in sys.argv; PART = int(sys.argv[-1]) if ALL else 0   # --all 0..3: 장소 규칙 전부를 네 묶음으로
ST = "()=>{const e=document.querySelector('#coach');if(!e)return null;const w=innerWidth,h=innerHeight,R=s=>e.querySelector(s).getBoundingClientRect(),t=R('.co-tx'),k=R('.co-skip');return {tag:e.querySelector('.co-tag').textContent,text:e.querySelector('p').textContent,do:e.classList.contains('do'),fit:t.left>=0&&t.right<=w&&t.top>=0&&t.bottom<=h&&(k.top>=t.bottom-2||k.bottom<=t.top+2),box:[t.top,t.bottom,k.top]}}"
SET = "([lv,act])=>{const s=__so.save;s.level=lv;s.voy.act=act;s.voy.hi=40;s.met={};s.tut={off:1};s.hearts=5}"
async def main():
    bad, errs = [], []
    def ck(n, ok, i=''): print('OK ' if ok else '실패', n, i); bad.extend([] if ok else [n])
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        async def one(W, H, lang):
            cx = await b.new_context(viewport={'width': W, 'height': H}, locale=lang, has_touch=True, is_mobile=True); pg = await cx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); c = await cx.new_cdp_session(pg)
            async def until(old=None, t=14):
                for _ in range(t * 10):
                    s = await pg.evaluate(ST)
                    if s and s['text'] != old: await pg.wait_for_timeout(450); return await pg.evaluate(ST) or s
                    await pg.evaluate("()=>{const b=document.querySelector('.story-ov.show .st-btn');if(b)b.click()}")
                    await pg.wait_for_timeout(100)
                return None
            async def push():
                h = await pg.evaluate("()=>{const e=document.querySelector('.co-hand'),x=parseFloat(e.style.left),y=parseFloat(e.style.top),t=e.classList.contains('tap');return [x,y,t?0:parseFloat(e.style.getPropertyValue('--dx')),t?0:parseFloat(e.style.getPropertyValue('--dy'))]}")
                await c.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': h[0], 'y': h[1]}]})
                if h[2] or h[3]:
                    for i in range(1, 7): await c.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': h[0] + h[2] * i / 6, 'y': h[1] + h[3] * i / 6}]}); await pg.wait_for_timeout(16)
                await c.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
            n = [0]
            async def shot(k):
                if SHOT: n[0] += 1; await pg.screenshot(path=f'{SHOT}/le_{W}_{n[0]:02d}_{k}.png')
            await pg.goto(ROOT + 'index.html?debug&tut'); await pg.wait_for_timeout(3000)
            # 기본 장치 네 가지: 알려 주기 → 손이 가리키는 수 → 그 장치가 실제로 줄어듦 → 목표
            for lv, key in () if ALL else ((3, 'ice'), (9, 'rock'), (14, 'probe'), (19, 'lock')):
                await pg.evaluate(SET, [lv, 2]); await pg.evaluate("()=>__so.launchLevel({})"); s = await until(); await shot(key)
                ck(f'{W} {key} 알려 줌', bool(s) and not s['do'] and s['fit'], s)
                how = "()=>{const e=document.getElementById('status-line').textContent;return e}"; line = await pg.evaluate(how); ck(f'{W} {key} 판 아래에도 깨는 법', bool(s) and s['text'].lower() in line.lower(), line)
                left = f"()=>{{const d=__so.lessonList().find(d=>d.key==='{key}').cells();return ['{key}'==='probe'?-Math.max(...d.map(q=>q[0])):d.length,__so.state.progress['{key}']]}}"; a = await pg.evaluate(left)
                await pg.touchscreen.tap(W / 2, H * 0.6); s2 = await until(s and s['text']); await shot(key + '_do'); ck(f'{W} {key} 직접 해 보기', bool(s2) and s2['do'] and s2['fit'], s2)
                if not s2 or not s2['do']: continue
                m = await pg.evaluate("()=>__so.state.movesLeft"); await push(); s3 = await until(s2['text']); await shot(key + '_goal'); z = await pg.evaluate(left)
                ck(f'{W} {key} 손이 가리킨 수가 그 장치를 깸', await pg.evaluate("()=>__so.state.movesLeft") == m - 1 and (z[0] < a[0] or z[1] > a[1]), (a, z)); ck(f'{W} {key} 목표 안내', bool(s3) and not s3['do'] and s3['fit'] or await pg.evaluate(f"()=>__so.state.goals.some(g=>g.type==='{key}'&&__so.state.progress['{key}']>=g.target)"), s3)
                await pg.touchscreen.tap(W / 2, H * 0.6); await pg.wait_for_timeout(300)
                await pg.evaluate("()=>__so.launchLevel({})"); await pg.wait_for_timeout(4500); s = await pg.evaluate(ST); ck(f'{W} {key} 두 번째에는 안 나옴', not s or not s['tag'] or s['text'] != s2['text'], s and s['text'])
            if ALL: await pg.evaluate('()=>{__so.save.level=34;__so.launchLevel({})}'); await pg.wait_for_timeout(1500)
            # 깨는 법 목록
            await pg.evaluate("()=>{const b=document.querySelector('.co-skip');if(b)b.click()}"); await pg.touchscreen.tap(*await pg.evaluate("()=>{const r=document.getElementById('game-how').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}")); await pg.wait_for_timeout(500); await shot('how')
            ck(f'{W} 깨는 법 목록', await pg.evaluate("()=>document.getElementById('how-modal').classList.contains('show')&&document.querySelectorAll('.how-row').length>0&&[...document.querySelectorAll('.how-row p')].every(e=>e.textContent.length>5)")); await pg.evaluate("()=>document.querySelector('#how-modal [data-close]').click()")
            ck(f'{W} 맨 위 줄이 넘치지 않음', await pg.evaluate("()=>{const t=document.querySelector('#game-screen .game-top');return t.scrollWidth<=t.clientWidth+1}"))
            # 보스와 장소의 규칙
            worlds = ['vortex', 'feed', 'heat']
            if ALL: allw = await pg.evaluate('()=>__so.lessonWorlds'); worlds = allw[PART::4]
            elif W == 390: worlds = ['cloud', 'fog', 'dark', 'flare', 'vortex', 'pulsar', 'mirror', 'heat', 'feed', 'lava', 'sort', 'rain']
            for w in worlds + ['BOSS', 'FOE']:
                await pg.evaluate(SET, [30 if w == 'BOSS' else 34, 2])
                await pg.evaluate("(w)=>{const s=__so.save;s.met={ice:1,rock:1,lock:1,probe:1,ice2:1,ice3:1,rock2:1,rock3:1,color6:1};s.seenWorld={};__so.setPlaceTry(w==='BOSS'||w==='FOE'?null:w);__so.setFoeTry(w==='FOE'?{world:null,kinds:['frosty'],max:1,hp:2,every:3,goal:2}:null);__so.launchLevel({})}", w)
                s = await until(); await shot(w); ok = bool(s) and not s['do'] and s['fit']; i = s
                if ok: await pg.touchscreen.tap(W / 2, H * 0.6); s2 = await until(s['text']); await shot(w + '_2'); ok = bool(s2) and s2['fit']; i = (s['tag'], s2 and s2['text'], s2 and s2['do'])
                ck(f'{W} {w}', ok, i); await pg.evaluate("()=>{const b=document.querySelector('.co-skip');if(b)b.click();__so.setPlaceTry(null);__so.setFoeTry(null)}")
            # 손 단계에서 창을 열면 안내가 비켜 주고, 망치를 쓰면 가리키는 수를 다시 찾음 · 옆으로 떨어지는 곳의 착륙선
            if not ALL and W == 390:
                await pg.evaluate(SET, [3, 2]); await pg.evaluate("()=>{__so.save.tools.hammer=9;__so.launchLevel({})}"); s = await until(); await pg.touchscreen.tap(W / 2, H * 0.6); s = await until(s['text'])
                vis = "()=>{const e=document.querySelector('#coach');return e?getComputedStyle(e).visibility:''}"; await pg.evaluate("()=>document.getElementById('game-how').click()"); await pg.wait_for_timeout(400); v = await pg.evaluate(vis); await pg.evaluate("()=>document.querySelector('#how-modal [data-close]').click()"); await pg.wait_for_timeout(400); ck('창이 열리면 안내가 비켜 줌', v == 'hidden' and await pg.evaluate(vis) == 'visible', v)
                hand = "()=>{const e=document.querySelector('.co-hand');return e&&!e.hidden?[parseFloat(e.style.left),parseFloat(e.style.top),parseFloat(e.style.getPropertyValue('--dx')),parseFloat(e.style.getPropertyValue('--dy'))]:null}"; h = await pg.evaluate(hand); m = await pg.evaluate("()=>__so.state.movesLeft")
                await pg.evaluate("()=>document.getElementById('tool-hammer').click()"); await pg.touchscreen.tap(h[0], h[1]); await pg.wait_for_timeout(4000); h = await pg.evaluate(hand)
                ok = bool(h) and await pg.evaluate("(h)=>{const R=document.getElementById('board-canvas').getBoundingClientRect(),s=R.width/8,at=(x,y)=>({r:Math.floor((y-R.top)/s),c:Math.floor((x-R.left)/s)});return __so.tryMove(at(h[0],h[1]),at(h[0]+h[2],h[1]+h[3]))>0}", h); ck('망치를 쓴 뒤에도 손이 되는 수를 가리킴', ok and await pg.evaluate("()=>__so.state.movesLeft") == m, h)
                await pg.evaluate("()=>{const b=document.querySelector('.co-skip');if(b)b.click()}"); await pg.evaluate(SET, [14, 2]); await pg.evaluate("()=>{__so.setPlaceTry('gravR');__so.save.met={w_gravR:1};__so.launchLevel({});__so.setPlaceTry(null)}"); s = await until(); ck('옆으로 떨어지는 곳의 착륙선', bool(s) and '떨어지는 쪽' in s['text'], s)
            # 처음 만든 특수 블록
            if W == 390:
                await pg.evaluate(SET, [34, 2]); await pg.evaluate("()=>{const k={};for(const d of ['ice','rock','lock','probe','ice2','rock2','color6'])k[d]=1;__so.save.met=k;__so.launchLevel({});}"); await pg.wait_for_timeout(3500)
                await pg.evaluate("()=>{const g=__so.grid;for(const r of g)for(const t of r)if(t&&t.kind==='gem'&&!t.locked){t.special='plane';return}}"); s = await until(); await shot('special'); ck('특수 블록 안내', bool(s) and s['do'], s)
            await cx.close()
        await asyncio.gather(one(390, 844, 'ko-KR'), one(320, 568, 'en-US'))
        await b.close()
    ck('오류 없음', not errs, errs[:3]); print('실패' if bad else '통과', bad); sys.exit(1 if bad else 0)
asyncio.run(main())
