# study 시각 모듈화·edulab 통합 설계 문서 (Run 1 통합본)

- 작성: w07 (2026-12-16, VS Run 1 설계 통합 단계), run `run_inst_4a918c0c739f4ff98a53_42`
- 상태: **설계 완료·검수 대기 (design-only, not-run)** — 이 폴더는 Run 1 설계 산출물이다. 구현 파일(`skills/study/**`, `scripts/**`, `tests/**`)은 수정하지 않았고, Run 2 검증 결과는 아직 없다(`verification_status: not-run`).
- 범위: 아래 문서는 구현 전 설계이며, `D1~D12` verifier 판정이 ALL PASS된 뒤에만 Run 2(구현)를 연다(`00-plan.md` §4.1, §5.5).
- 입력 정본: `docs/design/study-visual-modules/00-plan.md` (이 문서는 수정하지 않는다).

---

## 1. 설계 산출물 인덱스

| 문서 | 역할 | 주요 R-ID | 주요 D-ID |
|---|---|---|---|
| [00-plan.md](./00-plan.md) | 작업 계획·R1~R15·D1~D12·I1~I16·E2E·산출물 트리 (읽기 전용 정본) | R1~R15 | D1~D12 |
| [00-requirements.md](./00-requirements.md) | R1~R15 요구사항 인벤토리, D/I 연결표, `iw01~iw08` 연결 | R1~R15 | D1~D12 |
| [01-current-parity.md](./01-current-parity.md) | 기존 학습법·기능 21개와 핵심 학습법 24개의 원본→새 정본 보존 지도 | R1 | D3, D8 |
| [02-module-architecture.md](./02-module-architecture.md) | 라우터 `SKILL.md`·`modules/index.md`·`manifest.json`·lazy loading·단일 정본·파일 트리·마이그레이션 소유권 | R1, R10 | D4, D8, D11 |
| [03-edulab-integration.md](./03-edulab-integration.md) | 키 없는 edulab 5모듈 이식, 제외 TTS/ASR/MP4, Apache-2.0 라이선스, `HASHES.json`, 어댑터·의존성·smoke·음성 테스트 | R6, R11 | D5, D9 |
| [04-visual-core.md](./04-visual-core.md) | `lesson.spec` 스키마, 8개 형식 라우터, 위젯 10종, 상태 모델, 장식 금지, 정답 누출 금지, 접근성, `visual/` 저장 규격 | R2, R3, R5, R7~R9, R11 | D6, D7, D8, D9 |
| [05-step-answer-ux.md](./05-step-answer-ux.md) | `step/pause/explore`, 문제·답안 UI, 답안 JSON, 제출 후 피드백 분리, 로컬 서버 보안, 접근성 | R2~R4, R8, R11 | D6, D7, D8, D9 |
| [06-verification-e2e.md](./06-verification-e2e.md) | R-ID→테스트→E2E→로그→assertion→PASS 기준, 기존 7+신규 7 E2E, coverage 감사, 독립 감사, 음성 테스트, 접근성 수동 체크리스트 | R1~R15 | D10 |
| [07-migration-install-risk.md](./07-migration-install-risk.md) | 데이터 호환·저장 규격, 설치·해시 검증, `iw01~iw08` 순서·파일 범위·증분 소유, 위험·중단 조건·TBD·롤백 | R12, R13, R15 | D8, D9, D11 |
| [requirements-traceability.json](./requirements-traceability.json) | 기계 판독 추적성 정본: R1~R15, E2E 14, 감사 3, 음성 8(+EDU 9), `implementation_tasks` iw01~iw08 | R1~R15 | D1, D2, D10 |
| [core-method-map.draft.json](./core-method-map.draft.json) | 기계 판독 보존 지도: 기능 21개, 학습법 24개, canonical root·불변 규칙 | R1 | D3 |
| [README.md](./README.md) | 이 문서: 인덱스, D1~D12 사전 점검표, I·iw 연결, 교차 점검 요약, 정합화 기록 | R13 | D1~D12 |

> 개수 표기: `D1`의 "설계 산출물 7개 문서"는 `00-requirements`~`06-verification-e2e` 7개 문서를 가리키며, 여기에 `07-migration-install-risk.md`, `README.md`, `requirements-traceability.json`이 추가된다. 보조 입력인 `00-plan.md`와 `core-method-map.draft.json`도 같은 폴더에 있다.

