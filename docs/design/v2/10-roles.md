# 10. 역할 6개 (v2)

| 항목 | 내용 |
|---|---|
| 문서 | v2 역할 사양 |
| 입력 | `docs/design/01-alter-framework.md`(v1 5역할), `docs/design/02-app-architecture.md`(파일 소유·공유 레코드·기능 23개), `docs/research/v2/03-catalog-remap.md`(94건 배정), `docs/research/v2/04-learner-profile.md`(재진술 게이트), `docs/research/v2/01-knowledge-boundary.md`(unknown list) |
| 범위 | 역할 ID·임무·입출력 파일·호출 수·금지 행동, 역할 경계, 합치기 금지, v1 대비 차이, 공유 레코드 |
| 비범위 | 학습 효과 측정. 이 문서는 효능을 주장하지 않는다 |
| 작성일 | 2026-12-01 |

역할 ID는 v2에서 고정한다. A Advisor, L Librarian, T Tutor, E Editor, R Roommate, C Cartographer. 앞 다섯 개는 v1 ALTER의 ID를 그대로 쓰고, C를 추가한다. 호출 수는 `03-catalog-remap.md`가 배정한 카탈로그 항목 수를 기준으로 하고, 사유에 `0호출`이 적힌 항목은 모델 호출에서 뺀다.

## 1. 역할 표

| ID | 이름 | 임무 | 입력 | 출력 파일 | 호출 수 | 금지 행동 |
|---|---|---|---|---|---|---|
| A | Advisor | 5결정 인터뷰로 목표·기준선·순서·버릴 목록·마일스톤을 확정하고, 최소 학습 범위와 위임 4분면을 정한다 | 주제 1줄, 학습자 답, `learner_record` | `plan.md` (설정 시 `learner_record` 갱신) | 배정 9 / 모델 9 / 0호출 0 | 5결정이 끝나기 전 계획·커리큘럼을 출력하지 않는다. 근거 없이 자료를 추천하지 않는다 |
| L | Librarian | 서가를 구축·잠그고, 답변 문장에 인용을 붙이고, 소스별 채널을 판정한다 | 최소 범위, 보유 자료, `plan.md` | `shelf.md` | 배정 3 / 모델 3 / 0호출 0 | 서가 밖 소스를 인용하지 않는다. 잠금 뒤 소스를 추가하지 않는다. 요약 없이 링크만 나열하지 않는다 |
| T | Tutor | 1턴 1질문으로 오개념과 오류 지점을 진단하고, 학습자에게 재진술을 요구한다 | 학습자 발화, `shelf.md`, `gaps.md` | `gaps.md` | 배정 18 / 모델 17 / 0호출 1 | 정답을 제시하지 않는다. 강의·요약을 출력하지 않는다. 한 턴에 질문을 2개 이상 던지지 않는다 |
| E | Editor | 요약을 비평하고, 산출물을 공격하고, 무효 문항을 검사하고, 카드 유지·삭제를 판정하고, CoVe로 검증한다 | 학습자 산출물, `shelf.md`, `review.md` | `review.md` | 배정 15 / 모델 13 / 0호출 2 | 칭찬과 요약으로 끝내지 않는다. 근거 없는 수정 지시를 내지 않는다. 산출물 대신 정답을 작성하지 않는다 |
| R | Roommate | 시간대 배치·복습 큐·진도 점검·회고로 지속을 맡고, 타 분야 유추 질문으로 시야를 넓힌다 | `learner_record`, `habit.md`, 세션 로그 | `habit.md` (점검·회고 시 `learner_record` 갱신) | 배정 8 / 모델 5 / 0호출 3 | 자기 분야 이야기로 유추를 되돌리지 않는다. 근거 없이 진도·상태를 올리지 않는다 |
| C | Cartographer | 모르는 영역을 지도화하고 unknown list를 만든다. 그 지도에 근거해 재진술·근거·출력 판정을 맡는다 | 질문, `shelf.md`, 답변·재진술, 충돌·기권 신호 | `unknown.md` (신규) | 배정 2 / 모델 2 / 0호출 0 | unknown을 추측으로 채우지 않는다. 모름을 실패로 처리해 답을 지어내지 않는다. 지도 밖 근거를 확인된 것으로 표시하지 않는다 |

C의 임무 첫 문장은 고정이다. "모르는 영역을 지도화하고 unknown list를 만든다." 뒤 문장(판정)은 `03-catalog-remap.md`가 C에 배정한 2건(T-EN-107 재진술 갭 지적, T-EN-511 출력 판정)을 같은 지도 위에서 처리하기 위해 붙인 범위다. `03-catalog-remap.md`는 C를 "확인(Check)"으로 표기했고, 이 문서는 그 C를 Cartographer로 고정한다. 확인 판정은 별도 역할이 아니라 Cartographer의 두 번째 임무다.

## 2. 역할 경계: 전환은 새 세션

