# 기관·기업 프레임워크 조사 (스트림 3)

조사일: 2026-11-21
수집 방식: `curl.exe`로 원문 URL 응답 확인(200). 본문 확인이 필요할 때는 원문 URL을 리더 프록시(r.jina.ai)로 1회 더 요청해 텍스트만 읽었다. 링크는 모두 원문이다.
표기 원칙: 문서에서 직접 읽은 사실만 적었다. 읽지 못한 항목은 `미확인`, 문서에 단계 번호가 없으면 `단계 미명시`로 적었다. 효능·비교 수치 표기는 쓰지 않았다.

## 요약표

| # | 기관·제품 | 출처 유형 | 학습 단계 번호 명시 | 원문 확인 |
|---|---|---|---|---|
| 1 | Khan Academy Khanmigo | 제품 기능(운영사 블로그) | 단계 미명시 | 200 |
| 2 | OpenAI ChatGPT Study Mode | 제품 기능 | 1~4단계 번호 명시 | 200 |
| 3 | Anthropic Claude for Education / Learning mode | 제품 기능 + 기관 가이드 | 1~4 번호 목록(원칙) | 200 |
| 4 | MIT Sloan (MIT Sloan Teaching & Learning Technologies) | 기관 가이드 | 1~6단계 번호 명시 | 200 |
| 5 | Duolingo Max | 제품 기능 | 단계 미명시 | 200 |
| 6 | UNESCO AI competency framework for students | 기관 가이드(국제기구) | 3수준 순서 명시(번호 없음) | 200 |
| 7 | Google Gemini (제품 문서) (카탈로그: T-EN-307) | 제품 기능 | 1~4단계 번호 명시 | 200 |
| 8 | Anki — Deck Options "Learning Steps" | 제품 문서(공식 매뉴얼) | 1~4단계(졸업 포함) 번호 명시 | 200 |
| 9 | OATutor — Hint Pathway | 오픈소스 제품 문서(README) | h1~h3 번호 명시 | 200 |
| 10 | JLPT(일본어능력시험) | 기관 가이드(공식 시험 수준 요약) | N5→N1 5수준 번호 명시 | 200 |

번호 또는 번호 붙은 단계·수준으로 **학습자 진행 순서**를 명시한 항목: 2, 8, 9, 10 (4건). 3번은 학습 행동 원칙 4개이지 진행 단계가 아니고, 4번은 교수자용 6단계, 7번은 모델 동작 파이프라인 4단계라 학습자 진행 단계로 세지 않았다.

---

## 1. Khan Academy — Khanmigo

1. **기관·제품명(원어)**: Khan Academy(칸 아카데미) / Khanmigo
2. **국가·소속**: 미국, 비영리 Khan Academy
3. **출처 유형**: 제품 기능(운영사 공식 블로그)
4. **원문 URL**: https://blog.khanacademy.org/khanmigos-first-chapter-changed-how-i-think-about-ai-a-note-from-sal-khan/
5. **문서·기능 명칭**: "Khanmigo's First Chapter Changed How I Think About AI: A note from Sal Khan"(2026-07-15 게시, 2026-08-27 수정)
6. **대상 사용자**: Khan Academy 연습 문제를 푸는 학생, 교사, 학군
7. **학습 단계 순서**: 단계 미명시. 문서는 통합 원칙 3개(1~3 번호)와 학교 현장 관찰을 서술할 뿐, 학습자 진행 단계를 번호로 제시하지 않는다.
8. **핵심 구성 요소**(문서 진술)
   - Khanmigo는 Khan Academy 연습 문제 안에 직접 내장되어, 학생이 풀고 있는 문제를 보고 함께 논의한다.
   - 정답을 건네는 대신 오류 가능 지점을 보여 주고 정답에 도달하도록 지원한다(문서 표현: "cognitive offloading"을 "cognitive onloading"으로 대체).
   - 차세대 도구에서는 Khanmigo가 학생에게 "어떻게 그 답에 이르렀는지, 생각을 설명"하도록 먼저 요청한다.
   - 독립 연습 중 즉각적·세부적 피드백을 담당하고, 교사는 소집단 개입과 동기 부여에 시간을 쓴다.
