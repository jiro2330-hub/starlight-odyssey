# 이야기 순서(v7.1): 1~40판 발사 역사, 41~60판 우리 우주선 · 상징적인 발사만 직접, 나머지는 결과 화면에 "발사했습니다" 줄 · 예전 기록 잇기 · 첫 우주선 값과 돌려주기 · 돌파 장면
import asyncio, sys, os, json, pathlib
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2].as_uri() + '/'; SHOT = os.environ.get('SHOT'); KEY = 'starlightOdysseySave_v5'
ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
bad = []
def need(ok, *what):
    print('OK ' if ok else '실패', *what)
    if not ok: bad.append(what[0])
async def page(b, w=390, h=844, save=None, q='?debug'):
    cx = await b.new_context(viewport={'width': w, 'height': h}, locale='ko-KR', device_scale_factor=2 if SHOT else 1)
    if save: await cx.add_init_script("if(!sessionStorage.t){sessionStorage.t=1;localStorage.setItem('%s',%s)}" % (KEY, json.dumps(json.dumps(save))))
    pg = await cx.new_page(); pg.on('pageerror', lambda e: bad.append(str(e))); await pg.goto(ROOT + 'index.html' + q); await pg.wait_for_timeout(2600)
    await pg.evaluate("()=>document.querySelectorAll('.modal.show').forEach(m=>m.classList.remove('show'))"); return pg
WALK = """(n)=>{const S=__so,v=S.save.voy,out=[];for(let i=0;i<n&&v.act<3;i++){const a=v.act,ev=S.voyOnClear();out.push([i+1,a,ev.map(x=>[x.kind,x.e?x.e.kind+x.e.p.key+(x.e.kind==='F'?':'+x.e.date[0]:''):x.stage||x.k||''])])}return {out,act:v.act,sig:v.sig.length,launched:Object.keys(v.launched).length,left:S.DESTS.filter(d=>S.VOY_HIST.some(e=>e.to.includes(d.id))&&!v.sig.includes(d.id)).map(d=>d.id)}}"""
def events(o): return [e[1] for l in o['out'] for e in l[2] if e[0] in ('launch', 'photo', 'news') and e[1]]
async def schedule(b):
    pg = await page(b); r = await pg.evaluate(WALK, 200); o = r['out']
    need(len(o) == 60 and r['act'] == 3, '60판에 우리 우주선 완성', len(o)); need(next(l[0] for l in o if l[1] == 2) == 41, '41판부터 우주선 개발')
    al = await pg.evaluate("()=>__so.VOY_HIST.map(e=>e.kind+e.p.key+(e.kind==='F'?':'+e.date[0]:''))")
    need(events(r) == al, '모든 사건이 빠짐없이 한 번씩', len(al)); need(not r['left'], '소식을 받아야 할 천체가 모두 열림', r['left'])
    need(o[39][2][0] == ['launch', 'Lstarship16'], '40판은 스타십 이중 회수', o[39][2]); need(sum(x[0] == 'part' for l in o for x in l[2]) == 8, '부품 8개')
    hand = [x[1] for l in o for x in l[2] if x[0] == 'launch']; need(len(hand) == 10, '직접 하는 발사', hand); need(max(len([x for x in l[2] if x[0] == 'news']) for l in o) <= 4, '한 판에 소식은 네 줄까지')
    n = await pg.evaluate("()=>{const S=__so,e=S.VOY_HIST.find(e=>e.kind==='F'&&e.p.key==='cassini'),b=document.createElement('div');S.voyNews([{kind:'news',e}],b);return b.textContent}"); need('사진 임무' in n, '카시니 소식 줄에 사진 임무가 열린 것을 알림', n)
    await pg.evaluate("()=>{__so.save.voy.seen.shipdone=1;for(const h of ['probes','rockets','phen','time'])__so.openHistory(h)}"); h = await pg.inner_text('#hist-list')
    need(all(x in h for x in ('팰컨 9 첫 1단 착륙', '스타십 1단·2단 모두 회수', '우리 우주선 발사')), '역사 목록에 회수와 우리 우주선')
    await pg.evaluate("()=>[...document.querySelectorAll('#hist-list button')].find(b=>b.textContent.includes('모두 회수')).click()"); await pg.wait_for_timeout(1500)   # 영상은 ?story 없이는 바로 지나감: 오류만 본다
    await pg.context.close()
