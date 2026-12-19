# 요구사항 인벤토리 (R1~R15) — study 시각 모듈화·edulab 통합

- 작성: w01 (2026-12-16), VS Run 1 설계 단계
- 입력 정본: `docs/design/study-visual-modules/00-plan.md` §3, §5.4~§8
- 상태: **설계 완료(designed, Run 1 w07 통합)** — 설계 문서 `01`~`07`과 E2E 계획이 모두 채워졌고, Run 2 구현·E2E 검증 전까지 `verified`가 아니다.
- 이 문서는 구현 파일을 수정하지 않는다. Run 1은 설계 전용이다(`00-plan.md` §1, §5.5).
- 명령 경로 규약: `00-plan.md`의 `node scripts/<name>.mjs`는 축약 표기이며 실제 정본 위치는 `skills/study/scripts/<name>.mjs`다(`02-module-architecture.md` §9). 저장소 루트의 `scripts/install-study.mjs`·`scripts/study-scenario.mjs`는 호스트 도구로 유지한다.

## 0. 읽은 실제 저장소 파일 (근거)

| 파일 | 확인 내용 |
|---|---|
| `docs/design/study-visual-modules/00-plan.md` | R1~R15, D1~D12, I1~I16, 산출물 트리, E2E 시나리오, 음성 테스트 정의 |
| `skills/study/SKILL.md` | 현행 라우터·매 턴 규칙·`references/` 읽을 시점 표 (2026-12-16 현재 구현) |
| `skills/study/references/session.md`, `setup.md`, `accuracy.md`, `outputs.md`, `retro.md`, `textbook.md`, `records.md`, `tools.md` | 현행 기능 1~19·21·22의 정본 위치 |
| `skills/study/scripts/study.mjs` | 고정 CLI 계약(`docs/skill/study-contract.md` 7절) |
| `tests/study/study.test.mjs`, `tests/study/install.test.mjs` | 기존 단위·설치 테스트 |
| `scripts/study-scenario.mjs` | 기존 E2E 7개 케이스: `new-topic`, `planning`, `textbook`, `source-gate`, `task-quality`, `novice-start`, `novice-stuck` |
| `scripts/install-study.mjs` | `skills/study` → `~/.claude/skills/study` 복사, `.study-install.json` 마커 |
| `docs/skill/study-contract.md` | 기능 번호 1~19·21·22, 저장 위치, 고정 CLI, 교재 방식, 초심자 UX, E2E 7케이스 |
| `docs/skill/novice-ux-rubric.md`, `docs/skill/prompt-engineering-research.md` | 초심자 UX·프롬프트 엔지니어링 적용 규칙 |

## 1. 상태 값 정의

| status | 의미 |
|---|---|
| `draft` | 요구사항·수용 기준·매핑 초안 작성됨. 설계 문서 세부와 검증은 후속 작업/구현 후 확정 |
| `designed` | w02~w07 설계 산출물에서 해당 설계 섹션이 채워짐 |
| `verified` | Run 2 구현 후 E2E assertion·로그·독립 검증 PASS |

w07 통합 시점: R1~R15의 설계 위치가 `00`~`07` 문서와 추적성 JSON에 모두 채워져 상태는 `designed`다. Run 2 E2E 실행 로그가 없으므로 `verified`는 아직 0건이다(검증 전).

## 2. 요구사항 R1~R15

### R1 — 기존 학습법·기능 21개 보존
- **요구사항**: 기존 study 학습법·기능 21개(1~19, 21, 22)를 온전히 보존한다. ALTER 6역할, 질문 우선 5단계, 인출·간격 복습·재진술·자기설명·생산적 실패·코넬·제텔카스텐·CoVe·Least-to-Most·Step-Back 등을 포함한다.
- **수용 기준**:
  1. 기능 ID 1~19·21·22 전부가 원본 규칙 위치 → 새 정본 위치로 매핑된다.
  2. 기존 규칙 삭제·약화 0건(핵심 규칙 키워드 존재).
  3. 기존 단위 테스트·E2E가 통과한다.
