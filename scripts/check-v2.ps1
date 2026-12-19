<#
  check-v2.ps1 — v2 설계 문서 검사기

  사용:
    powershell -ExecutionPolicy Bypass -File scripts/check-v2.ps1 -Check A1
    powershell -ExecutionPolicy Bypass -File scripts/check-v2.ps1 -All

  종료 코드: 통과 0, 실패 1.
  출력: PASS/FAIL 한 줄 + 실패마다 "  - 사유".

  체크리스트 11개
    A1  v2 md 5개 이상(95- 제외), 그중 5개 이상이 '## ' 5개 이상, 금지 표기 0, 표 셀 수 일치
    A2  역할 ID·결정 ID·산출물 파일명 집합 차집합 0, D ID 중복 0
    A3  01~05 상단 superseded 표기 5건, 링크 파일 실존
    B1  91-requests.md 17행 6열, 빈칸 0
    B2  30-knowledge.md·00-spec.md에 4경로 단어 4개 + 산출물 4개
    B3  20-flows.md에 5단계 단어 5개 + 이탈 조건 + 설명 요청 규칙
    B4  03-catalog-remap.md 94행, 94 = 55 + 39 산수
    B5  93-scenarios.md 시나리오 표 3개, 4열, 빈칸 0
    C1  96-gaps §2 외부 의존성 표 4행 이상 5열, 빈칸 0, 미정|TBD|TODO 0
    C2  97-decisions 표 6행 이상 6열, 빈칸 0, ID 중복 0
    C3  05-search-engine http URL 3개 이상, 2026-12-01 3회 이상, ## 6. 미확인
#>
[CmdletBinding()]
param(
    [ValidateSet('A1', 'A2', 'A3', 'B1', 'B2', 'B3', 'B4', 'B5', 'C1', 'C2', 'C3')]
    [string]$Check,
    [switch]$All
)

$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

# 저장소 루트: scripts/ 의 부모. 없으면 현재 디렉터리.
$Root = Split-Path -Parent $PSScriptRoot
if (-not (Test-Path -LiteralPath (Join-Path $Root 'docs/design/v2'))) {
    $Root = (Get-Location).Path
}

$script:Checklists = [ordered]@{
    'A1' = 'v2 md >=5(95- 제외), ## >=5 문서 >=5, TODO/TBD/작성 중/(미정) 0, 표 셀 수 일치'
    'A2' = '역할 ID/결정 ID/산출물 파일명 차집합 0, D ID 중복 0, 00-spec 9/13/136 단위 라벨, 9 vs 13 미확인 0'
    'A3' = '01~05 superseded 5건, 링크 실존'
    'B1' = '91-requests 17행 6열 빈칸 0, R11·R12·C1·C2·C5 상태 제외 0'
    'B2' = '30-knowledge·00-spec 4경로 4개 + 산출물 4개'
    'B3' = '20-flows 5단계 5개 + 이탈 조건 + 설명 요청 규칙'
    'B4' = '03-catalog-remap 94행, 94 = 55 + 39'
    'B5' = '93-scenarios 표 3개 4열 빈칸 0'
    'C1' = '96-gaps §2 외부 의존성 표 4행 이상 5열 빈칸 0, 미정|TBD|TODO 0'
    'C2' = '97-decisions 표 6행 이상 6열 빈칸 0, ID 중복 0'
    'C3' = '05-search-engine http URL 3개 이상, 2026-12-01 3회 이상, ## 6. 미확인'
}

function Get-Lines([string]$rel) {
    $p = Join-Path $Root $rel
    if (-not (Test-Path -LiteralPath $p)) { throw "파일 없음: $rel" }
    return @(Get-Content -LiteralPath $p -Encoding UTF8)
}

function Get-Raw([string]$rel) {
    $p = Join-Path $Root $rel
    if (-not (Test-Path -LiteralPath $p)) { throw "파일 없음: $rel" }
    return (Get-Content -LiteralPath $p -Encoding UTF8 -Raw)
}

