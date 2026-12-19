# edulab 업스트림 요약 (study 연결용)

이 문서는 `skills/study/vendor/edulab/`의 원본 메타데이터와 검증 규칙을 요약한다.
정본은 `vendor/edulab/UPSTREAM.md`, `vendor/edulab/HASHES.json`,
`vendor/edulab/LICENSE`, `vendor/edulab/NOTICE`다.

## 고정 값

- 업스트림: `https://github.com/wy51ai/edulab`
- commit: `7951cb04bb8a5ea8586ccc640c8b569dc68135e5`
- package version: `0.1.8`
- 라이선스: `Apache-2.0` (LICENSE 원문 + NOTICE 원문 보존)
- vendor 모드: `verbatim-subset`, `vendor_modified: false`
- 해시 manifest: 50개 파일(업스트림 48 + `LICENSE` + `NOTICE`), SHA-256/바이트 수 기록.
  `UPSTREAM.md`와 `HASHES.json`은 자기 참조 방지를 위해 해시 대상에서 제외한다.

## 포함 모듈 (어댑터 ID)

| 어댑터 ID | 업스트림 경로 | 입력 | 샘플 |
|---|---|---|---|
| `math-book` | `vendor/edulab/skills/edu-math-book` | `lesson.js` | `examples/solid_prism.js` |
| `solid-geometry` | `vendor/edulab/skills/edu-solid-geometry` | `preset` (`pyramid`/`cube`/`box`/`random`) + 선택 `seed` | `cube` |
| `analytic-geometry` | `vendor/edulab/skills/edu-analytic-geometry` | `preset` 6종 | `ellipse_dot_range` |
| `chem-reaction` | `vendor/edulab/skills/edu-chem-reaction` | `preset` 6종 또는 `random` + `seed` | `combustion_ch4` |
| `video-preview` | `vendor/edulab/skills/edu-math-video/lesson` (preview 부분집합) | `lesson.json` | `examples/prism-de/lesson.json` |

- `math-book`은 항상 `--no-intro`로 실행하고 `assets/intro/**`를 사용하지 않는다.
- `video-preview`는 업스트림 `engine/player.js` 대신 study 소유
  `modules/edulab/adapters/lesson-preview/`의 무음 preview를 사용한다. vendor 원본은
  패치하지 않는다.

## 제외 범위

- 음성 합성·음성 인식·동영상 내보내기·음성/동영상 생성 기능과 관련 키·설정·스크립트는
  vendor에 넣지 않는다.
- 업스트림 `edu-chem-video`, `edu-physics-video`, `edu-math-video`의 비-preview 부분은
  포함하지 않는다.
- `edu-math-video/lesson`에서 `scripts/**`, `test/**`, `package.json`,
  `package-lock.json`, `measure2.mjs`, `reference/lesson-schema.md`,
  `engine/player.js`를 제외한다.

## 검증 포인터

- 정적 검사: `node skills/study/scripts/check-skill.mjs --edulab`
  (`vendor_modified: false`, front matter 고정 필드, LICENSE/NOTICE, 50개 해시 일치,
  추가 파일 0, 5개 모듈 디렉터리, 금지 참조 0건)
- smoke: `node skills/study/scripts/check-edulab-smoke.mjs`
  (preflight → 5개 샘플 생성 → 정적 검증 → 로그)
- 어댑터 계약: `references/edulab/adapter-contract.md`
- video-preview 입력 경계: `references/edulab/preview-schema.md`
