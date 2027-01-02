# 기록 옮기기: 코드 복사 → 다른 저장 칸에 넣기 · 잘못된 코드 거절 · 바꾸기 전 확인 · 원래 기록 보관
import asyncio, sys, os, json, base64, pathlib
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2].as_uri() + '/'; SHOT = os.environ.get('SHOT'); K = 'starlightOdysseySave_v5'

def fnv(s):
    h = 0x811c9dc5
    for c in s: h = ((h ^ ord(c)) * 0x01000193) & 0xffffffff
    d = ''
    while h: h, r = divmod(h, 36); d = '0123456789abcdefghijklmnopqrstuvwxyz'[r] + d
    return d.rjust(7, '0')
def pack(raw):   # 게임과 따로 짠 포장: 검사 합은 맞지만 내용이 틀린 코드를 만들어 본다
    dic = {bytes([i]): i for i in range(256)}; w = b''; bits = ''; n = 0
    def put(c):
        nonlocal bits, n
        bits += format(c, f'0{min(255 + n, 65535).bit_length()}b'); n += 1
    for i in range(len(raw)):
        b = raw[i:i + 1]
        if w + b in dic: w += b; continue
        put(dic[w])
        if len(dic) < 65536: dic[w + b] = len(dic)
        w = b
    if w: put(dic[w])
    bits += '0' * (-len(bits) % 8); body = base64.b64encode(int(bits, 2).to_bytes(len(bits) // 8, 'big')).decode().rstrip('='); return f'BN1:{body}:{fnv(body)}:'
def packs(o): return pack(json.dumps(o, ensure_ascii=False).encode())

async def main():
    bad = []
    def ck(n, ok, i=''):
        print('OK ' if ok else '실패', n, i)
        if not ok: bad.append(n)
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']); errs = []
        async def phone(patch, lang='ko-KR', W=390, H=844, clip=True, aside=None):   # 저장 칸이 따로인 새 폰
            cx = await b.new_context(viewport={'width': W, 'height': H}, locale=lang); pg = await cx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
            await cx.add_init_script("Object.defineProperty(navigator,'clipboard',{value:{writeText:t=>" + ("{window.__clip=t;return Promise.resolve()}" if clip else "Promise.reject(new Error('no'))") + "}})")
            await pg.goto(ROOT + 'index.html'); await pg.wait_for_timeout(2500)
            await pg.evaluate("([k,p,a])=>{const s=Object.assign(JSON.parse(localStorage.getItem(k)||'{}'),p);window.stop();localStorage.setItem(k,JSON.stringify(s));if(a)localStorage.setItem(k+'_aside',JSON.stringify(a))}", [K, patch, aside])
            await pg.goto('about:blank'); await pg.goto(ROOT + 'index.html'); await pg.wait_for_timeout(4500); await sett(pg); return pg
        async def sett(pg): await pg.evaluate("()=>{document.querySelectorAll('.show').forEach(e=>/story/.test(e.id)&&e.classList.remove('show'));document.getElementById('settings-modal').classList.add('show')}"); await pg.wait_for_timeout(200)
        async def tap(pg, i): await pg.evaluate("i=>document.getElementById(i).click()", i); await pg.wait_for_timeout(250)
        async def seen(pg, i): return await pg.evaluate("i=>document.getElementById(i).offsetHeight>0", i)
        async def txt(pg, i): return await pg.evaluate("i=>document.getElementById(i).textContent", i)
        async def store(pg, a=''): return await pg.evaluate("k=>JSON.parse(localStorage.getItem(k)||'null')", K + a)
        async def put(pg, code): await tap(pg, 'set-move-in'); await pg.fill('#move-text', code); await tap(pg, 'move-in-yes')
        async def shot(pg, n):
            if SHOT: await pg.screenshot(path=f'{SHOT}/mv_{n}.png')

        A = await phone({'level': 37, 'am': 777, 'music': False, 'profile': {'name': '별지기 <3"'}, 'stars': {str(i): 1 + i % 3 for i in range(1, 37)}})
        await tap(A, 'set-move-out'); code = await A.evaluate("()=>window.__clip"); sa = await store(A); await shot(A, 'out')
        ck('코드 복사', bool(code) and code == await A.evaluate("()=>document.getElementById('move-code').value") and '37' in await txt(A, 'move-out-p'), (len(code or ''), '글자, 저장', len(json.dumps(sa, ensure_ascii=False)), '글자'))
        ck('코드가 정해 둔 모양 그대로', code == pack((await A.evaluate("k=>localStorage.getItem(k)", K)).encode()))

        B = await phone({'level': 5, 'am': 11}); keep = await B.evaluate("k=>localStorage.getItem(k)", K); body = code.split(':')[1]; i = len(body) // 2
        wrong = {'빈 칸': '', '아무 글': '안녕하세요', '한 글자 바뀜': code.replace(body, body[:i] + ('A' if body[i] != 'A' else 'B') + body[i + 1:]), '중간이 잘림': code[:len(code) // 2], '끝이 잘림': code[:-3], '한 글자 빠짐': code.replace(body, body[:i] + body[i + 1:]),
                 '내용이 기록이 아님': pack(b'[1,2]'), '깨진 글': pack(b'{"level":3'), '판 번호 없음': packs({'visited': ['earth']}), '판 번호가 글자': packs({**sa, 'level': '37'}), '음수 판': packs({**sa, 'level': -3}), '자리가 틀린 값': packs({**sa, 'ship': 7}), '서브 퍼즐 칸이 깨짐': packs({**sa, 'sub': {'done': None}}), '화면 코드가 든 이름': packs({**sa, 'stats': {'<img src=x>': 1}})}
        for n, c in wrong.items():
            await put(B, c); ck('거절: ' + n, await seen(B, 'move-bad') and not await seen(B, 'move-sure') and len(await txt(B, 'move-bad')) > 5)
        await shot(B, 'bad'); ck('거절 뒤 기록 그대로', keep == await B.evaluate("k=>localStorage.getItem(k)", K) and await store(B, '_aside') is None)
        await put(B, '내 기록\n' + '\n'.join(code[j:j + 60] for j in range(0, len(code), 60)) + '\n오후 3:10'); await shot(B, 'sure')
        ck('줄바꿈과 앞뒤 글이 있어도 읽고, 먼저 물어봄', await seen(B, 'move-sure') and '37' in await txt(B, 'move-sure-t') and '5' in await txt(B, 'move-sure-p') and (await store(B))['level'] == 5)
        await tap(B, 'move-sure-no'); ck('그만두면 그대로', not await seen(B, 'move-sure') and (await store(B))['level'] == 5 and await store(B, '_aside') is None)
        # 저장하다 자리가 모자라면 원래대로
        await put(B, code); await B.evaluate("k=>{const o=Storage.prototype.setItem;let n=0;Storage.prototype.setItem=function(a,v){if(a===k&&JSON.parse(v).level===37){window.__full=1;throw new Error('full')}return o.call(this,a,v)}}", K); await tap(B, 'move-sure-yes')
        ck('자리가 모자라면 되돌림', await B.evaluate("()=>window.__full===1") and (await store(B))['level'] == 5 and await store(B, '_aside') is None and await seen(B, 'move-bad'))
        await B.reload(); await B.wait_for_timeout(4500); await sett(B)
        await put(B, code); await tap(B, 'move-sure-yes'); await B.wait_for_timeout(4500); sb, old = await store(B), await store(B, '_aside')
        diff = [k for k in sa if k not in ('hearts', 'profile', 'movedIn') and sa[k] != sb.get(k)]
        ck('옮긴 뒤 레벨 37', '37' in await txt(B, 'launch-btn') and sb['am'] == 777 and sb['music'] is False and not diff, diff); ck('이름은 옮기되 화면 코드는 못 됨', sb['profile']['name'] == '별지기 ＜3”', sb['profile']['name'])
        ck('원래 기록 보관', old and old['level'] == 5 and old['am'] == 11); await sett(B); await shot(B, 'after')
        await tap(B, 'set-aside'); await tap(B, 'over-yes'); await B.wait_for_timeout(4500); ck('원래 기록으로 되살리기', (await store(B))['level'] == 5 and (await store(B, '_aside'))['level'] == 37)

        C = await phone({'level': 1}, aside={**sa, 'level': 60}); await put(C, code); t = await txt(C, 'move-sure-p'); await tap(C, 'move-sure-yes'); await C.wait_for_timeout(4500)
        ck('레벨 1 기록이 보관한 긴 항해를 밀어내지 않음', '60' in t and (await store(C))['level'] == 37 and (await store(C, '_aside'))['level'] == 60, t)

        # 틀린 코드를 넣은 뒤 바로 맞는 코드를 넣어도 처음 기록이 남는다
        E = await phone({'level': 60}); await tap(E, 'set-over'); await put(E, packs({**sa, 'level': 5})); ck('물음은 한 번에 하나', not await seen(E, 'over-ask')); await tap(E, 'move-sure-yes'); await E.wait_for_timeout(4500); await sett(E); await put(E, code); await tap(E, 'move-sure-yes'); await E.wait_for_timeout(4500)
        ck('두 번 넣어도 처음 기록이 남음', (await store(E))['level'] == 37 and (await store(E, '_aside'))['level'] == 60)

        D = await phone({'level': 12}, 'en-US', 320, 568, clip=False); await D.evaluate("()=>{document.execCommand=()=>false}"); wide = []
        for step in ('out', 'in', 'sure'):
            if step == 'out': await tap(D, 'set-move-out'); ck('복사가 막히면 직접 복사하라고 안내', 'yourself' in await txt(D, 'move-out-t') and (await D.evaluate("()=>document.getElementById('move-code').value")).startswith('BN1:'))
            elif step == 'in': await tap(D, 'set-move-in')
            else: await put(D, code)
            r = await D.evaluate("s=>{const m=document.querySelector('#settings-modal .sheet'),R=m.getBoundingClientRect(),e=document.getElementById('move-'+s);return {wide:m.scrollWidth-m.clientWidth,out:[...m.querySelectorAll('button,textarea,b,p,span,small')].filter(x=>{const r=x.getBoundingClientRect();return r.width&&(r.right>R.right+1||r.left<R.left-1)}).map(x=>x.id||x.tagName),low:[...e.querySelectorAll('button')].filter(x=>x.getBoundingClientRect().height<44).length,ko:/[가-힣]/.test([...m.querySelectorAll('.set-row,.over-ask')].filter(x=>x.id!=='set-lang').map(x=>x.innerText).join('').replace('한국어','').replace('언어','')),font:Math.min(...[...e.querySelectorAll('textarea')].map(t=>parseFloat(getComputedStyle(t).fontSize)),99)}}", step); await shot(D, 'en_' + step)
            if r['wide'] > 0 or r['out'] or r['low'] or r['ko'] or r['font'] < 16: wide.append((step, r))
        ck('작은 화면·영어', not wide, wide)
        ck('오류 없음', not errs, errs[:3]); print('실패' if bad else '통과', bad); await b.close()
    sys.exit(1 if bad else 0)
asyncio.run(main())