- **설계 위치**: `01-current-parity.md`, `core-method-map.draft.json`, `02-module-architecture.md` §정본 참조, `07-migration-install-risk.md` §1
- **담당 모듈**: `core` (`modules/core/MODULE.md`, `references/core/*`), 라우터 `SKILL.md`
- **검증 방법**:
  - 정적: `node skills/study/scripts/check-skill.mjs --core-parity` exit 0, 21개 feature 매핑 확인 (I1)
  - 회귀: `node --test tests/study/study.test.mjs tests/study/install.test.mjs` (I10), 기존 E2E 7개 (I11)
  - E2E 로그: `.opencode/state/.../logs/*.log`에 각 기존 시나리오 `EXIT_CODE=0`, `FAIL 0`
- **현행 근거**: 기능 번호 목록은 `docs/skill/study-contract.md` 2절; 현행 정본 파일은 `skills/study/references/{setup,session,accuracy,outputs,retro,textbook,records,tools}.md`; `00-plan.md` R1.

### R2 — 텍스트가 아닌 시각 교재 HTML 기본
- **요구사항**: 설명을 텍스트만으로 제공하지 않고 이해 중심 그래픽 HTML로 제공한다. 텍스트 분량 자체가 아니라 시각적 이해 구조를 기본으로 한다.
- **수용 기준**:
  1. 설명 단위가 HTML 시각 교재와 연결된다.
  2. 채팅에는 짧은 진행·질문·피드백만 남는다(`끝·지금·다음`, 파일 안내, 피드백, 질문 하나 중심 — `00-plan.md` §8.3).
  3. 장식용 그래픽 없이 관계·상태·절차를 보여 주는 도해만 사용한다.
- **설계 위치**: `04-visual-core.md`, `05-step-answer-ux.md`, `07-migration-install-risk.md` §1.3
- **담당 모듈**: `visual` (`modules/visual/MODULE.md`, `references/visual/*`, `assets/lesson-template.html`, `scripts/render-lesson.mjs`)
- **검증 방법**: `check-visual.mjs --schema` (I5), 신규 E2E `visual-lesson` (I12), `check-lesson.mjs` (I7)
- **현행 근거**: `00-plan.md` R2, §8.3; `skills/study/SKILL.md` 매 턴 지킬 것(설명·예시 규칙).

### R3 — 시각 문제지, 정답 사전 비노출
- **요구사항**: 문제·예문·힌트·원문·상태를 텍스트가 아닌 시각 문제지로 제공하고 정답을 사전 노출하지 않는다.
- **수용 기준**:
  1. 문제 HTML에 정답·해설·정답 판정 문자열이 없다.
  2. 제출 후에만 피드백이 별도 화면/파일에서 생성된다.
  3. 힌트·원문·상태가 문제 UI에 함께 제공된다.
- **설계 위치**: `04-visual-core.md`, `05-step-answer-ux.md` §문제/답안 UI, `07-migration-install-risk.md` §1.3
- **담당 모듈**: `visual` (`assets/lesson-template.html`, `scripts/study-ui.mjs`, `scripts/check-lesson.mjs`)
- **검증 방법**: `test-answer-flow.mjs` (I8) 정답 문자열 미노출 assertion, E2E `visual-answer`·`visual-lesson` (I12), 음성 fixture "문제 HTML에 정답 문자열" → E2E FAIL (I16)
- **현행 근거**: `00-plan.md` R3, §7.4, §8.3; 현행 교재 방식의 "정답 문장은 답을 받기 전에 숨긴다"(`docs/skill/study-contract.md` 8-2).

### R4 — 버튼/텍스트 답안 UI 제출·로컬 회수
- **요구사항**: 사용자가 버튼 선택 또는 텍스트로 답안을 UI에 제출하고 로컬에서 회수한다.
- **수용 기준**:
  1. 로컬 HTML 폼 제출이 답안 JSON으로 저장된다(`~/.study/<topic>/answers/`).
  2. 답안 필드: 주제, 단원, 문제 ID, 유형(choice/text), 값, 이유, 힌트 열람 여부, 제출 시각, 토큰 (`00-plan.md` §8.4).
  3. 에이전트가 저장된 JSON을 읽을 수 있고 제출 토큰이 검증된다.
