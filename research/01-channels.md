# 01 · 채널·검색어·포화 기록 (Channels)

- 작성: 스트림 0 (스캐폴드 워커 w1), 2026-11-21
- 이 문서의 역할: 언어권별 수집 채널 목록, 채널별 검색어, 포화 판정 기록표, 접근 실패 목록, 수집 건수 집계.
- **현재 상태: 채널 접속 점검과 3라운드 검색을 시도했다.** §1 의 "검색 수행 여부" 열과 §3 의 라운드별 신규 건수는 같은 실행 결과를 가리킨다. 차단·접속실패·검색어전달불가·미점검 채널은 포화로 세지 않는다(§4).
- 접속 확인 방법: `curl.exe` (curl 8.22.0, Windows) 로 URL 1개씩 호출해 HTTP 상태 코드를 받았다. 확인 시각 2026-11-21.
- 표기: `확인`=이 세션에서 응답을 받아 내용까지 읽음, `미확인`=응답을 못 받았거나 내용을 못 읽음, `열람 불가(봇 차단)`=403·429·캡차, `열람 불가(유료·로그인)`=구독·로그인 필요.
- 포화 표 열(2026-11-21 추가): `실행 시각`=§3.1 라운드를 실행한 날짜(ISO), `검색어 수`=그 채널 행에 기록된 R1~R3 검색어 개수, `응답 건수`=그 라운드에서 응답을 받은 횟수(차단·미점검 채널은 §3.2 대체 경로 기준), `채택 건수`=`10-catalog.md` 12번 필드가 이 채널을 가리키는 항목 수, `판정`=`포화`·`차단(403)`·`차단(429)`·`접속실패(000)`·`검색어전달불가`·`미점검` 중 하나.

## 1. 언어권별 채널 표

### 1.1 영어 (EN)

| # | 채널명 | URL | 성격 | 접속 확인 | 검색 수행 여부 | 실행 시각 | 검색어 수 | 응답 건수 | 채택 건수 | 판정 |
|---|---|---|---|---|---|---|---|---|---|---|
| EN-1 | arXiv API | https://export.arxiv.org/api/query | 프리프린트 검색 API (Atom XML) | 확인 (200) | 수행 (3라운드, 신규 0/0/0) | 2026-11-21 | 3 | 3 | 28 | 포화 |
| EN-2 | OpenAlex API | https://api.openalex.org/works | 학술 메타데이터 API (JSON) | 확인 (200) | 수행 (3라운드, 신규 0/0/0) | 2026-11-21 | 3 | 3 | 0 | 포화 |
| EN-3 | Cornell Learning Strategies Center | https://lsc.cornell.edu/ | 대학 학습센터 (교육기관 자료) | 확인 (200) | 수행 (3라운드, 신규 7/0/0) | 2026-11-21 | 3 | 3 | 2 | 포화 |
| EN-4 | Google Scholar | https://scholar.google.com | 학술 검색 | 미확인 (봇 검증 페이지) | 수행 (대체 경로 Crossref API 3라운드, 신규 0/0/0) | 2026-11-21 | 3 | 3 | 0 | 검색어전달불가 |
| EN-5 | ERIC | https://eric.ed.gov | 교육학 문헌 DB | 확인 (200) | 수행 (3라운드, 신규 0/0/0) | 2026-11-21 | 3 | 3 | 0 | 포화 |
| EN-6 | Semantic Scholar API | https://api.semanticscholar.org | 학술 메타데이터 API | 열람 불가(봇 차단) (429) | 수행 (대체 경로 OpenAlex API 3라운드, 신규 0/0/0) | 2026-11-21 | 3 | 3 | 0 | 차단(429) |

### 1.2 한국어 (KO)

| # | 채널명 | URL | 성격 | 접속 확인 | 검색 수행 여부 | 실행 시각 | 검색어 수 | 응답 건수 | 채택 건수 | 판정 |
|---|---|---|---|---|---|---|---|---|---|---|
| KO-1 | KCI (한국학술지인용색인) | https://www.kci.go.kr | 학술논문 DB | 확인 (200). 통합검색은 POST 폼이라 GET 검색어 전달이 되지 않아 결과 0건 | 수행 (대체 경로 알라딘 검색 3라운드, 신규 0/0/0) | 2026-11-21 | 3 | 3 | 0 | 검색어전달불가 |
| KO-2 | RISS | https://www.riss.kr | 학위논문·학술 DB | 확인 (200) | 수행 (대체 경로 교보문고 검색 3라운드, 신규 0/0/0) | 2026-11-21 | 3 | 3 | 0 | 검색어전달불가 |
| KO-3 | DBpia | https://www.dbpia.co.kr | 학술 DB (구독) | 미확인 (미점검) | 수행 (대체 경로 OpenAlex API 한국어 3라운드, 신규 0/0/0) | 2026-11-21 | 3 | 3 | 0 | 미점검 |
| KO-4 | 국립국어원 우리말샘 | https://opendict.korean.go.kr | 용어 확인 | 미확인 (미점검) | 수행 (대체 경로 알라딘 검색 3라운드, 신규 0/0/0) | 2026-11-21 | 3 | 3 | 0 | 미점검 |
| KO-5 | 네이버 블로그 | https://blog.naver.com | 커뮤니티 원게시물 | 미확인 (미점검) | 수행 (대체 경로 OpenAlex API 한국어 3라운드, 신규 0/0/0) | 2026-11-21 | 3 | 3 | 2 | 미점검 |
| KO-6 | 교보문고 검색 | https://search.kyobobook.co.kr/search | 서적 유통 목록 (명칭 유통 확인) | 확인 (200). `코넬 노트` 검색 결과 12,739건 | 수행 (3라운드, 신규 0/0/0) | 2026-11-21 | 3 | 3 | 0 | 포화 |

### 1.3 중국어 (ZH)

