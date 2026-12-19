# 05. 비영어권 실무자·커뮤니티의 LLM 학습 루틴 (스트림 2)

- 수집일: 2026-11-21
- 수집 방법: `curl.exe`로 각 플랫폼의 1차 페이지/공개 API를 직접 호출. 검색엔진 요약문을 근거로 항목을 만들지 않았다.
- 수록 범위: 자국어로 **명명된** 학습 루틴, 자국어 프롬프트 세트, 특정 제품을 학습에 쓰는 자국어 워크플로.
- 언어권: 일본어(3건), 중국어 간체(3건), 한국어(2건), 독일어(1건), 포르투갈어(1건), 스페인어(1건) — 총 11건. 언어별 보강·차단 경로는 §13 참조.
- 판정 언어: 효능·우열 평가는 쓰지 않는다. 서술은 "무엇을 어떤 순서로 하는가"에 한정한다.

## 0. 11필드 정의

각 항목은 다음 11개 필드를 모두 채운다.

1. `ID` — 문서 내 식별자
2. `원어 명칭` — 원문 제목(원어 그대로)
3. `언어권`
4. `채널`
5. `작성자·발행일`
6. `학습 대상`
7. `루틴 단계(원어 명칭)` — 본문에 등장하는 명칭을 원어로
8. `프롬프트·템플릿` — 원문 수록. 없으면 `미확인`과 사유
9. `원문 1차 출처`
10. `링크 확인` — `curl.exe` 응답과 확인일
11. `한계·미확인`

---

## 1. JP-01 — 忙しい社会人のための最強勉強法【ChatGPT × Obsidian × NotebookLM】

1. **ID**: JP-01
2. **원어 명칭**: 忙しい社会人のための最強勉強法【ChatGPT × Obsidian × NotebookLM】
3. **언어권**: 일본어(ja-JP)
4. **채널**: Qiita (기술 블로그)
5. **작성자·발행일**: Lambwool-711 (인프라 엔지니어 3년차 표기) / 2026-02-09 (갱신 2026-02-12)
6. **학습 대상**: IT 자격 시험(AWS SAA·SOA·SAP·ANS, AZ-104, LPIC 1/2). 문제집(Udemy·Ping-t) 오답을 재료로 쓴다.
7. **루틴 단계(원어 명칭)**:
   - `問題集を解く` → `ChatGPTで理解する` → `Obsidianでノートを書く` → `NotebookLMでPodcast化する`
   - 하위 명칭: `分からないところは徹底的に壁打ちする`, `Tipsシートの作成`, `Tipsシートは自分の言葉で書く`, `1日のスケジュール`
   - 산출물 명칭: `Obsidian対応Markdown形式` 노트, `解法の手順（思考の流れ）` 섹션
8. **프롬프트·템플릿** (원문 발췌, 생략은 `…`):

```markdown
## AWS問題解説プロジェクト：Obsidian対応Markdown形式 指示書（最新版・ANS版）

このプロジェクトでは **AWS Certified Advanced Networking – Specialty（ANS-C01）** 試験に関する選択式問題を
Obsidian 対応の Markdown（.md）形式で端的かつ構造的にまとめ、
**ネットワーク設計・接続・ハイブリッド環境構築の理解強化と再利用性の高いナレッジ化** を目的とする。

## 最重要事項

- ユーザーが送る解説内容を必ずベースとすること
- 解説に含まれる重要な仕様やキーワード（例：`Transit Gateway`、`BGP`、`Direct Connect Gateway`、`VPCピアリング` など）は一切省略せず必ず反映すること
- GPTによる補足は許可されるが、ユーザー解説に含まれる要素を削ることは絶対に禁止する
- 選択肢セクションでは正解を明示せず、正解は「正解と理由」セクションでのみ示す
- 日付ルール：タイトルの下の行に、その日のyymmdd形式の日付を必ず1行で追記すること（例：250823）
- 見出しのタイトルは「## ◆」で必ず始める
- **「正解と理由」セクションの直後に必ず「解法の手順（思考の流れ）」セクションを挿入すること**

## 出力構成フォーマット

## ◆（見出しの簡潔な文：正解や具体的サービス名を含めない中立的なシナリオ要約）

**問題**
- 要件や条件を含めた問題文をそのまま引用して記載

**選択肢**
1. 選択肢1の文章
2. 選択肢2の文章

**正解と理由**
- `2. 選択肢2の文章`
- **理由の構成**
	- **要件整理**：問題文から抽出した要件を整理して列挙
	- **AWSネットワークサービスの仕様・制約**：…
	- **選定理由**：…

**解法の手順（思考の流れ）**
- このセクションは、問題をどのように分析し、どの順で解答に至るかをステップ形式で示す。

**他の選択肢が誤りな理由**
- 1. 選択肢1の文章 …

**キーポイント**
**関連サービスの比較**
（一言メモ）
```

   - 위 템플릿을 ChatGPT의 `プロジェクト機能`(프로젝트 지시)에 넣고, 오답 문제·해설을 붙여넣는 방식.
   - 출력 항목 6개(문제 요약/선택항/정답/오답 이유/해법 절차/얻는 지식)는 글에서 "이 프로젝트의 기본 구성"으로 제시된다.
9. **원문 1차 출처**: https://qiita.com/Lambwool-711/items/f35a9aadc20a0200ff24
10. **링크 확인**: `curl.exe -s "https://qiita.com/api/v2/items/f35a9aadc20a0200ff24?fields=title,url,created_at,body"` → 제목·본문 JSON 반환(HTTP 200). 확인일 2026-11-21.
11. **한계·미확인**: NotebookLM용 Podcast 프롬프트는 본문에 없고 외부 글(`note.com/panda_lab/n/n04253c3e3f85`)로만 링크된다 — **미확인**(해당 note 글 열람하지 않음). Obsidian CSS 전문은 본문에 실려 있으나 학습 루틴과 무관해 옮기지 않았다.

---

## 2. JP-02 — 勉強を「気合」ではなく「ログ」で管理する

