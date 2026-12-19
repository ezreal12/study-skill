# 스트림 1 — 영어권 학술 문헌의 이름 붙은 LLM 학습 기법

- 작성일: 2026-11-21
- 담당: 조사 워커 (wave 1, run_inst_4a918c0c739f4ff98a53_2)
- 산출물 경로: `research/02-academic-en.md`
- 항목 수: 14건

## 수집·확인 방법

1. `https://arxiv.org` 에 `curl.exe -s -o NUL -w "%{http_code}"` 로 200 응답을 먼저 확인했다.
2. arXiv Atom API(`https://export.arxiv.org/api/query?search_query=...`)로 검색하고, 반환된 `<title>`/`<id>`/`<summary>`/`arxiv:comment`/`arxiv:doi` 를 읽어 서지정보를 확보했다.
3. 각 항목의 `https://arxiv.org/abs/<ID>` 를 `curl.exe -s -L` 로 열어 HTTP 200 을 확인했다(2026-11-21, 14건 전부 200).
4. 확인한 것만 "확인"으로 적었다. 열지 않은 페이지(ACL Anthology 상세 페이지, DOI 해소 페이지, 학회 proceedings HTML)는 "미확인"으로 표기했다.

### 항목 스키마 (11필드)

| 번호 | 필드 |
|---|---|
| 1 | 항목명(원어) |
| 2 | 한국어 명칭 |
| 3 | 범주 |
| 4 | 출처 유형 |
| 5 | 저자 |
| 6 | 발표 연도·발표처 |
| 7 | 1차 출처 링크(arXiv ID, DOI) |
| 8 | 링크 접근 확인 결과 |
| 9 | 논문이 규정한 기법 내용 |
| 10 | 사용자 절차(3단계 이상) |
| 11 | 적용 전제·한계·미확인 |

### 문서 전체에 적용한 표기 원칙

- 효능 판정 표현을 쓰지 않는다. 논문 초록이 성과를 주장하더라도 이 문서는 "무엇을 어떤 순서로 하는 기법인가"만 기술한다.
- 논문이 보고한 성과 지표 값(집단 간 비교 수치, 통계 유의성 값, 일치도 계수)은 이 문서에 옮기지 않는다. 기법의 구성과 순서만 기술한다.
- 절차(10번 필드)는 논문 본문 또는 초록이 기술한 구성요소를 순서로 재구성한 것이며, 논문이 그대로 제시한 조리법이 아닌 경우 "(재구성)"이라고 적었다.
- 확인하지 못한 값은 추측하지 않고 "미확인"으로 적었다.

---

## 1. Prompting with the Socratic Method — 6개 소크라테스 기법 프롬프트 택소노미

1. **항목명(원어)**: Prompting Large Language Models With the Socratic Method (Socratic prompting: *definition, elenchus, dialectic, maieutics, generalization, counterfactual reasoning*)
2. **한국어 명칭**: 소크라테스 방법 프롬프트 택소노미
3. **범주**: 학습용 프롬프트 패턴 / 소크라테스식 튜터링 변형
4. **출처 유형**: 논문
5. **저자**: Edward Y. Chang
6. **발표 연도·발표처**: 2023, IEEE Computing and Communication Workshop and Conference (CCWC), March 2023 (`arxiv:journal_ref` 기재)
7. **1차 출처 링크**: arXiv:2303.08769 — https://arxiv.org/abs/2303.08769
8. **링크 접근 확인**: 200 (2026-11-21, `curl.exe -s -L`)
9. **논문이 규정한 기법 내용**: 소크라테스 대화의 여섯 요소 — *definition*(정의를 요구), *elenchus*(반례를 들어 검토), *dialectic*(대립 관점 대조), *maieutics*(산파법: 질문으로 답을 끌어냄), *generalization*(특수 사례에서 일반화), *counterfactual reasoning*(반사실 추론) — 를 프롬프트 템플릿의 발화 형식으로 옮긴다. 각 요소를 귀납·연역·귀추 추론과 연결해 설명한다. 대화 시작 전에 과제 목표와 사용자 의도를 모델에 먼저 전달하는 구성도 제시한다.
10. **사용자 절차**(재구성):
    1. 대화 시작 전에 "무엇을 하려는 대화인지"(과제 목표·사용자 의도)를 한 문단으로 먼저 적어 모델에 전달한다.
    2. 여섯 기법 중 이번 턴에 쓸 하나를 고른다(예: 정의를 요구하려면 *definition*, 내 결론에 반례를 받으려면 *elenchus*).
    3. 선택한 기법의 발화 형식을 프롬프트에 명시하고, 답과 함께 그 근거를 요구한다.
    4. 답이 목표에서 벗어나면 같은 기법을 반복하지 않고 다른 기법(예: *maieutics* → *counterfactual reasoning*)으로 다음 턴을 구성한다.
