# study 스킬 시각 모듈화·edulab 통합 작업 계획

- 작성일: 2026-12-16
- 상태: 사용자 승인 대기 (승인 전 구현 금지)
- 작업 저장소: `<workspace>`
- 대상 스킬: `skills/study`
- 설치 대상: `<workspace>/.claude/skills/study`
- 작업 방식: VS(Verifier-Sisyphus) 2단계 게이트
  1. 설계 작성 + 설계 검수 `D1~D12` ALL PASS
  2. 설계 ALL PASS 이후에만 구현 + 구현 검증 `I1~I16` ALL PASS
- 이번 작업 범위에서 git commit/push는 하지 않는다. 필요하면 별도 요청 후 진행한다.

---

## 1. 작업 목표

**study 스킬의 기존 학습법·기능을 손실 없이 보존하면서, 외부 API 키 없이 동작하는 edulab 기능과 시각 설명 코어(조작 가능한 상태, `step/pause/explore`, 주제 구조별 형식 선택, 시각 문제·답안 UI)를 모듈 구조로 통합한다.**

핵심 원칙:

- 기존 학습법(ALTER 6역할, 질문 우선 5단계, 21개 기능, 재진술·인출·간격 복습·코넬·제텔카스텐·CoVe·Least-to-Most·Step-Back 등)을 삭제하거나 약화하지 않는다.
- 한 개의 거대한 `SKILL.md`에 모든 절차를 몰아넣지 않는다.
- edulab 원본은 `vendor/edulab/`에 보존하고, study 연결은 adapter 계층으로 분리한다.
- 외부 API 키가 필요한 TTS·ASR·MP4 영상 기능은 이번 범위에서 제외한다.
- 설계 단계에서는 `skills/study` 구현 파일을 수정하지 않는다.
- 구현은 설계 검수 `D1~D12`가 전부 PASS한 뒤에만 시작한다.
- E2E는 단순히 실행하는 데서 끝내지 않고, 모든 요구사항 R-ID에 대해 실제 assertion과 PASS 로그를 추적·검증한다.

---

## 2. 작업 범위

### 포함

- `skills/study` 구조 재편
  - 라우터 `SKILL.md`
  - `modules/`
  - `references/`
  - `vendor/edulab/`
  - `scripts/`
- 기존 학습법·기능의 보존 패리티 지도 작성 및 구현
- API 키 없는 edulab 기능 이식
  - `edu-math-book`
  - `edu-solid-geometry`
  - `edu-analytic-geometry`
  - `edu-chem-reaction`
  - `edu-math-video/lesson`의 board preview
- 시각 설명 코어
  - `lesson.spec.json` 스키마
  - 주제 구조별 형식 선택: 과정·시간선·비교·계층·상태 전이·순환·worked example·zone board
  - 상태 조작형 HTML 위젯
  - `step` / `pause` / `explore` 흐름
  - 로컬 HTML 문제지 + 로컬 답안 서버
- 자동 검증 스크립트와 테스트 시나리오
- 요구사항 추적성 매트릭스(RTM)와 E2E 결과 감사
- 대상 디렉터리 설치 및 SHA-256 검증

### 제외

- GLM·Doubao·MiniMax TTS
- GLM-ASR
- MP4 export
- API 키가 필요한 음성/영상 생성
- `edge-tts` 같은 외부 온라인 음성 의존
- 이번 작업에서의 git commit/push

### 설계·구현에서 유지할 제약

- 기존 `study.mjs` CLI 계약을 깨지 않는다.
- 기존 주제 폴더의 `plan.md`, `curriculum.md`, `shelf.md`, `gaps.md`, `unknown.md`, `review.md`, `habit.md`, `learner_record.md`, 로그, attempts와 호환성을 유지한다.
- 외부 API 키와 비밀값을 HTML·스크립트·로그에 넣지 않는다.
- 생성 HTML은 외부 CDN과 네트워크 요청 없이 자체 완결형으로 동작한다.
- 문제지 HTML에는 정답·해설을 미리 넣지 않는다.
- 기존 학습법과 기능 21개(1~19, 21, 22)를 모두 보존한다.

---

## 3. 사용자 요구사항 기준 R1~R15

설계 문서와 검증 매트릭스가 추적할 기준이다.

