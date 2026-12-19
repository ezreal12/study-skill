# 17c. Reddit · Hacker News 영어권 1인칭 워크플로 증언

수집 범위: Reddit / Hacker News 공개 글·댓글의 1인칭 서술. 효능·평가 판단은 쓰지 않고, 무엇이 있고 어떤 절차인지만 기록한다.
표기 규칙: 확인하지 않은 값은 `미확인`. 원문을 직접 열람하지 못한 경우 `열람 불가`로 적고 인용하지 않는다.

## 수집 채널 상태 (진행 중 기록)

- HN Algolia API (`https://hn.algolia.com/api/v1/search`): 사용 완료 → 6건 확보
- Reddit (`https://www.reddit.com/...`): 차단됨 → `열람 불가`, 0건. 상세는 파일 끝 참조
- bsk CLI: 시도함 → `control context` 오류로 실패. 상세는 파일 끝 참조

---

## 항목

### N-EN-201 — 시스템 프롬프트 → 플랜 모드 → 단계별 구현 → 2중 리뷰

- 채널: Hacker News 댓글
- 작성자: `funnyfoobar`
- 작성 시각: 2026-01-31T06:50:56Z (`created_at`)
- 스토리: "Code is cheap. Show me the talk" (`story_id` 46823485)
- 링크: https://news.ycombinator.com/item?id=46834139
- 열람 방식: HN Algolia API 원문 JSON 직접 수신. 열람 완료.

절차:

1. 작업 전에 시스템 레벨 프롬프트를 command/skill 로 실행한다. SOLID, TDD, 테스트 원칙 등 20여 항목을 담는다.
2. 하고 싶은 일의 컨텍스트를 주고 plan mode 를 켜서, 위 시스템 레벨 항목을 따르는 계획 문서를 단계별로 생성하게 한다.
3. 생성된 계획을 직접 검토하고 피드백을 추가해 다시 프롬프트한 뒤 계획을 확정한다.
4. 확정된 계획으로 동료와 짧게 정렬한 뒤, 에이전트에게 단계별 구현을 시킨다. 다음 단계로 넘어가기 전에 에이전트가 자신에게 피드백을 묻도록 지시한다.
5. 각 단계의 코드는 리뷰되고 커밋된 뒤 다음 단계로 간다.
6. 전 단계가 끝나면 수동 테스트와 로컬 리뷰를 한다.
7. 전체를 리뷰하는 전용 skill 을 돌려 피드백을 받는다.
8. 사람 리뷰어와 coderabbit 리뷰를 거친 뒤 staging, UAT, prod 순으로 올린다.

원문 인용:

> "1. I have a system level prompt i execute(command/skill) before I start anything which says things like"
>
> "2. I give it the context of what I need to accomplish, and toggle the plan mode ask it follow the above things I have set at system level, and generate me a document to review step by step"
>
> "3. I review everything, add feedback to the generated plan, prompt again, and finally finalize the plan"
>
> "4. now that the plan is finalized, I would have a small alignment with co-workers and ask it implement step by step, and then before proceeding with next step, i will tell it to ask me for feedback"
>
> "each steps code is reviewed and commited, before proceeding to next step"

태그: `#HN` `#댓글` `#Claude-Code` `#plan-mode` `#시스템프롬프트` `#skill` `#단계별커밋` `#코드리뷰` `#1인칭`

---

### N-EN-202 — Windsurf 스캐폴딩 → 리서치 → Workbench 프롬프트 → Droid 체인

- 채널: Hacker News 댓글
- 작성자: `data_delaurier`
- 작성 시각: 2025-05-29T22:22:12Z
- 스토리: "Understanding Droids" (`story_id` 44130545)
- 링크: https://news.ycombinator.com/item?id=44130948
- 열람 방식: HN Algolia API 원문 JSON 직접 수신. 열람 완료.

절차:

