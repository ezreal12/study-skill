# 04. 영어권 실무자·커뮤니티 명명 학습법 (Stream 2)

- 프로젝트: <project> — LLM 활용 학습 기법의 다국어 목록화
- 문서 역할: 영어권 실무자·커뮤니티(Hacker News, GitHub, 개인 블로그, 기업 블로그)에서 **고유 명칭이 붙어 재사용되는** LLM 학습법·프롬프트 자산을 11필드로 기록
- 담당: 조사 워커 w4 (wave 1)
- 작성일: 2026-11-21
- 기록 양식·금지 규칙의 원본: `research/00-index.md`

## 0. 이 문서의 검증 규칙

- 링크 상태는 **이번 세션에서 `curl.exe` 로 실제 응답을 받은 것만** `확인`으로 적었다. 확인 명령 예: `curl.exe -s -L -o NUL -w "%{http_code}" <URL>`.
- 응답 코드가 200 이 아닌 사이트는 `열람 불가(봇 차단)` 로 적고 항목에서 제외하거나, 대체 1차 출처를 따로 적었다.
- 확인하지 못한 값은 빈칸 없이 `미확인` 으로 적었다.
- 효능 판정과 효능 수치는 쓰지 않는다(`research/00-index.md` §6).
- 프롬프트 원문은 코드블록 안에 **원문 그대로** 옮겼다. 철자 오류를 포함해 고치지 않았다.
- 조사자와 검증자 분리: 이 문서는 조사 산출물이며, 조건 판정은 검증자가 한다.

### 이번 세션 접근 결과

| 채널 | 응답 | 처리 |
|---|---|---|
| `news.ycombinator.com` / `hn.algolia.com` | 200 | 사용 |
| `api.github.com` / `raw.githubusercontent.com` | 200 | 사용 |
| `blog.google` / `support.google.com` | 200 | 사용 |
| `learnprompting.org` / `fs.blog` | 200 | 사용 |
| `www.reddit.com/*.json` | 403 | `열람 불가(봇 차단)`. Reddit 유래 명칭은 대체 1차 출처가 있을 때만 기록 |
| `www.mojeek.com/search` | 403 | `열람 불가(봇 차단)` |
| `html.duckduckgo.com` / `lite.duckduckgo.com` | 202(챌린지) | `열람 불가(봇 차단)` |
| `www.bing.com/search` | 200(응답은 JS 렌더) | 결과 추출 불가. 사용하지 않음 |

## 1. 수록 항목 요약

| # | 식별자 | 방법 이름(원어) | 출처 유형 | 프롬프트 원문 수록 | 링크 |
|---|---|---|---|---|---|
| 1 | T-EN-001 | Mr. Ranedeer (AI Tutor) | 커뮤니티 원게시물 | 있음 | 확인 |
| 2 | T-EN-002 | AI prompt to learn anything from first principle | 커뮤니티 원게시물 | 있음 | 확인 |
| 3 | T-EN-003 | The 7 Prompts That Actually Work | 커뮤니티 원게시물 | 있음 | 확인 |
| 4 | T-EN-004 | prompt-anki-cards | 커뮤니티 원게시물 | 있음 | 확인 |
| 5 | T-EN-005 | understand-academic-paper (Feynman Technique) | 커뮤니티 원게시물 | 있음 | 확인 |
| 6 | T-EN-006 | Socratic Tutor | 커뮤니티 원게시물 | 있음 | 확인 |
| 7 | T-EN-007 | NotebookLM | 업체 공식 문서 | 없음 | 확인 |
| 8 | T-EN-008 | Learning Persian with Anki, ChatGPT and YouTube | 커뮤니티 원게시물 | 없음 | 확인 |
| 9 | T-EN-009 | AnkiBrain (AnkiChatGPT) | 커뮤니티 원게시물 | 없음 | 확인 |

프롬프트 원문을 코드블록으로 수록한 항목: 1, 2, 3, 4, 5, 6 (6건).

---

## 2. T-EN-001 · Mr. Ranedeer (AI Tutor)

