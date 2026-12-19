# edulab 키 없는 통합 설계 (03-edulab-integration.md)

- 작성: w04 (2026-12-16), VS Run 1 설계 단계
- 입력 정본: `docs/design/study-visual-modules/00-plan.md` §2, §3, §5.4(D5·D9), §6.3, §7, §8.2 / w01 산출물 `00-requirements.md` R6·R11, `requirements-traceability.json`
- 정합 참조: `docs/design/study-visual-modules/02-module-architecture.md` §4.1, §6, §8, §9 (`HASHES.json`, `references/edulab/**`, `modules/edulab/adapters/`)
- 상태: **draft (설계 전용)** — Run 1은 구현 파일을 수정하지 않는다. 이 문서의 명령·검사는 Run 2에서 실행할 설계이며, 이번 문서 작성에서 구현 테스트를 통과했다는 뜻이 아니다.

---

## 0. 이번 문서에서 실제로 확인한 근거

이 절의 사실은 2026-12-16 이번 세션에서 실제 소스/메타데이터를 조회한 결과다. 확인하지 못한 값은 §10에 `TBD`로 분리했다.

| 출처 | 확인한 사실 | 확인 방법 |
|---|---|---|
| `wy51ai/edulab` GitHub 메타데이터 | `html_url=https://github.com/wy51ai/edulab`, `default_branch=master`, `license.spdx_id=Apache-2.0` | `gh api repos/wy51ai/edulab` |
| `wy51ai/edulab@7951cb04bb8a5ea8586ccc640c8b569dc68135e5` | `master` HEAD SHA = `7951cb04bb8a5ea8586ccc640c8b569dc68135e5` | `gh api repos/wy51ai/edulab/commits/master --jq '.sha'`, 임시 clone에서 `git rev-parse HEAD` |
| 업스트림 `package.json` | `name=@wy51ai/edulab`, `version=0.1.8`, `license=Apache-2.0` | 같은 SHA의 `package.json` |
| 업스트림 `NOTICE` | `edulab / Copyright 2026 WY (@akokoi1) / https://github.com/wy51ai/edulab / This product includes software developed by WY (@akokoi1).` | 같은 SHA의 `NOTICE` 원문 |
| 업스트림 `LICENSE` | Apache License Version 2.0 원문 | 같은 SHA의 `LICENSE` |
| 업스트림 `README.md:50,82,120,162` | solid/analytic/chem 커널은 `sympy` 의존, chem의 RDKit은 선택(자동 설치 안 함), `edu-math-video`는 "Node.js 18+ with playwright + ffmpeg-static" 및 TTS 키 필요 | 같은 SHA의 `README.md`, `SKILL.md`들 |
| 업스트림 `skills/edu-math-video/lesson/package.json` | `katex 0.16.9`, `playwright 1.48.2`, 폰트 패키지 5종 버전 명시 | 같은 SHA의 `package.json` |
| 업스트림 템플릿들 | 포함 4개 모듈의 템플릿이 외부 CDN을 참조한다: `cdn.tailwindcss.com`, `cdnjs.cloudflare.com` three r128/0.160.0, `cdn.jsdelivr.net` three 0.128.0/0.170.0 + OrbitControls + KaTeX 0.16.8/0.16.11 + MathJax@3, `unpkg.com` three 0.160.0 addons, `fonts.googleapis.com` | `rg -n "https?://" skills/.../template/*` (임시 clone) |
| 업스트림 `edu-math-video/lesson/engine/player.js:178` | 주석에 `TTS word timings` 문자열이 1건 있다. 업스트림을 패치하지 않고 "TTS 참조 0건"을 만족하려면 이 파일을 vendor에 넣지 않아야 한다 | `rg -n -i "tts|asr|mp4" .../lesson/engine` |
| 포함 후보 파일 스캔 | 아래 §3 선택 48개 원본 파일 + LICENSE + NOTICE에서 `tts·asr·mp4·GLM_API_KEY·DOUBAO_API_KEY·MINIMAX_API_KEY·edge-tts·doubao·minimax` 문자열 0건(선택 파일만 스캔) | 임시 clone에서 선택 파일 목록으로 `rg` |

**중요:** 위 스캔은 설계 검토용 확인이며 구현 검증 로그가 아니다. Run 2의 `check-skill.mjs --edulab`와 `check-edulab-smoke.mjs`가 실제 검증 정본이다.

---

## 1. 목표·범위 (R6, D5, D9)

- `wy51ai/edulab`의 **API 키 없이 동작하는 5개 기능**을 원본 불변·라이선스 보존 상태로 `vendor/edulab/`에 두고, study 연결은 `modules/edulab/adapters/`에만 둔다.
- 포함: `edu-math-book`, `edu-solid-geometry`, `edu-analytic-geometry`, `edu-chem-reaction`, `edu-math-video/lesson`의 **board preview**. 5개 모듈의 어댑터 ID는 `math-book`, `solid-geometry`, `analytic-geometry`, `chem-reaction`, `video-preview`로 고정한다.
- 제외: TTS(`GLM-TTS`, `Doubao`, `MiniMax`, `edge-tts`, macOS `say` 포함 모든 TTS), ASR(`GLM-ASR`), MP4 export/렌더링, TTS/ASR가 필수인 영상 생성, API 키가 필요한 음성/영상 기능, 업스트림 `edu-chem-video`·`edu-physics-video`.
- 제약: 외부 API 키·비밀값을 읽거나 HTML/로그에 기록하지 않는다. 어댑터 실행 중 외부 네트워크 요청 0건. 생성 HTML은 자체 완결형(외부 CDN·원격 리소스 없음)이어야 한다. `vendor/edulab/**` 원본 파일은 수정하지 않는다. 기존 `study.mjs` CLI 계약과 기존 토픽 파일은 건드리지 않는다.
- `00-plan.md` §8.1의 "edulab 원본은 vendor, 연결은 adapter" 원칙을 그대로 따른다.

### 1.1 w03 아키텍처와의 정합 메모

