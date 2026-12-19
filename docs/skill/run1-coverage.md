# run1-coverage: 1차 49건 반영 점검표

작성 2026-12-13(통합 점검 w29). 요구는 `docs/audit/merged/items.jsonl`의 `need`를 조각으로 나눈 것이다. 줄 번호는 현재 파일 기준이다.

파일 약칭: `SKILL.md`는 `skills/study/`, `study.mjs`는 `skills/study/scripts/`, `study.test.mjs`는 `tests/study/`, 나머지 `.md`는 `skills/study/references/`.

"보류" 칸은 사용자 결정이 필요해 새로 정하지 않고 스킬에 쓰지 않은 것이다(`defects/D1.md`~`D4.md`, `run1-map.md` 보류 목록). `-`는 보류 없음. need 조각은 모두 반영했다.

## 표

| ID | need 조각 | 반영 파일:줄 | 보류 |
|---|---|---|---|
| K-001 | 6역할 이름과 할 일 | SKILL.md:73-84 | - |
| K-001 | 역할별 금지 | SKILL.md:79-84 · retro.md:66,85 · outputs.md:9 | D1-12(T 금지의 "질문 2개 이상"은 역할 표에 안 씀. 매 턴 규칙 1만), D2 B-7(역할별 새 컨텍스트) |
| K-001 | 역할별 읽는 파일·쓰는 파일 | SKILL.md:79-84,86 · records.md:13 · retro.md:5 | D1-20(재진술 판정 담당. 요청은 T) |
| K-001 | "자료 담당 불러" 지정 호출 | SKILL.md:75,99 | - |
| K-007 | 순서안 전에 선행 개념 확인 | setup.md:40,42 | - |
| K-008 | 짧은 진단 문제 | setup.md:30-32 | - |
| K-008 | 초보·중간·고급 기준선(AI 추정, 사용자 확정, 건너뛰면 기록) | setup.md:33-34 · records.md:272 | D4-04(판정 기준) |
| K-008 | 결과를 순서·깊이에 반영 | setup.md:33 | - |
| K-009 | 위임 4칸(Just Me/Delegated/Centaur/Automated) 배치 | setup.md:44,49-53,59 · records.md:256-260 | - |
| K-010 | 결정별 진행 상태 저장 | setup.md:25 · records.md:271 | D4-17(파일 고르는 새 규칙 없음. 기존 주제 폴더 plan.md) |
| K-010 | 남은 질문부터 재개 | SKILL.md:35 · setup.md:26 | - |
| K-011 | AI 순서안은 다섯 답 뒤에 | setup.md:24,36 · SKILL.md:79 | D4 경계(건너뛴 칸을 끝난 결정으로 셀지) |
| K-013 | 버릴 것과 별도의 최소 범위(20% 핵심) 1문장 | setup.md:43 · records.md:250,273 | - |
| K-013 | 버릴 항목별 이유 | setup.md:43 · records.md:251 | - |
| K-013 | 자료를 모을 때 최소 범위를 입력으로 | setup.md:82 | - |
| K-014 | 학습 기간 칸 | setup.md:40 · records.md:247 | - |
| K-014 | 마일스톤 3개에 실제 날짜(상대 기간·D-day는 date-add) | setup.md:28,40 · records.md:274,171 · study.mjs:315 · study.test.mjs:616 | D4 경계(도달 불가·미달 판정) |
| K-017 | 목표·순서·자료 목록 주 1회 점검 제안, 한 번만·재촉 없이 | SKILL.md:33,42 (입장 첫 메시지: plan.md가 있고 1단계 `status`의 `studiedThisWeek`가 `false`면 덧붙임. 한 번뿐, 재촉 없음) · SKILL.md:46,56 · records.md:91 (안 받으면 `skip` 로그 `--text weekly_check`. 새 로그 종류 없음, `retroDue`와 공유하지 않음) · study.mjs:53-56,397 · records.md:38,46 · study.test.mjs:326 (`studiedThisWeek`: `lastStudied`가 오늘과 같은 주(로컬 날짜, 월~일)면 `true`, 다른 주이거나 `null`이면 `false`) · setup.md:63-65,67 ("목표 다시" 절차와 입장 절차 참조. 회고 답에 따른 수정 제안은 별개로 retro.md:56) | - (D4-23 결정됨) |
| K-024 | 검색 → 분석 → 종합 순서 | setup.md:122 | - |
| K-024 | 주장별 출처 인용 | setup.md:122,123 | - |
| K-025 | "자료 밖"이라 알리고 거절·보류 없이 표시해 답함 | setup.md:96 · accuracy.md:36-38 · SKILL.md:64 | - |
| K-025 | 검색 근거는 답에 출처를 붙여 씀 | setup.md:97 · accuracy.md:40 | - |
| K-025 | 서가를 잠근 뒤 서가에 넣지 않음(다음 주 서가 구축에서만) | setup.md:97,124 · accuracy.md:41,110 · SKILL.md:80 | K-026(서가를 언제 어떻게 잠그는지. 대상 밖) |
| K-027 | 요약·핵심 주제·채널 판정·확인 상태(확인/미확인/열람 불가) | setup.md:87 · records.md:312,330 | - |
| K-028 | 붙여넣은 글·대화 기록을 파일로 저장해 서가에 등록 | setup.md:88 · records.md:333,11 · SKILL.md:107 | D1-17(잠금 중 올리는 시점) |
| K-037 | 사전질문·과제 난이도를 수준에 맞춰 조절 | session.md:19 | D1-12(앞 답으로 난이도 변경), D4-04("낮음" 기준) |
| K-037 | "왜?"가 어려우면 선택지형(비교·대조) | session.md:112 | - |
| K-038 | 고쳐 쓰기 뒤 정답·이유 설명 1회(비교·대조여도 포함) | session.md:92-105,83 · SKILL.md:52,54 | D4-06(자동으로 넘기는 쪼개기 횟수) |
| K-038 | 복습 fail·막힘·재진술 실패 포함 | session.md:43,169,130 | - |
| K-039 | 시도 뒤 질문 1번에 답 1번(피드백·고쳐 쓰기를 기다리게 하지 않고 그 턴에 답함) | SKILL.md:61,98 · session.md:68,194 | - (질문 원문 인용은 K-086, 2차 대상이라 넣지 않음) |
| K-042 | 실제로 다루는 내용만(자료 없는 주제 포함) | session.md:57 | D4-19(검수 방법) |
| K-043 | 시도를 못 해도 사전질문 오답은 gaps.md에, 나중에 교정 | session.md:60 · records.md:350,365 | D4-08(교정 판정·닫는 기준) |
| K-045 | "모르겠어"도 쪼개도 막히면 피드백으로 | session.md:75,169 | D1-14·D3-06·D4-06(몇 번 막히면) |
| K-046 | 3턴 연속 무시도 → 범위 1단계 좁힘 → 목표 재설정 제안 | session.md:69 | D4 경계(좁힌 뒤 턴을 다시 셀지) |
| K-047 | 피드백 때 gaps.md 지난 오개념 대조 | session.md:77 | D4-07(0건 마무리), D4-08 |
| K-048 | "왜?" 대상은 앞 피드백에서 고친 내용 | session.md:109,111 | D4-07(0건 마무리) |
| K-051 | 선택지 없이 자유 입력으로 받음, 베낌 불통과 | session.md:118,122 · tools.md:13 · records.md:181 · study.mjs:347 · study.test.mjs:647 | D3-07(가림은 보장 안 됨). 유사도 80%(K-049, 대상 밖). 재진술 중 설명·힌트를 막을지(K-050, 2차 대상, 사용자 결정 대기. 기존 동작: 힌트는 session.md:158 형식만, 요청한 설명은 session.md:194) |
| K-051 | 빠진 용어는 결손 후보(그것만으로 실패 아님) | session.md:123,124 · records.md:367,94 | - |
| K-051 | 인과 접속·자기 예시 1개 | session.md:118,123 | - |
| K-052 | "헷갈린다" 표시 입력과 저장 | session.md:27 · records.md:356,366 | D4 경계(닫는 기준) |
| K-054 | 기법 선택 목록(6종) | session.md:29-33 | - |
| K-054 | 목표에서 벗어나면 다른 기법 | session.md:31 | D4-20("벗어남" 기준) |
| K-055 | 힌트 입력(역할·직전 3턴·단계·오개념·버릴 것·수준)과 단계 제한 | session.md:156 | 재진술 중 힌트를 막을지(K-050, 2차 대상. 지금은 session.md:158 형식만) |
| K-055 | 생성 뒤 버릴 목록 대조 | session.md:156 | - |
| K-056 | 접근법·근거 되묻기 | session.md:109 | - |
| K-078 | 문장·목록·비유 상한, 글자 수 제외 대상(공백 포함 600자) | session.md:198 | - |
| K-079 | 보내기 전 검사, 넘으면 다시 만들고 다시 만든 뒤에도 넘으면 보내지 않고 범위 좁혀 받기 | session.md:201 | D1-16(재생성을 2회 이상으로 늘릴지) |
| K-080 | 막힌 용어만 다시 분해해 묻기 | session.md:176 | D4-06(재분해 깊이·횟수) |
| K-081 | 설명 방식(깊이·학습 방식·말투) 저장·적용 | setup.md:41 · records.md:261 · session.md:20 | - |
| K-081 | 본 순서 앞 선수 내용 순서 | setup.md:42 · records.md:248,275 · session.md:21 | - |
| K-088 | 웹 인용문 글자 대조, URL·확인 날짜·짧은 인용 | accuracy.md:27,32,100 · setup.md:123 · records.md:332 | - |
| K-088 | 실패 시 근거 없음으로 강등, 직접 연 것만 | accuracy.md:32 · setup.md:123 · records.md:332 | - |
| K-089 | 충돌 3유형·4등급 | accuracy.md:74-75 · records.md:334 | - |
| K-089 | 자료끼리(자료 대 웹 포함) 충돌은 자동 판정 없이 매번 나란히 보여 주고 사용자가 고름. 문맥 대 기억·기억 내부는 accuracy.md 기능 13 | accuracy.md:59,61-64,74,76 · records.md:334 · SKILL.md:64 | - |
| K-091 | 웹 허용 주제의 도구 오류는 [확인 안 됨]으로 계속, 대체 도구 없음 | accuracy.md:46,149 · setup.md:128 · tools.md:30 · SKILL.md:66 | - |
| K-091 | 0~1건은 K-096으로, 웹 거절·자료 없음은 [확인 안 됨] | accuracy.md:45,47 | - |
| K-092 | 근거 없는 숫자·날짜·버전·가격·고유명·조건은 말하지 않음 | SKILL.md:64 · accuracy.md:30,101,108,148,168 · setup.md:99 · session.md:200 · outputs.md:75,93 · tools.md:32 | D4-12(고유명·조건의 경계) |
| K-092 | 모델 기억은 일반 개념 설명에만 | accuracy.md:28,30 · setup.md:98 | - |
| K-094 | 부분 일치·자기평가 낮음·일관성 불일치 표시 | accuracy.md:50-52,106,156 · SKILL.md:64 | D4-10(판정 기준, 일관성 표본 절차) |
| K-094 | 전부 불확실이면 모름(P4) | accuracy.md:55 | - |
| K-096 | 검색 0~1건이면 불확실 | accuracy.md:45 · setup.md:125 | D4-11(상위 k, 세는 대상). 사유 이름은 설계에 없어 안 정함 |
| K-098 | 선언 뒤 기억으로 채우지 않음 | accuracy.md:198 · records.md:408 | - |
| K-098 | [확인 안 됨]으로 resolved 금지(근거 필요) | accuracy.md:198 · records.md:407,408 | D1-25(owner 3값/4값. 기존 4값 유지) |
| K-099 | 2턴 연속 미해소 세기와 재시도 금지, 사용자에게 맡김 | SKILL.md:65 · accuracy.md:201,202 | - |
| K-100 | 입장 때 unknown.md 열린 항목 읽기 | SKILL.md:30 · accuracy.md:199 | D4-17 |
| K-100 | 사전질문 재료·비평 입력에 반영 | session.md:56 · outputs.md:65,18 | - |
| K-101 | 새 자료·검색 근거가 들어오면 열린 모름 재확인 | setup.md:101-103 · accuracy.md:200 | D1-17, D4-17 |
| K-102 | 정의·예외·조건·수치 단위로 분해해 대조 | accuracy.md:90,92 | - |
| K-103 | 근거 목록 먼저, 그다음 답 | accuracy.md:90,91 | - |
| K-110 | 비평 지시문 입력에 review.md·gaps.md | outputs.md:18,63-64,72 | D4-17 |
| K-115 | 마무리에 빠진 부분 후보·다음 질문·저장 상태 | SKILL.md:121 | - |
| K-115 | habit.md에 다음 할 일 1개(복제 없음, 입장 때 읽음) | SKILL.md:119,30,33 · records.md:434,443,275 | - |
| K-117 | 우선도 필드, 회고 때 갱신 | records.md:299 · retro.md:51 | D4-21(높음·중간·낮음 배정) |
| K-117 | 우선도 높은 것부터 냄 | session.md:37,56 · records.md:136 | - |
| K-119 | Reflect 칸 | outputs.md:128 · records.md:456 | - |
| K-119 | Review 일정(단서를 복습 항목으로 등록) | outputs.md:129,135 · records.md:465 | - |
| K-119 | 단서 작성 주체는 사용자 | outputs.md:127,133 · records.md:465 | - |
| K-135 | 주제 폴더 learner_record.md 7필드 | records.md:277-301 · setup.md:61 · retro.md:50,52 | D4-21(반복 횟수), D4-24(상태 새 기준. retro.md 표 유지) |
| K-135 | 설정·회고 때만, 쓰는 역할 제한 | records.md:303 · SKILL.md:86 · retro.md:55 · setup.md:65 | - |
| K-136 | 턴마다 문답 로그 | session.md:25 · records.md:364,359 | - |
| K-136 | known/unknown/uncertain 지도(별도 파일 없음) | session.md:25 · records.md:341-345,364 | D4-22(이해됨·확인 필요와 구역 대응) |

