# 07. 제품에 내장된 학습 루프 역설계 (Stream 4 · 제품)

조사일: 2026-11-21
범위: 학습 루프가 제품 동작 안에 들어 있는 서비스. 제품마다 ① 사용자 행동 순서 ② 시스템이 요구하는 입력 ③ 세션 후 남는 산출물 ④ 다음 세션으로 이어지는 상태를 기술한다.
효능 판정과 효능 수치는 다루지 않는다. 확인한 것은 제품의 동작 서술뿐이다.

## 0. 확인 방법과 표기 규칙

- 모든 링크는 이번 세션에서 `curl.exe`로 HTTP 응답을 확인한 것이다. 상태 코드는 각 제품 항목의 "출처" 줄에 적었다.
- 본문 대조는 원문 HTML을 그대로 읽는 대신, 같은 URL을 텍스트 렌더링 프록시(`https://r.jina.ai/<원문 URL>`)로 통과시켜 얻은 본문으로 했다. 인용한 문장은 원문 페이지의 문장이며, 링크는 원문 URL이다.
- `[원문 확인]` = 원문 페이지 본문에서 해당 동작 서술을 읽었다.
- `[미확인]` = 이번 세션에서 원문 대조를 하지 못했다. 추측으로 채우지 않았다.
- `[열람 불가]` = 봇 차단·과도 요청·404 로 원문을 받지 못했다. §13 에 시도한 URL과 응답을 그대로 적었다.
- 언어 제한 없음. 원어 명칭을 병기한다.

## 1. 요약표

| # | 제품 | 원어 명칭 | 행동 순서 | 요구 입력 | 산출물 | 세션 간 상태 | 출처 상태 |
|---|---|---|---|---|---|---|---|
| 1 | NotebookLM (Gemini Notebook) | NotebookLM | 확인 | 확인 | 확인 | 확인 | 200 |
| 2 | Claude Learning mode | Learning mode (Claude for Education) | 확인 | 확인 | 확인 | 확인 | 200 + 200 |
| 3 | Math Academy | Math Academy | 확인 | 확인 | 확인 | 확인 | 200 |
| 4 | RemNote | RemNote | 확인 | 확인 | 확인 | 확인 | 200 |
| 5 | Mochi | Mochi (mochi.cards) | 확인 | 확인 | 확인 | 확인 | 200 |
| 6 | Traverse | Traverse | 확인 | 확인 | 확인 | 확인 | 200 |
| 7 | Speak | Speak | 확인 | 확인 | 확인 | 확인 | 200 |
| 8 | Praktika | Praktika | 확인 | 확인 | 확인 | 확인 | 200 |
| 9 | 콴다 | 콴다 QANDA (Mathpresso) | 확인 | 확인 | 확인 | 부분 미확인 | 200 |
| 10 | 스터디서플리 | スタディサプリ (Recruit) | 확인 | 확인 | 부분 미확인 | 부분 미확인 | 200 |
| 11 | 심플클럽 | simpleclub (DE) | 확인 | 확인 | 확인 | 확인 | 200 |

비영어권 제품: 9(한국어), 10(일본어), 11(독일어).

---

## 2. NotebookLM (Google)

출처: https://support.google.com/notebooklm/answer/16212820 — 200 (최종 URL `https://support.google.com/gemininotebook/answer/16212820`, 문서 제목 "Generate Audio Overview in Gemini Notebook")

### 1) 사용자가 하는 행동 순서
1. 기존 노트북을 열거나 새 노트북을 만들어 소스를 업로드한다. `[원문 확인]` — "Open an existing notebook or create a new one and upload sources."
2. "Studio" 패널에서 "Audio Overview"를 선택한다. 생성은 백그라운드에서 진행되며 그동안 다른 아티팩트를 만들거나 다른 화면으로 이동할 수 있다. `[원문 확인]`
3. 생성 패널에서 형식을 고른다: Deep Dive(기본, 2인 대화), The Brief(1인, 2분 이내 요약), The Critique(2인 비평), The Debate(2인 토론). `[원문 확인]`
4. 언어를 고르고, 길이(Shorter/Default/Longer, Longer는 영어만)를 고르고, 특정 주제에 집중시키거나 난이도를 조정하는 프롬프트를 입력한다. `[원문 확인]`
5. 생성된 오디오를 들으면서 인용·소스 질의를 병행할 수 있다. `[원문 확인]`
6. 대화에 참여하려면 "Interactive mode"를 켜고 "Join"을 눌러, 호스트가 호출할 때 음성으로 질문한다. `[원문 확인]` (영어만 제공)
7. 이전 오디오는 Studio 패널에서 "Load"로 다시 불러오고, 3점 메뉴의 "View custom prompt"로 생성 당시 프롬프트를 확인한다. `[원문 확인]`

