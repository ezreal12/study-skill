# 단계·탐색 UX와 문제·답안 로컬 흐름 설계

- 작성: w05 (2026-12-16), VS Run 1 설계 단계
- 상태: 설계 문서 (Run 1). 이 문서는 구현 파일을 만들거나 수정하지 않는다(`00-plan.md` §5.5, R13).
- 요구사항: R2, R3, R4, R8, R11 / 설계 검수 D6, D7, D8, D9
- 관련 문서: [00-plan](./00-plan.md) · [00-requirements](./00-requirements.md) · [04-visual-core](./04-visual-core.md) · [06-verification-e2e](./06-verification-e2e.md) · [07-migration-install-risk](./07-migration-install-risk.md)

## 0. 읽은 실제 파일 (근거)

| 파일:줄 | 확인한 내용 |
|---|---|
| `docs/design/study-visual-modules/00-plan.md:86-94` | R3(문제지·정답 비노출), R4(버튼/텍스트 답안·로컬 회수), R8(`step/pause/explore`), R11(외부 키·네트워크 없음) |
| `docs/design/study-visual-modules/00-plan.md:190-193` | D6~D9: 상태 전이·답안 JSON·정답 누출 금지·접근성, 로컬 서버 보안(127.0.0.1·토큰/nonce·traversal·CSP·샌드박스·CDN 금지) |
| `docs/design/study-visual-modules/00-plan.md:228-278` | Run 2 산출물: `assets/lesson-template.html`, `scripts/study-ui.mjs`, `scripts/check-lesson.mjs`, `scripts/test-answer-flow.mjs` |
| `docs/design/study-visual-modules/00-plan.md:358-361` | E2E `visual-lesson`, `visual-state`, `visual-step`, `visual-answer` |
| `docs/design/study-visual-modules/00-plan.md:382-391` | 음성 fixture: 정답 누설, 단계 상태 미변화, 외부 CDN/네트워크, 답안 JSON 미생성 등 |
| `docs/design/study-visual-modules/00-plan.md:434-455` | §8.3 시각 설명 코어 원칙, §8.4 답안 로컬 서버 원칙(필드·피드백 분리·idle timeout) |
| `docs/design/study-visual-modules/00-requirements.md:59-80,113-123,145-155,208-211` | R3·R4·R8·R11 수용 기준과 D6·D7·D8·D9 |
| `docs/design/study-visual-modules/requirements-traceability.json:114-155,254-282,350-382` | R3·R4·R8·R11 assertion·negative_tests |
| `skills/study/SKILL.md:30-58` | 한 턴 한 질문·`모름`/`추천`, 시도 먼저, 교재 방식의 정답 문장 사전 숨김, 진단(비난·점수 없음), 근거 태그, 예시 2+2 |
| `skills/study/SKILL.md:165-196` | 교재 방식 흐름, 상황 문제(정답 숨김·원문·상태 표), 발화 첫 줄 `끝·지금·다음`, `진행:` 줄 갱신 |
| `skills/study/references/textbook.md:71-134` | 옵션 A 흐름, 상황 문제, 판정·이유·예시 순서, 문제 글 예시 금지, 초심자 용어 |
| `skills/study/references/textbook.md:152-153` | 발화 첫 줄 진행 표시, `plan.md`의 `진행:` 줄 |
| `skills/study/references/records.md:14-24,140,316,321` | `STUDY_HOME`/`~/.study/`, `topic.dir`, 피드백 전 `attempt-save`, `진행:` 줄, `## 지도` 상태 |
| `docs/skill/study-contract.md:30,48,54,101-110,137,143` | 선택지 규칙, 한 턴 한 질문, 피드백 규칙, 저장 위치, 고정 CLI·로그 타입(새 명령 금지), slug 안전성 |
| `skills/study/references/tools.md:13-27` | 선택지 2~4개 + 자유 입력, `모름`/`추천`, 무응답 처리, 권한 거부 우회 금지 |
| `skills/study/scripts/study.mjs:30-37,60,76-80` | `STUDY_NOW`, `STUDY_HOME` 기본값, 원자적 쓰기 패턴 |
| `skills/study/references/outputs.md:19` | 저장 파일 알림 시 `topic.dir` 기준 전체 경로 표기 |

> 학습과학 축(Mayer/CLT/worked example/feedback/retrieval)은 `00-plan.md:191` D7이 지정한 이름이며, 이 문서는 외부 문헌의 수치·인용을 주장하지 않고 설계 요소와의 대응만 기록한다.

## 1. 범위와 원칙

이 문서는 시각 교재 HTML 안에서의 **(A) 설명 단계와 장면 동기화(`step` / `pause` / `explore`)**, **(B) 시각 문제지 UI와 답안 제출**, **(C) 로컬 답안 서버 `study-ui.mjs`의 보안**, **(D) 제출 후 피드백 분리**를 정의한다. 스키마·형식·위젯·상태 모델은 [04-visual-core](./04-visual-core.md)가 정본이다.

원칙:

1. **채팅은 짧게, 이해 구조는 HTML로**(R2): 채팅에는 `끝·지금·다음`, HTML 파일 경로, 짧은 피드백, 질문 하나만 남긴다(`00-plan.md:442`, `SKILL.md:30`). 설명 본문·도해·문제 UI는 HTML이 담당한다.
2. **사용자가 속도를 정한다**: 타이머·재촉·시간 압박을 만들지 않는다(`SKILL.md:37`). `step`은 사용자가 누를 때 진행하고, `pause`/`explore`로 언제든 멈춰 조작한다.
3. **정답은 제출 전에 HTML에 없다**(R3): 문제·힌트·원문·상태 UI에는 정답·해설·판정 문자열이 없고, 정답 키는 `visual/<lessonId>.key.json`에 따로 두며 브라우저에 제공하지 않는다(`00-plan.md:441,453`).
4. **답안은 로컬 JSON으로만 회수**(R4): 폼 제출은 `study-ui.mjs`가 `~/.study/<topic>/answers/`에 JSON으로 저장하고, 에이전트가 그 파일을 읽는다(`00-plan.md:451-452`).
5. **로컬 전용·최소 권한**: 서버는 `127.0.0.1`에만 바인딩하고, 토큰/nonce·경로 화이트리스트·traversal 방지·CSP·샌드박스·idle timeout을 갖춘다(`00-plan.md:449-455`, D9).
6. **기존 study 흐름·파일 보존**: 교재 방식의 흐름(설명 → 상황 문제 → 채점 → 고쳐 쓰기 → 다음 단위 → 마무리), `attempt-save`·`review-add`·`log` 등 기존 `study.mjs` CLI와 로그 타입, `plan.md`·`curriculum.md` 형식을 바꾸지 않는다(`docs/skill/study-contract.md:137`, `records.md:140`, `textbook.md:71`).