| ID | 요구사항 | 수용 기준 |
|---|---|---|
| R1 | 기존 study 학습법·기능 21개(1~19, 21, 22)를 온전히 보존한다. ALTER 6역할, 질문 우선 5단계, 인출·간격 복습·재진술·자기설명·생산적 실패·코넬·제텔카스텐·CoVe·Least-to-Most·Step-Back 등을 포함한다. | 모든 기능 ID가 원본 규칙→새 정본 위치로 매핑되고, 기존 테스트·E2E가 통과한다. |
| R2 | 설명을 텍스트만으로 제공하지 않고 이해 중심 그래픽 HTML로 제공한다. 텍스트 분량 자체가 아니라 시각적 이해 구조를 기본으로 한다. | 설명 단위가 HTML 시각 교재와 연결되고, 채팅에는 짧은 진행·질문·피드백만 남는다. |
| R3 | 문제·예문·힌트·원문·상태를 텍스트가 아닌 시각 문제지로 제공하고 정답을 사전 노출하지 않는다. | 문제 HTML에 정답 문자열이 없고, 제출 후에만 피드백이 생성된다. |
| R4 | 사용자가 버튼 선택 또는 텍스트로 답안을 UI에 제출하고 로컬에서 회수한다. | 로컬 HTML 폼 제출이 답안 JSON으로 저장되고 에이전트가 읽을 수 있다. |
| R5 | 자유 HTML이 아닌 학습과학 기반 `lesson.spec → template → renderer` 구조를 사용한다. | 스키마 검증된 데이터만 렌더러를 거쳐 HTML이 되고, 자유 HTML은 보조 예외로만 남는다. |
| R6 | API 키 없는 edulab 기능을 원본·라이선스 보존 상태로 통합한다. | `vendor/edulab/{LICENSE,NOTICE,UPSTREAM.md}` 존재, 키 없는 5개 모듈 포함, 키/TTS/ASR/MP4 참조 0건. |
| R7 | transformer-explainer식 조작 가능한 상태 실험 시각화를 제공한다. | 사용자가 상태·파라미터를 바꾸면 결과(소환 가능/불가능·합체/분해 등)가 즉시 시각적으로 바뀐다. |
| R8 | tangible식 설명 단계와 장면 동기화, `step / pause / explore`를 제공한다. | 각 단계가 장면 상태를 바꾸고, 멈춰 직접 조작·탐색할 수 있다. |
| R9 | visual-explanation-engine식 주제 구조별 형식 선택을 제공한다. | 과정·시간선·비교·계층·상태 전이·순환·worked example·zone board가 구조별로 라우팅된다. |
| R10 | 거대한 단일 `SKILL.md`가 아닌 라우터 + lazy module + 정본 참조 구조로 관리한다. | `SKILL.md`는 200줄 이하 라우터, `modules/index.md`와 `manifest.json`이 모듈을 안내한다. |
| R11 | 외부 API 키·외부 네트워크 의존 없이 안전하게 관리한다. | 정적 키 스캔 0건, 런타임 외부 요청 0건, 로컬 서버는 `127.0.0.1` 바인딩과 제출 토큰을 사용한다. |
| R12 | 설치 대상 디렉터리 동기화와 기존 동작 회귀 없음. | 설치 해시 `MISMATCH=0`, 설치본 검사 통과, 기존 단위·E2E 통과. |
| R13 | 구현 전에 설계를 완성하고 설계 자체를 검수한다. | 설계 산출물과 `D1~D12` 검수 결과 ALL PASS 전에는 구현 파일 변경 0건. |
| R14 | E2E가 모든 요구사항을 실제로 검증하고 요구사항 커버리지를 감사한다. | R1~R15 전부에 E2E assertion·로그·PASS가 있고 `UNCOVERED=0`이다. |
| R15 | E2E 결과가 요구사항을 충족하는지 독립 검증하고, 거짓 PASS를 막는 음성 테스트를 수행한다. | 독립 E2E 결과 감사 PASS, 고장 fixture를 E2E가 실제 FAIL로 탐지한다. |

---

## 4. VS 운영 개요

### 4.1 VS 2단계 게이트

```text
[Run 1: 설계 작성·설계 검수]
    w01~w07 설계 작업
        ↓
    vD1~vD12 독립 설계 검증
        ↓
    D1~D12 ALL PASS?
      ├─ NO  → 설계 수정 → 설계 검수만 재실행 (구현 금지)
      └─ YES → [Run 2: 구현·구현 검증] 시작
                    iw01~iw08 구현 작업
                        ↓
                    vI1~vI16 독립 구현 검증
                        ↓
                    I1~I16 ALL PASS?
                      ├─ NO  → 해당 작업 수정 → 전체 또는 영향 조건 재검증
                      └─ YES → 최종 보고·설치 검증 완료
```