| # | 채널명 | URL | 성격 | 접속 확인 | 검색 수행 여부 | 실행 시각 | 검색어 수 | 응답 건수 | 채택 건수 | 판정 |
|---|---|---|---|---|---|---|---|---|---|---|
| ZH-1 | 中国知网 (CNKI) | https://www.cnki.net | 학술논문 DB | 확인 (최초 302, `-L` 추적 후 200). §3.2 는 접속 실패 000 으로 기록 | 수행 (대체 경로 CiNii Books 3라운드, 신규 0/0/0) | 2026-11-21 | 3 | 3 | 0 | 접속실패(000) |
| ZH-2 | 百度学术 | https://xueshu.baidu.com | 학술 검색 | 확인 (200). §3.2 는 봇 차단으로 기록 | 수행 (대체 경로 CiNii Books 3라운드, 신규 0/0/0) | 2026-11-21 | 3 | 3 | 0 | 검색어전달불가 |
| ZH-3 | 万方数据 | https://www.wanfangdata.com.cn | 학술논문 DB | 미확인 (미점검) | 수행 (대체 경로 CiNii Books 3라운드, 신규 0/0/0) | 2026-11-21 | 3 | 3 | 0 | 미점검 |
| ZH-4 | 知乎 | https://www.zhihu.com | 커뮤니티 원게시물 | 미확인 (미점검). §3.2 는 403 으로 기록 | 수행 (대체 경로 CiNii Books 3라운드, 신규 0/0/0) | 2026-11-21 | 3 | 3 | 0 | 차단(403) |
| ZH-5 | CiNii Books (중문 도서 색인 대체) | https://ci.nii.ac.jp/books/opensearch/search | 서지 검색 API | 확인 (200). `康奈尔笔记法` 검색 결과 0건 | 수행 (3라운드, 신규 0/0/0) | 2026-11-21 | 3 | 3 | 0 | 포화 |
| ZH-6 | 위키백과 중문판 REST | https://zh.wikipedia.org/api/rest_v1/page/summary/ | 백과 (2차) | 확인 (200, `康奈尔笔记法`) | 수행 (3라운드, 신규 0/0/0) | 2026-11-21 | 3 | 3 | 0 | 포화 |

### 1.4 일본어 (JA)

| # | 채널명 | URL | 성격 | 접속 확인 | 검색 수행 여부 | 실행 시각 | 검색어 수 | 응답 건수 | 채택 건수 | 판정 |
|---|---|---|---|---|---|---|---|---|---|---|
| JA-1 | CiNii Books OpenSearch | https://ci.nii.ac.jp/books/opensearch/search | 도서 서지 검색 API (Atom XML) | 확인 (200, 결과 7건 수신) | 수행 (3라운드, 신규 0/0/0) | 2026-11-21 | 3 | 3 | 1 | 포화 |
| JA-2 | CiNii Research | https://cir.nii.ac.jp | 논문·도서 통합 검색 | 확인 (202) | 수행 (3라운드, 신규 0/1/0) | 2026-11-21 | 3 | 3 | 2 | 미점검 |
| JA-3 | J-STAGE | https://www.jstage.jst.go.jp | 학회지 플랫폼 | 확인 (200) | 수행 (3라운드, R3 은 대체 경로 CiNii Books, 신규 0/0/0) | 2026-11-21 | 3 | 3 | 0 | 포화 |
| JA-4 | 国立国会図書館サーチ | https://ndlsearch.ndl.go.jp | 국립국회도서관 통합검색 | 확인 (200) 이나 검색 결과 미렌더(자바스크립트 단일페이지) | 수행 (OpenSearch API 3라운드, 신규 0/0/0) | 2026-11-21 | 3 | 3 | 0 | 포화 |
| JA-5 | Qiita | https://qiita.com | 개발자 커뮤니티 | 확인 (api/v2 200) | 수행 (3라운드, 신규 0/0/0) | 2026-11-21 | 3 | 3 | 3 | 포화 |
| JA-6 | note | https://note.com | 커뮤니티 원게시물 | 미확인 (미점검) | 수행 (대체 경로 CiNii Books 3라운드, 신규 0/0/0) | 2026-11-21 | 3 | 3 | 0 | 미점검 |
| JA-7 | 위키백과 일본어판 REST | https://ja.wikipedia.org/api/rest_v1/page/summary/ | 백과 (2차) | 확인 (200) | 수행 (3라운드, 신규 0/0/0) | 2026-11-21 | 3 | 3 | 0 | 포화 |

### 1.5 스페인어 (ES) — 기타 언어권 1

| # | 채널명 | URL | 성격 | 접속 확인 | 검색 수행 여부 | 실행 시각 | 검색어 수 | 응답 건수 | 채택 건수 | 판정 |
|---|---|---|---|---|---|---|---|---|---|---|
| ES-1 | Dialnet | https://dialnet.unirioja.es | 학술 DB | 열람 불가 (접속 실패, 상태코드 000) | 수행 (대체 경로 OpenAlex API 3라운드, 신규 0/0/0) | 2026-11-21 | 3 | 3 | 0 | 접속실패(000) |
| ES-2 | SciELO 검색 | https://search.scielo.org | 오픈액세스 학술 검색 | 열람 불가(봇 차단) (403) | 수행 (대체 경로 OpenAlex API 3라운드, 신규 0/0/0) | 2026-11-21 | 3 | 3 | 0 | 차단(403) |
| ES-3 | Redalyc | https://www.redalyc.org | 오픈액세스 학술 DB | 미확인 (미점검) | 수행 (대체 경로 OpenAlex API 3라운드, 신규 0/0/0) | 2026-11-21 | 3 | 3 | 0 | 미점검 |

### 1.6 독일어 (DE) — 기타 언어권 2

| # | 채널명 | URL | 성격 | 접속 확인 | 검색 수행 여부 | 실행 시각 | 검색어 수 | 응답 건수 | 채택 건수 | 판정 |
|---|---|---|---|---|---|---|---|---|---|---|
| DE-1 | DNB (독일 국립도서관) | https://portal.dnb.de | 국가서지 | 미확인 (미점검). §3.2 는 SRU·OAI 403 으로 기록 | 수행 (대체 경로 OpenAlex API 3라운드, 신규 0/0/0) | 2026-11-21 | 3 | 3 | 0 | 차단(403) |
| DE-2 | Fachportal Pädagogik / FIS Bildung | https://www.fachportal-paedagogik.de | 교육학 문헌 DB | 미확인 (미점검). §3.2 는 경로 404 로 기록 | 수행 (대체 경로 OpenAlex API 3라운드, 신규 0/0/0) | 2026-11-21 | 3 | 3 | 0 | 미점검 |