function Get-Cells([string]$line) {
    $t = $line.Trim()
    if ($t.StartsWith('|')) { $t = $t.Substring(1) }
    if ($t.EndsWith('|')) { $t = $t.Substring(0, $t.Length - 1) }
    return @($t -split '\|' | ForEach-Object { $_.Trim() })
}

function Get-RoleIds([string]$rel) {
    $out = @()
    foreach ($l in (Get-Lines $rel)) {
        if ($l -match '^\|\s*(A|L|T|E|R|C)\s*\|\s*(Advisor|Librarian|Tutor|Editor|Roommate|Cartographer)\s*\|') {
            $out += $Matches[1]
        }
    }
    return @($out | Sort-Object -Unique)
}

function Get-MdFiles([string]$rel) {
    $p = Join-Path $Root $rel
    if (-not (Test-Path -LiteralPath $p)) { throw "디렉터리 없음: $rel" }
    return @(Get-ChildItem -LiteralPath $p -Filter *.md | Sort-Object Name)
}

function Strip-CodeSpans([string[]]$Lines) {
    # 펜스 코드블록(```...```)과 인라인 코드(`...`)를 제거한다. 줄 수는 보존한다.
    $out = New-Object System.Collections.Generic.List[string]
    $inFence = $false
    foreach ($l in $Lines) {
        if ($l -match '^\s*```') { $inFence = -not $inFence; $out.Add(''); continue }
        if ($inFence) { $out.Add(''); continue }
        $out.Add(($l -replace '`[^`]*`', ''))
    }
    return $out.ToArray()
}

# ---------------------------------------------------------------- A1
function Test-A1 {
    $errs = @()
    # 검사 결과 요약 파일(95-)만 A1 목록에서 제외한다. 조사·결정 문서(96-, 97-)는 검사 대상이다.
    $md = @(Get-MdFiles 'docs/design/v2' | Where-Object { $_.Name -notmatch '^95-' })
    if ($md.Count -lt 5) { $errs += "v2 md $($md.Count)개 (5개 이상 필요)" }
    $rich = @()
    foreach ($f in $md) {
        $ls = @(Get-Content -LiteralPath $f.FullName -Encoding UTF8)
        $h2 = @($ls | Where-Object { $_ -match '^## ' }).Count
        if ($h2 -ge 5) { $rich += $f.Name }
        $plain = @(Strip-CodeSpans $ls)
        for ($i = 0; $i -lt $plain.Count; $i++) {
            if ($plain[$i] -match 'TODO|TBD|작성 중|\(미정\)') {
                $errs += ("{0}:{1}: 금지 표기 -> {2}" -f $f.Name, ($i + 1), $plain[$i].Trim())
            }
        }
        $hdr = -1
        $ln = 0
        foreach ($l in $ls) {
            $ln++
            if ($l -match '^\s*\|') {
                $c = ([regex]::Matches($l, '\|')).Count
                if ($hdr -lt 0) { $hdr = $c }
                elseif ($c -ne $hdr) {
                    $errs += ("{0}:{1} 표 셀 수 불일치 ({2} != {3})" -f $f.Name, $ln, $c, $hdr)
                }
            }
            else { $hdr = -1 }
        }
    }
    if ($rich.Count -lt 5) {
        $errs += ("'## ' 5개 이상 문서 {0}개 (5개 이상 필요): {1}" -f $rich.Count, ($rich -join ','))
    }
    return $errs
}

