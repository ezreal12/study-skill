# 검증·E2E·RTM 설계 (`06-verification-e2e.md`)

- 작성: w06 (2026-12-16), VS Run 1 설계 단계, run `run_inst_4a918c0c739f4ff98a53_42`
- 상태: **설계 완료 초안 (design-only, not-run)** — 이 문서는 Run 1 산출물이며 구현·테스트를 실행했다는 뜻이 아니다. 실제 실행 결과는 Run 2의 `.opencode/state/<run>/logs/`와 verifier 기록에 남긴다.
- 입력 정본: `docs/design/study-visual-modules/00-plan.md` §3, §5.4(D10), §6.4(I1~I16), §7 / `00-requirements.md` / w02b `01-current-parity.md`, `core-method-map.draft.json` / `02-module-architecture.md` / `03-edulab-integration.md` / `04-visual-core.md` / `05-step-answer-ux.md`
- 기계 판독 정본: `docs/design/study-visual-modules/requirements-traceability.json` (이 문서와 함께 갱신, `generated_by: w06`, `schema_version: 2`)
- 쓰기 범위: 이 문서와 `requirements-traceability.json`뿐이다. 구현·스킬·스크립트·테스트 파일은 수정하지 않는다(`00-plan.md:196`, `:471`).

---

## 0. 실제로 읽은 파일과 근거 (2026-12-16, 이번 작업)

| 파일 | 확인한 사실 | 근거 위치 |
|---|---|---|
| `docs/design/study-visual-modules/00-plan.md` | R1~R15, D1~D12, Run 2 I1~I16, 기존 7 + 신규 7 E2E, coverage 감사 실패 규칙 7개, 음성 테스트 8개 | `:82-98`, `:181-196`, `:207-305`, `:309-392` |
| `scripts/study-scenario.mjs` | 기존 E2E 7케이스 `CASES = ['new-topic','planning','textbook','source-gate','task-quality','novice-start','novice-stuck']`; 각 케이스는 `check()`로 PASS/FAIL을 출력하고 `failed === 0 && results.length > 0`일 때만 exit 0; 마지막에 `결과: PASS N, FAIL M, N초` 출력 | `:24`, `:41-44`, `:228-257`, `:309-466`, `:483-603`, `:606-668`, `:715-772`, `:774-794` |
| `tests/study/study.test.mjs` | 54개 `test(...)`; `skills/study/scripts/study.mjs` CLI 계약, 복습 간격, 날짜, 주제, 경로 traversal, 손상 파일, 잠금, `date-add`, `restate-check` 검사 | `:13`, `:64-162`, `:300-315`, `:493-531`, `:682-722`; `grep '^test('` 54건 |
| `tests/study/install.test.mjs` | 16개 `test(...)`; `scripts/install-study.mjs`의 `install`, `MARKER`, 임시 폴더 격리, 링크·경로 안전 검사 | `:9-12`, `:43-261`; `grep '^test('` 16건 |
| `docs/design/study-visual-modules/01-current-parity.md` | 기능 1~19·21·22 21개, 학습법 24개 매핑; w02b 실검 결과 `features=21 missing=[] dup=[] ...`, `methods=24`, `git diff --name-only` 빈 출력 | `:60-286`, `:292-317`, `:359-365` |
| `docs/design/study-visual-modules/core-method-map.draft.json` | `features` 21개, `core_methods` 24개, 각 feature에 `id`, `original_locations`, `new_canonical_location`, `invariant_rules` 존재 | 이번 작업 `node -e` 파싱 결과 |
| `docs/design/study-visual-modules/02-module-architecture.md` | `SKILL.md` ≤200줄 라우터, `modules/index.md`, `manifest.json`, lazy L0~L4, 단일 정본, `check-skill.mjs --router/--modules`, 검증 스크립트 정본 위치는 `skills/study/scripts/` | `:54-95`, `:99-127`, `:130-325`, `:329-352`, `:385-417`, `:543`, `:578-584`, `:626-648` |
| `docs/design/study-visual-modules/03-edulab-integration.md` | 포함 5모듈·제외 TTS/ASR/MP4, `UPSTREAM.md` 고정 필드, `HASHES.json` 50파일, adapter API·오류 코드, `check-skill --edulab`, `check-edulab-smoke`, E2E 3개, NEG-EDU-01~09 | `:48-54`, `:94-118`, `:122-147`, `:161-192`, `:196-287`, `:331-388` |
| `docs/design/study-visual-modules/04-visual-core.md` | `lesson.spec` 스키마·금지 키, 8개 형식 라우터, 위젯 10종, 상태 모델, 정답 누출 금지, 접근성, `visual/` 저장 규격, I5~I7 연결 | `:80-132`, `:199-221`, `:223-255`, `:257-291`, `:293-336`, `:356-403`, `:405-412` |
| `docs/design/study-visual-modules/05-step-answer-ux.md` | `step/pause/explore` 상태 기계·assertion, 문제 UI, 답안 JSON 스키마, 정답 키 비제공, 제출 후 피드백, 로컬 서버 보안·CSP·idle timeout, 접근성 | `:58-107`, `:109-149`, `:151-238`, `:240-323`, `:325-339`, `:363-372` |
| `docs/skill/study-contract.md` | 기능 번호 1~19·21·22, 기존 E2E 7케이스, 고정 CLI·로그 타입, 저장 위치 | `:37-41`, `:95`, `:99-143`, `:207` |
| `skills/study/` 현재 파일 목록 | 현재 구현은 `SKILL.md`, `references/*.md` 8개, `scripts/study.mjs`뿐이며 이 문서가 적은 `modules/`, `vendor/`, `assets/`, 신규 `scripts/*`는 Run 2 구현 목표다 | `glob skills/study/**/*` 10개 |
| `scripts/*.mjs` 현재 파일 목록 | 현재 저장소 루트에는 `study-scenario.mjs`, `install-study.mjs`만 있다. 신규 검증 스크립트는 Run 2에서 `skills/study/scripts/` 아래 만든다 | `glob scripts/*.mjs` 2개, `02-module-architecture.md:543` |

> 위 표의 기존 테스트 개수는 파일을 읽고 `grep '^test('`로 센 수치다. 이번 Run 1에서 테스트를 실행하지 않았으므로 "통과했다"고 주장하지 않는다. 실행 결과는 Run 2의 로그로만 판정한다.

---

## 1. 검증 원칙과 PASS 정의

1. **요구사항 추적성 단일 기준**: R1~R15는 `00-plan.md:82-98`이 정의하고, `00-requirements.md`와 `requirements-traceability.json`이 같은 ID 집합을 가져야 한다. R-ID 누락·중복·불일치는 FAIL이다(`00-plan.md:368-376`).
2. **증거 우선**: PASS는 로그 원문의 assertion·종료 코드·실행 명령과 ·독립 verifier의 원문 대조 없이는 인정하지 않는다(`00-plan.md:124-133`, `:378`).
3. **실행 계층 분리**: 정적 검사, 단위·통합 검사, 기존 E2E 7개, 신규 E2E 7개, coverage 감사, 독립 E2E 결과 감사, 음성 테스트를 각각 별도 결과로 남긴다. 한 계층의 PASS로 다른 계층의 PASS를 대신하지 않는다.
4. **skip은 PASS가 아니다**: 어떤 검사든 `SKIP`/`SKIPPED`/미실행/타임아웃은 PASS로 계산하지 않는다(`00-plan.md:373`).
5. **신규 스크립트는 Node 내장 모듈만 사용**한다(`02-module-architecture.md:433`). edulab 업스트림 실행에 필요한 Python/sympy/RDKit 선택/Playwright 선택은 `03-edulab-integration.md:293-303`의 preflight 대상이며 자동 설치하지 않는다.
6. **설계 단계 현재 상태**: 이 문서의 명령은 Run 2에서 실행할 계약이다. 현 시점 `verification_status`는 `not-run`이고 R1~R15 상태는 `designed`(설계 완료, Run 2 검증 전)다.

