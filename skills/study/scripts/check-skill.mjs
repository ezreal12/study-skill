#!/usr/bin/env node
// study 스킬 정적 검사기 (iw07 최종: --router, --modules, --core-parity, --edulab, --no-keys)
// 의존성: Node 내장 모듈만 사용한다.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SKILL_ROOT = path.resolve(__dirname, '..');
const REPO_ROOT = path.resolve(__dirname, '..', '..', '..');
let ROOT = SKILL_ROOT;

const REQUIRED_H2 = ['역할', '필수 선독', '모듈 라우팅', '읽기 규칙', '경계', '보고'];
const REQUIRED_ROUTER_POINTERS = [
  'modules/index.md',
  'references/core/rules.md',
  'modules/core/MODULE.md',
  'references/core/memory.md',
  'references/core/tools.md',
];
const MODULE_H2 = ['언제 읽는가', '입력', '절차', '완료 조건', '읽지 말 것'];
const MODULE_KINDS = new Set(['core', 'capability', 'subject', 'integration']);
const MODULE_LOADS = new Set(['always', 'lazy']);

const errors = [];
const notes = [];
const rawLines = [];

function fail(msg) {
  errors.push(msg);
}
function ok(msg) {
  notes.push(msg);
}
function raw(line) {
  rawLines.push(line);
}