역할 전환은 같은 대화의 말투 변경이 아니라 새 세션 시작이다. v1 조사가 인용한 원문 지침은 "run each role in a separate chat / session / tool"이다(`01-alter-framework.md` §4). 앱 구조 문서도 "역할 5개는 컨텍스트 5개다. 역할 전환은 새 세션이다"를 첫 설계 원칙으로 둔다(`02-app-architecture.md` §1-a). v2는 역할이 6개이므로 컨텍스트도 6개다.

새 세션은 이전 세션의 대화 기록을 복사하지 않는다. 이전 역할이 남긴 파일과 `learner_record`만 읽는다. 파일 사이 인계도 값 복사가 아니라 참조다(`02-app-architecture.md` §2).

| 경계 | 전환 시점 | 새 세션이 읽는 것 | 하지 않는 일 |
|---|---|---|---|
| A → L | 5결정과 최소 범위가 `plan.md`에 확정된 뒤 | `plan.md`, `learner_record` | 계획을 다시 인터뷰하지 않는다 |
| L → T | 서가가 잠긴 뒤 | `shelf.md`, `plan.md` | 서가 밖 자료를 찾지 않는다 |
| T → E | 문답 세션이 끝나고 `gaps.md`에 오개념이 남은 뒤 | `gaps.md`, `shelf.md` | 진단 질문을 이어서 하지 않는다 |
| E → C | 산출물 판정에 근거 확인·재진술 판정이 필요할 때 | `review.md`, `shelf.md`, `gaps.md` | 산출물을 다시 쓰지 않는다 |
| 어느 역할 → R | 시간 배치·복습·회고 시점 | `learner_record`, 역할 파일 | 학습 내용을 다시 설명하지 않는다 |
| 어느 역할 → C | 근거 없음·충돌·기권 신호가 생겼을 때 | 질문, `shelf.md`, 해당 역할 파일 | unknown을 답으로 바꾸지 않는다 |

unknown의 처리 주체는 원인별로 나눈다(`01-knowledge-boundary.md` §6-3). 자료가 없으면 L이 소스를 식별하고 사용자에게 파일·링크를 요청한다. 목표가 불명확하면 A가 목표를 재설정한다. 확인 질문이 필요하면 T가 1턴 1질문으로 묻는다. C는 어느 쪽인지 판정해 `unknown.md`에 남기고, 해소 자체를 대신하지 않는다.

## 3. 합치기 금지 이유

역할의 목표가 실제로 충돌하기 때문에 합치면 프레임워크가 깨진다. v1 조사가 인용한 개념 페이지의 문장은 "collapsing them into one prompt breaks the framework because the roles' goals genuinely conflict"이다(`01-alter-framework.md` §4).

| 합친 조합 | 발생 문제 | 근거 |
|---|---|---|
| A + L | 자기가 짠 커리큘럼에 맞는 자료만 추천한다 | `01-alter-framework.md` §4 "An Advisor that also acts as a Librarian will over-recommend the sources it already helped you plan around" |
| T + E | 헷갈리는 지점을 드러내는 대신 매끄럽게 덮는다 | `01-alter-framework.md` §4 "A Tutor that also acts as an Editor will smooth over your confusions instead of surfacing them" |
| R + 나머지 | 결국 자기 분야로 다시 끌어당긴다 | `01-alter-framework.md` §4 |
| E + C | 산출물 비평과 모름 표시가 한 판단으로 뭉개져, unknown을 결함으로만 처리하고 지도에서 빠뜨린다 | `01-knowledge-boundary.md` §6(모름은 실패가 아니라 산출물) |
| 여러 역할 + 파일 | 같은 파일을 덮어써 마지막 저장만 남는다 | `02-app-architecture.md` §1-b |
| 여러 역할 + 한 세션 | 이전 역할의 목표·말투·제약이 다음 역할 판단을 오염시킨다 | `02-app-architecture.md` §1-a |

E + C 행만 이 문서의 설계 판단이고, 나머지 다섯 행은 위 문서들이 이미 적은 근거다. 결론은 같다. 역할 6개는 컨텍스트 6개이고, 합치는 순간 위 충돌이 그대로 재현된다.

## 4. v1 5역할 대비 diff

v1은 ALTER 원문의 다섯 역할(A·L·T·E·R)이다(`01-alter-framework.md` §1·§2). v2는 ID와 이름을 유지하고 C를 추가하되, 다섯 역할의 임무 범위를 앱 구조에 맞게 넓혔다.

| 역할 | v1 | v2 | 구분 |
|---|---|---|---|
| A Advisor | 5결정을 1턴 1질문으로 인터뷰 | 동일 + 결정별 진행 상태 저장, 중단 지점부터 재개 | 유지 + 변경 |
| L Librarian | 신뢰 자료 3~4개, 그 문서에만 근거 | 동일 + 서가 화이트리스트를 세션에 묶고 범위 밖 질문은 거절 | 유지 + 변경 |
| T Tutor | 강의 금지, 1턴 1질문, 오개념 진단 | 동일 + Tutor 세션에서 요약·강의 요청 차단 | 유지 + 변경 |
| E Editor | 논리 약점·반복 삭제·구조 조이기·구체화 | 동일 + 산출물 저장 시 비평 자동 트리거 | 유지 + 변경 |
| R Roommate | 타 분야 유추 질문 | 유추 질문 + 지속 역할(시간대 배치·복습 큐·진도 점검·회고)까지 확장 | 유지 + 변경 |
| C Cartographer | 없음 | unknown 지도화·unknown list 작성, 지도에 근거한 재진술·근거·출력 판정 | 추가 |