1. **ID**: JP-02
2. **원어 명칭**: 勉強を「気合」ではなく「ログ」で管理する / 副題 ChatGPTとスプレッドシートで作る学習管理システム
3. **언어권**: 일본어(ja-JP)
4. **채널**: Qiita
5. **작성자·발행일**: あさひ (SHIBATATA) / 2026-09-11
6. **학습 대상**: 보안계 자격·기술 학습 + 업무 중 발생한 의문
7. **루틴 단계(원어 명칭)**:
   - 전체 사이클: `学習 → 演習 → 評価 → 記録 → 弱点抽出 → 再学習`
   - 관리 3계층: `① ロードマップ` / `② 範囲・スキル追跡` / `③ 日次学習ログ`
   - 상태遷移: `未履修 → 要復習 → 学習中 → 要確認 → 安定`
   - 원칙 명칭: `「一度正解した」を信用しない`, `未履修を優先する`, `ChatGPTを「先生」ではなく管理エンジンとして使う`
8. **프롬프트·템플릿** (원문):

```text
優先度「高」の中から、
まだ演習していないテーマを出題して。
```

```text
FACT:
5分間隔で外部IPへの通信がある

HYPOTHESIS:
C2通信の可能性がある

VERIFY:
EDR、DNS、Proxy、FWログを確認する

RESPONSE:
侵害が確認された場合は端末隔離を検討する
```

```text
日付
学習時間
新規テーマ数
学習テーマ
できたこと
弱点
次回やること
業務で分からなかったこと
```

   - 범위관리 시트 열: `ID / 分野 / テーマ / 状態 / 優先度 / 次にやること / 最終確認日`
   - 연습이력 시트 열: `日付 / 分野 / テーマ / 結果 / 弱点 / 復習メモ`
9. **원문 1차 출처**: https://qiita.com/SHIBATATA/items/c40eaabbe4a283f706e0
10. **링크 확인**: `curl.exe -s "https://qiita.com/api/v2/items/c40eaabbe4a283f706e0?fields=title,url,created_at,body"` → JSON 반환(HTTP 200). 확인일 2026-11-21.
11. **한계·미확인**: 스프레드시트 파일 자체는 공개되지 않았다 — 실제 셀 수식·시트 구성은 **미확인**. 글은 "현재 시험 중"이라고만 밝히고 정량 결과를 제시하지 않는다(수록하지 않음).

---

## 3. JP-03 — ChatGPTを使った、わたしの資格勉強法

1. **ID**: JP-03
2. **원어 명칭**: ChatGPTを使った、わたしの資格勉強法
3. **언어권**: 일본어(ja-JP)
4. **채널**: Qiita
5. **작성자·발행일**: Akira Kobori (kobori_akira) / 2024-01-22
6. **학습 대상**: AWS 자격(SAA, SOA) 예제·모의문제
7. **루틴 단계(원어 명칭)**:
   - `使い方1: 問題文をChatGPTに投げる`
   - `使い方2: やりとりから得られた「新しい知識」を簡潔にまとめる`
   - `使い方3: どうChatGPTに質問するとよいか`
   - 질문 유형 명칭: `詳細を問い合わせる` / `利点を明確にする` / `違いを明確にする` / `理解をぶつける` / `反論する`
8. **프롬프트·템플릿** (원문):

```text
――「NATゲートウェイ」と「NATインスタンス」の違いを教えてください。
```

```text
――個人開発のような、インターネットへのアクセスがそれほど頻繁ではない場合は、NATインスタンスで十分そうですがどうでしょう？
```

```text
――「NATインスタンスはEC2インスタンス」ということは、実際にEC2の一覧から確認できるのですか？　またインスタンスに接続することも可能なのでしょうか。
```

   - 질문 유형별 원문 표현:
     - 詳細を問い合わせる: 「〜について詳しく教えてください」「〜の具体例を見せてください」
     - 利点を明確にする: 「〜はなぜあるのですか？」「〜の利点を教えてください」
     - 違いを明確にする: 「〜と〜はどのように異なるのですか？」
     - 理解をぶつける: 「〜ということですね」
     - 反論する: 「〜は不適切なのでしょうか」「〜という方法でもOKですか？」
9. **원문 1차 출처**: https://qiita.com/kobori_akira/items/1a648ba6665566012997
10. **링크 확인**: `curl.exe -s "https://qiita.com/api/v2/items/1a648ba6665566012997?fields=title,url,created_at,body"` → JSON 반환(HTTP 200). 확인일 2026-11-21.
11. **한계·미확인**: 고정 시스템 프롬프트는 없고 "문제문을 그대로 붙여넣고 대화를 이어간다"는 방식이다 — 프로필/역할 지정 프롬프트는 **미확인**(본문에 없음). 글에 첨부된 실제 대화 공유 링크(`chat.openai.com/share/...`)는 열람하지 않았다.

---

## 4. ZH-01 — 使用 ChatGPT 辅助学习——为自己找一个老师

1. **ID**: ZH-01
2. **원어 명칭**: 使用 ChatGPT 辅助学习——为自己找一个老师
3. **언어권**: 중국어 간체(zh-CN)
4. **채널**: 少数派 (sspai)
5. **작성자·발행일**: Jiang (交互设计师) / 2023-03-01
6. **학습 대상**: 프로그래밍(Codewars 문제 풀이)과 개념 학습(학습이론, 정보이론, 福格行为模型 등)
7. **루틴 단계(원어 명칭)**:
   - `获取学习材料` → `处理学习材料` → `进行知识存储`
   - `知识存储` 하위: `精细加工`(=`输入更多例子`, `建立新知识与已有知识的链接`), `有效训练`(=`实际执行、答案反馈`)
8. **프롬프트·템플릿**: **미확인** — 글의 대화 장면은 모두 이미지 캡처로 제시되어 프롬프트 원문 텍스트가 본문에 없다. 본문에 남은 서술형 지시 예: "向 ChatGPT 提交了自己的需求", "请求 ChatGPT 解释代吗"[원문 표기 그대로], "要求 ChatGPT 提供试题来验证自己的掌握程度".
9. **원문 1차 출처**: https://sspai.com/post/78590
10. **링크 확인**: `curl.exe -s -o NUL -w "%{http_code}" -L https://sspai.com/post/78590` → 200. 본문은 `curl.exe -s -G --data-urlencode "id=78590" https://sspai.com/api/v1/article/info/get` 로 확보(HTTP 200, 본문 HTML 포함 JSON). 확인일 2026-11-21.
11. **한계·미확인**: 프롬프트 텍스트 미확인(이미지). 학습이론 용어의 출처는 외부 강의(`渐构` 에피소드 링크)로만 표기되어 있어 원 강의 내용은 열람하지 않았다.