function toRel(abs) {
  return path.relative(ROOT, abs).split(path.sep).join('/');
}
function existsRel(rel) {
  try {
    return fs.existsSync(path.resolve(ROOT, rel));
  } catch {
    return false;
  }
}
function isNonEmptyString(v) {
  return typeof v === 'string' && v.trim().length > 0;
}
function isStringArray(v, { nonEmpty = false } = {}) {
  if (!Array.isArray(v)) return false;
  if (nonEmpty && v.length === 0) return false;
  return v.every((x) => isNonEmptyString(x));
}
function countLines(content) {
  const lines = content.split(/\r?\n/);
  if (lines.length > 0 && lines[lines.length - 1] === '') lines.pop();
  return lines.length;
}
function stripFenced(lines) {
  const out = [];
  let inFence = false;
  for (const line of lines) {
    if (/^\s*```/.test(line)) {
      inFence = !inFence;
      out.push('');
      continue;
    }
    out.push(inFence ? '' : line);
  }
  return out;
}
function parseFrontmatter(content) {
  const lines = content.split(/\r?\n/);
  if (lines[0] !== '---') return { error: 'frontmatter missing opening ---' };
  let end = -1;
  for (let i = 1; i < lines.length; i++) {
    if (lines[i] === '---') {
      end = i;
      break;
    }
  }
  if (end === -1) return { error: 'frontmatter missing closing ---' };
  const data = {};
  const keys = [];
  for (let i = 1; i < end; i++) {
    const line = lines[i];
    if (!line.trim()) continue;
    const m = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!m) return { error: `frontmatter line ${i + 1} is not key: value` };
    const key = m[1];
    let val = m[2].trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (Object.prototype.hasOwnProperty.call(data, key)) return { error: `duplicate frontmatter key: ${key}` };
    data[key] = val;
    keys.push(key);
  }
  return { data, keys, bodyStart: end + 1 };
}
function parseYamlFrontmatter(text) {
  const lines = text.split(/\r?\n/);
  if (lines[0] !== '---') return { error: 'missing opening ---' };
  let end = -1;
  for (let i = 1; i < lines.length; i++) if (lines[i] === '---') { end = i; break; }
  if (end < 0) return { error: 'missing closing ---' };
  const data = {};
  let listKey = null;
  for (let i = 1; i < end; i++) {
    const line = lines[i];
    if (!line.trim()) continue;
    const item = line.match(/^\s+-\s+(.+?)\s*$/);
    if (item && listKey) { data[listKey].push(item[1]); continue; }
    const m = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
    if (!m) return { error: `bad line ${i + 1}` };
    if (m[2] === '') { data[m[1]] = []; listKey = m[1]; } else { data[m[1]] = m[2].trim(); listKey = null; }
  }
  return { data };
}

// ---------------------------------------------------------------------------
// --router
// ---------------------------------------------------------------------------

function checkRouter() {
  const skillPath = path.join(ROOT, 'SKILL.md');
  if (!fs.existsSync(skillPath)) {
    fail('router: SKILL.md missing');
    return;
  }
  const content = fs.readFileSync(skillPath, 'utf8');
  const lines = content.split(/\r?\n/);
  const codeLines = stripFenced(lines);

  // 1. frontmatter
  const fm = parseFrontmatter(content);
  if (fm.error) {
    fail(`router: ${fm.error}`);
  } else {
    const keys = Object.keys(fm.data).sort();
    if (keys.join(',') !== 'description,name') {
      fail(`router: frontmatter keys must be exactly name, description (got: ${keys.join(', ')})`);
    }
    if (fm.data.name !== 'study') fail(`router: frontmatter name must be "study" (got: ${fm.data.name})`);
    if (!isNonEmptyString(fm.data.description)) fail('router: frontmatter description missing');
    else if (fm.data.description.length > 1024) fail(`router: description exceeds 1024 chars (${fm.data.description.length})`);
  }

  // 2. line count <= 200
  const lineCount = countLines(content);
  if (lineCount > 200) fail(`router: SKILL.md is ${lineCount} lines (limit 200)`);
  else ok(`router: SKILL.md lines=${lineCount} (<=200)`);

  // 3. mandatory pointers
  for (const ptr of REQUIRED_ROUTER_POINTERS) {
    if (!content.includes(ptr)) fail(`router: missing pointer ${ptr}`);
  }
  for (const phrase of ['모듈 fail-closed', 'HTML 시각 교재']) {
    if (!content.includes(phrase)) fail(`router: missing required phrase: ${phrase}`);
  }

  // 4. fixed H2 sections, exact names and order
  const h2 = codeLines
    .map((l) => l.match(/^##\s+(.+?)\s*$/))
    .filter(Boolean)
    .map((m) => m[1]);
  if (h2.join('|') !== REQUIRED_H2.join('|')) {
    fail(`router: H2 sections must be [${REQUIRED_H2.join(', ')}] in order (got: [${h2.join(', ')}])`);
  } else {
    ok(`router: H2 sections=${h2.join(',')}`);
  }

  // 5. forbidden patterns (assembled at runtime so this file stays clean for --no-keys)
  const forbiddenKeyName = [
    ['OPENAI', '_API_KEY'],
    ['ANTHROPIC', '_API_KEY'],
    ['GEMINI', '_API_KEY'],
    ['MINI', 'MAX_API_KEY'],
  ].map((parts) => parts.join('')).join('|');
  const forbidden = [
    ['$ARGUMENTS', /\$ARGUMENTS/],
    ['$1', /\$1/],
    ['${CLAUDE_', /\$\{CLAUDE_/],
    ['C:\\Users\\', /C:\\Users\\/i],
    ['/Users/', /\/Users\//],
    ['/home/<name>/', /\/home\/[A-Za-z0-9._-]+\//],
    ['anthropic/claude-', /anthropic\/claude-/],
    ['key literal', new RegExp(`(?:sk-[A-Za-z0-9]{10,}|${forbiddenKeyName})`)],
  ];
  for (const [label, re] of forbidden) {
    if (re.test(content)) fail(`router: forbidden pattern found: ${label}`);
  }

  // 6. no copied per-turn rules block
  if (content.includes('매 턴 지킬 것')) fail('router: copied rules block phrase found: 매 턴 지킬 것');
  if (content.includes('보내기 전 자기점검')) fail('router: copied rules block phrase found: 보내기 전 자기점검');
}

// ---------------------------------------------------------------------------
// --modules
// ---------------------------------------------------------------------------

function walkModuleFiles(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, ent.name);
    if (ent.isDirectory()) walkModuleFiles(abs, acc);
    else if (ent.isFile() && ent.name === 'MODULE.md') acc.push(toRel(abs));
  }
  return acc;
}

function extractSectionH2(lines, { includeFences = false } = {}) {
  const src = includeFences ? lines : stripFenced(lines);
  const h1 = [];
  const h2 = [];
  for (const line of src) {
    const m1 = line.match(/^#\s+(.+?)\s*$/);
    if (m1) h1.push(m1[1]);
    const m2 = line.match(/^##\s+(.+?)\s*$/);
    if (m2) h2.push(m2[1]);
  }
  return { h1, h2 };
}

function normRel(p) {
  return p.replace(/\\/g, '/').replace(/\/+$/, '');
}

function checkModules() {
  const indexRel = 'modules/index.md';
  const manifestRel = 'modules/manifest.json';
  const indexPath = path.join(ROOT, indexRel);
  const manifestPath = path.join(ROOT, manifestRel);
  if (!fs.existsSync(indexPath)) fail('modules: modules/index.md missing');
  if (!fs.existsSync(manifestPath)) fail('modules: modules/manifest.json missing');
  if (!fs.existsSync(indexPath) || !fs.existsSync(manifestPath)) return;

  let manifest;
  try {
    manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  } catch (e) {
    fail(`modules: manifest.json parse error: ${e.message}`);
    return;
  }
  if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) {
    fail('modules: manifest root must be object');
    return;
  }

  // top-level schema
  if (manifest.schemaVersion !== 1) fail('modules: schemaVersion must be 1');
  if (manifest.skill !== 'study') fail('modules: skill must be "study"');
  if (manifest.router !== 'SKILL.md') fail('modules: router must be "SKILL.md"');
  if (manifest.moduleIndex !== 'modules/index.md') fail('modules: moduleIndex must be "modules/index.md"');
  if (manifest.moduleRoot !== 'modules') fail('modules: moduleRoot must be "modules"');
  if (typeof manifest.updated !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(manifest.updated)) {
    fail('modules: updated must be YYYY-MM-DD');
  }
  for (const rel of [manifest.router, manifest.moduleIndex]) {
    if (typeof rel === 'string' && !existsRel(rel)) fail(`modules: referenced path missing: ${rel}`);
  }

  const dp = manifest.dependencyPolicy;
  if (!dp || typeof dp !== 'object') fail('modules: dependencyPolicy missing');
  else {
    if (dp.allowCycles !== false) fail('modules: dependencyPolicy.allowCycles must be false');
    if (!dp.allowedRequires || typeof dp.allowedRequires !== 'object' || Array.isArray(dp.allowedRequires)) {
      fail('modules: dependencyPolicy.allowedRequires must be object');
    }
  }

  const mfp = manifest.moduleFailurePolicy;
  if (!mfp || typeof mfp !== 'object' || Array.isArray(mfp)) fail('modules: moduleFailurePolicy missing');
  else {
    if (mfp.mode !== 'fail-closed') fail('modules: moduleFailurePolicy.mode must be "fail-closed"');
    if (mfp.allowFallback !== false) fail('modules: moduleFailurePolicy.allowFallback must be false');
    if (mfp.allowImplicitSubstitution !== false) fail('modules: moduleFailurePolicy.allowImplicitSubstitution must be false');
    if (mfp.stopFlow !== true) fail('modules: moduleFailurePolicy.stopFlow must be true');
    if (mfp.reportToUser !== true) fail('modules: moduleFailurePolicy.reportToUser must be true');
    if (mfp.appliesTo !== 'all-modules') fail('modules: moduleFailurePolicy.appliesTo must be "all-modules"');
  }

  if (manifest.subManifests !== undefined) {
    if (!manifest.subManifests || typeof manifest.subManifests !== 'object' || Array.isArray(manifest.subManifests)) {
      fail('modules: subManifests must be object');
    } else {
      for (const [id, rel] of Object.entries(manifest.subManifests)) {
        if (!isNonEmptyString(rel)) fail(`modules: subManifests.${id} path invalid`);
        else if (!existsRel(rel)) fail(`modules: subManifests.${id} target missing: ${rel}`);
      }
    }
  }

  if (!Array.isArray(manifest.modules)) {
    fail('modules: modules[] must be array');
    return;
  }
  const discovered = walkModuleFiles(path.join(ROOT, 'modules')).map(normRel).sort();
  if (manifest.modules.length === 0 && discovered.length > 0) {
    fail(`modules: modules[] is empty but MODULE.md files exist: ${discovered.join(', ')}`);
    return;
  }
  if (manifest.modules.length === 0) {
    ok('modules: manifest modules[] is empty skeleton (no MODULE.md yet)');
  }

  const seenIds = new Set();
  const seenEntries = new Map();
  const seenEntryPaths = new Set();
  const ownsMaps = [];

  for (const [idx, mod] of manifest.modules.entries()) {
    const tag = `modules[${idx}]${mod && mod.id ? `(${mod.id})` : ''}`;
    if (!mod || typeof mod !== 'object' || Array.isArray(mod)) {
      fail(`${tag}: must be object`);
      continue;
    }
    if (typeof mod.id !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(mod.id)) {
      fail(`${tag}: invalid id`);
    } else {
      if (seenIds.has(mod.id)) fail(`${tag}: duplicate id ${mod.id}`);
      seenIds.add(mod.id);
    }
    if (!isNonEmptyString(mod.title)) fail(`${tag}: title must be non-empty string`);
    if (!MODULE_KINDS.has(mod.kind)) fail(`${tag}: invalid kind ${JSON.stringify(mod.kind)}`);
    if (typeof mod.entry !== 'string' || !/^modules\/(?:[^/]+\/)*MODULE\.md$/.test(mod.entry)) {
      fail(`${tag}: entry must match modules/<...>/MODULE.md`);
    } else {
      if (!existsRel(mod.entry)) fail(`${tag}: entry missing: ${mod.entry}`);
      if (seenEntryPaths.has(mod.entry)) fail(`${tag}: duplicate entry ${mod.entry}`);
      seenEntryPaths.add(mod.entry);
      if (typeof mod.id === 'string') seenEntries.set(mod.id, mod.entry);
      if (mod.entry.includes('..')) fail(`${tag}: entry must not contain ..`);
    }
    if (!MODULE_LOADS.has(mod.load)) fail(`${tag}: invalid load ${JSON.stringify(mod.load)}`);
    if (mod.onUnavailable !== 'stop-and-report') fail(`${tag}: onUnavailable must be "stop-and-report"`);
    if (!isStringArray(mod.triggers, { nonEmpty: true })) fail(`${tag}: triggers must be non-empty string[]`);
    if (!isStringArray(mod.inputs, { nonEmpty: true })) fail(`${tag}: inputs must be non-empty string[]`);
    if (!isNonEmptyString(mod.doneWhen)) fail(`${tag}: doneWhen must be non-empty string`);

    if (!Array.isArray(mod.owns) || mod.owns.length === 0) {
      fail(`${tag}: owns must be non-empty string[]`);
    } else {
      for (const p of mod.owns) {
        if (!isNonEmptyString(p)) {
          fail(`${tag}: owns entry must be non-empty string`);
          continue;
        }
        if (path.isAbsolute(p) || p.includes('..') || p.startsWith('/')) {
          fail(`${tag}: owns path must be skill-relative without ..: ${p}`);
          continue;
        }
        if (!existsRel(normRel(p))) fail(`${tag}: owns path missing: ${p}`);
      }
      ownsMaps.push({ id: mod.id, owns: mod.owns.map(normRel) });
    }

    if (!Array.isArray(mod.requires) || !mod.requires.every((x) => isNonEmptyString(x))) {
      fail(`${tag}: requires must be string[]`);
    }
    if (!isStringArray(mod.forbids, { nonEmpty: true })) fail(`${tag}: forbids must be non-empty string[]`);
    if (mod.status !== 'active') fail(`${tag}: status must be "active"`);
  }

  // duplicate / overlapping owns (single ownership)
  const ownOwner = new Map();
  for (const { id, owns } of ownsMaps) {
    for (const p of owns) {
      if (ownOwner.has(p)) fail(`modules: owns duplicated: ${p} (${ownOwner.get(p)}, ${id})`);
      else ownOwner.set(p, id);
    }
  }
  const allOwns = [...ownOwner.keys()];
  for (let i = 0; i < allOwns.length; i++) {
    for (let j = i + 1; j < allOwns.length; j++) {
      const a = allOwns[i];
      const b = allOwns[j];
      if (b.startsWith(a + '/') || a.startsWith(b + '/')) {
        fail(`modules: owns overlap (directory/file duplicate): ${a} vs ${b}`);
      }
    }
  }

  // discovered MODULE.md set == entry set
  const entryList = [...seenEntries.values()].map(normRel).sort();
  if (JSON.stringify(discovered) !== JSON.stringify(entryList)) {
    const missingInManifest = discovered.filter((x) => !seenEntryPaths.has(x));
    const missingOnDisk = entryList.filter((x) => !discovered.includes(x));
    if (missingInManifest.length) fail(`modules: MODULE.md not in manifest: ${missingInManifest.join(', ')}`);
    if (missingOnDisk.length) fail(`modules: manifest entry file missing on disk: ${missingOnDisk.join(', ')}`);
  }

  // entry MODULE.md structure: H1 + exact 5 H2
  for (const entry of entryList) {
    const abs = path.join(ROOT, entry);
    if (!fs.existsSync(abs)) continue;
    const content = fs.readFileSync(abs, 'utf8');
    const { h1, h2 } = extractSectionH2(content.split(/\r?\n/));
    if (h1.length < 1) fail(`modules: ${entry}: missing H1`);
    if (h2.join('|') !== MODULE_H2.join('|')) {
      fail(`modules: ${entry}: H2 must be [${MODULE_H2.join(', ')}] (got: [${h2.join(', ')}])`);
    }
    if (!content.includes('모듈 fail-closed')) fail(`modules: ${entry}: missing 모듈 fail-closed rule`);
    if (!content.includes('중단') || !content.includes('보고')) fail(`modules: ${entry}: fail-closed must require 중단 and 보고`);
  }

  // dependency rules
  const allowed = dp && dp.allowedRequires && typeof dp.allowedRequires === 'object' ? dp.allowedRequires : {};
  for (const id of seenIds) {
    if (!Object.prototype.hasOwnProperty.call(allowed, id)) fail(`modules: allowedRequires missing key ${id}`);
    else if (!Array.isArray(allowed[id]) || !allowed[id].every((x) => isNonEmptyString(x))) {
      fail(`modules: allowedRequires.${id} must be string[]`);
    }
  }
  for (const mod of manifest.modules) {
    if (!mod || !Array.isArray(mod.requires) || typeof mod.id !== 'string') continue;
    const allowedList = Array.isArray(allowed[mod.id]) ? allowed[mod.id] : [];
    for (const req of mod.requires) {
      if (req === mod.id) fail(`modules: ${mod.id} requires itself`);
      if (!seenIds.has(req)) fail(`modules: ${mod.id} requires unknown module ${req}`);
      if (!allowedList.includes(req)) fail(`modules: ${mod.id} requires ${req} not in allowedRequires`);
    }
  }
  // cycle detection (DFS)
  const graph = new Map();
  for (const mod of manifest.modules) {
    if (!mod || typeof mod.id !== 'string') continue;
    graph.set(mod.id, Array.isArray(mod.requires) ? mod.requires.filter((x) => typeof x === 'string') : []);
  }
  const WHITE = 0, GRAY = 1, BLACK = 2;
  const color = new Map([...graph.keys()].map((k) => [k, WHITE]));
  const cycleStack = [];
  function dfs(node) {
    color.set(node, GRAY);
    cycleStack.push(node);
    for (const next of graph.get(node) || []) {
      if (!color.has(next)) continue;
      if (color.get(next) === GRAY) {
        const cycle = cycleStack.slice(cycleStack.indexOf(next)).concat(next);
        fail(`modules: dependency cycle: ${cycle.join(' -> ')}`);
      } else if (color.get(next) === WHITE) {
        dfs(next);
      }
    }
    cycleStack.pop();
    color.set(node, BLACK);
  }
  if (dp && dp.allowCycles === false) {
    for (const node of graph.keys()) if (color.get(node) === WHITE) dfs(node);
  }

  // load: always only core (one)
  const always = manifest.modules.filter((m) => m && m.load === 'always');
  if (always.length > 1) fail('modules: load=always allowed only for core');
  for (const m of always) if (m.id !== 'core') fail(`modules: load=always only allowed for core (got ${m.id})`);
  const coreMod = manifest.modules.find((m) => m && m.id === 'core');
  if (coreMod && coreMod.load !== 'always') fail('modules: core module must have load=always');

  const visualMod = manifest.modules.find((m) => m && m.id === 'visual');
  if (!visualMod) fail('modules: visual module missing');
  else if (!Array.isArray(visualMod.triggers) || !visualMod.triggers.some((t) => typeof t === 'string' && t.includes('학습 설명'))) {
    fail('modules: visual triggers must include 학습 설명 default');
  }
  const rulesPath = path.join(ROOT, 'references/core/rules.md');
  if (!fs.existsSync(rulesPath)) fail('modules: references/core/rules.md missing');
  else {
    const rulesContent = fs.readFileSync(rulesPath, 'utf8');
    if (!rulesContent.includes('모듈 fail-closed')) fail('modules: core rules missing 모듈 fail-closed rule');
    if (!rulesContent.includes('학습 설명은 HTML 시각 교재가 기본')) fail('modules: core rules missing visual default rule');
  }

  // edulab specifics (02 §12.2 item 8)
  if (seenIds.has('edulab') && !existsRel('modules/edulab/adapters')) {
    fail('modules: modules/edulab/adapters/ directory missing');
  }

  // modules/index.md table rows <-> manifest ids/entries 1:1
  const indexContent = fs.readFileSync(indexPath, 'utf8');
  const idxLines = indexContent.split(/\r?\n/);
  let headerIdx = -1;
  for (let i = 0; i < idxLines.length; i++) {
    if (/^\|/.test(idxLines[i]) && idxLines[i].includes('모듈 id') && idxLines[i].includes('읽을 파일')) {
      headerIdx = i;
      break;
    }
  }
  if (headerIdx === -1) {
    fail('modules: modules/index.md has no module table header (모듈 id / 읽을 파일)');
  } else {
    const tableRows = [];
    for (let i = headerIdx + 1; i < idxLines.length; i++) {
      const line = idxLines[i].trim();
      if (!line.startsWith('|')) break;
      if (/^\|\s*:?-{2,}/.test(line)) continue;
      const cells = line.split('|').slice(1, -1).map((c) => c.trim());
      if (cells.length < 3) {
        fail(`modules: index.md malformed row: ${line}`);
        continue;
      }
      const id = cells[0].replace(/`/g, '').trim();
      const entryMatch = cells[2].match(/modules\/[^\s`|]+?MODULE\.md/);
      const entry = entryMatch ? entryMatch[0] : null;
      if (!id) fail(`modules: index.md row missing id: ${line}`);
      if (!entry) fail(`modules: index.md row missing MODULE.md entry: ${line}`);
      if (id && entry) tableRows.push({ id, entry });
    }
    if (tableRows.length === 0) fail('modules: modules/index.md module table has no rows');
    const tableMap = new Map();
    for (const { id, entry } of tableRows) {
      if (tableMap.has(id)) fail(`modules: index.md duplicate id ${id}`);
      tableMap.set(id, entry);
    }
    if (manifest.modules.length > 0) {
      for (const [id, entry] of seenEntries) {
        if (!tableMap.has(id)) fail(`modules: index.md missing module row for id ${id}`);
        else if (tableMap.get(id) !== entry) {
          fail(`modules: index.md entry mismatch for ${id}: index=${tableMap.get(id)} manifest=${entry}`);
        }
      }
      for (const [id, entry] of tableMap) {
        if (!seenIds.has(id)) fail(`modules: index.md has extra id not in manifest: ${id}`);
        else if (seenEntries.get(id) !== entry) {
          fail(`modules: index.md has extra/mismatched entry for ${id}: ${entry}`);
        }
      }
    } else {
      for (const [id] of tableMap) {
        if (!Object.prototype.hasOwnProperty.call(allowed, id)) {
          fail(`modules: index.md row id ${id} has no allowedRequires reference in manifest`);
        }
      }
    }
  }
}

// ---------------------------------------------------------------------------
// --core-parity
// ---------------------------------------------------------------------------

const FEATURE_KEYWORDS = {
  '1': '목표 인터뷰',
  '2': '자료 고정',
  '3': '간격 복습',
  '4': '사전질문',
  '5': '시도',
  '6': '피드백',
  '7': '왜? 설명',
  '8': '재진술',
  '9': '모르겠어',
  '10': 'AI 설명',
  '11': '질문 쪼개기',
  '12': '원리부터',
  '13': '근거',
  '14': 'CoVe',
  '15': '모름 목록',
  '16': '결과물 비평',
  '17': '카드 골라내기',
  '18': '코넬',
  '19': '제텔카스텐',
  '21': '회고',
  '22': '유추',
};

const CORE_METHOD_KEYWORDS = [
  'ALTER 6역할',
  '질문 우선 5단계',
  '인출',
  '간격 복습',
  '재진술',
  '자기설명',
  '생산적 실패',
  '코넬',
  '제텔카스텐',
  'CoVe',
  'Least-to-Most',
  'Step-Back',
];

function mapLocationFiles(location) {
  const out = [];
  const re = /skills\/study\/[A-Za-z0-9_./-]+/g;
  let m;
  while ((m = re.exec(location)) !== null) out.push(m[0]);
  return out;
}

function resolveSkillRel(p) {
  const rel = p.startsWith('skills/study/') ? p.slice('skills/study/'.length) : p;
  return path.join(ROOT, rel);
}

function checkCoreParity() {
  const mapPath = process.env.STUDY_PARITY_MAP
    || path.join(REPO_ROOT, 'docs', 'design', 'study-visual-modules', 'core-method-map.draft.json');
  if (!fs.existsSync(mapPath)) {
    fail(`core-parity: map JSON missing: ${mapPath}`);
    return;
  }
  let map;
  try {
    map = JSON.parse(fs.readFileSync(mapPath, 'utf8'));
  } catch (e) {
    fail(`core-parity: map JSON parse error: ${e.message}`);
    return;
  }

  const expectedIds = Array.isArray(map.feature_id_contract && map.feature_id_contract.expected_ids)
    ? map.feature_id_contract.expected_ids.map(String)
    : ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '21', '22'];
  const expectedSet = new Set(expectedIds);
  if (expectedIds.length !== 21) fail(`core-parity: expected feature id count must be 21 (got ${expectedIds.length})`);
  if (map.feature_id_contract && map.feature_id_contract.expected_count !== 21) {
    fail('core-parity: feature_id_contract.expected_count must be 21');
  }
  if (!Array.isArray(map.features)) {
    fail('core-parity: features[] missing');
    return;
  }
  if (map.features.length !== 21) fail(`core-parity: features count must be 21 (got ${map.features.length})`);

  const seenFeatureIds = new Set();
  const canonicalTexts = new Map();
  for (const feat of map.features) {
    const tag = `core-parity: feature ${feat && feat.id ? feat.id : '(missing id)'}`;
    if (!feat || typeof feat !== 'object') {
      fail('core-parity: feature entry must be object');
      continue;
    }
    if (!expectedSet.has(String(feat.id))) fail(`${tag}: unexpected feature id`);
    if (seenFeatureIds.has(String(feat.id))) fail(`${tag}: duplicate feature id`);
    seenFeatureIds.add(String(feat.id));
    if (!isNonEmptyString(feat.name)) fail(`${tag}: name missing`);
    if (!isStringArray(feat.original_locations, { nonEmpty: true })) fail(`${tag}: original_locations missing`);
    if (!isNonEmptyString(feat.new_canonical_location)) fail(`${tag}: new_canonical_location missing`);
    if (!Array.isArray(feat.invariant_rules) || feat.invariant_rules.length === 0 || !feat.invariant_rules.every(isNonEmptyString)) {
      fail(`${tag}: invariant_rules missing`);
    }
    if (feat.status !== 'mapped' && feat.status !== 'verified') fail(`${tag}: status must be mapped or verified`);
    if (isNonEmptyString(feat.new_canonical_module) && !fs.existsSync(resolveSkillRel(feat.new_canonical_module))) {
      fail(`${tag}: new_canonical_module missing: ${feat.new_canonical_module}`);
    }

    const files = mapLocationFiles(feat.new_canonical_location || '');
    if (files.length === 0) fail(`${tag}: new_canonical_location has no skills/study path`);
    let text = '';
    for (const p of files) {
      const abs = resolveSkillRel(p);
      if (!fs.existsSync(abs)) {
        fail(`${tag}: canonical file missing: ${p}`);
        continue;
      }
      const t = fs.readFileSync(abs, 'utf8');
      text += `\n${t}`;
      canonicalTexts.set(p, t);
    }
    const kw = FEATURE_KEYWORDS[String(feat.id)];
    if (kw && !text.includes(kw)) fail(`${tag}: required rule keyword missing in canonical file: ${kw}`);
  }
  for (const id of expectedIds) {
    if (!seenFeatureIds.has(String(id))) fail(`core-parity: feature id missing: ${id}`);
  }

  // stale old root reference files must not remain (dual canonical)
  const stale = [
    'references/accuracy.md',
    'references/records.md',
    'references/setup.md',
    'references/session.md',
    'references/textbook.md',
    'references/outputs.md',
    'references/retro.md',
    'references/tools.md',
  ];
  for (const rel of stale) {
    if (existsRel(rel)) fail(`core-parity: stale old canonical file still present: ${rel}`);
  }

  // global method keyword preservation in references/core
  const coreDir = path.join(ROOT, 'references', 'core');
  if (!fs.existsSync(coreDir)) {
    fail('core-parity: references/core directory missing');
  } else {
    const coreFiles = fs.readdirSync(coreDir).filter((f) => f.endsWith('.md'));
    const allCore = coreFiles.map((f) => fs.readFileSync(path.join(coreDir, f), 'utf8')).join('\n');
    for (const kw of CORE_METHOD_KEYWORDS) {
      if (!allCore.includes(kw)) fail(`core-parity: preserved core method keyword missing: ${kw}`);
    }
    ok(`core-parity: features=${seenFeatureIds.size}/21 core_files=${coreFiles.length}`);
  }

  // core_methods mapping (24)
  if (!Array.isArray(map.core_methods)) {
    fail('core-parity: core_methods[] missing');
  } else {
    if (map.core_methods.length !== 24) fail(`core-parity: core_methods count must be 24 (got ${map.core_methods.length})`);
    for (const method of map.core_methods) {
      const tag = `core-parity: core_method ${method && method.id ? method.id : '(missing id)'}`;
      if (!method || typeof method !== 'object') {
        fail('core-parity: core_method entry must be object');
        continue;
      }
      if (!isNonEmptyString(method.name)) fail(`${tag}: name missing`);
      if (!isNonEmptyString(method.new_canonical_location)) fail(`${tag}: new_canonical_location missing`);
      if (!Array.isArray(method.invariant_rules) || method.invariant_rules.length === 0) {
        fail(`${tag}: invariant_rules missing`);
      }
      const files = mapLocationFiles(method.new_canonical_location || '');
      if (files.length === 0) fail(`${tag}: new_canonical_location has no skills/study path`);
      let text = '';
      for (const p of files) {
        const abs = resolveSkillRel(p);
        if (!fs.existsSync(abs)) {
          fail(`${tag}: canonical file missing: ${p}`);
          continue;
        }
        text += `\n${fs.readFileSync(abs, 'utf8')}`;
      }
      const terms = [method.name, ...(Array.isArray(method.aliases) ? method.aliases : [])].filter(isNonEmptyString);
      if (terms.length > 0 && !terms.some((t) => text.includes(t))) {
        fail(`${tag}: method name/alias not found in canonical file (${method.name})`);
      }
    }
  }

  const ps = map.parity_summary;
  if (ps) {
    if (Array.isArray(ps.missing_features) && ps.missing_features.length > 0) fail('core-parity: parity_summary.missing_features is not empty');
    if (Array.isArray(ps.missing_methods) && ps.missing_methods.length > 0) fail('core-parity: parity_summary.missing_methods is not empty');
    if (ps.features_mapped !== 21) fail(`core-parity: parity_summary.features_mapped must be 21 (got ${ps.features_mapped})`);
    if (ps.core_methods_mapped !== 24) fail(`core-parity: parity_summary.core_methods_mapped must be 24 (got ${ps.core_methods_mapped})`);
  }
}

// ---------------------------------------------------------------------------
// --edulab
// ---------------------------------------------------------------------------

const UPSTREAM_COMMIT = '7951cb04bb8a5ea8586ccc640c8b569dc68135e5';
const EDULAB_MODULE_IDS = ['math-book', 'solid-geometry', 'analytic-geometry', 'chem-reaction', 'video-preview'];
const EDULAB_VENDOR_DIRS = [
  'vendor/edulab/skills/edu-math-book',
  'vendor/edulab/skills/edu-solid-geometry',
  'vendor/edulab/skills/edu-analytic-geometry',
  'vendor/edulab/skills/edu-chem-reaction',
  'vendor/edulab/skills/edu-math-video/lesson',
];

function walkFiles(absDir, acc = []) {
  if (!fs.existsSync(absDir)) return acc;
  for (const ent of fs.readdirSync(absDir, { withFileTypes: true })) {
    const abs = path.join(absDir, ent.name);
    if (ent.isDirectory()) walkFiles(abs, acc);
    else if (ent.isFile()) acc.push(abs);
  }
  return acc;
}

function sha256File(abs) {
  return crypto.createHash('sha256').update(fs.readFileSync(abs)).digest('hex');
}

function edulabProhibitedConfig() {
  const P = (...parts) => parts.join('');
  return {
    badFiles: [P('tt', 's.py'), P('tt', 's.mjs'), P('speak', '.mjs'), P('render', '.mjs'), P('pron', '.py'), '.env'],
    badSubstrings: [
      P('GL', 'M_API_KEY'),
      P('DOU', 'BAO_API_KEY'),
      P('DOU', 'BAO_VOICE'),
      P('MINI', 'MAX_API_KEY'),
      P('GL', 'M-ASR'),
      P('edge', '-', 't', 't', 's'),
      P('ff', 'mp', 'eg'),
      P('--', 't', 't', 's'),
      P('--', 'render'),
      P('--', 'a', 's', 'r'),
      P('TTS', '_ENGINE'),
      P('VIDEO', '_TEMPLATE'),
    ],
    badWords: [
      P('t', 't', 's'),
      P('a', 's', 'r'),
      P('m', 'p', '4'),
      P('dou', 'bao'),
      P('mini', 'max'),
      P('glm', '-', 't', 't', 's'),
    ],
    badImport: new RegExp(
      `(?:import|require|spawn|exec)[^\\n]*(?:${[P('tt', 's.mjs'), P('render', '.mjs'), P('shared/tt', 's.py')].join('|')})`,
      'i',
    ),
  };
}

function scanProhibitedEdulab() {
  const cfg = edulabProhibitedConfig();
  const wordRes = cfg.badWords.map((word) => ({
    word,
    re: new RegExp(`\\b${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i'),
  }));
  const targetDirs = ['vendor/edulab', 'modules/edulab', 'references/edulab', 'examples/edulab'];
  const targets = [];
  for (const t of targetDirs) {
    const abs = path.join(ROOT, t);
    if (fs.existsSync(abs)) targets.push(...walkFiles(abs));
  }
  const smoke = path.join(ROOT, 'scripts/check-edulab-smoke.mjs');
  if (fs.existsSync(smoke)) targets.push(smoke);

  const hits = [];
  for (const abs of targets) {
    const r = toRel(abs);
    const base = path.basename(abs).toLowerCase();
    if (cfg.badFiles.some((b) => base === b || base.endsWith(b)) || base.endsWith(P_ext())) {
      hits.push({ path: r, line: 0, rule: 'forbidden-file' });
      continue;
    }
    if (
      r.startsWith('vendor/edulab/skills/edu-math-video/lesson/scripts/')
      || r.startsWith('vendor/edulab/skills/edu-math-video/lesson/test/')
      || r === 'vendor/edulab/skills/edu-math-video/lesson/engine/player.js'
      || r === 'vendor/edulab/skills/edu-math-video/lesson/reference/lesson-schema.md'
      || r === 'vendor/edulab/skills/edu-math-video/lesson/package.json'
      || r === 'vendor/edulab/skills/edu-math-video/lesson/package-lock.json'
      || r === 'vendor/edulab/skills/edu-math-video/lesson/measure2.mjs'
    ) {
      hits.push({ path: r, line: 0, rule: 'excluded-vendor-file' });
      continue;
    }
    let text;
    try { text = fs.readFileSync(abs, 'utf8'); } catch { continue; }
    const lines = text.split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const lower = line.toLowerCase();
      let foundRule = null;
      for (const s of cfg.badSubstrings) {
        if (lower.includes(s.toLowerCase())) { foundRule = `forbidden-string:${s}`; break; }
      }
      if (!foundRule) {
        for (const { word, re } of wordRes) {
          if (re.test(line)) { foundRule = `forbidden-token:${word}`; break; }
        }
      }
      if (!foundRule && cfg.badImport.test(line)) foundRule = 'forbidden-import';
      if (foundRule) hits.push({ path: r, line: i + 1, rule: foundRule });
    }
  }
  return hits;
}

