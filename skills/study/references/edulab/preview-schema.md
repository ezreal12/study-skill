# video-preview 입력 스키마 (`lesson.json`)

`video-preview` 어댑터는 업스트림 `edu-math-video/lesson`의 `lesson.json` 중 **보드
preview에 필요한 필드만** 통과시킨다. 이 문서가 입력 경계의 정본이다.

## 허용 필드

- `meta`: `title`, `grade`, `topic`, `style`, `problem`, `answer`(표시용)
- `intro[]`: `show`, `say`
- `figure`: 도형 정의 객체(엔진이 이해하는 선언적 필드만)
- `scenes[]`: `title`, `short`, `goal`, `beats[]`
  - `beats[]`: `say`, `do[]`
- `style`: `chalk`, `lab`, `whiteboard`, `notebook` 중 하나

`say` 필드는 표시용 자막 텍스트로만 허용하며, 오디오나 음성 파일을 생성하지 않는다.

## 금지 필드

다음 의미의 필드는 preview에 포함할 수 없다.

- 메타의 음성 합성·말하기 속도 설정 필드
- 음성 합성·음성 인식·오디오 설정 필드
- 동영상 렌더·내보내기·프레임 추출 관련 필드
- 그 밖에 오디오·동영상 생성 파이프라인을 암시하는 모든 필드

금지 필드가 하나라도 있으면 `E_EDULAB_EXCLUDED_FIELD`로 실패한다. 알 수 없는 필드는
조용히 버리지 않고 `E_EDULAB_EXCLUDED_FIELD` 또는 `E_EDULAB_ARGS`로 거부한다.

## 동작·출력 규칙

- study 소유 `modules/edulab/adapters/lesson-preview/build.mjs`가 `intro`와
  `scenes[].beats[]`에서 결정적(deterministic) timeline을 만든다. 각 beat 시간은
  텍스트 길이 기반 고정 추정치이며 외부 미디어 타임스탬프를 쓰지 않는다.
- preview 플레이어는 `page.html`이 요구하는 `SV.boot`, `SV.seek`, `SV.state`,
  `SV.preview`(검사용 `SV.report`)를 구현한다. `SV.preview`는 재생/정지·단계 이동·
  스타일 선택만 제공하며 오디오 요소를 요구하지 않는다.
- 외부 URL·`fetch`·XHR·WebSocket·`sendBeacon`을 쓰지 않는다.
- 오디오·자막 파일을 생성하지 않는다. preview HTML은 자체 완결형이어야 한다.
- 벤더 엔진(`engine/core.js`, `engine/figure.js`, `engine/themes.js`,
  `engine/themes.css`, `engine/page.html`)을 수정하지 않고 study 소유 플레이어·
  타임라인·인라인 자산을 주입한다.