- **설계 위치**: `05-step-answer-ux.md` §답안 로컬 서버, `07-migration-install-risk.md` §1.3
- **담당 모듈**: `visual` (`scripts/study-ui.mjs`, `scripts/test-answer-flow.mjs`)
- **검증 방법**: `test-answer-flow.mjs` exit 0, `answers/*.json` 생성 확인 (I8); E2E `visual-answer` (I12); 음성 fixture "답안 제출이 JSON을 만들지 않음" → FAIL (I16)
- **현행 근거**: `00-plan.md` R4, §8.4; 제출 후 피드백은 별도 `feedback` HTML 또는 새 화면.

### R5 — `lesson.spec → template → renderer` 구조
- **요구사항**: 자유 HTML이 아닌 학습과학 기반 `lesson.spec → template → renderer` 구조를 사용한다.
- **수용 기준**:
  1. 스키마 검증된 데이터만 렌더러를 거쳐 HTML이 된다.
  2. 자유 HTML은 보조 예외로만 남는다.
  3. `lesson.spec.json` 필드가 문서화된다.
- **설계 위치**: `04-visual-core.md` §lesson.spec 스키마, `references/visual/lesson-schema.md`, `06-verification-e2e.md`
- **담당 모듈**: `visual` (`scripts/render-lesson.mjs`, `scripts/check-visual.mjs`, `assets/lesson-template.html`)
- **검증 방법**: `node skills/study/scripts/check-visual.mjs --schema` exit 0 (I5); 음성 fixture "잘못된 형식 위젯" → `--router` FAIL (I16)
- **현행 근거**: `00-plan.md` R5, §8.3; `skills/study/references/records.md`가 현행 저장 형식 정본.

### R6 — API 키 없는 edulab 기능 원본·라이선스 보존 통합
- **요구사항**: API 키 없는 edulab 기능을 원본·라이선스 보존 상태로 통합한다.
- **수용 기준**:
  1. `vendor/edulab/{LICENSE,NOTICE,UPSTREAM.md}` 존재(Apache-2.0 고지, 원본 URL·commit SHA·포함/제외 목록·수정 여부).
  2. 키 없는 5개 모듈 포함: `edu-math-book`, `edu-solid-geometry`, `edu-analytic-geometry`, `edu-chem-reaction`, `edu-math-video/lesson` board preview(`--preview`).
  3. 키/TTS/ASR/MP4 참조 0건. vendor 파일 해시 manifest 존재. adapter는 원본 미패치.
- **설계 위치**: `03-edulab-integration.md`, `07-migration-install-risk.md` §4(라이선스·의존성 위험)
- **담당 모듈**: `edulab` (`modules/edulab/MODULE.md`, `manifest.json`, `adapters/`) + `vendor/edulab/`
- **검증 방법**: `node skills/study/scripts/check-skill.mjs --edulab` exit 0 (I3); `node skills/study/scripts/check-edulab-smoke.mjs` exit 0 (I4); E2E `edulab-math-book`, `edulab-geometry`, `edulab-chem` (I13); 음성 fixture "edulab 모듈에 TTS/ASR/MP4 참조" → FAIL (I16)
- **현행 근거**: `00-plan.md` R6, §8.2; 현재 저장소에는 edulab vendor 디렉터리가 아직 없다(설계 Run 1 시점).

### R7 — transformer-explainer식 조작 가능한 상태 실험
- **요구사항**: transformer-explainer식 조작 가능한 상태 실험 시각화를 제공한다.
- **수용 기준**:
  1. 사용자가 상태·파라미터를 바꾸면 결과(소환 가능/불가능·합체/분해 등)가 즉시 시각적으로 바뀐다.
  2. 상태 전이 모델과 7개 이상 위젯이 문서화된다.
- **설계 위치**: `04-visual-core.md` §state-experiment, `references/visual/widgets.md`, `06-verification-e2e.md`
- **담당 모듈**: `visual` (`assets/widgets/*`, `references/visual/widgets.md`)
- **검증 방법**: `check-visual.mjs --schema`·`--router` (I5·I6); `check-lesson.mjs` Playwright 상태 변화·콘솔 에러 0·외부 요청 0 (I7); E2E `visual-state` (I12)
- **현행 근거**: `00-plan.md` R7, §7.2 `visual-state`, §8.3; 예시 구현 파일 후보는 `00-plan.md` §7.1 예시 항목(`skills/study/assets/widgets/state-board.js`).

