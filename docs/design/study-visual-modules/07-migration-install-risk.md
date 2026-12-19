# 마이그레이션·설치·위험 설계 (`07-migration-install-risk.md`)

- 작성: w07 (2026-12-16), VS Run 1 설계 통합 단계, run `run_inst_4a918c0c739f4ff98a53_42`
- 상태: **designed (설계 전용, not-run)** — Run 1 산출물이며 구현·설치·테스트를 실행했다는 뜻이 아니다. 실제 실행 결과는 Run 2의 로그와 verifier 기록에 남긴다.
- 입력 정본: `docs/design/study-visual-modules/00-plan.md` §1·§2·§5.4(D8·D9·D11)·§6.2(iw01~iw08)·§6.3·§8 / `00-requirements.md` / `01-current-parity.md` / `02-module-architecture.md` §8~§11 / `03-edulab-integration.md` §1.1·§5~§10 / `04-visual-core.md` §8·§9 / `05-step-answer-ux.md` §4~§9 / `06-verification-e2e.md` §1~§8 / `requirements-traceability.json`
- 관련 문서: [00-plan](./00-plan.md) · [00-requirements](./00-requirements.md) · [01-current-parity](./01-current-parity.md) · [02-module-architecture](./02-module-architecture.md) · [03-edulab-integration](./03-edulab-integration.md) · [04-visual-core](./04-visual-core.md) · [05-step-answer-ux](./05-step-answer-ux.md) · [06-verification-e2e](./06-verification-e2e.md) · [README](./README.md)
- 이 문서가 정하는 것: 기존 토픽 데이터 호환·마이그레이션(D8), 설치 대상·설치기·해시 검증, 구현 작업 순서와 `iw01~iw08`의 파일 범위·의존성 연결(D11), 위험 등록부·중단 조건, 미결정(TBD) 목록, 롤백 절차.
- 이 문서는 구현 파일을 수정하지 않는다. Run 1은 설계 전용이다(`00-plan.md` §1, §5.5, R13).

---

## 0. 이번 문서에서 실제로 확인한 근거 (2026-12-16, w07 작업)

| 출처 | 확인한 사실 | 근거 위치 |
|---|---|---|
| `docs/design/study-visual-modules/00-plan.md` | R1~R15, D1~D12, I1~I16, iw01~iw08, 산출물 트리, 설치 대상 `<workspace>/.claude/skills/study`, 롤백·위험 관련 요구 | `00-plan.md:82-98`, `:181-196`, `:207-305`, `:395-456` |
| `00-requirements.md` / `requirements-traceability.json` | R1~R15 수용 기준, D/I 연결, 테스트·E2E·로그 경로, `verification_status: not-run` | 이번 통합에서 읽음; `README.md` §4~§5에 정리 |
| `scripts/install-study.mjs` | 정본 설치기: `MARKER = '.study-install.json'`(`:9`), `defaultSource()`=`../skills/study`(`:11`), `defaultTarget()`=`~/.claude/skills/study`(`:12`), `install({source,target,dryRun})`(`:104-187`), 마커 기록 후 이전 파일 제거·복사(`:167-185`), 심볼릭 링크/겹침/외부 폴더 거부(`:16-21`, `:60-80`, `:109-131`), CLI `--target`·`--dry-run`(`:189-197`) |
| `tests/study/study.test.mjs`, `tests/study/install.test.mjs` | w07 확인 명령 `Select-String '^test\('` 결과 각각 **54건**, **16건** (합계 70건). 이 문서 작성 시 테스트는 실행하지 않음 | w07 명령 출력 |
| `skills/study/` 현재 파일 목록 | `SKILL.md`, `references/{accuracy,outputs,records,retro,session,setup,textbook,tools}.md` 8개, `scripts/study.mjs` — 총 10개. `modules/`, `vendor/`, `assets/`, 신규 스크립트는 Run 2 목표 | `Get-ChildItem skills/study -Recurse -File` |
| `scripts/` 루트 | `install-study.mjs`, `study-scenario.mjs`가 호스트 도구로 존재(그 밖에 `check-v2.ps1`). 신규 검증 스크립트는 `skills/study/scripts/` 아래 목표 | `Get-ChildItem scripts -File` |
| `scripts/study-scenario.mjs` | 기존 E2E 7케이스 `CASES = ['new-topic','planning','textbook','source-gate','task-quality','novice-start','novice-stuck']`(`:24`), `--case` CLI(`:25-29`), `skills/study`를 임시 `.claude/skills/study`로 복사(`:14`) | `scripts/study-scenario.mjs:14-29` |
| `docs/skill/study-contract.md` | 저장 위치 `$STUDY_HOME`/`~/.study/<slug>/`와 파일별 쓰기 주체(`:99-110`), 고정 CLI 명령·로그 타입·`STUDY_NOW` 규칙(`:112-143`), slug 안전 규칙(`:143`) | `docs/skill/study-contract.md:99-143` |
| `skills/study/scripts/study.mjs` | `STUDY_NOW` 처리(`:30-37`), `STUDY_HOME` 기본값 `~/.study`(`:60`), 원자적 쓰기(`:76-84`) | `skills/study/scripts/study.mjs:30-84` |
| `02-module-architecture.md` | 파일 트리·소유권, `install-study.mjs` 정본은 루트, 검증 스크립트 정본은 `skills/study/scripts/`, `study.mjs` 동결, 중단 조건 | `02-module-architecture.md:342-360`, `:458-538`, `:540-585`, `:589-623` |
| `03-edulab-integration.md` | Python 3+sympy 예외, 라이선스·`HASHES.json` 50파일, 오프라인 자산 TBD, 출력 경로 후보 | `03-edulab-integration.md:39-42`, `:151-192`, `:392-400` |
| `04-visual-core.md`, `05-step-answer-ux.md` | `visual/`·`answers/`·`feedback/` 저장 규격, `visual/edulab/` 추가(w07 통합), 로컬 서버 보안, 접근성 | `04-visual-core.md:383-403`, `05-step-answer-ux.md:151-171`, `:240-323`, `:325-339` |