### 4.2 VS 실행 규칙

- 각 검증 조건에는 독립 verifier를 1명 배정한다.
- Verifier는 작업자의 요약을 믿지 않고 실제 설계 문서·파일·명령 출력·로그 원문을 읽는다.
- 조건 1개라도 FAIL이면 해당 Run은 완료가 아니다.
- FAIL이 발생하면 수정 후 **조건 전체를 다시 검증**한다(부분 PASS 재사용 금지).
- 설계 Run에서 구현 파일을 수정하면 D12 FAIL이다.
- 설계 Run이 ALL PASS하기 전에는 구현 Run을 열지 않는다.
- Run 1과 Run 2의 산출물·검수 결과는 `.opencode/state/` 아래에 기록한다.
- 각 Run의 마지막 보고에는 통과 조건, 실패 조건, 미확인 항목, 실제 파일 경로를 적는다.
- VS 실행 파라미터(제안): `max_concurrent = 2`. 설계 작업 중 의존성이 있는 작업은 `after`로 순서를 고정한다.

### 4.3 작업 목록 공통 표기

- `W`: 설계 작업자
- `IW`: 구현 작업자
- `VD`: 설계 검증자
- `VI`: 구현 검증자
- 각 조건은 별도 verifier task로 실행하며, verifier는 코드를 수정하지 않고 체크리스트와 판정만 남긴다.

---

## 5. VS Run 1: 설계 작성 + 설계 검수

### 5.1 Run 1 목표

구현 전에 전체 설계를 문서화하고, 그 설계가 R1~R15와 D1~D12를 모두 만족하는지 독립 검증한다.

### 5.2 Run 1 작업 목록

| ID | 작업 | 입력·산출물 | 완료 조건(done_when) | 의존성 |
|---|---|---|---|---|
| w01 | 요구사항 인벤토리 작성 | `00-requirements.md`, `requirements-traceability.json` 초안 | R1~R15 전부에 수용 기준·설계 위치 후보·검증 방법이 있고 누락이 없다 | 없음 |
| w02 | 기존 study 학습법·기능 보존 지도 | `01-current-parity.md`, `core-method-map.draft.json` | 기존 기능 1~19·21·22의 21개와 학습법 목록이 원본 위치→새 모듈 정본 위치로 모두 매핑된다 | w01 |
| w03 | 모듈 구조·라우터 설계 | `02-module-architecture.md` | `SKILL.md` 라우터 역할, `modules/index.md`, `manifest.json` 스키마, lazy loading, 정본 참조, 의존성·금지 규칙, 파일 트리가 명시된다 | w01 |
| w04 | edulab 키 없는 통합 설계 | `03-edulab-integration.md` | 포함 5개 모듈·제외 기능·Apache-2.0 고지·UPSTREAM 고정·adapter 인터페이스·의존성 점검·smoke/negative 검증이 명시된다 | w01 |
| w05 | 시각 설명 코어·답안 UX 설계 | `04-visual-core.md`, `05-step-answer-ux.md` | `lesson.spec` 필드, 8개 형식, 위젯, 상태 모델, `step/pause/explore`, 문제/답안 UI, 로컬 서버, 접근성, 정답 누출 금지, 보안이 명시된다 | w01 |
| w06 | 검증·E2E·RTM 설계 | `06-verification-e2e.md`, `requirements-traceability.json` 최종 초안 | R-ID→설계→구현 후보→단위/통합/E2E 테스트→로그 경로→assertion 매핑, 기존 7개 E2E + 신규 E2E, 음성 테스트, 독립 E2E 결과 감사 절차가 명시된다 | w01, w02 |
| w07 | 설계 문서 통합·모순 제거 | `README.md`, 전체 설계 문서·RTM 링크 정리 | w01~w06 문서 간 용어·경로·요구사항·검증 조건 모순이 없고 D1~D12 사전 점검표가 채워진다 | w01~w06 |

### 5.3 설계 산출물 위치