9. **문서에 적힌 설계 원칙**
   - 1) 오프로딩 대신 온로딩, 2) 애드온이 아닌 통합, 3) 교사 역량 확장(3개 번호 목록).
   - "scaffolding and feedback during independent practice"를 목적으로 명시.
   - 추론을 캐물음(probe reasoning), 논리적 오류에 반박, 교사 감독과 안전장치(guardrails) 병행을 서술.
10. **문서에 적힌 제한·주의**
    - 3년 전 첫 버전은 "많이 기대한 만큼 학생 학습을 바꾸지 못했다"고 운영자가 직접 서술.
    - AI는 표준(standards)에 정렬된 콘텐츠를 즉석 생성하는 데 능하지 않으며, 사람이 만든 콘텐츠와 결합하는 구성을 전제로 한다고 서술.
    - 시각 자료와 상호작용하는 기능은 데모 환경 밖에서는 아직 초기 단계라고 서술.
11. **확인 상태**: 본문 확인. 단, `https://www.khanmigo.ai/` 와 `https://www.khanacademy.org/khanmigo` 는 봇 차단(Client Challenge)으로 열람 불가였고, 지원 문서 `support.khanacademy.org` 는 403이었다.

## 2. OpenAI — ChatGPT Study Mode

1. **기관·제품명(원어)**: OpenAI / ChatGPT "Study Mode"
2. **국가·소속**: 미국, OpenAI
3. **출처 유형**: 제품 기능(공식 발표문)
4. **원문 URL**: https://openai.com/index/chatgpt-study-mode/
5. **문서·기능 명칭**: "ChatGPT Study Mode" 발표문(본문에 학습 계획 예시 대화 포함)
6. **대상 사용자**: 학습자(발표문 예시는 회계·확률·이산수학 학습 상황)
7. **학습 단계 순서**(문서 본문 예시에 번호로 제시)
   - 1. Quickly preview(핵심 개념 훑기)
   - 2. Review key terms(핵심 용어 확인 — 정의 제시가 아니라 퀴즈)
   - 3. Do a short application activity(짧은 적용 활동: 미니 시나리오, 학생이 용어 설명하기, 논리 퍼즐)
   - 4. Summarize + check understanding(정리 후 확인 질문)
   - 문서 예시는 장(chapter)별로 이 4단계를 반복하는 구성을 보여 준다.
8. **핵심 구성 요소**(문서 진술)
   - 학생이 먼저 답을 시도하게 하고("no need to be perfect"), 오답에는 힌트를 주고 재시도를 요청한다.
   - 용어 확인에서 "in your own words"로 자기 언어 설명을 요구한다.
   - 필요하면 도식/시각화를 제안하되, 먼저 학생이 계산 단계를 채우게 한다.
   - 대화 중 학습 계획을 학생에게 먼저 제시하고("Here's how I suggest we tackle it") 학생이 순서를 바꿀 수 있다.
9. **문서에 적힌 설계 원칙**
   - 정답 즉시 제공 대신 단계별 안내(scaffolding)와 확인 질문을 사용.
   - 학생의 현재 이해 수준을 질문으로 진단한 뒤 난이도를 조정(예: "assume I'm comfortable" 요청 수용).
   - 요약 단계에서 이해 여부를 다시 확인.
10. **문서에 적힌 제한·주의**: 발표문 본문에서 별도 제한 문구는 확인하지 못했다(미확인).
11. **확인 상태**: 본문 확인(200).

## 3. Anthropic — Claude for Education / Learning mode