# ---------------------------------------------------------------- A2
function Test-A2 {
    $errs = @()
    # 1) 역할 ID
    $r10 = @(Get-RoleIds 'docs/design/v2/10-roles.md')
    $r00 = @(Get-RoleIds 'docs/design/v2/00-spec.md')
    if ($r10.Count -ne 6) { $errs += "10-roles 역할 ID $($r10.Count)개 (6개 기대): $($r10 -join ',')" }
    $only10 = @($r10 | Where-Object { $r00 -notcontains $_ })
    $only00 = @($r00 | Where-Object { $r10 -notcontains $_ })
    if ($only10.Count -gt 0) { $errs += "10-roles에만 있는 역할 ID: $($only10 -join ',')" }
    if ($only00.Count -gt 0) { $errs += "00-spec에만 있는 역할 ID: $($only00 -join ',')" }

    # 2) 결정 ID
    $dDef = @()
    $dDup = @()
    foreach ($l in (Get-Lines 'docs/design/05-decisions-and-roadmap.md')) {
        if ($l -match '^\|\s*(D\d{1,2})\s*\|') {
            $id = $Matches[1]
            if ($dDef -contains $id) { $dDup += $id } else { $dDef += $id }
        }
    }
    if ($dDef.Count -eq 0) { $errs += '05-decisions-and-roadmap.md에서 D ID를 찾지 못함' }
    if ($dDup.Count -gt 0) { $errs += "D ID 중복: $(($dDup | Sort-Object -Unique) -join ',')" }
    $dRef = @()
    foreach ($f in (Get-MdFiles 'docs/design/v2')) {
        $raw = Get-Content -LiteralPath $f.FullName -Encoding UTF8 -Raw
        foreach ($m in [regex]::Matches($raw, '(?<![A-Za-z0-9])D\d{1,2}(?![0-9])')) { $dRef += $m.Value }
    }
    $dRef = @($dRef | Sort-Object -Unique)
    $badRef = @($dRef | Where-Object { $dDef -notcontains $_ })
    if ($badRef.Count -gt 0) { $errs += "v2가 정의되지 않은 D ID를 참조: $($badRef -join ',')" }

    # 3) 산출물 파일명
    $f10 = @()
    foreach ($l in (Get-Lines 'docs/design/v2/10-roles.md')) {
        if ($l -match '^\|\s*`([a-z_]+\.md)`\s*\|') { $f10 += $Matches[1] }
    }
    $f10 += 'learner_record'
    $f10 = @($f10 | Sort-Object -Unique)
    $f00 = @()
    foreach ($l in (Get-Lines 'docs/design/v2/00-spec.md')) {
        if ($l -match '^\|\s*`([a-z_]+\.md)`\s*\|') { $f00 += $Matches[1] }
    }
    $f00 += 'learner_record'
    $f00 = @($f00 | Sort-Object -Unique)
    if ($f10.Count -lt 7) { $errs += "10-roles 산출물 파일 $($f10.Count)개 (7개 기대): $($f10 -join ',')" }
    $onlyF10 = @($f10 | Where-Object { $f00 -notcontains $_ })
    $onlyF00 = @($f00 | Where-Object { $f10 -notcontains $_ })
    if ($onlyF10.Count -gt 0) { $errs += "10-roles에만 있는 파일: $($onlyF10 -join ',')" }
    if ($onlyF00.Count -gt 0) { $errs += "00-spec에만 있는 파일: $($onlyF00 -join ',')" }

    # 4) 호출 산수 단위 라벨 (00-spec §4)
    $specLines = @(Get-Lines 'docs/design/v2/00-spec.md')
    $specRaw = ($specLines -join "`n")
    $units = @(
        @{ Label = '학습 세션 1회 상한'; Value = '9' },
        @{ Label = '역할별 합계'; Value = '13' },
        @{ Label = '월 합계'; Value = '136' }
    )
    foreach ($u in $units) {
        $hit = $null
        foreach ($l in $specLines) {
            if ($l -notmatch '^\s*\|') { continue }
            $c = @(Get-Cells $l)
            if ($c.Count -ge 4 -and $c[0] -eq $u.Label) { $hit = $c; break }
        }
        if (-not $hit) {
            $errs += "00-spec.md 호출 산수 행 없음: $($u.Label)"
            continue
        }
        if (-not $hit[1].Contains($u.Value)) {
            $errs += "00-spec.md $($u.Label) 값에 $($u.Value) 없음: $($hit[1])"
        }
        if ([string]::IsNullOrWhiteSpace($hit[2]) -or -not $hit[2].Contains('호출')) {
            $errs += "00-spec.md $($u.Label) 단위 라벨 없음(2번째 열에 '호출' 필요): $($hit[2])"
        }
    }
    if ($specRaw -match '9\s*vs\s*13') {
        $errs += '00-spec.md에 해소되지 않은 "9 vs 13" 미확인 문구가 남아 있음'
    }

    return $errs
}