---

## 2. 읽는 순서와 의존 관계

```text
00-plan.md (정본 계획, 수정 금지)
   ├─ 00-requirements.md (R1~R15)
   │    ├─ 01-current-parity.md + core-method-map.draft.json (R1 보존 지도)
   │    ├─ 02-module-architecture.md (R10/D4, R1/D3, D8/D11)
   │    ├─ 03-edulab-integration.md (R6/R11/D5/D9)
   │    ├─ 04-visual-core.md + 05-step-answer-ux.md (R2~R5, R7~R9, R11/D6~D9)
   │    ├─ 06-verification-e2e.md + requirements-traceability.json (R14/R15/D10)
   │    └─ 07-migration-install-risk.md (R12/R13/D8/D11)
   └─ README.md (이 통합본)
```

---

## 3. 요구사항 R1~R15 → 설계·검증·구현 작업 연결

| R-ID | 요구사항(요약) | 설계 정본 | 검증 D-ID / I-ID | 주 구현 작업 |
|---|---|---|---|---|
| R1 | 기존 학습법·기능 21개 보존 | `01-current-parity.md`, `02` §6~§7, `07` §3 | D2, D3, D8 / I1, I10, I11 | iw02, iw07 |
| R2 | 텍스트가 아닌 시각 교재 HTML 기본 | `04-visual-core.md`, `05` §1 | D6, D7 / I5, I7, I12 | iw04, iw06 |
| R3 | 시각 문제지, 정답 사전 비노출 | `04` §8.1, `05` §3·§5 | D6, D9 / I8, I12, I16 | iw05 |
| R4 | 버튼/텍스트 답안 UI 제출·로컬 회수 | `05` §3~§4, `07` §1 | D6, D8, D9 / I8, I12, I16 | iw05 |
| R5 | `lesson.spec → template → renderer` 구조 | `04` §2~§3 | D6 / I5, I6, I12, I16 | iw04 |
| R6 | API 키 없는 edulab 원본·라이선스 보존 통합 | `03-edulab-integration.md`, `07` §4 | D5, D9 / I3, I4, I13, I16 | iw03 |
| R7 | transformer-explainer식 조작 가능한 상태 실험 | `04` §5~§6, §7 | D6, D7 / I5, I6, I7, I12 | iw04 |
| R8 | tangible식 단계·장면 동기화 `step/pause/explore` | `05` §2, `04` §6 | D6, D7 / I7, I12, I16 | iw05 |
| R9 | visual-explanation-engine식 8개 형식 선택 | `04` §4 | D6, D7 / I5, I6, I12, I16 | iw04 |
| R10 | 라우터 + lazy module + 정본 참조 구조 | `02-module-architecture.md` | D4 / I2 | iw01 |
| R11 | 외부 API 키·네트워크 없이 안전 관리 | `05` §6, `03` §4/§6/§8, `02` §8.2 | D5, D6, D9 / I3, I7, I9, I10, I16 | iw03, iw05, iw07 |
| R12 | 설치 대상 동기화와 기존 동작 회귀 없음 | `07` §1~§2, `06` §2 | D8, D11 / I1, I10, I11 | iw08 |
| R13 | 구현 전 설계 완성·설계 자체 검수 | `00-plan.md` §5, 이 README, `07` §3 | D1, D2, D12 / (설계 전용) | Run 1 w01~w07 |
| R14 | E2E 요구사항 커버리지 감사 | `06` §4~§5 | D10 / I14, I16 | iw07 |
| R15 | E2E 결과 독립 검증·음성 테스트 | `06` §6~§7, `03` §9.4, `07` §4 | D10, D11 / I15, I16 | iw07 |

기계 판독 정본은 `requirements-traceability.json`의 `requirements[]`다(각 항목에 `design_refs`, `modules`, `implementation_refs`, `verification.design_verifiers`, `implementation_verifiers`, `static_checks`, `unit_or_integration_tests`, `e2e_scenarios`, `log_paths`, `assertions`, `pass_criteria`, `e2e_mappings`, `negative_tests`).

---

## 4. D1~D12 사전 점검표 (w07 작성자 사전 점검 — verifier 판정 전)