### 2) 시스템이 요구하는 입력
- 최소 1개의 업로드된 소스와 노트북에 대한 편집 권한. `[원문 확인]` — "To generate or delete an Audio Overview, you need edit access to a notebook."
- 형식·언어·길이 선택과 선택적 지시 프롬프트. `[원문 확인]`
- Interactive mode에서는 사용자의 음성 질문. `[원문 확인]`
- 소스 종류별 지원 범위와 개수 상한: `[미확인]`

### 3) 세션 후 남는 산출물
- 노트북에 귀속된 Audio Overview 아티팩트(재생·재로드 가능). `[원문 확인]`
- 다운로드한 오디오 파일. `[원문 확인]` — "To download the Audio Overview, select Download."
- 아티팩트 단위 공유 링크 또는 노트북 공유. `[원문 확인]`

### 4) 다음 세션으로 이어지는 상태
- 노트북 단위로 이전에 생성한 오디오가 남아 Studio 패널에서 Load 된다. `[원문 확인]` — "This is only applicable to notebooks that have previously generated Audio Overviews."
- 공유 범위(링크 공개/초대)와 아티팩트 접근 권한이 유지되고, 오디오를 삭제하면 기존 공유 링크가 무효가 된다. `[원문 확인]`
- 채팅 기록 보존 기간: `[미확인]`

---

## 3. Claude Learning mode (Anthropic)

출처:
- https://www.anthropic.com/news/introducing-claude-for-education — 200
- https://www.anthropic.com/news/projects — 200

### 1) 사용자가 하는 행동 순서
1. Claude for Education 환경에서 Projects(과제·주제별로 대화를 묶는 공간)를 만든다. `[원문 확인]` — Learning mode는 "works within Projects".
2. Learning mode에서 과제를 제시한다.
3. Claude가 답을 주는 대신 "How would you approach this problem?"처럼 접근법을 되묻는다. `[원문 확인]` — "Guiding rather than answering".
4. "What evidence supports your conclusion?" 같은 소크라테스식 질문에 사용자가 근거를 붙여 답한다. `[원문 확인]`
5. 문제 뒤의 핵심 개념 설명을 받고, 연구 논문·학습 가이드·개요용 구조 템플릿을 받아 채운다. `[원문 확인]` — "Providing useful templates".
6. 같은 Project 안에서 대화를 이어 가며 산출물을 다듬는다. `[원문 확인]`

### 2) 시스템이 요구하는 입력
- Project에 넣는 참고 자료(문서·코드·기록 등)와 Project 단위 custom instructions. `[원문 확인]`
- 사용자의 추론 과정·결론·근거 서술. `[원문 확인]`
- Learning mode의 켜고 끄는 위치와 UI 명칭: `[미확인]`

### 3) 세션 후 남는 산출물
- Project에 축적되는 대화와 Project 지식. `[원문 확인]`
- 템플릿에 따라 작성된 연구 논문 개요·학습 가이드·아웃라인. `[원문 확인]`
- Artifacts 창에 표시되는 문서·도표 등 생성물. `[원문 확인]`

### 4) 다음 세션으로 이어지는 상태
- Project가 "curated sets of knowledge and chat activity in one place"로 유지된다. `[원문 확인]`
- Project마다 200K 컨텍스트와 custom instructions가 붙는다. `[원문 확인]` — "Each project includes a 200K context window".
- Learning mode 세션별 대화가 Project 안에서 어떻게 구분되는지: `[미확인]`

---

## 4. Math Academy

출처: https://www.mathacademy.com/how-it-works — 200

