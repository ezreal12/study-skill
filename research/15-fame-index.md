# 15 · 항목별 지표 인덱스 (Fame Index)

- 역할: `10-catalog.md` 항목과 `05-practitioner-nonen.md` 전용 3건을 합쳐 **78건**을 1건 1행으로 측정한 표.
- 원칙: 숫자만 근거로 쓴다. 평판을 암시하는 형용사는 근거로 쓰지 않는다. 값을 못 얻으면 `미측정`과 사유를 적는다.
- 예외 1: `05` 전용 3건(T-DE-902, T-PT-901, T-ES-901)은 카탈로그에 없어 표 끝에 `(05 문서 전용)`으로 붙였다.
- 예외 2: T-EN-003은 T-EN-002 저장소 안의 파일이므로 같은 저장소의 별 수를 그대로 쓴다(중복 집계 아님, 저장소 지표 공유).
- 확인 시각은 2026-11-21 21:12(Asia/Seoul) 단일 스냅샷이다. 단, T-EN-307 행은 2026-11-22 05:52 에 추가 확인했다.

## 1. 측정 규칙

| 지표 종류 | 정의 | 읽는 법 |
|---|---|---|
| OpenAlex cited_by_count | OpenAlex가 집계한 논문 피인용 횟수 | 값이 클수록 인용이 많다. arXiv DOI 경로(`/works/https://doi.org/10.48550/arXiv.<id>`) 또는 DOI 경로(`/works/doi:<doi>`), 색인 실패 시 제목 검색(`filter=title.search:`/`search=`)으로 얻었다. 지표 칸 대괄호가 실제 경로다. |
| GitHub stargazers_count | 저장소 별표 수(`api.github.com/repos/<owner>/<repo>`) | 값이 클수록 별표가 많다. 별표는 저장(관심) 신호일 뿐 사용자 수가 아니다. |
| Hacker News points | HN 게시물 득표 수(`hn.algolia.com/api/v1/items/<id>`) | 값이 클수록 업보트가 많다. 댓글 수와 다르다. |
| Qiita likes_count | Qiita 글 좋아요 수(`qiita.com/api/v2/items/<id>`) | 값이 클수록 좋아요가 많다. `page_views_count`는 API에서 `null`이라 쓸 수 없었다. |
| 좋아요·조회수 (HTML) | 페이지 HTML·메타태그의 좋아요/조회수 | 값이 있으면 그 수를 쓴다. HTML에 카운터가 없으면 `미측정`. |
| 해당없음 (제품·기관 문서) | 제품 문서·교재·기관 가이드 | 지표 대상이 아니다. |

주의: 지표 종류가 다르면 값을 직접 비교할 수 없다. 인용 1회와 별표 1개는 같은 단위가 아니다. §3도 종류별로만 비교한다.

## 2. 전체 표

