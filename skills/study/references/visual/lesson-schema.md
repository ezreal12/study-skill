# 시각 교재 `lesson.spec` 스키마 정본

이 문서는 `skills/study/scripts/render-lesson.mjs`와 `skills/study/scripts/check-visual.mjs --schema`가 구현하는 계약이다. 근거는 `docs/design/study-visual-modules/04-visual-core.md` §3·§6·§8·§9와 `05-step-answer-ux.md` §4·§6이다.

## 1. 파이프라인

```text
lesson.spec.json
  → 스키마 검증 (필수 필드·타입·enum·id 안전성·예시 최소 수·금지 키·외부 URL·접근성)
  → 형식 라우터 (structure.type → format·필수/허용 위젯·상태 전이 검사)
  → 상태 모델 검증 (초기 상태·단계별 sceneDigest 변화·파생 기본 규칙)
  → 공개 투영(whitelist)만 템플릿에 주입
  → 자체 완결형 HTML 원자적 쓰기 (실패 시 기존 파일 유지, HTML 미생성)
```

- 자유 HTML은 보조 예외(edulab preview 등)에만 남긴다. 시각 코어 기본 경로는 이 스펙 기반 렌더링이다.
- 검증되지 않은 데이터는 렌더링하지 않는다. 위반을 조용히 고치거나 다른 형식·위젯으로 대체하지 않는다.
- 렌더러는 `answerKeyFile`을 **이름 검증만 하고 읽지 않는다**. 정답·해설은 `visual/<lessonId>.key.json`에만 둔다.

## 2. 최상위 필드

| 필드 | 타입 | 필수 | 규칙 |
|---|---|---|---|
| `specVersion` | string | 예 | `"1.0"` 고정. 다르면 `E_SCHEMA_VERSION` |
| `lessonId` | string | 예 | `^[a-z0-9][a-z0-9_-]{0,48}$`. 위반 `E_SCHEMA_ID` |
| `topic` | string | 예 | 현재 토픽 slug. `--topic`과 다르면 `E_SCHEMA_TOPIC_MISMATCH` |
| `title` | string | 예 | 비어 있지 않은 1줄, 200자 이하 |
| `language` | string | 아니오 | 기본 `"ko"`. HTML `lang` 속성에 사용 |
| `structure` | object | 예 | `{type, rationale}`. `type`은 8개 형식 중 하나, `rationale`은 비어 있지 않은 선택 근거 |
| `format` | string | 아니오 | 있으면 `structure.type`과 같아야 한다. 다르면 `E_ROUTER_FORMAT_MISMATCH` |
| `sourceRefs` | object[] | 예(빈 배열 허용) | `{id,label,kind,location,verified,excerpt?}`. `kind`는 `file\|web\|textbook\|user`. `verified:false`는 판정 근거로 쓰지 않고 화면에 `[확인 안 됨]` 표시 |
| `objectives` | string[] | 예(1개 이상) | 이 교재가 끝났을 때 학습자가 할 수 있는 것 |
| `audience` | string | 아니오 | `novice\|intermediate\|advanced`, 기본 `novice` |
| `concepts` | object[] | 예(1개 이상) | 아래 §3 |
| `stateModel` | object | 예 | 아래 §5 |
| `steps` | object[] | 예(1개 이상) | `{id,title,narration,focus[],patch[]}` |
| `widgets` | object[] | 예(1개 이상) | `{id,type,region,label,bind,props?}`. `region`은 `scene\|controls\|panel` |
| `questions` | object[] | 예(빈 배열 허용) | 아래 §4. 문제에는 정답·해설·판정 필드를 둘 수 없다 |
| `answerKeyFile` | string | 조건부 | `questions`가 비어 있지 않으면 필수. `^<lessonId>\.key\.json$`만 허용. 경로 구분자·`..` 금지 (`E_ANSWER_KEY_PATH`) |
| `accessibility` | object | 아니오 | `{keyboard:true, reducedMotion:true}` 기본값. `false`는 `E_A11Y_REQUIRED` |
| `metadata` | object | 아니오 | `{createdAt?,updatedAt?,author?}`. 개인 절대경로·비밀값 금지 |
| `runtime` | object | 아니오 | `{autoplay?: boolean}`. 기본 `false`. 자동 진행은 시각 전이 시연에만 쓰고 `pause`로 정지한다 |

