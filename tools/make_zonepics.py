# 구역 완주 장면에 나오는 작은 그림을 미리 만들어 data/tex/zs_*.js 에 넣는다. 장소 목록이나 그림이 바뀌면 다시 실행.
import asyncio, base64, io, json, os
from PIL import Image
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'])
        pg = await b.new_page(); await pg.goto('file://' + ROOT + '/index.html?debug'); await pg.wait_for_timeout(2500)
        for z in ('solar', 'stars', 'galaxy'):
            old, same = None, 0
            for i in range(60):
                r = await pg.evaluate('z => __so.zoneBake(z)', z)
                same = same + 1 if r['wait'] == old else 0; old = r['wait']
                if not old or same > 7: break   # 끝까지 남는 곳은 사진이 없어 그림으로 그리는 곳
                await pg.wait_for_timeout(1000)
            im = Image.open(io.BytesIO(base64.b64decode(r['url'].split(',')[1]))); o = io.BytesIO(); im.save(o, 'WEBP', quality=88, method=6)
            f = f'{ROOT}/data/tex/zs_{z}.js'; ids = json.dumps(r['ids'])
            open(f, 'w').write(f'(window.__zoneIds=window.__zoneIds||{{}}).{z}={ids};window.__tex("zs_{z}","data:image/webp;base64,{base64.b64encode(o.getvalue()).decode()}");\n'); print(z, len(r['ids']), os.path.getsize(f))
        await b.close()
asyncio.run(main())
