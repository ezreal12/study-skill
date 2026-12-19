# Android 구현 조사 (스트림 7)

조사일: 2026-11-21
수집 방식: `curl.exe`로 응답 코드 확인(아래 각 항목에 표기). 본문 확인이 필요한 문서는 원문 URL을 리더 프록시(r.jina.ai)로 1회 더 요청해 텍스트만 읽었다. 링크는 모두 원문이다.
표기 원칙: 각 항목에는 **공식 문서 링크**와 **문서에서 읽은 사실**만 적었다. 문서에 없는 내용, 읽지 못한 문서의 내용은 `미확인`으로 표기했다. 버전·수치는 문서에 적힌 값만 옮겼다. 효능·평가 표현은 쓰지 않았다.

---

## 1. Kotlin+Compose / Flutter / PWA 공식 문서

### 1-1. Jetpack Compose (Kotlin)

- **공식 문서**: https://developer.android.com/compose (확인 200)
- **문서 표제**: "Jetpack Compose UI App Development Toolkit - Android Developers"

문서에서 읽은 사실
- Compose로 "phones, tablets, foldables, ChromeOS, parked car displays, XR 2D, Wear OS"용 앱을 만든다고 명시.
- 화면 크기·방향 대응에는 "Compose Material 3 Adaptive" 레이아웃을 쓰라고 안내.
- 기존 View 기반 UI와 섞는 방법으로 "View interop"(상호운용 API) 문서를 제시.
- Android Studio의 Compose 도구(미리보기 등)는 "Tools" 문서로 분리.
- 문서 하단에 Compose를 쓴 앱 사례로 Airbnb, Lyft, Reddit, Disney+ Hotstar, Square, Twitter, SoundCloud, Dropbox, MyFitnessPal, Booking.com, Swiggy, Grab, ZEPETO, Adidas, Expedia, Bumble, Mercari, BeReal, Plex, Zalando, Pocket Casts, Monzo 등이 나열됨(각 앱의 Play 스토어 링크 제공).

문서상 제약
- 문서는 API·성능 제약을 이 페이지에서 수치로 제시하지 않는다(세부는 하위 문서로 위임). 하위 문서의 수치는 미확인.

### 1-2. Flutter

- **공식 문서**: https://docs.flutter.dev/ (확인 200)
- **문서 표제**: "Flutter documentation"

문서에서 읽은 사실
- "multiplatform apps from a single codebase"를 전면에 표시. 설치 안내(`/install/with-vs-code`)와 학습 경로(`/learn/pathway`)를 별도 문서로 제공.
- Android 개발자용 문서가 별도로 존재: https://docs.flutter.dev/flutter-for/android-devs
- 레이아웃 모델을 "Constraints flow down. Sizes flow up. Parents set positions"로 요약해 제시.
- UI의 기본 구성 단위를 widget으로 정의(용어집 링크 제공).
- 페이지 하단 표기: "the documentation on this site reflects Flutter 3.50", 페이지 최종 갱신 2026-11-17.

문서상 제약
- 이 랜딩 페이지에는 플랫폼별 기능 격차·성능 수치가 없다. 해당 내용은 미확인.

### 1-3. PWA (Progressive Web App)

- **공식 문서**: https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps (확인 200), 학습 가이드 https://web.dev/learn/pwa (확인 200)
- **문서 표제**: "Progressive web apps | MDN"

문서에서 읽은 사실
- 설치 가능성(installable)이 PWA의 정의적 특징 중 하나로, 설치 후에는 플랫폼 전용 앱처럼 OS에서 직접 실행된다고 서술.
- 오프라인 동작은 Service Worker + `Cache`(HTTP 응답 영구 저장), `FetchEvent`(요청 가로채기)로 구현한다고 명시.
- 백그라운드 작업 API로 Background Synchronization, Web Periodic Background Synchronization, Background Fetch를 제시.
- 알림은 Notifications API(OS 수준 표시), 저장은 IndexedDB(구조화 데이터·파일) 사용을 안내.
- Web app manifest로 아이콘·색상·표시 모드 등을 정의.

문서상 제약
- 문서는 브라우저별 지원 범위를 이 개요 페이지에서 표로 제시하지 않는다(세부 지원표는 미확인).
- Android 앱 안에서 웹 콘텐츠를 띄우는 경우의 제약은 아래 2항의 WebView 문서에 적혀 있다.

---

## 2. 마크다운 + 수식 렌더링: 구현 방식과 한계

### 2-1. 렌더링 엔진 문서

