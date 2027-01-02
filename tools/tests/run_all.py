"""별나루 자동 검사 한 번에 돌리기.

    python tools/tests/run_all.py          # 전체
    python tools/tests/run_all.py quick    # 빠른 묶음 (화면·오류만, 약 3분)

먼저 python tools/build.py 로 index.html 과 index_테스트용.html 을 만들어 둔다.
처음 한 번: pip install playwright  →  python -m playwright install chromium
스크린샷은 tools/tests/_shots/ 에 저장된다 (git에 올리지 않음).
"""
import json
import re
import subprocess
import sys
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
SHOTS = HERE / "_shots"

# (파일, 인자, 무엇을 보는지, quick 묶음 포함 여부)
TESTS = [
    ("lang_scan.py", ["ko"], "한국어: 메인·지도·도감·정비소·설정·퍼즐 화면 오류", True),
    ("lang_scan.py", ["en"], "영어: 같은 화면에 한국어가 남았는지", True),
    ("t16.py", [], "기본 실행 오류", True),
    ("boot_screen.py", [], "첫 로딩 화면: 준비되면 넘어감 · 눌러서 넘기기 · 고장 나도 갇히지 않음 · 영어·작은 화면·패드", True),
    ("t21_dest.py", ["jupiter"], "목적지 카드·이동", True),
    ("t88.py", [], "v6 메인 화면 구성", True),
    ("t98.py", [], "랭킹·역사·패스·프로필 창", True),
    ("home_shot.py", [], "메인 화면 스크린샷 (ko/en)", True),
    ("map_fullscreen.py", [], "우주 지도 전체 화면", True),
    ("iphone_fullheight.py", [], "아이폰 홈 화면 앱 높이 보정", True),
    ("start_no_specials.py", [], "퍼즐이 특수 블록 없이 시작 + 3막 전 격납고·도장 숨김", True),
    ("fleet_modules.py", ["ko"], "우주선 모듈 10개: 퍼즐에 영향 없음 · 업그레이드 · 기존 저장 환불", True),
    ("sub_carousel.py", [], "서브퍼즐 단계 카드·나가기 버튼", True),
    ("capture_limit.py", [], "반물질 포획: 많이 돌려도 끝나지 않음", True),
    ("fx_lab.py", [], "특수 블록 5종·조합 10종 연출: 오류·멈춤 없음", True),
    ("fx_rules.py", [], "위성 뒤 반투명 보석 없음 · 탐사선이 빈 칸을 지나지 않음 · 누르는 동안만 빨라짐", True),
    ("promises.py", [], "별·보상·임무·안내·닫기 버튼·도구 설명·낙하 겹침", True),
    ("pass_supply.py", [], "항해 패스 항로·보급과 임무 화면 (작은 화면·영어·패드)", True),
    ("launch_clean.py", [], "발사 영상을 이어 봐도 앞 발사체·탐사선이 남지 않음", True),
    ("merge_moves.py", [], "천체 키우기: 함께 쓰는 이동 횟수 · 판 저장과 이어 하기", True),
    ("sub_open.py", [], "서브 퍼즐: 이동으로 열기, 블록 이어서", True),
    ("open_trial.py", [], "시험용 모두 열기: 진짜 저장은 그대로, 화면마다 잠긴 것 없음", True),
    ("legend_smooth.py", [], "전설 카드가 버벅이지 않음: 뒤의 판을 멈춤, 컬렉션 셈이 맞음", True),
    ("card_smooth.py", [], "판을 깬 뒤 카드들: 천천히 돎 · 카드 사이에 판이 비치지 않음 · 검은 막이 남지 않음", True),
    ("color6.py", [], "여섯 번째 천체: 61판 소개, 서서히 늘어남", True),
    ("result_screen.py", [], "판을 깬 뒤 화면과 실패 화면 (작은 화면·영어·패드)", True),
    ("stuck_help.py", [], "막힌 판 도움: 다섯 번 연달아 실패해야 켜지고, 깨면 사라지고 다른 곳에는 적용 안 됨 · 한국어·영어", True),
    ("start_over.py", [], "잠긴 채로 시작 · 처음부터 다시 시작 · 되살리기", True),
    ("photo_mission.py", [], "허블 사진 임무 다섯 가지와 직접 발사 조작", True),
    ("move_voyage.py", [], "기록 옮기기: 코드 복사·넣기, 잘못된 코드 거절, 원래 기록 보관", True),
    ("upright.py", [], "세로 전용: 컴퓨터는 세로 틀, 폰은 돌리라는 안내 · 서브 퍼즐 화면", True),
    ("plain_windows.py", [], "설정·도감 카드·이야기 카드 등 창 6가지 (작은 화면·영어·패드)", True),
    ("scope_photos.py", [], "망원경이 찍은 곳은 안 가 봐도 이름과 모습이 보임 · 가야 받는 보상은 그대로", True),
    ("beings.py", [], "새 장소 예순네 곳과 상상의 생물, 옛 저장 이어 가기", False),
    ("sent_levels.py", [], "탐사선이 보내온 판: 1막·2막에 실제 장소의 규칙", False),
    ("unknown.py", [], "별자리를 뺀 길, 엔딩, 미지의 우주와 외계인, 별자리 관측", False),
    ("lessons.py", [], "새 장치 안내: 처음 나올 때 알려 주고 해 보게 함, 한 번만, 깨는 법 목록", True),
    ("sub_lessons.py", ["merge", "capture", "blocks", "cons"], "서브 퍼즐 안내: 천체 키우기, 반물질, 블록, 별자리", True),
    ("sub_lessons.py", ["lander", "belt", "sling"], "서브 퍼즐 안내: 착륙선, 소행성대, 새총 · 설명하는 동안 멈춤", True),
    ("sub_lessons.py", ["photo"], "허블 사진 임무 안내: 네모, 필터, 셔터 연습, 임무마다 다른 규칙", True),
    ("coach.py", [], "처음 안내: 1~3판과 첫 홈, 건너뛰기, 다시 보기", False),
    ("map_turn.py", [], "지도를 끝까지 돌리기, 수평 단추", False),
    ("launch_flow.py", [], "발사 장면 안내·두 번 터치·긴 비행, 탐사선 지도에서 목록으로 돌아오기", False),
    ("skip_finale.py", [], "목표를 이룬 뒤 두 번 두드려 넘기기", False),
    ("turned.py", [], "폰을 눕혀도 게임 화면은 그대로: 배치, 손가락, 목록", False),
    ("turn_late.py", [], "아이폰처럼 각도를 늦게 알려 줘도 뒤집힌 화면이 보이지 않음", False),
    ("zones.py", [], "태양계·이웃 별·우리은하 완주 장면", False),
    ("places.py", [], "먼 곳의 장소 규칙 8가지 · 정체불명의 신호", True),
    ("combo_strength.py", [], "특수 블록 짝 8가지: 예전보다 많이 지우지 않음 · 어떤 판에서도 끝남", True),
    ("hold_ff.py", [], "빨리 감기: 누르는 동안만, 톡 누르기로는 안 넘어감", True),
    ("t75_story.py", [], "1막 이야기 진행", False),
    ("story_plan.py", [], "이야기 40판·60판: 상징적 발사와 소식 줄, 예전 기록 잇기, 돌파", True),
    ("t78.py", [], "이야기 모드 흐름", False),
    ("t82.py", [], "판 결과·보상", False),
    ("t84.py", [], "불꽃놀이·결과 화면", False),
    ("sub_stages.py", [], "서브퍼즐 12단계: 모두 열린 시험 기간, 한 주 2개 방식, 예전 저장 옮기기", True),
    ("t89.py", [], "서브퍼즐 화면", False),
    ("t32.py", ["ko"], "퍼즐 진행", False),
    ("t43.py", [], "지도·도감 상호작용", False),
    ("t61.py", [], "테스트용 빌드", False),
    ("t81.py", [], "기타 화면", False),
    ("subpuzzle_bots.py", ["capture", "1,4,7,10,12", "2"], "자동 풀이: 반물질 포획", False),
    ("block_shapes.py", [], "블록 맞추기: 긴 4·5칸과 3x3 등 모양, 받침 크기, 끌어 놓기", True),
    ("subpuzzle_bots.py", ["blocks", "1,5,9", "3"], "자동 풀이: 블록 (단순 봇이라 3번 중 1번만 깨도 통과)", False),
    ("subpuzzle_bots.py", ["cons", "1,6,12", "1"], "자동 풀이: 별자리", False),
    ("subpuzzle_bots.py", ["lander", "1,6,12", "1"], "자동 풀이: 착륙선", False),
    ("boss_ice.py", [], "보스 혜성의 얼음과 별 · 작은 화면에서 판이 글과 겹치지 않음", False),
    ("boss_kinds.py", [], "보스 7종: 이웃 보스가 다름 · 예고 칸을 없애면 막힘 · 쓰러지면 던진 것이 사라짐 · 운석·얼음 1~4단계", True),
    ("sky_join.py", [], "밤하늘 별 잇기: 모든 별자리 완성 · 칩과 선물 없음 · 서브 퍼즐 3주 순환", False),
    ("subpuzzle_bots.py", ["belt", "1,5,8,12", "5"], "자동 풀이: 소행성대 돌파 (5번 중 1번만 깨도 통과)", False),
    ("subpuzzle_bots.py", ["sling", "1,6,12", "1"], "자동 풀이: 스윙바이", False),
]