- w03 `02-module-architecture.md`가 `vendor/edulab/HASHES.json`, `references/edulab/**`, `examples/edulab/`을 edulab 소유 경로로 예약했다. 이 문서는 그 경로를 그대로 사용한다(§7, §8).
- w03 §8.1-5는 study 소유 스크립트에 외부 npm/바이너리 의존 추가를 금지한다. **edulab 업스트림 생성기는 원본 그대로 Python 3 + `sympy`를 요구**한다(solid/analytic/chem `generate.py`가 `import sympy`, math-book은 `SKILL.md`가 sympy 해답 검증을 요구). 따라서 study 자체 스크립트(`check-skill`, `check-edulab-smoke`, 어댑터 오케스트레이션)는 Node 내장 모듈만 쓰고, edulab 어댑터가 호출하는 업스트림 Python/sympy는 **사전 점검 대상 외부 런타임 의존성**으로 명시한다(§9). 새 npm 패키지 설치·자동 `pip install`은 금지한다. w07 통합에서 이 예외 문구를 `07-migration-install-risk.md` §4(R-03 위험·§5 TBD)에 반영했고, Run 2 iw03이 `references/edulab/adapter-contract.md`에 같은 문구를 구현한다.

---

## 2. 업스트림 고정(UPSTREAM)

### 2.1 고정 값

- 저장소 URL: `https://github.com/wy51ai/edulab` (설계 시점 확인)
- 고정 commit SHA: `7951cb04bb8a5ea8586ccc640c8b569dc68135e5` (`master` HEAD, 2026-12-16 확인)
- 업스트림 package version: `0.1.8` (commit의 `package.json`)
- 라이선스: `Apache-2.0` (commit의 `LICENSE` = Apache License 2.0, `package.json.license` = `Apache-2.0`, GitHub API license = `Apache-2.0`)
- 저작권 고지: `NOTICE` 원문을 그대로 복사한다. 원문 핵심: `edulab`, `Copyright 2026 WY (@akokoi1)`, `https://github.com/wy51ai/edulab`, `This product includes software developed by WY (@akokoi1).`

### 2.2 `vendor/edulab/UPSTREAM.md` 고정 필드

`UPSTREAM.md`는 사람이 읽는 문서이면서 `check-skill.mjs --edulab`가 파싱하는 고정 필드를 가진다. 첫 블록은 YAML front matter로 하고 아래 키를 **정확히 이 이름과 값**으로 둔다(임의 변경·누락 시 FAIL).

```yaml
---
schema_version: 1
upstream_repo: https://github.com/wy51ai/edulab
upstream_default_branch: master
upstream_commit: 7951cb04bb8a5ea8586ccc640c8b569dc68135e5
upstream_package_version: 0.1.8
license_spdx: Apache-2.0
license_file: LICENSE
notice_file: NOTICE
hash_manifest: HASHES.json
vendor_mode: verbatim-subset
vendor_modified: false
included_modules:
  - edu-math-book
  - edu-solid-geometry
  - edu-analytic-geometry
  - edu-chem-reaction
  - edu-math-video/lesson
---
```

본문 필수 절:
1. `## 고정 정보` — repo URL, commit SHA, package version, 확인일(2026-12-16), `master`는 참고용이며 정본은 commit SHA임을 명시.
2. `## 포함 목록` — 아래 §3의 5개 모듈과 파일 범위. `edu-math-video/lesson`은 preview 부분집합임을 명시.
3. `## 제외 목록` — 아래 §4의 제외 기능·파일. `edu-math-video/lesson`에서 뺀 파일을 파일명으로 명시.
4. `## 수정 여부` — `vendor_modified: false`, `modifications: []`; 원본 파일을 패치하지 않고 어댑터가 입출력만 연결한다고 명시.
5. `## 라이선스·고지` — `LICENSE`(Apache-2.0)와 `NOTICE`를 원문 그대로 포함했음을 명시. study가 추가한 오프라인 자산은 별도 `modules/edulab/adapters/offline-assets/THIRD_PARTY_NOTICES.md`에 분리한다.
6. `## 검증` — `check-skill.mjs --edulab`와 `check-edulab-smoke.mjs`의 검증 항목, 해시 불일치 시 실패함을 명시.

`UPSTREAM.md` 자체와 `HASHES.json`은 해시 목록에 넣지 않는다(자기 참조 방지). `LICENSE`·`NOTICE`는 원본 파일이므로 해시 목록에 포함한다.

---

## 3. 포함 5개 모듈과 vendor 파일 범위

### 3.1 모듈별 계약

| 어댑터 ID | 업스트림 경로(`vendor/edulab/skills/...`) | 어댑터 입력 | 업스트림 실행/연결 | 필수 런타임 의존 | smoke 샘플 |
|---|---|---|---|---|---|
| `math-book` | `edu-math-book/` (`scripts/generate.py`, `template/`, `examples/`, `references/`, `SKILL.md`; `assets/intro/` 제외) | `lesson.js` 파일 1개 | `python3 scripts/generate.py <lesson.js> <out.html> --no-intro` | Python 3, sympy(업스트림 해답 검증 워크플로), Node(오프라인 정규화) | `examples/solid_prism.js` |
| `solid-geometry` | `edu-solid-geometry/` 전체(`SKILL.md`, `scripts/generate.py`, `lib/`, `template/lesson.html`, `references/`) | `preset`: `pyramid`/`cube`/`box`/`random` + `seed?` | `python3 scripts/generate.py <preset> [seed] <out.html>` | Python 3, sympy | `cube` |
| `analytic-geometry` | `edu-analytic-geometry/` 전체(`SKILL.md`, `scripts/generate.py`, `lib/`, `template/board.html`, `references/`) | `preset`: `ellipse_dot_range`, `ellipse_chord_range`, `ellipse_area_max`, `ellipse_slopeprod_const`, `parabola_dot_const`, `hyperbola_ecc_range` | `python3 -B scripts/generate.py <preset> <out.html>` | Python 3, sympy | `ellipse_dot_range` |
| `chem-reaction` | `edu-chem-reaction/` 전체(`SKILL.md`, `scripts/generate.py`, `lib/`, `template/reaction.html`, `references/`) | `preset`: `combustion_ch4`, `combustion_h2`, `electrolysis_water`, `redox_na_cl2`, `esterification`, `glucose_combustion`; 또는 `random`+`seed` | `python3 -B scripts/generate.py <preset\|random> [seed] <out.html>` | Python 3, sympy; RDKit 선택(없어도 동작, 자동 설치 금지) | `combustion_ch4` |
| `video-preview` | `edu-math-video/lesson/` 부분집합(`engine/{core.js,figure.js,themes.js,themes.css,page.html}`, `examples/*/lesson.json`, `reference/{figures.md,teaching-guide.md}`) | `lesson.json` 파일 1개(§8.4 preview 스키마) | 업스트림 엔진 파일을 그대로 읽어 `modules/edulab/adapters/lesson-preview/`의 study 소유 preview 빌더·플레이어로 무음 board preview HTML 생성 | Node(내장 모듈), 오프라인 자산(KaTeX·폰트) | `examples/prism-de/lesson.json` |