```text
docs/design/study-visual-modules/
  00-plan.md                  # 이 문서
  00-requirements.md          # R1~R15 요구사항 인벤토리와 수용 기준
  01-current-parity.md        # 기존 학습법·기능 21개 보존 지도
  02-module-architecture.md   # 라우터·모듈·manifest·lazy loading 설계
  03-edulab-integration.md    # 키 없는 edulab 이식·제외·라이선스·어댑터
  04-visual-core.md           # lesson schema·위젯·형식 선택·상태 모델
  05-step-answer-ux.md        # step/pause/explore·문제/답안 UI·로컬 서버
  06-verification-e2e.md      # 검증 조건·RTM·E2E 시나리오·로그 기준
  07-migration-install-risk.md
  requirements-traceability.json
  README.md
```

### 5.4 Run 1 설계 검증 조건 D1~D12

| ID | 검증 조건 | 판정 기준·증거 | Verifier |
|---|---|---|---|
| D1 | 설계 산출물 7개 문서와 `requirements-traceability.json`이 존재하고 상호 링크가 맞다 | 필수 파일 존재, JSON 파싱 성공, 문서 내 참조 경로 유효 | vD1 |
| D2 | R1~R15가 모두 정의되고 각각 수용 기준·설계 섹션·담당 모듈이 매핑되어 있다 | R-ID 누락 0, 각 R-ID에 설계 위치와 수용 기준 존재 | vD2 |
| D3 | 기존 학습법·기능 21개가 모두 모듈 위치와 불변 규칙으로 매핑되고 삭제·약화된 규칙이 없다 | 기능 ID 1~19·21·22 전부 존재, 각각 원본 위치→새 정본 위치 존재, 학습법 이름·불변 규칙 키워드 존재 | vD3 |
| D4 | 라우터·모듈·manifest·lazy loading·정본 참조 구조가 설계되어 있다 | `SKILL.md` 역할, `modules/index.md`, `manifest.json` 스키마, 의존성 규칙, 파일 트리 명시, 모듈 간 단일 정본 원칙 명시 | vD4 |
| D5 | edulab에서 포함·제외할 기능과 라이선스·어댑터·의존성·smoke 검증 방식이 설계되어 있다 | 포함 5개(`edu-math-book`, `edu-solid-geometry`, `edu-analytic-geometry`, `edu-chem-reaction`, `edu-math-video/lesson` preview), 제외 TTS/ASR/MP4, Apache-2.0 고지, 어댑터 인터페이스, 의존성 사전 점검 명시 | vD5 |
| D6 | 시각 설명 코어의 스키마·위젯·형식 선택·상태 모델·문제/답안 UI가 설계되어 있다 | `lesson.spec` 필드, 8개 형식, 7개 이상 위젯, 상태 전이 모델, 답안 JSON, 정답 누출 금지, 접근성 규칙, 로컬 서버 보안 명시 | vD6 |
| D7 | transformer-explainer·tangible·visual-explanation-engine·학습과학 근거가 구체적 설계 요소로 연결되어 있다 | R7~R9와 Mayer/CLT/worked example/feedback/retrieval 등 근거가 구현 컴포넌트·검증 조건에 매핑되고 장식용 그래픽 금지 원칙이 명시된다 | vD7 |
| D8 | 데이터 저장·호환성·마이그레이션 설계가 있다 | `~/.study/<topic>/` 파일 구조, 기존 `plan.md`·`curriculum.md`·`study.mjs` CLI 유지, `visual/`·`answers/` 파일 규격, 롤백 절차가 명시된다 | vD8 |
| D9 | 안전 설계가 있다 | `127.0.0.1` 바인딩, 제출 토큰/nonce, 경로 traversal 방지, CSP·샌드박스, 외부 CDN 금지, API 키 금지, 의존성 사전 점검, vendor 무결성 검사가 명시된다 | vD9 |
| D10 | 검증·E2E 전략이 설계되어 있다 | R-ID→단위/통합/E2E 테스트 매핑, 7개 기존 E2E + 신규 시각·답안·edulab E2E, 로그 경로, PASS 기준, 음성 테스트, 독립 E2E 결과 감사 절차가 명시된다 | vD10 |
| D11 | 구현 단계·파일 변경 범위·리스크·설치 절차가 설계되어 있다 | 구현 작업 순서, 변경 파일 목록, 설치 대상, 롤백, 미결정 사항·위험·중단 조건이 명시된다 | vD11 |
| D12 | 설계 단계에서 구현 파일을 수정하지 않았고, D1~D11 ALL PASS일 때만 구현 게이트가 열린다 | `git diff --name-only`에 `docs/design/study-visual-modules/**` 외 구현 파일 변경 없음, 설계 검수 gate 기록 존재 | vD12 |

### 5.5 Run 1 완료 게이트