> 위 표의 테스트 개수는 `grep`/`Select-String`으로 센 수치이며, 이 실행에서 테스트를 실행하지 않았으므로 "통과했다"고 주장하지 않는다. Run 2의 로그만 판정 근거로 쓴다.

---

## 1. 데이터 저장·호환성·마이그레이션 (D8)

### 1.1 기존 토픽 데이터는 변환하지 않는다

- 저장 루트는 `$STUDY_HOME`이 있으면 그곳, 없으면 `~/.study/`이며, 주제마다 `<slug>/`다(`docs/skill/study-contract.md:101`). 주제 폴더 경로는 `study.mjs status --topic <slug>`의 `topic.dir`을 쓴다(`02-module-architecture.md` §10.3).
- 기존 파일의 형식·파일명·쓰기 주체를 바꾸지 않는다: `topic.json`, `reviews.json`, `log.jsonl`, `attempts/`는 스크립트만 쓰고, `plan.md`, `curriculum.md`, `shelf.md`, `gaps.md`, `unknown.md`, `review.md`, `habit.md`, `learner_record.md`, `notes/cornell/`, `notes/zettel/`, `sources/`는 기존 규칙 그대로다(`docs/skill/study-contract.md:99-110`, `02-module-architecture.md:578-582`).
- 마이그레이션 스크립트로 기존 파일을 변환하지 않는다. 새 스킬은 기존 주제 폴더를 수정 없이 열고, `visual/`·`answers/`가 없는 기존 주제는 빈 상태로 취급한다(`02-module-architecture.md:582`).

### 1.2 고정 CLI·로그 타입 호환

- `skills/study/scripts/study.mjs`의 명령·옵션·출력 JSON·`T` 로그 타입(`session_end`, `skip`, `hint`, `explain`, `restate`, `retro`, `retro_declined`, `note`)을 변경하거나 새로 추가하지 않는다(`docs/skill/study-contract.md:112-143`, `00-plan.md:69`).
- 바뀌지 않는 계약은 Run 2 I10에서 `git diff`/테스트로 확인한다: `node --test tests/study/study.test.mjs tests/study/install.test.mjs`는 54+16 테스트를 실행하고 `fail 0`이어야 하며 `study.mjs` diff는 0건이어야 한다(`06-verification-e2e.md` §2, R12).

### 1.3 신규 저장 디렉터리·파일 규격 (추가 전용)

새 파일은 `<주제 폴더>/visual/`과 `<주제 폴더>/answers/` 아래에만 추가한다.

```text
<주제 폴더>/
  plan.md, curriculum.md, shelf.md, gaps.md, unknown.md, review.md, habit.md, learner_record.md, sources/, notes/, attempts/  # 기존: 변경 없음
  visual/
    <lessonId>.spec.json          # 공개 스펙(정답 키 없음; 04 §3)
    <lessonId>.key.json           # 정답 키·해설 초안(렌더러·HTTP 제공 금지; 05 §4.3)
    <lessonId>.html               # 자체 완결형 교재/문제 HTML(정답 없음; 04 §8.1)
    feedback/
      <lessonId>-<questionId>-<YYYYMMDD-HHmmss>.html   # 제출 후 별도 피드백(05 §5)
    edulab/
      <moduleId>-<slug>.html      # 키 없는 edulab 어댑터 생성 HTML(03 §7.2, 04 §9 확정)
  answers/
    <YYYYMMDD-HHmmss>-<lessonId>-<questionId>.json     # 로컬 답안 JSON(05 §4.2)
```

