# 09. 주제 적응 메커니즘 (Stream 5·8)

- 문서 역할: 사용자가 **주제 한 줄**을 넣었을 때 시스템이 ① 무엇을 되묻는가 ② 주제를 몇 개 범주로 나누는가 ③ 자료(파일·소스) 유무에 따라 어떻게 갈라지는가를 1차 문서로 확인해 정리한다.
- 작성: 조사 워커 w8 (Stream 5 기타 언어권, Stream 8 통합)
- 작성일: 2026-11-21
- 조사자·검증자 분리: 이 문서는 조사 산출물이다. 조건 판정은 검증자가 한다.
- 범위 밖: 학습 성과 비교, 우열 판정, 효과크기·대조군·메타분석·p-value 서술.

## 0. 표기 규칙

| 표기 | 의미 |
|---|---|
| `[1차]` | `curl.exe` 로 200 응답을 받고 본문 텍스트까지 대조한 업체 공식 문서 |
| `[1차·요약]` | 200 응답 + 공식 데모 화면 텍스트만 대조. 공식 사양 문장은 아님 |
| `[미확인]` | 이번 세션에서 확인하지 못함. 제품에 그 기능이 없다는 뜻이 **아니다** |
| `[열람 불가]` | 봇 차단·로그인·스크립트 렌더링으로 본문 확보 실패 |

"범주 수"는 **1차 문서에 열거된 항목의 개수**다. 내가 임의로 묶어 센 값이 아니며, 열거가 없으면 `미확인`으로 둔다.

## 1. 요약표

| ID | 제품 / 모드 명칭 | 주제 한 줄 입력 시 되묻는 것 | 범주 수 | 자료 유무 분기 | 확인 |
|---|---|---|---|---|---|
| A-01 | ChatGPT **study mode** (OpenAI) | 수준 진단 질문 + 목표 확인 질문. 이전 대화의 기억도 함께 참조 | 기능 5개 | `미확인` | `[1차]` |
| A-02 | Claude **Learning mode** (Anthropic) | 정답 대신 "어떻게 접근할 것인가", "결론을 뒷받침하는 근거는 무엇인가"를 되묻는다 | 행동 4개 | `미확인` | `[1차]` |
| A-03 | **Gemini Notebook** (Google) | 질문을 더 구체적으로 만들라고 요구. 역질문 목록은 `미확인` | 소스 선택 범위 2개 | **있음 (명시적)** | `[1차]` |
| A-04 | **deep research** (OpenAI) | 실행 전 역질문 절차 `미확인`. 실행 후 후속 질문으로 개입 | `미확인` | 있음 (첨부 선택) | `[1차]` |

## 2. 사례 상세

### A-01. ChatGPT study mode (OpenAI)

- 문서: "Introducing study mode in ChatGPT" — https://openai.com/index/chatgpt-study-mode/ `[1차]`
- 진입 방식: "To try it, select 'Study and learn' from tools in ChatGPT and ask a question."

**1) 주제 한 줄을 넣으면 무엇을 되묻는가**

문서는 이 모드가 "guiding questions that calibrate responses to their objective and skill level" 로 응답을 조정한다고 밝힌다. 즉 되묻는 항목은 두 축이다.

- **목표(objective)** — 무엇을 하려는지
- **수준(skill level)** — 어느 정도까지 아는지. 문서는 "based on questions that assess skill level and memory from previous chats" 라고 적어, 질문으로 수준을 재고 **이전 대화의 기억**까지 함께 쓴다고 명시한다.

인용: "Lessons are tailored to the right level for the user, based on questions that assess skill level and memory from previous chats."

**2) 범주 수 — 5개**

문서의 Key features 열거는 5개다. ① Interactive prompts ② Scaffolded responses ③ Personalized support ④ Knowledge checks ⑤ Flexibility.

- Interactive prompts: "Combines Socratic questioning, hints, and self-reflection prompts"
- Knowledge checks: "Quizzes and open-ended questions, along with personalized feedback"
- Flexibility: "Easily toggle study mode on and off during a conversation"

