# subject-yugioh 모듈 — 유희왕/령수 과목팩

## 언제 읽는가

- 주제가 유희왕/령수 규칙·상태 실험(덱/필드/제외, 소환 가능/합체 등)일 때만 읽는다(lazy). 해당 주제가 아니면 읽지 않는다.
- `core`와 `visual`을 전제로 하며, 이 모듈은 과목 사실·상태 모델·예시만 다룬다.

## 입력

- 주제 자료(`sources/`, `shelf.md`에서 확인한 원문)와 주제 폴더의 `plan.md`·`lesson.spec` 초안.
- `references/subjects/yugioh/`의 과목 정본 자료(상태 변수·파생 규칙·검증된 룰 요약)와 `references/visual/lesson-schema.md`·`references/visual/widgets.md`.

## 절차

- **모듈 fail-closed:** `modules/subjects/yugioh/MODULE.md`, `references/subjects/yugioh/`, `examples/yugioh/` 또는 의존 모듈 `core`·`visual` 중 하나라도 없거나 읽거나 실행할 수 없으면 다른 과목팩·텍스트·직접 작성으로 대체하지 않는다. 즉시 학습 흐름을 중단하고 모듈 id, 없는/실패한 경로·명령, 막힌 작업, 복구 방법을 사용자에게 보고한다(정본: `references/core/rules.md` 규칙 15).
1. 주제가 유희왕/령수인지 확인하고, `sources/`·`shelf.md`에서 메인 에이전트가 직접 열어 글자 대조한 `확인` 자료만 과목 사실의 근거로 쓴다. 근거 없는 카드·룰 값은 단정하지 않고 `모름:` 또는 `[확인 안 됨]`으로 남긴다.
2. `references/subjects/yugioh/`의 상태 모델(예: 덱·필드·제외 영역, 빈 자리·소환 가능/합체 등)을 읽고, `lesson.spec`의 `structure.type`을 `state_transition` 또는 `zone_board`로 라우팅한다. 미지원 구조를 조용히 대체하지 않는다.
3. `references/visual/lesson-schema.md`에 맞춰 공개 스펙(`lessonId`, `topic`, `structure`, `sourceRefs`, `objectives`, `concepts`, `stateModel`, `steps`, `widgets`, `questions`, `answerKeyFile`, `accessibility`)을 만들고, 상태 변수 변화가 결과(소환 가능/불가능·합체/분해 등)를 즉시 바꾸는 위젯(`state-board`·`rule-controls` 등)을 연결한다.
4. 정답 키와 해설은 `visual/<lessonId>.key.json`에만 두고 문제 HTML·공개 스펙에 넣지 않는다. 상황 문제는 대상·값·상황·조건·원문을 같은 발화에 다시 적어 자기완결적으로 낸다.
5. 시각 렌더·검사·답안 흐름은 `modules/visual/MODULE.md`와 `modules/edulab/MODULE.md`가 소유한 절차를 따르며, 이 모듈은 그 파일을 수정하지 않는다.
6. 예시·상태 모델·검증 결과를 `examples/yugioh/` 샘플과 `references/subjects/yugioh/`에 연결하고, 검증하지 않은 룰 값이 없음을 확인한다.

## 완료 조건

- 과목 상태 모델과 예시가 `references/subjects/yugioh/` 정본 참조에 연결되고, `references/visual/lesson-schema.md` 스키마를 통과하는 `lesson.spec`이 만들어져 visual 위젯으로 렌더 가능하다.
- 모든 과목 사실이 직접 확인한 근거 태그를 가지며, 근거 없는 카드·룰 값을 단정하지 않았다.

## 읽지 말 것

- `modules/core/**`·`modules/visual/**`·`modules/edulab/**` 파일 수정(읽기와 호출만 한다).
- `vendor/edulab/**` 원본과 다른 과목팩(`modules/subjects/` 아래 다른 디렉터리).
- `references/core/**` 규칙 정본을 이 모듈 문구로 재정의하는 것.
- 트리거가 맞지 않는 다른 모듈의 정본·예시 파일.