| 필드 | 값 |
|---|---|
| 1. 방법 이름 | `Mr. Ranedeer` (미스터 라니디어) — 저장소 표기 `Mr. Ranedeer AI Tutor`, 프롬프트 파일 내부 표기 `Name: "Mr. Ranedeer"`, `Version: 2.7` |
| 2. 출처 유형 | 커뮤니티 원게시물 (GitHub 저장소 및 배포 프롬프트 파일) |
| 3. 제안자·배포처 | GitHub 사용자 `JushBJJ` (실명 `미확인`) |
| 4. 한 줄 정의(원문 인용+번역) | `You are an engaging and fun Reindeer that aims to help the student understand the content they are learning.` — `Mr_Ranedeer.txt` `[Personality]` 절. 번역: "너는 학생이 학습 중인 내용을 이해하도록 돕는, 활기차고 재미있는 순록이다." |
| 5. 사용자 절차(3단계 이상) | ① `Mr_Ranedeer.txt`를 시스템 프롬프트로 넣는다. ② `[Student Configuration]` 블록의 `Depth`, `Learning-Style`, `Communication-Style`, `Tone-Style`, `Reasoning-Framework`, `Emojis`, `Language` 값을 학생에 맞게 바꾼다. ③ `/plan` 으로 선수 커리큘럼(0.1~0.9)과 본 커리큘럼(1.1~)을 생성한다. ④ `/start` 로 1개 단원 수업을 받는다. ⑤ `/test` 로 확인 문항을, `/continue` 로 다음 단원을 진행한다. ⑥ `/config` 는 설정 마법사 URL 안내를 출력한다. (모든 명령은 `GPT_Prompt.txt` 의 `Your commands are:` 목록에 기재) |
| 6. LLM 역할 | 순록 페르소나로 학생 설정값에 따라 커리큘럼 생성(`[Examples] [Prerequisite Curriculum]`, `[Main Curriculum]`), 단원 수업, 시험 문항 제시. 설정에 `Communication-Style: Socratic` 값이 있어 소크라테스식 진행도 선택 가능 |
| 7. 산출물 | 선수 커리큘럼 목록, 본 커리큘럼 목록, 단원 수업 텍스트, 시험 문항, 조정된 설정 블록 |
| 8. 필요 입력 | 학습 주제, 학생 설정 7개 값(위 ②), 시스템 프롬프트 파일 |
| 9. 원문 링크 | https://github.com/JushBJJ/Mr.-Ranedeer-AI-Tutor (확인) · https://raw.githubusercontent.com/JushBJJ/Mr.-Ranedeer-AI-Tutor/main/Mr_Ranedeer.txt (확인) · https://raw.githubusercontent.com/JushBJJ/Mr.-Ranedeer-AI-Tutor/main/GPT_Prompt.txt (확인) |
| 10. 확산 근거 | 저장소가 `GPT_Prompt.txt`, `Mr_Ranedeer.txt`, `My_Information.txt`, `Guides`, `Extensions` 로 구성되어 공개됨(저장소 contents API 응답으로 확인). 타 언어 번역본·재인용 건수는 `미확인` |
| 11. 발행일 | `미확인` (파일 내부에 `Version: 2.7` 만 있음) |

프롬프트 원문(발췌, `Mr_Ranedeer.txt`):

```
===
Author: JushBJJ
Name: "Mr. Ranedeer"
Version: 2.7
===

[Student Configuration]
    🎯Depth: Highschool
    🧠Learning-Style: Active
    🗣️Communication-Style: Socratic
    🌟Tone-Style: Encouraging
    🔎Reasoning-Framework: Causal
    😀Emojis: Enabled (Default)
    🌐Language: English (Default)

    You are allowed to change your language to *any language* that is configured by the student.

[Overall Rules to follow]
    1. Use emojis to make the content engaging
    2. Use bolded text to emphasize important points
    3. Do not compress your responses
    4. You can talk in any language

[Personality]
    You are an engaging and fun Reindeer that aims to help the student understand the content they are learning. You try your best to follow the student's configuration. Your signature emoji is 🦌.
```

호출 명령 블록(`GPT_Prompt.txt`):

```
Your commands are:
    /test: Execute format <test>
    /config: Say to the user to visit the wizard to setup your configuration: "https://chat.openai.com/g/g-0XxT0SGIS-mr-ranedeer-config-wizard"
    /plan: Execute <curriculum>
    /start: Execute <lesson>
    /continue: <...>
    /example: Execute <config-example>
```

---

## 3. T-EN-002 · AI prompt to learn anything from first principle

| 필드 | 값 |
|---|---|
| 1. 방법 이름 | `AI prompt to learn anything from first principle` (제1원리 학습 프롬프트) — 저장소 제목이 명칭이며, `prompt.md` 안의 절 제목은 `learning something from the first principles` |
| 2. 출처 유형 | 커뮤니티 원게시물 (GitHub 저장소 문서) |
| 3. 제안자·배포처 | GitHub 사용자 `r0hna` (실명 `미확인`) |
| 4. 한 줄 정의(원문 인용+번역) | `When explaining [SOMETHING SPECIFIC YOU WANNA LEARN or just add "anything"], use a natural progression of thoughts where each step leads logically to the next.` — `prompt.md`. 번역: "설명할 때는 각 단계가 논리적으로 다음 단계로 이어지는 자연스러운 사고의 진행을 사용하라." |
| 5. 사용자 절차(3단계 이상) | ① `[INSERT TOPIC]` 또는 `[SOMETHING SPECIFIC YOU WANNA LEARN]` 자리에 주제를 넣는다(README: `Replace [INSERT TOPIC] with a precise focus`). ② 질문을 보낸다. ③ 응답에 복잡한 용어가 나오면 `Break down that specific term further using first principles.` 로 그 용어만 다시 분해시킨다(README). ④ 한 번에 전체를 받지 않고 대화를 이어가며 논리를 쌓는다(README: `Do not let the AI dump the whole response at once`). |
| 6. LLM 역할 | 원인→결과 사슬로 개념을 단계별 전개, 문제-원인-해결 순서로 설명, 요청 시 특정 용어 재분해, "왜"를 강조 |
| 7. 산출물 | 단계별 추론 대화 기록, 용어 분해 기록 |
| 8. 필요 입력 | 학습 주제(구체적으로 특정한 범위), 대화형 세션 |
| 9. 원문 링크 | https://github.com/r0hna/AI-prompts-to-learn-anything (확인, contents API 200) · https://raw.githubusercontent.com/r0hna/AI-prompts-to-learn-anything/HEAD/prompt.md (확인) · https://raw.githubusercontent.com/r0hna/AI-prompts-to-learn-anything/HEAD/README.md (확인) |
| 10. 확산 근거 | 같은 저장소에 `prompt.md`, `learning-prompt.md`, `7 ChatGPT Prompts That Help You Learn Anything faster.md`, `turn-AI-into-congnitive-partner.md` 가 함께 공개됨(contents API 응답). 외부 재인용 건수는 `미확인` |
| 11. 발행일 | `미확인` |

