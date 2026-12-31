# 망원경 사진: 이야기에서 망원경이 찍은 뒤에는 안 가 본 곳도 이름과 모습이 보이는지, 그 전에는 '?'인지, 가야 받는 보상은 그대로인지
import asyncio, sys, pathlib
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2].as_uri() + '/'; SHOTS = pathlib.Path(__file__).parent / '_shots'; SHOTS.mkdir(exist_ok=True)
SET = """([act,hi])=>{const S=__so,s=S.save;s.voy.act=act;s.voy.hi=hi;s.voy.part=0;s.voy.done=0;s.voy.ch=0;s.voy.seen.intro=1;s.visited=act>1||hi>14?['earth','moon']:['earth'];s.album={};s.albumDone=0;s.obsCons={};s._albumQuiet=0;
  s.voy.sig=[];for(const e of S.VOY_HIST)if(e.kind==='F'&&e.at<=hi)for(const id of e.to)if(!s.voy.sig.includes(id))s.voy.sig.push(id);
  const k=id=>S.isKnown(S.DEST_MAP[id]),al=id=>S.albumSeen(S.ALBUM.find(p=>p.id===id)),tp=s.tp;S.albumCheck();
  return {orion:k('orion'),pillars:k('pillars'),helix:k('helix'),mars:k('mars'),eris:k('eris'),vega:k('vega'),trap:k('trappist'),sl9:al('sl9'),pil:al('pillars'),jw:al('jw_ring'),n:S.ALBUM.filter(S.albumSeen).length,tp:s.tp-tp,album:S.ALBUM.length}}"""
async def main():
    bad = []
    def ok(name, c):
        print('ok ' if c else 'BAD', name)
        if not c: bad.append(name)
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']); errs = []
        pg = await (await b.new_context(viewport={'width': 390, 'height': 844}, locale='ko-KR')).new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(ROOT + 'index.html?debug'); await pg.wait_for_timeout(2500)
        at = await pg.evaluate("()=>Object.fromEntries(__so.VOY_HIST.filter(e=>e.kind==='F').map(e=>[e.p.key+e.date[0],e.at]))")
        r = await pg.evaluate(SET, [1, at['hubble1995'] - 1]); print(r); ok('허블 소식 전에는 모두 가려짐', not (r['orion'] or r['pillars'] or r['pil']))
        r = await pg.evaluate(SET, [1, at['hubble1995']]); print(r); ok('허블 소식 뒤 오리온만', r['orion'] and r['sl9'] and not (r['pillars'] or r['pil'] or r['jw']))
        ok('앨범을 봐도 우주정거장 사진 2장 값만', r['tp'] == 40)
        r = await pg.evaluate(SET, [3, 98]); print(r); ok('3막: 망원경이 찍은 곳은 모두', r['orion'] and r['pillars'] and r['helix'] and r['n'] == r['album'])
        ok('망원경 사진이 없는 곳은 선명한 모습이 안 나옴', not (r['mars'] or r['eris'] or r['vega'] or r['trap']))
        r = await pg.evaluate("()=>{const S=__so,s=S.save,t=s.tp;s.visited.push('orion');S.albumCheck();const a=s.tp-t;S.albumCheck();return [a,s.tp-t]}"); print(r); ok('가면 +20 한 번', r == [20, 20])
        await pg.evaluate("()=>{const s=__so.save;s.visited=['earth','moon'];__so.persistSave();__so.openMap('galaxy')}"); await pg.wait_for_timeout(2500)
        await pg.evaluate("()=>{__so.mapState.sel=__so.DEST_MAP.crab;__so.showMapInfo(__so.DEST_MAP.crab)}"); await pg.wait_for_timeout(900)
        t = await pg.inner_text('#map-info'); print(t); ok('지도 카드에 이름', '게' in t and '미확인' not in t and '기록 보기' in t); await pg.screenshot(path=SHOTS / 'scope_map.png')
        await pg.evaluate("()=>__so.showMapInfo(__so.DEST_MAP.vega)"); t = await pg.inner_text('#map-info'); print(t); ok('베가는 이름만', '직녀' in t or '베가' in t); ok('베가는 안 가 본 곳, 기록은 아직', '아직 안 가 본 곳' in t and '기록 보기' not in t)
        q = await pg.evaluate("()=>{const S=__so,D=S.DESTS.filter(d=>!S.isNamed(d)&&d.id!=='trojans');return [D.length,D.filter(d=>!S.isCons(d)).map(d=>d.id),S.isNamed(S.DEST_MAP.mars),S.isKnown(S.DEST_MAP.mars)]}"); print(q); ok('별자리와 미지의 우주만 정체를 숨김', set(q[1]) <= {'unknown'} and q[2] and not q[3])
        for sc in ('solar', 'stars', 'galaxy', 'deep'):
            await pg.evaluate("s=>{__so.showMapInfo(null);__so.mapState.sel=null;__so.openMap(s)}", sc); 
            if sc == 'solar': await pg.evaluate("()=>{const m=__so.mapState;m.follow=null;m.anim=null;m.target=[0,0];m.targetH=0;m.zoom=1.3}")
            await pg.wait_for_timeout(2200); await pg.screenshot(path=SHOTS / f'names_{sc}.png')
        await pg.evaluate("()=>__so.showMapInfo(__so.DEST_MAP.mars)"); await pg.wait_for_timeout(900); await pg.screenshot(path=SHOTS / 'names_card.png')
        await pg.evaluate("()=>__so.openDetail(__so.DEST_MAP.crab)"); await pg.wait_for_timeout(1500); t = await pg.inner_text('#detail-modal'); ok('기록 창', '망원경이 찍은 모습이에요' in t); await pg.screenshot(path=SHOTS / 'scope_detail.png')
        await pg.evaluate("()=>{document.querySelectorAll('.modal.show,.overlay.show').forEach(x=>x.classList.remove('show'));__so.openLobby()}"); await pg.wait_for_timeout(500)
        await pg.evaluate("()=>document.getElementById('open-atlas').click()"); await pg.wait_for_timeout(2500)
        t = await pg.evaluate("()=>[...document.querySelectorAll('.atlas-card')].map(c=>c.innerText.replace(/\\n+/g,' | '))"); seen = [x for x in t if '망원경이 찍은' in x]; print(len(t), len(seen), seen[:3]); ok('도감', len(seen) >= 20)
        await pg.evaluate("()=>{const c=[...document.querySelectorAll('.atlas-card')].find(c=>/망원경/.test(c.innerText));c.scrollIntoView()}"); await pg.wait_for_timeout(1800); await pg.screenshot(path=SHOTS / 'scope_atlas.png')
        await pg.evaluate("()=>{const c=[...document.querySelectorAll('.atlas-card')].find(c=>/안 가 본/.test(c.innerText));c.scrollIntoView()}"); await pg.wait_for_timeout(1500); await pg.screenshot(path=SHOTS / 'names_atlas.png')
        await pg.evaluate("()=>__so.openAlbum('hubble','pillars')"); await pg.wait_for_timeout(1200); t = await pg.inner_text('#hubble-gal'); ok('앨범이 열림', '창조의 기둥' in t and '🔒' not in t); await pg.screenshot(path=SHOTS / 'scope_album.png')
        print('ERR', errs); await b.close()
    if errs: bad.append('오류')
    print('통과' if not bad else '실패', bad); sys.exit(1 if bad else 0)
if __name__ == '__main__': asyncio.run(main())
