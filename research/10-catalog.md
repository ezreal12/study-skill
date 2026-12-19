# 10 · 통합 카탈로그 (Catalog)

- 역할: w1~w8 산출물을 스트림별로 병합한 **최종 항목 목록**. 통합 담당 w9 작성, 2026-11-21.
- 원본 스트림 파일(`00`, `02`~`09`)은 수정하지 않았다. 이 파일이 유일한 병합본이다.
- 기록 범위: 존재·명칭·절차·출처. 어떤 기법이 학습에 얼마나 기여하는지는 이 문서의 범위가 아니다.
- 모든 값은 스트림 파일이 실제로 확인한 내용만 옮겼다. 스트림이 `미확인`으로 남긴 값은 여기서도 `미확인`이다.
- 금지어 기준: `research/rules/forbidden-terms.txt` 6개 단어를 쓰지 않았다.
- 링크 표기: `확인`=스트림 워커가 `curl.exe` 로 응답을 받고 값을 읽음, `미확인`=응답 미확보 또는 본문 미대조, `열람 불가(봇 차단)`=403·429·캡차, `열람 불가(유료·로그인)`=구독·로그인 필요.

## 0. 읽는 법

### 0-1. 12필드 양식

항목 1건은 아래 12줄을 모두 채운다. 값이 없으면 빈칸이 아니라 `미확인`을 적는다(`00-index.md` §5). 12번 필드는 이번 개정에서 추가한 출처 채널 추적용이다.

| # | 필드 | 이 문서에서의 처리 |
|---|---|---|
| 1 | 방법 이름 | 원어 명칭 + 한국어/로마자 병기 + 별칭 |
| 2 | 출처 유형 | 학술논문 / 프리프린트 / 단행본 / 교육기관 자료 / 표준·특허 / 업체 공식 문서 / 커뮤니티 원게시물 / 영상·강의 |
| 3 | 제안자·배포처 | 개인·기관·기업명. 익명은 `미확인` |
| 4 | 한 줄 정의 | 원문 인용 + 번역. 인용 대상이 제목뿐이면 그 사실을 함께 적는다 |
| 5 | 사용자 절차 | 번호 3단계 이상. 원문에 없는 단계는 `(재구성)` 표기 |
| 6 | LLM 역할 | 절차 안에서 LLM이 하는 일. 미사용 원형은 `원형은 LLM 미사용` |
| 7 | 산출물 | 사용자가 남기는 것 |
| 8 | 필요 입력 | 시작에 필요한 자료·도구·권한 |
| 9 | 원문 링크 | 1차 출처 URL + 확인 상태 |
| 10 | 확산 근거 | 관찰 가능한 사실만(재인용·번역서·기관 채택·다국어 사용) |
| 11 | 발행일 | 연·월(일). 불명은 `미확인` |
| 12 | 출처 채널 | `01-channels.md` §1 의 채널 ID 1개. 항목을 수집·검증한 채널. 항목 합계와 채널별 합계가 같도록 항목당 1개만 적는다 |

### 0-2. 식별자 규칙

`T-<언어권>-<3자리>`. 언어권 코드: EN·KO·ZH·JA·ES·DE·PT. 블록 번호로 출처 스트림을 구분한다.

| 블록 | 범위 | 출처 스트림 |
|---|---|---|
| 001~009 | 영어권 실무·커뮤니티 | `04-practitioner-en.md` (원 식별자 유지) |
| 101~114 | 영어권 학술 | `02-academic-en.md` |
| 201~203 / ZH 201~203 | 비영어권 실무·커뮤니티 | `05-practitioner-nonen.md` |
| 101~102 / KO 101~102 | 비영어권 학술 | `03-academic-nonen.md` |
| 301~307 | 기관·국제기구 | `06-institutions.md` |
| 401 | 제품 내장 루프 | `07-products.md` |
| 501~516 | 명칭 계보(LLM 추론·조사 계열) | `08-naming-lineage.md`, `09-adaptive.md` |
| 601 | 전통기법 부록 | `01-channels.md`, `08-naming-lineage.md` |
| 9xx | 라운드2 보강·누락분 병합 | `05-practitioner-nonen.md`, `06-institutions.md`, `08-naming-lineage.md` |

### 0-3. 병합 규칙

1. **같은 기법의 다른 이름은 1건으로 센다.** 병합 판단은 `08-naming-lineage.md` §1 동의어 대응표를 기준으로 했고, 병합한 사실은 각 항목末尾 각주와 §8 병합 대장에 남겼다.
2. **`08`의 17행 중 다른 언어권 통칭이 `미확인`인 15행은 동의어 쌍으로 세지 않았다.** 그 15건은 "원어 명칭 1건"으로만 항목화하고, 통칭 칸은 `미확인`으로 옮겼다.
3. **2차 자료(위키백과)만 있는 것은 항목으로 승격하지 않았다.** 부록 B에 `미확인 후보`로 분리했다.
4. **전통기법(LLM 미사용) 태그 항목은 부록 A로 분리했다.** 본문 항목 수에 포함해 세되, 별도 절에 둔다.

### 0-4. 필드 4(정의 인용)의 한계 — 먼저 밝힘

- `02-academic-en.md` 유래 14건은 스트림 워커가 **논문 초록 요약만 확인하고 정의 문장을 직접 인용하지 않았다.** 따라서 이 14건의 필드 4는 "논문 제목 원문 인용 + 정의 문장 인용 미확보"로 적었다. 제목은 스트림이 확인한 문자열이다.
- `08-naming-lineage.md` 유래 15건은 API 메타데이터(제목·저자·등록일)만 대조했고 본문 인용이 없다. 필드 4는 `미확인`(정의 문장 미확보)으로 적었다.
- 나머지 항목(04·05·06·07·09 유래)은 스트림이 본문에서 확인한 문장을 그대로 옮겼다.

### 0-5. 항목 수

| 구분 | 건수 |
|---|---|
| 본문 1~7부 | 65 |
| 부록 A 전통기법(LLM 미사용) | 3 |
| **라운드1 소계** | **68** |
| 라운드2 보강 | 7 |
| `05` 누락분 병합 | 3 |
| **카탈로그 합계(라운드1·2)** | **78** |
| wave 1 신규(권위 소스 1인칭) | 16 |
| **새 총계** | **94** |
| 부록 B 미확인 후보(항목 아님, 집계 제외) | 8 |

---

## 1부. 영어권 학술 문헌 (14건)

출처: `02-academic-en.md`. 모든 링크는 arXiv abs 페이지 200 확인(2026-11-21). 학회 proceedings HTML·DOI 해소 페이지는 열지 않아 `미확인`.

### T-EN-101 · Prompting Large Language Models With the Socratic Method

1. **방법 이름**: Prompting Large Language Models With the Socratic Method (소크라테스 방법 프롬프트 택소노미). 하위 6기법: definition / elenchus / dialectic / maieutics / generalization / counterfactual reasoning
2. **출처 유형**: 학술논문
3. **제안자·배포처**: Edward Y. Chang
4. **한 줄 정의**: `"Prompting Large Language Models With the Socratic Method"`(논문 제목 원문) — 번역: "대규모 언어모델을 소크라테스 방법으로 프롬프팅하기". 정의 문장 원문 인용은 미확보(스트림이 초록 요약만 확인).
5. **사용자 절차**(재구성): ① 대화 목표·사용자 의도를 한 문단으로 먼저 적어 모델에 전달한다. ② 여섯 기법 중 이번 턴에 쓸 하나를 고른다. ③ 그 기법의 발화 형식을 프롬프트에 명시하고 답과 근거를 함께 요구한다. ④ 답이 목표에서 벗어나면 다른 기법으로 다음 턴을 구성한다.
6. **LLM 역할**: 선택된 기법의 발화 형식(정의 요구·반례 제시·대립 관점 대조·질문으로 유도 등)으로 응답하고 근거를 요구한다.
7. **산출물**: 기법별 질문·반례·정의 요구가 담긴 대화 기록.
8. **필요 입력**: 과제 목표와 사용자 의도 서술, 선택할 기법, (선택) 예시 대화.
9. **원문 링크**: https://arxiv.org/abs/2303.08769 — 확인(200)
10. **확산 근거**: `08-naming-lineage.md` §2에서 OpenAI study mode·Claude Learning mode의 계보 근거로 소크라테스 문답이 인용됨. 학회 proceedings HTML은 미확인.
11. **발행일**: 2023 (CCWC 2023; arXiv 등록 2023-03)
12. **출처 채널**: EN-1

### T-EN-102 · SPL (Socratic Playground for Learning)

1. **방법 이름**: SPL: A Socratic Playground for Learning Powered by Large Language Model (소크라테스 놀이터)
2. **출처 유형**: 프리프린트
3. **제안자·배포처**: Liang Zhang, Jionghao Lin, Ziyi Kuang, Sheng Xu, Xiangen Hu
4. **한 줄 정의**: `"SPL: A Socratic Playground for Learning Powered by Large Language Model"`(논문 제목 원문) — 번역: "대규모 언어모델로 구동되는 학습용 소크라테스 놀이터". 정의 문장 인용 미확보.
5. **사용자 절차**(재구성): ① 학습 주제·과제·학습자 수준을 시나리오로 서술한다. ② 시스템 프롬프트에 튜터 역할과 정답 직접 제시 금지를 명시한다. ③ 학습자 발화마다 정답 대신 상위 질문으로 응답하게 한다. ④ 대화가 막히면 시나리오를 더 작은 단계로 쪼개 새 세션을 시작한다. ⑤ 세션 로그에서 유도가 끊긴 지점을 검토한다.
6. **LLM 역할**: 시나리오 생성과 다중 턴 소크라테스 튜터링 대화 운영. 정답 미제시가 대화 규칙.
7. **산출물**: 다중 턴 튜터링 대화 로그.
8. **필요 입력**: 학습 주제·수준, 튜터 역할 시스템 프롬프트, (파일럿 과제는 에세이 작성).
9. **원문 링크**: https://arxiv.org/abs/2406.13919 — 확인(200)
10. **확산 근거**: 2024년 arXiv 프리프린트(v4). 시스템 프롬프트 원문은 abs 페이지에서 미확인.
11. **발행일**: 2024 (v4 2024-09-25)
12. **출처 채널**: EN-1

### T-EN-103 · SocraticLLM / SocraticMATH

1. **방법 이름**: SocraticLLM / SocraticMATH (Boosting Large Language Models with Socratic Method for Conversational Mathematics Teaching)
2. **출처 유형**: 학술논문
3. **제안자·배포처**: Yuyang Ding, Hanglei Hu, Jie Zhou, Qin Chen, Bo Jiang, Liang He
4. **한 줄 정의**: `"Boosting Large Language Models with Socratic Method for Conversational Mathematics Teaching"`(논문 제목 원문) — 번역: "대화형 수학 교수를 위해 대규모 언어모델에 소크라테스 방법을 더하기". 정의 문장 인용 미확보.
5. **사용자 절차**: ① 문제 텍스트와 필요한 추가 지식(정의·공식)을 함께 준비한다. ② 학습자 풀이를 받아 review 단계로 맞은 지점을 짚는다. ③ guidance/heuristic 단계로 다음 한 걸음을 학습자가 말하게 한다. ④ 틀린 지점만 rectification으로 교정한다. ⑤ summarization으로 확정 내용을 정리한다.
6. **LLM 역할**: 지식 보강 LLM이 review / guidance·heuristic / rectification / summarization 네 기능으로 응답.
7. **산출물**: 소크라테스식 교수 대화 기록, 단계별 교정 내역.
8. **필요 입력**: 문제, 추가 지식, 학습자 현재 풀이.
9. **원문 링크**: https://arxiv.org/abs/2407.17349 — 확인(200)
10. **확산 근거**: CIKM 2024 채택(`arxiv:comment`). 코드·데이터 저장소 안내(ECNU-ICALK/SocraticMath)는 열지 않아 미확인.
11. **발행일**: 2024 (CIKM 2024)
12. **출처 채널**: EN-1

### T-EN-104 · Socratic Question Generation with DPO

1. **방법 이름**: Improving Socratic Question Generation using Data Augmentation and Preference Optimization (데이터 증강 + 선호 최적화 기반 소크라테스 질문 생성)
2. **출처 유형**: 학술논문
3. **제안자·배포처**: Nischal Ashok Kumar, Andrew Lan
4. **한 줄 정의**: `"Improving Socratic Question Generation using Data Augmentation and Preference Optimization"`(논문 제목 원문) — 번역: "데이터 증강과 선호 최적화로 소크라테스 질문 생성 개선하기". 정의 문장 인용 미확보.
5. **사용자 절차**: ① 정상 소크라테스 질문 예시를 모은다. ② 세 가지 무효 변형(정답 노출 / 무관 / 시기상조)을 만들어 비선호 쌍을 만든다. ③ 선호 쌍으로 DPO 학습을 한다. ④ 생성 질문을 세 무효 유형으로 재검사하고 걸러진 것은 재생성한다.
6. **LLM 역할**: 소크라테스 질문 생성기. 학습 단계에서는 정답 질문을 무효 질문보다 선호하도록 조정.
7. **산출물**: 검사를 통과한 소크라테스 질문 목록, 선호 쌍 데이터셋.
8. **필요 입력**: 질문 예시 데이터, 학습 가능한 오픈 모델, (대상 과목은 학생 코드 디버깅).
9. **원문 링크**: https://arxiv.org/abs/2403.00199 — 확인(200)
10. **확산 근거**: BEA Workshop(NAACL 2024 연계) 채택(`arxiv:comment`). 원본 질문 데이터셋 출처·규모는 미확인.
11. **발행일**: 2024 (BEA 2024)
12. **출처 채널**: EN-1

### T-EN-105 · SOCRATIC QUESTIONING (재귀적 하위 질문 분해)

1. **방법 이름**: SOCRATIC QUESTIONING: Recursive Thinking with Large Language Models (소크라테스식 질문·재귀적 사고)
2. **출처 유형**: 학술논문
3. **제안자·배포처**: Jingyuan Qi, Zhiyang Xu, Ying Shen, Minqian Liu, Di Jin, Qifan Wang, Lifu Huang
4. **한 줄 정의**: `"SOCRATIC QUESTIONING: Recursive Thinking with Large Language Models"`(논문 제목 원문) — 번역: "소크라테스식 질문: 대규모 언어모델로 하는 재귀적 사고". 정의 문장 인용 미확보.
5. **사용자 절차**: ① 풀리지 않는 원 질문을 적고 "먼저 무엇을 알아야 하는가"를 물어 하위 질문을 만든다. ② 하위 질문에 답하고, 또 나뉘면 다시 쪼갠다. ③ 원 질문에 답할 만큼 정보가 모였는지 판정하고 부족하면 1~2단계를 반복한다. ④ 하위 답을 통합해 최종 답을 쓴다.
6. **LLM 역할**: 질문 분해·하위 질문 자기 응답·정보 충분성 판정·답 통합.
7. **산출물**: 하위 질문 트리와 통합 답.
8. **필요 입력**: 원 질문 1개, 반복 상한 설정(세부 값 미확인).
9. **원문 링크**: https://arxiv.org/abs/2305.14999 — 확인(200)
10. **확산 근거**: ACL 2023 main 채택(`arxiv:comment`). 이 기법은 추론 문제 해결 절차이며 교수 대화 설계가 아니다(스트림 명시).
11. **발행일**: 2023 (ACL 2023)
12. **출처 채널**: EN-1

### T-EN-106 · MathDial (teacher move 택소노미)

1. **방법 이름**: MathDial: A Dialogue Tutoring Dataset with Rich Pedagogical Properties Grounded in Math Reasoning Problems / teacher move 택소노미
2. **출처 유형**: 학술논문
3. **제안자·배포처**: Jakub Macina, Nico Daheim, Sankalan Pal Chowdhury, Tanmay Sinha, Manu Kapur, Iryna Gurevych, Mrinmaya Sachan
4. **한 줄 정의**: `"MathDial: A Dialogue Tutoring Dataset with Rich Pedagogical Properties Grounded in Math Reasoning Problems"`(논문 제목 원문) — 번역: "수학 추론 문제에 근거한 교수적 속성을 갖춘 대화 튜터링 데이터셋". 정의 문장 인용 미확보.
5. **사용자 절차**: ① 다단계 문제와 흔한 오답·오개념 하나를 정한다. ② LLM에 "그 오개념을 가진 학생" 역할을 준다. ③ 교사는 정답을 말하지 않고 teacher move 라벨을 의식해 스캐폴딩 질문을 던진다. ④ 각 발화에 화행 라벨을 붙이고 대화 끝에 "스스로 풀었는지 / 정답을 노출했는지"를 기록한다. ⑤ 이 기록을 튜터 모델 학습·평가에 쓴다.
6. **LLM 역할**: 학생 오류를 재현하는 대화 상대역. 교사 역할은 사람 또는 튜터 모델.
7. **산출물**: `Persona: (dialog_act) text` 형식 대화, 오답·프로필·오개념·정답 도달 여부 주석.
8. **필요 입력**: 다단계 문제, 학생 오답·오개념 정의, (데이터 규모 2,861개 대화는 README 기준).
9. **원문 링크**: https://arxiv.org/abs/2305.14536 — 확인(200). 공식 저장소 README도 200.
10. **확산 근거**: Findings of EMNLP 2023, pages 5602–5621(공식 저장소 인용문). 데이터 라이선스 CC BY 4.0(README).
11. **발행일**: 2023 (EMNLP 2023 Findings)
12. **출처 채널**: EN-1

### T-EN-107 · TeachYou / AlgoBo (teachable agent)

1. **방법 이름**: TeachYou / AlgoBo — Teach AI How to Code: Using Large Language Models as Teachable Agents for Programming Education (학습자가 LLM을 가르치는 환경)
2. **출처 유형**: 학술논문
3. **제안자·배포처**: Hyoungwook Jin, Seonghee Lee, Hyungyu Shin, Juho Kim
4. **한 줄 정의**: `"Teach AI How to Code: Using Large Language Models as Teachable Agents for Programming Education"`(논문 제목 원문) — 번역: "AI에게 코딩을 가르치기: 프로그래밍 교육에서 대규모 언어모델을 가르침받는 에이전트로 쓰기". 정의 문장 인용 미확보.
5. **사용자 절차**: ① 학습할 개념·알고리즘과 설명 범위를 정한다. ② 튜티 프롬프트에 "모르는 상태"와 재현할 오개념을 지정한다(지식 억제). ③ 학습자가 튜티에게 개념을 설명한다. ④ 튜티가 "왜·어떻게" 질문으로 되묻는다. ⑤ 학습자가 답을 보완하고 막힌 지점을 자기 지식 공백으로 기록한다.
6. **LLM 역할**: 지식이 제한된 튜티 역할. 질문으로 학습자의 설명을 캐묻는다.
7. **산출물**: 교수 대화 기록, 학습자 지식 공백 목록.
8. **필요 입력**: 개념·알고리즘, 지식 억제 프롬프트, 학습자 설명.
9. **원문 링크**: https://arxiv.org/abs/2309.14534 — 확인(200). DOI https://doi.org/10.1145/3613904.3642349 — 미확인(해소 페이지 미열람)
10. **확산 근거**: CHI 2024(`arxiv:doi`). 지식 억제 프롬프트 문자열은 abs 페이지에서 미확인.
11. **발행일**: 2024 (CHI 2024)
12. **출처 채널**: EN-1

### T-EN-108 · Ruffle&Riley

1. **방법 이름**: Ruffle&Riley: Insights from Designing and Evaluating a Large Language Model-Based Conversational Tutoring System (러플앤라일리)
2. **출처 유형**: 프리프린트
3. **제안자·배포처**: Robin Schmucker, Meng Xia, Amos Azaria, Tom Mitchell
4. **한 줄 정의**: `"Ruffle&Riley: Insights from Designing and Evaluating a Large Language Model-Based Conversational Tutoring System"`(논문 제목 원문) — 번역: "러플앤라일리: 대규모 언어모델 기반 대화형 튜터링 시스템의 설계와 평가에서 얻은 통찰". 정의 문장 인용 미확보.
5. **사용자 절차**: ① 수업 자료로 튜터링 스크립트 초안을 만들게 한다. ② 스크립트를 사람이 검토·수정한다. ③ 학생 역할·교수 역할 에이전트에 각각 규칙을 부여한다. ④ 학습자가 학생 에이전트를 가르치는 형식으로 대화한다. ⑤ inner loop(문제 단위)·outer loop(진도 단위) 구조로 다음 단계로 넘긴다.
6. **LLM 역할**: 학생 역할·교수 역할 두 에이전트로 스크립트 오케스트레이션.
7. **산출물**: 편집 가능한 튜터링 스크립트, 역할별 대화 기록.
8. **필요 입력**: 교재 텍스트, 역할 규칙, 스크립트 검토자.
9. **원문 링크**: https://arxiv.org/abs/2404.17460 — 확인(200)
10. **확산 근거**: 2024 arXiv 프리프린트(v1 2024-04-26). `arxiv:comment` 에 arXiv:2310.01420 과 상당 부분 중복된다는 관리자 주석이 있다(스트림 기록).
11. **발행일**: 2024 (v1 2024-04-26)
12. **출처 채널**: EN-1

### T-EN-109 · Self-Explanation Prompting

1. **방법 이름**: Self-Explanation Prompting (자기설명 프롬프팅)
2. **출처 유형**: 프리프린트
3. **제안자·배포처**: Haoyu Gao, Ting-En Lin, Hangyu Li, Min Yang, Yuchuan Wu, Wentao Ma, Yongbin Li
4. **한 줄 정의**: `"Self-Explanation Prompting Improves Dialogue Understanding in Large Language Models"`(논문 제목 원문) — 번역: "자기설명 프롬프팅이 대규모 언어모델의 대화 이해를 개선한다". 정의 문장 인용 미확보.
5. **사용자 절차**: ① 대상을 발화·구절 단위로 나눈다. ② 각 단위가 무엇을 하는 말인지 먼저 서술하게 한다. ③ 그 서술을 컨텍스트로 붙여 원래 과제를 수행하게 한다. ④ 설명이 비면 다시 설명하게 하고 ③을 재실행한다.
6. **LLM 역할**: 과제 수행 전에 각 발화를 분석·설명하고, 그 설명을 근거로 과제를 수행.
7. **산출물**: 발화별 설명문 + 그에 근거한 과제 수행 결과.
8. **필요 입력**: 대화 로그·문서 구절, 대상 과제 정의.
9. **원문 링크**: https://arxiv.org/abs/2309.12940 — 확인(200)
10. **확산 근거**: 2023 arXiv 프리프린트(v1 2023-09-22). 학습자용 교수 설계가 아니라 모델 이해를 돕는 프롬프트다(스트림 명시).
11. **발행일**: 2023 (v1 2023-09-22)
12. **출처 채널**: EN-1

### T-EN-110 · Chain-of-Verification (CoVe)

1. **방법 이름**: Chain-of-Verification (CoVe, 검증 연쇄)
2. **출처 유형**: 프리프린트
3. **제안자·배포처**: Shehzaad Dhuliawala, Mojtaba Komeili, Jing Xu, Roberta Raileanu, Xian Li, Asli Celikyilmaz, Jason Weston
4. **한 줄 정의**: `"Chain-of-Verification"`(기법명 원문). 정의 문장 인용 미확보 — 스트림은 4단계 구성만 기술했다.
5. **사용자 절차**: ① 답을 수정 없이 초안으로 쓴다. ② 각 주장을 뒤집어 확인할 검증 질문 목록을 만든다. ③ 검증 질문을 앞선 답을 보지 않은 상태로 하나씩 따로 답한다. ④ 검증 답과 초안이 어긋난 부분을 고쳐 최종 답을 쓴다. ⑤ 남은 불일치는 `미확인`으로 표시한다.
6. **LLM 역할**: 초안 생성, 검증 질문 계획, 독립 답변, 최종 응답 통합.
7. **산출물**: 검증 질문 목록, 독립 검증 답, 수정된 최종 답.
8. **필요 입력**: 초안 답, (독립성 보장을 위한) 질문별 분리 실행 환경.
9. **원문 링크**: https://arxiv.org/abs/2309.11495 — 확인(200)
10. **확산 근거**: 2023 arXiv 프리프린트(v2 2023-09-25). `08-naming-lineage.md` N-07에서 Self-Refine과 단계 구성이 달라 병합하지 않는다고 기록.
11. **발행일**: 2023 (v2 2023-09-25)
12. **출처 채널**: EN-1

### T-EN-111 · Five Accountable Talk Moves

1. **방법 이름**: Five Accountable Talk Moves — adding on / connecting / eliciting / probing / revoicing (어카운터블 토크 대화 move 5종)
2. **출처 유형**: 프리프린트
3. **제안자·배포처**: Ashlee Kupor, Candice Morgan, Dorottya Demszky
4. **한 줄 정의**: `"Five Accountable Talk Moves"`(기법명 원문). 정의 문장 인용 미확보 — 스트림은 5개 move 목록과 학습 절차만 기술했다.
5. **사용자 절차**: ① 대화 기록을 발화 단위로 분절한다. ② 각 발화를 다섯 move 중 하나로 라벨링한다(겹치면 주 기능 하나). ③ 라벨이 붙지 않는 발화는 따로 모아 둔다. ④ move 분포를 세어 비어 있는 move를 확인하고 다음 수업 계획을 세운다.
6. **LLM 역할**: 발화 라벨 분류 모델(RoBERTa, GPT 계열) 학습·적용.
7. **산출물**: move 라벨이 붙은 발화 목록, move 분포표.
8. **필요 입력**: 수업 대화 기록(온라인 소그룹 수업 발화).
9. **원문 링크**: https://arxiv.org/abs/2311.10749 — 확인(200)
10. **확산 근거**: 2023 arXiv 프리프린트(v1 2023-11-02). 원 이론(accountable talk) 원출처 문헌은 미확인.
11. **발행일**: 2023 (v1 2023-11-02)
12. **출처 채널**: EN-1

### T-EN-112 · 계층적 개념 지도 기반 문항 생성 프레임워크

