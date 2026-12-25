# 셰이더로 그리는 먼 곳(src/p65e_farscene.js)의 정지 그림을 만든다: data/tex/fs_*.js(560px, 카드), fm_*.js(220px, 지도)
#   쓰는 법: python3 tools/farstills.py [이름 ...]   PNG=폴더 를 주면 확인용 그림도 남긴다
import asyncio, base64, io, os, pathlib, sys
from PIL import Image
from playwright.async_api import async_playwright
R = pathlib.Path(__file__).resolve().parents[1]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']); pg = await b.new_page()
        pg.on('console', lambda m: m.type in ('error', 'warning') and print(m.text[:600])); await pg.goto((R / 'index.html').as_uri() + '?debug'); await pg.wait_for_timeout(1500)
        for id in sys.argv[1:] or await pg.evaluate("()=>__so.FarScene.list"):
            u = await pg.evaluate("id=>{const c=__so.FarScene.snap(id);return c&&c.toDataURL('image/png')}", id)
            if not u: print('실패', id); continue
            im = Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA')
            for pre, n, q in (('fs_', 560, 88), ('fm_', 220, 86)):
                o = io.BytesIO(); im.resize((n, n), Image.LANCZOS).save(o, 'WEBP', quality=q, alpha_quality=90, method=6)
                (R / f'data/tex/{pre}{id}.js').write_text(f'window.__tex && window.__tex("{pre}{id}","data:image/webp;base64,{base64.b64encode(o.getvalue()).decode()}");\n')
            if os.environ.get('PNG'): pathlib.Path(os.environ['PNG']).mkdir(exist_ok=True); bg = Image.new('RGBA', im.size, (0, 0, 0, 255)); bg.alpha_composite(im); bg.convert('RGB').save(f"{os.environ['PNG']}/{id}.png")
            print(id, len(o.getvalue()) // 1024, 'KB')
        await b.close()
asyncio.run(main())
