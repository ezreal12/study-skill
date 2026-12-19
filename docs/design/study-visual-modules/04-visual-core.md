# 시각 설명 코어 설계 (`lesson.spec` → 형식 선택 → 위젯 → 상태 모델)

- 작성: w05 (2026-12-16), VS Run 1 설계 단계
- 상태: 설계 문서 (Run 1). 이 문서는 구현 파일을 만들거나 수정하지 않는다(`00-plan.md` §5.5, R13).
- 요구사항: R2, R3, R5, R7, R8, R9, R11 / 설계 검수 D6, D7, D8, D9
- 관련 문서: [00-plan](./00-plan.md) · [00-requirements](./00-requirements.md) · [05-step-answer-ux](./05-step-answer-ux.md) · [06-verification-e2e](./06-verification-e2e.md) · [07-migration-install-risk](./07-migration-install-risk.md)

## 0. 읽은 실제 파일 (근거)

| 파일:줄 | 확인한 내용 |
|---|---|
| `docs/design/study-visual-modules/00-plan.md:85-98` | R2~R5, R7~R9, R11의 수용 기준 |
| `docs/design/study-visual-modules/00-plan.md:190-193` | D6(스키마·8형식·7+위젯·상태 전이·답안 JSON·정답 누출 금지·접근성·서버 보안), D7(학습과학 매핑·장식 금지), D8(`visual/`·`answers/`), D9(127.0.0.1·토큰/nonce·traversal·CSP·CDN 금지·키 금지) |
| `docs/design/study-visual-modules/00-plan.md:228-278` | Run 2 구현 산출물 트리(`references/visual/*`, `assets/lesson-template.html`, `assets/widgets/`, `scripts/render-lesson.mjs`, `scripts/check-visual.mjs`, `scripts/study-ui.mjs` 등) |
| `docs/design/study-visual-modules/00-plan.md:358-361` | 신규 E2E `visual-lesson`, `visual-state`, `visual-step`, `visual-answer` |
| `docs/design/study-visual-modules/00-plan.md:434-455` | 시각 설명 코어 원칙(§8.3)과 답안 로컬 서버 원칙(§8.4) |
| `docs/design/study-visual-modules/00-requirements.md:48-132` | R2~R5, R7~R9 수용 기준과 검증 방법 |
| `docs/design/study-visual-modules/requirements-traceability.json:220-313` | R7~R9의 `design_verifiers`·`assertions`·`negative_tests` |
| `skills/study/SKILL.md:30-58` | 한 턴 한 질문·`모름`/`추천`, 시도 먼저, 교재 방식의 정답 문장 사전 숨김, 근거 태그, 설명 단위별 좋은 예 2·잘못된 예 2 |
| `skills/study/SKILL.md:165-196` | 전체 지도 → 장면 → 예외, 교재 방식 흐름·상황 문제·진행 표시 |
| `skills/study/references/textbook.md:71-134` | 교재 흐름, 상황 문제(상태·조건 표, 원문, 예시 금지), 채점 순서 |
| `skills/study/references/textbook.md:55-65` | 수업 전 관문(근거 게이트), 교재 파일 저장 위치, 검증 기록 |
| `skills/study/references/records.md:14-24` | `STUDY_HOME`/`~/.study/`, `topic.dir` 사용, 스크립트 전용 파일 구분 |
| `skills/study/references/records.md:321` | `plan.md`의 `## 지도` 개념 상태(들음/말해 봄/흔들림/미확인/확인) |
| `docs/skill/study-contract.md:39-57` | 기능 번호 1~19·21·22, 한 턴 한 질문, 피드백·예시 규칙 |
| `docs/skill/study-contract.md:101-143` | 저장 위치, 고정 `study.mjs` CLI·로그 타입(새 명령·로그 타입 금지), slug 안전성 |
| `skills/study/scripts/study.mjs:30-37,60,76-80` | `STUDY_NOW`, `STUDY_HOME` 기본값, 원자적 쓰기 패턴 |
| `skills/study/references/tools.md:13-27` | 선택지 2~4개 + 자유 입력 + `모름`/`추천`, 무응답 처리 |

> 학습과학 용어(Mayer, CLT, worked example, feedback, retrieval)는 `00-plan.md` §5.4 D7이 지정한 근거 축 이름이다. 이 문서는 외부 문헌의 구체 수치·인용을 주장하지 않고, 각 축을 이 저장소의 어떤 설계 요소·검증 조건에 연결하는지만 기록한다.

## 1. 범위와 원칙

시각 설명 코어는 설명 단위를 텍스트가 아닌 **조작 가능한 자체 완결형 HTML**로 만들기 위한 스키마·렌더러·위젯·상태 모델의 설계다(`00-plan.md:17,48-54`).

원칙:

1. **스키마 우선**: `lesson.spec.json` → 스키마 검증 → 형식 라우팅 → `render-lesson.mjs` → HTML. 검증되지 않은 데이터는 렌더링하지 않는다(R5, `00-plan.md:88`).
2. **자유 HTML은 보조 예외**: 시각 코어의 기본 경로는 `lesson.spec` 기반 렌더링이다. 자유 HTML은 edulab preview 등 어댑터 예외에만 남기고, 해당 예외도 샌드박스 규칙을 따른다(상세는 `03-edulab-integration.md`, 여기서는 §5.3·§8과 [05-step-answer-ux](./05-step-answer-ux.md) §6만 정의).
3. **결정적 형식 선택, 무음 대체 금지**: 8개 형식 중 하나가 주제 구조에서 결정된다. 미지원 구조·형식 불일치·위젯 불일치는 오류로 실패한다(R9, `00-requirements.md:124-132`).
4. **장식용 그래픽 금지**: 모든 시각 요소는 관계·상태·절차 중 하나를 표현하고 스펙의 id에 매핑되어야 한다(`00-plan.md:445`).
5. **정답 누출 금지**: 문제·힌트·원문 영역에는 정답·해설·정답 판정 문자열을 넣지 않는다. 정답 키는 별도 파일이며 렌더러·브라우저에 전달하지 않는다(R3, `00-plan.md:453`).
6. **외부 의존 없음**: 생성 HTML은 외부 CDN·폰트·이미지·스크립트·네트워크 요청이 없고 API 키를 쓰지 않는다(R11, `00-plan.md:443`).
7. **접근성 내장**: 시맨틱 구조, label/fieldset/legend, 키보드 조작, 오류 텍스트, 대비/포커스, 모션 최소화는 템플릿·위젯 계약의 필수 조건이다(`00-plan.md:444`).
8. **기존 학습 규칙 보존**: 시각 교재도 기존 study의 학습법(시도/설명 순서, 예시 2+2, 근거 태그, 교재 방식, 기록 형식)을 약화하지 않는다(R1, `00-requirements.md:34-46`).
9. **토픽 상태는 토픽 폴더에만**: 산출물은 `~/.study/<topic>/visual/`에 저장하고 스킬 폴더나 저장소에 섞지 않는다(`00-plan.md:405`).