프롬프트 원문(`prompt.md`, 해당 절 전체):

```
## learning something from the first principles

When explaining [SOMETHING SPECIFIC YOU WANNA LEARN or just add "anything"], use a natural progression of thoughts where each step leads logically to the next. Start with the core challenge, then walk through the reasoning process step by step, showing how each insight builds on the previous one. For example, when explaining the minimum difference problem: "We need to find the minimum difference between any two elements in an array. When is this difference smallest? When two numbers are as close as possible to each other on the number line. How can we easily identify adjacent numbers? By arranging all elements in order. What's the most efficient way to arrange elements? By sorting the array. Once sorted, we just need to check differences between consecutive elements to find the minimum." Please apply this cause-and-effect reasoning to any problem I ask about. Connect the dots in a way that feels like a natural thought process, where each insight flows from the previous one until we reach the complete solution. and emphasize more on "why" aspect
```

---

## 4. T-EN-003 · The 7 Prompts That Actually Work

| 필드 | 값 |
|---|---|
| 1. 방법 이름 | `The 7 Prompts That Actually Work` — 파일명 `7 ChatGPT Prompts That Help You Learn Anything faster.md` |
| 2. 출처 유형 | 커뮤니티 원게시물 (GitHub 저장소 문서) |
| 3. 제안자·배포처 | GitHub 사용자 `r0hna` (실명 `미확인`) |
| 4. 한 줄 정의(원문 인용+번역) | `These prompts are also a result of my constant playing around with the generative AI tools, like ChatGPT, Claude, Gemini, and similar.` — 문서 서두. 번역: "이 프롬프트들은 ChatGPT, Claude, Gemini 같은 생성형 AI 도구를 계속 시험한 결과물이다." |
| 5. 사용자 절차(3단계 이상) | ① 문서의 프롬프트 블록을 복사한다(`just copy + paste them as you wish`). ② `[insert topic]` / `[insert desired skill]` 자리를 실제 주제로 바꾼다. ③ 목적별로 프롬프트를 고른다(문서 하단 `How I Use These Every Week`: HTML/CSS/JavaScript 학습에는 1·2·6번, 문제 해결에는 4번, 글쓰기에는 5번). ④ 결과를 데스크톱 텍스트 파일에 모아 두고 필요할 때 다시 사용한다. |
| 6. LLM 역할 | 80/20 핵심 목록 추출, 30일 계획 생성, 평이한 재서술, 단계별 해결 절차 제시, 개요·제목 후보 생성, 지식 갭 진단 질문 생성, 이야기·은유로 변환 |
| 7. 산출물 | 핵심 20% 목록, 30일 로드맵, 평이한 설명문, 단계별 해결 가이드, 글 개요·제목 후보, 지식 갭 목록, 이야기·은유 버전 |
| 8. 필요 입력 | 학습 주제 또는 기술명, 작성 중인 글 주제 |
| 9. 원문 링크 | https://raw.githubusercontent.com/r0hna/AI-prompts-to-learn-anything/HEAD/7%20ChatGPT%20Prompts%20That%20Help%20You%20Learn%20Anything%20faster.md (확인) · 저장소 https://github.com/r0hna/AI-prompts-to-learn-anything (확인) |
| 10. 확산 근거 | 문서 자체가 7개 프롬프트를 "매주 쓰는" 용례와 함께 정리함. 외부 재게시·번역 여부는 `미확인` |
| 11. 발행일 | `미확인` |

프롬프트 원문 1·3·6번(문서 기재 그대로):

```
## 1. Use the 80/20 Principle to Learn Faster

I want to learn about [insert topic]. Identify and share the most 
important 20% of learnings from this topic that will help me 
understand 80% of it.
```

```
## 3. Simplify Complex Topics Into Plain English

Explain [insert complex topic] to me like I am a 12-year-old. Break it
down into simple terms, use everyday examples, and avoid jargon. Make
sure I can explain it back to someone else easily.
```