- `vD1`~`vD12` 전부 `VERDICT: PASS`일 때만 Run 1 완료로 선언한다.
- 하나라도 FAIL이면 설계 작업을 수정하고 Run 1 검증을 다시 한다.
- Run 1 종료 시 `docs/design/study-visual-modules/`의 설계 문서와 검수 로그를 남긴다.
- **Run 1이 ALL PASS하기 전에는 `skills/study` 구현 파일을 수정하지 않는다.**

---

## 6. VS Run 2: 구현 + 구현 검증

### 6.1 Run 2 목표

Run 1에서 ALL PASS한 설계 문서를 기준으로 실제 스킬 구조를 수정하고, I1~I16을 모두 통과한다.

### 6.2 Run 2 작업 목록

| ID | 작업 | 입력·산출물 | 완료 조건(done_when) | 의존성 |
|---|---|---|---|---|
| iw01 | 모듈 골격·라우터·manifest 구현 | `skills/study/SKILL.md`, `modules/index.md`, `modules/manifest.json`, 디렉터리 구조 | `check-skill.mjs --router`, `--modules` exit 0, `SKILL.md` 200줄 이하 | 설계 ALL PASS |
| iw02 | 기존 프롬프트·학습법 분할 이관 | `skills/study/references/core`, `modules/core`, `modules/visual`, `modules/subjects` | 기능 1~19·21·22 전부 보존 매핑, `--core-parity` exit 0, 기존 규칙 삭제 0 | iw01 |
| iw03 | edulab 키 없는 원본 이식·adapter·라이선스 | `skills/study/vendor/edulab/`, `modules/edulab/adapters/` | `--edulab` exit 0, LICENSE/NOTICE/UPSTREAM, 키/TTS/ASR/MP4 검색 0건, smoke 준비 | iw01 |
| iw04 | 시각 스키마·위젯·형식 선택·상태 모델 구현 | `references/visual/`, `assets/`, `scripts/render-lesson.mjs`, `scripts/check-visual.mjs` | `check-visual.mjs --schema`, `--router` exit 0, 8개 형식 샘플 생성 | iw01 |
| iw05 | 문제/답안 UI·로컬 서버·step/pause/explore 구현 | `assets/lesson-template.html`, `scripts/study-ui.mjs`, `scripts/check-lesson.mjs`, `scripts/test-answer-flow.mjs` | step 상태 변화·pause/explore·답안 JSON 저장·정답 미노출 테스트 통과 | iw04 |
| iw06 | study 흐름 통합·령수 샘플·edulab 시나리오 | `modules/visual/MODULE.md`, `modules/edulab/MODULE.md`, `examples/`, E2E 시나리오 | 시각 E2E·edulab E2E exit 0, 기존 학습 흐름에서 모듈 호출 가능 | iw02, iw03, iw05 |
| iw07 | 검증 스크립트·테스트·RTM·음성 테스트 구현 | `scripts/check-skill.mjs`, `scripts/check-edulab-smoke.mjs`, `scripts/check-requirement-coverage.mjs`, `scripts/run-study-e2e.mjs`, `scripts/test-negative-cases.mjs`, RTM | 모든 정적·단위·E2E·커버리지·음성 테스트 통과, `UNCOVERED=0` | iw02~iw06 |
| iw08 | 대상 설치·최종 검증 보고 | 설치된 스킬, 검증 보고서 | `install-study.mjs` 성공, SHA-256 `MISMATCH=0`, 설치본 `check-skill --no-keys` exit 0, 최종 보고서 작성 | iw07 |

### 6.3 구현 산출물 구조

```text
skills/study/
  SKILL.md                         # 라우터만, 150~200줄 목표
  modules/
    index.md                       # 모듈 선택표
    manifest.json
    core/
      MODULE.md
    visual/
      MODULE.md
    subjects/
      yugioh/
    edulab/
      MODULE.md
      manifest.json
      adapters/
  references/
    core/
      rules.md
      evidence.md
      memory.md
    visual/
      lesson-schema.md
      pedagogy.md
      widgets.md
      check.md
    subjects/
      yugioh/
  assets/
    lesson-template.html
    widgets/
  vendor/
    edulab/
      LICENSE
      NOTICE
      UPSTREAM.md
      skills/
        edu-math-book/
        edu-solid-geometry/
        edu-analytic-geometry/
        edu-chem-reaction/
        edu-math-video/lesson/
  scripts/
    install-study.mjs
    check-skill.mjs
    check-edulab-smoke.mjs
    check-visual.mjs
    check-lesson.mjs
    test-answer-flow.mjs
    study-ui.mjs
```