## 2. 컴포넌트와 데이터 흐름

### 2.1 구현 예정 파일 (Run 2, 쓰기 범위 밖)

| 경로 (`00-plan.md:228-278` 기준) | 책임 |
|---|---|
| `skills/study/references/visual/lesson-schema.md` | `lesson.spec` 필드·검증 규칙·오류 코드 정본 |
| `skills/study/references/visual/pedagogy.md` | 학습과학 매핑, 장식 금지, 채팅/HTML 역할 분리 |
| `skills/study/references/visual/widgets.md` | 10개 위젯 계약·바인딩·접근성·허용 형식 |
| `skills/study/references/visual/check.md` | `check-visual.mjs`·`check-lesson.mjs` 검사 항목과 판정 |
| `skills/study/assets/lesson-template.html` | 셸 템플릿(헤더·장면·단계·문제·상태 영역, CSP/접근성 기본 구조) |
| `skills/study/assets/widgets/<type>.js` | 위젯 10종 런타임(네트워크 없음, 선언적 상태만 사용) |
| `skills/study/scripts/render-lesson.mjs` | spec 검증·라우팅 호출·공개 투영·자체 완결형 HTML 원자적 쓰기 |
| `skills/study/scripts/check-visual.mjs` | `--schema`, `--router` 검사 |
| `skills/study/scripts/check-lesson.mjs` | 생성 HTML의 단계/상태/접근성/정답 미노출/외부 요청 검사(상세는 05) |
| `skills/study/scripts/study-ui.mjs`, `test-answer-flow.mjs` | 답안 로컬 서버·답안 흐름 검사(상세는 05) |

### 2.2 파이프라인

```text
~/.study/<topic>/visual/<lessonId>.spec.json     (공개 스펙, 정답 키 없음)
  → check-visual --schema  : 필수 필드·타입·id 안전성·금지 키·예시 최소 수 검증 (실패 시 HTML 미생성)
  → router                 : structure.type → format 결정, 위젯 호환성·필수 위젯 검증 (무음 대체 금지)
  → render-lesson.mjs      : 공개 투영(whitelist)만 템플릿에 주입, 위젯/스타일 인라인화
  → ~/.study/<topic>/visual/<lessonId>.html       (정답 없는 자체 완결형 HTML)
  → 후속 검사               : 외부 URL/네트워크 참조 0, 정답 문자열 미노출, 접근성 구조, 단계별 상태 변화
```

- `~/.study/<topic>/visual/<lessonId>.key.json`은 **정답 키·해설 초안**이며 렌더러가 읽지 않고, HTML·`study-ui.mjs` 응답·정적 파일 목록 어디에도 포함하지 않는다(§8, 05 보안 절).
- 렌더링 실패는 fail-closed다: 기존 HTML을 부분 덮어쓰지 않고 임시 파일에 쓴 뒤 성공한 경우에만 rename한다(`skills/study/scripts/study.mjs:76-80`의 원자적 쓰기 패턴을 그대로 따른다).
- 토픽 폴더 경로는 `study.mjs status --topic <slug>`가 돌려준 `dir`을 기준으로 잡는다(`records.md:24`). 경로를 추측해 만들지 않는다.

## 3. `lesson.spec` 스키마

정본은 Run 2에서 `references/visual/lesson-schema.md`에 같은 내용으로 구현한다. 아래 표가 이 설계의 계약이다.

### 3.1 최상위 필드

| 필드 | 타입 | 필수 | 규칙 |
|---|---|---|---|
| `specVersion` | string | 예 | `"1.0"` 고정. 다르면 `E_SCHEMA_VERSION` |
| `lessonId` | string | 예 | `^[a-z0-9][a-z0-9_-]{0,48}$` (파일 이름·DOM id 안전). 위반 `E_SCHEMA_ID` |
| `topic` | string | 예 | 현재 토픽 slug와 일치. 다르면 `E_SCHEMA_TOPIC_MISMATCH` (교차 토픽 파일 쓰기 방지) |
| `title` | string | 예 | 비어 있지 않은 1줄, 길이 상한 200자 |
| `language` | string | 아니오 | 기본 `"ko"`. HTML `lang` 속성에 그대로 사용 |
| `structure` | object | 예 | `{type: <8개 중 하나>, rationale: string}`. `rationale`은 비어 있을 수 없다(선택 근거를 기록) |
| `format` | string | 아니오 | 있으면 `router(structure.type)`와 같아야 한다. 다르면 `E_ROUTER_FORMAT_MISMATCH` |
| `sourceRefs[]` | object[] | 예(빈 배열 허용) | `{id, label, kind: "file"\|"web"\|"textbook"\|"user", location, verified: boolean, excerpt?: string}`. `verified:false` 근거는 판정·채점의 근거로 쓰지 않고 화면에 `[확인 안 됨]`으로만 표시(`SKILL.md:39-42`, `textbook.md:55`) |
| `objectives[]` | string[] | 예(1개 이상) | 이 교재가 끝났을 때 학습자가 할 수 있는 것 |
| `audience` | string | 아니오 | `"novice"\|"intermediate"\|"advanced"`, 기본 `"novice"` |
| `concepts[]` | object[] | 예(1개 이상) | `{id, title, explanation, sourceRefs[], examplesMode?: "standard"\|"reexplain", examples: {good: [{text, reason}], wrong: [{text, reason}]}}`. `standard`는 good ≥ 2, wrong ≥ 2; `reexplain`은 good ≥ 1, wrong ≥ 1(재설명 1+1 예외, `textbook.md:50`, `SKILL.md:51`). 미달 시 `E_EXAMPLES_MIN` |
| `stateModel` | object | 예 | §6의 상태 변수·파생 규칙·초기 상태 |
| `steps[]` | object[] | 예(1개 이상) | `{id, title, narration, focus: string[], patch: [{target, value}]}`. `focus`는 개념/변수/위젯 id 참조. 각 단계는 이전 단계와 다른 `sceneDigest`를 만들어야 한다(§6.3) |
| `widgets[]` | object[] | 예(1개 이상) | `{id, type, region: "scene"\|"controls"\|"panel", label, bind: {variables?: string[], derived?: string[], view?: string[]}, props?: object}`. `type`은 §5의 10종 중 하나이며 라우팅된 형식에서 허용되어야 한다 |
| `questions[]` | object[] | 예(빈 배열 허용) | §3.3. 문제에는 정답·해설·판정 필드를 둘 수 없다 |
| `answerKeyFile` | string | 조건부 | `questions`가 비어 있지 않으면 필수. `^<lessonId>\.key\.json$` 형식의 파일 이름만 허용(경로 구분자·`..` 금지). 렌더러는 이름 검증만 하고 내용을 읽지 않는다 |
| `accessibility` | object | 아니오 | `{keyboard: true, reducedMotion: true}` 기본값. 템플릿이 항상 접근성 기본값을 적용하므로 `false`로 끌 수 없다(끄려 하면 `E_A11Y_REQUIRED`) |
| `metadata` | object | 아니오 | `{createdAt?, updatedAt?, author?}`. 개인 절대경로·비밀값 금지(`docs/skill/study-contract.md:97`) |