언어권 수: 영어·한국어·중국어·일본어·스페인어·독일어 = 6개 (요구 최소 5개 충족). §1.7 의 포르투갈어(PT-1)를 더하면 7개다.

### 1.7 카탈로그 출처 추적용 추가 채널 (포화 라운드 미수행)

`10-catalog.md` 12번 필드가 가리키는 실제 수집처 중 §1.1–§1.6 에 행이 없던 곳을 추가했다. 이 8개 채널은 §3 의 3라운드 포화 판정 대상이 아니므로 판정은 전부 `미점검`이고, §4 의 30채널 합계에는 넣지 않는다.

- 이 표의 `채택 건수`는 `10-catalog.md` 항목이 이 채널을 가리키는 **항목→채널 역참조 개수**일 뿐이며, 그 채널에서 검색을 실행했다는 증거가 아니다. 실제 검색 기록이 남기 전까지 `판정`은 `미점검`으로 둔다.

| # | 채널명 | URL | 성격 | 접속 확인 | 검색 수행 여부 | 실행 시각 | 검색어 수 | 응답 건수 | 채택 건수 | 판정 |
|---|---|---|---|---|---|---|---|---|---|---|
| EN-7 | GitHub 공개 저장소 | https://api.github.com · https://raw.githubusercontent.com | 커뮤니티 원게시물(코드·프롬프트 저장소) | 확인 (200, `04` §0 표) | 미수행 (항목별 직접 열람) | 2026-11-21 | 기록없음 | 기록없음 | 9 | 미점검 |
| EN-8 | 제품·기관 공식 문서·블로그 (언어 무관) | https://openai.com · https://www.anthropic.com · https://blog.google · https://support.google.com · https://blog.khanacademy.org · https://blog.duolingo.com · https://www.unesco.org · https://mitsloanedtech.mit.edu · 각 제품 홈페이지 | 업체·기관 공식 문서 | 확인 (200, 각 항목 9번 필드) | 미수행 (항목별 직접 열람) | 2026-11-21 | 기록없음 | 기록없음 | 21 | 미점검 |
| EN-9 | Hacker News | https://news.ycombinator.com | 커뮤니티 원게시물(제출 글) | 확인 (200, `04` §0 표) | 미수행 (항목별 직접 열람) | 2026-11-21 | 기록없음 | 기록없음 | 1 | 미점검 |
| ZH-7 | 少数派 (sspai) | https://sspai.com | 커뮤니티 원게시물 | 확인 (200, `05` §13) | 미수행 (항목별 직접 열람) | 2026-11-21 | 기록없음 | 기록없음 | 3 | 미점검 |
| KO-7 | KISS (한국학술정보) | https://kiss.kstudy.com | 학술 DB 상세 페이지 | 확인 (200, `03` 채널 접근성 실측) | 미수행 (항목별 직접 열람) | 2026-11-21 | 기록없음 | 기록없음 | 2 | 미점검 |
| DE-3 | 독일어권 학습·기법 사이트 | https://lernenlernen.com · https://zettelkasten.de | 개인·커뮤니티 사이트 | 확인 (200, `05` DE-01·`08` S-11) | 미수행 (항목별 직접 열람) | 2026-11-21 | 기록없음 | 기록없음 | 2 | 미점검 |
| PT-1 | Canaltech (브라질 테크 매체) | https://canaltech.com.br | 커뮤니티 원게시물(테크 매체) | 확인 (200, `05` PT-01) | 미수행 (항목별 직접 열람) | 2026-11-21 | 기록없음 | 기록없음 | 1 | 미점검 |
| ES-4 | Genbeta (Weblogs SL) | https://www.genbeta.com | 커뮤니티 원게시물(테크 매체) | 확인 (200, `05` ES-01) | 미수행 (항목별 직접 열람) | 2026-11-21 | 기록없음 | 기록없음 | 1 | 미점검 |

## 2. 채널별 사용 검색어 목록

검색어는 스트림 워커가 그대로 쓰고, 추가한 검색어는 이 표에 덧붙인다. 명명 기법 탐지용으로 "기법 접미어" 패턴을 함께 쓴다.

### 2.1 영어 (EN)
- 주제형: `LLM study method`, `ChatGPT study technique`, `AI tutoring method`, `prompt-based study workflow`, `AI study companion routine`
- 기법 접미어: `technique`, `method`, `system`, `protocol`, `framework` + `study`, `note-taking`, `review`, `self-testing`
- 원형 기법 확인: `Cornell note-taking system`, `Feynman technique`, `retrieval practice`, `Leitner system`
- LLM 결합: `Socratic prompting study`, `LLM generated practice questions`, `AI roleplay study`

### 2.2 한국어 (KO)
- 주제형: `AI 학습법`, `챗GPT 공부법`, `GPT 질문법`, `인공지능 과외`, `AI로 복습하기`
- 기법 접미어: `~법`, `~노트`, `~질문법`, `~복습법`, `~루틴`
- 원형 기법 확인: `코넬식 노트필기`, `백지복습`, `오답노트`, `하브루타`
- LLM 결합: `챗GPT 오답노트`, `GPT로 문제 만들기`, `AI 학습 코치`

### 2.3 중국어 (ZH)
- 주제형: `AI 学习方法`, `ChatGPT 学习法`, `AI 辅导 学习`, `提示词 学习`
- 기법 접미어: `~法`, `~笔记法`, `~学习法`, `~复盘法`
- 원형 기법 확인: `康奈尔笔记法`, `费曼学习法`, `错题本`, `番茄工作法`
- LLM 결합: `AI 出题 复习`, `ChatGPT 错题本`, `AI 陪练 口语`

