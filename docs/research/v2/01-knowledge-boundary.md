# 지식 경계 설계 근거: LLM이 모르는 지식을 다루는 방법

> 상태: 조사 노트 (v2 wave 1)
> 조사 기준일: 2026-12-01
> 범위: 설계 절차와 근거. 효능 수치·모델 성능 비교는 다루지 않는다.
> 근거 수준: arXiv 초록 페이지 HTTP 200 확인 24건. 그중 10건은 초록 문장까지 확인, 나머지는 제목·존재만 확인했다. 전문 정독은 하지 않았다.
> 관련 문서: `docs/design/04-llm-engine.md`(엔진 제약), `docs/design/05-decisions-and-roadmap.md`(결정 대장)

이 문서는 "모델이 모르는 지식"을 앱이 어떻게 감지하고, 근거에 묶고, 모른다고 말하게 할지의 설계 근거를 모은다. 결론은 §7에 일곱 항목으로 압축한다.

## 1. 문제 정의: "모르는 지식"의 네 유형

모르는 이유가 다르면 대응도 달라야 한다. 네 유형을 먼저 분리한다.

| 유형 | 정의 | 앱에서 관측되는 신호 | 오분류 시 증상 | 1차 대응 |
|---|---|---|---|---|
| 최신 | 모델 학습 시점 이후에 생긴 사실 | 질문에 날짜·버전·가격·일정이 포함됨, 검색 결과가 모델 서술과 다름 | 학습 시점 정보를 현재값처럼 단정 | 검색 강제, 기준일 표기 |
| 희귀 | 존재하지만 학습 데이터에 거의 없는 사실 | 검색 결과가 0~1건, 결과가 질문과 부분 일치 | 그럴듯한 이름·숫자 생성 | 근거 없음 선언, 범위 축소 |
| 사적 | 사용자만 가진 자료(노트·인터뷰·PDF) | 대화에 첨부나 참조가 있음, 모델이 내용을 모름 | 일반론으로 답하고 사용자 자료를 무시 | 사용자 자료를 1차 근거로 고정 |
| 전문 | 도메인 세부(정의·예외·판례·수치) | 질문이 용어 정의·조건 분기를 요구 | 상위 개념 설명으로 뭉개거나 조건 누락 | 정의·조건 단위 분해 후 근거 대조 |

1. 네 유형은 배타적이지 않다. "최신 + 전문"처럼 겹치며, 한 질문 안에서 유형이 바뀔 수 있다. 유형은 질문 단위가 아니라 문장 단위로 판정한다.
2. 유형 판정에 쓰는 입력은 세 가지뿐이다. 질문 표면(날짜·고유명·수치), 검색 결과 유무, 사용자 자료 유무. 모델의 내부 상태는 관측할 수 없으므로 판정 근거로 쓰지 않는다.
3. 모델별 학습 시점(cutoff)은 엔진 응답에서 얻을 수 없다. `docs/design/04-llm-engine.md:99`의 모델 표에는 컨텍스트·tools·structured 열만 있고 cutoff 열이 없다. 따라서 "최신" 판정은 날짜 비교가 아니라 검색 결과와 모델 서술의 불일치로 한다.
4. 희귀와 사적을 가르는 기준은 소유권이다. 세상에 있으나 드문 것은 희귀, 사용자만 가진 것은 사적이다. 사적 유형은 검색으로 해결되지 않으므로 §5 경로로 보낸다.

근거:
1. Retrieval-Augmented Generation for Large Language Models: A Survey. arXiv:2312.10997. https://arxiv.org/abs/2312.10997 — 2026-12-01 HTTP 200, 초록 확인. 초록은 LLM의 hallucination·outdated knowledge·untraceable reasoning을 RAG가 외부 DB 결합으로 보완한다고 서술한다.
2. Survey of Hallucination in Natural Language Generation. arXiv:2202.03629. https://arxiv.org/abs/2202.03629 — 2026-12-01 HTTP 200, 제목만 확인.
3. `docs/design/04-llm-engine.md:95-110` — 무료 모델 10건 표에 cutoff 항목 없음(이번 턴 파일 확인).

미확인: 무료 모델 10건 각각의 학습 시점 날짜, 한국어 최신 정보 커버리지.

## 2. 불확실성 감지: 자기평가·기권·일관성 검사

감지 신호를 하나로 두면 오탐과 미탐이 한쪽으로 쏠린다. 세 계열을 병렬로 둔다.