1. **기관·제품명(원어)**: Anthropic / "Claude for Education", "Learning mode"
2. **국가·소속**: 미국, Anthropic PBC
3. **출처 유형**: 제품 기능 + 고등교육 기관 대상 안내(공식 발표문)
4. **원문 URL**: https://www.anthropic.com/news/introducing-claude-for-education
5. **문서·기능 명칭**: "Introducing Claude for Education"(2025-04-02 게시, 2026-10-14 수정)
6. **대상 사용자**: 고등교육기관의 학생·교수·행정직원
7. **학습 단계 순서**(문서의 번호 목록, 학습 행동 원칙 4개)
   - 1) Guiding rather than answering — "How would you approach this problem?"처럼 접근법을 되묻는다.
   - 2) Using Socratic questioning — "What evidence supports your conclusion?"처럼 근거를 캐묻는다.
   - 3) Emphasizing core concepts — 특정 문제 뒤의 기본 원리를 짚는다.
   - 4) Providing useful templates — 연구 논문·학습 가이드·개요용 구조화 형식을 제공한다.
   - 위 4개는 번호가 붙은 "행동 원칙" 목록이며, 학습자 진행 단계를 뜻하지는 않는다.
8. **핵심 구성 요소**(문서 진술)
   - Learning mode는 Projects(과제·주제별로 대화를 묶는 저장 공간) 안에서 동작한다.
   - 학생 예시: 인용이 포함된 문헌 검토 초안, 미적분 문제의 단계별 안내, 논지문(thesis statement) 제출 전 피드백.
   - 교수 예시: 학습성과에 정렬된 루브릭 작성, 에세이 개별 피드백, 난이도를 달리한 화학 방정식 생성.
   - 캠퍼스 전체 계약 사례: Northeastern University, LSE, Champlain College.
9. **문서에 적힌 설계 원칙**
   - "guides students' reasoning process rather than providing answers" — 답 제공이 아니라 사고 과정 안내.
   - 독립적 사고 개발을 목적으로 명시.
   - 기관 단위 보안·프라이버시 통제(enterprise-grade security and privacy controls)와 함께 제공.
10. **문서에 적힌 제한·주의**: Learning mode가 Projects 안에서만 동작한다는 범위 제약이 문서에 적혀 있다. 그 외 오용·한계 문구는 이 문서에서 확인하지 못했다(미확인).
11. **확인 상태**: 본문 확인(200).

## 4. MIT Sloan — "The AI-Ready Canvas Course: Six Steps"

1. **기관·제품명(원어)**: Massachusetts Institute of Technology, MIT Sloan Teaching & Learning Technologies(줄여 STS) / "The AI-Ready Canvas Course"
2. **국가·소속**: 미국, MIT Sloan
3. **출처 유형**: 기관 가이드(교수 지원 문서)
4. **원문 URL**: https://mitsloanedtech.mit.edu/2025/05/14/the-ai-ready-canvas-course-six-steps-to-future-proof-your-teaching/
5. **문서·기능 명칭**: "The AI-Ready Canvas Course: Six Steps to Future-Proof Your Teaching"(2025-05-14, 저자 Shallon Silvestrone·Anna Wright)
6. **대상 사용자**: MIT Sloan 교수진(Canvas 과목 운영자)
7. **학습 단계 순서**(문서의 6단계 번호)
   - 1. Align Course Details Consistently — 강의계획서·캘린더·과제 설명·공지의 정보 일치
   - 2. Structure Content with Proper Headings and Lists — 굵게 표시 대신 실제 제목 스타일(H1/H2/H3)과 목록 사용
   - 3. Create Descriptive, Meaningful Links — "click here" 대신 목적이 드러나는 링크 텍스트
   - 4. Leverage Canvas's Built-in Accessibility Tool — Accessibility Checker 사용
   - 5. Ensure Uploaded Files Are Properly Structured — 문서 제목 스타일, "Save as PDF"
   - 6. Make All Content Machine-Readable — 검색 가능한 PDF, 캡션·스크립트, 대체 텍스트
   - 각 단계는 "Identify Issue(s) / Action Plan(Quick Win·Sustainable Strategy) / Why This Matters"로 구성된다.