- 파일 이름 안전 규칙: `lessonId`·`questionId`는 `^[a-z0-9][a-z0-9_-]{0,48}$`만 허용하고, `moduleId`는 `math-book|solid-geometry|analytic-geometry|chem-reaction|video-preview` 고정 ID만 쓴다(`04-visual-core.md` §3.1, `03-edulab-integration.md` §7.2).
- 시각·답안 파일 쓰기 주체: `visual/<lessonId>.key.json`은 메인 에이전트가 파일 도구로 쓰고, 렌더러·`study-ui.mjs`는 읽지 않는다. `study-ui.mjs`는 `answers/*.json`만 쓴다. `topic.json`·`reviews.json`·`log.jsonl`·`attempts/`는 계속 `study.mjs`만 쓴다(`04-visual-core.md:401`, `05-step-answer-ux.md` §6).
- 답안 JSON 필수 필드: `topic, unit, lessonId, questionId, type, value, reason, hintViewed, submittedAt, token(sha256 지문), submissionId, dontKnow`(`05-step-answer-ux.md` §4.2). `00-plan.md:452`의 필수 필드를 모두 포함한다.
- 기존 시각 자료를 다시 만들 수 있는 것은 `visual/`·`answers/` 산출물뿐이며, 삭제는 사용자 승인 후에만 한다(`SKILL.md` 규칙 8, `04-visual-core.md:402`).
- `STUDY_HOME`·`STUDY_NOW` 환경변수 규칙을 그대로 쓴다(`skills/study/scripts/study.mjs:30-37,60`; `docs/skill/study-contract.md:139`).

### 1.4 롤백 가능성

- 토픽 데이터는 변환하지 않으므로 되돌릴 데이터가 없다. 새 디렉터리는 추가 전용이므로 구버전 스킬은 이를 무시한다(`02-module-architecture.md:582-584`).
- 스킬 자체의 롤백은 §6에 따른다.

---

## 2. 설치 절차와 검증 (D11, R12)

### 2.1 설치 정본

- 정본 설치기는 저장소 루트 `scripts/install-study.mjs`다. `skills/study/scripts/install-study.mjs`는 계획 §6.3의 경로를 맞추기 위한 얇은 파사드이며 설치 로직을 중복 구현하지 않는다(`02-module-architecture.md:542`).
- 기본 원본은 `scripts/install-study.mjs:11` 기준 `../skills/study`(저장소의 `skills/study`), 기본 대상은 `~/.claude/skills/study`다(`scripts/install-study.mjs:11-12`). 이번 작업의 설치 대상은 `<workspace>/.claude/skills/study`다(`00-plan.md:7`, `02-module-architecture.md:613`).
- 설치기는 `.study-install.json` 마커로 이전 설치 파일 목록을 관리하고, 새 목록에 없는 이전 파일을 제거한 뒤 파일을 복사한다(`scripts/install-study.mjs:9, 135, 167-185`). 마커는 복사 전에 기록되어 중간 실패 시 다음 실행이 상태를 알아볼 수 있다(`:166-168`).
- 안전 거부: 원본과 대상이 겹치거나, 대상이 심볼릭 링크이거나, `name: study`가 아닌 폴더를 덮어쓰지 않는다(`scripts/install-study.mjs:16-21, 60-64, 109-131`). 링크가 끼어 있는 경로도 거부한다(`:71-80`).

### 2.2 설치 명령 (Run 2 iw08)

```text
# 1) 미리보기(쓰기 없음)
node scripts/install-study.mjs --target "<workspace>/.claude/skills/study" --dry-run

# 2) 실제 설치/갱신
node scripts/install-study.mjs --target "<workspace>/.claude/skills/study"

# 3) 저장소 기준 소스와 설치본 파일 SHA-256 비교 (MISMATCH=0 기대)
#    iw07/iw08가 설치 비교 스크립트 또는 Node 스니펫으로 산출해 .opencode/state/deploy/last-report.json에 기록

# 4) 설치본 자체 검사
node "<workspace>/.claude/skills/study\scripts\check-skill.mjs" --no-keys
```

- 설치/검증은 설계 Run 1에서 실행하지 않는다. Run 2 iw08만 수행한다.
- `--dry-run`의 `copy`·`remove`·`kept` 목록을 먼저 확인하고, 의도하지 않은 파일 삭제가 있으면 설치를 중단한다(`scripts/install-study.mjs:162-163`).

### 2.3 설치 완료 기준 (I10·R12)

| 확인 | 기준 |
|---|---|
| 설치 명령 | exit 0, 마커 `.study-install.json` 존재 |
| 파일 동기화 | 소스 `skills/study` 파일 목록과 설치본 파일 목록이 일치, SHA-256 비교 `MISMATCH=0` |
| 설치본 정적 검사 | 설치본 `skills/study/scripts/check-skill.mjs --no-keys` exit 0 |
| 회귀 | `node --test tests/study/study.test.mjs tests/study/install.test.mjs` exit 0, `fail 0`; 기존 E2E 7개 `EXIT_CODE=0`, `FAIL 0` |
| 최종 보고 | `.opencode/state/deploy/last-report.json`에 설치 결과·해시 비교 결과·검사 로그 경로 기록(`06-verification-e2e.md` §1.2) |

---

## 3. 구현 작업 순서·변경 파일 범위·iw01~iw08 연결 (D11)

### 3.1 선행 게이트