### 3.2 금지 키 (정답 누출 방지)

`questions[]`와 `steps[]`·`widgets[]`의 공개 렌더 경로에는 아래 의미의 키를 둘 수 없다. 스키마 검증기가 키 이름과 중첩 깊이를 검사하고 발견 시 `E_SCHEMA_ANSWER_LEAK`로 실패한다.

- `answer`, `correct`, `correctIndex`, `correctAnswer`, `isCorrect`, `verdict`, `explanation`, `solution`, `modelAnswer`, `acceptedAnswers`, `grading`
- 모델 정답 여부를 드러내는 `data-*` 속성 생성도 금지: 렌더러는 스펙의 임의 HTML 속성을 통과시키지 않고 화이트리스트만 렌더링한다.
- `answerKeyFile`이 가리키는 키 파일에는 `{questionId, answer, accepted[], explanation, feedbackDraft, examples}`를 두며, **정답 키는 렌더러 입력이 아니다**. 정답 키 형식의 상세는 [05-step-answer-ux](./05-step-answer-ux.md) §4에 둔다.

### 3.3 `questions[]` 필드 (공개 부분)

| 필드 | 타입 | 필수 | 규칙 |
|---|---|---|---|
| `id` | string | 예 | `^[a-z0-9][a-z0-9_-]{0,48}$`, 레슨 안에서 고유 |
| `unit` | string | 예 | 교재 단원 id/제목(예: `U1`). 답안 JSON의 `unit`에 기록 |
| `type` | string | 예 | `"choice"` 또는 `"text"` |
| `prompt` | string | 예 | 자기완결적 문제 문장. 이전 대화 참조·모호한 대상 금지(`SKILL.md:55-58`) |
| `answerFormat` | string | 조건부 | `text`형에서 필수(예: `"한 줄"`). `textbook.md:30` |
| `choices[]` | `{id,label}[]` | `choice`형 필수 | 2~4개. id는 `^[a-z0-9_-]{1,16}$`. 정답 표시·순서 편향 표시 없음. `docs/skill/study-contract.md:30`의 선택지 규칙을 시각 문제 UI에 반영 |
| `allowOther` | boolean | 아니오 | `choice`형에서 자유 입력 칸 허용(기본 `false`) |
| `allowDontKnow` | boolean | 아니오 | 기본 `true`. `true`면 `모름` 선택이 값으로 기록된다(`SKILL.md:30`, `textbook.md:123`) |
| `hints[]` | `{id, text}[]` | 아니오 | 방향·답 형식만. 정답·해설·정답을 짚는 예시 금지(`SKILL.md:53`, `textbook.md:107`). 검증에서 키 파일 정답 문자열과의 포함 관계를 검사 |
| `contextRefs[]` | string[] | 아니오 | `sourceRefs[].id`/`concepts[].id`. 원문·근거·상태 표를 문제 곁에 표시하는 데 쓴다(`textbook.md:78,103`) |
| `stateSummary` | object | 아니오 | `{show: true, variables: string[], note?: string}`. 판단에 쓰는 현재 상태·조건 표를 렌더링 |
| `reasonPrompt` | string | 아니오 | 기본 `"이유를 한 줄로 적어 보세요."` 이유 입력란 label로 사용 |

- 문제 글에는 좋은 예·잘못된 예·예시 답을 넣지 않는다(`textbook.md:105-108`). `prompt`·`hints`·`stateSummary`에 개념 예시 문장이 그대로 들어가지 않았는지 `check-visual --schema`가 검사한다(`E_QUESTION_EXAMPLE_LEAK`).

### 3.4 최소 예시 (형식·문법 확인용, 가상)

```json
{
  "specVersion": "1.0",
  "lessonId": "summon-rules-demo",
  "topic": "yugioh",
  "title": "소환 가능 조건 실험",
  "language": "ko",
  "structure": {"type": "state_transition", "rationale": "덱·필드·제외 상태와 규칙에 따라 소환 가능/불가능 결과가 바뀐다."},
  "sourceRefs": [{"id": "s1", "label": "룰 요약", "kind": "textbook", "location": "sources/textbook-2026-12-16.md", "verified": true}],
  "objectives": ["필드·덱·제외 상태가 소환 가능 여부를 바꾸는 관계를 말할 수 있다."],
  "concepts": [{
    "id": "c1",
    "title": "소환 가능 조건",
    "explanation": "필드에 빈 자리가 있고 덱에 소환할 수 있는 몬스터가 있으면 소환이 가능하다.",
    "sourceRefs": ["s1"],
    "examplesMode": "standard",
    "examples": {
      "good": [
        {"text": "필드 빈 자리 1, 덱에 몬스터 1 → 소환 가능", "reason": "두 조건을 모두 만족한다."},
        {"text": "필드 빈 자리 2, 덱에 몬스터 2 → 소환 가능", "reason": "필요한 조건을 모두 만족한다."}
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
      {"id": "deckMonsters", "label": "덱 몬스터 수", "type": "number", "initial": 1, "min": 0, "max": 3, "step": 1},
      {"id": "banishedMonsters", "label": "제외 몬스터 수", "type": "number", "initial": 0, "min": 0, "max": 3, "step": 1}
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
    {"id": "st1", "title": "빈 필드", "narration": "필드에 빈 자리가 2칸 있고 덱에 몬스터가 1마리 있습니다.", "focus": ["fieldSlots", "deckMonsters"], "patch": [{"target": "var:fieldSlots", "value": 2}, {"target": "var:deckMonsters", "value": 1}]},
    {"id": "st2", "title": "자리 부족", "narration": "필드가 가득 차면 소환할 수 없습니다.", "focus": ["fieldSlots"], "patch": [{"target": "var:fieldSlots", "value": 0}]}
  ],
  "widgets": [
    {"id": "board", "type": "state-board", "region": "scene", "label": "소환 필드 상태", "bind": {"variables": ["fieldSlots", "deckMonsters", "banishedMonsters"], "derived": ["summonable"]}},
    {"id": "controls", "type": "rule-controls", "region": "controls", "label": "필드·덱 수 조절", "bind": {"variables": ["fieldSlots", "deckMonsters", "banishedMonsters"], "derived": ["summonable"]}}
  ],
  "questions": [
    {"id": "q1", "unit": "U1", "type": "choice", "prompt": "필드 빈 자리 0, 덱 몬스터 1일 때 소환할 수 있을까요?", "hints": [{"id": "h1", "text": "필드에 몬스터를 놓을 자리가 있는지 먼저 보세요."}], "choices": [{"id": "a", "label": "가능"}, {"id": "b", "label": "불가능"}], "allowDontKnow": true, "contextRefs": ["s1"], "stateSummary": {"show": true, "variables": ["fieldSlots", "deckMonsters"]}}
  ],
  "answerKeyFile": "summon-rules-demo.key.json",
  "accessibility": {"keyboard": true, "reducedMotion": true}
}
```