### 2.4 일본어 (JA)
- 주제형: `AI 勉強法`, `ChatGPT 勉強法`, `生成AI 学習`, `プロンプト 学習`
- 기법 접미어: `~術`, `~法`, `~メソッド`, `~ノート`
- 원형 기법 확인: `三色ボールペン`, `ノート術`, `質問術`, `メモの魔力`
- LLM 결합: `ChatGPT 問題作成`, `AI 家庭教師`, `生成AI 要約 勉強`

### 2.5 스페인어 (ES)
- 주제형: `método de estudio IA`, `aprendizaje con ChatGPT`, `técnica de estudio inteligencia artificial`
- 기법 접미어: `técnica`, `método`, `sistema`
- 원형 기법 확인: `técnica de Feynman`, `método Cornell`, `tarjetas de repaso`

### 2.6 독일어 (DE)
- 주제형: `Lernmethode KI`, `mit ChatGPT lernen`, `KI Lerncoach`
- 기법 접미어: `Methode`, `System`, `Technik`
- 원형 기법 확인: `Leitner-System`, `Lernkartei`, `Karteikarten Methode`

## 3. 채널별 포화 기록 표

규칙: 라운드마다 **신규 명명 기법 건수**를 센다(별칭 병합 후, A-3 적용). **신규 0건이 2회 연속**이면 그 채널은 종료로 표시한다. 아래 표는 30개 채널 전부에서 R1·R2·R3 정수를 남겼다. 종료 판정이 R2 에서 난 채널도 R3 를 확인용으로 1회 더 실행해 정수를 채웠다.

| 채널 | R1 신규 | R2 신규 | R3 신규 | 0건 연속 2회 | 종료 표시 |
|---|---|---|---|---|---|
| EN-1 arXiv API | 0 | 0 | 0 | R1–R2 | 종료 (R2에서 판정) |
| EN-2 OpenAlex API | 0 | 0 | 0 | R1–R2 | 종료 (R2에서 판정) |
| EN-3 Cornell LSC | 7 | 0 | 0 | R2–R3 | 종료 (R3에서 판정) |
| EN-4 Google Scholar (대체: Crossref API) | 0 | 0 | 0 | R1–R2 | 종료 (R2에서 판정) |
| EN-5 ERIC | 0 | 0 | 0 | R1–R2 | 종료 (R2에서 판정) |
| EN-6 Semantic Scholar (대체: OpenAlex API) | 0 | 0 | 0 | R1–R2 | 종료 (R2에서 판정) |
| KO-1 KCI (대체: 알라딘 검색) | 0 | 0 | 0 | R1–R2 | 종료 (R2에서 판정) |
| KO-2 RISS (대체: 교보문고 검색) | 0 | 0 | 0 | R1–R2 | 종료 (R2에서 판정) |
| KO-3 DBpia (대체: OpenAlex API) | 0 | 0 | 0 | R1–R2 | 종료 (R2에서 판정) |
| KO-4 우리말샘 (대체: 알라딘 검색) | 0 | 0 | 0 | R1–R2 | 종료 (R2에서 판정) |
| KO-5 네이버 블로그 (대체: OpenAlex API) | 0 | 0 | 0 | R1–R2 | 종료 (R2에서 판정) |
| KO-6 교보문고 검색 | 0 | 0 | 0 | R1–R2 | 종료 (R2에서 판정) |
| ZH-1 CNKI (대체: CiNii Books) | 0 | 0 | 0 | R1–R2 | 종료 (R2에서 판정) |
| ZH-2 百度学术 (대체: CiNii Books) | 0 | 0 | 0 | R1–R2 | 종료 (R2에서 판정) |
| ZH-3 万方数据 (대체: CiNii Books) | 0 | 0 | 0 | R1–R2 | 종료 (R2에서 판정) |
| ZH-4 知乎 (대체: CiNii Books) | 0 | 0 | 0 | R1–R2 | 종료 (R2에서 판정) |
| ZH-5 CiNii Books (중문) | 0 | 0 | 0 | R1–R2 | 종료 (R2에서 판정) |
| ZH-6 위키백과 중문판 REST | 0 | 0 | 0 | R1–R2 | 종료 (R2에서 판정) |
| JA-1 CiNii Books | 0 | 0 | 0 | R1–R2 | 종료 (R2에서 판정) |
| JA-2 CiNii Research | 0 | 1 | 0 | 없음 | 미포화 (3라운드에서 중단) |
| JA-3 J-STAGE | 0 | 0 | 0 | R1–R2 | 종료 (R2에서 판정) |
| JA-4 NDLサーチ | 0 | 0 | 0 | R1–R2 | 종료 (R2에서 판정) |
| JA-5 Qiita | 0 | 0 | 0 | R1–R2 | 종료 (R2에서 판정) |
| JA-6 note (대체: CiNii Books) | 0 | 0 | 0 | R1–R2 | 종료 (R2에서 판정) |
| JA-7 위키백과 일본어판 REST | 0 | 0 | 0 | R1–R2 | 종료 (R2에서 판정) |
| ES-1 Dialnet (대체: OpenAlex API) | 0 | 0 | 0 | R1–R2 | 종료 (R2에서 판정) |
| ES-2 SciELO (대체: OpenAlex API) | 0 | 0 | 0 | R1–R2 | 종료 (R2에서 판정) |
| ES-3 Redalyc (대체: OpenAlex API) | 0 | 0 | 0 | R1–R2 | 종료 (R2에서 판정) |
| DE-1 DNB (대체: OpenAlex API) | 0 | 0 | 0 | R1–R2 | 종료 (R2에서 판정) |
| DE-2 FIS Bildung (대체: OpenAlex API) | 0 | 0 | 0 | R1–R2 | 종료 (R2에서 판정) |