## 통합 점검에서 고친 것

| 항목 | 고친 곳 | 내용 |
|---|---|---|
| K-010 | SKILL.md 입장 절차 | 끊긴 인터뷰(인터뷰 칸이 일부만 있음)를 setup.md로 잇는 연결 |
| K-028 | SKILL.md 끼어들기 | 붙여 넣은 글도 서가 등록 말에 넣음 |
| K-038 (D2-03) | SKILL.md, session.md, records.md, retro.md, 계약 §3 | 재진술의 "모르겠어"는 그 자리에서 정답·이유 설명 뒤 "확인 필요" |
| K-038·K-043 | session.md 정답·이유 설명 | 사전질문 오답은 그 자리가 아니라 시도 뒤 피드백에서 설명 |
| K-078 | session.md AI 설명 | 빠졌던 "공백 포함" 복원 |
| 기존 동작 | session.md AI 설명 | 빠졌던 "더 원하면 범위를 좁혀 새로 요청받는다" 복원 |
| 기존 동작 | SKILL.md 입장 절차 | habit.md에 다음 할 일이 없으면 이전 `진행:` 줄도 다음 주제의 근거 |
| K-001 | SKILL.md 역할 표, outputs.md | E·R의 쓰는 파일을 실제 절차와 맞춤 |
| K-017 | SKILL.md 입장 절차, setup.md 목표 다시, retro.md | 통합 점검 때는 주간 점검 제안을 회고에만 뒀고, 1라운드 검증 뒤 회고의 제안을 지우고 setup.md "목표 다시" 절의 문장으로 옮겼다. 그 뒤 제안을 SKILL.md:33,42 입장 절차로 옮기고 setup.md:67 은 그 절차를 가리킨다 |
| 계약 | 계약 §2·§3·§6·§7 | 위임 4칸, 재진술 불통과 조건, learner_record.md·sources/, restate-check 빈 문자열 |

## 점검 결과

- 줄 수: SKILL.md 121줄(상한 130), 지시문 md 합계 1476줄(상한 1600). records.md는 481줄로 run1-map의 파일 예산 460을 넘지만 상한은 합계다.
- §5: frontmatter는 name·description 두 키, description 1024자 이하. skills/study에 금지 토큰·개인 절대 경로 없음.
- LIST.md 1절 동작: 유지. 확정 결정으로 바뀐 것은 AI 설명의 "요청할 때만"에 생긴 K-038 예외다.
- `node --test tests/study/study.test.mjs`: 51개 통과, 종료 코드 0.
- `node --test tests/study/install.test.mjs`: 16개 통과, 종료 코드 0.
- 실제 대화에서 지키는지는 이 표의 범위 밖이다(지시문과 스크립트만 점검).
