"""역할 파일 7개를 Claude Code가 읽는 .claude/agents/ 로 복사한다. 처음 한 번, 그리고 역할 파일을 고친 뒤에 실행.

    python tools/team/install_agents.py
"""
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
src = Path(__file__).resolve().parent / "agents"
dst = ROOT / ".claude" / "agents"
dst.mkdir(parents=True, exist_ok=True)
for f in sorted(src.glob("*.md")):
    shutil.copyfile(f, dst / f.name)
    print("복사:", f.name)
print(f"완료 → {dst}")
