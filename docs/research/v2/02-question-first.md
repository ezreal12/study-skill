# 질문 우선 학습 설계 근거

| 항목 | 내용 |
|---|---|
| 문서 성격 | 설계 근거 조사 노트 (v2). 앱 규칙의 출처를 남기는 것이 목적이며, 학습 효과를 보장하는 문서가 아니다 |
| 작성일 | 2026-12-01 |
| 범위 | 질문 우선(question-first) 절차의 근거와 설계 조건. 앱 화면·API 설계는 범위 밖 |
| 상위 문서 | `docs/design/01-alter-framework.md`, `docs/design/03-hint-feature.md`, `docs/design/05-decisions-and-roadmap.md` |
| 표기 규칙 | 인용은 저자+연도. 효과 크기·표본 수·정확한 수치는 재현 확인 전까지 `미확인`으로 적는다 |

이 문서는 "주입식이 맞지 않는 학습자"를 전제로, 질문을 먼저 던지고 설명을 나중에 두는 순서가 어떤 조건에서 근거를 갖는지 정리한다. 각 절은 (a) 문헌이 말하는 조건, (b) 그 조건이 깨질 때의 실패, (c) 앱에서 지킬 규칙 후보로 구성한다. 8절의 규칙 문장이 실제 구현 대상이고, 1~7절은 그 규칙의 근거다.

---

## 1. 주입식이 실패하는 조건

"주입식"이라는 단어는 원인을 흐린다. 문헌이 지목하는 것은 설명 자체가 아니라 **설명이 붙는 조건**이다. Ausubel (1968)은 의미 있는 수용 학습(meaningful reception learning)을 옹호했고, 그 성립 조건으로 학습자의 기존 인지 구조에 정착점(anchoring idea)이 있을 것과 학습자가 능동적으로 통합할 것을 들었다. 즉 강의 형태 자체는 실패 조건이 아니다.

| 실패 조건 | 기제 | 근거 |
|---|---|---|
| 선행지식 정착점 없이 새 설명만 제시 | 작업기억에 고립된 항목이 쌓이고 도식이 형성되지 않는다 | Ausubel (1968); Sweller (1988); Kirschner, Sweller & Clark (2006) |
| 수동 수용만 있고 인출·조작이 없음 | 부호화는 일어나도 인출 경로가 만들어지지 않는다 | Chi & Wylie (2014)의 ICAP 구분(passive < active < constructive < interactive); Karpicke & Roediger (2008) |
| 오류에 대한 피드백이 없음 | 오개념이 교정되지 않고 굳는다 | Metcalfe (2017); Butterfield & Metcalfe (2001) |
| 이해감(fluency)을 숙달로 대체 | 읽었다는 느낌이 학습 판정을 대신한다 | Bjork (1994); Koriat & Bjork (2005) |
| 전문성 수준을 무시한 처치 | 초보에 맞춘 지원이 숙련자에게 역효과를 낸다(전문성 역전) | Kalyuga (2007); Sweller, van Merriënboer & Paas (2019) |
| 질문할 시간·허가가 없음 | 학습자가 스스로 결손을 언어화하지 못한다 | Graesser & Person (1994) |

여기에 두 가지 반증 가능한 사실을 붙여야 균형이 맞는다.

- **최소 안내 학습은 초보에게 불리하다.** Kirschner, Sweller & Clark (2006)은 발견 학습·최소 안내가 초보 학습자에게 부하를 키운다고 논증했다. 따라서 "질문 우선"은 안내를 없애는 설계가 아니라 **안내의 시점을 뒤로 미루는 설계**로 정의해야 한다.
- **능동 학습이 항상 더 좋다고 느껴지지는 않는다.** Deslauriers et al. (2019)는 능동 학습 조건의 학습자가 강의 조건보다 실제 학습은 더 많았으나 **느낀 학습량은 더 낮다고 보고**했다. 주입식이 "편안해서" 선호되는 이유와, 질문 우선이 "불편해서" 저항받는 이유가 같은 기제일 수 있다.

효과 크기 수치는 이 절에서 인용하지 않는다. 위 연구들의 방향성은 위와 같으나, 앱 설계에 쓸 만한 크기 추정치는 재현 확인 전까지 `미확인`이다.

---