### 1) 사용자가 하는 행동 순서
1. 적응형 진단 평가를 본다(30~45분 분량, 나눠서 응시 가능). `[원문 확인]`
2. 진단 결과로 배치·지식 그래프·맞춤 코스가 만들어진다. `[원문 확인]`
3. 진단 리포트를 받는다. `[원문 확인]`
4. 매일 제시되는 학습 태스크 중에서 고른다(주제·유형·XP가 다양). `[원문 확인]`
5. 레슨을 진행한다: 튜토리얼 → 완전히 풀린 예제 → 최대 5개 연습 문제, 연속 2문제를 맞히면 다음 예제로 넘어간다. `[원문 확인]`
6. 150 XP마다 퀴즈를 본다. 퀴즈 중에는 예제·레슨 참조가 안 되고, 틀린 주제는 즉시 복습 토픽으로 배정되며, 복습 후 선택 재응시가 가능하다. `[원문 확인]`
7. 리그·리더보드에서 주간 XP 경쟁을 한다(원치 않으면 opt out). `[원문 확인]`

### 2) 시스템이 요구하는 입력
- 진단 평가 응답. `[원문 확인]`
- 일일 XP 목표(일정에 따라 조정 가능). `[원문 확인]`
- 태스크 선택과 문제 풀이 응답. `[원문 확인]`
- 퀴즈 응답(시간 제한, Accommodations에서 조정 가능). `[원문 확인]`

### 3) 세션 후 남는 산출물
- 진단 리포트: 코스 배치 제안, XP 목표별 예상 완료일, 하위 코스의 결손 토픽, 토픽별 마스터리 수준, 평가 문항과 수행. `[원문 확인]`
- 태스크 완료 때마다 갱신되는 지식 그래프. `[원문 확인]` — "updating the student's knowledge graph upon the completion of each task"
- 누적 XP와 퀴즈 결과. `[원문 확인]`

### 4) 다음 세션으로 이어지는 상태
- 지식 그래프의 마스터리 수준과 스페이스드 리피티션 프로필이 누적된다. `[원문 확인]`
- 마스터한 토픽은 다음 태스크 해금에 반영된다. `[원문 확인]`
- 주간 리그는 매주 새로 시작하되 누적 XP는 유지된다. `[원문 확인]` — "students never lose their accumulated XP"

---

## 5. RemNote

출처: https://www.remnote.com/ — 200

### 1) 사용자가 하는 행동 순서
1. PDF·슬라이드·문서를 업로드하거나 빈 노트를 연다. `[원문 확인]` — "Upload a PDF. Master Study Materials."
2. 개요형 편집기에서 노트를 쓰거나, 태블릿에서 필기하고 텍스트로 변환한다. `[원문 확인]`
3. PDF·슬라이드에 하이라이트·드로잉·도형으로 주석을 단다. `[원문 확인]`
4. 노트 안에서 직접 카드를 만들거나, 노트·PDF·강의 트랜스크립트에서 AI로 카드·퀴즈를 생성한다. `[원문 확인]`
5. 시험 날짜를 설정하면 매일 무엇을 공부할지 스케줄이 제시된다. `[원문 확인]` — "Set your exam date and we'll tell you exactly what to study each day."
6. 간격 반복으로 카드를 복습하고, 카드에 붙은 AI 설명을 읽거나 AI 튜터에게 질문한다. `[원문 확인]`

### 2) 시스템이 요구하는 입력
- 원본 자료(PDF·PPT·Docs) 또는 직접 쓴 노트·필기. `[원문 확인]`
- 시험 날짜. `[원문 확인]`
- 카드(직접 작성 또는 AI 생성 후 수정). `[원문 확인]`

### 3) 세션 후 남는 산출물
- 노트와 주석이 붙은 PDF. `[원문 확인]`
- 플래시카드 덱(이미지 오클루전, Q/A, 빈칸 채우기, 목록, 클러스터 등). `[원문 확인]`
- 시험일 기준 개인 연습 스케줄. `[원문 확인]`

