# study-skill

Claude Code용 학습 진행 스킬 `study`입니다. 질문 우선 학습, 시각 교재·문제 HTML, 키 없이 쓰는 edulab 통합, 검증 스크립트를 모듈 구조로 담고 있습니다.

Last updated: 2026-12-20

## 주요 기능

- **`/study` 입구 하나**: 새 주제 시작과 밀린 복습·회고 확인을 한 진입점에서 처리합니다.
- **질문 우선 학습**: 시도(모르겠어도 시도)를 필수로 두고 사전질문, 피드백, 왜? 설명, 재진술, 힌트, 질문 쪼개기, 원리부터 묻기, AI 설명(CoVe 검증), 간격 복습(`1,3,7,14`일), 회고·진도를 진행합니다.
- **교재 방식**: 아무것도 모르는 새 분야는 설명을 먼저 주고 교재의 상황 문제로 확인합니다.
- **`visual` 모듈**: `process`, `timeline`, `comparison`, `hierarchy`, `state_transition`, `cycle`, `worked_example`, `zone_board` 8개 형식과 위젯 10종으로 `lesson.spec.json`을 자체 완결형 HTML 교재·문제로 렌더링합니다. 정답 키는 스펙·HTML과 분리하고, `study-ui.mjs`가 `127.0.0.1`에서 문제를 제공하면 답안이 `<topic>/answers/*.json`에 저장됩니다.
- **`edulab` 모듈**: API 키 없이 오프라인 자산으로 edulab 5개 어댑터(`math-book`, `solid-geometry`, `analytic-geometry`, `chem-reaction`, `video-preview`)를 호출합니다.
- **`subject-yugioh` 모듈**: 유희왕/령수 규칙·상태 실험 예시 팩을 제공합니다.
- **모듈 라우팅**: `core`는 항상 읽고 `visual`·`edulab`·`subject-yugioh`는 필요할 때만 읽습니다. 선택한 모듈이 없거나 실행할 수 없으면 다른 모듈로 대체하지 않고 중단·보고합니다(fail-closed).
- **기록**: 학습 기록은 `~/.study/<topic>/`(`STUDY_HOME`으로 변경 가능)에 남습니다. `topic.json`·`reviews.json`·`log.jsonl`·`attempts/`는 스크립트가 쓰고, `plan.md`·`curriculum.md`·`shelf.md`·`unknown.md`·`notes/` 등은 AI가 파일 도구로 씁니다.

## 사용법

스킬 원본은 `skills/study/`이며, 저장소 루트에서 설치 스크립트로 대상 위치에 복사합니다. 기본 대상은 `~/.claude/skills/study`입니다.

```text
node scripts/install-study.mjs --target ../study/.claude/skills/study
```

다른 옵션은 `--dry-run`뿐이며, 알 수 없는 옵션은 오류로 종료합니다.

설치한 공부 폴더에서 Claude Code를 켜고 `/study`를 입력합니다.

```text
/study TCP 혼잡 제어     새 주제 시작
/study                  밀린 복습·회고를 확인하고 이어서
```

공부 중에 쓸 수 있는 말: 힌트 / 모르겠어 / 더 쪼개 줘 / 원리부터 / 설명해 줘 / 건너뛰기 / 복습 / 노트 / 연결 메모 / 카드 정리 / 비평해 줘 / 모름 목록 / 유추 질문 / 회고 / 웹에서 더 조사해 / 그만

- 공부할 자료(PDF, 소스코드, 노트)는 공부 폴더에 넣고 알려 주면 씁니다.
- 처음 실행할 때 스크립트 실행과 기록 저장 허용을 물으면 허용해야 기록이 남습니다.
- 스킬을 고친 뒤에는 위 설치 명령을 다시 실행해 설치본을 갱신합니다.

## 검증 명령

```text
node --test tests/study/study.test.mjs tests/study/install.test.mjs
node skills/study/scripts/check-skill.mjs --router --modules --core-parity --edulab --no-keys
node skills/study/scripts/check-visual.mjs --schema --router
node skills/study/scripts/check-edulab-smoke.mjs
node skills/study/scripts/run-study-e2e.mjs --list
```

- `node scripts/study-scenario.mjs --case new-topic`처럼 `claude -p` 다중 턴 시나리오를 실행할 수 있습니다. 케이스는 `new-topic`, `planning`, `textbook`, `source-gate`, `task-quality`, `novice-start`, `novice-stuck`이며 `claude` CLI가 필요합니다.
- `scripts/check-v2.ps1`은 v2 설계 문서 검사기입니다.

## 저장소 구조

```text
skills/study/            스킬 원본 (설치 대상)
  SKILL.md               라우터·진입점
  references/            core·visual·edulab·subjects 정본 문서
  modules/               모듈별 MODULE.md, manifest.json, edulab 어댑터·offline-assets
  scripts/               study.mjs, render-lesson.mjs, study-ui.mjs, check-*.mjs 등
  assets/                lesson-template.html, 위젯 10종
  examples/              visual·edulab·yugioh 샘플과 E2E 시나리오
  vendor/edulab/         업스트림 edulab 사본 (HASHES.json, LICENSE, NOTICE, UPSTREAM.md)
scripts/                 install-study.mjs, study-scenario.mjs, check-v2.ps1
tests/study/             node --test 테스트
docs/                    설계·계약·조사 문서
research/                조사 기록
```

## 요구사항 및 주의사항

- Node.js 18 이상이 필요합니다. 스킬 스크립트는 Node 내장 모듈만 사용하며 별도 npm 설치를 하지 않습니다.
- edulab의 Python 생성기 4개(`math-book`, `solid-geometry`, `analytic-geometry`, `chem-reaction`)는 Python 3와 `sympy`가 필요합니다. 자동 설치하지 않으며, 없으면 `E_EDULAB_DEP_MISSING`으로 실패합니다.
- 브라우저 검증(`check-lesson.mjs` 등)은 Playwright/Chrome이 필요할 수 있습니다. `scripts/study-scenario.mjs`는 `claude` CLI를 호출합니다.
- 스킬은 외부 CDN·네트워크 요청·API 키를 사용하지 않습니다. KaTeX·MathJax·Tailwind CSS·Three.js 등 edulab 오프라인 자산은 저장소에 포함되어 있습니다.
- `skills/study/vendor/edulab/` 원본은 수정하지 않습니다. 기준 업스트림 커밋은 `7951cb04bb8a5ea8586ccc640c8b569dc68135e5`입니다.
- `skills/study/examples/yugioh/*`의 규칙 값은 통합 샘플용 가상 예시이며 실제 카드·룰 정본이 아닙니다.
- `docs/design/study-visual-modules/`는 설계 문서 모음이고, `docs/`·`research/`에는 설계·조사 기록이 함께 들어 있습니다.
