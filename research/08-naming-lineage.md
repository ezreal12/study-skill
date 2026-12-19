# 08. 명칭 계보·동의어 대응 (Stream 5·6·8)

- 문서 역할: LLM 학습 기법의 **명칭 계보**(원어 명칭, 다른 언어권 통칭, 최초 명명 출처)와 **동의어 병합 근거**를 정리한다.
- 작성: 조사 워커 w8 (Stream 5 기타 언어권, Stream 6 학술, Stream 8 통합). 재작성: w24 (2026-11-21), 동의어 대응표 22쌍 + ID 카탈로그 범주 열.
- 조사자·검증자 분리: 이 문서는 조사 산출물이다. 조건 판정은 검증자가 한다.
- 범위 밖: 학습 성과의 크기 비교, 우열 판정, 효과크기·대조군·메타분석·유의확률 서술. 이 문서는 **존재·명칭·절차·출처**만 다룬다.

## 0. 표기 규칙 (이 문서 전체에 적용)

| 표기 | 의미 |
|---|---|
| `[1차]` | `curl.exe` 로 HTTP 200 응답을 받고 **본문 문장까지 대조**한 1차 출처 |
| `[1차·서지만]` | 200 응답 + arXiv API 메타데이터(제목·저자·최초 등록일)만 대조. 논문 본문 문장 인용은 하지 않음 |
| `[2차·본문일치]` | 위키백과 등 2차 자료에서 200 응답을 받고, **해당 명칭 문장을 본문에서 직접 대조**함. 통칭·별칭 표기 확인 용도로만 쓴다 |
| `[2차]` | 2차 자료를 인용하되 본문 문장 대조는 하지 못함 |
| `[미확인]` | 이번 세션에서 확인하지 못함. 추측으로 채우지 않음 |
| `[열람 불가(봇 차단)]` | 403·429·캡차·스크립트 렌더링 등으로 본문 확보 실패 |

원칙 세 가지.

1. **2차 요약만으로 항목을 만들지 않는다.** §1-3 의 ID 카탈로그 항목과 §4-1 의 전통기법 항목은 모두 1차 출처를 가진다. §1 동의어 쌍은 '명칭 대응' 기록이며, 기법 자체의 1차 출처가 확인된 쌍(S-07·S-09·S-11)은 링크를 함께 적었고 나머지는 2차 본문으로 대응만 확인해 1차 출처를 `미확인`으로 둔다. 2차는 "다른 언어권에서 이렇게 부른다"는 표기 확인에만 붙였다.
2. **기계 번역 표기는 통칭으로 인정하지 않는다.** 통칭은 해당 언어권에서 실제로 쓰이는 표기의 근거가 있을 때만 적고, 없으면 `미확인`으로 둔다. 따라서 아래 표의 `미확인`은 "그 언어권에 명칭이 없다"는 뜻이 아니라 **"이번 세션에서 표기 근거를 확보하지 못했다"**는 뜻이다.
3. **동의어 쌍은 '절차·대상이 같다'는 근거가 있는 것만 센다.** 명칭이 비슷하다는 것만으로 묶지 않았고, 같은 기법을 가리키지 않는 항목은 쌍으로 세지 않았다.

## 1. (A) 동의어 대응표 — 22쌍

`병합 근거`는 "왜 이 둘을 같은 기법으로 묶는가"이다. 쌍 집계: 영어 내 별칭 6쌍, 중국어권 8쌍, 일본어권 4쌍, 한국어권 3쌍, 독일어권 1쌍.