- **KaTeX**: https://katex.org/docs/supported (확인 200) — "Supported Functions"
  - 문서에서 읽은 사실: 지원 TeX 함수를 논리 그룹(Accents, Delimiters, Environments, Operators, Relations, Arrows, Units 등)으로 나눠 표로 제시. 알파벳순 지원/미지원 대조표는 https://katex.org/docs/support_table 로 분리.
  - 문서상 한계(명시): `{array}` 환경은 `\cline`과 `\multicolumn`을 아직 지원하지 않는다. 원시 HTML 계열 명령(`\href`, `\url`, `\includegraphics`, `\html*`)은 신뢰할 수 없는 입력에 위험하므로 기본 비활성이며, 쓰려면 `trust: true` 옵션이 필요하다. `strict: true`에서는 display math의 강제 줄바꿈(`\\`)을 무시한다.
  - 자동 렌더 확장(auto-render)은 `$$…$$` 같은 구분자 밖의 일부 환경(equation, align, gather, alignat, CD)도 display 모드로 렌더한다고 명시.
- **MathJax**: https://www.mathjax.org/ (확인 200) — 이번 조사에서 본문을 읽지 않아 세부 기능·버전은 미확인.
- **Markwon**(Android 마크다운 라이브러리): https://github.com/noties/Markwon (확인 200) — 본문 미열람, 수식 지원 여부 미확인.

### 2-2. Android에서의 구현 경로

- **WebView 경로**: https://developer.android.com/develop/ui/views/layout/webapps/webview (확인 200) — "Build web apps in WebView"
  - 문서에서 읽은 사실
    - `WebView`는 `View`의 확장으로, 활동 레이아웃 안에 웹 페이지를 표시한다. 주소창·탐색 버튼 같은 완전한 브라우저 기능은 포함하지 않는다("All WebView does, by default, is show a web page").
    - HTML 문자열을 `loadData()`로, 원격 페이지를 `loadUrl()`로 로드한다. 인터넷 접근에는 `INTERNET` 권한이 필요하다.
    - **JavaScript는 WebView에서 기본 비활성**이며, `WebSettings.setJavaScriptEnabled(true)`로 켜야 한다. 즉 KaTeX·MathJax 같은 JS 기반 수식 렌더러는 이 설정 없이는 동작하지 않는다.
    - 새 창 열기 요청은 기본적으로 무시된다. 팝업 차단을 위해서는 `setSupportMultipleWindows(true)`를 호출하되 `onCreateWindow`를 재정의하지 않는 방식을 권장.
    - `WebView`는 Chromium 기반 엔진과 별도 프로세스·네이티브 코드로 동작하므로 기본 메모리 사용량이 일반 Android 뷰보다 높다고 명시. 인스턴스 재사용과 적절한 파괴가 필요하다고 서술.
    - 화면 회전 등 구성 변경 시 Activity가 재생성되며 WebView도 새로 만들어진다. `saveState`/`restoreState`로 탐색 상태를 복원하고, 상태 크기 초과(`TransactionTooLargeException`)에 주의하라고 안내.
  - 문서상 한계: JS를 켜면 앱 코드와 웹 코드 사이 인터페이스(`addJavascriptInterface`)가 열리므로, 문서는 JS 브리지의 최신·보안 API 문서를 별도로 안내한다.
- **네이티브 렌더링 경로**(Compose/TextView에서 마크다운 파싱 후 Span 조립): 공식 문서에서 마크다운·수식 전용 렌더러를 확인하지 못했다 → 미확인. 서드파티 라이브러리(Markwon 등)의 기능·제약도 이번 조사에서 미확인.

### 2-3. 정리(문서 근거 범위)

| 방식 | 근거 문서 | 문서에서 확인된 제약 |
|---|---|---|
| WebView + KaTeX/MathJax | WebView 문서, KaTeX 문서 | JS 기본 비활성 → 명시적 활성 필요, 기본 메모리 사용량이 일반 뷰보다 큼, KaTeX의 `{array}` 일부 명령 미지원, 원시 HTML 기본 차단 |
| 네이티브 파서 + Span | (공식 문서 미확인) | 미확인 |

---

## 3. 백엔드 3안의 문서상 제약

### 3-1. 클라우드 API