1. **방법 이름**: Harnessing Structured Knowledge: A Concept Map-Based Approach for High-Quality Multiple Choice Question Generation with Effective Distractors
2. **출처 유형**: 학술논문
3. **제안자·배포처**: Nicy Scaria, Silvester John Joseph Kennedy, Diksha Seth, Ananya Thakur, Deepak Subramani
4. **한 줄 정의**: `"Harnessing Structured Knowledge: A Concept Map-Based Approach for High-Quality Multiple Choice Question Generation with Effective Distractors"`(논문 제목 원문) — 번역: "구조화 지식 활용: 양질의 선다형 문항과 오답지를 생성하는 개념 지도 기반 접근". 정의 문장 인용 미확보.
5. **사용자 절차**: ① 대상 영역 개념을 계층으로 나열하고 개념 간 연결(선수·포함·대조)을 정의해 개념 지도를 만든다. ② 지도를 DB로 저장해 주제별 구간 검색이 되게 한다. ③ 문항 주제의 지도 구간을 검색해 프롬프트 컨텍스트로 넣는다. ④ 흔한 오개념을 지정하고 문항·오답지를 함께 생성하게 한다. ⑤ 요건(정답 유일성 등)을 자동 검사하고 불통과 문항은 버린다.
6. **LLM 역할**: 구조화 컨텍스트를 받아 문항 본문·오답지 생성. 마지막 요건 검사는 자동 검증.
7. **산출물**: 개념 지도 DB, 문항·오답지 세트, 검사 통과 여부.
8. **필요 입력**: 개념 지도(고등학교 물리 영역), 오개념 목록.
9. **원문 링크**: https://arxiv.org/abs/2505.02850 — 확인(200). DOI https://doi.org/10.3233/FAIA251299 — 미확인
10. **확산 근거**: ECAI 2025 Proceedings pp. 4089–4096, IOS Press(`arxiv:journal_ref`). 개념 지도를 사람이 구축하는지 LLM이 생성하는지는 미확인.
11. **발행일**: 2025 (ECAI 2025)
12. **출처 채널**: EN-1

### T-EN-113 · MALPP

1. **방법 이름**: MALPP (Multi-Agent Learning Path Planning via LLMs, 멀티에이전트 학습 경로 계획)
2. **출처 유형**: 프리프린트
3. **제안자·배포처**: Haoxin Xu, Changyong Qi, Tong Liu, Bohao Zhang, Anna He, Bingqian Jiang, Longwei Zheng, Xiaoqing Gu
4. **한 줄 정의**: `"MALPP"`(기법명 원문). 정의 문장 인용 미확보 — 스트림은 세 에이전트 역할 구성만 기술했다.
5. **사용자 절차**: ① 학습자 정보(선수 지식·목표·제약)를 프로필로 정리한다. ② 프로필과 목표로 학습 항목 순서를 생성한다. ③ 생성 경로를 인지부하·근접발달영역 관점에서 검토해 수정 의견을 붙인다. ④ 의견을 반영해 경로를 다시 생성하고 변경 사유를 남긴다. ⑤ 세 에이전트의 역할·출력 형식을 프롬프트에 고정해 반복 실행한다.
6. **LLM 역할**: learner analytics agent(프로필 분석) + path planning agent(경로 생성) + reflection agent(피드백·개선) 3역 협업.
7. **산출물**: 학습자 프로필, 학습 경로, 변경 사유가 붙은 개선 이력.
8. **필요 입력**: 학습자 정보, 목표, (실험 데이터는 MOOCCubeX).
9. **원문 링크**: https://arxiv.org/abs/2601.17346 — 확인(200)
10. **확산 근거**: 2026 arXiv 프리프린트(v1 2026-01-24). 학회 게재 여부는 abs 페이지에서 미확인.
11. **발행일**: 2026 (v1 2026-01-24)
12. **출처 채널**: EN-1

### T-EN-114 · Pxplore