---

## 5. ZH-02 — 如何用乐高积木式操作让 ChatGPT 变得更强大？

1. **ID**: ZH-02
2. **원어 명칭**: 如何用乐高积木式操作让 ChatGPT 变得更强大？
3. **언어권**: 중국어 간체(zh-CN)
4. **채널**: 少数派 (sspai), 칼럼 `科研利器`
5. **작성자·발행일**: 玉树芝兰 (王树义, 대학 교원) / 2022-12-26
6. **학습 대상**: ChatGPT 기능 자체의 학습·재사용(번역, Linux 터미널 연습, 역할극 등). 슬래시 커맨드로 프롬프트 모듈을 호출하는 방식.
7. **루틴 단계(원어 명칭)**:
   - `需求` → `准备`(서드파티 데스크톱 클라이언트 설치 + `awesome-chatgpt-prompts` 동기화) → `实践`(슬래시 커맨드로 프롬프트 호출·조합) → `小结`
   - 핵심 개념 명칭: `乐高积木`(프롬프트를 블록처럼 조합), `不要重复发明轮子`, `English Translator and Improver`, `linux_terminal`
8. **프롬프트·템플릿** (원문):

```text
I want you to act as an English translator, spelling corrector and improver. I will speak to you in any language and you will detect the language, translate it and answer in the corrected and improved version of my text, in English. I want you to replace my simplified A0-level words and sentences with more beautiful and elegant, upper level English words and sentences. Keep the meaning same, but make them more literary. I want you to only reply the correction, the improvements and nothing else, do not write explanations. My first sentence is "istanbulu cok seviyom burada olmak cok guzel"
```

```text
I want you to act as a linux terminal. I will type commands and you will reply with what the terminal should show. I want you to only reply with the terminal output inside one unique code block, and nothing else. do not write explanations. do not type commands unless I instruct you to do so. when i need to tell you something in english, i will do so by putting text inside curly brackets {like this}. my first command is pwd
```

   - 조합 예: 번역 프롬프트의 출력문을 그대로 다음 요청의 입력으로 넣어 다른 역할 프롬프트에 전달한다(본문 `乐高积木` 비유의 실제 사용례).
9. **원문 1차 출처**: https://sspai.com/post/77464
10. **링크 확인**: `curl.exe -s -o NUL -w "%{http_code}" -L https://sspai.com/post/77464` → 200. 본문은 `curl.exe -s -G --data-urlencode "id=77464" https://sspai.com/api/v1/article/info/get` 로 확보(HTTP 200). 확인일 2026-11-21.
11. **한계·미확인**: 사용된 서드파티 클라이언트(`lencx/ChatGPT`)의 현재 배포 상태·설치 가능 여부는 **미확인**(해당 GitHub 저장소를 호출하지 않음). 프롬프트 원출처(`awesome-chatgpt-prompts`)의 라이선스·현행 문구도 **미확인**.

---

## 6. ZH-03 — 我做了一个「咒语库」，帮你从提示词入手用好 ChatGPT

1. **ID**: ZH-03
2. **원어 명칭**: 我做了一个「咒语库」，帮你从提示词入手用好 ChatGPT
3. **언어권**: 중국어 간체(zh-CN)
4. **채널**: 少数派 (sspai) / Matrix 코너
5. **작성자·발행일**: 清顺 / 2023-03-01
6. **학습 대상**: 중국어 사용자를 위한 프롬프트(提示词) 운용. 163개 프롬프트를 색인화한 `ChatGPT Shortcut` 사이트를 직접 만들어 공개.
7. **루틴 단계(원어 명칭)**:
   - `筛选`(163개 프롬프트 선별) → `编入索引`(领域·功能별 분류) → `标签筛选` / `关键词搜索` / `一键复制` / `中英文切换` → `复制提示词，稍加修改后发送给 ChatGPT`
   - 명명된 기능: `标签筛选规则切换`(OR/AND), `展示区复制`, `语言切换`
8. **프롬프트·템플릿**:
   - 개별 프롬프트 163건의 원문은 기사 본문이 아니라 외부 사이트(`https://newzone.top/chatgpt/`)에 있다 — **미확인**(해당 사이트 호출하지 않음).
   - 본문에 남은 실제 지시문(원문 인용):

```text
respond in Chinese
```

   - 본문이 제시하는 운용 규칙: 프롬프트는 영어 원문을 복사하고, 필요하면 끝에 위 문장을 덧붙여 응답 언어를 중국어로 고정한다. `CN` 버튼은 화면 표시만 중국어로 바꾸며 복사되는 텍스트는 영어 원문이다.
9. **원문 1차 출처**: https://sspai.com/post/78581
10. **링크 확인**: `curl.exe -s -o NUL -w "%{http_code}" -L https://sspai.com/post/78581` → 200. 본문은 `curl.exe -s -G --data-urlencode "id=78581" https://sspai.com/api/v1/article/info/get` 로 확보(HTTP 200). 확인일 2026-11-21.
11. **한계·미확인**: 프롬프트 세트 원문·색인 데이터는 외부 사이트 소관이라 **미확인**. 글 작성자가 밝힌 알려진 결함: PC에서 중국어 입력 시 검색 포커스 소실(Docusaurus showcase 제약), 기계번역 병기.

---

## 7. KO-01 — AI로 공부하기, 요약부터 퀴즈와 오답 정리까지 하루 20분 루프