verifier별 체크리스트 파일은 `.opencode/state/verifier-team-study-visual-design-r2/verify-01.md`~`verify-12.md`이며, `verify-0N.md`가 `D N`을 담당한다(예: `verify-01.md` ↔ D1).

| D-ID | 판정 기준(요약) | 근거 위치 | 작성자 사전 점검(2026-12-16) | Verifier 체크리스트 |
|---|---|---|---|---|
| D1 | 설계 산출물 7문서 + `requirements-traceability.json` 존재, 상호 링크·JSON 파싱 유효 | 이 폴더 파일 목록, `README.md` §1, §8 | 산출물 존재, JSON 파싱 성공, 상대 링크·앵커 검사 통과(§8 실제 결과) | `verify-01.md` |
| D2 | R1~R15 모두 정의, 각각 수용 기준·설계 섹션·담당 모듈 매핑, 누락 0 | `00-requirements.md` §2, `requirements-traceability.json` `requirements[]`, `README.md` §3 | R1~R15 15개 ID 집합 일치, 각 `design_refs`·`modules`·`verification` 비어 있지 않음(§8) | `verify-02.md` |
| D3 | 기능 1~19·21·22 21개가 원본→새 정본 매핑 + 불변 규칙, 삭제·약화 0 | `01-current-parity.md`, `core-method-map.draft.json`, `02` §6.1 | 기능 21개·학습법 24개 매핑·불변 규칙 존재; 기능 키워드·학습법 키워드 존재 | `verify-03.md` |
| D4 | 라우터·`modules/index.md`·`manifest.json` 스키마·lazy loading·정본 참조·의존성·파일 트리 | `02-module-architecture.md` §2~§9, §12 | 각 항목 문서화 확인; `02` §4.4/§12 검사 계약 명시 | `verify-04.md` |
| D5 | edulab 포함 5모듈·제외 TTS/ASR/MP4·Apache-2.0 고지·어댑터 인터페이스·의존성 사전 점검 | `03-edulab-integration.md` §1~§9, `07` §4 | 포함 5모듈·어댑터 ID, 제외 목록·스캔 규칙, `LICENSE`/`NOTICE`/`UPSTREAM.md`/`HASHES.json`, Python/sympy 예외 명시 | `verify-05.md` |
| D6 | `lesson.spec` 필드·8개 형식·7+ 위젯·상태 전이 모델·답안 JSON·정답 누출 금지·접근성·로컬 서버 보안 | `04-visual-core.md` §3~§9, `05-step-answer-ux.md` §2~§7, `06` §10 | 스키마·10 위젯·8 형식·상태 모델·답안 JSON 필드·정답 금지·접근성 기준(대비 포함)·서버 보안 문서화 | `verify-06.md` |
| D7 | transformer-explainer·tangible·visual-explanation-engine·학습과학 근거 연결, 장식 금지 | `04` §5.3, §7; `05` §8 | R7~R9 및 Mayer/CLT/worked example/feedback/retrieval 축을 설계 요소·assertion에 매핑, 장식 금지 규칙 명시 | `verify-07.md` |
| D8 | `~/.study/<topic>/` 구조·기존 `plan.md`·`curriculum.md`·`study.mjs` CLI 유지·`visual/`·`answers/` 규격·롤백 | `07-migration-install-risk.md` §1, §6; `02` §10.3; `04` §9; `05` §4 | 기존 파일 무변경, 추가 디렉터리 규격(`visual/edulab/` 포함), CLI 동결, 롤백 절차 명시 | `verify-08.md` |
| D9 | `127.0.0.1`·토큰/nonce·traversal 방지·CSP·샌드박스·CDN 금지·API 키 금지·의존성 사전 점검·vendor 무결성 | `05` §6, `03` §4/§6/§8, `02` §8.2, `07` §4 | 모든 보안 항목과 검증 assertion 매핑 확인; CSP 정책·sandbox 정책·vendor hash 검증 명시 | `verify-09.md` |
| D10 | R-ID→단위/통합/E2E 테스트 매핑, 기존 7+신규 7 E2E, 로그 경로, PASS 기준, 음성 테스트, 독립 감사 | `06-verification-e2e.md` §1~§8, `requirements-traceability.json` | 14 E2E·감사 3·NEG-01~08(+EDU 9) 매핑, 로그 템플릿·PASS 기준·vI15 절차 문서화 | `verify-10.md` |
| D11 | 구현 순서·변경 파일 목록·설치 대상·롤백·미결정·위험·중단 조건 | `07-migration-install-risk.md` §2~§6, `02` §11, `00-requirements.md` §6 | iw01~iw08 순서·파일 범위·증분 소유·위험 R-01~R18·TBD·롤백 명시 | `verify-11.md` |
| D12 | 설계 단계 구현 파일 무변경, D1~D11 ALL PASS일 때만 구현 게이트 | `README.md` §8, `.opencode/state/verifier-team-study-visual-design-r2/verify-12.md` | `git diff --name-only`로 추적 중인 구현 파일 변경 0 확인(§8); Run 2 미개시 | `verify-12.md` |