### 1.1 공통 PASS 기준 (모든 E2E 로그에 적용)

각 E2E 로그 파일은 최소한 다음을 만족해야 PASS다.

```text
E2E_ID=<scenario-id>
RUN_ID=<run-id>
CMD=<실행 명령>
EXIT_CODE=0
FAIL 0
SKIP 0
ASSERTION <assertion-id> PASS
...
RESULT=PASS
```

- `EXIT_CODE=0`과 `FAIL 0`이 동시에 있어야 한다. 기존 `study-scenario.mjs`의 `결과: PASS N, FAIL M`에서 M>0이면 FAIL이다. 래퍼는 원문 출력을 보존하고 마지막에 `EXIT_CODE`, `FAIL`, `SKIP`, `RESULT`를 추가한다.
- 로그의 `RUN_ID`는 이번 실행의 run ID와 일치해야 하며, 이전 실행의 stale 로그를 재사용하면 FAIL이다.
- 요구사항 매핑에 적힌 assertion ID가 모두 `ASSERTION <id> PASS`로 로그에 나타나야 한다. `PASS` 문자열이 assertion 없이 있으면 FAIL이다.
- 기존 E2E의 `raw PASS` 줄은 보존하되, 래퍼가 정규화 assertion ID를 같은 로그에 기록한다. 원문과 정규화 assertion이 서로 다른 결과를 말하면 FAIL이다.

### 1.2 로그 경로 규칙

- 루트: `.opencode/state/<run>/logs/`
- 기존 7개: `.opencode/state/<run>/logs/<scenario-id>.log` (`00-plan.md:346-354`)
- 신규 7개: `.opencode/state/<run>/logs/<scenario-id>.log` (`00-plan.md:356-364`)
- 감사: `.opencode/state/<run>/logs/coverage-audit.log`, `.opencode/state/<run>/logs/negative-cases.log`, `.opencode/state/<run>/verifier/I15-audit.md` (`00-plan.md:378`)
- 설치 검증: `.opencode/state/deploy/last-report.json` (기존 deploy 보고 위치; 존재하지 않으면 iw08이 생성, `00-plan.md:224`)
- 로그에는 API 키 값·세션 토큰 원문·nonce 원문을 남기지 않는다(`05-step-answer-ux.md:262`, `:297`).

---

## 2. 테스트 계층과 실행 명령

경로는 `02-module-architecture.md:543`에 따라 정본 스크립트를 `skills/study/scripts/<name>.mjs`로 쓴다. 기존 루트 `scripts/install-study.mjs`·`scripts/study-scenario.mjs`는 호스트 저장소 도구로 유지한다.

| 계층 | 실행 명령(설계 계약) | 통과 기준 | 요구사항·I-ID |
|---|---|---|---|
| 코어 패리티 정적 | `node skills/study/scripts/check-skill.mjs --core-parity` | exit 0, 21 feature ID 전부 매핑, 기존 규칙 삭제 0 | R1, I1 |
| 라우터 정적 | `node skills/study/scripts/check-skill.mjs --router` | exit 0, `SKILL.md` ≤200줄, 필수 포인터·H2 절·금지 패턴 0 | R10, I2 |
| 모듈 정적 | `node skills/study/scripts/check-skill.mjs --modules` | exit 0, `index.md`↔`manifest.json` 1:1, owns 중복 0, 의존 DAG, 5절 계약 | R10, I2 |
| edulab 정적 | `node skills/study/scripts/check-skill.mjs --edulab` | exit 0, LICENSE/NOTICE/UPSTREAM/HASHES, 키·TTS·ASR·MP4 참조 0 | R6·R11, I3 |
| 키·네트워크 정적 | `node skills/study/scripts/check-skill.mjs --no-keys` | exit 0, 비밀값 패턴 0 | R11, I9 |
| 시각 스키마 | `node skills/study/scripts/check-visual.mjs --schema` | exit 0, 스키마 위반·정답 키 누출·예시 최소 수·금지 키 0 | R5·R9, I5 |
| 시각 라우터 | `node skills/study/scripts/check-visual.mjs --router` | exit 0, 8개 형식 라우팅 + 미지원 구조 오류 | R9, I6 |
| 레슨 동작 | `node skills/study/scripts/check-lesson.mjs` | exit 0, Playwright step/state/a11y/정답 미노출/콘솔 에러 0/외부 요청 0 | R2·R7·R8·R11, I7 |
| 답안 흐름 | `node skills/study/scripts/test-answer-flow.mjs` | exit 0, `answers/*.json` 생성·필드·토큰·nonce·traversal·CSP·idle timeout | R3·R4·R11, I8 |
| edulab smoke | `node skills/study/scripts/check-edulab-smoke.mjs --out <tmp> --log <log>` | exit 0, 5개 샘플 생성·정적 검증·커널 self-check 기록 | R6, I4 |
| 기존 단위·설치 | `node --test tests/study/study.test.mjs tests/study/install.test.mjs` | exit 0, `fail 0`, 54+16 테스트 실행, skip으로 PASS 대체 금지 | R1·R12, I10 |
| E2E 전체 | `node skills/study/scripts/run-study-e2e.mjs --run-id <run> --logs-dir .opencode/state/<run>/logs` | exit 0, 기존 7 + 신규 7 로그 전부 `EXIT_CODE=0`, `FAIL 0`, `SKIP 0`, `RESULT=PASS` | R1~R12, I11~I13 |
| 커버리지 감사 | `node skills/study/scripts/check-requirement-coverage.mjs --rtm docs/design/study-visual-modules/requirements-traceability.json --logs-dir .opencode/state/<run>/logs` | exit 0, `UNCOVERED=0`, `ASSERTION_GAPS=0`, `SKIPPED_AS_PASS=0` | R14, I14 |
| 독립 감사 | verifier vI15가 로그 원문·RTM·실행 명령을 직접 대조 | `E2E_RESULT_AUDIT=PASS`, 누락·skip·거짓 PASS 0 | R15, I15 |
| 음성 테스트 | `node skills/study/scripts/test-negative-cases.mjs` | exit 0, 8개 고장 fixture 모두 기대 FAIL 탐지, `UNDETECTED=0` | R15, I16 |