### 1.1 채팅과 HTML의 역할 분리

| 영역 | 채팅(에이전트) | 시각 교재 HTML |
|---|---|---|
| 설명 | `끝·지금·다음` 첫 줄, 파일 경로, 한 줄 안내 | 단계 설명(`steps[].narration`), 장면, 개념·예시(좋은 예 2·잘못된 예 2, `SKILL.md:51`) |
| 조작 | "HTML에서 2단계를 눌러 보세요" 같은 짧은 안내 | `step`/`pause`/`explore` 버튼, 위젯 조작, 상태 표시 |
| 문제 | 문제 발행 알림, 짧은 질문 하나(필요 시) | 문제·상태 표·원문·힌트·입력·제출 UI (정답 없음) |
| 채점·피드백 | 짧은 피드백 요약 + 피드백 HTML 경로 + 다음 질문 하나 | 별도 `feedback/<...>.html`에 정답·이유·예시·고쳐 쓰기 안내 |
| 기록 | 기존 `study.mjs` 명령·`plan.md` 갱신 | 런타임 상태만 보유, 파일에 학습 기록을 직접 쓰지 않음 |

- 교재 방식의 발화 첫 줄 `끝·지금·다음`과 `plan.md`의 `진행:` 줄 갱신은 그대로 유지한다(`SKILL.md:194`, `textbook.md:152`, `records.md:316`).
- 비(非)교재 흐름의 "시도가 먼저"와 교재 방식의 "정답 문장 사전 숨김"은 모두 보존한다(`SKILL.md:32`, `textbook.md:78`). 시각 문제지는 이 규칙을 깨지 않고 오히려 제출 전 정답 미노출을 구조적으로 강제한다.

## 2. `step` / `pause` / `explore` 상태 기계 (R8)

### 2.1 모드 정의

`lessonTemplate`의 런타임은 `mode`, `stepIndex`, `state` 세 값을 가진다. DOM 계약(테스트 관찰용):

- 루트/`<main>`: `data-lesson-id`, `data-mode="step|paused|explore"`, `data-step-index="<0-based>"`, `data-step-id="<steps[].id>"`, `data-state-digest="<hex>"`, `data-derived-outcome="<outcome.id>"`(파생이 있는 형식)
- 단계 버튼: `[data-action="prev"]`, `[data-action="next"]`, `[data-action="pause"]`, `[data-action="resume"]`, `[data-action="explore"]`, `[data-action="return-to-step"]`, `[data-action="reset"]`
- 설명 영역: `#step-title`, `#step-narration`(`aria-live="polite"`), 현재 `focus[]` 요소에 `data-focus="true"`.

| 모드 | 뜻 | 가능한 동작 | `stepIndex` | 장면 상태 |
|---|---|---|---|---|
| `step` (기본) | 설명 단계와 장면이 동기화된 안내 모드 | `next`/`prev`, `pause`, `explore`, `reset` | 현재 단계 | `stepState(stepIndex)` (결정적 재계산) |
| `paused` | 현재 단계에서 흐름을 멈춘 상태. 자동 진행·애니메이션 정지 | `resume`, `next`/`prev`(수동), `explore`, `reset` | 현재 단계 유지 | `stepState(stepIndex)` |
| `explore` | 사용자가 위젯·규칙·파라미터를 직접 조작하는 탐색 모드 | 위젯/규칙 조작, `return-to-step`, `reset` | 고정 | 조작에 따라 `stepState`에서 갈라짐(현재 값에서 시작) |

### 2.2 전이 표

| 이벤트 | 출발 모드 | 가드 | 결과 |
|---|---|---|---|
| `next` | `step`, `paused` | `stepIndex < steps.length - 1` (아니면 버튼 비활성) | `stepIndex += 1`, `state = stepState(stepIndex)`, 모드 유지 |
| `prev` | `step`, `paused` | `stepIndex > 0` | `stepIndex -= 1`, `state = stepState(stepIndex)`, 모드 유지 |
| `pause` | `step` | 자동 진행 설정이 있든 없든 허용 | 모드 `paused`, 실행 중 자동 진행 interval/`requestAnimationFrame`·CSS 애니메이션 정지 |
| `resume` | `paused`, `explore` | — | `state = stepState(stepIndex)`로 재동기화, 모드 `step` (탐색 변경은 폐기됨을 배너로 알림) |
| `explore` | `step`, `paused` | — | 모드 `explore`, `stepIndex` 고정, 현재 장면 상태에서 조작 시작, "직접 조작 중" 배너와 안내 표시 |
| `return-to-step` | `explore` | — | `state = stepState(stepIndex)` 복원, 모드 `step` |
| `reset` | 모든 모드 | — | `stepIndex = 0`, `state = stepState(0)`, 모드 `step` |

- `explore`에서 `next`/`prev`는 비활성화하고 `return-to-step` 또는 `reset`으로 돌아온다. 단계 설명과 다른 상태를 보면서 다음 단계로 넘어가 설명이 어긋나는 것을 막기 위해서다.
- 탐색 중 변경한 값은 저장되지 않는다(학습 기록·답안 JSON과 무관). "단계로 돌아가기"는 `stepState(stepIndex)`를 다시 계산해 복원한다.
- 자동 진행(`runtime.autoplay`)은 **기본 꺼짐**이다. 스펙이 켠 경우에도 시각 전이 시연에만 쓰고, `pause`는 즉시 모든 자동 진행·애니메이션을 멈춰야 한다(`pause_stops_autoplay`). 문제 풀이·피드백을 자동으로 넘기거나 남은 시간을 표시하지 않는다(`SKILL.md:37`).

### 2.3 단계-장면 동기화 계약

