# 17b — 권위 소스 1인칭 워크플로 (X · Substack · 개인 블로그)

수집 시작: 2026-11-22. 형식: `N-EN-101` ~. 각 항목은 원문 인용 + 절차 3단계 이상 + 태그.

상태: 수집 진행 중 (항목 추가 예정)

## 채널 상태 (실패 기록)

- **X (x.com) 공개 검색**: 실패. bsk로 `https://x.com/search?q="how I use" LLM study` 열람 시 `https://x.com/i/jf/onboarding/web?redirect_after_login=...&mode=login` 로 리다이렉트. 로그인 세션 없음 → 인용 불가. (bsk read 결과 page_url 이 onboarding URL, title "X - 모든 것이 가능한 하나의 앱")
- **DuckDuckGo html 엔드포인트**: 실패. "Unfortunately, bots use DuckDuckGo too." 캡차 페이지 반환.
- **Bing (curl)**: 검색어와 무관한 한국어 결과(게임 런처)만 반환. 검색 채널로 사용 불가.
- **채택한 경로**: 알려진 1인칭 원문 URL 직접 열람(curl.exe) + 원문 인용 검증.

---

---

### N-EN-101

- **출처**: Michael A. Nielsen, "Augmenting Long-term Memory", http://augmentingcognition.com/ltm.html, 2018 (개인 블로그/에세이)
- **채널**: 개인 블로그 (augmentingcognition.com)
- **1인칭 여부**: 예. "my project", "I get that code running" 등 저자 자기 수행 절차 서술
- **주제**: 새 API/기술을 Anki 간격반복과 묶어 익히는 절차
- **절차**:
  1. 배울 API를 하나 정한 뒤, 그 API의 핵심 기능과 관련된 **작게 돌아가는 기존 코드**를 먼저 찾는다. 원문: "A better approach is to find a small, functioning piece of code that does something related to the core functionality of my project."
  2. 그 코드를 실행시킨 뒤 **1~5줄 단위로** 고쳐가며 필요한 기능을 더하고 불필요한 것을 뺀다. 원문: "I get that code running, then start making small tweaks, adding bits of functionality I need, taking out bits that I don't, and trying to understand and improve the code." / "I need only change 1 to 5 lines of code at a time, and I see meaningful progress toward my goals."
  3. 작업 중 **중심 개념이거나 반복 재사용할 것만** 카드로 만든다. 원문: "when something is clearly a central concept, or I know I'll reuse it often, it's worth adding to Anki"
  4. 튜토리얼은 1차 통과에서 **보수적으로** 카드화하고, 2차 통과에서 나중에 필요할 것까지 확장한다. 원문: "On the first pass, I'm conservative, Ankifying less material. Then, once I've gone through a tutorial once, I go back over it, this time Ankifying everything I'm likely to need later."
  5. 카드는 1분 → 10분 → 1일 순으로 복습 간격이 늘어난다. 원문: "Anki requires reviews after just 1 minute and then 10 minutes. After those reviews the interval between reviews rises substantially, to 1 day."
  6. 프로젝트가 끝나 재사용 가능성이 없어진 카드는 삭제한다. 원문: "if it seems likely I'm not going to use the API again, I delete the cards when they come up."
- **금지(저자가 명시한 실패 모드)**: "don't jump into Ankifying tutorials and documentation straight away"; 쓰지 않을 API를 미리 카드화하는 것 — "if you're tempted to do speculative Ankification, please don't."
- **태그**: #spaced-repetition #anki #learning-by-doing #api-learning #personal-blog #first-person
- **LLM 관련성**: 직접적 LLM 워크플로는 아님(Anki 기반). 태그상 지식관리/간격반복 절차로 분류.

---

### N-EN-102