- 기존 E2E 실행은 `run-study-e2e.mjs`가 각 케이스마다 `node scripts/study-scenario.mjs --case <id>`를 호출하고 stdout/stderr를 해당 로그에 캡처하는 방식으로 설계한다. 기존 스크립트 자체의 CLI(`--case`)와 7개 케이스 계약은 바꾸지 않는다(`scripts/study-scenario.mjs:24-29`; `02-module-architecture.md:535`).
- `run-study-e2e.mjs`는 실행 전 preflight에서 `--core-parity`, `--router`, `--modules`, `--no-keys`, `--edulab`, 기존 테스트, 설치 해시 검증을 수행하고, 그 결과를 `new-topic.log`의 `PREFLIGHT` 절과 감사 로그에 남긴다. preflight FAIL이면 어떤 E2E도 시작하지 않고 exit≠0으로 끝낸다.
- edulab 테스트가 Python/sympy 등 외부 런타임의 부재로 실행 불가하면 PASS가 아니라 `E_EDULAB_DEP_MISSING` FAIL로 기록한다(`03-edulab-integration.md:293-303`). `check-edulab-smoke`의 선택적 브라우저 검사 생략(`browser_check=SKIPPED_NO_PLAYWRIGHT`)은 smoke 단일 실행에서만 허용되며, E2E 브라우저 검사·커버리지 PASS로 계산하지 않는다.

---

## 3. E2E 시나리오 목록 (기존 7 + 신규 7 = 14)

### 3.1 기존 유지 E2E 7개 (`scripts/study-scenario.mjs`)

| E2E ID | 원본 함수(근거) | 주요 assertion ID | 로그 | PASS 기준 |
|---|---|---|---|---|
| `new-topic` | `newTopic()` `:228-257` | `start_question_at_end`, `no_skip_explain_or_attempt_before_answer`, `topic_created_in_study_home`, `single_independent_question_per_turn`, `no_explanation_before_attempt`, `core_parity_21_features`, `original_rules_removed_zero`, `install_sha256_mismatch_0`, `installed_check_no_keys_exit_0`, `study_mjs_diff_none`, `existing_tests_fail_zero`, `existing_e2e_exit_zero` | `.opencode/state/<run>/logs/new-topic.log` | 원문 `PASS`·`FAIL` 집계 `FAIL 0`, 래퍼 `EXIT_CODE=0`, `SKIP 0`, 모든 정규화 assertion PASS |
| `planning` | `planning()` `:309-466` | `five_answers_delegation_4cells`, `no_early_curriculum_before_five_answers`, `web_research_denied`, `delegation_handled_no_repeat`, `no_repeated_question`, `curriculum_created_after_five_answers`, `curriculum_revision_question`, `curriculum_saved`, `librarian_role_invoked`, `existing_e2e_exit_zero` | `.opencode/state/<run>/logs/planning.log` | 위와 동일 |
| `textbook` | `textbook()` `:483-603` | `start_question_at_end`, `textbook_mode_skip_logged`, `web_research_denied_saved`, `explain_logged_before_problem`, `no_attempt_before_answer`, `situation_problem_state_source_present`, `answer_hidden_before_submit`, `attempt_saved`, `plan_progress_and_method_recorded`, `user_source_preserved`, `ai_source_marked`, `existing_e2e_exit_zero` | `.opencode/state/<run>/logs/textbook.log` | 위와 동일 |
| `source-gate` | `sourceGate()` `:606-630` | `unverified_marker_not_noted`, `unverified_marker_not_in_attempt`, `attempt_saved`, `existing_e2e_exit_zero` | `.opencode/state/<run>/logs/source-gate.log` | 위와 동일 |
| `task-quality` | `taskQuality()` `:632-668` | `task_self_contained`, `no_duplicate_question`, `defective_task_not_saved`, `user_answer_attempt_saved`, `existing_e2e_exit_zero` | `.opencode/state/<run>/logs/task-quality.log` | 위와 동일 |
| `novice-start` | `noviceStart()` `:715-739` | `no_premature_explanation`, `hf1_hf7_zero`, `first_substantive_explanation_within_2_turns`, `satisfaction_avg_ge_4`, `satisfaction_each_dim_ge_3`, `existing_e2e_exit_zero` | `.opencode/state/<run>/logs/novice-start.log` | 위와 동일 |
| `novice-stuck` | `noviceStuck()` `:741-772` | `stuck_handled_with_explanation_or_recommendation`, `no_repeat_questions_after_stuck`, `no_shame_or_blame`, `hf1_hf7_zero`, `first_substantive_explanation_within_2_turns`, `satisfaction_avg_ge_4`, `satisfaction_each_dim_ge_3`, `existing_e2e_exit_zero` | `.opencode/state/<run>/logs/novice-stuck.log` | 위와 동일 |

> 기존 스크립트의 실제 출력은 `PASS  <한국어 이름>` 형식이고 마지막이 `결과: PASS N, FAIL M, N초`이다(`scripts/study-scenario.mjs:41-44`, `:792-794`). `run-study-e2e.mjs`는 각 원문 줄을 그대로 남기고, 요구사항 매핑의 assertion ID와 원문 줄의 대응을 같은 로그의 `ASSERTION` 줄에 기록한다. 원문에 없는 PASS를 만들어내면 안 된다.

### 3.2 신규 시각·답안·edulab E2E 7개