- `steps[i].patch`를 적용한 결과 `stepState(i)`가 장면에 반영되고, `#step-title`/`#step-narration`이 같은 단계의 제목·설명으로 바뀐다. `focus[]`에 지정된 변수·개념·위젯 요소에 시각적 강조(`data-focus="true"`, 텍스트 설명 병행)가 적용된다.
- `sceneDigest(stepState(i))`는 `{variables, view, derived outcome id}`의 정규 해시다. 검증은 연속 단계 `i-1 → i`에서 다이제스트가 달라야 한다(`step_changes_scene_state`). `state_transition`·`zone_board` 형식은 `view`만으로 통과할 수 없고 도메인 변수/파생 결과가 달라져야 한다(04 §4.1).
- 각 단계에서 화면에 보이는 설명 문장과 장면 상태가 어긋나지 않아야 한다(`scene_description_synced`). 예: `steps[i].narration`이 말하는 필드 자리 수·상태가 `stepState(i).variables`와 일치하는지 `check-visual --schema`의 정합 검사(문구 내 수치 참조)와 `check-lesson.mjs`의 DOM 관찰 가능 상태로 확인한다.
- 상태 전이는 항상 초기 상태에서 결정적으로 재계산되므로 `prev`/`reset`/재열기 후 같은 단계는 같은 상태를 보인다.
- 단계 상태는 `aria-live="polite"`로 알리고, 키보드만으로 `next`/`prev`/`pause`/`explore`/`return-to-step`을 조작할 수 있어야 한다.

### 2.4 검증 assertion (R8·I7·I12)

| assertion | 확인 방법(`check-lesson.mjs`, Playwright) |
|---|---|
| `step_changes_scene_state` | `next` 클릭 후 `data-step-index`·`data-state-digest`(또는 파생 outcome 텍스트)가 이전과 다름; 단계별 반복 |
| `pause_stops_autoplay` | `runtime.autoplay: true` 샘플에서 `pause` 후 대기 시간 경과에도 `stepIndex`·상태가 변하지 않고 애니메이션 정지 |
| `explore_manual_control_works` | `explore`에서 `rule-controls`/`parameter-explorer` 조작 시 변수·파생 outcome이 즉시 바뀌고 `stepIndex`는 그대로 |
| `return_to_step_restores_state` | `return-to-step` 후 `data-state-digest`가 `stepState(stepIndex)`와 일치 |
| `scene_description_synced` | 현재 단계 제목·설명 텍스트와 `data-step-id`·상태 요약이 일치하고 `aria-live` 영역에 반영 |
| `console_errors_zero` / `external_requests_zero` | 콘솔 에러 0, 문서·리소스 요청이 로컬 외부 URL로 나가지 않음 |

## 3. 문제 UI 설계 (R3, R4)

### 3.1 화면 구성

`lesson.html`은 자체 완결형 단일 HTML이며 다음 영역을 가진다(모두 시맨틱 랜드마크·제목 계층 사용).

1. **헤더**: 교재 제목, `끝·지금·다음` 요약(교재 방식 진행과 일치), 진행 단계 표시.
2. **장면(`data-region="scene"`)**: 형식별 위젯(예: `state-board`), 단계 컨트롤 바(`이전`, `다음`, `일시정지`/`재개`, `직접 조작`, `단계로 돌아가기`, `처음부터`).
3. **설명(`data-region="steps"`)**: 현재 단계 제목·설명, 개념·예시(좋은 예 2·잘못된 예 2, 설명 영역에만).
4. **문제(`data-region="problem"`)**: `questions[]`마다 `<article data-question-id="...">`.
   - **상태·조건 표**(`stateSummary.show`): `variables`의 현재 값/조건 표(판단에 쓰는 항목의 현재 상태·이동, `textbook.md:102`).
   - **원문·근거**(`contextRefs[]`): 1차 원문·근거 텍스트 블록. 요청 없이 문제 곁에 붙이고 힌트로 세지 않는다(`textbook.md:103`, `00-plan.md:440`). 외부 리소스를 로드하지 않고 텍스트로만 표시한다.
   - **문제 문장**: `prompt`. 문제 글에는 예시·예시 답·답을 드러내는 힌트를 넣지 않는다(`textbook.md:105-108`).
   - **답 형식 안내**: `answerFormat`(텍스트형) 등.
   - **힌트**: `<details>` + `<summary>` "힌트 보기"(또는 동등한 접근 가능한 공개 버튼). 펼치면 해당 문제의 `hintViewed=true`가 클라이언트 상태에 기록된다(힌트 문구는 방향·형식만; 정답 금지).
   - **입력**:
     - `choice`: `<fieldset><legend>`로 감싼 라디오 2~4개(`choices[]`). `allowDontKnow`가 참이면 `모름` 선택을 함께 둔다. `allowOther`가 참이면 "직접 입력" 라디오 + 텍스트 입력.
     - `text`: `<label for>`이 연결된 `textarea`/`input`. `allowDontKnow`가 참이면 `모름` 버튼/체크박스로도 제출 가능(선택 시 텍스트 입력은 비활성·비필수).
     - **이유 입력**: `<label for>` "이유 (한 줄)" 텍스트 입력. `reasonPrompt`로 문구를 바꿀 수 있다. `모름`일 때는 비워도 된다.
   - **제출**: `<button type="submit">제출</button>`.
   - **상태 알림**: `role="status" aria-live="polite"` 영역에 저장 성공/오류 메시지. 오류는 필드별 `aria-describedby`로 연결.

### 3.2 제출 동작과 오류 처리