> 위 `yugioh` 예시는 `00-plan.md:438`의 "덱/필드/제외" 예시를 스키마 설명용으로 구체화한 가상 예시이며 기본값이 아니다.

### 3.5 검증 오류 코드와 실패 정책

| 코드 | 조건 |
|---|---|
| `E_SCHEMA_REQUIRED` / `E_SCHEMA_TYPE` / `E_SCHEMA_ENUM` | 필수 필드·타입·enum 위반 |
| `E_SCHEMA_VERSION` | `specVersion` 불일치 |
| `E_SCHEMA_ID` | `lessonId`/`questionId`/위젯·변수 id가 안전 패턴 위반 또는 중복 |
| `E_SCHEMA_TOPIC_MISMATCH` | `topic`이 현재 토픽 slug와 다름 |
| `E_SCHEMA_ANSWER_LEAK` | 공개 스펙에 금지 정답/해설/판정 키 또는 렌더 금지 속성 |
| `E_EXAMPLES_MIN` | 개념 예시 최소 수 미달 |
| `E_QUESTION_EXAMPLE_LEAK` | 문제 글·힌트에 예시 문장 복사 |
| `E_ROUTER_UNSUPPORTED_STRUCTURE` | `structure.type`이 8개 밖 |
| `E_ROUTER_FORMAT_MISMATCH` | 명시 `format`이 라우팅 결과와 불일치 |
| `E_ROUTER_PRIMARY_WIDGET_MISSING` | 형식의 필수 기본 위젯 없음 |
| `E_ROUTER_WIDGET_MISMATCH` | 위젯 type이 해당 형식 허용 목록 밖 |
| `E_WIDGET_BINDING` | 위젯·단계 `patch`·`focus`가 선언되지 않은 변수/파생/view를 참조 |
| `E_STATE_MODEL_NO_OUTCOME` | 파생 규칙이 어떤 입력에도 결과를 내지 않음(기본 규칙 없음) |
| `E_STEP_NO_STATE_CHANGE` | 단계 적용 후 상태 다이제스트가 이전과 같음 |
| `E_EXTERNAL_URL` | `src`/`href`/`url()`/`@import`로 로드되는 외부 URL 또는 `http(s)://` 리소스 |
| `E_A11Y_REQUIRED` | 접근성 필수값을 끄려 하거나 템플릿 필수 영역 누락 |
| `E_ANSWER_KEY_PATH` | `answerKeyFile`이 파일 이름 패턴 밖(경로 구분자·`..` 등) |
| `E_DECORATIVE_GRAPHIC` | `data-ref`가 스펙 id를 가리키지 않는 장식용 그래픽 요소 |

모든 오류는 exit code 비영(非零)과 `E_*` 코드·원인 필드를 출력하고 HTML을 쓰지 않는다. 위반을 조용히 고치거나 다른 형식·위젯으로 대체하지 않는다.

## 4. 8개 형식과 형식 라우터 (R9)

### 4.1 형식 표

`structure.type`은 다음 8개 중 하나이며, 라우터는 표에 따라 `format`·필수 위젯·상태 검사 방식을 결정한다(`00-plan.md:437`, `00-requirements.md:124-132`).

| 형식 (`format`) | 어떤 주제 구조인가 | 기본(필수) 위젯 | 허용 위젯 | 단계가 바꾸는 상태 | 검사 핵심 |
|---|---|---|---|---|---|
| `process` | 순서 있는 절차·알고리즘·프로토콜 단계 | `step-flow` | `step-flow`, `parameter-explorer` | `view.activeStep`(노드 강조·현재 절차) | 단계마다 `activeStep` 변경, 노드 하이라이트·설명 동기화 |
| `timeline` | 시간 순서가 핵심인 사건·역사·진행 | `timeline-board` | `timeline-board`, `parameter-explorer` | `view.cursor`(현재 시점) | 커서 이동 시 사건 상세·강조 변경 |
| `comparison` | 둘 이상 대안을 기준별로 비교 | `comparison-matrix` | `comparison-matrix`, `parameter-explorer` | `view.focusOption`, `view.focusCriterion` | 선택 셀 강조·설명 변경, 표 시맨틱 유지 |
| `hierarchy` | 포함·분류·상하 관계 | `hierarchy-tree` | `hierarchy-tree`, `parameter-explorer` | `view.selectedNode`, `view.expanded` | 펼침/선택 변경, `aria-expanded` 반영 |
| `state_transition` | 상태·규칙·파라미터에 따라 결과가 바뀜(소환 가능/불가능, 합체/분해 등) | `state-board` + `rule-controls` | `state-board`, `rule-controls`, `parameter-explorer` | 도메인 변수(`variables`) 또는 파생 결과(`derived`) | **연속 단계에서 변수/파생 결과가 실제로 달라짐**, 조작 즉시 결과 갱신 |
| `cycle` | 반복·순환·되돌아오는 고리 | `cycle-board` | `cycle-board`, `parameter-explorer` | `view.activeNode` | 활성 노드·방향 설명 변경 |
| `worked_example` | 풀이 과정을 단계별로 보여 주는 예제 | `worked-example-stepper` | `worked-example-stepper`, `parameter-explorer` | `view.revealedStep` (+ 선택적 변수) | 풀이 단계 공개 진행, 파라미터 변경 시 계산/표시 갱신 |
| `zone_board` | 공간·영역 배치(존/자리/구역) | `zone-board` | `zone-board`, `rule-controls`, `parameter-explorer` | 도메인 변수(배치·영역별 구성) | 배치 변경 시 영역 구성·파생 결과/개수 갱신 |

- `parameter-explorer`는 모든 형식에 선택적으로 붙일 수 있는 보조 위젯이다(수치·파라미터 조작). 단, 형식별 필수 위젯을 대체할 수 없다.
- `state_transition`·`zone_board`는 `view`만 바뀌는 단계를 허용하지 않는다: 연속 단계 사이에 도메인 변수 또는 파생 결과가 달라지지 않으면 `E_STEP_NO_STATE_CHANGE`다. 이는 "설명 단계에서 시각 상태가 변하지 않음" 음성 fixture(`00-plan.md:385`)를 잡기 위한 조건이다.