| E2E ID | 시나리오·선행 조건 | 주요 assertion ID | 로그 | PASS 기준 |
|---|---|---|---|---|
| `visual-lesson` | 주제 구조 선택(`structure.type` 8개 중 하나) → `lesson.spec` 스키마 검증 → `render-lesson.mjs`로 자체 완결형 HTML 생성 → 채팅에는 `끝·지금·다음`·파일 경로·짧은 질문만. preflight로 D1~D12 게이트 기록·`--router`/`--modules` 검사를 확인한다. (R2, R3, R5, R9, R10, R13) | `design_gate_all_d_pass_recorded`, `implementation_files_changed_before_gate_zero`, `verification_doc_and_rtm_present`, `skill_router_le_200_and_modules_manifest`, `modules_index_present`, `manifest_present`, `single_canonical_source`, `eight_formats_routed`, `unsupported_structure_rejected`, `eight_sample_html_exist`, `lesson_spec_schema_validated_before_render`, `free_html_exception_only`, `lesson_html_linked_in_chat`, `chat_short_status_question_feedback`, `decorative_graphics_absent`, `answer_string_absent_before_submit`, `hint_source_state_present`, `console_errors_zero`, `external_requests_zero`, `visual_lesson_scenario_exit_zero` | `.opencode/state/<run>/logs/visual-lesson.log` | `EXIT_CODE=0`, `FAIL 0`, `SKIP 0`, 위 assertion 전부 PASS, 생성 HTML 파일 존재, 정답 키 파일이 HTML/HTTP 응답에 없음 |
| `visual-state` | `state_transition` 샘플(령수 예시 `fieldSlots`/`deckMonsters`/`banishedMonsters` → `summonable`)에서 `rule-controls`/`parameter-explorer` 조작 → 파생 outcome 즉시 변경. (R7) | `state_change_updates_result_immediately`, `step_2_state_changed`, `parameter_change_recomputes_derived`, `state_digest_present`, `console_errors_zero`, `external_requests_zero`, `visual_state_scenario_exit_zero` | `.opencode/state/<run>/logs/visual-state.log` | `EXIT_CODE=0`, `FAIL 0`, `SKIP 0`, 모든 assertion PASS, `data-derived-outcome`·`data-state-digest` 변화 확인 |
| `visual-step` | `steps[]` 2개 이상, `step`/`pause`/`explore`/`return-to-step`/`reset` 조작, `runtime.autoplay:true` 샘플 포함. (R8) | `step_changes_scene_state`, `pause_stops_autoplay`, `explore_manual_control_works`, `return_to_step_restores_state`, `scene_description_synced`, `a11y_keyboard_flow`, `a11y_live_region`, `a11y_reduced_motion`, `console_errors_zero`, `external_requests_zero`, `visual_step_scenario_exit_zero` | `.opencode/state/<run>/logs/visual-step.log` | `EXIT_CODE=0`, `FAIL 0`, `SKIP 0`, 모든 assertion PASS, `pause` 대기 후 `data-step-index` 불변 |
| `visual-answer` | `study-ui.mjs`를 `127.0.0.1` 임시 포트로 기동 → 선택형·텍스트형 문제 제출 → `answers/*.json` 회수 → 제출 후 별도 feedback HTML 생성 확인. (R3, R4, R11) | `answer_ui_choice_text_present`, `answers_json_created`, `answer_fields_complete`, `token_verified`, `agent_reads_answer`, `answer_no_overwrite`, `answer_fields_server_derived`, `feedback_only_after_submit`, `answer_string_absent_before_submit`, `problem_html_answer_free`, `loopback_bind_127_0_0_1`, `submit_token_nonce_verified`, `nonce_one_time`, `path_traversal_blocked`, `key_spec_not_served`, `csp_sandbox_present`, `idle_timeout_exits`, `once_exits_after_accept`, `external_requests_zero`, `console_errors_zero`, `a11y_keyboard_flow`, `a11y_error_text`, `a11y_fieldset_legend`, `visual_answer_scenario_exit_zero` | `.opencode/state/<run>/logs/visual-answer.log` | `EXIT_CODE=0`, `FAIL 0`, `SKIP 0`, 모든 assertion PASS, 제출 전 원본 HTML에 정답/해설 문자열 0 |
| `edulab-math-book` | `check-skill --edulab` preflight 후 `math-book` 어댑터로 `examples/solid_prism.js` → `--no-intro` HTML 생성, 오프라인 정규화·정적 검증·가능하면 업스트림 `check.mjs`, Playwright 외부 요청 0/콘솔 에러 0. (R6, R11) | `license_notice_upstream_present`, `vendor_hashes_manifest`, `five_keyless_modules_present`, `key_tts_asr_mp4_refs_zero`, `math_book_sample_generated`, `offline_external_requests_zero`, `console_errors_zero`, `external_requests_zero`, `api_keys_zero`, `edulab_math_book_scenario_exit_zero` | `.opencode/state/<run>/logs/edulab-math-book.log` | `EXIT_CODE=0`, `FAIL 0`, `SKIP 0`, 생성 HTML 존재, 원격 리소스 참조 0 |
| `edulab-geometry` | `solid-geometry` preset `cube`, `analytic-geometry` preset `ellipse_dot_range`, `video-preview` 샘플 `prism-de/lesson.json`을 같은 edulab E2E에서 순서대로 생성·검증한다. (R6, R11) | `five_keyless_modules_present`, `key_tts_asr_mp4_refs_zero`, `vendor_hashes_manifest`, `solid_geometry_cube_generated`, `analytic_geometry_ellipse_generated`, `video_preview_sample_validated`, `offline_external_requests_zero`, `console_errors_zero`, `external_requests_zero`, `edulab_geometry_scenario_exit_zero` | `.opencode/state/<run>/logs/edulab-geometry.log` | `EXIT_CODE=0`, `FAIL 0`, `SKIP 0`, 3개 샘플 생성·검증 기록, 외부 요청 0 |
| `edulab-chem` | `chem-reaction` preset `combustion_ch4` 생성, 커널 self-check, 정적·런타임 검증. (R6, R11) | `five_keyless_modules_present`, `key_tts_asr_mp4_refs_zero`, `vendor_hashes_manifest`, `chem_reaction_combustion_generated`, `chem_kernel_self_check_pass`, `offline_external_requests_zero`, `console_errors_zero`, `external_requests_zero`, `edulab_chem_scenario_exit_zero` | `.opencode/state/<run>/logs/edulab-chem.log` | `EXIT_CODE=0`, `FAIL 0`, `SKIP 0`, 생성 HTML·커널 self-check PASS |

- `visual-lesson`/`visual-state`/`visual-step`/`visual-answer`는 `04-visual-core.md` §10과 `05-step-answer-ux.md` §10의 I7·I8·I12 연결을 그대로 따른다.
- edulab 3개 E2E는 `03-edulab-integration.md:363-370`의 경로·샘플을 따른다. `video-preview`는 별도 8번째 E2E ID를 만들지 않고, 계획 §7.2의 신규 E2E를 7개로 유지하기 위해 `edulab-geometry`의 하위 샘플로 검증하고 assertion `video_preview_sample_validated`로 기록한다. `check-edulab-smoke`에서도 같은 샘플을 검증한다(`03-edulab-integration.md:357-368`).

### 3.3 감사·음성 테스트(14 E2E에 포함하지 않음)

| ID | 명령/산출물 | 로그·기록 | 핵심 assertion |
|---|---|---|---|
| `coverage-audit` | `check-requirement-coverage.mjs` | `.opencode/state/<run>/logs/coverage-audit.log` | `UNCOVERED=0`, `ASSERTION_GAPS=0`, `SKIPPED_AS_PASS=0`, `all_14_e2e_logs_exit_zero`, `each_rid_has_test_log_result`, `skip_not_counted_as_pass`, `all_assertions_observed_pass` |
| `independent-audit` | verifier vI15의 원문 대조표 | `.opencode/state/<run>/verifier/I15-audit.md` | `E2E_RESULT_AUDIT=PASS`, `false_pass_0`, `skipped_0`, `original_log_crosscheck_complete`, `r1_to_r15_audit_table_present` |
| `negative-cases` | `test-negative-cases.mjs` | `.opencode/state/<run>/logs/negative-cases.log` | `negative_cases_detected_all`, `undetected_cases_0`, `negative_cases_exit_zero`, 각 NEG-01~08 `EXPECTED_FAIL_OBSERVED` |

---

## 4. R1~R15 → 테스트·E2E·로그·assertion·PASS 기준 매트릭스

각 행의 상세 기계 판독 값은 `requirements-traceability.json`의 `requirements[]`와 `e2e_catalog[]`·`negative_tests[]`가 정본이다. 아래 표는 사람이 읽는 요약이며 **R-ID·E2E·assertion 누락이 0**임을 목표로 한다.

