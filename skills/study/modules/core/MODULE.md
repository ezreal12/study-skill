# core 모듈 — 기존 학습법·진행 정본

## 언제 읽는가

- 모든 학습 세션(always). 기본 모듈이며, 트리거와 관계없이 항상 읽는다.
- 학습법 21개(기능 1~19·21·22), 입장·진행·마무리·역할, 저장·검증을 실행할 때.

## 입력

- 사용자 요청과 답, 주제 폴더(`~/.study/<topic>/` 또는 `STUDY_HOME`), `study.mjs status`·`topic-init`·`session-start` 출력.
- 라우터 `SKILL.md`, 정본 규칙 `references/core/rules.md` 전체.

## 절차

1. `references/core/rules.md` 전체를 먼저 읽고 우선순위(§0), 매 턴 지킬 것 15개, 보내기 전 자기점검, 기본 흐름·건너뛰기·기록 관문을 따른다.
2. 세션 입장·끼어들기·마무리는 `references/core/procedure.md`, 역할 6개(ALTER: A 목표 상담, L 자료 담당, T 문답 선생, E 편집자, R 복습 짝, C 모름 지도)는 `references/core/roles.md`를 따른다.
3. 기능별 세부 절차는 아래 정본 표의 한 파일과 절만 읽고 따른다. 다른 파일의 같은 규칙을 다시 쓰지 않는다.
4. 스크립트 호출·저장 형식·`visual/`·`answers/` 규격은 `references/core/memory.md`, 도구 차이는 `references/core/tools.md`를 따른다.
5. 학습 설명·정답·이유 설명·교재 설명과 문제·답안을 낼 때는 `modules/index.md`의 `visual` 모듈을 기본으로 읽는다. 키 없는 edulab 산출물은 `edulab` 모듈을, 유희왕/령수 주제는 `subject-yugioh` 모듈을 추가로 읽는다.
6. **모듈 fail-closed:** 선택한 모듈이나 의존 모듈의 `MODULE.md`, 그 모듈이 소유한 정본·자산·스크립트, 필요한 도구가 없거나 읽거나 실행할 수 없으면 다른 모듈·텍스트·직접 작성·추측으로 대체하지 않는다. 즉시 학습 흐름을 중단하고 모듈 id, 없는/실패한 경로·명령, 막힌 작업, 복구 방법을 사용자에게 보고한다. 정본: `references/core/rules.md` 규칙 15.

기능 21개 보존 매핑(정본 위치):

| 기능 ID | 기능 | 정본 위치 |
|---|---|---|
| 1 | 목표 인터뷰(5문답·학습 설계안·목표 다시) | `references/core/setup.md` § 5문답과 학습 설계안 / 목표 인터뷰 / 다섯 답 뒤 / 목표 다시 |
| 2 | 자료 고정(선택)·웹 조사 허락·학습 전 관문 | `references/core/setup.md` § 자료 고정 / 웹 조사 / 학습 전 관문 |
| 3 | 간격 복습 | `references/core/session.md` § 복습 / 복습 항목 넣기, `scripts/study.mjs`(불변) |
| 4 | 사전질문 | `references/core/session.md` § 사전질문 |
| 5 | 시도 | `references/core/session.md` § 시도, `references/core/rules.md` § 기본 흐름·기록 관문 |
| 6 | 피드백 | `references/core/session.md` § 피드백 / 정답·이유 설명 |
| 7 | 왜? 설명(사용자가 설명) | `references/core/session.md` § 왜? 설명 |
| 8 | 재진술 | `references/core/session.md` § 재진술, `scripts/study.mjs`(불변) |
| 9 | 힌트·모르겠어요 | `references/core/session.md` § 힌트 / 모르겠어 |
| 10 | AI 설명 | `references/core/session.md` § AI 설명 / 예시 / 전체에서 세부로 |
| 11 | 질문 쪼개기(Least-to-Most) | `references/core/session.md` § 질문 쪼개기 |
| 12 | 원리부터 묻기(Step-Back) | `references/core/session.md` § 원리부터 |
| 13 | 근거 표시·자료 충돌 | `references/core/evidence.md` § 13. 근거 표시와 자료 충돌 |
| 14 | AI 답 검증(CoVe) | `references/core/evidence.md` § 14. AI 답 검증 (CoVe) |
| 15 | 모름 목록 | `references/core/evidence.md` § 15. 모름 목록 |
| 16 | 결과물 비평(무효 문항 3종) | `references/core/outputs.md` § 16. 결과물 비평 |
| 17 | 카드 골라내기 | `references/core/outputs.md` § 17. 카드 골라내기 |
| 18 | 코넬 노트 | `references/core/outputs.md` § 18. 코넬 노트 |
| 19 | 제텔카스텐 | `references/core/outputs.md` § 19. 제텔카스텐 |
| 21 | 회고·진도 | `references/core/retro.md` § 21. 회고와 진도 |
| 22 | 다른 분야 유추 질문 | `references/core/retro.md` § 22. 다른 분야 유추 질문 |

교재 방식 예외는 `references/core/textbook.md`, 저장 형식은 `references/core/memory.md`가 정본이다.

## 완료 조건

- 진행 중인 학습 단계의 관문(입장 절차, 시도 저장 전 점검, 재진술 기록 전 점검, AI 설명 전 검증·기록 관문, 마무리 1~5)이 완료되고, 완료·실패 보고를 결과·실행 명령·산출물 경로 한 줄로 남겼다.
- 21개 기능의 규칙을 삭제·약화하지 않았고, 모든 판정·기록이 실제 파일·스크립트 출력에 근거한다.

## 읽지 말 것

- 트리거가 맞지 않은 `modules/visual/MODULE.md`, `modules/edulab/MODULE.md`, `modules/subjects/*/MODULE.md`.
- `vendor/edulab/**` 원본, `assets/**` 본문(스크립트·어댑터만 소비).
- `references/visual/**`, `references/edulab/**`, `references/subjects/**` 정본(해당 모듈이 선택됐을 때만 그 모듈을 통해 읽는다).
