# 17b. 영어권 1인칭 워크플로 (Reddit · Hacker News · Substack · 개인 블로그)

- 프로젝트: <project> — LLM 활용 학습 기법의 다국어 목록화
- 문서 역할: 영어권 커뮤니티·블로그에서 **글쓴이가 자기 자신의 절차를 1인칭으로 서술한** 사례만 모아, 절차 3단계 이상과 원문 인용을 붙여 기록
- 담당: 워커 w2b (wave 1)
- 작성일: 2026-11-22
- 기록 양식 원본: `research/00-index.md` §5 (11필드). 이 문서는 그 11필드에 `태그` 줄을 더했다.
- 식별자: 이 문서는 1인칭(N) 계열이므로 `N-EN-101` 부터 매긴다.

## 0. 이 문서의 검증 규칙

- 링크 상태는 **이번 세션에서 `curl.exe` 로 실제 응답을 받은 것만** `확인`으로 적었다.
- 인용은 이번 세션의 도구 출력에 들어온 본문에서만 옮겼다. HN API 응답의 HTML 엔티티(`&#x27;`, `&quot;`, `&gt;`)는 각각 `'`, `"`, `>` 로 복원했고, 그 밖의 철자·문장부호는 고치지 않았다.
- 확인하지 못한 값은 추측하지 않고 `미확인`으로 적었다.
- 효능 판정·효능 수치는 쓰지 않는다. 사용자가 무엇을 어떤 순서로 했는지만 적는다.
- 조사자와 검증자 분리: 이 문서는 조사 산출물이며, 조건 판정은 검증자가 한다.

### 0.1 채널 접근 결과 (이번 세션)

| 채널·URL | 응답 | 처리 |
|---|---|---|
| `hn.algolia.com/api/v1/search` | 200 | 사용. HN 댓글·게시물 본문을 이 응답에서 읽었다. |
| `borretti.me/article/effective-spaced-repetition` | 200 | 사용. 개인 블로그 항목 N-EN-105. |
| `miguelconner.substack.com/api/v1/posts/anki-is-already-dead` | 200 | 사용. Substack 항목 N-EN-106. 본문 HTML이 응답에 포함되어 있었다. |
| `abouttolearn.substack.com/api/v1/posts/anki-fy-your-life` | 200 | 응답은 받았으나 1인칭 절차가 없어(제3자 요약) 항목에서 제외. §4 참조. |
| `www.masterhowtolearn.com/2020-10-31-why-i-no-longer-tell-my-friends-about-anki-supermemo/` | 200 | 응답은 받았으나 조언 회고문이라 개인 절차가 없어 제외. §4 참조. |
| `www.reddit.com/r/Anki/search.json?q=workflow` | 403 | `열람 불가(봇 차단)`. curl 1회. |
| `old.reddit.com/r/Anki/search.json?q=workflow` | 403 | `열람 불가(봇 차단)`. curl 1회. |
| `www.reddit.com/r/Anki/search.json?q=workflow` (UA `Mozilla/5.0` 추가) | 403 | `열람 불가(봇 차단)`. curl 1회. |
| `redlib.catsarch.com/r/Anki/search?q=workflow` (Reddit 미러) | 429 | `열람 불가(봇 차단)`. curl 1회. |
| `api.pullpush.io/reddit/search/submission/` (Reddit 아카이브 API) | 200 + `Rate limit exceeded` 문구 | 본문을 받지 못해 인용 불가. |
| `r.jina.ai` 경유 Reddit 읽기 | 200 | 본문을 파일로만 받았고 그 파일을 읽는 권한이 거부되어 인용에 쓰지 않았다. `미확인`으로 처리. |

### 0.2 bsk 사용 내역 (Reddit 재시도)

