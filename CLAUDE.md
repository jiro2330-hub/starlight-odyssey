# 은하수 항해선 (Starlight Odyssey) — 고도화 팀 규칙

실제 우주(궤도·탐사선·별자리·역사)를 배경으로 한 매치-3 퍼즐 게임이다. 한 개의 `index.html`과 `data/`, `vendor/`로 돌아가는 정적 웹 게임이며 GitHub Pages(jiro2330-hub/starlight-odyssey, main / root)로 배포한다. 주 사용 기기는 **아이폰(홈 화면 앱)** 이다.

## 사용자와 일하는 방식
- 대화는 한국어로 한다. 쉬운 말로 짧게 설명한다.
- 할 수 없는 것, 확인하지 못한 것은 솔직하게 말한다. 실제 아이폰에서 확인하지 못했으면 그렇다고 쓴다.
- "우선 이야기하자", "대화를 하고 진행하자"라고 하면 코드를 고치지 말고 의견·선택지·추천만 말한다.
- 디자인 변경은 시안을 먼저 보여 주고 고르게 한다(스크린샷 2~3안).
- 커밋·푸시는 사용자가 GitHub Desktop으로 한다. Claude는 커밋·푸시하지 않는다. 작업 끝에 올릴 파일 목록을 알려 준다.

## 팀 (8명)
| 역할 | 에이전트 이름 | 하는 일 |
|---|---|---|
| 총괄 | (대화 중인 Claude) | 범위·순서 결정, 결과 합치기, 빌드, 검사 실행, 보고 |
| 퍼즐 설계 | `puzzle-designer` | 메인 퍼즐 규칙·레벨·난이도, 서브퍼즐 8종 |
| 우주 고증 | `space-fact-checker` | 날짜·궤도·로켓·천체·별자리·역사 사실 확인, 출처·저작권 |
| 디자인 | `visual-designer` | 색·글꼴·아이콘·버튼·카드, 디자인 규칙, 시안 |
| 화면·연출 | `screen-director` | 아이폰 배치·여백, 3D 지도·발사 영상 연출, 속도 |
| 경제·밸런스 | `economy-balancer` | 칩·반물질·하트·패스·상점·보상 숫자 |
| 검사 | `qa-tester` | run_all, 새 검사 추가, 자동 풀이, 번역 누락 0 |
| 레드팀 | `red-team` | 독립 검토. 지적만 하고 파일은 고치지 않는다 |

- 역할 파일 원본은 `tools/team/agents/*.md`이다. Claude Code는 `.claude/agents/`에서 읽으므로, `.claude/agents/`가 없거나 원본을 고쳤으면 먼저 `python tools/team/install_agents.py`(또는 `팀_설치.bat` 더블클릭)로 복사한다. 역할을 고칠 때는 원본을 고치고 다시 복사한다.
- 늘 따로 일하는 직원이 아니다. 작업마다 필요한 역할을 부른다.
- **레드팀은 항상 별도 에이전트로** 돌린다(만든 쪽이 자기 결과를 채점하지 않게). 다른 역할은 일이 클 때만 따로 돌린다.

## "이어서" 한 번의 흐름
- **새 기능·고도화**: 총괄 범위 → 퍼즐 설계/디자인 → 화면·연출 → (숫자가 바뀌면) 경제·밸런스 → (사실이 들어가면) 우주 고증 → 빌드 → 검사 → 레드팀 → 반영 → 재검사 → 보고
- **디자인 수정**: 디자인(시안) → 사용자 선택 → 화면·연출 → 빌드 → 검사 → 레드팀 → 보고
- **내용 추가(천체·탐사선·로켓·역사)**: 우주 고증 → 반영 → 빌드 → 검사 → 레드팀 → 보고
- **버그**: 원인부터 찾고(추측으로 고치지 않음) → 고침 → 그 버그를 잡는 검사 추가 → 검사 → 보고

## 파일 구조
- `src/` — **진짜 소스.** 19개 조각을 `src/BUILD_ORDER.txt` 순서로 이어 붙여 `index.html`이 된다.
  - `p1_head.html`(CSS·head) `p2_body.html`(화면 HTML) `p3_data.js`(아이콘·상수·GAME_VERSION) `p65_space3d.js`(three.js 3D) `p66_ships.js`(우주선 모델) `p66b_rockets.js`(로켓 30종) `p4_level_audio.js`(레벨 설정·소리) `p5_render.js`(2D 그리기) `p6_engine.js`(퍼즐 엔진) `p6b_fx.js`(특수 블록 연출·조각·우주 현상 카드·연출 실험실) `p68_meta.js` `p69_sky.js`(밤하늘) `p67_voyage.js`(이야기 1~3막) `p67d_film.js`(발사 영상) `p67e_catalog.js`(도감 3D) `p67b_econ.js`(하트·재화) `p67c_sub.js`(서브퍼즐 8종) `p67f_lobby6.js`(v6 메인·랭킹·역사·패스) `p7_ui.js`(화면 전환·초기화)
- `index.html` — 빌드 결과. **직접 고치지 않는다.**
- `index_테스트용.html` — 빌드 결과(하트 무제한·어디든 이동·서브퍼즐 8종 전부, 저장 칸 분리). git에 올리지 않는다.
- `data/` — 천체·카드·궤도·텍스처·영어 사전(`i18n_en.js`는 빌드가 만든다).
- `tools/build.py` — 빌드. `tools/i18n/` — 영어 사전 원본과 생성기. `tools/tests/` — 자동 검사. `tools/team/` — 역할 파일 원본과 설치 스크립트.
- `README.md` — 게임 설명서. 기능이 바뀌면 함께 고친다.
- `THIRD_PARTY_LICENSES.txt` — 외부 자료 라이선스. 새 자료를 넣으면 반드시 추가한다.

