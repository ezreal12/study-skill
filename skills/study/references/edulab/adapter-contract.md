# edulab 어댑터 계약 (modules/edulab/adapters)

정본 설계: `docs/design/study-visual-modules/03-edulab-integration.md` §7~§8.
어댑터는 `vendor/edulab/` 원본을 **읽기만** 하고 패치하지 않는다. study 연결은
`modules/edulab/adapters/`와 이 문서로 분리한다.

## 공개 API (ESM, Node 내장 모듈만)

```js
// modules/edulab/adapters/index.mjs
export function listModules(): ModuleDescriptor[]

export function preflight(options?: {
  modules?: ModuleId[],        // 생략 시 5개 전부
  requireSympy?: boolean,      // 기본 true (Python 모듈 4개)
  requireBrowser?: boolean,    // 기본 false; E2E에서만 true
  root?: string                // 기본: skills/study (음성 fixture용 임시 루트 허용)
}): PreflightReport

export async function render(request: {
  moduleId: "math-book" | "solid-geometry" | "analytic-geometry" | "chem-reaction" | "video-preview",
  inputPath?: string,          // math-book: lesson.js, video-preview: lesson.json
  preset?: string,             // geometry/chem
  seed?: number,               // solid-geometry/chem random
  lessonId?: string,           // 출력 파일명 안전 slug(선택)
  outPath: string,             // Study가 지정한 출력 HTML 경로
  allowedRoot: string,         // outPath가 이 디렉터리 안이어야 함(traversal 방지)
  root?: string                // 테스트용 skills/study 대체 루트
}): Promise<RenderResult>
```

- `listModules()`: 5개 `ModuleDescriptor`(`id`, `vendorPath`, `inputKinds`,
  `requiredDeps`, `offlineAssets`, `excluded`)를 반환한다.
- `preflight()`: `{ ok, checks: [{id, status:"PASS"|"FAIL"|"WARN", detail}],
  errors: [{code, message, path?}], counts }`를 반환한다. `ok=false`이면 `render()`는
  즉시 실패한다.
- `render()` 성공 반환: `ok`, `moduleId`, `outputPath`, `bytes`, `sha256`,
  `vendorCommit`, `offline`(`inlined[]`, `externalResourceRefs: 0`),
  `checks`(`vendorHashes`, `prohibitedRefs: 0`, `offlineAssets`, `outputValidator`),
  `warnings[]`.
- 실패 시 stdout에 `{ok:false,error:{code,message,...}}` JSON을 쓰고 exit code:
  `2` 인자 오류, `3` 의존성/런타임 누락, `4` vendor 해시·라이선스·고정 필드 불일치,
  `5` 업스트림 생성 실패, `6` 금지 참조/금지 입력 필드, `7` 오프라인 자산·외부 리소스
  검증 실패, `8` 출력 경로 위반.

## 오류 코드

`E_EDULAB_ARGS`, `E_EDULAB_DEP_MISSING`, `E_EDULAB_VENDOR_INTEGRITY`,
`E_EDULAB_LICENSE_UPSTREAM`, `E_EDULAB_PROHIBITED_REF`, `E_EDULAB_EXCLUDED_FIELD`,
`E_EDULAB_OFFLINE_ASSET`, `E_EDULAB_EXTERNAL_RESOURCE`, `E_EDULAB_OUT_PATH`.

## 모듈별 입력·실행 규칙

- `math-book`: `inputPath`는 `.js` 파일이며 `const LESSON =` 또는 `var`/`let LESSON =`을
  포함해야 한다. 항상 `--no-intro`를 추가하고 `--intro` 요청은 `E_EDULAB_ARGS`로
  거부한다. 출력 HTML은 템플릿의 원격 링크를 오프라인 정규화한다.
- `solid-geometry`: `preset`은 `pyramid|cube|box|random`만 허용. `seed`는 `random`일
  때만 정수 0..2^31-1. 그 외는 `E_EDULAB_ARGS`.
- `analytic-geometry`: `preset`은 `ellipse_dot_range`, `ellipse_chord_range`,
  `ellipse_area_max`, `ellipse_slopeprod_const`, `parabola_dot_const`,
  `hyperbola_ecc_range` 6종만 허용. `random` 미지원.
