# 05. 검색 제공자 후보 조사 (v2)

| 항목 | 내용 |
|---|---|
| 문서 | v2 P2 검색 근거 경로의 검색 제공자 후보 조사 |
| 입력 | `docs/design/v2/30-knowledge.md:36`(P2 검색 근거 경로, 제공자 미정), `docs/design/04-llm-engine.md`(무료 모델 전제) |
| 범위 | 후보 4개의 무료 조건·키 필요 여부·무료 한도, 무료 전제 충돌, 선택 규칙 |
| 비범위 | 실제 품질 벤치마크, 계약·법무 검토, 제공자 SDK 구현 |
| 작성일 | 2026-12-01 |
| 확인 날짜 | 아래 인용은 모두 2026-12-01에 해당 URL을 직접 열어 확인했다. |

이 문서는 확인한 페이지만 근거로 쓴다. 페이지를 열지 못했거나 페이지에 없는 값은 `미확인`으로 적는다.

## 1. 요구 조건

| 번호 | 조건 | 근거 |
|---|---|---|
| R1 | 무료 전제 — 앱은 무료 모델만 쓴다. 검색도 무료 한도 안에서 동작해야 한다. | `docs/design/04-llm-engine.md`(무료 모델·한도) |
| R2 | 키 관리 화면 S7 — 사용자가 제공자 키를 입력·교체할 수 있어야 하므로 키 기반 인증이 전제다. | `docs/design/v2/30-knowledge.md:36` 및 S7 화면 정의 |
| R3 | 인용 원문 대조 — 검색 결과의 인용문이 원문에 실제로 있는지 문자 단위로 대조해야 한다. 결과에 URL과 본문/스니펫이 함께 있어야 한다. | `docs/design/v2/30-knowledge.md` P2 처리·출력 |
| R4 | 한국어 결과 — 한국어 질문에 대해 한국어 문서를 반환해야 한다. | `docs/design/v2/30-knowledge.md` P2, C3(한국어) |

## 2. 후보 표

| 후보 | 무료 여부 | 키 필요 | 무료 한도 | 근거 URL |
|---|---|---|---|---|
| Brave Search API | 부분 무료(월 크레딧) | 필요 | 월 $20 상당 무료 호출. 카드 등록 필요 여부 `미확인` | https://brave.com/search/api/ |
| Tavily | 무료 플랜 있음 | 필요 | 월 1,000 API 크레딧, 카드 불필요 | https://www.tavily.com/pricing |
| Google Custom Search JSON API | 무료 100회/일이나 **신규 고객 차단** | 필요 | 100회/일(기존 고객 한정, 2027-01-01 종료) | https://developers.google.com/custom-search/v1/overview |
| Naver 검색 API(웹문서) | 무료 | 필요(Client ID/Secret) | 25,000회/일 | https://developers.naver.com/docs/serviceapi/search/web/web.md |
| Exa | 부분 무료(월 $10 크레딧) | 필요 | 월 $10 크레딧(약 2,500 lite 검색), 카드 불필요 | https://exa.ai/pricing |

## 3. 후보별 근거

### 3.1 Brave Search API

- 공식 문서: https://brave.com/search/api/
- 확인 날짜: 2026-12-01
- 인용: "Up to $20 in free calls every month · Prepaid credits, no subscription"
- 해석: 구독 없이 선불 크레딧이며 매월 $20 상당 무료 호출이 제공된다. 무료 호출의 정확한 쿼리 수와 카드 등록 요구는 이 페이지에 없어 `미확인`이다.

### 3.2 Tavily