### 4.2 라우터 규칙

1. 입력은 `structure.type`이다. 8개 정확한 키만 허용한다. 별칭·유사어·부분 일치·확률적 추론으로 다른 형식을 고르지 않는다.
2. `format`이 명시되면 `format === structure.type`이어야 한다(1:1 정규 매핑). 다르면 `E_ROUTER_FORMAT_MISMATCH`.
3. 형식별 "기본(필수) 위젯"이 `widgets[]`에 없으면 `E_ROUTER_PRIMARY_WIDGET_MISSING`.
4. `widgets[].type`이 형식의 허용 목록 밖이면 `E_ROUTER_WIDGET_MISMATCH`.
5. `structure.rationale`이 비어 있으면 `E_SCHEMA_REQUIRED`. 라우팅 근거를 스펙에 남긴다.
6. `check-visual.mjs --router` 검사 항목:
   - 8개 `structure.type` 각각 → 기대 `format`·필수 위젯·허용 위젯 표와 일치.
   - 미지원 구조 키(예: `"unknown_structure"`) → 비영 exit + `E_ROUTER_UNSUPPORTED_STRUCTURE` (대체 금지).
   - 잘못된 위젯 조합(예: `process`에 `state-board`만) → `E_ROUTER_PRIMARY_WIDGET_MISSING`/`E_ROUTER_WIDGET_MISMATCH`.
   - `format` 불일치 → `E_ROUTER_FORMAT_MISMATCH`.
   - 8개 형식 샘플 HTML 생성(I5) 및 `--router` 통과(I6).

## 5. 위젯 10종 (≥7)

### 5.1 위젯 공통 계약