- Run 1의 `D1~D12`가 **전부** verifier PASS로 기록되기 전에는 어떤 구현 작업도 시작하지 않는다(`00-plan.md` §4.1, §5.5, R13). D12는 설계 외 구현 파일 변경 0건을 확인한다.
- Run 2 작업 순서는 `iw01 → iw02/iw03/iw04 → iw05 → iw06 → iw07 → iw08`이며, 각 작업의 선행 조건은 아래 표와 `00-plan.md` §6.2를 따른다.

### 3.2 체커·러너의 증분 소유 규칙 (의존 순환 해소)

계획의 완료 조건은 앞선 iw가 뒤 iw 산출물인 검사기를 요구하는 형태가 있어, w07은 다음 증분 소유로 고정한다.

| 파일 | 최초 작성(선행 완료 조건 충족) | 최종 확장·정본 소유 | 최종 계약 |
|---|---|---|---|
| `skills/study/scripts/check-skill.mjs` | iw01: `--router`, `--modules` (`02-module-architecture.md` §12) | iw02: `--core-parity` 추가 → iw03: `--edulab` 추가 → iw07: `--no-keys`·정합·회귀 완성 | 02 §12 + 03 §9.1 + 06 §2 |
| `skills/study/scripts/check-edulab-smoke.mjs` | iw03: smoke 5샘플 골격 | iw07: 최종 정본·로그 형식 완성 | 03 §9.2 |
| `skills/study/scripts/run-study-e2e.mjs` | iw06: 기존 7 + 신규 7 실행 골격 | iw07: preflight·로그 래퍼·최종 정본 | 06 §1~§3 |
| `skills/study/scripts/check-requirement-coverage.mjs` | iw07 | iw07 | 06 §5 |
| `skills/study/scripts/test-negative-cases.mjs` | iw07 | iw07 | 06 §7, 03 §9.4 |

- `skills/study/scripts/study.mjs`는 어느 iw도 수정하지 않는다(동결, `02-module-architecture.md:516`, `06-verification-e2e.md` §2).
- `skills/study/modules/visual/MODULE.md`는 계획 표의 중복 표기를 w07이 **iw06 소유**로 확정한다(`02-module-architecture.md:607`).

### 3.3 iw01~iw08 파일 범위·완료 조건·연결

| iw | 주요 산출물(쓰기) | 선행 | 완료 시 확인(done_when) | 연결 R / D / I |
|---|---|---|---|---|
| iw01 | `skills/study/SKILL.md`(≤200줄 라우터), `modules/index.md`, `modules/manifest.json`, `modules/**/MODULE.md` 골격, `scripts/check-skill.mjs`(`--router`/`--modules` 초기) | D1~D12 ALL PASS | `check-skill.mjs --router`·`--modules` exit 0, 라우터 200줄 이하 | R10 / D4 / I2 |
| iw02 | `references/core/{rules,procedure,roles,setup,session,evidence,outputs,retro,textbook,tools,memory}.md`, `modules/core/MODULE.md`, `modules/subjects/yugioh/MODULE.md`, `check-skill --core-parity` | iw01 | 21개 기능 보존 매핑, `--core-parity` exit 0, 규칙 삭제 0, 기존 테스트 통과 | R1 / D3, D8 / I1, I10, I11 |
| iw03 | `vendor/edulab/**`(`LICENSE`, `NOTICE`, `UPSTREAM.md`, `HASHES.json`), `modules/edulab/{MODULE.md,manifest.json,adapters/**}`, `references/edulab/*.md`, `examples/edulab/smoke-cases.json`, `check-skill --edulab`, `check-edulab-smoke.mjs` | iw01 | `--edulab` exit 0, 5모듈·라이선스·해시, 키/TTS/ASR/MP4 0건, smoke 준비 | R6, R11 / D5, D9 / I3, I4, I13 |
| iw04 | `references/visual/{lesson-schema,pedagogy,widgets,check}.md`, `assets/lesson-template.html` 기본 셸, `assets/widgets/<type>.js` 10종, `scripts/render-lesson.mjs`, `scripts/check-visual.mjs`, `examples/visual/` | iw01 | `check-visual --schema`·`--router` exit 0, 8개 형식 샘플 HTML | R2, R5, R7, R9 / D6, D7 / I5, I6 |
| iw05 | `assets/lesson-template.html` 문제 UI, `scripts/study-ui.mjs`, `scripts/check-lesson.mjs`, `scripts/test-answer-flow.mjs` | iw04 | `check-lesson`·`test-answer-flow` exit 0, `answers/*.json` 생성, 정답 미노출, 로컬 서버 보안 | R3, R4, R8, R11 / D6, D8, D9 / I7, I8 |
| iw06 | `modules/visual/MODULE.md`, `modules/edulab/MODULE.md`, `examples/` 통합, `run-study-e2e.mjs` 시나리오 골격, E2E 시나리오 7개 | iw02, iw03, iw05 | 신규 시각·edulab E2E 실행 골격, 기존 흐름에서 모듈 호출 가능 | R2~R9, R11 / D6, D7, D10 / I12, I13 |
| iw07 | `check-skill.mjs` 최종(`--no-keys` 포함), `check-edulab-smoke.mjs`, `check-requirement-coverage.mjs`, `run-study-e2e.mjs`, `test-negative-cases.mjs`, RTM 최종 갱신 | iw02~iw06 | 모든 정적·단위·E2E·커버리지·음성 테스트 통과, `UNCOVERED=0`, `UNDETECTED=0` | R1, R6, R11, R14, R15 / D9, D10 / I1, I3, I9, I14, I15, I16 |
| iw08 | 대상 디렉터리 설치, SHA-256 비교 보고, `.opencode/state/deploy/last-report.json`, 최종 검증 보고서 | iw07 | 설치 성공, `MISMATCH=0`, 설치본 `check-skill --no-keys` exit 0, 기존 테스트·E2E 통과 | R12, R13 / D11, D12 / I10, I11 |