### 4) 다음 세션으로 이어지는 상태
- 데스크톱·모바일 앱 간 동기화로 노트와 카드가 이어진다. `[원문 확인]`
- 오프라인에서 작성한 노트는 재접속 시 동기화된다. `[원문 확인]`
- 시험일까지의 일일 스케줄이 카드 상태에 따라 다시 계산된다. `[원문 확인]` (알고리즘 세부는 `[미확인]`)

---

## 6. Mochi (mochi.cards)

출처:
- https://mochi.cards/ — 200
- https://mochi.cards/docs/ — 200

### 1) 사용자가 하는 행동 순서
1. Markdown으로 노트를 쓴다. `[원문 확인]` — "Take notes using Markdown".
2. 같은 워크스페이스에서 카드를 만들고, 템플릿으로 카드 생성을 빠르게 한다. `[원문 확인]`
3. 카드와 노트를 양방향 링크로 연결하고, 태그·필터·저장된 뷰로 정리한다. `[원문 확인]`
4. 간격 반복 리뷰로 복습한다. `[원문 확인]` — "Learn efficiently with spaced-repetition reviews".
5. 언어 학습이면 카드에서 사전 조회·자동 번역·TTS·이미지 검색을 쓴다. `[원문 확인]`

### 2) 시스템이 요구하는 입력
- Markdown 텍스트(노트·카드 본문). `[원문 확인]`
- 카드 템플릿과 태그·필터 정의. `[원문 확인]`
- 언어 학습 시 조회할 단어·문장. `[원문 확인]`

### 3) 세션 후 남는 산출물
- Markdown 노트와 그에 연결된 카드. `[원문 확인]`
- 태그·저장된 뷰로 구성된 정리 구조. `[원문 확인]`
- 백업·동기화된 데이터. `[원문 확인]` — "Back up and sync your data across devices"

### 4) 다음 세션으로 이어지는 상태
- 데이터가 기기에 로컬 저장되고, 온라인일 때 동기화된다. `[원문 확인]` — "Your data is stored safely on your device and syncs seamlessly when you're online."
- 리뷰 스케줄이 카드별로 누적된다. `[원문 확인]` (스케줄 계산 규칙은 `[미확인]`)

---

## 7. Traverse

출처: https://traverse.link/ — 200

### 1) 사용자가 하는 행동 순서
1. Create: 마인드맵에 아이디어·노트·자료를 쏟아붓고(brain dump), 노트를 묶고 색으로 지식 덩어리를 만든다. `[원문 확인]`
2. Connect: 맵에 연결선을 긋고, 노트에서 양방향 링크를 만들어 관계를 적는다. `[원문 확인]`
3. Consolidate: 항목마다 플래시카드를 만들고, 잊을 즈음에 리뷰하도록 간격 반복·능동 회상으로 복습한다. `[원문 확인]`
4. Share: 맵 링크를 동료에게 보낸다. `[원문 확인]`
5. 학습 대시보드에서 전체 마스터리·리뷰 스트릭·어려운 카드를 확인하고, 세션 시간을 계획한다. `[원문 확인]`

### 2) 시스템이 요구하는 입력
- 노트·자료 텍스트와 맵 구조(그룹·색). `[원문 확인]`
- 노트 간 연결 관계. `[원문 확인]`
- 카드로 만들 항목. `[원문 확인]`
- 기존 Anki 덱(임포트 시 스케줄 유지). `[원문 확인]`

### 3) 세션 후 남는 산출물
- 마인드맵과 원자적 노트. `[원문 확인]`
- 플래시카드와 그 리뷰 상태. `[원문 확인]`
- 대시보드 통계(마스터리, 스트릭, 어려운 카드). `[원문 확인]`
- 공유 링크. `[원문 확인]`

### 4) 다음 세션으로 이어지는 상태
- 맵이 시간이 지나며 누적·정교화된다. `[원문 확인]` — "Your maps become more valuable as your thoughts mature over time."
- 확대·검색으로 이전 사고 지점에서 이어서 작업한다. `[원문 확인]`
- 리뷰 스트릭과 카드별 마스터리 진행이 대시보드에 남는다. `[원문 확인]`

---

## 8. Speak

출처: https://www.speak.com/ — 200