1. **ID**: KO-01
2. **원어 명칭**: AI로 공부하기, 요약부터 퀴즈와 오답 정리까지 하루 20분 루프
3. **언어권**: 한국어(ko-KR)
4. **채널**: 네이버 블로그(blog.naver.com/aboutalren)
5. **작성자·발행일**: 블로그 `aboutalren` / 2026-10-31 (본문 표기 `2026. 10. 31.`). 작성자 닉네임·실명은 페이지 HTML에 없다 — **미확인**.
6. **학습 대상**: 특정 시험이나 교재를 지정하지 않은 일반 복습(교재·강의로 공부한 내용). 글은 특정 서비스나 제품을 지정하지 않고 "어떤 AI를 쓰든 통하는 방법"이라고 범위를 밝힌다.
7. **루틴 단계(원어 명칭)**:
   - 한 바퀴: `1단계: 공부한 내용을 요약해 본다` → `2단계: 요약을 바탕으로 퀴즈를 풀어 본다` → `3단계: 틀린 문제를 오답 정리로 모은다`
   - 명칭: `복습 루프`, `세 단계를 한 바퀴`, `하루 20분`
   - 시간 배분(예시): `5분: 오늘 공부한 내용 요약 쓰기` / `5분: AI에게 보여 주고 빠진 부분 확인` / `7분: 퀴즈 풀기` / `3분: 틀린 문제 오답 정리`
   - 주간 배분(예시): `월 수 금: 새로 공부한 내용으로 한 바퀴` / `화 목: 틀린 문제만 다시 풀기` / `주말: 한 주 동안 정리한 한 줄 모음 훑어보기`
   - 과목별 요청 구분: `암기 과목`, `개념 과목`, `문제 풀이 과목`
8. **프롬프트·템플릿** (원문 발췌, `[ ]`는 글에서 상황에 맞게 바꾸라고 안내한 자리):

```text
- 아래는 내가 정리한 요약이야. 빠진 핵심이나 틀린 부분이 있으면 알려 줘. 원문에 없는 내용은 만들지 마
```

```text
- 왜 틀렸는지 이유를 짧게 설명해 줘
- 같은 개념으로 비슷한 문제를 한 개 더 내 줘
- 헷갈리는 부분을 한 줄로 정리해 줘
```

```text
- 암기 과목: 핵심 용어 열 개를 뽑아 한 줄씩 설명해 줘
- 개념 과목: 이 개념을 초등학생도 이해할 수 있게 비유로 설명해 줘
- 문제 풀이 과목: 내 풀이에서 틀린 단계가 어디인지 찾아 줘
```

9. **원문 1차 출처**: https://blog.naver.com/aboutalren/224459688130 (모바일: https://m.blog.naver.com/aboutalren/224459688130)
10. **링크 확인**: `curl.exe -s -L -A "Mozilla/5.0" -G --data-urlencode "blogId=aboutalren" --data-urlencode "logNo=224459688130" "https://blog.naver.com/PostView.naver"` → HTTP 200, 265,020 bytes(본문 텍스트 포함). `https://m.blog.naver.com/aboutalren/224459688130` → HTTP 200, 123,441 bytes(제목·`og:description`만, 본문 미포함). 확인일 2026-11-21.
11. **한계·미확인**: 퀴즈 요청 프롬프트는 이미지 카드 안에 있어 문장 원문 **미확인**(글은 "범위와 개수를 정해서 요청하면 더 쓸 만해요"라고만 서술). 작성자 실명·소속 **미확인**. 본문에 정량 결과·비교 수치는 없다.

---

## 8. KO-02 — 이해부터 암기, 문제 풀이, 시험 직전 복습까지! ChatGPT 공부 프롬프트 55가지

1. **ID**: KO-02
2. **원어 명칭**: 이해부터 암기, 문제 풀이, 시험 직전 복습까지! ChatGPT 공부 프롬프트 55가지
3. **언어권**: 한국어(ko-KR)
4. **채널**: 네이버 블로그(blog.naver.com/aramaean)
5. **작성자·발행일**: 블로그 `aramaean` / 2026-11-01 (본문 표기 `2026. 11. 1.`). 닉네임·실명은 페이지 HTML에 없다 — **미확인**.
6. **학습 대상**: 시험 대비(교재·필기·학습 목표·기출문제를 첨부하는 것을 전제로 서술).
7. **루틴 단계(원어 명칭)**:
   - 단계 서술(원문): `개념 이해부터 요약 정리, 암기, 문제 풀이, 오답 분석, 시험 계획까지 단계별로 활용할 수 있어요`
   - 슬래시 커맨드 19개(원문 표기 그대로):
     - `/prerequisites — 필요한 기초 개념 확인하기`
     - `/explain-simple — 쉬운 설명으로 이해하기`
     - `/worked-example — 예제 풀이 살펴보기`
     - `/feynman-check — 직접 설명하고 점검받기`
     - `/chapter-summary — 핵심 내용 정리하기`
     - `/flashcards — 암기 카드 만들기`
     - `/active-recall — 자료 없이 답해 보기`
     - `/spaced-review — 간격을 두고 복습하기`
     - `/error-log — 틀린 이유 기록하기`
     - `/weakness-diagnosis — 부족한 개념 확인하기`
     - `/hint-only — 힌트를 받아 직접 풀기`
     - `/retry-wrong — 변형 문제로 다시 확인하기`
     - `/essay-practice — 서술형 문제 만들기`
     - `/answer-outline — 답안 구조 잡기`
     - `/grade-my-answer — 작성한 답안 평가받기`
     - `/priority-plan — 공부 우선순위 정하기`
     - `/mock-exam — 실전처럼 풀어 보기`
     - `/last-day-review — 마지막 복습하기`
     - `/exam-checklist — 준비 사항 확인하기`
   - 운용 규칙(원문): `[주제]`, `[시험 날짜]` 등은 자신의 학습 상황에 맞게 수정, 교재·필기·학습 목표·기출문제 등 관련 자료를 먼저 첨부, `생성된 정답과 해설은 반드시 교재와 대조해 확인해 주세요`
8. **프롬프트·템플릿** (원문 발췌):

```text
첨부한 시험 범위 자료를 기준으로 답변해 줘. 자료에 없는 내용은 구분해서 표시하고, 확인할 수 없는 부분은 추측하지 마. 가능하면 근거가 있는 페이지나 절 제목도 알려 줘.
```

```text
[주제]를 이해하도록 소크라테스식 질문을 한 번에 하나씩 해 줘. 내가 답하면 그 답변을 바탕으로 다음 질문을 해 줘. 오개념이 있으면 짧게 피드백하고, 필요할 때 힌트를 줘.
```

```text
이 자료로 앞면은 질문, 뒷면은 정답인 암기 카드 30개를 만들어 줘. 카드 하나에는 하나의 핵심 내용만 담아 줘.
```

```text
시험일은 [날짜]이고 하루 복습 가능 시간은 [시간]이야. 이 범위의 간격 반복 복습 일정을 짜 줘. 복습할 때 사용할 자가시험 방식도 알려 줘.
```

