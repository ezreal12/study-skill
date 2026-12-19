# 시각 위젯 10종 계약 정본

이 문서는 `skills/study/assets/widgets/<type>.js` 10개 위젯의 계약이다. 근거는 `docs/design/study-visual-modules/04-visual-core.md` §5·§6·§8.2와 `05-step-answer-ux.md` §2·§3·§7이다.

## 1. 공통 계약

- 각 위젯은 `assets/widgets/<type>.js`에 독립 모듈로 두고, 렌더 결과는 템플릿에 인라인된다(외부 스크립트 요청 없음).
- 위젯 파일은 `window.StudyWidgets['<type>'] = function mount(ctx) { ... }` 형태로 등록한다.
- `ctx`는 `{root, spec, widget, store, ui, requestPause}`를 제공한다.
- 상태의 단일 진실 원천은 `stateModel` 인스턴스(`store`)다. 위젯은 자기 DOM을 상태 저장소로 쓰지 않고 `store.subscribe(fn)`/`store.setVariable`/`store.setView`로만 갱신한다.
- 금지 API(정적 스캔 대상): `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `sendBeacon`, `eval`, `new Function`, `document.write`, `innerHTML`. 텍스트는 `textContent`로 주입한다.
- 모든 조작 요소는 실제 `<button>`/`<input>`/`<select>`이며 키보드로 동작한다.
- 시각 요소(노드·셀·영역·상태)는 `data-ref="<스펙 id>"`와 접근 가능한 텍스트(버튼 label, `<title>` 대체 텍스트, aria-label)를 가진다. 장식용 그래픽은 렌더하지 않는다.
- 모든 위젯은 루트에 `data-widget-id`, `data-widget-type`을 노출한다.
- 색만으로 상태를 전달하지 않는다. outcome은 텍스트 라벨과 `tone`을 함께 표시한다.
- `<img>`, `<svg>`, `<canvas>`를 사용하지 않는다. 시각 표현은 텍스트 라벨과 `data-ref`가 붙은 DOM 요소로 한다.

## 2. 위젯 목록 (10종)

| # | `type` | 허용 형식 | 무엇을 보여 주는가 | 상태 바인딩 (`bind`) | 상호작용 | 접근성 | 주요 검증 |
|---|---|---|---|---|---|---|---|
| 1 | `step-flow` | `process` | 절차의 순서 있는 노드와 현재 단계 강조. 각 노드는 `steps[].id`에 대응 | `view: ["activeStep"]` | 노드 버튼 클릭/Enter, 이전·다음 | 현재 노드 `aria-current="step"`, 버튼 label | 단계 진행 시 강조·설명 변경 |
| 2 | `timeline-board` | `timeline` | 시간축 위 사건 노드와 현재 커서, 사건 상세 | `view: ["cursor"]` | 사건 버튼/방향키로 커서 이동 | 시간 순서 목록 + `aria-current`, 상세 `aria-live` | 커서 이동 시 상세·강조 변경 |
| 3 | `comparison-matrix` | `comparison` | 기준(행) × 대안(열) 표, 선택 셀·기준 강조 | `view: ["focusOption","focusCriterion"]` | 셀/헤더 버튼 선택 | 실제 `<table>`/`th scope` + 선택 버튼 | 선택 변경 시 셀 강조·상세 변경 |
| 4 | `hierarchy-tree` | `hierarchy` | 부모-자식 트리, 펼침/선택 노드와 관계 설명 | `view: ["selectedNode","expanded"]` | 노드 선택, 펼침/접기 버튼 | 중첩 목록 + 버튼, `aria-expanded` | 펼침/선택 변경·`aria-expanded` 반영 |
| 5 | `state-board` | `state_transition` | 엔티티·영역·파생 결과(가능/불가능·합체/분해 등) 보드. 결과 문구를 색과 별도로 텍스트 표시 | `variables`, `derived` | 위젯 버튼으로 수치·토글 변경, 결과 즉시 표시 | 영역별 `role="group"`+label, 결과 `aria-live="polite"`, 색 비의존 | 입력 변경 즉시 파생 outcome 텍스트·`data-derived-outcome` 변경 |
| 6 | `rule-controls` | `state_transition`, `zone_board` | 규칙·조건 토글/선택(슬라이더·체크박스·선택 상자) | `variables`, `derived` | 슬라이더·체크박스·선택 | `<fieldset><legend>`, `<label for>`, `aria-pressed`/`aria-checked` | 조작 후 변수·파생 outcome 변경 |
| 7 | `cycle-board` | `cycle` | 순환 노드와 방향 엣지(각 엣지에 조건 라벨), 활성 노드 | `view: ["activeNode"]` | 다음/이전 노드, 일시정지 | 노드 목록 버튼, 방향·조건 텍스트, `aria-current` | 활성 노드·설명 변경, `pause` 시 자동 진행 정지 |
| 8 | `worked-example-stepper` | `worked_example` | 문제 + 풀이 하위 단계 공개. 파라미터 변경 시 값 재계산 | `view: ["revealedStep"]` (+선택적 `variables`) | 풀이 단계 공개 버튼 | 단계 제목·내용 헤딩 구조, 공개 상태 텍스트 | 공개 단계 진행·파라미터 변화 반영 |
| 9 | `zone-board` | `zone_board` | 이름 있는 영역들(예: 덱/필드/제외)에 엔티티가 놓인 구성 | `variables` | 영역별 +/- 버튼(드래그 전용 금지) | 영역 `role="group"`+label, 버튼 label, 개수 텍스트 | 영역 이동 시 구성·파생/개수 변경 |
| 10 | `parameter-explorer` | 모든 형식(선택) | 수치·파라미터 슬라이더/스테퍼와 즉시 재계산된 결과 | `variables`, `derived` | 슬라이더·스테퍼·키보드 화살표 | `<label for>`, 값 텍스트, 결과 텍스트 | 파라미터 변경 즉시 파생 결과 변경 |

총 10종으로 D6의 "7개 이상 위젯"을 만족한다.

## 3. `bind` 계약

```json
"bind": {
  "variables": ["fieldSlots", "deckMonsters"],
  "derived": ["summonable"],
  "view": ["activeStep"]
}
```

- `variables[]`는 `stateModel.variables[].id`만 참조한다.
- `derived[]`는 `stateModel.derived[].id`만 참조한다.
- `view[]`는 해당 형식의 고정 view 키만 참조한다(`lesson-schema.md` §5.3). `state_transition`·`zone_board`는 view를 쓰지 않는다.
- 위젯 타입별 필수 bind:
  - `step-flow`: `view`에 `activeStep`
  - `timeline-board`: `view`에 `cursor`
  - `comparison-matrix`: `view`에 `focusOption`, `focusCriterion`
  - `hierarchy-tree`: `view`에 `selectedNode`, `expanded`
  - `state-board`: `variables` 1개 이상
  - `rule-controls`: `variables` 1개 이상
  - `cycle-board`: `view`에 `activeNode`
  - `worked-example-stepper`: `view`에 `revealedStep`
  - `zone-board`: `variables` 1개 이상, `zones[].variable`이 모두 bind에 포함
  - `parameter-explorer`: `variables` 1개 이상
- 미선언 참조는 `E_WIDGET_BINDING`.

## 4. `props` 계약 (형식별)

`props`는 객체이며 아래 필수 필드를 가진다. 추가 키는 `E_SCHEMA_ANSWER_LEAK`·`E_EXTERNAL_URL` 규칙을 따른다.

| 위젯 | props 필수/허용 |
|---|---|
| `step-flow` | 선택 `{orientation?: "horizontal"\|"vertical"}` |
| `timeline-board` | `events: [{id, label, when?, detail?}]` (1개 이상) |
| `comparison-matrix` | `criteria: [{id, label}]`, `options: [{id, label}]`, `cells: [{criterion, option, text}]` (모든 criterion×option 쌍 포함) |
| `hierarchy-tree` | `nodes: [{id, parent: string\|null, label, detail?}]` (1개 이상, root 1개 이상, parent는 존재하는 노드) |
| `state-board` | 선택 `{boardTitle?: string}` |
| `rule-controls` | 선택 `{legend?: string}` |
| `cycle-board` | `nodes: [{id, label, detail?}]`, 선택 `edges: [{from, to, label}]` (from/to는 존재하는 노드) |
| `worked-example-stepper` | `problem: string`, `substeps: [{id, title, detail}]` (1개 이상) |
| `zone-board` | `zones: [{id, label, variable}]` (1개 이상, variable은 존재하는 변수) |
| `parameter-explorer` | 선택 `{legend?: string}` |

### 4.1 텍스트 보간

`worked-example-stepper`의 `problem`·`substeps[].detail`과 위젯 텍스트는 `{{varId}}` 자리표시자를 현재 변수 값으로 치환할 수 있다. 수식 평가·`eval`은 지원하지 않는다. 단계 patch와 변수 변경으로 값이 바뀌면 표시가 즉시 재계산된다.

## 5. 상태 모델 런타임 계약

- 초기 상태: `initialState = {variables: 각 변수의 initial, view: 형식별 초기 view}`. `derive`는 매번 `variables`만으로 계산한다.
- `stepState(i)`: 초기 상태에서 `steps[0..i]`의 patch를 순서대로 적용한 결과(결정적 재계산). `prev`/`reset`/재열기 후 같은 단계는 같은 상태다.
- `store.getState()`는 `{variables, view, derived}`를 돌려주고 `store.subscribe(fn)`로 변경을 구독한다.
- `store.setVariable(id, value)`는 타입·범위를 검증하고 `derived`를 즉시 재계산한다. 선언되지 않은 변수·`derived` 직접 쓰기는 거부한다.
- `store.setView(key, value)`는 형식 view 키만 허용한다.
- `store.requestStepId(id)`는 `process`의 `step-flow`에서 단계 점프에 쓴다. `explore` 모드에서는 view만 바꾼다.
- 위젯 조작은 `explore`에서 직접 조작 흐름을 탄다. step/paused에서 위젯을 조작하면 런타임이 `explore` 모드로 전환하고 배너를 알린다(단계 설명과 장면이 어긋난 상태를 step 모드로 두지 않기 위함).
- 상태 다이제스트: `{variables, view, derived: {<id>: <outcome.id>}}`의 정규화 문자열의 FNV-1a 32비트 hex. `<main data-state-digest>`에 노출한다.
- 파생 outcome은 `<main data-derived-outcome="<첫 derived outcome.id>">`와 outcome 요소의 `data-outcome-id`·텍스트로 노출한다.

## 6. 접근성·장식 금지 (위젯별)

- 모든 시각 요소에 `data-ref`를 붙이고, 그 값은 스펙 id 집합(개념·변수·파생·단계·근거·위젯·props 항목 id)에 존재해야 한다.
- 조작 컨트롤은 `label for` 또는 `aria-label`을 가진다. 선택 그룹은 `<fieldset><legend>`.
- 현재/선택 상태는 `aria-current`, `aria-pressed`, `aria-checked`, `aria-expanded`로 노출한다.
- 결과·상세·공개 상태는 `aria-live="polite"` 또는 `role="status"`로 알린다.
- `<button>`은 기본 `type="button"`을 명시하고 Enter/Space로 동작한다. 드래그 전용 조작은 두지 않는다.
- `:focus-visible` 표시 유지, `prefers-reduced-motion`에서 CSS/JS 애니메이션과 자동 진행 정지.
- 색만으로 의미를 전달하지 않는다: outcome 라벨·개수·상태 텍스트를 항상 함께 표시한다.
- `<img>`, `<svg>`, `<canvas>`, 배경 패턴, 로딩 장식 금지.