### R8 — tangible식 단계·장면 동기화와 `step / pause / explore`
- **요구사항**: tangible식 설명 단계와 장면 동기화, `step / pause / explore`를 제공한다.
- **수용 기준**:
  1. 각 단계가 장면 상태를 바꾼다.
  2. 멈춰(`pause`) 직접 조작·탐색(`explore`)할 수 있다.
  3. 설명 단계와 장면 상태가 동기화된다.
- **설계 위치**: `05-step-answer-ux.md` §step/pause/explore, `04-visual-core.md` §상태 모델, `06-verification-e2e.md`
- **담당 모듈**: `visual` (`assets/lesson-template.html`, `scripts/check-lesson.mjs`)
- **검증 방법**: `node skills/study/scripts/check-lesson.mjs` exit 0 (I7); E2E `visual-step` (I12); 음성 fixture "설명 단계에서 시각 상태가 변하지 않음" → FAIL (I16)
- **현행 근거**: `00-plan.md` R8, §7.2 `visual-step`, §7.4, §8.3.

### R9 — 주제 구조별 형식 선택 (8개 형식)
- **요구사항**: visual-explanation-engine식 주제 구조별 형식 선택을 제공한다.
- **수용 기준**:
  1. 8개 형식이 구조별로 라우팅된다: `process`, `timeline`, `comparison`, `hierarchy`, `state_transition`, `cycle`, `worked_example`, `zone_board`.
  2. 미지원 구조를 조용히 대체하지 않고 오류로 처리한다.
- **설계 위치**: `04-visual-core.md` §형식 선택, `references/visual/pedagogy.md`, `06-verification-e2e.md`
- **담당 모듈**: `visual` (`scripts/render-lesson.mjs`, `scripts/check-visual.mjs`)
- **검증 방법**: `node skills/study/scripts/check-visual.mjs --router` exit 0, 8개 구조 라우팅+미지원 오류 테스트 (I6); 8개 형식 샘플 HTML 존재 (I5); E2E `visual-lesson` (I12)
- **현행 근거**: `00-plan.md` R9, §8.3 형식 목록; 음성 fixture(잘못된 형식 위젯) §7.4.

### R10 — 라우터 + lazy module + 정본 참조 구조
- **요구사항**: 거대한 단일 `SKILL.md`가 아닌 라우터 + lazy module + 정본 참조 구조로 관리한다.
- **수용 기준**:
  1. `SKILL.md`는 200줄 이하 라우터다.
  2. `modules/index.md`와 `modules/manifest.json`이 모듈을 안내한다(선택표, 스키마).
  3. 같은 규칙을 여러 모듈에 복사하지 않고 공통 규칙은 `references/core/` 정본에만 둔다. 토픽 상태는 `~/.study/<topic>/`에만 저장한다.
- **설계 위치**: `02-module-architecture.md`, `06-verification-e2e.md`
- **담당 모듈**: 라우터 `SKILL.md`, `modules/index.md`, `modules/manifest.json`, `modules/{core,visual,edulab,subjects}/MODULE.md`
- **검증 방법**: `node skills/study/scripts/check-skill.mjs --router`, `--modules` exit 0, `SKILL.md` 200줄 이하, `modules/index.md`·manifest 존재 (I2)
- **현행 근거**: `00-plan.md` R10, §8.1; 현행 `skills/study/SKILL.md` 246줄(읽기 도구 기준)에서 라우터로 축소 예정.

### R11 — 외부 API 키·외부 네트워크 의존 없이 안전 관리
- **요구사항**: 외부 API 키·외부 네트워크 의존 없이 안전하게 관리한다.
- **수용 기준**:
  1. 정적 키 스캔 0건, 키/TTS/ASR/MP4 참조 0건.
  2. 런타임 외부 요청 0건, 생성 HTML은 외부 CDN 없이 자체 완결형.
  3. 로컬 서버는 `127.0.0.1` 바인딩과 추측 불가능한 제출 토큰/nonce를 사용하고, 경로 traversal 방지, CSP·샌드박스, idle timeout 정리를 갖춘다 (`00-plan.md` D9, §8.4).