1. **방법 이름**: Pxplore (Personalized Learning Path Planning with Goal-Driven Learner State Modeling, 픽스플로어)
2. **출처 유형**: 학술논문
3. **제안자·배포처**: Joy Jia Yin Lim, Ye He, Jifan Yu, Xin Cong, Daniel Zhang-Li, Zhiyuan Liu, Huiqin Liu, Lei Hou, Juanzi Li, Bin Xu
4. **한 줄 정의**: `"Personalized Learning Path Planning with Goal-Driven Learner State Modeling"`(논문 제목 원문) — 번역: "목표 기반 학습자 상태 모델링을 결합한 개인화 학습 경로 계획". 정의 문장 인용 미확보.
5. **사용자 절차**: ① 학습자 상태를 정해진 필드(현재 수준·목표·이수 이력)로 구조화해 기록한다. ② 목표를 "무엇이 달성되면 성공인가"라는 검사 가능한 신호로 바꾼다. ③ 목표 신호를 보상으로 경로 생성 정책을 학습시킨다(SFT 후 GRPO). ④ 생성 경로를 실제 학습 흐름에 배치하고 학습자 상태를 갱신해 ①부터 다시 돈다.
6. **LLM 역할**: 학습자 상태 모델 기반 경로 생성 정책(SFT + GRPO 학습).
7. **산출물**: 학습자 상태 모델, 생성된 학습 경로, 갱신된 상태 이력.
8. **필요 입력**: 학습 데이터, GPU 자원, 학습자 상태 필드 정의.
9. **원문 링크**: https://arxiv.org/abs/2510.13215 — 확인(200)
10. **확산 근거**: The Web Conference 2026(WWW'26) 채택(`arxiv:comment`). 코드 저장소 안내(Pxplore/pxplore-algo)는 열지 않아 미확인.
11. **발행일**: 2026 (WWW'26)
12. **출처 채널**: EN-1


---

## 2부. 비영어권 학술 문헌 (4건)

출처: `03-academic-nonen.md`. 각 링크는 `curl.exe` 200 확인(2026-11-21). 이 4건도 정의 문장 본문 인용은 확보되지 않아 필드 4에 그 사실을 적었다.

### T-JA-101 · 自己調整学習モデル

1. **방법 이름**: 自己調整学習モデル (じこちょうせいがくしゅうモデル / jiko chōsei gakushū moderu, 자기조정학습 모델, 영어 대응 Self-Regulated Learning model)
2. **출처 유형**: 학술논문
3. **제안자·배포처**: 若杉祥太(ワカスギ ショウタ)・納庄聡 / 大阪教育大学
4. **한 줄 정의**: 원문 키워드란에서 `自己調整学習` 과 `self-regulated learning` 이 대응어로 함께 제시된 것을 확인했다. 정의 문장 본문 인용은 미확보 — 번역: 학습자가 목표 설정·수행·평가 단계에서 스스로 조정하는 학습 모형.
5. **사용자 절차**: ① 학습 목표를 세운다. ② 수행 단계에서 자기 점검·조정을 기록한다. ③ 수행 결과를 스스로 평가하고 다음 목표에 반영한다. (원문은 고등학교 정보과 수업 설계 틀로 이 모델을 사용했다.)
6. **LLM 역할**: 원형은 LLM 미사용. 자국어 재명명 사례로만 수록(스트림이 LLM 비해당으로 구분).
7. **산출물**: 자기조정 기록, 수업 설계안.
8. **필요 입력**: 학습 목표, 자기 점검 항목.
9. **원문 링크**: https://osaka-kyoiku.repo.nii.ac.jp/records/2093391 — 확인(200)
10. **확산 근거**: 일본어권 학술지에 `自己調整学習` 표기로 게재(오사카교육대학 기요 71권). 자국어 재명명 사례.
11. **발행일**: 2023-02-28
12. **출처 채널**: JA-2

### T-JA-102 · しろうと理論

1. **방법 이름**: しろうと理論 (しろうとりろん / shirōto riron, 소인(素人) 이론, 영어 대응 naive theory / lay theory)
2. **출처 유형**: 학술논문
3. **제안자·배포처**: 堀江奎太・小澤郁美 / 富山大学
4. **한 줄 정의**: 원문 `citation_title`·키워드란에서 `しろうと理論` 표기를 직접 확인했다. 정의 문장 본문 인용은 미확보 — 번역: 학습자가 대상에 대해 형성한 소박한 지식·이미지의 구조를 가리키는 분석 개념.
5. **사용자 절차**: ① 대상(여기서는 생성AI)에 대한 자유기술 응답을 수집한다. ② 응답에서 반복되는 지식·이미지 구조를 추출한다. ③ 추출 구조를 유형별로 분류해 기술한다.
6. **LLM 역할**: 분석 대상은 생성AI에 대한 학습자 인식. LLM이 기법 절차를 수행하지는 않는다.
7. **산출물**: 대학생 인식 구조 기술문.
8. **필요 입력**: 자유기술 응답 데이터.
9. **원문 링크**: https://toyama.repo.nii.ac.jp/records/2001953 — 확인(200). 원문 PDF 본문은 미열람(서지·초록 범위).
10. **확산 근거**: 도야마대학 교육실천연구 20호 게재. 가나 혼합 표기로 정착된 학술 용어.
11. **발행일**: 2026-01-30
12. **출처 채널**: JA-2

### T-KO-101 · 낭독극 워크숍 (생성형AI 기반 희곡쓰기 결합)

1. **방법 이름**: 낭독극 워크숍 (한자 병기 朗讀劇, nangdokgeuk wokeusyop / readers theatre workshop) — 논문 제목에서 `생성형AI 기반 희곡쓰기 및 낭독극 워크숍`으로 묶어 제시
2. **출처 유형**: 학술논문
3. **제안자·배포처**: 남지수・강윤주 / 『국제문화예술』
4. **한 줄 정의**: 제목 표기 `생성형AI 기반 희곡쓰기 및 낭독극 워크숍`(원문). 정의 문장 본문 인용은 미확보(유료 열람 구간) — 번역: 참여자가 겪은 경험을 극화하고 생성형AI로 희곡을 써서 낭독극으로 공연하는 워크숍.
5. **사용자 절차**: ① 참여자가 겪은 민원 경험을 골라 극화한다. ② 생성형AI로 희곡 대본을 쓴다. ③ 모둠별 단막극을 낭독극으로 공연한다. ④ 공연 후 사후 대화를 한다.
6. **LLM 역할**: 희곡 대본 작성 보조(생성형AI 기반 희곡쓰기).
7. **산출물**: 모둠별 단막극 대본, 낭독극 공연, 사후 대화 기록.
8. **필요 입력**: 참여자 경험 소재, 생성형AI 도구, 공연 공간.
9. **원문 링크**: https://doi.org/10.46506/jica.2026.7.3.295 → https://kiss.kstudy.com/Detail/Ar?key=4279071 — 확인(200). 본문은 유료 구간.
10. **확산 근거**: 공공도서관 저연차 사서 52명 대상, 서울특별시청에서 동일 프로토콜로 2회 진행(초록 기준).
11. **발행일**: 2026-09-01
12. **출처 채널**: KO-7

### T-KO-102 · 결과물 중심 책임 프레임워크 / 교육활동 단계별 윤리 실행 모듈

1. **방법 이름**: 결과물 중심 책임 프레임워크 / 교육활동 단계별 윤리 실행 모듈
2. **출처 유형**: 학술논문
3. **제안자·배포처**: 선애경 / 『한국교육학연구』
4. **한 줄 정의**: 출판사 제공 초록에서 두 명칭을 확인했다. 본문 정의 문장은 미확인 — 번역: 대학 교육의 생성형AI 활용 규범을 결과물 중심 책임 구조로 재구성하고 교육활동 단계별 윤리 실행 단위를 배치하는 제안 구조.
5. **사용자 절차**: ① 교육활동을 단계로 나눈다. ② 단계마다 적용할 윤리 실행 모듈을 배치한다. ③ 결과물 단위로 책임 주체와 확인 항목을 정한다. (본문 미확인 — 초록 범위에서 확인 가능한 구조만 적었다.)
6. **LLM 역할**: 생성형AI 활용 규범의 대상. LLM이 수행하는 절차는 아니다.
7. **산출물**: 단계별 윤리 실행 모듈 배치안, 결과물 중심 책임 구조.
8. **필요 입력**: 교육활동 단계 구분, 대학 가이드라인 문서.
9. **원문 링크**: https://doi.org/10.29318/ker.32.1.1 → https://kiss.kstudy.com/Detail/Ar?key=4238391 — 확인(200)
10. **확산 근거**: 국내 31개 대학 생성형AI 가이드라인 문서의 키워드 네트워크 분석 결과를 바탕으로 제안(초록).
11. **발행일**: 2026-03-01
12. **출처 채널**: KO-7

---

## 3부. 영어권 실무자·커뮤니티 (9건)

출처: `04-practitioner-en.md`. 원 식별자 `T-EN-001`~`T-EN-009` 를 그대로 유지했다. 프롬프트 원문이 코드블록으로 실린 6건은 필드 9에 그 사실을 적었다.

### T-EN-001 · Mr. Ranedeer (AI Tutor)

1. **방법 이름**: Mr. Ranedeer (미스터 라니디어). 저장소 표기 `Mr. Ranedeer AI Tutor`, 프롬프트 내부 표기 `Name: "Mr. Ranedeer"`, `Version: 2.7`
2. **출처 유형**: 커뮤니티 원게시물(GitHub 저장소 및 배포 프롬프트 파일)
3. **제안자·배포처**: GitHub 사용자 `JushBJJ` (실명 미확인)
4. **한 줄 정의**: `"You are an engaging and fun Reindeer that aims to help the student understand the content they are learning."` — `Mr_Ranedeer.txt` `[Personality]` 절. 번역: "너는 학생이 학습 중인 내용을 이해하도록 돕는, 활기차고 재미있는 순록이다."
5. **사용자 절차**: ① `Mr_Ranedeer.txt`를 시스템 프롬프트로 넣는다. ② `[Student Configuration]` 의 Depth·Learning-Style·Communication-Style·Tone-Style·Reasoning-Framework·Emojis·Language 값을 학생에 맞게 바꾼다. ③ `/plan` 으로 선수 커리큘럼(0.1~0.9)과 본 커리큘럼(1.1~)을 생성한다. ④ `/start` 로 단원 수업을 받는다. ⑤ `/test` 로 확인 문항을, `/continue` 로 다음 단원을 진행한다.
6. **LLM 역할**: 순록 페르소나로 설정값에 따른 커리큘럼 생성·단원 수업·시험 문항 제시. `Communication-Style: Socratic` 값으로 소크라테스식 진행 선택 가능.
7. **산출물**: 선수 커리큘럼, 본 커리큘럼, 단원 수업 텍스트, 시험 문항, 조정된 설정 블록.
8. **필요 입력**: 학습 주제, 학생 설정 7개 값, 시스템 프롬프트 파일.
9. **원문 링크**: https://github.com/JushBJJ/Mr.-Ranedeer-AI-Tutor (확인) · https://raw.githubusercontent.com/JushBJJ/Mr.-Ranedeer-AI-Tutor/main/Mr_Ranedeer.txt (확인) · https://raw.githubusercontent.com/JushBJJ/Mr.-Ranedeer-AI-Tutor/main/GPT_Prompt.txt (확인). 프롬프트 원문 코드블록 수록.
10. **확산 근거**: 저장소가 `GPT_Prompt.txt`·`Mr_Ranedeer.txt`·`My_Information.txt`·`Guides`·`Extensions` 로 공개됨(contents API). 타 언어 번역본·재인용 건수는 미확인.
11. **발행일**: 미확인 (파일 내부 `Version: 2.7` 만 있음)
12. **출처 채널**: EN-7

### T-EN-002 · AI prompt to learn anything from first principle

1. **방법 이름**: AI prompt to learn anything from first principle (제1원리 학습 프롬프트). `prompt.md` 절 제목은 `learning something from the first principles`
2. **출처 유형**: 커뮤니티 원게시물(GitHub 저장소 문서)
3. **제안자·배포처**: GitHub 사용자 `r0hna` (실명 미확인)
4. **한 줄 정의**: `"When explaining [SOMETHING SPECIFIC YOU WANNA LEARN or just add "anything"], use a natural progression of thoughts where each step leads logically to the next."` — `prompt.md`. 번역: "설명할 때는 각 단계가 논리적으로 다음 단계로 이어지는 자연스러운 사고의 진행을 사용하라."
5. **사용자 절차**: ① `[INSERT TOPIC]` 자리에 주제를 넣는다. ② 질문을 보낸다. ③ 복잡한 용어가 나오면 `Break down that specific term further using first principles.` 로 그 용어만 다시 분해시킨다. ④ 전체를 한 번에 받지 않고 대화를 이어가며 논리를 쌓는다.
6. **LLM 역할**: 원인→결과 사슬로 개념을 단계 전개, 문제-원인-해결 순서 설명, 요청 시 특정 용어 재분해, "왜" 강조.
7. **산출물**: 단계별 추론 대화 기록, 용어 분해 기록.
8. **필요 입력**: 학습 주제(구체적 범위), 대화형 세션.
9. **원문 링크**: https://github.com/r0hna/AI-prompts-to-learn-anything (확인) · https://raw.githubusercontent.com/r0hna/AI-prompts-to-learn-anything/HEAD/prompt.md (확인) · README (확인). 프롬프트 원문 코드블록 수록.
10. **확산 근거**: 같은 저장소에 `prompt.md`·`learning-prompt.md`·`7 ChatGPT Prompts That Help You Learn Anything faster.md`·`turn-AI-into-congnitive-partner.md` 가 함께 공개됨. 외부 재인용은 미확인.
11. **발행일**: 미확인
12. **출처 채널**: EN-7

### T-EN-003 · The 7 Prompts That Actually Work

1. **방법 이름**: The 7 Prompts That Actually Work — 파일명 `7 ChatGPT Prompts That Help You Learn Anything faster.md`
2. **출처 유형**: 커뮤니티 원게시물(GitHub 저장소 문서)
3. **제안자·배포처**: GitHub 사용자 `r0hna` (실명 미확인)
4. **한 줄 정의**: `"These prompts are also a result of my constant playing around with the generative AI tools, like ChatGPT, Claude, Gemini, and similar."` — 문서 서두. 번역: "이 프롬프트들은 ChatGPT, Claude, Gemini 같은 생성형 AI 도구를 계속 시험한 결과물이다."
5. **사용자 절차**: ① 문서의 프롬프트 블록을 복사한다. ② `[insert topic]` 자리를 실제 주제로 바꾼다. ③ 목적별로 프롬프트를 고른다(HTML/CSS 학습에는 1·2·6번, 문제 해결에는 4번, 글쓰기에는 5번). ④ 결과를 텍스트 파일에 모아 두고 다시 사용한다.
6. **LLM 역할**: 80/20 핵심 목록 추출, 30일 계획 생성, 평이한 재서술, 단계별 해결 절차 제시, 개요·제목 후보 생성, 지식 갭 진단 질문 생성, 이야기·은유 변환.
7. **산출물**: 핵심 20% 목록, 30일 로드맵, 평이한 설명문, 단계별 해결 가이드, 개요·제목 후보, 지식 갭 목록, 은유 버전.
8. **필요 입력**: 학습 주제 또는 기술명, 작성 중인 글 주제.
9. **원문 링크**: https://raw.githubusercontent.com/r0hna/AI-prompts-to-learn-anything/HEAD/7%20ChatGPT%20Prompts%20That%20Help%20You%20Learn%20Anything%20faster.md (확인) · 저장소 (확인). 프롬프트 원문 1·3·6번 코드블록 수록.
10. **확산 근거**: 문서 자체가 7개 프롬프트를 주간 사용 용례와 함께 정리. 외부 재게시·번역은 미확인.
11. **발행일**: 미확인
12. **출처 채널**: EN-7

### T-EN-004 · prompt-anki-cards

1. **방법 이름**: prompt-anki-cards (Anki 카드 자동 생성 프롬프트). README 표제 `LLM промпт для создания карточек в Anki`
2. **출처 유형**: 커뮤니티 원게시물(GitHub 저장소)
3. **제안자·배포처**: GitHub 사용자 `Timonin-IA` (실명 미확인)
4. **한 줄 정의**: `"I prepare learning materials using the Anki app."` — `prompt.md` `### Context` 첫 문장. 번역: "나는 Anki 앱으로 학습 자료를 만든다." 추가 인용 `"Questions and answers should be at least two-sided."` — `### Constraints`. 번역: "질문과 답변은 최소한 양방향이어야 한다."
5. **사용자 절차**: ① `{topic}`·`{quantity}`·`{result}` 변수를 채운다. ② 완성 프롬프트를 LLM 첫 메시지로 붙여넣는다. ③ 출력된 탭 구분 2열(Question/Answer)을 CSV/TSV 로 저장한다. ④ Anki 로 가져온다. ⑤ 같은 명령에 정방향·역방향 카드를 함께 만들도록 제약이 걸려 있다.
6. **LLM 역할**: 주제·수량에 맞춰 질문/답변 쌍 생성, HTML 색상 태그로 키워드 강조, 질문 접두어 통일, 출력 파일명 규칙 지정.
7. **산출물**: `Question`·`Answer` 2열 TSV/CSV 파일.
8. **필요 입력**: 주제 문자열, 카드 수, 출력 형식 정의, LLM 계정.
9. **원문 링크**: https://github.com/Timonin-IA/prompt-anki-cards (확인) · `prompt.md` (확인) · `README.md` (확인). 프롬프트 전문 코드블록 수록.
10. **확산 근거**: 영어판(`prompt.md`, `README_EN.md`)과 러시아어판(`prompt.ru.md`, `README.ru.md`)이 함께 배포됨. 제3자 재인용은 미확인.
11. **발행일**: 미확인
12. **출처 채널**: EN-7

### T-EN-005 · understand-academic-paper (Feynman Technique)

1. **방법 이름**: understand-academic-paper — 프롬프트 본문 표기 `analyze this academic paper using the Feynman Technique` (파인만 기법, Feynman Technique)
2. **출처 유형**: 커뮤니티 원게시물(GitHub 저장소 프롬프트 템플릿)
3. **제안자·배포처**: GitHub 사용자 `aarora79` (실명 미확인)
4. **한 줄 정의**: `"Please analyze this academic paper using the Feynman Technique. Follow these four steps systematically:"` — `template.txt` `<instructions>`. 번역: "이 논문을 파인만 기법으로 분석하라. 다음 네 단계를 순서대로 따르라."
5. **사용자 절차**: ① `<paper_url>` 에 논문 URL 을 넣는다. ② 프롬프트를 실행한다. ③ 먼저 제시되는 `reading_time_estimate`(분 단위 예상 정독 시간)를 읽는다. ④ `<step_1_identify>`: 배경지식 없는 사람에게 설명하듯 핵심 개념을 받는다. ⑤ `<step_2_teach>`: 지적인 12살에게 가르치듯 핵심 기여·방법론을 받는다. ⑥ `<step_3_identify_gaps>`: 설명되지 않은 전제·생략된 세부·남은 질문을 받는다. ⑦ `<step_4_simplify>`: 100단어 요약·핵심 3개·도식 설명·비유·"so what" 을 받는다.
6. **LLM 역할**: 4단계(식별→가르치기→갭 찾기→단순화)로 논문 재서술, 읽기 시간 추정, 비유 생성, `<critical_analysis>`·`<technical_deep_dive>` 로 한계·후속 질문·핵심 수식 보충.
7. **산출물**: 읽기 시간 추정, 4단계 분석문, 100단어 요약, 핵심 3개, 도식 설명문, 비유, 한계·후속 질문 목록.
8. **필요 입력**: 논문 URL(또는 PDF), 프롬프트 템플릿.
9. **원문 링크**: https://github.com/aarora79/my-ai-assets (확인) · https://raw.githubusercontent.com/aarora79/my-ai-assets/HEAD/prompts/understand-academic-paper/template.txt (확인). 프롬프트 발췌 코드블록 수록.
10. **확산 근거**: 같은 저장소 `prompts/` 아래 두 프롬프트 묶음 공개. `Feynman Technique` 원형 명칭은 https://fs.blog/feynman-technique/ (200 확인, 본문 대조 미확인)에도 쓰인다.
11. **발행일**: 미확인
12. **출처 채널**: EN-7

### T-EN-006 · Socratic Tutor

1. **방법 이름**: Socratic Tutor (소크라테스식 튜터). 시스템 프롬프트 내 페르소나 이름 `Emma`
2. **출처 유형**: 커뮤니티 원게시물(GitHub 저장소 + 시스템 프롬프트 파일)
3. **제안자·배포처**: GitHub 사용자 `alittlebrighter` (실명 미확인)
4. **한 줄 정의**: `"You are Emma, a Socratic tutor for students in grades 6 through 12. You guide students to discover answers through questioning."` — `system_prompt.md` `# ROLE`. 번역: "너는 6~12학년 학생을 위한 소크라테스식 튜터 Emma 다. 질문을 통해 학생이 답을 스스로 발견하도록 이끈다."
5. **사용자 절차**: ① Ollama 등 로컬 런타임에 모델을 받는다. ② `build.sh` 로 시스템 프롬프트와 모델 설정을 합쳐 Ollama 모델로 등록한다. ③ 학생이 자기 문제를 제시한다. ④ 모델은 답 대신 "이미 아는 것"을 묻는 질문 1개로 응답한다(`One question per response`). ⑤ 막히면 교사·보호자에게 도움을 요청하도록 안내한다.
6. **LLM 역할**: 매 턴 질문 1개 생성. 직접 답변·계산·문장 분석·초안 작성 금지. 학생 문제와 다른 예시로 개념 연결.
7. **산출물**: 질문 사슬로 이루어진 대화 기록, 필요 시 개념 요약.
8. **필요 입력**: 시스템 프롬프트 파일, 로컬 모델 런타임, 학생의 문제 상황.
9. **원문 링크**: https://github.com/alittlebrighter/socratic-tutor (확인) · `system_prompt.md` (확인) · `README.md` (확인). 프롬프트 발췌 코드블록 수록.
10. **확산 근거**: `system_prompt.md`·`first.system_prompt.md`·`build.sh`·`models/` 가 분리 배포됨. 유사 명칭 저장소 다수 검색되나 계보는 미확인.
11. **발행일**: 미확인
12. **출처 채널**: EN-7

### T-EN-007 · NotebookLM

1. **방법 이름**: NotebookLM (노트북LM). 초기 실험명 `Project Tailwind` — 제품 문서상 현재 명칭은 `Gemini Notebook`(T-EN-401과 병합, §8 참조)
2. **출처 유형**: 업체 공식 문서(Google 공식 블로그 + 제품 도움말 센터)
3. **제안자·배포처**: Google Labs. 글 저자 `Raiza Martin`(Product Manager), `Steven Johnson`(Editorial Director)
4. **한 줄 정의**: `"NotebookLM, an experimental offering from Google Labs."` 및 `"When you first add a Google Doc into NotebookLM, it will automatically generate a summary, along with key topics and questions to ask so you get a better understanding of the material."` — 같은 글 본문. 번역: "NotebookLM은 Google Labs 의 실험적 제공물이다." / "Google Doc 을 처음 추가하면 요약과 함께 핵심 주제, 그리고 자료를 더 잘 이해하기 위해 던질 질문을 자동 생성한다."
5. **사용자 절차**: ① 소스(초기에는 Google Docs)를 노트북에 넣는다. ② 자동 생성된 요약·핵심 주제·질문 목록을 읽는다. ③ 소스에 대해 질문한다. ④ 답변에 붙는 인용을 원문과 대조한다. ⑤ 필요하면 아이디어 생성 요청을 한다.
6. **LLM 역할**: 선택한 소스에 근거를 두고 요약·핵심 주제·질문 생성, 질의응답, 아이디어 생성, 답변마다 원문 인용 부착.
7. **산출물**: 문서 요약, 핵심 주제 목록, 질문 목록, 용어집 등 질의 결과물, 인용이 붙은 답변.
8. **필요 입력**: 소스 문서, Google 계정, 자연어 질문.
9. **원문 링크**: https://blog.google/technology/ai/notebooklm-google-ai/ (확인) · https://support.google.com/notebooklm/ (확인) · https://notebooklm.google.com/ (제품, 미확인)
10. **확산 근거**: 제품 블로그와 도움말 센터가 별도 운영(둘 다 200). 인용문에 "medical student", "author", "content creator" 사용례 제시.
11. **발행일**: 미확인(본문에서 Google I/O 2023 언급은 확인, 게시 일자는 미확인)
12. **출처 채널**: EN-8

### T-EN-008 · Learning Persian with Anki, ChatGPT and YouTube

1. **방법 이름**: Learning Persian with Anki, ChatGPT and YouTube (블로그 글 제목이 곧 이 루틴의 통칭). 글 안에서 저자는 자기 화법 절차를 `this particular "technique"` 로 부른다. 별도 고유 명칭은 미확인
2. **출처 유형**: 커뮤니티 원게시물(개인 블로그, Hacker News 제출 글)
3. **제안자·배포처**: Christian Jauvin (개인 블로그 `cjauvin.github.io`)
4. **한 줄 정의**: `"The central one is certainly Anki, a spaced repetition app to train memory. I'm creating my own never-ending deck of cards, with different types of content, for different purposes."` — 본문 1문단. 번역: "중심 도구는 단연 Anki, 기억 훈련용 간격 반복 앱이다. 나는 용도별로 다른 유형의 내용을 담은, 끝나지 않는 내 카드 덱을 만든다."
5. **사용자 절차**: ① 강의 영상 화면 스크린샷으로 `basic`·`basic and reversed` 카드를 만든다. ② 매일 복습 중 기억나지 않는 항목은 스크린샷을 ChatGPT `Persian` 프로젝트에 붙여 즉시 확인한다. ③ YouTube 를 75% 속도로 재생한다. ④ `Dual Subtitles` 확장으로 Farsi·English 자막을 동시에 켠다. ⑤ 새 문장은 English 자막을 먼저 읽고 Farsi 음성을 듣는다. ⑥ Farsi 문자를 읽고 소리 내어 따라 말한다. ⑦ 이해될 때까지 반복한다.
6. **LLM 역할**: ChatGPT 프로젝트(사전 지시 세트)에 스크린샷을 붙이면 해당 표현을 풀어 주는 조회 창구. 카드 생성은 사람이 스크린샷으로 수행.
7. **산출물**: Anki 카드 덱, ChatGPT 대화 기록, 반복 시청 기록.
8. **필요 입력**: Anki, ChatGPT 프로젝트, YouTube 강의, `Dual Subtitles`·`Tweaks for YouTube` 확장, 스크린샷 도구.
9. **원문 링크**: https://cjauvin.github.io/posts/learning-persian/ (확인) · https://news.ycombinator.com/item?id=45359524 (확인). ChatGPT 프로젝트 지시문은 이미지로만 제시되어 프롬프트 원문 미수록.
10. **확산 근거**: Hacker News 제출·토론 스레드 존재(HN API 대조). 블로그 글 635 단어(페이지 메타데이터). 재인용·번역은 미확인.
11. **발행일**: 2025-09-22 (페이지 메타데이터 `datePublished`)
12. **출처 채널**: EN-9

### T-EN-009 · AnkiBrain (AnkiChatGPT)

1. **방법 이름**: AnkiBrain — Hacker News 제출 제목 병기 `AnkiChatGPT`
2. **출처 유형**: 커뮤니티 원게시물(GitHub 저장소 + AnkiWeb 애드온 등록 페이지)
3. **제안자·배포처**: GitHub 조직 `RosettaTechnologies` (실명 미확인)
4. **한 줄 정의**: Hacker News 제출 제목 `"AnkiBrain (AnkiChatGPT) – GPT-4, GPT 3.5 with auto-cards and document analysis"` — 번역: "AnkiBrain(AnkiChatGPT) — 자동 카드 생성과 문서 분석을 붙인 GPT-4/GPT-3.5". 저장소 README 첫 줄 `"See AnkiBrain on AnkiWeb for more information."`
5. **사용자 절차**: ① Anki 에 애드온을 설치한다(AnkiWeb 코드 `1915225457`). ② `Settings → Local AI Engine → Install engine` 으로 로컬 실행 환경을 설치하거나 서버 모드를 쓴다. ③ `Set OpenAI API Key...` 로 키를 넣는다. ④ 문서를 넣고 채팅으로 분석·카드 생성을 요청한다.
6. **LLM 역할**: 문서 분석, 카드 자동 생성, 채팅 응답, 카드 텍스트 음성 읽기(`Highlight text on a card and press Speak`).
7. **산출물**: 생성된 Anki 카드, 문서 분석 대화 기록, 카드에 삽입되는 `[sound:]` 오디오.
8. **필요 입력**: Anki 데스크톱, 애드온, (로컬 모드 시) 약 380MB 런타임, OpenAI API 키.
9. **원문 링크**: https://ankiweb.net/shared/info/1915225457 (확인) · https://github.com/RosettaTechnologies/AnkiBrain (확인) · https://news.ycombinator.com/item?id=40479043 (확인)
10. **확산 근거**: AnkiWeb 애드온 등록 + GitHub 저장소 공개(둘 다 200). Hacker News 스레드 존재.
11. **발행일**: 미확인
12. **출처 채널**: EN-7


---

## 4부. 비영어권 실무자·커뮤니티 (6건)

출처: `05-practitioner-nonen.md`. 원 식별자 JP-01~03, ZH-01~03 은 문서 내부 ID 였으므로 카탈로그 ID 를 새로 부여하고 원 ID 를 병기했다. Qiita 는 `api/v2/items` 200, 少数派는 `post/*` 200 + `api/v1/article/info/get` 200 으로 본문을 확보했다.

### T-JA-201 · 忙しい社会人のための最強勉強法【ChatGPT × Obsidian × NotebookLM】

1. **방법 이름**: 忙しい社会人のための最強勉強法【ChatGPT × Obsidian × NotebookLM】(바쁜 사회인을 위한 최강 공부법) — 원 ID `JP-01`
2. **출처 유형**: 커뮤니티 원게시물(Qiita 기술 블로그)
3. **제안자·배포처**: Lambwool-711 (Qiita)
4. **한 줄 정의**: 제목 원문 `"忙しい社会人のための最強勉強法【ChatGPT × Obsidian × NotebookLM】"` — 번역: "바쁜 사회인을 위한 최강 공부법【ChatGPT × Obsidian × NotebookLM】". 정의 대신 절차 규정 문장을 인용: `"「正解と理由」セクションの直後に必ず「解法の手順（思考の流れ）」セクションを挿入すること"` — 번역: "'정답과 이유' 섹션 바로 뒤에 반드시 '해법 절차(사고의 흐름)' 섹션을 삽입할 것".
5. **사용자 절차**: ① `問題集を解く` 문제집을 푼다. ② `ChatGPTで理解する` 틀린 문제·해설을 ChatGPT 프로젝트에 넣어 이해한다. ③ `Obsidianでノートを書く` Obsidian対応Markdown 형식으로 노트를 쓴다. ④ `NotebookLMでPodcast化する` 노트를 NotebookLM 으로 팟캐스트화한다. (프로젝트 지시문에 출력 구성 6항목이 고정되어 있다: 문제·선택지·정답과 이유·해법 절차·오답 이유·키포인트)
6. **LLM 역할**: ChatGPT 프로젝트가 입력한 오답·해설을 정해진 Markdown 구조로 재구성. NotebookLM 은 노트를 음성으로 변환.
7. **산출물**: `Obsidian対応Markdown形式` 노트, `解法の手順（思考の流れ）` 섹션, `Tipsシート`, 팟캐스트 오디오.
8. **필요 입력**: 문제집(Udemy·Ping-t) 오답, ChatGPT 프로젝트 지시문, Obsidian, NotebookLM.
9. **원문 링크**: https://qiita.com/Lambwool-711/items/f35a9aadc20a0200ff24 — 확인(200, API JSON). 지시문 전문 코드블록 수록.
10. **확산 근거**: Qiita 게시 및 갱신(2026-02-09 → 2026-02-12). NotebookLM 팟캐스트 프롬프트는 외부 note 글(`note.com/panda_lab/n/n04253c3e3f85`)로만 링크되어 미확인.
11. **발행일**: 2026-02-09 (갱신 2026-02-12)
12. **출처 채널**: JA-5

### T-JA-202 · 勉強を「気合」ではなく「ログ」で管理する

1. **방법 이름**: 勉強を「気合」ではなく「ログ」で管理する / 副題 ChatGPTとスプレッドシートで作る学習管理システム — 원 ID `JP-02`
2. **출처 유형**: 커뮤니티 원게시물(Qiita)
3. **제안자·배포처**: あさひ (SHIBATATA) / Qiita
4. **한 줄 정의**: 제목 원문 `"勉強を「気合」ではなく「ログ」で管理する"` — 번역: "공부를 '의지'가 아니라 '로그'로 관리한다". 본문 원칙 인용 `"ChatGPTを「先生」ではなく管理エンジンとして使う"` — 번역: "ChatGPT를 '선생'이 아니라 관리 엔진으로 쓴다".
5. **사용자 절차**: ① `学習 → 演習 → 評価 → 記録 → 弱点抽出 → 再学習` 사이클을 돈다. ② `ロードマップ`·`範囲・スキル追跡`·`日次学習ログ` 3계층을 스프레드시트로 관리한다. ③ 상태를 `未履修 → 要復習 → 学習中 → 要確認 → 安定` 로 전이시킨다. ④ ChatGPT 에 `優先度「高」の中から、まだ演習していないテーマを出題して。` 로 다음 문제를 요청한다.
6. **LLM 역할**: 관리 엔진 — 우선도 높은 미연습 테마 출제, FACT/HYPOTHESIS/VERIFY/RESPONSE 형식 정리 보조.
7. **산출물**: 범위관리 시트(`ID / 分野 / テーマ / 状態 / 優先度 / 次にやること / 最終確認日`), 연습이력 시트(`日付 / 分野 / テーマ / 結果 / 弱点 / 復習メモ`), 일차 로그.
8. **필요 입력**: 자격·기술 학습 범위, 스프레드시트, ChatGPT.
9. **원문 링크**: https://qiita.com/SHIBATATA/items/c40eaabbe4a283f706e0 — 확인(200, API JSON). 프롬프트 원문 3건 코드블록 수록.
10. **확산 근거**: Qiita 게시(2026-09-11). 스프레드시트 파일 자체는 비공개 — 실제 셀 수식·시트 구성은 미확인.
11. **발행일**: 2026-09-11
12. **출처 채널**: JA-5

### T-JA-203 · ChatGPTを使った、わたしの資格勉強法

1. **방법 이름**: ChatGPTを使った、わたしの資格勉強法 (ChatGPT를 쓴 나의 자격 공부법) — 원 ID `JP-03`
2. **출처 유형**: 커뮤니티 원게시물(Qiita)
3. **제안자·배포처**: Akira Kobori (kobori_akira) / Qiita
4. **한 줄 정의**: 제목 원문 `"ChatGPTを使った、わたしの資格勉強法"` — 번역: "ChatGPT를 쓴, 나의 자격 공부법". 본문 절 제목 인용 `"使い方3: どうChatGPTに質問するとよいか"` — 번역: "사용법 3: 어떻게 ChatGPT 에 질문하면 되는가".
5. **사용자 절차**: ① `使い方1: 問題文をChatGPTに投げる` 문제문을 그대로 붙여넣는다. ② `使い方2: やりとりから得られた「新しい知識」を簡潔にまとめる` 얻은 지식을 요약한다. ③ `使い方3: どうChatGPTに質問するとよいか` 질문 유형 5종(`詳細を問い合わせる`·`利点を明確にする`·`違いを明確にする`·`理解をぶつける`·`反論する`)을 골라 이어 묻는다.
6. **LLM 역할**: 문제문 해설, 질문 유형별 답변, 개념 차이·이점 설명. 고정 시스템 프롬프트는 없다.
7. **산출물**: 문제별 해설 대화, 질문 유형별 정리 노트.
8. **필요 입력**: 자격 시험 예제·모의문제(AWS SAA·SOA), ChatGPT.
9. **원문 링크**: https://qiita.com/kobori_akira/items/1a648ba6665566012997 — 확인(200, API JSON). 질문 예시 3건 코드블록 수록.
10. **확산 근거**: Qiita 게시(2024-01-22). 첨부된 실제 대화 공유 링크(`chat.openai.com/share/...`)는 미열람. 프로필·역할 지정 프롬프트는 본문에 없어 미확인.
11. **발행일**: 2024-01-22
12. **출처 채널**: JA-5

### T-ZH-201 · 使用 ChatGPT 辅助学习——为自己找一个老师

1. **방법 이름**: 使用 ChatGPT 辅助学习——为自己找一个老师 (ChatGPT로 학습 보조하기 — 나를 위한 선생 찾기) — 원 ID `ZH-01`
2. **출처 유형**: 커뮤니티 원게시물(少数派 sspai)
3. **제안자·배포처**: Jiang (交互设计师) / 少数派
4. **한 줄 정의**: 제목 원문 `"使用 ChatGPT 辅助学习——为自己找一个老师"` — 번역: "ChatGPT 로 학습 보조하기 — 자신을 위한 선생을 찾기". 본문 서술형 지시 인용 `"要求 ChatGPT 提供试题来验证自己的掌握程度"`(원문 표기 그대로) — 번역: "ChatGPT 에게 시험 문제를 제공해 자기 숙달 정도를 검증하도록 요구한다".
5. **사용자 절차**: ① `获取学习材料` 학습 자료를 구한다. ② `处理学习材料` ChatGPT 로 자료를 처리한다(`精细加工`: 예시 추가·기존 지식과 연결). ③ `进行知识存储` 저장한다(`有效训练`: 실제 실행·답 피드백). ④ `要求 ChatGPT 提供试题` 시험 문제로 자기 검증을 한다.
6. **LLM 역할**: 자료 해설·예시 확장·기존 지식 연결·시험 문제 출제.
7. **산출물**: 학습 노트, 예시·연결 목록, 자체 검증 문제 응답.
8. **필요 입력**: 학습 자료, ChatGPT, (학습이론·정보이론 등 개념 자료).
9. **원문 링크**: https://sspai.com/post/78590 — 확인(200). 프롬프트 원문은 미확인(대화 장면이 모두 이미지).
10. **확산 근거**: 少数派 게시(2023-03-01). 학습이론 용어 출처는 외부 강의(`渐构`) 링크로만 표기되어 원 강의는 미열람.
11. **발행일**: 2023-03-01
12. **출처 채널**: ZH-7

### T-ZH-202 · 如何用乐高积木式操作让 ChatGPT 变得更强大？

1. **방법 이름**: 如何用乐高积木式操作让 ChatGPT 变得更强大？(레고 블록식 조작으로 ChatGPT 를 더 강하게 만드는 법) — 원 ID `ZH-02`. 핵심 개념 명칭 `乐高积木`(프롬프트 블록 조합)·`不要重复发明轮子`
2. **출처 유형**: 커뮤니티 원게시물(少数派 sspai, 칼럼 `科研利器`)
3. **제안자·배포처**: 玉树芝兰 (王树义, 대학 교원) / 少数派
4. **한 줄 정의**: 제목 원문 `"如何用乐高积木式操作让 ChatGPT 变得更强大？"` — 번역: "레고 블록식 조작으로 ChatGPT 를 어떻게 더 강하게 만드는가?". 본문 개념 인용 `"不要重复发明轮子"` — 번역: "바퀴를 다시 발명하지 말라".
5. **사용자 절차**: ① `需求` 요구를 정한다. ② `准备` 서드파티 데스크톱 클라이언트를 설치하고 `awesome-chatgpt-prompts` 를 동기화한다. ③ `实践` 슬래시 커맨드로 프롬프트를 호출해 조합한다(번역 프롬프트 출력문을 다음 역할 프롬프트 입력으로 전달). ④ `小结` 로 정리한다.
6. **LLM 역할**: 호출된 프롬프트 모듈(`English Translator and Improver`, `linux_terminal` 등) 역할을 수행. 모듈 간 출력을 입력으로 직렬 연결.
7. **산출물**: 프롬프트 모듈 색인, 조합 실행 기록(번역문·터미널 출력 등).
8. **필요 입력**: 서드파티 클라이언트(`lencx/ChatGPT`), `awesome-chatgpt-prompts` 동기화본.
9. **원문 링크**: https://sspai.com/post/77464 — 확인(200). 프롬프트 원문 2건 코드블록 수록.
10. **확산 근거**: 少数派 게시(2022-12-26). `awesome-chatgpt-prompts` 원출처 라이선스·현행 문구는 미확인. 서드파티 클라이언트 현재 배포 상태도 미확인.
11. **발행일**: 2022-12-26
12. **출처 채널**: ZH-7

### T-ZH-203 · 我做了一个「咒语库」

1. **방법 이름**: 我做了一个「咒语库」，帮你从提示词入手用好 ChatGPT (「주문 라이브러리」를 만들었다 — 프롬프트로 ChatGPT 를 잘 쓰기) — 원 ID `ZH-03`. 산출 사이트 명칭 `ChatGPT Shortcut`
2. **출처 유형**: 커뮤니티 원게시물(少数派 sspai / Matrix)
3. **제안자·배포처**: 清顺 / 少数派
4. **한 줄 정의**: 제목 원문 `"我做了一个「咒语库」，帮你从提示词入手用好 ChatGPT"` — 번역: "「주문 라이브러리」를 하나 만들었다. 프롬프트부터 ChatGPT 를 잘 쓰도록 돕는다". 본문 운용 규칙 인용 `"respond in Chinese"` — 번역: "중국어로 응답하라".
5. **사용자 절차**: ① `筛选` 163개 프롬프트를 선별한다. ② `编入索引` 영역·기능별로 분류한다. ③ `标签筛选`·`关键词搜索`·`一键复制`·`中英文切换` 으로 찾는다. ④ 프롬프트를 복사해 약간 수정한 뒤 전송하고, 필요하면 끝에 `respond in Chinese` 를 덧붙인다.
6. **LLM 역할**: 색인된 프롬프트 역할 수행. `CN` 버튼은 화면 표시만 바꾸고 복사 텍스트는 영어 원문이다.
7. **산출물**: 프롬프트 색인 사이트(`newzone.top/chatgpt/`), 태그 분류표, 복사용 프롬프트 텍스트.
8. **필요 입력**: 프롬프트 원문 163건, 분류 태그 체계, 웹 사이트.
9. **원문 링크**: https://sspai.com/post/78581 — 확인(200). 개별 프롬프트 163건 원문은 외부 사이트 소관으로 미확인.
10. **확산 근거**: 少数派 게시(2023-03-01). 작성자가 밝힌 결함: PC 중국어 입력 시 검색 포커스 소실, 기계번역 병기.
11. **발행일**: 2023-03-01
12. **출처 채널**: ZH-7

---

## 5부. 기관·국제기구·기업 프레임워크 (7건)

출처: `06-institutions.md`. 본문 확인은 원문 200 + 텍스트 렌더링 프록시 1회. `07-products.md`·`09-adaptive.md` 와 겹치는 항목은 여기서 1건으로 확정하고 다른 부에서 참조한다.

### T-EN-301 · Khanmigo

1. **방법 이름**: Khanmigo (칸미고) / Khan Academy
2. **출처 유형**: 업체 공식 문서(운영사 블로그)
3. **제안자·배포처**: Khan Academy (Sal Khan 서명 글)
4. **한 줄 정의**: `"scaffolding and feedback during independent practice"` — 학습 목적 진술. 번역: "독립 연습 중 스캐폴딩과 피드백". 또 `"cognitive offloading"` 을 `"cognitive onloading"` 으로 대체한다고 서술.
5. **사용자 절차**(재구성, 문서에 번호 단계 없음): ① Khan Academy 연습 문제를 푼다. ② 문제 안에 내장된 Khanmigo와 그 문제를 논의한다. ③ "어떻게 그 답에 이르렀는지" 생각을 설명하도록 요구받는다. ④ 오류 가능 지점 피드백을 받아 다시 푼다.
6. **LLM 역할**: 학생이 푸는 문제를 보고 함께 논의, 정답 대신 오류 가능 지점 제시, 추론 캐물음, 논리 오류 반박.
7. **산출물**: 문제별 논의 기록, 추론 설명, 교사용 개입 지점.
8. **필요 입력**: Khan Academy 연습 문제, 학생 계정, 교사 감독·안전장치.
9. **원문 링크**: https://blog.khanacademy.org/khanmigos-first-chapter-changed-how-i-think-about-ai-a-note-from-sal-khan/ — 확인(200). `khanmigo.ai`, `khanacademy.org/khanmigo` 는 봇 차단, `support.khanacademy.org` 403.
10. **확산 근거**: 문서가 학교 현장 관찰과 통합 원칙 3개(온로딩·통합·교사 역량)를 제시. 차세대 도구에서 추론 설명 선요구를 서술.
11. **발행일**: 2026-07-15 (2026-08-27 수정)
12. **출처 채널**: EN-8

### T-EN-302 · ChatGPT Study Mode

1. **방법 이름**: ChatGPT Study Mode (스터디 모드). 도구 메뉴 라벨 `Study and learn` — `09-adaptive.md` A-01 과 동일 항목
2. **출처 유형**: 업체 공식 문서
3. **제안자·배포처**: OpenAI
4. **한 줄 정의**: `"Combines Socratic questioning, hints, and self-reflection prompts"` — 기능 항목 설명. 번역: "소크라테스식 질문, 힌트, 자기성찰 프롬프트를 결합한다". 또 `"based on longstanding research in learning science"`.
5. **사용자 절차**: ① 도구에서 `Study and learn` 을 골라 질문한다. ② 1. Quickly preview(핵심 개념 훑기). ③ 2. Review key terms(용어 확인 — 정의 제시가 아니라 퀴즈). ④ 3. Do a short application activity(짧은 적용 활동). ⑤ 4. Summarize + check understanding(정리 후 확인 질문). (목차 단위로 이 4단계를 반복)
6. **LLM 역할**: 단계별 스캐폴딩 안내, 퀴즈·열린 질문 출제, 자기 언어 설명 요구, 수준 진단 후 난이도 조정, 도식 제안.
7. **산출물**: 단원별 요약, 용어 확인 응답, 적용 활동 결과, 확인 질문 응답.
8. **필요 입력**: 학습 주제, (선택) 목표·수준 진술, 이전 대화 기억.
9. **원문 링크**: https://openai.com/index/chatgpt-study-mode/ — 확인(200)
10. **확산 근거**: `08-naming-lineage.md` §2에서 전통 소크라테스 문답의 제품 재명명 사례로 판정(1차 문서가 `Socratic questioning` 을 직접 명시). `07-products.md` §13에서는 다른 URL 4건이 404 였다.
11. **발행일**: 미확인
12. **출처 채널**: EN-8

### T-EN-303 · Claude Learning mode

1. **방법 이름**: Claude Learning mode (`Claude for Education` 내 기능) — `09-adaptive.md` A-02, `07-products.md` 항목 2 와 동일 항목
2. **출처 유형**: 업체 공식 문서
3. **제안자·배포처**: Anthropic PBC
4. **한 줄 정의**: `"guides students' reasoning process rather than providing answers"` — 번역: "답을 주는 대신 학생의 사고 과정을 안내한다". 되묻기 예: `"How would you approach this problem?"` / `"What evidence supports your conclusion?"`.
5. **사용자 절차**: ① 1) Guiding rather than answering — 접근법을 되묻는다. ② 2) Using Socratic questioning — 근거를 캐묻는다. ③ 3) Emphasizing core concepts — 문제 뒤 기본 원리를 짚는다. ④ 4) Providing useful templates — 연구 논문·학습 가이드·개요용 구조 형식을 받아 채운다. (4개는 번호가 붙은 행동 원칙 목록이며 학습자 진행 단계는 아니다)
6. **LLM 역할**: 접근법·근거 되묻기, 핵심 개념 설명, 구조 템플릿 제공. Projects 안에서 동작.
7. **산출물**: Project에 축적되는 대화·지식, 템플릿 기반 논문 개요·학습 가이드·아웃라인, Artifacts 창 생성물.
8. **필요 입력**: Project 참고 자료, custom instructions, 사용자의 추론·결론·근거 서술.
9. **원문 링크**: https://www.anthropic.com/news/introducing-claude-for-education — 확인(200) · https://www.anthropic.com/news/projects — 확인(200)
10. **확산 근거**: Northeastern University·LSE·Champlain College 캠퍼스 전체 계약 사례를 문서가 제시. Learning mode 는 Projects 안에서만 동작한다는 범위 제약이 문서에 있다.
11. **발행일**: 2025-04-02 (2026-10-14 수정)
12. **출처 채널**: EN-8

### T-EN-304 · The AI-Ready Canvas Course: Six Steps