```text
내가 틀린 문제를 개념 부족·계산 실수·문제 오독·풀이 전략 문제 등으로 분류해 줘. 판단 근거, 올바른 풀이, 다음에 확인할 사항을 정리해 줘.
```

```text
시험 날짜는 [날짜], 범위는 [범위], 하루 공부 가능 시간은 [시간]이야. 새로 공부할 내용·복습·문제 풀이를 포함한 일별 계획을 짜 줘.
```

9. **원문 1차 출처**: https://blog.naver.com/aramaean/224461140142 (모바일: https://m.blog.naver.com/aramaean/224461140142)
10. **링크 확인**: `curl.exe -s -L -A "Mozilla/5.0" -G --data-urlencode "blogId=aramaean" --data-urlencode "logNo=224461140142" "https://blog.naver.com/PostView.naver"` → HTTP 200, 237,054 bytes(프롬프트 문장 포함). `https://m.blog.naver.com/aramaean/224461140142` → HTTP 200, 96,579 bytes. 확인일 2026-11-21.
11. **한계·미확인**: 제목의 "55가지"는 제목 표기이며 본문 문장 개수를 세어 대조하지 않았다 — 개수 **미확인**. 작성자 실명·소속 **미확인**. 이미지·표로만 제시된 항목은 **미확인**.

---

## 9. DE-01 — Anki Karteikarten mit KI erstellen

1. **ID**: DE-01
2. **원어 명칭**: Anki Karteikarten mit KI erstellen (페이지 제목 표기 `Anki Karteikarten mit KI erstellen | Dr. Lucas Möll`). 본문 소제목: `Mit ChatGPT oder Claude schneller zu hochwertigen Anki Karteikarten`
3. **언어권**: 독일어(de-DE)
4. **채널**: lernenlernen.com (개인이 운영하는 학습법 사이트, WordPress)
5. **작성자·발행일**: Dr. Lucas Möll (본문 자기소개 `Arzt und Gründer von Lernen lernen`) / 2026-07-01 (구조화 데이터 `datePublished` = `2026-07-01T08:46:44+02:00`)
6. **학습 대상**: 어휘(`Vokabeln`), 강의 스크립트·슬라이드·노트(`Skript, Folien, Notizen, Artikel`), YouTube 자막(`Transkript`). 카드 형식은 Anki cloze(`{{c1::…}}`) + `Hintergrundwissen` 필드 + `Tags`.
7. **루틴 단계(원어 명칭)**:
   - `Universalprompt: Karteikarten mit KI erstellen für Vokabeln, Skripte und Videos` — 프롬프트 1개를 Claude 또는 ChatGPT에 붙여넣고, AI가 먼저 예시 카드 3장을 보여 주면 형식·난이도를 확인한 뒤 `weiter`를 입력해 `.apkg` 파일을 받아 Anki로 가져오는 순서.
   - 프롬프트 내부 절차 명칭: `Prüfe vor der ersten Frage, ob du Code ausführen und Dateien erstellen kannst` → `Frag mich nacheinander. Stell immer nur eine Frage` → 재료 선택 `(a) Vokabeln` / `(b) Inhalte aus einem Dokument` / `(c) Transkript` → `Gib die Karten nicht als Text aus, sondern baue sie per Python in eine Anki-Datei (.apkg)`.
   - 카드 생성 규칙 명칭: `Grundkarte (1–2 Lücken)`, `Komplexkarte (bis zu 3 Lücken)`, `Zerlege den Stoff in der Reihenfolge des Materials in Lerninhalte. Pro Lerninhalt erzeugst du erst Grundkarten, dann Komplexkarten.`, `HINTERGRUNDWISSEN`, `TAGS`, `Bitte prüfen`(AI가 불확실하다고 표시하는 지점 목록).
   - 어휘 3단계 명칭: `Schlüsselwort Fremdsprache → Muttersprache` → `das Schlüsselwort als Lücke in einem fremdsprachigen Satz, mit der Übersetzung als Hinweis` → `ganzer Satz Muttersprache → Fremdsprache`.
   - Anki 쪽 절차 명칭: `Importieren` → `Stapel`·`Notiztyp` 자동 지정. 선택 확장: `lernenlernen.com Lückentext für Anki`(`Hintergrundwissen`을 클릭으로 펼치는 카드 템플릿).
   - 암기 보조 절차 명칭: `Eselsbrücke` / `Merkhilfe` / `Bild`를 `Hintergrundwissen` 필드에 넣는 단계.
8. **프롬프트·템플릿** (원문 발췌, 생략은 `…`):

```text
Du bist mein Karteikarten-Coach und erstellst mir Anki-Karten.

Prüfe vor der ersten Frage, ob du Code ausführen und Dateien erstellen kannst. Wenn nicht, sag mir sofort, dass ich das in den Einstellungen aktivieren muss. Netzwerkzugriff brauchst du nicht.

Frag mich nacheinander. Stell immer nur eine Frage, gib kurze Antwortoptionen vor und warte auf meine Antwort.

Standardwerte: Muttersprache Deutsch – max. 7 Wörter pro Satz – Satzstil alltagsnah (bei Fachvokabeln fachlich) – bei „Vorschläge" 10 Wörter.

Alle Lücken einer Karte tragen c1 und werden gemeinsam abgefragt. Verwende nie c2, c3 …

Jede Lücke hat genau eine richtige Antwort – kein Ratespiel.

Gib die Karten nicht als Text aus, sondern baue sie per Python in eine Anki-Datei (.apkg). … Speichere vor dem ersten Skript den ANKI-CODE vom Ende dieses Prompts unverändert als genanki.py in den Ordner, in dem dein Skript läuft.

Zeig mir zuerst im Chat – noch ohne Datei – die Analyse (bei Dokument und Transkript) und drei Beispielkarten (bei Vokabeln die drei Karten des ersten Wortes), damit ich Format und Niveau prüfen kann. Auf mein „weiter" erzeugst du die .apkg-Datei: bei Vokabeln für alle Wörter, bei Dokument und Transkript jeweils den nächsten Abschnitt vollständig.
```

   - 암기 보조용 프롬프트 3종(원문, `( )`는 글의 치환 자리):

```text
„Gib mir eine einprägsame Eselsbrücke (Akronym, Reim oder Merksatz) für (Fakt, den ich mir merken will). Kurz, überraschend und leicht abrufbar."
```