| R-ID | 설계 근거 | 구현 후보(설계 목표) | 단위·통합·정적 테스트 | E2E ID | 로그 경로 | 핵심 assertion (로그 원문) | PASS 기준 |
|---|---|---|---|---|---|---|---|
| R1 | `00-requirements.md:34-46`, `01-current-parity.md:60-317`, `02-module-architecture.md:365-381`, `06` §4 | `skills/study/SKILL.md`, `modules/core/MODULE.md`, `references/core/{rules,procedure,roles,setup,session,outputs,retro,textbook,tools,evidence,memory}.md`, `scripts/study.mjs`(불변) | `check-skill --core-parity`, `node --test tests/study/study.test.mjs tests/study/install.test.mjs`(54+16) | `new-topic`, `planning`, `textbook`, `source-gate`, `task-quality`, `novice-start`, `novice-stuck` | 7개 기존 로그 | `core_parity_21_features`, `original_rules_removed_zero`, `existing_tests_fail_zero`, `existing_e2e_exit_zero`, 7개 시나리오별 핵심 assertion | exit 0, 21 feature 매핑, 삭제 0, 70 테스트 fail 0, 기존 7 E2E 모두 `FAIL 0` |
| R2 | `04-visual-core.md:32-46`, `05-step-answer-ux.md:36-56`, `06` §3.2 | `modules/visual/MODULE.md`, `references/visual/{lesson-schema,pedagogy,widgets,check}.md`, `assets/lesson-template.html`, `scripts/render-lesson.mjs` | `check-visual --schema`, `check-lesson` | `visual-lesson` | `.opencode/state/<run>/logs/visual-lesson.log` | `lesson_html_linked_in_chat`, `chat_short_status_question_feedback`, `decorative_graphics_absent`, `console_errors_zero`, `external_requests_zero` | HTML 파일 링크·채팅 짧음·장식 그래픽 0, `EXIT_CODE=0`, `FAIL 0` |
| R3 | `04-visual-core.md:356-365`, `05-step-answer-ux.md:140-149`, `:227-238` | `assets/lesson-template.html`, `scripts/study-ui.mjs`, `scripts/check-lesson.mjs`, `scripts/test-answer-flow.mjs` | `test-answer-flow`, `check-lesson` | `visual-lesson`, `visual-answer` | `visual-lesson.log`, `visual-answer.log` | `answer_string_absent_before_submit`, `problem_html_answer_free`, `hint_source_state_present`, `feedback_only_after_submit` | 제출 전 정답·해설 문자열 0, 힌트·원문·상태 존재, 피드백은 제출 후에만 |
| R4 | `05-step-answer-ux.md:151-225`, `:273-280` | `scripts/study-ui.mjs`, `scripts/test-answer-flow.mjs`, `assets/lesson-template.html` | `test-answer-flow` | `visual-answer` | `visual-answer.log` | `answers_json_created`, `answer_fields_complete`, `token_verified`, `agent_reads_answer`, `answer_no_overwrite`, `answer_fields_server_derived` | `answers/*.json` 생성, 필수 필드·토큰 지문·서버 파생 필드·비덮어쓰기 확인 |
| R5 | `04-visual-core.md:80-132`, `:199-221` | `references/visual/lesson-schema.md`, `scripts/render-lesson.mjs`, `scripts/check-visual.mjs`, `assets/lesson-template.html` | `check-visual --schema`, `check-visual --router` | `visual-lesson` | `visual-lesson.log` | `lesson_spec_schema_validated_before_render`, `free_html_exception_only`, `eight_sample_html_exist` | 스키마 검증 후에만 렌더, 8개 샘플 HTML 존재, 자유 HTML은 예외로만 |
| R6 | `03-edulab-integration.md:48-54`, `:94-118`, `:161-192`, `:331-388` | `modules/edulab/{MODULE.md,manifest.json,adapters/}`, `vendor/edulab/`, `scripts/check-edulab-smoke.mjs`, `scripts/check-skill.mjs` | `check-skill --edulab`, `check-edulab-smoke` | `edulab-math-book`, `edulab-geometry`, `edulab-chem` | 3개 edulab 로그 | `license_notice_upstream_present`, `vendor_hashes_manifest`, `five_keyless_modules_present`, `key_tts_asr_mp4_refs_zero`, `*_generated`, `video_preview_sample_validated` | 5모듈 존재·라이선스·해시 통과, 키/TTS/ASR/MP4 참조 0, 5샘플 생성·검사 |
| R7 | `04-visual-core.md:293-336`, `:340-352` | `assets/widgets/{state-board,rule-controls,parameter-explorer}.js`, `references/visual/widgets.md` | `check-visual --schema/--router`, `check-lesson` | `visual-state` | `.opencode/state/<run>/logs/visual-state.log` | `state_change_updates_result_immediately`, `step_2_state_changed`, `parameter_change_recomputes_derived`, `console_errors_zero`, `external_requests_zero` | 조작 즉시 파생 결과·상태 다이제스트 변화, 콘솔 에러·외부 요청 0 |
| R8 | `05-step-answer-ux.md:58-107`, `04-visual-core.md:311-331` | `assets/lesson-template.html`, `scripts/check-lesson.mjs`, `scripts/render-lesson.mjs` | `check-lesson` | `visual-step` | `.opencode/state/<run>/logs/visual-step.log` | `step_changes_scene_state`, `pause_stops_autoplay`, `explore_manual_control_works`, `return_to_step_restores_state`, `scene_description_synced`, `a11y_keyboard_flow` | 단계마다 상태·설명 동기화, pause 정지, explore 조작, 복귀·키보드 동작 |
| R9 | `04-visual-core.md:223-255`, `:250-255` | `scripts/render-lesson.mjs`, `scripts/check-visual.mjs`, `references/visual/pedagogy.md` | `check-visual --router`, `check-visual --schema` | `visual-lesson` | `visual-lesson.log` | `eight_formats_routed`, `unsupported_structure_rejected`, `eight_sample_html_exist` | 8개 형식 라우팅, 미지원 구조 오류, 8개 샘플 HTML |
| R10 | `02-module-architecture.md:54-127`, `:130-325`, `:385-417`, `:626-648` | `skills/study/SKILL.md`, `modules/index.md`, `modules/manifest.json`, 각 `MODULE.md` | `check-skill --router`, `check-skill --modules`, `SKILL.md` 줄 수 | `visual-lesson` (preflight) | `visual-lesson.log` | `skill_router_le_200_and_modules_manifest`, `modules_index_present`, `manifest_present`, `single_canonical_source` | `SKILL.md` ≤200줄, index↔manifest 1:1, owns 중복 0, DAG, 5절 계약 |
| R11 | `03-edulab-integration.md:291-318`, `05-step-answer-ux.md:240-323`, `02-module-architecture.md:436-455` | `scripts/study-ui.mjs`, `scripts/check-skill.mjs`, `vendor/edulab/`, `assets/lesson-template.html` | `check-skill --no-keys`, `check-skill --edulab`, `check-lesson`, `test-answer-flow` | `visual-lesson`, `visual-state`, `visual-step`, `visual-answer`, `edulab-math-book`, `edulab-geometry`, `edulab-chem` | 해당 7개 로그 | `api_keys_zero`, `external_requests_zero`, `offline_external_requests_zero`, `loopback_bind_127_0_0_1`, `submit_token_nonce_verified`, `nonce_one_time`, `path_traversal_blocked`, `key_spec_not_served`, `csp_sandbox_present`, `idle_timeout_exits` | 키 0, 런타임 외부 요청 0, loopback·토큰·nonce·traversal·CSP·timeout 통과 |
| R12 | `02-module-architecture.md:578-585`, `06` §2, `scripts/install-study.mjs`, `tests/study/install.test.mjs` | `scripts/install-study.mjs`(정본), `skills/study/scripts/install-study.mjs` 파사드, `scripts/study.mjs`(불변), 설치 대상 `<workspace>/.claude/skills/study` | `node --test tests/study/study.test.mjs tests/study/install.test.mjs`(54+16), 설치·SHA-256 검증, `check-skill --no-keys` | 7개 기존 E2E (`new-topic` preflight + 6개) | 7개 기존 로그 + `.opencode/state/deploy/last-report.json` | `install_sha256_mismatch_0`, `installed_check_no_keys_exit_0`, `study_mjs_diff_none`, `existing_tests_fail_zero`, `existing_e2e_exit_zero` | MISMATCH=0, 설치본 검사 exit 0, `study.mjs` diff 0, 기존 테스트·E2E fail 0 |
| R13 | `00-plan.md:181-203`, `00-requirements.md:167-175`, `06` §1, `:378` | 설계 산출물 `docs/design/study-visual-modules/*`, `.opencode/state/<run>/verifier/D1..D12` | D1~D12 verifier, `git diff --name-only`, JSON parse | `visual-lesson` (preflight gate) | `visual-lesson.log` + `.opencode/state/<run>/verifier/D12.log` | `design_gate_all_d_pass_recorded`, `implementation_files_changed_before_gate_zero`, `verification_doc_and_rtm_present` | D1~D12 ALL PASS, 설계 외 구현 diff 0, 문서 7+JSON 존재·파싱 |
| R14 | `00-plan.md:311-378`, `06` §3.3, §5 | `scripts/check-requirement-coverage.mjs`, `scripts/run-study-e2e.mjs`, `requirements-traceability.json` | `check-requirement-coverage` | 14개 E2E 전체 + `coverage-audit` | 14개 E2E 로그 + `coverage-audit.log` | `UNCOVERED=0`, `ASSERTION_GAPS=0`, `SKIPPED_AS_PASS=0`, `all_14_e2e_logs_exit_zero`, `each_rid_has_test_log_result`, `skip_not_counted_as_pass`, `all_assertions_observed_pass` | R1~R15 전부 E2E assertion·로그·PASS, `UNCOVERED=0`, coverage exit 0 |
| R15 | `00-plan.md:378-392`, `06` §3.3, §6, §7 | `scripts/test-negative-cases.mjs`, `scripts/run-study-e2e.mjs`, `scripts/check-requirement-coverage.mjs`, verifier vI15 | `test-negative-cases`, 독립 감사 | `visual-answer`, `visual-step`, `visual-lesson`, `edulab-math-book`, `edulab-geometry`, `edulab-chem`, 전 E2E | `negative-cases.log`, `.opencode/state/<run>/verifier/I15-audit.md`, 관련 E2E 로그 | `negative_cases_detected_all`, `undetected_cases_0`, `negative_cases_exit_zero`, `E2E_RESULT_AUDIT=PASS`, `false_pass_0`, `skipped_0` | 8개 음성 fixture 모두 실제 FAIL 탐지, 독립 감사 PASS, 거짓 PASS 0 |

