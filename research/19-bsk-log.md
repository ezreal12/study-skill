# 19. bsk · 차단 URL 시도 기록 통합표

작성: 2026-11-22 (wave 1, w2). 근거 파일: `17c-authority-reddit-hn.md`, `17b-authority-x-blog.md`, `17a-yt-1.md`, `17a-yt-2.md`, `18a-authority-ja-zh.md`, `18b-authority-ko-es-de.md`, `01-channels.md` §3·§5.
T- 78건 본문은 수정하지 않았다. 이 파일은 실패·차단 기록만 모은 색인이다. 효능·평가 판단은 쓰지 않는다.

표기:
- `bsk 시도` = `예`(bsk 로 열람 시도), `아니오`(curl.exe 등 다른 도구만 사용), `미확인`(근거 파일에 사용 도구 기재 없음).
- `미확인` = 근거 파일에서 확인하지 못한 값. 빈칸은 쓰지 않는다.
- `얻은 것` = 그 시도로 실제 확보한 항목 수 또는 대체 경로 결과.

---

## 1. 차단·실패 URL 표

### 1.1 Reddit · HN (`17c-authority-reddit-hn.md`)

| URL | 차단 증상 | bsk 시도 | 결과 | 얻은 것 | 사유 |
|---|---|---|---|---|---|
| https://www.reddit.com/search.json?q=my%20workflow%20claude%20code | JSON 대신 HTML 차단 페이지. 본문에 `You've been blocked by network security.` / `File a ticket` | 아니오 | 실패 (curl.exe `--max-time 12`, UA 지정) | 0건 | Reddit 네트워크 보안 차단 |
| https://www.reddit.com/r/ClaudeAI/search.json?q=workflow | `error: the control context no longer belongs to the current document or control state` | 예 (`bsk open`) | 실패 | 0건 | bsk control context 오류 |
| https://old.reddit.com/r/ClaudeAI/search.json?q=my+workflow | 동일 control context 오류 + `details: This action requires a valid control context from cooperate sync` | 예 (`bsk open`) | 실패 | 0건 | bsk control context 오류 (cooperate sync 컨텍스트 없음) |
| (Reddit 문서 전반) `bsk read` | 빈/기본 문서 상태만 반환, Reddit 결과 없음 | 예 (`bsk read`) | 실패 | 0건 | 앞선 open 실패로 문서 컨텍스트 미확보 |

### 1.2 X · 검색엔진 (`17b-authority-x-blog.md`)

| URL | 차단 증상 | bsk 시도 | 결과 | 얻은 것 | 사유 |
|---|---|---|---|---|---|
| https://x.com/search?q=%22how%20I%20use%22%20LLM%20study | `https://x.com/i/jf/onboarding/web?redirect_after_login=...&mode=login` 로 리다이렉트. `bsk read` 의 page_url 이 onboarding URL, title `X - 모든 것이 가능한 하나의 앱` | 예 (`bsk open` + `bsk read`) | 실패 | 0건 | 로그인 세션 없음 → 인용 불가 |
| DuckDuckGo html 엔드포인트 | `Unfortunately, bots use DuckDuckGo too.` 캡차 페이지 | 미확인 | 실패 | 0건 | 봇 차단(캡차). 파일에 사용 도구 기재 없음(채택 경로는 curl.exe) |
| Bing (curl) | 검색어와 무관한 한국어 결과(게임 런처)만 반환 | 미확인 | 실패 | 0건 | 검색어 전달 실패로 검색 채널 사용 불가 |

- 17b 의 채택 경로: 알려진 1인칭 원문 URL 직접 열람(curl.exe) + 원문 인용 검증. 확보 3건(N-EN-101~103).

### 1.3 YouTube (`17a-yt-1.md`, `17a-yt-2.md`)

| URL | 차단 증상 | bsk 시도 | 결과 | 얻은 것 | 사유 |
|---|---|---|---|---|---|
| https://www.youtube.com/watch?v=kzcI5F4tGiU · https://www.youtube.com/watch?v=GPM5MgFEkpk (watch 페이지) | `control context` 오류 2회 | 예 | 실패 | 2건 (대체 경로로 확보) | bsk 브라우저 제어 실패 → `r.jina.ai` watch 페이지 텍스트 렌더 + oEmbed 로 대체 |

### 1.4 일본어·중국어 (`18a-authority-ja-zh.md`)