function P_ext() {
  return `.${['m', 'p', '4'].join('')}`;
}

function checkEdulabManifest() {
  const manifestPath = path.join(ROOT, 'modules/edulab/manifest.json');
  if (!fs.existsSync(manifestPath)) {
    fail('edulab: modules/edulab/manifest.json missing');
    return;
  }
  let manifest;
  try {
    manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  } catch (e) {
    fail(`edulab: modules/edulab/manifest.json parse error: ${e.message}`);
    return;
  }
  if (manifest.schemaVersion !== 1) fail('edulab: manifest schemaVersion must be 1');
  if (manifest.upstreamCommit !== UPSTREAM_COMMIT) fail('edulab: manifest upstreamCommit mismatch');
  if (!isNonEmptyString(manifest.vendorManifest) || !existsRel(manifest.vendorManifest)) {
    fail('edulab: manifest vendorManifest path missing');
  }
  if (!Array.isArray(manifest.modules)) {
    fail('edulab: manifest modules[] missing');
  } else {
    if (manifest.modules.length !== 5) fail(`edulab: manifest modules count must be 5 (got ${manifest.modules.length})`);
    const ids = manifest.modules.map((m) => m && m.id);
    for (const id of EDULAB_MODULE_IDS) if (!ids.includes(id)) fail(`edulab: manifest missing module id ${id}`);
    for (const id of ids) if (!EDULAB_MODULE_IDS.includes(id)) fail(`edulab: manifest unexpected module id ${id}`);
    if (new Set(ids).size !== ids.length) fail('edulab: manifest duplicate module id');
    for (const mod of manifest.modules) {
      const tag = `edulab: manifest module ${mod && mod.id ? mod.id : '(missing id)'}`;
      if (!mod || typeof mod !== 'object') { fail(`${tag}: must be object`); continue; }
      if (!isNonEmptyString(mod.vendorPath) || !existsRel(mod.vendorPath)) fail(`${tag}: vendorPath missing`);
      if (!isNonEmptyString(mod.adapter) || !existsRel(mod.adapter)) fail(`${tag}: adapter missing`);
      if (!isStringArray(mod.inputs, { nonEmpty: true })) fail(`${tag}: inputs must be non-empty string[]`);
      if (mod.presets !== undefined && !isStringArray(mod.presets, { nonEmpty: true })) fail(`${tag}: presets must be non-empty string[]`);
      if (!isNonEmptyString(mod.sample)) fail(`${tag}: sample missing`);
      else if (/[./]/.test(mod.sample) && isNonEmptyString(mod.vendorPath)) {
        const sampleInVendor = path.join(ROOT, mod.vendorPath, mod.sample);
        const sampleInRoot = path.join(ROOT, mod.sample);
        if (!fs.existsSync(sampleInVendor) && !fs.existsSync(sampleInRoot)) fail(`${tag}: sample path missing: ${mod.sample}`);
      }
      if (!Array.isArray(mod.excluded) || !mod.excluded.every(isNonEmptyString)) fail(`${tag}: excluded must be string[]`);
    }
  }
  if (!isStringArray(manifest.excludedFeatures, { nonEmpty: true }) || manifest.excludedFeatures.length < 4) {
    fail('edulab: excludedFeatures must list excluded capabilities');
  } else {
    if (!manifest.excludedFeatures.includes('video-generation')) fail('edulab: excludedFeatures must include video-generation');
    if (!manifest.excludedFeatures.includes('api-key-audio-video')) fail('edulab: excludedFeatures must include api-key-audio-video');
  }
  if (!manifest.license || typeof manifest.license !== 'object') {
    fail('edulab: manifest license object missing');
  } else {
    if (manifest.license.spdx !== 'Apache-2.0') fail('edulab: manifest license.spdx must be Apache-2.0');
    for (const key of ['licenseFile', 'noticeFile', 'upstreamGuide']) {
      if (!isNonEmptyString(manifest.license[key]) || !existsRel(manifest.license[key])) {
        fail(`edulab: manifest license.${key} missing`);
      }
    }
  }
  if (!isNonEmptyString(manifest.offlineAssets) || !existsRel(manifest.offlineAssets)) {
    fail('edulab: manifest offlineAssets missing');
  }
  if (!isStringArray(manifest.checks, { nonEmpty: true })) fail('edulab: manifest checks must be non-empty string[]');

  const moduleDoc = path.join(ROOT, 'modules/edulab/MODULE.md');
  if (!fs.existsSync(moduleDoc)) {
    fail('edulab: modules/edulab/MODULE.md missing');
  } else {
    const { h1, h2 } = extractSectionH2(fs.readFileSync(moduleDoc, 'utf8').split(/\r?\n/));
    if (h1.length < 1) fail('edulab: modules/edulab/MODULE.md missing H1');
    if (h2.join('|') !== MODULE_H2.join('|')) {
      fail(`edulab: modules/edulab/MODULE.md H2 must be [${MODULE_H2.join(', ')}] (got: [${h2.join(', ')}])`);
    }
  }
}