- 클라이언트 검증: 선택형은 선택지 id 또는 `"모름"`(또는 `allowOther` 텍스트) 중 하나가 필요하고, 텍스트형은 공백 아닌 값 또는 `"모름"`이 필요하다. 실패 시 정답 여부와 무관한 형식 오류 메시지를 표시하고 `aria-invalid="true"`·`aria-describedby` 연결, 첫 오류 필드로 포커스 이동.
- 정적 파일(`file://`)로 열었을 때: 제출 버튼은 비활성 상태이고 "답안 제출은 `study-ui.mjs` 로컬 서버로 열었을 때만 됩니다"를 `aria-describedby`로 안내한다. 제출이 조용히 사라지지 않게 한다.
- `study-ui.mjs`로 열었을 때: 제출은 같은 출처 `POST /api/answer`로 `fetch`하며 본문은 `{questionId, value, reason, hintViewed}`만 보낸다(서버가 `topic`·`unit`·`type`·`submittedAt`을 스펙·서버 시각으로 채운다). 헤더에 `X-Study-Token`, `X-Study-Nonce`, `Content-Type: application/json`을 붙인다.
- 진행 중에는 제출 버튼을 비활성화해 중복 전송을 막는다. 성공 응답(`{ok:true, submissionId, savedAs}`)을 받으면 폼을 고정(`data-submitted="true"`, 입력·버튼 비활성)하고 "제출됨. 피드백은 별도로 생성됩니다."를 표시한다. **정답·오답·점수·해설은 응답·화면에 표시하지 않는다.**
- 새 시도가 필요하면 페이지를 새로 열어 새 nonce로 제출한다(서버는 제출마다 새 답안 파일을 만들고 덮어쓰지 않는다).
- 정답 판정은 클라이언트에서 하지 않는다. 정답 키 파일의 어떤 내용도 HTML·JS·응답에 포함되지 않는다.

### 3.3 문제 HTML 정답 미노출 규칙 (R3, D6)

- `questions[]`에는 정답·해설·판정 필드를 둘 수 없다(04 §3.2). 렌더러는 공개 화이트리스트만 출력하고 `data-correct`·`data-answer`·`data-verdict` 등 정답 암시 속성을 만들지 않는다.
- 힌트 문구와 문제 문장은 키 파일의 `answer`·`accepted[]`·`explanation`의 정답 문자열을 포함하지 않는다(부분 문자열 검사 포함).
- 원문·상태 표·힌트·입력 UI는 모두 제출 전에 제공하되, 정답을 짚는 예시·문장은 넣지 않는다(`textbook.md:105-108`).
- `check-lesson.mjs`·`test-answer-flow.mjs` 검사:
  - `answer_string_absent_before_submit`: 생성된 `lesson.html`과 서버가 제공하는 HTML 응답 원문에서 키 파일 정답/해설 문자열 및 판정 UI 문자열이 0건.
  - `hint_source_state_present`: 문제 UI에 힌트 공개·원문 블록·상태 표가 실제 DOM으로 존재.
  - `feedback_only_after_submit`: 피드백 파일은 답안 JSON이 생긴 뒤에만 존재/열림.
- 음성 fixture(`00-plan.md:384`): 문제 HTML에 정답 문자열을 넣은 고장 fixture에서 `visual-answer` E2E가 FAIL이어야 한다.

## 4. 답안 JSON·저장 경로·키 파일 (R4, D8)

### 4.1 저장 경로

`STUDY_HOME`이 있으면 그곳, 없으면 `~/.study/`(`records.md:14`). 주제 폴더는 `study.mjs status --topic <slug>`의 `topic.dir`(`records.md:24`).

```text
<주제 폴더>/
  answers/
    <YYYYMMDD-HHmmss>-<lessonId>-<questionId>.json     # 서버가 제출 시 생성
  visual/
    <lessonId>.spec.json
    <lessonId>.key.json                                # 정답 키(브라우저 제공 금지)
    <lessonId>.html
    feedback/
      <lessonId>-<questionId>-<YYYYMMDD-HHmmss>.html   # 제출 후 에이전트가 생성
    edulab/
      <moduleId>-<slug>.html                            # edulab 어댑터 생성 HTML (04 §9, 07 §1.3)
```

- 파일 이름의 시각은 서버 로컬 시각이며 `STUDY_NOW`가 있으면 그 값을 쓴다(`study.mjs:30-37`의 테스트용 환경변수와 동일 규칙). 같은 초에 같은 문제가 다시 제출되면 `-2`, `-3` 접미사를 붙여 덮어쓰지 않는다(`records.md:445`의 `-2` 관례).
- `lessonId`·`questionId`는 04의 안전 패턴(`^[a-z0-9][a-z0-9_-]{0,48}$`)을 통과한 값만 파일 이름에 쓴다. 클라이언트 문자열을 경로 구성에 쓰지 않는다.
- Run 2 모듈 재편(iw02) 뒤에는 `references/core/memory.md`가 `~/.study/<topic>/visual/`·`answers/` 디렉터리 규격의 정본이 된다(`02-module-architecture.md` §7.2, §10.3). 현재 설계가 읽은 기존 기록 정본은 `skills/study/references/records.md`이며, 이 문서가 `visual/`·`answers/`의 필드·파일명 규격을 확정한다.

### 4.2 답안 JSON 스키마

`00-plan.md:452`의 필수 필드를 모두 포함한다.

| 필드 | 타입 | 출처 | 규칙 |
|---|---|---|---|
| `schemaVersion` | number | 서버 | `1` (확장용) |
| `topic` | string | 서버(토픽 slug) | `<topic>` |
| `unit` | string | 서버(스펙 `questions[].unit`) | 클라이언트 값 무시 |
| `lessonId` | string | 서버(스펙 `lessonId`) | 확장 필드 |
| `questionId` | string | 요청 + 스펙 대조 | 스펙의 `questions[].id`에 존재해야 함 |
| `type` | string | 서버(스펙 `questions[].type`) | `"choice"` 또는 `"text"` |
| `value` | string | 클라이언트(검증 후) | choice: 선택지 id, `allowOther` 텍스트, 또는 `"모름"`; text: 앞뒤 공백 제거 문자열(1~4000자) 또는 `"모름"`. `모름`은 정상 답(`SKILL.md:30`) |
| `reason` | string | 클라이언트(검증 후) | 0~1000자. 이유 입력란 값(없으면 `""`) |
| `hintViewed` | boolean | 클라이언트 | 제출 전 어느 힌트든 펼쳤으면 `true` |
| `submittedAt` | string | 서버 | 로컬 시각 ISO 8601(오프셋 포함), `STUDY_NOW` 지원 |
| `token` | string | 서버 | `sha256:<64hex>` — 요청을 승인한 세션 토큰의 지문. 날것 토큰은 저장하지 않는다(재사용 가능한 비밀값을 답안 파일에 남기지 않기 위함). `00-plan.md:452`의 "토큰" 필드를 충족 |
| `submissionId` | string | 서버 | `<YYYYMMDD-HHmmss>-<lessonId>-<questionId>` (확장 필드) |
| `dontKnow` | boolean | 서버(값이 `"모름"`이면 true) | 확장 필드 |

예시(가상):

