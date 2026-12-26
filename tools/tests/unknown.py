# 미지의 우주: 별자리를 뺀 길, 엔딩, 끝없이 이어지는 행성, 퍼즐을 방해하는 외계인 일곱 종족, 별자리는 밤하늘에서 관측
#   BOT=판수  행성 번호마다 자동 풀이 성공률
import asyncio, os, sys, pathlib, json, re
from playwright.async_api import async_playwright
sys.path.insert(0, str(pathlib.Path(__file__).parent)); import beings as B
ROOT, BOT = pathlib.Path(__file__).resolve().parents[2].as_uri() + '/', int(os.environ.get('BOT', '0'))
PLAY = B.PLAY.replace("out.bad.push('odd tile'", "out.bad.push('odd tile'").replace("S.save.level=lv;", "S.save.level=lv;S.save.voy.unk=n0-1;S.save.voy.unkIn=1;S.save.voy.ch=S.SPINE.length-1;S.save.voy.done=lv%10;").replace("async([id,lv,n,smart])", "async([id,lv,n,smart,n0])")
async def main():
    bad = []
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']); errs = []
        async def page(fast=0, q='', **k):
            pg = await (await b.new_context(viewport={'width': 390, 'height': 844}, locale='ko-KR', **k)).new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
            if fast: await pg.add_init_script(B.FAST % fast)
            await pg.goto(ROOT + 'index.html?debug' + q); await pg.wait_for_timeout(2500); return pg
        if BOT:
            async def run(ns):
                pg = await page(8)
                for n in ns:
                    w = t = g = 0
                    for i in range(BOT):
                        lv = 1100 + n * 10 + 1 + i % 9; r = await pg.evaluate(PLAY, ['unknown', lv, 45, 1, n]); w += r['done']; f = [x for x in r['g'] if x[0] == 'foe']; t += f[0][1] if f else 0; g += f[0][2] if f else 0
                        if r['bad']: print(n, lv, r['world'], r['bad'][:3], flush=True)
                    print('행성', n, f'{w}/{BOT}', '외계인', t, '/', g, flush=True)
            N = [int(x) for x in os.environ.get('NS', '1,2,3,4,5,6,7,8,12,20,40').split(',')]; await asyncio.gather(run(N[::2]), run(N[1::2])); print('ERR', errs); return
        pg = await page()
        r = await pg.evaluate("""()=>{const S=__so,D=S.DESTS,o={};const real=D.filter(d=>!S.isCons(d)&&d.id!=='earth').map(d=>d.id),sp=S.SPINE.map(s=>s.dest);
          o.miss=real.filter(id=>!sp.includes(id));o.twice=sp.length-new Set(sp).size;o.keys=S.SPINE.length-new Set(S.SPINE.map(s=>s.key)).size;o.cons=sp.filter(id=>S.isCons(S.DEST_MAP[id])).length;o.n=S.SPINE.length;o.levels=122+S.SPINE.reduce((a,s)=>a+s.n,0)-10;o.last=S.SPINE.slice(-2).map(s=>s.key);
          let e=0,zi=S.SPINE.map(s=>S.DEST_MAP[s.dest].zi);o.engine=S.engNext(7);o.solarLast=S.SPINE.findIndex(s=>s.key==='stars')-1;o.solarOK=S.SPINE.every((s,i)=>(S.DEST_MAP[s.dest].zi<=6)===(i<=o.solarLast));return o}"""); print(json.dumps(r, ensure_ascii=False))
        if r['miss'] or r['twice'] or r['keys'] or r['cons'] or r['engine'] != 11 or not r['solarOK'] or r['last'] != ['cmb', 'unknown']: bad.append('길')
        # 우주 끝에서 엔딩, 그다음 미지의 우주, 열 판마다 새 행성
        r = await pg.evaluate("""()=>{const S=__so,s=S.save,v=s.voy,o={};v.act=3;s.ship.engine=13;s.ship.tank=3;for(const d of S.DESTS)if(!S.isCons(d)&&d.id!=='unknown'&&!s.visited.includes(d.id))s.visited.push(d.id);v.ch=S.SPINE.length-2;v.done=S.voyN(S.SPINE[v.ch])-1;s.loc='cmb';
          o.end=S.voyOnClear().map(x=>x.kind);o.next=S.voyNext().key;o.ok=S.spineOK(S.DEST_MAP.unknown);s.loc='unknown';s.visited.push('unknown');v.ch=S.SPINE.length-1;v.done=0;v.unkIn=1;o.name=S.DEST_MAP.unknown.name;let ev=[];for(let i=0;i<25;i++)ev.push(...S.voyOnClear().map(x=>x.kind+x.n));o.ev=ev;o.unk=v.unk;o.done=v.done;o.name3=S.DEST_MAP.unknown.name;o.goal=S.voyGoal();
          const N=new Set();for(let i=1;i<=200;i++)N.add(S.unkName(i));o.names=N.size;const W=new Set();o.badplan=0;for(let n=1;n<=300;n++)for(const st of [0,9]){const p=S.unkPlan(n,st);W.add(p.world);if(!p.world||!p.kinds.length||p.kinds.some(k=>!S.FOE_KINDS.includes(k)))o.badplan++}o.worlds=W.size;S.persistSave();return o}"""); print(json.dumps(r, ensure_ascii=False))
        if r['end'] != ['ending'] or r['next'] != 'unknown' or not r['ok'] or r['ev'] != ['planet2', 'planet3'] or r['unk'] != 2 or r['done'] != 5 or r['name'] == r['name3'] or r['badplan'] or r['names'] < 180 or r['worlds'] < 40: bad.append('미지의 우주')
        await pg.reload(); await pg.wait_for_timeout(2500); r = await pg.evaluate("()=>[__so.save.voy.unk,__so.save.voy.done,__so.SPINE[__so.save.voy.ch].key,__so.DEST_MAP.unknown.name]"); print(r)
        if r[:3] != [2, 5, 'unknown']: bad.append('저장')
        # 종족마다 재주를 부리고, 옆에서 터뜨리면 물러나는지
        for k in ['frosty', 'morph', 'inky', 'netty', 'gulper', 'shelly', 'halfy']:
            r = await pg.evaluate(PLAY.replace("S.launchLevel({})", "S.setFoeTry({world:null,kinds:['%s'],max:2,hp:2,every:2,goal:9});S.setPlaceTry('order');S.launchLevel({})" % k), ['unknown', 1102, 8, 1, 3])
            q = await pg.evaluate("""k=>{const S=__so,c=S.foeCells();if(!c.length)return {none:1};const [r,cc,t]=c[0];S.ice.forEach(q=>q.fill(0));S.grid.flat().forEach(g=>{if(g)g.locked=false});if(k==='gulper'){for(let y=0;y<8;y++)for(let x=0;x<8;x++){const g=S.grid[y][x];if(g&&g.kind==='gem'){g.special='row';break}}}const a=JSON.stringify([S.grid.map(q=>q.map(t=>t&&[t.gemId,t.locked,t.special,t.shield])),S.ice,S.ink().length]);const say=S.FOE_DO[k](r,cc,t);const b=JSON.stringify([S.grid.map(q=>q.map(t=>t&&[t.gemId,t.locked,t.special,t.shield])),S.ice,S.ink().length]);t.shield=0;const h=t.hp;t.hitMove=-1;S.touchBeing(r,cc);return {say,changed:a!==b,hit:h-t.hp}}""", k)
            print(k, r['bad'], r['g'], q)
            if r['bad'] or (not q.get('none') and (not q['say'] and k != 'halfy' or q['hit'] != 1)): bad.append(k)
        # 별자리: 갈 수 없고, 관측하면 이름이 모두 밝혀짐
        r = await pg.evaluate("""()=>{const S=__so,d=S.DEST_MAP['con-Ori'],o={};S.setFoeTry(null);S.setPlaceTry(null);o.fly=S.spineOK(d);S.observe(d);o.seen=S.save.visited.includes('con-Ori');o.names=S.save.foundN['con-Ori']===d.cards.length;const w=S.save.wallet;S.observe(S.DEST_MAP['con-Lyr']);o.two=S.save.visited.includes('con-Lyr');return o}"""); print(r)
        if r['fly'] or not r['seen'] or not r['names'] or not r['two']: bad.append('별자리')
        # 별자리에 있던 옛 저장: 앞선 곳으로 옮겨 다음 목적지를 연다
        pg2 = await page(); await pg2.evaluate("()=>{const s=__so.save;s.voy.act=3;s.voy.ch=0;s.visited=['earth','moon','lhs1140','con-UMa'];s.loc='con-UMa';__so.persistSave();const k=Object.keys(localStorage).find(k=>localStorage[k].includes('\"voy\"'));const o=JSON.parse(localStorage[k]);o.voy.k='north';o.voy.sp=4;o.voy.done=3;localStorage[k]=JSON.stringify(o);window.onbeforeunload=null;Storage.prototype.setItem=()=>{}}"); await pg2.reload(); await pg2.wait_for_timeout(2500)
        r = await pg2.evaluate("()=>[__so.SPINE[__so.save.voy.ch].key,__so.voyComplete(),__so.save.loc,__so.voyNext().key]"); print(r)
        if r[:3] != ['slide', True, 'lhs1140']: bad.append('옛 저장')
        print('ERR', errs); await b.close()
    if errs: bad.append('오류')
    print('통과' if not bad else '실패', bad); sys.exit(1 if bad else 0)
if __name__ == '__main__': asyncio.run(main())