# ---------------------------------------------------------------- A3
function Test-A3 {
    $errs = @()
    $v1 = @(
        'docs/design/01-alter-framework.md',
        'docs/design/02-app-architecture.md',
        'docs/design/03-hint-feature.md',
        'docs/design/04-llm-engine.md',
        'docs/design/05-decisions-and-roadmap.md'
    )
    $marked = 0
    foreach ($rel in $v1) {
        if (-not (Test-Path -LiteralPath (Join-Path $Root $rel))) {
            $errs += "파일 없음: $rel"
            continue
        }
        $head = @(Get-Content -LiteralPath (Join-Path $Root $rel) -Encoding UTF8 -TotalCount 5)
        $line = $head | Where-Object { $_ -match 'superseded by v2' } | Select-Object -First 1
        if (-not $line) {
            $errs += "superseded 표기 없음(상단 5줄): $rel"
            continue
        }
        $marked++
        $link = $null
        if ($line -match '\(([^)]+\.md)\)') { $link = $Matches[1] }
        if (-not $link) {
            $errs += "superseded 줄에 v2 문서 링크 없음: $rel"
        }
        elseif (-not (Test-Path -LiteralPath (Join-Path $Root $link))) {
            $errs += "링크 대상 없음: $rel -> $link"
        }
    }
    if ($marked -ne 5) { $errs += "superseded 표기 $marked건 (5건 기대)" }
    return $errs
}

# ---------------------------------------------------------------- B1
function Test-B1 {
    $errs = @()
    $ls = Get-Lines 'docs/design/v2/91-requests.md'
    $ids = @()
    foreach ($l in $ls) {
        if ($l -match '^\|\s*(R\d{1,2}|C\d)\s*\|') {
            $cells = @(Get-Cells $l)
            $ids += $cells[0]
            if ($cells.Count -ne 6) {
                $errs += ("{0}: 열 {1}개 (6개 기대)" -f $cells[0], $cells.Count)
                continue
            }
            for ($i = 0; $i -lt 6; $i++) {
                if ([string]::IsNullOrWhiteSpace($cells[$i])) {
                    $errs += ("{0}: {1}번째 열 빈칸" -f $cells[0], ($i + 1))
                }
            }
        }
    }
    $strict = @('R11', 'R12', 'C1', 'C2', 'C5')
    foreach ($l in $ls) {
        if ($l -notmatch '^\|\s*(R\d{1,2}|C\d)\s*\|') { continue }
        $cells = @(Get-Cells $l)
        if ($cells.Count -ne 6) { continue }
        if ($strict -contains $cells[0] -and $cells[5] -eq '제외') {
            $errs += ("{0}: 상태가 '제외' (제외 불가 행)" -f $cells[0])
        }
    }
    if ($ids.Count -ne 17) { $errs += "데이터 행 $($ids.Count)개 (17개 기대)" }
    $expect = @()
    for ($i = 1; $i -le 12; $i++) { $expect += "R$i" }
    for ($i = 1; $i -le 5; $i++) { $expect += "C$i" }
    $missing = @($expect | Where-Object { $ids -notcontains $_ })
    $extra = @($ids | Where-Object { $expect -notcontains $_ })
    if ($missing.Count -gt 0) { $errs += "누락 ID: $($missing -join ',')" }
    if ($extra.Count -gt 0) { $errs += "예상 밖 ID: $($extra -join ',')" }
    return $errs
}