- 각 위젯은 `assets/widgets/<type>.js`에 독립 모듈로 두고, 렌더 결과는 템플릿에 인라인된다(외부 스크립트 요청 없음).
- 상태의 단일 진실 원천은 `stateModel` 인스턴스다. 위젯은 자기 DOM을 상태 저장소로 쓰지 않고 `store.subscribe/update`로만 갱신한다.
- 금지 API(정적 스캔 대상): `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `sendBeacon`, `eval`, `new Function`, `document.write`, `innerHTML`(스펙 문자열을 그대로 넣는 용도). 텍스트는 `textContent`로 주입한다.
- 모든 조작 요소는 실제 `<button>`/`<input>`/`<select>`이며 키보드로 동작한다. 시각 요소(도형·노드·화살표)는 `data-ref="<스펙 id>"`와 `role="img"`+`<title>` 또는 동등한 텍스트 설명을 가진다.
- 모든 위젯은 `data-widget-id`, `data-widget-type`을 루트에 노출해 테스트가 관찰할 수 있다.
- 위젯은 모든 형식에서 "장식 없는 도해" 원칙을 따른다. 스펙 id에 매핑되지 않는 도형·아이콘·배경 그래픽·장식용 애니메이션은 렌더하지 않는다(`E_DECORATIVE_GRAPHIC`, `check-visual --schema`/`check-lesson`).

### 5.2 위젯 목록

| # | `type` | 허용 형식 | 무엇을 보여 주는가 | 상태 바인딩 | 상호작용 | 접근성 | 주요 검증 |
|---|---|---|---|---|---|---|---|
| 1 | `step-flow` | `process` | 절차의 순서 있는 노드와 현재 단계 강조. 각 노드는 `steps[].id`에 대응 | `view.activeStep` | 노드 버튼 클릭/Enter, 이전·다음 | 현재 노드 `aria-current="step"`, 노드 버튼 label | 단계 진행 시 강조·설명 변경 |
| 2 | `timeline-board` | `timeline` | 시간축 위 사건 노드와 현재 커서, 사건 상세 | `view.cursor` | 사건 버튼/방향키로 커서 이동 | 시간 순서 목록 + `aria-current`, 상세 `aria-live` | 커서 이동 시 상세·강조 변경 |
| 3 | `comparison-matrix` | `comparison` | 기준(행) × 대안(열) 표, 선택 셀·기준 강조 | `view.focusOption`, `view.focusCriterion` | 셀/헤더 버튼 선택 | 실제 `<table>`/`th scope` + 선택 버튼, 셀 텍스트 제공 | 선택 변경 시 셀 강조·상세 변경 |
| 4 | `hierarchy-tree` | `hierarchy` | 부모-자식 트리, 펼침/선택 노드와 관계 설명 | `view.selectedNode`, `view.expanded` | 노드 선택, 펼침/접기 버튼 | 중첩 목록 + 버튼, `aria-expanded`, 현재 노드 표시 | 펼침/선택 변경·`aria-expanded` 반영 |
| 5 | `state-board` | `state_transition` | 엔티티·영역·파생 결과(가능/불가능·합체/분해 등) 보드. 결과 문구를 색과 별도로 텍스트 표시 | `variables`, `derived` | 위젯 버튼으로 엔티티 이동/선택, 결과 즉시 표시 | 영역별 `role="group"`+label, 결과 `aria-live="polite"`, 색만으로 의미 전달 안 함 | 입력 변경 즉시 파생 outcome 텍스트·`data-derived-outcome` 변경 |
| 6 | `rule-controls` | `state_transition`, `zone_board` | 규칙·조건 토글/선택(예: 빈 자리, 제외 여부, 제한 조건) | `variables`, `derived` | 토글·라디오·선택 | `<fieldset><legend>`, `<label for>`, `aria-pressed`/`aria-checked` | 토글 후 변수·파생 outcome 변경 |
| 7 | `cycle-board` | `cycle` | 순환 노드와 방향 엣지(각 엣지에 조건 라벨), 활성 노드 | `view.activeNode` | 다음/이전 노드, 일시정지 | 노드 목록 버튼, 방향·조건 텍스트, `aria-current` | 활성 노드·설명 변경, `pause` 시 애니메이션 정지 |
| 8 | `worked-example-stepper` | `worked_example` | 문제 + 풀이 하위 단계 공개. 파라미터 변경 시 값 재계산 | `view.revealedStep` (+ `variables`) | 풀이 단계 공개 버튼, 필요 시 파라미터 조작 | 단계 제목·내용 헤딩 구조, `aria-expanded` 또는 공개 상태 텍스트 | 공개 단계 진행·파라미터 변화 반영 |
| 9 | `zone-board` | `zone_board` | 이름 있는 영역들(예: 덱/필드/제외)에 엔티티가 놓인 구성 | `variables`(영역별 구성) | 엔티티 선택 후 이동 버튼/선택 상자(드래그 전용 금지) | 영역 `role="group"`+label, 엔티티 이동 `<select>`/버튼, 개수 텍스트 | 영역 이동 시 구성·파생/개수 변경 |
| 10 | `parameter-explorer` | 모든 형식(선택) | 수치·파라미터 슬라이더/스테퍼와 즉시 재계산된 결과 | `variables`, `derived` | 슬라이더·스테퍼·키보드 화살표 | `<label for>`, 값 텍스트(`aria-valuetext`), 결과 텍스트 | 파라미터 변경 즉시 파생 결과 변경 |

총 10종으로 D6의 "7개 이상 위젯"을 만족한다. 위젯별 필수 `bind`·`props`·허용 형식의 상세 정본은 Run 2 `references/visual/widgets.md`에 같은 내용으로 구현한다.

### 5.3 장식용 그래픽 금지 규칙 (D7)

- 렌더링되는 모든 시각 요소는 `data-ref`로 스펙의 `concept`·`state variable`·`steps[]`·`sourceRefs[]` 중 하나를 가리켜야 한다. 가리키는 대상이 없으면 `E_DECORATIVE_GRAPHIC`로 실패한다.
- 관계·상태·절차를 바꾸지 않는 요소(장식용 일러스트, 의미 없는 아이콘, 배경 패턴, 로딩 장식, 지속적 장식 애니메이션)는 금지한다.
- 색만으로 상태를 전달하지 않는다: outcome은 항상 텍스트 라벨(`가능`/`불가능` 등)과 `tone`을 함께 표시한다.
- 애니메이션은 상태 전이(엔티티 이동, 활성 노드 변경)를 보여 줄 때만 쓰고 `prefers-reduced-motion`에서 정지한다.
- `check-lesson.mjs`는 `decorative_graphics_absent` 검사로 `data-ref` 없는 그래픽 요소·`role` 없는 장식 SVG·의미 없는 이미지가 0건인지 확인한다.

## 6. 상태 모델 (상태 전이·조작)

### 6.1 상태의 구성

```text
state = {
  variables: { <variableId>: 값 },      // 도메인 입력 상태 (스펙 초기값에서 시작)
  derived:   { <derivedId>: outcome },  // 규칙으로 계산된 결과 (파생, 직접 수정 불가)
  view:      { <viewKey>: 값 }          // 형식별 장면 상태 (단계·커서·선택 등)
}
```

- `variables[]`: `{id, label, type: "boolean"|"enum"|"number"|"set"|"string", initial, values?, min?, max?, step?, unit?}`. 선언된 범위·enum 밖의 값은 거부한다.
- `derived[]`: `{id, label, rules: [{when, outcome}]}`. 규칙은 나열 순서대로 평가해 **처음 참이 되는 규칙**의 `outcome`을 결과로 쓴다. `when: {"op":"always"}`인 기본 규칙이 없으면 `E_STATE_MODEL_NO_OUTCOME`.
  - `outcome`: `{id, label, tone: "ok"|"blocked"|"warn"|"neutral", explain}`. `explain`은 상태에 대한 짧은 설명이며 문제 정답을 포함하지 않는다.
  - predicate DSL(선언적, `eval` 금지): `always`, `all`, `any`, `not`, `eq`, `in`, `contains`, `count`(`gte`/`lte`/`eq`와 함께), `gt`, `gte`, `lt`, `lte`. 피연산자는 변수 id 또는 리터럴만 허용하고, 선언되지 않은 변수 참조는 `E_WIDGET_BINDING`.
- `view` 키는 형식별로 고정한다: `process.activeStep`, `timeline.cursor`, `comparison.focusOption`/`focusCriterion`, `hierarchy.selectedNode`/`expanded`, `cycle.activeNode`, `worked_example.revealedStep`. `state_transition`·`zone_board`는 `view` 없이 도메인 변수로 상태를 표현한다.

### 6.2 전이 함수

- 초기 상태: `initialState = {variables: 각 변수의 initial, view: 형식별 초기 view}`.
- 단계 적용: `applyPatch(state, patch)`는 `target: "var:<id>"` 또는 `"view:<key>"`만 허용하고 값 타입·범위를 검증한 뒤 새 상태를 반환한다(불변 갱신).
- 단계 상태: `stepState(i) = steps[0..i]`의 `patch`를 `initialState`에 순서대로 적용한 결과. **매번 초기 상태에서 결정적으로 재계산**하므로 이전 단계로 돌아가거나 새로 열어도 같은 상태가 된다.
- 파생 결과: `derive(state)`는 `state.variables`만으로 매번 계산한다. `derived`를 입력으로 다시 쓰지 않는다(순환 금지).
- 탐색 조작: `applyAction(state, {var, value})`는 `variables` 값 변경 후 `derive`를 재계산한 새 상태를 반환한다. 존재하지 않는 변수·허용 밖 값·`derived` 직접 쓰기는 거부한다.
- 상태는 JSON 직렬화 가능해야 한다(테스트·디버그용 스냅샷). `stateDigest`는 `{variables, view, derived outcome id}`의 정규화 해시다.

### 6.3 상태 전이 조건과 예시

| 전이 | 입력 | 결과 | 검증 |
|---|---|---|---|
| 초기화 | `initialState` | 초기 상태, `steps[0]` 적용 전 | `data-state-digest` 존재 |
| 단계 진행(`next`) | `stepState(i)` + `steps[i+1].patch` | `stepState(i+1)`, `view`/변수 변경 | `sceneDigest(step i+1) != sceneDigest(step i)`, `step_changes_scene_state` |
| 단계 후퇴(`prev`) | `stepState(i)` | `stepState(i-1)` 재계산 | 동일 다이제스트 재현 |
| 탐색 조작(`explore`) | 현재 상태 + `{var, value}` | 변수 변경·파생 재계산, `stepIndex` 불변 | `explore_manual_control_works`, `step_2_state_changed` |
| 단계로 복귀 | `stepState(stepIndex)` | 탐색 변경 폐기, 단계 상태와 동기화 | `return_to_step_restores_state` |
| 리셋 | `initialState` + `steps[0]` | 처음 상태 | 동일 다이제스트 재현 |

`state_transition` 예시(위 최소 예시): `fieldSlots: 2 → 0` 단계 2에서 `summonable`의 결과가 `possible(소환 가능)`에서 `blocked(소환 불가능)`로 바뀐다. 탐색에서 `deckMonsters: 0`으로 바꾸면 즉시 `blocked`가 된다.

### 6.4 기존 학습 기록과의 분리

- 이 상태 모델은 **렌더링된 교재 안의 런타임 상태**다. `plan.md`의 `## 지도` 개념 상태(`들음`/`말해 봄`/`흔들림`/`미확인`/`확인`, `records.md:321`)와 다른 것이며 `plan.md` 파일 형식을 바꾸지 않는다.
- 학습 진행 기록은 기존 `study.mjs log`·`plan.md 진행:` 줄·`habit.md`·복습 항목 형식을 그대로 쓴다. 새 CLI 명령·로그 타입을 추가하지 않는다(`docs/skill/study-contract.md:137`).