- **문서**: https://developer.android.com/ai/gemini-nano (확인 200) — 하위 절 "When to use hybrid inference", Firebase AI Logic Hybrid API 링크 포함
- 문서에서 읽은 사실
  - 온디바이스 모델이 부적합한 경우 "hybrid inference"로 기기와 클라우드 사이에 작업을 분배하라고 안내.
  - Firebase AI Logic Hybrid API는 Gemini Nano를 쓸 수 없거나 지원되지 않는 기기에서 클라우드의 Gemini Flash/Pro로 요청을 자동 라우팅(fallback)한다고 명시.
  - 클라우드 추론 보호에는 Firebase App Check(및 Play Integrity 등 증명 제공자)를 쓰고, 민감한 시스템 프롬프트는 서버 측에 두라고 명시.
- 문서상 제약: 클라우드 경로 사용 시 App Check·증명 구성이 전제로 제시된다. 구체적 요금·할당량 수치는 이 문서에 없음(미확인).

### 3-2. 자체 서버

- **문서**: https://developer.android.com/privacy-and-security/security-config (확인 200) — "Network security configuration"
- 문서에서 읽은 사실
  - Android 9(API 28) 이상을 타깃하면 **평문(cleartext, HTTP) 트래픽이 기본 비활성**. 기본 `base-config`가 `cleartextTrafficPermitted="false"`로 제시된다.
  - API 27 이하 타깃은 평문이 기본 허용이며, 필요 시 `domain-config`에서 `cleartextTrafficPermitted="false"`로 차단.
  - 자체 서버가 사설 CA·자체 서명 인증서를 쓰면 `trust-anchors`에 `@raw` 인증서를 등록해야 한다. PEM을 쓸 경우 주석 등 PEM 외 데이터가 섞이면 안 된다.
  - 인증서 고정(pinning)은 공개키 SHA-256 해시 집합으로 하며, **백업 키를 반드시 포함**하라고 명시. 키 교체 시 앱 업데이트 없이는 연결이 끊길 수 있기 때문.
  - Certificate Transparency는 Android 16(API 36)부터 지원, Android 17(API 37)부터 기본 활성. API 35 이하에서는 사용 불가.
  - localhost 연결은 API 37부터 별도 암묵 설정이 적용되어 평문 허용·CT 미적용·핀 미적용.
- 문서상 제약: 평문 HTTP 서버는 targetSdk 28+에서 기본 차단되므로 HTTPS 또는 명시적 예외 설정이 필요하다.

### 3-3. 온디바이스

- **문서**: https://developer.android.com/ai/gemini-nano (확인 200) — "Gemini Nano"
- 문서에서 읽은 사실
  - Gemini Nano는 네트워크 연결 없이, 데이터를 클라우드로 보내지 않고 생성형 AI 기능을 제공한다고 명시.
  - 모델은 Android의 **AICore 시스템 서비스**에서 실행되며, AICore가 모델 배포·업데이트를 관리하므로 앱이 대용량 모델을 직접 내려받거나 디스크·메모리 예산을 부담하지 않는다고 서술.
  - AICore는 직접 인터넷 접근 권한이 없고, 모델 다운로드를 포함한 모든 인터넷 요청은 Private Compute Services 컴패니언 APK를 경유한다고 명시.
  - 요청별로 입출력을 격리하고 처리 후 입력·출력 기록을 저장하지 않는다고 서술.
- 문서상 제약(명시)
  - 온디바이스 제약으로 **token limits, device hardware limitations, model capability boundaries**를 직접 열거.
  - 추론 속도는 기기 하드웨어에 의존한다고 명시(네트워크 지연은 없음).
  - 기기에 Gemini Nano가 없거나 지원되지 않으면 사용할 수 없으므로, 문서는 hybrid inference를 대안으로 제시.

---

## 4. 음성인식 · OCR · 백그라운드 알림 라이브러리

### 4-1. 음성인식

- **문서 A**: https://developer.android.com/ai/gemini-nano (확인 200) → ML Kit GenAI "Speech Recognition"(Alpha) 항목
  - 문서에서 읽은 사실: 온디바이스로 "spoken audio content into text in the same language"로 전사한다고 명시. 같은 계열로 Speech Translation(실시간 타 언어 텍스트 변환), Text to Speech가 Alpha로 표기됨.
  - 문서상 제약: Alpha 단계로 표기. 지원 기기·언어 범위는 이 페이지에 없음(미확인).
- **문서 B**: https://developers.google.com/ml-kit/genai/speech-recognition/android (확인 200) — 본문 미열람, 세부 API·제약 미확인.
- **문서 C**: https://developer.android.com/reference/android/speech/SpeechRecognizer (확인 200) — 플랫폼 클래스 레퍼런스. 본문 미열람, 세부 제약 미확인.