> 위 표는 **작성자 사전 점검**이며 verifier의 PASS 판정이 아니다. 실제 판정은 각 `verify-0N.md`에 verifier가 기록한다. `D1~D12` 중 하나라도 FAIL이면 Run 2를 열지 않는다.

---

## 5. I1~I16 및 iw01~iw08 연결

### 5.1 I1~I16

| I-ID | 요구 R-ID | 주요 검증 명령/증거 | 주 작업 |
|---|---|---|---|
| I1 | R1 | `node skills/study/scripts/check-skill.mjs --core-parity` exit 0, 21 feature 매핑, 삭제 0 | iw02, iw07 |
| I2 | R10 | `check-skill.mjs --router`, `--modules` exit 0, `SKILL.md` ≤200줄 | iw01 |
| I3 | R6, R11 | `check-skill.mjs --edulab` exit 0, LICENSE/NOTICE/UPSTREAM/HASHES, 키·TTS·ASR·MP4 0건 | iw03, iw07 |
| I4 | R6 | `node skills/study/scripts/check-edulab-smoke.mjs` exit 0, 5샘플 생성·검사 | iw03, iw07 |
| I5 | R2, R5, R7, R9 | `check-visual.mjs --schema` exit 0, 8개 형식 샘플 HTML | iw04 |
| I6 | R7, R9 | `check-visual.mjs --router` exit 0, 8개 라우팅+미지원 오류 | iw04 |
| I7 | R2, R7, R8, R11 | `check-lesson.mjs` exit 0 (Playwright 상태·조작·콘솔 0·외부 요청 0·접근성) | iw05 |
| I8 | R3, R4 | `test-answer-flow.mjs` exit 0, `answers/*.json` 생성, 정답 미노출, 서버 보안 | iw05 |
| I9 | R11 | `check-skill.mjs --no-keys` exit 0, 외부 요청 0, 키 문자열 0 | iw07 |
| I10 | R1, R11, R12 | `node --test tests/study/study.test.mjs tests/study/install.test.mjs` (54+16) exit 0, `study.mjs` diff 0 | iw02, iw08 |
| I11 | R1, R12 | 기존 E2E 7개 (`new-topic`, `planning`, `textbook`, `source-gate`, `task-quality`, `novice-start`, `novice-stuck`) `EXIT_CODE=0`, `FAIL 0` | iw08 |
| I12 | R2~R5, R7~R9 | 신규 `visual-lesson`, `visual-state`, `visual-step`, `visual-answer` E2E PASS (령수 단위 샘플 포함) | iw06 |
| I13 | R6, R11 | 신규 `edulab-math-book`, `edulab-geometry`, `edulab-chem` E2E PASS (video-preview 포함) | iw06 |
| I14 | R14 | `check-requirement-coverage.mjs` exit 0, `UNCOVERED=0`, `ASSERTION_GAPS=0`, `SKIPPED_AS_PASS=0` | iw07 |
| I15 | R15 | 독립 verifier vI15 원문 대조표 `E2E_RESULT_AUDIT=PASS`, 거짓 PASS 0 | iw07/verifier |
| I16 | R3, R4, R5, R6, R8, R9, R11, R14, R15 | `test-negative-cases.mjs` exit 0, NEG-01~08 + NEG-EDU-01~09 모두 기대 FAIL 탐지, `UNDETECTED=0` | iw07 |

### 5.2 iw01~iw08 (상세는 `07-migration-install-risk.md` §3)