## 2. 사전시험(pre-test)과 그 설계

사전시험이란 배우기 전에 질문을 먼저 받는 처치다. 핵심은 **정답을 몰라도 된다**는 점이다.

### 2.1 관찰된 바

- Richland, Kornell & Kao (2009)는 학습 전 질문에 답하려 시도한 집단이 같은 자료를 다시 읽은 집단보다 이후 관련 내용 회상이 높았다고 보고했다. 이 논문은 사전시험의 이득이 **시험한 항목**에 나타남을 보였다.
- Kornell, Hays & Bjork (2009)는 **실패한 인출 시도**가 이후 학습을 촉진한다고 보고했다. 즉 오답을 내는 것이 전제 조건이지 결격 사유가 아니다.
- Hays, Kornell & Bjork (2013)는 사전시험 이득이 사전시험에서 **틀린 항목**에도 나타나며, 그 기제를 이후 학습에 대한 주의 배분 변화로 설명했다.
- Carpenter, Pan & Butler (2022)는 사전시험 문헌을 개관하며 이득이 비교적 견고하지만 **경계 조건**이 있다고 정리했다.
- Pan & Sana (2021)는 사전시험과 사후시험을 비교해 두 처치가 서로 다른 이득 경로를 가진다고 보고했다.

### 2.2 설계 변수

사전시험은 "질문을 던지면 좋다"가 아니라 다음 변수 조합으로 결정된다.

| 변수 | 선택지 | 설계 시 유의 |
|---|---|---|
| 질문 수 | 1~3개 / 5개 이상 | 많을수록 부하가 커진다. 첫 세션은 2~3개로 제한 |
| 난이도 | 즉답 가능 / 추론 필요 / 사실상 불가 | 너무 어려우면 좌절, 너무 쉬우면 정보량이 없다 |
| 정답 요구 | 필수 / 선택 / "모르겠다" 허용 | 필수로 두면 인출 실패가 평가로 읽힌다 |
| 피드백 시점 | 즉시 / 학습 후 / 없음 | 없으면 오답 고착 위험. Butterfield & Metcalfe (2001)의 교정 우위(hypercorrection)는 피드백이 있을 때 성립 |
| 대상 정보 | 시험한 항목만 / 관련 항목까지 | Richland et al. (2009)는 범위가 제한적임을 시사 |
| 간격 | 즉시 학습 / 지연 학습 | 지연 조건이 유리하다는 보고가 있으나 세부 수치 `미확인` |

### 2.3 실패 신호

- 학습자가 사전질문을 "평가"로 해석해 답을 회피한다.
- 질문이 이후 자료에 실제로 등장하지 않는다(사전질문-본문 불일치).
- 오답에 대한 어떤 교정도 주지 않고 넘어간다.

---

## 3. 생성 효과와 자기 설명

### 3.1 생성 효과(generation effect)

Slamecka & Graf (1978)가 명명한 생성 효과는 **주어진 정보를 읽는 것보다 스스로 생성하는 것이 이후 기억에 유리**하다는 현상이다. Bertsch et al. (2007)의 메타분석은 이 효과가 여러 과제에서 반복 관찰되었으나 조절 변수(자극 유형, 생성 난이도, 학습자 특성)에 따라 크기가 달라진다고 정리했다. 효과 크기 수치는 `미확인`으로 둔다.

설계상 중요한 것은 생성의 **난이도**다. 너무 쉬운 생성(빈칸 채우기)은 생성 효과가 약하고, 너무 어려운 생성은 부하만 키운다. Bjork & Bjork (2011)의 "적절한 난이도(desirable difficulties)" 틀이 이 지점의 상위 원리다.

### 3.2 자기 설명(self-explanation)

Chi, Bassok, Lewis, Reimann & Glaser (1989)는 물리 문제 학습에서 좋은 학습자가 나쁜 학습자보다 **자기 설명을 더 많이, 더 깊게** 한다는 것을 관찰했다. Bisra, Liu, Nesbit, Salimi & Winne (2018)의 메타분석은 자기 설명 프롬프트가 학습에 긍정적이라는 결과를 정리했다(크기 `미확인`).