## 3. concepts[] 와 예시 최소 수

`concepts[]` 각 항목은 다음을 가진다.

- `id`: 안전 패턴 `^[a-z0-9][a-z0-9_-]{0,48}$`, 레슨 안에서 고유
- `title`, `explanation`: 비어 있지 않은 문자열
- `sourceRefs`: 존재하는 `sourceRefs[].id` 배열
- `examplesMode`: `"standard"`(기본) 또는 `"reexplain"`
- `examples`: `{good:[{text,reason}], wrong:[{text,reason}]}`
  - `standard`: good ≥ 2, wrong ≥ 2
  - `reexplain`: good ≥ 1, wrong ≥ 1 (재설명 1+1 예외)
  - 미달 시 `E_EXAMPLES_MIN`

예시는 설명 영역에만 표시하며 문제 글·힌트에 복사하지 않는다. 문제 글·힌트에 개념 예시 문장이 부분 문자열로이라도 들어가면 `E_QUESTION_EXAMPLE_LEAK`다.

## 4. questions[] 공개 부분

| 필드 | 타입 | 필수 | 규칙 |
|---|---|---|---|
| `id` | string | 예 | `^[a-z0-9][a-z0-9_-]{0,48}$`, 레슨 안에서 고유 |
| `unit` | string | 예 | 단원 id/제목. 답안 JSON `unit`에 기록 |
| `type` | string | 예 | `choice` 또는 `text` |
| `prompt` | string | 예 | 자기완결적 문제 문장. 이전 대화 참조 금지 |
| `answerFormat` | string | 조건부 | `text`형에서 필수 |
| `choices` | object[] | `choice`형 필수 | 2~4개 `{id,label}`. `id`는 `^[a-z0-9_-]{1,16}$`, 중복 금지. 정답 표시·순서 표시 없음 |
| `allowOther` | boolean | 아니오 | `choice`형 자유 입력 허용, 기본 `false` |
| `allowDontKnow` | boolean | 아니오 | 기본 `true` |
| `hints` | object[] | 아니오 | `{id,text}`. 방향·답 형식만. 정답·해설·예시 금지 |
| `contextRefs` | string[] | 아니오 | 존재하는 `sourceRefs[].id`/`concepts[].id` |
| `stateSummary` | object | 아니오 | `{show:true, variables:[...], note?}`. `variables`는 존재하는 변수 id |
| `reasonPrompt` | string | 아니오 | 이유 입력란 label 문구 |

## 5. stateModel · 상태 모델

```text
state = {
  variables: { <variableId>: 값 },
  derived:   { <derivedId>: outcome },
  view:      { <format별 viewKey>: 값 }
}
```

### 5.1 variables[]

`{id, label, type, initial, values?, min?, max?, step?, unit?}`

- `type`: `boolean | enum | number | set | string`
- `number`: `initial`은 숫자, `min`/`max`가 있으면 범위 안, `step > 0`
- `enum`: `values`는 비어 있지 않은 배열, `initial`은 그중 하나
- `boolean`: `initial`은 불리언
- `string`: `initial`은 문자열
- `set`: `initial`은 스칼라 배열. `values`가 있으면 `initial`은 그 부분집합
- 선언된 범위·enum 밖 값은 거부한다. `derived` 직접 쓰기는 거부한다.

### 5.2 derived[] 와 predicate DSL

`{id, label, rules:[{when, outcome}]}`