| ID | 원어 명칭 | 다른 명칭 (언어권) | 최초 명명 출처 | 병합 근거 (절차·대상 동일) | 확인 링크·상태 |
|---|---|---|---|---|---|
| S-01 | Retrieval practice (영어) | Testing effect (영어) | en.wikipedia "Testing effect" 문서가 1890년 William James 서술과 1909년 Edwina Abbott 출판을 계보로 적는다 | 같은 문서가 두 이름을 동의어로 열거한다: "also known as retrieval practice, active recall, practice testing, or test-enhanced learning". 둘 다 '저장된 정보를 스스로 인출하는 행위'를 가리킨다 | https://en.wikipedia.org/wiki/Testing_effect — `[2차·본문일치]` |
| S-02 | Retrieval practice | Active recall (영어) | S-01 과 같음 | S-01 의 동의어 열거 문장에 `active recall` 이 함께 들어 있다 | https://en.wikipedia.org/wiki/Testing_effect — `[2차·본문일치]` |
| S-03 | Retrieval practice | Practice testing (영어) | S-01 과 같음 | S-01 의 동의어 열거 문장에 `practice testing` 이 함께 들어 있다 | https://en.wikipedia.org/wiki/Testing_effect — `[2차·본문일치]` |
| S-04 | Spaced repetition (영어) | 间隔重复 (중국어) | Hermann Ebbinghaus 계보 — en.wikipedia "Spaced repetition" 문서가 Ebbinghaus 의 망각곡선 실험을 계보로 서술. 원논문 본문은 미대조 | zh 문서 정의가 "通过不断复习所学内容并逐步增加两次复习间的时间间隔" — '간격을 늘려 가며 반복 회상'이라는 절차가 같다 | https://zh.wikipedia.org/wiki/%E9%97%B4%E9%9A%94%E9%87%8D%E5%A4%8D — `[2차·본문일치]` |
| S-05 | Spaced repetition | 分散学習 (일본어) | ja.wikipedia "分散学習" 문서 — spacing effect 를 이용하는 학습법으로 정의 | 두 명칭 모두 '학습 세션 사이에 간격을 두고 반복한다'는 처방을 가리킨다. 단 `spacing effect` 는 현상, `분산학습` 은 그 현상을 이용하는 학습법이라는 층위 차이는 문서에 명시했다 | https://ja.wikipedia.org/wiki/%E5%88%86%E6%95%A3%E5%AD%A6%E7%BF%92 — `[2차·본문일치]` |
| S-06 | Cornell Note-taking System (영어) | Cornell note-taking system / Cornell method / Cornell way / Cornell Notes (영어) | Walter Pauk, *How to Study in College* — en.wikipedia "Cornell Notes" 문서가 Pauk 이 이 책에서 노트법 사용을 주장했다고 적는다 | 문서 첫 문장이 별칭을 직접 열거한다: "Cornell Notes system (also Cornell note-taking system, Cornell method, Cornell way or just Cornell Notes)" | https://en.wikipedia.org/wiki/Cornell_Notes — `[2차·본문일치]` |
| S-07 | Cornell Note-taking System | 康奈尔笔记法 / 5R笔记法 (중국어) | Cornell University Learning Strategies Center "The Cornell Note-taking System" — Record·Recite 단계와 "Pauk, 2001 Houghton Mifflin Company" 확인 | zh 문서가 `5R笔记法` 을 康奈尔笔记法 의 별칭으로 진술한다. LSC 원문의 Record·Recite 등 5단계와 같은 절차다 | https://lsc.cornell.edu/notes.html `[1차]` · https://zh.wikipedia.org/wiki/%E5%BA%B7%E5%A5%88%E5%B0%94%E7%AC%94%E8%AE%B0%E6%B3%95 — `[2차·본문일치]` |
| S-08 | Cornell Notes | 코넬 노트 / 코넬 필기 시스템 (한국어) | S-07 과 같음 (Cornell LSC, Pauk) | ko 문서: "코넬 필기 시스템… 코넬 노트 필기법은 … 5R로 이루어" — 5R 5단계를 같은 절차로 지칭한다 | https://ko.wikipedia.org/wiki/%EC%BD%94%EB%84%AC_%EB%85%B8%ED%8A%B8 — `[2차·본문일치]` |
| S-09 | Pomodoro Technique (이탈리아어 pomodoro) | 番茄工作法 (중국어) | Francesco Cirillo — 공식 사이트: "Created by Francesco Cirillo", "The Pomodoro® Technique in the 80's"; zh 문서도 "1980年代由Francesco Cirillo创立" | zh 정의가 "25分钟的工作时间和5分钟的休息时间" — 25/5 분할 타이머 절차가 같다 | https://www.pomodorotechnique.com/ `[1차]` · https://zh.wikipedia.org/wiki/%E7%95%AA%E8%8C%84%E5%B7%A5%E4%BD%9C%E6%B3%95 — `[2차·본문일치]` |
| S-10 | Pomodoro Technique | ポモドーロ・テクニック (일본어) | Francesco Cirillo, 1980년대 — ja 문서가 "1980年代にイタリア人のフランチェスコ・シリロ によって考案された" 로 적는다 | 같은 인물이 고안한 같은 시간 분할 절차 | https://ja.wikipedia.org/wiki/%E3%83%9D%E3%83%A2%E3%83%89%E3%83%BC%E3%83%AD%E3%83%BB%E3%83%86%E3%82%AF%E3%83%8B%E3%83%83%E3%82%AF — `[2차·본문일치]` |
| S-11 | Zettelkasten (독일어) | 卡片盒筆記法 (중국어) | Niklas Luhmann — zettelkasten.de "Introduction": "really took off with Niklas Luhmann, the godfather of the Zettelkasten" | zh 정의: "做笔记、知識管理的方法…多以運用卡片索引的方式，串聯各種筆記" — 카드 색인으로 노트를 연결하는 절차가 같다 | https://zettelkasten.de/introduction/ `[1차]` · https://zh.wikipedia.org/wiki/%E5%8D%A1%E7%89%87%E7%9B%92%E7%AD%86%E8%A8%98%E6%B3%95 — `[2차·본문일치]` |
| S-12 | Zettelkasten (독일어) | 제텔카스텐 / 메모 상자 (한국어) | S-11 과 같음 (Luhmann, zettelkasten.de `[1차]`) | ko 문서가 두 표기를 직접 동일시한다: "메모 상자 혹은 체텔카스텐/제텔카스텐(독일어: Zettelkasten)은 … 메모 작성 기법" | https://ko.wikipedia.org/wiki/%EB%A9%94%EB%AA%A8_%EC%83%81%EC%9E%90 — `[2차·본문일치]` |
| S-13 | Concept map (영어) | 概念图 (중국어) | `미확인` — Novak 진술문은 S-14 의 ja 문서에서만 간접 확인 | zh 정의: "呈現概念間關係的圖解…以含有连接词的箭頭線段連結" — 개념 노드와 관계선으로 지식을 도식화하는 절차가 같다 | https://zh.wikipedia.org/wiki/%E6%A6%82%E5%BF%B5%E5%9B%BE — `[2차·본문일치]` |
| S-14 | Concept map | 概念地図 / 概念マップ / concept mapping (일본어) | Joseph D. Novak — ja 문서가 `ノヴァク` 의 개념지도법을 서술 | ja 문서가 세 표기를 직접 동일시한다: "概念地図 または 概念マップ… 概念地図法 または 概念マッピング(concept mapping)" | https://ja.wikipedia.org/wiki/%E6%A6%82%E5%BF%B5%E5%9C%B0%E5%9B%B3 — `[2차·본문일치]` |
| S-15 | Metacognition (영어) | 後設認知 / 元认知 (중국어) | zh 문서는 Swartz 및 Perkins 를 명명자로 적는다(`[2차]` 진술, 원논문 미대조) | zh 문서가 번역어를 직접 동일시한다: "後設認知 或译为元认知" | https://zh.wikipedia.org/wiki/%E5%BE%8C%E8%A8%AD%E8%AA%8D%E7%9F%A5 — `[2차·본문일치]` |
| S-16 | Metacognition | 메타인지 / 상위인지 (한국어) | S-15 와 같음 | ko 문서가 직접 동일시한다: "메타인지(meta認知, 영어: metacognition) 또는 상위인지" | https://ko.wikipedia.org/wiki/%EB%A9%94%ED%83%80%EC%9D%B8%EC%A7%80 — `[2차·본문일치]` |
| S-17 | Mastery learning (영어) | 掌握学习 / 精熟學習 / 通達學習 (중국어) | `미확인` — 원 명명자(Bloom) 진술문은 이번 세션에서 대조하지 못함 | zh 문서가 번역어를 직접 동일시하고 절차를 적는다: "掌握学习，又譯通達學習或精熟學習…要求学生证实他们已经熟练掌握了当前的学习目标，然后才能进入后继的学习目标" | https://zh.wikipedia.org/wiki/%E6%8E%8C%E6%8F%A1%E5%AD%A6%E4%B9%A0 — `[2차·본문일치]` |
| S-18 | Socratic method (영어) | 蘇格拉底反詰法 / 蘇格拉底法 (중국어) | 플라톤 대화편 — zh 문서: "柏拉圖在蘇格拉底對話中首次描述這種辦法" | zh 문서가 두 표기를 직접 동일시하고 절차를 적는다: "蘇格拉底反詰法 或作蘇格拉底法，實質上是一種質問的辯證法" | https://zh.wikipedia.org/wiki/%E8%98%87%E6%A0%BC%E6%8B%89%E5%BA%95%E5%8F%8D%E8%A9%B0%E6%B3%95 — `[2차·본문일치]` |
| S-19 | Worked example (영어) | Example-based instruction (영어) | Sweller & Cooper (1985) — en.wikipedia 문서는 두 사람이 이 교수법을 "the first to describe it from a c[ognitive load]" 관점에서 기술했다고 적는다 | 문서가 `worked example` 을 "a step-by-step demonstration of how to perform a task or how to solve a problem" 로 정의하고, 같은 문서가 "example-based instruction provides expert mental models to explain the steps of a solution" 로 같은 절차를 지칭한다 | https://en.wikipedia.org/wiki/Worked-example_effect — `[2차·본문일치]` |
| S-20 | Leitner system (영어) | ライトナーシステム (일본어) | `1970年代に` 고안— ja 문서가 연대만 적고 고안자 이름은 링크로만 표시해 이름 문자열은 미확인. 문서 내 `ライトナーの学習箱` 표기 확인 | 상자 분류로 복습 주기를 나누는 같은 절차. ja 문서는 `ライトナーシステム` 을 표제어로 쓴다 | https://ja.wikipedia.org/wiki/%E3%83%A9%E3%82%A4%E3%83%88%E3%83%8A%E3%83%BC%E3%82%B7%E3%82%B9%E3%83%86%E3%83%A0 — `[2차·본문일치]` |
| S-21 | Learning by teaching (영어) | Lernen durch Lehren (LdL) (독일어) | Jean-Pol Martin — en.wikipedia 문서: "Jean-Pol Martin systematically developed the concept of having students teach…" | 문서가 독일어 명칭 `LdL (Lernen durch Lehren)` 을 같은 절차의 명칭으로 병기한다. 절차는 '학습자가 다른 학습자를 가르친다'로 같다 | https://en.wikipedia.org/wiki/Learning_by_teaching — `[2차·본문일치]` |
| S-22 | Test-enhanced learning (영어) | Testing effect (영어) | S-01 과 같음 (1909 Edwina Abbott) | S-01 의 동의어 열거 문장에 `test-enhanced learning` 이 함께 들어 있다. 둘 다 '시험(인출)이 기억을 강화한다'는 같은 현상을 가리킨다 | https://en.wikipedia.org/wiki/Testing_effect — `[2차·본문일치]` |