### 3.4 변경 파일 범위 (Run 2)

- **허용**: `skills/study/**`의 신규·이관 파일(§9 트리), `skills/study/scripts/study.mjs` 제외, `tests/study/**` 기존 유지 + 신규 테스트 추가(기존 테스트 삭제·약화 금지), `docs/design/study-visual-modules/requirements-traceability.json`의 Run 2 실행 결과 반영, `.opencode/state/<run>/**` 로그.
- **조건부 최소 변경**: 루트 `scripts/install-study.mjs`는 기존 테스트(`tests/study/install.test.mjs`)를 깨지 않는 범위에서만 변경 가능. 루트 `scripts/study-scenario.mjs`는 기존 7케이스 계약을 유지한다.
- **금지**: `skills/study/scripts/study.mjs` 내용 변경, 기존 주제 파일 형식 변경, `vendor/edulab/**` 원본 패치, `skills/study` 밖 구현 파일 무단 수정, API 키·비밀값 기록.
- Run 1(설계)의 쓰기 범위는 `docs/design/study-visual-modules/**`와 `.opencode/state/verifier-team-study-visual-design-r2/verify-01.md~verify-12.md`뿐이다.

### 3.5 중단·차단 조건 (전체)

- D1~D12 중 하나라도 FAIL이면 Run 2를 열지 않는다.
- 라우터 200줄 이하를 맞추려고 기존 규칙을 삭제·약화해야 하면 중단(§4 R-01).
- `manifest.json`의 `owns` 중복·의존 순환·`modules/index.md` 불일치, 또는 `references/accuracy.md`·`records.md` 등 옛 경로가 이중 정본으로 남으면 중단(`02-module-architecture.md:617-622`).
- vendor 해시 불일치, vendor 원본 패치, TTS/ASR/MP4/키 참조 발견 시 중단.
- 기존 `study.mjs` CLI·`tests/study/*`·기존 E2E 7개가 깨지면 구조를 되돌리고 재설계.
- 토픽 상태가 스킬 폴더 안에 쓰이거나 기존 주제 파일 형식이 바뀌면 중단.
- E2E 로그의 assertion·실행 기록이 요구사항과 대조되지 않거나 skip/거짓 PASS가 있으면 완료 보고 금지.

---

## 4. 위험 등록부와 대응 (D8·D9·D11)

