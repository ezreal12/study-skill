# 시각 코어 검사 정본 (`check-visual.mjs`)

이 문서는 `skills/study/scripts/check-visual.mjs`의 검사 항목과 판정 기준이다. 근거는 `docs/design/study-visual-modules/04-visual-core.md` §3.5·§4.2·§5.3·§8·§10, `05-step-answer-ux.md` §6.4, `06-verification-e2e.md` §2·§4다.

## 1. 실행 명령

```powershell
node skills/study/scripts/check-visual.mjs --schema
node skills/study/scripts/check-visual.mjs --router
node skills/study/scripts/check-visual.mjs --schema --router
```

- 두 플래그 모두 exit 0이어야 I5(`--schema`)·I6(`--router`)를 만족한다.
- 실패 시 exit 1 이상과 `FAIL <code/check>: <사유>`를 출력한다.
- 외부 패키지·네트워크·npm 설치는 사용하지 않는다. Node 표준 모듈만 쓴다.

## 2. `--schema` 검사 항목 (R2·R5·R7·R9, I5)

1. **필수 산출물 존재**
   - `references/visual/{lesson-schema,pedagogy,widgets,check}.md` 4개
   - `assets/lesson-template.html`
   - `assets/widgets/<type>.js` 10종(step-flow, timeline-board, comparison-matrix, hierarchy-tree, state-board, rule-controls, cycle-board, worked-example-stepper, zone-board, parameter-explorer)
   - `scripts/render-lesson.mjs`, `scripts/check-visual.mjs`
   - `examples/visual/<format>.spec.json` 8개와 렌더된 `<format>.html` 8개
2. **스키마 검증** — `examples/visual/*.spec.json` 8개 모두 `validateLessonSpec` 통과:
   - 필수 필드·타입·enum, `specVersion === "1.0"`, id 안전 패턴·중복 0
   - 개념 예시 최소 수(`standard` 2+2, `reexplain` 1+1)
   - 공개 스펙 금지 정답/해설/판정 키 0 (`E_SCHEMA_ANSWER_LEAK`)
   - `answerKeyFile` 파일 이름 패턴·경로 구분자/`..` 거부 (`E_ANSWER_KEY_PATH`)
   - 문제 글·힌트에 개념 예시 문장 복사 0 (`E_QUESTION_EXAMPLE_LEAK`)
   - 외부 URL 리소스 참조 0 (`E_EXTERNAL_URL`)
   - 접근성 필수값 끄기 0 (`E_A11Y_REQUIRED`)
   - 상태 모델 기본(`always`) 규칙 존재 (`E_STATE_MODEL_NO_OUTCOME`)
   - 위젯·단계 `patch`·`focus`·predicate 변수 참조 유효 (`E_WIDGET_BINDING`)
   - 연속 단계 `sceneDigest` 변화 (`E_STEP_NO_STATE_CHANGE`); `state_transition`·`zone_board`는 변수/파생 변화 필수
3. **형식 라우터** — 8개 샘플 각각 `structure.type → format`, 필수 위젯 1개 이상, 허용 위젯만 사용.
4. **렌더러 실행** — 검증 통과한 spec만 `render-lesson.mjs`를 통해 `examples/visual/<format>.html`로 렌더한다(원자적 쓰기, 공개 투영 화이트리스트).
5. **생성 HTML 사후 검사**
   - 외부 요청·CDN 0: `<script src>`, `<link href>`, `<img>`, `<iframe>`, `@import`, `url(`, `http(s)://` 리소스 참조 0
   - 정답 누출 0: `data-correct`, `data-answer`, `data-verdict` 등 정답 암시 속성 0, 공개 JSON에 `answerKeyFile`·금지 키 없음
   - 장식용 그래픽 0 (`E_DECORATIVE_GRAPHIC`): `<img>`/`<svg>`/`<canvas>` 0, 모든 `data-ref`가 스펙 id 집합에 존재, `data-ref` 없는 시각 요소 0
   - 접근성 구조: `<html lang>`, `<title>`, `<main>`, `<h1>`, `<h2>`, `aria-live`/`role="status"`, `:focus-visible`, `prefers-reduced-motion`
   - DOM 계약: `data-lesson-id`, `data-mode`, `data-step-index`, `data-step-id`, `data-state-digest`, `data-derived-outcome`, `data-action` 7종(prev/next/pause/resume/explore/return-to-step/reset), `#step-title`, `#step-narration`
   - CSP 메타 정책 존재