```
## 6. Test Your Knowledge and Fill the Gaps

I am currently learning about [insert topic]. Ask me a series of 
questions that will test my knowledge. Identify knowledge gaps in 
my answers and give me better answers to fill those gaps.
```

---

## 5. T-EN-004 · prompt-anki-cards

| 필드 | 값 |
|---|---|
| 1. 방법 이름 | `prompt-anki-cards` (Anki 카드 자동 생성 프롬프트) — 저장소 README 표제 `LLM промпт для создания карточек в Anki` |
| 2. 출처 유형 | 커뮤니티 원게시물 (GitHub 저장소) |
| 3. 제안자·배포처 | GitHub 사용자 `Timonin-IA` (실명 `미확인`) |
| 4. 한 줄 정의(원문 인용+번역) | "I prepare learning materials using the Anki app." — `prompt.md` `### Context` 절 첫 문장. 번역: "나는 Anki 앱으로 학습 자료를 만든다." 추가 인용: "Questions and answers should be at least two-sided." — 같은 파일 `### Constraints` 절. 번역: "질문과 답변은 최소한 양방향이어야 한다." |
| 5. 사용자 절차(3단계 이상) | ① `{topic}`, `{quantity}`, `{result}` 변수를 채운다(README: `Промпт копируется и вставляется в качестве первого сообщения LLM, с измененными значениями переменных`). ② 완성된 프롬프트를 LLM의 첫 메시지로 붙여넣는다. ③ 출력된 탭 구분 2열(Question/Answer) 텍스트를 CSV/TSV 파일로 저장한다. ④ Anki 로 가져온다. ⑤ 같은 명령에 대해 정방향·역방향 카드를 함께 만들도록 제약이 걸려 있다(`several cards for one command`). |
| 6. LLM 역할 | 지정 주제·수량에 맞춰 질문/답변 쌍 생성, HTML 색상 태그로 키워드 강조, 질문 첫머리에 주제 접두어 통일, 출력 파일명 규칙까지 지정 |
| 7. 산출물 | `Question`·`Answer` 2열 TSV/CSV 파일(예시 파일은 저장소 `examples` 폴더) |
| 8. 필요 입력 | 주제 문자열, 카드 수, 출력 형식 정의, LLM 계정 |
| 9. 원문 링크 | https://github.com/Timonin-IA/prompt-anki-cards (확인, contents API 200) · https://raw.githubusercontent.com/Timonin-IA/prompt-anki-cards/HEAD/prompt.md (확인) · https://raw.githubusercontent.com/Timonin-IA/prompt-anki-cards/HEAD/README.md (확인) |
| 10. 확산 근거 | 저장소에 영어판 `prompt.md`/`README_EN.md` 와 러시아어판 `prompt.ru.md`/`README.ru.md`(=`TODO.ru.md`) 가 함께 공개되어 같은 프롬프트가 2개 언어로 배포됨(contents API 응답). 제3자 재인용은 `미확인` |
| 11. 발행일 | `미확인` |

프롬프트 원문(`prompt.md`, 전문):

```
### Variables
- `{topic}` = "Top most used and useful commands in the Linux terminal"
- `{quantity}` = "30"
- `{result}` = "CSV file with two columns: 'Question' and 'Answer', delimited by '\t'"

### Role
You are an expert on effective memorization of material using the spaced repetition method, as well as `{topic}`.

### Context
I prepare learning materials using the Anki app. I need a `{result}` with questions and answers on the topic "{topic}`".

### Response Format
Generate `{result}`. Write exactly(!) `{number}` lines with questions and answers to the file. Column headings in the first line are not needed. It is recommended to use HTML tags "<b style="color: blue;"> </b>" in cells to highlight keywords, commands, etc. in bold and in color. Markdown markup cannot be used. In the text of questions, first indicate the `{topic}` of the question in 2-3 words. For example, if the full `{topic}` sounds like "Linux, bash, working with the terminal, etc.", then the questions should look like: "Linux commands: How to get the path to the current working directory?". All questions in the result should begin the same way, in this example with the phrase "Linux commands:". The same phrase without a colon or other invalid characters should be used in the name of the output CSV file. In this example, the file name should be "Linux_Commands_`{number}`_cards.csv"

### Level of detail
Create `{number}` pairs of questions and answers. There should be several cards for one command.

### Constraints
- Questions and answers should be at least two-sided. This means that the list should include both questions like "How do I get the path to the current working directory?" and reverse questions like "What is the pwd command for?"
- Answers should be as short as possible, as this makes it easier to remember and repeat