| ID | 위험 | 영향 | 예방·탐지 | 대응·중단 조건 |
|---|---|---|---|---|
| R-01 | 라우터 200줄 제한 때문에 기존 규칙을 삭제·약화 | R1 위반, 학습법 손실 | `--router`·`--core-parity`, 규칙 삭제 0 검사 | 삭제하지 말고 이관·병합만으로 줄인다. 불가하면 중단·설계 재조정 |
| R-02 | iw 간 체커/러너 의존 순환으로 완료 조건을 실행할 수 없음 | 일정 지연, 선행 작업 미검증 | §3.2 증분 소유 규칙, 각 iw마다 실행 가능한 최소 체커 | 골격이 계약을 못 맞추면 해당 iw에서 중단하고 07/02 계약 재조정 |
| R-03 | edulab 업스트림 생성기가 Python 3+sympy(선택 RDKit) 필요 — study의 Node-only 원칙과 충돌 | 테스트 환경에 따라 edulab 생성 불가 | `preflight`가 Node≥18, Python 3, `import sympy`, 오프라인 자산 manifest, 라이선스·해시를 먼저 확인(`03-edulab-integration.md` §8.1) | 자동 `pip install`·npm 설치 금지. 의존성 없으면 `E_EDULAB_DEP_MISSING` FAIL(생성 시도 안 함). **이 예외는 `references/edulab/adapter-contract.md`와 이 문서에 동일 문구로 유지** |
| R-04 | 오프라인 자산(three.js/KaTeX/MathJax/Tailwind/폰트) 버전·해시·라이선스 TBD | 라이선스 위반, 재현 불가, 공급망 위험 | `OFFLINE_ASSETS.json`에 `version`·`sha256`·`license`·`license_file`·`source_url` 필수, TBD 있으면 preflight FAIL(`03-edulab-integration.md` §5·§8.2·§9.1) | 버전·해시를 지어내지 않는다. 실제 배포 파일 수령·확인 전에는 생성하지 않는다; 미확인이면 중단 |
| R-05 | 업스트림 템플릿의 외부 CDN(Tailwind, cdnjs/jsdelivr/unpkg, Google Fonts, MathJax) | R11 외부 요청·자체 완결성 위반 | 오프라인 정규화 + 매핑 없는 URL은 `E_EDULAB_EXTERNAL_RESOURCE` FAIL, 정적·Playwright 이중 검사 | 산출물을 내보내지 않는다. 외부 URL이 하나라도 남으면 실패 |
| R-06 | vendor `engine/player.js`의 TTS 주석 포함 가능성 | 금지 문자열 검사 실패 | `03-edulab-integration.md` §3.1·§4: `player.js`·`lesson-schema.md`·`scripts/**`는 vendor 제외, study 소유 무음 preview만 사용 | vendor에 들어가면 `--edulab` FAIL; 원본 패치 금지 |
| R-07 | 정답이 문제 HTML·HTTP 응답·정적 목록으로 누출 | R3 위반, 학습 효과 훼손 | 공개 투영 화이트리스트, 키 파일 비제공, `answer_string_absent_before_submit`, NEG-01 | 누출 1건이라도 있으면 E2E FAIL·완료 보고 금지 |
| R-08 | 로컬 답안 서버 오남용: 와일드카드 바인딩, 토큰/nonce 누출, traversal, CSRF/DNS 리바인딩 | 로컬 데이터 변조·유출 | `127.0.0.1`만, 32바이트 랜덤 토큰(`timingSafeEqual`), 1회용 nonce, Origin/Host 검사, 경로 정규화·realpath, CSP·샌드박스, idle timeout, 제출 상한(`05-step-answer-ux.md` §6) | 검증 실패 시 서버 중단·수정 후 전체 재검증. `test-answer-flow` assertion 전부 PASS 필요 |
| R-09 | 기존 학습 흐름·CLI·E2E 회귀 | R1·R12 위반 | `study.mjs` 동결, 기존 테스트 70건, 기존 E2E 7개, 기존 주제 파일 호환 | 깨지면 구조 롤백 후 재설계(`02-module-architecture.md:620`) |
| R-10 | 토픽 데이터 손실·형식 변경 | 사용자 학습 기록 훼손 | 추가 전용 디렉터리, 변환 스크립트 없음, 삭제는 사용자 승인 후, 마커 기반 설치·롤백 | 기존 파일 변경·데이터 변환 발견 시 즉시 중단, 백업에서 복구 |
| R-11 | 설치 누락·잔여 파일·잘못된 대상 덮어쓰기 | R12 위반 | `--dry-run` 검토, 마커 기반 제거·복사, 외부 폴더 거부, SHA-256 비교 `MISMATCH=0`, 설치본 검사 | MISMATCH>0 또는 foreign 폴더 감지 시 설치 중단·원인 제거 후 재실행 |
| R-12 | Windows 환경의 경로·인코딩 문제(BOM, CRLF, 대소문자, 개인 절대경로) | 스크립트 오류·문서 계약 위반 | 스킬 내부는 base directory 기준 상대 경로, 개인 절대경로·`$ARGUMENTS`·`${CLAUDE_*}` 금지(`--router` 검사), UTF-8/LF 선호, 대소문자 구분 없이도 충돌 없게 파일명 관리 | `--router` 금지 패턴 발견 시 FAIL·수정 전 완료 금지 |
| R-13 | 거짓 PASS·stale 로그·skip을 PASS로 계산 | R14·R15 위반, 신뢰 붕괴 | `RUN_ID`·`CMD`·타임스탬프 일치, `ASSERTION <id> PASS`, `SKIP 0`, `FAIL 0`, coverage 10개 FAIL 규칙, vI15 독립 원문 대조, NEG-01~08 | 하나라도 누락·skip·거짓 PASS면 Run 2 완료 불가, 전체/영향 조건 재검증 |
| R-14 | 접근성 누락(키보드·레이블·대비·모션·색 비의존) | D6·R2 품질 미달 | `a11y_*` assertion + `06-verification-e2e.md` §10 수동 체크리스트(대비 ≥4.5:1, 큰 텍스트·컴포넌트 ≥3:1) | 미달 항목 있으면 I7/I12 FAIL, 수정 후 재검증 |
| R-15 | 라이선스·고지 누락(Apache-2.0 LICENSE/NOTICE, 제3자 자산 고지) | 법적·배포 위험 | `vendor/edulab/{LICENSE,NOTICE,UPSTREAM.md,HASHES.json}` + `THIRD_PARTY_NOTICES.md`/`OFFLINE_ASSETS.json`, `--edulab` 검사 | LICENSE/NOTICE/고정 필드/해시/고지 누락 시 `E_EDULAB_LICENSE_UPSTREAM`·`E_EDULAB_VENDOR_INTEGRITY` FAIL, 배포·설치 금지 |
| R-16 | 설계 게이트 전 구현 착수·범위 외 수정 | R13·D12 위반 | `git diff --name-only` 확인, D12 verifier, Run 1 쓰기 범위 제한 | 구현 파일 변경 발견 시 D12 FAIL, Run 2 중단·원복 |
| R-17 | `references/edulab/`·`examples/edulab/`·`modules/edulab/adapters/` 경로 불일치 | manifest 검증 실패, 문서 링크 깨짐 | 02 §4 `owns`·03 §7.1 파일 배치·w07 통합 확인, `--modules`·`--edulab` 검사 | 실제 파일과 manifest `owns`가 어긋나면 iw03에서 중단·정합 수정 |
| R-18 | `skills/study/scripts/install-study.mjs` 파사드가 설치본에서 루트 스크립트를 못 찾음 | 설치 혼동 | 정본 설치는 루트 `scripts/install-study.mjs`; 파사드는 저장소 실행 전용이며 설치본에서는 사용하지 않음을 문서화(§2.1) | 파사드가 설치본에서 실행되며 오류를 내면 문서·스크립트 정합 수정, 설치 정본은 루트 유지 |