그러나 조건이 붙는다. Wylie & Chi (2014)는 자기 설명의 이득이 **선행지식 수준에 의존**한다고 정리했다. 선행지식이 낮으면 설명할 재료 자체가 없어 침묵하거나 표면적 반복으로 끝난다. Chi (2009)의 active-constructive-interactive 구분도 같은 지점을 가리킨다. 따라서 자기 설명은 **프롬프트 + 최소 재료 제공**이 함께 가야 한다.

| 조건 | 처치 | 근거 |
|---|---|---|
| 선행지식 중간 이상 | 열린 "왜?" 프롬프트 | Chi et al. (1989); Bisra et al. (2018) |
| 선행지식 낮음 | 선택지 있는 반구조화 프롬프트(비교·대조 틀) | Wylie & Chi (2014); Kalyuga (2007) |
| 설명이 원문 요약으로 퇴화 | "왜"와 "만약 ~라면" 질문으로 전환 | Chi (2009) |

---

## 4. 생산적 실패(productive failure)의 순서 조건

### 4.1 주장

Kapur (2008)은 학생들이 **정식 교수 전에** 복잡한 문제를 먼저 풀게 하는 순서(문제 해결 → 교수)가 교수 → 문제 순서보다 개념 이해에 유리하다고 보고했다. Kapur & Bielaczyc (2012)는 이 순서를 설계 원리로 정리했고, Kapur (2016)은 실패 생성 단계와 정리(consolidation) 단계의 결합을 강조했다. Loibl & Rummel (2014)과 Loibl, Roll & Rummel (2017)은 생산적 실패 연구를 개관하며 **후속 정리 단계가 없으면 이득이 사라진다**는 점을 반복 확인했다. Schwartz & Martin (2004)의 "발명하기(inventing to prepare)"와 DeCaro & Rittle-Johnson (2012)의 탐색-선행 조건도 같은 계열이다.

### 4.2 순서 조건 표

| 조건 | 내용 | 깨질 때 |
|---|---|---|
| C1. 실패가 안전하다 | 오답이 성적·평판에 연결되지 않는다 | 학습자가 탐색을 회피하고 정답 맞히기로 후퇴 |
| C2. 정리 단계가 뒤따른다 | 실패 후 정식 설명·비교·대조가 제공된다 | 오개념만 남고 개념 형성이 없다 |
| C3. 과제가 개념적으로 접근 가능하다 | 사전지식만으로 부분적 시도가 가능하다 | 무작위 찍기가 되어 생성이 없다 |
| C4. 시간 압박이 없다 | 탐색에 충분한 시간이 주어진다 | 조기 포기, 힌트 의존 |
| C5. 실패가 진단된다 | 무엇이 왜 틀렸는지 명명된다 | 오류가 교정되지 않는다 (Metcalfe, 2017) |
| C6. 비교 자원이 있다 | 대안 해법·전문가 해법과 대조한다 | 자기 해법에 갇힌다 |

C2와 C5가 이 설계의 급소다. "일단 실패하게 두자"는 C2·C5 없이는 생산적 실패가 아니라 그냥 실패다.

---

## 5. 질문 생성 훈련(Question Formulation Technique)

### 5.1 절차

QFT는 Right Question Institute가 정리한 질문 생성 절차다. Rothstein & Santana (2011)가 교실 적용 형태를 소개했고, Rothstein, Santana & Minigan (2015)가 실행 변형을 정리했다. 표준 절차는 네 단계다.

1. **질문 규칙 제시** — 가능한 많이 질문한다. 토론·판단·답변을 멈춘다. 표현 그대로 적는다. 진술문은 질문으로 바꾼다.
2. **질문 생성** — 주어진 자극(문장, 이미지, 문제 상황)에 대해 질문을 쏟는다.
3. **분류와 우선순위** — 개방형/폐쇄형으로 분류하고, 폐쇄형을 개방형으로 바꾸는 연습을 한다. 상위 3개를 고른다.
4. **다음 단계** — 고른 질문을 조사·실험·글쓰기로 연결한다.

### 5.2 근거 수준

QFT 자체의 실증 근거는 **제한적**이다. Rothstein & Santana (2011)와 Rothstein et al. (2015)는 교사 실행 보고와 사례 중심이며, 무선배정 통제 연구는 확인하지 못했다(`미확인`). 효과 크기 수치도 `미확인`이다. 인접 문헌이 더 단단하다.