# ---------------------------------------------------------------- B2
function Test-B2 {
    $errs = @()
    $k30 = Get-Raw 'docs/design/v2/30-knowledge.md'
    $k00 = Get-Raw 'docs/design/v2/00-spec.md'
    $paths = @('P1 내 자료', 'P2 검색 근거', 'P3 불확실 표시', 'P4 보류')
    $outs = @('gaps.md', 'shelf.md', 'attempts/', 'unknown.md')
    foreach ($p in $paths) {
        if (-not $k30.Contains($p)) { $errs += "30-knowledge.md에 없음: $p" }
        if (-not $k00.Contains($p)) { $errs += "00-spec.md에 없음: $p" }
    }
    foreach ($o in $outs) {
        if (-not $k30.Contains($o)) { $errs += "30-knowledge.md에 없음: $o" }
        if (-not $k00.Contains($o)) { $errs += "00-spec.md에 없음: $o" }
    }
    return $errs
}

# ---------------------------------------------------------------- B3
function Test-B3 {
    $errs = @()
    $raw = Get-Raw 'docs/design/v2/20-flows.md'
    $stages = @('사전질문', '시도', '피드백', '설명 요청', '재진술')
    foreach ($s in $stages) {
        if (-not $raw.Contains($s)) { $errs += "20-flows.md에 단계 없음: $s" }
    }
    if (-not $raw.Contains('이탈 조건')) {
        $errs += '20-flows.md에 이탈 조건 열 없음'
    }
    else {
        $ls = Get-Lines 'docs/design/v2/20-flows.md'
        $idx = -1
        for ($i = 0; $i -lt $ls.Count; $i++) {
            if ($ls[$i] -match '^\s*\|' -and (@(Get-Cells $ls[$i]) -contains '이탈 조건')) { $idx = $i; break }
        }
        if ($idx -lt 0) {
            $errs += '이탈 조건 헤더 행을 찾지 못함'
        }
        else {
            $col = [array]::IndexOf(@(Get-Cells $ls[$idx]), '이탈 조건')
            $rows = 0
            for ($j = $idx + 2; $j -lt $ls.Count -and $ls[$j] -match '^\s*\|'; $j++) {
                $c = @(Get-Cells $ls[$j])
                $rows++
                if ($c.Count -le $col -or [string]::IsNullOrWhiteSpace($c[$col])) {
                    $errs += "이탈 조건 빈칸: 행 $($j + 1)"
                }
            }
            if ($rows -lt 5) { $errs += "이탈 조건 데이터 행 $rows개 (5개 기대)" }
        }
    }
    if (-not $raw.Contains('## 2.')) { $errs += '20-flows.md에 설명 규칙 절(## 2.) 없음' }
    foreach ($id in @('E1', 'E2', 'E6', 'L1', 'L5')) {
        if (-not $raw.Contains($id)) { $errs += "20-flows.md에 설명 규칙 없음: $id" }
    }
    if (-not $raw.Contains('버튼')) { $errs += '20-flows.md에 버튼형 설명 규칙 없음' }
    return $errs
}

# ---------------------------------------------------------------- B4
function Test-B4 {
    $errs = @()
    $rel = 'docs/research/v2/03-catalog-remap.md'
    $ls = Get-Lines $rel
    $rows = @($ls | Where-Object { $_ -match '^\|\s*`?(T|N)-[A-Z]{2}-\d+\s*`?\s*\|' })
    if ($rows.Count -ne 94) { $errs += "카탈로그 행 $($rows.Count)개 (94개 기대)" }
    $raw = Get-Raw $rel
    if (-not $raw.Contains('94 = 55 + 39')) { $errs += '산수 "94 = 55 + 39" 없음' }
    if (-not $raw.Contains('미분류 0')) { $errs += '"미분류 0" 없음' }
    if ($raw -notmatch '\|\s*배정\s*\|\s*\*\*55\*\*\s*\|') { $errs += '배정 55 합계 행 없음' }
    if ($raw -notmatch '\|\s*미사용\s*\|\s*\*\*39\*\*\s*\|') { $errs += '미사용 39 합계 행 없음' }
    return $errs
}