| URL | 차단 증상 | 시도 여부 | 결과 |
|---|---|---|---|
| `https://www.reddit.com/r/Anki/search?q=workflow` | 리다이렉트 후 "You've been blocked by network security." 페이지. 도구 출력에 `RootWebArea "You've been blocked by network security. …"` 로 표시됨 | 시도함 (`bsk open`, 브라우저 인스턴스 `f2ddbc0b` 지정) | 실패. 페이지가 차단 안내문만 반환 |
| `https://old.reddit.com/r/Anki/search?q=workflow` | 동일 차단 페이지 계열 | 시도함 (`bsk open`) 후 `bsk read` | 실패. `bsk read` 는 페이지 CSS·차단 문구만 반환 |
| `https://www.reddit.com/...` 1차 시도 | 다중 브라우저 감지 오류 (`multiple browsers are online`) | 시도함 | `--browser f2ddbc0b` 로 재시도, 위와 같은 차단 페이지 |

`bsk close` 는 실행하지 않았다(세션 정리 필요 여부 `미확인`).

## 1. 수록 항목 요약

| # | 식별자 | 서술자 | 채널 | 절차 단계 수 | 원문 인용 | 링크 |
|---|---|---|---|---|---|---|
| 1 | N-EN-101 | `metaleks` | Hacker News 댓글 | 5 | 있음 | 확인 |
| 2 | N-EN-102 | `jbstack` | Hacker News 댓글 | 3(번호 명시) | 있음 | 확인 |
| 3 | N-EN-103 | `Ey7NFZ3P0nzAe` (Voice2Anki 제작자) | Hacker News 댓글 | 3(번호 명시) | 있음 | 확인 |
| 4 | N-EN-104 | `alder` (Lingochunk 제작자) | Hacker News Show HN | 5 | 있음 | 확인 |
| 5 | N-EN-105 | Fernando Borretti | 개인 블로그 | 5 | 있음 | 확인 |
| 6 | N-EN-106 | Miguel Conner | Substack | 5 | 있음 | 확인 |
| 7 | N-EN-107 | `saladuh` | Hacker News 댓글 | 5 | 있음 | 확인 |
| 8 | N-EN-108 | `chrome563` | Hacker News Ask HN | 3 | 있음 | 확인 |

Reddit 출처 항목: **0건**. 사유는 §0.1 의 403·429·차단 페이지·rate limit 이다. Reddit 유래로 알려진 명칭은 이 문서에 넣지 않았다.

---

## 2. N-EN-101 · metaleks 의 "My workflow" (Anki 수집→정리→복습)

| 필드 | 값 |
|---|---|
| 1. 방법 이름 | 고유 명칭 없음. 서술자가 스스로 `My workflow` 라고 부른 개인 절차 |
| 2. 출처 유형 | 커뮤니티 원게시물 (Hacker News 댓글) |
| 3. 제안자·배포처 | HN 사용자 `metaleks` (실명·소속 `미확인`) |
| 4. 한 줄 정의(원문 인용+번역) | `My workflow:` — 댓글 본문, 절차 목록 바로 앞. 번역: "내 절차:" |
| 5. 사용자 절차(3단계 이상) | ① 현장에서 모르는 단어·잡학을 만나면 종이에 쓰거나 휴대폰 텍스트 편집기·Google Keep 에 적는다. ② 새로 배우는 주제면 공책에 노트를 쓴다(쓰는 행위가 습득을 돕는다고 서술). ③ 집에 오거나 노트북이 있으면 Anki 를 열고 그날 배운 것을 덱·하위덱·카드로 변환한다. ④ 보통 하루 끝에 하며, "작은" 지식(새 단어·잡학)부터 넣고 넣은 뒤 Google Keep 을 비운다. ⑤ 남는 시간에 데스크톱·휴대폰 Anki 로 그날 복습을 한다. |
| 6. LLM 역할 | `원형은 LLM 미사용`. 댓글에 LLM 언급 없음. |
| 7. 산출물 | Anki 덱·하위덱·카드, 공책 노트, (비운) Google Keep |
| 8. 필요 입력 | Anki 데스크톱·모바일, 텍스트 편집기 또는 Google Keep, 공책 |
| 9. 원문 링크 | `https://hn.algolia.com/api/v1/search` 응답에 포함된 댓글 `objectID 8272806` (확인) · `https://news.ycombinator.com/item?id=8272806` (개별 호출 안 함, `미확인`) |
| 10. 확산 근거 | 같은 댓글이 달린 스토리 `Designing a Personal Knowledgebase` (story 8270759). 그 밖의 재인용 건수 `미확인` |
| 11. 발행일 | 2014-09-05 (API `created_at`) |