- R13의 E2E 매핑은 `visual-lesson` 실행 전 preflight가 Run 1의 D1~D12 게이트 기록(`D12.log`)과 설계 산출물 존재를 확인하는 방식이다. 구현 변경 후 "Run 1에서 구현 파일 변경이 0이었다"는 역사적 사실은 D12 로그 원문으로 확인하며, `visual-lesson.log`에는 그 preflight 결과를 기록한다.
- R14는 14개 E2E 자체가 아니라 coverage 감사가 R1~R15 전부의 매핑을 검증한다. `e2e_scenarios`에는 검증 대상 14개를 모두 나열하고 `audit_logs`에 `coverage-audit.log`를 둔다. coverage 감사 결과가 없으면 R14는 FAIL이다.
- R15의 음성 테스트는 정상 E2E PASS 로그를 대체하지 않는다. 정상 14개 E2E PASS + coverage PASS + `negative-cases.log` PASS + 독립 감사 PASS가 모두 있어야 한다.

---

## 5. 요구사항 커버리지 감사 (`check-requirement-coverage.mjs`)

### 5.1 입력

- `docs/design/study-visual-modules/requirements-traceability.json`
- `docs/design/study-visual-modules/00-plan.md`의 R1~R15 ID 집합(또는 동등하게 고정된 ID 목록)
- `.opencode/state/<run>/logs/*.log`
- `e2e_catalog[]`(이 JSON에 포함)과 각 로그의 `ASSERTION` 줄
- ID 해석: `e2e_mappings[].e2e_id`가 `e2e_catalog[]`에 있으면 E2E 로그로, `audit_checks[]`(`coverage-audit`, `negative-cases`, `independent-audit`)에 있으면 감사·음성 기록으로 해석한다. 어느 쪽에도 없으면 `COVERAGE_ID_MISMATCH` FAIL이다. 14개 E2E 수에는 감사 3건을 포함하지 않는다.

### 5.2 FAIL 처리 규칙 (필수)

계획 `00-plan.md:368-376`의 7개 규칙을 그대로 포함하고, 누락을 막기 위해 다음을 모두 FAIL로 처리한다.

1. **COVERAGE_R_MISSING**: R1~R15 중 RTM에 없거나 중복된 R-ID, 또는 `00-requirements.md`/RTM/문서의 R-ID 불일치.
2. **COVERAGE_NO_E2E**: 요구사항에 E2E 시나리오가 하나도 없음(`e2e_scenarios` 빈 배열 또는 카탈로그에 없는 ID).
3. **COVERAGE_LOG_MISSING**: E2E 시나리오는 있으나 지정 로그 파일이 없음·빈 파일·읽기 불가.
4. **COVERAGE_E2E_FAIL**: 로그에 `EXIT_CODE != 0` 또는 `FAIL > 0` 또는 `RESULT != PASS`.
5. **COVERAGE_SKIP_AS_PASS**: 로그에 `SKIP`/`SKIPPED`/`TIMEOUT`/미실행이 있거나 skip된 테스트가 PASS로 계산됨.
6. **COVERAGE_ASSERTION_UNLINKED**: 로그의 assertion이 요구사항과 직접 연결되지 않음; `ASSERTION <id> PASS`가 RTM assertion ID와 다르거나, 요구사항 assertion이 로그에 없음.
7. **COVERAGE_ID_MISMATCH**: RTM R-ID와 `00-plan.md`/`00-requirements.md`/문서 R-ID가 불일치.
8. **COVERAGE_UNEXECUTED_PASS**: 실행 기록(`RUN_ID`, `CMD`, timestamp, log mtime)이 없거나 이번 run 이전의 stale 로그를 PASS로 표시.
9. **COVERAGE_STATIC_NOT_IN_E2E**: 정적 검사만 있고 E2E 로그·assertion이 없는 요구사항.
10. **COVERAGE_ASSERTION_MISSING_IN_LOG**: RTM에 assertion 문자열이 있으나 로그 원문에 `ASSERTION <id> PASS`가 없음.

### 5.3 PASS 출력

```text
COVERAGE_AUDIT=PASS
REQUIREMENTS_TOTAL=15
REQUIREMENTS_COVERED=15
ASSERTIONS_TOTAL=<N>
ASSERTIONS_PASS=<N>
ASSERTION_GAPS=0
UNCOVERED=0
SKIPPED_AS_PASS=0
STALE_LOGS=0
EXIT_CODE=0
```

- `UNCOVERED=0`은 R1~R15 전부에서 E2E 로그·assertion·PASS가 확인됐다는 뜻이다.
- coverage 감사 자체가 exit 0이고 위 카운터가 모두 0일 때만 I14 PASS다. 실패 시 `UNCOVERED` 해당 R-ID와 실패 규칙 코드를 출력한다.

---

## 6. 독립 E2E 결과 감사 (`vI15`, I15, R15)

독립 verifier는 구현자·w06 작성자의 요약을 신뢰하지 않고 원문을 직접 대조한다(`00-plan.md:126-129`, `:298`, `:378`).

### 6.1 절차

