import asyncio, json
from playwright.async_api import async_playwright
import pathlib as _pl
ROOT = _pl.Path(__file__).resolve().parents[2].as_uri() + '/'   # 저장소 폴더 (index.html 이 있는 곳)
# 연출 실험실: 특수 블록 5종과 조합 15종을 하나씩 터뜨려, 오류가 없고 화면이 멈추지 않고 움직임이 끝나는지 본다
NAMES = ["탐사선", "인공위성", "유성", "초신성", "블랙홀", "쌍둥이 보이저", "탐사선 편대", "위성 편대", "탐사선 분리", "중력 견인", "유성우", "극초신성", "감마선 폭발", "초신성 충격파", "위성 관측망", "별의 재", "블랙홀 병합", "나선 추락", "블랙홀 스윙바이", "조석 파괴"]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        pg = await (await b.new_context(viewport={'width': 390, 'height': 844}, locale='ko-KR')).new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: m.type == 'error' and 'Failed to load resource' not in m.text and errs.append(m.text))
        await pg.goto(ROOT + 'index_테스트용.html?debug'); await pg.wait_for_timeout(2500)
        await pg.evaluate("()=>{__so.save.fxSeen={}; __so.save.phen={}; __so.launchLevel(5)}"); await pg.wait_for_timeout(2500)
        await pg.evaluate("()=>{window.__fr=0; const f=()=>{window.__fr++; requestAnimationFrame(f)}; f()}")
        bad = []
        for nm in NAMES:
            await pg.evaluate("()=>document.getElementById('lab-btn').click()"); await pg.wait_for_timeout(150)
            await pg.evaluate(f"()=>[...document.querySelectorAll('#lab-panel button')].find(b=>b.textContent==='{nm}').click()")
            await pg.wait_for_timeout(500)
            done = False
            for _ in range(60):
                await pg.wait_for_timeout(200)
                if not await pg.evaluate("()=>__so.state.busy"): done = True; break
            # the drawing loop must still be running (a broken frame used to freeze the board)
            f0 = await pg.evaluate("()=>window.__fr"); await pg.wait_for_timeout(300); f1 = await pg.evaluate("()=>window.__fr")
            ok = done and f1 > f0
            print(json.dumps({"name": nm, "finished": done, "frames": f1 - f0}, ensure_ascii=False))
            if not ok: bad.append(nm)
        phen = await pg.evaluate("()=>Object.keys(__so.save.phen||{}).length")
        print('phenomena', phen, 'bad', bad)
        print('ERR', errs[:5]); await b.close()
asyncio.run(main())