11. **적용 전제·한계·미확인**: 논문은 각 기법의 예시 대화를 제시하며, 여섯 기법을 고정 순서로 실행하는 파이프라인을 규정하지 않는다. 따라서 10번 절차의 4단계(기법 전환 규칙)는 본 문서의 재구성이다. 학회 proceedings HTML 페이지는 열지 않았다(미확인).

---

## 2. SPL — Socratic Playground for Learning

1. **항목명(원어)**: SPL: A Socratic Playground for Learning Powered by Large Language Model
2. **한국어 명칭**: 소크라테스 놀이터(SPL)
3. **범주**: 소크라테스식 튜터링 변형 / 대화형 지능형 튜터링 시스템(ITS) 설계
4. **출처 유형**: 논문
5. **저자**: Liang Zhang, Jionghao Lin, Ziyi Kuang, Sheng Xu, Xiangen Hu
6. **발표 연도·발표처**: 2024, arXiv 프리프린트 (v4, 2024-09-25)
7. **1차 출처 링크**: arXiv:2406.13919 — https://arxiv.org/abs/2406.13919
8. **링크 접근 확인**: 200 (2026-11-21)
9. **논문이 규정한 기법 내용**: GPT-4 기반 대화형 ITS. 프롬프트 엔지니어링으로 ① 특정 학습 시나리오를 생성하고 ② 소크라테스 교수법에 따른 다중 턴 튜터링 대화를 운영한다. 학습자 발화에 정답을 주지 않고 질문으로 응답하는 것이 대화 규칙의 핵심이다.
10. **사용자 절차**(재구성):
    1. 학습할 주제·과제·학습자 수준을 정해 "시나리오"로 서술한다.
    2. 시스템 프롬프트에 튜터 역할과 금지 행동(정답 직접 제시 금지, 질문으로 유도)을 명시한다.
    3. 학습자 발화마다 정답 대신 상위 질문(왜 그렇게 판단했는지, 어떤 근거가 있는지)으로 응답하게 한다.
    4. 대화가 막히면 시나리오를 더 작은 단계로 쪼개 새 세션을 시작한다.
    5. 세션 로그를 모아 어느 지점에서 유도가 끊겼는지 검토한다.
11. **적용 전제·한계·미확인**: 논문의 파일럿 과제는 에세이 작성이다. 프롬프트 전문(시스템 프롬프트 원문)은 abs 페이지에서 확인되지 않아 미확인. 수학·코딩 등 다른 과목으로의 일반화 여부는 이 논문 범위 밖이다.

---

## 3. SocraticLLM / SocraticMATH — 지식 보강 4기능 응답

1. **항목명(원어)**: SocraticLLM / SocraticMATH (Boosting Large Language Models with Socratic Method for Conversational Mathematics Teaching)
2. **한국어 명칭**: 소크라테스LLM / 소크라테스MATH
3. **범주**: 소크라테스식 튜터링 변형 / 튜터링 대화 데이터셋 + 지식 보강 응답 생성
4. **출처 유형**: 논문
5. **저자**: Yuyang Ding, Hanglei Hu, Jie Zhou, Qin Chen, Bo Jiang, Liang He
6. **발표 연도·발표처**: 2024, CIKM 2024 (`arxiv:comment`: Accepted By CIKM 2024)
7. **1차 출처 링크**: arXiv:2407.17349 — https://arxiv.org/abs/2407.17349
8. **링크 접근 확인**: 200 (2026-11-21)
9. **논문이 규정한 기법 내용**: 수학 교수 대화 데이터셋 `SocraticMATH`(문제 + 소크라테스식 대화 + 추가 지식)를 공개하고, 지식 보강 LLM이 네 기능으로 응답하도록 구성한다 — *review*(학습자 풀이 검토), *guidance/heuristic*(유도·발견적 질문), *rectification*(오류 교정), *summarization*(정리).
10. **사용자 절차**:
    1. 문제 텍스트와 그 문제에 필요한 추가 지식(정의·공식·개념)을 함께 준비한다.
    2. 학습자의 현재 풀이를 받아 *review* 단계로 어디까지 맞는지 짚는다.
    3. *guidance/heuristic* 단계로 다음 한 걸음을 학습자가 말하게 하는 질문을 던진다.
    4. 학습자가 틀린 지점에서 *rectification* 으로 해당 단계만 교정한다.
    5. 마지막에 *summarization* 으로 이번 대화에서 확정된 내용을 정리한다.
11. **적용 전제·한계·미확인**: 네 기능의 순서·전환 조건은 논문이 고정 파이프라인으로 제시한 것이 아니라 응답 유형으로 규정한 것이므로, 10번의 순차 적용은 재구성이다. 코드·데이터는 `https://github.com/ECNU-ICALK/SocraticMath` 로 안내되나 저장소 자체는 열지 않았다(미확인).

---

## 4. Socratic Question Generation with DPO — 무효 질문 회피 학습