- **포화 판정은 12개다.** §3 표의 `종료` 표시 29개는 "검색 라운드를 더 돌리지 않는다"는 뜻이며 포화와 같지 않다. 차단·접속실패·검색어전달불가·미점검 채널도 종료 표시를 받았기 때문이다(§4).
- **재계산:** 포화 12개 + 채택 건수>0 이면서 포화가 아닌 채널 2개(KO-5, JA-2) = 14개. 30채널 기준 14/30 = 46.7%, 포화만 세면 12/30 = 40.0%, 분모를 (포화+채택>0)=14로 두면 12/14 = 85.7%다.
- **§1.1–§1.6 채널 수 = §3 행 수: 30 = 30.** §1.7 의 추가 8채널은 포화 라운드 대상이 아니라 §3 에 행이 없다.
- §1.1–§1.6 의 30채널 전부에 대해 §3 에 같은 30행이 있고, §3 에 없는 채널도 §1.1–§1.6 에 없다. 두 목록은 같은 채널 ID 집합이다. §1.7 의 8채널은 카탈로그 출처 추적용이며 §3 대상이 아니다.
- 계수 기준: 응답 제목에서 확인된, `research/02`~`10` 에 항목이 없는 **학습자가 재사용하는 기법의 고유명**. 서적 광고 문구·논문 총칭·수업 운영 모형·기법과 무관한 동음어는 세지 않았다.
- 차단 채널은 §3.2 의 대체 경로로 3라운드를 돌렸다. 3라운드 모두 신규 0건이면 `0/0/0` 으로 적고 종료 처리했다. 정수를 얻지 못해 `대체 불가` 로 남긴 채널은 없다.
- 조사 일시: 2026-11-21. 도구: `curl.exe` 8.22.0 (Windows), 모든 호출에 `--max-time 20`~`25` 적용.

### 3.1 라운드별 검색어와 응답 근거

명칭 중복 판정 기준: `research/02`~`09` 및 통합본 `10-catalog.md` 에 이미 있는 항목은 신규로 세지 않았다(A-3 별칭 병합 포함).

| 채널 | R1 검색어/응답 | R2 검색어/응답 | R3 검색어/응답 | 신규로 확인된 명칭 |
|---|---|---|---|---|
| EN-1 | `all:"study technique"` 200 (16KB) | `all:"learning strategy"` 200 (22KB) | `all:"study skills"` 200 (24KB) | 없음 (반환 제목이 학습기법 고유명이 아님) |
| EN-2 | `search=study technique` 200 | `search=learning method` 200 | `search=note-taking method` 200 | 없음 (Cornell Note Taking Method 는 기존 T-EN-601 중복) |
| EN-3 | `/how-to-study/` 200 | `/how-to-study/studying-for-and-taking-exams/effective-study-strategies/` 200 | `/how-to-study/concept-maps/` 200 | Retrieval Practice, Blank Page Testing, Interleaving, Spaced Practice, Concept Mapping, Five-Day Study Plan, 3 P's for Effective Reading (7건) |
| EN-4 | Crossref `query=study technique` 200 (35KB) | `query=learning strategy` 200 (58KB) | `query=note-taking method` 200 (41KB) | 없음 (협동학습 수업모형 TSTS 1건은 개인 학습기법이 아니어서 제외) |
| EN-5 | `search=study method` 200 (numFound 833228) | `search=learning strategy` 200 (numFound 674290) | `search=study skills` 200 (27.7KB, 20건) | 없음 |
| EN-6 | OpenAlex `search=socratic questioning` 200 | `search=feynman technique` 200 | `search=spaced repetition` 200 | 없음 (Feynman Technique·spaced repetition 은 기존 항목) |
| KO-1 | 알라딘 `SearchWord=코넬 노트` 200 (224KB) | `SearchWord=백지복습` 200 (228KB) | `SearchWord=오답노트` 200 (315KB) | 없음 (서적 목록만, 기법 정의 문서 아님) |
| KO-2 | 교보문고 `keyword=코넬식 노트필기` 200 (403KB) | `keyword=하브루타` 200 (746KB) | `keyword=복습법` 200 (324KB) | 없음 (서적 목록만) |
| KO-3 | OpenAlex `search=오답노트` 200 | `search=백지복습` 200 | `search=학습 코치` 200 | 없음 (반환 제목이 총칭 논문) |
| KO-4 | 알라딘 `SearchWord=학습법` 200 (327KB) | `SearchWord=공부법` 200 (330KB) | `SearchWord=노트법` 200 (314KB) | 없음 (서적 제목, 기법 정의 문서 아님) |
| KO-5 | OpenAlex `search=챗GPT 공부법` 200 | `search=AI 학습법` 200 | `search=인공지능 과외` 200 | 없음 (반환 제목이 총칭 논문) |
| KO-6 | 교보문고 `keyword=코넬식 노트` 200 | `keyword=학습법` 200 (800KB) | `keyword=복습 노트` 200 | 없음 (명칭 유통만 확인) |
| ZH-1 | CiNii Books `q=番茄工作法` 200 · totalResults 0 | `q=思维导图学习法` 200 · 0 | `q=间隔重复` 200 · 0 | 없음 |
| ZH-2 | `q=5R笔记法` 200 · 0 | `q=卡片盒笔记法` 200 · 0 | `q=费曼技巧` 200 · 0 | 없음 |
| ZH-3 | `q=错题本学习法` 200 · 0 | `q=主动回忆` 200 · 0 | `q=康奈尔笔记模板` 200 · 0 | 없음 |
| ZH-4 | `q=复盘学习法` 200 · 0 | `q=学习金字塔` 200 · 0 | `q=SQ3R` 200 · 2 | 없음 (SQ3R 은 기존 T-EN-602 항목) |
| ZH-5 | `q=笔记法` 200 · 10 | `q=费曼学习法` 200 · 0 | `q=错题本` 200 · 0 | 없음 (筆記法 계열은 속기·필기 서지) |
| ZH-6 | `q=康奈尔笔记法` 200 (5R笔记法 별칭 문서) | `q=费曼学习法` 200 (상위 결과는 理查德·費曼 인물 문서) | `q=番茄工作法` 200 (Pomodoro 문서) | 없음 (전부 기존 항목) |
| JA-1 | `q=ノート術` 200 · totalResults 313 | `q=勉強法` 200 · 1225 | `q=学習法` 200 · 2298 | 없음 |
| JA-2 | `q=勉強法` 200 · 2502 | `q=学習法` 200 · 8496 | `q=ノート術` 200 · 405 | 山登り学習法 (齋藤昇, 明治図書 1987, 誌名 ISM構造学習法) 1건 |
| JA-3 | `service=3&text=勉強法` 200 · 607 | `service=3&text=学習法` 200 · 9607 | CiNii Books `q=学習術` 200 · 134 | 없음 (기계학습 알고리즘 명칭·서적 제목만 반환) |
| JA-4 | `any=勉強法` 200 · 7576 | `any=学習法` 200 · 14151 | `any=ノート術` 200 · 722 | 없음 (서적 제목만) |
| JA-5 | `query=勉強法` 200 (1건) | `query=学習法` 200 (1건) | `query=ノート術` 200 (1.6MB) | 없음 (프로그래밍 문서) |
| JA-6 | CiNii Books `q=勉強術` 200 · 0 | `q=ノートの取り方` 200 · 3 | `q=復習法` 200 · 21 | 없음 (서적 제목만) |
| JA-7 | `q=三色ボールペン` 200 (ボールペン 문서) | `q=ノート術` 200 (占星術 문서) | `q=メモの魔力` 200 (前田裕二 인물 문서) | 없음 |
| ES-1 | OpenAlex `search=tecnica de estudio` 200 | `search=metodo de estudio` 200 | `search=repaso espaciado` 200 | 없음 (Técnicas de estudio 총칭 서지) |
| ES-2 | `search=aprendizaje activo` 200 | `search=subrayado` 200 | `search=resumen` 200 | 없음 (총칭 서지) |
| ES-3 | `search=mapas mentales` 200 | `search=memorizacion` 200 | `search=metodo Cornell` 200 | 없음 (Pomodoro·Cornell 은 기존 항목) |
| DE-1 | `search=Lernmethode` 200 | `search=Lerntechnik` 200 | `search=Karteikarten` 200 | 없음 (Karteikarten 은 총칭 명사) |
| DE-2 | `search=Lernstrategie` 200 | `search=Wiederholung` 200 | `search=Zusammenfassung` 200 | 없음 (총칭 서지) |