### 1-1. 이 표에서 제외한 후보 (같은 기법인지 확정 못 함)

- Feynman technique ↔ 费曼学习法·費曼學習法(zh): zh 표제어 2건 모두 404 였다(2026-11-21). en.wikipedia "Feynman Technique" 은 200 이지만 문서에 다른 이름 병기가 없어 쌍으로 세지 않았다.
- Interleaving ↔ 교차학습(ko): ko 표제어 404. ja `インターリービング` 404. 다른 언어권 표기 근거 미확보.
- Deliberate practice ↔ 刻意练习(zh): zh 요약 API 가 500 을 반환했다. 표기 근거 미확보.
- Scaffolding ↔ 비계 설정(ko)·スキャフォールディング(ja): ja 표제어 404. zh `脚手架` 는 건축 비계 문서라 교육용 비계와 다른 대상이므로 쌍으로 세지 않았다.
- 위 4건은 '미확인'이며, 표기가 확인되면 §1 에 승격한다.

### 1-2. 통칭 확인에 쓴 2차 출처 (항목 성립 근거 아님)

- zh `检索增强生成` = RAG 의 중국어권 표기. 근거: https://zh.wikipedia.org/wiki/%E6%AA%A2%E7%B4%A2%E5%A2%9E%E5%BC%B7%E7%94%9F%E6%88%90 (본문 추출 확인, `[2차]`)
- zh `康奈尔笔记法`, 별칭 `5R笔记法` = Cornell Note-taking System 의 중국어권 표기. 본문에서 두 표기가 같은 문장에 있음을 확인했다. 근거: S-07 링크 (`[2차·본문일치]`)
- zh `思维链` 문서는 존재 응답(200)을 받았으나 요약 API 가 오류를 반환해 **본문 대조 실패** → 통칭 근거로 쓰지 않고 `미확인` 처리했다.