- 위 표의 `python3`는 실제 실행 시 `EDULAB_PYTHON`(선택) 또는 `python3`→`python` 탐색으로 결정한다. 확정된 실행 파일 경로를 결과 JSON에 남긴다.
- 업스트림 `math-book`의 `--intro`(교실 도입 영상/BGM)는 `assets/intro/`(약 6.5MB의 `girl.mov`, `girl.webm`, `cmbg.mp3`, `tex/textures.js`)를 별도 파일로 복사하므로 단일 HTML 자체 완결성·무네트워크·바이너리 스캔 제약에 맞지 않는다. 따라서 `assets/intro/**`는 vendor에 넣지 않고 어댑터는 항상 `--no-intro`를 강제한다.
- `edu-math-video/lesson`의 `engine/player.js`는 upstream 원문 주석에 `TTS`가 1건 있어 **vendor에 넣지 않는다**(원본 패치 금지). 대신 `modules/edulab/adapters/lesson-preview/player.js`는 study가 소유하는 **무음 preview 전용 플레이어**다(업스트림 파일의 복사·패치가 아님). 이 파일은 벤더 파일이 아니라서 `--edulab` 검색 대상은 study 편집물에도 적용하되, 기능 참조 0건을 지켜야 한다.

### 3.2 선택 파일 수(고정 SHA 기준, 설계 근거)

- `edu-math-book`: `assets/intro/**`를 뺀 17개 파일
- `edu-solid-geometry`: 7개 파일
- `edu-analytic-geometry`: 7개 파일
- `edu-chem-reaction`: 7개 파일
- `edu-math-video/lesson`: 10개 파일(`engine` 5, `examples` 3, `reference` 2)
- 합계 **48개 업스트림 파일** + `LICENSE` + `NOTICE` = **50개 해시 대상**. `UPSTREAM.md`, `HASHES.json`은 연구 작성 메타파일로 해시 대상에서 제외.
- 파일 목록·각 파일 SHA-256·바이트 수는 iw03에서 실제 파일로 채운다(§10 TBD, 수치를 지어내지 않는다). `HASHES.json`의 `files[].path` 집합은 이 50개와 정확히 일치해야 한다.

---

## 4. 제외 기능·파일 (문자열 0건 목표)

### 4.1 기능 제외

| 제외 항목 | 처리 |
|---|---|
| GLM-TTS, Doubao TTS, MiniMax TTS | vendor·어댑터·생성 HTML에서 미포함. `GLM_API_KEY`, `DOUBAO_API_KEY`, `DOUBAO_VOICE`, `MINIMAX_API_KEY`, `TTS_ENGINE`, `VIDEO_TEMPLATE` 환경변수를 읽지 않는다. |
| `edge-tts`, macOS `say` 및 기타 모든 TTS | 미포함. `shared/tts.py`·`lesson/scripts/tts.mjs`·`speak.mjs`·`shared/pron.py` 미포함 |
| GLM-ASR 및 음성 인식 | 미포함. `--asr` 관련 코드·문서·참조 0건 |
| MP4 export / ffmpeg 렌더 | 미포함. `render.mjs`, `ffmpeg-static`, `--render`, `video.mp4` 관련 코드 0건 |
| TTS/ASR가 필수인 `handdrawn`/video 생성 | 미포함. `edu-math-video`의 `SKILL.md`, `template/`, `scripts/`, `shared/`, `reference/`(TTS 설정 문서 포함), `edu-chem-video`, `edu-physics-video` 전체 미포함 |
| `edu-math-video/lesson` 비-preview 파일 | `scripts/**`(build/make/render/tts/speak/compile/check/browser), `test/**`, `package.json`, `package-lock.json`, `measure2.mjs`, `reference/lesson-schema.md`(TTS 필드 설명 포함), `engine/player.js` 미포함 |
| `edu-math-book` 교실 intro | `assets/intro/**`, `--intro` 미사용. 어댑터는 `--no-intro`만 허용 |
| `.env`, API 키 설정 파일, 외부 온라인 음성/영상 의존 | 미포함·미사용 |

### 4.2 금지 참조 탐지 규칙 (`--edulab`, `check-edulab-smoke.mjs`, 음성 테스트 공통)

`vendor/edulab/**`, `modules/edulab/**`, `references/edulab/**`, `scripts/check-edulab-smoke.mjs`, 생성 HTML·로그를 대상으로 다음을 **하나라도 발견하면 FAIL**한다.

1. 금지 파일명·확장자: `tts.py`, `tts.mjs`, `speak.mjs`, `render.mjs`, `pron.py`, `*.mp4`, `.env` 및 업스트림의 `skills/edu-chem-video`, `skills/edu-physics-video`.
2. 금지 문자열(대소문자 무시, 코드·문서·JSON 전부): `GLM_API_KEY`, `DOUBAO_API_KEY`, `DOUBAO_VOICE`, `MINIMAX_API_KEY`, `GLM-ASR`, `edge-tts`, `ffmpeg`, `--tts`, `--render`, `--asr`, `TTS_ENGINE`, `VIDEO_TEMPLATE`.
3. 금지 기능 토큰(단어 경계): `tts`, `asr`, `mp4`, `doubao`, `minimax`, `glm-tts`.
4. 금지 import/spawn: `tts.mjs`, `render.mjs`, `shared/tts.py` 를 import/require/spawn 하는 실행 코드.
5. 허용 예외는 없다. 단, XML 네임스페이스 `http://www.w3.org/2000/svg`·`http://www.w3.org/1999/xlink`는 URL 검사에서만 허용한다(네트워크 요청 아님).