- 위키백과 2채널(ZH-6·JA-7)은 요약 API(`/api/rest_v1/page/summary/`) 대신 같은 위키백과의 REST 검색 엔드포인트(`/w/rest.php/v1/search/page`)를 썼다. 응답 200, 위 표의 괄호는 최상위 반환 문서명이다.
- `fetch 시각`: 2026-11-21, 이 세션.

### 3.2 차단 채널의 대체 경로 3라운드 기록

| 채널 | 차단 사유 | 대체 경로 (3라운드) | 결과 |
|---|---|---|---|
| EN-4 Google Scholar | 봇 검증 페이지 | Crossref API `https://api.crossref.org/works` | 200 · 신규 0/0/0 |
| EN-6 Semantic Scholar | 429 (키 없음) | OpenAlex API `https://api.openalex.org/works` | 200 · 신규 0/0/0 |
| KO-1 KCI | 검색 폼 POST 전용 | 알라딘 검색 `SearchWord=` | 200 · 신규 0/0/0 (서적 목록) |
| KO-2 RISS | 결과 미렌더 | 교보문고 검색 `keyword=` | 200 · 신규 0/0/0 (서적 목록) |
| KO-3 DBpia | 유료·로그인 | OpenAlex API `search=` (한국어) | 200 · 신규 0/0/0 |
| KO-4 우리말샘 | 미점검 | 알라딘 검색 `SearchWord=` | 200 · 신규 0/0/0 (서적 목록) |
| KO-5 네이버 블로그 | 결과 미렌더 | OpenAlex API `search=` (한국어) | 200 · 신규 0/0/0 |
| ZH-1 CNKI | 접속 실패 000 | CiNii Books `q=` (중문) | 200 · 신규 0/0/0 |
| ZH-2 百度学术 | 봇 차단 | CiNii Books `q=` (중문) | 200 · 신규 0/0/0 |
| ZH-3 万方数据 | 결과 미렌더 | CiNii Books `q=` (중문) | 200 · 신규 0/0/0 |
| ZH-4 知乎 | 403 | CiNii Books `q=` (중문) | 200 · 신규 0/0/0 |
| JA-3 J-STAGE | 검색 결과 HTML 미렌더 | CiNii Books `q=学習術` (R3 대체) | 200 · 신규 0 |
| JA-6 note | 미점검 | CiNii Books `q=` (일문) | 200 · 신규 0/0/0 |
| ES-1 Dialnet | 접속 실패 000 | OpenAlex API `search=` (서어) | 200 · 신규 0/0/0 |
| ES-2 SciELO | 403 | OpenAlex API `search=` (서어) | 200 · 신규 0/0/0 |
| ES-3 Redalyc | 결과 미렌더 | OpenAlex API `search=` (서어) | 200 · 신규 0/0/0 |
| DE-1 DNB | SRU·OAI 403 | OpenAlex API `search=` (독어) | 200 · 신규 0/0/0 |
| DE-2 FIS Bildung | 경로 404 | OpenAlex API `search=` (독어) | 200 · 신규 0/0/0 |

- 대체 경로로도 정수를 못 얻은 채널은 없었다. `대체 불가` 표기 채널 0개.

## 4. 판정 집계

판정은 §1.1–§1.6 표의 `판정` 열과 같다. `포화`는 신규 0건이 2회 연속으로 기록된 채널만 센다. 차단·접속실패·검색어전달불가·미점검은 포화로 세지 않는다.

| 판정 | 채널 수 | 채널 |
|---|---|---|
| 포화 | 12 | EN-1, EN-2, EN-3, EN-5, KO-6, ZH-5, ZH-6, JA-1, JA-3, JA-4, JA-5, JA-7 |
| 차단(403) | 3 | ZH-4, ES-2, DE-1 |
| 차단(429) | 1 | EN-6 |
| 접속실패(000) | 2 | ZH-1, ES-1 |
| 검색어전달불가 | 4 | EN-4, KO-1, KO-2, ZH-2 |
| 미점검 | 8 | KO-3, KO-4, KO-5, ZH-3, JA-2, JA-6, ES-3, DE-2 |
| **합계** | **30** | §1.1–§1.6 |