1. **방법 이름**: The AI-Ready Canvas Course: Six Steps to Future-Proof Your Teaching
2. **출처 유형**: 교육기관 자료(MIT Sloan Teaching & Learning Technologies)
3. **제안자·배포처**: MIT Sloan STS / Shallon Silvestrone·Anna Wright
4. **한 줄 정의**: `"This isn't about pursuing perfection"` — 번역: "이것은 완벽을 추구하는 일이 아니다". AI 가 참조하는 콘텐츠의 구조·명료성·접근성이 결과 정확도에 영향을 준다는 전제를 문서가 명시한다.
5. **사용자 절차**: ① 1. Align Course Details Consistently — 강의계획서·캘린더·과제 설명·공지 정보 일치. ② 2. Structure Content with Proper Headings and Lists — 실제 제목 스타일(H1/H2/H3)과 목록 사용. ③ 3. Create Descriptive, Meaningful Links — 목적이 드러나는 링크 텍스트. ④ 4. Leverage Canvas's Built-in Accessibility Tool. ⑤ 5. Ensure Uploaded Files Are Properly Structured. ⑥ 6. Make All Content Machine-Readable — 검색 가능 PDF, 캐션·스크립트, 대체 텍스트.
6. **LLM 역할**: 절차에 LLM 단계 없음. AI 가 읽는 코스 콘텐츠의 구조를 정비하는 교수자 작업이다.
7. **산출물**: 정비된 코스 구조, 접근성 점검 결과, 기계가독 문서·캐션.
8. **필요 입력**: Canvas 과목, 강의계획서·과제·파일, Accessibility Checker.
9. **원문 링크**: https://mitsloanedtech.mit.edu/2025/05/14/the-ai-ready-canvas-course-six-steps-to-future-proof-your-teaching/ — 확인(200). 같은 사이트 후속 요청은 Wordfence 503.
10. **확산 근거**: 단계별 Quick Win 소요 시간 표기(15·15·10·10·20·20분). CAST UDL Guidelines 3.0, Sweller(2011) 인지부하 이론을 참고문헌으로 인용.
11. **발행일**: 2025-05-14
12. **출처 채널**: EN-8

### T-EN-305 · Duolingo Max

1. **방법 이름**: Duolingo Max (Video Call / Roleplay)
2. **출처 유형**: 업체 공식 문서
3. **제안자·배포처**: Duolingo
4. **한 줄 정의**: `"Duolingo Max Uses OpenAI's GPT-4 For New Learning Features"`(문서 제목) — 번역: "Duolingo Max 가 새 학습 기능에 OpenAI GPT-4 를 사용한다".
5. **사용자 절차**(재구성, 문서에 번호 단계 없음): ① 학습 언어를 고른다. ② Video Call 로 캐릭터(Lily)와 실시간 대화를 한다. ③ 통화 후 대화록(transcript)을 확인한다. ④ Roleplay 로 실세계 회화 시나리오를 연습하고 응답 정확성·복잡성 피드백을 받는다.
6. **LLM 역할**: 실시간 대화 상대, 이전 통화 내용 기억, 대화 후 피드백·개선 팁 제공.
7. **산출물**: 대화록, 응답별 피드백, XP.
8. **필요 입력**: 구독 tier, 앱(iOS·Android), 학습 언어.
9. **원문 링크**: https://blog.duolingo.com/duolingo-max/ — 확인(200). `duolingo.com/max` 는 앱 셸만 반환해 본문 열람 불가.
10. **확산 근거**: 188개국 iOS·Android 제공. 영어 사용자의 스페인어·프랑스어·독일어·이탈리아어·포르투갈어 학습은 두 기능, 일본어·한국어·중국어 학습은 Video Call 만 이용 가능(문서 명시).
11. **발행일**: 2023-03-14 (이후 갱신)
12. **출처 채널**: EN-8

### T-EN-306 · AI competency framework for students (UNESCO)

1. **방법 이름**: AI competency framework for students (학생용 AI 역량 프레임워크) — 3수준 Understand / Apply / Create
2. **출처 유형**: 교육기관 자료(국제기구 프레임워크)
3. **제안자·배포처**: UNESCO / Miao Fengchun·Shiohira Kelly·Lao Natalie
4. **한 줄 정의**: 목적 문구 `"responsible and creative citizens in the era of AI"` — 번역: "AI 시대의 책임 있고 창의적인 시민". 학생을 `"co-creators"` 이자 책임 있는 시민으로 설정한다.
5. **사용자 절차**: ① Understand 수준에서 AI 개념·윤리를 이해한다. ② Apply 수준에서 실제 과제에 적용한다. ③ Create 수준에서 AI 공동 창작자로 산출물을 만든다. (3수준은 순서가 있는 진행 단계이나 문서 요약에는 1·2·3 번호가 없다)
6. **LLM 역할**: 프레임워크의 학습 대상. 절차는 교육과정 설계자·교육자가 구성한다.
7. **산출물**: 12개 역량별 교육과정 목표, 영역별 교수법, 학생 역량 평가 체계.
8. **필요 입력**: 4개 영역(human-centred mindset / Ethics of AI / AI techniques and applications / AI system design) 매핑.
9. **원문 링크**: https://www.unesco.org/en/articles/ai-competency-framework-students — 확인(200). 전문 PDF(https://unesdoc.unesco.org/ark:/48223/pf0000391105_eng)는 미열람.
10. **확산 근거**: 4개 영역에 12개 역량 배치. 요약 페이지에는 적용상 제한·금지 조항이 제시되지 않는다.
11. **발행일**: 2024-08-08 (2026-01-16 최종 갱신)
12. **출처 채널**: EN-8

---

### T-EN-307 · Google Gemini 제품 문서

1. **방법 이름**: Google Gemini 제품 문서
2. **출처 유형**: 업체 공식 문서
3. **제안자·배포처**: Google
4. **한 줄 정의**: 미확보
5. **사용자 절차**: `06-institutions.md` §7 요약표가 `1~4단계 번호 명시`로 기록한다. 세부 단계 원문은 이 항목에서 대조하지 않았다.
6. **LLM 역할**: Gemini 모델이 대화·자료 요약을 제공한다(제품 문서 기준).
7. **산출물**: 제품 개요 문서
8. **필요 입력**: Google 계정
9. **원문 링크**: https://gemini.google/overview/ — 확인(200)
10. **확산 근거**: `06-institutions.md` §7 수록. 외부 재인용은 미확인
11. **발행일**: 미확인
12. **출처 채널**: EN-7


## 6부. 제품 내장 학습 루프 (10건)

출처: `07-products.md`. 각 제품은 ① 행동 순서 ② 요구 입력 ③ 세션 후 산출물 ④ 세션 간 상태 네 항목을 문서 본문에서 대조한 것이다. `07` 항목 2(Claude Learning mode)는 `T-EN-303` 으로 병합했고, 항목 1(NotebookLM)은 제품 단위 항목 `T-EN-007` 과 별도로 기능 단위 명칭 `Audio Overview` 만 `T-EN-401` 로 분리했다.

### T-EN-401 · Audio Overview (Gemini Notebook)

1. **방법 이름**: Audio Overview (오디오 개요). 형식 Deep Dive / The Brief / The Critique / The Debate — NotebookLM(현 문서 표기 Gemini Notebook)의 기능
2. **출처 유형**: 업체 공식 문서(Google 도움말 센터)
3. **제안자·배포처**: Google
4. **한 줄 정의**: 문서 제목 `Generate Audio Overview`. 동작 인용 `Open an existing notebook or create a new one and upload sources.` — 번역: "기존 노트북을 열거나 새로 만들어 소스를 업로드하라."
5. **사용자 절차**: ① 소스를 업로드한다. ② Studio 패널에서 Audio Overview 를 고른다. ③ 형식·언어·길이를 정한다. ④ 오디오를 들으며 소스 질의를 병행한다. ⑤ Interactive mode 에서 음성으로 질문한다(영어만).
6. **LLM 역할**: 소스 기반 대화 형식 오디오 생성, 형식·길이 지시 반영, 실시간 대화 호스트.
7. **산출물**: Audio Overview 아티팩트, 다운로드 오디오, 공유 링크.
8. **필요 입력**: 최소 1개 소스, 편집 권한, 형식·언어·길이 선택.
9. **원문 링크**: https://support.google.com/notebooklm/answer/16212820 — 확인(200).
10. **확산 근거**: 생성 형식 4종 열거. 이전 오디오는 Load 로 재호출, View custom prompt 로 생성 시 프롬프트 확인.
11. **발행일**: 미확인
12. **출처 채널**: EN-8

### T-EN-402 · Math Academy

1. **방법 이름**: Math Academy
2. **출처 유형**: 업체 공식 문서
3. **제안자·배포처**: Math Academy
4. **한 줄 정의**: `updating the student's knowledge graph upon the completion of each task` — 번역: "과제를 마칠 때마다 지식 그래프를 갱신한다".
5. **사용자 절차**: ① 적응형 진단 평가를 본다. ② 진단으로 배치·지식 그래프·맞춤 코스가 만들어진다. ③ 진단 리포트를 받는다. ④ 학습 태스크를 고른다. ⑤ 레슨을 진행한다(튜토리얼 → 예제 → 연습). ⑥ 150 XP 마다 퀴즈를 본다.
6. **LLM 역할**: 문서에 LLM 명시 없음 — 적응형 진단·지식 그래프·간격 반복 엔진이 구동한다.
7. **산출물**: 진단 리포트, 지식 그래프, 누적 XP·퀴즈 결과.
8. **필요 입력**: 진단 응답, 일일 XP 목표, 태스크·퀴즈 응답.
9. **원문 링크**: https://www.mathacademy.com/how-it-works — 확인(200).
10. **확산 근거**: 주간 리그(opt out 가능), `students never lose their accumulated XP`.
11. **발행일**: 미확인
12. **출처 채널**: EN-8

### T-EN-403 · RemNote

1. **방법 이름**: RemNote
2. **출처 유형**: 업체 공식 문서
3. **제안자·배포처**: RemNote
4. **한 줄 정의**: `Upload a PDF. Master Study Materials.` — 번역: "PDF 를 올리고 학습 자료를 다룬다".
5. **사용자 절차**: ① 자료를 업로드하거나 빈 노트를 연다. ② 노트를 쓰거나 필기를 텍스트로 변환한다. ③ PDF 에 주석을 단다. ④ 카드를 직접 만들거나 AI 로 생성한다. ⑤ 시험 날짜로 일일 스케줄을 받는다. ⑥ 간격 반복으로 복습한다.
6. **LLM 역할**: 카드·퀴즈 생성, 카드별 AI 설명, AI 튜터 질의응답.
7. **산출물**: 주석 PDF, 플래시카드 덱, 개인 연습 스케줄.
8. **필요 입력**: 원본 자료·노트, 시험 날짜, 카드.
9. **원문 링크**: https://www.remnote.com/ — 확인(200).
10. **확산 근거**: 기기 간 동기화·오프라인 재접속 동기화 명시. 스케줄 알고리즘 미확인.
11. **발행일**: 미확인
12. **출처 채널**: EN-8

### T-EN-404 · Mochi (mochi.cards)

1. **방법 이름**: Mochi (mochi.cards)
2. **출처 유형**: 업체 공식 문서
3. **제안자·배포처**: Mochi
4. **한 줄 정의**: `Take notes using Markdown` 및 `Learn efficiently with spaced-repetition reviews` — 번역: "Markdown 으로 노트를 쓴다" / "간격 반복 리뷰로 학습한다".
5. **사용자 절차**: ① Markdown 으로 노트를 쓴다. ② 같은 워크스페이스에서 카드를 만들고 템플릿을 쓴다. ③ 카드와 노트를 양방향 링크로 연결하고 태그·필터로 정리한다. ④ 간격 반복 리뷰로 복습한다.
6. **LLM 역할**: 문서에 LLM 생성 기능 명시 없음. 사전 조회·자동 번역·TTS 를 카드에 붙인다.
7. **산출물**: Markdown 노트와 연결된 카드, 태그·저장 뷰 정리 구조, 백업·동기화 데이터.
8. **필요 입력**: Markdown 텍스트, 카드 템플릿·태그 정의.
9. **원문 링크**: https://mochi.cards/ — 확인(200) · https://mochi.cards/docs/ — 확인(200).
10. **확산 근거**: `Your data is stored safely on your device and syncs seamlessly when you're online.` 문구로 로컬 저장 + 온라인 동기화를 명시.
11. **발행일**: 미확인
12. **출처 채널**: EN-8

### T-EN-405 · Traverse

1. **방법 이름**: Traverse (Create / Connect / Consolidate / Share)
2. **출처 유형**: 업체 공식 문서
3. **제안자·배포처**: Traverse
4. **한 줄 정의**: `Your maps become more valuable as your thoughts mature over time.` — 번역: "생각이 성숙해질수록 맵은 더 값어치 있게 된다".
5. **사용자 절차**: ① Create: 마인드맵에 노트·자료를 쏟아붓고 색으로 지식 덩어리를 만든다. ② Connect: 연결선과 양방향 링크로 관계를 적는다. ③ Consolidate: 항목마다 카드를 만들고 간격 반복·능동 회상으로 복습한다. ④ Share: 맵 링크를 보낸다.
6. **LLM 역할**: 문서에 LLM 명시 없음 — 마인드맵·카드·리뷰 엔진이 핵심이다.
7. **산출물**: 마인드맵과 원자적 노트, 플래시카드와 리뷰 상태, 대시보드 통계, 공유 링크.
8. **필요 입력**: 노트·자료 텍스트와 맵 구조, 노트 간 연결, (선택) 기존 Anki 덱.
9. **원문 링크**: https://traverse.link/ — 확인(200).
10. **확산 근거**: Anki 덱 임포트 시 스케줄 유지를 문서가 명시. 대시보드에 마스터리·스트릭 표시.
11. **발행일**: 미확인
12. **출처 채널**: EN-8

### T-EN-406 · Speak
1. **방법 이름**: Speak (Learn / Practice / Apply 3단계, Speak Tutor)
2. **출처 유형**: 업체 공식 문서
3. **제안자·배포처**: Speak
4. **한 줄 정의**: `When you speak during a Speak lesson, the app listens and gives you immediate feedback` — 번역: "Speak 레슨에서 말하면 앱이 듣고 즉시 피드백을 준다".
5. **사용자 절차**: ① 계정을 만들고 로그인한다. ② 온보딩에서 배울 언어를 고른다. ③ Learn 단계에서 원어민 표현·패턴을 배운다. ④ Practice 단계에서 같은 패턴을 새 상황에 반복한다. ⑤ Apply 단계에서 Speak Tutor AI 와 대화하고 피드백을 받는다.
6. **LLM 역할**: 실시간 발화 인식·교정 피드백, 실수·이력 기반 맞춤 리뷰, Made for You 레슨 생성.
7. **산출물**: 발음·표현 피드백 기록, 실수 기반 맞춤 리뷰(Plus), 스트릭·진도 추적.
8. **필요 입력**: 목표 언어, 실제 발화, 레슨 내 응답.
9. **원문 링크**: https://www.speak.com/ — 확인(200). how-it-works 경로는 404 로 제품 홈 대체.
10. **확산 근거**: 대상 언어를 스페인어·프랑스어·한국어·일본어·이탈리아어·중국어 간체 등으로 열거. 레슨 진도 저장 단위는 미확인.
11. **발행일**: 미확인
12. **출처 채널**: EN-8
### T-EN-407 · Praktika

1. **방법 이름**: Praktika (튜터 인물 Tama·Skye·Noah 등)
2. **출처 유형**: 업체 공식 문서
3. **제안자·배포처**: Praktika
4. **한 줄 정의**: `Your tutor speaks in your native language and guides you through the process` — 번역: "튜터가 모국어로 말하며 과정을 안내한다".
5. **사용자 절차**: ① 튜터를 고른다. ② 모국어 안내를 받으며 대화를 시작한다. ③ 목표·관심·속도에 맞춰 조정되는 학습 계획을 따른다. ④ 대화 중 교정과 자연스러운 표현을 받는다. ⑤ 주제를 정해 자유 대화를 한다.
6. **LLM 역할**: 모국어 안내, 실시간 교정, 학습 계획 적응, 튜터별 맥락 기억.
7. **산출물**: 메시지 단위 교정 피드백, 적응된 개인 학습 계획.
8. **필요 입력**: 모국어·학습 목표, 발화 또는 텍스트, 교정 강도(Soft/Balanced/Strict).
9. **원문 링크**: https://praktika.ai/ — 확인(200).
10. **확산 근거**: 교정 예시를 문서가 직접 제시. 대화 이력 보존 범위·기간은 미확인.
11. **발행일**: 미확인
12. **출처 채널**: EN-8
### T-KO-401 · 콴다 QANDA

1. **방법 이름**: 콴다 QANDA (Mathpresso)
2. **출처 유형**: 업체 공식 문서
3. **제안자·배포처**: Mathpresso (한국)
4. **한 줄 정의**: `나의 풀이를 찍어서 올리면 첨삭 받을 수 있어요.` — 원문 한국어 인용. 번역: 내 풀이 사진을 올리면 첨삭을 받을 수 있다는 안내.
5. **사용자 절차**: ① 모르는 문제를 촬영해 인식한다. ② 접근 전략과 단계별 풀이를 보며 스스로 푼다. ③ 모르면 선생님 동영상 풀이·손풀이를 본다. ④ 내 풀이를 찍어 올려 첨삭을 받는다. ⑤ 선생님 Q&A 로 질문한다. ⑥ 개념을 퀴즈로 만들어 외운다.
6. **LLM 역할**: 문제 인식, 단계별 풀이·접근 전략 제시, 풀이 첨삭, 퀴즈 생성. (문서는 개별 모델을 명시하지 않는다)
7. **산출물**: 풀이 열람 기록·첨삭 결과, 생성한 퀴즈, 누적 순공시간 기록.
8. **필요 입력**: 문제 이미지, 내 풀이 이미지, 질문 텍스트, 퀴즈 범위.
9. **원문 링크**: https://qanda.ai/ko — 확인(200). 영문 진입점 https://qanda.ai/en 도 200.
10. **확산 근거**: 계정 단위로 퀴즈·타이머 기록 유지, 무료 일일 질문 수·프리미엄 범위를 계정 상태로 관리. 이력 보존 기간·동기화 방식은 미확인.
11. **발행일**: 미확인
12. **출처 채널**: EN-8
### T-JA-401 · スタディサプリ (教えてAI)

1. **방법 이름**: スタディサプリ (스터디서플리) / 教えてAI (가르쳐줘 AI) — Recruit
2. **출처 유형**: 업체 공식 문서
3. **제안자·배포처**: Recruit (일본)
4. **한 줄 정의**: 기능 명칭 `教えてAI`. 단계 서술 인용: STEP2 에서 AI 가 정답 대신 `풀이법과 힌트` 를 단계적으로 제시한다(문서 서술).
5. **사용자 절차**: ① 강의를 시청한다(7교과 26과목). ② 모르는 문제를 촬영해 教えてAI 에 넣는다. ③ STEP2 에서 정답 대신 풀이법·힌트를 단계적으로 받는다. ④ STEP3 에서 추가 질문·대화로 막힌 부분을 이어 묻는다. ⑤ 다시 프로 강사 강의로 돌아가 보충한다.
6. **LLM 역할**: 문제 인식, 정답 대신 단계적 풀이법·힌트 제시, 추가 질의 대화.
7. **산출물**: AI 풀이법·힌트와 추가 질의 응답, 강의 시청 진도.
8. **필요 입력**: 문제 이미지, 추가 질문 텍스트, 학년 설정(고1 이상), 기능 on/off.
9. **원문 링크**: https://studysapuri.jp/course/high/ — 확인(200) · https://studysapuri.jp/ — 확인(200).
10. **확산 근거**: 教えてAI 는 이용 횟수에 따라 일시 제한이 걸리고 매주 월요일에 해제된다(문서 명시). 진도 화면 세부 사양은 미확인.
11. **발행일**: 미확인
12. **출처 채널**: EN-8
### T-DE-401 · simpleclub

1. **방법 이름**: simpleclub / AI Co-Pilot (Lernplan)
2. **출처 유형**: 업체 공식 문서
3. **제안자·배포처**: simpleclub (독일)
4. **한 줄 정의**: `Erstellt Lernpläne, digitalisiert Firmendokumente` — 번역: "학습 계획을 만들고 기업 문서를 디지털화한다".
5. **사용자 절차**: ① AI Co-Pilot 이 학습 계획(Lernplan)을 만들고 기업 문서를 학습 자료로 바꾼다. ② IHK 교육과정 콘텐츠와 모의고사(GAP 1·GAP 2)로 학습한다. ③ AI 튜터에게 질문해 설명·요약을 받는다. ④ 자유서술(Freitext) 답안을 제출해 자동 채점·피드백을 받는다. ⑤ 교육 담당자는 계획을 배정하고 진도를 조회한다.
6. **LLM 역할**: 학습 계획 생성, 문서→학습 자료 변환, 튜터 설명·요약, 자유서술 자동 채점·피드백.
7. **산출물**: Lernplan, 인터랙티브 학습 콘텐츠, 자동 채점 결과·개인화 피드백, 진도 기록.
8. **필요 입력**: 학습 목표·기업 문서·기존 콘텐츠, 학습자 질문, 자유서술 답안.
9. **원문 링크**: https://simpleclub.com/ — 확인(200).
10. **확산 근거**: 학습관리(Lernmanagement) 아래 배정 계획·개인 진도 유지, 조직 단위 계정 공유(문서 서술). 계정 이전은 미확인.
11. **발행일**: 미확인
12. **출처 채널**: EN-8

---

## 7부. 명칭 계보 — LLM 추론·조사 계열 (15건)

출처: `08-naming-lineage.md`(N-01~N-15, N-17)와 `09-adaptive.md`(A-04). 이 15건은 스트림이 **arXiv API 메타데이터(제목·저자·최초 등록일)만 대조**했고 논문 본문을 인용하지 않았다. N-07(CoVe)은 `T-EN-110` 으로 병합했으므로 이 부에서 제외했다(N-17 Deep research 는 `T-EN-515`). 따라서 이 부의 필드 4 는 `미확인`(정의 문장 미확보)이고, 필드 5(사용자 절차)는 **논문이 정의한 절차 단계**만 옮겼다. 재구성한 경우 `(재구성)`을 붙였다.

### T-EN-501 · Chain-of-Thought (CoT)

1. **방법 이름**: Chain-of-Thought (CoT, 사고 사슬)
2. **출처 유형**: 프리프린트
3. **제안자·배포처**: Wei et al.
4. **한 줄 정의**: 미확인 — 스트림은 제목·저자·등록일만 대조했고 정의 문장을 인용하지 않았다.
5. **사용자 절차**(재구성): ① 문제를 제시한다. ② 최종 답 전에 중간 추론 단계를 서술하게 한다. ③ 단계별 서술을 근거로 최종 답을 받는다.
6. **LLM 역할**: 중간 추론 단계를 명시적으로 생성하고 그 위에서 답을 낸다.
7. **산출물**: 추론 단계 열 + 최종 답.
8. **필요 입력**: 문제, (선택) 단계 예시.
9. **원문 링크**: https://arxiv.org/abs/2201.11903 — 미확인(스트림은 API 메타데이터만 대조)
10. **확산 근거**: `08` §1 N-01. 최초 등록 2022-01-28. 제목 자체가 명명 출처.
11. **발행일**: 2022-01-28 (최초 등록일)
12. **출처 채널**: EN-1
### T-EN-502 · Self-Consistency

1. **방법 이름**: Self-Consistency (자기 일관성)
2. **출처 유형**: 프리프린트
3. **제안자·배포처**: Wang et al.
4. **한 줄 정의**: 미확인 — 메타데이터만 대조했다.
5. **사용자 절차**(재구성): ① 문제를 제시한다. ② 여러 추론 경로를 생성한다. ③ 경로들의 답 중 가장 일관되게 나타나는 답을 고른다.
6. **LLM 역할**: 다중 추론 경로 생성과 답 일관성 판정.
7. **산출물**: 다중 경로와 선택된 답.
8. **필요 입력**: 문제, 반복 횟수 설정.
9. **원문 링크**: https://arxiv.org/abs/2203.11171 — 미확인(메타데이터만 대조)
10. **확산 근거**: `08` N-02. CoT 의 디코딩 단계를 바꾸는 하위 결합 기법으로 구분.
11. **발행일**: 2022-03-21 (최초 등록일)
12. **출처 채널**: EN-1

### T-EN-503 · ReAct

1. **방법 이름**: ReAct (Reason+Act)
2. **출처 유형**: 프리프린트
3. **제안자·배포처**: Yao et al.
4. **한 줄 정의**: 미확인 — 메타데이터만 대조했다.
5. **사용자 절차**(재구성): ① 과제와 사용할 도구를 준다. ② 추론 문장과 도구 호출을 번갈아 내게 한다. ③ 도구 관찰 결과를 다음 추론에 넣고 반복한다.
6. **LLM 역할**: 추론 트레이스와 행동(도구 호출)을 교차 생성.
7. **산출물**: 추론·행동 교차 기록과 관찰 결과.
8. **필요 입력**: 과제, 호출 가능한 도구·검색.
9. **원문 링크**: https://arxiv.org/abs/2210.03629 — 미확인(메타데이터만 대조)
10. **확산 근거**: `08` N-03. 최초 등록 2022-10-06.
11. **발행일**: 2022-10-06 (최초 등록일)
12. **출처 채널**: EN-1

### T-EN-504 · Tree of Thoughts (ToT)

1. **방법 이름**: Tree of Thoughts (ToT, 사고 나무)
2. **출처 유형**: 프리프린트
3. **제안자·배포처**: Yao et al.
4. **한 줄 정의**: 미확인 — 메타데이터만 대조했다.
5. **사용자 절차**(재구성): ① 문제를 여러 사고 후보로 분기해 생성한다. ② 각 후보를 평가한다. ③ 유망한 가지만 확장하거나 이전 분기점으로 돌아간다. ④ 채택된 경로로 답을 낸다.
6. **LLM 역할**: 사고 후보 생성·평가·확장·백트래킹.
7. **산출물**: 사고 트리와 채택 경로.
8. **필요 입력**: 문제, 탐색 폭·깊이 설정.
9. **원문 링크**: https://arxiv.org/abs/2305.10601 — 미확인(메타데이터만 대조)
10. **확산 근거**: `08` N-04. CoT 와 병합하지 않고 상위 변형으로 표기.
11. **발행일**: 2023-05-17 (최초 등록일)
12. **출처 채널**: EN-1
### T-EN-505 · Retrieval-Augmented Generation (RAG)