### 6.4 Run 2 구현 검증 조건 I1~I16

| ID | 검증 조건 | 판정 기준·증거 | Verifier |
|---|---|---|---|
| I1 | 기존 학습법·기능 21개가 새 모듈 구조에서 보존된다 | `node scripts/check-skill.mjs --core-parity` exit 0, 21개 feature 전부 매핑, 기존 규칙 삭제 0 | vI1 |
| I2 | 라우터·모듈·manifest가 설계대로 구현되고 거대 단일 파일이 없다 | `--router`, `--modules` exit 0, `SKILL.md` 200줄 이하, `modules/index.md`·manifest 존재 | vI2 |
| I3 | edulab 원본·라이선스 보존 및 키 없는 모듈만 포함 | `--edulab` exit 0, LICENSE/NOTICE/UPSTREAM 존재, 키·TTS·ASR·MP4 참조 0건 | vI3 |
| I4 | edulab 5개 키 없는 모듈이 실제 샘플 HTML 생성·자체 검사 통과 | `node scripts/check-edulab-smoke.mjs` exit 0, 5개 모듈 샘플 출력·검사 로그 존재 | vI4 |
| I5 | 시각 스키마와 8개 형식 샘플이 렌더링된다 | `node scripts/check-visual.mjs --schema` exit 0, 샘플 8개 HTML 존재 | vI5 |
| I6 | 형식 선택기가 구조별 위젯을 정확히 고르고 미지원 구조를 조용히 대체하지 않는다 | `--router` exit 0, 8개 구조 라우팅 테스트·미지원 오류 테스트 통과 | vI6 |
| I7 | 조작 가능한 상태와 step/pause/explore가 실제 동작한다 | `node scripts/check-lesson.mjs` exit 0, Playwright로 상태 변화·조작·콘솔 에러 0·외부 요청 0 확인 | vI7 |
| I8 | 시각 문제지의 선택지·텍스트 답안 제출이 로컬 JSON으로 저장되고 정답이 사전 노출되지 않는다 | `node scripts/test-answer-flow.mjs` exit 0, `answers/*.json` 생성, 정답 문자열 미노출 | vI8 |
| I9 | 외부 API 키와 외부 네트워크 없이 동작한다 | `node scripts/check-skill.mjs --no-keys` exit 0, 생성 HTML의 외부 요청 0, 키 문자열 검색 0건 | vI9 |
| I10 | 기존 CLI·단위·설치 테스트가 유지된다 | `node --test tests/study/study.test.mjs tests/study/install.test.mjs` exit 0, `fail 0`, `study.mjs` diff 없음 | vI10 |
| I11 | 기존 E2E 7개가 모두 통과한다 | `node scripts/run-study-e2e.mjs` exit 0, `planning`, `source-gate`, `task-quality`, `novice-start`, `novice-stuck`, `new-topic`, `textbook` 모두 `EXIT_CODE=0`, `FAIL 0` | vI11 |
| I12 | 새 시각 E2E가 실제 학습 시나리오에서 HTML 생성·상태 조작·답안 제출·피드백까지 통과한다 | 신규 `visual-*` E2E exit 0, 로그에 단계별 assertion과 `FAIL 0`, 령수 단위 1 샘플 포함 | vI12 |
| I13 | edulab 통합 E2E가 실제 어댑터 경로로 HTML을 생성하고 검사한다 | 신규 `edulab-*` E2E exit 0, 생성 파일·`check.mjs` 결과 로그 존재 | vI13 |
| I14 | 요구사항 커버리지 감사: R1~R15 모두 E2E assertion과 PASS 로그를 가진다 | `node scripts/check-requirement-coverage.mjs` exit 0, `UNCOVERED=0`, 각 R-ID에 테스트 ID·로그 경로·결과 존재 | vI14 |
| I15 | E2E 결과 독립 검증: PASS 문자열만 세지 않고 각 로그의 실제 assertion이 요구사항을 충족하는지 검증자가 원문 대조한다 | 독립 verifier 결과 `E2E_RESULT_AUDIT=PASS`, 누락·skip·거짓 PASS 0, 각 R-ID의 로그 원문 대조표 존재 | vI15 |
| I16 | 음성 테스트로 검증력 확인: 정답 누설·시각 동작 없음·잘못된 형식·외부 요청·API 키 포함 등 고장 fixture를 E2E가 실제로 FAIL로 잡는다 | `node scripts/test-negative-cases.mjs` exit 0, 사전 정의한 음성 케이스 전부 탐지, 탐지 못한 케이스 0 | vI16 |