1. **항목명(원어)**: Improving Socratic Question Generation using Data Augmentation and Preference Optimization
2. **한국어 명칭**: 데이터 증강 + 선호 최적화 기반 소크라테스 질문 생성
3. **범주**: 소크라테스식 튜터링 변형 / 힌트·질문 생성 파이프라인
4. **출처 유형**: 논문
5. **저자**: Nischal Ashok Kumar, Andrew Lan
6. **발표 연도·발표처**: 2024, 19th BEA Workshop co-located with NAACL-2024 (`arxiv:comment` 기재)
7. **1차 출처 링크**: arXiv:2403.00199 — https://arxiv.org/abs/2403.00199
8. **링크 접근 확인**: 200 (2026-11-21)
9. **논문이 규정한 기법 내용**: LLM이 만든 소크라테스 질문의 실패 유형을 세 가지로 명시한다 — ① 정답을 그대로 노출, ② 문제와 무관한 질문, ③ 너무 이른(시기상조) 질문. 기존 데이터셋에 이 세 유형의 무효 질문을 증강으로 붙인 뒤, DPO(direct preference optimization)로 정답 질문을 무효 질문보다 선호하도록 학습한다. 대상 과목은 학생 코드 디버깅이다.
10. **사용자 절차**:
    1. 정상 소크라테스 질문 예시 데이터를 모은다.
    2. 각 예시에 대해 세 가지 무효 변형(정답 노출 / 무관 / 시기상조)을 생성해 "비선호" 쌍을 만든다.
    3. 선호 쌍으로 DPO 학습을 수행한다.
    4. 생성된 질문을 세 무효 유형 기준으로 다시 검사하고, 걸러진 것은 재생성한다.
11. **적용 전제·한계·미확인**: 학습에는 선호 쌍 데이터와 학습 가능한 오픈 모델이 필요하므로 프롬프트만으로는 같은 절차를 재현할 수 없다. 논문이 사용한 원본 소크라테스 질문 데이터셋의 출처·규모는 abs 페이지에서 확인되지 않아 미확인.

---

## 5. SOCRATIC QUESTIONING — 재귀적 하위 질문 분해

1. **항목명(원어)**: SOCRATIC QUESTIONING: Recursive Thinking with Large Language Models
2. **한국어 명칭**: 소크라테스식 질문(재귀적 사고)
3. **범주**: 소크라테스식 변형 / 문제 분해형 추론 절차
4. **출처 유형**: 논문
5. **저자**: Jingyuan Qi, Zhiyang Xu, Ying Shen, Minqian Liu, Di Jin, Qifan Wang, Lifu Huang
6. **발표 연도·발표처**: 2023, ACL 2023 main (`arxiv:comment` 기재)
7. **1차 출처 링크**: arXiv:2305.14999 — https://arxiv.org/abs/2305.14999
8. **링크 접근 확인**: 200 (2026-11-21)
9. **논문이 규정한 기법 내용**: 하나의 어려운 질문을 LLM이 스스로 하위 질문으로 나누고, 각 하위 질문을 스스로 답하며, 원 질문을 풀 만큼 정보가 모일 때까지 이 과정을 재귀 반복한 뒤 답을 통합하는 분할정복형 절차. 단일 패스 Chain-of-Thought 와 달리 사고 공간을 명시적으로 탐색한다고 기술한다.
10. **사용자 절차**:
    1. 풀리지 않는 원 질문을 적고, "이 질문을 풀려면 먼저 무엇을 알아야 하는가"를 물어 하위 질문 목록을 만든다.
    2. 하위 질문 각각에 답한다. 답이 또 나뉘면 그 하위 질문을 다시 쪼갠다.
    3. 원 질문에 답할 만큼 정보가 모였는지 스스로 판정한다. 부족하면 1~2단계를 반복한다.
    4. 모인 하위 답들을 통합해 원 질문의 최종 답을 쓴다.
11. **적용 전제·한계·미확인**: 이 기법은 **추론 문제 해결** 절차이며 교수·학습 대화 설계가 아니다. 학습 맥락에 쓰려면 1~4단계를 학습자가 직접 수행하도록 바꾸는 별도 설계가 필요하다. 벤치마크별 세부 설정(반복 상한 등)은 abs 페이지에서 확인되지 않아 미확인.

---

## 6. MathDial — teacher move 택소노미 기반 스캐폴딩 대화