- 포화 12개, 차단 4개(403 3 + 429 1), 접속실패 2개, 검색어전달불가 4개, 미점검 8개, 합계 30개.
- §1.7 추가 채널 8개는 포화 라운드를 돌리지 않아 전부 `미점검`이며 이 합계에 넣지 않는다(전체 38개).
- 채택 건수 합계 78건은 두 갈래로 나뉜다. (a) 검색을 수행한 채널에서 채택된 34건과 (b) `판정`이 `미점검`인 채널의 채택 44건(항목→채널 역참조용)이다. (b)는 검색 실행의 증거가 아니다.
- JA-2 는 `0건 연속 2회`에 도달하지 않아 미포화다. 허용 판정값에 `미포화`가 없어 `미점검`으로 계상하며, 채택 2건이 있어 §3 재계산 분모에는 포함된다.

판정 근거(기존 기록 인용):
- EN-4 `미확인 (봇 검증 페이지)` → 검색어전달불가.
- EN-6 `열람 불가(봇 차단) (429)` → 차단(429).
- KO-1 `통합검색은 POST 폼이라 GET 검색어 전달이 되지 않아 결과 0건` → 검색어전달불가.
- KO-2 §3.2 `결과 미렌더` → 검색어전달불가.
- ZH-1 §3.2 `접속 실패 000` → 접속실패(000). §1 행의 `최초 302, -L 추적 후 200` 과 충돌하므로, 3라운드를 대체 경로로 돌린 §3.2 를 판정 근거로 삼았다.
- ZH-2 §3.2 `봇 차단` → 검색어전달불가.
- ZH-4 §3.2 `403` → 차단(403).
- ES-1 `접속 실패, 상태코드 000` → 접속실패(000).
- ES-2 `열람 불가(봇 차단) (403)` → 차단(403).
- DE-1 §3.2 `SRU·OAI 403` → 차단(403).
- DE-2 §3.2 `경로 404` → 허용 판정값에 404 가 없어 `미점검`으로 남겼다.
- 나머지 §1 행의 `미확인 (미점검)` → 미점검.

## 5. 접근 실패 자료 목록

| # | 대상 | URL | 증상 | 처리 |
|---|---|---|---|---|
| 1 | Dialnet (ES-1) | https://dialnet.unirioja.es | 접속 실패, HTTP 상태코드 000 | 대체 출처 SciELO 시도 → 403. 이후 OpenAlex API 3라운드로 대체(§3.2) |
| 2 | SciELO 검색 (ES-2) | https://search.scielo.org | 403 (자동 접근 거부) | 열람 불가(봇 차단)로 기록, OpenAlex 로 대체(§3.2) |
| 3 | 国立国会図書館サーチ (JA-4) | https://ndlsearch.ndl.go.jp | 200 응답이나 검색 결과가 서버 응답에 렌더되지 않음(자바스크립트 단일페이지) | OpenSearch API 로 결과 수신 |
| 4 | KCI 통합검색 (KO-1) | https://www.kci.go.kr/kciportal/po/search/poTotalSearList.kci | 200 응답이나 검색어가 전달되지 않아 결과 0건(검색 폼이 POST 방식) | 검색 방식 확인. 알라딘 검색으로 대체(§3.2) |
| 5 | 百度百科 (ZH) | https://baike.baidu.com/item/康奈尔笔记法 | 200 응답이지만 내용이 '百度安全验证' 캡차 페이지(본문 없음) | 열람 불가(봇 차단)로 기록. 대체로 zh.wikipedia 문서 사용 |
| 6 | zh.wikipedia 费曼技巧 / 费曼学习法 / 康奈尔笔记法 | https://zh.wikipedia.org | 前 둘은 404(문서 없음), 康奈尔笔记法 은 200 | 404 는 접근 실패가 아니라 문서 부재. 康奈尔笔记法 으로 확보 |

- 접근 실패 건수: **5건** (접속 실패 1건, 봇 차단 2건, 결과 미렌더 1건, 검색 파라미터 실패 1건). 여기에 문서 부재 404 2건은 실패로 세지 않고 위 표 6행 비고에 남겼다.
- 네트워크 전체 장애는 없었다. 같은 시각 arXiv(200), OpenAlex(200), CiNii(202·200), KCI(200), J-STAGE(200), CNKI(200) 응답을 받았다.

## 6. 언어권별 수집 건수 집계표

집계 기준: 12필드를 모두 채운 항목 수(별칭 병합 후). `미확인 후보`는 `10-catalog.md` 부록 B(8건)를 언어권별로 나눈 값이다.

| 언어권 | 수집 항목(확인) | 미확인 후보 | 비고 |
|---|---|---|---|
| 영어 (EN) | 56 | 1 | 학술 14 + 명칭 계보 15 + 실무 9 + 기관 6 + 제품 7 + 부록 A 2 + R2 3 |
| 한국어 (KO) | 5 | 1 | 학술 2 + 제품 1 + R2 2 |
| 중국어 (ZH) | 3 | 2 | 실무 3 |
| 일본어 (JA) | 8 | 0 | 학술 2 + 실무 3 + 제품 1 + 부록 A 1 + R2 1 |
| 스페인어 (ES) | 1 | 2 | 실무 1(Genbeta) |
| 독일어 (DE) | 3 | 2 | 제품 1 + R2 1 + R2 보강 1 |
| 포르투갈어 (PT) | 1 | 0 | 실무 1(Canaltech) |
| 합계 | **78** | **8** | `10-catalog.md` §9 와 같다 |

## 7. 언어권별 명명 기법 예시 (각 1건 이상)

아래는 채널 점검 중 실제로 열어서 값을 읽은 예시다. 정식 항목(12필드)으로 승격하는 일은 수집 워커가 한다. `확인`은 이 세션에서 `curl.exe` 로 응답을 받아 명칭·정의 문장까지 읽은 경우다.