### 1) 사용자가 하는 행동 순서
1. 웹에서 계정을 만들고 앱을 설치해 같은 계정으로 로그인하거나, 앱에서 바로 가입한다. `[원문 확인]`
2. 온보딩에서 배울 언어를 고른다(스페인어·프랑스어·한국어·일본어·이탈리아어·중국어 간체 등). `[원문 확인]`
3. Learn 단계: 원어민이 실제로 쓰는 표현·패턴을 레슨에서 배운다. `[원문 확인]`
4. Practice 단계: 같은 패턴을 새 상황에서 반복해 자동화한다. `[원문 확인]`
5. Apply 단계: Speak Tutor AI와 실제 주고받기 대화를 하고, 발음·표현에 대한 실시간 피드백을 받고, 필요하면 다시 시도한다. `[원문 확인]`
6. Premium Plus면 실수·학습 이력에서 생성된 맞춤 리뷰와 "Made for You" 레슨, 주제·상황을 정해 만드는 Speak Tutor 레슨을 쓴다. `[원문 확인]`

### 2) 시스템이 요구하는 입력
- 목표 언어 선택. `[원문 확인]`
- 실제 발화(말하기). `[원문 확인]` — "When you speak during a Speak lesson, the app listens and gives you immediate feedback"
- 레슨 내 응답과 대화 발화. `[원문 확인]`

### 3) 세션 후 남는 산출물
- 발음·표현 피드백 기록. `[원문 확인]`
- 실수 기반 맞춤 리뷰(Plus). `[원문 확인]`
- 스트릭·진도 추적. `[원문 확인]`

### 4) 다음 세션으로 이어지는 상태
- 학습 이력이 개인화에 반영된다. `[원문 확인]` — "After each lesson, Speak uses your mistakes and learning history to generate personalized review"
- 스트릭·리그·리마인더가 유지된다. `[원문 확인]`
- 레슨 단위 진도 저장 방식: `[미확인]`

---

## 9. Praktika

출처: https://praktika.ai/ — 200

### 1) 사용자가 하는 행동 순서
1. 튜터를 고른다(Tama·Skye·Noah 등). `[원문 확인]`
2. 모국어로 안내받으며 처음부터 대화를 시작한다. `[원문 확인]` — "Your tutor speaks in your native language and guides you through the process"
3. 목표·관심·속도에 맞춰 조정되는 개인 학습 계획을 따른다. `[원문 확인]`
4. 대화 중 즉각적이고 부드러운 교정(발음·문법·어휘)을 받고, 제시되는 자연스러운 표현·프롬프트를 쓴다. `[원문 확인]`
5. 주제를 정해 자유 대화를 한다. `[원문 확인]`
6. 교정 강도를 Soft/Balanced/Strict 중에서 고른다. `[원문 확인]`

### 2) 시스템이 요구하는 입력
- 모국어와 학습 목표. `[원문 확인]`
- 대화 발화 또는 텍스트. `[원문 확인]`
- 교정 톤·강도 설정. `[원문 확인]`

### 3) 세션 후 남는 산출물
- 메시지 단위 교정 피드백(오류 표시와 설명). `[원문 확인]` — 예: "Nerveus" is a misspelling, the correct word would be "nervous".
- 적응된 개인 학습 계획. `[원문 확인]`

### 4) 다음 세션으로 이어지는 상태
- 튜터가 사용자 맥락을 기억한다. `[원문 확인]` — "friends who remember your context"
- 학습 계획이 목표·속도에 맞춰 계속 적응한다. `[원문 확인]`
- 대화 이력의 보존 범위와 기간: `[미확인]`

---

## 10. 콴다 QANDA (Mathpresso, 한국)

출처: https://qanda.ai/ko — 200 (영문 진입점 https://qanda.ai/en 도 200)

### 1) 사용자가 하는 행동 순서
1. 모르는 문제를 촬영하면 자체 문자 인식 기술로 문제를 인식한다. `[원문 확인]`
2. 접근 전략부터 단계별 풀이 방법까지 제시된 풀이를 보며 스스로 푼다. `[원문 확인]`
3. 설명을 읽어도 모르면 선생님의 동영상 풀이·손풀이를 본다. `[원문 확인]`
4. 내 풀이를 찍어 올려 첨삭을 받는다. `[원문 확인]` — "나의 풀이를 찍어서 올리면 첨삭 받을 수 있어요."
5. 선생님 Q&A로 질문하고 맞춤형 풀이를 받는다. `[원문 확인]`
6. 시험 대비·필수 개념을 퀴즈로 만들어 외운다. `[원문 확인]`
7. 타이머로 순공시간을 기록한다. `[원문 확인]`