1. **항목명(원어)**: MathDial: A Dialogue Tutoring Dataset with Rich Pedagogical Properties Grounded in Math Reasoning Problems
2. **한국어 명칭**: 매스다이얼(MathDial) — 교사 move 택소노미 기반 스캐폴딩 대화 데이터
3. **범주**: 튜터링 대화 설계 자산(힌트·스캐폴딩 질문 택소노미) / 대화 데이터 수집 프레임워크
4. **출처 유형**: 논문
5. **저자**: Jakub Macina, Nico Daheim, Sankalan Pal Chowdhury, Tanmay Sinha, Manu Kapur, Iryna Gurevych, Mrinmaya Sachan
6. **발표 연도·발표처**: 2023, Findings of EMNLP 2023, pages 5602–5621 (공식 저장소 인용문 기준)
7. **1차 출처 링크**: arXiv:2305.14536 — https://arxiv.org/abs/2305.14536
8. **링크 접근 확인**: 200 (2026-11-21). 공식 저장소 README(`raw.githubusercontent.com/eth-nlped/mathdial/main/README.md`)도 200 확인.
9. **논문이 규정한 기법 내용**: 사람 교사와 "흔한 학생 오류를 재현하도록 프롬프트된 LLM"을 짝지어 1:1 튜터링 대화를 수집하는 프레임워크. 교사는 정답을 일찍 말하지 않고 **teacher move 택소노미**에 따른 스캐폴딩 질문으로 학습 기회를 만든다. 저장소 README 기준 대화는 `Persona: (dialog_act) text` 형식이며, 예시에 `(focus)` 화행 라벨이 등장한다. 각 대화에는 학생 오답, 학생 프로필, 교사가 서술한 오개념, 정답 도달 여부(`Yes` / `Yes, but I had to reveal the answer` / `No`)가 주석으로 붙는다.
10. **사용자 절차**:
    1. 다단계 문제와, 그 문제에서 흔한 학생 오답·오개념 하나를 정한다.
    2. LLM에게 "그 오개념을 가진 학생" 역할을 부여해 대화 상대를 만든다.
    3. 교사(또는 튜터 모델)는 정답을 말하지 않고 teacher move 라벨을 의식해 스캐폴딩 질문을 던진다.
    4. 각 발화에 화행 라벨을 붙이고, 대화 끝에 "학생이 스스로 풀었는지 / 정답을 노출했는지"를 기록한다.
    5. 이 기록을 튜터 모델 학습·평가 데이터로 쓴다.
11. **적용 전제·한계·미확인**: **택소노미 전체 라벨 목록은 미확인** — 이번 조사에서는 저장소 예시의 `(focus)` 라벨만 직접 확인했고, 논문 표의 전체 라벨은 열지 않았다. 데이터 규모는 README 기준 2,861개 대화다. 데이터 라이선스는 CC BY 4.0(README 기준).

---

## 7. TeachYou / AlgoBo — teachable agent 를 이용한 learning by teaching

1. **항목명(원어)**: TeachYou / AlgoBo — Teach AI How to Code: Using Large Language Models as Teachable Agents for Programming Education
2. **한국어 명칭**: 티치유(TeachYou) / 알고보(AlgoBo) — 학습자가 LLM을 가르치는 환경
3. **범주**: learning by teaching / protégé effect(가르치는 자가 배운다) / teachable agent
4. **출처 유형**: 논문
5. **저자**: Hyoungwook Jin, Seonghee Lee, Hyungyu Shin, Juho Kim
6. **발표 연도·발표처**: 2024 (v3), CHI 2024 — DOI 10.1145/3613904.3642349 (`arxiv:doi` 기재)
7. **1차 출처 링크**: arXiv:2309.14534 — https://arxiv.org/abs/2309.14534 / DOI: https://doi.org/10.1145/3613904.3642349
8. **링크 접근 확인**: arXiv abs 200 (2026-11-21). DOI 해소 페이지는 열지 않음(미확인).
9. **논문이 규정한 기법 내용**: 학습자가 튜티 역할 LLM을 가르치는 LBT 환경. LLM의 방대한 지식이 오히려 학습자의 교수를 저해하므로, ① LLM의 지식을 제한하고 ② LLM이 "왜"·"어떻게" 질문을 먼저 던지도록 만드는 프롬프트 파이프라인을 쓴다. 튜티(AlgoBo)는 지식 상태로 지정된 오개념·무지를 시뮬레이션한다.
10. **사용자 절차**:
    1. 학습할 개념·알고리즘을 하나 고르고, 학습자가 설명할 범위를 정한다.
    2. 튜티 프롬프트에 "이 개념을 모르는 상태"와 재현할 오개념을 지정한다(지식 억제).
    3. 학습자가 튜티에게 개념을 설명한다.
    4. 튜티가 "왜 그런가요", "어떻게 하면 되나요" 형태의 질문으로 되묻게 한다.
    5. 학습자가 답을 보완하고, 설명이 막힌 지점을 자신의 지식 공백으로 기록한다.
11. **적용 전제·한계·미확인**: 논문의 평가 대상은 알고리즘 학습 초심자이며, 지식 억제의 구체적 프롬프트 문자열은 abs 페이지에서 확인되지 않아 미확인. CHI proceedings PDF는 열지 않았다.

---

## 8. Ruffle&Riley — 학생·교수 두 에이전트의 learning-by-teaching