| URL | 차단 증상 | bsk 시도 | 결과 | 얻은 것 | 사유 |
|---|---|---|---|---|---|
| (해당 없음) 18a 수집원 zenn.dev 3건 | 차단 기록 없음 | 미확인 | 성공 | 3건 (N-JA-001~003) | curl.exe 로 Zenn API(`/api/articles/<id>`) 본문 HTML 확보. 실패·차단 행 0건 |

### 1.5 한국어·스페인어·독일어 (`18b-authority-ko-es-de.md`)

| URL | 차단 증상 | bsk 시도 | 결과 | 얻은 것 | 사유 |
|---|---|---|---|---|---|
| Google 검색 `"mi rutina de estudio con IA"` | JS 챌린지 페이지 반환(본문 없음) | 예 | 실패 | 0건 | JS 챌린지 차단 |
| DuckDuckGo `?q=` · https://lite.duckduckgo.com | 캡차 `Select all squares containing a duck` | 예 | 실패 | 0건 | 캡차 |
| Bing `"mi rutina de estudio" IA` | 따옴표 구문 무시, Xiaomi/브랜드 결과만 반환 | 예 | 실패 | 0건 | 검색어 전달 실패 |
| Daum 검색 `AI 공부 루틴 후기` | 차단 아님. 후보 2건(`blog.naver.com` 중국어회화 루틴, `dipseek.kr`) 본문 열람 전 시간 한도 도달 | 예 | 부분 실패 | 0건 (후보 2건 미열람) | 시간 한도(20분) 마감 |
| ES·DE: Medium·개인 블로그 원문 | 차단 기록 없음. 원문 열람 미실시 | 미확인 | 미실시 | 0건 | ES·DE 항목 `미확인`, 파일에 넣지 않음 |

- 18b 의 채택 경로: Daum 검색 + 네이버 블로그 본문 열람으로 KO 1건(N-KO-001) 확보.

### 1.6 `01-channels.md` §3.2·§5 기존 차단 목록 (2026-11-21, curl.exe 8.22.0)

| URL | 차단 증상 | bsk 시도 | 결과 | 얻은 것 | 사유 |
|---|---|---|---|---|---|
| https://scholar.google.com | 봇 검증 페이지 | 아니오 | 대체 성공 | Crossref 200 · 신규 0/0/0 | 검색어전달불가 |
| https://api.semanticscholar.org | 429 (키 없음) | 아니오 | 대체 성공 | OpenAlex 200 · 신규 0/0/0 | 차단(429) |
| https://www.kci.go.kr/kciportal/po/search/poTotalSearList.kci | 200 이나 검색어 미전달(검색 폼 POST 전용) → 결과 0건 | 아니오 | 대체 성공 | 알라딘 200 · 신규 0/0/0 | 검색어전달불가 |
| https://www.riss.kr | 결과 미렌더 | 아니오 | 대체 성공 | 교보문고 200 · 신규 0/0/0 | 검색어전달불가 |
| https://www.dbpia.co.kr | 유료·로그인 | 아니오 | 대체 성공 | OpenAlex 200 · 신규 0/0/0 | 미점검 |
| https://opendict.korean.go.kr | 미점검 | 아니오 | 대체 성공 | 알라딘 200 · 신규 0/0/0 | 미점검 |
| https://blog.naver.com | 결과 미렌더 | 아니오 | 대체 성공 | OpenAlex 200 · 신규 0/0/0 | 미점검 (이후 18b 에서 bsk 로 개별 열람 성공) |
| https://www.cnki.net | 접속 실패 000 (최초 302, `-L` 추적 후 200 기록과 충돌) | 아니오 | 대체 성공 | CiNii Books 200 · 신규 0/0/0 | 접속실패(000) |
| https://xueshu.baidu.com | 봇 차단 | 아니오 | 대체 성공 | CiNii Books 200 · 신규 0/0/0 | 봇 차단 |
| https://www.wanfangdata.com.cn | 결과 미렌더 | 아니오 | 대체 성공 | CiNii Books 200 · 신규 0/0/0 | 미점검 |
| https://www.zhihu.com | 403 | 아니오 | 대체 성공 | CiNii Books 200 · 신규 0/0/0 | 차단(403) |
| https://www.jstage.jst.go.jp | 검색 결과 HTML 미렌더 | 아니오 | 대체 성공 | CiNii Books `q=学習術` 200 · 신규 0 | 결과 미렌더 |
| https://note.com | 미점검 | 아니오 | 대체 성공 | CiNii Books 200 · 신규 0/0/0 | 미점검 |
| https://ndlsearch.ndl.go.jp | 200 이나 검색 결과 미렌더(자바스크립트 단일페이지) | 아니오 | 대체 성공 | OpenSearch API 결과 수신 · 신규 0/0/0 | 결과 미렌더 |
| https://dialnet.unirioja.es | 접속 실패 000. 후속 SciELO 시도도 403 | 아니오 | 대체 성공 | OpenAlex 200 · 신규 0/0/0 | 접속실패(000) |
| https://search.scielo.org | 403 (자동 접근 거부) | 아니오 | 대체 성공 | OpenAlex 200 · 신규 0/0/0 | 차단(403) |
| https://www.redalyc.org | 결과 미렌더 | 아니오 | 대체 성공 | OpenAlex 200 · 신규 0/0/0 | 미점검 |
| https://portal.dnb.de | SRU·OAI 403 | 아니오 | 대체 성공 | OpenAlex 200 · 신규 0/0/0 | 차단(403) |
| https://www.fachportal-paedagogik.de | 경로 404 | 아니오 | 대체 성공 | OpenAlex 200 · 신규 0/0/0 | 경로 404 |
| https://baike.baidu.com/item/康奈尔笔记法 | 200 이나 내용이 `百度安全验证` 캡차 페이지(본문 없음) | 아니오 | 대체 성공 | zh.wikipedia 문서로 대체 | 봇 차단(캡차) |