### 2) 시스템이 요구하는 입력
- 문제 이미지(촬영 또는 단말 저장 파일). `[원문 확인]`
- 내 풀이 이미지(첨삭용). `[원문 확인]`
- 질문 텍스트(선생님 Q&A). `[원문 확인]`
- 퀴즈로 만들 개념·범위. `[원문 확인]`

### 3) 세션 후 남는 산출물
- 문제별 풀이 열람 기록과 첨삭 결과. `[원문 확인]`
- 생성한 퀴즈. `[원문 확인]`
- 타이머로 누적된 순공시간 기록. `[원문 확인]`

### 4) 다음 세션으로 이어지는 상태
- 계정 단위로 퀴즈·타이머 기록이 남는다. `[원문 확인]` (앱 내 기능 서술 기준)
- 무료 일일 질문 수와 프리미엄 이용 범위가 계정 상태로 관리된다. `[원문 확인]`
- 학습 이력의 구체 보존 기간·기기 간 동기화 방식: `[미확인]`

---

## 11. 스터디서플리 / スタディサプリ (Recruit, 일본)

출처:
- https://studysapuri.jp/course/high/ — 200
- https://studysapuri.jp/ — 200

### 1) 사용자가 하는 행동 순서
1. 강의를 시청한다(7교과 26과목 4만 본). `[원문 확인]`
2. 모르는 문제를 스마트폰으로 촬영해 "教えてAI"(가르쳐줘 AI)에 넣는다. 저장된 이미지·파일도 읽는다. `[원문 확인]`
3. STEP1에서 촬영·인식이 끝나면, STEP2에서 AI가 정답 대신 "풀이법과 힌트"를 단계적으로 제시한다. `[원문 확인]`
4. STEP3에서 추가 질문·대화로 막힌 부분을 이어서 묻는다. `[원문 확인]`
5. 다시 프로 강사의 강의로 돌아가 본질 이해를 보충한다. `[원문 확인]`
6. 앱이면 마이페이지 → 설정 → 기타 설정 → "教えてAI"를 켜서 기능을 활성화한다(웹은 프로필 → 프로필 → 해당 항목). `[원문 확인]`

### 2) 시스템이 요구하는 입력
- 문제 이미지(촬영 또는 저장 파일). `[원문 확인]`
- 추가 질문 텍스트. `[원문 확인]`
- 학년 설정(고1 이상에서만 사용 가능). `[원문 확인]`
- 기능 on/off 설정. `[원문 확인]`

### 3) 세션 후 남는 산출물
- AI가 제시한 풀이법·힌트와 추가 질의 응답. `[원문 확인]`
- 강의 시청 진도. `[원문 확인]` (진도 화면의 세부 사양은 `[미확인]`)

### 4) 다음 세션으로 이어지는 상태
- 로그인 계정에 학습 상태가 붙는다. `[원문 확인]` (로그인 후 기능 노출 서술 기준)
- 教えてAI는 이용 횟수에 따라 일시 제한이 걸리고 매주 월요일에 해제된다. `[원문 확인]`
- 학년·코스 변경 시 이력 이전 방식: `[미확인]`

---

## 12. 심플클럽 / simpleclub (독일)

출처: https://simpleclub.com/ — 200

### 1) 사용자가 하는 행동 순서
1. AI Co-Pilot이 학습 계획(Lernplan)을 만들고, 기업 문서를 디지털화해 학습 자료로 바꾼다. `[원문 확인]` — "Erstellt Lernpläne, digitalisiert Firmendokumente"
2. 직업학교(IHK) 교육과정 기준 콘텐츠와 시험 준비·모의고사(GAP 1·GAP 2)로 학습한다. `[원문 확인]`
3. 학습 중 AI 튜터에게 질문해 설명·요약을 받고 스스로 시험해 본다. `[원문 확인]`
4. 자유서술(Freitext) 과제를 제출하면 AI 튜터가 자동 채점하고 개인화 피드백을 준다. `[원문 확인]`
5. 교육 담당자(Ausbilder)는 학습 계획을 배정하고 개인별 진도를 조회한다. `[원문 확인]`
6. 회사 자체 콘텐츠는 Content-Creator로 업로드·생성·공유한다. `[원문 확인]`