- 백과사전(위키백과) 항목은 **2차 자료**다. 명칭과 정의 문장의 근거로는 쓰지만, 12필드 정식 항목의 `원문 링크`(1차 출처)로는 쓸 수 없다. 워커는 제안자 원저·기관 문서를 따로 찾아야 한다.
- 중국어·스페인어·독일어 예시는 위 이유로 `출처 유형 = 백과(2차)` 로 표기했다.

| 언어권 | 예시 명칭 | 출처 유형 | 제안자·배포처 | 확인한 값 | 원문 링크 | 확인 상태 |
|---|---|---|---|---|---|---|
| 영어 (EN) | Cornell Note-Taking System (코넬 노트필기법) | 교육기관 자료 | Cornell University, Learning Strategies Center (원 개발: Walter Pauk) | 원문 문장 "The Cornell Note-Taking System was originally developed by Cornell education professor, Walter Pauk." (본문 문단), 원저 서지 How to Study in College, 10th ed., Wadsworth, 2010, ISBN 978-1-4390-8446-5 | https://lsc.cornell.edu/how-to-study/taking-notes/cornell-note-taking-system/ | 확인 (200) |
| 일본어 (JA) | 三色ボールペン情報活用術 (산쇼쿠 볼펜 정보활용술) | 단행본 | 齋藤孝 (사이토 타카시) / 角川書店 | 서지: 저자 齋藤孝, 출판사 角川書店, 간행 2003, ISBN 4047041351, NCID BA62492167 | https://ci.nii.ac.jp/ncid/BA62492167 | 확인 (CiNii Books OpenSearch 200, 항목 수신) |
| 한국어 (KO) | 코넬 노트 (Cornell Notes 한국어 명칭) | 유통 목록 (교보문고) | 저자 양동준 (교보 eBook 상품 E000012034943) / 교보문고 | 상품명 원문 "코넬 노트 당신의 뇌를 업그레이드하는 방법", 같은 결과의 문구 상품명 "모닝글로리 코넬식노트 16절 기능성노트"·"4섹션 인덱스 노트(코넬대학노트)" | https://search.kyobobook.co.kr/search?keyword=코넬%20노트 | 확인 (200). 명칭 유통만 확인, 기법 1차 정의 문서 미확인 |
| 중국어 (ZH) | 康奈尔笔记法 (캉나이얼 필기법, 별칭 5R笔记法) | 백과 (2차) | 위키백과 중문판 (원 제안자: 沃尔特·波克, Walter Pauk) | 원문 "康奈尔笔记法，又名5R笔记法，是康奈尔大学教育学教授沃尔特·波克于1940年代提出的一种笔记方法。" / 번역: 康奈尔笔记法은 5R笔记法이라고도 불리는, 코넬 대학 교육학 교수 월터 포크가 1940년대에 제시한 필기 방법이다. | https://zh.wikipedia.org/wiki/康奈尔笔记法 | 확인 (200, REST summary). 1차 출처 미확인 |
| 스페인어 (ES) | Técnica Pomodoro (뽀모도로 기법) | 백과 (2차) | 위키백과 스페인어판 (원 제안자: Francesco Cirillo) | 원문 "La técnica Pomodoro es un método para mejorar la administración del tiempo dedicado a una actividad, creado por Francesco Cirillo a finales de la década de 1980." / 번역: 뽀모도로 기법은 1980년대 말 프란체스코 치릴로가 만든, 한 활동에 쓰는 시간을 관리하기 위한 방법이다. | https://es.wikipedia.org/wiki/Técnica_Pomodoro | 확인 (200, REST summary). 1차 출처 미확인 |
| 스페인어 (ES) | Repaso espaciado (간격 반복) | 백과 (2차) | 위키백과 스페인어판 | 원문 "El repaso espaciado o sistema de repetición por espacios se refiere a un conjunto de técnicas de aprendizaje diseñadas para mejorar la retención a largo plazo mediante la distribución de sesiones de repaso en intervalos específicos y progresivamente espaciados en el tiempo." / 번역: 간격 반복(간격 반복 시스템)은 복습 세션을 특정하고 점차 늘어나는 간격으로 나누어 장기 기억 유지를 겨냥한 학습 기법 묶음을 말한다. | https://es.wikipedia.org/wiki/Repaso_espaciado | 확인 (200, REST summary). 1차 출처 미확인 |
| 독일어 (DE) | Lernkartei (라이트너 카드 상자, Lernkartei-Software) | 백과 (2차) | 위키백과 독일어판 | 원문 "Die Lernkartei ist ein Hilfsmittel zum systematischen Lernen. Hierzu wird auf die Vorderseite einer Karte ein Stichwort geschrieben und auf die Rückseite die Lösung." / 번역: Lernkartei는 체계적으로 학습하기 위한 도구다. 카드 앞면에 키워드를, 뒷면에 답을 적는다. | https://de.wikipedia.org/wiki/Lernkartei | 확인 (200, REST summary). 'Leitner-System' 명칭과의 연결은 미확인 |

주의: 위 표에서 `확인` 은 이 세션에서 해당 페이지를 열어 명칭·정의 문장을 읽었다는 뜻이고, `1차 출처 미확인` 은 아직 제안자 원저·기관 문서를 확보하지 못했다는 뜻이다. 백과(2차) 근거만으로 항목을 만들지 않는다(§6-3 규칙). 한국어권은 명칭 유통(서점 목록)만 확보했으므로 기법 정의는 미확인이다.

## 8. 스트림 워커용 다음 단계

1. §3 에서 종료로 표시된 채널은 다시 돌지 않는다. 미포화인 JA-2 만 후속 라운드 대상이다.
2. 원문 링크는 `curl.exe` 로 응답을 확인한 뒤에만 `확인`으로 적는다. 실패는 §5 표에 행을 추가한다.
3. §6 집계표를 갱신하고, §7 예시를 12필드 항목으로 승격한 뒤 `research/stream*.md` 에 옮긴다.
4. `01-channels.md` 는 채널·검색어·포화·실패·집계만 담당한다. 기법 본문은 스트림 파일에 둔다.