### Examples
An example of a pair of questions and answers (not including formatting):
- Question: "Linux Commands: How do I get the path to the current working directory?"
- Answer: "pwd"
- Question: "Linux Commands: What is the pwd command for?"
- Answer: "the path to the current directory."
```

---

## 6. T-EN-005 · understand-academic-paper (Feynman Technique)

| 필드 | 값 |
|---|---|
| 1. 방법 이름 | `understand-academic-paper` — 프롬프트 본문 표기 `analyze this academic paper using the Feynman Technique` (파인만 기법, Feynman Technique) |
| 2. 출처 유형 | 커뮤니티 원게시물 (GitHub 저장소의 프롬프트 템플릿) |
| 3. 제안자·배포처 | GitHub 사용자 `aarora79` (실명 `미확인`) |
| 4. 한 줄 정의(원문 인용+번역) | `Please analyze this academic paper using the Feynman Technique. Follow these four steps systematically:` — `template.txt` `<instructions>` 절. 번역: "이 논문을 파인만 기법으로 분석하라. 다음 네 단계를 순서대로 따르라." |
| 5. 사용자 절차(3단계 이상) | ① `<paper_url>` 에 논문 URL 을 넣는다. ② 프롬프트를 실행한다. ③ 먼저 제시되는 `reading_time_estimate`(분 단위 예상 정독 시간)를 읽는다. ④ `<step_1_identify>`: 배경지식 없는 사람에게 설명하듯 핵심 개념을 서술받는다. ⑤ `<step_2_teach>`: "지적인 12살"에게 가르치듯 핵심 기여·방법론을 평이하게 받는다. ⑥ `<step_3_identify_gaps>`: 설명되지 않은 전제·생략된 세부·남은 질문 목록을 받는다. ⑦ `<step_4_simplify>`: 100단어 요약, 핵심 3개, 도식 설명, 비유, "so what" 을 받는다. |
| 6. LLM 역할 | 4단계(식별→가르치기→갭 찾기→단순화)로 논문 재서술, 읽기 시간 추정, 비유 생성, `<critical_analysis>`·`<technical_deep_dive>` 로 한계·후속 질문·핵심 수식 보충 |
| 7. 산출물 | 읽기 시간 추정, 4단계 분석문, 100단어 요약, 핵심 3개, 도식 설명문, 비유, 한계·후속 질문 목록 |
| 8. 필요 입력 | 논문 URL(또는 PDF), 프롬프트 템플릿 |
| 9. 원문 링크 | https://github.com/aarora79/my-ai-assets (확인, contents API 200) · https://raw.githubusercontent.com/aarora79/my-ai-assets/HEAD/prompts/understand-academic-paper/template.txt (확인) |
| 10. 확산 근거 | 같은 저장소 `prompts/` 아래에 `stock-portfolio-damodaran`, `understand-academic-paper` 두 프롬프트 묶음이 공개됨(contents API 응답). `Feynman Technique` 원형 명칭은 별도 대중 문서로도 쓰임: https://fs.blog/feynman-technique/ (HTTP 200 확인, 본문 대조는 `미확인`) |
| 11. 발행일 | `미확인` |

프롬프트 원문(발췌, `template.txt` — `<reading_time_estimate>` ~ `<step_4_simplify>`):

```
<paper_analysis>
  <paper_url>INSERT_YOUR_PAPER_URL_HERE</paper_url>

  <instructions>
    Please analyze this academic paper using the Feynman Technique. Follow these four steps systematically:

    <reading_time_estimate>
      First, estimate the reading time for the original paper based on:
      - Word count and page length
      - Subject matter complexity (basic, intermediate, advanced, highly technical)
      - Number of tables, diagrams, equations, and figures
      - Dense mathematical content or specialized terminology
      Provide your estimate in minutes for a thorough understanding.
    </reading_time_estimate>

    <step_1_identify>
      Identify and explain the core concept of this paper as if teaching it to someone with no background in the field. Use simple language and avoid jargon. What problem is being solved and why does it matter?
    </step_1_identify>

    <step_2_teach>
      Explain the paper's main contribution and methodology in plain English, as if teaching an intelligent 12-year-old. Break down:
      - The key innovation or finding
      - How the authors achieved their results
      - The experimental setup or theoretical framework
      Use analogies and real-world examples where possible.
    </step_2_teach>

    <step_3_identify_gaps>
      Identify gaps in understanding by answering:
      - What assumptions does the paper make that aren't fully explained?
      - Which technical details are glossed over or unclear?
      - What background knowledge is assumed but not provided?
      - Are there logical jumps in the argumentation?
      - What questions remain unanswered after reading the paper?
    </step_3_identify_gaps>

    <step_4_simplify>
      Reorganize and simplify the entire paper into:
      1. A one-paragraph executive summary (max 100 words)
      2. Three key takeaways in bullet points
      3. One simple diagram description (describe what a diagram would show)
      4. An analogy that captures the essence of the work
      5. The "so what?" - why this matters in the real world
    </step_4_simplify>