- `chem-reaction`: `preset`은 `combustion_ch4`, `combustion_h2`, `electrolysis_water`,
  `redox_na_cl2`, `esterification`, `glucose_combustion` 또는 `random`+`seed`.
- `video-preview`: `inputPath`는 `lesson.json`이며 `references/edulab/preview-schema.md`의
  preview 허용 필드만 통과시킨다. 금지 입력 필드는 `E_EDULAB_EXCLUDED_FIELD`로 거부한다.
  오디오·자막 파일을 생성하지 않는다. preview HTML은 스타일 전환·단계 이동·
  재생/정지를 제공하는 무음 보드여야 한다.

## 원자적 쓰기·경로 안전

- 어댑터는 임시 디렉터리에 업스트림 생성물을 만들고 오프라인 정규화·검증 후
  임시 파일 rename으로 `outPath`를 만든다. 실패 시 임시물을 정리하고 `outPath`를
  남기지 않는다.
- `outPath`는 `allowedRoot` 기준 `path.relative`가 `..`로 시작하지 않아야 하며,
  절대 경로 탈출·심볼릭 링크 탈출을 거부한다(`E_EDULAB_OUT_PATH`).
- 최종 출력 경로 규칙: `<topic>/visual/edulab/<moduleId>-<slug>.html`.
- 어댑터는 vendor 파일을 쓰지 않고 읽기만 한다. vendor 경로를 바꾸거나 파일을
  패치하지 않는다. 호출자가 `allowedRoot`를 `~/.study/<topic>/visual/`(또는 smoke 임시
  디렉터리)로 지정한다.

## 의존성·키·네트워크 사전 점검

| 점검 | 필수/선택 | 실패 동작 |
|---|---|---|
| Node.js >= 18 (`process.versions.node`) | 필수 | `E_EDULAB_DEP_MISSING` |
| Python 3 (`EDULAB_PYTHON` → `python3` → `python` 탐색) | Python 모듈 4개에서 필수 | `E_EDULAB_DEP_MISSING`; 자동 설치 금지 |
| `python -c "import sympy"` | Python 모듈 4개에서 필수 | `E_EDULAB_DEP_MISSING`; 설치 안내만 출력 |
| RDKit | chem에서 선택(없어도 PASS, `rdkit_available=false`) | 경고만; 자동 설치 금지 |
| Playwright/Chrome | `requireBrowser:true`인 E2E에서만 필수 | E2E 단계에서 `E_EDULAB_DEP_MISSING` |
| 오프라인 자산 manifest | 필수 | `E_EDULAB_OFFLINE_ASSET`; TBD/unresolved 있으면 FAIL |
| vendor 라이선스·UPSTREAM·HASHES | 필수 | `E_EDULAB_LICENSE_UPSTREAM` / `E_EDULAB_VENDOR_INTEGRITY` |

**Python/sympy 예외 문구(07 §4 R-03와 동일):** study 자체 스크립트(`check-skill`,
`check-edulab-smoke`, 어댑터 오케스트레이션)는 Node 내장 모듈만 쓴다. edulab 업스트림
생성기는 원본 그대로 **Python 3 + `sympy`**(chem은 RDKit 선택)를 요구하는 사전 점검
대상 외부 런타임 예외다. **새 npm 패키지 설치·자동 `pip install`은 금지한다.**
의존성이 없으면 `E_EDULAB_DEP_MISSING` FAIL이며 업스트림 생성을 시도하지 않는다.

- `preflight`는 환경변수 값을 출력하지 않는다. 금지된 API 키 변수는 환경에 있어도
  읽지 않고 HTML·로그·JSON에 넣지 않는다.
- 생성 HTML은 자체 완결형이며 외부 CDN·외부 요청 0건이어야 한다. 매핑에 없는 원격 URL은
  `E_EDULAB_EXTERNAL_RESOURCE`로 실패하고 파일을 내보내지 않는다.
- study 파일 트리에서 `.env`·비밀값 패턴·금지 참조는 0건이어야 한다.