OLD_AT = [1, 2, 4, 5, 8, 10, 12, 15, 17, 19, 20, 22, 23, 25, 27, 28, 29, 31, 33, 34, 35, 36, 38, 39, 40, 42, 43, 45, 47, 49, 50, 51, 52, 54, 55, 57, 59, 60, 61, 63, 65, 67, 68, 69, 70, 72, 74, 76, 77, 78, 79, 81, 82, 83, 85, 86, 87, 88, 89, 90, 92, 94, 96, 97, 98]
def old(act, hi, **k):
    v = dict(act=act, hi=hi, part=k.pop('part', 0), done=k.pop('done', 0), ch=k.pop('ch', 0), seen={'intro': 1}, launched={}, sig=[], apv=1, sp=4, v7=1, k='home'); s = dict(level=k.pop('level', hi + 1), voy=v, visited=['earth'] + (['moon'] if hi >= 15 else []), loc='earth', tut={'off': 1}, fleetV2=1, tp=100); s.update(k); return s
async def migrate(b, hi):
    pg = await page(b, save=old(1, hi)); had = sum(a <= hi for a in OLD_AT); names = await pg.evaluate("()=>__so.VOY_HIST.filter(e=>!e.p.vehicle).map(e=>e.kind+e.p.key+(e.kind==='F'?':'+e.date[0]:''))")
    now = await pg.evaluate("()=>__so.save.voy.hi"); r = await pg.evaluate(WALK, 200); ev = [e for e in events(r) if not any(x in e for x in ('falcon9', 'starship'))]
    need(ev == names[had:] and now <= 40 and r['act'] == 3, f'예전 {hi}판 기록은 {now}판부터, 본 것은 안 나오고 못 본 것은 모두', len(ev)); await pg.context.close()
async def later(b):
    pg = await page(b, save=old(2, 98, part=3, done=1, level=109)); v = await pg.evaluate("()=>({...__so.save.voy})"); need(v['act'] == 2 and v['part'] == 3 and v['launched'].get('starship16'), '부품을 모으던 기록은 그대로', v['part'], v['done'])
    r = await pg.evaluate(WALK, 60); need(r['act'] == 3, '부품을 마저 모음', len(r['out'])); await pg.context.close()
    pg = await page(b, save=old(2, 98, part=5, done=3, level=117)); r = await pg.evaluate(WALK, 60); need(r['act'] == 3 and r['out'][0][2][0][0] == 'part', '부품에 쓴 판이 새 수보다 많아도 바로 완성', len(r['out'])); await pg.context.close()
    f = dict(tier=1, owned=[1], mods={'1': [0, 1, 2], '2': [], '3': [], '4': [], '5': []}); pg = await page(b, save=old(3, 98, ch=1, level=140, fleet=f)); t = await pg.evaluate("()=>[__so.save.tp,__so.save.fleetV3]")
    need(t[0] == 100 + 80 + 90 + 120, '첫 우주선 모듈 값이 내린 만큼 돌려줌', t); await pg.reload(); await pg.wait_for_timeout(2500); need(await pg.evaluate("()=>__so.save.tp") == t[0], '한 번만 돌려줌'); await pg.context.close()
    pg = await page(b, save=old(2, 98, part=0, done=2, level=101)); need(await pg.evaluate("()=>__so.save.voy.done") == 1, '다 모은 부품을 못 받고 멈추지 않음'); await pg.context.close()
    pg = await page(b, save=old(1, 97)); t = await pg.evaluate("()=>__so.voyGoal().text"); need('스타십' in t, '이미 본 소식을 다음 목표로 말하지 않음', t); await pg.context.close()
    pg = await page(b, save=old(1, 64)); need(await pg.evaluate("()=>['m4','crab'].every(k=>__so.isKnown(__so.DEST_MAP[k]))&&!__so.isKnown(__so.DEST_MAP.helix)"), '이미 본 망원경 사진은 그대로 열림'); await pg.context.close()