- 질문 생성 훈련의 독해 이득: Rosenshine, Meister & Chapman (1996)의 메타분석.
- 자기 질문(self-questioning)과 정교화: King (1992), King (1994).
- 교실에서의 질문 빈도 저하와 그 원인: Graesser & Person (1994).

따라서 QFT는 "효과가 입증된 처치"가 아니라 **질문 생성 행동을 구조화하는 운영 절차**로 채택하고, 앱에서는 효과 주장 없이 절차만 구현한다.

### 5.3 앱 축약안

| QFT 단계 | 앱 구현 | 제약 |
|---|---|---|
| 규칙 제시 | 세션 시작 카드 1장, 4규칙 표시 | 규칙 설명에 LLM 호출 쓰지 않음(정적 텍스트) |
| 질문 생성 | 자유 입력, 개수 제한 없음, 60~90초 | 입력 중 판단·교정 금지 |
| 분류 | 개방/폐쇄 토글, 폐쇄→개방 변환 1회 | 자동 분류는 제안만, 확정은 사용자 |
| 우선순위 | 상위 3개 선택 | 선택 이유는 1문장 |
| 다음 단계 | 선택 질문 1개를 사전질문으로 승격 | 승격된 질문이 2절의 사전시험이 된다 |

이 축약의 핵심은 **5단계와 2절을 연결**하는 것이다. 사용자가 만든 질문이 곧 사전질문이 되면, 질문 생성과 사전시험이 별도 기능이 아니라 하나의 흐름이 된다.

---

## 6. 유창성 착각과 재진술 검사

### 6.1 착각의 구조

Bjork (1994)는 학습 중의 수행과 장기 파지가 어긋난다는 점을 정리했다. Koriat & Bjork (2005)는 **학습자가 자신의 학습 수준을 체계적으로 과대평가**한다는 것을 실험으로 보였다. Karpicke, Butler & Roediger (2009)는 학생들이 재읽기 같은 저부하 전략을 선호한다고 보고했다. Kornell & Bjork (2007)은 자기조절 학습에서 이런 선호가 실제 이득과 어긋난다고 정리했다. Deslauriers et al. (2019)는 이 착각이 **교수법 판단**에도 작동함을 보였다.

정리하면, "이해됐다"는 느낌은 학습의 증거가 아니다. 앱이 사용자의 자기보고("이해했어요")를 숙달 신호로 쓰면 같은 착각을 제품에 내장하게 된다.

### 6.2 재진술 검사(restatement check)

재진술은 원문을 가린 상태에서 **자기 말로 다시 구성**하게 하는 검사다. 이론적 뿌리는 생성 효과(3.1), 자기 설명(3.2), 그리고 설명하기(teaching) 문헌이다.

- Fiorella & Mayer (2016)는 학습을 생성적 활동으로 규정하고, 요약·설명·그리기·교수하기를 같은 계열로 묶었다.
- Duran (2017)은 학습-교수(learning-by-teaching) 연구를 개관하며 교수 준비 자체의 이득과 조건을 정리했다.
- Talevski et al. (2020)은 보건 분야의 teach-back 실행을 체계적으로 검토했고, 실행 충실도(fidelity)가 결과를 좌우한다고 보고했다.

### 6.3 판정 규칙 후보

자동 채점은 위험하다. LLM이 "좋은 재진술"을 판정하면 6.1의 착각을 기계로 재생산할 수 있다. 그래서 판정은 **관찰 가능한 표면 신호**로 제한한다.

| 신호 | 측정 방법 | 해석 |
|---|---|---|
| 원문 문장 재사용 | 원문 8어절 연속 일치 여부 | 일치하면 재진술이 아니라 암송 |
| 핵심 명사구 포함 | 세션 주제에서 추출한 3~5개 용어 | 누락은 결손 후보(오답 확정 아님) |
| 인과·조건 접속 | "왜냐하면", "~면", "~때문에" 존재 | 설명 구조의 최소 증거 |
| 예시 생성 | 사용자 예시 1개 요구 | 생성 효과의 직접 지표 |
| 모순 표시 | 사용자가 "여기서 헷갈린다"를 표시 | 결손의 자기 보고(가장 신뢰도 높음) |