원문 인용:

```
My workflow:
- Out in the wild, when I come across a word I don't know or trivia, I write it down or put it in my phone via a text editor, or note taking app like Google Keep.
- I'll write notes down in a notebook if I'm learning about something new, since writing helps facilitate the acquisition of knowledge.
- When I get home, or if I have time with my laptop around, I'll open up Anki, and convert everything I've learned into corresponding Decks, subdecks and cards.
- The studying phase. Every now and then, when you get a free moment, open up Anki on your Desktop or phone, and do your reviews for that day.
```

태그: `#Anki` `#수집-정리-복습` `#HackerNews` `#1인칭` `#LLM-미사용`

---

## 3. N-EN-102 · jbstack 의 3단계 카드 생성 (문장 채굴 + AwesomeTTS)

| 필드 | 값 |
|---|---|
| 1. 방법 이름 | 고유 명칭 없음. 서술자가 `My process is: (1)… (2)… (3)…` 로 번호를 붙인 개인 절차 |
| 2. 출처 유형 | 커뮤니티 원게시물 (Hacker News 댓글) |
| 3. 제안자·배포처 | HN 사용자 `jbstack` (실명·소속 `미확인`) |
| 4. 한 줄 정의(원문 인용+번역) | `My process is: (1) find a high quality sentence from a book / app / website / ChatGPT (with verification from a native speaker)` — 댓글 본문. 번역: "내 절차는 (1) 책·앱·웹사이트·ChatGPT 에서 질 좋은 문장을 찾는 것(원어민 검증 포함)이다." |
| 5. 사용자 절차(3단계 이상) | ① 책·앱·웹사이트·ChatGPT 에서 문장을 고른다. 되도록 배우지 않은 단어나 동사 활용 하나만 낯선 문장(i+1)을 고르고, 원어민 검증을 붙인다. ② 자기 커스텀 노트 템플릿으로 그 문장의 Anki 카드를 만든다. ③ AwesomeTTS 로 오디오를 붙인다. ④ 카드를 3방향(쓰기→영어, 오디오→영어, 영어→대상 언어)으로 만들어 복습한다. |
| 6. LLM 역할 | 문장 후보 생성. 원문: `find a high quality sentence from a book / app / website / ChatGPT (with verification from a native speaker)`. 즉 LLM 산출물을 원어민 검증에 통과시키는 단계가 절차에 들어 있다. |
| 7. 산출물 | Anki 카드(3방향), 카드에 붙은 TTS 오디오 |
| 8. 필요 입력 | 문장 출처(책·앱·웹사이트·ChatGPT), Anki 커스텀 노트 템플릿, AwesomeTTS 애드온, 원어민 검증 |
| 9. 원문 링크 | `https://hn.algolia.com/api/v1/search` 응답의 댓글 `objectID 44977157` (확인) · `https://news.ycombinator.com/item?id=44977157` (개별 호출 안 함, `미확인`) |
| 10. 확산 근거 | 댓글이 달린 스토리 `I did 98,000 Anki reviews. Anki is already dead` (story 44974565). 재인용 건수 `미확인` |
| 11. 발행일 | 2025-08-21 (API `created_at`) |

원문 인용:

```
My process is: (1) find a high quality sentence from a book / app  / website / ChatGPT
(with verification from a native speaker); preferably one that is fairly simple apart
from a single word or verb conjugation that I haven't learned yet, in keeping with the
i+1 rule, (2) create an Anki card for that sentence using my own custom note templates,
(3) add audio with AwesomeTTS.
```

```
I do 3-way cards (Writing only -> English, Audio only -> English, and English -> Other
language) so I'm actually getting a reasonable simulation of real life practice
```

태그: `#Anki` `#sentence-mining` `#i+1` `#AwesomeTTS` `#ChatGPT-문장생성` `#1인칭`

---

## 4. N-EN-103 · Voice2Anki 제작자의 3단계 (음성→LLM 교정→Anki 임포트)

