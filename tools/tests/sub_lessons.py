# 서브 퍼즐과 사진 임무의 안내: 처음 열 때와 새 규칙이 나온 단계에서, 손이 가리키는 대로 하면 다음으로 넘어가는지, 글이 화면 안에 있는지, 한 번만 나오는지, 설명하는 동안 멈추는지
import asyncio, sys, os, pathlib
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2].as_uri() + '/'; SHOT = os.environ.get('SHOT'); ONLY = [a for a in sys.argv[1:]]
ST = "()=>{const e=document.querySelector('#coach');if(!e||e.style.visibility==='hidden')return null;const R=s=>e.querySelector(s).getBoundingClientRect(),t=R('.co-tx'),k=R('.co-skip'),h=R('.co-hole'),W=innerWidth,H=innerHeight;return {tag:e.querySelector('.co-tag').textContent,text:e.querySelector('p').textContent,do:e.classList.contains('do'),hole:[h.left,h.top,h.width,h.height].map(Math.round),fit:t.left>=0&&t.right<=W+1&&t.top>=0&&t.bottom<=H+1&&!(t.bottom>k.top+1&&t.top<k.bottom-1)&&h.width>20&&h.height>20&&h.left>-60&&h.top>-12&&h.left<W&&h.top<H}}"
HAND = "()=>{const e=document.querySelector('.co-hand'),x=parseFloat(e.style.left),y=parseFloat(e.style.top),t=e.classList.contains('tap');return [x,y,t?0:parseFloat(e.style.getPropertyValue('--dx')),t?0:parseFloat(e.style.getPropertyValue('--dy'))]}"
# 단계마다 처음 나오는 것 (기본 안내 다음에)
NEW = {'merge': {1: [], 6: ['hole']}, 'capture': {1: [], 3: ['cap'], 8: ['cap', 'lock']}, 'blocks': {1: [], 2: ['mark'], 3: ['shape'], 4: ['rock'], 5: ['dbl'], 7: ['drop'], 8: ['rock', 'hard']}, 'lander': {1: [], 3: ['rock'], 4: ['canyon'], 5: ['wind'], 6: ['devil'], 7: ['ledge']},
       'belt': {1: [], 2: ['r1'], 3: ['rcomet'], 4: ['r2'], 5: ['rsplit'], 6: ['rbin'], 7: ['r3'], 8: ['r4'], 9: ['rwall'], 10: ['rmoon']}, 'sling': {1: [], 3: ['move'], 4: ['rock'], 5: ['hole'], 6: ['wind', 'boost'], 7: ['boost', 'sun'], 9: ['boost', 'ring']}}