```json
{
  "schemaVersion": 1,
  "topic": "yugioh",
  "unit": "U1",
  "lessonId": "summon-rules-demo",
  "questionId": "q1",
  "type": "choice",
  "value": "b",
  "reason": "필드에 빈 자리가 없어서 소환할 수 없다고 생각했습니다.",
  "hintViewed": false,
  "submittedAt": "2026-12-16T10:30:00+09:00",
  "token": "sha256:5f0d...<64 hex>",
  "submissionId": "20261216-103000-summon-rules-demo-q1",
  "dontKnow": false
}
```

- 서버는 쓰기 전에 스펙의 문제 정의와 대조한다: `questionId` 존재, `value`가 허용 선택지 id/`"모름"`/길이 제한 텍스트/`allowOther` 허용 여부, `reason` 길이, `hintViewed` 불리언. 하나라도 어긋나면 저장하지 않고 4xx를 돌려준다.
- 쓰기는 같은 폴더의 임시 파일에 UTF-8로 쓴 뒤 rename하는 원자적 방식(`study.mjs:76-80` 패턴)이며, 성공 후 읽어서 필수 필드를 다시 확인한 뒤 응답한다. 기존 답안 파일을 덮어쓰지 않는다.

### 4.3 정답 키 파일 (`<lessonId>.key.json`, 브라우저 비제공)

| 필드 | 내용 |
|---|---|
| `lessonId` | 스펙과 일치 |
| `questions[]` | `{questionId, answer, accepted[]?, explanation, feedbackDraft?, examples?: {good[], wrong[]}}` |

- 메인 에이전트가 파일 도구로 작성하며, 렌더러·`study-ui.mjs`는 이 파일을 **읽거나 제공하지 않는다**(경로 요청도 거부).
- 채점에 쓰는 근거는 `sourceRefs` 중 `verified:true`인 자료와 직접 대조한 원문뿐이다(`SKILL.md:39-42`, `textbook.md:55`). 키 파일의 `explanation`도 검증된 근거와 모순되면 안 된다.
- 키 파일의 정답 문자열은 문제 HTML 미노출 검사(`answer_string_absent_before_submit`)의 비교 기준이 된다.

## 5. 제출 후 피드백 분리 (R2, R3)

1. 제출 성공 → `answers/<...>.json` 생성. **서버는 채점하지 않는다.**
2. 에이전트가 답안 JSON을 읽고, 피드백 전에 원문 그대로 `study.mjs attempt-save --topic <slug> --session <id> --kind attempt --text -`로 시도를 저장한다(`records.md:140`). 힌트를 봤으면 기존 `study.mjs log --topic <slug> --session <id> --type hint`로 기록한다(새 로그 타입 없음, `study-contract.md:137`).
3. 에이전트가 답안·정답 키·검증된 근거를 대조해 채점하고, 교재 방식 순서대로(부분별 맞음·틀림·모름과 까닭 → 정답과 이유 → 좋은 예 2·잘못된 예 2 → 새 상황 고쳐 쓰기, `textbook.md:129-135`) **별도 피드백 HTML**을 만든다:
   `~/.study/<topic>/visual/feedback/<lessonId>-<questionId>-<YYYYMMDD-HHmmss>.html`
   - 원본 `lesson.html`은 수정하지 않는다(정답 없는 상태 유지, 다시 열어도 누출 0).
   - 피드백 HTML도 자체 완결형(외부 CDN·네트워크·키 없음)이며 접근성 규칙(§7)과 CSP 메타를 따른다.
   - 피드백 HTML에는 정답·이유·예시·다음 안내를 담을 수 있다. 틀림·모름은 마무리에서 기존 `review-add`로 복습 항목에 등록한다(`SKILL.md:226`, `textbook.md:163`).
4. 채팅에는 짧은 피드백 요약과 피드백 HTML의 `topic.dir` 기준 전체 경로(`outputs.md:19`), 다음 질문 하나만 남긴다(`00-plan.md:442`, `SKILL.md:30`).
5. 피드백 표시를 서버 화면으로 할 경우에도 `answers/`에 해당 제출 파일이 실제로 존재할 때만 해당 피드백 라우트를 허용한다(제출 전 피드백 노출 금지). 기본 경로는 별도 HTML 파일이다.
6. `feedback_only_after_submit` 검증: 답안 JSON이 생기기 전에는 피드백 파일이 없고 문제 HTML·HTTP 응답에 정답/판정 문자열이 없으며, 제출 후 생성된 피드백 파일에만 정답·해설이 있다.

## 6. 로컬 서버 `study-ui.mjs` 보안 설계 (R11, D9)

### 6.1 실행 인터페이스(설계)

```text
node <base>/scripts/study-ui.mjs --topic <slug> --lesson <lessonId> [--port 0] [--idle-timeout-ms 600000] [--once]
```

- `study.mjs`의 하위 명령이 아니라 별도 스크립트다(새 `study.mjs` 명령을 추가하지 않는다, `docs/skill/study-contract.md:137`; `00-plan.md:221`).
- 기동 시 `127.0.0.1`의 임시 포트(`--port 0` 기본)로 listen하고, 성공하면 stdout에 한 줄 JSON으로 접속 URL과 세션 정보를 출력한다: `{"url":"http://127.0.0.1:<port>/lesson/<lessonId>?token=<sessionToken>","idleTimeoutMs":...}`. URL·토큰은 저장소 파일·로그 파일에 쓰지 않는다.
- `--topic`은 `study.mjs`와 같은 slug 안전 규칙(`docs/skill/study-contract.md:143`)으로 검증하고, 토픽 폴더는 `STUDY_HOME`/`~/.study` 기준으로 해석한다(`records.md:14`). `--lesson`은 `lessonId` 패턴 검증 후 해당 토픽 `visual/` 안의 정확한 파일만 허용한다.
- `--once`: 첫 유효 제출을 저장·응답한 뒤 서버 종료. 기본은 idle timeout까지 유지 후 정리(`00-plan.md:455`).

### 6.2 바인딩·토큰·nonce

