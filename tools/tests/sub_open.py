# 반물질 포획·착륙선·중력 새총·소행성대: 모은 이동을 내고 단계를 엶(10, 20, 30 …) · 블록 맞추기: 같은 이동 창고, 저장하고 이어서
import asyncio, sys, pathlib
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2].as_uri() + '/'
SHIFT = "(()=>{const D=Date.now.bind(Date),k=%d*7*864e5,O=Date;window.Date=class extends O{constructor(...a){a.length?super(...a):super(D()+k)}static now(){return D()+k}}})()"
GO = """async(id)=>{const S=__so,W=ms=>new Promise(r=>setTimeout(r,ms)),go=document.getElementById('sub-go');S.save.chips=0;S.save.subTut={capture:1,lander:1,sling:1,belt:1,blocks:1};const o=[];
  S.save.subMoves=7;S.openSub(id);await W(300);o.push(document.getElementById('sub-next').textContent);go.click();await W(200);o.push([S.save.subMoves,!!(S.SG&&S.SG.game)]);
  S.save.subMoves=25;S.openSub(id);await W(300);o.push(go.textContent);go.click();await W(500);o.push([S.save.subMoves,S.SG.id,S.SG.n]);
  document.getElementById('sg-close').click();await W(300);S.openSub(id);await W(300);o.push(go.textContent);go.click();await W(300);o.push(S.save.subMoves);
  const s=JSON.parse(JSON.stringify(S.subState()));S.save.sub.week-=1;S.save.sub.pv=1;S.subState();o.push(S.save.subMoves);return o}"""
async def main():
    bad = []; seen = set()
    def ck(name, ok, info=''):
        print('OK ' if ok else '실패', name, info)
        if not ok: bad.append(name)
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        for k in range(3):
            pg = await b.new_page(viewport={'width': 390, 'height': 844}, locale='ko-KR'); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.add_init_script(SHIFT % k); await pg.goto(ROOT + 'index.html?debug&subweek'); await pg.wait_for_timeout(2500)
            pair = await pg.evaluate("()=>__so.subPair()")
            for id in pair:
                if id not in ('capture', 'lander', 'sling', 'belt'): continue
                seen.add(id); r = await pg.evaluate(GO, id)
                ck(id, '3' in r[0] and r[1][0] == 7 and '10' in r[2] and r[3] == [15, id, 1] and r[5] == 15 and r[6] == 25, r)
            ck('오류 없음', not errs, errs); await pg.close()
        ck('네 가지 모두 확인', len(seen) == 4, seen)
        pg = await b.new_page(viewport={'width': 390, 'height': 844}, locale='ko-KR'); await pg.goto(ROOT + 'index.html?debug'); await pg.wait_for_timeout(2500)
        # block fit: each piece costs one move; the board waits when the store is empty, and goes on after a main level
        r = await pg.evaluate("""async()=>{const S=__so,W=ms=>new Promise(r=>setTimeout(r,ms));S.save.subTut={blocks:1};S.save.subMoves=3;S.startSubGame('blocks',4,{test:1});await W(400);
          const step=()=>{const D=S.SG.game.dbg,T=D.tray();for(let i=0;i<T.length;i++)if(!T[i].used)for(let r=0;r<8;r++)for(let c=0;c<8;c++)if(D.fits(T[i],r,c)){D.place(i,r,c);return true}return false};
          for(let k=0;k<5;k++){step();await W(500)} const a=[S.save.subMoves,S.SG.game.dbg.pieces(),document.getElementById('sg-msg').textContent],B=JSON.stringify(S.SG.game.dbg.B);
          S.levelRewards(1,false);document.getElementById('sg-result').hidden=true;S.startSubGame('blocks',4,{test:1});await W(400);return [a,JSON.stringify(S.SG.game.dbg.B)===B,S.SG.game.dbg.pieces(),S.save.subMoves]}""")
        ck('블록 맞추기 저장하고 이어서', r[0][0] == 0 and r[0][1] == 3 and r[1] and r[2] == 3 and r[3] == 20, r)
        print('실패' if bad else '통과', bad); await b.close()
    sys.exit(1 if bad else 0)
asyncio.run(main())