async def main():
    bad, errs = [], []
    def ck(n, ok, i=''): print('OK ' if ok else '실패', n, '' if ok else i, flush=True); bad.extend([] if ok else [n])
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        async def one(W, H, lang, games):
            cx = await b.new_context(viewport={'width': W, 'height': H}, locale=lang, has_touch=True, is_mobile=True); pg = await cx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); c = await cx.new_cdp_session(pg); ev = pg.evaluate
            async def until(old=None, t=8):
                for _ in range(t * 10):
                    s = await ev(ST)
                    if s and s['text'] != old: await pg.wait_for_timeout(250); return await ev(ST) or s
                    await pg.wait_for_timeout(100)
                return None
            T = lambda k, *q: c.send('Input.dispatchTouchEvent', {'type': k, 'touchPoints': [{'x': x, 'y': y} for x, y in q]})
            async def push(hold):
                h = await ev(HAND); await T('touchStart', (h[0], h[1]))
                for i in range(1, 9):
                    if h[2] or h[3]: await T('touchMove', (h[0] + h[2] * i / 8, h[1] + h[3] * i / 8))
                    await pg.wait_for_timeout(16)
                for _ in range(hold // 100):
                    await pg.wait_for_timeout(100)
                await T('touchEnd')
            n = [0]
            async def shot(k):
                if SHOT: n[0] += 1; await pg.screenshot(path=f'{SHOT}/sl_{W}_{n[0]:02d}_{k}.png')
            async def tap(): await pg.wait_for_timeout(250); await pg.touchscreen.tap(W / 2, H * 0.5)
            await pg.goto(ROOT + 'index.html?debug&tut'); await pg.wait_for_timeout(2500)
            await ev("()=>{const s=__so.save;s.tut={off:1};s.voy.act=2;s.voy.seen.intro=1;s.voy.launched.hubble=1;s.subMoves=200;s.hearts.n=5;document.querySelectorAll('.story-ov.show,.modal.show').forEach(m=>m.classList.remove('show'))}")
            for g in games:
                if g not in NEW: continue
                for k, rules in (NEW[g] if W == 390 else {max(NEW[g]): NEW[g][max(NEW[g])], 1: []}).items():
                    first = k == 1; await ev("([g,f])=>{const s=__so.save;s.met=f?{}:{['g_'+g]:1};s.subTut={};s.subRun={merge:{},blocks:{}};s.subMoves=200}", [g, first]); await ev("([g,k])=>__so.startSubGame(g,k,{test:1})", [g, k]); old, seen, ok = None, [], True
                    for i in range(8):
                        s = await until(old, 8 if not i else 3)
                        if not s: break
                        seen.append((s['tag'], s['do'])); await shot(f'{g}{k}_{i}')
                        if not s['fit']: ck(f'{W} {g} {k}단계 {i} 글과 빛이 화면 안', False, s)
                        old = s['text']
                        if s['do']:
                            for _ in range(5 if g != 'sling' else 1):
                                await push(900 if g in ('lander', 'belt') else 0); await pg.wait_for_timeout(300); z = await ev(ST)
                                if not z or z['text'] != old: break
                            else: ok = False
                            if not z or z['text'] != old: continue
                            ck(f'{W} {g} {k}단계 손대로 하면 넘어감', False, z); break
                        await tap()
                    m = sorted(x[2 + len(g) + 1:] for x in await ev("()=>Object.keys(__so.save.met)") if x.startswith('g_' + g + '_') and x != 'g_belt_way')
                    ck(f'{W} {g} {k}단계: ' + ('직접 해 보기 포함' if first else ','.join(rules)), (any(d for _, d in seen) and len(seen) >= 3 if first else m == sorted(rules)[:9] and len(seen) == len(rules)), (m, seen))
                    await ev("([g,k])=>{__so.save.met.g_blocks_shape=1;__so.startSubGame(g,k,{test:1})}", [g, k]); await pg.wait_for_timeout(1000); ck(f'{W} {g} {k}단계 두 번째에는 안 나옴', await ev(ST) is None, await ev(ST))
                    if first or k == max(NEW[g]):
                        await pg.touchscreen.tap(*await ev("()=>{const r=document.getElementById('sg-how').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}")); await pg.wait_for_timeout(300); await shot(f'{g}{k}_how')
                        r = await ev("()=>[document.getElementById('how-modal').classList.contains('show'),document.querySelectorAll('.how-row').length,__so.SG.hold,document.getElementById('sub-game').scrollWidth<=innerWidth]"); ck(f'{W} {g} {k}단계 깨는 법 목록, 그동안 멈춤', r[0] and r[1] >= len(rules)+(g != 'sling') and r[2] == 1 and r[3], r)
                        await ev("()=>document.querySelector('[data-close=how-modal]').click()"); await pg.wait_for_timeout(200); ck(f'{W} {g} 닫으면 다시 움직임', await ev("()=>__so.SG.hold") == 0)
                mid = await ev("()=>{const r=document.getElementById('sg-canvas').getBoundingClientRect();return r.top+r.height*.8}")
                if g == 'belt':   # 나는 중에 처음 나온 세 갈래 길: 멈추고 알려 준 뒤, 화면을 누르면 이어서
                    await ev("()=>{const s=__so.save;delete s.met.g_belt_way;__so.startSubGame('belt',1,{test:1})}"); await pg.wait_for_timeout(700); await T('touchStart', (W / 2, mid)); await ev("()=>__so.SG.game.dbg.openWays()"); s = await until(t=6); await shot('belt_way')
                    a = await ev("()=>__so.SG.game.dbg.s.t"); await T('touchEnd'); await pg.wait_for_timeout(400); z = await ev("()=>__so.SG.game.dbg.s.t"); ck(f'{W} 세 갈래 길 안내, 그동안 멈춤', bool(s) and s['fit'] and a == z, (s, a, z))
                    await tap(); await pg.wait_for_timeout(400); await shot('belt_wait'); ck(f'{W} 누르기 전에는 기다림', await ev("()=>__so.SG.hold") == 2 and await ev("()=>__so.SG.game.dbg.s.t") == z, await ev("()=>[__so.SG.hold,__so.SG.tell,__so.SG.game.started,__so.SG.game.over,__so.SG.game.dbg.s.t,(document.querySelector('#coach')||{}).textContent]"))
                    await T('touchStart', (W / 2, mid)); await pg.wait_for_timeout(300); await T('touchEnd'); ck(f'{W} 누르면 이어짐', await ev("()=>__so.SG.game.dbg.s.t") > z)
                await ev("()=>{document.getElementById('sg-close').click();document.querySelectorAll('.modal.show').forEach(m=>m.classList.remove('show'))}"); await pg.wait_for_timeout(200)
            if 'cons' in games:
                await ev("()=>{__so.save.met={};__so.skyJoin(__so.DEST_MAP['con-Ori'])}"); s = await until(); await shot('cons0'); ck(f'{W} 별자리 그림 안내', bool(s) and s['fit'] and not s['do'], s); await tap(); s = await until(s and s['text']); await shot('cons1'); await push(0); s2 = await until(s and s['text'], 3); await shot('cons2')
                ck(f'{W} 별 잇기 직접 해 보고 힌트 안내', bool(s and s2) and s['do'] and s['fit'] and s2['fit'] and not s2['do'], (s, s2)); await tap(); await pg.wait_for_timeout(200); await ev("()=>document.getElementById('sg-close').click()")
            if 'photo' not in games: await cx.close(); return
            for kind, keys in (('m51', ['p_frame', 'p_lit']), ('crab', ['p_ray']), ('antennae', ['p_pair']), ('butterfly', ['p_drift', 'p_guide']), ('catseye', ['p_orbit', 'p_hid']), ('m4_mars', ['p_line']), ('vg_tour', ['p_flyby']), ('cs_mosaic', ['p_mosaic']), ('jw_cliffs', ['p_mirror'])):
                await ev("f=>{__so.save.met=f?{}:{p_frame:1,p_lit:1,p_filter:1,p_shutter:1};for(const k of ['row','plane','bomb','rainbow','blackhole','pair'])__so.save.met['s_'+k]=1}", kind == 'm51'); await ev("id=>{document.querySelectorAll('.ph-card,.ph-plan').forEach(e=>e.remove());if(__so.PH&&__so.PH.focus)__so.PH.focus.end(0);__so.photoStart(id)}", kind); old, did = None, 0
                if kind == 'crab': await pg.wait_for_timeout(2500); await ev("()=>{__so.photoTurn();__so.photoTurn()}")
                for i in range(7):
                    s = await until(old, 9 if not i else 5)
                    if not s: 
                        if kind == 'catseye' and i == 1: await ev("()=>{for(let i=0;i<4;i++)__so.photoTurn()}"); continue
                        break
                    await shot(f'{kind}_{i}'); old = s['text']
                    if not s['fit']: ck(f'{W} {kind} {i} 화면 안', False, s)
                    if s['do'] and kind in ('m4_mars', 'vg_tour', 'cs_mosaic', 'jw_cliffs'):
                        q = await ev("()=>__so.PH.light[0]"); await push(0); await pg.wait_for_timeout(1500); did = 1; z = await ev("()=>__so.PH.light[0]"); ck(f'{W} {kind} 손이 가리킨 수가 진행을 올림', z > q, (q, z))
                    elif s['do']:
                        q = await ev("()=>{__so.PH.light[0]=-60;return [__so.state.movesLeft,-60]}"); await push(0); await pg.wait_for_timeout(1500); z = await ev("()=>[__so.state.movesLeft,__so.PH.light[0]]"); did = 1
                        if kind == 'm51': ck(f'{W} 손이 가리킨 수가 빛을 모음', z[0] == q[0] - 1 and z[1] >= q[1] + 6, (q, z))
                    else: await tap()
                await ev("()=>{const b=document.querySelector('.co-skip');if(b)b.click()}")
                m = await ev("()=>Object.keys(__so.save.met)"); ck(f'{W} {kind} 안내 {keys}', all(k in m for k in keys) and (did or kind not in ('m51', 'm4_mars', 'vg_tour', 'cs_mosaic', 'jw_cliffs')), m)
                if kind == 'm51':
                    # 셔터: 멈춘 고리로 설명, 연습은 공짜, 그다음이 진짜
                    await pg.wait_for_timeout(600)
                    for _ in range(80):
                        if await ev("()=>!__so.state.busy&&!__so.PH.focus"): break
                        await pg.wait_for_timeout(100)
                    await ev("()=>{__so.PH.light=[99,99];__so.photoShots()}"); s = await until(); await shot('shutter'); ck(f'{W} 셔터 안내, 고리는 멈춤', bool(s) and s['fit'] and await ev("()=>__so.focusAt(performance.now()).g") == 2, s)
                    await tap(); await pg.wait_for_timeout(250); await shot('practice'); ck(f'{W} 연습 세 번', await ev("()=>__so.PH.focus&&__so.PH.focus.tries") == 3)
                    press = "w=>new Promise(r=>{const go=()=>{const f=__so.PH&&__so.PH.focus;if(!f)return r(0);const n=performance.now(),a=__so.focusAt(n);if(n>=f.t0&&(w?Math.abs(a.d-20)<22:a.d<-300&&a.d>-900)){document.querySelector('.ph-shot').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}));return r(1)}requestAnimationFrame(go)};go()})"
                    await ev(press, 0); ck(f'{W} 연습에서 빗나가도 빛은 그대로', await ev("()=>__so.PH.focus.tries===2&&__so.PH.light[0]===99&&!__so.PH.miss")); await ev(press, 1); await shot('ready'); ck(f'{W} 맞히면 이제 진짜', await ev("()=>__so.PH.focus.tries===0&&!__so.PH.focus.hit&&__so.PH.n===0"))
                    await ev(press, 1); await pg.wait_for_timeout(400); await shot('shot'); s = await until(t=8); await shot('filter'); ck(f'{W} 진짜로 한 장 찍고 필터 안내', await ev("()=>__so.PH.n") == 1 and bool(s) and s['fit'] and await ev("()=>'p_shutter' in __so.save.met"), s); await tap(); await pg.wait_for_timeout(300)
                    await ev("()=>{__so.PH.light=[99,99];__so.photoShots()}"); await pg.wait_for_timeout(700); ck(f'{W} 셔터 안내는 한 번만', await ev(ST) is None and await ev("()=>!__so.PH.focus.tries"))
                    await ev("()=>__so.howOpen()"); await pg.wait_for_timeout(300); await shot('photo_how'); ck(f'{W} 사진 임무 깨는 법 목록', await ev("()=>document.querySelectorAll('.how-row').length") >= 4); await ev("()=>document.querySelector('[data-close=how-modal]').click()")
            await cx.close()
        G = ONLY or [*NEW, 'cons', 'photo']
        await asyncio.gather(one(390, 844, 'ko-KR', G), one(320, 568, 'en-US', G)); await b.close()
    ck('오류 없음', not errs, errs[:3]); print('통과' if not bad else f'실패 {len(bad)}'); sys.exit(bool(bad))
asyncio.run(main())