function checkOfflineAssets() {
  const offDir = path.join(ROOT, 'modules/edulab/adapters/offline-assets');
  const offPath = path.join(offDir, 'OFFLINE_ASSETS.json');
  if (!fs.existsSync(offPath)) {
    fail('edulab: OFFLINE_ASSETS.json missing');
    return;
  }
  let manifest;
  try {
    manifest = JSON.parse(fs.readFileSync(offPath, 'utf8'));
  } catch (e) {
    fail(`edulab: OFFLINE_ASSETS.json parse error: ${e.message}`);
    return;
  }
  if (!Array.isArray(manifest.assets) || manifest.assets.length === 0) {
    fail('edulab: OFFLINE_ASSETS.json assets[] missing');
    return;
  }
  const tbdRe = /\bTBD\b|unresolved/i;
  let fileCount = 0;
  for (const asset of manifest.assets) {
    const tag = `edulab: offline asset ${asset && asset.id ? asset.id : '(missing id)'}`;
    if (!asset || typeof asset !== 'object') { fail(`${tag}: must be object`); continue; }
    for (const field of ['id', 'kind', 'version', 'license', 'license_file', 'source_url']) {
      if (!isNonEmptyString(asset[field]) || tbdRe.test(asset[field])) fail(`${tag}: invalid ${field}`);
    }
    if (isNonEmptyString(asset.license_file)) {
      const licAbs = path.join(offDir, asset.license_file);
      if (!fs.existsSync(licAbs)) fail(`${tag}: license_file missing: ${asset.license_file}`);
      else if (isNonEmptyString(asset.license_sha256) && sha256File(licAbs) !== asset.license_sha256) {
        fail(`${tag}: license hash mismatch: ${asset.license_file}`);
      }
    }
    if (!Array.isArray(asset.files) || asset.files.length === 0) {
      fail(`${tag}: files[] missing`);
      continue;
    }
    for (const f of asset.files) {
      fileCount++;
      if (!f || typeof f !== 'object') { fail(`${tag}: file entry must be object`); continue; }
      if (!isNonEmptyString(f.path) || f.path.includes('..') || path.isAbsolute(f.path)) {
        fail(`${tag}: invalid file path`);
        continue;
      }
      if (!isNonEmptyString(f.sha256) || !/^[a-f0-9]{64}$/.test(f.sha256)) {
        fail(`${tag}: invalid sha256 for ${f.path}`);
        continue;
      }
      const fAbs = path.join(offDir, f.path);
      if (!fs.existsSync(fAbs)) {
        fail(`${tag}: file missing ${f.path}`);
        continue;
      }
      if (sha256File(fAbs) !== f.sha256 || (typeof f.bytes === 'number' && fs.statSync(fAbs).size !== f.bytes)) {
        fail(`${tag}: file hash/bytes mismatch ${f.path}`);
      }
    }
  }
  ok(`edulab: offline assets=${manifest.assets.length} files=${fileCount}`);
}