1. **항목명(원어)**: Ruffle&Riley: Insights from Designing and Evaluating a Large Language Model-Based Conversational Tutoring System
2. **한국어 명칭**: 러플앤라일리(Ruffle&Riley)
3. **범주**: learning by teaching / LLM 역할 분류(학생 역할·교수 역할) / 대화형 튜터링 시스템 구조
4. **출처 유형**: 논문
5. **저자**: Robin Schmucker, Meng Xia, Amos Azaria, Tom Mitchell
6. **발표 연도·발표처**: 2024, arXiv 프리프린트 (v1, 2024-04-26). `arxiv:comment` 에 arXiv:2310.01420 과 상당 부분 중복된다는 관리자 주석이 있다.
7. **1차 출처 링크**: arXiv:2404.17460 — https://arxiv.org/abs/2404.17460
8. **링크 접근 확인**: 200 (2026-11-21)
9. **논문이 규정한 기법 내용**: 수업 텍스트에서 편집 가능한 **튜터링 스크립트**를 자동 유도하고, 두 LLM 에이전트(학생 역할, 교수 역할)로 스크립트 오케스트레이션을 자동화한다. 학습자는 "가르치는 사람" 위치에서 학생 에이전트와 자유 대화하며, 구조는 ITS 의 전형적 inner loop / outer loop 를 따른다.
10. **사용자 절차**:
    1. 수업 자료(교재 텍스트)를 준비하고, 그것으로 튜터링 스크립트 초안을 만들게 한다.
    2. 스크립트를 사람이 검토·수정한다(편집 가능한 형태가 전제).
    3. 학생 역할 에이전트와 교수 역할 에이전트에 각각 역할·규칙을 부여한다.
    4. 학습자가 학생 에이전트를 가르치는 형식으로 대화를 진행한다.
    5. inner loop(문제 단위) / outer loop(진도 단위) 구조에 따라 다음 단계로 넘긴다.
11. **적용 전제·한계·미확인**: 스크립트 유도 프롬프트의 구체 형식은 abs 페이지에서 확인되지 않아 미확인. 시스템은 공개 저장소로 열려 있다고 기술되나 저장소 URL·라이선스는 이번에 확인하지 않았다.

---

## 9. Self-Explanation Prompting — 발화별 자기설명 프롬프트

1. **항목명(원어)**: Self-Explanation Prompting (Self-Explanation Prompting Improves Dialogue Understanding in Large Language Models)
2. **한국어 명칭**: 자기설명 프롬프팅
3. **범주**: self-explanation prompting / 학습용 프롬프트 패턴
4. **출처 유형**: 논문
5. **저자**: Haoyu Gao, Ting-En Lin, Hangyu Li, Min Yang, Yuchuan Wu, Wentao Ma, Yongbin Li
6. **발표 연도·발표처**: 2023, arXiv 프리프린트 (v1, 2023-09-22)
7. **1차 출처 링크**: arXiv:2309.12940 — https://arxiv.org/abs/2309.12940
8. **링크 접근 확인**: 200 (2026-11-21)
9. **논문이 규정한 기법 내용**: 과제 수행 **전에** 각 발화(utterance)를 모델이 먼저 분석·설명하게 하고, 그 설명을 근거로 과제를 수행하게 하는 task-agnostic 프롬프트 전략. 다중 턴 대화 이해를 대상으로 하며, zero-shot 프롬프트 계열과 비교하는 설정을 쓴다.
10. **사용자 절차**:
    1. 처리할 대상(대화 로그, 문서 구절 등)을 발화·구절 단위로 나눈다.
    2. 각 단위마다 "이 발화가 무엇을 하는 말인지, 어떤 정보를 담는지"를 먼저 서술하게 한다.
    3. 그 서술을 컨텍스트로 붙여 원래 과제(분류·추출·응답 생성)를 수행하게 한다.
    4. 설명이 비어 있거나 근거 없는 경우 해당 단위를 다시 설명하게 하고 3단계를 재실행한다.
11. **적용 전제·한계·미확인**: 이 기법은 모델의 이해를 돕는 프롬프트이지 학습자에게 자기설명을 요구하는 교수 설계가 아니다. 학습 맥락에 옮기려면 설명을 하는 주체를 모델이 아니라 학습자로 바꾸는 별도 설계가 필요하다(논문 범위 밖, 미확인).

---

## 10. Chain-of-Verification (CoVe) — 생성-검증 루프