§3.2 선택 파일만 vendor에 두면 위 규칙 1~4를 **문자열 수준에서도 0건**으로 유지할 수 있다(§0 스캔 확인). `check-skill.mjs --edulab`는 실패 시 `PROHIBITED_REF <path>:<line> <rule>` 형식으로 원문 위치를 보고한다.

---

## 5. 라이선스·고지 (Apache-2.0)

- `vendor/edulab/LICENSE`: 업스트림 commit의 `LICENSE` 원문 그대로(수정 금지). Apache License 2.0.
- `vendor/edulab/NOTICE`: 업스트림 commit의 `NOTICE` 원문 그대로. `Copyright 2026 WY (@akokoi1)`, 저장소 URL, "This product includes software developed by WY (@akokoi1)." 포함.
- `UPSTREAM.md`에 `license_spdx: Apache-2.0`, repo URL, commit SHA, 포함/제외 목록, `vendor_modified: false`를 고정한다(§2.2).
- 오프라인 자산(three.js, KaTeX, MathJax, Tailwind, 폰트 등)은 업스트림 라이선스와 별개로 각 라이브러리의 라이선스 원문·저작권 고지를 `modules/edulab/adapters/offline-assets/THIRD_PARTY_NOTICES.md`와 `OFFLINE_ASSETS.json`의 `license`·`license_file`·`source_url`·`version`·`sha256`에 기록한다. 라이선스가 확인되지 않은 자산은 preflight FAIL이며 생성하지 않는다. (버전·라이선스 원문은 iw03에서 실제 배포물을 받아 확인해 기록한다. 이 문서에서 라이선스 종류를 추정하지 않는다.)
- study가 수정·재배포하지 않는 업스트림 모듈을 그대로 포함하고, 별도 파일을 수정하지 않으므로 Apache-2.0 고지 의무를 원문 보존 + NOTICE 유지로 수행한다. `vendor/edulab` 파일 목록·해시는 `HASHES.json`으로 고정한다.

---

## 6. `vendor/edulab/HASHES.json` (해시 manifest)

w03 파일 트리의 `HASHES.json`을 그대로 사용한다. iw03에서 고정 SHA의 파일을 복사한 뒤 생성한다.

### 6.1 스키마

```json
{
  "schemaVersion": 1,
  "upstreamRepo": "https://github.com/wy51ai/edulab",
  "upstreamCommit": "7951cb04bb8a5ea8586ccc640c8b569dc68135e5",
  "upstreamPackageVersion": "0.1.8",
  "license": "Apache-2.0",
  "algorithm": "sha256",
  "generatedBy": "iw03",
  "counts": { "files": 50, "totalBytes": 0 },
  "files": [
    {
      "path": "vendor/edulab/LICENSE",
      "upstreamPath": "LICENSE",
      "sha256": "<64 lowercase hex — iw03에서 실제 파일 해시로 채움>",
      "bytes": 0
    }
  ]
}
```

- `path`는 **`skills/study/` 기준 상대 경로**(`vendor/edulab/LICENSE`, `vendor/edulab/skills/...`)로 고정하고, 체크 시 study 루트에 resolve한다. `upstreamPath`는 원본 저장소 기준 경로다.
- 정렬: `files[]`는 `path` 오름차순(코드 포인트 비교, `/` 구분자). 줄바꿈은 LF. JSON은 UTF-8.
- 해시 대상: §3.2의 50개 파일. `UPSTREAM.md`, `HASHES.json`, `vendor/edulab/` 밖의 study 파일은 제외.
- 무결성 검사: (a) manifest에 있는 파일 존재·SHA-256 일치, (b) vendor 디렉터리의 예상 파일 외 추가 파일 0개( `UPSTREAM.md`, `HASHES.json` 예외), (c) 5개 모듈 디렉터리 존재. 하나라도 어긋나면 `check-skill.mjs --edulab` exit≠0.
- 갱신 절차: 업스트림 SHA 변경 없이는 `HASHES.json`을 바꾸지 않는다. SHA 갱신은 별도 설계 변경이며 UPSTREAM 필드·license/NOTICE·제외 목록 재검토를 동반한다.

---

## 7. 어댑터 인터페이스 (`modules/edulab/adapters/`)

### 7.1 파일 배치 (iw03 구현 대상)

```text
skills/study/modules/edulab/
  MODULE.md                         # 5절 계약(w03 §4.4-6): 언제 읽는가/입력/절차/완료 조건/읽지 말 것
  manifest.json                     # 5개 모듈·제외·어댑터·오프라인 자산·검증 명령 메타데이터
  adapters/
    index.mjs                       # listModules(), preflight(), render() 공개 진입점
    cli.mjs                         # CLI 래퍼(preflight/list/render), JSON stdout
    preflight.mjs                   # 의존성·해시·금지 참조·오프라인 자산 점검
    offline.mjs                     # 생성 HTML 오프라인 정규화 + 검증
    lesson-preview/
      build.mjs                     # lesson.json → 무음 preview HTML 빌더
      player.js                     # study 소유 무음 preview 플레이어(SV API 구현)
    offline-assets/
      OFFLINE_ASSETS.json           # 원본 URL→로컬 자산 버전·해시·라이선스 매핑
      THIRD_PARTY_NOTICES.md        # 제3자 라이선스 원문/고지
      <pinned local js/css/font files>
skills/study/references/edulab/
  upstream.md                       # §2~§6 요약·정본 포인터
  adapter-contract.md               # 이 절의 계약 요약
  preview-schema.md                 # §8.4 lesson.json preview 허용 필드
skills/study/examples/edulab/
  smoke-cases.json                  # 5개 smoke 입력 매핑(§10)
skills/study/vendor/edulab/
  LICENSE  NOTICE  UPSTREAM.md  HASHES.json
  skills/...
```

`MODULE.md`는 w03 계약대로 정확히 5개 H2(`## 언제 읽는가`, `## 입력`, `## 절차`, `## 완료 조건`, `## 읽지 말 것`)만 둔다. `참조:`로 `references/edulab/*.md`를 가리키고 vendor 원문을 에이전트가 읽지 않게 한다.

### 7.2 공개 API 계약 (JSDoc/ESM, Node 내장 모듈만)