| ID | 항목명 | 지표 종류 | 값 | 출처 URL | 확인 시각 |
|---|---|---|---|---|---|
| T-EN-101 | Prompting Large Language Models With the Socratic Method | OpenAlex cited_by_count [OpenAlex DOI(arXiv)] | 144 | https://arxiv.org/abs/2303.08769 | 2026-11-21 21:12 |
| T-EN-102 | SPL (Socratic Playground for Learning) | OpenAlex cited_by_count [OpenAlex DOI(arXiv)] | 50 | https://arxiv.org/abs/2406.13919 | 2026-11-21 21:12 |
| T-EN-103 | SocraticLLM / SocraticMATH | OpenAlex cited_by_count [OpenAlex DOI(arXiv)] | 52 | https://arxiv.org/abs/2407.17349 | 2026-11-21 21:12 |
| T-EN-104 | Socratic Question Generation with DPO | OpenAlex cited_by_count [OpenAlex DOI(arXiv)] | 20 | https://arxiv.org/abs/2403.00199 | 2026-11-21 21:12 |
| T-EN-105 | SOCRATIC QUESTIONING (재귀적 하위 질문 분해) | OpenAlex cited_by_count [OpenAlex DOI(arXiv)] | 80 | https://arxiv.org/abs/2305.14999 | 2026-11-21 21:12 |
| T-EN-106 | MathDial (teacher move 택소노미) | OpenAlex cited_by_count [OpenAlex DOI(arXiv)] | 76 | https://arxiv.org/abs/2305.14536 | 2026-11-21 21:12 |
| T-EN-107 | TeachYou / AlgoBo (teachable agent) | OpenAlex cited_by_count [OpenAlex DOI(arXiv)] | 202 | https://arxiv.org/abs/2309.14534 | 2026-11-21 21:12 |
| T-EN-108 | Ruffle&Riley | OpenAlex cited_by_count [OpenAlex DOI(arXiv)] | 93 | https://arxiv.org/abs/2404.17460 | 2026-11-21 21:12 |
| T-EN-109 | Self-Explanation Prompting | OpenAlex cited_by_count [OpenAlex DOI(arXiv)] | 23 | https://arxiv.org/abs/2309.12940 | 2026-11-21 21:12 |
| T-EN-110 | Chain-of-Verification (CoVe) | OpenAlex cited_by_count [OpenAlex DOI(arXiv)] | 620 | https://arxiv.org/abs/2309.11495 | 2026-11-21 21:12 |
| T-EN-111 | Five Accountable Talk Moves | OpenAlex cited_by_count [OpenAlex DOI(arXiv)] | 17 | https://arxiv.org/abs/2311.10749 | 2026-11-21 21:12 |
| T-EN-112 | 계층적 개념 지도 기반 문항 생성 프레임워크 | OpenAlex cited_by_count [OpenAlex DOI(arXiv)] | 1 | https://arxiv.org/abs/2505.02850 | 2026-11-21 21:12 |
| T-EN-113 | MALPP | OpenAlex cited_by_count [OpenAlex DOI(arXiv)] | 4 | https://arxiv.org/abs/2601.17346 | 2026-11-21 21:12 |
| T-EN-114 | Pxplore | OpenAlex cited_by_count [OpenAlex DOI(arXiv)] | 9 | https://arxiv.org/abs/2510.13215 | 2026-11-21 21:12 |
| T-JA-101 | 自己調整学習モデル | OpenAlex cited_by_count [OpenAlex search (exact title)] | 0 | https://osaka-kyoiku.repo.nii.ac.jp/records/2093391 | 2026-11-21 21:12 |
| T-JA-102 | しろうと理論 | OpenAlex cited_by_count [OpenAlex search (exact title)] | 0 | https://toyama.repo.nii.ac.jp/records/2001953 | 2026-11-21 21:12 |
| T-KO-101 | 낭독극 워크숍 (생성형AI 기반 희곡쓰기 결합) | OpenAlex cited_by_count [OpenAlex DOI] | 0 | https://doi.org/10.46506/jica.2026.7.3.295 | 2026-11-21 21:12 |
| T-KO-102 | 결과물 중심 책임 프레임워크 / 교육활동 단계별 윤리 실행 모듈 | OpenAlex cited_by_count [OpenAlex DOI] | 0 | https://doi.org/10.29318/ker.32.1.1 | 2026-11-21 21:12 |
| T-EN-001 | Mr. Ranedeer (AI Tutor) | GitHub stargazers_count [GitHub API] | 29,529 | https://github.com/JushBJJ/Mr.-Ranedeer-AI-Tutor | 2026-11-21 21:12 |
| T-EN-002 | AI prompt to learn anything from first principle | GitHub stargazers_count [GitHub API] | 0 | https://github.com/r0hna/AI-prompts-to-learn-anything | 2026-11-21 21:12 |
| T-EN-003 | The 7 Prompts That Actually Work | GitHub stargazers_count [GitHub API] | 0 | https://github.com/r0hna/AI-prompts-to-learn-anything | 2026-11-21 21:12 |
| T-EN-004 | prompt-anki-cards | GitHub stargazers_count [GitHub API] | 0 | https://github.com/Timonin-IA/prompt-anki-cards | 2026-11-21 21:12 |
| T-EN-005 | understand-academic-paper (Feynman Technique) | GitHub stargazers_count [GitHub API] | 24 | https://github.com/aarora79/my-ai-assets | 2026-11-21 21:12 |
| T-EN-006 | Socratic Tutor | GitHub stargazers_count [GitHub API] | 0 | https://github.com/alittlebrighter/socratic-tutor | 2026-11-21 21:12 |
| T-EN-007 | NotebookLM | 해당없음 (제품·기관 문서) | 해당없음 | https://blog.google/technology/ai/notebooklm-google-ai/ | 2026-11-21 21:12 |
| T-EN-008 | Learning Persian with Anki, ChatGPT and YouTube | Hacker News points [HN Algolia API] | 265 | https://news.ycombinator.com/item?id=45359524 | 2026-11-21 21:12 |
| T-EN-009 | AnkiBrain (AnkiChatGPT) | GitHub stargazers_count [GitHub API] | 304 | https://github.com/RosettaTechnologies/AnkiBrain | 2026-11-21 21:12 |
| T-JA-201 | 忙しい社会人のための最強勉強法【ChatGPT × Obsidian × NotebookLM】 | Qiita likes_count [Qiita API v2] | 294 | https://qiita.com/Lambwool-711/items/f35a9aadc20a0200ff24 | 2026-11-21 21:12 |
| T-JA-202 | 勉強を「気合」ではなく「ログ」で管理する | Qiita likes_count [Qiita API v2] | 14 | https://qiita.com/SHIBATATA/items/c40eaabbe4a283f706e0 | 2026-11-21 21:12 |
| T-JA-203 | ChatGPTを使った、わたしの資格勉強法 | Qiita likes_count [Qiita API v2] | 41 | https://qiita.com/kobori_akira/items/1a648ba6665566012997 | 2026-11-21 21:12 |
| T-ZH-201 | 使用 ChatGPT 辅助学习——为自己找一个老师 | 좋아요·조회수 (HTML) — no-counter | 미측정 | https://sspai.com/post/78590 | 2026-11-21 21:12 |
| T-ZH-202 | 如何用乐高积木式操作让 ChatGPT 变得更强大？ | 좋아요·조회수 (HTML) — no-counter | 미측정 | https://sspai.com/post/77464 | 2026-11-21 21:12 |
| T-ZH-203 | 我做了一个「咒语库」 | 좋아요·조회수 (HTML) — no-counter | 미측정 | https://sspai.com/post/78581 | 2026-11-21 21:12 |
| T-EN-301 | Khanmigo | 해당없음 (제품·기관 문서) | 해당없음 | https://blog.khanacademy.org/khanmigos-first-chapter-changed-how-i-think-about-ai-a-note-from-sal-khan/ | 2026-11-21 21:12 |
| T-EN-302 | ChatGPT Study Mode | 해당없음 (제품·기관 문서) | 해당없음 | https://openai.com/index/chatgpt-study-mode/ | 2026-11-21 21:12 |
| T-EN-303 | Claude Learning mode | 해당없음 (제품·기관 문서) | 해당없음 | https://www.anthropic.com/news/introducing-claude-for-education | 2026-11-21 21:12 |
| T-EN-304 | The AI-Ready Canvas Course: Six Steps | 해당없음 (제품·기관 문서) | 해당없음 | https://mitsloanedtech.mit.edu/2025/05/14/the-ai-ready-canvas-course-six-steps-to-future-proof-your-teaching/ | 2026-11-21 21:12 |
| T-EN-305 | Duolingo Max | 해당없음 (제품·기관 문서) | 해당없음 | https://blog.duolingo.com/duolingo-max/ | 2026-11-21 21:12 |
| T-EN-306 | AI competency framework for students (UNESCO) | 해당없음 (제품·기관 문서) | 해당없음 | https://www.unesco.org/en/articles/ai-competency-framework-students | 2026-11-21 21:12 |
| T-EN-307 | Google Gemini (제품 개요 — "Gemini 작동 방식") | 해당없음 (제품·기관 문서) | 해당없음 | https://gemini.google/overview/ | 2026-11-22 05:52 |
| T-EN-401 | Audio Overview (Gemini Notebook) | 해당없음 (제품·기관 문서) | 해당없음 | https://support.google.com/notebooklm/answer/16212820 | 2026-11-21 21:12 |
| T-EN-402 | Math Academy | 해당없음 (제품·기관 문서) | 해당없음 | https://www.mathacademy.com/how-it-works | 2026-11-21 21:12 |
| T-EN-403 | RemNote | 해당없음 (제품·기관 문서) | 해당없음 | https://www.remnote.com/ | 2026-11-21 21:12 |
| T-EN-404 | Mochi (mochi.cards) | 해당없음 (제품·기관 문서) | 해당없음 | https://mochi.cards/ | 2026-11-21 21:12 |
| T-EN-405 | Traverse | 해당없음 (제품·기관 문서) | 해당없음 | https://traverse.link/ | 2026-11-21 21:12 |
| T-EN-406 | Speak | 해당없음 (제품·기관 문서) | 해당없음 | https://www.speak.com/ | 2026-11-21 21:12 |
| T-EN-407 | Praktika | 해당없음 (제품·기관 문서) | 해당없음 | https://praktika.ai/ | 2026-11-21 21:12 |
| T-KO-401 | 콴다 QANDA | 해당없음 (제품·기관 문서) | 해당없음 | https://qanda.ai/ko | 2026-11-21 21:12 |
| T-JA-401 | スタディサプリ (教えてAI) | 해당없음 (제품·기관 문서) | 해당없음 | https://studysapuri.jp/course/high/ | 2026-11-21 21:12 |
| T-DE-401 | simpleclub | 해당없음 (제품·기관 문서) | 해당없음 | https://simpleclub.com/ | 2026-11-21 21:12 |
| T-EN-501 | Chain-of-Thought (CoT) | OpenAlex cited_by_count [OpenAlex DOI(arXiv)] | 38,392 | https://arxiv.org/abs/2201.11903 | 2026-11-21 21:12 |
| T-EN-502 | Self-Consistency | OpenAlex cited_by_count [OpenAlex DOI(arXiv)] | 6,879 | https://arxiv.org/abs/2203.11171 | 2026-11-21 21:12 |
| T-EN-503 | ReAct | OpenAlex cited_by_count [OpenAlex DOI(arXiv)] | 9,705 | https://arxiv.org/abs/2210.03629 | 2026-11-21 21:12 |
| T-EN-504 | Tree of Thoughts (ToT) | OpenAlex cited_by_count [OpenAlex DOI(arXiv)] | 7,554 | https://arxiv.org/abs/2305.10601 | 2026-11-21 21:12 |
| T-EN-505 | Retrieval-Augmented Generation (RAG) | OpenAlex cited_by_count [OpenAlex DOI(arXiv)] | 10,346 | https://arxiv.org/abs/2005.11401 | 2026-11-21 21:12 |
| T-EN-506 | Reflexion | OpenAlex cited_by_count [OpenAlex DOI(arXiv)] | 9,287 | https://arxiv.org/abs/2303.11366 | 2026-11-21 21:12 |
| T-EN-507 | GraphRAG | OpenAlex cited_by_count [OpenAlex DOI(arXiv)] | 3,621 | https://arxiv.org/abs/2404.16130 | 2026-11-21 21:12 |
| T-EN-508 | Few-shot prompting / in-context learning | OpenAlex cited_by_count [OpenAlex DOI(arXiv)] | 62,262 | https://arxiv.org/abs/2005.14165 | 2026-11-21 21:12 |
| T-EN-509 | Least-to-Most Prompting | OpenAlex cited_by_count [OpenAlex DOI(arXiv)] | 2,143 | https://arxiv.org/abs/2205.10625 | 2026-11-21 21:12 |
| T-EN-510 | Step-Back Prompting | OpenAlex cited_by_count [OpenAlex DOI(arXiv)] | 288 | https://arxiv.org/abs/2310.06117 | 2026-11-21 21:12 |
| T-EN-511 | LLM-as-a-judge | OpenAlex cited_by_count [OpenAlex DOI(arXiv)] | 14,447 | https://arxiv.org/abs/2306.05685 | 2026-11-21 21:12 |
| T-EN-512 | Program of Thoughts (PoT) | OpenAlex cited_by_count [OpenAlex DOI(arXiv)] | 1,337 | https://arxiv.org/abs/2211.12588 | 2026-11-21 21:12 |
| T-EN-513 | Self-Refine | OpenAlex cited_by_count [OpenAlex DOI(arXiv)] | 6,267 | https://arxiv.org/abs/2303.17651 | 2026-11-21 21:12 |
| T-EN-514 | Self-RAG | OpenAlex cited_by_count [OpenAlex DOI(arXiv)] | 2,279 | https://arxiv.org/abs/2310.11511 | 2026-11-21 21:12 |
| T-EN-515 | Deep research | 해당없음 (제품·기관 문서) | 해당없음 | https://openai.com/index/introducing-deep-research/ | 2026-11-21 21:12 |
| T-EN-601 | Cornell Note-taking System | 해당없음 (제품·기관 문서) | 해당없음 | https://lsc.cornell.edu/how-to-study/taking-notes/cornell-note-taking-system/ | 2026-11-21 21:12 |
| T-EN-602 | Textbook Reading Systems (SQ3R 계열) | 해당없음 (제품·기관 문서) | 해당없음 | https://lsc.cornell.edu/wp-content/uploads/2015/10/Textbook-Reading-Systems.pdf | 2026-11-21 21:12 |
| T-JA-601 | 三色ボールペン情報活用術 | 해당없음 (제품·기관 문서) | 해당없음 | https://ci.nii.ac.jp/ncid/BA62492167 | 2026-11-21 21:12 |
| T-KO-901 | AI로 공부하기, 요약부터 퀴즈와 오답 정리까지 하루 20분 루프 | 조회수·좋아요 (HTML) — no-counter | 미측정 | https://blog.naver.com/aboutalren/224459688130 | 2026-11-21 21:12 |
| T-KO-902 | 이해부터 암기, 문제 풀이, 시험 직전 복습까지! ChatGPT 공부 프롬프트 55가지 | 조회수·좋아요 (HTML) — no-counter | 미측정 | https://blog.naver.com/aramaean/224461140142 | 2026-11-21 21:12 |
| T-EN-901 | Anki — Deck Options "Learning Steps" | 해당없음 (제품·기관 문서) | 해당없음 | https://docs.ankiweb.net/deck-options.html | 2026-11-21 21:12 |
| T-EN-902 | OATutor — Hint Pathway | GitHub stargazers_count [GitHub API] | 284 | https://github.com/CAHLR/OATutor | 2026-11-21 21:12 |
| T-JA-901 | JLPT N1~N5 (수준 요약) | 해당없음 (제품·기관 문서) | 해당없음 | https://www.jlpt.jp/e/about/levelsummary.html | 2026-11-21 21:12 |
| T-EN-903 | Pomodoro Technique | 해당없음 (제품·기관 문서) | 해당없음 | https://www.pomodorotechnique.com/ | 2026-11-21 21:12 |
| T-DE-901 | Zettelkasten | 좋아요·조회수 (HTML) — no-counter | 미측정 | https://zettelkasten.de/introduction/ | 2026-11-21 21:12 |
| T-DE-902 | Anki Karteikarten mit KI erstellen (05 문서 전용) | 좋아요·조회수 (HTML) — no-counter | 미측정 | https://lernenlernen.com/anki-karteikarten-mit-ki-erstellen/ | 2026-11-21 21:12 |
| T-PT-901 | 15 prompts prontos para estudar, resumir PDFs e organizar tarefas no ChatGPT (05 문서 전용) | 좋아요·조회수 (HTML) — no-counter | 미측정 | https://canaltech.com.br/apps/prompts-chatgpt-para-estudar-resumir-pdfs-organizar-tarefas/ | 2026-11-21 21:12 |
| T-ES-901 | ChatGPT es ya mi mejor aliada para estudiar (05 문서 전용) | 좋아요·조회수 (HTML) — no-counter | 미측정 | https://www.genbeta.com/inteligencia-artificial/chatgpt-mi-mejor-aliada-para-estudiar-este-prompt-hice-que-leyera-apuntes-creara-test-interactivo | 2026-11-21 21:12 |