### 6.5 Run 2 완료 게이트

- `I1~I16` 전부 PASS일 때만 구현 완료로 선언한다.
- FAIL이 있으면 해당 작업을 수정하고 조건을 다시 검증한다. FAIL 후에는 이전 PASS를 근거로 완료 보고하지 않는다.
- 최종 보고에는 통과 조건, 실행 명령, 로그 경로, 변경 파일, 미확인 항목, 설치 검증 결과를 포함한다.

---

## 7. E2E 검증 및 요구사항 커버리지 방법

### 7.1 추적성 매트릭스

`requirements-traceability.json`은 다음 연결을 기록한다.

```text
R-ID
 → 설계 문서 위치
 → 구현 파일
 → 단위/통합 테스트
 → E2E 시나리오 ID
 → 실제 로그 파일 경로
 → 로그 원문의 assertion
 → 독립 검증자 판정
```

예시 항목:

```json
{
  "requirement_id": "R7",
  "design_ref": "04-visual-core.md#state-experiment",
  "implementation_refs": [
    "skills/study/assets/widgets/state-board.js",
    "skills/study/references/visual/widgets.md"
  ],
  "unit_or_integration_tests": ["check-visual --router"],
  "e2e_scenarios": ["visual-state"],
  "log_paths": [".opencode/state/.../logs/visual-state.log"],
  "assertions": ["step_2_state_changed", "answer_flow_pass"],
  "status": "PASS"
}
```

### 7.2 E2E 시나리오 목록

기존 유지 시나리오:

- `planning`
- `source-gate`
- `task-quality`
- `novice-start`
- `novice-stuck`
- `new-topic`
- `textbook`

신규 시나리오:

- `visual-lesson`: 주제 구조 선택 → 시각 교재 HTML 생성 → 채팅에는 짧은 안내·질문만 → 정답 누출 없음
- `visual-state`: 상태 실험 위젯에서 사용자가 덱/필드/제외 상태를 바꾸면 결과가 바뀜
- `visual-step`: `step` 진행과 `pause`/`explore`에서 장면·설명 동기화
- `visual-answer`: 버튼 선택·텍스트 답안 제출 → 로컬 답안 JSON → 에이전트 피드백
- `edulab-math-book`: 수학 문제집 어댑터가 키 없이 HTML 생성·검사 통과
- `edulab-geometry`: 입체기하·해석기하 어댑터 샘플 생성·검사 통과
- `edulab-chem`: 화학 반응 어댑터 샘플 생성·검사 통과

### 7.3 E2E 결과 감사 방법

`node scripts/check-requirement-coverage.mjs`가 다음을 FAIL로 처리한다.

- R1~R15 중 E2E 시나리오가 없는 요구사항
- E2E 테스트는 있지만 로그 파일이 없는 경우
- 로그에 `EXIT_CODE!=0` 또는 `FAIL > 0`이 있는 경우
- 테스트가 skip되어 PASS로 계산된 경우
- 로그의 assertion이 요구사항과 직접 연결되지 않은 경우
- 요구사항 ID가 traceability JSON과 문서에서 불일치하는 경우
- E2E가 실행되지 않은 상태에서 PASS로 표시된 경우

`vI15` 독립 verifier는 요약만 보지 않고 각 R-ID의 로그 원문·assertion·실행 명령을 직접 대조한다.

### 7.4 음성 테스트(falsification tests)

E2E가 “항상 PASS”하는지 확인하기 위해 다음 고장 fixture를 넣고 E2E가 실제 FAIL을 내는지 검증한다.

- 문제 HTML에 정답 문자열을 넣음 → `visual-answer`가 FAIL
- 설명 단계에서 시각 상태가 변하지 않음 → `visual-step`/`check-lesson`이 FAIL
- 잘못된 형식 위젯을 사용함 → `--router`가 FAIL
- HTML이 외부 CDN/네트워크를 호출함 → 런타임 검사가 FAIL
- API 키 문자열을 포함함 → `--no-keys`가 FAIL
- 답안 제출이 답안 JSON을 만들지 않음 → `test-answer-flow`가 FAIL
- edulab 모듈에서 TTS/ASR/MP4 참조를 포함함 → `--edulab`이 FAIL
- R-ID 중 E2E 커버리지가 빠진 항목을 만듦 → `check-requirement-coverage`가 FAIL

