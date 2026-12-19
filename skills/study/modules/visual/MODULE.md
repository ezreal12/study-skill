# visual 모듈 — 시각 교재·문제·답안 코어

참조: `references/visual/lesson-schema.md`, `references/visual/pedagogy.md`, `references/visual/widgets.md`, `references/visual/check.md`

## 언제 읽는가

- 학습 설명·정답·이유 설명·교재 설명과 문제·답안을 낼 때 기본으로 읽는다(lazy).
- 8개 형식 선택, 조작 가능한 상태 실험 위젯, `step`/`pause`/`explore`, 답안 UI와 로컬 서버가 필요할 때 읽는다.
- 짧은 진행·승인 안내, 메타 발화, 기록·복습 목록처럼 설명 단위가 없는 흐름에서는 읽지 않는다.
- 주제가 과목팩(예: 유희왕/령수)이면 `modules/subjects/yugioh/MODULE.md`를, 키 없는 edulab 산출물이 필요하면 `modules/edulab/MODULE.md`를 함께 따른다.

## 입력

- 주제 폴더(`study.mjs status --topic <slug>`의 `topic.dir`), 검증된 자료·원문(`shelf.md`·`sources/`), 공개 `lesson.spec` 초안, 정답 키 분리 파일(`<lessonId>.key.json`, 렌더러·서버 비제공).
- 정본: `references/visual/lesson-schema.md`(스키마·금지 키), `references/visual/pedagogy.md`(형식 선택·학습과학), `references/visual/widgets.md`(위젯 10종·상태 모델), `references/visual/check.md`(검사).
- 공통 정본은 복사하지 않고 포인터로 따른다: `references/core/rules.md`, `references/core/textbook.md`, `references/core/evidence.md`, `references/core/memory.md`(저장 규격).
- 자산·스크립트: `assets/lesson-template.html`, `assets/widgets/*.js`, `scripts/render-lesson.mjs`, `scripts/check-visual.mjs`, `scripts/study-ui.mjs`, `scripts/check-lesson.mjs`, `scripts/test-answer-flow.mjs`.
- 예시(소비용, 에이전트 비선독): `examples/visual/<format>.spec.json` 8형식, `examples/yugioh/summon-rules-demo.spec.json`, `examples/edulab/smoke-cases.json`, `examples/e2e/scenarios.json`.
- 산출물 위치: `<topic.dir>/visual/<lessonId>.{spec.json,key.json,html}`, `<topic.dir>/visual/feedback/*.html`, `<topic.dir>/answers/*.json`, edulab은 `<topic.dir>/visual/edulab/<moduleId>-<slug>.html`.

## 절차

- **모듈 fail-closed:** `modules/visual/MODULE.md`, `references/visual/`, `assets/`, `scripts/render-lesson.mjs` 중 하나라도 없거나 읽거나 실행할 수 없으면 다른 형식·텍스트 설명·직접 HTML로 대체하지 않는다. 즉시 학습 흐름을 중단하고 모듈 id, 없는/실패한 경로·명령, 막힌 작업, 복구 방법을 사용자에게 보고한다(정본: `references/core/rules.md` 규칙 15).
1. `references/visual/pedagogy.md`로 주제 구조를 고른다. `structure.type`은 `process`, `timeline`, `comparison`, `hierarchy`, `state_transition`, `cycle`, `worked_example`, `zone_board` 중 정확히 하나이며 `rationale`을 기록한다. 미지원 구조를 다른 형식으로 조용히 대체하지 않는다.
2. `references/visual/lesson-schema.md`에 맞춰 공개 `lesson.spec`을 작성한다. 공개 필드만 두고 `questions[]`·`steps[]`·`widgets[]`에 정답·해설·판정 키(`answer`, `correct`, `explanation`, `verdict` 등)를 넣지 않는다. 개념 예시 최소 수(standard 좋은 예 2·잘못된 예 2), 문제 글·힌트의 예시 문구 금지, `answerKeyFile` 이름 규칙을 지킨다. 정답·해설·채점 기준은 별도 `<lessonId>.key.json`에만 쓴다.
3. `references/visual/widgets.md`에서 형식별 필수·허용 위젯을 고르고 모든 시각 요소를 `data-ref`로 스펙 id에 연결한다(장식용 그래픽 금지, 색만으로 의미 전달 금지). `state_transition`·`zone_board`는 단계마다 도메인 변수/파생 결과가 실제로 달라야 한다.
4. `node scripts/render-lesson.mjs --spec <spec> --out <html> --topic <slug>`로 스키마 검증·라우팅·공개 투영을 거쳐 렌더한다. 실패 시 HTML을 쓰지 않는다. 생성 HTML은 자체 완결형이며 외부 CDN·네트워크·API 키가 없다.
5. `node scripts/check-visual.mjs --schema`와 `--router`로 스키마·8형식 라우팅·미지원 구조 오류를 확인하고, `node scripts/check-lesson.mjs`로 `step`/`pause`/`explore`·상태 변화·접근성·정답 미노출·콘솔 에러 0·외부 요청 0을 확인한다.
6. edulab 산출물이 필요하면 `modules/edulab/MODULE.md` 절차로 어댑터만 호출하고 vendor를 수정하지 않는다.
7. 문제·답안은 `node scripts/study-ui.mjs --topic <slug> --lesson <lessonId>`로 `127.0.0.1`에만 띄운다(세션 토큰·1회용 nonce·traversal 방지·CSP·idle timeout). 제출 전 HTML·HTTP 응답에 정답/해설이 없어야 한다. 제출은 `<topic.dir>/answers/<YYYYMMDD-HHmmss>-<lessonId>-<questionId>.json`으로 저장되고, 에이전트가 읽어 `study.mjs attempt-save` 후 제출 후에만 `<topic.dir>/visual/feedback/<lessonId>-<questionId>-<시각>.html`을 만든다. `node scripts/test-answer-flow.mjs`로 흐름과 서버 보안을 확인한다.
8. 채팅에는 `끝·지금·다음`, HTML·피드백 파일의 `topic.dir` 기준 경로, 짧은 피드백, 질문 하나만 남긴다. 설명 본문·문제 UI·힌트·원문·상태 표는 HTML이 담당한다.

## 완료 조건

- `lesson.spec`이 스키마 검증과 형식 라우팅을 통과하고, `examples/visual/` 8개 형식 샘플과 통합 예시가 렌더되어 HTML·정답 키 분리·답안 저장 경로가 확인되었다.
- `check-visual.mjs --schema`·`--router` exit 0, `check-lesson.mjs`·`test-answer-flow.mjs` 통과, 제출 전 문제 HTML에 정답·해설 문자열 0건, 피드백은 제출 후에만 존재.
- 산출물은 `topic.dir` 아래 `visual/`·`answers/`에만 쓰고 스킬 폴더·`vendor/edulab/` 원본을 수정하지 않았다.

## 읽지 말 것

- `references/core/**` 규칙 정본을 이 모듈 문구로 재정의하지 않는다(필요한 절만 포인터로 따른다).
- `vendor/edulab/**` 원본, `references/edulab/**`, `modules/edulab/adapters/**` 내부 구현은 이 모듈의 정본이 아니다(edulab 모듈 경유).
- 트리거가 맞지 않는 다른 모듈의 파일·정본, 그리고 `references/visual/*` 전체를 조건 없이 한 번에 읽지 않는다(해당 절만 읽는다).
- `assets/**`·`examples/**` 본문을 컨텍스트에 붙이지 않는다(스크립트·검사가 소비한다).