async def film(b):
    # 이미 지나간 기록에는 홈에서 한 번 새 영상을 권하고, 직접 쏘아도 해가 제자리에서 비친다
    pg = await page(b, 240, 420, save=old(3, 98, ch=1, level=140), q='?debug&story'); await pg.evaluate("()=>{document.querySelectorAll('.story-ov.show').forEach(m=>m.classList.remove('show'));__so.openLobby()}")
    await pg.wait_for_function("()=>/스타십/.test(document.querySelector('#story-overlay.show .st-title')?.textContent||'')", timeout=9000); await pg.wait_for_timeout(900); await pg.click('#story-overlay .st-btn')
    await pg.wait_for_selector('.launch-ov.show', timeout=9000); need(not await pg.evaluate("()=>__so.save.voy.newFilm"), '새 장면은 한 번만 권함'); await pg.click('.launch-ov .lx-skip'); await pg.wait_for_timeout(600)
    await pg.evaluate("()=>{window.__lxFt=0;window.__lxDt=.1;window.__lxHold=0;__so.playLaunch({name:'x',date:'',p:__so.VOY_PROBES.starship16,play:1,short:true})}"); await pg.wait_for_timeout(900); await pg.mouse.move(120, 200); await pg.mouse.down()
    await pg.wait_for_function("()=>window.__lxFt>6", timeout=30000); await pg.mouse.up()
    await pg.evaluate("()=>{window.__lxHold=window.__lxEnd-4}"); await pg.wait_for_function("()=>window.__lxFt>=window.__lxEnd-4", timeout=60000); y = await pg.evaluate("()=>{const s=__so.LX.sun;return [s.position.y-s.target.position.y,document.querySelector('.lx-sub').textContent]}")
    need(y[0] > 0 and '모두 돌아왔어요' in y[1], '직접 쏘아도 둘 다 회수하고 빛은 위에서', y)
    if SHOT: await pg.screenshot(path=f'{SHOT}/play.png')
    await pg.context.close()
async def result(b, w, h):
    pg = await page(b, w, h, save=old(1, 35, v71=1), q='?debug&story&tut')
    await pg.evaluate("()=>document.querySelectorAll('.modal.show,#story-ov.show').forEach(m=>m.classList.remove('show'))")
    await pg.evaluate("""async()=>{const S=__so,s=S.save,v=s.voy;v.act=1;v.hi=35;v.seen.intro=1;s.level=36;if(!s.visited.includes('moon'))s.visited.push('moon');s.loc='moon';S.launchLevel()}""")
    await pg.wait_for_timeout(1800); await pg.evaluate("()=>{const x=document.querySelector('.story-overlay.show button, #story-overlay.show button');if(x)x.click()}"); await pg.wait_for_timeout(1500)   # 36판은 소식 판: 시작 카드를 먼저 닫음
    await pg.evaluate("()=>{const S=__so;S.setMoves(3);S.setFast&&S.setFast(true,3);S.onLevelClear()}")
    await pg.wait_for_selector('#result-modal.show .rc-news', timeout=30000); await pg.wait_for_selector('#coach', timeout=6000); await pg.wait_for_timeout(500); need('한 줄로' in await pg.inner_text('#coach p'), '처음 나온 소식 줄을 짚어 줌')
    if SHOT: await pg.screenshot(path=f'{SHOT}/newscoach_{w}.png')
    await pg.mouse.click(w / 2, 20); await pg.wait_for_timeout(500)
    r = await pg.evaluate("()=>{const q=x=>document.querySelector(x),b=q('.rs-body'),p=q('#result-primary').getBoundingClientRect();return {rows:[...document.querySelectorAll('.rc-news button')].map(x=>x.innerText.replace(/\\n/g,' | ')),over:b.scrollHeight-b.clientHeight,btn:p.bottom<=innerHeight+1&&p.top>0,wide:document.documentElement.scrollWidth-innerWidth,head:q('.rc-news small').textContent}}")
    need(len(r['rows']) == 4 and r['btn'] and r['wide'] <= 0, f'결과 화면 소식 네 줄 {w}x{h}', r)
    if SHOT: await pg.evaluate("()=>{const e=document.querySelector('.rc-news');e.scrollIntoView({block:'nearest'})}"); await pg.wait_for_timeout(300); await pg.screenshot(path=f'{SHOT}/news_{w}.png')
    k = next(i for i, x in enumerate(r['rows']) if '장면 보기' in x) if any('장면 보기' in x for x in r['rows']) else 0
    await pg.locator('.rc-news button').nth(k).click(); await pg.wait_for_timeout(1500); on = await pg.evaluate("()=>!!document.querySelector('.launch-ov.show,#story-overlay.show')"); need(on, '줄을 누르면 장면이 열림')
    await pg.evaluate("()=>{const a=document.querySelector('.launch-ov.show .lx-skip');if(a)a.click();else document.querySelector('.story-overlay.show button,#story-overlay.show button').click()}"); await pg.wait_for_timeout(1500)
    need(await pg.evaluate("()=>document.querySelector('#result-modal').classList.contains('show')&&!document.querySelector('.launch-ov.show,#story-overlay.show')"), '보고 나면 결과 화면으로 돌아옴'); await pg.context.close()