1. **항목명(원어)**: Chain-of-Verification (CoVe)
2. **한국어 명칭**: 검증 연쇄(CoVe)
3. **범주**: 생성-검증 루프
4. **출처 유형**: 논문
5. **저자**: Shehzaad Dhuliawala, Mojtaba Komeili, Jing Xu, Roberta Raileanu, Xian Li, Asli Celikyilmaz, Jason Weston
6. **발표 연도·발표처**: 2023, arXiv 프리프린트 (v2, 2023-09-25)
7. **1차 출처 링크**: arXiv:2309.11495 — https://arxiv.org/abs/2309.11495
8. **링크 접근 확인**: 200 (2026-11-21)
9. **논문이 규정한 기법 내용**: 네 단계 — (i) 초안 응답 생성, (ii) 초안을 사실 검증할 **검증 질문** 계획, (iii) 다른 응답의 영향을 받지 않도록 검증 질문을 **독립적으로** 각각 답변, (iv) 검증 결과를 반영한 최종 응답 생성.
10. **사용자 절차**:
    1. 답을 먼저 초안으로 쓴다(수정 없이).
    2. 초안의 각 주장을 뒤집어 확인할 수 있는 검증 질문 목록을 만든다.
    3. 검증 질문을 하나씩, 앞선 답을 보지 않은 상태로 따로 답한다(편향 차단).
    4. 검증 답과 초안이 어긋난 부분을 고쳐 최종 답을 쓴다.
    5. 남은 불일치는 "미확인"으로 표시한다.
11. **적용 전제·한계·미확인**: 이 기법은 사실성 점검 절차이며 교수 대화 기법이 아니다. 3단계의 "독립 답변"을 실제로 보장하려면 질문마다 별도 세션을 쓰는 등 실행 설계가 필요하다(논문의 실행 방식 세부는 abs 페이지에서 미확인).

---

## 11. Five Accountable Talk Moves — 대화 move 5종 라벨 체계

1. **항목명(원어)**: Five Accountable Talk Moves (*adding on, connecting, eliciting, probing, revoicing*)
2. **한국어 명칭**: 어카운터블 토크 대화 move 5종
3. **범주**: 튜터링 대화 설계 자산(Talk Moves) / 교수 발화 분류 체계
4. **출처 유형**: 논문
5. **저자**: Ashlee Kupor, Candice Morgan, Dorottya Demszky
6. **발표 연도·발표처**: 2023, arXiv 프리프린트 (v1, 2023-11-02)
7. **1차 출처 링크**: arXiv:2311.10749 — https://arxiv.org/abs/2311.10749
8. **링크 접근 확인**: 200 (2026-11-21)
9. **논문이 규정한 기법 내용**: accountable talk 이론에 기반한 다섯 가지 교수 대화 move 를 정의하고, 온라인 소그룹 수업 발화에 라벨을 붙여 분류 모델(RoBERTa, GPT 계열)을 학습시킨다. 다섯 move 는 ① *adding on*(학생 아이디어에 덧붙이기), ② *connecting*(학생 아이디어를 다른 아이디어와 연결), ③ *eliciting*(학생 아이디어를 끌어내기), ④ *probing*(학생 사고를 더 캐묻기), ⑤ *revoicing*(학생 발화를 교사 말로 다시 말하기).
10. **사용자 절차**:
    1. 대화 기록을 발화 단위로 분절한다.
    2. 각 발화를 다섯 move 중 하나로 라벨링한다(겹치면 주 기능 하나를 고른다).
    3. 라벨이 붙지 않는 발화는 별도로 모아 둔다(논문은 move 없는 발화의 기능도 분석 대상으로 둔다).
    4. move 분포를 세어 어떤 move 가 비어 있는지 확인하고, 다음 수업에서 그 move 를 의식적으로 쓰는 계획을 세운다.
11. **적용 전제·한계·미확인**: 이 체계는 **교사 발화를 측정·분류**하는 자산이며, 튜터 응답을 자동 생성하는 규칙이 아니다. 1:1 튜터링·채팅·멀티모달로의 일반화는 별도 검증 주제로 남아 있다(관련 후속 논문 존재, 이 문서에서는 확인하지 않음). 원 이론(accountable talk)의 원출처 문헌은 이번에 열지 않아 미확인.

---

## 12. Concept-map 기반 문항·오답지 생성 프레임워크

1. **항목명(원어)**: Hierarchical Concept Map-Based MCQ Generation Framework (Harnessing Structured Knowledge: A Concept Map-Based Approach for High-Quality Multiple Choice Question Generation with Effective Distractors)
2. **한국어 명칭**: 계층적 개념 지도 기반 문항 생성 프레임워크
3. **범주**: 개념 지도 생성 / 커리큘럼·평가 문항 생성
4. **출처 유형**: 논문
5. **저자**: Nicy Scaria, Silvester John Joseph Kennedy, Diksha Seth, Ananya Thakur, Deepak Subramani
6. **발표 연도·발표처**: 2025, ECAI 2025 (Proceedings pp. 4089–4096, IOS Press) — DOI 10.3233/FAIA251299 (`arxiv:journal_ref`, `arxiv:doi` 기재)
7. **1차 출처 링크**: arXiv:2505.02850 — https://arxiv.org/abs/2505.02850 / DOI: https://doi.org/10.3233/FAIA251299
8. **링크 접근 확인**: arXiv abs 200 (2026-11-21). DOI 해소 페이지는 열지 않음(미확인).
9. **논문이 규정한 기법 내용**: 고등학교 물리 영역의 **계층적 개념 지도**(주제·개념·상호 연결 + DB 설계)를 구축하고, 파이프라인에서 주제 관련 구간을 검색해 LLM에 구조화 컨텍스트로 제공한 뒤, 흔한 오개념을 겨냥한 문항과 오답지를 생성하게 한다. 마지막에 요건 충족 여부를 자동 검증한다.
10. **사용자 절차**:
    1. 대상 영역의 개념을 계층으로 나열하고 개념 간 연결(선수·포함·대조)을 정의해 개념 지도를 만든다.
    2. 개념 지도를 DB 형태로 저장해 주제별로 구간 검색이 가능하게 한다.
    3. 문항을 만들 주제의 개념 지도 구간을 검색해 프롬프트의 컨텍스트로 넣는다.
    4. 그 컨텍스트에서 흔한 오개념을 지정하고, 문항 본문과 오답지를 함께 생성하게 한다.
    5. 생성된 문항이 요건(정답 유일성, 오답지가 실제 오개념인지 등)을 만족하는지 자동 검사하고 불통과 문항은 버린다.
