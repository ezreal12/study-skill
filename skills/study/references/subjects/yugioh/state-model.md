# subject-yugioh 상태 모델 정본

이 문서는 `skills/study/examples/yugioh/summon-rules-demo.spec.json`의 검증된 예시에서 사용하는 상태 변수와 파생 규칙을 정리한 과목팩 정본 참조다. 근거 없는 카드·룰 값을 추가하지 않는다. 새 규칙은 `sources/`와 `shelf.md`에서 메인 에이전트가 직접 확인한 자료(`확인` 태그)가 있을 때만 갱신한다.

## 상태 변수

| id | label | type | initial | min | max | step | unit |
|---|---|---|---|---|---|---|---|
| `fieldSlots` | 필드 빈 자리 | number | 0 | 0 | 2 | 1 | 칸 |
| `deckMonsters` | 덱 몬스터 수 | number | 1 | 0 | 3 | 1 | 마리 |
| `banishedMonsters` | 제외 몬스터 수 | number | 0 | 0 | 3 | 1 | 마리 |

## 파생 규칙 (`summonable`)

- `possible` (소환 가능): `fieldSlots >= 1` 그리고 `deckMonsters >= 1`일 때. 설명: 필드에 빈 자리가 있고 덱에 몬스터가 있다.
- `blocked` (소환 불가능): 위 조건이 아닐 때(기본 규칙 `always`). 설명: 빈 자리나 덱 몬스터가 부족하다.
- `banishedMonsters`는 제외 영역 확인용 상태 변수이며, 현재 예시 파생 규칙은 `fieldSlots`와 `deckMonsters`만 사용한다.

## 단계(`steps`)와 장면 상태 변화

| 단계 id | 제목 | 패치 |
|---|---|---|
| `st1` | 자리 확보 | `fieldSlots=2`, `deckMonsters=1`, `banishedMonsters=0` |
| `st2` | 자리 부족 | `fieldSlots=0` |
| `st3` | 제외 영역 확인 | `fieldSlots=1`, `banishedMonsters=2` |

- 각 단계는 이전 상태에 패치를 적용하며, 장면(`state-board`)과 설명(`narration`)이 같은 상태를 가리킨다.
- `step`/`pause`/`explore`/`return-to-step`/`reset` 조작은 `assets/lesson-template.html`이 소유하고, 위젯은 `assets/widgets/{state-board,rule-controls,parameter-explorer}.js`를 사용한다.
- 공개 문제지에는 정답·해설을 넣지 않는다. 정답 키와 해설은 `examples/yugioh/summon-rules-demo.key.json`처럼 별도 키 파일에만 둔다.

## 예시와 검증

- 예시: `examples/yugioh/summon-rules-demo.spec.json`, `examples/yugioh/summon-rules-demo.key.json`, `examples/yugioh/summon-rules-demo.html`
- 검사: `node skills/study/scripts/check-visual.mjs --schema`, `node skills/study/scripts/check-visual.mjs --router`, `node skills/study/scripts/check-lesson.mjs`, `node skills/study/scripts/run-study-e2e.mjs --case visual-state`