### 1-3. (B) ID 카탈로그 — LLM 계열과 전통기법의 구분

`범주` 열을 추가했다. **LLM 미사용 전통기법은 반드시 `전통기법(LLM 미사용)` 태그를 단다.** 태그 없이 섞여 들어온 행은 0건이다.

| ID | 원어 명칭 | 다른 언어권 통칭 | 최초 명명 출처 (1차) | 병합 근거 | 범주 | 확인 |
|---|---|---|---|---|---|---|
| N-01 | Chain-of-Thought (CoT) | `미확인` | arXiv:2201.11903, Wei et al., 최초 등록 2022-01-28 — https://arxiv.org/abs/2201.11903 | 중간 추론 단계 열을 명시적으로 생성하는 동일 절차를 가리키는 명칭. 논문 제목 자체가 명명 출처 | `LLM 신생` | `[1차·서지만]` |
| N-02 | Self-Consistency | `미확인` | arXiv:2203.11171, Wang et al., 최초 등록 2022-03-21 — https://arxiv.org/abs/2203.11171 | CoT 의 디코딩 단계를 대체하는 별도 명명 기법. CoT 와 동일 기법이 아니라 **하위 결합 기법**으로 구분 | `LLM 신생` | `[1차·서지만]` |
| N-03 | ReAct | `미확인` | arXiv:2210.03629, Yao et al., 최초 등록 2022-10-06 — https://arxiv.org/abs/2210.03629 | 추론 트레이스와 행동을 교차 생성하는 절차. 명칭은 논문에서 부여 | `LLM 신생` | `[1차·서지만]` |
| N-04 | Tree of Thoughts (ToT) | `미확인` | arXiv:2305.10601, Yao et al., 최초 등록 2023-05-17 — https://arxiv.org/abs/2305.10601 | CoT 를 탐색·백트래킹으로 확장한 별도 프레임워크. CoT 와 병합하지 않고 상위 변형으로 표기 | `LLM 신생` | `[1차·서지만]` |
| N-05 | Retrieval-Augmented Generation (RAG) | 检索增强生成 (zh), 檢索增強生成 (zh 번체) | arXiv:2005.11401, Lewis et al., 최초 등록 2020-05-22 — https://arxiv.org/abs/2005.11401 | 파라미터 기억 + 외부 문서 색인을 결합해 생성하는 동일 절차. zh 표기는 같은 절차를 가리키는 번역 명칭 | `LLM 신생` | `[1차·서지만]` / 통칭 `[2차]` |
| N-06 | Reflexion | `미확인` | arXiv:2303.11366, Shinn et al., 최초 등록 2023-03-20 — https://arxiv.org/abs/2303.11366 | 가중치 갱신 없이 언어 피드백을 반성 메모리로 축적하는 절차. '반성'이라는 일반어와 구분해 고유 명칭으로 등록 | `LLM 신생` | `[1차·서지만]` |
| N-07 | Chain-of-Verification (CoVe) | `미확인` | arXiv:2309.11495, Dhuliawala et al., 최초 등록 2023-09-20 — https://arxiv.org/abs/2309.11495 | 초안 작성 → 검증 질문 계획 → 독립 응답 → 최종 응답의 4단계 절차. Self-Refine 과 단계 구성이 달라 병합하지 않음 | `LLM 신생` | `[1차·서지만]` |
| N-08 | GraphRAG | `미확인` | arXiv:2404.16130, Edge et al., 최초 등록 2024-04-24 — https://arxiv.org/abs/2404.16130 | RAG 의 검색 단위를 개체 그래프·커뮤니티 요약으로 바꾼 변형. RAG 와 상위·하위 관계로 표기 | `LLM 신생` | `[1차·서지만]` |
| N-09 | Few-shot prompting / in-context learning | `미확인` | arXiv:2005.14165, Brown et al., 최초 등록 2020-05-28 — https://arxiv.org/abs/2005.14165 | 예시 몇 개를 프롬프트에 넣어 과제를 지정하는 동일 절차. '퓨샷'과 '문맥 내 학습'은 같은 현상을 가리키는 두 표기 | `LLM 신생` | `[1차·서지만]` |
| N-10 | Least-to-Most Prompting | `미확인` | arXiv:2205.10625, Zhou et al., 최초 등록 2022-05-21 — https://arxiv.org/abs/2205.10625 | 복합 문제를 하위 문제로 분해한 뒤 순차 해결하는 절차. ToT 와 분해 기준이 달라 별도 명칭 | `LLM 신생` | `[1차·서지만]` |
| N-11 | Step-Back Prompting | `미확인` | arXiv:2310.06117, Zheng et al., 최초 등록 2023-10-09 — https://arxiv.org/abs/2310.06117 | 세부 사례에서 상위 개념·원리로 물러나 질문한 뒤 추론하는 절차 | `LLM 신생` | `[1차·서지만]` |
| N-12 | LLM-as-a-judge | `미확인` | arXiv:2306.05685, Zheng et al., 최초 등록 2023-06-09 — https://arxiv.org/abs/2306.05685 | 강한 LLM 을 평가자로 쓰는 절차. 벤치마크 명칭(MT-bench, Chatbot Arena)과 구분해 기법명으로 등록 | `LLM 신생` | `[1차·서지만]` |
| N-13 | Program of Thoughts (PoT) | `미확인` | arXiv:2211.12588, Chen et al., 최초 등록 2022-11-22 — https://arxiv.org/abs/2211.12588 | 추론은 언어로, 계산은 외부 실행기로 분리하는 절차. CoT 의 변형이나 계산 주체가 달라 별도 명칭 | `LLM 신생` | `[1차·서지만]` |
| N-14 | Self-Refine | `미확인` | arXiv:2303.17651, Madaan et al., 최초 등록 2023-03-30 — https://arxiv.org/abs/2303.17651 | 생성 → 자기 피드백 → 수정의 반복 절차. Reflexion 과 달리 에피소드 메모리 축적을 요건으로 두지 않음 | `LLM 신생` | `[1차·서지만]` |
| N-15 | Self-RAG | `미확인` | arXiv:2310.11511, Asai et al., 최초 등록 2023-10-17 — https://arxiv.org/abs/2310.11511 | 검색 필요 여부를 스스로 판단해 반성 토큰으로 제어하는 절차. RAG 의 변형으로 표기 | `LLM 신생` | `[1차·서지만]` |
| N-16 | Cornell Note-taking System (코넬 노트) | 康奈尔笔记法 (zh), 5R笔记法 (zh), 코넬 노트 (ko) | Cornell University Learning Strategies Center, "The Cornell Note-taking System" — https://lsc.cornell.edu/notes.html (Walter Pauk, *How to Study in College* 계보 명기, "Pauk, 2001 Houghton Mifflin Company") | Record·Questions·Recite·Reflect·Review 5단계라는 동일 절차. zh 통칭 '5R笔记法'과 ko '코넬 노트'는 이 5단계를 가리키는 별칭 | `전통기법(LLM 미사용)` | `[1차]` / 통칭 `[2차·본문일치]` |
| N-17 | Deep research | `미확인` | OpenAI, "Introducing deep research" — https://openai.com/index/introducing-deep-research/ (발행일 `미확인`, 페이지 내 2025-02 이후 업데이트 표기 존재) | 다단계 웹 조사 후 출처 인용 보고서를 내는 절차. 검색·요약 도구와 구분해 제품 고유 명칭으로 등록 | `LLM 신생` | `[1차]` |