| iw | 작업 요약 | 선행 | R-ID | D-ID | I-ID |
|---|---|---|---|---|---|
| iw01 | 모듈 골격·라우터·`modules/index.md`·`manifest.json`·`check-skill` 기본(`--router`/`--modules`) | D1~D12 ALL PASS | R10 | D4 | I2 |
| iw02 | 기존 프롬프트·학습법 분할 이관(`references/core/**`·`modules/core`·`subjects/yugioh`)·`--core-parity` | iw01 | R1 | D3, D8 | I1, I10, I11 |
| iw03 | edulab 키 없는 원본·adapter·라이선스·`HASHES.json`·`--edulab`·smoke | iw01 | R6, R11 | D5, D9 | I3, I4, I13 |
| iw04 | 시각 스키마·위젯 10종·형식 선택·상태 모델·렌더러·`check-visual` | iw01 | R2, R5, R7, R9 | D6, D7 | I5, I6 |
| iw05 | 문제/답안 UI·로컬 서버·`step/pause/explore`·`check-lesson`·`test-answer-flow` | iw04 | R3, R4, R8, R11 | D6, D8, D9 | I7, I8 |
| iw06 | study 흐름 통합·`modules/visual`·`modules/edulab` 문서·examples·E2E 7 시나리오 | iw02, iw03, iw05 | R2~R9, R11 | D6, D7, D10 | I12, I13 |
| iw07 | 검증 스크립트 최종본·테스트·RTM·coverage·negative cases | iw02~iw06 | R1, R6, R11, R14, R15 | D9, D10 | I1, I3, I9, I14, I15, I16 |
| iw08 | 대상 디렉터리 설치·SHA-256 `MISMATCH=0`·최종 검증 보고 | iw07 | R12, R13 | D11, D12 | I10, I11 |

---

## 6. w07 통합에서 정합화한 내용 (용어·경로·ID·링크)

| # | 결함/불일치 | 수정 내용 | 영향 문서 |
|---|---|---|---|
| 1 | `00-plan.md` 축약 명령(`node scripts/check-*.mjs`)과 정본 경로(`skills/study/scripts/`) 혼용 | w07이 `00-requirements.md`·`01-current-parity.md`의 실행 명령을 `node skills/study/scripts/<name>.mjs`로 통일하고, 루트 `scripts/install-study.mjs`·`scripts/study-scenario.mjs`만 호스트 도구로 명시 | 00-requirements, 01, 02, README |
| 2 | 테스트 개수 표기 불일치(01 "60여 개" vs 06 "54+16") | 실제 `grep '^test('` 결과(54+16=70)로 01 수정 | 01, 06, 07 |
| 3 | `00-requirements.md` D7·D9·D11 연결 R-ID가 JSON `design_verifiers`와 불일치 | D7=`R2,R7,R8,R9`, D9=`R3,R4,R6,R11`, D11=`R12,R13,R15`로 표 정합 | 00-requirements, JSON |
| 4 | `00-requirements.md` I5/I6/I7/I10/I16 연결 R-ID가 JSON과 불일치 | I5=`R2,R5,R7,R9`, I6=`R7,R9`, I7=`R2,R7,R8,R11`, I10=`R1,R11,R12`, I16=`R3,R4,R5,R6,R8,R9,R11,R14,R15`로 정합 | 00-requirements, JSON |
| 5 | JSON에서 R6 `assertions`에만 있고 어떤 E2E 로그에도 없는 `samples_generated_and_checked`(고아) | R6 E2E assertion에서 제거(이 검사는 `check-edulab-smoke.mjs`의 정적·통합 검사로 남김) | JSON, 06 |
| 6 | JSON R14/R15의 `e2e_mappings`가 `coverage-audit`·`negative-cases`·`independent-audit`을 참조하나 `e2e_catalog[]`에 없음 | `mapping_resolution` 규칙을 JSON·06 §5.1에 명시(카탈로그 또는 `audit_checks[]`에서 해석, 미존재는 `COVERAGE_ID_MISMATCH`) | JSON, 06 |
| 7 | JSON R5/R9 `implementation_verifiers`에 I12/I16 누락; R12/R13/R15 `design_refs`에 07/README 등 누락 | R5에 I12, R9에 I16 추가; R12에 03·07, R13에 07·README, R15에 07 추가 | JSON |
| 8 | `core-method-map.draft.json` `verification_status` 문자열 깨짐(`Run 2?? ...`) | 정상 한국어 문장으로 복구 | core-method-map |
| 9 | 04/05의 `06-verification-e2e.md(예정)`·`07-migration-install-risk.md(예정)` 링크 | 예정 표기 제거, 실제 문서 링크로 정리 | 04, 05 |
| 10 | `07-migration-install-risk.md` 부재 | D8/D11 정본으로 신규 작성(데이터 호환·저장 규격·설치·iw 순서·위험·TBD·롤백) | 07 |
| 11 | `check-skill`/`check-edulab-smoke`/`run-study-e2e`의 iw 의존 순환(앞 iw 완료 조건이 뒷 iw 산출물 요구) | §3.2 증분 소유 규칙으로 해소(iw01/02/03·iw03/06 골격 → iw07 최종 정본) | 02 §11.1, 07 §3, 00-requirements §6 |
| 12 | edulab 출력 경로가 "후보"로 남음, 04/05 저장 규격에 edulab 디렉터리 없음 | `visual/edulab/<moduleId>-<slug>.html`로 확정, 04 §9·05 §4.1·03 §7.2·§10·07 §1.3 반영 | 03, 04, 05, 07 |
| 13 | Python/sympy 예외가 w07 반영 대기로 남음 | 07 §4 R-03·§5 TBD에 명시하고 02 §8.1-5·03 §1.1 문구 정합 | 02, 03, 07 |
| 14 | 접근성 대비 기준 수치 미확정, 수동 체크리스트가 06에 없음 | 04 §8.2·05 §7에 대비 기준(본문 ≥4.5:1, 큰 텍스트·컴포넌트 ≥3:1) 명시, 06 §10 수동 체크리스트 추가 | 04, 05, 06 |
| 15 | 04 §3.5 오류 코드 표에 `E_DECORATIVE_GRAPHIC` 누락 | §3.5에 추가 | 04 |
| 16 | D8 데이터 규격에 `visual/edulab/` 반영 필요 | 04 §9·05 §4.1·07 §1.3에 동일 경로 | 04, 05, 07 |
| 17 | `01`·`00-requirements`의 상태 표기(`draft`/`(예정)`)가 w07 통합 현실과 불일치 | 상태를 `designed`로, "설계 위치(예정)"→"설계 위치"로 정리(Run 2 검증 전 `verified` 아님을 명시) | 00-requirements, 01 |

