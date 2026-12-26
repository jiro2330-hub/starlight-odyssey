# 이야기 판 1~122의 자동 풀이 성공률(검사 묶음에는 안 들어감). LV="[57,65]" N=판수 W=창 수
# every story level 1-122 with a bot that also looks at the goals (ice, marked cells, chains, landers, rocks, boss)
import asyncio,sys,os,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import sent_levels as T, beings as B
from playwright.async_api import async_playwright
N=int(os.environ.get('N','10')); K=int(os.environ.get('K','24'))
NODRAW="(()=>{const P=CanvasRenderingContext2D.prototype;for(const k of ['fill','stroke','drawImage','fillRect','fillText','strokeText','arc','ellipse','lineTo','bezierCurveTo','quadraticCurveTo','clip','putImageData'])P[k]=function(){};})()"
BONUS="""window.__goalBonus=(a,b)=>{const S=__so,g=S.grid,st=S.state,left={};for(const q of st.goals){const c=q.type==='gem'?(st.progress.gems[q.gemId]||0):(st.progress[q.type]||0);if(c<q.target)left[q.type]=(left[q.type]||0)+q.target-c}
 const at=(r,c)=>r===a.r&&c===a.c?g[b.r][b.c]:r===b.r&&c===b.c?g[a.r][a.c]:(g[r]&&g[r][c]);const id=(r,c)=>{const t=r>=0&&c>=0&&r<8&&c<8?at(r,c):null;return t&&t.kind==='gem'&&t.gemId>=0?t.gemId:-1-r*9-c};const hit=new Set();
 for(let r=0;r<8;r++)for(let c=0;c<8;c++){const i=id(r,c);if(i<0)continue;if(id(r,c+1)===i&&id(r,c+2)===i)for(let k=0;k<3;k++)hit.add(r*8+c+k);if(id(r+1,c)===i&&id(r+2,c)===i)for(let k=0;k<3;k++)hit.add((r+k)*8+c);if(id(r,c+1)===i&&id(r+1,c)===i&&id(r+1,c+1)===i)[r*8+c,r*8+c+1,r*8+8+c,r*8+9+c].forEach(x=>hit.add(x))}
 let n=0;const gv=S.cfg.gravity||'down';for(const k of hit){const r=k>>3,c=k&7,t=at(r,c);if(left.mission&&S.mark[r]&&S.mark[r][c]>0)n+=5;if(left.ice&&S.ice[r][c])n+=3;if(left.lock&&t&&t.locked)n+=5;if(left.probe)for(let y=0;y<8;y++)for(let x=0;x<8;x++){const q=g[y][x];if(q&&q.kind==='probe'&&(gv==='down'?x===c&&y<r:gv==='up'?x===c&&y>r:gv==='right'?y===r&&x<c:y===r&&x>c))n+=4}
  for(const [dr,dc] of [[1,0],[-1,0],[0,1],[0,-1]]){const y=r+dr,x=c+dc,q=g[y]&&g[y][x];if(left.rock&&q&&q.kind==='rock')n+=4;if(left.cloud&&q&&q.kind==='cloud')n+=4;if(left.fog&&S.fog&&S.fog[y]&&S.fog[y][x])n+=3;const o=S.boss;if(o&&o.hp>0&&y>=o.r&&y<=o.r+1&&x>=o.c&&x<=o.c+1)n+=4}}return n}"""
PLAY=T.PLAY.replace("const k=S.tryMove({r,c},{r:y,c:x});","let k=S.tryMove({r,c},{r:y,c:x});if(k)k+=__goalBonus({r,c},{r:y,c:x});").replace("await W(3500)","await W(2500)")
async def main():
    LV=eval(os.environ.get('LV','list(range(1,123))'))
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        async def run(ls):
            pg=await (await b.new_context(viewport={'width':390,'height':844},locale='ko-KR')).new_page(); await pg.add_init_script(B.FAST%K); await pg.add_init_script(NODRAW); await pg.goto(T.ROOT+'index.html?debug'); await pg.wait_for_timeout(2500); await pg.evaluate("()=>{"+BONUS+"}")
            for l in ls:
                w=0;mv=0
                for i in range(N):
                    r=await pg.evaluate(PLAY,[T.where(l),l,45,1]); w+=r['done']; mv+=r['moves']
                    if r['bad']: print('BAD',l,r['bad'][:2],flush=True)
                print(json.dumps([l,w,N,r['world'],r['goals'],round(mv/N,1)]),flush=True)
        q=list(LV); W=int(os.environ.get('W','2')); await asyncio.gather(*[run(q[i::W]) for i in range(W)]); print('END')
asyncio.run(main())