```text
„Beschreibe mir ein ungewöhnliches, starkes Bild, das (Fakt) visuell verankert. Je absurder und emotionaler, desto besser – Hauptsache, es bleibt hängen."
```

```text
„Erzähl mir eine wahre, überraschende Hintergrundgeschichte zu (Konzept / Jahreszahl / Fakt), die mir beim Merken hilft. Gibt es keine, sag es ehrlich und erfinde nichts."
```

   - 카드 텍스트 형식 예시(원문): `to corroborate {{c1::bestätigen}}|to corroborate – bestätigen / erhärten – gehoben, wenn Belege oder Zeugen eine Aussage stützen – Synonyme: to confirm, to back up – /kəˈrɒbəreɪt/ – „ke-ro-be-reit"` + `Beispiel: No one could corroborate his alibi. – Niemand konnte sein Alibi bestätigen.`
   - 도구 전제(원문): `Damit die KI dir eine fertige Anki-Datei erstellen kann, muss in Claude bzw. ChatGPT außerdem die Code-Ausführung und Dateierstellung aktiviert sein. Der Prompt prüft das gleich zu Beginn und sagt dir Bescheid, falls du etwas einschalten musst.`
9. **원문 1차 출처**: https://lernenlernen.com/anki-karteikarten-mit-ki-erstellen/
10. **링크 확인**: `curl.exe -s -L -A "Mozilla/5.0" -o <file> -w "HTTP %{http_code} size %{size_download}" https://lernenlernen.com/anki-karteikarten-mit-ki-erstellen/` → HTTP 200, 396,831 bytes(본문 텍스트 포함). 확인일 2026-11-21.
11. **한계·미확인**:
   - 프롬프트 전문은 접이식 블록(`Prompt anzeigen`)으로 제공된다. 본문에서 확인한 것은 그 일부 절이며, 접힌 영역의 전체 문자열은 **미확인**.
   - 본문에 실린 `genanki` 대체 코드(`genanki.py`)는 열람만 했고 실행해 검증하지 않았다 — 동작 **미확인**.
   - 작성자는 유료 도구 `AnkiBuddy`를 제휴 링크로 소개한다(`Der Link oben ist ein Affiliate-Link`). 해당 도구의 동작·요금 체계는 **미확인**.
   - iOS 앱 유료 가격(`29,99€`)은 본문 표기이며 스토어에서 대조하지 않았다 — **미확인**.
   - 모바일·태블릿만 쓰는 경우 생성 파일 가져오기에 제약이 있다고 본문이 밝힌다(`Wenn du ausschließlich dein Handy oder Pad benutzt, funktioniert der Import der generierten Datei leider noch nicht so einfach`).
   - 본문 발췌 범위에서 학습 성과를 수치로 제시한 표나 비교는 확인되지 않았다(수록하지 않음).

---

## 10. PT-01 — 15 prompts prontos para estudar, resumir PDFs e organizar tarefas no ChatGPT

1. **ID**: PT-01
2. **원어 명칭**: 15 prompts prontos para estudar, resumir PDFs e organizar tarefas no ChatGPT (부제 `Confira quinze comandos para transformar o ChatGPT em um tutor de estudos e se tornar o protagonista do seu aprendizado`)
3. **언어권**: 포르투갈어 브라질(pt-BR)
4. **채널**: Canaltech (테크 매체, São Paulo)
5. **작성자·발행일**: Viviane França (편집 Jones Oliveira) / 2026-04-26 10:00 -03:00 (`article:published_time` = `2026-04-26T10:00:00-03:00`)
6. **학습 대상**: PDF·필기(`anotações`)·시험(`prova`) 대비. 특정 시험 이름은 지정하지 않고 `provas`, `PDFs`, `anotações`를 전제로 서술한다.
7. **루틴 단계(원어 명칭)**:
   - 프롬프트 작성 규칙: `Contexto + Objetivo + Formato + Checagem`
   - 4분류: `A. Diagnóstico e plano de estudo` → `B. Resumo e fichamento de PDFs` → `C. Memorização e revisão ativa` → `D. Produção e organização`
   - 개별 명칭: `Diagnóstico de nível e lacunas`, `Plano de estudos até a prova`, `Prioridade por impacto`, `Resumo em camadas`, `Fichamento acadêmico`, `Extração de definições e exemplos`, `Transformar PDF em “aula”`, `Flashcards no estilo prova`, `Questões comentadas`, `Técnica Feynman`, `Revisão espaçada`(1-3-7-14일), `Organizar anotações caóticas em mapa lógico`, `Checklist de estudo por sessão`, `Transformar estudo em tarefas`, `Revisar redação/trabalho sem “reescrever por você”`
   - 합성 루틴 명칭: `ciclo de 15 minutos`(진단 → 부분 요약 → 플래시카드 → 체크리스트)
   - 조정 변수 명칭: `Iniciante vs. avançado`, `Humanas vs. exatas`, `Prova objetiva vs. discursiva`, `Estudo rápido vs. longo prazo`
   - 점검 명칭: `Cuidado com alucinações`, `Privacidade`, `Validação`
8. **프롬프트·템플릿** (원문, `[ ]`는 글의 치환 자리):

```text
Você é meu tutor de [TEMA]. Antes de explicar, faça 7 perguntas curtas para medir meu nível (básico/intermediário/avançado). Depois, resuma minhas lacunas e proponha um plano de 3 tópicos para melhorar. Formato: perguntas numeradas, depois diagnóstico e plano.
```

```text
Resuma o texto abaixo em 3 camadas: (1) 5 linhas para visão geral, (2) 15 linhas com detalhes, (3) explicação completa com exemplos. Preserve termos técnicos e destaque o que é definição vs. consequência. Texto: [COLE AQUI]
```

```text
Crie 20 flashcards a partir do conteúdo abaixo. Metade deve ser aplicação (casos), não só definição. Inclua 5 ‘pegadinhas comuns’ com explicação do erro. Conteúdo: [COLE AQUI]
```

```text
Peça para eu explicar [TEMA] em 6 frases simples, como para um adolescente. Depois, analise minha explicação e aponte: imprecisões, lacunas e um exemplo que eu deveria saber dar. Em seguida, reensine só o que faltou.
```