function scanSecrets() {
  const keyNames = [
    ['GL', 'M_API_KEY'],
    ['DOU', 'BAO_API_KEY'],
    ['DOU', 'BAO_VOICE'],
    ['MINI', 'MAX_API_KEY'],
    ['OPENAI', '_API_KEY'],
    ['ANTHROPIC', '_API_KEY'],
    ['GEMINI', '_API_KEY'],
    ['TTS', '_ENGINE'],
    ['VIDEO', '_TEMPLATE'],
  ].map((parts) => parts.join(''));
  const secretRes = [
    ['openai-key', new RegExp('\\bs' + 'k-(?:proj-|ant-)?[A-Za-z0-9_-]{16,}')],
    ['google-api-key', new RegExp('AI' + 'za[0-9A-Za-z_-]{25,}')],
    ['aws-access-key', new RegExp('AK' + 'IA[0-9A-Z]{16}')],
    ['github-token', new RegExp('gh' + 'p_[A-Za-z0-9]{30,}')],
    ['slack-token', new RegExp('xo' + 'x[baprs]-[A-Za-z0-9-]{10,}')],
    ['private-key', new RegExp('-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE ' + 'KEY-----')],
  ];
  const files = walkFiles(ROOT);
  const hits = [];
  for (const abs of files) {
    const rel = path.relative(SKILL_ROOT, abs).split(path.sep).join('/');
    const display = path.relative(ROOT, abs).split(path.sep).join('/');
    const base = path.basename(abs);
    if (base === '.env' || base.startsWith('.env.')) {
      hits.push({ path: display, line: 0, rule: 'dotenv-file' });
      continue;
    }
    let text;
    try { text = fs.readFileSync(abs, 'utf8'); } catch { continue; }
    if (text.includes('\u0000')) continue;
    const lines = text.split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      let rule = null;
      for (const name of keyNames) {
        if (line.includes(name)) { rule = `api-key-name:${name}`; break; }
      }
      if (!rule) {
        for (const [label, re] of secretRes) {
          if (re.test(line)) { rule = `secret:${label}`; break; }
        }
      }
      if (rule) hits.push({ path: display, line: i + 1, rule });
    }
    void rel;
  }
  return { hits, scanned: files.length };
}