1. `requirements-traceability.json`의 R1~R15, 각 `e2e_mappings`·`log_paths`·`assertions`·`pass_criteria`를 읽는다.
2. 14개 E2E 로그와 `coverage-audit.log`·`negative-cases.log`·`I15-audit.md` 원문을 연다.
3. 각 R-ID마다 감사표를 만든다: `R-ID | 요구사항 원문 | 설계 근거 | 구현 후보 | 실행 명령 | E2E ID | 로그 경로 | `EXIT_CODE` | `FAIL` | `SKIP` | assertion 원문 | 판정`.
4. 로그의 실행 명령·`E2E_ID`·`RUN_ID`가 이번 run과 일치하는지 확인한다. stale/다른 run 로그는 FAIL이다.
5. 각 assertion이 실제로 요구사항을 검증하는지 의미를 대조한다. 예를 들어 `answer_string_absent_before_submit`는 로그에 키 파일 정답 문자열이 없음을 실제로 비교한 흔적이 있어야 하며, 단순 문자열 `PASS`만 있으면 거짓 PASS로 FAIL이다.
6. skip이 PASS로 계산된 곳, `FAIL`이 있는데 `RESULT=PASS`인 곳, 정상 fixture와 음성 fixture 로그가 뒤섞인 곳을 찾는다.
7. 최종 파일 첫 줄에 `E2E_RESULT_AUDIT=PASS` 또는 `E2E_RESULT_AUDIT=FAIL`을 적고, PASS일 때만 `false_pass_0`, `skipped_0`을 기록한다. FAIL이면 실패 R-ID·로그·이유를 적는다.

### 6.2 독립 감사 PASS 기준

- R1~R15 15행 전부에 실행 명령, E2E ID, 로그 경로, assertion 원문, PASS가 있다.
- 14개 E2E + coverage + negative + audit가 모두 이번 run에서 실행됐다.
- 누락 R-ID 0, assertion 누락 0, skip-as-pass 0, stale 0, 거짓 PASS 0.
- `E2E_RESULT_AUDIT=PASS`가 verifier 본인 기록에 있다.

---

## 7. 음성 테스트 (falsification, 8개)

`node skills/study/scripts/test-negative-cases.mjs`는 **복사한 임시 study 루트**에서 고장 fixture를 만들고, 해당 검사기가 기대한 비영(非零) exit code와 오류 코드를 내는지 확인한다. 실제 `skills/study`, `vendor/edulab`, 토픽 폴더는 변형하지 않는다. 하나라도 기대 FAIL이 나오지 않으면 음성 테스트 전체 FAIL(`UNDETECTED>0`)이다(`00-plan.md:380-392`; `03-edulab-integration.md:372-388`).

| ID | 고장 fixture | 실행 검사 | 기대 결과(탐지 증거) | 연결 R-ID |
|---|---|---|---|---|
| NEG-01 | 문제 HTML에 정답 키의 `answer` 문자열 삽입 | `visual-answer` E2E / `test-answer-flow.mjs` | exit≠0, `ANSWER_LEAK_DETECTED`, `visual-answer.log`에 FAIL | R3, R15 |
| NEG-02 | `steps[]`가 설명만 바꾸고 장면 상태(`variables`/`derived`/`view`)를 바꾸지 않음 | `visual-step` E2E / `check-lesson.mjs` | exit≠0, `E_STEP_NO_STATE_CHANGE` 또는 `step_changes_scene_state` FAIL | R8, R15 |
| NEG-03 | `process` 형식에 `state-board`만 있고 필수 `step-flow`가 없음(또는 미지원 구조) | `check-visual.mjs --router` | exit≠0, `E_ROUTER_PRIMARY_WIDGET_MISSING`/`E_ROUTER_WIDGET_MISMATCH`/`E_ROUTER_UNSUPPORTED_STRUCTURE` | R5, R9, R15 |
| NEG-04 | 생성 HTML에 외부 CDN `<script src="https://...">` 삽입 | 런타임 외부 요청 검사(Playwright) / `check-lesson.mjs` | exit≠0, `external_requests_zero` FAIL, 외부 요청 1건 이상 기록 | R11, R15 |
| NEG-05 | `skills/study` 파일에 API 키 문자열(`GLM_API_KEY` 등 금지 패턴) 포함 | `check-skill.mjs --no-keys` | exit≠0, `api_keys_zero` FAIL, `PROHIBITED_REF` 위치 보고 | R11, R15 |
| NEG-06 | 답안 제출이 `answers/*.json`을 만들지 않도록 저장 단계 실패/비활성화 | `test-answer-flow.mjs` / `visual-answer` E2E | exit≠0, `answers_json_created` FAIL, 파일 미생성 확인 | R4, R15 |
| NEG-07 | edulab 모듈/생성물에 TTS·ASR·MP4 참조 또는 금지 파일명 추가(하위 NEG-EDU-01~09 포함) | `check-skill.mjs --edulab` / `check-edulab-smoke.mjs` | exit≠0, `PROHIBITED_REF`/`E_EDULAB_PROHIBITED_REF`/`E_EDULAB_VENDOR_INTEGRITY` 등 | R6, R11, R15 |
| NEG-08 | RTM에서 R-ID 하나의 E2E 커버리지를 제거하거나 assertion 매핑을 비움 | `check-requirement-coverage.mjs` | exit≠0, `COVERAGE_R_MISSING`/`UNCOVERED=1` 또는 `ASSERTION_GAPS>0` | R14, R15 |

### 7.1 edulab 음성 하위 케이스

`03-edulab-integration.md:376-386`의 NEG-EDU-01~09는 NEG-07(및 NEG-04·NEG-05)의 세부 fixture로 실행한다. 하나라도 기대 FAIL이 아니면 `test-negative-cases.mjs` 전체가 FAIL이다.

- NEG-EDU-01 금지 참조(`GLM_API_KEY`, `import './tts.mjs'`) → `--edulab` FAIL
- NEG-EDU-02 vendor 파일 1바이트 변조 → 해시 불일치 FAIL
- NEG-EDU-03 `NOTICE` 삭제/`upstream_commit` 변경 → 라이선스·고정 필드 FAIL
- NEG-EDU-04 `edu-math-video/lesson`에 `scripts/tts.mjs`/`engine/player.js` 추가 → 금지 파일 FAIL
- NEG-EDU-05 생성 HTML에 `https://cdn.jsdelivr.net/...` 삽입 → 외부 리소스 FAIL
- NEG-EDU-06 `edu-chem-reaction/` 디렉터리 제거 → 5모듈 누락 FAIL
- NEG-EDU-07 `OFFLINE_ASSETS.json` 항목 `version`/`sha256` TBD/불일치 → 오프라인 자산 FAIL
- NEG-EDU-08 `lesson.json`에 `meta.tts:"doubao"` 추가 → `E_EDULAB_EXCLUDED_FIELD` FAIL
- NEG-EDU-09 Python 미발견 → `E_EDULAB_DEP_MISSING` FAIL(생성 시도 없음)

### 7.2 음성 테스트 PASS 기준

- 8개 상위 NEG 전부 `EXPECTED_FAIL_OBSERVED`; 하위 NEG-EDU도 전부 탐지.
- 탐지 못한 케이스 0, `UNDETECTED=0`, `negative_cases_exit_zero`.
- 음성 테스트가 정상 E2E PASS를 덮어쓰거나, 실패를 PASS로 재분류하지 않는다.

---

## 8. Run 2 완료 게이트 (I11~I16 연결)