**범주 태그 점검.** 이 표 17행 중 `전통기법(LLM 미사용)` 은 N-16 1행이고, 나머지 16행은 `LLM 신생` 이다. 태그가 없는 행은 0건이다.

## 2. (C) LLM 이전 기법의 재명명 vs LLM 신생 기법

구분 기준은 **"이 명칭이 LLM 등장 전부터 있던 절차를 가리키는가"** 이다. 판정은 명칭이 아니라 1차 문서가 스스로 밝힌 계보 진술에 근거했다.

| 구분 | 사례 | 원형(선행 개념) | 근거 (1차 문서 진술) | 확인 |
|---|---|---|---|---|
| 재명명 — 제품명이 전통 기법을 감싼 경우 | ChatGPT **study mode** | 소크라테스식 문답, 스캐폴딩, 지식 점검 | OpenAI 문서가 이 모드의 기능을 "Socratic questioning, hints, and self-reflection prompts to guide understanding and promote active…" 로 설명한다 — https://openai.com/index/chatgpt-study-mode/ | `[1차]` |
| 재명명 — 제품명이 전통 기법을 감싼 경우 | Claude **Learning mode** | 소크라테스식 문답 | Anthropic 문서가 "Socratic questioning: Prompting with 'What evidence supports your conclusion?' to deepen under…" 라고 기법명을 직접 쓴다 — https://www.anthropic.com/news/introducing-claude-for-education (2025-04-02) | `[1차]` |
| LLM 신생 | CoT, Self-Consistency, ReAct, ToT, RAG, Reflexion, CoVe, GraphRAG, PoT, Self-Refine, Self-RAG, Least-to-Most, Step-Back, LLM-as-a-judge | 없음 (LLM 추론 절차 자체가 대상) | 각 명칭의 최초 등록이 2020-05 ~ 2024-04 arXiv 로 확인됨. §1-3 표의 등록일 참조 | `[1차·서지만]` |
| LLM 신생 | Deep research | 없음 (에이전트형 다단계 조사) | "agentic capability that conducts multi-step research on the internet for complex tasks" — https://openai.com/index/introducing-deep-research/ | `[1차]` |
| **`전통기법(LLM 미사용)`** | Cornell Note-taking System | 자체가 원형 | 5단계 절차 문서에 LLM 관련 단계 없음 — https://lsc.cornell.edu/notes.html | `[1차]` |