| 계열 | 무엇을 보는가 | 근거 | 비용 | 한계 |
|---|---|---|---|---|
| 자기평가 | 답을 먼저 생성한 뒤 그 답이 맞을 확률을 모델에 묻는다(P(True) 형태) | arXiv:2207.05221 | 호출 1회 추가 | 형식에 민감, 모델이 자기 오류를 옹호할 수 있음 |
| 언어화된 불확실성 | 답과 함께 확신 정도를 말로 출력하게 한다 | arXiv:2205.14334(제목 확인) | 추가 호출 없음 | 표현이 과장되거나 고정 문구로 굳음 |
| 샘플 일관성 | 같은 질문을 여러 번 생성해 답의 일치도를 본다 | arXiv:2203.11171, arXiv:2303.08896 | 호출 n배 | 비용이 가장 큼, 무료 한도에서 제약 |
| 의미 엔트로피 | 문장 의미가 같은지로 불확실성을 계산한다 | arXiv:2302.09664 | 다중 샘플 필요 | 구현 복잡, 확률 접근이 필요할 수 있음 |
| 자기 검증(CoVe) | 초안 → 검증 질문 → 독립 답변 → 최종 답 순으로 스스로 반증한다 | arXiv:2309.11495 | 호출 2~3회 추가 | 검증 질문이 틀리면 같이 틀림 |
| 기권 판단 | 답하지 않는 것이 정답인 경우를 별도 판단한다 | arXiv:2506.09038 | 판단 단계 1회 | 기준 데이터가 영어 중심 |

1. 앱의 1차 신호는 "근거 유무"다. 검색 근거 카드가 0건이면 모델 자기평가와 무관하게 불확실로 취급한다. 자기평가는 근거가 있을 때의 2차 신호로만 쓴다.
2. 2차 신호는 자기평가 1회 + 일관성 2회 샘플로 제한한다. 무료 모델은 분당 20회·일 1000회 한도이므로(`docs/design/04-llm-engine.md:127`) 세션당 추가 호출 상한을 먼저 정해야 한다.
3. 자기평가 질문은 고정 형식으로 쓴다. "이 답이 근거 카드만으로 지지되는가, 예/아니오"처럼 근거와 묶어 묻는다. 자유 서술 확신도는 로그만 남기고 판정에 쓰지 않는다.
4. 일관성 검사는 사실 문장에만 적용한다. 설명·비유·격려 문장에 적용하면 정상적인 표현 변이를 불일치로 오판한다.
5. 세 신호의 조합 규칙은 §7-2에 둔다. 임계값은 아직 정하지 않는다.

근거:
1. Language Models (Mostly) Know What They Know. arXiv:2207.05221. https://arxiv.org/abs/2207.05221 — 2026-12-01 HTTP 200, 초록 확인. 초록은 답을 먼저 제안한 뒤 그 답이 맞을 확률 P(True)를 평가하는 방식을 서술한다.
2. Teaching Models to Express Their Uncertainty in Words. arXiv:2205.14334. https://arxiv.org/abs/2205.14334 — 2026-12-01 HTTP 200, 제목만 확인.
3. Self-Consistency Improves Chain of Thought Reasoning in Language Models. arXiv:2203.11171. https://arxiv.org/abs/2203.11171 — 2026-12-01 HTTP 200, 제목만 확인.
4. SelfCheckGPT: Zero-Resource Black-Box Hallucination Detection for Generative Large Language Models. arXiv:2303.08896. https://arxiv.org/abs/2303.08896 — 2026-12-01 HTTP 200, 초록 확인. 초록은 외부 DB 없이 샘플링 기반으로 블랙박스 모델의 사실성을 검사한다고 서술한다.
5. Semantic Uncertainty: Linguistic Invariances for Uncertainty Estimation in Natural Language Generation. arXiv:2302.09664. https://arxiv.org/abs/2302.09664 — 2026-12-01 HTTP 200, 초록 확인.
6. Chain-of-Verification Reduces Hallucination in Large Language Models. arXiv:2309.11495. https://arxiv.org/abs/2309.11495 — 2026-12-01 HTTP 200, 초록 확인.
7. AbstentionBench: Reasoning LLMs Fail on Unanswerable Questions. arXiv:2506.09038. https://arxiv.org/abs/2506.09038 — 2026-12-01 HTTP 200, 초록 확인. 초록은 답이 없거나 불충분한 질문에서의 기권을 평가하는 벤치마크를 제시한다.
8. Do Large Language Models Know What They Don't Know? arXiv:2305.18153. https://arxiv.org/abs/2305.18153 — 2026-12-01 HTTP 200, 초록 확인.