## 3. 상위 10건

종류가 다른 값을 한 줄로 정렬하면 단위가 섞이므로, 아래 표는 **원값 그대로** 내림차순으로 늘어놓고 지표 종류를 옆에 적었다. 해석은 같은 종류끼리만 한다.

| 순위 | ID | 항목명 | 지표 종류 | 값 |
|---|---|---|---|---|
| 1 | T-EN-508 | Few-shot prompting / in-context learning | OpenAlex cited_by_count | 62,262 |
| 2 | T-EN-501 | Chain-of-Thought (CoT) | OpenAlex cited_by_count | 38,392 |
| 3 | T-EN-001 | Mr. Ranedeer (AI Tutor) | GitHub stargazers_count | 29,529 |
| 4 | T-EN-511 | LLM-as-a-judge | OpenAlex cited_by_count | 14,447 |
| 5 | T-EN-505 | Retrieval-Augmented Generation (RAG) | OpenAlex cited_by_count | 10,346 |
| 6 | T-EN-503 | ReAct | OpenAlex cited_by_count | 9,705 |
| 7 | T-EN-506 | Reflexion | OpenAlex cited_by_count | 9,287 |
| 8 | T-EN-504 | Tree of Thoughts (ToT) | OpenAlex cited_by_count | 7,554 |
| 9 | T-EN-502 | Self-Consistency | OpenAlex cited_by_count | 6,879 |
| 10 | T-EN-513 | Self-Refine | OpenAlex cited_by_count | 6,267 |