1. Windsurf 로 구조와 초기 코드를 잡고 GitHub 에 푸시한다.
2. 추가할 기능을 정하고 Grok/Sonnet/o3/o4-mini 계열 API 로 리서치한다.
3. Anthropic Workbench 로 개발 계획과 프롬프트를 만든다.
4. 계획과 프롬프트를 Factory AI 의 Code Droid 에 넘긴다.
5. 빌드된 것을 테스트한 뒤 Reliability, Knowledge, Product 순으로 다른 Droid 들을 이어서 돌린다.

원문 인용:

> "Here is my workflow now (use whatever tools you want, not here to argue over that stuff):"
>
> "1. Use Windsurf to flesh out the structure and initial code, push to GitHub."
>
> "2. Decide what features I want to add, do some research using Grok/Sonnet-3.6/o3/o4-mini APIs (yes, I'm crazy)."
>
> "3. Create a development plan and prompt using the Anthropic Workbench (my favorite prompt building method)."
>
> "4. Send the plan and prompt to Factory AI's Code Droid (code agent)."
>
> "After testing everything that's built, I continue through their different Droids (Reliability, Knowledge, and Product) until I have what I envisioned in the first place."

태그: `#HN` `#댓글` `#Windsurf` `#Factory-AI` `#Droid` `#Anthropic-Workbench` `#프롬프트체인` `#1인칭`

---


### N-EN-203 — 슬래시 커맨드 체인 create-issue → plan-issue → build-plan → pr-into-dev

- 채널: Hacker News 댓글
- 작성자: `stult`
- 작성 시각: 2026-06-03T20:56:53Z
- 스토리: "AI outperforms law professors in Stanford Law study" (`story_id` 48377761)
- 링크: https://news.ycombinator.com/item?id=48389924
- 열람 방식: HN Algolia API 원문 JSON 직접 수신. 열람 완료.
- 직업 맥락: 법률 문서 작성과 코드 작성을 병행하는 사용자로 자칭.

절차:

1. `create-issue` — 원하는 일을 짧게 쓰면 에이전트가 요구사항과 인수 기준을 채워 이슈 설명을 만든다. 사용자가 검토·수정하고 에이전트가 GitHub 이슈에 게시한다.
2. `plan-issue` — 나중에 돌아와서, 그 시점의 최신 코드 상태를 컨텍스트로 넣어 구체적 구현 계획을 만들게 한다. 결과를 다시 검토·수정하고 원래 이슈에 댓글로 게시한다.
3. `build-plan` — 확정된 계획으로 구현을 진행시킨다.
4. `pr-into-dev` — 결과를 dev 브랜치로 PR 로 올린다.
5. 보조 규칙: 테스트 커버리지 100% 를 요구해 모든 줄을 실제로 실행하게 한다. 복잡한 작업은 에이전트가 하위 이슈로 분해하게 한다.

원문 인용:

> "I have a chain of slash commands like this: create-issue -> plan-issue -> build-plan -> pr-into-dev."
>
> "I write a relatively brief description of what I want accomplished to create the issue, and then the agent fleshes out my description with more detailed requirements and acceptance criteria."
>
> "I have planning separated because I often create issues quickly when something occurs to me and then circle back at a later date to implement, and want the agent to create the concrete implementation plan with an up-to-date snapshot of the code in context."
>
> "especially requiring 100% test coverage because forcing it to exercise every line of code avoids hallucinated dummy tests that assert on nothing"

태그: `#HN` `#댓글` `#슬래시커맨드` `#이슈기반워크플로` `#계획분리` `#커버리지100` `#1인칭`

---

### N-EN-204 — CI 제약을 먼저 깔고 AGENTS.md 로 강제하는 DevOps 워크플로

- 채널: Hacker News 댓글
- 작성자: `gchamonlive`
- 작성 시각: 2026-05-31T18:01:28Z
- 스토리: "The Speed of Prototyping in the Age of AI" (`story_id` 48347153)
- 링크: https://news.ycombinator.com/item?id=48347996
- 열람 방식: HN Algolia API 원문 JSON 직접 수신. 열람 완료.
- 직업 맥락: DevOps 엔지니어, 연초부터 에이전트만으로 코딩한다고 서술.

절차:

