# study 모듈 선택표

라우터 `SKILL.md` → `modules/index.md` → 선택된 `modules/<id>/MODULE.md`만 읽는다. 정본 규칙은 `references/core/`에 있다.

기계 판독 정본은 `modules/manifest.json`이며, 이 표의 모듈 id·경로·트리거는 manifest와 1:1로 일치한다.

## 모듈 선택표

| 모듈 id | 읽는 때(트리거) | 읽을 파일 | 정본 참조(소유) | 의존 모듈 | 읽지 말 것 |
|---|---|---|---|---|---|
| `core` | 모든 세션(항상). 학습법 21개, 입장·진행·마무리·역할, 저장·검증 정본 | `modules/core/MODULE.md` | `references/core/` | 없음 | 트리거가 맞지 않은 visual·edulab·subjects 모듈 파일 |
| `visual` | 학습 설명·정답·이유 설명·교재 설명과 문제·답안을 낼 때(기본). 8개 형식 선택·상태 위젯·`step/pause/explore`·답안 제출도 이 모듈이 맡는다 | `modules/visual/MODULE.md` | `references/visual/` | `core`, `edulab` | core 규칙 정본, vendor/edulab 원본 |
| `edulab` | 키 없는 edulab 5개 모듈(수학 문제집·입체기하·해석기하·화학 반응·math-video lesson preview) 생성 요청 | `modules/edulab/MODULE.md` | `references/edulab/`, `vendor/edulab/` | `core` | vendor 원본 패치, visual·core 규칙 |
| `subject-yugioh` | 주제가 유희왕/령수 규칙·상태 실험(덱/필드/제외, 소환 가능/합체 등)일 때 | `modules/subjects/yugioh/MODULE.md` | `references/subjects/yugioh/` | `core`, `visual` | visual 엔진 코드, 다른 과목팩, edulab 원본 |

## 선택 규칙

- 기본은 `core`만 읽는다. 학습 설명·정답·이유 설명·교재 설명과 문제·답안을 낼 때는 `visual`을 기본으로 함께 읽는다. 그 밖의 트리거가 맞으면 해당 모듈을 추가로 읽는다.
- 둘 이상 맞으면 위 표 순서대로 읽는다.
- **모듈 fail-closed:** 선택한 모듈이나 의존 모듈의 `MODULE.md`, 그 모듈이 소유한 정본·자산·스크립트, 필요한 도구가 없거나 읽거나 실행할 수 없으면 다른 모듈·텍스트·직접 작성·추측으로 대체하지 않는다. 즉시 학습 흐름을 중단하고 모듈 id, 없는/실패한 경로·명령, 막힌 작업, 복구 방법을 사용자에게 보고한다. 조용히 넘기거나 폴백하지 않는다. 정본: `references/core/rules.md` 규칙 15.
- 미지원 구조·미등록 모듈은 조용히 대체하지 않고 오류로 알린다.

## 충돌 규칙

`core` 규칙과 모듈 절차가 어긋나면 `references/core/rules.md`의 지시 우선순위를 따른다.