- §5 접근 실패 건수 5건(접속 실패 1 · 봇 차단 2 · 결과 미렌더 1 · 검색 파라미터 실패 1). 문서 부재 404 2건(zh.wikipedia 费曼技巧 / 费曼学习法)은 접근 실패로 세지 않음.

---

## 2. 집계

| 구분 | 건수 | 근거 |
|---|---|---|
| bsk 시도 = 예 | 9 | 1.1 Reddit 3 + 1.2 X 1 + 1.3 YouTube 1 + 1.5 Google·DDG·Bing·Daum 4 |
| bsk 시도 = 아니오 | 21 | 1.1 www.reddit.com 1 + 1.6 기존 차단 20 (curl.exe 실행) |
| bsk 시도 = 미확인 | 4 | 1.2 DDG·Bing 2 + 1.4 18a 1 + 1.5 ES·DE 1 |
| 표 전체 행 수 | 34 | 1.1(4) + 1.2(3) + 1.3(1) + 1.4(1) + 1.5(5) + 1.6(20) = 9 + 21 + 4 |
| bsk `control context` 오류 발생 | 5회 | Reddit 2 · YouTube 2 · Reddit read 1 (17c·17a 기록 기준) |
| 실 확보 항목 (대체 경로 포함) | 12 | HN 6(17c) · YouTube 2(17a-yt-1) · Zenn 3(18a) · KO 1(18b) |

- `control context` 오류는 bsk 브라우저 제어 계층에서 발생했고, 우회는 `r.jina.ai` 텍스트 렌더 · oEmbed · 공식 JSON API · curl.exe 직접 열람이었다.
- 로그인 벽(X)과 네트워크 보안 차단(Reddit)은 bsk 재시도로도 열리지 않았다. 이 두 채널의 1인칭 항목은 `미확인`.

## 3. 실패 기록이 없거나 미완인 소스

| 소스 | 상태 | 근거 |
|---|---|---|
| `18a-authority-ja-zh.md` | 실패·차단 행 0건 (3건 전부 성공) | curl.exe 로 Zenn API 200 |
| `17a-yt-2.md` | 미완. 항목 `N-EN-003` 이 `(작성 중)` 이며 추가 확보 0건 | 파일 본문 11줄, 채널·도구 실패 기록 없음 |
| `17c-authority-reddit-hn.md` | 부분 성공. HN 6건 확보, Reddit 0건 | HN Algolia API 사용, Reddit 차단 |
| `18b-authority-ko-es-de.md` | 부분 성공. KO 1건 확보, ES·DE 0건 | 20분 한도 도달 |

## 4. 미확인

- bsk `control context` 오류의 발생 원인(도구 버전·세션 상태): `미확인`
- DDG·Bing(17b) 실패 시 사용 도구: `미확인`
- 18a 에서 Qiita·note·少数派·知乎 를 실제로 시도했는지 여부: `미확인` (파일에 시도 기록 없음)
- 17a-yt-2 가 중단된 사유: `미확인`