- 공식 문서: https://www.tavily.com/pricing
- 확인 날짜: 2026-12-01
- 인용: "You start with 1,000 free API credits per month with no credit card required."
- 보조 인용(같은 날 홈페이지 https://tavily.com): "Retrieve live web data, extract relevant content, and return it structured and chunked for models"
- 해석: 무료 플랜은 월 1,000 크레딧이고 카드가 필요 없다. 검색 결과에서 본문을 추출해 청크로 반환하므로 R3(인용 원문 대조)에 유리하다. 한국어 결과 품질은 이 페이지로 확인할 수 없어 `미확인`이다.

### 3.3 Google Custom Search JSON API

- 공식 문서: https://developers.google.com/custom-search/v1/overview
- 확인 날짜: 2026-12-01
- 인용: "The Custom Search JSON API is closed to new customers."
- 보조 인용(같은 페이지): "Custom Search JSON API provides 100 search queries per day for free."
- 해석: 무료 100회/일 조건은 남아 있지만 신규 고객은 사용할 수 없다. 기존 고객도 2027-01-01에 종료된다. 무료 전제 이전에 신규 도입 자체가 불가능하다.

### 3.4 Naver 검색 API(웹문서)

- 공식 문서: https://developers.naver.com/docs/serviceapi/search/web/web.md
- 확인 날짜: 2026-12-01
- 인용: "검색 API의 하루 호출 한도는 25,000회입니다."
- 보조 인용(같은 페이지): "웹 문서 검색 결과를 XML 형식 또는 JSON 형식으로 반환합니다."
- 해석: 무료로 하루 25,000회를 제공하고, 한국어 웹문서 검색 결과에 URL(`link`)과 요약 패시지(`description`)를 반환한다. 호출에는 Client ID/Secret 헤더가 필요해 S7 키 관리와 맞는다. 응답이 스니펫 위주이므로 R3의 원문 대조는 반환된 URL을 별도로 가져와야 한다.

### 3.5 Exa

- 공식 문서: https://exa.ai/pricing
- 확인 날짜: 2026-12-01
- 인용: "The Starter plan gives you $10 in credits (up to 2,500 Lite searches)"
- 보조 인용: "Real-time search with token-efficient page contents."
- 해석: 매월 1일 무료 잔액이 $10으로 리셋되고 카드가 필요 없다. 검색은 lite $4/1k·deep $12/1k 요청이며 본문 추출은 `contents` $1/1k 페이지다. 기술·연구 질의에 강점이 있다는 주장은 제공자 자사 설명이며 독립 측정은 아니다. 한국어 품질은 `미확인`이다.

## 4. 무료 전제 충돌 분석

| 후보 | 충돌 여부 | 내용 |
|---|---|---|
| Brave Search API | 부분 충돌 가능 | 월 $20 상당 무료 호출은 "무료 플랜"이 아니라 선불 크레딧 방식이다. 무료 한도를 넘으면 결제가 전제되므로, 한도 초과 시 검색을 중단하는 설계가 필요하다. 카드 등록 요구는 `미확인`. |
| Tavily | 충돌 없음(한도 내) | 월 1,000 크레딧은 카드 없이 제공된다. 다만 크레딧 소진 시 요청이 멈추므로 검색 실패를 P3/P4로 보내는 처리가 필요하다. |
| Google Custom Search JSON API | **직접 충돌** | 신규 고객에게 닫혀 있어 무료 여부와 무관하게 새로 도입할 수 없다. 후보에서 제외해야 한다. |
| Naver 검색 API | 충돌 없음 | 하루 25,000회 무료. 유료 전환 조건은 이 페이지에 없어 `미확인`. |

## 5. 결정

2026-12-01 사용자 결정으로 **Naver·Exa·Tavily 3개를 동시 지원**한다. 사용자는 S7 옵션에서 1개를 선택하고 해당 제공자의 키를 입력한다. 단일 제공자 고정 권고는 폐기한다.

- Naver: 한국어 행정·공고·지역 문서용.
- Exa: 기술·학술·영문 고유명 질의용.
- Tavily: 중립·본문 추출·인용 대조용.

세 제공자의 실제 인용 일치율과 한국어 품질은 아직 측정하지 않았다. S7 선택 기본값은 사용자 결정으로 남긴다.

## 6. 미확인

- Brave Search API의 무료 플랜 정확한 쿼리 수, 카드 등록 요구, 한국어 결과 품질 — 공식 가격 페이지에서 확인하지 못했다.
- Tavily의 한국어 검색 품질과 1크레딧당 실제 검색 횟수 — 가격 페이지에 크레딧 소모 규칙이 요약만 있다.
- Naver 검색 API의 초당 호출 제한, 유료 전환 조건, 응답 `description`의 최대 길이 — 문서에서 확인하지 못했다.
- 각 제공자의 약관이 검색 결과 인용문을 앱 화면에 저장·표시하는 것을 허용하는지 — 약관 원문을 열지 않았다.
- 실제 응답 지연과 P2 경로의 25단어 인용 추출 성공률 — 측정하지 않았다.
- Exa의 한국어 검색 품질과 인용 원문 일치율.
- Naver·Exa·Tavily 세 제공자의 동일 질의 결과 비교.