11. **적용 전제·한계·미확인**: 도메인이 고등학교 물리로 한정된 사례다. 개념 지도 자체를 LLM이 자동 생성하는지 사람이 구축하는지는 abs 페이지 기술만으로는 확정되지 않아 미확인. 동일 주제의 체계적 문헌 검토로 arXiv:2509.14554(Zhai, 2025)가 있으나, 이 문서는 1차 방법 논문인 2505.02850만 항목으로 채택했다.

---

## 13. MALPP — 역할 기반 멀티에이전트 학습 경로 계획

1. **항목명(원어)**: MALPP (Multi-Agent Learning Path Planning via LLMs)
2. **한국어 명칭**: 멀티에이전트 학습 경로 계획
3. **범주**: LLM 역할 분류 프레임워크 / 커리큘럼·경로 생성
4. **출처 유형**: 논문
5. **저자**: Haoxin Xu, Changyong Qi, Tong Liu, Bohao Zhang, Anna He, Bingqian Jiang, Longwei Zheng, Xiaoqing Gu
6. **발표 연도·발표처**: 2026, arXiv 프리프린트 (v1, 2026-01-24)
7. **1차 출처 링크**: arXiv:2601.17346 — https://arxiv.org/abs/2601.17346
8. **링크 접근 확인**: 200 (2026-11-21)
9. **논문이 규정한 기법 내용**: 역할·규칙 기반 협업 구조로 세 에이전트를 둔다 — ① *learner analytics agent*(학습자 프로필 분석), ② *path planning agent*(경로 생성), ③ *reflection agent*(해석 가능한 피드백으로 경로 반복 개선). 구조화된 프롬프트와 사전 정의 규칙으로 협업을 조정하며, 설계 근거로 Cognitive Load Theory 와 Zone of Proximal Development 를 든다.
10. **사용자 절차**:
    1. 학습자 정보(선수 지식, 목표, 제약)를 수집해 프로필로 정리한다 → learner analytics agent 담당.
    2. 프로필과 목표를 받아 학습 항목 순서를 생성한다 → path planning agent 담당.
    3. 생성된 경로를 인지부하·근접발달영역 관점에서 검토하고 이유를 붙여 수정 의견을 낸다 → reflection agent 담당.
    4. 수정 의견을 반영해 경로를 다시 생성하고, 변경 사유를 함께 남긴다.
    5. 세 에이전트의 역할·출력 형식을 프롬프트에 고정해 반복 실행한다.
11. **적용 전제·한계·미확인**: 세 에이전트의 프롬프트 전문과 규칙 목록은 abs 페이지에서 확인되지 않아 미확인. 실험 데이터는 MOOCCubeX 로 기술되어 있다. 이 논문은 2026년 등록 프리프린트로, 학회 게재 여부는 abs 페이지에서 확인되지 않아 미확인.

---

## 14. Pxplore — 목표 기반 학습자 상태 모델링 + 경로 계획