| 항목 | 규칙 |
|---|---|
| 바인딩 | `server.listen(port, "127.0.0.1")`만 허용. `0.0.0.0`·`::`·LAN 주소 금지. 기동 후 `server.address().address === "127.0.0.1"` 확인. 연결의 `remoteAddress`도 루프백인지 확인 |
| 세션 토큰 | 기동 시 `crypto.randomBytes(32)`로 생성(UUID/순번/타임스탬프 금지). 페이지 GET·POST 모두에서 요구. 비교는 `crypto.timingSafeEqual` 사용. 종료·timeout 시 메모리에서 폐기. 디스크·로그에 기록 금지 |
| 제출 nonce | 페이지 응답마다 `crypto.randomBytes(24)` 이상으로 생성해 HTML에 주입하고 서버 메모리에 (nonce→lessonId·만료)로 보관. 유효한 `POST /api/answer` 1건에만 소비되고 재사용은 거부(409). 페이지 새로 열기 = 새 nonce |
| CSP nonce | 서버 응답의 인라인 script/style에 쓸 per-response nonce를 별도 생성. 정적 파일에는 플레이스홀더만 있고 실제 토큰/nonce는 디스크에 쓰지 않는다 |
| 답안 `token` | 답안 JSON에는 날것 토큰 대신 `sha256:` 지문만 기록(§4.2) |
| 로그 | 요청 본문·토큰·nonce·경로 원문을 로그에 남기지 않는다. 오류 응답에 스택·절대경로·파일 목록을 노출하지 않는다 |

- 정적 `lesson.html`은 토큰 없는 파일로 저장한다. `study-ui.mjs`가 응답 시 메모리에서 토큰·nonce·CSP nonce를 주입한다.
- 로컬 호스트라도 다른 로컬 프로세스·브라우저 탭의 요청을 구분하기 위해 토큰+nonce+Origin 검사를 함께 건다.

### 6.3 요청 처리 순서와 경로 방어

1. **원격 주소 확인**: 루프백이 아니면 즉시 연결 거부.
2. **Host 헤더 확인**: `Host`가 `127.0.0.1:<실제포트>`와 정확히 일치(그 밖의 Host는 403). DNS 리바인딩 방어.
3. **메서드·경로 화이트리스트**:
   - `GET /lesson/<lessonId>` (정확히 1개 세그먼트, 패턴 일치, 해당 토픽에 존재하는 `<lessonId>.html`만)
   - `POST /api/answer`
   - 그 외 모든 경로(정적 목록·디렉터리·`visual/` 내 다른 파일·`answers/`·`feedback/`·`.key.json`·`.spec.json`·저장소 파일)는 404/405. HTML·JSON·디렉터리 목록을 반환하지 않는다.
4. **경로 정규화**: URL을 한 번만 디코딩하고 `..`·`\`·`%2e`/`%2f` 디코딩 결과·NUL·절대경로를 거부. `path.resolve` 후 대상이 `visual/` 디렉터리 하위인지 `path.relative`로 검사(상대 경로가 `..`로 시작하거나 절대이면 거부). `realpath`로 심볼릭 링크 우회도 차단. `lessonId` 외의 클라이언트 경로 조각은 파일 경로에 쓰지 않는다.
5. **인증**: GET은 쿼리 `token`(또는 `Authorization: Bearer`)을 세션 토큰과 상수시간 비교. POST는 `X-Study-Token`(세션 토큰) + `X-Study-Nonce`(1회용) + `Origin: http://127.0.0.1:<port>` 일치 + `Content-Type: application/json`을 요구. 불일치·만료·재사용은 401/403/409로 거부하고 파일을 만들지 않는다.
6. **요청 크기·파싱**: 본문 최대 16KB. 초과 시 413. JSON 파싱 실패 400. 허용 키 `{questionId, value, reason, hintViewed}` 외 필드는 무시하거나 400. 객체 프로토타입 오염 방지를 위해 평문 객체만 화이트리스트로 읽는다.
7. **내용 검증**: `questionId`로 스펙의 문제를 찾고 `type`·허용 선택지·길이·불리언을 검증. `topic`·`unit`·`lessonId`·`submittedAt`은 서버가 스펙/시계로 채운다. 검증 실패 시 400, 파일 미생성.
8. **저장**: `answers/` 없으면 생성 후 임시 파일 쓰기 → rename. 성공 후 `fs.readFile`로 필수 필드·`schemaVersion` 확인. 응답은 `{ok:true, submissionId, savedAs:"answers/<파일명>"}`만. 정답/판정/키 정보 없음.
9. **제한**: 세션당 승인 제출 수 상한(설계 기본 50)과 Question당 연속 제출 제한으로 디스크 소진을 막는다. 상한 초과 시 429.

### 6.4 CSP·샌드박스·외부 요청 금지