```text
Monte um plano de revisão espaçada para [TEMA] em 14 dias, com revisões rápidas (5–15 min). Para cada dia, diga exatamente o que revisar e como testar (2 perguntas ou 3 flashcards).
```

   - 환각 점검용으로 제시하는 문장(원문): `Aponte em qual trecho do PDF você baseou essa resposta`
   - 검증 규칙(원문): `use a IA para gerar o material de estudo (resumos, cards), mas sempre confira os conceitos-chave no material original ou com seu professor.`
9. **원문 1차 출처**: https://canaltech.com.br/apps/prompts-chatgpt-para-estudar-resumir-pdfs-organizar-tarefas/
10. **링크 확인**: `curl.exe -s -L -A "Mozilla/5.0" -o <file> -w "HTTP %{http_code} size %{size_download}" https://canaltech.com.br/apps/prompts-chatgpt-para-estudar-resumir-pdfs-organizar-tarefas/` → HTTP 200, 130,870 bytes. 본문은 페이지에 내장된 `pageProps.responseData.data.conteudo` JSON에서 확보했다. 확인일 2026-11-21.
11. **한계·미확인**:
   - 작성자 본인이 이 루틴을 실제로 돌린 기록·결과는 본문에 없다(프롬프트 목록 형식) — 개인 사례 **미확인**.
   - `método socrático`는 같은 매체의 다른 기사로 링크만 걸려 있고 그 기사는 열람하지 않았다 — **미확인**.
   - 15개 중 `Revisar redação/trabalho sem “reescrever por você”`는 학습 루틴이 아니라 글 교정 용도다.
   - 본문 발췌 범위에서 학습 성과 수치·비교표는 확인되지 않았다(수록하지 않음).

---

## 11. ES-01 — ChatGPT es ya mi mejor aliada para estudiar: con este prompt hice que leyera los apuntes y creara un test interactivo

1. **ID**: ES-01
2. **원어 명칭**: ChatGPT es ya mi mejor aliada para estudiar: con este prompt hice que leyera los apuntes y creara un test interactivo
3. **언어권**: 스페인어(es-ES)
4. **채널**: Genbeta (Weblogs SL, 테크 매체). 기사 키워드에 `Opinión`이 포함된 의견·소개 기사다.
5. **작성자·발행일**: José Alberto Lizana / 2025-05-19T12:37:47Z (`article:published_time` = `2025-05-19T12:37:47Z`)
6. **학습 대상**: 교과서·필기(`apuntes`) 한 페이지를 촬영한 이미지, 또는 짧은 PDF. 시험(`selectividad`, 대학 기말) 대비 맥락에서 서술한다.
7. **루틴 단계(원어 명칭)**:
   - 본문 서술 순서: `Voy a subir una captura de pantalla de una página de libro de texto` → 모바일 앱에서 `modo de voz` 활성화 → `Ejecuta el prompt`라고 말함 → AI가 텍스트를 그대로 읽고(`Léemelo textualmente`) 기술 부분을 쉬운 말로 설명 → `3 preguntas de opción múltiple (una a la vez)` → 답변 뒤 다음 이미지 업로드(`el siguiente fragmento del temario`).
   - 글에 붙은 명칭: `modo de voz`, `preguntas tipo test`, `el siguiente fragmento del temario`.
   - 변형 명칭: `enriquecer el prompt`(낭독 대신 특정 어조로 설명하기, 필기 이미지 안의 그림 설명 추가하기).
8. **프롬프트·템플릿** (원문 그대로):

```text
Voy a subir una captura de pantalla de una página de libro de texto. Léemelo textualmente y luego explícame cualquier parte técnica de una manera fácil de entender. Después de eso, hazme 3 preguntas de opción múltiple (una a la vez) basadas en el texto. Después de haber respondido a las preguntas, pregunte por la siguiente carga
```

   - 사용법(원문): `basta con activar el modo de voz (solo disponible en la app para móviles, no en la versión web), subir la imagen de los apuntes y decir “Ejecuta el prompt”.`
9. **원문 1차 출처**: https://www.genbeta.com/inteligencia-artificial/chatgpt-mi-mejor-aliada-para-estudiar-este-prompt-hice-que-leyera-apuntes-creara-test-interactivo
10. **링크 확인**: `curl.exe -s -L -A "Mozilla/5.0" -o <file> -w "HTTP %{http_code} size %{size_download}" https://www.genbeta.com/inteligencia-artificial/chatgpt-mi-mejor-aliada-para-estudiar-este-prompt-hice-que-leyera-apuntes-creara-test-interactivo` → HTTP 200, 118,815 bytes. 확인일 2026-11-21.
11. **한계·미확인**:
   - 워크플로의 출처는 작성자 본인이 아니라 Reddit r/ChatGPT 사용자(`un usuario que afirmaba tener TDAH`)가 공유한 팁을 소개한 것이다. 원 게시물(`https://www.reddit.com/r/ChatGPT/comments/1k9tl8w/the_prompt_i_use_to_study_with_gpt/`)은 `curl.exe`로 호출했을 때 HTTP 403이 반환되어 원문·작성자·투고일은 **미확인**.
   - 원 프롬프트 마지막 문장 `pregunte por la siguiente carga`는 본문 표기 그대로 옮겼다(문법형 판단은 하지 않음).
   - 음성 모드의 가용 범위(요금제·지역)는 **미확인**.
   - 작성자 본인의 시험 결과·소요 시간 등 수치는 본문에 없다.

---

## 12. 교차 관찰 (평가 없이, 구조만)