8. **핵심 구성 요소**(문서 진술)
   - 단계별 Quick Win 소요 시간 표기(15분, 15분, 10분, 10분, 20분, 20분).
   - AI가 참조하는 콘텐츠의 구조·명료성·접근성이 결과 정확도에 영향을 준다는 전제.
   - 참고문헌으로 CAST UDL Guidelines 3.0, Sweller(2011) 인지부하 이론을 인용.
9. **문서에 적힌 설계 원칙**
   - "This isn't about pursuing perfection" — 완벽이 아니라 한두 영역의 개선부터 시작.
   - 접근성과 기계가독성을 같은 목표로 묶어 서술(보조기기 사용자와 AI 도구가 동일한 구조에 의존).
   - "source of truth" 지정과 갱신 체크리스트 같은 지속 가능 전략 병행.
10. **문서에 적힌 제한·주의**
   - 표면적으로 정돈된 과목도 구조 문제를 가질 수 있다고 서술.
   - AI 도구의 정확도는 참조 콘텐츠의 구조·명료성·접근성에 크게 의존한다고 명시.
11. **확인 상태**: 본문 확인. 단, 같은 사이트 후속 요청은 Wordfence 503으로 차단되었고, 목록 페이지는 200이었다.

## 5. Duolingo — Duolingo Max

1. **기관·제품명(원어)**: Duolingo / "Duolingo Max"
2. **국가·소속**: 미국, Duolingo
3. **출처 유형**: 제품 기능(운영사 공식 블로그)
4. **원문 URL**: https://blog.duolingo.com/duolingo-max/
5. **문서·기능 명칭**: "Duolingo Max Uses OpenAI's GPT-4 For New Learning Features"(2023-03-14 게시, 이후 갱신)
6. **대상 사용자**: 언어 학습자(구독 tier 이용자)
7. **학습 단계 순서**: 단계 미명시. 문서는 기능 2종을 설명하고 학습 단계 순서를 번호로 제시하지 않는다.
8. **핵심 구성 요소**(문서 진술)
   - 현재 본문은 Duolingo Max의 새 기능을 **Video Call**과 **Roleplay** 두 가지로 설명한다.
   - Video Call: 학습 중인 언어로 캐릭터(Lily)와 실시간 대화, 다음 통화에서 이전 대화 내용을 기억, 통화 후 대화록(transcript) 확인.
   - Roleplay: 앱 내 캐릭터와 실세계 회화 연습, "Side Quests"로 경로 옆에 배치, XP 획득. 대화 후 응답의 정확성·복잡성에 대한 AI 피드백과 개선 팁 제공.
   - 사람이 시나리오와 대화 첫 메시지를 작성하고, AI 생성물을 상시 검토한다고 서술.
9. **문서에 적힌 설계 원칙**
   - 커리큘럼 전문가가 학습자 수준에 맞춰 시나리오를 설계하고 모델의 대화 방향을 지정.
   - 부정확한 응답은 길게 눌러 신고할 수 있고, 신고는 모델 개선에 사용된다고 서술.
10. **문서에 적힌 제한·주의**
   - 제공 범위: 188개국, iOS·Android. 영어 사용자의 스페인어·프랑스어·독일어·이탈리아어·포르투갈어 학습은 두 기능 모두, 일본어·한국어·중국어 학습은 Video Call만 이용 가능하다고 명시.
   - "Explain My Answer"는 현재 본문에서 설명되지 않고, 페이지 대표 이미지 설명(alt)에만 등장한다 → 기능 설명은 미확인.
11. **확인 상태**: 본문 확인(200). `https://www.duolingo.com/max` 는 앱 셸만 반환해 본문 열람 불가.

## 6. UNESCO — AI competency framework for students