```js
// modules/edulab/adapters/index.mjs
export function listModules(): ModuleDescriptor[]
export function preflight(options?: {
  modules?: ModuleId[],            // 생략 시 5개 전부
  requireSympy?: boolean,          // 기본 true (math-book 포함 4개 Python 모듈)
  requireBrowser?: boolean,        // 기본 false; E2E에서만 true
  root?: string                    // 기본: skills/study (음성 fixture용 임시 루트 허용)
}): PreflightReport

export async function render(request: {
  moduleId: "math-book" | "solid-geometry" | "analytic-geometry" | "chem-reaction" | "video-preview",
  inputPath?: string,              // math-book: lesson.js, video-preview: lesson.json
  preset?: string,                 // geometry/chem
  seed?: number,                   // solid-geometry/chem random
  lessonId?: string,               // 출력 파일명 안전 slug(선택)
  outPath: string,                 // study가 지정한 출력 HTML 절대/상대 경로
  allowedRoot: string,             // outPath가 이 디렉터리 안이어야 함(traversal 방지)
  root?: string                    // 테스트용 skills/study 대체 루트
}): Promise<RenderResult>
```

- `listModules()`는 5개 `ModuleDescriptor`(`id`, `vendorPath`, `inputKinds`, `requiredDeps`, `offlineAssets`, `excluded`)를 반환한다.
- `preflight()`는 `{ ok, checks: [{id, status:"PASS"|"FAIL"|"WARN", detail}], errors: [{code, message, path?}], counts }`를 반환한다. `ok=false`이면 `render()`는 즉시 실패한다.
- `render()` 성공 반환:
```json
{
  "ok": true,
  "moduleId": "math-book",
  "outputPath": "<absolute>",
  "bytes": 12345,
  "sha256": "<64 hex>",
  "vendorCommit": "7951cb04bb8a5ea8586ccc640c8b569dc68135e5",
  "offline": { "inlined": ["katex@0.16.11", "three@0.170.0"], "externalResourceRefs": 0 },
  "checks": { "vendorHashes": "PASS", "prohibitedRefs": 0, "offlineAssets": "PASS", "outputValidator": "PASS" },
  "warnings": []
}
```
- 실패 시 stdout에 `{ok:false,error:{code,message,...}}` JSON, exit code: `2` 인자 오류, `3` 의존성/런타임 누락, `4` vendor 해시·라이선스·고정 필드 불일치, `5` 업스트림 생성 실패, `6` 금지 참조/금지 입력 필드, `7` 오프라인 자산·외부 리소스 검증 실패, `8` 출력 경로 위반. 예외 코드: `E_EDULAB_ARGS`, `E_EDULAB_DEP_MISSING`, `E_EDULAB_VENDOR_INTEGRITY`, `E_EDULAB_LICENSE_UPSTREAM`, `E_EDULAB_PROHIBITED_REF`, `E_EDULAB_EXCLUDED_FIELD`, `E_EDULAB_OFFLINE_ASSET`, `E_EDULAB_EXTERNAL_RESOURCE`, `E_EDULAB_OUT_PATH`.
- 원자적 쓰기: 어댑터는 임시 디렉터리에 업스트림 생성물을 만들고 오프라인 정규화·검증→임시 파일 rename으로 `outPath`를 만든다. 실패 시 임시물 정리, `outPath`를 남기지 않는다. `outPath`는 `allowedRoot` 기준 `path.relative`가 `..`로 시작하지 않아야 하며 심볼릭 링크 탈출을 거부한다.
- 입출력 경로만 연결: 어댑터는 vendor 파일을 쓰지 않고 읽기만 한다. vendor 경로를 바꾸거나 파일을 패치하지 않는다. 생성된 HTML을 study 토픽 폴더 밖에 쓰지 않도록 호출자(`modules/edulab/MODULE.md` 절차)가 `allowedRoot`를 `~/.study/<topic>/visual/`(또는 smoke 임시 디렉터리)로 지정한다. 최종 파일명 규칙은 `04-visual-core.md` §9로 확정한다: `visual/edulab/<moduleId>-<slug>.html`.
- `modules/edulab/manifest.json` 필수 필드: `schemaVersion:1`, `upstreamCommit`, `vendorManifest:"vendor/edulab/HASHES.json"`, `modules[]`(5개: `id`, `vendorPath`, `adapter`, `inputs`, `presets?`, `sample`, `excluded[]`), `excludedFeatures[]`(`tts`, `asr`, `mp4`, `video-generation`, `api-key-audio-video`), `license`(`Apache-2.0`, `licenseFile`, `noticeFile`, `upstreamGuide`), `offlineAssets`(manifest path), `checks`(명령 목록). `check-skill.mjs --edulab`가 이 manifest와 실제 tree를 대조한다.

### 7.3 모듈별 입력·실행 규칙

- `math-book`: `inputPath`는 `.js` 파일이며 `const LESSON =` 또는 `var/let LESSON =`을 포함해야 한다(업스트림 `generate.py`가 검사). 어댑터는 `--no-intro`를 항상 추가하고 `--intro` 요청은 `E_EDULAB_ARGS`로 거부한다. 출력 HTML은 업스트림 템플릿의 CDN 링크를 오프라인 정규화한다.
- `solid-geometry`: `preset`은 `pyramid|cube|box|random`만 허용. `seed`는 `random`일 때만 정수 0..2^31-1. 그 외는 `E_EDULAB_ARGS`.
- `analytic-geometry`: `preset`은 `REGISTRY`의 6개만 허용(`ellipse_dot_range`, `ellipse_chord_range`, `ellipse_area_max`, `ellipse_slopeprod_const`, `parabola_dot_const`, `hyperbola_ecc_range`). `random` 미지원(업스트림 CLI에 없음).
- `chem-reaction`: `preset`은 `REGISTRY`의 6개(`combustion_ch4`, `combustion_h2`, `electrolysis_water`, `redox_na_cl2`, `esterification`, `glucose_combustion`) 또는 `random`+`seed`.
- `video-preview`: `inputPath`는 `lesson.json`이며 preview 허용 필드만 통과시킨다(§8.4). `meta.tts`, `meta.speechRate` 같은 금지 필드는 `E_EDULAB_EXCLUDED_FIELD`로 거부한다. 오디오·자막 파일·`audio.wav`·`subtitles.srt`를 생성하지 않는다. preview HTML은 스타일 전환·단계 이동·재생/정지가 가능한 무음 보드여야 한다.

### 7.4 `lesson-preview` 어댑터의 최소 동작