- 규칙은 나열 순서대로 평가해 **처음 참이 되는 규칙**의 `outcome`을 쓴다.
- `when`에 `{"op":"always"}` 기본 규칙이 하나 이상 없으면 `E_STATE_MODEL_NO_OUTCOME`.
- `outcome`: `{id, label, tone: "ok"|"blocked"|"warn"|"neutral", explain?}`.
- `explain`은 상태 설명이며 문제 정답을 포함하지 않는다.
- predicate 연산자(선언적, `eval` 금지):
  - `{op:"always"}`
  - `{op:"all", args:[...]}`, `{op:"any", args:[...]}`, `{op:"not", arg:...}`
  - `{op:"eq"|"gt"|"gte"|"lt"|"lte", var:"<variableId>", value:<literal>}`
  - `{op:"in", var:"<variableId>", values:[...]}`
  - `{op:"contains", var:"<variableId>", value:<literal>}`
  - `{op:"count", var:"<variableId>", gte?:number, lte?:number, eq?:number}`
- 선언되지 않은 변수 참조는 `E_WIDGET_BINDING`.

### 5.3 view 키 (형식별 고정)

| 형식 | view 키 | 초기값 | 단계가 바꾸는 것 |
|---|---|---|---|
| `process` | `activeStep` | `steps[0].id` | 노드(단계) 현재 강조 |
| `timeline` | `cursor` | 첫 timeline event id | 현재 시점 |
| `comparison` | `focusOption`, `focusCriterion` | 첫 option/criterion id | 선택 셀·기준 |
| `hierarchy` | `selectedNode`, `expanded` | 첫 root node id, `[root id]` | 선택·펼침 |
| `cycle` | `activeNode` | 첫 cycle node id | 활성 노드 |
| `worked_example` | `revealedStep` | `0` | 공개된 풀이 단계 수 |
| `state_transition` | 없음 | — | 도메인 변수·파생 outcome |
| `zone_board` | 없음 | — | 도메인 변수·파생 outcome |

### 5.4 steps[] 와 전이

`steps[]` 각 항목: `{id, title, narration, focus[], patch[]}`

- `focus[]`는 개념/변수/위젯 id를 참조한다. 존재하지 않으면 `E_WIDGET_BINDING`.
- `patch[]`는 `{target, value}`이며 `target`은 `var:<id>` 또는 `view:<key>`만 허용한다.
- `stepState(i)`는 초기 상태에 `steps[0..i]`의 patch를 순서대로 적용한 결과다(매번 초기 상태에서 결정적 재계산).
- 연속 단계(`i-1 → i`)의 `sceneDigest`가 같으면 `E_STEP_NO_STATE_CHANGE`.
- `state_transition`·`zone_board`는 연속 단계 사이에 **도메인 변수 또는 파생 outcome**이 달라져야 한다(view-only 변화 불가).
- `sceneDigest`는 `{variables, view, derived outcome id}`의 정규화 해시다.

### 5.5 전이 함수 (런타임 계약)

- `applyPatch(state, patch)` — 불변 갱신. `var:`/`view:`만 허용, 타입·범위 검증.
- `derive(state)` — `variables`만으로 파생 outcome 재계산(순환 금지).
- `applyAction(state, {var, value})` — 변수 변경 후 파생 재계산. `derived` 직접 쓰기·미선언 변수 거부.
- 상태는 JSON 직렬화 가능하고 `data-state-digest`로 노출된다.
- `step` / `pause` / `explore` 모드 전이는 `05-step-answer-ux.md` §2가 정본이다.

## 6. 금지 키와 정답 누출 금지

공개 스펙 어느 깊이에서든 아래 키가 있으면 `E_SCHEMA_ANSWER_LEAK`:

`answer`, `correct`, `correctIndex`, `correctAnswer`, `isCorrect`, `verdict`, `explanation`, `solution`, `modelAnswer`, `acceptedAnswers`, `grading`