## 7. 학습과학 매핑과 참조 (D7)

| 근거 축 (`00-plan.md:191`) | 설계 요소 | 구현 컴포넌트(예정) | 검증 조건·assertion |
|---|---|---|---|
| R7 조작 가능한 상태 실험 (transformer-explainer식) | `state-board` + `rule-controls` + `parameter-explorer`, 상태 변경 즉시 `derived` outcome 재계산 | `assets/widgets/state-board.js`, `rule-controls.js`, `parameter-explorer.js`, `references/visual/widgets.md` | `check-lesson` Playwright 상태 변화, `visual-state`, `state_change_updates_result_immediately` |
| R8 단계·장면 동기화 (tangible식) | `steps[].patch`가 장면 상태를 바꾸고 `step/pause/explore`가 같은 장면을 제어(05) | `assets/lesson-template.html`, `scripts/check-lesson.mjs`, `scripts/render-lesson.mjs` | `visual-step`, `step_changes_scene_state`, `pause_stops_autoplay`, `explore_manual_control_works` |
| R9 구조별 형식 선택 (visual-explanation-engine식) | `structure.type` → 8개 형식 라우터, 무음 대체 금지 | `scripts/render-lesson.mjs`, `scripts/check-visual.mjs`, `references/visual/pedagogy.md` | `check-visual --router`, `eight_formats_routed`, `unsupported_structure_errors` |
| R5 `lesson.spec → template → renderer` | 스키마 검증 통과 데이터만 공개 투영 렌더 | `scripts/render-lesson.mjs`, `scripts/check-visual.mjs`, `references/visual/lesson-schema.md` | `check-visual --schema`, `schema_validated_before_render`, `free_html_exception_only` |
| Mayer 멀티미디어 학습 원칙(멀티미디어·일관성·신호·분절·근접) | 텍스트 나열 대신 장면+짧은 단계 설명, `focus[]`로 현재 요소 강조(신호), `step/pause`로 분절, 설명과 장면을 같은 단계 영역에 인접 배치, 장식 제거(일관성) | `lesson-template.html`, `steps[].focus[]`, `pedagogy.md`, `check.md` | `decorative_graphics_absent`, `scene_description_synced`, `step_changes_scene_state` |
| 인지 부하 이론(CLT) | 한 화면에 하나의 주 표현(형식별 기본 위젯)과 접힌 보조 조작, 단계 분할, 외부 폰트·CDN·불필요 자산 없음 | `lesson-template.html`, 형식별 허용 위젯 제한, `check-lesson` 외부 요청 0 | `external_requests_zero`, `primary_widget_one` |
| Worked example | `worked-example-stepper`로 풀이 단계를 공개하고 단계별 풀이를 붙임. 개념 설명에는 좋은 예 2·잘못된 예 2를 유지(`SKILL.md:51`, `textbook.md:77`) | `assets/widgets/worked-example-stepper.js`, `concepts[].examples` | `worked_example_steps_reveal`, `E_EXAMPLES_MIN` |
| Feedback | 채점·정답·이유·예시는 제출 후 별도 피드백 화면/파일에서만 제공(05). 문제 HTML·힌트에는 정답 없음 | `scripts/study-ui.mjs`, `visual/feedback/*.html`, `scripts/check-lesson.mjs` | `answer_string_absent_before_submit`, `feedback_only_after_submit` |
| Retrieval(인출) | 문제를 피드백 전에 제시, 선택지·텍스트·`모름` 허용, 힌트는 방향만. 기존 "시도 먼저"·교재 방식 정답 숨김 규칙 보존(`SKILL.md:32`, `textbook.md:78`) | `questions[]`, `assets/lesson-template.html` 문제 영역, `scripts/test-answer-flow.mjs` | `visual-answer`, `visual-lesson`, `hint_source_state_present` |
| 근거 게이트(저장소 기존 규칙) | `sourceRefs[].verified`가 아닌 값은 판정·채점에 쓰지 않고 화면에 `[확인 안 됨]` 표시, 근거 없는 구체값 생성 금지(`SKILL.md:39-42`, `textbook.md:55-65`) | `lesson-schema.md`, 렌더러 근거 표시, `references/core/evidence.md`(구 `accuracy.md`) 연계 | `unverified_not_used_for_judgment`, 수업 전 검증 기록 유지 |

- 목록의 Mayer/CLT/worked example/feedback/retrieval은 `00-plan.md` §5.4 D7이 요구하는 매핑 축이며, 외부 문헌의 세부 주장·수치는 이 설계 문서에서 검증·인용하지 않는다.
- 기존 설명 규칙(설명 단위마다 좋은 예 2개 이상·잘못된 예 2개 이상, 문제 글 예시 금지)은 시각 교재에서도 그대로 검사한다.

## 8. 정답 누출 금지와 접근성 (코어 계약)

### 8.1 정답 누출 금지 (R3, `00-plan.md:453`)

1. **공개 투영 화이트리스트**: 렌더러는 `lesson.spec`에서 `title`, `language`, `concepts`의 설명·예시(설명 영역), `steps`, `widgets`, `questions` 공개 필드만 HTML로 옮긴다. `answerKeyFile`은 이름 검증만 하고 열지 않는다.
2. **별도 키 파일**: 정답·해설·채점 기준은 `~/.study/<topic>/visual/<lessonId>.key.json`에만 둔다(형식은 05 §4.2). 이 파일은 HTML·`study-ui.mjs` HTTP 응답·정적 목록에 포함되지 않는다.
3. **금지 키·속성**: §3.2의 키와 `data-correct`·`data-answer`·`data-verdict` 같은 속성을 생성하지 않는다. 선택지 DOM에 정답 표시가 없다.
4. **힌트·문제 글**: 힌트는 방향·답 형식만 담는다. 키 파일의 정답 문자열이 문제·힌트 HTML에 부분 문자열로도 나타나지 않아야 한다(`test-answer-flow.mjs`·`check-lesson.mjs` assertion `answer_string_absent_before_submit`).
5. **생성 후 스캔**: 렌더 직후 `check-lesson.mjs`가 키 파일의 `answer`·`accepted[]`·`explanation` 문자열과 판정 토큰(예: `정답`, `오답`, `맞음`, `틀림`은 해설 문맥이 아닌 판정 UI 문자열)이 문제 HTML에 없는지 확인한다. 발견 시 음성 테스트(`00-plan.md:384`)대로 FAIL.
6. **피드백 분리**: 정답 공개는 제출 후 별도 `feedback` HTML에서만 한다([05-step-answer-ux](./05-step-answer-ux.md) §5).