| 필드 | 값 |
|---|---|
| 1. 방법 이름 | `Voice2Anki` — 제작자가 배포한 도구 이름이자 그 도구를 쓴 자기 절차 |
| 2. 출처 유형 | 커뮤니티 원게시물 (Hacker News 댓글, 제작자 본인 게시) |
| 3. 제안자·배포처 | HN 사용자 `Ey7NFZ3P0nzAe` (GitHub `thiswillbeyourgithub`, 실명 `미확인`) |
| 4. 한 줄 정의(원문 인용+번역) | `a tool I've been developing that combines the power of LLMs (like ChatGPT) and TTS models (like OpenAI's Whisper) to create high-quality Anki flashcards from voice recordings` — 댓글 본문. 번역: "LLM과 TTS 모델을 결합해 음성 녹음에서 Anki 플래시카드를 만드는, 내가 개발 중인 도구." |
| 5. 사용자 절차(3단계 이상) | ① 소리 내어 카드 내용을 녹음한다. ② Voice2Anki 가 LLM 으로 전사문을 교정한다. ③ 카드를 만들어 Anki 로 바로 임포트한다(태그·표시·덱 정리 포함). |
| 6. LLM 역할 | 전사문 교정 및 카드 생성. 원문의 `### How It Works` 2단계가 `Voice2Anki transcribes and corrects the text using LLMs` 이고, 기능 목록에 `Adaptive Learning (Few-Shot Learning): Learns from your corrections to improve future cards` 가 있다. |
| 7. 산출물 | Anki 카드(태그·표시·덱 정리 포함), 교정 이력 |
| 8. 필요 입력 | 음성 녹음, Voice2Anki, LLM·TTS 접근(ChatGPT·GPT-4·Replicate·OpenRouter 등), Anki |
| 9. 원문 링크 | `https://hn.algolia.com/api/v1/search` 응답의 댓글 `objectID 42535011` (확인) · `https://news.ycombinator.com/item?id=42535011` (개별 호출 안 함, `미확인`) · `https://github.com/thiswillbeyourgithub/Voice2Anki` (댓글 본문에 링크로 등장, 개별 호출 안 함 → `미확인`) |
| 10. 확산 근거 | 같은 제작자의 `AnkiAIUtils` 저장소를 댓글에서 함께 안내. 스토리 `Voice2Anki: FOSS tool to turn many audio into flashcards` (story 42535010). 재인용 건수 `미확인` |
| 11. 발행일 | 2024-12-28 (API `created_at`) |

원문 인용:

```
### How It Works
1. Record your voice (e.g., speaking out flashcards).
2. Voice2Anki transcribes and corrects the text using LLMs.
3. It creates and imports the flashcards directly into Anki.
```

태그: `#Anki` `#음성-카드생성` `#LLM-교정` `#TTS` `#제작자-1인칭` `#HackerNews`

---

## 5. N-EN-104 · alder 의 Lingochunk 워크플로 (원어 오디오→표제어 묶음→섀도잉)

