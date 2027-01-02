# 탐사선이 보내온 판: 1막·2막의 정해진 판에서 그곳의 규칙이 나오는지, 지어낸 생물이 없는지, 판이 멈추지 않는지
#   BOT=판수  자동 풀이 성공률(보내온 판과 바로 옆 보통 판)
import asyncio, os, sys, pathlib, json
from playwright.async_api import async_playwright
sys.path.insert(0, str(pathlib.Path(__file__).parent)); import beings as B
ROOT, BOT = pathlib.Path(__file__).resolve().parents[2].as_uri() + '/', int(os.environ.get('BOT', '0'))
SET = "const v=S.save.voy;if(lv<=40){v.act=1;v.hi=lv-1}else{v.act=2;v.part=0;v.done=lv-41;for(const n of [2,2,2,2,3,3,3,3])if(v.done>=n){v.done-=n;v.part++}else break}S.save.visited=lv>15?['earth','moon']:['earth'];"
PLAY = B.PLAY.replace("S.save.level=lv;", SET + "S.save.level=lv;").replace("if(!S.save.visited.includes(id))S.save.visited.push(id);", "")
where = lambda l: 'moon' if l > 15 else 'earth'
async def main():
    bad = []
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']); errs = []
        async def page(fast=0, q=''):
            pg = await (await b.new_context(viewport={'width': 390, 'height': 844}, locale='ko-KR')).new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
            if fast: await pg.add_init_script(B.FAST % fast)
            await pg.goto(ROOT + 'index.html?debug' + q); await pg.wait_for_timeout(2500); return pg
        pg = await page(8)
        info = await pg.evaluate("()=>Object.entries(__so.SENT_AT).map(([l,s])=>[+l,s.id,s.year])"); info.sort()
        if BOT:
            L = [i[0] for i in info]; plain = [l for l in (7, 13, 22, 24, 26, 28, 32, 35, 37, 43, 47, 53, 56) if l not in L]
            if os.environ.get('LV'): L = [int(x) for x in os.environ['LV'].split(',')]; plain = []
            async def run(ls):
                q = await page(8)
                for l in ls:
                    w = 0; g = None
                    for i in range(BOT): r = await q.evaluate(PLAY, [where(l), l, 45, 1]); w += r['done']; g = r['goals']; [print(l, r['bad'][:2]) for _ in [0] if r['bad']]
                    print('보내온' if l in dict((i[0], 1) for i in info) else '보통', l, r['world'], f'{w}/{BOT}', g, flush=True)
            A = L + plain; await asyncio.gather(run(A[::2]), run(A[1::2])); print('ERR', errs); return
        for l, id, y in info:
            r = await pg.evaluate(PLAY, [where(l), l, 6, 1]); q = await pg.evaluate("()=>{const c=__so.cfg,w=__so.BEING_OF[c.world];return {sent:c.sent&&c.sent.id,sector:document.getElementById('game-sector').textContent,name:c.sent&&__so.DEST_MAP[c.sent.id].name,boss:!!c.boss,mission:!!c.mission,rule:!!(c.world||c.mission),made:!!(w&&!__so.BEINGS[w].thing)}}")
            print(l, id, r['world'], r['bad'], q)
            if r['bad'] or q['sent'] != id or q['sector'] != q['name'] or q['boss'] or not q['rule'] or q['made'] or l % 10 == 0: bad.append(l)
        # 3막에서는, 그리고 옆 판에서는 보내온 판이 나오지 않는다
        r = await pg.evaluate("()=>{const S=__so,v=S.save.voy,o=[];v.act=1;v.hi=6;S.save.level=7;o.push(!!S.getLevelConfig(7,S.DEST_MAP.earth).sent);v.act=3;S.save.level=8;o.push(!!S.getLevelConfig(8,S.DEST_MAP.earth).sent);const Y=S.SENT.filter(x=>x[0][0]<=40).map(x=>x[2]);return [o,Y.every((y,i)=>!i||y>=Y[i-1]),S.SENT.every(([l,id,y])=>l[0]>40||S.VOY_HIST[Math.max(0,S.VOY_HIST.filter(e=>e.at<l[0]).length-1)].date[0]>=y-9)]}"); print(r)
        if r != [[False, False], True, True]: bad.append('경계')
        gone = await pg.evaluate("()=>['halley','neptune','crab','etacar','sirius','m29','ngc2392','m4','v838','hyperion','janus','pan','helix','67p'].filter(id=>!__so.SPINE.some(s=>s.dest===id))"); print('3막에 없는 곳', gone)
        if gone: bad.append('빠진 곳')
        print('ERR', errs); await b.close()
    if errs: bad.append('오류')
    # 1~60판에서 빠진 곳도 모두 3막에서 들른다
    print('통과' if not bad else '실패', bad); sys.exit(1 if bad else 0)
if __name__ == '__main__': asyncio.run(main())