미확인: 위 기법들의 한국어·소형 무료 모델에서의 판별력. 임계값.

## 3. 검색 근거를 답에 고정하는 방법

생성 후 검사가 아니라, 생성 시점에 근거를 묶는 순서로 설계한다.

| 기법 | 정의 | 구현 단위 | 근거 | 실패 모드 |
|---|---|---|---|---|
| 인용 강제 | 사실 문장마다 근거 ID를 요구한다 | 문장 → 근거 카드 ID | arXiv:2305.14627 | 인용만 붙이고 내용이 어긋남 |
| 출처 지문 | 근거를 문서·페이지·구간·해시로 식별한다 | `doc_id`, `page`, `span`, `sha256` | arXiv:2112.12870, arXiv:2212.08037 | 청크 경계가 문장을 자름 |
| 검증 인용 | 인용문이 원문에 실제로 있는지 대조한다 | 인용 문자열 ↔ 원문 부분일치 | arXiv:2203.11147 | 인용문 변형·요약을 원문으로 오인 |
| 문장 단위 사실성 평가 | 답을 원자적 사실로 쪼개 지지 여부를 센다 | 문장 → 사실 단위 | arXiv:2305.14251, arXiv:2403.18802 | 분해가 거칠면 누락을 놓침 |
| 검색 자기반성 | 검색이 필요한지, 근거가 충분한지 모델이 판단해 재검색한다 | 턴 단위 | arXiv:2310.11511 | 재검색 루프로 호출 초과 |
| 근거 배치 | 긴 문맥에서 근거 위치를 앞 또는 뒤에 둔다 | 프롬프트 조립 | arXiv:2307.03172 | 중간 배치 시 근거 무시 |

1. 답 생성은 "근거 카드 목록 → 답" 순서로 고정한다. 근거 카드 없이 시작한 생성은 답이 아니라 후보로 표시한다.
2. 근거 카드는 최소 네 필드를 갖는다: `doc_id`, `page`(또는 발화 위치), `quote`(원문 인용), `sha256`(청크 해시). 해시가 없으면 자료가 바뀐 뒤 인용을 재확인할 수 없다.
3. 사실 문장에는 근거 ID를 붙이고, 근거 ID가 없는 사실 문장은 화면에서 "근거 없음" 표시와 함께 접거나 삭제한다. 사용자에게 보이는 기본값은 삭제다.
4. 인용 검증은 문자열 대조로 한다. 모델이 쓴 인용문이 원문 청크에 부분일치하지 않으면 인용 실패로 기록하고, 그 문장은 근거 없음으로 강등한다.
5. 근거가 여러 개면 가장 좁은 범위(페이지·문단)를 먼저 붙인다. 문서 전체 요약만 있는 근거는 "약한 근거"로 별도 표기한다.
6. 프롬프트에서 근거는 질문 앞과 뒤에 나눠 배치한다. 긴 문맥 중간에만 넣지 않는다(arXiv:2307.03172의 위치 민감성).
7. 무료 모델 10건 중 structured 출력 지원은 4건뿐이므로(`docs/design/04-llm-engine.md:117`), 인용 JSON은 스키마 강제와 파서 폴백을 함께 둔다.

근거:
1. Enabling Large Language Models to Generate Text with Citations. arXiv:2305.14627. https://arxiv.org/abs/2305.14627 — 2026-12-01 HTTP 200, 초록 확인. 초록은 근거를 검색해 인용과 함께 답을 생성하는 종단 시스템을 요구하는 벤치마크를 제시한다.
2. Measuring Attribution in Natural Language Generation Models. arXiv:2112.12870. https://arxiv.org/abs/2112.12870 — 2026-12-01 HTTP 200, 제목만 확인.
3. Attributed Question Answering: Evaluation and Modeling for Attributed Large Language Models. arXiv:2212.08037. https://arxiv.org/abs/2212.08037 — 2026-12-01 HTTP 200, 제목만 확인.
4. Teaching language models to support answers with verified quotes. arXiv:2203.11147. https://arxiv.org/abs/2203.11147 — 2026-12-01 HTTP 200, 제목만 확인.
5. FActScore: Fine-grained Atomic Evaluation of Factual Precision in Long Form Text Generation. arXiv:2305.14251. https://arxiv.org/abs/2305.14251 — 2026-12-01 HTTP 200, 제목만 확인.
6. Long-form factuality in large language models. arXiv:2403.18802. https://arxiv.org/abs/2403.18802 — 2026-12-01 HTTP 200, 제목만 확인.
7. Self-RAG: Learning to Retrieve, Generate, and Critique through Self-Reflection. arXiv:2310.11511. https://arxiv.org/abs/2310.11511 — 2026-12-01 HTTP 200, 제목만 확인.
8. Lost in the Middle: How Language Models Use Long Contexts. arXiv:2307.03172. https://arxiv.org/abs/2307.03172 — 2026-12-01 HTTP 200, 초록 확인. 초록은 관련 정보가 문맥 앞이나 끝에 있을 때 성능이 가장 높고 위치가 바뀌면 크게 떨어진다고 서술한다.