- **설계 위치**: `03-edulab-integration.md`, `05-step-answer-ux.md` §보안, `02-module-architecture.md` §금지 규칙, `07-migration-install-risk.md` §4
- **담당 모듈**: 전체 + `visual`(`scripts/study-ui.mjs`), `edulab`(`vendor/edulab/` 무결성)
- **검증 방법**: `node skills/study/scripts/check-skill.mjs --no-keys` exit 0 (I9); Playwright 외부 요청 0 (I7·I9); 음성 fixture "외부 CDN 호출", "API 키 문자열 포함" → FAIL (I16)
- **현행 근거**: `00-plan.md` R11, D9, §8.4; 현행 `skills/study/scripts/study.mjs`는 의존성 없는 Node 스크립트(`docs/skill/study-contract.md` 5절).

### R12 — 설치 대상 동기화와 회귀 없음
- **요구사항**: 설치 대상 디렉터리 동기화와 기존 동작 회귀 없음.
- **수용 기준**:
  1. 설치 해시 `MISMATCH=0`.
  2. 설치본 검사 통과(`check-skill --no-keys` exit 0).
  3. 기존 단위·E2E 통과, `study.mjs` CLI 계약·기존 주제 파일 호환 유지.
- **설계 위치**: `07-migration-install-risk.md`, `03-edulab-integration.md`, `06-verification-e2e.md`
- **담당 모듈**: `scripts/install-study.mjs`, 설치 대상 `<workspace>/.claude/skills/study`, `scripts/*` 검사기
- **검증 방법**: `install-study.mjs` 성공 + SHA-256 `MISMATCH=0` (I10·iw08); 기존 테스트 `node --test tests/study/*.test.mjs` (I10); 기존 E2E 7개 exit 0 (I11)
- **현행 근거**: `00-plan.md` R12, §6.3; 현행 설치기 `scripts/install-study.mjs`(`.study-install.json` 마커, `~/.claude/skills/study` 대상).

### R13 — 구현 전 설계 완성·설계 자체 검수
- **요구사항**: 구현 전에 설계를 완성하고 설계 자체를 검수한다.
- **수용 기준**:
  1. 설계 산출물(문서 7개 + `requirements-traceability.json`)과 `D1~D12` 검수 결과 ALL PASS.
  2. ALL PASS 전에는 `skills/study` 등 구현 파일 변경 0건.
- **설계 위치**: `00-plan.md` §5, `README.md`, 본 문서, `requirements-traceability.json`, `07-migration-install-risk.md`
- **담당 모듈**: 설계 산출물(`docs/design/study-visual-modules/`), VS gate 기록(`.opencode/state/`)
- **검증 방법**: `git diff --name-only`에 구현 파일 변경 없음(D12), D1~D11 verifier 판정 로그, 필수 설계 파일 존재·JSON 파싱(D1~D11)
- **현행 근거**: `00-plan.md` R13, §4.1~§4.2, §5.4~§5.5; Run 1 현재 `docs/design/study-visual-modules/`에는 `00-plan.md`와 w01 산출물만 존재.

### R14 — E2E 요구사항 커버리지 감사
- **요구사항**: E2E가 모든 요구사항을 실제로 검증하고 요구사항 커버리지를 감사한다.
- **수용 기준**:
  1. R1~R15 전부에 E2E assertion·로그·PASS가 있다.
  2. `node skills/study/scripts/check-requirement-coverage.mjs` exit 0, `UNCOVERED=0`.
  3. 커버리지 누락·로그 부재·`EXIT_CODE!=0`·`FAIL>0`·skip을 FAIL로 처리한다.
