# 시각 설명 학습과학·형식 선택 정본

이 문서는 `docs/design/study-visual-modules/04-visual-core.md` §1·§4·§5.3·§7·§8을 구현 관점에서 정리한 정본이다. `check-visual.mjs`와 `render-lesson.mjs`는 이 원칙을 검사한다.

## 1. 핵심 원칙

1. **텍스트 나열이 아니라 이해 구조**: 설명 단위는 `lesson.spec.json` → 템플릿 → 렌더러를 거친 자체 완결형 HTML 시각 교재로 제공한다. 채팅에는 `끝·지금·다음`, HTML 파일 경로, 짧은 피드백, 질문 하나만 남긴다.
2. **스키마 우선**: 검증된 `lesson.spec`만 렌더링한다. 자유 HTML은 edulab preview 같은 보조 예외에만 남기고, 그 예외도 샌드박스 규칙을 따른다.
3. **결정적 형식 선택, 무음 대체 금지**: `structure.type`은 8개 중 하나이며 라우터가 고정 표로 형식을 결정한다. 미지원 구조·형식 불일치·위젯 불일치는 오류로 실패한다.
4. **장식용 그래픽 금지**: 모든 시각 요소는 관계·상태·절차 중 하나를 표현하고 `data-ref`로 스펙 id를 가리켜야 한다. 장식용 일러스트·의미 없는 아이콘·배경 패턴·로딩 장식·지속적 장식 애니메이션은 금지한다.
5. **정답 누출 금지**: 문제·힌트·원문·상태 표에는 정답·해설·정답 판정 문자열을 넣지 않는다. 정답 키는 `visual/<lessonId>.key.json`에만 둔다.
6. **외부 의존 없음**: 외부 CDN·폰트·이미지·스크립트·네트워크 요청과 API 키를 쓰지 않는다. 생성 HTML은 자체 완결형이다.
7. **접근성 내장**: 시맨틱 구조, label/fieldset/legend, 키보드 조작, 오류 텍스트, 대비/포커스, 모션 최소화를 템플릿·위젯 계약에 포함한다.
8. **기존 학습 규칙 보존**: 시도 먼저, 교재 방식 정답 문장 사전 숨김, 설명 단위별 좋은 예 2·잘못된 예 2(재설명 1+1 예외), 근거 태그, `[확인 안 됨]` 표시를 시각 교재에서도 유지한다.
9. **상태는 토픽 폴더에만**: 산출물은 `~/.study/<topic>/visual/`·`answers/`에 저장하고 스킬 폴더·저장소에 섞지 않는다.

## 2. 8개 형식과 주제 구조

| 형식 (`format`) | 어떤 주제 구조인가 | 필수(기본) 위젯 | 허용 위젯 | 단계가 바꾸는 상태 |
|---|---|---|---|---|
| `process` | 순서 있는 절차·알고리즘·프로토콜 | `step-flow` | `step-flow`, `parameter-explorer` | `view.activeStep` |
| `timeline` | 시간 순서가 핵심인 사건·역사·진행 | `timeline-board` | `timeline-board`, `parameter-explorer` | `view.cursor` |
| `comparison` | 둘 이상 대안을 기준별로 비교 | `comparison-matrix` | `comparison-matrix`, `parameter-explorer` | `view.focusOption`, `view.focusCriterion` |
| `hierarchy` | 포함·분류·상하 관계 | `hierarchy-tree` | `hierarchy-tree`, `parameter-explorer` | `view.selectedNode`, `view.expanded` |
| `state_transition` | 상태·규칙·파라미터에 따라 결과가 바뀜(소환 가능/불가능·합체/분해 등) | `state-board` + `rule-controls` | `state-board`, `rule-controls`, `parameter-explorer` | 도메인 `variables`·`derived` |
| `cycle` | 반복·순환·되돌아오는 고리 | `cycle-board` | `cycle-board`, `parameter-explorer` | `view.activeNode` |
| `worked_example` | 풀이 과정을 단계별로 보여 주는 예제 | `worked-example-stepper` | `worked-example-stepper`, `parameter-explorer` | `view.revealedStep`(+선택적 변수) |
| `zone_board` | 공간·영역 배치(존/자리/구역) | `zone-board` | `zone-board`, `rule-controls`, `parameter-explorer` | 도메인 `variables`(영역별 구성) |

- `parameter-explorer`는 모든 형식에 선택적으로 붙일 수 있지만 형식별 필수 위젯을 대체하지 못한다.
- `state_transition`·`zone_board`는 `view`만 바뀌는 단계를 허용하지 않는다. 연속 단계 사이에 도메인 변수 또는 파생 outcome이 달라지지 않으면 `E_STEP_NO_STATE_CHANGE`다.
- `format`이 명시되면 `structure.type`과 같아야 한다(1:1 정규 매핑).
- `structure.rationale`은 비어 있을 수 없다. 선택 근거를 스펙에 남긴다.

## 3. 라우터 규칙