**3) 자료 유무 분기 — `미확인`**

이 문서에는 파일 첨부 여부에 따라 흐름이 갈린다는 진술이 없다. 첨부 지원 범위는 `미확인`.

**보조 관찰 `[1차·요약]`.** 같은 페이지에 실린 공식 데모 대화에서 시스템은 주제를 받은 뒤 "Here's how I suggest we tackle it" 으로 계획을 먼저 제시하고, 한 단원 안에서 ① Quick Preview ② key-term quiz ③ application activity ④ Summarize + check understanding 의 4박자로 진행한다. 이는 **데모 화면 기준**이며 공식 사양 문장이 아니므로 범주 수 5(공식 열거)와 별도로 적는다.

---

### A-02. Claude Learning mode (Anthropic)

- 문서: "Introducing Claude for Education", 게시 2025-04-02 — https://www.anthropic.com/news/introducing-claude-for-education `[1차]`
- 위치: "a feature that works within Projects (saved conversations where students can organize their work with Claude around specific assignments or topics)"

**1) 주제 한 줄을 넣으면 무엇을 되묻는가**

문서는 이 모드가 "guides students' reasoning process rather than providing answers" 라고 정의하고, 되묻는 문장의 예를 직접 제시한다.

- "Guiding rather than answering: Asking **'How would you approach this problem?'** instead of providing immediate solutions"
- "Using Socratic questioning: Prompting with **'What evidence supports your conclusion?'** to deepen understanding"

**2) 범주 수 — 4개**

문서가 열거한 행동은 4개다. ① Guiding rather than answering ② Using Socratic questioning ③ Emphasizing core concepts ④ Providing useful templates.

- "Providing useful templates: Offering structured formats for research papers, study guides, and outlines"

**3) 자료 유무 분기 — `미확인`**

학습 모드가 Projects 안에서 동작한다는 사실은 확인되지만, 프로젝트에 자료를 넣었는지 여부에 따라 흐름이 달라진다는 진술은 이 문서에 없다.

---

### A-03. Gemini Notebook (Google) — 자료 유무 분기가 명시된 사례

- 문서: "Frequently asked questions", Gemini Notebook Help — https://support.google.com/gemininotebook/answer/16269187
- 명칭 주의: 문서 제목은 "Frequently asked questions - Gemini Notebook Help" 다. 도움말 센터 경로가 `gemininotebook` 으로 되어 있고, NotebookLM 이라는 이전 명칭과 같은 제품인지는 `미확인`.
- 확인: `[1차]`

**1) 주제 한 줄을 넣으면 무엇을 되묻는가 — 역질문 목록 `미확인`**

이 FAQ 는 시스템이 역질문을 던진다는 절차를 설명하지 않는다. 대신 **사용자가 질문을 더 구체화해야 한다**고 안내한다.

인용: "When your notebook contains many sources, Gemini Notebook retrieves the most relevant information based on your question, then builds a response from it. A specific question helps Gemini Notebook locate the most relevant pieces of information." / "Tip: Make your question more precise and understandable."

**2) 범주 수 — 소스 선택 범위 2개**

문서는 프롬프트에 들어가는 자료 범위를 둘로 나눈다.

인용: "Sources: Always used in either the entire set or the subset you select."

**3) 자료 유무 분기 — 있음 (이 문서의 핵심)**

- 자료가 없거나 자료에 답이 없을 때: "Gemini Notebook answers questions based on the information provided in your uploaded sources. **If the answer isn't in the source material, it won't provide a response.**"
- 자료가 너무 짧을 때 인용 방식이 달라진다: "If your source content is too short, Gemini Notebook references the entire document without a cited individual text from your source."
- 소스 적재 한도가 명시되어 있다: "The current limit is 500,000 words per source or up to 200MB for local uploads. There's no page limit."
- 적재 실패 조건도 열거된다: 단어 한도 초과, 200MB 초과, 복사 방지된 PDF.

