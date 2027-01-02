# 보스 7종과 운석·얼음 1~4단계: 이웃한 보스는 늘 다름, 예고 칸을 먼저 없애면 막힘, 쓰러지면 던진 것이 모두 사라짐,
# 별은 많아야 1개 줄어듦, 운석은 단계 수만큼 맞아야 부서짐, 새 단계는 정해진 레벨부터
import asyncio, sys, pathlib
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2].as_uri() + '/'
SHOT = pathlib.Path(__file__).resolve().parent / '_shots'
KINDS = ['comet', 'asteroid', 'storm', 'flare', 'volcano', 'magnetar', 'blackhole']
async def main():
    SHOT.mkdir(exist_ok=True); bad = []
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        pg = await (await b.new_context(viewport={'width': 390, 'height': 844}, locale='ko-KR')).new_page()
        pg.on('pageerror', lambda e: bad.append(str(e))); await pg.goto(ROOT + 'index.html?debug'); await pg.wait_for_timeout(1500)
        r = await pg.evaluate("""()=>{const S=__so,D=Object.values(S.DEST_MAP),out={same:0,far:0,kinds:{},gate:[],goal:0,show:[]};
          const at=l=>new Set(D.map(d=>S.bossKindOf(l,d)));
          for(let l=10;l<=2000;l+=10){const a=at(l),b=at(l+10);for(const k of a){out.kinds[k]=1;if(b.has(k))out.same++}
            for(const d of D)if(d.zi<7&&/magnetar|blackhole/.test(S.bossKindOf(l,d)))out.far++}
          const e=S.DEST_MAP.earth,g={rock:[0,9,40,90,150],ice:[0,3,26,110,170]};
          for(let l=3;l<=900;l++){const c=S.getLevelConfig(l,e);for(const [k,a] of [['rock',c.rocks],['ice',c.ice]]){for(const x of a)if(l<g[k][x[2]||1])out.gate.push([l,k,x[2]]);
              const G=c.goals.find(q=>q.type===k);if(G&&G.target!==(k==='rock'?a.length:a.reduce((n,x)=>n+x[2],0)))out.goal++}}
          for(const [l,k,h] of [[92,'rocks',3],[112,'ice',3],[152,'rocks',4],[172,'ice',4]])out.show.push(S.getLevelConfig(l,e)[k].filter(x=>x[2]===h).length);
          return out}""")
        print(r)
        if r['same'] or r['far'] or r['gate'] or r['goal'] or len(r['kinds']) != 7 or min(r['show']) < 1: bad.append(['설정', r])
        for k in KINDS:
            r = await pg.evaluate("""async(k)=>{const S=__so,W=ms=>new Promise(r=>setTimeout(r,ms));document.querySelectorAll('.modal.show').forEach(m=>m.classList.remove('show'));
              S.save.loc='earth';S.save.level=65;S.setBossTry(k);S.launchLevel({});S.setBossTry(null);await W(2600);const B=S.boss,o={kind:B.kind};
              const key=p=>p.r+','+p.c;let n=[];S.bossAim();o.aim=B.aim.length;
              S.hitCells(B.aim.map(key));o.blocked=B.blocked;await S.bossStrike(n);o.safe=S.bossIceLeft();
              for(const row of S.grid)for(let c=0;c<8;c++){} // holes left by the hit are filled below
              for(let r=0;r<8;r++)for(let c=0;c<8;c++)if(S.mask[r][c]&&!S.grid[r][c]){const src=S.grid.flat().find(t=>t&&t.kind==='gem'&&!t.special);S.grid[r][c]={...src,x:c,y:r,locked:false,fromBoss:0}}
              for(let i=0;i<5;i++){S.bossAim();if(B.aim){await S.bossStrike(n)}for(let r=0;r<8;r++)for(let c=0;c<8;c++)if(S.mask[r][c]&&!S.grid[r][c]){const src=S.grid.flat().find(t=>t&&t.kind==='gem'&&!t.special&&t.alpha>.5);S.grid[r][c]={...src,x:c,y:r,scaleX:1,scaleY:1,alpha:1,locked:false,fromBoss:0}}}
              o.left=S.bossIceLeft();o.cost=S.bossPenalty();S.hurtBoss(B.hp);o.after=S.bossIceLeft();o.costAfter=S.bossPenalty();
              const p=S.state.progress;o.goals=[p.rock,p.lock,p.cloud,p.fog];o.fog=S.fog.flat().filter(Boolean).length;return o}""", k)
            print(r); throws = k not in ('flare', 'blackhole')
            if r['kind'] != k or not r['aim'] or r['blocked'] != r['aim'] or r['safe'] or r['after'] or r['fog'] or any(r['goals']): bad.append([k, r])
            if throws and (r['left'] < 4 or r['cost'] != 1 or r['costAfter'] != 1) or not throws and (r['left'] or r['cost']): bad.append([k, '별', r])
        r = await pg.evaluate("""async()=>{const S=__so,W=ms=>new Promise(r=>setTimeout(r,ms));S.save.seenWorld={};S.save.level=11;S.launchLevel({});await W(2200);const out=[];
          const t=S.grid[5][3];t.kind='rock';t.gemId=-1;t.special=null;t.locked=false;S.ice[5][3]=0;t.hp=4;t.fromBoss=0;const p0=S.state.progress.rock;for(let i=0;i<4;i++){S.hitCells(['5,3']);out.push(S.grid[5][3]?S.grid[5][3].hp:0)}out.push(S.state.progress.rock-p0);
          S.ice[2][3]=4;const i0=S.state.progress.ice;for(let i=0;i<4;i++){S.hitCells(['2,3']);out.push(S.ice[2][3])}out.push(S.state.progress.ice-i0,!!S.grid[2][3]);
          S.save.level=92;S.launchLevel({});await W(300);out.push(S.lessonList().some(d=>d.key==='rock3'||d.key==='rock2'));return out}""")
        print(r)
        if r != [3, 2, 1, 0, 1, 3, 2, 1, 0, 4, True, True]: bad.append(['단계', r])
        await b.close()
    print('실패' if bad else '통과', bad[:4]); sys.exit(1 if bad else 0)
asyncio.run(main())