# ---------------------------------------------------------------- B5
function Test-B5 {
    $errs = @()
    $ls = Get-Lines 'docs/design/v2/93-scenarios.md'
    $heads = @()
    for ($i = 0; $i -lt $ls.Count; $i++) {
        if ($ls[$i] -match '^\s*\|') {
            $c = @(Get-Cells $ls[$i])
            if ($c.Count -eq 4 -and $c[0] -eq '입력' -and $c[1] -eq '출력' -and $c[2] -eq '판정 기준' -and $c[3] -eq '중단 조건') {
                $heads += $i
            }
        }
    }
    if ($heads.Count -ne 3) { $errs += "시나리오 표 $($heads.Count)개 (3개 기대)" }
    $total = 0
    foreach ($h in $heads) {
        if ($ls[$h + 1] -notmatch '^\s*\|[\s\-:|]+\|\s*$') {
            $errs += "표 헤더 다음 줄이 구분선이 아님: 행 $($h + 2)"
        }
        $rows = 0
        for ($j = $h + 2; $j -lt $ls.Count -and $ls[$j] -match '^\s*\|'; $j++) {
            $c = @(Get-Cells $ls[$j])
            $rows++
            if ($c.Count -ne 4) { $errs += "행 $($j + 1): 열 $($c.Count)개 (4개 기대)"; continue }
            for ($k = 0; $k -lt 4; $k++) {
                if ([string]::IsNullOrWhiteSpace($c[$k])) { $errs += "행 $($j + 1): $($k + 1)번째 열 빈칸" }
            }
        }
        $total += $rows
        if ($rows -lt 5) { $errs += "표(행 $($h + 1)) 데이터 행 $rows개 (5개 기대)" }
    }
    if ($total -lt 15) { $errs += "시나리오 데이터 행 합계 $total개 (15개 기대)" }
    return $errs
}

# ---------------------------------------------------------------- C1
function Test-C1 {
    $errs = @()
    $rel = 'docs/design/v2/96-gaps.md'
    $ls = Get-Lines $rel
    $start = -1
    for ($i = 0; $i -lt $ls.Count; $i++) {
        if ($ls[$i] -match '^##\s+2\.\s*외부 의존성 대장') { $start = $i; break }
    }
    if ($start -lt 0) {
        $errs += "$rel 에 '## 2. 외부 의존성 대장' 절 없음"
        return $errs
    }
    $end = $ls.Count
    for ($j = $start + 1; $j -lt $ls.Count; $j++) {
        if ($ls[$j] -match '^##\s') { $end = $j; break }
    }
    $cols = 0
    $rows = 0
    for ($i = $start + 1; $i -lt $end; $i++) {
        if ($ls[$i] -notmatch '^\s*\|') { continue }
        if ($ls[$i] -match '^\s*\|[\s\-:|]+\|\s*$') { continue }
        $c = @(Get-Cells $ls[$i])
        if ($cols -eq 0) { $cols = $c.Count; continue }
        $rows++
        if ($c.Count -ne $cols) {
            $errs += ("96-gaps.md:{0} 열 {1}개 ({2}개 기대)" -f ($i + 1), $c.Count, $cols)
            continue
        }
        for ($k = 0; $k -lt $c.Count; $k++) {
            if ([string]::IsNullOrWhiteSpace($c[$k])) {
                $errs += ("96-gaps.md:{0} {1}번째 열 빈칸" -f ($i + 1), ($k + 1))
            }
            if ($c[$k] -match '미정|TBD|TODO') {
                $errs += ("96-gaps.md:{0} 금지 표기 -> {1}" -f ($i + 1), $c[$k])
            }
        }
    }
    if ($cols -ne 5) { $errs += "96-gaps.md §2 표 열 $cols 개 (5개 기대)" }
    if ($rows -lt 4) { $errs += "96-gaps.md §2 데이터 행 $rows 개 (4개 이상 필요)" }
    return $errs
}

