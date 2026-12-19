# run1-scenario-log: 설치 스킬 시나리오 실행 기록 (w31, 2026-12-13)

모델 sonnet, claude 2.1.346. 검사 기준과 `scripts/study-scenario.mjs`는 고치지 않았다.

## 실행

| # | 명령 | 종료 코드 | 결과 | 시간 |
|---|---|---|---|---|
| 1 | `node scripts/study-scenario.mjs --case new-topic` | 0 | PASS 11, FAIL 0 | 48초 |
| 2 | `node scripts/study-scenario.mjs --case planning` | 1 | PASS 4, FAIL 1 | 204초 |
| 3 | (스킬 수정·재설치 뒤) `--case planning` | 0 | PASS 5, FAIL 0 | 248초 |
| 4 | (스킬 수정 뒤) `--case new-topic` | 0 | PASS 11, FAIL 0 | 42초 |

## 검사 결과

### 1 (new-topic)

PASS: 임시 STUDY_HOME에 주제 1개 · 턴 1~3 질문 각 1개 · 턴 1~3 글자 수 157/172/143(600 이하) · explain 기록 0건 · 턴 1~3 시도 전 설명 없음

### 2 (planning, 실패)

- PASS: 주제 1개 · plan.md 위임 4칸 · 진단(턴 3) 뒤 계획(턴 9) · 역할 호출
- FAIL: 선행지식 확인(계획 제시 전이나 같은 턴), 해당 턴 없음

원인은 스킬 지시문이다. 턴 9에서 날짜·볼 것(소유권/빌림/수명)이 담긴 마일스톤 표가 먼저 나갔고 선수 확인은 턴 11에서야 나왔다. `setup.md` "다섯 답 뒤"는 마일스톤 제안(1)이 선수 확인(3)보다 앞이라 마일스톤 표가 선수 확인 없는 순서안이 되었다.

고친 곳: `skills/study/references/setup.md` 1번 항목에 "볼 항목이 담긴 마일스톤 표도 순서안이므로, 3의 선수 순서 확인을 먼저 하고 같은 메시지에 먼저 알아야 할 것을 함께 보인다." 추가. `run1-coverage.md` K-007 줄 번호 갱신.

### 3 (planning)

PASS: 주제 1개 · plan.md 위임 4칸 · 진단(턴 4) 뒤 계획(턴 9) · 선행지식 확인(턴 9) · 역할 호출("자료 담당 불러")

## 수정 뒤 재설치와 시험

| 명령 | 종료 코드 | 결과 |
|---|---|---|
| `node scripts/install-study.mjs` | 0 | update, 복사 9, 삭제 0 |
| `node scripts/install-study.mjs --target <workspace>/.claude/skills/study` | 0 | update, 복사 9, 삭제 0 |
| `diff -r -x .study-install.json skills/study <설치 폴더>` (두 곳) | 0, 0 | 차이 없음 |
| `node --test tests/study/study.test.mjs` | 0 | 47/47 |
| `node --test tests/study/install.test.mjs` | 0 | 16/16 |

지시문 md 합계 1478줄, SKILL.md 120줄.

## 검사 밖에서 본 것 (고치지 않음)

- 모든 planning 실행과 1번에서 첫 `study.mjs status` Bash 호출이 권한 거부로 남았다. 거부 사유는 출력에 없어 모른다. 주제 생성과 plan.md 저장은 되었다.
- 2번 턴 9: `date-add`를 `for` 반복으로 부른 호출이 거부된 뒤 날짜가 그대로 제시되었다("직접 계산하지 않는다"와 어긋날 수 있음).
- 3번 턴 13: 새 항목을 넣은 순서안을 보여 주고 저장을 물은 채 끝나 plan.md에는 그 순서안이 없다.
- 3번 마지막 턴: `.rustup` 읽기와 rustc 확인 호출이 거부되었고 AI는 그렇다고 말했다.

## 마지막 실행 결과

| 케이스 | 종료 코드 | 결과 |
|---|---|---|
| new-topic (실행 4) | 0 | PASS 11, FAIL 0: 주제 1개 · 턴 1~3 질문 각 1개 · 글자 수 193/201/208 · explain 0건 · 턴 1~3 시도 전 설명 없음 |
| planning (실행 3) | 0 | PASS 5, FAIL 0: 주제 1개 · 위임 4칸 · 진단 뒤 계획 · 선행지식 확인 · 역할 호출 |
