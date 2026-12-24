# 항해 패스(항로)와 보급·임무 화면: 겹침·넘침 없음, 받기 동작, 패스 구매 상태, 작은 화면과 영어
import asyncio, sys, pathlib
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2].as_uri() + '/'
SHOT = pathlib.Path(__file__).resolve().parent / '_shots'; SHOT.mkdir(exist_ok=True)
HIT = """()=>{const L=document.getElementById('pass-list').getBoundingClientRect(),bad=[]; const rs=[...document.querySelectorAll('.ps-t, .ps-r .rw-pic, .ps-n')].map(e=>{const r=e.getBoundingClientRect();return {c:e.className+':'+e.textContent.slice(0,16),l:r.left,r:r.right,t:r.top,b:r.bottom}});
  for(const a of rs) if(a.l<L.left-1||a.r>L.right+1) bad.push('밖 '+a.c); for(let i=0;i<rs.length;i++)for(let j=i+1;j<rs.length;j++){const a=rs[i],b=rs[j]; if(Math.min(a.r,b.r)-Math.max(a.l,b.l)>2&&Math.min(a.b,b.b)-Math.max(a.t,b.t)>6) bad.push(a.c+' × '+b.c)} return bad.slice(0,6)}"""
async def main():
    bad = []
    def chk(n, ok, v=''): print(n, v, 'OK' if ok else 'X'); (None if ok else bad.append(n))
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        for lang, w, h in (('ko-KR', 390, 844), ('en-US', 390, 844), ('ko-KR', 320, 568), ('en-US', 320, 568), ('ko-KR', 768, 1024)):
            pg = await (await b.new_context(viewport={'width': w, 'height': h}, locale=lang, device_scale_factor=2)).new_page(); pg.on('pageerror', lambda e: bad.append(str(e)))
            await pg.goto(ROOT + 'index.html?debug'); await pg.wait_for_timeout(2300); E = pg.evaluate; n = f'{lang[:2]}_{w}'
            await E("()=>{const P=__so.passState();P.pts=330;P.free={1:1,2:1,3:1,4:1,5:1};__so.openPass()}"); await pg.wait_for_timeout(500); await pg.screenshot(path=str(SHOT / f'pass_{n}.png'))
            r = await E(HIT); chk('패스 겹침 ' + n, not r, r)
            r = await E("""()=>{const s=__so.save,a=s.subMoves,L=document.getElementById('pass-list'),y=L.scrollTop; const vis=[...document.querySelectorAll('.ps-r.free .take')].length; document.querySelector('.ps-r.free .take').click(); return [vis,s.subMoves-a,document.querySelectorAll('.ps-r.free .take').length,L.scrollTop===y,!!s.pass.free[6]]}"""); chk('받기 ' + n, r == [3, 15, 2, True, True], r)
            r = await E("""()=>{const s=__so.save;s.pass.bought=true;__so.openPass();const a=s.am;document.querySelector('.ps-r.prem .take').click();return [s.am-a,document.getElementById('pass-buy').disabled]}"""); chk('패스 3배 ' + n, r == [90, True], r); await pg.wait_for_timeout(300); await pg.screenshot(path=str(SHOT / f'pass2_{n}.png'))
            await E("()=>{document.querySelectorAll('.modal.show').forEach(m=>m.classList.remove('show'));const s=__so.save;s.daily={streak:2,last:'2020-01-01'};const m=__so.ensureMissions();m.daily[0].p=m.daily[0].n;m.daily[1].p=1;document.getElementById('open-daily').click()}"); await pg.wait_for_timeout(500); await pg.screenshot(path=str(SHOT / f'supply_{n}.png'))
            r = await E("""()=>{const s=__so.save,o=[],W=innerWidth; o.push([...document.querySelectorAll('.sp-d')].every(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=W}));
              const w=s.wallet; document.querySelector('#mission-box .take').click(); o.push(s.wallet-w); const t=s.tp; document.getElementById('daily-claim').click(); o.push(s.tp-t,document.getElementById('daily-claim').disabled);
              const m=__so.ensureMissions(); m.daily.forEach(x=>{x.p=x.n;x.c=1}); document.getElementById('open-daily').click(); const k=Object.values(s.tools).reduce((a,b)=>a+b,0); document.querySelector('.ms.last .take').click(); o.push(Object.values(s.tools).reduce((a,b)=>a+b,0)-k, document.querySelectorAll('#mission-box .take').length); return o}""")
            chk('보급·임무 ' + n, r == [True, 25, 60, True, 1, 0], r); await pg.wait_for_timeout(300); await pg.screenshot(path=str(SHOT / f'supply2_{n}.png')); await pg.context.close()
        await b.close()
    print('실패' if bad else '통과', bad[:6]); sys.exit(1 if bad else 0)
asyncio.run(main())