즉 이 제품은 **자료 유무를 흐름의 전제 조건**으로 둔다. 주제만으로 답을 만들지 않고, 자료 밖 내용에는 응답하지 않는 분기를 문서가 직접 진술한다.

---

### A-04. deep research (OpenAI) — 자료 첨부에 따라 갈리는 사례

- 문서: "Introducing deep research" — https://openai.com/index/introducing-deep-research/ `[1차]`
- 발행일: `미확인` (페이지 내 2025-02 이후 업데이트 문구만 확인)

**1) 주제 한 줄을 넣으면 무엇을 되묻는가 — `미확인`**

문서는 프롬프트를 주면 곧바로 조사를 시작하는 흐름을 설명한다: "you give it a prompt, and ChatGPT will find, analyze, and synthesize hundreds of online sources". **실행 전에 역질문으로 범위를 좁히는 절차는 이 문서에 적혀 있지 않다.**

대신 실행 중·후 개입 경로가 있다: "you can now track progress in real-time and interrupt to refine with follow-up prompts or new sources" (2026-02-10 업데이트 문구).

**2) 범주 수 — `미확인`**

모드 분류나 활동 범주를 개수로 열거한 부분이 없다.

**3) 자료 유무 분기 — 있음 (첨부 선택)**

- 첨부 없이: 웹만 대상으로 조사한다.
- 첨부 있이: "You can attach files or spreadsheets to add context to your question." 그리고 "Currently, deep research can access the open web and any uploaded files."

즉 자료 유무가 **조사 대상 집합을 바꾸는 분기**로 문서에 적혀 있다.

---

## 3. 교차 비교 — 세 축으로 본 차이

| 축 | A-01 study mode | A-02 Learning mode | A-03 Gemini Notebook | A-04 deep research |
|---|---|---|---|---|
| 역질문으로 범위 좁히기 | 있음 (목표·수준) | 있음 (접근·근거) | `미확인` (질문 정교화 요구) | `미확인` |
| 범주 열거 개수 | 5 | 4 | 2 (소스 범위) | `미확인` |
| 자료 없을 때 동작 | `미확인` | `미확인` | 응답하지 않음 (명시) | 웹만으로 진행 |
| 자료 있을 때 동작 | `미확인` | `미확인` | 선택한 소스 집합·부분집합만 사용 | 첨부 파일을 조사 대상에 추가 |

읽는 법: A-01·A-02 는 **대화 상대로서 되묻는** 쪽에, A-03·A-04 는 **자료 경계를 먼저 긋는** 쪽에 무게가 있다. 네 사례 모두 세 축을 다 채우지는 않으므로, 빈칸은 `미확인`으로 남겼다.

## 4. 이 문서의 한계

1. **Google Guided Learning 사례 누락.** 개별 게시물 URL 이 404 이고 진입점만 200 이어서 메커니즘을 본문으로 확인하지 못했다. 채우지 않고 제외했다.
2. **A-03 의 명칭 혼재.** 도움말 문서 제목이 "Gemini Notebook" 인데, 이전 명칭 NotebookLM 과 같은 제품인지 이번 세션에서 확정하지 못했다.
3. **A-01 의 4박자 루프는 공식 사양이 아니다.** 같은 페이지의 데모 대화를 읽은 관찰이며 `[1차·요약]` 으로만 표기했다.
4. **역질문의 구체 목록은 어느 문서에도 완전 열거가 없다.** A-01 은 "objective / skill level", A-02 는 예시 문장 2개까지가 확인된 전부다.
5. **비영어권 제품 사례 없음.** 중국어권·일본어권·한국어권 제품의 적응 메커니즘 1차 문서는 이번 세션에서 확보하지 못했다. Stream 5 후속 회차 대상으로 남긴다.
6. 효능·우열 서술은 넣지 않았다. 어떤 모드가 학습에 더 낫다는 판정은 이 조사의 범위가 아니다.