종류별 1위:

- OpenAlex cited_by_count: T-EN-508 `Language Models are Few-Shot Learners` — 62,262회
- GitHub stargazers_count: T-EN-001 `Mr. Ranedeer (AI Tutor)` — 29,529개
- Hacker News points: T-EN-008 `Learning Persian with Anki, ChatGPT and YouTube` — 265점
- Qiita likes_count: T-JA-201 `忙しい社会人のための最強勉強法…` — 294개

## 4. 미측정 목록

- 미측정 9건은 모두 §2의 지표 종류 칸에 `no-counter`로 사유를 적었다: 응답 HTML·메타태그에 좋아요/조회수 숫자가 없음(클라이언트 렌더링).
- 미측정 9건 ID: T-ZH-201, T-ZH-202, T-ZH-203, T-KO-901, T-KO-902, T-DE-901, T-DE-902, T-PT-901, T-ES-901.
- 나머지 행은 숫자 44건 또는 `해당없음` 25건이며, 값 칸이 비어 있는 행은 없다.

## 5. 집계

| 항목 | 값 |
|---|---|
| 총 항목 수 | 78 |
| 숫자 행 수 | 44 |
| 미측정 수 | 9 |
| 미측정 비율 | 11.5% |
| 해당없음 수 | 25 |

미측정 비율 11.5%는 상한 30% 이하이므로 대체 경로를 더 시도하지 않았다. 대체 경로는 arXiv DOI 실패 시 제목 검색, GitHub API 실패 시 HTML 순으로 각 1회씩만 열었다.