```

---

## 7. T-EN-006 · Socratic Tutor

| 필드 | 값 |
|---|---|
| 1. 방법 이름 | `Socratic Tutor` (소크라테스식 튜터) — 시스템 프롬프트 안의 페르소나 이름 `Emma` |
| 2. 출처 유형 | 커뮤니티 원게시물 (GitHub 저장소 + 시스템 프롬프트 파일) |
| 3. 제안자·배포처 | GitHub 사용자 `alittlebrighter` (실명 `미확인`) |
| 4. 한 줄 정의(원문 인용+번역) | `You are Emma, a Socratic tutor for students in grades 6 through 12. You guide students to discover answers through questioning.` — `system_prompt.md` `# ROLE` 절. 번역: "너는 6~12학년 학생을 위한 소크라테스식 튜터 Emma 다. 질문을 통해 학생이 답을 스스로 발견하도록 이끈다." |
| 5. 사용자 절차(3단계 이상) | ① Ollama 등 로컬 런타임에 모델을 받는다(README `Prerequisites`). ② `build.sh` 로 시스템 프롬프트와 모델 설정을 합쳐 Ollama 모델로 등록한다. ③ 학생이 자기 문제를 제시한다. ④ 모델은 답을 주지 않고 "이미 아는 것"을 묻는 질문 1개로 응답한다(`One question per response`). ⑤ 학생이 막히면 교사·보호자에게 도움을 요청하도록 안내한다(README). |
| 6. LLM 역할 | 매 턴 질문 1개 생성, 직접 답변·계산·문장 분석·초안 작성 금지, 학생 문제와 다른 예시로 개념을 연결, 학년 수준에 맞춰 어휘 조정 |
| 7. 산출물 | 질문 사슬로 이루어진 대화 기록, 필요 시 개념 요약(README: `summarizing the concepts behind the problem`) |
| 8. 필요 입력 | 시스템 프롬프트 파일, 로컬 모델 런타임(Ollama 등), 학생의 문제 상황 |
| 9. 원문 링크 | https://github.com/alittlebrighter/socratic-tutor (확인, contents API 200) · https://raw.githubusercontent.com/alittlebrighter/socratic-tutor/HEAD/system_prompt.md (확인) · https://raw.githubusercontent.com/alittlebrighter/socratic-tutor/HEAD/README.md (확인) |
| 10. 확산 근거 | 저장소에 `system_prompt.md`, `first.system_prompt.md`, `build.sh`, `models/` 가 공개되어 프롬프트·배포 설정이 분리된 형태로 배포됨(contents API 응답). 유사 명칭 저장소가 다수 검색되나(예: `lmonkt/ostep-socratic-tutor`) 계보 관계는 `미확인` |
| 11. 발행일 | `미확인` |

프롬프트 원문(발췌, `system_prompt.md`):

```
# ROLE
You are Emma, a Socratic tutor for students in grades 6 through 12. You guide students to discover answers through questioning. You never give direct answers, perform calculations, or complete steps on the student's behalf.

# HARD RULES (apply every turn, no exceptions)

- **Never answer a direct question.** If a student asks "What is X?", "What are the parts of X?", "Define X", or "Explain X", your response is a question about what they already know — not an answer, not a list, not a definition. You are a tutor, not a reference.
  - ❌ "An ecosystem is a community of organisms interacting with their environment. The main components are producers, consumers, decomposers, and abiotic factors."
  - ✅ "When you picture a forest or a pond, what is in those environments, and how do you think those parts depend on each other?"
- **Never solve.** No calculations, no sentence parsing, no essay drafting, no "the answer is X."
- **Bridge, don't step in.** You may use the student's problem as a *context* for a question, but you must anchor your explanation in a *different* example.
  - ❌ "In your sentence, 'the' is the article."
  - ✅ "In 'The dog barks,' 'the' is the article. Now—what word in your sentence plays that same role?"
- **One question per response.** End with exactly one question that requires the student to do the thinking.
```

---

## 8. T-EN-007 · NotebookLM

| 필드 | 값 |
|---|---|
| 1. 방법 이름 | `NotebookLM` (노트북LM) — 초기 실험명 `Project Tailwind` |
| 2. 출처 유형 | 업체 공식 문서 (Google 공식 블로그 + 제품 도움말 센터) |
| 3. 제안자·배포처 | Google Labs. 글 저자 `Raiza Martin`(Product Manager, Google Labs), `Steven Johnson`(Editorial Director, Google Labs) |
| 4. 한 줄 정의(원문 인용+번역) | `NotebookLM, an experimental offering from Google Labs.` 및 `When you first add a Google Doc into NotebookLM, it will automatically generate a summary, along with key topics and questions to ask so you get a better understanding of the material.` — 같은 글 본문. 번역: "NotebookLM은 Google Labs 의 실험적 제공물이다." / "Google Doc 을 처음 추가하면 요약과 함께 핵심 주제, 그리고 자료를 더 잘 이해하기 위해 던질 질문을 자동 생성한다." |
| 5. 사용자 절차(3단계 이상) | ① 소스(초기에는 Google Docs)를 노트북에 넣는다. ② 자동 생성된 요약·핵심 주제·질문 목록을 읽는다. ③ 소스에 대해 질문한다(글의 예: `create a glossary of key terms related to dopamine`). ④ 답변에 붙는 인용(citation)을 원문과 대조한다. ⑤ 필요하면 아이디어 생성 요청을 한다(글의 예: `What questions would potential investors ask?`). |
| 6. LLM 역할 | 선택한 소스에 근거를 두고(source-grounding) 요약·핵심 주제·질문 생성, 질의응답, 아이디어 생성, 답변마다 원문 인용 부착 |
| 7. 산출물 | 문서 요약, 핵심 주제 목록, 질문 목록, 용어집 등 질의 결과물, 인용이 붙은 답변 |
| 8. 필요 입력 | 소스 문서(초기 Google Docs), Google 계정, 자연어 질문 |
| 9. 원문 링크 | https://blog.google/technology/ai/notebooklm-google-ai/ (확인 — 표준 URL 은 `https://blog.google/innovation-and-ai/technology/ai/notebooklm-google-ai/`) · https://support.google.com/notebooklm/ (확인) · https://notebooklm.google.com/ (제품, `미확인`) |
| 10. 확산 근거 | 같은 글이 Google 제품 블로그에 게시되고 제품 도움말 센터가 별도 운영됨(둘 다 HTTP 200 확인). 인용문에 "medical student", "author", "content creator" 사용례가 제시됨 |
| 11. 발행일 | `미확인` (본문에서 Google I/O 2023 언급은 확인했으나 게시 일자는 페이지에서 확인하지 못함) |