## 빌드·검사
```
python tools/build.py              # index.html + data/i18n_en.js + index_테스트용.html (처음엔 npm install 자동)
python tools/tests/run_all.py quick  # 빠른 검사 약 3분
python tools/tests/run_all.py        # 전체 검사
```
- 처음 한 번: `pip install playwright` → `python -m playwright install chromium`. 영어 도구는 Node.js가 필요하다.
- 스크린샷은 `tools/tests/_shots/`(git 제외). 화면을 바꿨으면 스크린샷을 직접 열어 본다.

## 절대 규칙
1. **src만 고치고 빌드한다.** index.html을 손으로 고치면 다음 빌드에 사라진다.
2. **전부 한 IIFE 안이다.** `p7_ui.js`의 const(`$`, `craft` 등)는 다른 파일이 읽히는 시점에 아직 없다(TDZ). 다른 파일은 함수만 정의하고, 초기화 함수는 `p7_ui.js`에서 부른다(`subInput(); catalogInit(); lobby6Init();`처럼).
3. **화면에 보이는 한국어는 모두 `L("…")` 또는 `` L`…${x}` ``로 감싼다.** 영어는 `tools/i18n/en_ui_9.txt`에 `한국어<TAB>English` 한 줄로 넣는다(`${x}`는 `{0}`,`{1}`). 정적 HTML 글자도 같은 사전으로 번역된다. 빌드가 누락을 0개로 확인한다.
4. **글자 크기:** 사용자는 pt로 말한다 → 루트 16 기준 rem으로 쓴다(12pt = 0.75rem). 레이아웃 크기(px)는 rem으로 바꾸지 않는다.
5. **아이폰 홈 화면 앱 기준:** 상태바(`env(safe-area-inset-top)`)·홈 막대 여백을 지킨다. iOS가 창을 상태바만큼 짧게 주는 오류는 `html.alone`(100vh)·`html.short`(하단 여백 `--sab` 축소)로 맞춘다. 화면을 screen.height까지 늘리면 하단 버튼이 잘리므로 절대 늘리지 않는다. 하단 여백은 `env(safe-area-inset-bottom)` 대신 `var(--sab)`를 쓴다. 흐린(반투명·회색) 글씨를 만들지 않는다.
6. **저작권:** 상업적 사용 조건이 분명한 자료만 쓰고(퍼블릭 도메인, CC0, CC BY, CC BY-SA, MIT 등), NC·ND·출처 불명은 쓰지 않는다. 출처를 `THIRD_PARTY_LICENSES.txt`와 게임 도움말에 남긴다. 실존 브랜드·캐릭터를 흉내 내지 않는다.
7. **사실:** 발사일·궤도·천체 정보는 출처(NASA, JPL Horizons, IAU, MPC, USGS 등)로 확인한다. 모르면 지어내지 않는다.
8. **진행 잠금:** 이야기 1막(지구 발사 역사) → 2막(우주선 부품) → 3막(우리 우주선 출발). 우리 우주선(개척기 셔틀)과 격납고·도장은 `save.voy.act >= 3` 전에는 보이지 않는다. 그 단계 전 내용은 잠그고 숨긴다.
9. **퍼즐 판은 특수 블록 없이 시작한다**(직접 고른 탐사선·초신성 부스터만 예외). 특수 블록 연출은 `src/p6b_fx.js`에 있고, 칸은 효과가 닿는 시간(`cineDelay`)에 깨진다. 새 특수 블록·조합은 `fx_lab.py`와 연출 실험실(테스트용)에 함께 넣는다. 서브퍼즐은 모든 단계가 자동 풀이로 풀려야 한다.
10. **세이브 호환:** 저장 키 `starlightOdysseySave_v5`를 함부로 바꾸지 않는다. 새 저장 항목은 없을 때 기본값으로 채운다(옛 세이브가 깨지면 안 된다).
11. **버전:** 사용자가 "버전 올려서"라고 하면 `p3_data.js`의 `GAME_VERSION`을 올리고, README에 그 버전 항목을 쓴다.
12. **백업:** 큰 변경 전에 `index.html`을 `index_v버전_이전버전.html`로 복사해 둔다(git 제외 규칙에 이미 들어 있음).
13. 디버그는 주소 뒤 `?debug` → `window.__so`(save, launchLevel, openShop, startSubGame, SG, subState, passAdd 등). 검사는 이걸 쓴다.

## 보고 형식 (작업 끝)
1. 무엇을 바꿨는지 — 사용자가 화면에서 보게 될 말로
2. 확인한 것 / 확인하지 못한 것(예: 실제 아이폰)
3. 검사 결과(run_all 통과 수, 레드팀 지적과 처리)
4. GitHub Desktop으로 올릴 파일: 보통 `index.html`, `README.md`, `data/i18n_en.js`, 바뀐 `src/`·`tools/` 파일
5. claude.ai 프로젝트 문서(은하수항해선_결정사항.md 등)를 고쳐야 하면 "결정사항 문서 갱신 필요: …"라고 남긴다(Claude Code에서는 직접 못 쓸 수 있음)
