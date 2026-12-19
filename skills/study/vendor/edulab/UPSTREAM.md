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

# vendor/edulab 업스트림 고정 기록

이 디렉터리는 `wy51ai/edulab` 원본의 **수정 없는 부분집합(verbatim-subset)** 이다.
study 연결 코드는 `modules/edulab/adapters/`에만 두며, 이 디렉터리의 파일을 패치하지 않는다.

## 고정 정보

- 저장소 URL: `https://github.com/wy51ai/edulab`
- 고정 commit SHA: `7951cb04bb8a5ea8586ccc640c8b569dc68135e5`
- 업스트림 package version: `0.1.8`
- 라이선스: `Apache-2.0`
- 확인일: 2026-12-16
- `master` 브랜치는 참고용이며 정본은 위 commit SHA다. `HASHES.json`의
  `upstreamCommit`과 이 문서의 `upstream_commit`이 일치해야 한다.
- 해시 대상: 아래 포함 목록의 업스트림 파일 48개 + `LICENSE` + `NOTICE` = 50개.
  `UPSTREAM.md`, `HASHES.json`은 연구 작성 메타파일이므로 해시 대상에서 제외한다.

## 포함 목록

선택한 5개 모듈과 파일 범위:

- `skills/edu-math-book/` 17개 파일: `SKILL.md`, `scripts/generate.py`,
  `scripts/check.mjs`, `template/`, `examples/`, `references/`
  (`assets/intro/**`는 제외)
- `skills/edu-solid-geometry/` 7개 파일: `SKILL.md`, `scripts/generate.py`,
  `lib/`, `template/lesson.html`, `references/`
- `skills/edu-analytic-geometry/` 7개 파일: `SKILL.md`, `scripts/generate.py`,
  `lib/`, `template/board.html`, `references/`
- `skills/edu-chem-reaction/` 7개 파일: `SKILL.md`, `scripts/generate.py`,
  `lib/`, `template/reaction.html`, `references/`
- `skills/edu-math-video/lesson/` 10개 파일(보드 preview 부분집합):
  `engine/core.js`, `engine/figure.js`, `engine/themes.js`, `engine/themes.css`,
  `engine/page.html`, `examples/parabola/lesson.json`,
  `examples/prism-de/lesson.json`, `examples/triangle/lesson.json`,
  `reference/figures.md`, `reference/teaching-guide.md`

`edu-math-video/lesson`은 전체 모듈이 아니라 **preview 부분집합**이다.

## 제외 목록

이 디렉터리에 넣지 않은 기능·파일:

- 음성 합성 기능과 관련 키/설정, 음성 인식 기능, 동영상 내보내기 및 음성·동영상
  생성 변환기(외부 온라인 음성 의존 포함) 전체를 제외했다.
- 업스트림의 `skills/edu-chem-video/`, `skills/edu-physics-video/`,
  `skills/edu-math-video/`의 `SKILL.md`, `template/`, `scripts/`, `shared/`,
  `reference/`(음성 설정 문서 포함) 전체를 제외했다.
- `skills/edu-math-video/lesson/`에서 제외한 파일: `scripts/**`, `test/**`,
  `package.json`, `package-lock.json`, `measure2.mjs`,
  `reference/lesson-schema.md`, `engine/player.js`.
- `skills/edu-math-book/assets/intro/**`(교실 도입 자산)와 `--intro` 모드를
  제외했다. 어댑터는 항상 `--no-intro`만 사용한다.
- `.env`, API 키 설정 파일, 외부 온라인 미디어 의존은 포함하지 않는다.

## 수정 여부

- `vendor_modified: false`
- `modifications: []`
- 업스트림 원본 파일을 패치하지 않는다. 해시가 하나라도 어긋나면 검사 실패다.
- study 연결은 `modules/edulab/adapters/`가 입출력 경로만 연결한다. `engine/player.js`
  대신 study가 소유하는 무음 preview 플레이어를 사용하며, 이는 업스트림 파일의
  복사나 패치가 아니다.

## 라이선스·고지

- `LICENSE`: 업스트림 commit의 Apache License 2.0 원문을 그대로 포함했다.
- `NOTICE`: 업스트림 commit의 NOTICE 원문을 그대로 포함했다
  (`Copyright 2026 WY (@akokoi1)` 포함).
- study가 추가한 오프라인 자산의 라이선스·고지는 vendor가 아니라
  `modules/edulab/adapters/offline-assets/THIRD_PARTY_NOTICES.md`와
  `OFFLINE_ASSETS.json`에 분리 기록한다.

## 검증

- `node skills/study/scripts/check-skill.mjs --edulab`:
  LICENSE/NOTICE/UPSTREAM/HASHES 존재, 고정 front matter 일치, 해시 50개 일치,
  추가 파일 0, 5개 모듈 디렉터리 존재, 금지 파일·참조 0건을 검사한다.
- `node skills/study/scripts/check-edulab-smoke.mjs`: 5개 모듈 샘플 생성과
  정적 검증을 수행한다.
- 해시 불일치, 파일 추가·누락, 고정 필드 변경이 하나라도 있으면 실패한다.