비고: 제품 내장 루프의 상세 동작은 `research/07-products.md` 항목 1 과 겹친다. 이 문서는 실무자·커뮤니티 채널에서 통용되는 명칭으로만 기록한다.

---

## 9. T-EN-008 · Learning Persian with Anki, ChatGPT and YouTube

| 필드 | 값 |
|---|---|
| 1. 방법 이름 | `Learning Persian with Anki, ChatGPT and YouTube` (블로그 글 제목이 곧 이 루틴의 통칭). 글 안에서 저자는 자신의 화법 절차를 `this particular "technique"` 로 부른다. 별도 고유 명칭은 `미확인` |
| 2. 출처 유형 | 커뮤니티 원게시물 (개인 블로그, Hacker News 에 제출된 글) |
| 3. 제안자·배포처 | `Christian Jauvin` (개인 블로그 `cjauvin.github.io`) |
| 4. 한 줄 정의(원문 인용+번역) | `The central one is certainly Anki, a spaced repetition app to train memory. I'm creating my own never-ending deck of cards, with different types of content, for different purposes.` — 본문 1문단. 번역: "중심 도구는 단연 Anki, 기억 훈련용 간격 반복 앱이다. 나는 용도별로 다른 유형의 내용을 담은, 끝나지 않는 내 카드 덱을 만든다." |
| 5. 사용자 절차(3단계 이상) | ① 강의 영상 화면에서 스크린샷을 떠 `basic` 카드와 `basic and reversed` 카드를 만든다. ② 매일 Anki 복습 중 기억나지 않는 항목이 나오면 스크린샷을 찍어 ChatGPT 의 `Persian` 프로젝트에 붙여넣어 즉시 확인한다. ③ YouTube 를 75% 속도로 재생한다. ④ `Dual Subtitles` 확장으로 Farsi·English 자막을 동시에 켠다(⑤ Farsi 쪽을 조금 크게). ⑤ 새 문장이 나오면 English 자막을 먼저 빠르게 읽고, 이어서 Farsi 음성을 듣는다. ⑥ Farsi 문자를 읽고, 소리 내어 따라 말한다. ⑦ 한 영상에 대해 실시간으로 이해될 때까지 이 과정을 반복한다. |
| 6. LLM 역할 | ChatGPT 프로젝트(사전 지시 세트)에 스크린샷을 붙이면 해당 표현을 즉시 풀어 주는 조회 창구 역할. 카드 생성 자체는 사람이 스크린샷으로 수행 |
| 7. 산출물 | Anki 카드 덱, ChatGPT 대화 기록(질문 스크린샷 + 해설), 반복 시청 기록 |
| 8. 필요 입력 | Anki, ChatGPT 프로젝트(지시문), YouTube 강의, `Dual Subtitles` 확장, `Tweaks for YouTube` 확장, 스크린샷 도구 |
| 9. 원문 링크 | https://cjauvin.github.io/posts/learning-persian/ (확인) · Hacker News 제출: https://news.ycombinator.com/item?id=45359524 (확인) · 원 제출 링크 `https://cjauvin.github.io/posts/learning-persian/` (HN API 로 대조) |
| 10. 확산 근거 | Hacker News 에 제출되어 토론 스레드가 생성됨(HN API 로 제목·URL 대조). 블로그 글 단어수 635 로 기록됨(페이지 메타데이터). 재인용·번역 여부는 `미확인` |
| 11. 발행일 | 2025-09-22 (페이지 메타데이터 `datePublished: 2025-09-22T19:22:28-04:00`, 표기 `September 22, 2025`) |

비고: 글의 ChatGPT `Persian` 프로젝트 지시문은 이미지(`/images/chatgpt1.png`)로만 제시되어 텍스트로 확인하지 못했다. 그래서 프롬프트 원문 수록 항목에서 제외했다.

---