판정 결과는 통과/불통과 2값이 아니라 **결손 후보 목록**으로 저장한다. 이 목록이 `gaps.md`로 이어지고, 다음 세션의 사전질문 재료가 된다.

---

## 7. 5단계 절차 초안

사전질문 → 시도 → 피드백 → 설명 요청 → 재진술. 각 단계는 목적, 입출력, 금지, 실패 신호를 가진다.

### 7.1 한눈에 보기

| # | 단계 | 목적 | 사용자 행동 | 시스템 행동 | 금지 |
|---|---|---|---|---|---|
| 1 | 사전질문 | 인출 시도 만들기 | 질문 2~3개에 답 시도(오답 허용) | 질문 제시, 정답 미공개 | 정답 요구, 채점 |
| 2 | 시도 | 생성·탐색 | 자료 읽기 전 자신의 해법·설명 1개 작성 | 타이머만, 개입 없음 | 즉시 교정, 힌트 자동 제공 |
| 3 | 피드백 | 오류 진단 | 피드백 확인, 1회 수정 기회 | 오류 유형 명명 + 교정 1회 | 총평, 점수, 과잉 설명 |
| 4 | 설명 요청 | 자기 설명 유도 | "왜?" 1개에 2~4문장 답 | 질문 1개만, 후속 질문 최대 1회 | 강의, 정답 요약 |
| 5 | 재진술 | 파지·구조 확인 | 원문 가림 상태로 자기 말 재구성 | 6.3 규칙으로 결손 후보 기록 | 원문 노출, 키워드 힌트, LLM 판정 단독 사용 |

### 7.2 단계별 상세

**1단계 — 사전질문.**
입력: 세션 주제, 이전 세션 `gaps.md`, 5절에서 승격된 사용자 질문.
출력: 질문 2~3개 + 사용자의 답 시도 기록.
실패 신호: 답을 아예 쓰지 않고 넘어감(→ "모르겠다" 선택지를 명시적으로 제공), 질문이 본문에 없음(→ 질문 세트 검수).
LLM 예산: 질문 생성은 세션당 1회, 캐시 재사용(05 문서 D11의 0원 한도와 충돌하지 않게 정적 템플릿 우선).

**2단계 — 시도.**
입력: 1단계 답, 학습 자료.
출력: 사용자 해법 또는 설명 1개(자유 텍스트).
실패 신호: 10초 이내 제출(→ 탐색 부재), 자료 전문 복사(→ 생성 부재).
주의: 4절 C1(실패 안전)을 UI 문구로 보장해야 한다.

**3단계 — 피드백.**
입력: 2단계 산출물.
출력: 오류 유형 1~3개 명명 + 교정 기회 1회.
근거: Metcalfe (2017), Butterfield & Metcalfe (2001) — 오류는 피드백이 있을 때 교정된다.
금지: "잘했어요"류 총평, 점수화. 피드백은 진단이지 평가가 아니다.

**4단계 — 설명 요청.**
입력: 3단계 교정 내용.
출력: "왜 그렇게 되는가"에 대한 2~4문장.
근거: Chi et al. (1989), Bisra et al. (2018). 선행지식이 낮으면 선택지 틀 제공(Wylie & Chi, 2014).
금지: 시스템이 먼저 설명하기. 이 단계의 산출물은 사용자 문장이어야 한다.

**5단계 — 재진술.**
입력: 세션 주제, 4단계 설명.
출력: 원문 가림 상태의 재구성 + 결손 후보 목록.
근거: 6.2.
금지: 원문 병치, 자동 통과 판정.

### 7.3 단계 간 연결

- 5단계의 결손 후보는 다음 세션 1단계 질문으로 환류한다.
- 3단계에서 교정되지 않은 오류는 `gaps.md`에 남기고 다음 세션 1단계에서 우선 질문으로 승격한다.
- 5단계를 통과해도 "숙달"로 기록하지 않는다. 통과는 "이번 재진술에서 표면 신호가 기준을 넘었다"는 뜻일 뿐이다(6.1).

---

## 8. 설계 함의

아래 문장은 앱 규칙 후보다. 각 규칙은 앞 절의 근거 번호를 단다. 구현 전에 05 문서의 결정 목록(D1~D15)과 충돌 검사를 한다.