- 렌더러는 스펙의 임의 HTML 속성을 통과시키지 않고 화이트리스트만 렌더링한다.
- 생성 HTML에 `data-correct`, `data-answer`, `data-verdict` 같은 정답 암시 속성을 만들지 않는다.
- `answerKeyFile` 내용은 HTML·HTTP 응답·정적 목록에 포함하지 않는다.
- 문제 글·힌트에 개념 예시 문장을 넣지 않는다(`E_QUESTION_EXAMPLE_LEAK`).
- 렌더 직후 스캔에서 금지 속성·외부 URL·정답 키 문자열이 발견되면 HTML을 쓰지 않는다.

## 7. 외부 URL·접근성 규칙

- `src`/`href`/`url()`/`@import` 또는 리소스로서의 `http(s)://` 참조는 `E_EXTERNAL_URL`. 근거 URL은 클릭 가능한 링크가 아니라 텍스트 인용으로만 표시한다.
- HTML은 `lang`, 고유 `<title>`, `<main>`, 제목 계층(h1→h2→h3), 실제 `<button>`/`<input>`/`<select>`, `<label for>`, `<fieldset><legend>`, `:focus-visible`, `aria-live`/`role="status"`, 색 비의존 텍스트 라벨, `prefers-reduced-motion` 정지를 기본 포함한다.
- `accessibility.keyboard` 또는 `reducedMotion`을 `false`로 끄려 하면 `E_A11Y_REQUIRED`.
- 텍스트 대비 기준: 본문 ≥ 4.5:1, 큰 텍스트·UI 상태/컴포넌트 경계 ≥ 3:1.

## 8. 오류 코드와 실패 정책

| 코드 | 조건 |
|---|---|
| `E_SCHEMA_REQUIRED` / `E_SCHEMA_TYPE` / `E_SCHEMA_ENUM` | 필수 필드·타입·enum 위반 |
| `E_SCHEMA_VERSION` | `specVersion` 불일치 |
| `E_SCHEMA_ID` | id 안전 패턴 위반 또는 중복 |
| `E_SCHEMA_TOPIC_MISMATCH` | `topic`이 현재 토픽 slug와 다름 |
| `E_SCHEMA_ANSWER_LEAK` | 공개 스펙에 금지 정답/해설/판정 키 또는 렌더 금지 속성 |
| `E_EXAMPLES_MIN` | 개념 예시 최소 수 미달 |
| `E_QUESTION_EXAMPLE_LEAK` | 문제 글·힌트에 예시 문장 복사 |
| `E_ROUTER_UNSUPPORTED_STRUCTURE` | `structure.type`이 8개 밖 |
| `E_ROUTER_FORMAT_MISMATCH` | 명시 `format`이 라우팅 결과와 불일치 |
| `E_ROUTER_PRIMARY_WIDGET_MISSING` | 형식의 필수 기본 위젯 없음 |
| `E_ROUTER_WIDGET_MISMATCH` | 위젯 type이 해당 형식 허용 목록 밖 |
| `E_WIDGET_BINDING` | 위젯·단계 `patch`·`focus`가 선언되지 않은 변수/파생/view를 참조 |
| `E_STATE_MODEL_NO_OUTCOME` | 파생 규칙에 `always` 기본 규칙 없음 |
| `E_STEP_NO_STATE_CHANGE` | 단계 적용 후 sceneDigest가 이전과 같음 |
| `E_EXTERNAL_URL` | 외부 URL 리소스 참조 |
| `E_A11Y_REQUIRED` | 접근성 필수값 끄기 또는 템플릿 필수 영역 누락 |
| `E_ANSWER_KEY_PATH` | `answerKeyFile`이 파일 이름 패턴 밖(경로 구분자·`..` 등) |
| `E_DECORATIVE_GRAPHIC` | `data-ref`가 스펙 id를 가리키지 않는 장식용 그래픽 요소 |