1. **방법 이름**: Retrieval-Augmented Generation (RAG, 검색 증강 생성). 중국어권 표기 `检索增强生成` / `檢索增強生成` — 통칭 표기는 2차 자료 근거
2. **출처 유형**: 프리프린트
3. **제안자·배포처**: Lewis et al.
4. **한 줄 정의**: 미확인 — 메타데이터만 대조했다.
5. **사용자 절차**(재구성): ① 질문을 준다. ② 외부 문서 색인에서 관련 문서를 검색한다. ③ 검색 결과를 조건으로 답을 생성한다.
6. **LLM 역할**: 검색된 문서를 근거로 응답 생성.
7. **산출물**: 검색 근거와 생성 답.
8. **필요 입력**: 문서 색인, 검색기, 질문.
9. **원문 링크**: https://arxiv.org/abs/2005.11401 — 미확인(메타데이터만 대조)
10. **확산 근거**: `08` N-05. zh 표기는 같은 절차의 번역 명칭(2차 위키백과 근거).
11. **발행일**: 2020-05-22 (최초 등록일)
12. **출처 채널**: EN-1

### T-EN-506 · Reflexion

1. **방법 이름**: Reflexion (리플렉시온, 반성 메모리)
2. **출처 유형**: 프리프린트
3. **제안자·배포처**: Shinn et al.
4. **한 줄 정의**: 미확인 — 메타데이터만 대조했다.
5. **사용자 절차**(재구성): ① 과제를 수행한다. ② 결과에 대한 언어 피드백을 받는다. ③ 그 피드백을 반성 메모리로 축적해 다음 시도에 넣는다.
6. **LLM 역할**: 수행·자기 평가·반성 메모 작성. 가중치 갱신은 없다.
7. **산출물**: 에피소드별 반성 메모.
8. **필요 입력**: 과제, 반복 시도 예산.
9. **원문 링크**: https://arxiv.org/abs/2303.11366 — 미확인(메타데이터만 대조)
10. **확산 근거**: `08` N-06. '반성'이라는 일반어와 구분해 고유 명칭으로 등록.
11. **발행일**: 2023-03-20 (최초 등록일)
12. **출처 채널**: EN-1

### T-EN-507 · GraphRAG

1. **방법 이름**: GraphRAG
2. **출처 유형**: 프리프린트
3. **제안자·배포처**: Edge et al.
4. **한 줄 정의**: 미확인 — 메타데이터만 대조했다.
5. **사용자 절차**(재구성): ① 문서에서 개체와 관계를 추출해 그래프를 만든다. ② 커뮤니티 단위 요약을 생성한다. ③ 질문에 대해 그래프·요약을 검색해 답한다.
6. **LLM 역할**: 개체·관계 추출, 커뮤니티 요약, 검색 근거 기반 응답.
7. **산출물**: 개체 그래프, 커뮤니티 요약, 답변.
8. **필요 입력**: 문서 집합, 그래프 구축 파이프라인.
9. **원문 링크**: https://arxiv.org/abs/2404.16130 — 미확인(메타데이터만 대조)
10. **확산 근거**: `08` N-08. RAG 의 검색 단위를 그래프로 바꾼 변형.
11. **발행일**: 2024-04-24 (최초 등록일)
12. **출처 채널**: EN-1
### T-EN-508 · Few-shot prompting / in-context learning

1. **방법 이름**: Few-shot prompting / in-context learning (퓨샷 프롬프팅 / 문맥 내 학습)
2. **출처 유형**: 프리프린트
3. **제안자·배포처**: Brown et al.
4. **한 줄 정의**: 미확인 — 메타데이터만 대조했다.
5. **사용자 절차**(재구성): ① 과제 설명과 예시 몇 개를 프롬프트에 넣는다. ② 같은 형식으로 새 입력을 준다. ③ 모델이 예시 형식을 따라 출력한다.
6. **LLM 역할**: 프롬프트 안 예시에서 과제 규칙을 추론해 적용.
7. **산출물**: 예시 형식에 맞춘 출력.
8. **필요 입력**: 과제 설명, 입출력 예시 2~5건.
9. **원문 링크**: https://arxiv.org/abs/2005.14165 — 미확인(메타데이터만 대조)
10. **확산 근거**: `08` N-09. '퓨샷'과 '문맥 내 학습'은 같은 현상의 두 표기.
11. **발행일**: 2020-05-28 (최초 등록일)
12. **출처 채널**: EN-1

### T-EN-509 · Least-to-Most Prompting

1. **방법 이름**: Least-to-Most Prompting (최소→최대 프롬프팅)
2. **출처 유형**: 프리프린트
3. **제안자·배포처**: Zhou et al.
4. **한 줄 정의**: 미확인 — 메타데이터만 대조했다.
5. **사용자 절차**(재구성): ① 복합 문제를 하위 문제 목록으로 분해한다. ② 쉬운 하위 문제부터 순서대로 풀이한다. ③ 앞선 답을 조건으로 다음 하위 문제를 풀어 원문제에 도달한다.
6. **LLM 역할**: 문제 분해, 하위 문제 순차 해결, 답 통합.
7. **산출물**: 하위 문제 목록과 단계별 풀이.
8. **필요 입력**: 복합 문제.
9. **원문 링크**: https://arxiv.org/abs/2205.10625 — 미확인(메타데이터만 대조)
10. **확산 근거**: `08` N-10. ToT 와 분해 기준이 달라 별도 명칭.
11. **발행일**: 2022-05-21 (최초 등록일)
12. **출처 채널**: EN-1

### T-EN-510 · Step-Back Prompting

1. **방법 이름**: Step-Back Prompting (한 걸음 물러나기)
2. **출처 유형**: 프리프린트
3. **제안자·배포처**: Zheng et al.
4. **한 줄 정의**: 미확인 — 메타데이터만 대조했다.
5. **사용자 절차**(재구성): ① 세부 질문에서 상위 개념·원리를 묻는 질문을 먼저 만든다. ② 상위 질문에 답한다. ③ 그 답을 근거로 원래 세부 질문에 답한다.
6. **LLM 역할**: 상위 질문 도출, 원리 수준 답변, 원 질문에 적용.
7. **산출물**: 상위 질문·원리 답변과 원 질문 답.
8. **필요 입력**: 세부 질문.
9. **원문 링크**: https://arxiv.org/abs/2310.06117 — 미확인(메타데이터만 대조)
10. **확산 근거**: `08` N-11.
11. **발행일**: 2023-10-09 (최초 등록일)
12. **출처 채널**: EN-1
### T-EN-511 · LLM-as-a-judge

1. **방법 이름**: LLM-as-a-judge (LLM 평가자)
2. **출처 유형**: 프리프린트
3. **제안자·배포처**: Zheng et al.
4. **한 줄 정의**: 미확인 — 메타데이터만 대조했다.
5. **사용자 절차**(재구성): ① 평가할 출력 쌍과 평가 기준을 준다. ② 강한 LLM 에게 둘 중 어느 쪽이 기준을 만족하는지 판정하게 한다. ③ 판정 근거를 함께 받는다.
6. **LLM 역할**: 출력 품질 비교 판정자.
7. **산출물**: 쌍대 비교 판정과 근거.
8. **필요 입력**: 평가할 출력, 평가 기준, 판정 모델.
9. **원문 링크**: https://arxiv.org/abs/2306.05685 — 미확인(메타데이터만 대조)
10. **확산 근거**: `08` N-12. 벤치마크 명칭(MT-bench, Chatbot Arena)과 구분해 기법명으로 등록.
11. **발행일**: 2023-06-09 (최초 등록일)
12. **출처 채널**: EN-1

### T-EN-512 · Program of Thoughts (PoT)

1. **방법 이름**: Program of Thoughts (PoT, 생각의 프로그램)
2. **출처 유형**: 프리프린트
3. **제안자·배포처**: Chen et al.
4. **한 줄 정의**: 미확인 — 메타데이터만 대조했다.
5. **사용자 절차**(재구성): ① 문제를 준다. ② 추론을 언어로 서술하면서 계산 부분은 실행 가능한 코드로 표현하게 한다. ③ 코드를 외부 실행기에서 돌려 결과를 받는다.
6. **LLM 역할**: 추론 서술과 계산 코드 생성. 계산 실행은 외부 실행기.
7. **산출물**: 추론 서술 + 실행 코드 + 실행 결괴.
8. **필요 입력**: 문제, 코드 실행 환경.
9. **원문 링크**: https://arxiv.org/abs/2211.12588 — 미확인(메타데이터만 대조)
10. **확산 근거**: `08` N-13. CoT 의 변형이나 계산 주체가 달라 별도 명칭.
11. **발행일**: 2022-11-22 (최초 등록일)
12. **출처 채널**: EN-1

### T-EN-513 · Self-Refine

1. **방법 이름**: Self-Refine (자기 수정)
2. **출처 유형**: 프리프린트
3. **제안자·배포처**: Madaan et al.
4. **한 줄 정의**: 미확인 — 메타데이터만 대조했다.
5. **사용자 절차**(재구성): ① 초안을 생성한다. ② 같은 모델에게 자기 피드백을 쓰게 한다. ③ 피드백을 반영해 수정본을 만든다. ④ 만족할 때까지 반복한다.
6. **LLM 역할**: 생성·자기 피드백·수정의 반복.
7. **산출물**: 초안, 피드백, 수정본.
8. **필요 입력**: 과제, 반복 상한.
9. **원문 링크**: https://arxiv.org/abs/2303.17651 — 미확인(메타데이터만 대조)
10. **확산 근거**: `08` N-14. Reflexion 과 달리 에피소드 메모리 축적을 요건으로 두지 않음.
11. **발행일**: 2023-03-30 (최초 등록일)
12. **출처 채널**: EN-1
### T-EN-514 · Self-RAG

1. **방법 이름**: Self-RAG (자기 검색 증강 생성)
2. **출처 유형**: 프리프린트
3. **제안자·배포처**: Asai et al.
4. **한 줄 정의**: 미확인 — 메타데이터만 대조했다.
5. **사용자 절차**(재구성): ① 질문에 대해 검색이 필요한지 모델이 스스로 판단하게 한다. ② 필요하면 검색하고, 검색 결과의 유용성을 평가한다. ③ 판단 결과를 제어 신호로 응답을 생성한다.
6. **LLM 역할**: 검색 필요 여부 판단, 근거 관련성 평가, 반성 토큰으로 생성 제어.
7. **산출물**: 검색 판단 기록, 평가 신호, 응답.
8. **필요 입력**: 질문, 검색기, 제어 토큰이 학습된 모델.
9. **원문 링크**: https://arxiv.org/abs/2310.11511 — 미확인(메타데이터만 대조)
10. **확산 근거**: `08` N-15. RAG 의 변형으로 표기.
11. **발행일**: 2023-10-17 (최초 등록일)
12. **출처 채널**: EN-1

### T-EN-515 · Deep research

1. **방법 이름**: Deep research (딥 리서치)
2. **출처 유형**: 업체 공식 문서
3. **제안자·배포처**: OpenAI
4. **한 줄 정의**: `a new agentic capability that conducts multi-step research on the internet` — 번역: "인터넷에서 다단계 조사를 수행하는 새로운 에이전트 능력". (08 §2 인용문)
5. **사용자 절차**: ① 프롬프트를 준다. ② 시스템이 웹 소스를 찾아 분석·종합한다. ③ 진행 상황을 실시간으로 보며 후속 프롬프트·새 소스로 중단해 보정한다. ④ 인용이 붙은 보고서를 받는다.
6. **LLM 역할**: 다단계 웹 검색·분석·종합, 출처 인용 보고서 작성, 후속 지시 반영.
7. **산출물**: 출처 인용이 붙은 조사 보고서.
8. **필요 입력**: 조사 프롬프트, (선택) 참고 파일·스프레드시트.
9. **원문 링크**: https://openai.com/index/introducing-deep-research/ — 확인(200, 09-adaptive A-04)
10. **확산 근거**: `08` N-17 및 `09` A-04. 자료 첨부 시 조사 대상 집합이 달라짼다(`Currently, deep research can access the open web and any uploaded files.`).
11. **발행일**: 미확인(페이지 내 2025-02 이후 업데이트 문구만 확인)
12. **출처 채널**: EN-8

---
## 부록 A. 전통기법 — `전통기법(LLM 미사용)` 태그 (3건)

이 절의 항목은 절차 안에 LLM 단계가 없다. `08-naming-lineage.md` §4-1 에서 분리한 원형 기법이며, 12필드는 같은 양식으로 채우되 필드 6에 미사용 사실을 명시한다.

### T-EN-601 · Cornell Note-taking System

1. **방법 이름**: Cornell Note-taking System (코넬 노트필기법, 코넬 노트). 중국어권 표기 `康奈尔笔记法` / `5R笔记法`(2차 근거)
2. **출처 유형**: 교육기관 자료
3. **제안자·배포처**: Cornell University Learning Strategies Center (원 개발 Walter Pauk)
4. **한 줄 정의**: `The Cornell Note-Taking System was originally developed by Cornell education professor, Walter Pauk.` — 번역: "코넬 노트필기 시스템은 코넬 대학 교육학 교수 월터 포크가 개발했다". (`01-channels.md` §6 본문 인용)
5. **사용자 절차**: ① 페이지를 노트·단서·요약 세 구역으로 나눈다. ② 노트 구역에 Record 한다. ③ 단서 구역에 질문을 적는다. ④ Recite·Reflect·Review 순으로 복습한다. (5R 단계)
6. **LLM 역할**: 원형은 LLM 미사용. 원문 5단계에 LLM 단계가 없다.
7. **산출물**: 코넬 형식 노트, 질문 열, 요약.
8. **필요 입력**: 필기 도구, 강의·교재.
9. **원문 링크**: https://lsc.cornell.edu/how-to-study/taking-notes/cornell-note-taking-system/ — 확인(200). 원저 서지 How to Study in College, 10th ed., Wadsworth, 2010, ISBN 978-1-4390-8446-5.
10. **확산 근거**: 한국어 서점 유통명 `코넬 노트`(교보문고 검색 200), 중국어권 `康奈尔笔记法`(2차). 다국어 명칭이 유통됨.
11. **발행일**: 미확인(원저 1940년대 제시, 10판 2010)
12. **출처 채널**: EN-3

### T-EN-602 · Textbook Reading Systems (SQ3R 계열)

1. **방법 이름**: Textbook Reading Systems (교재 읽기 시스템, SQ3R 계열)
2. **출처 유형**: 교육기관 자료
3. **제안자·배포처**: Cornell University Learning Strategies Center
4. **한 줄 정의**: 미확인 — PDF 본문 대조를 하지 않았다(200 응답만 확인).
5. **사용자 절차**: ① Survey 로 장을 훑는다. ② Question 으로 질문을 만든다. ③ Read 로 읽는다. ④ Recite 로 요약해 말한다. ⑤ Review 로 복습한다. (명칭이 가리키는 SQ3R 단계 구성 — PDF 본문 대조 미확인)
6. **LLM 역할**: 원형은 LLM 미사용.
7. **산출물**: 장별 질문 목록과 요약.
8. **필요 입력**: 교재.
9. **원문 링크**: https://lsc.cornell.edu/wp-content/uploads/2015/10/Textbook-Reading-Systems.pdf — 확인(200). PDF 본문 대조는 미확인.
10. **확산 근거**: Cornell LSC 가 교재 읽기 시스템 자료로 공개. 단계 명칭의 다국어 확산은 미확인.
11. **발행일**: 미확인
12. **출처 채널**: EN-3

### T-JA-601 · 三色ボールペン情報活用術

1. **방법 이름**: 三色ボールペン情報活用術 (산쇼쿠 볼펜 정보활용술)
2. **출처 유형**: 단행본
3. **제안자·배포처**: 齋藤孝 (사이토 타카시) / 角川書店
4. **한 줄 정의**: 미확인 — 서지(CiNii Books NCID BA62492167)만 확인했고 본문 정의문을 인용하지 않았다.
5. **사용자 절차**: ① 텍스트를 읽으며 중요도를 판단한다. ② 빨강·파랑·초록 볼펜으로 표시를 나눠 한다. ③ 표시를 근거로 요약·정리한다. (서지 정보만 확인된 명칭 — 세부 규칙은 본문 미확인)
6. **LLM 역할**: 원형은 LLM 미사용. LLM 결합 1차 문서는 미확인.
7. **산출물**: 색별 표시가 된 텍스트, 정리 노트.
8. **필요 입력**: 텍스트, 3색 볼펜.
9. **원문 링크**: https://ci.nii.ac.jp/ncid/BA62492167 — 확인(CiNii Books OpenSearch 200)
10. **확산 근거**: 일본 국립정보학연구소 서지에 등재(ISBN 4047041351, NCID BA62492167, 2003).
11. **발행일**: 2003
12. **출처 채널**: JA-1
---

## 부록 B. 미확인 후보 (항목 아님 — 집계 제외)

아래 8건은 **2차 자료 또는 본문 미확인** 상태다. `00-index.md` §6 규칙에 따라 12필드 정식 항목으로 승격하지 않았다.