1. 입력은 `structure.type`이며 8개 정확한 키만 허용한다. 별칭·유사어·부분 일치·확률적 추론으로 다른 형식을 고르지 않는다.
2. `format` 명시 시 불일치는 `E_ROUTER_FORMAT_MISMATCH`.
3. 형식별 필수 위젯이 없으면 `E_ROUTER_PRIMARY_WIDGET_MISSING`.
4. 허용 목록 밖 위젯은 `E_ROUTER_WIDGET_MISMATCH`.
5. 미지원 구조는 `E_ROUTER_UNSUPPORTED_STRUCTURE`로 실패하고 대체하지 않는다.

## 4. `step` / `pause` / `explore` 와 장면 동기화

- `step` 모드: 설명 단계와 장면이 동기화된다. `steps[i].patch`가 만든 `stepState(i)`가 위젯에 반영되고 `#step-title`·`#step-narration`이 같은 단계로 바뀐다. `focus[]` 요소에 `data-focus="true"` 강조가 적용된다.
- `pause` 모드: 자동 진행·애니메이션을 멈춘다. `runtime.autoplay` 기본은 꺼짐이다. 타이머·재촉·시간 압박을 만들지 않는다.
- `explore` 모드: 사용자가 위젯·규칙·파라미터를 직접 조작한다. `stepIndex`는 고정되고 조작에 따라 파생 outcome이 즉시 갱신된다. "단계로 돌아가기"는 `stepState(stepIndex)`를 다시 계산해 탐색 변경을 폐기한다.
- 상태 전이는 항상 초기 상태에서 결정적으로 재계산되므로 `prev`/`reset`/재열기 후 같은 단계는 같은 상태를 보인다.
- 모든 단계 상태는 `aria-live="polite"`로 알리고 키보드만으로 조작 가능해야 한다.

## 5. 학습과학 매핑 (D7)

| 근거 축 | 설계 요소 | 구현 컴포넌트 | 검증 |
|---|---|---|---|
| R7 조작 가능한 상태 실험 (transformer-explainer식) | `state-board` + `rule-controls` + `parameter-explorer`, 상태 변경 즉시 `derived` 재계산 | `assets/widgets/state-board.js`, `rule-controls.js`, `parameter-explorer.js` | `check-lesson` 상태 변화, `visual-state`, `state_change_updates_result_immediately` |
| R8 단계·장면 동기화 (tangible식) | `steps[].patch`가 장면 상태를 바꾸고 `step/pause/explore`가 같은 장면을 제어 | `assets/lesson-template.html`, `scripts/render-lesson.mjs` | `visual-step`, `step_changes_scene_state`, `pause_stops_autoplay`, `explore_manual_control_works` |
| R9 구조별 형식 선택 (visual-explanation-engine식) | `structure.type` → 8개 형식 라우터, 무음 대체 금지 | `scripts/render-lesson.mjs`, `scripts/check-visual.mjs` | `check-visual --router`, `eight_formats_routed`, `unsupported_structure_rejected` |
| R5 `lesson.spec → template → renderer` | 스키마 검증 통과 데이터만 공개 투영 렌더 | `scripts/render-lesson.mjs`, `scripts/check-visual.mjs`, `references/visual/lesson-schema.md` | `check-visual --schema`, `schema_validated_before_render`, `free_html_exception_only` |
| Mayer 멀티미디어 학습(멀티미디어·일관성·신호·분절·근접) | 장면+짧은 단계 설명, `focus[]` 강조(신호), `step/pause` 분절, 설명과 장면 인접 배치, 장식 제거(일관성) | `lesson-template.html`, `steps[].focus[]` | `decorative_graphics_absent`, `scene_description_synced`, `step_changes_scene_state` |
| 인지 부하 이론(CLT) | 한 화면에 하나의 주 표현(형식별 기본 위젯), 접힌 보조 영역, 단계 분할, 외부 자산 없음 | `lesson-template.html`, 형식별 허용 위젯 제한, 외부 요청 0 | `external_requests_zero`, `primary_widget_one` |
| Worked example | `worked-example-stepper`로 풀이 단계 공개, 개념 설명에 좋은 예 2·잘못된 예 2 유지 | `assets/widgets/worked-example-stepper.js`, `concepts[].examples` | `worked_example_steps_reveal`, `E_EXAMPLES_MIN` |
| Feedback | 채점·정답·이유·예시는 제출 후 별도 피드백 화면/파일에만 제공 | `scripts/study-ui.mjs`, `visual/feedback/*.html` | `answer_string_absent_before_submit`, `feedback_only_after_submit` |
| Retrieval(인출) | 문제를 피드백 전에 제시, 선택지·텍스트·`모름` 허용, 힌트는 방향만 | `questions[]`, `lesson-template.html` 문제 영역 | `visual-answer`, `hint_source_state_present` |
| 근거 게이트 | `sourceRefs[].verified:false`는 판정에 쓰지 않고 `[확인 안 됨]` 표시 | `lesson-schema.md`, 렌더러 근거 표시 | `unverified_not_used_for_judgment` |