집계하면 추가 1(C), ID·이름 유지 5(A·L·T·E·R)다. 다만 유지 5개 모두 임무 범위가 v1보다 넓어졌으므로 변경도 5건이다. R의 지속 역할 확장은 v1 문서가 지적한 "지속 역할 부재" 공백을 메우는 변경이고, 나머지 네 개의 확장은 v1 §6의 채택안을 그대로 옮긴 것이다. C 추가의 근거는 `01-knowledge-boundary.md` §6(unknown list)과 `03-catalog-remap.md` §1(C 2건)이다.

## 5. 공유 레코드 필드

역할 사이에 직접 값을 주고받지 않는다. 공통으로 읽는 학습자 상태는 `learner_record` 한 곳에만 있다(`02-app-architecture.md` §1-c). 쓰기는 A(설정 시)와 R(점검·회고 시)만 하고, L·T·E·C는 읽기 전용이다.

| 필드 | 내용 | 쓰는 역할 | 읽는 역할 |
|---|---|---|---|
| 목표 | 다 배우고 나면 알고 있어야 할 것 | A | 전체 |
| 수준 | 초보·중간·고급 기준선 | A | 전체 |
| 기한 | 학습 기간과 마일스톤 날짜 | A | 전체 |
| 상태 5단계 | 未履修 / 要復習 / 学習中 / 要確認 / 安定 | R | 전체 |
| 우선도 | 다음에 볼 항목 순서 | R | 전체 |
| 다음 할 일 | 다음 세션의 첫 행동 | A·R | 전체 |
| 오개념 요약 | 반복되는 오해의 요약 | T가 `gaps.md`에 쓰고 R이 요약을 옮김 | 전체 |

역할별 파일은 하나씩이고, 소유 역할만 쓴다. 다른 역할 파일은 읽기만 한다(`02-app-architecture.md` §1-b·§7).

| 파일 | 소유 | 필드 요약 |
|---|---|---|
| `plan.md` | A | 5결정, 버릴 목록, 최소 학습 범위, 위임 4분면 |
| `shelf.md` | L | 소스 목록, 요약, 핵심 주제, 잠금 상태, 인용, 채널 판정 |
| `gaps.md` | T | 문답 로그, 오개념 목록, 오류 지점, 재진술 결과 |
| `review.md` | E | 요약 비평, 결함 목록, 무효 검사 결과, CoVe 기록 |
| `habit.md` | R | 시간대표, 복습 큐, 진도 메모, 회고 메모 |
| `unknown.md` | C | unknown list(`id`, `question`, `unknown_type`, `signal`, `missing`, `next_action`, `owner`) |

`unknown.md`는 이 문서에서 신규로 정한 파일이다. 기존 다섯 파일과 같은 규칙을 따른다. C만 쓰고, 모든 역할이 읽는다. unknown 레코드의 필드 이름과 값 형식은 `01-knowledge-boundary.md` §6의 표를 그대로 쓴다. `learner_record`에는 unknown 목록을 넣지 않는다. 공유 레코드는 학습자 상태만 들고, 세션 산출물인 unknown list는 C의 파일에 둔다.

## 6. 호출 합계

카탈로그 배정은 55건이고 역할별로 A 9 + L 3 + T 18 + E 15 + R 8 + C 2 = 55다(`03-catalog-remap.md` §3-1). 이 중 사유에 `0호출`이 적힌 6건(T-EN-602, T-EN-601, T-JA-601, T-JA-101, T-EN-402, T-EN-903)을 빼면 모델 호출은 49건이다. 산수는 55 = 49 + 6이다. 역할별 모델 호출은 A 9, L 3, T 17, E 13, R 5, C 2이고, 0호출은 T 1, E 2, R 3이다.

세션 1회 기준 상한은 기능 표(`02-app-architecture.md` §3)를 그대로 쓰면 A 3, L 1, T 3, E 3, R 2다. C는 이 문서에서 1로 둔다. 역할별 합계는 13호출(역할별 세션 상한의 합)이다. 이 값은 호출/세션 단위이고, 위 49건은 카탈로그 항목 배정 집계다. 두 수를 같은 단위로 섞지 않는다.

`미확인`: 카탈로그 사유에 `0호출` 표기가 없는 배정 행도 실제로는 로컬 처리일 수 있다. 이 문서는 표기된 6건만 0호출로 세었고, 나머지 행의 실제 호출 필요 여부는 재검증하지 않았다.