---

## 7. 교차 점검 요약 (라이선스·보안·접근성·음성 테스트)

### 7.1 라이선스 (D5)
- 업스트림 `wy51ai/edulab` commit `7951cb04bb8a5ea8586ccc640c8b569dc68135e5`, Apache-2.0. `vendor/edulab/LICENSE`·`NOTICE` 원문 보존, `UPSTREAM.md` 고정 필드(`license_spdx: Apache-2.0`, `vendor_modified: false`, 포함 5모듈 등), `HASHES.json` 50개 파일 SHA-256, 제3자 오프라인 자산은 `OFFLINE_ASSETS.json`·`THIRD_PARTY_NOTICES.md`에 버전·해시·라이선스 원문 기록(TBD 금지). 상세: `03-edulab-integration.md` §2·§5·§6·§9.1, `07` §4 R-04/R-15.

### 7.2 보안 (D9, R11)
- 로컬 서버: `127.0.0.1`만 바인딩, 32바이트 랜덤 세션 토큰(`timingSafeEqual`), 1회용 nonce, Origin/Host 검사, 경로 정규화·realpath·traversal/심볼릭 링크 거부, `answers/` 외 파일 비제공, CSP(`default-src 'none'`/응답 nonce/`connect-src 'self'`), `iframe sandbox="allow-scripts"`, idle timeout·`--once`, 제출 상한. 상세: `05-step-answer-ux.md` §6.
- 생성물: 외부 CDN·외부 요청 0, API 키·비밀값 0건, vendor 무결성 해시, 의존성 사전 점검(Node≥18, Python 3, sympy, RDKit 선택, 오프라인 자산·라이선스). 상세: `03-edulab-integration.md` §4·§6·§8, `02` §8.2, `07` §4.1.