| 필드 | 값 |
|---|---|
| 1. 방법 이름 | `Lingochunk` (제작자가 `lingochunk.com` 으로 배포) — 제작자 자신의 학습 절차 |
| 2. 출처 유형 | 커뮤니티 원게시물 (Hacker News Show HN 자기소개) |
| 3. 제안자·배포처 | HN 사용자 `alder` (실명·소속 `미확인`, 본인은 비원어민 영어 사용자라고 서술) |
| 4. 한 줄 정의(원문 인용+번역) | `It started as a hack for creating Anki cards from native language audio.` — 글 2문단. 번역: "원어 오디오에서 Anki 카드를 만드는 편법으로 시작했다." |
| 5. 사용자 절차(3단계 이상) | ① 원어 오디오를 넣고 단어 단위 타임스탬프가 있는 전사문을 얻는다. ② 앱이 단어를 추출하고 기본형(표제어)을 찾아 예문을 표제어별로 묶는다. ③ 그 묶음에서 Anki 카드를 만든다. ④ 전사문에서 첫 단어와 마지막 단어를 클릭하면 그 구간이 적절한 간격·반복 횟수로 반복 재생되어 섀도잉한다. ⑤ 오디오 구간을 골라 미리 정한 프롬프트를 AI 에 보내 문법·의미 뉘앙스 설명을 받는다. |
| 6. LLM 역할 | 선택한 오디오 구간에 대해 `explain grammar` / `explain nuances of meaning` 프롬프트를 실행. 원문: `sending a predefined prompt to an AI to "explain grammar" or "explain nuances of meaning"`. |
| 7. 산출물 | 표제어별 예문 묶음, Anki 카드, 반복 재생 구간, AI 문법·뉘앙스 설명 |
| 8. 필요 입력 | 원어 오디오, 단어 단위 타임스탬프 전사, AI 프롬프트, Anki |
| 9. 원문 링크 | `https://hn.algolia.com/api/v1/search` 응답의 스토리 `objectID 48671886` (확인) · `https://news.ycombinator.com/item?id=48671886` (개별 호출 안 함, `미확인`) · `https://lingochunk.com/try` (본문 링크, 개별 호출 안 함 → `미확인`) |
| 10. 확산 근거 | 같은 글에 댓글 37개(API `num_comments`). 재인용·번역 건수 `미확인` |
| 11. 발행일 | 2026-06-25 (API `created_at`) |

원문 인용:

```
It started as a hack for creating Anki cards from native language audio. It extracts the
words, finds their base forms (lemmas) and groups the examples by the lemma.
```

```
So I added a mode to click the first and last word in the transcript and it starts looping
with the right gap and repeat count.
```

```
Another feature I use a lot is selecting an audio fragment, sending a predefined prompt to
an AI to "explain grammar" or "explain nuances of meaning" and I still experimenting with prompts.
```

태그: `#Anki` `#섀도잉` `#표제어-묶음` `#AI-문법설명` `#ShowHN` `#제작자-1인칭`

---

## 6. N-EN-105 · Fernando Borretti 의 "Effective Spaced Repetition" 절차

| 필드 | 값 |
|---|---|
| 1. 방법 이름 | 문서 제목 `Effective Spaced Repetition`. 본문에서 규칙을 `Rule: Learning Sequences` 등으로 부르고, 저자가 쓰는 스크립트를 `sequence.py`, `poetry.py` 로 명명 |
| 2. 출처 유형 | 개인 블로그 (1차 저술) |
| 3. 제안자·배포처 | Fernando Borretti (개인 블로그 `borretti.me`) |
| 4. 한 줄 정의(원문 인용+번역) | `Understand before memorizing: the concepts have to be clear in your head before you try to commit them to memory.` — `Prior Art` 절, 20 규칙 재진술 1번. 번역: "외우기 전에 이해하라: 개념이 머릿속에서 분명해진 뒤에 기억에 넣어야 한다." |
| 5. 사용자 절차(3단계 이상) | ① 개념을 이해할 때까지 파고들어 명확히 한다. ② 지식을 가장 작은 개념 단위(atomic)로 쪼개 앞→뒤, 뒤→앞 질문 카드를 만든다. ③ 순서가 있는 목록은 텍스트 파일로 만들어 `sequence.py` 에 넣고 CSV 로 생성한다(`cat greek.txt \| ./sequence.py > cards.csv`). ④ 생성한 CSV 를 Mochi 로 임포트한다. ⑤ 시(詩)는 `poetry.py` 로 두 줄 문맥 + 다음 행 완성 카드를 만든다. ⑥ 전체 순서를 되묻는 테스트 카드를 따로 둔다. |
| 6. LLM 역할 | `원형은 LLM 미사용`. 본문에 LLM 언급 없음. 카드 생성은 로컬 스크립트가 담당. |
| 7. 산출물 | CSV 카드 파일, Mochi 덱, 스크립트 모음(`github.com/eudoxia0/spaced-repetition-tools`) |
| 8. 필요 입력 | 교재·노트 텍스트, Python 스크립트(`sequence.py`, `poetry.py`), Mochi 계정 |
| 9. 원문 링크 | `https://borretti.me/article/effective-spaced-repetition` (확인, 200) · `https://github.com/eudoxia0/spaced-repetition-tools` (본문 링크, 개별 호출 안 함 → `미확인`) |
| 10. 확산 근거 | 같은 블로그의 이전 글 `Spaced Repetition is Checkpointing for Learning` 링크가 페이지 하단에 있음(페이지 응답으로 확인). 외부 재인용 건수 `미확인` |
| 11. 발행일 | 2023-04-10 (페이지 하단 `Published 10 April, 2023`) |