- 벤더 엔진(`core.js`, `figure.js`, `themes.js`, `themes.css`)을 수정하지 않고 `page.html`의 자리표시자에 study 소유 `player.js`·타임라인·인라인 KaTeX를 주입한다.
- study 소유 `build.mjs`는 `lesson.json`의 `intro`와 `scenes[].beats[]`에서 결정적(deterministic) timeline을 만든다. 각 beat의 시간은 텍스트 길이 기반 고정 추정치로 계산하고 TTS/오디오 타임스탬프를 쓰지 않는다. `say` 필드는 허용하되 오디오를 만들지 않는다.
- `player.js`는 `page.html`이 요구하는 `SV.boot`, `SV.seek`, `SV.state`, `SV.preview`(및 검사용 `SV.report`)를 구현한다. `SV.preview`는 재생/정지·단계 이동·스타일 선택만 제공하며 `audio` 요소를 요구하지 않는다. 외부 URL·`fetch`·XHR·WebSocket·`sendBeacon`을 쓰지 않는다.
- 「원본 패치 금지」를 지키기 위해 vendor `player.js`는 넣지 않는다(§0, §3.1). 이는 업스트림과 동일한 플레이어가 아니라 **동일 엔진 시각화를 구동하는 study preview UI**임을 `UPSTREAM.md` 제외 목록과 `references/edulab/adapter-contract.md`에 명시한다.

---

## 8. 의존성·키·네트워크 사전 점검과 오프라인 정규화

### 8.1 의존성 사전 점검 (`preflight`, `check-skill --edulab`)

| 점검 | 필수/선택 | 실패 동작 |
|---|---|---|
| Node.js >= 18 (`process.versions.node` major 검사; 업스트림 `README.md:162` 근거) | 필수 | `E_EDULAB_DEP_MISSING`; 업스트림 생성 시도 안 함 |
| Python 3 실행 가능(`EDULAB_PYTHON` → `python3` → `python` 탐색; `-c "import sys; print(sys.version_info[0])"` 확인) | 4개 Python 모듈에서 필수 | 위와 동일. 자동 `pip install` 금지 |
| `python -c "import sympy"` | 4개 Python 모듈에서 필수(`generate.py`/`SKILL.md` 근거) | 위와 동일; 설치 안내만 출력 |
| RDKit | chem에서 선택(없어도 PASS, `rdkit_available=false` 기록) | 경고만. 자동 설치 금지 |
| Playwright/Chrome | `requireBrowser:true`인 E2E에서만 필수(업스트림 `math-book/scripts/check.mjs`·시각 E2E용) | E2E 단계에서 `E_EDULAB_DEP_MISSING`; 어댑터 render 자체는 요구하지 않음 |
| 오프라인 자산 manifest | 필수 | `E_EDULAB_OFFLINE_ASSET`; TBD/unresolved 항목이 있으면 FAIL |
| vendor 라이선스·UPSTREAM·HASHES | 필수 | `E_EDULAB_LICENSE_UPSTREAM` 또는 `E_EDULAB_VENDOR_INTEGRITY` |

- `preflight`는 환경변수 **값**을 출력하지 않는다. `GLM_API_KEY` 등 제외 키가 환경에 있어도 읽지 않고 HTML·로그·JSON에 넣지 않는다(변수 이름 자체는 금지 목록 스캔 대상).
- `check-skill.mjs --no-keys` 정적 스캔은 study 전체 HTML/스크립트/문서/로그에서 비밀값 패턴과 금지 키 이름을 0건으로 확인한다.

### 8.2 업스트림 템플릿의 외부 CDN 문제와 해결

§0에서 확인한 대로 업스트림 템플릿은 다음 원격 리소스를 참조한다: Tailwind CDN, three.js(0.128.0·0.160.0·0.170.0), OrbitControls, KaTeX(0.16.11·0.16.8), MathJax@3, Google Fonts. 원본을 패치하지 않고 R11(외부 네트워크 0, 자체 완결형 HTML)을 만족하려면 **어댑터의 오프라인 정규화 단계**가 필요하다.

1. iw03에서 고정 버전 자산을 `modules/edulab/adapters/offline-assets/`에 준비하고 `OFFLINE_ASSETS.json`에 원본 URL, 해석 버전, 로컬 파일, SHA-256, 라이선스·고지 파일을 기록한다. 설치는 구현 준비 단계에서만 하며 생성 HTML에는 로컬 자산만 들어간다.
2. 상태 확인 결과:
   - URL에 버전이 명시된 것: `three@0.128.0`, `three@0.160.0`, `three@0.170.0`, `katex@0.16.8`, `katex@0.16.11`, `lesson/package.json`의 `katex 0.16.9`·폰트 패키지 버전들. **해시·라이선스 원문은 iw03에서 실제 파일로 기록(TBD).**
   - 버전이 고정되지 않은 URL: `https://cdn.tailwindcss.com`(버전 미표기), `mathjax@3`(메이저만), Google Fonts CSS/폰트(버전 없음). **해석 버전·해시·라이선스는 TBD이며, iw03에서 정확한 배포 버전을 고정해 manifest에 기록하기 전에는 preflight FAIL로 막는다.** 지어낸 버전·해시를 쓰지 않는다.
3. `offline.mjs`는 업스트림 생성기가 만든 HTML의 원격 `<script src>`, `<link href>`, CSS `url(...)`, `@import`, `importmap` 원격 URL을 `OFFLINE_ASSETS.json` 항목으로 치환하고, JS/CSS/폰트를 HTML 안에 인라인(`<script>`, `<style>`, `data:` URI)한다. 매핑에 없는 원격 URL이 하나라도 있으면 `E_EDULAB_EXTERNAL_RESOURCE`로 FAIL하고 파일을 내보내지 않는다.
4. 정규화 후 정적 검증: (a) `<script src>`, `<link href>`, `<img src>`, `@import`, CSS `url(http...)` 등 원격 리소스 참조 0, (b) `fetch(`, `XMLHttpRequest`, `WebSocket`, `navigator.sendBeacon` 실행 호출 0(번들 라이브러리 내부 문자열은 오프라인 번들 생성 시 확인; 정적 검사는 실제 활성 리소스 URL 위주), (c) `http://www.w3.org/2000/svg`·`http://www.w3.org/1999/xlink` XML 네임스페이스만 허용, (d) 남은 템플릿 자리표시자(`{{...}}`, `@@TITLE@@`, `/*@@...@@*/`) 0, (e) 외부 API 키/금지 문자열 0.
5. 런타임 검증은 E2E에서 Playwright로 네트워크 요청을 가로채 외부 오리진 요청 0건을 확인한다(로컬 `file://`/`127.0.0.1`만 허용). 정적 검증만으로 통과를 주장하지 않는다.