### 7.3 접근성 (D6)
- 시맨틱 구조(`lang`, `<title>`, `<main>`, 제목 계층), `<label for>`·`<fieldset><legend>`, 키보드 전용 조작(드래그 전용 금지), `:focus-visible`, 오류 텍스트 `aria-describedby`/`aria-invalid`, `aria-live`/`role="status"`, 색 비의존, 모션 최소화(`prefers-reduced-motion`), 초심자 용어, 대비 기준(본문 ≥4.5:1, 큰 텍스트·UI 상태/컴포넌트 경계 ≥3:1). 상세: `04-visual-core.md` §8.2, `05-step-answer-ux.md` §7, `06-verification-e2e.md` §10 수동 체크리스트.

### 7.4 음성 테스트 (R15, I16)
- NEG-01~08: 정답 누설, 상태 미변화, 잘못된 형식/미지원 구조, 외부 CDN, API 키, 답안 JSON 미생성, edulab TTS/ASR/MP4 참조, 커버리지 누락. NEG-EDU-01~09: 금지 참조, 해시 변조, 라이선스/고정 필드, 제외 파일 추가, 외부 리소스, 모듈 누락, 오프라인 자산 TBD, `lesson.json` TTS 필드, Python 부재. 기대 FAIL 미탐지 시 `UNDETECTED>0` FAIL. 상세: `06-verification-e2e.md` §7, `03-edulab-integration.md` §9.4, `07` §4.

---

## 8. w07 자체 점검 실행 기록 (2026-12-16)

> 아래는 w07이 이 통합 문서를 작성하며 실제로 실행한 정적 점검 결과다. Run 2의 구현·E2E는 실행하지 않았다(`verification_status: not-run`).

| 점검 | 실행 | 실제 결과 |
|---|---|---|
| JSON 파싱(추적성·보존 지도) | `node`로 두 JSON 파싱 및 카운트 확인 | `JSON_PARSE OK`; `requirements=15`, `e2e_catalog=14`, `audit_checks=3`, `negative_tests=8`, `implementation_tasks=8`; `features=21`, `core_methods=24`, `missing_features=[]`, `missing_methods=[]` |
| 필수 파일 존재 | 폴더 파일 목록 확인 | `00-plan.md`, `00-requirements.md`, `01`~`07`, 2개 JSON, `README.md` 존재 |
| 상대 링크·앵커 검사 | markdown 링크 대상 파일 존재 및 `design_refs` 앵커의 슬러그 존재 확인 | 오류 0건(BROKEN_LINK 0, BAD_ANCHOR 0, JSON_MISSING_FILE 0, JSON_BAD_ANCHOR 0) |
| R/D/I/iw ID 집합 일치 | `00-plan.md`·`00-requirements.md`·`README.md`·`07`·JSON의 R1~R15, D1~D12, I1~I16, iw01~iw08 대조 + JSON assertion/mapping/negative 참조 유효성 | R-ID 집합 일치, 검증기 스크립트 `ISSUES 0`; D/I/iw 키워드 00-requirements·README·07에 모두 존재 |
| 구현 파일 무변경(D12) | `git diff --name-only` 및 `git status --porcelain docs/design/study-visual-modules .opencode/state/verifier-team-study-visual-design-r2` | `git diff --name-only` 빈 출력(추적 중인 구현 파일 변경 0); 상태는 두 설계 경로만 `??`(신규·미추적) |
| verifier 체크리스트 | `.opencode/state/verifier-team-study-visual-design-r2/verify-01.md`~`verify-12.md` | 빈 파일 12개 생성(verifier 작성 대기) |

---

## 9. Run 1 검수 및 Run 2 게이트

1. verifier가 각 체크리스트 `verify-01.md`~`verify-12.md`를 채우고 첫 줄에 `VERDICT: D<ID> PASS|FAIL`(D1~D12)을 기록한다.
2. `D1~D12` 전부 PASS일 때만 Run 1 완료이며 Run 2(구현)를 연다. 하나라도 FAIL이면 설계만 수정·재검수한다.
3. Run 2는 `07-migration-install-risk.md` §3의 `iw01~iw08` 순서로 진행하고, `06-verification-e2e.md` §8의 I11~I16 게이트를 통과해야 완료다.
4. Run 1·Run 2 모두 구현 파일 변경 전 gate 기록과 실행 로그 원문을 남긴다.