- **출처**: Ethan Mollick, "On-boarding your AI Intern", One Useful Thing (Substack), May 20, 2023. https://www.oneusefulthing.org/p/on-boarding-your-ai-intern
- **채널**: Substack (One Useful Thing)
- **열람 방법**: `bsk open --scope w2 --browser e3246437 <url>` → `bsk open` 출력의 accessibility tree 에 본문 전문 수록. 출력에서 직접 인용.
- **1인칭 여부**: 예. "My advice is", "I will throw paragraphs ... to the AI"
- **주제**: AI를 새 인턴처럼 "입사"시져 업무 전반에 붙여보는 절차
- **절차**:
  1. 자신의 업무를 4분면(Jost Me / Delegated / Centaur / Automated)으로 분류해 AI를 붙일 곳을 찾는다. 원문: "Your goal is to learn enough about your AI intern to fill out this chart:"
  2. 모델을 고르고(인터넷 연결 모델 1개 + 오프라인/빠른 모델 1개) "입사"시킨다. 원문: "you should probably plan on using one AI connected to the Internet and, likely, a second, fast AI."
  3. 대화 시작마다 역할을 직접 지정한다. 원문: "you are going to tell it, at the start of any conversation, who it is: You are an expert at generating quizzes for 8th graders..." / "Don’t worry about crafting the perfect prompt".
  4. 업무 전반에 실제로 투입해본다. 원문: "My advice is to include your AI intern in every aspect of your job to see what happens." / "Give it messages to respond to, emails to write, ask it to draft reports, have it write code to solve your problems, analyze and summarize data - just do everything."
  5. 오류는 사람에게 대하듯 지적하고 재시도하며, 프롬프트 보강 여부를 판단한다. 원문: "Treat errors from the AI like you would a person. When it makes a mistake, point that out and ask for it to do better."
  6. 정답 하나 대신 **대량 생성**으로 품질을 뽑는다. 원문: "you can ask for volume instead of aiming for a single perfect answer: give me fifty marketing slogans, rewrite this paragraph in ten distinct styles, solve this data analysis problem in as many ways as possible."
  7. 최소 5~10시간 실제 업무에 써보고 감을 잡는다. 원문: "I suspect 5-10 hours of actively using AI on work tasks is the minimum."

---

### N-EN-103

- **출처**: Ethan Mollick, "Using AI Right Now: A Quick Guide", One Useful Thing (Substack), Jun 24, 2025. https://www.oneusefulthing.org/p/using-ai-right-now-a-quick-guide
- **채널**: Substack (One Useful Thing)
- **열람 방법**: `bsk open --scope w3 --browser e3246437 <url>` 출력의 accessibility tree 에 본문 전문. 그 출력에서 직접 인용.
- **1인칭 여부**: 예. "I spend a lot of time with people trying to use AI", "I use o3, Claude 4 Opus, and Gemini 2.5 Pro for any serious work that I do", "I've used it to identify plants on hikes"
- **주제**: 모델 선택부터 실제 업무 테스트까지의 사용 절차
- **절차**:
  1. 세 주력 시스템(Claude/Gemini/ChatGPT) 중 하나를 유료로 고르고, 기본값인 빠른 모델에서 **고성능 모델로 수동 전환**한다. 원문: "Most systems default to the fast model to save computing power, so you need to manually switch using the model selector dropdown."
  2. 실제 업무로 바로 세 가지 테스트를 돌린다. 원문: "First, pick a system and resign yourself to paying the $20 (the free versions are demos, not tools). Then immediately test three things on real work"
  3. 테스트 1: 고성능 모델에 실제 업무 과제 + 맥락을 주고 **왕복 토론**하며 산출물을 반복 수정. 원문: "switch to the powerful model and give it a complex challenge from your actual job with full context and have an interactive back and forth discussion. Ask it for a specific output like a document or program or diagram and ask for changes until you get a result you are happy with."
  4. 테스트 2: Deep Research 로 광범위 정보가 필요한 질문을 맡긴다. 원문: "Second, try Deep Research on a question where you need comprehensive information, maybe competitive analysis, gift ideas for someone specific, or a technical deep dive."
  5. 테스트 3: 다른 일을 하면서 음성모드를 써본다. 원문: "Third, experiment with voice mode while doing something else — cooking, walking, commuting — and see how it changes your ability to think through problems."
  6. 프롬프트는 네 가지로 압축: 맥락 제공 / 요구 명확화 / 단계별 지시 / 대량 요청. 원문: "Give the AI context to work with", "Be really clear about what you want.", "Give it step-by-step directions.", "Ask for a lot of things. The AI doesn’t get tired or resentful. Ask for 50 ideas instead of 10"
  7. 분기(branching)로 대안을 탐색하고, 오류는 thinking trace 로 확인. 원문: "Use branching to explore alternatives." / "If you click “show thinking” you can find out what the model was doing before giving you an answer."
  8. 환각 위험 때문에 **이해하는 주제에만** AI를 먼저 쓴다. 원문: "The risk of hallucination is why I always recommend using AI for topics you understand until you have a sense for their capabilities and issues."
- **태그**: #llm-workflow #model-selection #deep-research #voice-mode #branching #substack #first-person
- **태그**: #llm-workflow #ai-intern #prompting #task-taxonomy #substack #first-person