### 4.1 보안·라이선스·음성 테스트 핵심 요약

- **보안(D9)**: `127.0.0.1` 바인딩, 추측 불가능한 32바이트 세션 토큰(`timingSafeEqual`)·1회용 nonce·Origin/Host 검사, 경로 traversal·심볼릭 링크 차단, CSP(`default-src 'none'`, 응답 nonce, `connect-src 'self'`), `iframe sandbox="allow-scripts"`, `<object>/<embed>` 금지, 외부 CDN·외부 요청 0, API 키·비밀값 금지, 의존성 사전 점검, vendor 무결성(`05-step-answer-ux.md` §6, `03-edulab-integration.md` §4·§6·§8, `02-module-architecture.md` §8.2).
- **라이선스(D5)**: 업스트림 `wy51ai/edulab` commit `7951cb04bb8a5ea8586ccc640c8b569dc68135e5`, Apache-2.0 원문 `LICENSE`·`NOTICE`, `UPSTREAM.md` 고정 필드(`vendor_modified: false`), `HASHES.json` 50개 파일 해시, 제3자 오프라인 자산은 `OFFLINE_ASSETS.json`·`THIRD_PARTY_NOTICES.md`에 버전·해시·라이선스 원문 기록, TBD 금지(`03-edulab-integration.md` §2·§5·§6·§8.2).
- **음성 테스트(D10/R15)**: NEG-01~08(정답 누설, 상태 미변화, 잘못된 형식, 외부 CDN, API 키, 답안 JSON 미생성, edulab TTS/ASR/MP4, 커버리지 누락) + NEG-EDU-01~09(금지 참조, 해시 변조, 라이선스/고정 필드, 제외 파일 추가, 외부 리소스, 모듈 누락, 오프라인 자산 TBD, lesson.json TTS 필드, Python 부재). 하나라도 기대 FAIL이 나오지 않으면 `UNDETECTED>0`으로 전체 FAIL(`06-verification-e2e.md` §7, `03-edulab-integration.md` §9.4).

---

## 5. 미결정 사항·TBD (지어내지 않음)

| 항목 | 현재 상태 | 확정 시점·방법 | 위험 연결 |
|---|---|---|---|
| `vendor/edulab/HASHES.json` 50개 파일 SHA-256·바이트 수 | TBD | iw03에서 고정 SHA(`7951cb04bb8a5ea8586ccc640c8b569dc68135e5`) 파일로 실제 계산해 기록(`03-edulab-integration.md` §6·§10) | R-04, R-15 |
| 오프라인 자산(three 0.128.0/0.160.0/0.170.0, KaTeX 0.16.8/0.16.11/0.16.9, OrbitControls, MathJax, Tailwind, Google Fonts) 버전·해시·라이선스 원문 | TBD | iw03에서 실제 배포물 수령 후 `OFFLINE_ASSETS.json`·`THIRD_PARTY_NOTICES.md` 기록. 버전 미고정 URL(`cdn.tailwindcss.com`, `mathjax@3`, Google Fonts)은 반드시 고정 | R-04, R-05, R-15 |
| `examples/edulab/smoke-cases.json` 세부 형식 | 설계만 됨 | iw03/iw07에서 5개 샘플 입력 경로·기대 결과와 함께 작성 | R-03 |
| Python/sympy 예외의 구현 문서 반영 | w07 통합에서 이 문서 §4 R-03에 명시 | iw03이 `references/edulab/adapter-contract.md`에 동일 문구 구현 | R-03 |
| 실제 smoke·E2E·설치 실행 결과 | 미실행(설계 단계, `verification_status: not-run`) | Run 2 iw03→iw08에서 로그·`.opencode/state/<run>/logs/`·`.opencode/state/deploy/last-report.json` 생성 | R-13 |
| `check-skill --core-parity`의 키워드 검사 상세 목록 | 설계 계약만 있음(21 feature·삭제 0) | iw02가 `01-current-parity.md`/`core-method-map.draft.json`의 불변 규칙에서 실제 검사 항목을 도출해 구현(지어내지 않음) | R-01 |
| Run 1 `D1~D12` verifier 판정 | verifier가 `verify-01.md`~`verify-12.md`에 기록 예정 | `.opencode/state/verifier-team-study-visual-design-r2/` | R-16 |
| 설치 대상 실제 경로의 현재 내용 | 설계 Run 1에서 확인·변경하지 않음 | iw08에서 `--dry-run`으로 확인 후 설치 | R-11 |