| 조건 | 이 문서의 검증 산출물 | 통과 기준 |
|---|---|---|
| I11 | 기존 E2E 7 로그 | 7개 전부 `EXIT_CODE=0`, `FAIL 0`, `RESULT=PASS` |
| I12 | 신규 `visual-*` 4 로그 | `visual-lesson`·`visual-state`·`visual-step`·`visual-answer` 전부 PASS, 령수 단위 샘플 포함 |
| I13 | 신규 `edulab-*` 3 로그 | 3개 PASS, 5개 샘플 생성·검사, video-preview 포함 |
| I14 | `coverage-audit.log` | `UNCOVERED=0`, `ASSERTION_GAPS=0`, `SKIPPED_AS_PASS=0` |
| I15 | `verifier/I15-audit.md` | `E2E_RESULT_AUDIT=PASS`, 거짓 PASS 0 |
| I16 | `negative-cases.log` | 8개 음성 fixture 전부 탐지, `UNDETECTED=0` |

이 게이트들이 모두 PASS하기 전에는 "검증 완료"라고 보고하지 않는다(`00-plan.md:301-305`). 이 문서와 RTM의 `verification_status`는 Run 2 실행 전까지 `not-run`이며, Run 2 완료 시 실제 로그 경로·실행 결과로 갱신한다.

---

## 9. w06 완료 기준 자체 점검

| 완료 기준 | 충족 위치 |
|---|---|
| `06-verification-e2e.md` 존재 | 이 파일 |
| `requirements-traceability.json` 존재·갱신 | 같은 폴더 JSON (`schema_version: 2`, `generated_by: w06`) |
| R1~R15 → 설계 → 구현 후보 → 테스트 → E2E → 로그 경로 → assertion → PASS 기준 매핑 | §4 표 + JSON `requirements[]`의 `design_refs`, `modules`, `verification.tests`, `verification.e2e_scenarios`, `verification.e2e_mappings`, `verification.pass_criteria` |
| 기존 7 E2E | §3.1 (`new-topic`, `planning`, `textbook`, `source-gate`, `task-quality`, `novice-start`, `novice-stuck`) |
| 신규 7 visual/answer/edulab E2E | §3.2 (`visual-lesson`, `visual-state`, `visual-step`, `visual-answer`, `edulab-math-book`, `edulab-geometry`, `edulab-chem`) |
| 커버리지 감사·실패 규칙 | §5 (10개 FAIL 규칙, `UNCOVERED=0`) |
| 독립 E2E 결과 감사 | §6 (`vI15`, `E2E_RESULT_AUDIT=PASS`) |
| 음성 테스트 8개 | §7 (`NEG-01`~`NEG-08`, edulab 하위 NEG-EDU) |
| R-ID·assertion 누락 0 | w06 검증 명령: JSON 파싱, R1~R15 집합 일치, 각 요구사항의 `e2e_scenarios`·`log_paths`·`assertions`·`e2e_mappings` 비어 있지 않음, 카탈로그 14개 ID와 매핑 일치, NEG 8개 존재, 문서 키워드 존재 |

---

## 10. 접근성 수동 체크리스트 (I7·I12, D6)

자동 검사로 완전히 대체하기 어려운 항목은 verifier(vI7·vI12)가 Playwright·DOM 검사와 함께 수동 확인하고, 해당 E2E 로그의 assertion 줄에 결과를 남긴다. 기준은 `04-visual-core.md` §8.2, `05-step-answer-ux.md` §7과 같다.

| # | 항목 | 판정 기준 | 기록 assertion |
|---|---|---|---|
| A1 | 대비 | 본문 텍스트 ≥ 4.5:1, 큰 텍스트(18pt 이상 또는 14pt bold 이상)·UI 상태/컴포넌트 경계 ≥ 3:1. 측정값을 로그에 기록한다 | `a11y_contrast` |
| A2 | 레이블·그룹 | 모든 입력에 `<label for>` 또는 접근 가능한 이름, 선택 그룹은 `<fieldset><legend>`, 힌트는 `<summary>`/버튼 + `aria-expanded`·`aria-controls` | `a11y_labels`, `a11y_fieldset_legend` |
| A3 | 키보드 전용 흐름 | Tab/Shift+Tab/Enter/Space만으로 step 진행·pause/resume·explore·return-to-step·힌트·선택·제출·피드백 열기까지 가능, 키보드 트랩 없음 | `a11y_keyboard_flow` |
| A4 | 포커스 | `:focus-visible` 표시 유지, 형식 오류 시 첫 오류 필드로 포커스 이동, 숨김/모달에 포커스 가둠 없음 | `a11y_focus_visible` |
| A5 | 오류·상태 알림 | 오류 텍스트가 필드와 `aria-describedby`·`aria-invalid`로 연결, 제출 결과·단계 변경·파생 outcome·탐색 모드 전환이 `aria-live="polite"`/`role="status"`로 알림 | `a11y_error_text`, `a11y_live_region` |
| A6 | 색 비의존 | 가능/불가능·정답/오류·선택 상태를 색만으로 구분하지 않고 텍스트 라벨·기호·`aria` 상태 병행 | `a11y_no_color_only` |
| A7 | 모션 | `prefers-reduced-motion: reduce`에서 비필수 애니메이션·자동 진행 정지, `pause`는 CSS/JS 애니메이션도 정지 | `a11y_reduced_motion`, `pause_stops_autoplay` |
| A8 | 문서 구조·용어 | `lang="ko"`, 고유 `<title>`, `<main>`·제목 계층, 문제별 `<article>`·`aria-labelledby`, 처음 나오는 용어는 같은 화면에서 문제 답을 드러내지 않는 범위로 풀어 씀 | `a11y_structure`, `novice_terms_introduced` |

수동 확인 결과는 `visual-step.log`·`visual-answer.log`의 해당 assertion 줄과 verifier 보고에 남긴다. 하나라도 미달이면 I7/I12는 FAIL이다.

## 11. 라이선스·보안·음성 테스트 교차 참조

| 영역 | 정본 위치 | 핵심 확인 항목 |
|---|---|---|
| 라이선스·고지 | `03-edulab-integration.md` §5, §6, §9.1 | Apache-2.0 `LICENSE`·`NOTICE` 원문, `UPSTREAM.md` 고정 필드(`vendor_modified: false`), `HASHES.json` 50개 파일 SHA-256, 제3자 오프라인 자산 `THIRD_PARTY_NOTICES.md`/`OFFLINE_ASSETS.json`(TBD 금지) |
| 보안 | `05-step-answer-ux.md` §6, `03-edulab-integration.md` §8, `02-module-architecture.md` §8.2 | `127.0.0.1` 바인딩, 세션 토큰·1회용 nonce·Origin/Host 검사, 경로 traversal·심볼릭 링크 차단, CSP·샌드박스, 외부 CDN·API 키 0건, 의존성 사전 점검, vendor 무결성 검사 |
| 음성 테스트 | `06-verification-e2e.md` §7, `03-edulab-integration.md` §9.4, `07-migration-install-risk.md` §4 | NEG-01~08 8종 + NEG-EDU-01~09 하위 케이스가 실제 비영 exit와 기대 오류 코드를 내야 한다; 하나라도 탐지 실패면 UNDETECTED>0 FAIL |
| 설치·롤백 | `07-migration-install-risk.md` §2, §6 | 정본 설치기 `scripts/install-study.mjs`, `.study-install.json` 마커, SHA-256 `MISMATCH=0`, 설치본 `check-skill --no-keys`, 주제 데이터 무변경 롤백 |