**R1. 세션은 사전질문 2~3개로 시작하고, 정답을 요구하지 않는다.** (2.2, 4.1 C1)
근거: Richland et al. (2009), Kornell et al. (2009). "모르겠다"를 1급 선택지로 둔다.

**R2. 첫 시도 전에는 해설을 제공하지 않는다. 단, 안내 자체를 없애지 않는다.** (1절)
근거: Kirschner et al. (2006)의 반론을 반영해, 질문 우선은 "안내 제거"가 아니라 "안내 지연"으로 구현한다. 2단계에서 막히면 3단계로 넘어가는 트리거를 둔다.

**R3. 피드백은 오류 유형을 명명하고 교정 기회를 1회 준다. 점수와 총평은 쓰지 않는다.** (3절, 7.2)
근거: Metcalfe (2017), Butterfield & Metcalfe (2001).

**R4. 설명 요청은 "왜" 질문 1개로 제한하고, 후속 질문은 최대 1회다.** (3.2)
근거: Chi et al. (1989), Bisra et al. (2018). 연속 질문은 부하를 키우고 자기 설명을 포기하게 만든다.

**R5. 선행지식이 낮다고 판정되면 설명 요청을 선택지형(비교·대조)으로 낮춘다.** (3.2)
근거: Wylie & Chi (2014), Kalyuga (2007).

**R6. 재진술은 원문을 가린 상태에서만 실시하고, 판정은 표면 신호 규칙으로 한다.** (6.3)
근거: Bjork (1994), Koriat & Bjork (2005). LLM 판정은 보조로만 쓰고 단독 통과 판정에 쓰지 않는다.

**R7. "이해했어요" 자기보고를 숙달 신호로 저장하지 않는다.** (6.1)
근거: Karpicke et al. (2009), Deslauriers et al. (2019). 자기보고는 `self_report` 필드에 별도 저장하고 진도 계산에서 제외한다.

**R8. 힌트 사용은 기록하되 감점하지 않는다.** (1절, 03 문서 H6)
근거: Kalyuga (2007)의 전문성 역전. 힌트를 벌하면 학습자가 도움 요청을 숨기고, 그러면 결손이 관찰되지 않는다.

**R9. 사용자가 만든 질문을 사전질문으로 승격할 수 있게 한다.** (5.3)
근거: Rosenshine et al. (1996), King (1992). 질문 생성과 사전시험을 한 흐름으로 묶는다.

**R10. 사전질문 생성은 세션당 1회 호출하고 캐시한다. 정적 템플릿으로 대체 가능한 단계는 LLM을 쓰지 않는다.** (5.3, 7.2)
근거: 05 문서 D11(추가 비용 0원 한도). 설계 제약이지 학습 근거는 아니다.

**R11. 재진술에서 나온 결손 후보는 `gaps.md`에 남기고 다음 세션 사전질문으로 환류한다.** (6.3, 7.3)
근거: Metcalfe (2017)의 오류 교정 조건. 기록되지 않은 오류는 교정되지 않는다.

**R12. 절차의 어느 단계에서도 "이 방법이 학습을 향상시킨다"는 문구를 사용자에게 노출하지 않는다.** (전 절)
근거: 5.2의 근거 수준 한계. 앱은 절차를 제공하고, 효과 주장은 하지 않는다.

---

**참고문헌**

서지 세부(권·호·페이지)는 `미확인`이며, 아래는 본문에서 사용한 저자+연도와 제목 수준의 목록이다. 인용 전 원문 대조가 필요하다.