---

## 6. 롤백 절차

### 6.1 스킬 설치 롤백

1. 문제 발생 시 먼저 현재 설치본을 백업한다: 대상 디렉터리를 사용자 지정 백업 위치로 복사(또는 이전 커밋·이전 배포본을 준비).
2. 이전 버전의 `skills/study` 소스를 준비한 뒤 정본 설치기를 다시 실행한다.
   `node scripts/install-study.mjs --target "<설치 대상>"`
3. 설치기는 `.study-install.json` 마커의 이전 파일 목록과 현재 소스 목록을 비교해, 새 버전에서 추가된 파일은 제거하고 이전 파일을 복사한다(`scripts/install-study.mjs:135, 167-185`). 이때 대상이 study 스킬 폴더가 아니면 설치기가 거부한다(`:123-127`).
4. 롤백 후 `node --test tests/study/study.test.mjs tests/study/install.test.mjs`와 기존 E2E 7개, 설치본 검사(`check-skill --no-keys`)를 다시 실행한다.
5. 롤백 결과(파일 목록·해시·테스트 로그)를 Run 2 상태 기록에 남긴다.

### 6.2 토픽 데이터 롤백

- 기존 주제 파일은 변환하지 않으므로 롤백 대상이 아니다(`02-module-architecture.md:580-584`).
- 신규 산출물(`visual/`, `answers/`)은 추가형이며 재생성 가능하다. 삭제는 사용자 승인 후에만 하고, 삭제 전에 대상 목록을 알린다(`SKILL.md` 규칙 8, `04-visual-core.md:402`). `*.spec.json`·`*.key.json`·원본 기록은 남기면 HTML·피드백만 다시 만들 수 있다.
- 기존 주제 파일을 건드리는 변경이 발견되면 즉시 중단하고, 변경 전 백업·이전 스킬 버전으로 복구한다.

### 6.3 설치 실패 복구

- 설치기는 복사 전에 마커를 먼저 기록하므로 중간에 끊겨도 다음 실행이 이전 파일 목록을 인식한다(`scripts/install-study.mjs:66-68, 166-168`).
- 실패 원인(겹침·링크·권한·디스크)을 제거한 뒤 같은 명령을 재실행한다. 대상 폴더가 study 스킬이 아니라는 오류면 강제로 덮어쓰지 말고 사용자에게 확인한다.

---

## 7. D8·D9·D11 및 iw 연결 요약

| 조건 | 이 문서의 증거 절 | 함께 보는 문서 |
|---|---|---|
| D8 데이터 저장·호환·마이그레이션 | §1(기존 파일 무변경, 신규 디렉터리·파일 규격, CLI 호환), §6.2 | `04-visual-core.md` §9, `05-step-answer-ux.md` §4, `02-module-architecture.md` §10.3 |
| D9 안전 설계 | §2(설치 안전 거부), §4(R-04~R-08, R-11, R-15), §4.1 | `05-step-answer-ux.md` §6, `03-edulab-integration.md` §4·§6·§8, `02-module-architecture.md` §8.2 |
| D11 구현 단계·범위·위험·설치 | §2, §3(iw01~iw08·증분 소유·파일 범위·중단), §4, §5, §6 | `00-requirements.md` §6, `06-verification-e2e.md` §1·§8 |
| R12 설치·회귀 | §2.3, §3.3 iw08, §4 R-11 | `06-verification-e2e.md` R12 행, `tests/study/install.test.mjs` |

---

## 8. w07 완료 기준 자체 점검

| 완료 기준 | 충족 위치·확인 |
|---|---|
| `07-migration-install-risk.md` 존재 | 이 파일 |
| D8 저장·호환·마이그레이션 | §1, §6.2 |
| D11 구현 순서·파일 범위·설치·롤백·위험·중단 조건 | §2, §3, §4, §5, §6 |
| `iw01~iw08` 연결 | §3.2, §3.3, `00-requirements.md` §6, `README.md` §5 |
| 라이선스·보안·접근성·음성 테스트 보강 | §4, §4.1, `README.md` §7, `06-verification-e2e.md` §10~§11 |
| 구현 파일 무변경(설계 전용) | Run 1 쓰기 범위는 설계 문서와 verifier 체크리스트뿐; `git diff --name-only`로 확인(README §8) |

남은 한계(정직한 기록): 이 문서는 설계 문서이며, Run 2의 실제 설치·해시·테스트·E2E 실행 결과는 아직 없다. `03-edulab-integration.md` §10과 위 §5의 TBD는 Run 2에서 실제 파일·버전으로만 채운다.