**판정 규칙(재현 가능하게).** ① 1차 문서가 선행 개념명을 직접 쓰면 '재명명'. ② 1차 문서가 새 절차를 정의하고 선행 개념을 인용하지 않으면 'LLM 신생'. ③ 1차 문서를 못 구하면 '미확인'이며, 위키·블로그만으로 ②로 단정하지 않는다.

**계보 판정 보류.** Gemini **Guided Learning** 은 계보를 확정하지 못했다. `blog.google/products/gemini/` 진입점은 200 이나 해당 기능 게시물 본문을 대조하지 못해, 이 표에 넣지 않고 보류로 남긴다.

## 3. (D) 이름은 있으나 실체가 불명확한 마케팅 명칭

여기서 "실체 불명확"은 **"1차 문서에서 절차 단계를 확정하지 못했다"** 는 뜻이다. 제품이 나쁘다는 판정이 아니다.

| 명칭 | 쓰이는 곳 | 실체 확인 상태 | 불확실한 이유 | 링크 |
|---|---|---|---|---|
| `Study and learn` | ChatGPT 도구 메뉴 라벨 | 라벨 존재만 확인 | UI 선택 항목 이름이며 그 자체로 절차 정의가 아니다. 절차는 'study mode' 문서에 있다 | https://openai.com/index/chatgpt-study-mode/ |
| `study mode` / `Learning mode` / `Guided Learning` | OpenAI / Anthropic / Google 3사 | 3사 명칭 병존 확인, Google 쪽 실체 `미확인` | 이름이 거의 같은데 1차 문서상 구성이 서로 다르다. 명칭만으로 같은 기법이라 묶을 수 없다 | https://openai.com/index/chatgpt-study-mode/ · https://www.anthropic.com/news/introducing-claude-for-education |
| `Socratic questioning` (기능명으로 사용) | OpenAI, Anthropic | 기법명과 기능 설명이 혼용됨 | 두 문서 모두 이 말을 **기능 항목 이름**으로 쓴다. 원전(플라톤 대화편) 절차와 제품 구현의 대응 관계는 두 문서에 없다 | 위 두 링크 |
| `Deep research` | OpenAI | 명칭·동작 확인, 요건 정의 `미확인` | "research" 의 최소 요건(출처 수, 검증 절차)을 수치·규칙으로 명시한 1차 문서를 찾지 못했다 | https://openai.com/index/introducing-deep-research/ |