def judge(name, out):
    """출력에서 실패 신호를 찾는다. 문제가 없으면 None, 있으면 이유."""
    if "Traceback" in out:
        return "파이썬 오류"
    for m in re.finditer(r"^(?:ERR|errors)\s+(\[.*\])\s*$", out, re.M):
        if m.group(1) != "[]":
            return "페이지 오류: " + m.group(1)[:200]
    if name == "subpuzzle_bots.py":
        # 같은 단계를 여러 번 돌리면, 한 번이라도 깨면 그 단계는 풀 수 있는 것으로 본다
        best = {}
        for line in out.splitlines():
            if line.startswith("{"):
                r = json.loads(line)
                won = not (r.get("won") is False or r.get("ok") is False)
                best[r.get("n")] = best.get(r.get("n"), False) or won
        lost = [n for n, w in best.items() if not w]
        if lost:
            return "풀리지 않은 단계: " + ", ".join(map(str, lost))
    if name == "start_no_specials.py":
        first = out.strip().splitlines()[0] if out.strip() else ""
        if re.search(r"\['[a-z]", first):
            return "시작 판에 특수 블록이 있음: " + first[:160]
        if "격납고" in first or "도장" in first:
            return "3막 전인데 격납고·도장 탭이 보임"
    if name == "fx_lab.py":
        m = re.search(r"phenomena (\d+) bad (\[.*\])", out)
        if not m or m.group(2) != "[]": return "연출이 끝나지 않거나 화면이 멈춘 항목: " + (m.group(2) if m else "출력 없음")
        if int(m.group(1)) < 20: return f"우주 현상 카드가 {m.group(1)}/20개만 기록됨"
    if name == "fx_rules.py":
        line = next((l for l in out.splitlines() if l.startswith("{")), None)
        if not line: return "출력 없음"
        r = json.loads(line)
        if any(r["faded_after_satellite"]): return "인공위성 뒤 반투명 보석이 남음: " + str(r["faded_after_satellite"])
        if r["probe_cells_off_board"][0]: return f"탐사선 경로가 빈 칸을 지남: {r['probe_cells_off_board'][0]}칸"
        if r["fast_after_tap"] or not r["fast_while_held"] or r["fast_after_release"]: return "빨리 감기가 누르는 동안에만 켜지지 않음"
        if r["fast_after_move"]: return "수가 끝났는데 2배속이 풀리지 않음"
        if not (400 <= r["ms_wait1000_fast"] <= 650 and r["ms_wait1000_normal"] >= 950): return f"게임 시계 속도가 이상함: 2배속 {r['ms_wait1000_fast']}ms, 보통 {r['ms_wait1000_normal']}ms (1000ms 기다림)"
    if name == "capture_limit.py" and "[True" not in out:
        return "회전 횟수를 다 써도 실패 처리가 안 됨"
    return None


def main():
    quick = "quick" in sys.argv[1:]
    SHOTS.mkdir(exist_ok=True)
    rows, bad = [], 0
    for f, args, what, q in TESTS:
        if quick and not q:
            continue
        t0 = time.time()
        try:
            p = subprocess.run([sys.executable, str(HERE / f), *args], cwd=SHOTS, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=2400)
            out = p.stdout + p.stderr
            why = judge(f, out) or (f"종료 코드 {p.returncode}" if p.returncode else None)
        except subprocess.TimeoutExpired:
            out, why = "", "시간 초과(40분)"
        ok = why is None
        bad += not ok
        rows.append((ok, f, " ".join(args), what, time.time() - t0, why, out))
        print(f"{'통과' if ok else '실패'}  {f} {' '.join(args)}  ({time.time() - t0:.0f}초)  {what}" + ("" if ok else f"\n      → {why}"), flush=True)
    (SHOTS / "last_run.txt").write_text("\n\n".join(f"### {f} {a}\n{o}" for _, f, a, _, _, _, o in rows), encoding="utf-8")
    print(f"\n{len(rows) - bad}/{len(rows)} 통과" + ("" if not bad else f" · 실패 {bad}개 (자세한 출력: tools/tests/_shots/last_run.txt)"))
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