async def ship(b):
    f = dict(tier=1, owned=[1], mods={'1': list(range(9)), '2': [], '3': [], '4': [], '5': []}); pg = await page(b, save=old(3, 40, ch=1, level=80, fleet=f, fleetV3=1, met={}), q='?debug&tut'); await pg.evaluate("()=>{const S=__so;S.save.voy.v71=1;S.save.tp=5000;S.openLobby&&S.openLobby()}")
    async def step(name, tap=True):
        try: await pg.wait_for_selector('#coach', timeout=6000)
        except Exception: need(False, name); return
        await pg.wait_for_timeout(450); t = await pg.inner_text('#coach p'); v = await pg.evaluate("()=>{const e=document.querySelector('#coach'),t=e.querySelector('.co-tx').getBoundingClientRect();return getComputedStyle(e).visibility==='visible'&&t.top>0&&t.bottom<innerHeight}"); need(v, name, t)
        if SHOT: await pg.screenshot(path=f'{SHOT}/{name}.png')
        await pg.mouse.click(195, 30); await pg.wait_for_timeout(250)
    await step('안내_지도'); await step('안내_정비소'); await pg.click('#open-shop')
    for n in ('안내_엔진', '안내_모듈', '안내_돌파'): await step(n)
    await pg.wait_for_timeout(400); need(await pg.locator('#coach').count() == 0, '안내는 끝나면 사라짐')
    await pg.evaluate("()=>{const b=[...document.querySelectorAll('#shop-list .mod-row button:not([disabled])')].pop();b.click()}"); await pg.wait_for_timeout(500)
    if SHOT: await pg.screenshot(path=f'{SHOT}/hangar.png')
    await pg.evaluate("()=>document.querySelector('#shop-list .pill.up').click()")
    await pg.wait_for_selector('#ship-up.burst:not(.new) .su-break b', timeout=9000); need(await pg.inner_text('#ship-up .su-break b') == '돌파', '돌파 글자가 크게 나옴')
    if SHOT: await pg.wait_for_timeout(300); await pg.screenshot(path=f'{SHOT}/up1.png')
    await pg.wait_for_selector('#su-go:not([hidden])', timeout=9000)
    if SHOT: await pg.screenshot(path=f'{SHOT}/up9.png')
    o = await pg.evaluate("()=>[__so.save.fleet.tier,document.querySelector('#ship-up .su-cap').innerText]"); need(o[0] == 2 and '돌파 성공' in o[1] and '궤도 쾌속선' in o[1], '돌파하면 2번째 우주선', o); await pg.click('#su-go'); await pg.context.close()
async def main():
    only = sys.argv[1:]   # 일부만: schedule migrate ship result
    async with async_playwright() as p:
        b = await p.chromium.launch(args=ARGS); on = lambda k: not only or k in only
        for g in ([schedule(b)] if on('schedule') else []) + ([ship(b)] if on('ship') else []) + ([film(b)] if on('film') else []), ([later(b)] + [migrate(b, h) for h in (16, 18, 40, 97)]) if on('migrate') else [], [result(b, 390, 844), result(b, 320, 568)] if on('result') else []: await asyncio.gather(*g)
        await b.close()
    print('실패' if bad else '통과', bad); sys.exit(1 if bad else 0)
asyncio.run(main())