- **설계 위치**: `06-verification-e2e.md`, `requirements-traceability.json`, `07-migration-install-risk.md` §4
- **담당 모듈**: 검증 스크립트(`scripts/check-requirement-coverage.mjs`, `scripts/run-study-e2e.mjs`), E2E 로그 `.opencode/state/.../logs/`
- **검증 방법**: `check-requirement-coverage.mjs` exit 0, `UNCOVERED=0` (I14); 음성 fixture "R-ID 커버리지 누락" → FAIL (I16)
- **현행 근거**: `00-plan.md` R14, §7.1, §7.3; 기존 E2E 7개는 `scripts/study-scenario.mjs` 24행 `CASES`에서 확인.

### R15 — E2E 결과 독립 검증·음성 테스트
- **요구사항**: E2E 결과가 요구사항을 충족하는지 독립 검증하고, 거짓 PASS를 막는 음성 테스트를 수행한다.
- **수용 기준**:
  1. 독립 verifier가 각 R-ID의 로그 원문·assertion·실행 명령을 대조해 `E2E_RESULT_AUDIT=PASS`, 누락·skip·거짓 PASS 0.
  2. 고장 fixture를 E2E가 실제 FAIL로 탐지한다(정답 누설, 상태 미변화, 잘못된 형식, 외부 요청, API 키 포함, 답안 JSON 미생성, edulab TTS/ASR/MP4 참조, 커버리지 누락 8종 — `00-plan.md` §7.4).
  3. `node skills/study/scripts/test-negative-cases.mjs` exit 0, 탐지 못한 케이스 0.
- **설계 위치**: `06-verification-e2e.md` §음성 테스트·§독립 감사, `07-migration-install-risk.md` §4
- **담당 모듈**: `scripts/test-negative-cases.mjs`, `scripts/run-study-e2e.mjs`, 독립 verifier(vI15)
- **검증 방법**: `test-negative-cases.mjs` exit 0 (I16); vI15 로그 원문 대조표 `E2E_RESULT_AUDIT=PASS` (I15)
- **현행 근거**: `00-plan.md` R15, §6.4 I15·I16, §7.3~§7.4.

## 3. 설계 검증 조건 D1~D12 → 요구사항 연결

| D-ID | 연결 요구사항 | 판정 기준 요약 (`00-plan.md` §5.4) |
|---|---|---|
| D1 | R13 | 설계 산출물 7문서 + JSON 존재, 상호 링크·JSON 파싱 |
| D2 | R1~R15 | R-ID 누락 0, 설계 위치·수용 기준 매핑 |
| D3 | R1 | 기능 21개 원본→새 정본 매핑, 불변 규칙 |
| D4 | R10 | 라우터·index·manifest·lazy loading·정본 원칙 |
| D5 | R6, R11 | 포함 5모듈·제외 TTS/ASR/MP4·Apache-2.0·어댑터·의존성 점검 |
| D6 | R2~R5, R7~R9, R11 | `lesson.spec`·8형식·7+위젯·상태 모델·답안 JSON·정답 누출 금지·접근성·로컬 서버 보안 |
| D7 | R2, R7, R8, R9 | transformer-explainer·tangible·visual-explanation-engine·학습과학 근거 연결, 장식 금지 |
| D8 | R1, R4, R12 | `~/.study/<topic>/` 구조·CLI 유지·`visual/`·`answers/` 규격·롤백 |
| D9 | R3, R4, R6, R11 | `127.0.0.1`·토큰/nonce·traversal 방지·CSP·CDN 금지·키 금지·의존성 사전 점검·vendor 무결성 |
| D10 | R14, R15 | R-ID→테스트 매핑·기존 7+신규 E2E·로그 경로·PASS 기준·음성 테스트·독립 감사 |
| D11 | R12, R13, R15 | 구현 순서·변경 파일·설치·롤백·위험·중단 조건 |
| D12 | R13 | 설계 외 구현 파일 diff 0, D1~D11 ALL PASS 게이트 |

## 4. 구현 검증 조건 I1~I16 → 요구사항 연결 (요약)