### 8.2 접근성 규칙 (`00-plan.md:444`)

| 항목 | 규칙 | 검증 |
|---|---|---|
| 문서 구조 | `<html lang="ko">`(스펙 `language`), 고유 `<title>`, `<main>`·제목 계층(h1→h2→h3) | `a11y_structure` |
| 조작 요소 | 실제 `<button>`/`<input>`/`<select>`, 모든 조작에 `<label for>` 또는 접근 가능한 이름, 선택 그룹은 `<fieldset><legend>` | `a11y_labels`, `a11y_fieldset_legend` |
| 키보드 | Tab 순서 논리적, Enter/Space로 버튼·토글 동작, 드래그 전용 금지(대체 버튼/선택), 키보드 트랩 없음 | `a11y_keyboard_flow` (Playwright Tab/Enter) |
| 포커스 | 포커스 표시가 보이고(`:focus-visible` 등) 제거하지 않음, 단계 전환 후 과도한 포커스 점프 없음 | `a11y_focus_visible` |
| 오류·상태 알림 | 오류 텍스트는 필드와 `aria-describedby`로 연결, 제출 결과·단계 변경·파생 outcome은 `aria-live="polite"`/`role="status"`로 알림 | `a11y_error_text`, `a11y_live_region` |
| 의미 전달 | 색만으로 구분하지 않고 텍스트 라벨·문양·`aria` 상태 병행, 그래픽에는 `<title>`/텍스트 요약 | `a11y_no_color_only` |
| 대비 | 텍스트·배경 및 상태 표시 대비를 검사표에 기록. 설계 기준: 본문 텍스트 ≥ 4.5:1, 큰 텍스트(18pt 이상 또는 14pt bold 이상)·UI 상태/컴포넌트 경계 ≥ 3:1. 미달이면 실패([06-verification-e2e](./06-verification-e2e.md) §10 수동 체크리스트) | `a11y_contrast` |
| 모션 | `prefers-reduced-motion: reduce`에서 비필수 애니메이션·자동 진행을 끔, 애니메이션은 상태 전이 표현에만 사용 | `a11y_reduced_motion` |
| 초심자 용어 | 처음 나오는 용어는 같은 화면에서 짧게 풀어 쓰고, 문제 글에서는 답을 드러내지 않는 범위에서 소개(`SKILL.md:54`, `textbook.md:112-125`) | `novice_terms_introduced` |

상세한 문제 UI 접근성·제출 흐름은 [05-step-answer-ux](./05-step-answer-ux.md) §3·§6·§7에 둔다. 자동 검사로 잡히지 않는 항목은 [06-verification-e2e](./06-verification-e2e.md) §10 수동 체크리스트에 따른다.

## 9. 저장 규격 (`visual/`, D8 연계)

`STUDY_HOME`이 있으면 그곳, 없으면 `~/.study/`(`records.md:14`). 주제 폴더는 `study.mjs status --topic <slug>`의 `topic.dir`(`records.md:24`).

```text
<주제 폴더>/
  plan.md, curriculum.md, shelf.md, gaps.md, unknown.md, review.md, habit.md, learner_record.md, ...  # 기존 파일: 변경 없음
  visual/
    <lessonId>.spec.json          # 공개 스펙 (정답 키 없음)
    <lessonId>.key.json           # 정답 키·해설 초안 (렌더·HTTP 제공 금지)
    <lessonId>.html               # 생성된 자체 완결형 교재/문제 HTML (정답 없음)
    feedback/
      <lessonId>-<questionId>-<YYYYMMDD-HHmmss>.html   # 제출 후 별도 피드백 (05)
    edulab/
      <moduleId>-<slug>.html        # edulab 어댑터 생성 HTML (03 §7.2, 07 §1.3)
  answers/
    <YYYYMMDD-HHmmss>-<lessonId>-<questionId>.json     # 로컬 답안 JSON (05)
```

- 기존 주제 파일(`plan.md`, `curriculum.md`, `shelf.md`, `gaps.md`, `unknown.md`, `review.md`, `habit.md`, `learner_record.md`, `sources/`, `notes/`, `attempts/`)의 형식·쓰기 주체는 바꾸지 않는다(`records.md:16-20`, `00-plan.md:70`).
- `visual/<lessonId>.key.json` 쓰기는 메인 에이전트가 파일 도구로 하며(정답 키는 파일 도구로 작성), `study-ui.mjs`·렌더러는 읽기만 한다. `topic.json`·`reviews.json`·`log.jsonl`·`attempts/`는 계속 `study.mjs`만 쓴다(`records.md:18`).
- 파일 삭제는 사용자 승인 후에만 한다(`SKILL.md` 규칙 8). 생성된 `visual/`·`answers/`·`feedback/` 파일은 지워도 스펙·키·원본 기록에서 다시 만들 수 있다. 전체 롤백·마이그레이션 절차는 `07-migration-install-risk.md`가 정본이다.
- 이 설계 문서가 읽은 현재 저장소 정본은 `skills/study/references/records.md`다. Run 2의 모듈 재편(iw02) 뒤에는 `references/core/memory.md`가 `~/.study/<topic>/visual/`·`answers/` 디렉터리 규격의 정본이 된다(`02-module-architecture.md` §7.2, §10.3). 필드·파일명 규격은 이 문서와 05가 확정한다.

## 10. 구현·검증 연결 (Run 2)

| 구현 작업(`00-plan.md` §6.2) | 이 문서 연결 | 검증(`00-plan.md` §6.4) |
|---|---|---|
| iw04 시각 스키마·위젯·형식 선택·상태 모델 | §3~§6, `references/visual/*`, `assets/widgets/*`, `scripts/render-lesson.mjs` | I5 `check-visual --schema`·8 샘플, I6 `--router` |
| iw05 문제/답안 UI·로컬 서버·step/pause/explore | §8, [05-step-answer-ux](./05-step-answer-ux.md) | I7 `check-lesson`, I8 `test-answer-flow` |
| iw07 검증·음성 테스트 | §3.5·§5.3·§8·§10 | I7·I8·I12·I16, `00-plan.md:382-391` 음성 fixture |
| iw06 E2E | `visual-lesson`·`visual-state`·`visual-step`·`visual-answer` | I12 |

이 문서의 완료 기준(w05 `done_when`): `lesson.spec` 필드, 8개 형식, 7개 이상 위젯(10종), 상태 전이 모델, 형식 라우터, 참조·학습과학 매핑, 장식용 그래픽 금지, 정답 누출 금지, 접근성이 위 본문에 모두 명시되어 있고, 단계 UX·답안 흐름·로컬 서버 보안은 [05-step-answer-ux](./05-step-answer-ux.md)에 명시되어 있다.
