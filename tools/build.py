"""은하수 항해선 빌드.

    python tools/build.py            # index.html + data/i18n_en.js + index_테스트용.html
    python tools/build.py --no-i18n  # 영어 사전 재생성·누락 검사 건너뛰기

src/ 의 조각 파일을 BUILD_ORDER.txt 순서대로 이어 붙여 index.html 을 만든다.
index.html 은 직접 고치지 않는다. 항상 src/ 를 고친 뒤 이 스크립트를 돌린다.
"""
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "src"
I18N = ROOT / "tools" / "i18n"


def build_main():
    order = [l.strip() for l in (SRC / "BUILD_ORDER.txt").read_text(encoding="utf-8").splitlines() if l.strip()]
    html = "".join((SRC / f).read_text(encoding="utf-8") for f in order)
    (ROOT / "index.html").write_text(html, encoding="utf-8", newline="\n")
    print(f"index.html  {len(html.encode('utf-8')) / 1024:.0f} KB  ({len(order)} parts)")
    return html


def build_test(s):
    """테스트용: 하트 무제한, 어디든 이동, 서브퍼즐 6종 모두, 저장 칸 분리. GitHub에는 올리지 않는다."""
    reps = [
        ('"starlightOdysseySave_v5"', '"starlightOdysseySave_v5_TEST"'),
        ('const heartFree = () => save.level <= FREE_LV || heartInfMs() > 0;', 'const heartFree = () => true; // TEST BUILD'),
        ('const TEST_BUILD = false;', 'const TEST_BUILD = true; // TEST BUILD'),
        ('const canReach = (d) => spineOK(d) && d.zi <= save.ship.engine && d.range <= save.ship.tank;', 'const canReach = (d) => true; // TEST BUILD'),
        ('      return voyShown(d);\n    }\n    function recommendDest', '      return true; // TEST BUILD\n    }\n    function recommendDest'),
    ]
    for a, b in reps:
        n = s.count(a)
        if n != 1:
            sys.exit(f"테스트용 빌드 실패: 바꿀 문장이 {n}번 나옴 (1번이어야 함)\n  {a[:90]}")
        s = s.replace(a, b)
    m = re.search(r'OLD_SAVE_KEY\s*=\s*"([^"]+)"', s)
    s = s.replace(m.group(0), m.group(0)[:-1] + '_TEST"')
    s = s.replace("<title>", "<title>[테스트] ", 1)
    s = s.replace("</body>", '<div style="position:fixed;bottom:2px;left:50%;transform:translateX(-50%);z-index:9999;background:#C0392B;color:#fff;font:700 11px sans-serif;padding:3px 10px;border-radius:10px;pointer-events:none">TEST · 어디든 이동 가능</div>\n</body>', 1)
    (ROOT / "index_테스트용.html").write_text(s, encoding="utf-8", newline="\n")
    print("index_테스트용.html  ok")


def build_i18n():
    if not (I18N / "node_modules").exists():
        print("영어 사전 도구 설치 (처음 한 번): npm install")
        subprocess.run("npm install --silent", cwd=I18N, shell=True, check=True)
    subprocess.run(["node", str(I18N / "gen.js")], check=True)
    r = subprocess.run(["node", str(I18N / "check_missing.js")])
    if r.returncode:
        sys.exit("영어 번역이 빠진 문장이 있음 → tools/i18n/en_ui_9.txt 에 '한국어<TAB>English' 줄로 추가하고 다시 빌드")


if __name__ == "__main__":
    html = build_main()
    if "--no-i18n" not in sys.argv:
        build_i18n()
    build_test(html)