### 4-2. OCR (텍스트 인식)

- **문서**: https://developers.google.com/ml-kit/vision/text-recognition/v2/android (확인 200) — "Recognize text in images with ML Kit on Android"
- 문서에서 읽은 사실
  - API level 21 이상에서 이미지·영상의 텍스트를 추출.
  - 배포 방식 2가지: **unbundled**(Google Play Services로 모델 동적 다운로드, 스크립트·아키텍처당 약 260KB 증가, 첫 사용 시 다운로드 대기 가능) / **bundled**(빌드 시 정적 링크, 스크립트·아키텍처당 약 4MB 증가, 즉시 사용 가능).
  - 스크립트별 라이브러리 분리: Latin, Chinese, Devanagari, Japanese, Korean.
  - 결과는 `Text` → `TextBlock` → `Line` → `Element` → `Symbol` 계층으로 반환되며, 각 단계에서 텍스트·경계 좌표·회전·신뢰도 등을 얻을 수 있다.
  - 입력 권장: 문자당 최소 16×16 픽셀, 24×24 픽셀을 넘겨도 정확도 이득은 일반적으로 없음. 명함(640×480), 레터 용지 문서(720×1280) 예시 제시.
- 문서상 제약
  - 초점 불량은 인식 결과에 영향을 주며, 결과가 부적합하면 재촬영을 요청하라고 안내.
  - unbundled 방식에서 설치 시 다운로드를 켜지 않거나 명시 요청하지 않으면 첫 실행 시 다운로드가 시작되고, **다운로드 완료 전 요청은 결과를 내지 않는다**고 명시.
  - 실시간 처리 시 프레임 스로틀(CameraX는 `STRATEGY_KEEP_ONLY_LATEST`)을 권장.

### 4-3. 백그라운드 알림

- **문서**: https://developer.android.com/develop/ui/compose/notifications/notification-permission (확인 200, 원 요청 URL `…/ui/views/notifications/notification-permission`에서 리다이렉트) — "Notification runtime permission"
- 문서에서 읽은 사실
  - Android 13(API 33) 이상에서 `POST_NOTIFICATIONS` **런타임 권한**이 필요. 매니페스트 선언 + 런타임 요청.
  - Android 13 이상 기기에 새로 설치한 앱은 **알림이 기본 꺼짐**이며, 권한 허용 전에는 알림을 보낼 수 없다.
  - "Don't allow" 선택 시 예외(exemption)에 해당하지 않으면 모든 알림 채널이 차단된다.
  - targetSdk 12L(32) 이하이면 첫 액티비티 시작(또는 첫 채널 생성) 시 시스템이 대화상자를 띄우고, 사용자가 한 번 거부하면 재설치/업데이트 전까지 다시 묻지 않는다.
  - 기존 앱은 OS 업그레이드 시 자동 사전 허용(pre-grant) 대상이 될 수 있으며, 조건은 기존 알림 채널 보유 + 12L 이하 기기에서 사용자가 알림을 끄지 않았을 때.
  - 전경 서비스(FGS) 시작 자체에는 권한이 필요 없지만, FGS 알림은 포함해야 한다. 권한이 거부되면 FGS 알림은 Task Manager에는 보이고 알림 서랍에는 보이지 않는다.
  - 발신 전 `NotificationManager.areNotificationsEnabled()`로 상태 확인을 권장.
- 문서상 제약: Compose에서는 `rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission())`로 요청하도록 예시가 제시됨. 권한은 사용자가 언제든 철회할 수 있다고 명시.

### 4-4. 백그라운드 작업(참고)

- **문서**: https://developer.android.com/develop/background-work/background-tasks/persistent/getting-started (확인 200) — WorkManager 계열 문서. 본문 미열람, 세부 제약(주기 최소 간격, Doze 동작 등)은 미확인.

---

## 미확인 항목 요약

| 항목 | 사유 |
|---|---|
| MathJax 세부 기능·버전 | 본문 미열람 |
| Markwon 수식 지원 여부 | 본문 미열람 |
| Compose/TextView 기반 네이티브 마크다운·수식 렌더러 공식 문서 | 공식 문서에서 확인하지 못함 |
| ML Kit GenAI Speech Recognition 지원 기기·언어 | 해당 절에 명시 없음 |
| `android.speech.SpeechRecognizer` 세부 제약 | 본문 미열람 |
| WorkManager 주기·지연 제약 수치 | 본문 미열람 |
| Gemini API 요금·할당량 수치 | 문서에 없음 |