미확인: 무료 모델 10건의 인용 준수율, JSON 스키마 준수율, 한국어 원문 대조 정확도.

## 4. 출처 충돌 판정 규칙

충돌은 세 종류로 나누고, 종류마다 다른 규칙을 적용한다.

| 충돌 유형 | 예 | 판정 규칙 |
|---|---|---|
| 문맥 대 기억(context-memory) | 첨부 PDF 내용과 모델의 사전 지식이 다름 | 문맥 우선. 모델 기억은 각주로만 남긴다 |
| 문맥 간(inter-context) | 사용자 노트와 검색 문서가 서로 다름 | 근거 등급(§4-1)으로 판정. 등급이 같으면 최신 문서 |
| 기억 내부(intra-memory) | 모델이 같은 질문에 다른 답을 냄 | 일관성 실패로 기록하고 §6으로 보낸다 |

1. 근거 등급은 네 단계로 고정한다. ① 사용자가 직접 제공한 1차 자료 ② 공식 1차 문서(원문·규격·공고) ③ 신뢰 2차 자료(정리·해설) ④ 모델 기억.
2. 같은 등급이면 날짜가 최신인 쪽을 택한다. 날짜가 같거나 없으면 원출처에 가까운 쪽을 택한다. 판정 근거는 한 줄로 로그에 남긴다.
3. 상위 등급이 하위 등급을 이긴다. 단, 상위 자료가 질문 범위를 직접 다루지 않으면 "범위 불일치"로 보고 판정을 보류한다.
4. 판정 불가는 실패가 아니라 별도 상태다. 양쪽 주장을 나란히 보여주고, 차이가 생긴 지점을 한 문장으로 표시한 뒤 사용자에게 확인을 요청한다.
5. 판정 불가 항목은 §6의 unknown list에 등록한다. 등록하지 않은 채 넘어가면 같은 충돌이 다음 턴에 반복된다.
6. 모델 기억을 근거로 쓰는 경우는 하나뿐이다. 사용자 자료도 검색 결과도 없고, 질문이 일반 개념 설명일 때. 이때도 "검색 근거 없음" 표기를 유지한다.

근거:
1. Knowledge Conflicts for LLMs: A Survey. arXiv:2403.08319. https://arxiv.org/abs/2403.08319 — 2026-12-01 HTTP 200, 초록 확인. 초록은 충돌을 context-memory, inter-context, intra-memory 세 범주로 나눈다.
2. Adaptive Chameleon or Stubborn Sloth: Revealing the Behavior of Large Language Models in Knowledge Conflicts. arXiv:2305.13300. https://arxiv.org/abs/2305.13300 — 2026-12-01 HTTP 200, 제목만 확인.
3. Entity-Based Knowledge Conflicts in Question Answering. arXiv:2109.05052. https://arxiv.org/abs/2109.05052 — 2026-12-01 HTTP 200, 제목만 확인.

미확인: 사용자 자료와 공식 문서가 충돌할 때 사용자 선택을 기본으로 둘지 여부(제품 결정 필요, §7-4). 무료 모델이 문맥 우선 지시를 얼마나 따르는지.

## 5. 사용자 자료를 1차 근거로 쓰는 절차

PDF·노트·인터뷰를 "참고"가 아니라 1차 근거로 승격하는 절차다. 각 단계는 산출물과 검증 항목을 함께 갖는다.

