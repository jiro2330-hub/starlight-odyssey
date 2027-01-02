# 사진 임무와 직접 발사: 허블 다섯 가지와 매리너 4호·보이저·카시니·제임스 웹의 규칙, 열리는 때, 셔터, 별과 보상, 이야기 기록에 영향 없음, 발사 조작
import asyncio, pathlib
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2]
URL = (ROOT / 'index.html').as_uri()
CELLS = "(n,g)=>{const P=__so.PH,[a,b]=P.frames[0],o=[];for(let i=0;i<n;i++)o.push([a+(i>>2)%4,b+i%4,(a+(i>>2)%4)+','+(b+i%4),g]);return o}"
async def main():
    bad = []
    def ck(name, ok, info=''):
        print('OK ' if ok else '실패', name, '' if ok else info)
        if not ok: bad.append(name)
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        async def page(q, lang='ko-KR', w=390, h=844):
            cx = await b.new_context(viewport={'width': w, 'height': h}, locale=lang, has_touch=True, is_mobile=True); pg = await cx.new_page(); pg.errs = []; pg.on('pageerror', lambda e: pg.errs.append(str(e)))
            await pg.goto(URL + q); await pg.wait_for_timeout(2500); await pg.evaluate("()=>{__so.save.voy.seen.intro=1;document.querySelectorAll('.story-ov.show').forEach(m=>m.classList.remove('show'))}"); return pg
        async def rules():
            pg = await page('?debug'); ev = pg.evaluate
            ck('허블 발사 전에는 단추가 없음', await ev("()=>{__so.openLobby();return document.getElementById('open-photo').hidden}"))
            ck('허블 발사 뒤에는 단추가 있음', await ev("()=>{__so.save.voy.launched.hubble=1;__so.openLobby();return !document.getElementById('open-photo').hidden}"))
            was = await ev("()=>{const s=__so.save;s.level=27;s.streak=4;s.lastRes='clear';s.am=0;return JSON.stringify([s.level,s.streak,s.lastRes,s.voy.hi,s.hearts.n,s.stuck||0])}")
            await ev("()=>document.getElementById('open-photo').click()"); await pg.wait_for_timeout(300); ck('촬영 계획 다섯 장', await ev("()=>document.querySelectorAll('.ph-list button').length") == 5)
            await ev("()=>document.querySelector('.ph-list [data-id=m51]').click()"); await ev("()=>document.querySelector('.ph-plan [data-go]').click()"); await pg.wait_for_timeout(700)
            ck('연승 이동이 더해지지 않음', await ev("()=>__so.state.movesLeft===__so.PH.m.moves"))
            r = await ev("f=>{const mk=eval(f);__so.photoFeed(mk(3,3));const a=__so.PH.light[0];__so.photoFeed(mk(3,0));const b=__so.PH.light[0];__so.photoFeed([[7,7,'7,7',0]]);return [a,b-a,__so.PH.light[0]-b]}", CELLS); ck('빛: 보통 1, 필터와 맞으면 2, 네모 밖은 0', r == [3, 6, 0], r)
            async def shot(want):
                await ev("()=>{__so.PH.light=__so.PH.light.map(()=>99);window.__d=0;__so.photoShots().then(()=>window.__d=1)}"); await pg.wait_for_timeout(450)
                await ev("w=>new Promise(r=>{const go=()=>{const a=__so.focusAt(performance.now()),n=__so.PH.n,h=[200,175,150][n]/2;if(w===2?Math.abs(a.d-20)<24:w===0?a.d<-250&&a.d>-500:a.d>-h+26&&a.d<-h+54){const q=document.getElementById('board-canvas').getBoundingClientRect(),x=q.left+q.width/2,y=q.top+q.height/2;document.elementFromPoint(x,y).dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));r()}else requestAnimationFrame(go)};go()})", want); await pg.wait_for_timeout(1100)
            await shot(0); ck('빗나가면 사진은 그대로, 빛은 절반', await ev("()=>!__so.PH.focus&&__so.PH.n===0&&__so.PH.shots.length===0&&__so.photoFull()===.5"), await ev("()=>[__so.PH.n,__so.photoFull()]"))
            for w in (2, 1, 1): await shot(w)
            ck('셔터 세 번: 완벽, 선명, 선명', await ev("()=>__so.PH.shots.map(s=>s.g).join()") == '2,1,1', await ev("()=>JSON.stringify(__so.PH.shots)"))
            await ev("()=>__so.onLevelClear()"); await pg.wait_for_timeout(3000)
            ck('별 2개와 반물질 20', await ev("()=>[__so.save.photos.m51.s,__so.save.am].join()") == '2,20', await ev("()=>JSON.stringify([__so.save.photos,__so.save.am])"))
            await ev("()=>document.querySelector('.ph-tab [data-a=real]').click()"); ck('진짜 사진으로 바꿔 보기', await ev("()=>!document.querySelector('.ph-top img').hidden&&document.querySelector('.ph-top canvas').hidden"))
            await ev("()=>document.querySelector('.ph-card [data-a=again]').click()"); await pg.wait_for_timeout(600); await ev("()=>__so.onLevelFail()"); await pg.wait_for_timeout(500); ck('실패 카드', await ev("()=>!!document.querySelector('.ph-card.fail')"))
            await ev("()=>document.querySelector('.ph-card [data-a=home]').click()"); await pg.wait_for_timeout(300)
            now = await ev("()=>{const s=__so.save;return JSON.stringify([s.level,s.streak,s.lastRes,s.voy.hi,s.hearts.n,s.stuck||0])}"); ck('이야기·연승·하트는 그대로', now == was, (was, now))
            # 옛 기록: 어느 판에 있었든 지나간 발사와 소식이 같다
            r = []
            for h, want in enumerate([0, 0, 1, 1, 2, 2, 3, 4, 4, 5, 6]):
                await ev("h=>{const s=__so.save;s.voy.hi=h;s.voy.act=1;s.voy.apv=1;delete s.voy.v7;localStorage.setItem('starlightOdysseySave_v5',JSON.stringify(s));window.__keep=1}", h); await pg.goto('about:blank'); await pg.goto(URL + '?debug'); await pg.wait_for_timeout(900)
                r.append(await ev("()=>__so.VOY_HIST.filter(e=>e.at<=__so.save.voy.hi).length") == want)
            ck('옛 기록에서 건너뛰는 발사·소식 없음', all(r), r)
            await ev("()=>__so.photoStart('m51')"); await pg.wait_for_timeout(500); await ev("()=>{__so.setMoves&&__so.setMoves(0)}"); await shot(0)
            ck('마지막 이동에서 빗나가면 한 번은 이동 3번 더', await ev("()=>__so.state.movesLeft") == 3, await ev("()=>__so.state.movesLeft"))
            await ev("()=>{__so.PH.light=[99,0];__so.photoShots()}"); await pg.wait_for_timeout(600); x = await ev("()=>{const q=document.getElementById('game-back').getBoundingClientRect();return [q.left+q.width/2,q.top+q.height/2]}"); await pg.touchscreen.tap(*x); await pg.wait_for_timeout(500)
            ck('고리가 도는 중에도 나갈 수 있음', await ev("()=>!__so.PH&&document.getElementById('lobby-screen').classList.contains('active')&&!document.querySelector('.ph-shot')"))
            # 촬영마다 다른 규칙
            await ev("()=>__so.photoStart('crab')"); await pg.wait_for_timeout(400); await ev("()=>{__so.photoTurn();__so.photoTurn()}"); n = await ev("()=>__so.PH.rays.size"); await ev("()=>{const q=[...__so.PH.rays.values()][0];__so.photoFeed([[q.r,q.c,'',1]])}"); ck('흰 줄이 생기고 맞추면 지워짐', n == 1 and await ev("()=>__so.PH.rays.size") == 0, n)
            await ev("()=>__so.photoStart('antennae')"); await pg.wait_for_timeout(400); ck('두 네모를 다 채워야 함', await ev("()=>{__so.PH.light=[99,0];return __so.photoFull()}") == .5)
            await ev("()=>__so.photoStart('butterfly')"); await pg.wait_for_timeout(400)
            r = await ev("()=>{const P=__so.PH,at=()=>P.frames[0].join(),a=at();__so.photoTurn();const b=at();const g=P.guide;__so.photoFeed([[g[0],g[1],'',1]]);__so.photoTurn();__so.photoTurn();__so.photoTurn();const c=at();let ok=1;for(let i=0;i<60;i++){__so.photoTurn();const [y,x,s]=P.frames[0];if(y<0||x<0||y+s>8||x+s>8)ok=0}return [a!==b,b===c,ok]}"); ck('네모가 흐르고, 길잡이별이 붙잡고, 판을 벗어나지 않음', r == [True, True, 1], r)
            await ev("()=>__so.photoStart('catseye')"); await pg.wait_for_timeout(400); r = await ev("f=>{const mk=eval(f),o=[];for(let i=0;i<6;i++){__so.photoTurn();o.push(__so.PH.hid)}for(let i=0;i<4;i++)__so.photoTurn();const a=__so.PH.light[0];__so.photoFeed(mk(3,0));return [o.join(),__so.PH.light[0]-a]}", CELLS); ck('네 번 보이고 두 번 가려짐, 가리면 빛 없음', r == ['0,0,0,1,1,0', 0], r)
            await ev("()=>__so.openLobby()"); await pg.wait_for_timeout(300); await ev("()=>__so.launchLevel({})"); await pg.wait_for_timeout(500); ck('보통 판으로 돌아옴', await ev("()=>!__so.cfg.photo&&!document.getElementById('game-screen').classList.contains('photo')"))
            ck('오류 없음', not pg.errs, pg.errs)
        async def probes():   # 탐사선마다 다른 네 가지 촬영
            pg = await page('?debug'); ev = pg.evaluate
            btn = "()=>{__so.openLobby();return [document.getElementById('open-photo').hidden,document.getElementById('photo-dot').hidden,document.getElementById('photo-n').textContent].join()}"
            ck('사진이 오기 전에는 단추가 없음', (await ev(btn)).startswith('true'))
            await ev("()=>{const v=__so.save.voy;v.launched.mariner4=1}"); ck('발사만 하고 도착 전이면 아직 잠김', (await ev(btn)).startswith('true'))
            await ev("()=>{__so.save.voy.sig.push('mars')}"); x = await ev(btn); ck('화성 사진이 오면 새 점과 함께 열림', x == 'false,false,★ 0/3', x)
            await ev("()=>__so.photoPlan()"); ck('열린 임무만 보임', await ev("()=>[...document.querySelectorAll('.ph-list button')].map(b=>b.dataset.id).join()") == 'm4_mars'); await ev("()=>document.querySelectorAll('.ph-card').forEach(e=>e.remove())")
            ck('보고 나면 점이 사라짐', (await ev(btn)) == 'false,true,★ 0/3')
            await ev("()=>{const v=__so.save.voy;for(const k of ['voyager2','cassini','jwst','hubble'])v.launched[k]=1;v.sig.push('neptune','titan','carina');__so.photoPlan()}"); ck('탐사선마다 묶어 아홉 가지', await ev("()=>[document.querySelectorAll('.ph-list button').length,document.querySelectorAll('.ph-by').length].join()") == '9,5')
            start = "k=>{document.querySelectorAll('.ph-card').forEach(e=>e.remove());__so.photoStart(k)}"
            await ev(start, 'm4_mars'); await pg.wait_for_timeout(500)
            r = await ev("()=>{const P=__so.PH,o=[];for(let i=0;i<8;i++){o.push(P.frames[0][1]);__so.photoTurn()}__so.photoFeed([[3,P.frames[0][1],'',0],[3,7,'',0]]);return [o.join(),P.light[0]]}"); ck('매리너: 띠가 한 칸씩 가고 띠 안만 셈', r == ['0,1,2,3,4,5,6,0', 1], r)
            await ev(start, 'vg_tour'); await pg.wait_for_timeout(500)
            r = await ev("()=>{const P=__so.PH,o=[],m=[];for(let i=0;i<10;i++){const [a,b,s]=P.frames[0];o.push(s);m.push(a>=0&&b>=0&&a+s<=8&&b+s<=8);P.light[0]=0;__so.photoFeed([[a,b,'',0]]);m.push(P.light[0]===(s===5?2:1));__so.photoTurn()}return [o.join(),m.every(Boolean)]}"); ck('보이저: 커졌다 작아지고, 가장 클 때 2배', r == ['3,3,4,4,5,5,4,4,3,3', True], r)
            press = "want=>new Promise(r=>{const go=()=>{if(!__so.PH||!__so.PH.focus)return r();const a=__so.focusAt(performance.now());if(want?Math.abs(a.d-20)<24:a.d<-250&&a.d>-500){document.querySelector('.ph-shot').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));r()}else requestAnimationFrame(go)};go()})"
            async def shot(w): await ev("()=>{__so.PH.light[0]=Math.max(__so.PH.light[0],99);__so.photoShots()}"); await pg.wait_for_timeout(450); await ev(press, w); await pg.wait_for_timeout(1100)
            await ev("()=>__so.setMoves(4)"); await shot(1); ck('다음 행성에서 이동 10번을 새로 받음', await ev("()=>[__so.PH.n,__so.state.movesLeft].join()") == '1,10', await ev("()=>[__so.PH.n,__so.state.movesLeft].join()"))
            await ev("()=>__so.setMoves(0)"); await shot(0); ck('보이저는 지나치면 끝', await ev("()=>__so.state.movesLeft") == 0)
            await ev(start, 'cs_mosaic'); await pg.wait_for_timeout(500)
            r = await ev("()=>{const P=__so.PH,q=[[2,0,'',0],[2,1,'',0],[2,0,'',0],[7,7,'',0]];__so.photoFeed(q);__so.photoFeed(q);return [P.light[0],P.got.size]}"); ck('카시니: 빈칸마다 한 번만', r == [2, 2], r)
            await shot(1); ck('카시니: 찍으면 남은 조각도 제자리에', await ev("()=>[__so.PH.n,__so.PH.got.size].join()") == '1,12')
            await ev("()=>{const P=__so.PH;__so.photoFeed([2,3,4,5].flatMap(r=>[[r,3,'',0],[r,4,'',0]]))}"); await shot(0); ck('카시니: 빗나가면 이번 조각만 절반', await ev("()=>[__so.PH.n,__so.PH.light[0],__so.PH.got.size].join()") == '1,3,15', await ev("()=>[__so.PH.n,__so.PH.light[0],__so.PH.got.size].join()"))
            await ev(start, 'jw_cliffs'); await pg.wait_for_timeout(700)
            r = await ev("()=>{const P=__so.PH,g=__so.grid,o=[P.stars.length];for(let r=0;r<8;r++)for(let c=0;c<8;c++)if(P.stars[0]&&g[r][c]===P.stars[0].t&&o.length<2){const k=r?[r-1,c]:[r+1,c];const n=P.stars.length;__so.photoFeed([[k[0],k[1],'',0]]);o.push(P.light[0]===n-P.stars.length&&P.light[0]>0);break}return o.concat(P.light[0]+P.stars.length)}"); ck('웹: 별빛 여섯 개, 바로 옆을 맞춰도 거울이 맞춰짐', r == [6, True, 6], r)
            await shot(0); await pg.wait_for_timeout(200); ck('웹: 빗나가면 거울 절반이 다시 어긋남', await ev("()=>[__so.PH.n,__so.PH.light[0],__so.PH.light[0]+__so.PH.stars.length].join()") == '0,3,6', await ev("()=>JSON.stringify([__so.PH.n,__so.PH.light[0],__so.PH.stars.length])"))
            for _ in range(3): await shot(1)
            ck('세 번 찍어 완성', await ev("()=>__so.PH.n") == 3); await ev("()=>__so.onLevelClear()"); await pg.wait_for_timeout(1500); ck('출처가 보임', await ev("()=>/NASA/.test(document.querySelector('.ph-card').innerText)"))
            ck('새 임무 오류 없음', not pg.errs, pg.errs)
        async def launch():
            pg = await page('?debug&story'); ev = pg.evaluate
            await ev("()=>{window.__lxDt=.06;__so.save.tips.launch=1;const p=__so.VOY_PROBES.hubble;window.R=null;const o={name:p.name,date:'1990',p,play:1};__so.playLaunch(o).then(()=>window.R=o.grade||'-')}")
            async def until(t):
                for _ in range(400):
                    if await ev("t=>window.__lxFt>=t", t): return True
                    await pg.wait_for_timeout(50)
            ck('점화는 손가락을 기다림', await until(1.1)); await pg.wait_for_timeout(700); ck('누르지 않으면 멈춤', await ev("()=>window.__lxFt<1.3"))
            await pg.mouse.move(190, 420); await pg.mouse.down(); ck('누르면 떠오름', await until(5.3)); await pg.mouse.up(); ck('부스터 분리', await until(12))
            for _ in range(4):   # 느린 컴퓨터에서는 두 번 터치의 간격이 벌어질 수 있어 몇 번 해 본다
                for _ in range(2): await pg.touchscreen.tap(190, 420)
                await pg.wait_for_timeout(600)
                if await ev("()=>window.__lxFt>20||window.R"): break
            ck('할 일이 끝나면 두 번 터치로 넘어감', await ev("()=>window.__lxFt>20||window.R"), await ev("()=>window.__lxFt"))
            await ev("()=>{const s=document.querySelector('.lx-skip');s&&s.click()}"); await pg.wait_for_timeout(500); ck('건너뛰기', await ev("()=>!!window.R")); ck('발사 오류 없음', not pg.errs, pg.errs)
        async def small():
            pg = await page('?debug', 'en-US', 320, 568); ev = pg.evaluate
            await ev("()=>{__so.save.voy.act=3;__so.photoPlan()}"); await pg.wait_for_timeout(300); await ev("()=>document.querySelector('.ph-list [data-id=crab]').click()"); ck('영어 화면에 한국어 없음', not await ev("()=>/[가-힣]/.test(document.querySelector('.ph-plan').innerText)"), await ev("()=>document.querySelector('.ph-plan').innerText"))
            r = await ev("()=>{const b=document.querySelector('.ph-plan [data-go]').getBoundingClientRect();return b.bottom<=innerHeight+1&&document.documentElement.scrollWidth<=innerWidth}"); ck('작은 화면: 시작 단추가 보이고 옆으로 넘치지 않음', r)
        await asyncio.gather(rules(), probes(), launch(), small()); await b.close()
    print('실패' if bad else '통과', bad); print('ERR', bad)
asyncio.run(main())