> 이 표에 넣지 않은 것: "second brain", "digital garden", "speed reading", "learning styles" 등. 이번 세션에서 1차 출처를 대조하지 않았으므로 **목록화하지 않았다**.

## 4. (E) Stream 8 — 언어권별 전통 학습법과 LLM 결합형

### 4-1. 전통기법(LLM 미사용)으로 분리한 항목

| 언어권 | 명칭 (원어) | 태그 | 1차 출처 | LLM 결합 근거 |
|---|---|---|---|---|
| 영어권(미국) | Cornell Note-taking System | `전통기법(LLM 미사용)` | https://lsc.cornell.edu/notes.html `[1차]` | `미확인` — 원문 5단계에 LLM 단계 없음 |
| 영어권(미국) | Textbook Reading Systems (SQ3R 계열) | `전통기법(LLM 미사용)` | https://lsc.cornell.edu/wp-content/uploads/2015/10/Textbook-Reading-Systems.pdf (200 응답 확인, PDF 본문 대조 `미확인`) | `미확인` |
| 중국어권 | 康奈尔笔记法 / 5R笔记法 | `전통기법(LLM 미사용)` | 원형은 위 Cornell LSC 문서. zh 명칭은 `[2차·본문일치]` 위키백과 | `미확인` |
| 한국어권 | 코넬 노트 / 코넬 필기 시스템 | `전통기법(LLM 미사용)` | 원형은 위 Cornell LSC 문서. ko 명칭은 `[2차·본문일치]` 위키백과 | `미확인` |
| 일본어권 | 三色ボールペン術 | `후보 — 1차 미확보` | `미확인`. 이번 세션에서 확인한 KADOKAWA 상품 페이지는 해당 도서가 아니라 TV 잡지 페이지였으므로 **그 링크를 폐기**했다 | `미확인` |
| 한국어권 | 백지복습 / 오답노트 | `후보 — 1차 미확보` | `미확인` | `미확인` |