### 8.3 `edu-math-video/lesson` preview 오프라인 자산

- 업스트림 `lesson/build.mjs`는 `node_modules`에서 KaTeX·폰트를 `file://`로 참조하고 TTS 모듈을 import하므로 vendor에서 제외한다(§4). study 소유 `lesson-preview/build.mjs`는 같은 시각 결과를 내기 위해 `OFFLINE_ASSETS.json`에 고정된 KaTeX 및 폰트 자산을 HTML에 인라인한다.
- `lesson/package.json`에 기록된 버전(예: `katex 0.16.9`, 폰트 5종)을 후보로 하되 실제 파일 해시·라이선스는 iw03에서 확인해 기록한다. `playwright 1.48.2`는 브라우저 검사에만 쓰이며 어댑터 런타임 의존이 아니다.

### 8.4 `video-preview` 입력 스키마 경계

`references/edulab/preview-schema.md`가 정본이다. 허용: `meta`의 `title`·`grade`·`topic`·`style`·`problem`·`answer`(표시용), `intro[]`의 `show`/`say`, `figure`, `scenes[]`의 `title`/`short`/`goal`/`beats[]`(`say`, `do[]`), `style`은 `chalk|lab|whiteboard|notebook`. 금지(TTS/영상 필드): `meta.tts`, `meta.speechRate`, `--tts`, `speak` 외 오디오·TTS 설정, `render`/`video` 관련 필드. 알 수 없는 필드는 조용히 버리지 않고 `E_EDULAB_EXCLUDED_FIELD` 또는 `E_EDULAB_ARGS`로 거부한다.

---

## 9. 검증 설계: 정적·smoke·E2E·음성 테스트

### 9.1 `check-skill.mjs --edulab` (I3 대응)

`skills/study/scripts/check-skill.mjs --edulab [--root <dir>]`가 검사한다. exit 0 + `EDULAB=PASS` + 각 카운트 0일 때만 통과.

1. `vendor/edulab/LICENSE`, `NOTICE`, `UPSTREAM.md`, `HASHES.json` 존재.
2. `UPSTREAM.md` front matter 고정 필드가 §2.2 값과 일치(`upstream_commit`, `license_spdx: Apache-2.0`, `vendor_modified: false`, `hash_manifest: HASHES.json`, 5개 `included_modules`).
3. `LICENSE`에 Apache License Version 2.0 텍스트, `NOTICE`에 `Copyright 2026 WY (@akokoi1)`와 저장소 URL 존재.
4. `HASHES.json` 스키마·50개 파일 존재·SHA-256 일치, 추가 파일 0, 5개 모듈 디렉터리 존재.
5. 금지 참조(§4.2) 스캔: vendor·`modules/edulab/**`·`references/edulab/**`·smoke 스크립트·생성 예제에서 0건. `edu-math-video/lesson`에서 `scripts/`, `test/`, `player.js`, `lesson-schema.md` 부재 확인.
6. `modules/edulab/manifest.json` 존재·§7.2 필수 필드·5개 모듈 ID·vendor 경로 연결.
7. `modules/edulab/MODULE.md` 5개 H2 계약.
8. `OFFLINE_ASSETS.json` 존재, 모든 항목에 `version`, `sha256`, `license`, `license_file`이 채워져 있고 TBD 없음.
9. study 파일 트리에서 `.env`·업스트림 비밀값 패턴 0건.

### 9.2 `check-edulab-smoke.mjs` (I4 대응, Node 내장 모듈만)

`node skills/study/scripts/check-edulab-smoke.mjs [--out <dir>] [--log <path>] [--root <dir>] [--only <moduleId>]`

- 기본 실행: `preflight` → 5개 모듈 샘플을 임시/지정 출력 디렉터리에 실제 생성 → 각 HTML 정적 검증 → 결과 JSON을 stdout과 `--log`(있으면)에 기록. 하나라도 실패하면 exit≠0.
- 샘플:
  1. `math-book`: `vendor/.../edu-math-book/examples/solid_prism.js` → `math-book-solid_prism.html`
  2. `solid-geometry`: preset `cube` → `solid-geometry-cube.html`
  3. `analytic-geometry`: preset `ellipse_dot_range` → `analytic-geometry-ellipse-dot-range.html`
  4. `chem-reaction`: preset `combustion_ch4` → `chem-reaction-combustion-ch4.html`
  5. `video-preview`: `vendor/.../edu-math-video/lesson/examples/prism-de/lesson.json` → `video-preview-prism-de.html`
- 각 샘플 검사: 파일 존재·크기>0·`<!doctype html`/`<html` 포함·금지 문자열 0·원격 리소스 URL 0·템플릿 자리표시자 0·`outPath`가 `allowedRoot` 안.
- 추가 자체 검사: 가능한 경우 업스트림 커널 self-check 실행(`python lib/geometry_kernel.py`, `python lib/analytic_kernel.py`, `python lib/reaction_kernel.py`; 출력 첫 실패에서 FAIL)하고 결과를 로그에 `kernel_self_check=PASS`로 기록. `math-book`은 선택적으로 업스트림 `scripts/check.mjs`(Playwright 있음) 결과를 로그에 남긴다. Playwright 미설치 환경에서는 smoke 기본 PASS를 막지 않되 `browser_check=SKIPPED_NO_PLAYWRIGHT`로 정직하게 기록한다(I7/I13 E2E는 별도로 브라우저 검사 필수).
- 로그 형식(JSON Lines 또는 요약 JSON): `{ "moduleId", "sample", "outputPath", "sha256", "checks": {...}, "status": "PASS"|"FAIL", "error": null|{code,message} }`. 민감정보·API 키 값 기록 금지.
- `examples/edulab/smoke-cases.json`이 위 5개 입력을 기계 판독 가능하게 나열하고 스크립트가 이를 읽는다.