6. **위젯·템플릿 정적 검사**
   - 위젯 10개 모두 `window.StudyWidgets` 등록, `data-widget-id`/`data-widget-type`, `data-ref` 사용
   - 금지 API 토큰 0: `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `sendBeacon`, `eval`, `new Function`, `document.write`, `innerHTML`
   - 외부 URL·CDN 0, `<img>`/`<svg>`/`<canvas>` 0
7. **음성 자기검사** — 아래 고장 fixture가 실제 오류 코드를 내는지 in-memory로 확인한다.
   - `E_SCHEMA_VERSION`, `E_SCHEMA_ID`, `E_SCHEMA_REQUIRED`, `E_SCHEMA_ANSWER_LEAK`, `E_EXAMPLES_MIN`, `E_QUESTION_EXAMPLE_LEAK`, `E_EXTERNAL_URL`, `E_A11Y_REQUIRED`, `E_ANSWER_KEY_PATH`, `E_STATE_MODEL_NO_OUTCOME`, `E_STEP_NO_STATE_CHANGE`, `E_WIDGET_BINDING`, `E_DECORATIVE_GRAPHIC`

## 3. `--router` 검사 항목 (R9, I6)

1. 8개 형식(`process`, `timeline`, `comparison`, `hierarchy`, `state_transition`, `cycle`, `worked_example`, `zone_board`) 각각 기대 `format`·필수 위젯·허용 위젯 표와 일치.
2. 8개 샘플 spec이 각각 해당 형식으로 라우팅되고 필수 기본 위젯을 포함.
3. 미지원 구조(예: `unknown_structure`) → 비영 exit + `E_ROUTER_UNSUPPORTED_STRUCTURE` (대체 금지).
4. `process`에 `state-board`만 있는 잘못된 위젯 조합 → `E_ROUTER_PRIMARY_WIDGET_MISSING` 및 `E_ROUTER_WIDGET_MISMATCH`.
5. `format` 불일치 → `E_ROUTER_FORMAT_MISMATCH`.
6. `state_transition`에서 `rule-controls` 누락 → `E_ROUTER_PRIMARY_WIDGET_MISSING`.
7. 8개 샘플 HTML(`examples/visual/<format>.html`)이 존재하고 `data-lesson-id`를 포함.
8. 렌더러 `render-lesson.mjs`의 단일 spec CLI가 검증 실패 시 HTML을 쓰지 않고 비영 exit하는지 확인.

## 4. 렌더러 `render-lesson.mjs` 계약

```powershell
node skills/study/scripts/render-lesson.mjs --spec <lesson.spec.json> --out <lesson.html> [--topic <slug>]
```

- 스키마 + 라우터 + 상태 전이 검증을 모두 통과해야 렌더한다.
- 실패 시 `ERROR <E_CODE>: <path> <message>`를 출력하고 exit 1, 출력 HTML을 쓰지 않는다.
- 성공 시 `OK render: <out> ...`를 출력하고 exit 0.
- 쓰기는 같은 디렉터리 임시 파일에 UTF-8로 쓴 뒤 rename하는 원자적 방식이다.
- 공개 투영(whitelist)만 템플릿에 주입하며 `answerKeyFile`·정답 키 파일은 읽지 않는다.
- 템플릿의 자리표시자(`{{LANG}}`, `{{TITLE}}`, `{{LESSON_JSON}}`, `{{WIDGETS_JS}}` 등)를 치환하고, 사용된 위젯 JS만 인라인한다.

## 5. 후속 검사와의 연결

- `scripts/check-lesson.mjs`(iw05): 생성 HTML을 브라우저에서 열어 `step/pause/explore` 상태 변화·조작·콘솔 에러 0·외부 요청 0·접근성·정답 미노출·`decorative_graphics_absent`를 검사한다.
- `scripts/test-answer-flow.mjs`(iw05): 답안 제출 → `answers/*.json`·정답 키 비제공·서버 보안·`answer_string_absent_before_submit` 검사.
- `scripts/test-negative-cases.mjs`(iw07): NEG-01~08 고장 fixture에서 이 스크립트와 후속 검사가 실제로 비영 exit·기대 오류 코드를 내는지 확인한다.

## 6. 판정 출력 예시

```text
OK schema: docs=4/4 template=1/1 widgets=10/10
OK schema: sample process spec=examples/visual/process.spec.json html=examples/visual/process.html
...
CHECKS schema=on router=off
RESULT: PASS
EXIT=0
```

실패 시:

```text
FAIL E_ROUTER_UNSUPPORTED_STRUCTURE: examples/... structure.type=unknown_structure
RESULT: FAIL
EXIT=1
```