### 4-2. LLM 결합형 (1차 문서가 결합을 직접 진술한 것만)

| 언어권(원형) | 결합 형태 | 1차 문서 진술 | 확인 |
|---|---|---|---|
| 고대 그리스(소크라테스식 문답) | LLM 대화에 문답법을 얹음 | OpenAI: "Socratic questioning, hints, and self-reflection prompts to guide understanding and promote active…" — https://openai.com/index/chatgpt-study-mode/ | `[1차]` |
| 고대 그리스(소크라테스식 문답) | LLM 대화에 문답법을 얹음 | Anthropic: "Socratic questioning: Prompting with 'What evidence supports your conclusion?' to deepen under…" — https://www.anthropic.com/news/introducing-claude-for-education | `[1차]` |

**분리 원칙.** 4-1 은 LLM 이 절차에 등장하지 않는 원형 기법이고, 4-2 는 1차 문서가 **전통 기법명을 직접 언급하며** LLM 대화에 얹었다고 진술한 경우만 넣었다. 제품 기능 목록을 보고 "전통 기법과 결합했다"고 추론해 넣지 않았다.

### 4-3. 4-2 에서 뺀 후보 (근거 미확보)

아래 2행은 4-2 에서 삭제하고 후보로 옮겼다. 1차 문서가 결합을 직접 진술하지 않아 표에 남길 수 없다.

| 언어권(원형) | 결합 형태 | 상태 | 사유 |
|---|---|---|---|
| 영어권(코넬 노트) | LLM 결합형 | `미확인` | 코넬 노트를 이름으로 지정해 LLM 과 결합했다고 밝힌 1차 문서를 찾지 못함 |
| 중국어권·일본어권·한국어권 전통기법 | LLM 결합형 | `미확인` | 이번 세션에서 해당 언어권 전통기법명을 직접 지정한 LLM 결합 1차 문서를 확보하지 못함 |

## 5. 이 문서의 한계

1. **논문 본문 인용 부재.** §1-3 의 arXiv 항목 15건은 이전 워커(w8)가 arXiv API 로 대조한 서지 정보(제목·저자·최초 등록일)를 그대로 옮겼다. 이번 재작성에서 그 값을 다시 대조하지 않았고, 절차 단계를 논문 본문에서 직접 인용하려면 PDF 본문 대조가 추가로 필요하다.
2. **동의어 쌍의 근거 층위.** §1 의 22쌍은 전부 2차 자료(위키백과 등)의 본문 문장으로 대응을 확인했다. 쌍 자체의 대응을 1차 문헌 문장으로 확인한 사례는 없다. 기법 수준의 1차 출처는 S-07(Cornell LSC), S-09(Pomodoro 공식 사이트), S-11(zettelkasten.de) 3건에서 본문 문장을 대조했다.
3. **최초 명명 출처 공백.** Concept map(S-13), Mastery learning(S-17)은 원 명명자 진술문을 이번 세션에서 대조하지 못해 `미확인`으로 두었다.
4. **비영어권 표기 미확보분.** Feynman technique 의 zh 표기, interleaving 의 ko·ja 표기, deliberate practice 의 zh 표기는 표제어 404 또는 API 오류로 확보하지 못했다. §1-1 에 후보로 분리했다.
5. **Google Guided Learning 1차 문서 미확보.** 개별 게시물 URL 404, 진입점 페이지만 200. 실체 판정 보류.
6. **NotebookLM(현 Gemini Notebook) 본문.** 도움말 문서가 스크립트 렌더링 방식이라 원문 텍스트 추출에 실패했다. FAQ 일부는 별도 경로로 확보했고, 그 내용은 `09-adaptive.md` 에 반영했다.
7. 효능·우열에 관한 서술은 이 문서에 넣지 않았다. 명칭과 계보만 다룬다.