| 저자 | 연도 | 문헌 |
|---|---|---|
| Ausubel, D. P. | 1968 | Educational Psychology: A Cognitive View |
| Bertsch, S. et al. | 2007 | The generation effect: A meta-analytic review |
| Bisra, K., Liu, Q., Nesbit, J. C., Salimi, F., & Winne, P. H. | 2018 | Inducing self-explanation: A meta-analysis |
| Bjork, R. A. | 1994 | Memory and metamemory: Considerations for the training of human beings |
| Bjork, E. L., & Bjork, R. A. | 2011 | Making things hard on yourself, but in a good way: Creating desirable difficulties to enhance learning |
| Butterfield, B., & Metcalfe, J. | 2001 | Errors committed with high confidence are hypercorrected |
| Carpenter, S. K., Pan, S. C., & Butler, A. C. | 2022 | The science of effective learning with spacing and retrieval practice |
| Chi, M. T. H. | 2009 | Active-constructive-interactive: A conceptual framework for differentiating learning activities |
| Chi, M. T. H., Bassok, M., Lewis, M. W., Reimann, P., & Glaser, R. | 1989 | Self-explanations: How students study and use examples in learning to solve problems |
| Chi, M. T. H., & Wylie, R. | 2014 | The ICAP framework: Linking cognitive engagement to active learning outcomes |
| DeCaro, M. S., & Rittle-Johnson, B. | 2012 | Exploring mathematics problems prepares children to learn from instruction |
| Deslauriers, L., McCarty, L. S., Miller, K., Callaghan, K., & Kestin, G. | 2019 | Measuring actual learning versus feeling of learning in response to being actively engaged in the classroom |
| Duran, D. | 2017 | Learning-by-teaching: Evidence and implications as a pedagogical mechanism |
| Fiorella, L., & Mayer, R. E. | 2016 | Learning as a Generative Activity |
| Graesser, A. C., & Person, N. K. | 1994 | Question asking during tutoring |
| Hays, M. J., Kornell, N., & Bjork, R. A. | 2013 | When and why a failed test potentiates the effectiveness of subsequent study |
| Kalyuga, S. | 2007 | Expertise reversal effect and its implications for learner-tailored instruction |
| Kapur, M. | 2008 | Productive failure |
| Kapur, M. | 2016 | Examining productive failure, productive success, unproductive failure, and unproductive success in learning |
| Kapur, M., & Bielaczyc, K. | 2012 | Designing for productive failure |
| Karpicke, J. D., Butler, A. C., & Roediger, H. L. | 2009 | Metacognitive strategies in student learning: Do students practise retrieval when they study on their own? |
| Karpicke, J. D., & Roediger, H. L. | 2008 | The critical importance of retrieval for learning |
| King, A. | 1992 | Comparison of self-questioning, summarizing, and notetaking-review as strategies for learning from lectures |
| King, A. | 1994 | Guiding knowledge construction in the classroom: Effects of teaching children how to question and how to explain |
| Kirschner, P. A., Sweller, J., & Clark, R. E. | 2006 | Why minimal guidance during instruction does not work |
| Koriat, A., & Bjork, R. A. | 2005 | Illusions of competence in monitoring one's knowledge during study |
| Kornell, N., & Bjork, R. A. | 2007 | The promise and perils of self-regulated study |
| Kornell, N., Hays, M. J., & Bjork, R. A. | 2009 | Unsuccessful retrieval attempts enhance subsequent learning |
| Loibl, K., Roll, I., & Rummel, N. | 2017 | Towards a theory of when and how problem solving followed by instruction supports learning |
| Loibl, K., & Rummel, N. | 2014 | The impact of guidance during problem-solving prior to instruction on students' inventions and learning outcomes |
| Metcalfe, J. | 2017 | Learning from errors |
| Pan, S. C., & Sana, F. | 2021 | Pretesting versus posttesting: Comparing the pedagogical benefits of errorful generation and retrieval practice |
| Richland, L. E., Kornell, N., & Kao, L. S. | 2009 | The pretesting effect: Do unsuccessful retrieval attempts enhance learning? |
| Rosenshine, B., Meister, C., & Chapman, S. | 1996 | Teaching students to generate questions: A review of the intervention studies |
| Rothstein, D., & Santana, L. | 2011 | Teaching students to ask their own questions |
| Rothstein, D., Santana, L., & Minigan, A. P. | 2015 | Making questions flow |
| Schwartz, D. L., & Martin, T. | 2004 | Inventing to prepare for future learning |
| Slamecka, N. J., & Graf, P. | 1978 | The generation effect: Delineation of a phenomenon |
| Sweller, J. | 1988 | Cognitive load during problem solving: Effects on learning |
| Sweller, J., van Merriënboer, J. J. G., & Paas, F. | 2019 | Cognitive architecture and instructional design: 20 years later |
| Talevski, J., Sheppard, J., Jessup, R., et al. | 2020 | Teach-back: A systematic review of implementation and impacts |
| Wylie, R., & Chi, M. T. H. | 2014 | The self-explanation principle in multimedia learning |
