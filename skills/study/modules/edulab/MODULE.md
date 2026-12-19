# edulab 모듈

API 키 없이 동작하는 edulab 5개 기능(`math-book`, `solid-geometry`, `analytic-geometry`, `chem-reaction`, `video-preview`)을 study의 시각 교재 흐름에 연결하는 통합 모듈이다.

참조: `references/edulab/adapter-contract.md`, `references/edulab/preview-schema.md`, `references/edulab/upstream.md`

## 언제 읽는가

- 사용자가 수학 문제집·입체기하·해석기하·화학 반응·수학 수업 보드 미리보기 중 하나를 시각 교재로 요청할 때 읽는다.
- `modules/visual/MODULE.md`가 시각 교재 생성 중 edulab 어댑터 호출이 필요하다고 판단했을 때 읽는다.
- 단순 텍스트 설명이나 edulab과 무관한 주제에는 읽지 않는다.

## 입력

- `moduleId`: `math-book` | `solid-geometry` | `analytic-geometry` | `chem-reaction` | `video-preview`
- `math-book`: `.js` 형식의 lesson 파일 경로 1개(어댑터가 `--no-intro`를 강제한다)
- `solid-geometry`: `preset`(`pyramid`/`cube`/`box`/`random`) + `random`일 때만 선택 `seed`
- `analytic-geometry`: `preset` 6종 중 하나
- `chem-reaction`: `preset` 6종 또는 `random`+선택 `seed`
- `video-preview`: `references/edulab/preview-schema.md`를 통과한 `lesson.json` 경로 1개
- 출력: `~/.study/<topic>/visual/edulab/<moduleId>-<slug>.html` (호출자가 `allowedRoot`를 `~/.study/<topic>/visual/`로 지정)
- 예시·검사 목록: `examples/edulab/smoke-cases.json`(5개 smoke 입력), `examples/e2e/scenarios.json`(edulab E2E 3개 정의).
- 시각 모듈과의 연결: `modules/visual/MODULE.md`가 형식 선택·교재 렌더·문제 UI를 맡고, 이 모듈은 키 없는 edulab 어댑터 호출과 결과 HTML 경로만 제공한다.

## 절차

- **모듈 fail-closed:** `modules/edulab/MODULE.md`, `modules/edulab/manifest.json`, `modules/edulab/adapters/`, `vendor/edulab/`, `references/edulab/` 중 하나라도 없거나 읽거나 실행할 수 없으면 다른 모듈·텍스트·직접 생성으로 대체하지 않는다. 즉시 학습 흐름을 중단하고 모듈 id, 없는/실패한 경로·명령, 막힌 작업, 복구 방법을 사용자에게 보고한다(정본: `references/core/rules.md` 규칙 15).
1. `references/edulab/adapter-contract.md`와 `references/edulab/preview-schema.md`로 입력 형식을 확인하고, `examples/edulab/smoke-cases.json`에서 같은 입력의 샘플을 확인한다.
2. `skills/study/vendor/edulab/` 원본은 읽거나 수정하지 말고, `modules/edulab/adapters/index.mjs`의 `preflight()`와 `render()`만 호출한다.
3. `preflight()`가 실패하면 설치는 시도하지 말고 `E_EDULAB_DEP_MISSING` 등 오류 코드와 안내를 사용자에게 그대로 전한다(Python 3 + sympy는 사전 점검 대상이며 자동 설치하지 않는다. RDKit은 선택이다).
4. `render()`는 임시 디렉터리에서 업스트림 생성기를 실행한 뒤 오프라인 정규화·정적 검증을 거쳐 `outPath`에 원자적으로 쓴다. 결과 JSON의 `outputPath`, `sha256`, `checks`, `offline.externalResourceRefs`를 확인한다.
5. 실패 시 오류 코드(`E_EDULAB_ARGS`, `E_EDULAB_DEP_MISSING`, `E_EDULAB_EXCLUDED_FIELD`, `E_EDULAB_OUT_PATH`, `E_EDULAB_EXTERNAL_RESOURCE` 등)를 그대로 보고하고, 생성된 HTML을 남기지 않는다.
6. 사용자에게는 `~/.study/<topic>/visual/edulab/`의 결과 HTML 경로와 확인할 핵심 장면 하나만 짧게 안내한다.

## 완료 조건

- `node skills/study/scripts/check-edulab-smoke.mjs`가 `examples/edulab/smoke-cases.json`의 5개 샘플을 실제로 생성·정적 검증하고 `ok: true`, `counts.fail: 0`으로 종료한다.
- `run-study-e2e.mjs`의 `edulab-math-book`·`edulab-geometry`·`edulab-chem` 시나리오가 생성·검사·브라우저 외부 요청 0을 통과한다.
- 요청한 모듈의 `render()` 결과가 `ok: true`이고 `checks.outputValidator: "PASS"`, `checks.prohibitedRefs: 0`, `offline.externalResourceRefs: 0`이다.
- 생성 HTML에 외부 CDN·원격 리소스·API 키·금지 기능 참조가 0건이고, 출력 경로가 `allowedRoot` 안이다.

## 읽지 말 것

- `vendor/edulab/**` 원본 스킬 문서·스크립트를 절차의 정본처럼 읽지 않는다. 계약은 `references/edulab/*.md`에 요약되어 있다.
- `modules/visual/`이나 `references/core/`의 공통 규칙을 중복해서 여기서 찾지 않는다(각 정본을 따른다).
- 키가 필요한 음성·영상 생성, 원격 리소스, 자동 패키지 설치 절차는 이 모듈 범위 밖이므로 찾지도 시도하지도 않는다.