### 2) 시스템이 요구하는 입력
- 학습 목표·기업 문서·기존 콘텐츠. `[원문 확인]`
- 학습자 질문. `[원문 확인]`
- 자유서술 답안. `[원문 확인]`

### 3) 세션 후 남는 산출물
- Lernplan(학습 계획). `[원문 확인]`
- 인터랙티브 학습 콘텐츠로 변환된 자료. `[원문 확인]`
- 자동 채점 결과와 개인화 피드백. `[원문 확인]`
- 교육 담당자가 보는 진도 기록. `[원문 확인]`

### 4) 다음 세션으로 이어지는 상태
- 학습관리(Lernmanagement) 아래에서 배정된 계획과 개인 진도가 유지된다. `[원문 확인]`
- 조직 단위 계정에서 콘텐츠와 진도가 공유된다. `[원문 확인]`
- 개인 학습자용 앱과 기업용 플랫폼의 계정 이전: `[미확인]`

---

## 13. 열람 불가·미확인으로 남긴 대상

아래는 이번 세션에서 시도한 URL과 실제 응답이다. 대체 출처를 1개 이상 시도했고, 그 뒤에도 본문을 받지 못해 항목으로 세우지 않았다.

| 대상 | 시도 URL | 응답 | 결과 |
|---|---|---|---|
| ChatGPT Study Mode | https://openai.com/index/study-mode/ | 404 | 원문 없음 |
| ChatGPT Study Mode | https://openai.com/index/introducing-study-mode/ | 404 | 원문 없음 |
| ChatGPT Study Mode | https://help.openai.com/en/articles/study-mode | 404 | 원문 없음 |
| ChatGPT Study Mode | https://help.openai.com/en/articles/11780234 | 404 | 원문 없음 |
| ChatGPT Study Mode | https://help.openai.com/sitemap.xml | 200 이지만 SPA 404 페이지 | URL 목록 없음 |
| Gemini Guided Learning | https://blog.google/products/gemini/guided-learning/ | 404 | 원문 없음 |
| Gemini Guided Learning | https://blog.google/products/gemini/ | 200 | 허브에 해당 문서 링크 없음 |
| Quizlet Q-Chat | https://help.quizlet.com/hc/en-us/articles/13225650844293 | 403 | 열람 불가(봇 차단) |
| Perplexity 학습 모드 | https://www.perplexity.ai/hub/blog | 403 | 열람 불가(봇 차단) |
| DeepWiki | https://deepwiki.com/ | 429 (Vercel Security Checkpoint) | 열람 불가(봇 차단) |
| RemNote 기능 문서 | https://www.remnote.com/features/spaced-repetition | 404 | 해당 경로 없음(제품 홈으로 대체) |
| Speak 기능 문서 | https://www.speak.com/how-it-works | 404 | 해당 경로 없음(제품 홈으로 대체) |

ChatGPT Study Mode 와 Gemini Guided Learning 은 이번 세션에서 1차 문서 본문을 확보하지 못해 `미확인`으로 둔다. 제품 존재·명칭·절차를 이 문서에서 서술하지 않는다.

## 14. 남은 빈칸

- NotebookLM 의 소스 종류·개수 상한과 채팅 기록 보존 기간.
- Claude Learning mode 의 UI 진입 위치와 Project 내 세션 구분.
- Math Academy 진단 리포트의 실제 서식.
- RemNote 스케줄 계산 규칙.
- Mochi 리뷰 스케줄 계산 규칙.
- Speak 레슨 진도 저장 단위.
- Praktika 대화 이력 보존 범위.
- QANDA 학습 이력 보존 기간.
- スタディサプリ 시청 진도 화면 사양.
- simpleclub 개인용/기업용 계정 이전.
