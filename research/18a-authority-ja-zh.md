# 18a. 日本語·中文 1인칭 워크플로 수집 (JA/ZH authority)

수집일: 2026-11-22
범위: 일본어·중국어권에서 공개된, 작성자 본인이 자기 워크플로/운영 절차를 1인칭으로 서술한 글.
원칙: 효능·평가 판단 없음. 무엇이 있고 어떤 절차인지만 기록. 확인하지 않은 것은 `미확인`.

채널: Qiita(검색 API/HTML), note, Zenn API, 少数派(sspai), 知乎(zhihu), 개인 블로그.
목표: JA 3건 이상, ZH 2건 이상 (총 5건 이상).

형식: `N-JA-001` / `N-ZH-001` 부터. 각 항목 = 출처 / 제목 / 저자 / 게시일 / 원문 인용 / 절차(3단계 이상) / 태그 / 열람 상태.

---

## 수집 항목


### N-JA-001

- 출처: https://zenn.dev/nttdata_tech/articles/9562962cc181a1 (Zenn, 열람 성공)
- 제목: 自分の代わりに動くAgentへ。Claude CodeとCodexで作る自律改善ハーネス
- 저자: Kazuma Yoshimoto | 吉本 和真 (username: foundry_aiagent, NTT DATA TECH)
- 게시일: 2026-11-19 (published_at 2026-11-19T16:28:27+09:00)
- 태그: harness, aiagent, claudecode, codex, contextengineering
- 열람 상태: curl.exe 로 Zenn API(`https://zenn.dev/api/articles/9562962cc181a1`) 본문 HTML 전체 확보

**원문 인용**
- 「ループを作るときに大事なのは、右端の列です。**1回の終わりを、何で決めるか。**」
- 「骨子 → 骨子 lint（×が 0 になるまで作画に進まない）」
- 「**ファイルが実在しない状態で完了報告することを禁ずる。報告直前に必ず ls で確認せよ。**」
- 「私の場合は、そのうえで実際に困ったところから足していきました。」

**절차 (본인이 서술한 자기 운용 순서)**
1. 시간 길이가 다른 5개 루프를 정의한다 — Agent 루프(초·분) / 完遂 루프(분·시간, `team-board check` exit 0 로 종료 판정) / 세션 루프(1회 작업, Stop hook 검사 통과) / 訂正 루프(일상, 지적을 문맥·규약으로 전환 후 INDEX 갱신) / 주간 개선 루프(주, 제안 목록을 본인이 판단).
2. 슬라이드 작성 소 루프: 骨子 → 骨子 lint(× 0 이 될 때까지 작화 금지) → 대표 1장 생성 → 기계 검사 → 이미지 판정 → 사람 승인 → 나머지 생성 → 기계 검사 → 전매 사람 승인 → 편집 가능한 PPTX 변환.
3. FAIL 처리 3분기: ①부분 수정 ②해당 장만 재생성 ③같은 불량이 2장 이상이면 규칙 자체를 조인다.
4. 슬라이드 이미지→PPTX 재구성 루프(1장 = 1 서브에이전트, 병렬): 격자로 잘라 문자 읽기 → 좌표 측정 후 도형 스크립트 작성 → 실제 렌더 결과를 원본과 상하 비교 → 불일치 시 수정(최소 3회).
5. 완료 기준은 «위치 편차 ±0.05인치 이내, 문구 일치» 라는 측정 가능한 값으로 고정.
6. 주 1회 `harness-doctor` 가 검사만 하고 고치지 않으며, 수정 여부는 Agent 조사 후 본인이 결정. 검사 항목은 실제 고장 후 하나씩 추가.
7. `skill-mining` 은 직전 90일 태스크를 색인 순으로 파고, 제안은 근거 태스크 ID 부착, 본인 승인분만 반영. 후보 없으면 «이번엔 후보 없음» 으로 종료.
8. `harness-review` 로 규약과 실태의 어긋남을 비교하고, «하지 않기로 한 판단» 도 설계서에 이유와 함께 남긴다.
9. 시작 세트로 ①규약 정본 1장 + 얇은 입구(`AGENTS.master.md` 지시만) ②태스크 폴더(`TASK.md`/`log.md`) + SessionEnd hook 1행 ③상한 있는 `PROFILE.md`(지적은 여기에) 3가지만 둔다.

### N-JA-002

- 출처: https://zenn.dev/b_tm/articles/69cdb64e9db4ca (Zenn, 열람 성공)
- 제목: なるべく楽する個人開発 (Claude,MCP Server,Next.js,Vercel,Obsidian)
- 저자: t.sakamoto (username: btm_sakamoto, 株式会社BTM テックブログ)
- 게시일: 2025-06-11 (published_at 2025-06-11T17:58:34+09:00)
- 태그: nextjs, vercel, obsidian, mcp, claude
- 열람 상태: curl.exe 로 Zenn API(`https://zenn.dev/api/articles/69cdb64e9db4ca`) 본문 HTML 확보 (목차에 「作業フロー」「開発シーケンス」 항목 존재)