| I-ID | 요구사항 | 명령/증거 (`00-plan.md` §6.4) |
|---|---|---|
| I1 | R1 | `check-skill.mjs --core-parity` |
| I2 | R10 | `--router`, `--modules`, `SKILL.md` ≤200줄 |
| I3 | R6, R11 | `--edulab`, LICENSE/NOTICE/UPSTREAM, 키/TTS/ASR/MP4 0건 |
| I4 | R6 | `check-edulab-smoke.mjs` |
| I5 | R2, R5, R7, R9 | `check-visual.mjs --schema`, 샘플 8개 |
| I6 | R7, R9 | `check-visual.mjs --router` |
| I7 | R2, R7, R8, R11 | `check-lesson.mjs` + Playwright |
| I8 | R3, R4 | `test-answer-flow.mjs`, `answers/*.json` |
| I9 | R11 | `check-skill.mjs --no-keys`, 외부 요청 0 |
| I10 | R1, R11, R12 | `node --test tests/study/*.test.mjs`, `study.mjs` diff 없음 |
| I11 | R1, R12 | `run-study-e2e.mjs` 기존 7 시나리오 |
| I12 | R2~R5, R7~R9 | 신규 `visual-*` E2E |
| I13 | R6 | 신규 `edulab-*` E2E |
| I14 | R14 | `check-requirement-coverage.mjs`, `UNCOVERED=0` |
| I15 | R15 | 독립 verifier `E2E_RESULT_AUDIT=PASS` |
| I16 | R3, R4, R5, R6, R8, R9, R11, R14, R15 | `test-negative-cases.mjs` |

## 5. 추적성 JSON과의 관계

- 기계 판독용 초안은 같은 폴더 `requirements-traceability.json`이다.
- w06이 `06-verification-e2e.md`와 함께 이 JSON을 `schema_version: 2`(R-ID→설계→구현 후보→테스트→로그 경로→assertion 매핑)으로 확장했고, w07 통합에서 R12/R13/R15의 `design_refs`(07·README), R5/R9의 구현 검증 ID(I12·I16), R6의 E2E assertion 정합을 보완했다. 현재 `design_refs`는 실제 문서 경로, `implementation_refs`는 Run 2 구현 후보 경로다.
- Run 1 설계 검수 D1·D2는 이 파일들의 존재·JSON 파싱·R1~R15 누락 0을 확인한다.
- w07 통합에서 `requirements-traceability.json`의 R-ID별 `design_refs`·`implementation_verifiers`·`assertions`를 이 문서 및 `06-verification-e2e.md`와 정합화했다.

## 6. 구현 작업 iw01~iw08 ↔ R/D/I 연결

구현 순서·파일 범위·중단 조건의 정본은 `07-migration-install-risk.md` §3이다. 요약 연결은 다음과 같다.

| iw | 작업 요약 | 연결 R-ID | 설계 D-ID | 구현 I-ID |
|---|---|---|---|---|
| iw01 | 모듈 골격·라우터 `SKILL.md`·`modules/index.md`·`manifest.json` + `check-skill` `--router`/`--modules` 초기 계약 | R10 | D4 | I2 |
| iw02 | 기존 프롬프트·학습법을 `references/core/**`와 `modules/core`·`subjects/yugioh`로 분할 이관 + `--core-parity` | R1 | D3, D8 | I1, I10, I11 |
| iw03 | 키 없는 edulab 원본 이식·adapter·라이선스·해시 manifest + `--edulab`·smoke | R6, R11 | D5, D9 | I3, I4, I13 |
| iw04 | 시각 스키마·위젯·형식 선택·상태 모델·렌더러·`check-visual` | R2, R5, R7, R9 | D6, D7 | I5, I6 |
| iw05 | 문제/답안 UI·로컬 서버·`step/pause/explore`·`check-lesson`·`test-answer-flow` | R3, R4, R8, R11 | D6, D8, D9 | I7, I8 |
| iw06 | study 흐름 통합·`modules/visual`·`modules/edulab` 문서·examples·신규 E2E 시나리오 | R2~R9, R11 | D6, D7, D10 | I12, I13 |
| iw07 | 검증 스크립트 최종본·테스트·RTM·`check-requirement-coverage`·`test-negative-cases` | R1, R6, R11, R14, R15 | D9, D10 | I1, I3, I9, I14, I15, I16 |
| iw08 | 대상 디렉터리 설치·SHA-256 검증·최종 검증 보고 | R12, R13 | D11, D12 | I10, I11 (설치·회귀 검증) |