원문 인용:

```
I use Mochi. It has a much nicer UI than Anki, which helps in maintaining the habit because
it's more pleasant to use.
```

```
We can run `cat greek.txt | ./sequence.py > cards.csv`, and this will generate the following:
```

```
Finally, I have a test card that asks me to recall the entire sequence in order.
```

태그: `#Anki` `#Mochi` `#카드-생성-스크립트` `#atomic-card` `#개인블로그` `#1인칭`

---

## 7. N-EN-106 · Miguel Conner 의 Anki 운용과 LLM 노트북 전환

| 필드 | 값 |
|---|---|
| 1. 방법 이름 | 글 제목 `Anki is already dead`. 저자가 만든 도구 이름 `inContext notebook` |
| 2. 출처 유형 | 개인 뉴스레터 (Substack) |
| 3. 제안자·배포처 | Miguel Conner (Substack `miguelconner.substack.com`, 자기소개 `I work on, build with, and write about LLMs.`) |
| 4. 한 줄 정의(원문 인용+번역) | `I went through a phase where I Anki'd every useful-seeming Japanese word I came across as well as all of the standard 2,136 kanji.` — 본문 1문단. 번역: "나는 만나는 대로 쓸모 있어 보이는 일본어 단어와 상용 한자 2,136자를 모두 Anki 에 넣는 시기를 보냈다." |
| 5. 사용자 절차(3단계 이상) | ① 읽다가 만난 단어 중 미지어가 정확히 하나인 문장을 고른다. ② 그 문장으로 카드를 만든다(앞면에 문맥 예문 3개, 뒷면에 뜻·발음 — 캡션 Fig. 2 서술). ③ 현실 경험이 떠오르는 카드를 쓴다. ④ 복습을 돌린다. ⑤ 이후에는 i+1 수준에 맞춘 짧은 글과 이해 질문, 동적 플래시카드를 생성하는 `inContext notebook` 으로 옮긴다. |
| 6. LLM 역할 | ① 카드 소재 문장 생성 보조(정적 카드의 한계 서술), ② `inContext notebook` 이 대상 언어 i+1 수준 글·이해 질문·동적 플래시카드를 생성. 원문: `generates a few paragraphs worth of content adjusted to your i+1 level in your target language, with some additional comprehension questions and dynamic flashcards generated from the content`. |
| 7. 산출물 | Anki 카드(정적), `inContext` 생성 글·이해 질문·동적 카드 |
| 8. 필요 입력 | 읽기 자료(일본어 위키백과 등), Anki, `inContext` 계정 |
| 9. 원문 링크 | `https://miguelconner.substack.com/api/v1/posts/anki-is-already-dead` (확인, 200) · `https://miguelconner.substack.com/p/anki-is-already-dead` (API 응답의 `canonical_url`, 개별 호출 안 함 → `미확인`) |
| 10. 확산 근거 | HN 스토리 `I did 98,000 Anki reviews. Anki is already dead` (story 44974565)가 이 글을 링크. API 응답 기준 reaction 390·comment 45. |
| 11. 발행일 | `미확인` (API 응답에서 발행일 필드를 읽지 못함. 확인된 가장 이른 댓글 2025-08-23, 본문 이미지 캡션 `Ibiza coast. August 2025.`) |

원문 인용:

```
With Anki, I could manually approximate this by finding sentences with exactly one unknown word.
```

```
Anki's fatal flaw is that you think you are learning content, but you're actually just
memorizing rectangles.
```

```
What does a post-Anki language learning app look like? I couldn't find one I liked, so I built one.
```

태그: `#Anki` `#i+1` `#동적-카드` `#LLM-노트북` `#Substack` `#1인칭`