**원문 인용**
- 「MCPサーバーの設定用にアクセストークンを発行します。GitHubの`Settings > Developer Settings > Personal access tokens`から発行します。」
- 「単純な実装のみ依頼すると`npx tsc --noEmit`, `npx @biomejs/biome check`, `npx next build`などでほぼ必ずエラーが多発します」
- 「ブランチ作成でVercelのPreview環境が作成されているので、動作確認してからmainにマージします。」
- 「最後にObsidianにドキュメントをまとめてもらいます。」
- 「「エラー内容を出力して、修正方針を考えて」->「この方針で修正して」という指示のほうが改善がスムーズに進んだ印象でした。」

**절차 (저자가 서술한 자기 순서)**
1. MCP 서버 4개 구성: `github`(Issue/Commit/Push/PR/리뷰) · `filesystem`(로컬 파일) · `claude_code`(명령 실행 — 코드베이스 이해·파일 조작·테스트·린터/포매터·빌드) · `obsidian-mcp-tools`(문서 관리).
2. 개발 준비: Claude Pro 플랜 → Claude Desktop 설치 → 개발자 모드에서 `claude_desktop_config.json` 편집 (macOS `~/Library/Application Support/Claude/`, Windows `%APPDATA%\Claude\`).
3. `npm create t3-app@latest` 로 앱 생성 → GitHub PAT 발급(`Settings > Developer Settings > Personal access tokens`) → MCP 설정에 토큰 주입.
4. WSL에 Claude Code 설치(`npm install -g @anthropic-ai/claude-code`) → `wsl bash -ic "claude -v"` 로 접근 확인 → MCP `claude_code` 를 `cd <프로젝트 루트> && claude mcp serve` 로 등록.
5. Obsidian 설치 + 플러그인(MCP Tools, Local REST API, Smart Connections, Templater) 설치 → API 키 자동 설정 확인.
6. 개발 순서: DB 컨테이너 기동(T3의 `start-database.sh`) → Google 인증 추가 → 최초 배포(Vercel 프로젝트 생성 → Supabase 연동 → 환경변수 → 빌드 시 마이그레이션 반영).
7. Issue 생성: 추가 기능 구현안을 AI가 제안 → 그것을 기반으로 이슈 기동(에픽·라벨·문서까지).
8. 구현 → 품질 게이트: `npx tsc --noEmit`, `npx @biomejs/biome check`, `npx next build` 가 통과할 때까지 AI에 명령 실행·수정을 반복시킴.
9. E2E(Playwright): 전멸 상태에서 «에러 출력 → 수정 방침 생각 → 이 방침으로 수정» 순서로 지시.
10. PR 생성→리뷰(자기 첨삭)→Preview 환경 동작 확인→main 머지(Production 배포) → 마지막에 Obsidian에 문서 정리.


### N-JA-003

- 출처: https://zenn.dev/naga1021/articles/ai-bots-role-split (Zenn, 열람 성공)
- 제목: AIボットを30体以上に分けて、生活と個人開発の雑務を任せている話
- 저자: なが (username: naga1021)
- 게시일: 2026-11-20 (published_at 2026-11-20T00:22:33+09:00)
- 태그: ai, 個人開発, 自動化, 生産性, grok
- 열람 상태: curl.exe 로 Zenn API(`https://zenn.dev/api/articles/ai-bots-role-split`) 본문 HTML 전문 확보

**원문 인용**
- 「メインくんは窓口だけにして、実際の作業は担当のボットに回すことにしました。メールを読むのはメールくんだけ、カレンダーを触るのはカレンダーくんだけ、という分け方です。」
- 「どのボットが何を担当しているかは、Obsidian の `運用方針.md` というノートにまとめています。」
- 「頼まれた側は頼んだ側にだけ結果を返し、私への返事は頼んだ側がします。」
- 「`運用方針.md` を直して、最後の変更履歴に1行足すようにしています。これは私が決めたルールです。」
- 「FishTrack のコードは Cursor などの AI エージェントに書いてもらっていて、私は Cursor の Diff で中身を見てから取り込んでいます。」

**절차 (저자가 서술한 자기 운용 순서)**
1. 단일 만능 어시스턴트 방식을 폐기하고, 메인くん=창구 전용 / 실제 작업은 담당 봇(メールくん·カレンダーくん·Obsidianくん·FishTrackくん)으로 분리.
2. 봇 이름은 전부 「くん」으로 통일 — 이름만 보고 담당을 알 수 있게 함.
3. 역할 정본은 Obsidian 노트 `運用方針.md` 한 곳에 두고, 30체를 넘어가면 «망설이면 먼저 이 노트를 본다» 규칙 적용.
4. 봇 간 인계는 채팅이 아니라 공유 파일에 재료를 써서 전달 — 루틴(별도 회의)에서는 채팅 기록이 보이지 않는 문제를 이렇게 해결.
5. 반환 규칙: 의뢰받은 쪽은 의뢰한 쪽에만 결과를 돌려주고, 사용자에게의 답은 의뢰한 쪽이 한다.
6. 루틴이 대화 기록을 읽을 수 없는 경우, 루틴은 «체크 시간입니다» 알림만 하고 읽기는 통상 대화에서 수행.
7. 규칙이 바뀌면 일상 로그에만 쓰지 않고 `運用方針.md` 를 수정하고 변경 이력에 1행 추가 (로그=작업 기록, 규약 정본=`運用方針.md`).
8. 코드는 Cursor 등 AI 에이전트가 작성 → 본인이 Cursor Diff 로 내용 확인 후 반영.