---

## 8. 설계 세부 내용(설계 산출물에 반드시 포함)

### 8.1 모듈·프롬프트 분배 원칙

- `SKILL.md`는 라우터만 둔다.
- `modules/index.md`가 “어떤 요구/주제에 어떤 모듈을 읽는지”를 안내한다.
- 각 모듈은 `MODULE.md`에 “언제 읽는가 / 입력 / 절차 / 완료 조건 / 읽지 말 것”만 적는다.
- 공통 규칙은 `references/core/`의 정본에만 둔다.
- 같은 규칙을 여러 모듈에 복사하지 않는다.
- 상세 스키마·예시·부록은 필요할 때만 lazy read한다.
- 토픽 상태는 `~/.study/<topic>/`에만 저장하고 스킬 폴더에 섞지 않는다.
- edulab 원본은 `vendor/edulab/`에 두고 원본을 수정하지 않는다.
- study 연결은 `modules/edulab/adapters/`와 wrapper 문서로 분리한다.

### 8.2 edulab 통합 원칙

포함:

- `edu-math-book`
- `edu-solid-geometry`
- `edu-analytic-geometry`
- `edu-chem-reaction`
- `edu-math-video/lesson`의 board preview (`--preview`)

제외:

- GLM-TTS·Doubao·MiniMax TTS
- GLM-ASR
- MP4 export
- TTS·ASR가 필수인 handdrawn/physics/chem 영상 생성
- `edge-tts` 같은 외부 온라인 음성 의존

보존:

- Apache-2.0 `LICENSE`, `NOTICE`
- `UPSTREAM.md`에 원본 repo URL·commit SHA·포함/제외 목록·수정 여부
- `vendor/edulab/` 파일 해시 manifest
- adapter는 원본을 패치하지 않고 입출력 경로만 연결

### 8.3 시각 설명 코어 원칙

- `lesson.spec.json` → `render-lesson.mjs` → 자체 완결형 HTML
- 형식 선택: `process`, `timeline`, `comparison`, `hierarchy`, `state_transition`, `cycle`, `worked_example`, `zone_board`
- 상태 실험: 사용자가 덱/필드/제외·단계·파라미터를 바꾸면 결과가 즉시 바뀜
- `step` / `pause` / `explore`: 설명 단계와 장면 상태를 동기화하고 중간에 멈춰 조작
- 문제 UI: 선택지·텍스트 입력·힌트·원문·제출
- 정답·해설은 제출 전에는 HTML에 넣지 않음
- 채팅은 `끝·지금·다음`, HTML 파일 안내, 짧은 피드백, 질문 하나 중심
- 외부 CDN·네트워크·API 키 금지
- 접근성: label, fieldset/legend, 키보드 조작, 오류 텍스트, 대비/포커스
- 장식용 그래픽 금지: 관계·상태·절차를 보여주는 도해만 사용

### 8.4 답안 로컬 서버 원칙

- `scripts/study-ui.mjs`는 `127.0.0.1`에만 바인딩
- 추측 불가능한 세션 토큰/nonce를 페이지에 전달
- 제출은 `~/.study/<topic>/answers/` 아래 JSON 파일로 저장
- 답안 필드: 주제, 단원, 문제 ID, 유형(choice/text), 값, 이유, 힌트 열람 여부, 제출 시각, 토큰
- 문제 HTML에 정답·해설·정답 판정 문자열을 넣지 않음
- 제출 후 피드백은 별도 `feedback` HTML 또는 새로 생성된 피드백 화면에서 표시
- 서버는 검증 후 종료하거나 idle timeout으로 정리

---

## 9. 승인 및 실행 순서

1. 사용자가 이 계획을 검토·승인한다.
2. 승인 후 **VS Run 1(설계)**을 연다.
   - `w01~w07` 작업 수행
   - `vD1~vD12` 독립 검증
   - D1~D12 ALL PASS까지 설계만 수정
3. Run 1 ALL PASS 보고를 사용자에게 제출한다.
4. Run 1 ALL PASS 후에만 **VS Run 2(구현)**을 연다.
5. 구현 후 `I1~I16` 검증과 요구사항 커버리지 감사를 수행한다.
6. 최종 설치·해시 검증 후 결과를 보고한다.

승인 전에는 `skills/study` 구현 파일을 수정하지 않는다.