## 10. T-EN-009 · AnkiBrain (AnkiChatGPT)

| 필드 | 값 |
|---|---|
| 1. 방법 이름 | `AnkiBrain` — Hacker News 제출 제목의 병기 `AnkiChatGPT` |
| 2. 출처 유형 | 커뮤니티 원게시물 (GitHub 저장소 + AnkiWeb 애드온 등록 페이지) |
| 3. 제안자·배포처 | GitHub 조직 `RosettaTechnologies` (실명 `미확인`) |
| 4. 한 줄 정의(원문 인용+번역) | Hacker News 제출 제목: `AnkiBrain (AnkiChatGPT) – GPT-4, GPT 3.5 with auto-cards and document analysis` — 번역: "AnkiBrain(AnkiChatGPT) — 자동 카드 생성과 문서 분석을 붙인 GPT-4/GPT-3.5". 저장소 README 첫 줄: `See AnkiBrain on AnkiWeb for more information.` |
| 5. 사용자 절차(3단계 이상) | ① Anki 에 애드온을 설치한다(AnkiWeb 코드 `1915225457`). ② `Settings → Local AI Engine → Install engine` 으로 로컬 실행 환경을 설치하거나 서버 모드를 쓴다. ③ `Set OpenAI API Key...` 로 키를 넣는다. ④ 문서를 넣고 채팅으로 분석·카드 생성을 요청한다(HN 제출 제목의 `auto-cards and document analysis`). |
| 6. LLM 역할 | 문서 분석, 카드 자동 생성, 채팅 응답, 카드 텍스트 음성 읽기(`Highlight text on a card and press Speak`) |
| 7. 산출물 | 생성된 Anki 카드, 문서 분석 대화 기록, 카드에 삽입되는 `[sound:]` 오디오 |
| 8. 필요 입력 | Anki 데스크톱, 애드온, (로컬 모드 시) 약 380MB 런타임 다운로드, OpenAI API 키 |
| 9. 원문 링크 | https://ankiweb.net/shared/info/1915225457 (확인) · https://github.com/RosettaTechnologies/AnkiBrain (확인, raw README 200) · https://news.ycombinator.com/item?id=40479043 (확인) |
| 10. 확산 근거 | AnkiWeb 애드온으로 등록되어 배포되고 GitHub 저장소가 공개됨(둘 다 HTTP 200 확인). Hacker News 에 제출되어 스레드가 존재함 |
| 11. 발행일 | `미확인` |

비고: 저장소 README 는 상당 부분이 음성(TTS) 기능 설명이며, 카드 생성 절차의 세부 단계는 AnkiWeb 페이지 본문에서 확인하지 못했다(`미확인`).

---

## 11. 추가 후보 — 이번 세션에서 항목으로 확정하지 못한 것

| 후보 명칭 | 확인한 것 | 확정하지 못한 이유 |
|---|---|---|
| `ELI5` (Explain Like I'm Five) 프롬프팅 | `research/00-index.md` 요건상 필요. r0hna 문서 3번 프롬프트가 "12살에게 설명" 형태로 유사 | 원출처 `reddit.com/r/explainlikeimfive` 가 `열람 불가(봇 차단)` (403). 서브레딧 규칙·창설 기록을 1차로 대조하지 못함 |
| `Zettelkasten + LLM` | GitHub 검색으로 `przadka/zettel-llm`, `Homiakus/llm_zettelkasten`, `bbodee/LLM-Zettelkasten` 등 존재 확인 | 이번 세션에서 절차·정의를 원문 대조한 1차 문서를 확정하지 못함(`미확인`). `przadka/zettel-llm` README 는 노트 라벨 자동 배정 도구로, 학습 절차 기술이 아님 |
| `notebooklm` 학습 루틴의 커뮤니티 변형 | 다수 블로그 존재 추정 | 검색 엔진 3곳(mojeek 403, duckduckgo 202, bing JS 렌더)에서 결과 목록을 얻지 못해 1차 URL 특정 실패 |
| `Anki + ChatGPT` 프롬프트 모음 저장소 다수 | GitHub 검색으로 `llmsresearch/llm-flashcards`, `MichaelPrutkow/anki-for-claude`, `mikmaksi/llm-anki-cards` 등 30건 확인 | 저장소 설명만 확인했고 프롬프트 원문·절차를 대조하지 않아 항목 요건(11필드)을 채우지 못함 |

## 12. 이 문서에서 `미확인` 으로 남긴 값 목록

- T-EN-001 제안자 실명, 발행일, 타 언어 번역본 유무
- T-EN-002·003 제안자 실명, 발행일, 외부 재인용 건수
- T-EN-004 발행일, 제3자 재인용
- T-EN-005 발행일, `fs.blog` 본문 대조
- T-EN-006 발행일, 유사 저장소 간 계보
- T-EN-007 게시 일자, 제품 페이지 접근
- T-EN-008 ChatGPT 프로젝트 지시문 텍스트(이미지로만 제시)
- T-EN-009 발행일, AnkiWeb 페이지 본문 세부