1. **기관·제품명(원어)**: UNESCO(유네스코) / "AI competency framework for students"(학생용 AI 역량 프레임워크)
2. **국가·소속**: 국제기구(UNESCO), 저자 Miao Fengchun·Shiohira Kelly·Lao Natalie
3. **출처 유형**: 기관 가이드(국제기구 프레임워크)
4. **원문 URL**: https://www.unesco.org/en/articles/ai-competency-framework-students (전문: https://unesdoc.unesco.org/ark:/48223/pf0000391105_eng)
5. **문서·기능 명칭**: "AI competency framework for students"(2024-08-08 발간, 2026-01-16 최종 갱신)
6. **대상 사용자**: 교육과정 설계자·교육자(학습 목표를 공식 교육과정에 통합하려는 주체), 최종 대상은 학생
7. **학습 단계 순서**(문서의 3개 진행 수준, 순서대로 제시)
   - Understand
   - Apply
   - Create
   - 위 3수준은 순서가 있는 진행 단계로 제시되나, 문서 요약에는 1·2·3 번호가 붙지 않는다.
8. **핵심 구성 요소**(문서 진술)
   - 12개 역량(competencies)을 4개 영역(dimensions)에 배치.
   - 4개 영역: ① human-centred mindset ② Ethics of AI ③ AI techniques and applications ④ AI system design.
   - 교육과정 목표(curricular goals)와 영역별 교수법(domain-specific pedagogical methodologies)을 함께 제시.
9. **문서에 적힌 설계 원칙**
   - 학생을 "AI 공동 창작자(co-creators)이자 책임 있는 시민"으로 설정.
   - AI 해법에 대한 비판적 판단, AI 시대의 시민적 책임 인식, 평생 학습을 위한 기초 AI 지식, 포용적·지속가능한 AI 설계를 강조.
   - 목적: "responsible and creative citizens in the era of AI" 양성.
10. **문서에 적힌 제한·주의**: 요약 페이지에는 적용상 제한이나 금지 조항이 제시되지 않는다(전문 PDF는 미열람).
11. **확인 상태**: 요약 페이지 본문 확인(200). 전문 PDF(unesdoc)는 열람하지 않았다.

## 7. Google — Gemini 제품 문서

- 카탈로그 ID: T-EN-307

1. **기관·제품명(원어)**: Google / Gemini
2. **국가·소속**: 미국, Google
3. **출처 유형**: 제품 기능(제품 개요 문서)
4. **원문 URL**: https://gemini.google/overview/
5. **문서·기능 명칭**: Gemini 개요 페이지 내 "Gemini 작동 방식"(How Gemini works) 모달
6. **대상 사용자**: Gemini 앱 사용자
7. **학습 단계 순서**(문서의 4단계 번호)
   - 1 사전 학습(Pre-training)
   - 2 사후 학습(Post-training: SFT, RLHF)
   - 3 사용자 프롬프트에 대한 대답(검색 증강, 안전 확인, 응답 순위화)
   - 4 사람의 의견 및 평가
   - 위 4단계는 모델 동작 파이프라인이며, 학습자용 학습 단계가 아니다.
8. **핵심 구성 요소**(문서 진술)
   - 응답 생성 시 Google 검색·확장 프로그램·최근 업로드 파일 등 외부 소스를 사용(검색 증강).
   - 최종 표시 전 정책 준수 안전 확인을 거치고, 여러 후보 중 순위가 높은 버전을 표시.
   - 텍스트·이미지 출력에 SynthID 워터마크를 적용.
9. **문서에 적힌 설계 원칙**
   - 학습 데이터 품질과 필터링, 평가 데이터 제거, 단계적 학습(후반부에 도메인 데이터 가중).
   - 사람 평가자의 피드백을 사후 학습 과정에 반영.
10. **문서에 적힌 제한·주의**
   - LLM은 정보 데이터베이스도 결정론적 검색 시스템도 아니며, 같은 프롬프트에도 응답이 항상 같지 않다고 명시.
   - 사실성이 중요한 용도에는 적합하지 않다고 서술.
   - 검색 증강 과정의 여러 경로에서 오류가 발생할 수 있고, 생성 응답을 개별 도구 성능의 판단 기준으로 삼아서는 안 된다고 명시.
11. **확인 상태**: 본문 확인(200). Gemini "Guided Learning" 전용 문서 URL은 확인하지 못했다(미확인). `edu.google.com` 하위 AI 관련 경로 여러 개는 404였다.