---

## 8. N-EN-107 · saladuh 의 일본어 학습 순서 (가나→문법→한자 덱→몰입)

| 필드 | 값 |
|---|---|
| 1. 방법 이름 | 서술자가 `AJATT/MIA` 계열 방법과 `Refold JP1K` 덱을 이름으로 언급. 개인 절차 자체의 고유 명칭은 없음 |
| 2. 출처 유형 | 커뮤니티 원게시물 (Hacker News 댓글) |
| 3. 제안자·배포처 | HN 사용자 `saladuh` (실명·소속 `미확인`) |
| 4. 한 줄 정의(원문 인용+번역) | `I then discovered the AJATT/MIA methods of learning Japanese, which prioritize immersion/sentence mining of the target language and learning vocab/kanji and sentence structure through Anki decks` — 댓글 1문단. 번역: "그 뒤 대상 언어 몰입·문장 채굴과 Anki 덱을 통한 어휘·한자·문장 구조 학습을 앞세우는 AJATT/MIA 방식을 알게 됐다." |
| 5. 사용자 절차(3단계 이상) | ① Kakugo 앱으로 히라가나·가타카나를 익힌다(서술자 기준 3~4일). ② Tae Kim 문법 안내서로 문법을 읽는다. ③ Refold JP1K 형식 Anki 덱으로 첫 한자 1000자를 익힌다. ④ 하루 2시간 이상을 교재 읽기·새 어휘·Anki 복습에 배정한다. ⑤ 문법과 어휘가 어느 정도 쌓이면 애니·일드 등으로 몰입한다. |
| 6. LLM 역할 | `원형은 LLM 미사용`. 댓글에 LLM 언급 없음. |
| 7. 산출물 | Anki 덱 진행 상황, (앱) 가나 학습 결과 |
| 8. 필요 입력 | Kakugo 앱, Tae Kim Grammar Guide, Refold JP1K 형식 Anki 덱(AJATT-Tools 판), 몰입용 영상 자료 |
| 9. 원문 링크 | `https://hn.algolia.com/api/v1/search` 응답의 댓글 `objectID 27995841` (확인) · `https://news.ycombinator.com/item?id=27995841` (개별 호출 안 함, `미확인`) |
| 10. 확산 근거 | 댓글이 달린 스토리 `Duolingo reaches $6.5B valuation on day of IPO` (story 27992500). 댓글에서 `github.com/ajatt-tools`, `refold.la` 를 참조로 제시. |
| 11. 발행일 | 2021-07-29 (API `created_at`) |

원문 인용:

```
I used the foss app Kakugo (available on Fdroid, not sure about the play store) to learn the
hiragana and katakana writing scripts in 3 or 4 days, and have now moved on to reading
Tae Kim's Grammar Guide[2] for learning grammar and using Refold JP1K[3][4] style anki decks
to learn my first 1000 kanji.
```

```
However this method is more of a 'grind', you need to set aside at least 2 hours a day so
that you can read Tae's textbook, learn new vocab and do your reviews through Anki.
```

태그: `#Anki` `#AJATT` `#MIA` `#Refold-JP1K` `#몰입` `#1인칭`

---

## 9. N-EN-108 · chrome563 의 기사 cloze 반복 (Anki)

| 필드 | 값 |
|---|---|
| 1. 방법 이름 | 고유 명칭 없음. Ask HN 본문에서 자기 방식을 서술 |
| 2. 출처 유형 | 커뮤니티 원게시물 (Hacker News Ask HN 게시물 본문) |
| 3. 제안자·배포처 | HN 사용자 `chrome563` (실명·소속 `미확인`) |
| 4. 한 줄 정의(원문 인용+번역) | `I've been using Anki to copy articles and create cloze deletions (where parts of the text are hidden and reviewed with spaced repetition) to build long-term memory.` — 게시물 본문 1문단. 번역: "기사를 옮겨 cloze 삭제 카드를 만들어 장기기억을 쌓는 데 Anki 를 써 왔다." |
| 5. 사용자 절차(3단계 이상) | ① 기사 본문을 Anki 로 옮긴다. ② 본문 일부를 가리는 cloze 삭제 카드를 만든다. ③ 간격 반복으로 복습한다. |
| 6. LLM 역할 | `원형은 LLM 미사용`. 본문에 LLM 단계 없음(도구 결합을 모색하는 질문만 있음). |
| 7. 산출물 | 기사 원문 카드, cloze 삭제 카드 |
| 8. 필요 입력 | 기사 원문, Anki |
| 9. 원문 링크 | `https://hn.algolia.com/api/v1/search` 응답의 스토리 `objectID 41699245` (확인) · `https://news.ycombinator.com/item?id=41699245` (개별 호출 안 함, `미확인`) |
| 10. 확산 근거 | 댓글 0개(API `num_comments` 0). 재인용 `미확인` |
| 11. 발행일 | 2024-09-30 (API `created_at`) |