1. 에이전트에게 ruff, pyright, pytest 기반 코드 품질 CI 파이프라인을 만들게 해 스타일·일관성·순환 복잡도를 통제한다.
2. `AGENTS.md` 에 "모든 코딩 세션 끝에 이 도구들을 실행할 것" 을 명시한다.
3. 기존 프로젝트를 받아들이는 경우 에이전트로 코드를 탐색해 리팩터링 지점을 찾고 먼저 정리한다.
4. 작업 항목(카드)을 CLI 로 JSON/Markdown/CSV 로 뽑아 회의 기록·요구사항과 함께 컨텍스트에 넣고, 에이전트와 길게 대화해 설명과 인수 기준을 다듬은 뒤 한꺼번에 푸시한다.
5. CI 파이프라인·Terraform·자동화 작업은 지정된 작업 항목을 기반으로 에이전트를 띄우고, 실행 중 출력을 계속 읽으며 방향을 잡아 준다.
6. 세션이 끝나면 변경 전체를 리뷰하고, 필요하면 후속 세션으로 리팩터링한다. 마지막에 수동 테스트를 한다.
7. 자신이 만든 CLI 는 기본이 no-op 이라 먼저 할 일을 출력하고, 승인해야 실제 보드에 커밋하게 해 둔다.

원문 인용:

> "I think it's really important to get your constraints sorted out as soon as possible, so have your agent create a CI pipeline for code quality testing, like with ruff, pyright and pytest, to control style, code consistency and cyclomatic complexity."
>
> "Put in the AGENTS.md explicit instructions that the agent must run these tools at the end of every coding session."
>
> "If adopting a new project, use the agent to explore the code and see which refactoring points are worth tackling."
>
> "I then launch the agents and read the agent output attentively. This is very important. You can't just prompt and leave, you need to be present all the time so you can steer the agent into solving the right problems."
>
> "so I'll have all my clis be no-op by default, so they will first print all they'll do and if I think the changes make sense I approve them and let the script commit to the canonical board"

태그: `#HN` `#댓글` `#DevOps` `#CI` `#AGENTS.md` `#린트게이트` `#no-op-dry-run` `#1인칭`

---

### N-EN-205 — 요구사항 → 코드 생성 → 리뷰 → 문서 링크로 교정 → 직접 개입

- 채널: Hacker News 댓글
- 작성자: `agotterer`
- 작성 시각: 2025-06-03T01:12:55Z
- 스토리: "My AI skeptic friends are all nuts" (`story_id` 44163063)
- 링크: https://news.ycombinator.com/item?id=44165216
- 열람 방식: HN Algolia API 원문 JSON 직접 수신. 열람 완료.

절차:

1. 요구사항을 명확하게 제시하고, 한 번에 목표 하나만 다룬다.
2. 필요하면 LLM 으로 요구사항 문장을 정리해 다시 LLM 에 입력한다.
3. 생성된 코드를 직접 리뷰한다.
4. 오래된 API/기능을 쓰면 해당 문서 링크를 주고 "X 를 써서 업데이트하라" 고 지시한다.
5. 프롬프트와 지시를 반복해 원하는 동작이 나올 때까지 돌리고, 계속 안 되면 그때 직접 개입한다.

원문 인용:

> "My workflow is to first provide clear requirements, generally one objective at a time. Sometimes I use an llm to format the requirements for the llm to generate code from."
>
> "It then writes some code, and I review it. If I notice something is outdated I give it a link to the docs and tell it to update it using X."
>
> "Claude wrote the code using a batch endpoint because the steaming endpoint was just released and I don't think it was aware of it."
>
> "Then it's just about prompting and directing the llm until it works the way I want. When it's really not working, then I jump in."

태그: `#HN` `#댓글` `#요구사항단일화` `#코드리뷰` `#문서링크교정` `#수동개입` `#1인칭`

---

### N-EN-206 — 먼저 탐색, 그 다음 요구사항을 문서화해 클린 슬레이트로 재시작