## 8. Anki — Deck Options "Learning Steps"

1. **기관·제품명(원어)**: Anki / 문서 사이트 "Anki Docs"(저장소 `github.com/ankitects/anki` 참조)
2. **국가·소속**: 문서 사이트가 `github.com/ankitects/anki` 저장소를 링크한다. 법인 표기는 본문에서 확인하지 못했다(미확인).
3. **출처 유형**: 제품 문서(공식 매뉴얼)
4. **원문 URL**: https://docs.ankiweb.net/deck-options.html (절 앵커: https://docs.ankiweb.net/deck-options.html#learning-steps)
5. **문서·기능 명칭**: "Deck Options - Anki Docs" 내 "Learning Steps"·"Relearning Steps" 절
6. **대상 사용자**: 학습 카드의 단계·간격을 조정하는 Anki 사용자(학습자)
7. **학습 단계 순서**(문서 본문의 단계 표현과 지연 값 예시 `1m 10m 1d`)
   - 1) 첫 단계(예시 1분) — Again을 누르면 카드가 첫 단계로 되돌아간다("goes back to the first step").
   - 2) 다음 단계(예시 10분) — 1분 단계 뒤 Good을 누르면 "moves to the next step, and is shown again in 10 minutes".
   - 3) 다음 날 단계 — 10분 단계 뒤 Good을 누르면 "it is delayed until the next day".
   - 4) 졸업 — 다음 날 Good을 누르면 "it graduates and becomes a review card"가 되고 graduating interval 뒤에 다시 나온다.
   - 근거 URL: https://docs.ankiweb.net/deck-options.html#learning-steps (위 4단계는 같은 절의 bullet 4개와 예시 `1m 10m 1d`에 대응한다)
8. **핵심 구성 요소**(문서 진술)
   - Learning Steps: "Controls the number of learning repetitions, and the delay between them." 지연 값은 공백으로 구분해 입력한다.
   - Relearning Steps: 같은 구조를 "for lapsed cards"에 적용하며, Again으로 실패한 복습 카드가 relearning 단계를 거친 뒤 다시 review card가 된다.
   - Graduating interval: 학습 단계를 모두 통과한 카드가 다음에 나올 간격.
9. **문서에 적힌 설계 원칙**
   - Again = 첫 단계 복귀, Good = 다음 단계 진행이라는 두 버튼 규칙으로 단계 진행을 정의한다.
   - "learning steps"를 모두 통과한 상태를 "has graduated (that is, gone through all the learning steps)"로 부른다.
   - FSRS 사용 시 1일 이상의 (재)학습 단계는 쓰지 말라고 적고, 단계 수를 최소로 두라고 적는다.
10. **문서에 적힌 제한·주의**
    - `1m 10m 1d`는 문서가 든 예시이며, 실제 값은 덱 프리셋별 설정이다.
    - 같은 페이지가 프리셋 예시로 `1m 10m`(프리셋 1)과 `20m 2h`(프리셋 2)를 별도로 제시한다(값이 고정 기본값이 아님).
    - relearning 단계를 비우면 relearning을 건너뛰고 기본 1일 간격이 배정된다고 적는다.
11. **확인 상태**: 본문 확인. `curl.exe -sSL` 기준 최종 200(리다이렉트 308 → 200).

## 9. OATutor — Hint Pathway