| 단계 | 입력 | 산출물 | 검증 항목 |
|---|---|---|---|
| 1 수집 | 파일, 붙여넣기, 대화 기록 | `source` 레코드 | 형식·크기·중복 |
| 2 추출 | 원본 | 텍스트 + 위치 정보 | 페이지·발화자 보존 여부 |
| 3 정규화 | 추출 텍스트 | 청크(설계 기본값 500~800자, 겹침 10~20%) | 문장 절단 여부 |
| 4 색인 | 청크 | 검색 인덱스 | 재색인 필요 여부(해시 비교) |
| 5 검색 | 질문 | 상위 k개 청크 | 질문-청크 관련성 |
| 6 근거 카드 | 검색 결과 | `doc_id`·`page`·`quote`·`sha256` | 인용 원문 일치 |
| 7 생성 | 근거 카드 + 질문 | 인용 포함 답 | 근거 없는 사실 문장 수 |
| 8 검증·충돌 | 답 + 카드 | 통과/강등/보류 | §3-4, §4 규칙 적용 |
| 9 보존 | 카드·로그 | 세션 기록 | 삭제 요청 반영 |

1. 인터뷰 자료는 발화자와 순번을 앵커로 쓴다. `speaker`와 `turn_index`가 없으면 인용이 원문을 가리키지 못한다.
2. PDF는 페이지 단위를 유지한다. 페이지를 잃으면 인용 검증이 문서 전체 대조로 번져 비용이 커진다.
3. 사용자 자료에는 항상 "사용자 제공" 등급을 붙인다. 같은 내용이 검색으로도 나오면 등급이 높은 쪽을 대표 근거로 삼고 나머지는 보조로 둔다.
4. 사용자 자료가 질문을 직접 다루지 않으면 자료를 억지로 인용하지 않는다. "자료에 없음"을 명시하고 §6으로 넘긴다.
5. 청크 크기와 겹침은 설계 기본값일 뿐 검증된 값이 아니다. 실제 문서로 재조정한다.
6. 색인은 원본 해시로 무효화한다. 파일이 바뀌면 이전 근거 카드는 "구버전" 표기하고 새 인용을 요구한다.
7. 자료 삭제 요청은 청크·카드·로그를 함께 지운다. 인용 로그만 남기면 삭제 약속이 깨진다.

근거:
1. Retrieval-Augmented Generation for Large Language Models: A Survey. arXiv:2312.10997. https://arxiv.org/abs/2312.10997 — 2026-12-01 HTTP 200, 초록 확인. 초록은 RAG가 지식 갱신과 도메인 특화 정보 통합에 쓰인다고 서술한다.
2. Ragas: Automated Evaluation of Retrieval Augmented Generation. arXiv:2309.15217. https://arxiv.org/abs/2309.15217 — 2026-12-01 HTTP 200, 제목만 확인.
3. CRAG -- Comprehensive RAG Benchmark. arXiv:2406.04744. https://arxiv.org/abs/2406.04744 — 2026-12-01 HTTP 200, 제목만 확인.
4. Lost in the Middle: How Language Models Use Long Contexts. arXiv:2307.03172. https://arxiv.org/abs/2307.03172 — 2026-12-01 HTTP 200, 초록 확인.
5. `docs/design/04-llm-engine.md:117-119` — structured 미지원 6건의 JSON 파서 폴백(이번 턴 확인).

미확인: 한국어 PDF 표·스캔본 추출 품질, 인터뷰 음성 전사 정확도, 청크 기본값의 적정성.

## 6. 모름 선언과 과제 전환(unknown list)

"모른다"를 답의 실패로 두지 않고 산출물로 만든다. 선언은 조건으로, 전환은 규칙으로 처리한다.

| 필드 | 타입 | 예 | 규칙 |
|---|---|---|---|
| `id` | 문자열 | `u-003` | 세션 내 고유 |
| `question` | 문자열 | "2026학년도 X 전형 일정" | 사용자 표현 유지 |
| `unknown_type` | 열거 | `최신` | §1의 네 유형 중 하나 |
| `signal` | 목록 | `검색0건`, `충돌보류` | §2·§4의 관측값 |
| `missing` | 문자열 | "공식 모집요강 원문" | 무엇이 있으면 풀리는지 |
| `next_action` | 열거 | `자료요청` | §6-3의 네 행동 |
| `owner` | 열거 | `user` / `librarian` / `advisor` | ALTER 역할 매핑 |