function checkNoKeys() {
  const { hits, scanned } = scanSecrets();
  for (const h of hits) {
    raw(`PROHIBITED_REF ${h.path}:${h.line} ${h.rule}`);
  }
  if (hits.length > 0) {
    fail(`no-keys: api_keys_zero FAIL (${hits.length})`);
  } else {
    ok(`no-keys: api_keys_zero scanned=${scanned}`);
  }

  // Static external-resource scan on generated/example HTML and the lesson template.
  const htmlFiles = [];
  const scanHtmlUnder = (sub) => {
    const abs = path.join(ROOT, sub);
    if (!fs.existsSync(abs)) return;
    for (const f of walkFiles(abs)) if (f.toLowerCase().endsWith('.html')) htmlFiles.push(f);
  };
  scanHtmlUnder('examples');
  scanHtmlUnder('assets');
  const extHits = [];
  for (const abs of htmlFiles) {
    let text = fs.readFileSync(abs, 'utf8');
    text = text.split('http://www.w3.org/2000/svg').join('').split('http://www.w3.org/1999/xlink').join('');
    const display = path.relative(ROOT, abs).split(path.sep).join('/');
    if (/<(?:script|link|img|iframe|object|embed)\b[^>]*(?:src|href)\s*=\s*["']https?:\/\//i.test(text)) {
      extHits.push({ path: display, rule: 'external-resource-tag' });
    } else if (/@import\s+(?:url\()?["']?https?:\/\//i.test(text)) {
      extHits.push({ path: display, rule: 'external-css-import' });
    } else if (/url\(\s*["']?https?:\/\//i.test(text)) {
      extHits.push({ path: display, rule: 'external-css-url' });
    } else if (/https?:\/\//i.test(text)) {
      extHits.push({ path: display, rule: 'external-url' });
    }
  }
  for (const h of extHits) raw(`PROHIBITED_REF ${h.path}:0 ${h.rule}`);
  if (extHits.length > 0) {
    fail(`no-keys: external_refs_static_zero FAIL (${extHits.length})`);
  } else {
    ok(`no-keys: external_refs_static_zero html_files=${htmlFiles.length}`);
  }
}

function checkEdulab() {
  const before = errors.length;
  const vendorDir = path.join(ROOT, 'vendor/edulab');
  const requiredFiles = ['LICENSE', 'NOTICE', 'UPSTREAM.md', 'HASHES.json'];
  let vendorFilesOk = true;
  for (const f of requiredFiles) {
    if (!fs.existsSync(path.join(vendorDir, f))) {
      vendorFilesOk = false;
      fail(`edulab: E_EDULAB_VENDOR_INTEGRITY missing vendor/edulab/${f}`);
    }
  }
  if (!vendorFilesOk) {
    raw('EDULAB=FAIL');
    return;
  }

  // UPSTREAM.md fixed fields
  const upstreamText = fs.readFileSync(path.join(vendorDir, 'UPSTREAM.md'), 'utf8');
  const fm = parseYamlFrontmatter(upstreamText);
  if (fm.error) {
    fail(`edulab: E_EDULAB_LICENSE_UPSTREAM UPSTREAM.md front matter: ${fm.error}`);
  } else {
    const expect = {
      schema_version: '1',
      upstream_repo: 'https://github.com/wy51ai/edulab',
      upstream_default_branch: 'master',
      upstream_commit: UPSTREAM_COMMIT,
      upstream_package_version: '0.1.8',
      license_spdx: 'Apache-2.0',
      license_file: 'LICENSE',
      notice_file: 'NOTICE',
      hash_manifest: 'HASHES.json',
      vendor_mode: 'verbatim-subset',
      vendor_modified: 'false',
    };
    for (const [k, v] of Object.entries(expect)) {
      if (String(fm.data[k]) !== v) fail(`edulab: E_EDULAB_LICENSE_UPSTREAM UPSTREAM.md field ${k} mismatch`);
    }
    const inc = Array.isArray(fm.data.included_modules) ? fm.data.included_modules.join(',') : '';
    const expectedInc = 'edu-math-book,edu-solid-geometry,edu-analytic-geometry,edu-chem-reaction,edu-math-video/lesson';
    if (inc !== expectedInc) fail('edulab: E_EDULAB_LICENSE_UPSTREAM UPSTREAM.md included_modules mismatch');
  }

  // LICENSE / NOTICE
  const licText = fs.readFileSync(path.join(vendorDir, 'LICENSE'), 'utf8');
  if (!/Apache License\s*\n?\s*Version 2\.0/i.test(licText)) {
    fail('edulab: E_EDULAB_LICENSE_UPSTREAM LICENSE is not Apache License 2.0');
  }
  const noticeText = fs.readFileSync(path.join(vendorDir, 'NOTICE'), 'utf8');
  if (!noticeText.includes('Copyright 2026 WY (@akokoi1)')) {
    fail('edulab: E_EDULAB_LICENSE_UPSTREAM NOTICE copyright line missing');
  }
  if (!noticeText.includes('https://github.com/wy51ai/edulab')) {
    fail('edulab: E_EDULAB_LICENSE_UPSTREAM NOTICE repository URL missing');
  }

  // HASHES.json integrity
  let hashManifest = null;
  try {
    hashManifest = JSON.parse(fs.readFileSync(path.join(vendorDir, 'HASHES.json'), 'utf8'));
  } catch (e) {
    fail(`edulab: E_EDULAB_VENDOR_INTEGRITY HASHES.json parse error: ${e.message}`);
  }
  let hashCount = 0;
  let mismatches = 0;
  let extras = 0;
  if (hashManifest) {
    if (hashManifest.schemaVersion !== 1) fail('edulab: E_EDULAB_VENDOR_INTEGRITY HASHES schemaVersion must be 1');
    if (hashManifest.algorithm !== 'sha256') fail('edulab: E_EDULAB_VENDOR_INTEGRITY HASHES algorithm must be sha256');
    if (hashManifest.upstreamRepo !== 'https://github.com/wy51ai/edulab') fail('edulab: E_EDULAB_VENDOR_INTEGRITY HASHES upstreamRepo mismatch');
    if (hashManifest.upstreamCommit !== UPSTREAM_COMMIT) fail('edulab: E_EDULAB_VENDOR_INTEGRITY HASHES upstreamCommit mismatch');
    if (hashManifest.upstreamPackageVersion !== '0.1.8') fail('edulab: E_EDULAB_VENDOR_INTEGRITY HASHES upstreamPackageVersion mismatch');
    if (hashManifest.license !== 'Apache-2.0') fail('edulab: E_EDULAB_VENDOR_INTEGRITY HASHES license must be Apache-2.0');
    const files = Array.isArray(hashManifest.files) ? hashManifest.files : [];
    hashCount = files.length;
    if (files.length !== 50) fail(`edulab: E_EDULAB_VENDOR_INTEGRITY HASHES files count must be 50 (got ${files.length})`);
    if (hashManifest.counts && hashManifest.counts.files !== files.length) {
      fail('edulab: E_EDULAB_VENDOR_INTEGRITY HASHES counts.files mismatch');
    }
    const manifestRel = new Set();
    let totalBytes = 0;
    for (const ent of files) {
      if (!ent || typeof ent !== 'object') { mismatches++; fail('edulab: E_EDULAB_VENDOR_INTEGRITY invalid hash entry'); continue; }
      let norm = String(ent.path || '').replace(/\\/g, '/');
      if (norm.startsWith('skills/study/')) norm = norm.slice('skills/study/'.length);
      if (!norm.startsWith('vendor/edulab/') || norm.includes('..')) {
        mismatches++;
        fail(`edulab: E_EDULAB_VENDOR_INTEGRITY invalid hash path: ${ent.path}`);
        continue;
      }
      manifestRel.add(norm);
      const abs = path.join(ROOT, norm);
      if (!fs.existsSync(abs)) {
        mismatches++;
        fail(`edulab: E_EDULAB_VENDOR_INTEGRITY hash file missing: ${norm}`);
        continue;
      }
      const actualSha = sha256File(abs);
      const actualBytes = fs.statSync(abs).size;
      if (actualSha !== ent.sha256 || actualBytes !== ent.bytes) {
        mismatches++;
        fail(`edulab: E_EDULAB_VENDOR_INTEGRITY hash mismatch: ${norm}`);
      }
      if (typeof ent.bytes === 'number') totalBytes += ent.bytes;
    }
    if (hashManifest.counts && typeof hashManifest.counts.totalBytes === 'number' && hashManifest.counts.totalBytes !== totalBytes) {
      fail(`edulab: E_EDULAB_VENDOR_INTEGRITY HASHES counts.totalBytes mismatch (${hashManifest.counts.totalBytes} != ${totalBytes})`);
    }
    for (const abs of walkFiles(vendorDir)) {
      const norm = toRel(abs);
      if (norm === 'vendor/edulab/UPSTREAM.md' || norm === 'vendor/edulab/HASHES.json') continue;
      if (!manifestRel.has(norm)) {
        extras++;
        fail(`edulab: E_EDULAB_VENDOR_INTEGRITY unexpected vendor file: ${norm}`);
      }
    }
  }

  // Five keyless module directories
  let missingModuleDirs = [];
  for (const rel of EDULAB_VENDOR_DIRS) {
    if (!fs.existsSync(path.join(ROOT, rel))) missingModuleDirs.push(rel);
  }
  if (missingModuleDirs.length > 0) {
    fail(`edulab: FIVE_MODULES_MISSING ${missingModuleDirs.join(', ')}`);
  }
  for (const id of ['skills/edu-chem-video', 'skills/edu-physics-video']) {
    if (fs.existsSync(path.join(vendorDir, id))) fail(`edulab: E_EDULAB_PROHIBITED_REF unexpected vendor module ${id}`);
  }
  const excludedAbsent = [
    'vendor/edulab/skills/edu-math-video/lesson/scripts',
    'vendor/edulab/skills/edu-math-video/lesson/test',
    'vendor/edulab/skills/edu-math-video/lesson/engine/player.js',
    'vendor/edulab/skills/edu-math-video/lesson/reference/lesson-schema.md',
    'vendor/edulab/skills/edu-math-video/lesson/package.json',
    'vendor/edulab/skills/edu-math-video/lesson/package-lock.json',
    'vendor/edulab/skills/edu-math-video/lesson/measure2.mjs',
    'vendor/edulab/skills/edu-math-book/assets/intro',
  ];
  for (const rel of excludedAbsent) {
    if (fs.existsSync(path.join(ROOT, rel))) {
      raw(`PROHIBITED_REF ${rel}:0 excluded-file`);
      fail(`edulab: E_EDULAB_PROHIBITED_REF excluded file present: ${rel}`);
    }
  }

  // Prohibited references scan
  const hits = scanProhibitedEdulab();
  for (const h of hits) {
    raw(`PROHIBITED_REF ${h.path}:${h.line} ${h.rule}`);
  }
  if (hits.length > 0) {
    fail(`edulab: E_EDULAB_PROHIBITED_REF prohibited references found: ${hits.length}`);
  }

  // edulab manifest + MODULE.md
  checkEdulabManifest();
  // offline assets
  checkOfflineAssets();

  // secret / dotenv scan across the whole study skill tree
  const secretScan = scanSecrets();
  for (const h of secretScan.hits) {
    raw(`PROHIBITED_REF ${h.path}:${h.line} ${h.rule}`);
  }
  if (secretScan.hits.length > 0) {
    fail(`edulab: E_EDULAB_PROHIBITED_REF secret/dotenv patterns found: ${secretScan.hits.length}`);
  }

  const edulabOk = errors.length === before;
  if (edulabOk) {
    ok(`edulab: vendor files=${hashCount} mismatches=${mismatches} extras=${extras} prohibited=0`);
    raw('EDULAB=PASS');
    raw(`EDULAB_COUNTS hash_files=${hashCount} mismatches=${mismatches} extras=${extras} prohibited=0 secrets=0`);
  } else {
    raw('EDULAB=FAIL');
  }
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

const argv = process.argv.slice(2);
const knownFlags = new Set(['--router', '--modules', '--core-parity', '--edulab', '--no-keys']);
const selected = new Set();
let rootArg = null;
let usageError = null;

for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '--help' || a === '-h') {
    console.log('usage: check-skill.mjs [--router] [--modules] [--core-parity] [--edulab] [--no-keys] [--root <dir>]');
    process.exit(0);
  }
  if (a === '--root') {
    if (i + 1 >= argv.length) {
      usageError = 'missing value for --root';
      break;
    }
    rootArg = argv[++i];
    continue;
  }
  if (knownFlags.has(a)) {
    selected.add(a);
    continue;
  }
  usageError = `unknown option: ${a} (usage: check-skill.mjs [--router] [--modules] [--core-parity] [--edulab] [--no-keys] [--root <dir>])`;
  break;
}

if (usageError) {
  console.log(`FAIL ${usageError}`);
  console.log('RESULT: FAIL');
  process.exit(1);
}
if (rootArg) ROOT = path.resolve(rootArg);

if (selected.size === 0) {
  selected.add('--router');
  selected.add('--modules');
}

const runRouter = selected.has('--router');
const runModules = selected.has('--modules');
const runCoreParity = selected.has('--core-parity');
const runEdulab = selected.has('--edulab');
const runNoKeys = selected.has('--no-keys');

if (runRouter) checkRouter();
if (runModules) checkModules();
if (runCoreParity) {
  const before = errors.length;
  checkCoreParity();
  raw(`CORE_PARITY=${errors.length === before ? 'PASS' : 'FAIL'}`);
}
if (runEdulab) checkEdulab();
if (runNoKeys) checkNoKeys();

for (const n of notes) console.log(`OK ${n}`);
for (const line of rawLines) console.log(line);
for (const e of errors) console.log(`FAIL ${e}`);
console.log(`CHECKS router=${runRouter ? 'on' : 'off'} modules=${runModules ? 'on' : 'off'} core-parity=${runCoreParity ? 'on' : 'off'} edulab=${runEdulab ? 'on' : 'off'} no-keys=${runNoKeys ? 'on' : 'off'}`);
if (errors.length > 0) {
  console.log(`RESULT: FAIL (${errors.length})`);
  process.exit(1);
}
console.log('RESULT: PASS');
process.exit(0);