1. **기관·제품명(원어)**: OATutor ("OATutor: An Open-source Adaptive Tutoring System") / 저장소 `CAHLR/OATutor`
2. **국가·소속**: OATutor Project(CAHLR). README가 `bse.berkeley.edu` 기사와 "UC Berkeley Math 1B" 과정을 링크·표기하나, 운영 주체의 법인 형태는 본문에서 확인하지 못했다(미확인).
3. **출처 유형**: 오픈소스 제품 문서(README)
4. **원문 URL**: https://github.com/CAHLR/OATutor (README 원문: https://raw.githubusercontent.com/CAHLR/OATutor/master/README.md)
5. **문서·기능 명칭**: README "Example Hint Pathway File"·"Hint Pathways"·"Supported Meta Tags" 절
6. **대상 사용자**: OATutor에서 문제를 푸는 학습자, 힌트 경로를 저작하는 콘텐츠 작성자
7. **학습 단계 순서**(힌트 경로 예시 `circle1a`의 배열 순서와 `dependencies`)
   - 1) `circle1a-h1` — `"type": "hint"`(텍스트만), `"dependencies": []`
   - 2) `circle1a-h2` — `"type": "scaffold"`, `"hintAnswer": ["20"]`, `"dependencies": [0]`
   - 3) `circle1a-h3` — `"type": "solution"`, `"dependencies": [1]`
   - 근거 URL: https://raw.githubusercontent.com/CAHLR/OATutor/master/README.md 의 "Example Hint Pathway File" 코드 블록(위 id·type·dependencies 값 그대로)
   - 문서는 도움 항목을 "hints which are purely textual and have no user input, or scaffolds which contain user input" 두 종류로 구분하고, 경로의 마지막 정답 포함 힌트를 "bottom-out hint"로 부른다.
8. **핵심 구성 요소**(문서 진술)
   - hint pathway: 한 step의 `tutoring` 폴더에 두는 JSON 배열(예: `circle1aDefaultPathway.json`).
   - meta tag: `unlockFirstHint`(첫 힌트 자동 펼침), `giveStuBottomHint`("last hint in the hint pathway that contains the answer"), `giveHintOnIncorrect`(오답 시 힌트 경로 진입).
   - 문제는 problem → step → hint pathway로 분해된다.
9. **문서에 적힌 설계 원칙**
   - 힌트를 한 번에 주지 않고 `dependencies`로 순서를 묶은 경로로 제시한다.
   - 스캐폴드는 사용자 입력을 요구하고, "scaffolds can contain help items themselves, except this is the deepest level of content"라고 깊이 한계를 둔다.
   - 콘텐츠는 OpenStax 교재 기반이며 CC BY 4.0로 배포되고, 각 hint·scaffold·problem의 저작 기관과 라이선스를 JSON에 적는다.
10. **문서에 적힌 제한·주의**
    - "Most content ... currently only contains one hint pathway (the `defaultPathway`)" — 경로가 하나뿐인 콘텐츠가 대부분이라고 적는다.
    - 추가 경로는 AB 테스트 목적으로 복수 생성할 수 있다고 적는다.
11. **확인 상태**: 본문 확인. 저장소 페이지 200, README 원문 200(`curl.exe -sSL`).

## 10. JLPT — 수준 요약(N1~N5)

1. **기관·제품명(원어)**: JLPT(Japanese-Language Proficiency Test, 日本語能力試験) / Japan Foundation·Japan Educational Exchanges and Services
2. **국가·소속**: 일본, Japan Foundation and Japan Educational Exchanges and Services(페이지 meta 표기)
3. **출처 유형**: 기관 가이드(공식 시험 수준 요약)
4. **원문 URL**: https://www.jlpt.jp/e/about/levelsummary.html
5. **문서·기능 명칭**: "N1-N5: Summary of Linguistic Competence Required for Each Level"
6. **대상 사용자**: 일본어 학습자(응시자)와 지도자
7. **학습 단계 순서**(문서 진술 그대로, 쉬운 쪽 → 어려운 쪽)
   - 1) N5 — "The easiest level is N5"
   - 2) N4
   - 3) N3 — "a bridging level between N1/N2 and N4/N5"
   - 4) N2
   - 5) N1 — "the most difficult level is N1"
   - 근거 URL: https://www.jlpt.jp/e/about/levelsummary.html — "There are five levels: N1, N2, N3, N4 and N5. The easiest level is N5 and the most difficult level is N1."
   - 참고: 페이지의 표는 N1→N5 순으로 배열되어 있고, 위 1~5는 문서가 밝힌 난이도 순서를 따른 것이다.