1. 선언 조건은 다섯이다. ① 근거 카드 0건 ② 근거가 질문 범위와 불일치 ③ 충돌 판정 보류 ④ 자기평가 낮음 + 일관성 불일치 ⑤ 사용자 자료 부재. 하나라도 해당하면 선언 후보로 올린다.
2. 선언 문장은 고정 형식으로 쓴다. "모름: <질문 요약> / 부족한 것: <missing> / 확인 방법: <next_action>". 형식을 고정해야 로그 집계와 화면 표시가 흔들리지 않는다.
3. 전환 행동은 네 가지다. ① 질문 재정의(범위를 좁혀 답 가능하게) ② 자료 요청(사용자에게 파일·링크 요구) ③ 범위 축소(일부만 답하고 나머지는 unknown) ④ 역할 위임(Librarian에 자료 선별, Advisor에 목표 재설정, Tutor에 확인 질문).
4. 선언은 한 턴에 몰아 하지 않는다. 답할 수 있는 부분을 먼저 답하고, 남은 것만 unknown list로 넘긴다. 전부 모름으로 끝내면 사용자는 진행을 못 한다.
5. unknown list는 세션 기록에 남기고 다음 턴 시작 시 다시 읽는다. 읽지 않으면 같은 질문을 반복한다.
6. 모름 선언 횟수와 해소율은 로그로만 집계한다. 이 문서는 목표 수치를 정하지 않는다(효능 주장 금지).

근거:
1. AbstentionBench: Reasoning LLMs Fail on Unanswerable Questions. arXiv:2506.09038. https://arxiv.org/abs/2506.09038 — 2026-12-01 HTTP 200, 초록 확인. 초록은 답이 없거나, 불충분하거나, 거짓 전제인 질문에서의 기권을 평가 대상으로 든다.
2. Do Large Language Models Know What They Don't Know? arXiv:2305.18153. https://arxiv.org/abs/2305.18153 — 2026-12-01 HTTP 200, 초록 확인. 초록은 답할 수 없는 질문을 식별하는 자기지식 평가를 다룬다.
3. Just Ask for Calibration: Strategies for Eliciting Calibrated Confidence Scores from Language Models Fine-Tuned with Human Feedback. arXiv:2305.14975. https://arxiv.org/abs/2305.14975 — 2026-12-01 HTTP 200, 제목만 확인.
4. Chain-of-Verification Reduces Hallucination in Large Language Models. arXiv:2309.11495. https://arxiv.org/abs/2309.11495 — 2026-12-01 HTTP 200, 초록 확인.

미확인: 기권 판단 임계값, 한국어 질문에서의 캘리브레이션, unknown list를 사용자가 실제로 해소하는 비율.

## 7. 설계 함의 7개

1. **지식 유형을 먼저 분류하고 경로를 나눈다.** 최신·희귀는 검색 경로, 사적은 사용자 자료 경로, 전문은 정의·조건 분해 경로로 보낸다. 근거: §1. 확인 필요: 유형 판정 규칙의 오분류율.
2. **불확실성은 단일 신호로 판정하지 않는다.** 근거 유무를 1차로, 자기평가와 일관성을 2차로 두고, 셋이 엇갈리면 보류 상태로 둔다. 근거: §2. 확인 필요: 무료 모델에서의 신호별 오탐률, 세션당 추가 호출 상한.
3. **인용 없는 사실 문장은 답이 아니라 후보로 취급한다.** 기본 화면에서는 접고, 근거 ID가 붙은 문장만 본문으로 승격한다. 근거: §3. 확인 필요: 인용 준수율과 파서 폴백 실패율.
4. **충돌은 규칙으로 닫고, 못 닫으면 병기하고 묻는다.** 등급 우선, 동급이면 최신, 그래도 안 되면 양쪽 제시 + 사용자 확인 + unknown 등록. 근거: §4. 확인 필요: 사용자 자료 우선 원칙의 제품 결정.
5. **사용자 자료는 1차 근거, 모델 기억은 최후 수단이다.** 자료에는 위치 앵커와 해시를 붙여 인용을 재검증 가능하게 한다. 근거: §5. 확인 필요: 한국어 PDF·전사 품질.
6. **모름은 실패가 아니라 산출물이다.** unknown list를 세션 자산으로 저장하고, 다음 턴이 그것을 읽고 시작한다. 근거: §6. 확인 필요: 해소 경로의 실제 완주율.
7. **모든 판정은 로그로 남기고 임계값은 실측으로 조정한다.** 무료 모델 제약(분당 20회·일 1000회, `docs/design/04-llm-engine.md:127`) 때문에 검증 비용을 먼저 예산화하고, 감지·인용·충돌 판정의 임계값은 초기값을 코드 상수로 굳히지 않는다. 근거: §2, §3, §6. 확인 필요: 세션당 호출 예산 배분.

이 일곱 항목은 효능 주장이 아니라 설계 순서다. 각 항목의 "확인 필요"가 닫히기 전까지 수치를 설계 근거로 쓰지 않는다.