- **정적 `lesson.html`(file:// 열람용)** 메타 CSP:
  `default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'; object-src 'none'`
  — 인라인 스타일/스크립트만 허용하고 모든 네트워크 연결·외부 리소스·폼 전송을 차단한다. 파일 모드에서는 제출 불가 안내(§3.2).
- **`study-ui.mjs` 제공 HTML 응답** 헤더:
  `Content-Security-Policy: default-src 'none'; script-src 'nonce-<cspNonce>'; style-src 'nonce-<cspNonce>'; img-src data:; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'; object-src 'none'`
  + `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `X-Frame-Options: DENY`, `Cache-Control: no-store`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`.
  - 인라인 스크립트/스타일 태그에는 응답 시 생성한 CSP nonce를 부여하고, 정적 파일의 메타 CSP/플레이스홀더는 응답에서 위 정책으로 치환한다.
- **샌드박스**: edulab preview 등 어댑터의 HTML이나 시각 코어 밖 임의 HTML을 페이지에 넣어야 하면 `<iframe sandbox="allow-scripts" referrerpolicy="no-referrer">`만 허용한다. `allow-same-origin`, `allow-top-navigation`, `allow-popups`, `allow-forms`, `allow-modals`는 금지한다. `<object>`/`<embed>` 금지. 본 페이지는 프레임에 넣을 수 없다(`frame-ancestors 'none'`).
- **외부 CDN·네트워크 금지**:
  - 렌더러(`render-lesson.mjs`)와 `check-visual --schema`는 `src`/`href`/`url()`/`@import` 및 props 문자열에서 외부 URL 리소스 참조를 거부(`E_EXTERNAL_URL`). 근거 URL은 클릭 가능한 링크가 아니라 텍스트 인용으로만 표시해 탐색 유도·외부 요청을 만들지 않는다.
  - `study-ui.mjs`는 외부로 프록시·리다이렉트하지 않는다.
  - Playwright 검사에서 문서·리소스·폰트·이미지·script 요청 중 외부(루프백 밖) 요청 0건, 허용된 연결은 같은 출처 `/api/answer`뿐(`external_requests_zero`).
- **API 키·비밀값 금지**:
  - 정적 파일·생성 HTML·스펙·답안 JSON에 API 키나 비밀값을 넣지 않는다. 세션 토큰은 런타임 메모리에서만 만들고 디스크·로그·저장소에 남기지 않는다. `check-skill.mjs --no-keys` 정적 스캔 0건(`00-plan.md:388`).

### 6.5 idle timeout과 종료

- 마지막 유효 요청 시각(`lastActivityAt`)을 갱신하고, `--idle-timeout-ms`(설계 기본 `600000`ms = 10분, 테스트에서 단축 가능) 동안 요청이 없으면 세션 토큰·nonce를 폐기하고 열린 연결을 닫은 뒤 서버를 종료(exit 0)한다. 종료 후 포트는 닫히고 기존 토큰으로는 접속할 수 없다.
- `--once`는 첫 유효 제출 응답을 flush한 뒤 종료한다. `SIGINT`/`SIGTERM`에서도 토큰 폐기·서버 종료.
- 서버는 제출을 검증·저장한 뒤에도 기본은 idle timeout까지 유지하며, timeout으로 정리한다(`00-plan.md:455`). 백그라운드로 남는 서버가 없도록 종료 경로를 테스트한다(`idle_timeout_exits`, `once_exits_after_accept`).

### 6.6 보안 검증 항목 (`test-answer-flow.mjs`, I8/I16)

| assertion | 확인 |
|---|---|
| `loopback_bind_127_0_0_1` | 서버 주소가 `127.0.0.1`이고 와일드카드 바인딩 없음 |
| `token_required_get_post` | 토큰 없는/틀린 GET·POST → 401/403, HTML·파일 미생성 |
| `nonce_one_time` | 같은 nonce 재전송 → 409, 파일 추가 생성 없음 |
| `origin_host_header_enforced` | 다른 Host/Origin 요청 거부 |
| `path_traversal_blocked` | `/lesson/../../...`, `%2e%2e`, `\`, NUL, `/lesson/<id>.key.json` 등 거부, `visual/` 밖 읽기·쓰기 0건 |
| `key_spec_not_served` | `.key.json`·`.spec.json`·`answers/`·`feedback/` 요청 404/403 |
| `answers_json_created` | 유효 제출 후 `~/.study/<topic>/answers/*.json` 생성, 필드 완비(`topic, unit, questionId, type, value, reason, hintViewed, submittedAt, token` 등) |
| `token_verified` | `token`이 `sha256:` 지문 형식이고 날것 세션 토큰과 다름 |
| `answer_fields_server_derived` | 클라이언트가 `unit`/`type`을 보내도 서버가 스펙 값으로 채움 |
| `answer_no_overwrite` | 같은 초 중복 제출 시 새 파일(`-2`) 생성 |
| `idle_timeout_exits` | 짧은 timeout 후 서버 종료·포트 닫힘·토큰 무효 |
| `once_exits_after_accept` | `--once` 1회 제출 후 종료 |
| `problem_html_answer_free` | 제출 전후 원본 `lesson.html`에 정답/해설 문자열 0건 |
| `csp_headers_present` | `Content-Security-Policy`·`nosniff`·`no-referrer` 헤더 확인 |
| `external_requests_zero` | 서버 경유 페이지/제출 과정에서 외부 요청 0건 |

## 7. 접근성 규칙 (문제 UI·단계 UI, D6)

| 항목 | 규칙 | 검증 |
|---|---|---|
| 레이블·그룹 | 모든 입력에 `<label for>`(또는 `aria-label`), 선택 그룹은 `<fieldset><legend>`, 힌트 공개는 `<summary>`/버튼 + `aria-expanded`·`aria-controls` | `a11y_labels`, `a11y_fieldset_legend` |
| 키보드 | Tab으로 모든 컨트롤 도달, Enter/Space로 버튼·토글·힌트·제출 동작, 드래그/포인터 전용 조작 없음(존 이동은 버튼·선택 상자 대체), 키보드 트랩 없음 | `a11y_keyboard_flow` (Playwright 키보드만으로 제출까지) |
| 포커스 | `:focus-visible` 표시 유지, 오류 발생 시 첫 오류 필드로 포커스 이동, 모달/숨김에 포커스 가둠 없음 | `a11y_focus_visible` |
| 오류 텍스트 | 형식 오류 메시지를 필드 옆에 텍스트로 표시하고 `aria-describedby`·`aria-invalid` 연결. 색만으로 오류 표시 안 함 | `a11y_error_text` |
| 상태 알림 | 제출 결과·단계 변경·파생 outcome·탐색 모드 전환을 `role="status"`/`aria-live="polite"`로 알림 | `a11y_live_region` |
| 대비·비색상 | 본문·컨트롤·상태 라벨 대비를 검사표로 확인(본문 ≥ 4.5:1, 큰 텍스트·UI 상태/컴포넌트 경계 ≥ 3:1), 선택/오류/결과를 색 외 텍스트·기호·`aria` 상태로도 표시 | `a11y_no_color_only`, `a11y_contrast` |
| 모션 | `prefers-reduced-motion: reduce`에서 비필수 애니메이션·자동 진행 정지, `pause`는 CSS/JS 애니메이션도 정지 | `a11y_reduced_motion`, `pause_stops_autoplay` |
| 문서 구조 | `lang="ko"`, 고유 `<title>`, `<main>`·제목 계층, 문제별 `<article>`·`aria-labelledby` | `a11y_structure` |
| 초심자 용어 | 처음 나오는 용어는 화면에서 짧게 풀어 쓰고, 문제 글에서는 답을 드러내지 않는 범위에서만 소개(`SKILL.md:54`, `textbook.md:112-125`) | `novice_terms_introduced` |

검사는 `check-lesson.mjs`의 정적 DOM 검사 + Playwright 키보드·reduced-motion 에뮬레이션으로 수행한다(접근성 자동 검사로 잡히지 않는 항목은 `06-verification-e2e.md` §10 수동 체크리스트를 따른다).

## 8. 학습과학 매핑 (D7, UX 측)

| 근거 축 | 이 문서의 설계 요소 | 검증·연결 |
|---|---|---|
| R8 tangible식 단계·장면 동기화 | `step` 모드가 `stepState(i)`와 설명·`focus[]`를 함께 갱신, `pause`로 멈춤, `explore`로 직접 조작 | `visual-step`, `step_changes_scene_state`, `pause_stops_autoplay`, `explore_manual_control_works` |
| Mayer 분절·신호·근접 원칙 | 사용자가 누르는 `step` 분절, `focus[]` 강조, 문제 옆에 상태 표·원문 배치, 같은 영역에 설명·장면 | `scene_description_synced`, `hint_source_state_present` |
| CLT(외재적 부하 최소화) | 화면당 하나의 문제 카드·하나의 주 표현, 장식·외부 자산 없음, 힌트는 필요할 때만 펼침 | `decorative_graphics_absent`, `external_requests_zero` |
| Worked example | 설명은 단계별 풀이(`worked-example-stepper`), 채점 후 좋은 예 2·잘못된 예 2를 단계별 풀이와 함께 제시(`textbook.md:132`) | `worked_example_steps_reveal`, 피드백 HTML 예시 검사 |
| Retrieval(인출) | 문제·힌트·원문을 피드백 전에 제시하되 정답은 숨김. 선택지·텍스트·`모름` 허용, 이유 한 줄 자기설명 수집, 힌트는 방향만 | `visual-answer`, `answer_string_absent_before_submit`, `hint_source_state_present` |
| Feedback | 제출 후에만 별도 피드백 HTML, 채점 순서·진단·비난 금지 규칙 유지(`SKILL.md:38`, `textbook.md:129-135`), 틀림·모름은 기존 `review-add`로 복습 등록 | `feedback_only_after_submit`, `visual-answer`, 피드백 검사 |
| 속도·자율성 | 타이머·재촉 없음, 자동 진행 기본 꺼짐, `pause`/`explore`/`reset` 사용자 제어(`SKILL.md:37`) | `pause_stops_autoplay`, UI에 시간 압박 요소 없음 검사 |
| 근거 게이트 | 피드백·채점은 `verified` 근거와 직접 대조한 원문만 사용, 미확인 자료는 판정에 쓰지 않음(`textbook.md:55`) | 피드백 검증 체크리스트(06) |

## 9. 저장·호환성·롤백

- 새 파일은 `<주제 폴더>/visual/`(`*.spec.json`, `*.key.json`, `*.html`, `feedback/*.html`)와 `<주제 폴더>/answers/*.json`뿐이다. 기존 `plan.md`, `curriculum.md`, `shelf.md`, `gaps.md`, `unknown.md`, `review.md`, `habit.md`, `learner_record.md`, `sources/`, `notes/`, `attempts/`의 형식과 쓰기 규칙은 그대로다(`records.md:16-20`, `00-plan.md:70`).
- `references/core/memory.md`가 Run 2에서 추가할 `visual/`·`answers/` 규격은 이 문서 §4~§5와 04 §9의 경로·필드를 그대로 옮기고, 기존 주제 파일 규격은 바꾸지 않는다(`02-module-architecture.md` §10.3).
- `study.mjs` CLI 계약·로그 타입(`session_end, skip, hint, explain, restate, retro, retro_declined, note`)에 새 명령·타입을 추가하지 않는다(`docs/skill/study-contract.md:135-137`). `render-lesson.mjs`·`study-ui.mjs`·`check-lesson.mjs`·`test-answer-flow.mjs`는 별도 스크립트다.
- 기존 `attempt-save`·`log`·`review-add`·`status`·`session-start`는 그대로 호출하며, 답안 JSON은 시도 원문 저장(`attempt-save`)과 채점의 입력으로만 쓴다.
- **롤백**: 새 폴더는 추가형(additive)이므로 `visual/`·`answers/`를 지워도 기존 학습 기록은 영향받지 않는다. 다만 파일 삭제는 사용자 승인 후에만 하며(`SKILL.md` 규칙 8), 삭제 전에 무엇이 지워지는지 알린다. 생성된 HTML·피드백은 스펙·키·답안에서 다시 만들 수 있다. 설치·전체 롤백 절차의 정본은 `07-migration-install-risk.md`다.
- 개인 절대경로·비밀값을 문서·스펙·HTML에 박지 않는다(`docs/skill/study-contract.md:97`). 채팅에서 저장 파일을 알릴 때만 `topic.dir` 기준 전체 경로를 적는다(`outputs.md:19`).

## 10. 검증 훅과 완료 연결 (Run 2)

| 검증 조건(`00-plan.md` §6.4) | 이 문서의 설계 요소 | 실행/증거 |
|---|---|---|
| I7 `check-lesson.mjs` | §2 step/pause/explore, §7 접근성, 정답 미노출, 외부 요청 0 | Playwright 상태 변화·조작·콘솔 에러 0·외부 요청 0 |
| I8 `test-answer-flow.mjs` | §3 제출 UI, §4 답안 JSON, §5 피드백 분리, §6 서버 보안 | §6.6 assertion, `answers/*.json` 생성, 정답 미노출 |
| I9 `check-skill --no-keys` | §6.4 API 키 금지·정적 파일 토큰 없음 | 정적 스캔 0건, 외부 요청 0 |
| I12 신규 E2E | `visual-step`, `visual-answer`, `visual-lesson` | 장면 동기화·답안 제출·피드백 흐름 로그 |
| I16 음성 테스트 | `00-plan.md:384-389` | 정답 누설·상태 미변화·외부 CDN·답안 JSON 미생성 fixture가 실제 FAIL |

w05 완료 기준(`done_when`) 대응: `04-visual-core.md`에 `lesson.spec` 필드·8개 형식·10개 위젯·상태 모델·형식 라우터·참조/학습과학 매핑·장식용 그래픽 금지·정답 누출 금지·접근성을 명시했고, 이 문서에 `step`/`pause`/`explore`·문제/답안 UI·답안 JSON 경로 `~/.study/<topic>/answers/`·`study-ui`의 `127.0.0.1`/토큰/nonce/traversal/idle timeout·피드백 분리·CSP/샌드박스/CDN 금지·접근성을 명시했다.
