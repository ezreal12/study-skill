# study 예시 (소비용, 에이전트 비선독)

이 폴더는 스크립트·검사·E2E가 소비하는 샘플이다. `SKILL.md`의 lazy loading L4에 따라 에이전트가 본문을 컨텍스트에 붙이지 않는다.

## 구성

| 경로 | 무엇인가 | 생성·검사 |
|---|---|---|
| `examples/visual/<format>.spec.json` + `.html` | 8개 형식별 공개 `lesson.spec`과 렌더된 자체 완결형 HTML (`process`, `timeline`, `comparison`, `hierarchy`, `state_transition`, `cycle`, `worked_example`, `zone_board`) | `node skills/study/scripts/check-visual.mjs --schema` / `--router` |
| `examples/yugioh/summon-rules-demo.spec.json` + `.key.json` + `.html` | 유희왕/령수 상태 실험 통합 예시(필드 빈 자리·덱 몬스터·제외 영역 → 소환 가능/불가능). 문제 UI(선택형+텍스트형), 힌트·원문·상태 표, 정답 키 분리, 답안 흐름 연동 | `node skills/study/scripts/render-lesson.mjs --spec skills/study/examples/yugioh/summon-rules-demo.spec.json --out skills/study/examples/yugioh/summon-rules-demo.html --topic yugioh` 후 `check-lesson.mjs` / `run-study-e2e.mjs --case visual-state|visual-step|visual-answer` |
| `examples/edulab/smoke-cases.json` | 키 없는 edulab 5개 어댑터 smoke 입력 목록 | `node skills/study/scripts/check-edulab-smoke.mjs` |
| `examples/e2e/scenarios.json` | 신규 E2E 7개 시나리오 정의(선언적 메타데이터) + 기존 7개 케이스 목록 | `node skills/study/scripts/run-study-e2e.mjs --list` |

## 통합 흐름

1. `visual` 모듈: `structure.type` 선택 → `lesson.spec.json` 작성 → `render-lesson.mjs`로 `<lessonId>.html` 생성 → `check-visual.mjs --schema/--router`로 검증.
2. 정답 키는 `<lessonId>.key.json`에 분리하고 공개 스펙·HTML에는 넣지 않는다.
3. `study-ui.mjs`가 `127.0.0.1`에서 문제를 제공하면 답안이 `<topic>/answers/*.json`에 저장되고, 에이전트가 읽어 채점한 뒤 제출 후에만 `visual/feedback/*.html`을 만든다.
4. edulab 산출물이 필요하면 `modules/edulab/MODULE.md` 절차로 어댑터만 호출하고 결과는 `<topic>/visual/edulab/<moduleId>-<slug>.html`에 둔다.

## 예시 데이터 주의

- `examples/yugioh/*`의 규칙 값은 설계 `04-visual-core.md`의 **가상 예시**를 통합 샘플로 구체화한 것이며 실제 카드·룰 정본이 아니다. 실제 학습에서는 주제 폴더의 직접 확인한 `sources/` 자료만 근거로 쓴다.
- `examples/visual/*`와 `examples/yugioh/*`의 HTML은 모두 같은 이름의 `.spec.json`에서 렌더된 것이다(자유 HTML 예외 아님).
- 생성된 `*.key.json`은 예시·검사 전용이며 HTML·HTTP 응답으로 제공되지 않는다.