- 채널: Hacker News 댓글
- 작성자: `sottol`
- 작성 시각: 2025-05-16T16:01:06Z
- 스토리: "A Research Preview of Codex" (`story_id` 44006345)
- 링크: https://news.ycombinator.com/item?id=44007014
- 열람 방식: HN Algolia API 원문 JSON 직접 수신. 열람 완료.
- 맥락: Gemini 2.5 Pro 로 JSON 스펙에서 C 라이브러리를 생성하는 사이드 프로젝트 2~3주 진행.

절차:

1. 프로젝트를 먼저 탐색하며 LLM 이 자신의 작업 흐름에 어떻게 끼는지 시험한다.
2. 가능한 한 매우 구체적인 프롬프트를 쓴다. 탐색 대화보다 직접 지시를 선호한다고 서술.
3. 방향이 바뀌며 코드베이스가 엉키면, 요구사항을 문서로 정리한 뒤 새로 시작하는 방식을 제안한다.
4. 코드를 짧고 자급자족적인 모듈로 유지한다.
5. 변경 제안을 대화로 스펙화해 다른 세션에서 구현하는 방식은 시도했으나 잘 되지 않았다고 적음.
6. 최종적으로는 코드베이스를 이해해야 지시가 가능하다고 서술.

원문 인용:

> "Maybe the way to go is to first explore, then codify all the requirements and start afresh from a clean slate instead of trying to evolve the code-base."
>
> "I got much better results with very precise prompts."
>
> "I've tried to discuss proposed changes a few times to generate a spec to implement in another session but it takes time and was not super successful. Another thing to practice."
>
> "A bit of a later realization, but modular code and short, self-contained modules are really important though this might depend on your workflow."

태그: `#HN` `#댓글` `#탐색후재작성` `#모듈화` `#정밀프롬프트` `#스펙분리시도` `#1인칭`

---

## 수집 결과 및 실패한 채널

### 확보

- HN Algolia API 로 6건 확보: N-EN-201 ~ N-EN-206. 모두 댓글 원문 JSON 을 직접 수신해 인용했다.
- 사용한 엔드포인트: `https://hn.algolia.com/api/v1/search`
- 사용한 검색어: `my workflow claude code`, `here is my workflow`, `my workflow for writing code with agents`, `my workflow is to first then`
- 모든 호출에 `tags=comment`, `hitsPerPage=4` 또는 `5` 를 붙였다. 도구 가드가 `&` `|` `;` `>` 를 막아 `-G --data-urlencode` 방식만 사용 가능했다.

### Reddit — 실패

- 시도 1: `curl.exe -sS -L --max-time 12 -A "Mozilla/5.0 research-collector" "https://www.reddit.com/search.json?q=my%20workflow%20claude%20code"`
- 증상: JSON 이 아니라 HTML 차단 페이지가 반환되었다. 본문에 `You've been blocked by network security.` 와 `File a ticket` 문구가 있었다.
- 시도 2: `bsk open "https://www.reddit.com/r/ClaudeAI/search.json?q=workflow"`
- 증상: `error: the control context no longer belongs to the current document or control state`
- 시도 3: `bsk read` — 빈/기본 문서 상태만 반환. Reddit 결과 없음.
- 시도 4: `bsk open "https://old.reddit.com/r/ClaudeAI/search.json?q=my+workflow"`
- 증상: `error: the control context no longer belongs to the current document or control state` + `details: This action requires a valid control context from cooperate sync`
- 결론: Reddit 은 이번 실행에서 `열람 불가`. Reddit 출처 항목은 0건이며, Reddit 본문을 인용한 항목은 없다.

### 미확인

- Reddit 측 1인칭 워크플로 항목: `미확인`
- HN 댓글 작성자의 실제 직무·소속: 각 댓글 자기서술 외에는 `미확인`
- HN 댓글이 달린 원문 글의 내용: 링크만 확인했고 본문은 `미확인`. 인용은 댓글 본문에만 한정했다.
- N-EN-202 의 `Factory AI` 서비스 현황: `미확인`
- N-EN-206 의 사이드 프로젝트 저장소 현재 상태: `미확인`
