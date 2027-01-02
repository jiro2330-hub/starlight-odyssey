"""첫 로딩 화면 만들기.

    pip install fonttools brotli
    python tools/boot/make_boot.py     # tools/boot/boot.html + 그림 + 글꼴 → src/p1b_boot.html

글이나 그림을 바꿨을 때만 돌린다. 그 뒤 python tools/build.py 로 빌드한다.
로딩 화면은 다른 파일보다 먼저 보여야 해서 그림과 필요한 글자만 담은 글꼴(Pretendard, OFL)을 안에 넣는다.
"""
import base64
import io
import math
import re
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
FONT = ROOT / "vendor" / "fonts" / "pretendard"


def b64(b):
    return base64.b64encode(b).decode()


def fonts(text):
    css = (FONT / "pretendardvariable-dynamic-subset.css").read_text(encoding="utf-8")
    out = []
    for m in re.finditer(r"url\(\./(.*?)\).*?unicode-range:\s*(.*?);", css, re.S):
        rng = [[int(x, 16) for x in u.strip()[2:].split("-")] for u in m[2].split(",")]
        use = [c for c in text if any(r[0] <= ord(c) <= r[-1] for r in rng)]
        if not use:
            continue
        f = instantiateVariableFont(TTFont(FONT / m[1]), {"wght": (600, 800)})
        o = subset.Options()
        o.flavor, o.name_IDs, o.layout_features = "woff2", [], ["kern"]
        s = subset.Subsetter(o)
        s.populate(text="".join(use))
        s.subset(f)
        f.flavor = "woff2"
        b = io.BytesIO()
        f.save(b)
        out.append("    @font-face { font-family: BootSans; font-weight: 600 800; src: url(data:font/woff2;base64,%s) format('woff2'); unicode-range: %s; }"
                   % (b64(b.getvalue()), ",".join("U+%X" % ord(c) for c in use)))
    return "\n".join(out)


# One dive. u counts how deep we are, in e-folds of magnification: it runs from 0 to DEPTH, slowly at first, then faster, then gently to a stop.
# A layer is its true size when u = at, and everything grows about the same point (the Earth), so no step can show between the layers.
TIME, DEPTH, STEPS = 6.4, 13.2, 120
RAMP_IN, RAMP_OUT = 0.24, 0.38
# where the Earth stands on its orbit: 138 degrees round, orbits flattened by 0.46; 300 and 15.4 pixels to the astronomical unit in inner.webp and outer.webp (960 wide)
EARTH = lambda px: (-math.cos(math.radians(138)) * px / 9.6, -math.sin(math.radians(138)) * 0.46 * px / 9.6)
STAR = (0.25, 0.6, 1.8, 4.2)
OUT = 7.3
IN = OUT + math.log(300 * 190 / (15.4 * 150))   # both pictures to one scale, so their Suns fall on each other (190 and 150: widths in boot.html)
# class: (at, turn in degrees, offset of its middle from the Earth in % of its width, opacity by magnification: in from a to b, out from c to d)
LAYERS = {
    ".de": (0, 0, (0, 0), (0, 0, 2.6, 7)),
    ".ga": (1.5, 0, (-95, -70), (0, 0, 5, 9)),
    ".mw": (3.3, 0, (0, -19.1), (0, 0.02, 3.5, 11)),       # the Sun is 26,000 light-years from the middle
    ".s1": (4.6, 0, (0, 0), STAR),
    ".s2": (6.0, 100, (0, 0), STAR),
    ".s3": (7.5, 215, (0, 0), STAR),
    ".s4": (9.1, 300, (0, 0), STAR),
    ".s5": (10.7, 45, (0, 0), STAR),
    ".s6": (12.2, 160, (0, 0), STAR),
    ".s7": (13.5, 260, (0, 0), (0.25, 0.6, 99, 999)),
    ".ou": (OUT, 0, EARTH(15.4), (0.03, 0.12, 2, 5.5)),
    ".inn": (IN, 0, EARTH(300), (0.03, 0.1, 2.4, 6)),
    ".mo": (12.3, 0, (230, 120), (0.1, 0.25, 9, 10)),
    ".ho img": (DEPTH, 0, (0, 0), (0.012, 0.03, 99, 999)),
}


def depth(p):
    area = 1 - RAMP_IN / 2 - RAMP_OUT / 2
    if p < RAMP_IN:
        a = p * p / (2 * RAMP_IN)
    elif p < 1 - RAMP_OUT:
        a = p - RAMP_IN / 2
    else:
        a = area - (1 - p) ** 2 / (2 * RAMP_OUT)
    return a / area * DEPTH


def dive():
    out = []
    for n, (cls, (at, turn, (ox, oy), (a, b, c, d))) in enumerate(LAYERS.items()):
        rows, last = [], None
        for i in range(STEPS + 1):
            s = math.exp(depth(i / STEPS) - at)
            lin = lambda v, lo, hi: 1 if hi <= lo else max(0, min(1, math.log(v / lo) / math.log(hi / lo))) if lo > 0 else min(1, v / hi)
            o = min(lin(s, a, b), 1 - lin(s, c, d))
            row = (round(o, 3), f"scale({min(s, d):.5g})" + (f" translate({ox:.4g}%,{oy:.4g}%)" if ox or oy else "") + (f" rotate({turn}deg)" if turn else ""))
            rows.append((i, row))
        keep = [r for k, r in enumerate(rows) if k in (0, STEPS) or not (rows[k - 1][1][0] == r[1][0] == rows[k + 1][1][0] == 0)]
        out.append(f"    @keyframes bd{n} {{ " + " ".join(f"{i / STEPS * 100:.4g}%{{opacity:{o};transform:{t}}}" for i, (o, t) in keep) + " }")
        out.append(f"    #boot {cls} {{ animation: bd{n} {TIME}s linear both; }}")
    return "\n".join(out)


html = (HERE / "boot.html").read_text(encoding="utf-8")
text = "".join(sorted({c for c in re.sub(r"<!--.*?-->", "", html, flags=re.S) if re.match("[가-힣]", c)} | {chr(i) for i in range(32, 127)}))
html = html.replace("/*FONT*/", fonts(text)).replace("/*ZOOM*/", dive())
html = re.sub(r"\{\{([\w.]+)\}\}", lambda m: "data:image/webp;base64," + b64((HERE / m[1]).read_bytes()), html)
(ROOT / "src" / "p1b_boot.html").write_text(html, encoding="utf-8", newline="\n")
print(f"src/p1b_boot.html  {len(html) / 1024:.0f} KB")