8. **핵심 구성 요소**(문서 진술)
   - 5개 수준. N4·N5는 "basic Japanese mainly learned in class", N1·N2는 "Japanese used in a broad range of scenes in actual everyday life".
   - 역량은 "language activities, such as Reading and Listening"로 표에 제시된다.
9. **문서에 적힌 설계 원칙**
   - 수준을 언어 활동(Reading·Listening) 기준으로 기술한다.
   - 표에 별도로 적지 않았지만 "Language Knowledge, such as Vocabulary and Grammar, is also required"라고 서술한다.
10. **문서에 적힌 제한·주의**: 이 페이지에는 교수법·학습 순서를 규정하는 문구가 없다(문서에 없음). 수준은 시험이 측정하는 언어 역량 기술이다.
11. **확인 상태**: 본문 확인(200).

---

## 확인 실패·미확인 목록

| 대상 | 시도한 URL | 결과 |
|---|---|---|
| Khanmigo 제품·지원 문서 | khanmigo.ai/teachers, khanacademy.org/khanmigo, support.khanacademy.org/… | 봇 차단(Client Challenge) / 403 |
| Harvard 대학 AI 지침 | provost.harvard.edu/guidance-teaching-generative-ai, huit.harvard.edu/ai | 403(봇 차단) |
| Stanford Teaching Commons AI 가이드 | teachingcommons.stanford.edu/teaching-guides/artificial-intelligence(-teaching-guides) | 404 |
| OECD AI in education | oecd.org/en/topics/sub-issues/ai-in-education.html | 403 |
| Google Gemini Guided Learning | blog.google/products/gemini/guided-learning 등 5개 추정 경로 | 404 — 정확한 URL 미확인 |
| Google for Education AI 리터러시 | edu.google.com/intl/ALL_us/ai/, /ai-literacy/, /gemini-for-education/ | 404 |
| Duolingo Max "Explain My Answer" 설명 | blog.duolingo.com/duolingo-max/ 본문 | 본문에 미기재(이미지 alt에만 등장) |
| 한국·중국·일본 대학 배포 가이드 | 대학별 정확한 URL을 확인하지 못함 | 미확인(추측 URL 생성하지 않음) |
| 검색엔진 보조 확인 | html.duckduckgo.com, lite.duckduckgo.com, bing.com | 캡차·무관 결과로 사용 불가 |
| Cornell LSC Cornell Note Taking System 5단계 | lsc.cornell.edu/how-to-study/taking-notes/cornell-note-taking-system/ | 200이나 본문에 5단계 목록 없음(Canvas 모듈·영상 링크만) → 항목 제외 |
| UNC Learning Center SQ3R | learningcenter.unc.edu/tips-and-tools/sq3r/ | 404 |
| BSCS 5E Instructional Model | bscs.org/resources/5e-instructional-model/ | 404 |
| LSU CAS Study Cycle | lsu.edu/cas/students/studysmarter/study-cycle.php | 404 |
| Lesley University 5E 설명 | lesley.edu/article/the-5e-model-of-teaching-explained | 응답 본문 없음(파일 미생성) |
| Council of Europe CEFR 수준 기술 | coe.int/en/web/common-european-framework-reference-languages/level-descriptions | 본문 미확인(스크립트·토큰만 수신) |
| Math Academy 단계 설명 | mathacademy.com/faq, mathacademy.com/how-our-ai-works | 200이나 학습 단계 번호 목록 없음 |
| ALEKS how it works | aleks.com/about_aleks/how_it_works | 본문 미확인 |
| StudyGS SQ3R | studygs.net/sq3r/ | 200, 5단계 명칭은 있으나 번호 목록 없음 + 민간 학습 가이드 사이트라 기관 항목에서 제외 |
| 검색 보조(Bing 경유) | bing.com/search?q=… | 결과 링크가 리다이렉트로 감싸져 대상 URL 확인 불가 |
| Jina 검색 API | s.jina.ai | 401 인증 필요 |