모든 오류는 exit code 비영(非零)과 `E_*` 코드·원인 필드를 출력하고 HTML을 쓰지 않는다.

## 9. 최소 예시 (형식 확인용, 가상)

전체 8개 형식 샘플은 `skills/study/examples/visual/<format>.spec.json`에 있다. 다음은 `state_transition`의 최소 골격이다.

```json
{
  "specVersion": "1.0",
  "lessonId": "summon-rules-demo",
  "topic": "yugioh",
  "title": "소환 가능 조건 실험",
  "language": "ko",
  "structure": {"type": "state_transition", "rationale": "덱·필드·제외 상태와 규칙에 따라 소환 가능/불가능 결과가 바뀐다."},
  "sourceRefs": [{"id": "s1", "label": "룰 요약", "kind": "textbook", "location": "sources/textbook.md", "verified": true}],
  "objectives": ["필드·덱 상태가 소환 가능 여부를 바꾸는 관계를 말할 수 있다."],
  "concepts": [{
    "id": "c1",
    "title": "소환 가능 조건",
    "explanation": "필드에 빈 자리가 있고 덱에 몬스터가 있으면 소환이 가능하다.",
    "sourceRefs": ["s1"],
    "examplesMode": "standard",
    "examples": {
      "good": [
        {"text": "빈 자리 1, 덱 몬스터 1 → 소환 가능", "reason": "두 조건을 모두 만족한다."},
        {"text": "빈 자리 2, 덱 몬스터 2 → 소환 가능", "reason": "필요한 조건을 모두 만족한다."}
      ],
      "wrong": [
        {"text": "필드가 가득 찼는데 소환 가능", "reason": "빈 자리가 없으면 소환할 수 없다."},
        {"text": "제외된 몬스터를 덱에 있는 것처럼 세면 소환 가능", "reason": "제외 영역과 덱은 다른 영역이다."}
      ]
    }
  }],
  "stateModel": {
    "variables": [
      {"id": "fieldSlots", "label": "필드 빈 자리", "type": "number", "initial": 1, "min": 0, "max": 2, "step": 1},
      {"id": "deckMonsters", "label": "덱 몬스터 수", "type": "number", "initial": 1, "min": 0, "max": 3, "step": 1}
    ],
    "derived": [{
      "id": "summonable",
      "label": "소환 가능 여부",
      "rules": [
        {"when": {"op": "all", "args": [
          {"op": "gte", "var": "fieldSlots", "value": 1},
          {"op": "gte", "var": "deckMonsters", "value": 1}
        ]}, "outcome": {"id": "possible", "label": "소환 가능", "tone": "ok", "explain": "필드에 빈 자리가 있고 덱에 몬스터가 있다."}},
        {"when": {"op": "always"}, "outcome": {"id": "blocked", "label": "소환 불가능", "tone": "blocked", "explain": "빈 자리나 덱 몬스터가 부족하다."}}
      ]
    }]
  },
  "steps": [
    {"id": "st1", "title": "빈 필드", "narration": "필드에 빈 자리가 2칸 있습니다.", "focus": ["fieldSlots"], "patch": [{"target": "var:fieldSlots", "value": 2}]},
    {"id": "st2", "title": "자리 부족", "narration": "필드가 가득 차면 소환할 수 없습니다.", "focus": ["fieldSlots"], "patch": [{"target": "var:fieldSlots", "value": 0}]}
  ],
  "widgets": [
    {"id": "board", "type": "state-board", "region": "scene", "label": "소환 필드 상태", "bind": {"variables": ["fieldSlots", "deckMonsters"], "derived": ["summonable"]}},
    {"id": "controls", "type": "rule-controls", "region": "controls", "label": "필드·덱 수 조절", "bind": {"variables": ["fieldSlots", "deckMonsters"], "derived": ["summonable"]}}
  ],
  "questions": [],
  "accessibility": {"keyboard": true, "reducedMotion": true}
}
```