> 위 용어는 `00-plan.md` D7이 지정한 근거 축 이름이며, 외부 문헌의 구체 수치·인용을 이 스펙이 주장하지 않는다.

## 6. 장식용 그래픽 금지 규칙

- 렌더링되는 모든 시각 요소는 `data-ref`로 스펙의 concept·state variable·derived outcome·step·sourceRef·widget id 중 하나를 가리킨다. 가리키는 대상이 없으면 `E_DECORATIVE_GRAPHIC`로 실패한다.
- 관계·상태·절차를 바꾸지 않는 요소(장식용 일러스트, 의미 없는 아이콘, 배경 패턴, 로딩 장식, 지속적 장식 애니메이션)는 금지한다.
- 템플릿·위젯·샘플 HTML은 `<img>`, `<svg>`, `<canvas>`를 사용하지 않는다. 상태 표현은 텍스트 라벨과 `data-ref`가 붙은 DOM 노드로 한다.
- 색만으로 상태를 전달하지 않는다. outcome은 항상 텍스트 라벨(`가능`/`불가능` 등)과 `tone`을 함께 표시한다.
- 애니메이션은 상태 전이를 보여 줄 때만 쓰고 `prefers-reduced-motion: reduce`에서 정지한다.
- `check-visual.mjs --schema`는 샘플 HTML마다 `data-ref` 대상이 스펙 id 집합에 있는지, 금지 태그·장식 패턴이 0건인지 검사한다.

## 7. 채팅과 HTML의 역할 분리

| 영역 | 채팅(에이전트) | 시각 교재 HTML |
|---|---|---|
| 설명 | `끝·지금·다음` 첫 줄, 파일 경로, 한 줄 안내 | 단계 설명, 장면, 개념·예시(좋은 예 2·잘못된 예 2) |
| 조작 | "HTML에서 2단계를 눌러 보세요" 같은 짧은 안내 | `step`/`pause`/`explore` 버튼, 위젯 조작, 상태 표시 |
| 문제 | 문제 발행 알림, 짧은 질문 하나 | 문제·상태 표·원문·힌트·입력·제출 UI (정답 없음) |
| 채점·피드백 | 짧은 피드백 요약 + 피드백 HTML 경로 + 다음 질문 하나 | 별도 `feedback/<...>.html`에 정답·이유·예시·고쳐 쓰기 안내 |
| 기록 | 기존 `study.mjs` 명령·`plan.md` 갱신 | 런타임 상태만 보유, 파일에 학습 기록을 직접 쓰지 않음 |

## 8. 접근성 기준 (요약)

| 항목 | 규칙 |
|---|---|
| 문서 구조 | 스펙 `language`를 `html lang`에 사용, 고유 `<title>`, `<main>`, 제목 계층(h1→h2→h3), 문제별 `<article>`·`aria-labelledby` |
| 조작 요소 | 실제 `<button>`/`<input>`/`<select>`, 모든 조작에 `<label for>` 또는 접근 가능한 이름, 선택 그룹은 `<fieldset><legend>` |
| 키보드 | Tab 순서 논리적, Enter/Space 동작, 드래그 전용 금지(대체 버튼/선택), 키보드 트랩 없음 |
| 포커스 | `:focus-visible` 표시를 제거하지 않음, 오류 시 첫 오류 필드로 포커스 이동 |
| 오류·상태 알림 | 오류 텍스트 `aria-describedby`·`aria-invalid`, 단계 변경·파생 outcome·제출 결과 `aria-live="polite"`/`role="status"` |
| 의미 전달 | 색만으로 구분하지 않고 텍스트 라벨·`aria` 상태 병행, 그래픽에는 텍스트 요약 |
| 대비 | 본문 ≥ 4.5:1, 큰 텍스트(18pt 이상 또는 14pt bold 이상)·UI 상태/컴포넌트 경계 ≥ 3:1 |
| 모션 | `prefers-reduced-motion: reduce`에서 비필수 애니메이션·자동 진행 정지 |
| 초심자 용어 | 처음 나오는 용어는 같은 화면에서 짧게 풀어 쓰고, 문제 글에서는 답을 드러내지 않는 범위에서 소개 |

## 9. 보안·외부 의존 금지 (코어 범위)

- 생성 HTML 메타 CSP: `default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'; object-src 'none'`.
- 정적 HTML은 외부 CDN·폰트·이미지·스크립트 요청이 0건이어야 한다. 위젯 런타임은 `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `sendBeacon`, `eval`, `new Function`, `document.write`, `innerHTML`을 쓰지 않는다.
- API 키·비밀값을 스펙·HTML·로그에 넣지 않는다. 로컬 답안 서버(`study-ui.mjs`)는 `127.0.0.1` 바인딩·세션 토큰·1회용 nonce·경로 방어를 따른다(`05-step-answer-ux.md` §6 정본).