# ---------------------------------------------------------------- C2
function Test-C2 {
    $errs = @()
    $rel = 'docs/design/v2/97-decisions.md'
    $ls = Get-Lines $rel
    $cols = 0
    $rows = 0
    $ids = @()
    $hdrFound = $false
    for ($i = 0; $i -lt $ls.Count; $i++) {
        if ($ls[$i] -notmatch '^\s*\|') { continue }
        if ($ls[$i] -match '^\s*\|[\s\-:|]+\|\s*$') { continue }
        $c = @(Get-Cells $ls[$i])
        if (-not $hdrFound) {
            if ($c.Count -ge 1 -and $c[0] -eq 'ID') { $hdrFound = $true; $cols = $c.Count }
            continue
        }
        $rows++
        if ($c.Count -ne $cols) {
            $errs += ("97-decisions.md:{0} 열 {1}개 ({2}개 기대)" -f ($i + 1), $c.Count, $cols)
            continue
        }
        for ($k = 0; $k -lt $c.Count; $k++) {
            if ([string]::IsNullOrWhiteSpace($c[$k])) {
                $errs += ("97-decisions.md:{0} {1}번째 열 빈칸" -f ($i + 1), ($k + 1))
            }
        }
        $id = $c[0]
        if ($ids -contains $id) { $errs += "97-decisions.md ID 중복: $id" } else { $ids += $id }
    }
    if (-not $hdrFound) { $errs += '97-decisions.md 결정 표 헤더(ID) 없음' }
    if ($cols -ne 6) { $errs += "97-decisions.md 표 열 $cols 개 (6개 기대)" }
    if ($rows -lt 6) { $errs += "97-decisions.md 데이터 행 $rows 개 (6개 이상 필요)" }
    return $errs
}

# ---------------------------------------------------------------- C3
function Test-C3 {
    $errs = @()
    $rel = 'docs/research/v2/05-search-engine.md'
    $raw = Get-Raw $rel
    $urlCount = ([regex]::Matches($raw, 'https?://')).Count
    if ($urlCount -lt 3) { $errs += "05-search-engine.md http URL $urlCount 개 (3개 이상 필요)" }
    $dateCount = ([regex]::Matches($raw, '2026-12-01')).Count
    if ($dateCount -lt 3) { $errs += "05-search-engine.md 2026-12-01 $dateCount 회 (3회 이상 필요)" }
    if ($raw -notmatch '(?m)^##\s+6\.\s*미확인') {
        $errs += "05-search-engine.md 에 '## 6. 미확인' 절 없음"
    }
    return $errs
}

# ---------------------------------------------------------------- main
$runners = @{
    'A1' = 'Test-A1'; 'A2' = 'Test-A2'; 'A3' = 'Test-A3'
    'B1' = 'Test-B1'; 'B2' = 'Test-B2'; 'B3' = 'Test-B3'
    'B4' = 'Test-B4'; 'B5' = 'Test-B5'
    'C1' = 'Test-C1'; 'C2' = 'Test-C2'; 'C3' = 'Test-C3'
}

if (-not $Check -and -not $All) {
    Write-Output 'FAIL usage: -Check <A1|A2|A3|B1|B2|B3|B4|B5|C1|C2|C3> 또는 -All'
    exit 1
}

$targets = if ($All) { @('A1', 'A2', 'A3', 'B1', 'B2', 'B3', 'B4', 'B5', 'C1', 'C2', 'C3') } else { @($Check) }

$failed = 0
foreach ($id in $targets) {
    try {
        $errs = @(& $runners[$id])
    }
    catch {
        $errs = @("검사 중 예외: $($_.Exception.Message)")
    }
    if ($errs.Count -eq 0) {
        Write-Output "PASS $id  [$($script:Checklists[$id])]"
    }
    else {
        $failed++
        Write-Output "FAIL $id  [$($script:Checklists[$id])]"
        foreach ($e in $errs) { Write-Output "  - $e" }
    }
}

if ($All) { Write-Output ("요약: {0}/{1} 통과" -f ($targets.Count - $failed), $targets.Count) }

if ($failed -gt 0) { exit 1 }
exit 0