원문 인용:

```
I've been using Anki to copy articles and create cloze deletions (where parts of the text
are hidden and reviewed with spaced repetition) to build long-term memory. However, Anki
struggles with large articles and lacks organization tools like file browsers.
```

태그: `#Anki` `#cloze` `#기사-카드화` `#AskHN` `#1인칭`

---

## 10. 제외·미확인 후보

| 대상 | 응답 | 제외 사유 |
|---|---|---|
| `abouttolearn.substack.com/p/anki-fy-your-life` (`Anki-fy Your Life`, 2023-03-18) | 200 | 본문이 Michael Nielsen 의 글을 요약·인용하는 3인칭 구성. 저자 자신의 절차 서술이 `For now, I'll stick to committing important ideas into long-term memory` 한 줄뿐이라 3단계 절차를 원문에서 만들 수 없음. |
| `masterhowtolearn.com/2020-10-31-...-anki-supermemo/` | 200 | Anki 를 권하지 않게 된 경위를 되짚는 회고. 본문의 15분 설명 순서는 "남에게 설명하는 순서"이지 저자 자신의 학습 절차가 아님. |
| Reddit (r/Anki·r/languagelearning·r/GetStudying·r/ChatGPT) | 403 / 429 / 차단 페이지 | §0.1·§0.2 참조. 본문을 읽지 못해 인용 불가. |
| `r.jina.ai` 경유 Reddit | 200 | 본문 파일을 읽는 권한이 거부되어 인용하지 않음. `미확인`. |
| `api.pullpush.io` Reddit 아카이브 | 200 + rate limit 문구 | 본문 없음. 인용 불가. |
| HN 사용자 `esrh` 댓글(2022-05-07, objectID 31298567) | 200 | 원문이 `I take my notes in emacs org-mode, and I've built up a workflow around anki-editor[0], some snippets and elisp.` 한 문장이라, 내보내기 절차를 원문에서 3단계로 만들 수 없음. `미확인` 후보로만 남김. |
| HN 사용자 `zs234465234165` 댓글(2022-07-29, objectID 32272463) | 200 | `try going all in making my notes into anki format as i take them` 는 앞으로 해보겠다는 계획 서술이라 이미 수행한 절차가 아님. |
| HN 사용자 `brentjanderson` 댓글(2021-10-12, objectID 28840239) | 200 | 3단계 절차(Readwise 복습→스니펫 저장→Dendron 노트 연결)가 있으나 Anki·LLM 요소가 없어 이 문서의 주제(LLM 학습 기법) 범위 밖으로 판단. `미확인` 후보로만 남김. |

## 11. 집계

- 수록 항목: 8건 (N-EN-101 ~ N-EN-108)
- 채널별: Hacker News 6건, 개인 블로그 1건, Substack 1건, Reddit 0건
- 절차 단계 수: 3단계 3건(102·103·108), 5단계 5건(101·104·105·106·107)
- 원문 인용 포함: 8건 전부
- LLM 단계가 절차에 있는 항목: 3건(102 문장 후보 생성, 103 전사 교정·카드 생성, 104 문법·뉘앙스 설명, 106 동적 카드 생성) — 중복 계산 주의: 102·103·104·106 = 4건
- `원형은 LLM 미사용`: 4건(101·105·107·108)