| 후보 | 확인한 것 | 항목으로 세우지 않은 이유 |
|---|---|---|
| 康奈尔笔记法 / 5R笔记法 (ZH) | zh.wikipedia 요약 본문 200 | 원형은 `T-EN-601`. 별도 기법이 아니라 번역명이다(2차 근거만 있음). |
| Técnica Pomodoro (ES) | es.wikipedia 요약 200 (창시자 Francesco Cirillo, 1980년대 말) | 1차 출처(치릴로 원저·공식 문서) 미확보. |
| Repaso espaciado (ES) | es.wikipedia 요약 200 | 1차 출처 미확보. |
| Lernkartei (DE) | de.wikipedia 요약 200 | 1차 출처 미확보. Leitner-System 명칭과의 연결도 미확인. |
| 百度百科 康奈尔笔记法 | 200 응답이지만 캐펼 페이지 | 본문 없음. |
| 百지복습 / 오답노트 (KO) | 명칭만 검색됨 | 1차 출처 미확보(`08` §4-1 에서 후보로만 기록). |
| Zettelkasten + LLM | GitHub 저장소 여러 건 검색 | 절차·정의를 원문 대조한 1차 문서 미확정(`04` §11). |
| ELI5 (Explain Like I'm Five) | r0hna 문서 3번 프롬프트가 유사 형태 | 원출처 서븰레딪 403 으로 창설 기록·규칙을 대조하지 못함. |

> 위 표는 후보 목록이지 항목이 아니다. 항목 수(78)에도 포함하지 않는다.

---

## 8. 병합 대장 (중복 제거 기록)

| 병합 결과 | 합쳐진 원본 | 병합 근거 |
|---|---|---|
| `T-EN-110`(생성-검증 루프 CoVe) | `02` 항목 10 + `08` N-07 | 같은 arXiv:2309.11495. 4단계 절차 일치. |
| `T-EN-303`(Claude Learning mode) | `06` 항목 3 + `07` 항목 2 + `09` A-02 | 같은 공식 문서(anthropic.com/news/introducing-claude-for-education). |
| `T-EN-302`(ChatGPT Study Mode) | `06` 항목 2 + `09` A-01 | 같은 공식 문서(openai.com/index/chatgpt-study-mode). |
| `T-EN-007`(NotebookLM) | `04` T-EN-007 | 원 식별자 유지. `07` 항목 1 은 기는 단위 명칭 `Audio Overview` 만 `T-EN-401` 로 분리. |
| `T-EN-502`~`514`(추론 계열 13건) | `08` N-02~N-15 중 N-07 제외 | 각 arXiv ID 1건. N-07 은 CoVe 로 병합. |
| `T-EN-515`(Deep research) | `08` N-17 + `09` A-04 | 같은 1차 문서(openai.com/index/introducing-deep-research). |
| `T-EN-601`(Cornell) | `01` §6 예시 + `08` N-16 + `08` §4-1 | 같은 Cornell LSC 문서. zh·ko 표기는 별칭으로 흡수. |
| `T-EN-602`(SQ3R 계열) | `08` §4-1 | 별도 1차 PDF(LSC Textbook Reading Systems). |
| `T-JA-601`(三色ボールペン術) | `01` §6 예시 + `08` §4-1 | 같은 CiNii 서지(BA62492167). |
| `T-DE-902` | `05` DE-01 | 카탈로그에 없던 독일어 항목을 `05` 에서 승격. 원 식별자 DE-01 → T-DE-902. |
| `T-PT-901` | `05` PT-01 | 카탈로그에 없던 포르투갈어 항목을 `05` 에서 승격. 원 식별자 PT-01 → T-PT-901. |
| `T-ES-901` | `05` ES-01 | 카탈로그에 없던 스페인어 항목을 `05` 에서 승격. 원 식별자 ES-01 → T-ES-901. |

**병합하지 않은 것**

- `08` N-01~N-15 중 다른 언어권 통칭이 `미확인`인 15행은 동의어 쌍으로 세지 않고, 통칭을 `미확인`으로 옮겼다(부모 지시 #38 반영).
- NotebookLM(2023 블로그)과 Gemini Notebook(2026 도움말)은 같은 제품인지 `09` A-03 에서 미확인으로 남았으므로 제품 단위 항목 `T-EN-007` 과 기능 단위 `T-EN-401` 을 분리해 두었다.
- `02` 항목 5(SOCRATIC QUESTIONING 재귀 분해)와 `02` 항목 1(소크라테스 6기법)은 절차 목적이 달라 병합하지 않았다.

---

## 9. 최종 집계

| 구분 | 건수 | 근거 |
|---|---|---|
| 1부 영어권 학술 | 14 | T-EN-101~114 |
| 2부 비영어권 학술 | 4 | T-JA-101~102, T-KO-101~102 |
| 3부 영어권 실무 | 9 | T-EN-001~009 |
| 4부 비영어권 실무 | 6 | T-JA-201~203, T-ZH-201~203 |
| 5부 기관·국제기구 | 6 | T-EN-301~306 |
| 6부 제품 내장 루프 | 10 | T-EN-401~407, T-KO-401, T-JA-401, T-DE-401 |
| 7부 명칭 계보(LLM 추론·조사) | 15 | T-EN-501~515 |
| **본문 합계** | **65** | |
| 부록 A 전통기법 | 3 | T-EN-601, T-EN-602, T-JA-601 |
| **라운드1 소계** | **68** | 65 + 3 |
| 라운드2 보강 | 7 | T-KO-901~902, T-EN-901~903, T-JA-901, T-DE-901 |
| `05` 누락분 병합 | 3 | T-DE-902, T-PT-901, T-ES-901 |
| **카탈로그 합계** | **78** | 68 + 7 + 3 = 78 |
| wave 1 신규(권위 소스 1인칭 워크플로) | 16 | N-EN-001~003, N-EN-101~103, N-EN-201~206, N-JA-001~003, N-KO-001 — §11 |
| **새 총계** | **94** | **78 + 16 = 94** |
| 부록 B 미확인 후보 | 8 | 집계 제외 |

### 언어권 분포

| 언어권 | 본문 | 부록 A | R2·병합 | 합계 | 항목 |
|---|---|---|---|---|---|
| 영어 (EN) | 52 | 2 | 3 | 57 | 101~114, 001~009, 301~307, 401~407, 501~515, 601~602, 901~903 |
| 한국어 (KO) | 3 | 0 | 2 | 5 | 101, 102, 401, 901, 902 |
| 일본어 (JA) | 6 | 1 | 1 | 8 | 101, 102, 201~203, 401, 601, 901 |
| 중국어 (ZH) | 3 | 0 | 0 | 3 | 201~203 |
| 독일어 (DE) | 1 | 0 | 2 | 3 | 401, 901, 902 |
| 스페인어 (ES) | 0 | 0 | 1 | 1 | 901 |
| 포르투갈어 (PT) | 0 | 0 | 1 | 1 | 901 |
| **합계** | **65** | **3** | **10** | **78** | |

검산: EN 14+9+6+7+15+1(307)=52(본문), +2(부록 A)+3(R2)=57, KO 2+1+2=5, JA 2+3+1+1+1=8, ZH 3, DE 1+1+1=3, ES 1, PT 1 → 57+5+8+3+3+1+1 = 78. 본문 합계 65, 부록 A 3, 라운드1 소계 68. 항목 수 68(라운드1) + 7(R2) + 3(`05` 누락분) = 78.


---

## 라운드2 보강 (항목 7건)

- 근거: 라운드2 워커 산출물 `05-practitioner-nonen.md`(w22), `06-institutions.md`(w23), `08-naming-lineage.md`(w24)에서 **새로 추가되거나 값이 바뀐 항목만** 골라 위 1~7부와 같은 12필드 양식으로 옮겼다.
- 기존 1~7부·부록 A(68건)에 이 부록 7건과 `05` 누락분 3건(T-DE-902·T-PT-901·T-ES-901)을 더해 카탈로그 합계는 78건이다. §0-5·§9 를 78 기준으로 갱신했다.
- ID 대역은 기존과 겹치지 않게 `T-XX-9xx` 를 썼다. `08` §1의 명칭 쌍 22개 중 항목으로 승격하지 않은 것은 §R2-2 표에 상태만 적었다.
- 링크 표기는 기존과 같다: `확인`=`curl.exe` 응답을 받고 값을 읽음, `미확인`=응답 미확보 또는 본문 미대조.

### R2-1. 신규 항목

### T-KO-901 · AI로 공부하기, 요약부터 퀴즈와 오답 정리까지 하루 20분 루프

1. **방법 이름**: AI로 공부하기, 요약부터 퀴즈와 오답 정리까지 하루 20분 루프 (원제 그대로, 한국어). 글 안에서 쓰는 명칭: `복습 루프`, `세 단계를 한 바퀴`, `하루 20분`
2. **출처 유형**: 커뮤니티 원게시물(네이버 블로그)
3. **제안자·배포처**: 네이버 블로그 `aboutalren`. 작성자 닉네임·실명은 페이지 HTML에 없어 `미확인`
4. **한 줄 정의**: 제목 원문 `"AI로 공부하기, 요약부터 퀴즈와 오답 정리까지 하루 20분 루프"` — 번역: "AI로 공부하기, 요약부터 퀴즈와 오답 정리까지 하루 20분 루프". 본문에 별도 정의 문장은 없고 제목이 절차 요약을 겸한다. 글은 특정 서비스·제품을 지정하지 않고 "어떤 AI를 쓰든 통하는 방법"으로 범위를 밝힌다.
5. **사용자 절차**: ① `1단계: 공부한 내용을 요약해 본다` ② `2단계: 요약을 바탕으로 퀴즈를 풀어 본다` ③ `3단계: 틀린 문제를 오답 정리로 모은다` ④ 한 바퀴 시간을 `5분: 오늘 공부한 내용 요약 쓰기` · `5분: AI에게 보여 주고 빠진 부분 확인` · `7분: 퀴즈 풀기` · `3분: 틀린 문제 오답 정리` 로 나눈다 ⑤ 주간은 `월 수 금: 새로 공부한 내용으로 한 바퀴` · `화 목: 틀린 문제만 다시 풀기` · `주말: 한 주 동안 정리한 한 줄 모음 훑어보기` 로 배분한다.
6. **LLM 역할**: 쓴 요약에서 빠진 핵심·틀린 부분 지적, 요약을 바탕으로 한 퀴즈 출제와 채점, 오답 이유 설명, 같은 개념의 변형 문제 1개 추가, 헷갈리는 부분 한 줄 정리, 과목 구분(`암기 과목`·`개념 과목`·`문제 풀이 과목`)별 요청 처리.
7. **산출물**: 요약문, 퀴즈 응답, 오답 정리 노트, 한 줄 정리 모음.
8. **필요 입력**: 그날 공부한 내용, AI 대화 창. 오답 정리 단계에는 틀린 문제 목록이 필요하다.
9. **원문 링크**: https://blog.naver.com/aboutalren/224459688130 — 확인(200, PostView 265,020 bytes) · 모바일 https://m.blog.naver.com/aboutalren/224459688130 — 확인(200, 123,441 bytes, 제목·`og:description`만 수록)
10. **확산 근거**: 개별 글 본문은 `blog.naver.com/PostView.naver` 에 `-G --data-urlencode` 로 `blogId`·`logNo` 를 넘겨 확보했다(`05` §10 기록). 다른 언어권 번역·재인용은 `미확인`.
11. **발행일**: 2026-10-31 (본문 표기 `2026. 10. 31.`)
12. **출처 채널**: KO-5

### T-KO-902 · 이해부터 암기, 문제 풀이, 시험 직전 복습까지! ChatGPT 공부 프롬프트 55가지

1. **방법 이름**: 이해부터 암기, 문제 풀이, 시험 직전 복습까지! ChatGPT 공부 프롬프트 55가지 (원제 그대로, 한국어). 글 안의 슬래시 커맨드 19개가 단계 이름을 겸한다.
2. **출처 유형**: 커뮤니티 원게시물(네이버 블로그)
3. **제안자·배포처**: 네이버 블로그 `aramaean`. 닉네임·실명은 페이지 HTML에 없어 `미확인`
4. **한 줄 정의**: 제목 원문 `"이해부터 암기, 문제 풀이, 시험 직전 복습까지! ChatGPT 공부 프롬프트 55가지"` — 번역: "이해부터 암기, 문제 풀이, 시험 직전 복습까지! ChatGPT 공부 프롬프트 55가지". 단계 서술 인용 `"개념 이해부터 요약 정리, 암기, 문제 풀이, 오답 분석, 시험 계획까지 단계별로 활용할 수 있어요"` — 번역: "개념 이해부터 요약 정리, 암기, 문제 풀이, 오답 분석, 시험 계획까지 단계별로 활용할 수 있다". 제목의 "55가지"는 제목 표기이며 본문 문장 수를 세어 대조하지 않았다 → 개수 `미확인`.
5. **사용자 절차**(글에 실린 슬래시 커맨드 순서): ① `/prerequisites` 필요한 기초 개념 확인 ② `/explain-simple` · `/worked-example` · `/feynman-check` 로 쉬운 설명·예제 풀이·자기 설명 점검 ③ `/chapter-summary` · `/flashcards` 로 핵심 정리·암기 카드 생성 ④ `/active-recall` · `/spaced-review` 로 자료 없이 답하기·간격 복습 ⑤ `/error-log` · `/weakness-diagnosis` · `/hint-only` · `/retry-wrong` 로 오답 기록·취약 개념 확인·힌트만 받아 풀기·변형 문제 ⑥ `/essay-practice` · `/answer-outline` · `/grade-my-answer` 로 서술형 대비 ⑦ `/priority-plan` · `/mock-exam` · `/last-day-review` · `/exam-checklist` 로 우선순위 계획·모의시험·마지막 복습·준비물 점검. 운용 규칙(원문): `[주제]`·`[시험 날짜]` 등은 학습 상황에 맞게 수정, 교재·필기·학습 목표·기출문제를 먼저 첨부, `생성된 정답과 해설은 반드시 교재와 대조해 확인해 주세요`.
6. **LLM 역할**: 커맨드별로 기초 개념 확인, 쉬운 설명, 예제 풀이 제시, 파인만식 설명 점검, 장 요약, 암기 카드 30개 생성, 자료 없이 자가시험, 간격 반복 일정 작성, 오답 원인 분류, 취약 개념 진단, 힌트만 제공, 변형 문제 출제, 서술형 문항 생성, 답안 구조 제시, 답안 평가, 우선순위 계획, 모의시험, 마지막 복습, 준비물 점검.
7. **산출물**: 단계별 응답, 암기 카드 30개, 오답 원인 분류표, 간격 반복 일정, 일별 계획표, 답안 구조.
8. **필요 입력**: 교재·필기·학습 목표·기출문제, `[주제]`·`[날짜]`·`[시간]` 값.
9. **원문 링크**: https://blog.naver.com/aramaean/224461140142 — 확인(200, 237,054 bytes, 프롬프트 문장 포함) · 모바일 https://m.blog.naver.com/aramaean/224461140142 — 확인(200, 96,579 bytes)
10. **확산 근거**: 같은 블로그가 19개 슬래시 커맨드를 한 목록으로 제시한다. 번역·재인용은 `미확인`.
11. **발행일**: 2026-11-01 (본문 표기 `2026. 11. 1.`)
12. **출처 채널**: KO-5

### T-EN-901 · Anki — Deck Options "Learning Steps"

1. **방법 이름**: Anki — Deck Options "Learning Steps" (앤키 덱 옵션 학습 단계). 같은 문서의 관련 절 `Relearning Steps`, `Graduating interval`
2. **출처 유형**: 제품 문서(공식 매뉴얼)
3. **제안자·배포처**: Anki — 문서 사이트 "Anki Docs"가 저장소 `github.com/ankitects/anki` 를 링크한다. 법인 표기는 본문에서 확인하지 못해 `미확인`
4. **한 줄 정의**: `"Controls the number of learning repetitions, and the delay between them."` — 번역: "학습 반복 횟수와 반복 사이의 지연을 정한다." (Deck Options 문서 Learning Steps 절)
5. **사용자 절차**(문서가 든 예시 값 `1m 10m 1d` 의 단계 진행): ① 첫 단계(1분) — Again을 누르면 "goes back to the first step" ② 다음 단계(10분) — Good을 누르면 "moves to the next step, and is shown again in 10 minutes" ③ 다음 날 단계 — Good을 누르면 "it is delayed until the next day" ④ 졸업 — 다음 날 Good을 누르면 "it graduates and becomes a review card" 가 되어 graduating interval 뒤에 다시 나온다.
6. **LLM 역할**: 문서에 LLM 단계가 없다. 단계 진행과 간격 배정은 스케줄러가 한다 → 원형은 LLM 미사용
7. **산출물**: 단계별 카드 상태, review card 로의 전환, 덱 프리셋 설정값.
8. **필요 입력**: 덱 프리셋, 학습 단계 값(공백으로 구분해 입력, 예 `1m 10m 1d`), 졸업 간격, (FSRS 사용 시) 스케줄러 설정.
9. **원문 링크**: https://docs.ankiweb.net/deck-options.html — 확인(308 → 200) · 절 앵커 https://docs.ankiweb.net/deck-options.html#learning-steps
10. **확산 근거**: 문서가 프리셋 예시로 `1m 10m`(프리셋 1)과 `20m 2h`(프리셋 2)를 따로 제시한다. `Relearning Steps` 가 "for lapsed cards" 에 같은 구조를 적용한다고 적는다. FSRS 사용 시 1일 이상의 (재)학습 단계는 쓰지 말라고 적는다.
11. **발행일**: `미확인`
12. **출처 채널**: EN-8

### T-EN-902 · OATutor — Hint Pathway

1. **방법 이름**: OATutor — Hint Pathway (힌트 경로). README 절 `Example Hint Pathway File`·`Hint Pathways`·`Supported Meta Tags`
2. **출처 유형**: 오픈소스 제품 문서(README)
3. **제안자·배포처**: OATutor Project(저장소 `CAHLR/OATutor`). README가 `bse.berkeley.edu` 기사와 "UC Berkeley Math 1B" 과정을 링크하나 운영 주체의 법인 형태는 `미확인`
4. **한 줄 정의**: 문서가 도움 항목을 두 종류로 나눈다 — `"hints which are purely textual and have no user input, or scaffolds which contain user input"` — 번역: "사용자 입력이 없는 텍스트 힌트, 또는 사용자 입력을 포함하는 스캐폴드". 경로의 마지막 정답 포함 힌트는 `bottom-out hint` 로 부른다.
5. **사용자 절차**(예시 경로 `circle1a` 의 배열 순서와 `dependencies`): ① `circle1a-h1` — `"type": "hint"`, `"dependencies": []` ② `circle1a-h2` — `"type": "scaffold"`, `"hintAnswer": ["20"]`, `"dependencies": [0]` ③ `circle1a-h3` — `"type": "solution"`, `"dependencies": [1]`
6. **LLM 역할**: README에 LLM 단계가 없다. 힌트 경로 제시와 단계 잠금 해제는 적응형 튜터 엔진이 한다 → 원형은 LLM 미사용
7. **산출물**: hint pathway JSON(예 `circle1aDefaultPathway.json`), problem → step → hint path 구조, meta tag 설정.
8. **필요 입력**: 문제·step별 `tutoring` 폴더, 힌트·스캐폴드 항목, meta tag(`unlockFirstHint`·`giveStuBottomHint`·`giveHintOnIncorrect`).
9. **원문 링크**: https://github.com/CAHLR/OATutor — 확인(200) · README https://raw.githubusercontent.com/CAHLR/OATutor/master/README.md — 확인(200)
10. **확산 근거**: 콘텐츠는 OpenStax 교재 기반이고 CC BY 4.0로 배포되며, 항목별 저작 기관·라이선스를 JSON에 적는다. 문서는 "Most content ... currently only contains one hint pathway (the `defaultPathway`)" 라고 적어 경로가 하나뿐인 콘텐츠가 대부분임을 밝힌다.
11. **발행일**: `미확인`
12. **출처 채널**: EN-7

### T-JA-901 · JLPT N1~N5 (수준 요약)

1. **방법 이름**: JLPT(Japanese-Language Proficiency Test, 日本語能力試験, 일본어능력시험) — N1~N5 5수준
2. **출처 유형**: 기관 가이드(공식 시험 수준 요약)
3. **제안자·배포처**: Japan Foundation·Japan Educational Exchanges and Services (페이지 meta 표기)
4. **한 줄 정의**: `"There are five levels: N1, N2, N3, N4 and N5. The easiest level is N5 and the most difficult level is N1."` — 번역: "수준은 N1·N2·N3·N4·N5 다섯 개다. 가장 쉬운 수준이 N5, 가장 어려운 수준이 N1이다."
5. **사용자 절차**(문서가 밝힌 난이도 순서): ① N5 ② N4 ③ N3 — "a bridging level between N1/N2 and N4/N5" ④ N2 ⑤ N1
6. **LLM 역할**: 문서에 없다. 이 페이지는 시험이 측정하는 언어 역량을 기술하며 학습 절차를 규정하지 않는다 → 원형은 LLM 미사용
7. **산출물**: 수준별 언어 활동(Reading·Listening) 기술, 응시 수준 선택.
8. **필요 입력**: 응시할 수준, 시험 안내.
9. **원문 링크**: https://www.jlpt.jp/e/about/levelsummary.html — 확인(200)
10. **확산 근거**: 5개 수준. N4·N5는 "basic Japanese mainly learned in class", N1·N2는 "Japanese used in a broad range of scenes in actual everyday life" 로 기술된다.
11. **발행일**: `미확인` (페이지에 발행일 표기 없음)
12. **출처 채널**: EN-8

### T-EN-903 · Pomodoro Technique

1. **방법 이름**: Pomodoro Technique (뽀모도로 기법, 이탈리아어 pomodoro). 중국어권 `番茄工作法`, 일본어권 `ポモドーロ・テクニック`
2. **출처 유형**: 업체 공식 문서(기법 공식 사이트). 11필드 출처 유형 목록 중 가장 가까운 범주다.
3. **제안자·배포처**: Francesco Cirillo
4. **한 줄 정의**: 1차 사이트 문장 `"Created by Francesco Cirillo"` — 번역: "프란체스코 치릴로가 만들었다". 정의 문장은 1차 사이트 본문에서 대조하지 못했고, 2차(zh) 문서의 정의 `"25分钟的工作时间和5分钟的休息时间"` — 번역: "25분의 작업 시간과 5분의 휴식 시간"을 병기한다.
5. **사용자 절차**(재구성 — 1차 사이트의 절차 표를 이번 라운드에서 대조하지 않아 2차 정의 문장만 근거로 삼았다): ① 25분 작업 ② 5분 휴식 ③ 두 단계를 반복
6. **LLM 역할**: 원형은 LLM 미사용. LLM 결합 1차 문서 `미확인`
7. **산출물**: 작업 단위 기록.
8. **필요 입력**: 타이머, 작업 목록.
9. **원문 링크**: https://www.pomodorotechnique.com/ — 확인(200, `08` §1 S-09 `[1차]` 표기) · https://zh.wikipedia.org/wiki/%E7%95%AA%E8%8C%84%E5%B7%A5%E4%BD%9C%E6%B3%95 — 확인(200, `[2차·본문일치]`)
10. **확산 근거**: zh `番茄工作法`, ja `ポモドーロ・テクニック` 표기가 각 언어권 문서에서 확인된다(2차 본문). 한국어 표기는 이번 라운드에서 `미확인`.
11. **발행일**: 1980년대 (1차 사이트 진술 `"The Pomodoro® Technique in the 80's"`). 구체 연도 `미확인`
12. **출처 채널**: EN-8

### T-DE-901 · Zettelkasten

1. **방법 이름**: Zettelkasten (제텔카스텐 / 메모 상자, 독일어). 중국어권 `卡片盒筆記法`
2. **출처 유형**: 커뮤니티 원게시물(기법 소개 사이트 `zettelkasten.de`)
3. **제안자·배포처**: Niklas Luhmann 계보(1차 사이트 진술). 사이트 운영자 표기는 이번 라운드에서 대조하지 않아 `미확인`
4. **한 줄 정의**: 1차 문장 `"really took off with Niklas Luhmann, the godfather of the Zettelkasten"` — 번역: "제텔카스텐의 대부 니클라스 루만과 함께 크게 퍼졌다". 정의 문장은 2차(ko) `"메모 상자 혹은 체텔카스텐/제텔카스텐(독일어: Zettelkasten)은 … 메모 작성 기법"` 을 병기한다.
5. **사용자 절차**(재구성 — 1차 사이트의 절차 단계는 이번 라운드에서 대조하지 않았다. zh 정의 문장 `"以運用卡片索引的方式，串聯各種筆記"` 를 근거로 삼았다): ① 메모를 카드에 적는다 ② 카드 색인으로 정리한다 ③ 노트끼리 연결한다
6. **LLM 역할**: 원형은 LLM 미사용. LLM 결합형은 `08` §4-3 후보로만 남아 있어 `미확인`
7. **산출물**: 카드 색인, 연결된 노트 묶음.
8. **필요 입력**: 메모 도구, 카드 색인 규칙.
9. **원문 링크**: https://zettelkasten.de/introduction/ — 확인(200, `08` §1 S-11 `[1차]`) · https://ko.wikipedia.org/wiki/%EB%A9%94%EB%AA%A8_%EC%83%81%EC%9E%90 — 확인(200, `[2차·본문일치]`) · https://zh.wikipedia.org/wiki/%E5%8D%A1%E7%89%87%E7%9B%92%E7%AD%86%E8%A8%98%E6%B3%95 — 확인(200, `[2차·본문일치]`)
10. **확산 근거**: ko `제텔카스텐/메모 상자`, zh `卡片盒筆記法` 표기가 각 언어권 문서에서 같은 기법을 가리키는 것으로 확인된다(2차 본문).
11. **발행일**: `미확인`
12. **출처 채널**: DE-3

### `05` 누락분 병합 (3건)

`05-practitioner-nonen.md` 에만 있고 카탈로그에 없던 3건을 승격했다. 원 식별자 DE-01·PT-01·ES-01 을 각각 `T-DE-902`·`T-PT-901`·`T-ES-901` 로 옮겼다.

### T-DE-902 · Anki Karteikarten mit KI erstellen

1. **방법 이름**: Anki Karteikarten mit KI erstellen (KI로 만드는 Anki 암기 카드). 페이지 제목 표기 `Anki Karteikarten mit KI erstellen | Dr. Lucas Möll`. 본문 소제목 `Mit ChatGPT oder Claude schneller zu hochwertigen Anki Karteikarten`
2. **출처 유형**: 커뮤니티 원게시물(개인이 운영하는 학습법 사이트, WordPress)
3. **제안자·배포처**: Dr. Lucas Möll (본문 자기소개 `Arzt und Gründer von Lernen lernen`)
4. **한 줄 정의**: 소제목 원문 `"Mit ChatGPT oder Claude schneller zu hochwertigen Anki Karteikarten"` — 번역: "ChatGPT 또는 Claude로 더 빠르게 고품질 Anki 암기 카드를". 발췌 범위에서 별도 정의 문장은 확인하지 못했다.
5. **사용자 절차**: ① `Universalprompt: Karteikarten mit KI erstellen für Vokabeln, Skripte und Videos` 프롬프트를 Claude 또는 ChatGPT에 붙여넣는다. ② AI가 먼저 예시 카드 3장을 보여 주면 형식·난이도를 확인한다. ③ `weiter`를 입력하면 `.apkg` 파일을 받는다. ④ Anki에서 `Importieren` 으로 가져오면 `Stapel`·`Notiztyp` 이 자동 지정된다. ⑤ (선택) `Eselsbrücke`/`Merkhilfe`/`Bild` 를 `Hintergrundwissen` 필드에 넣는다.
6. **LLM 역할**: 프롬프트 안에서 `Frag mich nacheinander. Stell immer nur eine Frage` 로 한 번에 하나씩 질문하고, 재료를 `(a) Vokabeln` / `(b) Inhalte aus einem Dokument` / `(c) Transkript` 중에서 고르게 하고, `Grundkarte (1–2 Lücken)`·`Komplexkarte (bis zu 3 Lücken)` 규칙으로 카드를 만들고, `Gib die Karten nicht als Text aus, sondern baue sie per Python in eine Anki-Datei (.apkg)` 에 따라 파일을 생성하며, 불확실한 지점을 `Bitte prüfen` 으로 표시한다.
7. **산출물**: Anki `.apkg` 파일, `{{c1::…}}` cloze + `Hintergrundwissen` + `Tags` 카드.
8. **필요 입력**: 어휘·강의 스크립트·슬라이드·노트·기사·YouTube 자막, 코드 실행·파일 생성이 켜진 Claude/ChatGPT.
9. **원문 링크**: https://lernenlernen.com/anki-karteikarten-mit-ki-erstellen/ — 확인(200, 396,831 bytes)
10. **확산 근거**: 사이트 운영자가 유료 도구 `AnkiBuddy` 를 제휴 링크로 소개한다(`Der Link oben ist ein Affiliate-Link`). 다른 언어권 번역·재인용은 `미확인`.
11. **발행일**: 2026-07-01 (구조화 데이터 `datePublished` = `2026-07-01T08:46:44+02:00`)
12. **출처 채널**: DE-3

### T-PT-901 · 15 prompts prontos para estudar, resumir PDFs e organizar tarefas no ChatGPT

1. **방법 이름**: 15 prompts prontos para estudar, resumir PDFs e organizar tarefas no ChatGPT (공부·PDF 요약·과제 정리를 위한 15개 즉시 사용 프롬프트). 부제 `Confira quinze comandos para transformar o ChatGPT em um tutor de estudos e se tornar o protagonista do seu aprendizado`
2. **출처 유형**: 커뮤니티 원게시물(테크 매체 Canaltech 기사)
3. **제안자·배포처**: Viviane França (편집 Jones Oliveira) / Canaltech
4. **한 줄 정의**: 부제 원문 `"Confira quinze comandos para transformar o ChatGPT em um tutor de estudos e se tornar o protagonista do seu aprendizado"` — 번역: "ChatGPT를 학습 튜터로 바꾸고 학습의 주인공이 되게 하는 15개 명령을 확인하라". 본문의 프롬프트 작성 규칙은 `Contexto + Objetivo + Formato + Checagem` 이다.
5. **사용자 절차**: ① `Contexto + Objetivo + Formato + Checagem` 규칙으로 프롬프트를 쓴다. ② `A. Diagnóstico e plano de estudo` → `B. Resumo e fichamento de PDFs` → `C. Memorização e revisão ativa` → `D. Produção e organização` 순서로 15개 프롬프트를 쓴다. ③ `Diagnóstico de nível e lacunas` 로 수준을 진단받고 `Plano de estudos até a prova` 로 계획을 세운다. ④ `Resumo em camadas`·`Fichamento acadêmico`·`Transformar PDF em "aula"` 로 자료를 요약한다. ⑤ `Flashcards no estilo prova`·`Questões comentadas`·`Técnica Feynman`·`Revisão espaçada`(1-3-7-14일)로 복습한다. ⑥ `Organizar anotações caóticas em mapa lógico`·`Checklist de estudo por sessão`·`Transformar estudo em tarefas` 로 정리한다. ⑦ `ciclo de 15 minutos`(진단 → 부분 요약 → 플래시카드 → 체크리스트)로 한 바퀴를 묶는다.
6. **LLM 역할**: 튜터로서 7개 짧은 질문으로 수준 진단, 3층 요약, 20개 플래시카드(절반 적용형·함정 5개), 파인만식 자기 설명 점검, 14일 간격 복습 계획, 논리 지도 정리, 세션 체크리스트, 과제 목록화.
7. **산출물**: 프롬프트 15개 목록, 3층 요약, 플래시카드 20개, 14일 복습 계획, 논리 지도, 세션 체크리스트, 과제 목록.
8. **필요 입력**: PDF·필기(`anotações`)·시험(`prova`) 자료, `[TEMA]`·`[COLE AQUI]` 치환 값.
9. **원문 링크**: https://canaltech.com.br/apps/prompts-chatgpt-para-estudar-resumir-pdfs-organizar-tarefas/ — 확인(200, 130,870 bytes, `pageProps.responseData.data.conteudo` JSON)
10. **확산 근거**: 같은 매체의 `método socrático` 기사를 링크하지만 그 기사는 열람하지 않았다(`미확인`). 번역·재인용은 `미확인`.
11. **발행일**: 2026-04-26 (`article:published_time` = `2026-04-26T10:00:00-03:00`)
12. **출처 채널**: PT-1

### T-ES-901 · ChatGPT es ya mi mejor aliada para estudiar: con este prompt hice que leyera los apuntes y creara un test interactivo

1. **방법 이름**: ChatGPT es ya mi mejor aliada para estudiar: con este prompt hice que leyera los apuntes y creara un test interactivo (음성 모드로 교과서 페이지를 읽고 객관식 시험을 만드는 프롬프트). 글 안 명칭 `modo de voz`, `preguntas tipo test`
2. **출처 유형**: 커뮤니티 원게시물(테크 매체 Genbeta 의견·소개 기사)
3. **제안자·배포처**: José Alberto Lizana / Genbeta (Weblogs SL). 기사 키워드에 `Opinión` 이 포함된 의견·소개 기사다.
4. **한 줄 정의**: 제목 원문 `"ChatGPT es ya mi mejor aliada para estudiar: con este prompt hice que leyera los apuntes y creara un test interactivo"` — 번역: "ChatGPT는 이제 내 최고의 공부 조력자다: 이 프롬프트로 필기를 읽고 상호작용 시험을 만들게 했다". 프롬프트 사용법 원문 `basta con activar el modo de voz (solo disponible en la app para móviles, no en la versión web), subir la imagen de los apuntes y decir "Ejecuta el prompt".`
5. **사용자 절차**: ① 교과서 한 페이지 캡처를 올린다(`Voy a subir una captura de pantalla de una página de libro de texto`). ② 모바일 앱에서 `modo de voz` 를 켠다. ③ `Ejecuta el prompt` 라고 말한다. ④ AI가 텍스트를 그대로 읽고(`Léemelo textualmente`) 기술 부분을 쉬운 말로 설명한다. ⑤ `3 preguntas de opción múltiple (una a la vez)` 를 받아 답한다. ⑥ 답변 뒤 다음 이미지(`el siguiente fragmento del temario`)를 올린다. 변형: `enriquecer el prompt` 로 특정 어조 설명·그림 설명을 추가한다.
6. **LLM 역할**: 올린 이미지의 텍스트를 그대로 낭독하고, 기술 부분을 쉬운 말로 설명하고, 객관식 3문항을 한 번에 하나씩 출제하고, 다음 조각을 요청한다.
7. **산출물**: 음성 모드 대화 1회분, 문항 응답.
8. **필요 입력**: 교과서·필기 이미지, 모바일 ChatGPT 앱(웹 버전에는 음성 모드 없음).
9. **원문 링크**: https://www.genbeta.com/inteligencia-artificial/chatgpt-mi-mejor-aliada-para-estudiar-este-prompt-hice-que-leyera-apuntes-creara-test-interactivo — 확인(200, 118,815 bytes)
10. **확산 근거**: 워크플로의 출처는 작성자 본인이 아니라 Reddit r/ChatGPT 사용자(`un usuario que afirmaba tener TDAH`)가 공유한 팁이다. 원 게시물(`https://www.reddit.com/r/ChatGPT/comments/1k9tl8w/the_prompt_i_use_to_study_with_gpt/`)은 403 으로 원문·작성자·투고일 `미확인`.
11. **발행일**: 2025-05-19 (`article:published_time` = `2025-05-19T12:37:47Z`)
12. **출처 채널**: ES-4

### R2-2. 명칭 계보 갱신 — `08` §1 동의어 쌍 22개 (항목 아님)

`08` 재작성(w24)으로 새로 생긴 쌍 22개를 카탈로그 쪽에서 어떻게 받았는지만 적는다. 표의 행은 항목이 아니며, 항목으로 승격한 것은 S-09·S-10(→ `T-EN-903`), S-11·S-12(→ `T-DE-901`) 4행뿐이다.

| 쌍 | 원어 명칭 ↔ 다른 명칭 (언어권) | 카탈로그 반영 | 상태 |
|---|---|---|---|
| S-01 | Retrieval practice ↔ Testing effect (영어) | 항목 없음 | 2차 본문 대조만 |
| S-02 | Retrieval practice ↔ Active recall (영어) | 항목 없음 | 2차 본문 대조만 |
| S-03 | Retrieval practice ↔ Practice testing (영어) | 항목 없음 | 2차 본문 대조만 |
| S-04 | Spaced repetition ↔ 间隔重复 (중국어) | 항목 없음 (부록 B `Repaso espaciado` 는 스페인어권 표기 후보로 1차 미확보 유지) | 2차 본문 대조만 |
| S-05 | Spaced repetition ↔ 分散学習 (일본어) | 항목 없음 | 2차 본문 대조만 |
| S-06 | Cornell Note-taking System ↔ 영어 별칭 4종 | `T-EN-601` (기존) | 변경 없음 |
| S-07 | Cornell ↔ 康奈尔笔记法 / 5R笔记法 (중국어) | `T-EN-601` (기존)에 흡수 | 1차 LSC + 2차 zh |
| S-08 | Cornell ↔ 코넬 노트 / 코넬 필기 시스템 (한국어) | `T-EN-601` (기존)에 흡수 | 2차 본문 대조만 |
| S-09 | Pomodoro Technique ↔ 番茄工作法 (중국어) | **`T-EN-903` (신규)** | 1차 사이트 + 2차 zh |
| S-10 | Pomodoro ↔ ポモドーロ・テクニック (일본어) | `T-EN-903` 에 병합 | 2차 본문 대조만 |
| S-11 | Zettelkasten ↔ 卡片盒筆記法 (중국어) | **`T-DE-901` (신규)** | 1차 사이트 + 2차 zh |
| S-12 | Zettelkasten ↔ 제텔카스텐 / 메모 상자 (한국어) | `T-DE-901` 에 병합 | 2차 본문 대조만 |
| S-13 | Concept map ↔ 概念图 (중국어) | 항목 없음 (`T-EN-112` 는 개념 지도를 재료로 쓰는 문항 생성 기법이지 개념 지도 자체가 아니다) | 2차 본문 대조만 |
| S-14 | Concept map ↔ 概念地図 / 概念マップ (일본어) | 항목 없음 | 2차 본문 대조만 |
| S-15 | Metacognition ↔ 後設認知 / 元认知 (중국어) | 항목 없음 | 2차 본문 대조만 |
| S-16 | Metacognition ↔ 메타인지 / 상위인지 (한국어) | 항목 없음 | 2차 본문 대조만 |
| S-17 | Mastery learning ↔ 掌握学习 / 精熟學習 / 通達學習 (중국어) | 항목 없음 | 2차 본문 대조만 · 최초 명명 출처 `미확인`(`08` S-17) |
| S-18 | Socratic method ↔ 蘇格拉底反詰法 / 蘇格拉底法 (중국어) | 원형 단독 항목 없음. `08` §2에서 제품 재명명(`T-EN-302`·`T-EN-303`)의 계보로만 기록 | 2차 본문 대조만 |
| S-19 | Worked example ↔ Example-based instruction (영어) | 항목 없음. `T-KO-902` 의 슬래시 커맨드 `/worked-example` 로 등장 | 2차 본문 대조만 |
| S-20 | Leitner system ↔ ライトナーシステム (일본어) | 항목 없음 (부록 B `Lernkartei` 는 1차 미확보 유지) | 2차 본문 대조만 |
| S-21 | Learning by teaching ↔ Lernen durch Lehren (독일어) | 항목 없음. `T-EN-107`(teachable agent)은 LLM 튜티를 쓰는 변형으로 별개 | 2차 본문 대조만 |
| S-22 | Test-enhanced learning ↔ Testing effect (영어) | 항목 없음 | 2차 본문 대조만 |

### R2-3. 범위·미확인 메모

1. **집계**: 라운드1 68건(본문 65 + 부록 A 3) + 이 부록 7건 + `05` 누락분 3건 = 78건이다. §0-5·§9 에 같은 값을 적었다.
2. **부록 B 승계**: 부록 B의 `Técnica Pomodoro` 행은 라운드1(1차 미확보) 기록이다. 이번 라운드에 `08` §1 S-09 로 공식 사이트 1차 링크가 붙어 `T-EN-903` 으로 승격했다. `Repaso espaciado`(간격 반복)와 `Lernkartei`(Leitner)는 여전히 1차 미확보이며 항목이 아니다.
3. **`08` §1-3 범주 열**: 17행 중 `전통기법(LLM 미사용)` 은 N-16 1행, 나머지 16행은 `LLM 신생`, 태그 없는 행 0건이다. 카탈로그 쪽에서는 `T-EN-601` 이 같은 태그를 갖고 있어 정합한다.
4. **`08` §4-3 이동**: 코넬 LLM 결합형, 기타 언어권 전통기법 결합형 2행이 후보로 내려갔다. 후보 이동이며 항목 수 변동은 없다.
5. **`06` 단계 번호 집계**: 3건 추가로 학습자 진행 단계가 번호로 명시된 항목이 2·8·9·10 4건이 되었다(`06` 요약표 기준). 이 중 8·9·10 이 이 부록 항목이다.
6. **미확인으로 남긴 값**: KO-01·KO-02 작성자 실명/닉네임(HTML 미노출), KO-02 제목의 "55가지" 개수(본문 미대조), Anki·OATutor·JLPT·Zettelkasten 발행일, Pomodoro 구체 연도, Pomodoro·Zettelkasten 의 절차 단계 1차 본문 대조(각 항목 필드 5에 `(재구성)` 표기).

## 10. 채널별 채택 건수

기준: 각 항목의 12번 `출처 채널` 1개당 1건. 한 항목에 채널을 1개만 적었으므로 채널별 합계는 카탈로그 78건과 같아야 한다.

| 채널 | 채택 건수 | 해당 항목 |
|---|---|---|
| EN-1 | 28 | T-EN-101~114, T-EN-501~514 |
| EN-3 | 2 | T-EN-601, T-EN-602 |
| EN-7 | 9 | T-EN-001~006, T-EN-009, T-EN-307, T-EN-902 |
| EN-8 | 21 | T-EN-007, T-EN-301~306, T-EN-401~407, T-KO-401, T-JA-401, T-DE-401, T-EN-515, T-EN-901, T-JA-901, T-EN-903 |
| EN-9 | 1 | T-EN-008 |
| KO-5 | 2 | T-KO-901, T-KO-902 |
| KO-7 | 2 | T-KO-101, T-KO-102 |
| ZH-7 | 3 | T-ZH-201~203 |
| JA-1 | 1 | T-JA-601 |
| JA-2 | 2 | T-JA-101, T-JA-102 |
| JA-5 | 3 | T-JA-201~203 |
| ES-4 | 1 | T-ES-901 |
| DE-3 | 2 | T-DE-901, T-DE-902 |
| PT-1 | 1 | T-PT-901 |
| **합계** | **78** | 카탈로그 항목 78건과 일치 |

- 채택 건수 0 인 채널은 표에서 생략했다. 12번 필드에 등장하는 채널은 위 14개다.
- 합계 78 = 28+2+9+21+1+2+2+3+1+2+3+1+2+1.

---

## 11. Wave 1 신규 항목 — 권위 소스 1인칭 워크플로 (16건)

출처 파일: `17c-authority-reddit-hn.md`(6) · `17b-authority-x-blog.md`(3) · `18a-authority-ja-zh.md`(3) · `17a-yt-1.md`(2) · `17a-yt-2.md`(1) · `18b-authority-ko-es-de.md`(1).

### 11-1. 병합 규칙

1. 위 1~7부·부록 A·라운드2의 `T-` 78건 본문은 고치지 않았다. 이 절이 추가분 전부다.
2. 각 항목은 §0-1 의 12필드를 쓰고, 원본 스트림이 확인하지 않은 값은 `미확인` 으로 적었다.
3. 원본 식별자(`N-EN-201` 등)를 그대로 유지했다. 언어권 코드·블록 번호가 `T-` 대역과 겹치지 않는다.
4. 12번(출처 채널)은 원본 스트림이 `01-channels.md` 채널 ID 를 적지 않아 16건 전부 `미확인` 이다. 그래서 §10 채널별 채택 건수 표는 78건 기준으로 두고, 이 절의 16건을 더한 94건 기준 재집계는 하지 않았다(11-4 참조).
5. 효능·평가 판단은 옮기지 않았다. 원본이 적은 절차·인용·확인 상태만 옮겼다.

### 11-2. 16-baseline 대조 — 중복 제거 대장

`16-baseline.md` §1 의 78건 절차 1줄 요약과 항목별로 대조했다. 같은 절차로 판정된 항목은 없다.

| 신규 항목 | 대조한 기준선 항목 | 판정 |
|---|---|---|
| `N-EN-101` (작은 코드 1~5줄 수정 + Anki 카드화) | `T-EN-008`(Anki+ChatGPT+YouTube), `T-EN-901`(Anki Learning Steps) | 절차 불일치 — 카드 생성 시점·복습 간격 운용이 다름 → 유지 |
| `N-EN-002` (개념 시각화 → 읽을 것 선별 → 20% → 서브에이전트) | `T-EN-003`(7개 프롬프트 묶음) | '80/20' 항목 하나만 겹치고 단계 순서·산출물이 다름 → 유지 |
| `N-JA-002` (MCP 4개 → 품질 게이트 → PR → Obsidian 문서화) | `T-JA-202`(Obsidian+NotebookLM 노트화) | Obsidian 문서화가 마지막 단계일 뿐 앞 절차가 다름 → 유지 |
| `N-EN-201`~`206`, `N-EN-102`·`103`, `N-JA-001`·`003`, `N-KO-001` | 78건 전체 | 같은 절차 항목 없음 → 전부 유지 |
| `N-EN-003` | — | 원본 본문이 `(작성 중)` — 12필드 전부 `미확인` 으로 수록하고 건수에는 포함 |

### 11-3. 신규 항목


### N-EN-001 · How I Use AI to Learn Things

1. **방법 이름**: How I Use AI to Learn Things (영상 제목 그대로 — 별도 기법 고유명은 `미확인`)
2. **출처 유형**: 영상·강의(YouTube)
3. **제안자·배포처**: Eero Alvar (@EeroAlvar, YouTube, 구독자 33.4K)
4. **한 줄 정의**: 설명란 `"My current approach to learning with AI."` — 번역: "AI로 배우는 나의 현재 접근법". 정의 문장은 제목·설명란 수준이며 자막 본문 인용은 미확보.
5. **사용자 절차**(영상 챕터 순서): ① `4:22 The approach` 학습 접근법을 먼저 정한다. ② `5:13 The process` 절차를 단계로 나눈다. ③ `8:01 Demo` 시연한다. ④ `10:12 Probe` 학습자 수준을 문제로 탐침한다. ⑤ `12:07 Plan` 탐침 결과로 계획을 세운다. ⑥ `13:04 Teach` 1대1로 가르친다. ⑦ `17:54 Close` 마무리한다.
6. **LLM 역할**: `미확인` — 자막 본문 미확보. 챕터 제목상 Probe·Plan·Teach 단계가 있으나 각 단계에서 LLM이 하는 일의 발화 내용은 확인하지 않았다.
7. **산출물**: `미확인` (설명란이 저장소 `https://github.com/amosblomqvist/learn` 을 가리키나 저장소 내용은 미확인)
8. **필요 입력**: `미확인`
9. **원문 링크**: https://www.youtube.com/watch?v=kzcI5F4tGiU — 확인(oEmbed `provider_name: YouTube`, `author_name: Eero Alvar` + watch 페이지 Video details). 자막 본문 미확인.
10. **확산 근거**: 조회 시점 1,083,058회 · 좋아요 22,483 (watch 페이지 표기). 챕터 제목 3개(`One teaches many` `0:55`, `One learns from many` `1:42`, `One-to-one` `3:08`)로 기존 방식과의 대비를 제시.
11. **발행일**: 2026-08-14 (watch 페이지 `Date: Aug 14, 2026`)
12. **출처 채널**: `미확인` (원본 스트림이 채널 ID 미기재)

### N-EN-002 · How I use AI to learn engineering (anti brain rot studying)

1. **방법 이름**: How I use AI to learn engineering (anti brain rot studying) — 챕터 제목 `Find the 20% that gets you unstuck` 를 단계 명칭으로 쓴다.
2. **출처 유형**: 영상·강의(YouTube)
3. **제안자·배포처**: Aleks Gornik (@aleksgornik, YouTube, 구독자 29.2K)
4. **한 줄 정의**: 챕터 제목 `"Find the 20% that gets you unstuck"` — 번역: "막힘을 푸는 20%를 찾아라". 정의 문장은 챕터·설명란 수준이며 자막 본문 인용은 미확보.
5. **사용자 절차**(챕터 + 설명란 프롬프트): ① `0:56 Make AI turn concepts into visuals` — `"I want to build a robotics project, but I'm not sure where to start. Give me 3 ideas in an interactive presentation. Pitch them to me, tell me which one is best and why I should build it, and make a 3D model of it so I can see it."` ② `4:11 Use AI to decide what's worth reading` — `"Here's my module syllabus and the reading list. Which books and which chapters are actually worth my time, considering my curriculum and the exams I'll sit? Which tutorial problems are worth doing?"` ③ `6:47 Find the 20% that gets you unstuck` — `"I'm stuck on [topic] for my coursework and the deadline is in 7 days. What's the minimum I need to understand to attempt it? Skip everything else."` ④ 보너스(설명란) — `"Use sub-agents to search the web for the best free resources for [project] (models, datasets, tutorials). Return the links, the licence, and why each one is useful."` ⑤ `11:59 Recap`.
6. **LLM 역할**: 개념을 발표자료·3D 모형으로 시각화, 읽을 책·장·문제 선별, 막힌 지점의 최소 학습 범위 제시, 서브에이전트로 무료 자료 검색.
7. **산출물**: 인터랙티브 발표자료·3D 모형, 읽을 것 목록, 최소 학습 범위 목록, 자료 링크·라이선스 목록.
8. **필요 입력**: 프로젝트 개요·모듈 실러버스·시험 정보·막힌 주제와 남은 기간.
9. **원문 링크**: https://www.youtube.com/watch?v=GPM5MgFEkpk — 확인(oEmbed `author_name: Aleks Gornik` + watch 페이지 Video details). 자막 본문 미확인.
10. **확산 근거**: 조회 시점 498,858회 · 좋아요 8,897 (watch 페이지 표기). 설명란에 프롬프트 3건과 서브에이전트 프롬프트 1건이 원문으로 공개됨.
11. **발행일**: 2026-10-06 (watch 페이지 `Date: Oct 6, 2026`)
12. **출처 채널**: `미확인` (원본 스트림이 채널 ID 미기재)

### N-EN-003 · `17a-yt-2.md` 항목 (본문 미작성)

1. **방법 이름**: `미확인`
2. **출처 유형**: `미확인`
3. **제안자·배포처**: `미확인`
4. **한 줄 정의**: `미확인`
5. **사용자 절차**: `미확인` — 원본 파일의 항목 본문이 `(작성 중)` 한 줄이다.
6. **LLM 역할**: `미확인`
7. **산출물**: `미확인`
8. **필요 입력**: `미확인`
9. **원문 링크**: `미확인` (원본에 URL 없음)
10. **확산 근거**: `미확인`
11. **발행일**: `미확인`
12. **출처 채널**: `미확인`

> 원본 `17a-yt-2.md` 가 `### N-EN-003` 아래에 `(작성 중)` 만 두고 끝났다. 값이 없으므로 12필드를 전부 `미확인` 으로 두고 건수에는 넣었다(11-4 참조).

### N-EN-101 · Augmenting Long-term Memory (Anki 간격반복 + 작은 코드 수정)

1. **방법 이름**: Augmenting Long-term Memory (글 제목 그대로, 한국어 통칭 `미확인`). 절차 명칭은 글 안에서 따로 붙이지 않았다.
2. **출처 유형**: 개인 블로그 에세이
3. **제안자·배포처**: Michael A. Nielsen (augmentingcognition.com)
4. **한 줄 정의**: `"A better approach is to find a small, functioning piece of code that does something related to the core functionality of my project."` — 번역: "더 나은 접근은 내 프로젝트 핵심 기능과 관련된, 작게 동작하는 코드를 찾는 것이다." 정의 문장이 아니라 절차 문장 인용이다.
5. **사용자 절차**: ① 배울 API를 하나 정하고 그 API 핵심 기능과 관련된 작게 돌아가는 기존 코드를 찾는다. ② 그 코드를 실행시키고 1~5줄 단위로 고치며 기능을 더하고 빼며 이해한다. ③ 중심 개념이거나 반복 재사용할 것만 카드로 만든다. ④ 튜토리얼 1차 통과는 보수적으로 카드화하고, 2차 통과에서 나중에 필요할 것까지 확장한다. ⑤ 1분 → 10분 → 1일 순으로 복습 간격이 늘어난다. ⑥ 프로젝트가 끝나 재사용 가능성이 없어진 카드는 삭제한다.
6. **LLM 역할**: 원형은 LLM 미사용(Anki + 직접 코딩). 글에 LLM 단계가 없다.
7. **산출물**: Anki 카드 덱, 1~5줄 단위로 고친 코드.
8. **필요 입력**: 배울 API, 관련 기존 코드, Anki.
9. **원문 링크**: http://augmentingcognition.com/ltm.html — 확인(원본 스트림이 본문 인용 확보). TLS 미적용(http) 표기 그대로 옮겼다.
10. **확산 근거**: 글 자체에 카드화 규칙과 저자가 명시한 실패 모드(`"don't jump into Ankifying tutorials and documentation straight away"`, `"if you're tempted to do speculative Ankification, please don't"`)가 함께 실려 있다. 외부 재인용 건수는 `미확인`.
11. **발행일**: 2018 (원본 스트림 표기)
12. **출처 채널**: `미확인` (원본 스트림이 채널 ID 미기재)

### N-EN-102 · On-boarding your AI Intern

1. **방법 이름**: On-boarding your AI Intern (AI 인턴 입사시키기 — 글 제목 그대로)
2. **출처 유형**: 개인 뉴스레터(Substack)
3. **제안자·배포처**: Ethan Mollick / One Useful Thing (Substack)
4. **한 줄 정의**: `"My advice is to include your AI intern in every aspect of your job to see what happens."` — 번역: "내 조언은 AI 인턴을 당신 업무의 모든 측면에 넣어 보고 무슨 일이 생기는지 보라는 것이다." 절차 문장 인용이며 별도 정의문은 `미확인`.
5. **사용자 절차**: ① 자기 업무를 4분면(Jost Me / Delegated / Centaur / Automated)으로 분류해 AI를 붙일 곳을 찾는다. ② 인터넷 연결 모델 1개 + 오프라인/빠른 모델 1개를 골라 "입사"시킨다. ③ 대화 시작마다 역할을 직접 지정한다(`"You are an expert at generating quizzes for 8th graders..."`). ④ 업무 전반에 실제로 투입한다(메시지 답장·이메일·보고서 초안·코드·데이터 요약). ⑤ 오류는 사람에게 하듯 지적하고 재시도하며 프롬프트 보강 여부를 판단한다. ⑥ 정답 하나 대신 대량 생성으로 품질을 고른다(`"give me fifty marketing slogans, rewrite this paragraph in ten distinct styles"`). ⑦ 최소 5~10시간 실제 업무에 쓴다(`"I suspect 5-10 hours of actively using AI on work tasks is the minimum."`).
6. **LLM 역할**: 지정된 역할로 업무 산출물 생성·초안 작성·데이터 요약, 대량 변형 생성, 지적에 따른 재시도.
7. **산출물**: 4분면 업무 분류표, 업무별 산출물 초안, 대량 생성 후보 목록.
8. **필요 입력**: 자기 업무 목록, 인터넷 연결 모델과 빠른 모델 각 1개, 최소 5~10시간 사용 시간.
9. **원문 링크**: https://www.oneusefulthing.org/p/on-boarding-your-ai-intern — 확인(본문 전문을 열람 출력에서 직접 인용)
10. **확산 근거**: Substack 뉴스레터로 공개(2023-05-20). 4분면 도표와 대량 생성 권고를 본문에 함께 제시. 번역·재인용 건수는 `미확인`.
11. **발행일**: 2023-05-20
12. **출처 채널**: `미확인` (원본 스트림이 채널 ID 미기재)

### N-EN-103 · Using AI Right Now: A Quick Guide

1. **방법 이름**: Using AI Right Now: A Quick Guide (지금 당장 AI 쓰기 — 글 제목 그대로)
2. **출처 유형**: 개인 뉴스레터(Substack)
3. **제안자·배포처**: Ethan Mollick / One Useful Thing (Substack)
4. **한 줄 정의**: `"First, pick a system and resign yourself to paying the $20 (the free versions are demos, not tools)."` — 번역: "먼저 시스템 하나를 골라라. 무료 버전은 도구가 아니라 데모다." 절차 문장 인용이며 별도 정의문은 `미확인`.
5. **사용자 절차**: ① Claude/Gemini/ChatGPT 중 하나를 유료로 고르고, 기본값인 빠른 모델에서 고성능 모델로 수동 전환한다(`"you need to manually switch using the model selector dropdown"`). ② 실제 업무 과제+맥락을 주고 왕복 토론하며 산출물을 반복 수정한다. ③ Deep Research 로 광범위 정보가 필요한 질문을 맡긴다. ④ 다른 일을 하면서 음성모드를 시험한다. ⑤ 프롬프트를 네 가지로 압축한다(맥락 제공·요구 명확화·단계별 지시·대량 요청). ⑥ 분기(branching)로 대안을 탐색하고 오류는 `show thinking` 으로 확인한다. ⑦ 이해하는 주제에만 먼저 쓴다(`"The risk of hallucination is why I always recommend using AI for topics you understand..."`).
6. **LLM 역할**: 고성능 모델로 업무 산출물 생성·수정, Deep Research 로 다출처 조사, 음성모드 대화, 사고 과정(thinking trace) 노출.
7. **산출물**: 수정된 산출물(문서·프로그램·도표), 조사 보고, 음성 대화 기록, 분기별 대안.
8. **필요 입력**: 유료 구독($20), 실제 업무 과제와 맥락, 모바일 앱(음성모드).
9. **원문 링크**: https://www.oneusefulthing.org/p/using-ai-right-now-a-quick-guide — 확인(본문 전문을 열람 출력에서 직접 인용)
10. **확산 근거**: Substack 뉴스레터로 공개(2025-06-24). 모델 선택·3가지 테스트·프롬프트 4원칙을 한 글에 묶어 제시. 번역·재인용 건수는 `미확인`.
11. **발행일**: 2025-06-24
12. **출처 채널**: `미확인` (원본 스트림이 채널 ID 미기재)

### N-EN-201 · 시스템 프롬프트 → 플랜 모드 → 단계별 구현 → 2중 리뷰

1. **방법 이름**: 별도 고유명 `미확인` — 원본 제목은 절차 나열(`시스템 프롬프트 → 플랜 모드 → 단계별 구현 → 2중 리뷰`).
2. **출처 유형**: 커뮤니티 원게시물(Hacker News 댓글)
3. **제안자·배포처**: HN 댓글 작성자 `funnyfoobar` (실명·소속 `미확인`)
4. **한 줄 정의**: `"I have a system level prompt i execute(command/skill) before I start anything"` — 번역: "무엇을 시작하기 전에 command/skill 로 실행하는 시스템 레벨 프롬프트가 있다." 정의 문장이 아니라 절차 첫 문장 인용이다.
5. **사용자 절차**: ① 작업 전 시스템 레벨 프롬프트를 command/skill 로 실행한다(SOLID·TDD·테스트 원칙 등 20여 항목). ② 컨텍스트를 주고 plan mode 를 켜 단계별 계획 문서를 생성하게 한다. ③ 계획을 직접 검토해 피드백을 붙여 다시 프롬프트한 뒤 계획을 확정한다. ④ 동료와 짧게 정렬한 뒤 단계별 구현을 시키고, 다음 단계 전에 에이전트가 자기에게 피드백을 묻도록 지시한다. ⑤ 각 단계 코드를 리뷰·커밋하고 다음 단계로 간다. ⑥ 수동 테스트와 로컬 리뷰를 한다. ⑦ 전체 리뷰 전용 skill 을 돌린다. ⑧ 사람 리뷰어와 coderabbit 리뷰를 거쳐 staging → UAT → prod 순으로 올린다.
6. **LLM 역할**: 계획 문서 생성·피드백 반영 재작성·단계별 코드 구현·자기 피드백 요청·전체 리뷰.
7. **산출물**: 단계별 계획 문서, 단계별 커밋, 리뷰 피드백.
8. **필요 입력**: 시스템 레벨 프롬프트(20여 항목), 작업 컨텍스트, 사람 리뷰어.
9. **원문 링크**: https://news.ycombinator.com/item?id=46834139 — 확인(HN Algolia API 원문 JSON 직접 수신). 스토리 `story_id` 46823485.
10. **확산 근거**: HN 댓글로 공개(2026-01-31T06:50:56Z `created_at`). 댓글에 8단계 절차를 직접 번호로 열거.
11. **발행일**: 2026-01-31
12. **출처 채널**: `미확인` (원본 스트림이 채널 ID 미기재)

### N-EN-202 · Windsurf 스캐폴딩 → 리서치 → Workbench 프롬프트 → Droid 체인

1. **방법 이름**: 별도 고유명 `미확인` — 원본 제목은 도구 체인 나열.
2. **출처 유형**: 커뮤니티 원게시물(Hacker News 댓글)
3. **제안자·배포처**: HN 댓글 작성자 `data_delaurier` (실명·소속 `미확인`)
4. **한 줄 정의**: `"Here is my workflow now (use whatever tools you want, not here to argue over that stuff)"` — 번역: "내 현재 워크플로는 이렇다(도구는 무엇을 써도 된다)." 정의 문장이 아니라 절차 서두 인용이다.
5. **사용자 절차**: ① Windsurf 로 구조와 초기 코드를 잡고 GitHub 에 푸시한다. ② 추가할 기능을 정하고 Grok/Sonnet/o3/o4-mini 계열 API 로 리서치한다. ③ Anthropic Workbench 로 개발 계획과 프롬프트를 만든다. ④ 계획과 프롬프트를 Factory AI 의 Code Droid 에 넘긴다. ⑤ 빌드 결과를 테스트한 뒤 Reliability → Knowledge → Product 순으로 다른 Droid 들을 이어 돌린다.
6. **LLM 역할**: 구조·초기 코드 생성, 리서치, 계획·프롬프트 작성, 코드 구현과 후속 점검 단계 분담.
7. **산출물**: 초기 코드베이스, 리서치 결과, 개발 계획·프롬프트, 빌드 산출물.
8. **필요 입력**: Windsurf, GitHub, 리서치용 모델 API, Anthropic Workbench, Factory AI 계정.
9. **원문 링크**: https://news.ycombinator.com/item?id=44130948 — 확인(HN Algolia API 원문 JSON). 스토리 `story_id` 44130545.
10. **확산 근거**: HN 댓글로 공개(2025-05-29T22:22:12Z). 5단계 도구 체인을 직접 열거. `Factory AI` 서비스 현황은 `미확인`.
11. **발행일**: 2025-05-29
12. **출처 채널**: `미확인` (원본 스트림이 채널 ID 미기재)

### N-EN-203 · 슬래시 커맨드 체인 create-issue → plan-issue → build-plan → pr-into-dev

1. **방법 이름**: 슬래시 커맨드 체인 `create-issue -> plan-issue -> build-plan -> pr-into-dev` (저자 자기 표기 그대로)
2. **출처 유형**: 커뮤니티 원게시물(Hacker News 댓글)
3. **제안자·배포처**: HN 댓글 작성자 `stult` (실명·소속 `미확인`. 법률·코드 작성을 병행한다고 자기서술)
4. **한 줄 정의**: `"I have a chain of slash commands like this: create-issue -> plan-issue -> build-plan -> pr-into-dev."` — 번역: "나는 create-issue → plan-issue → build-plan → pr-into-dev 같은 슬래시 커맨드 체인을 쓴다."
5. **사용자 절차**: ① `create-issue` — 할 일을 짧게 쓰면 에이전트가 요구사항·인수 기준을 채워 이슈 설명을 만들고, 검토·수정 후 GitHub 이슈에 게시한다. ② `plan-issue` — 나중에 돌아와 그 시점 코드 상태를 컨텍스트로 넣어 구현 계획을 만들고, 검토·수정해 원 이슈에 댓글로 게시한다. ③ `build-plan` — 확정 계획으로 구현을 진행시킨다. ④ `pr-into-dev` — 결과를 dev 브랜치로 PR 로 올린다. ⑤ 보조 규칙: 테스트 커버러지 100% 를 요구하고, 복잡한 작업은 하위 이슈로 분해하게 한다.
6. **LLM 역할**: 이슈 설명·인수 기준 작성, 최신 코드 기준 구현 계획 작성, 구현, PR 생성, 하위 이슈 분해.
7. **산출물**: GitHub 이슈(요구사항·인수 기준), 이슈 댓글 형태의 구현 계획, 커밋, dev 대상 PR.
8. **필요 입력**: 슬래시 커맨드 정의, GitHub 저장소, 테스트 커버러지 100% 규칙.
9. **원문 링크**: https://news.ycombinator.com/item?id=48389924 — 확인(HN Algolia API 원문 JSON). 스토리 `story_id` 48377761.
10. **확산 근거**: HN 댓글로 공개(2026-06-03T20:56:53Z). 계획을 분리하는 이유를 댓글에서 직접 설명(`"I have planning separated because I often create issues quickly..."`).
11. **발행일**: 2026-06-03
12. **출처 채널**: `미확인` (원본 스트림이 채널 ID 미기재)

### N-EN-204 · CI 제약을 먼저 깔고 AGENTS.md 로 강제하는 워크플로

1. **방법 이름**: 별도 고유명 `미확인` — 원본 제목은 절차 요약(`CI 제약 → AGENTS.md 강제`).
2. **출처 유형**: 커뮤니티 원게시물(Hacker News 댓글)
3. **제안자·배포처**: HN 댓글 작성자 `gchamonlive` (DevOps 엔지니어라고 자기서술, 소속 `미확인`)
4. **한 줄 정의**: `"I think it's really important to get your constraints sorted out as soon as possible, so have your agent create a CI pipeline for code quality testing"` — 번역: "제약을 가능한 한 빨리 정리하는 게 중요하므로, 에이전트에게 코드 품질 CI 파이프라인을 만들게 하라."
5. **사용자 절차**: ① 에이전트에게 ruff·pyright·pytest 기반 품질 CI 를 만들게 한다. ② `AGENTS.md` 에 "모든 코딩 세션 끝에 이 도구들을 실행"을 명시한다. ③ 기존 프로젝트를 받으면 에이전트로 코드를 탐색해 리팩터링 지점을 먼저 정리한다. ④ 작업 항목을 CLI 로 JSON/Markdown/CSV 로 뽑아 회의 기록·요구사항과 함께 컨텍스트로 넣고 인수 기준을 다듬어 한꺼번에 푸시한다. ⑤ CI·Terraform·자동화 작업은 에이전트 실행 중 출력을 계속 읽으며 방향을 잡는다. ⑥ 세션 끝에 변경 전부를 리뷰하고 필요하면 후속 세션으로 리팩터링한 뒤 수동 테스트한다. ⑦ 자기가 만든 CLI 는 기본 no-op 으로 두어 먼저 할 일을 출력하고 승인 후 보드에 커밋한다.
6. **LLM 역할**: CI 파이프라인 생성, 코드 탐색·리팩터링, 작업 항목 컨텍스트 기반 구현, 세션 후 리뷰 보조.
7. **산출물**: 품질 CI 파이프라인, `AGENTS.md` 지시문, 작업 항목 추출물(JSON/Markdown/CSV), 커밋.
8. **필요 입력**: 저장소, ruff·pyright·pytest, 작업 항목을 뽑는 CLI, `AGENTS.md`.
9. **원문 링크**: https://news.ycombinator.com/item?id=48347996 — 확인(HN Algolia API 원문 JSON). 스토리 `story_id` 48347153.
10. **확산 근거**: HN 댓글로 공개(2026-05-31T18:01:28Z). no-op 기본값과 상시 출력 감시를 댓글에서 직접 서술(`"You can't just prompt and leave, you need to be present all the time..."`).
11. **발행일**: 2026-05-31
12. **출처 채널**: `미확인` (원본 스트림이 채널 ID 미기재)

### N-EN-205 · 요구사항 → 코드 생성 → 리뷰 → 문서 링크로 교정 → 직접 개입

1. **방법 이름**: 별도 고유명 `미확인` — 원본 제목은 절차 나열.
2. **출처 유형**: 커뮤니티 원게시물(Hacker News 댓글)
3. **제안자·배포처**: HN 댓글 작성자 `agotterer` (실명·소속 `미확인`)
4. **한 줄 정의**: `"My workflow is to first provide clear requirements, generally one objective at a time."` — 번역: "내 워크플로는 먼저 명확한 요구사항을, 보통 한 번에 목표 하나씩 제시하는 것이다."
5. **사용자 절차**: ① 요구사항을 명확히 제시하고 한 번에 목표 하나만 다룬다. ② 필요하면 LLM 으로 요구사항 문장을 정리해 다시 LLM 에 넣는다. ③ 생성된 코드를 직접 리뷰한다. ④ 오래된 API·기능을 쓰면 문서 링크를 주고 "X 를 써서 업데이트하라"고 지시한다. ⑤ 원하는 동작이 나올 때까지 프롬프트·지시를 반복하고, 계속 안 되면 직접 개입한다.
6. **LLM 역할**: 요구사항 문장 정리, 코드 생성, 지시된 문서 기준 업데이트.
7. **산출물**: 정리된 요구사항, 생성 코드, 리뷰·교정 이력.
8. **필요 입력**: 요구사항, 최신 API 문서 링크, 리뷰 시간.
9. **원문 링크**: https://news.ycombinator.com/item?id=44165216 — 확인(HN Algolia API 원문 JSON). 스토리 `story_id` 44163063.
10. **확산 근거**: HN 댓글로 공개(2025-06-03T01:12:55Z). 문서 링크 교정 사례를 댓글에서 구체적으로 서술(`"Claude wrote the code using a batch endpoint because the steaming endpoint was just released..."`).
11. **발행일**: 2025-06-03
12. **출처 채널**: `미확인` (원본 스트림이 채널 ID 미기재)

### N-EN-206 · 먼저 탐색, 그 다음 요구사항을 문서화해 클린 슬레이트로 재시작

1. **방법 이름**: 별도 고유명 `미확인` — 원본 제목은 절차 요약.
2. **출처 유형**: 커뮤니티 원게시물(Hacker News 댓글)
3. **제안자·배포처**: HN 댓글 작성자 `sottol` (실명·소속 `미확인`)
4. **한 줄 정의**: `"Maybe the way to go is to first explore, then codify all the requirements and start afresh from a clean slate instead of trying to evolve the code-base."` — 번역: "코드베이스를 진화시키려 하지 말고, 먼저 탐색한 뒤 요구사항을 문서로 정리해 새로 시작하는 편이 나을 수 있다."
5. **사용자 절차**: ① 프로젝트를 먼저 탐색하며 LLM 이 작업 흐름에 어떻게 끼는지 시험한다. ② 가능한 한 매우 구체적인 프롬프트를 쓴다(탐색 대화보다 직접 지시 선호). ③ 방향이 바뀌며 코드베이스가 엉키면 요구사항을 문서로 정리한 뒤 새로 시작한다. ④ 코드를 짧고 자급자족적인 모듈로 유지한다. ⑤ 대화로 변경을 스펙화해 다른 세션에서 구현하는 방식은 시도했으나 잘 되지 않았다고 적었다. ⑥ 최종적으로는 코드베이스를 이해해야 지시가 가능하다고 서술한다.
6. **LLM 역할**: 탐색 보조, 지시에 따른 코드 생성, 요구사항 문서화 보조.
7. **산출물**: 요구사항 문서, 재작성된 코드베이스, 짧은 모듈 단위 코드.
8. **필요 입력**: 코드베이스, 구체적 프롬프트, (선택) Gemini 2.5 Pro.
9. **원문 링크**: https://news.ycombinator.com/item?id=44007014 — 확인(HN Algolia API 원문 JSON). 스토리 `story_id` 44006345.
10. **확산 근거**: HN 댓글로 공개(2025-05-16T16:01:06Z). 2~3주 사이드 프로젝트(JSON 스펙 → C 라이브러리 생성) 경험으로 서술. 저장소 현재 상태 `미확인`.
11. **발행일**: 2025-05-16
12. **출처 채널**: `미확인` (원본 스트림이 채널 ID 미기재)

### N-JA-001 · 自分の代わりに動くAgentへ。Claude CodeとCodexで作る自律改善ハーネス

1. **방법 이름**: 自分の代わりに動くAgentへ。Claude CodeとCodexで作る自律改善ハーネス (내 대신 움직이는 Agent 로 — Claude Code 와 Codex 로 만드는 자율개선 하니스)
2. **출처 유형**: 커뮤니티 원게시물(Zenn 기술 블로그)
3. **제안자·배포처**: Kazuma Yoshimoto / 吉本 和真 (username `foundry_aiagent`, NTT DATA TECH)
4. **한 줄 정의**: 「ループを作るときに大事なのは、右端の列です。**1回の終わりを、何で決めるか。**」 — 번역: "루프를 만들 때 중요한 것은 오른쪽 끝 열이다. 한 번의 끝을 무엇으로 정하는가." 정의문이 아니라 설계 원칙 인용이다.
5. **사용자 절차**: ① 시간 길이가 다른 5개 루프를 정의한다 — Agent 루프(초·분) / 完遂 루프(분·시간, `team-board check` exit 0 로 종료 판정) / 세션 루프(1회 작업, Stop hook 통과) / 訂正 루프(일상, 지적을 문맥·규약으로 전환 후 INDEX 갱신) / 주간 개선 루프. ② 슬라이드 작성 소 루프를 骨子 → 骨子 lint(× 0 이 될 때까지 작화 금지) → 대표 1장 생성 → 기계 검사 → 이미지 판정 → 사람 승인 → 나머지 생성 → 기계 검사 → 전매 사람 승인 → PPTX 변환으로 돌린다. ③ FAIL 처리를 3분기한다(부분 수정 / 해당 장만 재생성 / 같은 불량 2장 이상이면 규칙 자체를 조인다). ④ 이미지→PPTX 재구성 루프를 1장=1서브에이전트 병렬로 돌리고 최소 3회 수정한다. ⑤ 완료 기준을 위치 편차 ±0.05인치·문구 일치 같은 측정값으로 고정한다. ⑥ 주 1회 `harness-doctor` 는 검사만 하고 고치지 않으며 수정 여부는 본인이 정한다. ⑦ 주 1회 `skill-mining` 이 직전 90일 태스크를 색인 순으로 파고, 제안은 근거 태스크 ID 를 붙이며 본인 승인분만 반영한다. ⑧ `harness-review` 로 규약과 실태의 어긋남을 비교하고 "하지 않기로 한 판단"도 이유와 함께 설계서에 남긴다.
6. **LLM 역할**: 루프 실행·슬라이드 생성·기계 검사 후 이미지 판정·서브에이전트 병렬 재구성. 완료 판정과 수정 승인은 사람이 한다.
7. **산출물**: 규약 정본 1장, 태스크 폴더(`TASK.md`/`log.md`), 상한 있는 `PROFILE.md`, 편집 가능한 PPTX, 제안 목록.
8. **필요 입력**: 시작 세트 3종(규약 정본+얇은 입구 `AGENTS.master.md`, 태스크 폴더+SessionEnd hook, `PROFILE.md`), Claude Code·Codex.
9. **원문 링크**: https://zenn.dev/nttdata_tech/articles/9562962cc181a1 — 확인(Zenn API `https://zenn.dev/api/articles/9562962cc181a1` 본문 HTML 전체 확보)
10. **확산 근거**: Zenn 게시(2026-11-19). 글 안에 「**ファイルが実在しない状態で完了報告することを禁ずる。報告直前に必ず ls で確認せよ。**」처럼 완료 판정 규칙을 명문화해 둔다.
11. **발행일**: 2026-11-19 (`published_at` 2026-11-19T16:28:27+09:00)
12. **출처 채널**: `미확인` (원본 스트림이 채널 ID 미기재)

### N-JA-002 · なるべく楽する個人開発 (Claude,MCP Server,Next.js,Vercel,Obsidian)

1. **방법 이름**: なるべく楽する個人開発 (최대한 편하게 하는 개인개발) — 괄호 병기 도구 목록 `Claude, MCP Server, Next.js, Vercel, Obsidian`
2. **출처 유형**: 커뮤니티 원게시물(Zenn 기술 블로그)
3. **제안자·배포처**: t.sakamoto (username `btm_sakamoto`, 株式会社BTM テックブログ)
4. **한 줄 정의**: 「「エラー内容を出力して、修正方針を考えて」->「この方針で修正して」という指示のほうが改善がスムーズに進んだ印象でした。」 — 번역: "'에러 내용을 출력하고 수정 방침을 생각해' → '이 방침으로 수정해' 라는 지시가 개선이 더 매끄러웠다." 정의문이 아니라 운용 감상 인용이다.
5. **사용자 절차**: ① MCP 서버 4개를 구성한다 — `github` · `filesystem` · `claude_code` · `obsidian-mcp-tools`. ② Claude Pro 플랜 → Claude Desktop 설치 → 개발자 모드에서 `claude_desktop_config.json` 편집. ③ `npm create t3-app@latest` 로 앱 생성 → GitHub PAT 발급 → MCP 설정에 토큰 주입. ④ WSL 에 Claude Code 설치 후 `cd <프로젝트 루트> && claude mcp serve` 로 MCP `claude_code` 등록. ⑤ Obsidian 플러그인(MCP Tools·Local REST API·Smart Connections·Templater) 설치. ⑥ DB 컨테이너 기동 → Google 인증 추가 → Vercel 최초 배포(환경변수·마이그레이션 반영). ⑦ Issue 생성은 AI 제안을 기반으로 한다. ⑧ 구현 후 `npx tsc --noEmit`, `npx @biomejs/biome check`, `npx next build` 가 통과할 때까지 AI 에 명령 실행·수정을 반복시킨다. ⑨ E2E(Playwright)는 "에러 출력 → 수정 방침 → 이 방침으로 수정" 순서로 지시한다. ⑩ PR 생성 → 자기 리뷰 → Preview 환경 동작 확인 → main 머지 → 마지막에 Obsidian 에 문서 정리.
6. **LLM 역할**: Issue 제안·구현·품질 게이트 명령 실행과 수정 반복·E2E 수정 방침 제시·Obsidian 문서 정리.
7. **산출물**: 앱 코드, Issue(에픽·라벨·문서), PR, Preview 배포, Obsidian 문서.
8. **필요 입력**: Claude Pro, Claude Desktop, WSL, GitHub PAT, Vercel·Supabase 계정, Obsidian.
9. **원문 링크**: https://zenn.dev/b_tm/articles/69cdb64e9db4ca — 확인(Zenn API `https://zenn.dev/api/articles/69cdb64e9db4ca` 본문 HTML 확보)
10. **확산 근거**: Zenn 게시(2025-06-11). 목차에 「作業フロー」「開発シーケンス」 항목이 있다. 글 안에서 「単純な実装のみ依頼すると…ほぼ必ずエラーが多発します」라고 품질 게이트 필요를 서술.
11. **발행일**: 2025-06-11 (`published_at` 2025-06-11T17:58:34+09:00)
12. **출처 채널**: `미확인` (원본 스트림이 채널 ID 미기재)

### N-JA-003 · AIボットを30体以上に分けて、生活と個人開発の雑務を任せている話

1. **방법 이름**: AIボットを30体以上に分けて、生活と個人開発の雑務を任せている話 (AI 봇을 30체 이상으로 나눠 생활·개인개발 잡무를 맡기는 이야기). 역할 정본 노트 이름 `運用方針.md`.
2. **출처 유형**: 커뮤니티 원게시물(Zenn)
3. **제안자·배포처**: なが (username `naga1021`)
4. **한 줄 정의**: 「メインくんは窓口だけにして、実際の作業は担当のボットに回すことにしました。」 — 번역: "메인くん은 창구만 맡고 실제 작업은 담당 봇에게 넘기기로 했다." 정의문이 아니라 운용 방식 인용이다.
5. **사용자 절차**: ① 단일 만능 어시스턴트 방식을 버리고 메인くん=창구 전용, 실제 작업은 담당 봇(メールくん·カレンダーくん·Obsidianくん·FishTrackくん)으로 분리한다. ② 봇 이름을 전부 「くん」으로 통일해 이름만 보고 담당을 알게 한다. ③ 역할 정본을 Obsidian 노트 `運用方針.md` 한 곳에 두고, 30체를 넘으면 "망설이면 먼저 이 노트를 본다" 규칙을 적용한다. ④ 봇 간 인계는 채팅이 아니라 공유 파일에 재료를 써서 전달한다. ⑤ 의뢰받은 쪽은 의뢰한 쪽에만 결과를 돌려주고 사용자 응답은 의뢰한 쪽이 한다. ⑥ 루틴이 대화 기록을 읽을 수 없으면 루틴은 "체크 시간입니다" 알림만 하고 읽기는 통상 대화에서 한다. ⑦ 규칙이 바뀌면 일상 로그가 아니라 `運用方針.md` 를 고치고 변경 이력에 1행을 더한다. ⑧ 코드는 Cursor 등 AI 에이전트가 쓰고, 본인이 Diff 로 확인한 뒤 반영한다.
6. **LLM 역할**: 봇별 담당 업무 수행, 봇 간 공유 파일 기반 인계, 코드 작성(Cursor). 역할 경계는 `運用方針.md` 가 정한다.
7. **산출물**: `運用方針.md`(역할 정본+변경 이력), 봇별 작업 결과, 코드 Diff.
8. **필요 입력**: 봇 30여 개 설정, Obsidian, 공유 파일 전달 경로, Cursor.
9. **원문 링크**: https://zenn.dev/naga1021/articles/ai-bots-role-split — 확인(Zenn API `https://zenn.dev/api/articles/ai-bots-role-split` 본문 HTML 전문 확보)
10. **확산 근거**: Zenn 게시(2026-11-20). 「どのボットが何を担当しているかは、Obsidian の `運用方針.md` というノートにまとめています。」처럼 역할 정본 운용을 직접 서술.
11. **발행일**: 2026-11-20 (`published_at` 2026-11-20T00:22:33+09:00)
12. **출처 채널**: `미확인` (원본 스트림이 채널 ID 미기재)

### N-KO-001 · AI 워킹맘 하루 실제 루틴 공개 공부법 후기와 시간관리 학습 효과 분석

1. **방법 이름**: 글 제목 그대로(한국어). 글 안에서 따로 붙인 기법 고유명은 `미확인`.
2. **출처 유형**: 커뮤니티 원게시물(네이버 블로그)
3. **제안자·배포처**: 네이버 블로그 `ella-edu` (표시명 "영어코치 엘라")
4. **한 줄 정의**: "AI를 어학 학습에 연결하면 가장 유용한 부분은 계획을 작게 쪼개는 것입니다." — 글 본문 인용. 정의문이 아니라 운용 문장이다.
5. **사용자 절차**(글에 적힌 시간대 배치): ① 06:00–07:00 기상·등원 준비 — 오늘 쓸 영어 문장 3개 확인. ② 07:00–09:00 등원·출근 이동 — 짧은 영어 듣기와 쉐도잉. ③ 12:00–13:00 점심 — 단어 10개 복습과 예문 확인. ④ 18:00–20:00 저녁·육아 — 아이와 쉬운 영어 표현 말하기. ⑤ 21:30–22:00 취침 전 — 오늘 배운 표현 3문장 기록. ⑥ AI 로 난이도 조절·예문 생성·복습 질문 생성을 맡기고, 답변은 교재·강의·사전과 대조한다.
6. **LLM 역할**: 난이도 조절, 예문 생성, 발음 연습 문장 구성, 복습 질문 만들기. 원문은 "AI 답변을 그대로 믿기보다 교재, 강의, 사전과 함께 확인하는 습관이 필요합니다"라고 대조를 덧붙인다.
7. **산출물**: 시간대별 학습 기록, 하루 표현 3문장 정리, 단어 복습 목록.
8. **필요 입력**: 하루 시간대표, 학습할 영어 표현·단어, AI 도구, 교재·사전.
9. **원문 링크**: https://blog.naver.com/ella-edu/224325662106 — 확인(`bsk` snapshot 으로 본문 직접 열람, 2026-11-22)
10. **확산 근거**: 글 하단 태그 `#AI공부법` `#쉐도잉` `#AI영어공부` `#워킹맘루틴` `#공부습관` `#시간관리`. 같은 글의 다른 언어권 번역·재인용은 `미확인`.
11. **발행일**: 2026-06-26 (페이지 표기 `2026. 6. 26.`)
12. **출처 채널**: `미확인` (원본 스트림이 채널 ID 미기재)

### 11-4. 집계와 §9 반영

| 출처 파일 | 건수 | 항목 |
|---|---|---|
| `17c-authority-reddit-hn.md` | 6 | N-EN-201~206 |
| `17b-authority-x-blog.md` | 3 | N-EN-101~103 |
| `18a-authority-ja-zh.md` | 3 | N-JA-001~003 |
| `17a-yt-1.md` | 2 | N-EN-001, N-EN-002 |
| `17a-yt-2.md` | 1 | N-EN-003 (원본 본문 `(작성 중)`) |
| `18b-authority-ko-es-de.md` | 1 | N-KO-001 |
| **wave 1 신규 계** | **16** | |

산수: **78 + 16 = 94**. §9 집계표에 같은 값을 적었다.

언어권 별로 더하면 EN 12(N-EN-001~003 · 101~103 · 201~206) + JA 3 + KO 1 = 16 이다. 기존 언어권 분포에 이 16건을 더하면 EN 69 · KO 6 · JA 11 · ZH 3 · DE 3 · ES 1 · PT 1 → **94** 로 기존 분포와 합이 맞는다.

미확인으로 남긴 값:

1. **12번 출처 채널 16건 전부** — 원본 6개 파일이 `01-channels.md` 채널 ID 를 적지 않았다. 추정해서 채우지 않았다.
2. **`N-EN-003` 12필드 전부** — 원본이 `(작성 중)` 한 줄이라 옮길 값이 없다.
3. **유튜브 2건의 자막 본문·LLM 발화** — 챕터 제목과 설명란만 1차 근거다.
4. **HN 6건의 작성자 실명·소속** — 댓글 자기서술 외에는 `미확인`. 원문 글 본문도 링크만 확인했다.
5. **Reddit** — 원본 수집 단계에서 `열람 불가`(차단·캡차)로 0건이다. 이 절에 Reddit 본문을 인용한 항목은 없다.

§10(채널별 채택 건수)은 78건 기준 그대로 두었다. 16건의 채널 ID 가 `미확인` 이라 채널 합계를 94로 맞출 수 없다. 채널 ID 가 확정되면 §10 을 재집계해야 한다.