### 9.3 E2E 시나리오 연결 (w06/I13)

- `edulab-math-book`: `math-book` 어댑터로 `solid_prism.js` 샘플 생성 → 정적 검증 + 가능하면 업스트림 `math-book/scripts/check.mjs` 실행 로그 → 결과 로그 `.opencode/state/<run>/logs/edulab-math-book.log`.
- `edulab-geometry`: `solid-geometry`(cube)와 `analytic-geometry`(ellipse_dot_range) 생성·검증 → `.opencode/state/<run>/logs/edulab-geometry.log`.
- `edulab-chem`: `chem-reaction`(combustion_ch4) 생성·커널 self-check·검증 → `.opencode/state/<run>/logs/edulab-chem.log`.
- `video-preview` 샘플도 `check-edulab-smoke`에서 검증하고 E2E 로그에 포함.
- E2E는 Playwright로 외부 요청 0건·콘솔 에러 0건을 확인한다. `check.mjs` 로그가 없는 모듈은 생성 HTML 경로·`check-edulab-smoke`의 `outputValidator` 로그로 대체하며, 로그 원문에 assertion·`EXIT_CODE=0`·`FAIL 0`이 있어야 한다.
- R6 assertion 후보: `license_notice_upstream_present`, `five_keyless_modules_present`, `key_tts_asr_mp4_refs_zero`, `vendor_hashes_manifest`, `samples_generated_and_checked`, `offline_external_requests_zero`.

### 9.4 음성 테스트(falsification) — I16 대응

`scripts/test-negative-cases.mjs`는 **복사한 임시 study 루트**에서 아래 fixture를 만들어 해당 검사기가 실제 FAIL(exit≠0 + 기대 코드)하는지 확인한다. 실제 `vendor/edulab`는 변형하지 않는다.

| ID | 고장 fixture | 기대 결과 |
|---|---|---|
| NEG-EDU-01 | temp vendor 파일에 `GLM_API_KEY` 또는 `import './tts.mjs'` 추가 | `--edulab` FAIL + `PROHIBITED_REF` |
| NEG-EDU-02 | vendor 파일 1개를 1바이트 변조 | `--edulab` FAIL + 해시 불일치 |
| NEG-EDU-03 | `NOTICE` 삭제 또는 `UPSTREAM.md`의 `upstream_commit` 변경 | `--edulab` FAIL + `E_EDULAB_LICENSE_UPSTREAM` |
| NEG-EDU-04 | `edu-math-video/lesson`에 `scripts/tts.mjs` 또는 `engine/player.js` 추가 | `--edulab` FAIL + `PROHIBITED_REF`/`EXCLUDED_FILE` |
| NEG-EDU-05 | temp 생성 HTML에 `https://cdn.jsdelivr.net/...` `<script src>` 삽입 | smoke/output validator FAIL + `E_EDULAB_EXTERNAL_RESOURCE` |
| NEG-EDU-06 | `edu-chem-reaction/` 디렉터리 제거 | `--edulab` FAIL + `FIVE_MODULES_MISSING` |
| NEG-EDU-07 | `OFFLINE_ASSETS.json` 항목의 `version`/`sha256`을 TBD/불일치로 변경 | preflight/smoke FAIL + `E_EDULAB_OFFLINE_ASSET` |
| NEG-EDU-08 | `lesson.json`에 `meta.tts:"doubao"` 추가 | `video-preview` render FAIL + `E_EDULAB_EXCLUDED_FIELD` |
| NEG-EDU-09 | temp PATH에서 python을 찾지 못하게 하고 preflight 실행 | `E_EDULAB_DEP_MISSING` (생성 시도 없음) |

하나라도 기대 FAIL이 나오지 않으면 음성 테스트 전체 FAIL이다.

---

## 10. TBD / 미확인 항목 (지어내지 않음)

| 항목 | 현재 상태 | 확정 시점·방법 |
|---|---|---|
| `HASHES.json` 50개 파일의 SHA-256·바이트 수 | TBD | iw03에서 고정 SHA 임시 clone 파일로 계산해 기록 |
| 오프라인 자산(three 0.128.0/0.160.0/0.170.0, KaTeX 0.16.8/0.16.11/0.16.9, OrbitControls, MathJax, Tailwind, 폰트)의 실제 파일 해시·해석 버전·라이선스 원문 | TBD | iw03에서 실제 배포 파일 수령 후 기록. `cdn.tailwindcss.com`·`mathjax@3`·Google Fonts는 버전 미고정이므로 반드시 고정 |
| `examples/edulab/smoke-cases.json` 세부 형식 | 설계만 됨 | iw03/iw07에서 5개 샘플 입력 경로와 함께 작성 |
| 최종 출력 파일명·토픽 디렉터리 결합 규칙 | 확정: `visual/edulab/<moduleId>-<slug>.html` | `04-visual-core.md` §9, `05-step-answer-ux.md` §4.1, `07-migration-install-risk.md` §1.3 |
| 실제 smoke/E2E 실행 결과 | 미실행(설계 단계) | Run 2 iw03→iw07 |

---

## 11. D5·D9 충족 요약

- 포함 5개 모듈과 어댑터 ID·입력·실행 경로를 §3.1에 명시.
- 제외 TTS/ASR/MP4/영상·키 기능과 파일 목록·스캔 규칙을 §4에 명시.
- Apache-2.0 `LICENSE`·`NOTICE` 원문 보존, 저작권 고지, third-party 오프라인 자산 고지를 §5에 명시.
- `UPSTREAM.md` 고정 필드(repo URL·commit SHA·package version·license·포함/제외·수정 여부·hash manifest)를 §2.2에 명시.
- `HASHES.json` 50개 파일 해시 manifest schema·검증·무결성 실패 조건을 §6에 명시.
- `modules/edulab/adapters/` 공개 API·입출력·오류 코드·원자적 쓰기·경로 traversal 방지·vendor 무수정을 §7에 명시.
- 의존성(Node/Python/sympy/RDKit 선택/Playwright 선택/오프라인 자산) 사전 점검, 키 미사용, CDN 오프라인 정규화, 런타임 외부 요청 0 검증을 §8·§9에 명시.
- smoke 5샘플·정적 검사·`--edulab`·E2E 로그 경로·음성 fixture 9종을 §9에 명시.