1. **항목명(원어)**: Pxplore (Personalized Learning Path Planning with Goal-Driven Learner State Modeling)
2. **한국어 명칭**: 픽스플로어(Pxplore)
3. **범주**: 커리큘럼·경로 생성 / 학습자 상태 모델링
4. **출처 유형**: 논문
5. **저자**: Joy Jia Yin Lim, Ye He, Jifan Yu, Xin Cong, Daniel Zhang-Li, Zhiyuan Liu, Huiqin Liu, Lei Hou, Juanzi Li, Bin Xu
6. **발표 연도·발표처**: 2026, The Web Conference 2026 (WWW'26) — `arxiv:comment`: Accepted at The Web Conference 2026
7. **1차 출처 링크**: arXiv:2510.13215 — https://arxiv.org/abs/2510.13215
8. **링크 접근 확인**: 200 (2026-11-21)
9. **논문이 규정한 기법 내용**: Personalized Learning Path Planning(PLPP) 프레임워크. ① 구조화된 **learner state model** 을 설계하고, ② 추상적 목표를 계산 가능한 신호로 바꾸는 **자동 보상 함수**를 정의하며, ③ SFT 와 GRPO(Group Relative Policy Optimization)를 결합해 정책을 학습하고, ④ 실제 학습 플랫폼에 배포한다.
10. **사용자 절차**:
    1. 학습자 상태를 정해진 필드(현재 수준, 목표, 이수 이력 등)로 구조화해 기록한다.
    2. 목표를 "무엇이 달성되면 성공인가"라는 검사 가능한 신호로 바꾼다.
    3. 목표 신호를 보상으로 삼아 경로 생성 정책을 학습시킨다(SFT 후 GRPO).
    4. 생성된 경로를 실제 학습 흐름에 배치하고, 학습자 상태를 갱신해 1단계부터 다시 돈다.
11. **적용 전제·한계·미확인**: 정책 학습에는 학습 데이터와 GPU 자원이 필요하다. 프롬프트만으로 같은 절차를 재현할 수 없다. 코드·데이터 공개 URL 은 `https://github.com/Pxplore/pxplore-algo` 로 안내되나 저장소는 열지 않았다(미확인).

---

## 범주 커버리지 점검

| 요구 범주 | 이 문서의 항목 |
|---|---|
| LLM 역할 분류 프레임워크 | 8 (Ruffle&Riley: 학생/교수 2역), 13 (MALPP: 3역 협업) |
| 학습용 프롬프트 패턴 | 1 (소크라테스 6기법), 9 (자기설명 프롬프팅) |
| 소크라테스식 변형·힌트 사다리 | 2 (SPL), 3 (SocraticLLM), 4 (질문 생성 DPO), 5 (재귀 질문), 6 (스캐폴딩 move) |
| learning by teaching·protégé effect | 7 (TeachYou/AlgoBo), 8 (Ruffle&Riley) |
| self-explanation prompting | 9 |
| 생성-검증 루프 | 10 (CoVe) |
| 반론·토론형 | **미충족** — 이번 조사에서 1차 출처를 열어 확인한 항목을 넣지 못했다(아래 미확인 목록 참조) |
| 튜터링 대화 설계 자산(bridge 질문·Talk Moves·힌트 템플릿) | 11 (Talk Moves 5종), 6 (teacher move 택소노미) |
| 커리큘럼·경로 생성 | 13 (MALPP), 14 (Pxplore) |
| 개념 지도 생성 | 12 (개념 지도 기반 문항 생성) |

## 미확인 목록 (추측으로 채우지 않은 것)

1. **bridge 질문**: MathDial 계열에서 쓰이는 "bridging" move 를 이번에 원문 표로 확인하지 못했다. 저장소 예시에서 확인한 라벨은 `(focus)` 하나다. → 미확인.
2. **힌트 사다리(hint ladder)라는 명칭의 독립 기법 논문**: 이번 arXiv 검색에서 해당 명칭을 제목으로 단 논문을 확인하지 못했다. → 미확인.
3. **반론·토론형 기법**: 다중 에이전트 토론 계열 논문을 열어 제목을 확인하지 않았다. → 미확인.
4. **ACL Anthology / 학회 proceedings 상세 페이지**: arXiv abs 페이지만 열었다. Anthology 페이지의 권·페이지 번호는 미확인(단, MathDial 은 공식 저장소 인용문으로 Findings of EMNLP 2023, pages 5602–5621 확인).
5. **DOI 해소 페이지**: 10.1145/3613904.3642349, 10.3233/FAIA251299 두 건 모두 DOI 링크를 열지 않았다. arXiv 메타데이터의 `arxiv:doi` 값만 확인했다.
6. **Google Scholar, AIED, LAK, CHI, CSCW, L@S 직접 검색**: 검색 엔진·학회 사이트는 봇 차단·로그인·파라미터 제약으로 이번 세션에서 열지 않았다. 채널은 arXiv API 로 대체했다.

## 접근 실패·제약 기록

- 초기 시도에서 PowerShell 이 `curl` 을 `Invoke-WebRequest` 로 별칭 해석해 명령이 실패했다. `curl.exe` 를 명시해 해결했다.
- 실행 환경의 write-profile 가드가 `&`, `|`, `<`, `>`, `;` 를 포함한 명령을 차단해, 다중 파라미터 URL(예: `&start=`, `&max_results=`)과 파이프 파싱을 쓸 수 없었다. 단일 파라미터 검색 URL 과 다중 URL 을 한 번에 넘기는 `curl.exe -o NUL -o NUL ... -w` 방식으로 우회했다.
- 임시 디렉터리 파일 읽기가 권한으로 거부되어, 수집 결과는 파일 저장 없이 표준출력으로 직접 받았다.
- 위 제약 때문에 검색은 "1회 10건" 단위로만 수행했고, 페이지네이션은 하지 않았다. 이는 수집 범위의 한계이며, 위 "미확인" 목록에 반영했다.