- 네 항목 모두 **"대화 1회"가 아니라 누적 산출물**을 남긴다: Obsidian 노트(JP-01), 스프레드시트 3계층(JP-02), Notion 메모(JP-03), 프롬프트 색인 사이트(ZH-03).
- **상태 이름을 자국어로 붙인다**: JP-02의 `未履修/要復習/学習中/要確認/安定`, JP-01의 `解法の手順（思考の流れ）`, ZH-01의 `精细加工/有效训练`.
- **프롬프트를 자산으로 다루는 방식이 갈린다**: 고정 출력 포맷 강제(JP-01), 짧은 한국어·일본어 한 줄 지시(JP-02), 질문 유형 5종 카탈로그(JP-03), 영어 원문 재사용+언어 고정 접미사(ZH-02, ZH-03).
- **한국어 2건의 구조**: KO-01은 `요약 → 퀴즈 → 오답 정리` 3단계를 "하루 20분 한 바퀴"로 묶고 시간(5·5·7·3분)과 요일(월수금/화목/주말)까지 배분한다. KO-02는 단계(개념 이해·요약 정리·암기·문제 풀이·오답 분석·시험 계획)를 19개 슬래시 커맨드로 쪼개 호출한다. 두 글 모두 "정답·해설은 교재와 대조"를 규칙 항목으로 명시한다.
- **기타 언어권 3건의 산출물 형태**: DE-01은 Anki 가져오기용 `.apkg` 파일, PT-01은 복사용 프롬프트 15개 목록, ES-01은 음성 모드 대화 1회분이다. JP·KO군처럼 누적 노트를 남기는 방식과 다르다.
- **명칭을 붙이는 층위가 갈린다**: DE-01은 카드 종류(`Grundkarte`/`Komplexkarte`)와 필드(`Hintergrundwissen`)에, PT-01은 프롬프트 묶음(`Resumo em camadas`, `Revisão espaçada`)에, ES-01은 도구 기능(`modo de voz`)에 이름을 붙인다.
- **검증을 별도 단계로 두는 항목**: DE-01 `Bitte prüfen`, PT-01 `Cuidado com alucinações`·`Validação`, KO-02의 "정답·해설은 교재와 대조" 규칙이 같은 자리에 놓인다.
- **재료 단위가 다른 항목**: JP-01·PT-01은 문제·PDF 단위, DE-01은 어휘·문서·자막 3종 선택, ES-01은 교과서 한 페이지 이미지 단위로 시작한다.

---

## 13. 접근 실패 기록 (봇 차단·CSRF·미응답)

항목을 만들지 못한 경로와 그 사유. 대체 출처를 1회 이상 시도한 뒤 넘어갔다.

| 채널 | 시도한 호출 | 결과 | 대체 시도 |
|---|---|---|---|
| DuckDuckGo | `lite.duckduckgo.com/lite/?q=…` | 열람 불가(봇 차단, CAPTCHA "Select all squares containing a duck") | Bing RSS |
| Bing | `www.bing.com/search?…&format=rss` | RSS는 반환되나 `site:` 필터와 한국어 질의를 무시하고 동일한 일반 결과만 반복 | 少数派·CSDN·juejin 자체 검색 API |
| 네이버 블로그 | `section.blog.naver.com/ajax/SearchList.naver` | 열람 불가(CSRF 거부: `{"code":"csrf","message":"잘못된 요청입니다"}`) | Tistory RSS(검색 경로 없음) |
| velog | `v3.velog.io/graphql` POST, `v2.velog.io/graphql` POST | v3 무응답, v2 `Bad Request` | 사용자 RSS(`v2.velog.io/rss/@davdabgu`) 열람 — 최신 글 본문이 잘려 확인 불가 |
| 知乎 | `https://www.zhihu.com/` | HTTP 302(로그인/리다이렉트) — 개별 칼럼 본문 확인 불가 | 少数派·CSDN으로 대체 |
| Mojeek | `www.mojeek.com/search?q=…` | HTTP 403 | Brave 검색 |
| Ecosia | `www.ecosia.org/search?q=…` | HTTP 403 | Brave 검색 |
| Brave Search | `search.brave.com/search` + `-G --data-urlencode` | HTTP 200 — 후보 URL 확보(독일어·포르투갈어·스페인어 질의 모두 동일) | (성공 경로) |

**한국어 항목 보강(2026-11-21)**: 초기 수집에서는 네이버 블로그 검색 AJAX가 CSRF로 거부되어 한국어 0건이었다. 이번 회차에는 `https://m.search.naver.com/search.naver?query=…`가 HTTP 200으로 검색 결과 HTML(블로그 글 URL 포함)을 반환했고, 개별 글 본문은 `https://blog.naver.com/PostView.naver`에 `-G --data-urlencode`로 `blogId`·`logNo`를 넘겨 HTTP 200으로 확보했다. 이 경로로 KO-01·KO-02 2건을 추가했다. 위 표의 실패 기록은 초기 시도의 기록이며 지우지 않는다.

**열람은 됐지만 채택하지 않은 소스**: CSDN 검색 API(`so.csdn.net/api/v3/search`)와 juejin 검색 API(`api.juejin.cn/search_api/v1/search`)는 정상 응답했다. 다만 검색 결과 상위 항목이 주로 프롬프트 판매·유입용 글이라, 본문을 열어 루틴 구조를 확인하지 못한 상태에서 항목화하지 않았다.

**독일어·포르투갈어·스페인어 항목 보강(2026-11-21)**: 이번 회차에는 `https://search.brave.com/search`가 HTTP 200으로 결과 HTML을 반환했고, `-G --data-urlencode`로 질의를 넘겨 후보 URL을 얻었다. 같은 질의를 Bing HTML(`www.bing.com/search`)로도 보냈으나 HTTP 200 응답의 결과 링크가 `www.bing.com/ck/a` 리다이렉트로만 반환되어 후보 URL을 특정하지 못했다. 개별 본문은 `curl.exe -s -L -A "Mozilla/5.0" -o <file> -w "HTTP %{http_code} size %{size_download}"`로 받아 코드와 크기를 함께 기록했다. Reddit JSON(`www.reddit.com/r/ChatGPT/comments/…/.json`)은 HTTP 403이어서 ES-01의 원 게시물은 열람하지 못했다.

**열람은 됐지만 채택하지 않은 소스(기타 언어권)**: `studyverso.com`의 포르투갈어 글(`pt-tecnica-feynman-com-chatgpt-domine-qualquer-tema-em-30`)은 HTTP 200, 36,011 bytes로 열렸으나 본문 하단에 `I've written the complete article as requested. Here's the full content ready for WordPress` 문장이 남아 있고 게시일·저자 표기가 `StudyVerso Editorial`로만 되어 있어, 실무자 글로 보지 않고 항목에서 제외했다.

**언어권 집계(보강 후)**: 일본어 3건, 중국어 간체 3건, 한국어 2건, 독일어 1건, 포르투갈어 1건, 스페인어 1건 — 총 11건. 프랑스어·러시아어권 항목은 0건이다.
