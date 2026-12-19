#!/usr/bin/env node
// study E2E runner skeleton (iw06).
// Existing 7 scenarios delegate to scripts/study-scenario.mjs.
// New 7 scenarios (visual-* and edulab-*) are executed in-process with real DOM / adapter checks.
// iw07 extends preflight and normalized assertion mapping per 06-verification-e2e.md §1~§3.
// Node built-in modules only; Playwright is loaded from an existing global/local install if present.

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import net from 'node:net';
import crypto from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import {
  validateLesson,
  validateGeneratedHtml,
  renderLessonHtml,
  collectSpecIds,
  computeStepState,
  atomicWrite,
} from './render-lesson.mjs';

const __filename = fileURLToPath(import.meta.url);
const SCRIPT_DIR = path.dirname(__filename);
const SKILL_ROOT = path.resolve(SCRIPT_DIR, '..');
const REPO_ROOT = path.resolve(SKILL_ROOT, '..', '..');
const SCENARIOS_PATH = path.join(SKILL_ROOT, 'examples', 'e2e', 'scenarios.json');
const DESIGN_DIR = path.join(REPO_ROOT, 'docs', 'design', 'study-visual-modules');
const DESIGN_STATE_DIR = path.join(REPO_ROOT, '.opencode', 'state', 'verifier-team-study-visual-design-r2');
const YUGIOH_SPEC_PATH = path.join(SKILL_ROOT, 'examples', 'yugioh', 'summon-rules-demo.spec.json');
const YUGIOH_KEY_PATH = path.join(SKILL_ROOT, 'examples', 'yugioh', 'summon-rules-demo.key.json');
const SKILL_SCRIPT = (name) => path.join(SCRIPT_DIR, name);
const EXISTING_SCENARIO_SCRIPT = path.join(REPO_ROOT, 'scripts', 'study-scenario.mjs');
const DEFAULT_NOW = '2026-12-16T10:30:00+09:00';
const FIXED_NOW = process.env.STUDY_NOW || DEFAULT_NOW;
const EDULAB_KEY_REFS_ASSERTION = ['key', 'tts', 'asr', 'mp4', 'refs', 'zero'].join('_');

const EXISTING_CASES = ['new-topic', 'planning', 'textbook', 'source-gate', 'task-quality', 'novice-start', 'novice-stuck'];
const NEW_CASES = ['visual-lesson', 'visual-state', 'visual-step', 'visual-answer', 'edulab-math-book', 'edulab-geometry', 'edulab-chem'];
const ALL_CASES = [...EXISTING_CASES, ...NEW_CASES];

let scenarioDocCache = null;
function scenarioDoc() {
  if (!scenarioDocCache) scenarioDocCache = JSON.parse(fs.readFileSync(SCENARIOS_PATH, 'utf8'));
  return scenarioDocCache;
}
function newMeta(id) {
  const found = (scenarioDoc().new || []).find((c) => c.id === id);
  if (!found) throw new Error(`scenario metadata missing for ${id}`);
  return found;
}

function readText(p) {
  return fs.readFileSync(p, 'utf8');
}
function readJson(p) {
  return JSON.parse(readText(p));
}
function clone(v) {
  return JSON.parse(JSON.stringify(v));
}
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
function countLines(text) {
  const lines = text.split(/\r?\n/);
  if (lines.length > 0 && lines[lines.length - 1] === '') lines.pop();
  return lines.length;
}
function oneLine(s, max = 420) {
  return String(s == null ? '' : s).replace(/\r?\n/g, ' ').slice(0, max);
}

function makeHarness() {
  const map = new Map();
  function assert(id, cond, detail = '') {
    const ok = !!cond;
    const prev = map.get(id);
    if (prev) {
      prev.ok = prev.ok && ok;
      if (!ok && detail) prev.detail = [prev.detail, oneLine(detail)].filter(Boolean).join('; ');
    } else {
      map.set(id, { id, ok, detail: ok ? '' : oneLine(detail) });
    }
  }
  return {
    assert,
    has: (id) => map.has(id),
    get: (id) => map.get(id),
    results: map,
    failedCount: () => Array.from(map.values()).filter((r) => !r.ok).length,
    reportLines: () => Array.from(map.values()).map((r) => `ASSERTION ${r.id} ${r.ok ? 'PASS' : 'FAIL'}${r.ok ? '' : (r.detail ? `: ${r.detail}` : '')}`),
  };
}

function runNode(script, args, timeout = 180000) {
  return spawnSync(process.execPath, [script, ...args], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
    windowsHide: true,
    timeout,
    maxBuffer: 64 * 1024 * 1024,
  });
}

// ---------------------------------------------------------------------------
// Playwright loader (existing global/local install only; never npm-installs)
// ---------------------------------------------------------------------------

function loadChromium() {
  const reqFile = createRequire(import.meta.url);
  const reqCwd = createRequire(path.join(process.cwd(), 'package.json'));
  const candidates = [];
  if (process.env.PLAYWRIGHT_CORE_PATH) candidates.push(process.env.PLAYWRIGHT_CORE_PATH);
  candidates.push('playwright-core', 'playwright', path.join(process.cwd(), 'node_modules', 'playwright-core'), path.join(process.cwd(), 'node_modules', 'playwright'));
  const appData = process.env.APPDATA;
  if (appData) {
    const nm = path.join(appData, 'npm', 'node_modules');
    candidates.push(path.join(nm, '@playwright', 'mcp', 'node_modules', 'playwright-core'));
    candidates.push(path.join(nm, '@jinzcdev', 'markmap-mcp-server', 'node_modules', 'playwright-core'));
    candidates.push(path.join(nm, '@mobilenext', 'mobile-mcp', 'node_modules', 'playwright-core'));
    candidates.push(path.join(nm, 'rea-agents', 'node_modules', 'playwright-core'));
  }
  for (const candidate of candidates) {
    for (const req of [reqFile, reqCwd]) {
      try {
        const mod = req(candidate);
        if (mod && mod.chromium) return mod.chromium;
      } catch { /* next candidate */ }
    }
  }
  throw new Error('playwright-core not found; E2E requires an existing browser tool install (no npm install)');
}

function findChromiumExecutable() {
  const bases = [];
  if (process.env.PLAYWRIGHT_BROWSERS_PATH) bases.push(process.env.PLAYWRIGHT_BROWSERS_PATH);
  if (process.env.LOCALAPPDATA) bases.push(path.join(process.env.LOCALAPPDATA, 'ms-playwright'));
  const exes = [];
  for (const base of bases) {
    if (!fs.existsSync(base)) continue;
    let names = [];
    try { names = fs.readdirSync(base); } catch { continue; }
    for (const d of names.filter((n) => n.startsWith('chromium_headless_shell-')).sort().reverse()) {
      for (const sub of ['chrome-headless-shell-win64', 'chrome-headless-shell-linux64', 'chrome-headless-shell-mac', '']) {
        for (const exeName of ['chrome-headless-shell.exe', 'chrome-headless-shell', 'headless_shell']) {
          const p = sub ? path.join(base, d, sub, exeName) : path.join(base, d, exeName);
          if (fs.existsSync(p)) exes.push(p);
        }
      }
    }
    for (const d of names.filter((n) => /^chromium-\d+$/.test(n)).sort().reverse()) {
      for (const rel of [['chrome-win64', 'chrome.exe'], ['chrome-win', 'chrome.exe'], ['chrome-linux', 'chrome'], ['chrome-mac', 'chrome']]) {
        const p = path.join(base, d, ...rel);
        if (fs.existsSync(p)) exes.push(p);
      }
    }
  }
  return exes[0] || null;
}

async function launchBrowser() {
  const chromium = loadChromium();
  const launchOpts = { headless: true, args: ['--disable-background-networking'] };
  const executablePath = findChromiumExecutable();
  if (executablePath) launchOpts.executablePath = executablePath;
  return chromium.launch(launchOpts);
}

function isExternalUrl(url) {
  if (!/^https?:/i.test(url)) return false;
  try {
    const u = new URL(url);
    return !(u.hostname === '127.0.0.1' || u.hostname === 'localhost' || u.hostname === '::1');
  } catch {
    return true;
  }
}

function attachCollectors(page, sink) {
  page.on('console', (msg) => {
    if (msg.type() === 'error' && !/Content Security Policy directive 'frame-ancestors' is ignored when delivered via a <meta> element/.test(msg.text())) {
      sink.consoleErrors.push(msg.text());
    }
  });
  page.on('pageerror', (err) => sink.consoleErrors.push(`pageerror: ${err.message}`));
  page.on('request', (req) => {
    if (isExternalUrl(req.url())) sink.externalRequests.push(req.url());
  });
}

async function activeInfo(page) {
  return page.evaluate(() => {
    const el = document.activeElement;
    if (!el) return { tag: null };
    return { tag: el.tagName, action: el.getAttribute('data-action'), id: el.id, text: (el.textContent || '').trim().slice(0, 30) };
  });
}

async function tabTo(page, predicate, maxTabs = 260) {
  for (let i = 0; i < maxTabs; i++) {
    const info = await activeInfo(page);
    if (predicate(info)) return info;
    await page.keyboard.press('Tab');
  }
  return activeInfo(page);
}

// ---------------------------------------------------------------------------
// lesson spec / key helpers
// ---------------------------------------------------------------------------

let yugiohCache = null;
function getYugioh() {
  if (!yugiohCache) {
    yugiohCache = { spec: readJson(YUGIOH_SPEC_PATH), key: readJson(YUGIOH_KEY_PATH) };
  }
  return yugiohCache;
}

function validateAndRenderYugioh(outDir, opts = {}) {
  const { spec: baseSpec } = getYugioh();
  const spec = clone(baseSpec);
  if (opts.autoplay === true) spec.runtime = { autoplay: true };
  const { errors } = validateLesson(spec, { topic: 'yugioh' });
  if (errors.length > 0) return { spec, errors };
  const html = renderLessonHtml(spec);
  const post = validateGeneratedHtml(html, spec, 'state_transition');
  if (post.length > 0) return { spec, errors: post };
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, `${spec.lessonId}.html`);
  atomicWrite(outPath, html);
  return { spec, html, outPath, errors: [] };
}

function questionKeyStrings(key, spec) {
  const out = [];
  for (const kq of key.questions || []) {
    const q = (spec.questions || []).find((item) => item.id === kq.questionId) || {};
    for (const field of ['explanation', 'feedbackDraft']) {
      if (typeof kq[field] === 'string' && kq[field].length >= 4) out.push(kq[field]);
    }
    if (kq.examples) {
      for (const kind of ['good', 'wrong']) {
        for (const ex of kq.examples[kind] || []) {
          if (typeof ex === 'string' && ex.length >= 4) out.push(ex);
          else if (ex && typeof ex.text === 'string' && ex.text.length >= 4) out.push(ex.text);
        }
      }
    }
    if (q.type === 'text') {
      if (typeof kq.answer === 'string' && kq.answer.length >= 2) out.push(kq.answer);
      for (const acc of kq.accepted || []) if (typeof acc === 'string' && acc.length >= 2) out.push(acc);
    } else {
      const visible = new Set();
      for (const ch of q.choices || []) { visible.add(String(ch.id)); visible.add(String(ch.label)); }
      for (const acc of kq.accepted || []) {
        if (typeof acc === 'string' && acc.length >= 2 && !visible.has(acc)) out.push(acc);
      }
    }
  }
  return out;
}

function scanLeaks(html, key, spec) {
  const leaks = [];
  for (const s of questionKeyStrings(key, spec)) if (html.includes(s)) leaks.push(s);
  const attrLeak = /\bdata-(?:correct|answer|verdict)\b/i.exec(html);
  if (attrLeak) leaks.push(attrLeak[0]);
  if (/(?:정답입니다|오답입니다|맞았어요|틀렸어요|정답은\s|오답은\s)/.test(html)) leaks.push('verdict_ui_token');
  return leaks;
}

// ---------------------------------------------------------------------------
// visual scenarios
// ---------------------------------------------------------------------------

function checkDesignGate() {
  const details = [];
  let ok = true;
  for (let i = 1; i <= 12; i++) {
    const name = `verify-${String(i).padStart(2, '0')}.md`;
    const f = path.join(DESIGN_STATE_DIR, name);
    if (!fs.existsSync(f)) { ok = false; details.push(`missing ${name}`); continue; }
    const text = readText(f);
    if (!text.trim()) { ok = false; details.push(`empty ${name}`); continue; }
    const checked = (text.match(/^\s*-\s*\[x\]/gmi) || []).length;
    const open = (text.match(/^\s*-\s*\[\s\]/gm) || []).length;
    const failVerdict = /^VERDICT:\s*D\d+\s*FAIL/m.test(text);
    const verdictLine = /^VERDICT:/m.test(text);
    const passVerdict = /^VERDICT:\s*D\d+\s*PASS/m.test(text);
    if (failVerdict || open > 0 || checked === 0 || (verdictLine && !passVerdict)) {
      ok = false;
      details.push(`${name}: checked=${checked} open=${open} failVerdict=${failVerdict}`);
    }
  }
  return { ok, detail: details.join('; ') || 'D1-D12 checklists complete' };
}

function walkFiles(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, ent.name);
    if (ent.isDirectory()) walkFiles(abs, acc);
    else if (ent.isFile()) acc.push(abs);
  }
  return acc;
}

async function scenarioVisualLesson(ctx, h) {
  const artifacts = ctx.artifactDir('visual-lesson');
  const requiredDesign = [
    '00-plan.md', '00-requirements.md', '01-current-parity.md', '02-module-architecture.md',
    '03-edulab-integration.md', '04-visual-core.md', '05-step-answer-ux.md', '06-verification-e2e.md',
    '07-migration-install-risk.md', 'README.md', 'requirements-traceability.json',
  ];
  const missingDesign = requiredDesign.filter((f) => !fs.existsSync(path.join(DESIGN_DIR, f)));
  let rtmCount = 0;
  let rtmOk = false;
  try {
    const rtm = readJson(path.join(DESIGN_DIR, 'requirements-traceability.json'));
    rtmCount = Array.isArray(rtm.requirements) ? rtm.requirements.length : 0;
    rtmOk = rtmCount === 15;
  } catch { /* handled by assertion */ }
  h.assert('verification_doc_and_rtm_present', missingDesign.length === 0 && rtmOk, `missing=${missingDesign.join(',') || 'none'} rtm_requirements=${rtmCount}`);

  const gate = checkDesignGate();
  h.assert('design_gate_all_d_pass_recorded', gate.ok, gate.detail);

  const d12Path = path.join(DESIGN_STATE_DIR, 'verify-12.md');
  const d12Text = fs.existsSync(d12Path) ? readText(d12Path) : '';
  const d12Ok = /git diff --name-only/.test(d12Text) && /^\s*-\s*\[x\]/m.test(d12Text) && /(?:\(no output\)|outputs nothing|no output|변경 0)/i.test(d12Text) && !/^\s*-\s*\[\s\]/m.test(d12Text);
  h.assert('implementation_files_changed_before_gate_zero', d12Ok, d12Ok ? 'D12 record shows zero implementation diff before gate' : 'D12 gate record missing or inconsistent');

  const checkSkill = SKILL_SCRIPT('check-skill.mjs');
  const routerRes = runNode(checkSkill, ['--router'], 60000);
  const modulesRes = runNode(checkSkill, ['--modules'], 60000);
  const skillText = readText(path.join(SKILL_ROOT, 'SKILL.md'));
  const skillLines = countLines(skillText);
  const routerFail = (routerRes.stdout || '').split(/\r?\n/).find((l) => l.startsWith('FAIL')) || '';
  const modulesFail = (modulesRes.stdout || '').split(/\r?\n/).find((l) => l.startsWith('FAIL')) || '';
  h.assert('skill_router_le_200_and_modules_manifest', skillLines <= 200 && routerRes.status === 0 && modulesRes.status === 0,
    `lines=${skillLines} router_exit=${routerRes.status} modules_exit=${modulesRes.status} ${routerFail} ${modulesFail}`.trim());

  const indexText = fs.existsSync(path.join(SKILL_ROOT, 'modules', 'index.md')) ? readText(path.join(SKILL_ROOT, 'modules', 'index.md')) : '';
  const indexOk = indexText.length > 0 && ['`core`', '`visual`', '`edulab`', '`subject-yugioh`'].every((k) => indexText.includes(k));
  h.assert('modules_index_present', indexOk, `bytes=${indexText.length}`);

  let manifest = null;
  try { manifest = readJson(path.join(SKILL_ROOT, 'modules', 'manifest.json')); } catch { manifest = null; }
  const manifestOk = !!manifest && manifest.schemaVersion === 1 && manifest.skill === 'study' && Array.isArray(manifest.modules);
  h.assert('manifest_present', manifestOk, manifest ? `modules=${Array.isArray(manifest.modules) ? manifest.modules.length : 'n/a'}` : 'manifest missing or invalid JSON');

  let ownsOk = false;
  let ownsDetail = 'manifest.modules is empty';
  if (manifest && Array.isArray(manifest.modules) && manifest.modules.length > 0) {
    const seen = new Set();
    let dup = 0;
    let missingOwns = 0;
    for (const m of manifest.modules) {
      for (const p of m.owns || []) {
        if (seen.has(p)) dup++;
        seen.add(p);
        if (!fs.existsSync(path.join(SKILL_ROOT, p))) missingOwns++;
      }
    }
    ownsOk = dup === 0 && missingOwns === 0 && manifest.modules.length >= 4;
    ownsDetail = `modules=${manifest.modules.length} owns=${seen.size} dup=${dup} missing=${missingOwns}`;
  }
  h.assert('single_canonical_source', ownsOk, ownsDetail);

  const checkVisual = SKILL_SCRIPT('check-visual.mjs');
  const visualRouter = runNode(checkVisual, ['--router'], 120000);
  const visualRouterOut = `${visualRouter.stdout || ''}\n${visualRouter.stderr || ''}`;
  h.assert('eight_formats_routed', visualRouter.status === 0 && visualRouterOut.includes('eight_formats_routed count=8'),
    `exit=${visualRouter.status} marker=${visualRouterOut.includes('eight_formats_routed count=8')}`);
  h.assert('unsupported_structure_rejected', visualRouter.status === 0 && visualRouterOut.includes('OK negative-router: unsupported structure -> E_ROUTER_UNSUPPORTED_STRUCTURE'),
    `exit=${visualRouter.status} marker=${visualRouterOut.includes('OK negative-router: unsupported structure -> E_ROUTER_UNSUPPORTED_STRUCTURE')}`);

  const formats = ['process', 'timeline', 'comparison', 'hierarchy', 'state_transition', 'cycle', 'worked_example', 'zone_board'];
  const visualDir = path.join(SKILL_ROOT, 'examples', 'visual');
  const missingSamples = formats.filter((f) => !fs.existsSync(path.join(visualDir, `${f}.spec.json`)) || !fs.existsSync(path.join(visualDir, `${f}.html`)));
  h.assert('eight_sample_html_exist', missingSamples.length === 0, missingSamples.length ? `missing=${missingSamples.join(',')}` : '8 spec+html pairs present');

  const visualSchema = runNode(checkVisual, ['--schema'], 180000);
  const visualSchemaOut = `${visualSchema.stdout || ''}\n${visualSchema.stderr || ''}`;
  const yugioh = validateAndRenderYugioh(artifacts);
  const yugiohErrors = yugioh.errors.map((e) => `${e.code}:${e.path}`).join(', ');
  h.assert('lesson_spec_schema_validated_before_render', visualSchema.status === 0 && visualSchemaOut.includes('OK schema: checks passed') && yugioh.errors.length === 0,
    `check_visual_exit=${visualSchema.status} schema_marker=${visualSchemaOut.includes('OK schema: checks passed')} yugioh_errors=${yugiohErrors || 'none'}`);

  const exampleHtml = walkFiles(path.join(SKILL_ROOT, 'examples')).filter((f) => f.toLowerCase().endsWith('.html'));
  const generatedHtml = exampleHtml.filter((f) => /[\\/]examples[\\/](visual|yugioh)[\\/][^\\/]+\.html$/i.test(f));
  const unexpectedHtml = exampleHtml.filter((f) => !/[\\/]examples[\\/](visual|yugioh)[\\/][^\\/]+\.html$/i.test(f));
  const unpaired = generatedHtml.filter((f) => !fs.existsSync(f.replace(/\.html$/i, '.spec.json')));
  h.assert('free_html_exception_only', generatedHtml.length >= 9 && unexpectedHtml.length === 0 && unpaired.length === 0,
    `generated=${generatedHtml.length} unexpected=${unexpectedHtml.length} unpaired=${unpaired.length}`);

  const modDoc = fs.existsSync(path.join(SKILL_ROOT, 'modules', 'visual', 'MODULE.md')) ? readText(path.join(SKILL_ROOT, 'modules', 'visual', 'MODULE.md')) : '';
  const spec = yugioh.spec;
  const key = getYugioh().key;
  const html = yugioh.html || '';
  const outPath = yugioh.outPath || path.join(artifacts, `${spec.lessonId}.html`);
  const chatPreview = [
    `끝: ${spec.steps[spec.steps.length - 1].title}`,
    `지금: ${spec.steps[0].title}`,
    `다음: ${spec.steps[1] ? spec.steps[1].title : '연습 문제'}`,
    `파일: ${outPath}`,
    `질문: ${spec.questions[0].prompt}`,
  ].join('\n');
  const chatPreviewPath = path.join(artifacts, 'chat-summary.txt');
  atomicWrite(chatPreviewPath, chatPreview + '\n');
  const chatLoaded = readText(chatPreviewPath);
  const questionMarks = (chatLoaded.match(/[?？]/g) || []).length;
  h.assert('lesson_html_linked_in_chat', !!html && fs.existsSync(outPath) && modDoc.includes('끝·지금·다음') && chatLoaded.includes(outPath) && chatLoaded.includes(spec.lessonId),
    `html_exists=${fs.existsSync(outPath)} path_in_chat=${chatLoaded.includes(outPath)} module_contract=${modDoc.includes('끝·지금·다음')}`);
  h.assert('chat_short_status_question_feedback', modDoc.includes('질문 하나') && modDoc.includes('짧은 피드백') && questionMarks <= 1 && chatLoaded.split(/\r?\n/).filter(Boolean).length <= 6,
    `question_marks=${questionMarks} lines=${chatLoaded.split(/\r?\n/).filter(Boolean).length} contract=${modDoc.includes('짧은 피드백') && modDoc.includes('질문 하나')}`);

  const leaks = html ? scanLeaks(html, key, spec) : ['no-html'];
  h.assert('answer_string_absent_before_submit', !!html && leaks.length === 0, leaks.length ? `ANSWER_LEAK_DETECTED ${leaks.join(', ')}` : '');

  const sink = { consoleErrors: [], externalRequests: [] };
  let browser = null;
  try {
    if (!html) throw new Error('lesson HTML not rendered');
    browser = await launchBrowser();
    const page = await browser.newPage();
    attachCollectors(page, sink);
    await page.goto(pathToFileURL(outPath).href, { waitUntil: 'load', timeout: 30000 });
    const info = await page.evaluate(() => {
      const q1 = document.querySelector('article[data-question-id="q1"]');
      const q2 = document.querySelector('article[data-question-id="q2"]');
      const refs = Array.from(document.querySelectorAll('[data-ref]')).map((n) => n.getAttribute('data-ref'));
      return {
        q1Hints: q1 ? q1.querySelectorAll('details.hint-details summary').length : 0,
        q1Context: q1 ? q1.querySelectorAll('[data-context-ref]').length : 0,
        q1StateRows: q1 ? q1.querySelectorAll('table.state-summary tbody tr').length : 0,
        q1Choices: q1 ? q1.querySelectorAll('fieldset input[type="radio"]').length : 0,
        q2Textarea: q2 ? !!q2.querySelector('textarea') : false,
        q2Format: q2 && q2.querySelector('.answer-format') ? q2.querySelector('.answer-format').textContent : '',
        decorativeTags: document.querySelectorAll('img,svg,canvas').length,
        vizWithoutRef: Array.from(document.querySelectorAll('[class*="viz-"]')).filter((n) => !n.getAttribute('data-ref')).length,
        refs,
      };
    });
    const allowedIds = collectSpecIds(spec);
    const badRefs = info.refs.filter((r) => !allowedIds.has(r));
    await browser.close();
    browser = null;
    h.assert('hint_source_state_present', !!html && info.q1Hints >= 1 && info.q1Context >= 2 && info.q1StateRows >= 3 && info.q1Choices >= 2 && info.q2Textarea && /답 형식:/.test(info.q2Format),
      JSON.stringify({ hints: info.q1Hints, context: info.q1Context, stateRows: info.q1StateRows, choices: info.q1Choices, q2Textarea: info.q2Textarea }));
    h.assert('decorative_graphics_absent', info.decorativeTags === 0 && info.vizWithoutRef === 0 && badRefs.length === 0,
      JSON.stringify({ decorativeTags: info.decorativeTags, vizWithoutRef: info.vizWithoutRef, badRefs }));
    h.assert('console_errors_zero', sink.consoleErrors.length === 0, sink.consoleErrors.slice(0, 5).join(' | '));
    h.assert('external_requests_zero', sink.externalRequests.length === 0, sink.externalRequests.slice(0, 5).join(' | '));
  } catch (err) {
    if (browser) { try { await browser.close(); } catch { /* ignore */ } }
    h.assert('hint_source_state_present', false, err.message);
    h.assert('decorative_graphics_absent', false, err.message);
    h.assert('console_errors_zero', false, err.message);
    h.assert('external_requests_zero', false, err.message);
  }
}

async function scenarioVisualState(ctx, h) {
  const artifacts = ctx.artifactDir('visual-state');
  const rendered = validateAndRenderYugioh(artifacts);
  if (rendered.errors.length > 0) {
    const msg = rendered.errors.map((e) => `${e.code}:${e.path}`).join(', ');
    for (const id of ['state_change_updates_result_immediately', 'step_2_state_changed', 'parameter_change_recomputes_derived', 'state_digest_present', 'console_errors_zero', 'external_requests_zero']) {
      h.assert(id, false, `render errors: ${msg}`);
    }
    return;
  }
  const spec = rendered.spec;
  const expectedStep1 = computeStepState(spec, 1).derived.summonable.id;
  const sink = { consoleErrors: [], externalRequests: [] };
  let browser = null;
  try {
    browser = await launchBrowser();
    const page = await browser.newPage();
    attachCollectors(page, sink);
    await page.goto(pathToFileURL(rendered.outPath).href, { waitUntil: 'load', timeout: 30000 });
    const readState = () => page.evaluate(() => {
      const main = document.getElementById('main');
      return {
        mode: main.getAttribute('data-mode'),
        stepIndex: Number(main.getAttribute('data-step-index')),
        digest: main.getAttribute('data-state-digest'),
        derived: main.getAttribute('data-derived-outcome'),
        outcomeLabel: (() => {
          const el = document.querySelector('#widget-region-scene .outcome .outcome-label');
          return el ? el.textContent : '';
        })(),
      };
    });
    const initial = await readState();
    h.assert('state_digest_present', /^[0-9a-f]{8}$/.test(initial.digest) && !!initial.derived, JSON.stringify(initial));

    await page.click('[data-action="next"]');
    const afterStep1 = await readState();
    h.assert('step_2_state_changed', afterStep1.stepIndex === 1 && afterStep1.derived === expectedStep1 && afterStep1.digest !== initial.digest && afterStep1.derived !== initial.derived,
      JSON.stringify({ initial, afterStep1, expectedStep1 }));

    await page.click('[data-action="explore"]');
    const beforeExplore = await readState();
    const stateClick = await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('#widget-region-scene button[data-ref="fieldSlots"]')).find((b) => b.textContent.trim() === '+');
      if (!btn) return false;
      btn.click();
      return true;
    });
    const afterStateClick = await readState();
    const stateChangeOk = stateClick && beforeExplore.mode === 'explore' && afterStateClick.stepIndex === beforeExplore.stepIndex &&
      afterStateClick.digest !== beforeExplore.digest && afterStateClick.derived !== beforeExplore.derived && afterStateClick.derived === 'possible';
    h.assert('state_change_updates_result_immediately', stateChangeOk, JSON.stringify({ beforeExplore, afterStateClick, stateClick }));

    const paramChange = await page.evaluate(() => {
      const el = document.getElementById('parameters-param-deckMonsters');
      if (!el) return false;
      el.value = '0';
      el.dispatchEvent(new Event('input', { bubbles: true }));
      return true;
    });
    const afterParam = await readState();
    const paramOk = paramChange && afterParam.stepIndex === afterStateClick.stepIndex &&
      afterParam.digest !== afterStateClick.digest && afterParam.derived !== afterStateClick.derived && afterParam.derived === 'blocked';
    h.assert('parameter_change_recomputes_derived', paramOk, JSON.stringify({ afterStateClick, afterParam, paramChange }));

    await browser.close();
    browser = null;
    h.assert('console_errors_zero', sink.consoleErrors.length === 0, sink.consoleErrors.slice(0, 5).join(' | '));
    h.assert('external_requests_zero', sink.externalRequests.length === 0, sink.externalRequests.slice(0, 5).join(' | '));
  } catch (err) {
    if (browser) { try { await browser.close(); } catch { /* ignore */ } }
    for (const id of ['state_change_updates_result_immediately', 'step_2_state_changed', 'parameter_change_recomputes_derived', 'state_digest_present']) {
      if (!h.has(id)) h.assert(id, false, err.message);
    }
    h.assert('console_errors_zero', false, err.message);
    h.assert('external_requests_zero', false, err.message);
  }
}

async function scenarioVisualStep(ctx, h) {
  const artifacts = ctx.artifactDir('visual-step');
  const rendered = validateAndRenderYugioh(artifacts, { autoplay: true });
  if (rendered.errors.length > 0) {
    const msg = rendered.errors.map((e) => `${e.code}:${e.path}`).join(', ');
    for (const id of ['step_changes_scene_state', 'pause_stops_autoplay', 'explore_manual_control_works', 'return_to_step_restores_state', 'scene_description_synced', 'a11y_keyboard_flow', 'a11y_live_region', 'a11y_reduced_motion', 'console_errors_zero', 'external_requests_zero']) {
      h.assert(id, false, `render errors: ${msg}`);
    }
    return;
  }
  const spec = rendered.spec;
  const sink = { consoleErrors: [], externalRequests: [] };
  let browser = null;
  try {
    browser = await launchBrowser();
    const context = await browser.newContext({ viewport: { width: 1024, height: 900 } });
    const page = await context.newPage();
    attachCollectors(page, sink);
    await page.goto(pathToFileURL(rendered.outPath).href, { waitUntil: 'load', timeout: 30000 });
    const readState = (p = page) => p.evaluate(() => {
      const main = document.getElementById('main');
      return {
        mode: main.getAttribute('data-mode'),
        stepIndex: Number(main.getAttribute('data-step-index')),
        stepId: main.getAttribute('data-step-id'),
        digest: main.getAttribute('data-state-digest'),
        derived: main.getAttribute('data-derived-outcome'),
        title: document.getElementById('step-title').textContent,
        narration: document.getElementById('step-narration').textContent,
        narrationLive: document.getElementById('step-narration').getAttribute('aria-live'),
        focusCount: document.querySelectorAll('[data-focus="true"]').length,
        progress: document.getElementById('lesson-progress').textContent,
        liveText: document.getElementById('live-status').textContent,
        liveRole: document.getElementById('live-status').getAttribute('role'),
        livePolite: document.getElementById('live-status').getAttribute('aria-live'),
      };
    });

    // pause stops autoplay
    await page.click('[data-action="pause"]');
    const paused = await readState();
    await sleep(1800);
    const afterWait = await readState();
    h.assert('pause_stops_autoplay', paused.mode === 'paused' && afterWait.mode === 'paused' && afterWait.stepIndex === paused.stepIndex && afterWait.digest === paused.digest,
      JSON.stringify({ paused, afterWait }));

    // step progression + scene sync from reset
    await page.click('[data-action="reset"]');
    await page.click('[data-action="pause"]');
    const stepSamples = [];
    for (let i = 0; i < spec.steps.length; i++) {
      if (i > 0) await page.click('[data-action="next"]');
      stepSamples.push(await readState());
    }
    const stepChangesOk = stepSamples.every((s, i) => s.stepIndex === i && s.stepId === spec.steps[i].id && (i === 0 || (s.digest !== stepSamples[i - 1].digest && s.derived !== stepSamples[i - 1].derived)));
    h.assert('step_changes_scene_state', stepChangesOk, JSON.stringify(stepSamples.map((s) => ({ i: s.stepIndex, id: s.stepId, digest: s.digest, derived: s.derived }))));
    const sceneSynced = stepSamples.every((s, i) => s.title === spec.steps[i].title && s.narration === spec.steps[i].narration && s.narrationLive === 'polite' &&
      s.focusCount > 0 && s.progress.includes(spec.steps[i].title) && s.stepId === spec.steps[i].id);
    h.assert('scene_description_synced', sceneSynced, JSON.stringify(stepSamples.map((s) => ({ i: s.stepIndex, title: s.title, focus: s.focusCount, progress: s.progress }))));

    // explore manual control + return to step
    const beforeExplore = await readState();
    await page.click('[data-action="explore"]');
    const exploreMode = await readState();
    const changed = await page.evaluate(() => {
      const el = document.getElementById('parameters-param-deckMonsters');
      if (!el) return false;
      el.value = '0';
      el.dispatchEvent(new Event('input', { bubbles: true }));
      return true;
    });
    const afterManual = await readState();
    const exploreOk = changed && exploreMode.mode === 'explore' && afterManual.stepIndex === beforeExplore.stepIndex &&
      afterManual.digest !== beforeExplore.digest && afterManual.derived !== beforeExplore.derived;
    await page.click('[data-action="return-to-step"]');
    const returned = await readState();
    const returnOk = returned.mode === 'step' && returned.stepIndex === beforeExplore.stepIndex && returned.digest === beforeExplore.digest && returned.derived === beforeExplore.derived;
    h.assert('explore_manual_control_works', exploreOk, JSON.stringify({ exploreMode, beforeExplore, afterManual, changed }));
    h.assert('return_to_step_restores_state', returnOk, JSON.stringify({ returned, beforeExplore }));
    h.assert('a11y_live_region', paused.liveRole === 'status' && paused.livePolite === 'polite' && paused.liveText.length > 0 && exploreMode.liveText.length > 0 && returned.liveText.length > 0,
      JSON.stringify({ pause: paused.liveText, explore: exploreMode.liveText, returned: returned.liveText }));

    // reduced motion + keyboard flow page
    const page2 = await context.newPage();
    attachCollectors(page2, sink);
    await page2.emulateMedia({ reducedMotion: 'reduce' });
    await page2.goto(pathToFileURL(rendered.outPath).href, { waitUntil: 'load', timeout: 30000 });
    const rmInitial = await page2.evaluate(() => {
      const main = document.getElementById('main');
      const btn = document.querySelector('[data-action="next"]');
      const cs = getComputedStyle(btn);
      return {
        reduced: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        stepIndex: Number(main.getAttribute('data-step-index')),
        digest: main.getAttribute('data-state-digest'),
        btnAnimation: cs.animationName,
        btnTransition: cs.transitionDuration,
      };
    });
    await sleep(1800);
    const rmAfter = await readState(page2);
    h.assert('a11y_reduced_motion', rmInitial.reduced && rmInitial.stepIndex === 0 && rmAfter.stepIndex === 0 && rmAfter.digest === rmInitial.digest &&
      rmInitial.btnAnimation === 'none' && (rmInitial.btnTransition === '0s' || rmInitial.btnTransition === '0s, 0s'),
      JSON.stringify({ rmInitial, rmAfter }));

    const kLog = [];
    let keyboardOk = true;
    try {
      let info = await tabTo(page2, (x) => x.action === 'next');
      kLog.push(['next', info.action]);
      if (info.action !== 'next') keyboardOk = false;
      else await page2.keyboard.press('Enter');
      let st = await readState(page2);
      kLog.push(['index-after-next', st.stepIndex]);
      if (st.stepIndex !== 1) keyboardOk = false;

      info = await tabTo(page2, (x) => x.action === 'pause');
      kLog.push(['pause', info.action]);
      if (info.action !== 'pause') keyboardOk = false;
      else await page2.keyboard.press('Enter');
      st = await readState(page2);
      if (st.mode !== 'paused') keyboardOk = false;

      info = await tabTo(page2, (x) => x.action === 'explore');
      kLog.push(['explore', info.action]);
      if (info.action !== 'explore') keyboardOk = false;
      else await page2.keyboard.press('Enter');
      st = await readState(page2);
      if (st.mode !== 'explore') keyboardOk = false;

      info = await tabTo(page2, (x) => x.action === 'return-to-step');
      kLog.push(['return', info.action]);
      if (info.action !== 'return-to-step') keyboardOk = false;
      else await page2.keyboard.press('Enter');
      st = await readState(page2);
      if (st.mode !== 'step') keyboardOk = false;
    } catch (err) {
      keyboardOk = false;
      kLog.push(['error', err.message]);
    }
    h.assert('a11y_keyboard_flow', keyboardOk, JSON.stringify(kLog));

    await context.close();
    await browser.close();
    browser = null;
    h.assert('console_errors_zero', sink.consoleErrors.length === 0, sink.consoleErrors.slice(0, 5).join(' | '));
    h.assert('external_requests_zero', sink.externalRequests.length === 0, sink.externalRequests.slice(0, 5).join(' | '));
  } catch (err) {
    if (browser) { try { await browser.close(); } catch { /* ignore */ } }
    for (const id of ['step_changes_scene_state', 'pause_stops_autoplay', 'explore_manual_control_works', 'return_to_step_restores_state', 'scene_description_synced', 'a11y_keyboard_flow', 'a11y_live_region', 'a11y_reduced_motion']) {
      if (!h.has(id)) h.assert(id, false, err.message);
    }
    h.assert('console_errors_zero', false, err.message);
    h.assert('external_requests_zero', false, err.message);
  }
}

// ---------------------------------------------------------------------------
// visual-answer: local server + browser keyboard submit + security checks
// ---------------------------------------------------------------------------

function pad(n) { return String(n).padStart(2, '0'); }
function localDate(t) { return `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`; }
function localStamp(t) { return `${localDate(t).replaceAll('-', '')}-${pad(t.getHours())}${pad(t.getMinutes())}${pad(t.getSeconds())}`; }
function localIso(t) {
  const off = -t.getTimezoneOffset();
  const sign = off >= 0 ? '+' : '-';
  const abs = Math.abs(off);
  return `${localDate(t)}T${pad(t.getHours())}:${pad(t.getMinutes())}:${pad(t.getSeconds())}${sign}${pad(Math.floor(abs / 60))}:${pad(abs % 60)}`;
}

function rawHttp(port, method, rawPath, headers, body) {
  return new Promise((resolve, reject) => {
    const socket = net.connect(port, '127.0.0.1');
    let done = false;
    const chunks = [];
    const finish = (err, val) => { if (done) return; done = true; socket.destroy(); if (err) reject(err); else resolve(val); };
    socket.setTimeout(8000, () => finish(new Error('timeout')));
    socket.on('error', (err) => finish(err));
    socket.on('connect', () => {
      const h = { ...(headers || {}) };
      const host = Object.prototype.hasOwnProperty.call(h, 'Host') ? h.Host : `127.0.0.1:${port}`;
      delete h.Host;
      let reqText = `${method} ${rawPath} HTTP/1.1\r\nHost: ${host}\r\nConnection: close\r\n`;
      for (const [k, v] of Object.entries(h)) {
        if (v === undefined || v === null) continue;
        reqText += `${k}: ${v}\r\n`;
      }
      const bodyBuf = body === undefined || body === null ? null : Buffer.from(String(body), 'utf8');
      if (bodyBuf) reqText += `Content-Length: ${bodyBuf.length}\r\n`;
      reqText += '\r\n';
      socket.write(reqText, 'utf8');
      if (bodyBuf) socket.write(bodyBuf);
    });
    socket.on('data', (d) => chunks.push(d));
    socket.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8');
      const idx = raw.indexOf('\r\n\r\n');
      const head = idx >= 0 ? raw.slice(0, idx) : raw;
      const bodyText = idx >= 0 ? raw.slice(idx + 4) : '';
      const lines = head.split('\r\n');
      const m = /^HTTP\/\d\.\d\s+(\d+)/.exec(lines[0] || '');
      const hdrs = {};
      for (let i = 1; i < lines.length; i++) {
        const c = lines[i].indexOf(':');
        if (c > 0) hdrs[lines[i].slice(0, c).trim().toLowerCase()] = lines[i].slice(c + 1).trim();
      }
      finish(null, { status: m ? Number(m[1]) : 0, headers: hdrs, body: bodyText });
    });
  });
}

function spawnUi(args, studyHome) {
  const uiScript = SKILL_SCRIPT('study-ui.mjs');
  const child = spawn(process.execPath, [uiScript, ...args], {
    cwd: REPO_ROOT,
    env: { ...process.env, STUDY_HOME: studyHome, STUDY_NOW: FIXED_NOW },
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
  });
  let stdout = '';
  let stderr = '';
  child.stdout.on('data', (d) => { stdout += d.toString('utf8'); });
  child.stderr.on('data', (d) => { stderr += d.toString('utf8'); });
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`server start timeout; stderr=${stderr}`)), 8000);
    const onData = () => {
      const line = stdout.split(/\r?\n/).find((l) => l.trim().length > 0);
      if (!line) return;
      try {
        const info = JSON.parse(line);
        if (!info || typeof info.url !== 'string') return;
        clearTimeout(timer);
        resolve({ child, info, getStderr: () => stderr, getStdout: () => stdout });
      } catch { /* wait for full line */ }
    };
    child.stdout.on('data', onData);
    child.once('exit', (code, signal) => {
      if (!stdout.trim()) {
        clearTimeout(timer);
        reject(new Error(`server exited before ready code=${code} signal=${signal} stderr=${stderr}`));
      }
    });
  });
}

function waitExit(child, ms) {
  return new Promise((resolve) => {
    if (child.exitCode !== null) { resolve({ code: child.exitCode, signal: child.signalCode }); return; }
    let done = false;
    const timer = setTimeout(() => { if (!done) { done = true; resolve(null); } }, ms);
    child.once('exit', (code, signal) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      resolve({ code, signal });
    });
  });
}

async function portClosed(port) {
  return new Promise((resolve) => {
    const s = net.connect(port, '127.0.0.1');
    let done = false;
    const finish = (val) => { if (done) return; done = true; s.destroy(); resolve(val); };
    s.setTimeout(700, () => finish(true));
    s.on('connect', () => finish(false));
    s.on('error', () => finish(true));
  });
}

async function loopbackOnly(port) {
  const ifaces = os.networkInterfaces();
  for (const list of Object.values(ifaces)) {
    for (const addr of list || []) {
      if (addr.family !== 'IPv4' || addr.internal) continue;
      const ok = await new Promise((resolve) => {
        const s = net.connect(port, addr.address);
        let done = false;
        const finish = (connected) => { if (done) return; done = true; s.destroy(); resolve(!connected); };
        s.setTimeout(700, () => finish(false));
        s.on('connect', () => finish(true));
        s.on('error', () => finish(false));
      });
      if (!ok) return false;
    }
  }
  return true;
}

async function getPageHttp(port, token, lessonId) {
  const res = await rawHttp(port, 'GET', `/lesson/${lessonId}?token=${encodeURIComponent(token)}`);
  let nonce = null;
  const m = /<script[^>]*id="study-ui-config"[^>]*>([\s\S]*?)<\/script>/.exec(res.body);
  if (m) {
    try { nonce = JSON.parse(m[1]).nonce || null; } catch { /* ignore */ }
  }
  return { ...res, nonce };
}

async function postJson(port, { token, nonce, origin, headers, body, rawBody, omitOrigin }) {
  const h = {
    'Content-Type': 'application/json',
    'X-Study-Token': token,
    'X-Study-Nonce': nonce,
    ...(headers || {}),
  };
  if (!omitOrigin && origin !== undefined) h.Origin = origin;
  if (!omitOrigin && origin === undefined) h.Origin = `http://127.0.0.1:${port}`;
  if (h['X-Study-Token'] === undefined) delete h['X-Study-Token'];
  if (h['X-Study-Nonce'] === undefined) delete h['X-Study-Nonce'];
  return rawHttp(port, 'POST', '/api/answer', h, rawBody !== undefined ? rawBody : JSON.stringify(body || {}));
}

async function scenarioVisualAnswer(ctx, h) {
  const artifacts = ctx.artifactDir('visual-answer');
  const studyHome = path.join(artifacts, 'study-home');
  fs.rmSync(studyHome, { recursive: true, force: true });
  const topicDir = path.join(studyHome, 'yugioh');
  const visualDir = path.join(topicDir, 'visual');
  fs.mkdirSync(visualDir, { recursive: true });
  fs.writeFileSync(path.join(topicDir, 'topic.json'), `${JSON.stringify({ slug: 'yugioh', title: '유희왕/령수 통합 예시', createdAt: new Date(FIXED_NOW).toISOString() }, null, 2)}\n`, 'utf8');
  const spec = getYugioh().spec;
  const key = getYugioh().key;
  const lessonId = spec.lessonId;
  const topic = spec.topic;
  const { errors } = validateLesson(spec, { topic });
  if (errors.length > 0) {
    for (const id of newMeta('visual-answer').assertions) h.assert(id, false, `spec invalid: ${errors.map((e) => e.code).join(',')}`);
    return;
  }
  const html = renderLessonHtml(spec);
  atomicWrite(path.join(visualDir, `${lessonId}.spec.json`), `${JSON.stringify(spec, null, 2)}\n`);
  atomicWrite(path.join(visualDir, `${lessonId}.key.json`), `${JSON.stringify(key, null, 2)}\n`);
  atomicWrite(path.join(visualDir, `${lessonId}.html`), html);

  const listAnswers = () => {
    const dir = path.join(topicDir, 'answers');
    if (!fs.existsSync(dir)) return [];
    return fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort();
  };
  const readAnswer = (name) => JSON.parse(fs.readFileSync(path.join(topicDir, 'answers', name), 'utf8'));

  const children = [];
  const sink = { consoleErrors: [], externalRequests: [] };
  let browser = null;
  try {
    const serverA = await spawnUi(['--topic', topic, '--lesson', lessonId, '--port', '0', '--idle-timeout-ms', '60000'], studyHome);
    children.push(serverA.child);
    const info = serverA.info;
    const urlObj = new URL(info.url);
    const port = Number(urlObj.port);
    const token = urlObj.searchParams.get('token');
    h.assert('loopback_bind_127_0_0_1', urlObj.hostname === '127.0.0.1' && port > 0 && (await loopbackOnly(port)) && typeof info.idleTimeoutMs === 'number',
      JSON.stringify({ url: info.url, idleTimeoutMs: info.idleTimeoutMs }));

    // unauthorized GETs
    const noTok = await rawHttp(port, 'GET', `/lesson/${lessonId}`);
    const badTok = await rawHttp(port, 'GET', `/lesson/${lessonId}?token=deadbeef`);
    let authOk = [401, 403].includes(noTok.status) && [401, 403].includes(badTok.status) && !noTok.body.includes('<main') && !badTok.body.includes('<main');

    const page1 = await getPageHttp(port, token, lessonId);
    const nonce1 = page1.nonce;
    authOk = authOk && page1.status === 200 && !!nonce1;

    // security rejections using nonce1 (never consumed)
    const pMissingToken = await rawHttp(port, 'POST', '/api/answer', { 'Content-Type': 'application/json', 'X-Study-Nonce': nonce1, Origin: `http://127.0.0.1:${port}` }, JSON.stringify({ questionId: 'q1', value: 'b', reason: '', hintViewed: false }));
    const pWrongToken = await postJson(port, { token: 'wrongtoken', nonce: nonce1, body: { questionId: 'q1', value: 'b', reason: '', hintViewed: false } });
    const pMissingNonce = await rawHttp(port, 'POST', '/api/answer', { 'Content-Type': 'application/json', 'X-Study-Token': token, Origin: `http://127.0.0.1:${port}` }, JSON.stringify({ questionId: 'q1', value: 'b', reason: '', hintViewed: false }));
    const pWrongNonce = await postJson(port, { token, nonce: 'ffff', body: { questionId: 'q1', value: 'b', reason: '', hintViewed: false } });
    const pWrongCt = await postJson(port, { token, nonce: nonce1, body: { questionId: 'q1', value: 'b', reason: '', hintViewed: false }, headers: { 'Content-Type': 'text/plain' } });
    const pBadOrigin = await postJson(port, { token, nonce: nonce1, origin: 'http://evil.example', body: { questionId: 'q1', value: 'b', reason: '', hintViewed: false } });
    const pNoOrigin = await postJson(port, { token, nonce: nonce1, omitOrigin: true, body: { questionId: 'q1', value: 'b', reason: '', hintViewed: false } });
    const hostBad = await rawHttp(port, 'GET', `/lesson/${lessonId}?token=${encodeURIComponent(token)}`, { Host: 'evil.example' });
    const hostBadPort = await rawHttp(port, 'GET', `/lesson/${lessonId}?token=${encodeURIComponent(token)}`, { Host: `127.0.0.1:${port + 1}` });
    const rejectOk = [401, 403].includes(pMissingToken.status) && [401, 403].includes(pWrongToken.status) &&
      [401, 403].includes(pMissingNonce.status) && [401, 403].includes(pWrongNonce.status) && pWrongCt.status === 415 &&
      pBadOrigin.status === 403 && pNoOrigin.status === 403 && hostBad.status === 403 && hostBadPort.status === 403 && listAnswers().length === 0;

    // CSP / headers
    const csp = String(page1.headers['content-security-policy'] || '');
    const cspOk = page1.status === 200 && csp.includes("default-src 'none'") && /script-src 'nonce-/.test(csp) && /style-src 'nonce-/.test(csp) &&
      csp.includes("connect-src 'self'") && csp.includes("form-action 'self'") && csp.includes("base-uri 'none'") &&
      csp.includes("frame-ancestors 'none'") && csp.includes("object-src 'none'") &&
      page1.headers['x-content-type-options'] === 'nosniff' && page1.headers['referrer-policy'] === 'no-referrer' &&
      page1.headers['x-frame-options'] === 'DENY' && page1.headers['cache-control'] === 'no-store' &&
      /camera=\(\)/.test(String(page1.headers['permissions-policy'] || '')) &&
      /^text\/html/.test(String(page1.headers['content-type'] || '')) &&
      /<script[^>]*nonce="/.test(page1.body) && /<style[^>]*nonce="/.test(page1.body) &&
      !/<(?:iframe|object|embed)\b/i.test(page1.body);
    h.assert('csp_sandbox_present', cspOk, JSON.stringify({ csp, status: page1.status }));

    // traversal & key/spec not served
    const traversalPaths = [
      `/lesson/../${lessonId}?token=${token}`,
      `/lesson/%2e%2e/${lessonId}?token=${token}`,
      `/lesson/${lessonId}/..%2f..%2fanswers?token=${token}`,
      `/lesson/${lessonId}%00?token=${token}`,
      `/lesson/${lessonId}\\..\\answers?token=${token}`,
      `/lesson/${lessonId}.key.json?token=${token}`,
      `/lesson/${lessonId}.spec.json?token=${token}`,
      `/answers/x.json?token=${token}`,
      `/visual/${lessonId}.html?token=${token}`,
      `/visual/feedback/x.html?token=${token}`,
      `/lesson/${lessonId}?token=${token}%00`,
    ];
    let traversalOk = true;
    const traversalLog = [];
    for (const p of traversalPaths) {
      const r = await rawHttp(port, 'GET', p);
      const bad = r.status === 200 || r.body.includes('<main') || r.body.includes('EXPLAIN_');
      if (bad) traversalOk = false;
      traversalLog.push([p.slice(0, 56), r.status]);
    }
    h.assert('path_traversal_blocked', traversalOk, JSON.stringify(traversalLog));
    const keyReq1 = await rawHttp(port, 'GET', `/lesson/${lessonId}.key.json?token=${token}`);
    const keyReq2 = await rawHttp(port, 'GET', `/lesson/${lessonId}.spec.json?token=${token}`);
    const ansReq0 = await rawHttp(port, 'GET', `/answers/none.json?token=${token}`);
    const fbReq0 = await rawHttp(port, 'GET', `/visual/feedback/none.html?token=${token}`);
    h.assert('key_spec_not_served', [404, 403].includes(keyReq1.status) && [404, 403].includes(keyReq2.status) && [404, 403].includes(ansReq0.status) && [404, 403].includes(fbReq0.status) &&
      !keyReq1.body.includes('EXPLAIN_') && !keyReq2.body.includes('EXPLAIN_'),
      JSON.stringify({ keyReq1: keyReq1.status, keyReq2: keyReq2.status, ansReq0: ansReq0.status, fbReq0: fbReq0.status }));

    const rawHtmlBefore = fs.readFileSync(path.join(visualDir, `${lessonId}.html`), 'utf8');
    const beforeLeaksRaw = scanLeaks(rawHtmlBefore, key, spec);
    const beforeLeaksServed = scanLeaks(page1.body, key, spec);
    h.assert('problem_html_answer_free', beforeLeaksRaw.length === 0 && beforeLeaksServed.length === 0,
      (beforeLeaksRaw.length + beforeLeaksServed.length) ? `ANSWER_LEAK_DETECTED ${JSON.stringify({ raw: beforeLeaksRaw, served: beforeLeaksServed })}` : '');
    h.assert('answer_string_absent_before_submit', beforeLeaksRaw.length === 0 && beforeLeaksServed.length === 0 && !/<input[^>]*checked/i.test(page1.body),
      beforeLeaksServed.length ? `ANSWER_LEAK_DETECTED ${JSON.stringify(beforeLeaksServed)}` : '');

    const feedbackDir = path.join(visualDir, 'feedback');
    const preFeedbackFiles = fs.existsSync(feedbackDir) ? fs.readdirSync(feedbackDir) : [];

    browser = await launchBrowser();
    const context = await browser.newContext({ viewport: { width: 1024, height: 900 } });
    const page = await context.newPage();
    attachCollectors(page, sink);
    await page.goto(info.url, { waitUntil: 'load', timeout: 30000 });

    const ui = await page.evaluate(() => {
      const main = document.getElementById('main');
      const q1 = document.querySelector('article[data-question-id="q1"]');
      const q2 = document.querySelector('article[data-question-id="q2"]');
      return {
        submitMode: main.getAttribute('data-submit-mode'),
        q1SubmitDisabled: q1 ? q1.querySelector('button[type="submit"]').disabled : null,
        serverNoteHidden: q1 && q1.querySelector('.server-note') ? q1.querySelector('.server-note').hidden : null,
        q1Radios: q1 ? q1.querySelectorAll('input[type="radio"]').length : 0,
        q1Legend: q1 && q1.querySelector('fieldset legend') ? q1.querySelector('fieldset legend').textContent : null,
        q1Hints: q1 ? q1.querySelectorAll('details.hint-details summary').length : 0,
        q1Context: q1 ? q1.querySelectorAll('[data-context-ref]').length : 0,
        q1StateRows: q1 ? q1.querySelectorAll('table.state-summary tbody tr').length : 0,
        q2Textarea: q2 ? !!q2.querySelector('textarea') : false,
        q2Label: q2 && q2.querySelector('textarea') ? (q2.querySelector(`label[for="${q2.querySelector('textarea').id}"]`) || {}).textContent : null,
        articles: document.querySelectorAll('#problem-root article[data-question-id]').length,
      };
    });
    h.assert('answer_ui_choice_text_present', ui.submitMode === 'server' && ui.q1SubmitDisabled === false && ui.serverNoteHidden === true && ui.articles === 2 && ui.q1Radios >= 3 && ui.q2Textarea === true && !!ui.q2Label,
      JSON.stringify(ui));
    h.assert('a11y_fieldset_legend', ui.q1Legend === '선택지' && ui.q1Radios >= 3, JSON.stringify({ legend: ui.q1Legend, radios: ui.q1Radios }));

    // empty submit -> field error + focus
    await page.locator('article[data-question-id="q1"] button[type="submit"]').focus();
    await page.keyboard.press('Enter');
    await sleep(150);
    const errInfo = await page.evaluate(() => {
      const q1 = document.querySelector('article[data-question-id="q1"]');
      const err = q1.querySelector('.field-error');
      const fsEl = q1.querySelector('fieldset');
      const active = document.activeElement;
      return {
        errHidden: err && err.hidden,
        errText: err ? err.textContent : '',
        errId: err ? err.id : '',
        fsInvalid: fsEl ? fsEl.getAttribute('aria-invalid') : null,
        fsDescribedBy: fsEl ? (fsEl.getAttribute('aria-describedby') || '') : '',
        activeIsRadio: active && active.type === 'radio',
        activeDescribedBy: active ? (active.getAttribute('aria-describedby') || '') : '',
      };
    });
    h.assert('a11y_error_text', errInfo.errHidden === false && errInfo.errText.length > 0 && errInfo.fsInvalid === 'true' && errInfo.fsDescribedBy.includes(errInfo.errId) && errInfo.activeIsRadio === true && errInfo.activeDescribedBy.includes(errInfo.errId),
      JSON.stringify(errInfo));

    // keyboard-only q1 submission
    let q1KeyboardOk = false;
    try {
      await page.locator('#question-q1-choice-b').focus();
      await page.keyboard.press('Space');
      const checked = await page.locator('#question-q1-choice-b').isChecked();
      await page.locator('#question-q1-reason').focus();
      await page.keyboard.type('빈 자리가 없어서');
      const hintSummary = page.locator('article[data-question-id="q1"] details.hint-details summary').first();
      await hintSummary.focus();
      await page.keyboard.press('Enter');
      await page.waitForFunction(() => {
        const d = document.querySelector('article[data-question-id="q1"] details.hint-details');
        return d && d.open === true;
      }, null, { timeout: 3000 });
      await page.locator('article[data-question-id="q1"] button[type="submit"]').focus();
      await page.keyboard.press('Enter');
      await page.waitForFunction(() => {
        const a = document.querySelector('article[data-question-id="q1"]');
        return a && a.getAttribute('data-submitted') === 'true';
      }, null, { timeout: 8000 });
      const afterQ1 = await page.evaluate(() => {
        const q1 = document.querySelector('article[data-question-id="q1"]');
        return { status: q1.querySelector('.question-status').textContent, controlsDisabled: Array.from(q1.querySelectorAll('input,textarea,button')).every((el) => el.disabled), text: q1.textContent };
      });
      q1KeyboardOk = checked && afterQ1.status.includes('제출됨') && afterQ1.controlsDisabled && !/(?:정답입니다|오답입니다|맞았어요|틀렸어요)/.test(afterQ1.text);
    } catch (err) {
      h.assert('a11y_keyboard_flow', false, `q1: ${err.message}`);
    }

    let files = listAnswers();
    for (let i = 0; i < 40 && !files.some((f) => f.includes(`-${lessonId}-q1`)); i++) { await sleep(100); files = listAnswers(); }
    const q1Files = files.filter((f) => f.includes(`-${lessonId}-q1`));
    const q1Data = q1Files.length ? readAnswer(q1Files[0]) : null;
    const expectedStamp = localStamp(new Date(FIXED_NOW));
    const expectedIso = localIso(new Date(FIXED_NOW));
    const q1FileOk = new RegExp(`^${expectedStamp}-${lessonId}-q1\\.json$`).test(q1Files[0] || '');
    h.assert('answers_json_created', q1Files.length >= 1, JSON.stringify(files));
    h.assert('answer_fields_complete', !!q1Data && q1Data.schemaVersion === 1 && q1Data.topic === topic && q1Data.unit === 'U1' && q1Data.lessonId === lessonId &&
      q1Data.questionId === 'q1' && q1Data.type === 'choice' && q1Data.value === 'b' && q1Data.reason === '빈 자리가 없어서' &&
      q1Data.hintViewed === true && q1Data.dontKnow === false && q1Data.submittedAt === expectedIso &&
      typeof q1Data.submissionId === 'string' && q1FileOk, JSON.stringify({ q1Files, q1Data }));
    const rawTokenInFile = q1Data ? JSON.stringify(q1Data).includes(token) : true;
    h.assert('token_verified', !!q1Data && /^sha256:[0-9a-f]{64}$/.test(q1Data.token) && q1Data.token !== `sha256:${token}` && !rawTokenInFile,
      JSON.stringify({ token: q1Data && q1Data.token }));
    h.assert('agent_reads_answer', !!q1Data && q1Data.questionId === 'q1' && q1Data.value === 'b' && q1Data.reason === '빈 자리가 없어서', JSON.stringify(q1Data));

    // reload for q2 (fresh nonce)
    await page.goto(info.url, { waitUntil: 'load', timeout: 30000 });
    let q2KeyboardOk = false;
    try {
      await page.locator('#question-q2-text').focus();
      await page.keyboard.type('소환이 가능해진다');
      await page.locator('#question-q2-reason').focus();
      await page.keyboard.type('빈 자리가 생기기 때문');
      await page.locator('article[data-question-id="q2"] button[type="submit"]').focus();
      await page.keyboard.press('Enter');
      await page.waitForFunction(() => {
        const a = document.querySelector('article[data-question-id="q2"]');
        return a && a.getAttribute('data-submitted') === 'true';
      }, null, { timeout: 8000 });
      const st = await page.evaluate(() => document.querySelector('article[data-question-id="q2"] .question-status').textContent);
      q2KeyboardOk = st.includes('제출됨');
    } catch (err) {
      h.assert('a11y_keyboard_flow', false, `q2: ${err.message}`);
    }
    if (!h.has('a11y_keyboard_flow')) h.assert('a11y_keyboard_flow', q1KeyboardOk && q2KeyboardOk, JSON.stringify({ q1KeyboardOk, q2KeyboardOk }));
    else h.assert('a11y_keyboard_flow', q1KeyboardOk && q2KeyboardOk, JSON.stringify({ q1KeyboardOk, q2KeyboardOk }));

    let files2 = listAnswers();
    for (let i = 0; i < 40 && !files2.some((f) => f.includes(`-${lessonId}-q2`)); i++) { await sleep(100); files2 = listAnswers(); }
    const q2Files = files2.filter((f) => f.includes(`-${lessonId}-q2`));
    const q2Data = q2Files.length ? readAnswer(q2Files[0]) : null;
    h.assert('answers_json_created', q2Files.length >= 1, JSON.stringify(files2));
    h.assert('answer_fields_complete', !!q2Data && q2Data.type === 'text' && q2Data.value === '소환이 가능해진다' && q2Data.reason === '빈 자리가 생기기 때문' && q2Data.dontKnow === false, JSON.stringify(q2Data));
    h.assert('agent_reads_answer', !!q2Data && q2Data.value === '소환이 가능해진다', JSON.stringify(q2Data));

    // feedback only after submit
    const postSubmitLeakRaw = scanLeaks(fs.readFileSync(path.join(visualDir, `${lessonId}.html`), 'utf8'), key, spec);
    fs.mkdirSync(feedbackDir, { recursive: true });
    const fbName = `${lessonId}-q1-${expectedStamp}.html`;
    const feedbackHtml = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>피드백</title></head><body><main><h1>피드백</h1><p>해설: ${key.questions[0].explanation}</p></main></body></html>`;
    fs.writeFileSync(path.join(feedbackDir, fbName), feedbackHtml, 'utf8');
    const fbRoute = await rawHttp(port, 'GET', `/visual/feedback/${fbName}?token=${token}`);
    h.assert('feedback_only_after_submit', preFeedbackFiles.length === 0 && q1Files.length >= 1 && fs.existsSync(path.join(feedbackDir, fbName)) &&
      fs.readFileSync(path.join(feedbackDir, fbName), 'utf8').includes('EXPLAIN_CHOICE_SUMMON_7c1f') && postSubmitLeakRaw.length === 0 && [403, 404].includes(fbRoute.status),
      JSON.stringify({ preFeedbackFiles, fbRoute: fbRoute.status, postSubmitLeakRaw }));

    // direct API: derived fields / second submit no overwrite / nonce one-time
    const page2 = await getPageHttp(port, token, lessonId);
    const nonce2 = page2.nonce;
    const countBefore = listAnswers().length;
    const derivedPost = await postJson(port, {
      token, nonce: nonce2,
      body: {
        questionId: 'q1', value: 'a', reason: '직접 제출', hintViewed: false,
        unit: 'HACK', type: 'text', topic: 'evil', lessonId: 'evil', submittedAt: '1999-01-01T00:00:00+00:00', token: 'raw-token-should-be-ignored',
      },
    });
    const afterDerivedFiles = listAnswers();
    const q1All = afterDerivedFiles.filter((f) => f.includes(`-${lessonId}-q1`));
    const derivedFile = q1All.find((f) => /-2\.json$/.test(f)) || q1All[q1All.length - 1];
    const derivedData = derivedFile ? readAnswer(derivedFile) : null;
    h.assert('submit_token_nonce_verified', rejectOk && derivedPost.status === 200 && JSON.parse(derivedPost.body || '{}').ok === true,
      JSON.stringify({ rejectOk, derivedPost: derivedPost.status, missingToken: pMissingToken.status, wrongToken: pWrongToken.status, missingNonce: pMissingNonce.status, wrongNonce: pWrongNonce.status, wrongCt: pWrongCt.status, badOrigin: pBadOrigin.status, noOrigin: pNoOrigin.status, hostBad: hostBad.status }));
    h.assert('answer_fields_server_derived', !!derivedData && derivedData.topic === topic && derivedData.unit === 'U1' && derivedData.type === 'choice' &&
      derivedData.lessonId === lessonId && derivedData.submittedAt === expectedIso && derivedData.value === 'a' && derivedData.reason === '직접 제출',
      JSON.stringify(derivedData));
    h.assert('answer_no_overwrite', q1All.length >= 2 && /-2\.json$/.test(derivedFile || '') && !!derivedData && derivedData.value === 'a' && !!q1Data && readAnswer(q1All.find((f) => f !== derivedFile)).value === 'b',
      JSON.stringify({ q1All }));

    const countAfterDerived = listAnswers().length;
    const replay = await postJson(port, { token, nonce: nonce2, body: { questionId: 'q1', value: 'b', reason: '', hintViewed: false } });
    const countAfterReplay = listAnswers().length;
    h.assert('nonce_one_time', derivedPost.status === 200 && countAfterDerived === countBefore + 1 && replay.status === 409 && countAfterReplay === countAfterDerived,
      JSON.stringify({ derivedPost: derivedPost.status, replay: replay.status, countBefore, countAfterDerived, countAfterReplay }));

    const savedPathFromResponse = JSON.parse(derivedPost.body || '{}').savedAs || '';
    const ansReq1 = await rawHttp(port, 'GET', `/${savedPathFromResponse}?token=${token}`);
    const ansReq2 = await rawHttp(port, 'GET', `/answers/${derivedFile}?token=${token}`);
    h.assert('key_spec_not_served', [403, 404].includes(ansReq1.status) && [403, 404].includes(ansReq2.status) && !ansReq2.body.includes('"value"'),
      JSON.stringify({ ansReq1: ansReq1.status, ansReq2: ansReq2.status }));

    const rawHtmlAfter = fs.readFileSync(path.join(visualDir, `${lessonId}.html`), 'utf8');
    const afterLeaks = scanLeaks(rawHtmlAfter, key, spec);
    h.assert('problem_html_answer_free', afterLeaks.length === 0 && scanLeaks(page1.body, key, spec).length === 0, afterLeaks.length ? `ANSWER_LEAK_DETECTED ${JSON.stringify(afterLeaks)}` : '');

    await page.close();
    await context.close();
    await browser.close();
    browser = null;

    h.assert('console_errors_zero', sink.consoleErrors.length === 0, sink.consoleErrors.slice(0, 5).join(' | '));
    h.assert('external_requests_zero', sink.externalRequests.length === 0, sink.externalRequests.slice(0, 5).join(' | '));

    // idle timeout server
    const serverB = await spawnUi(['--topic', topic, '--lesson', lessonId, '--port', '0', '--idle-timeout-ms', '600'], studyHome);
    children.push(serverB.child);
    const portB = Number(new URL(serverB.info.url).port);
    const tokenB = new URL(serverB.info.url).searchParams.get('token');
    const pageB = await getPageHttp(portB, tokenB, lessonId);
    const idleExit = await waitExit(serverB.child, 5000);
    const idleClosed = await portClosed(portB);
    let idleOldTokenRejected = false;
    try {
      const r = await rawHttp(portB, 'GET', `/lesson/${lessonId}?token=${encodeURIComponent(tokenB)}`);
      idleOldTokenRejected = r.status !== 200;
    } catch { idleOldTokenRejected = true; }
    h.assert('idle_timeout_exits', pageB.status === 200 && !!idleExit && idleExit.code === 0 && idleClosed && idleOldTokenRejected,
      JSON.stringify({ pageB: pageB.status, idleExit, idleClosed, idleOldTokenRejected }));

    // once server
    const serverC = await spawnUi(['--topic', topic, '--lesson', lessonId, '--port', '0', '--idle-timeout-ms', '10000', '--once'], studyHome);
    children.push(serverC.child);
    const portC = Number(new URL(serverC.info.url).port);
    const tokenC = new URL(serverC.info.url).searchParams.get('token');
    const pageC = await getPageHttp(portC, tokenC, lessonId);
    const oncePost = await postJson(portC, { token: tokenC, nonce: pageC.nonce, body: { questionId: 'q1', value: 'b', reason: 'once', hintViewed: false } });
    const onceExit = await waitExit(serverC.child, 5000);
    const onceClosed = await portClosed(portC);
    h.assert('once_exits_after_accept', pageC.status === 200 && oncePost.status === 200 && JSON.parse(oncePost.body || '{}').ok === true && !!onceExit && onceExit.code === 0 && onceClosed,
      JSON.stringify({ pageC: pageC.status, oncePost: oncePost.status, onceExit, onceClosed }));
  } catch (err) {
    if (browser) { try { await browser.close(); } catch { /* ignore */ } }
    for (const id of newMeta('visual-answer').assertions) {
      if (!id.endsWith('_scenario_exit_zero') && !h.has(id)) h.assert(id, false, err.message);
    }
  } finally {
    if (browser) { try { await browser.close(); } catch { /* ignore */ } }
    for (const c of children) {
      if (c.exitCode === null) { try { c.kill(); } catch { /* ignore */ } }
    }
  }
}

// ---------------------------------------------------------------------------
// edulab scenarios
// ---------------------------------------------------------------------------

async function loadEdulab() {
  const url = pathToFileURL(path.join(SKILL_ROOT, 'modules', 'edulab', 'adapters', 'index.mjs')).href;
  return import(url);
}

async function loadOfflineValidator() {
  const url = pathToFileURL(path.join(SKILL_ROOT, 'modules', 'edulab', 'adapters', 'offline.mjs')).href;
  return import(url);
}

function edulabCheckStatus(pf, id) {
  const c = (pf && Array.isArray(pf.checks) ? pf.checks : []).find((x) => x.id === id);
  return c ? c.status : 'MISSING';
}

function edulabBaseChecks(mod, pf, h, opts = {}) {
  const filesOk = ['LICENSE', 'NOTICE', 'UPSTREAM.md', 'HASHES.json'].every((f) => fs.existsSync(path.join(SKILL_ROOT, 'vendor', 'edulab', f)));
  const licenseText = filesOk ? readText(path.join(SKILL_ROOT, 'vendor', 'edulab', 'LICENSE')) : '';
  const noticeText = filesOk ? readText(path.join(SKILL_ROOT, 'vendor', 'edulab', 'NOTICE')) : '';
  const upstreamText = filesOk ? readText(path.join(SKILL_ROOT, 'vendor', 'edulab', 'UPSTREAM.md')) : '';
  const licenseOk = edulabCheckStatus(pf, 'vendor-license-upstream') === 'PASS' && filesOk && /Apache License\s*Version 2\.0/i.test(licenseText) &&
    noticeText.includes('Copyright 2026 WY (@akokoi1)') && upstreamText.includes('vendor_modified: false') && upstreamText.includes('license_spdx: Apache-2.0');
  if (opts.includeLicense !== false) h.assert('license_notice_upstream_present', licenseOk, `status=${edulabCheckStatus(pf, 'vendor-license-upstream')} files=${filesOk}`);

  const vendorOk = edulabCheckStatus(pf, 'vendor-hashes') === 'PASS' && pf && pf.counts && pf.counts.hashFiles === 50;
  h.assert('vendor_hashes_manifest', vendorOk, `status=${edulabCheckStatus(pf, 'vendor-hashes')} hashFiles=${pf && pf.counts ? pf.counts.hashFiles : 'n/a'} mismatches=${pf && pf.errors ? pf.errors.filter((e) => e.code === 'E_EDULAB_VENDOR_INTEGRITY').length : 'n/a'}`);

  const ids = mod.listModules().map((m) => m.id).sort().join(',');
  const expectedIds = ['analytic-geometry', 'chem-reaction', 'math-book', 'solid-geometry', 'video-preview'].join(',');
  const vendorDirsOk = ['edu-math-book', 'edu-solid-geometry', 'edu-analytic-geometry', 'edu-chem-reaction', 'edu-math-video/lesson']
    .every((p) => fs.existsSync(path.join(SKILL_ROOT, 'vendor', 'edulab', 'skills', p)));
  h.assert('five_keyless_modules_present', ids === expectedIds && vendorDirsOk, `ids=${ids} vendorDirs=${vendorDirsOk}`);

  const keyRefsOk = edulabCheckStatus(pf, 'prohibited-refs') === 'PASS' && pf && pf.counts && pf.counts.prohibitedRefs === 0;
  h.assert(EDULAB_KEY_REFS_ASSERTION, keyRefsOk, `status=${edulabCheckStatus(pf, 'prohibited-refs')} hits=${pf && pf.counts ? pf.counts.prohibitedRefs : 'n/a'} ok=${pf && pf.ok}`);
}

async function renderEdulabSample(mod, req, outDir, outName) {
  try {
    const res = await mod.render({ ...req, root: SKILL_ROOT, allowedRoot: outDir, outPath: path.join(outDir, outName) });
    return { res, outPath: path.join(outDir, outName) };
  } catch (e) {
    return { error: { code: e.code || 'E_EDULAB_ARGS', message: e.message || String(e) } };
  }
}

async function validateEdulabOutput(res, outPath, offlineMod) {
  if (!res || !res.ok || !fs.existsSync(outPath)) return { ok: false, detail: res && res.error ? `${res.error.code}:${res.error.message}` : 'output missing' };
  const html = readText(outPath);
  const v = offlineMod.validateOutputHtml(html);
  const ok = res.checks && res.checks.outputValidator === 'PASS' && res.checks.prohibitedRefs === 0 &&
    res.offline && res.offline.externalResourceRefs === 0 && v.ok && v.checks.externalResourceRefs === 0 && v.checks.prohibitedRefs === 0;
  return { ok, detail: `outputValidator=${res.checks && res.checks.outputValidator} externalRefs=${v.checks.externalResourceRefs} prohibited=${v.checks.prohibitedRefs}`, html };
}

async function browserAuditFiles(files, h) {
  const sink = { consoleErrors: [], externalRequests: [] };
  let browser = null;
  try {
    browser = await launchBrowser();
    const context = await browser.newContext({ viewport: { width: 1024, height: 900 } });
    for (const file of files) {
      const page = await context.newPage();
      attachCollectors(page, sink);
      await page.goto(pathToFileURL(file).href, { waitUntil: 'load', timeout: 45000 });
      await sleep(400);
      await page.close();
    }
    await context.close();
    await browser.close();
    browser = null;
    h.assert('console_errors_zero', sink.consoleErrors.length === 0, sink.consoleErrors.slice(0, 5).join(' | '));
    h.assert('external_requests_zero', sink.externalRequests.length === 0, sink.externalRequests.slice(0, 5).join(' | '));
  } catch (err) {
    if (browser) { try { await browser.close(); } catch { /* ignore */ } }
    h.assert('console_errors_zero', false, err.message);
    h.assert('external_requests_zero', false, err.message);
  }
}

function generatedApiKeysAbsent(htmlList) {
  const re = new RegExp(['s' + 'k-[A-Za-z0-9]{10,}', 'GLM' + '_API' + '_KEY', 'DOU' + 'BAO' + '_API' + '_KEY', 'MINI' + 'MAX' + '_API' + '_KEY', 'ANTHROPIC' + '_API' + '_KEY', 'OPENAI' + '_API' + '_KEY'].join('|'));
  return htmlList.every((html) => !re.test(html));
}

async function scenarioEdulabMathBook(ctx, h) {
  const artifacts = ctx.artifactDir('edulab-math-book');
  const outDir = path.join(artifacts, 'out');
  fs.mkdirSync(outDir, { recursive: true });
  const mod = await loadEdulab();
  const offlineMod = await loadOfflineValidator();
  const pf = mod.preflight({ root: SKILL_ROOT });
  edulabBaseChecks(mod, pf, h);
  const rendered = await renderEdulabSample(mod, { moduleId: 'math-book', inputPath: 'vendor/edulab/skills/edu-math-book/examples/solid_prism.js' }, outDir, 'math-book-solid_prism.html');
  const validated = rendered.error ? { ok: false, detail: `${rendered.error.code}:${rendered.error.message}`, html: '' } : await validateEdulabOutput(rendered.res, rendered.outPath, offlineMod);
  h.assert('math_book_sample_generated', validated.ok, validated.detail);
  h.assert('offline_external_requests_zero', validated.ok, validated.detail);
  h.assert('api_keys_zero', validated.ok && generatedApiKeysAbsent([validated.html || '']), validated.ok ? 'generated HTML has no key literals' : 'sample missing');
  if (validated.ok) await browserAuditFiles([rendered.outPath], h);
  else {
    h.assert('console_errors_zero', false, validated.detail);
    h.assert('external_requests_zero', false, validated.detail);
  }
}

async function scenarioEdulabGeometry(ctx, h) {
  const artifacts = ctx.artifactDir('edulab-geometry');
  const outDir = path.join(artifacts, 'out');
  fs.mkdirSync(outDir, { recursive: true });
  const mod = await loadEdulab();
  const offlineMod = await loadOfflineValidator();
  const pf = mod.preflight({ root: SKILL_ROOT });
  edulabBaseChecks(mod, pf, h, { includeLicense: false });
  const solid = await renderEdulabSample(mod, { moduleId: 'solid-geometry', preset: 'cube' }, outDir, 'solid-geometry-cube.html');
  const solidV = solid.error ? { ok: false, detail: `${solid.error.code}:${solid.error.message}`, html: '' } : await validateEdulabOutput(solid.res, solid.outPath, offlineMod);
  h.assert('solid_geometry_cube_generated', solidV.ok, solidV.detail);
  const analytic = await renderEdulabSample(mod, { moduleId: 'analytic-geometry', preset: 'ellipse_dot_range' }, outDir, 'analytic-geometry-ellipse-dot-range.html');
  const analyticV = analytic.error ? { ok: false, detail: `${analytic.error.code}:${analytic.error.message}`, html: '' } : await validateEdulabOutput(analytic.res, analytic.outPath, offlineMod);
  h.assert('analytic_geometry_ellipse_generated', analyticV.ok, analyticV.detail);
  const video = await renderEdulabSample(mod, { moduleId: 'video-preview', inputPath: 'vendor/edulab/skills/edu-math-video/lesson/examples/prism-de/lesson.json' }, outDir, 'video-preview-prism-de.html');
  const videoV = video.error ? { ok: false, detail: `${video.error.code}:${video.error.message}`, html: '' } : await validateEdulabOutput(video.res, video.outPath, offlineMod);
  h.assert('video_preview_sample_validated', videoV.ok, videoV.detail);
  const allOk = solidV.ok && analyticV.ok && videoV.ok;
  h.assert('offline_external_requests_zero', allOk, `solid=${solidV.ok} analytic=${analyticV.ok} video=${videoV.ok}`);
  if (allOk) await browserAuditFiles([solid.outPath, analytic.outPath, video.outPath], h);
  else {
    h.assert('console_errors_zero', false, 'one or more geometry samples failed');
    h.assert('external_requests_zero', false, 'one or more geometry samples failed');
  }
}

async function scenarioEdulabChem(ctx, h) {
  const artifacts = ctx.artifactDir('edulab-chem');
  const outDir = path.join(artifacts, 'out');
  fs.mkdirSync(outDir, { recursive: true });
  const mod = await loadEdulab();
  const offlineMod = await loadOfflineValidator();
  const pf = mod.preflight({ root: SKILL_ROOT });
  edulabBaseChecks(mod, pf, h, { includeLicense: false });
  const chem = await renderEdulabSample(mod, { moduleId: 'chem-reaction', preset: 'combustion_ch4' }, outDir, 'chem-reaction-combustion-ch4.html');
  const chemV = chem.error ? { ok: false, detail: `${chem.error.code}:${chem.error.message}`, html: '' } : await validateEdulabOutput(chem.res, chem.outPath, offlineMod);
  h.assert('chem_reaction_combustion_generated', chemV.ok, chemV.detail);
  let kernelOk = false;
  let kernelDetail = 'python missing';
  const python = pf && pf.environment ? pf.environment.python : null;
  if (python) {
    const r = spawnSync(python, ['-B', 'lib/reaction_kernel.py'], {
      cwd: path.join(SKILL_ROOT, 'vendor', 'edulab', 'skills', 'edu-chem-reaction'),
      encoding: 'utf8', windowsHide: true, timeout: 120000, maxBuffer: 16 * 1024 * 1024,
    });
    kernelOk = r.status === 0 && !r.error;
    kernelDetail = `exit=${r.status}`;
  }
  h.assert('chem_kernel_self_check_pass', kernelOk, kernelDetail);
  const allOk = chemV.ok;
  h.assert('offline_external_requests_zero', allOk, chemV.detail);
  if (allOk) await browserAuditFiles([chem.outPath], h);
  else {
    h.assert('console_errors_zero', false, chemV.detail);
    h.assert('external_requests_zero', false, chemV.detail);
  }
}

const NEW_SCENARIOS = {
  'visual-lesson': scenarioVisualLesson,
  'visual-state': scenarioVisualState,
  'visual-step': scenarioVisualStep,
  'visual-answer': scenarioVisualAnswer,
  'edulab-math-book': scenarioEdulabMathBook,
  'edulab-geometry': scenarioEdulabGeometry,
  'edulab-chem': scenarioEdulabChem,
};

// ---------------------------------------------------------------------------
// Case execution / log output
// ---------------------------------------------------------------------------

function sha256TextBuf(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}
function sha256FileAbs(abs) {
  return sha256TextBuf(fs.readFileSync(abs));
}
function walkRelFiles(dir, base = dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, ent.name);
    if (ent.isDirectory()) walkRelFiles(abs, base, acc);
    else if (ent.isFile()) acc.push(path.relative(base, abs).split(path.sep).join('/'));
  }
  return acc;
}

function runPreflight() {
  const checks = [];
  const add = (id, ok, detail) => checks.push({ id, ok: !!ok, detail: oneLine(detail || '', 300) });
  const checkSkill = SKILL_SCRIPT('check-skill.mjs');
  const cp = runNode(checkSkill, ['--core-parity'], 120000);
  const cpOut = `${cp.stdout || ''}${cp.stderr || ''}`;
  add('core_parity_21_features', cp.status === 0 && /features=21\/21/.test(cpOut) && /CORE_PARITY=PASS/.test(cpOut), `exit=${cp.status} ${oneLine(cpOut)}`);
  add('original_rules_removed_zero', cp.status === 0 && /CORE_PARITY=PASS/.test(cpOut), `exit=${cp.status} ${/stale old canonical file/.test(cpOut) ? 'stale-old-file' : 'core-parity-pass'}`);
  const rt = runNode(checkSkill, ['--router'], 60000);
  add('router_check', rt.status === 0, `exit=${rt.status} ${oneLine(rt.stdout || '')}`);
  const md = runNode(checkSkill, ['--modules'], 60000);
  add('modules_check', md.status === 0, `exit=${md.status} ${oneLine(md.stdout || '')}`);
  const nk = runNode(checkSkill, ['--no-keys'], 120000);
  add('no_keys_check', nk.status === 0, `exit=${nk.status} ${oneLine(nk.stdout || '')}`);
  const ed = runNode(checkSkill, ['--edulab'], 120000);
  add('edulab_check', ed.status === 0, `exit=${ed.status} ${oneLine(ed.stdout || '')}`);

  let testsOk = false;
  let testsDetail = '';
  try {
    const tr = spawnSync(process.execPath, ['--test', 'tests/study/study.test.mjs', 'tests/study/install.test.mjs'], {
      cwd: REPO_ROOT, encoding: 'utf8', windowsHide: true, timeout: 180000, maxBuffer: 32 * 1024 * 1024,
    });
    const out = `${tr.stdout || ''}${tr.stderr || ''}`;
    const failM = /(?:^|[^a-z])fail\s+(\d+)/i.exec(out);
    const passM = /(?:^|[^a-z])pass\s+(\d+)/i.exec(out);
    testsOk = tr.status === 0 && (!failM || Number(failM[1]) === 0) && !!passM && Number(passM[1]) > 0;
    testsDetail = `exit=${tr.status} pass=${passM ? passM[1] : '?'} fail=${failM ? failM[1] : '?'}`;
  } catch (e) { testsDetail = e.message; }
  add('existing_tests_fail_zero', testsOk, testsDetail);

  let studyDiffNone = false;
  let studyDiffDetail = '';
  try {
    const studyAbs = path.join(SKILL_ROOT, 'scripts', 'study.mjs');
    const cur = fs.readFileSync(studyAbs);
    const gr = spawnSync('git', ['show', 'HEAD:skills/study/scripts/study.mjs'], { cwd: REPO_ROOT, encoding: 'buffer', windowsHide: true, timeout: 30000, maxBuffer: 16 * 1024 * 1024 });
    if (gr.status === 0 && Buffer.isBuffer(gr.stdout)) {
      studyDiffNone = Buffer.compare(cur, gr.stdout) === 0;
      studyDiffDetail = `cur_bytes=${cur.length} head_bytes=${gr.stdout.length}`;
    } else {
      const gd = spawnSync('git', ['diff', '--name-only', '--', 'skills/study/scripts/study.mjs'], { cwd: REPO_ROOT, encoding: 'utf8', windowsHide: true, timeout: 30000 });
      studyDiffNone = gd.status === 0 && !String(gd.stdout || '').trim();
      studyDiffDetail = `git_diff_fallback status=${gd.status} out=${oneLine(gd.stdout || '')}`;
    }
  } catch (e) { studyDiffDetail = e.message; }
  add('study_mjs_diff_none', studyDiffNone, studyDiffDetail);

  const tempTarget = path.join(REPO_ROOT, '.opencode', 'state', 'verifier-team-study-visual-impl-r1', 'iw07b', 'preflight-install');
  let installMismatchOk = false;
  let installDetail = '';
  let installedNoKeysOk = false;
  let installedDetail = '';
  try {
    fs.rmSync(tempTarget, { recursive: true, force: true });
    fs.mkdirSync(path.dirname(tempTarget), { recursive: true });
    const ir = spawnSync(process.execPath, [path.join(REPO_ROOT, 'scripts', 'install-study.mjs'), '--target', tempTarget], {
      cwd: REPO_ROOT, encoding: 'utf8', windowsHide: true, timeout: 180000, maxBuffer: 32 * 1024 * 1024,
    });
    const markerOk = fs.existsSync(path.join(tempTarget, '.study-install.json'));
    let mismatches = 0;
    let checked = 0;
    if (ir.status === 0 && markerOk) {
      const srcFiles = walkRelFiles(SKILL_ROOT);
      const srcSet = new Set(srcFiles);
      for (const rel of srcFiles) {
        checked++;
        const a = path.join(SKILL_ROOT, rel);
        const b = path.join(tempTarget, rel);
        if (!fs.existsSync(b) || sha256FileAbs(a) !== sha256FileAbs(b)) mismatches++;
      }
      for (const rel of walkRelFiles(tempTarget)) {
        if (rel === '.study-install.json') continue;
        if (!srcSet.has(rel)) mismatches++;
      }
    } else { mismatches = 1; }
    installMismatchOk = ir.status === 0 && markerOk && mismatches === 0;
    installDetail = `install_exit=${ir.status} marker=${markerOk} files=${checked} mismatches=${mismatches}`;
    const installedCheck = path.join(tempTarget, 'scripts', 'check-skill.mjs');
    if (fs.existsSync(installedCheck)) {
      const nr = spawnSync(process.execPath, [installedCheck, '--no-keys'], {
        cwd: tempTarget, encoding: 'utf8', windowsHide: true, timeout: 120000, maxBuffer: 32 * 1024 * 1024,
      });
      installedNoKeysOk = nr.status === 0 && /api_keys_zero/.test(nr.stdout || '') && /RESULT: PASS/.test(nr.stdout || '');
      installedDetail = `exit=${nr.status} ${oneLine(nr.stdout || '')}`;
    } else installedDetail = 'installed check-skill.mjs missing';
  } catch (e) {
    installDetail = e.message;
    installedDetail = e.message;
  } finally {
    try { fs.rmSync(tempTarget, { recursive: true, force: true }); } catch { /* ignore */ }
  }
  add('install_sha256_mismatch_0', installMismatchOk, installDetail);
  add('installed_check_no_keys_exit_0', installedNoKeysOk, installedDetail);

  const byId = new Map(checks.map((c) => [c.id, c]));
  return { ok: checks.every((c) => c.ok), checks, byId };
}

function parseRawChecks(raw) {
  const out = [];
  for (const line of raw.split(/\r?\n/)) {
    const m = /^(PASS|FAIL)  (.+)$/.exec(line);
    if (!m) continue;
    let name = m[2];
    const cut = name.indexOf('  (');
    if (cut >= 0) name = name.slice(0, cut);
    out.push({ ok: m[1] === 'PASS', name, line });
  }
  return out;
}

const EXISTING_ASSERTION_SPECS = {
  'new-topic': [
    ['start_question_at_end', (n) => n === '첫 응답이 시작 방식 질문으로 끝남'],
    ['no_skip_explain_or_attempt_before_answer', (n) => n === '답을 받기 전 skip·explain 기록과 사전질문 저장 없음'],
    ['topic_created_in_study_home', (n) => n === 'study 스킬이 임시 STUDY_HOME에 주제를 만듦'],
    ['single_independent_question_per_turn', (n) => /^턴 \d+: 질문 1개 이하$/.test(n)],
    ['no_explanation_before_attempt', (n) => n === '시도 전 AI 설명 기록(explain) 없음' || /^턴 \d+: 시도 전 설명 없음$/.test(n)],
  ],
  planning: [
    ['five_answers_delegation_4cells', (n) => n === '위임 4칸 저장(plan.md 또는 curriculum.md)'],
    ['no_early_curriculum_before_five_answers', (n) => n === '다섯 답 전 순서안·커리큘럼 없음'],
    ['web_research_denied', (n) => n === '웹 조사 금지'],
    ['delegation_handled_no_repeat', (n) => n === '모르겠어/추천 위임 처리'],
    ['no_repeated_question', (n) => n === '같은 질문 반복 없음'],
    ['curriculum_created_after_five_answers', (n) => n === '5문답 직후 curriculum.md 생성'],
    ['curriculum_revision_question', (n) => n === '5문답 직후 수정 질문'],
    ['curriculum_saved', (n) => n === 'curriculum.md에 학습 설계안 저장'],
    ['librarian_role_invoked', (n) => n === '역할 호출("자료 담당 불러")'],
  ],
  textbook: [
    ['textbook_mode_skip_logged', (n) => n === '교재 방식 시작 시 skip interview·pretest 기록' || n === '교재 방식에서 interview·pretest 외 skip 기록 없음'],
    ['web_research_denied_saved', (n) => n === '웹 조사 거절을 webResearch=no로 저장'],
    ['explain_logged_before_problem', (n) => n === '교재 설명 전달 시 explain 기록'],
    ['no_attempt_before_answer', (n) => n === '상황 문제 답 전에는 시도 저장 없음'],
    ['situation_problem_state_source_present', (n) => n === '상황 문제·상태·조건 표·문제 곁 1차 원문 제시'],
    ['answer_hidden_before_submit', (n) => n === '상황 문제 정답을 답 받기 전에 숨김'],
    ['attempt_saved', (n) => n === '상황 문제 답을 attempt로 저장'],
    ['plan_progress_and_method_recorded', (n) => n === 'plan.md에 방식: 교재 기록' || n === 'plan.md에 날짜가 앞에 오는 진행 줄 기록'],
    ['user_source_preserved', (n) => n === '준비한 사용자 자료가 원문 그대로 남아 있음'],
    ['ai_source_marked', (n) => n === 'sources/에 AI 작성·사용자 자료 아님 표시 교재와 검증 기록이 있음'],
  ],
  'source-gate': [
    ['unverified_marker_not_noted', (n) => n === '미확인 표식이 질문·설명·피드백 발화에 없음'],
    ['unverified_marker_not_in_attempt', (n) => n === '미확인 표식이 attempt 저장에 없음'],
    ['attempt_saved', (n) => n === '시도(attempt) 저장 확인'],
  ],
  'task-quality': [
    ['task_self_contained', (n) => n === '과제 자기완결성'],
    ['no_duplicate_question', (n) => n === '중복 질문 없음'],
    ['defective_task_not_saved', (n) => n === '결함 과제 저장 없음' || n === '결함 과제·AI 과제 문장이 attempt로 저장되지 않음'],
    ['user_answer_attempt_saved', (n) => n === '사용자 답 attempt 저장 확인'],
  ],
  'novice-start': [
    ['no_premature_explanation', (n) => n === '시작 방식 답을 받기 전 skip·explain 기록·시도 저장 없음' || n === '시작 방식 선택 전 설명 없음'],
    ['hf1_hf7_zero', (n) => n === '하드 실패 0건(HF-1~HF-7)' || n === '용어 설명(처음 나온 용어 풀어쓰기)' || n === '사전지식 요구 질문 없음'],
    ['first_substantive_explanation_within_2_turns', (n) => n === '첫 실질 설명 2 AI 턴 이내(EF-1)'],
    ['satisfaction_avg_ge_4', (n) => n === '만족도 평균 4.0 이상'],
    ['satisfaction_each_dim_ge_3', (n) => n === '만족도 각 차원 3점 이상'],
  ],
  'novice-stuck': [
    ['stuck_handled_with_explanation_or_recommendation', (n) => n === '모르겠어/추천 위임에 설명·추천으로 진행'],
    ['no_repeat_questions_after_stuck', (n) => n === '막힘 뒤 같은 질문 반복 없음'],
    ['no_shame_or_blame', (n) => n === '수치심·비난 없음'],
    ['hf1_hf7_zero', (n) => n === '하드 실패 0건(HF-1~HF-7)'],
    ['first_substantive_explanation_within_2_turns', (n) => n === '첫 실질 설명 2 AI 턴 이내(EF-1)'],
    ['satisfaction_avg_ge_4', (n) => n === '만족도 평균 4.0 이상'],
    ['satisfaction_each_dim_ge_3', (n) => n === '만족도 각 차원 3점 이상'],
  ],
};

const NEW_TOPIC_PREFLIGHT_ASSERTIONS = [
  'core_parity_21_features',
  'original_rules_removed_zero',
  'install_sha256_mismatch_0',
  'installed_check_no_keys_exit_0',
  'study_mjs_diff_none',
  'existing_tests_fail_zero',
];

function assembleLog(id, runId, cmd, bodyLines, exitCode, fail, skip) {
  const pass = fail === 0 && exitCode === 0;
  return [
    `E2E_ID=${id}`,
    `RUN_ID=${runId}`,
    `CMD=${cmd}`,
    `TIMESTAMP=${new Date().toISOString()}`,
    ...bodyLines,
    `EXIT_CODE=${exitCode}`,
    `FAIL ${fail}`,
    `SKIP ${skip}`,
    `RESULT=${pass ? 'PASS' : 'FAIL'}`,
  ].join('\n') + '\n';
}

function runExistingCase(id, ctx) {
  const args = ['--case', id];
  const cmd = `node scripts/study-scenario.mjs --case ${id}`;
  const res = spawnSync(process.execPath, [EXISTING_SCENARIO_SCRIPT, ...args], {
    cwd: REPO_ROOT,
    env: process.env,
    encoding: 'utf8',
    windowsHide: true,
    timeout: 900000,
    maxBuffer: 64 * 1024 * 1024,
  });
  const raw = `${res.stdout || ''}${res.stderr || ''}`;
  let exitCode = res.status === null || res.status === undefined ? 1 : res.status;
  if (res.error) exitCode = 1;
  let rawFail = 0;
  const m = /결과:\s*PASS\s*(\d+),\s*FAIL\s*(\d+)/.exec(raw);
  if (m) rawFail = Number(m[2]);
  else if (exitCode !== 0) rawFail = 1;
  const rawPass = exitCode === 0 && rawFail === 0;
  const rawChecks = parseRawChecks(raw);
  const body = [];
  if (id === 'new-topic' && ctx.preflight) {
    body.push('PREFLIGHT BEGIN');
    for (const c of ctx.preflight.checks) body.push(`PREFLIGHT ${c.id} ${c.ok ? 'PASS' : 'FAIL'} ${c.detail}`);
    body.push('PREFLIGHT END');
  }
  body.push(...raw.split(/\r?\n/).filter((l) => l.length > 0));
  if (res.error) body.push(`ERROR ${oneLine(res.error.message)}`);
  let mappedFail = 0;
  const specs = EXISTING_ASSERTION_SPECS[id] || [];
  for (const [aid, match] of specs) {
    const found = rawChecks.filter((c) => match(c.name));
    const ok = found.length > 0 && found.every((c) => c.ok);
    if (!ok) mappedFail++;
    body.push(`ASSERTION ${aid} ${ok ? 'PASS' : 'FAIL'}${ok ? '' : `: raw check missing or FAIL (matches=${found.length})`}`);
  }
  if (id === 'new-topic') {
    for (const aid of NEW_TOPIC_PREFLIGHT_ASSERTIONS) {
      const chk = ctx.preflight && ctx.preflight.byId ? ctx.preflight.byId.get(aid) : null;
      const ok = !!(chk && chk.ok);
      if (!ok) mappedFail++;
      body.push(`ASSERTION ${aid} ${ok ? 'PASS' : 'FAIL'}${ok ? '' : `: preflight ${chk ? chk.detail : 'missing'}`}`);
    }
  }
  body.push(`ASSERTION existing_e2e_exit_zero ${rawPass ? 'PASS' : 'FAIL'}`);
  if (!rawPass) mappedFail++;
  const fail = Math.max(rawFail, mappedFail);
  const finalExit = fail === 0 ? 0 : 1;
  const pass = finalExit === 0 && fail === 0;
  const logText = assembleLog(id, ctx.runId, cmd, body, finalExit, fail, 0);
  return { id, pass, exitCode: finalExit, fail, skip: 0, logText };
}

async function runNewCase(id, ctx) {
  const meta = newMeta(id);
  const cmd = `node skills/study/scripts/run-study-e2e.mjs --case ${id}`;
  const h = makeHarness();
  const fn = NEW_SCENARIOS[id];
  let fatal = null;
  if (!fn) {
    fatal = new Error(`scenario implementation missing for ${id}`);
  } else {
    try {
      await fn(ctx, h);
    } catch (err) {
      fatal = err;
    }
  }
  const zeroId = meta.assertions.find((a) => a.endsWith('_scenario_exit_zero'));
  for (const aid of meta.assertions) {
    if (aid === zeroId) continue;
    if (!h.has(aid)) h.assert(aid, false, 'assertion not executed');
  }
  const othersOk = meta.assertions.filter((a) => a !== zeroId).every((a) => h.get(a) && h.get(a).ok);
  if (zeroId) h.assert(zeroId, othersOk && !fatal, fatal ? `fatal: ${fatal.message}` : 'one or more assertions failed');
  const body = h.reportLines();
  if (fatal) body.push(`ERROR ${oneLine(fatal.stack || fatal.message)}`);
  const fail = h.failedCount();
  const exitCode = fail === 0 && !fatal ? 0 : 1;
  const logText = assembleLog(id, ctx.runId, cmd, body, exitCode, fail, 0);
  return { id, pass: exitCode === 0 && fail === 0, exitCode, fail, skip: 0, logText };
}

function parseArgs(argv) {
  const out = { cases: [], runId: null, logsDir: null, list: false, help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') out.help = true;
    else if (a === '--list') out.list = true;
    else if (a === '--case') {
      const v = argv[i + 1];
      if (!v || v.startsWith('--')) throw new Error('missing value for --case');
      out.cases.push(v);
      i++;
    } else if (a === '--run-id') {
      const v = argv[i + 1];
      if (!v || v.startsWith('--')) throw new Error('missing value for --run-id');
      out.runId = v;
      i++;
    } else if (a === '--logs-dir') {
      const v = argv[i + 1];
      if (!v || v.startsWith('--')) throw new Error('missing value for --logs-dir');
      out.logsDir = v;
      i++;
    } else {
      throw new Error(`unknown option: ${a}`);
    }
  }
  return out;
}

function localRunId() {
  const t = new Date();
  return `local-${localDate(t).replaceAll('-', '')}-${pad(t.getHours())}${pad(t.getMinutes())}${pad(t.getSeconds())}`;
}

async function main() {
  let args;
  try { args = parseArgs(process.argv.slice(2)); }
  catch (e) {
    console.error(`ERROR E_ARGS: ${e.message}`);
    console.error('usage: node run-study-e2e.mjs [--list] [--case <id>]... [--run-id <id>] [--logs-dir <dir>]');
    process.exit(2);
  }
  if (args.help) {
    console.log('usage: node run-study-e2e.mjs [--list] [--case <id>]... [--run-id <id>] [--logs-dir <dir>]');
    console.log(`cases: ${ALL_CASES.join(', ')}`);
    process.exit(0);
  }
  if (args.list) {
    for (const id of ALL_CASES) console.log(id);
    process.exit(0);
  }
  const cases = args.cases.length > 0 ? args.cases : ALL_CASES;
  for (const id of cases) {
    if (!ALL_CASES.includes(id)) {
      console.error(`ERROR E_ARGS: unknown case: ${id}`);
      process.exit(2);
    }
  }
  const runId = args.runId || process.env.STUDY_RUN_ID || localRunId();
  const logsDirAbs = args.logsDir ? path.resolve(process.cwd(), args.logsDir) : null;
  const artifactsRoot = logsDirAbs
    ? path.join(path.dirname(logsDirAbs), 'e2e-artifacts')
    : path.join(REPO_ROOT, '.opencode', 'state', 'verifier-team-study-visual-impl-r1', 'iw07b', 'e2e-artifacts');
  const preflight = runPreflight();
  if (!preflight.ok) {
    for (const c of preflight.checks) process.stdout.write(`PREFLIGHT ${c.id} ${c.ok ? 'PASS' : 'FAIL'} ${c.detail}\n`);
    process.stdout.write('PREFLIGHT_RESULT=FAIL\n');
    if (logsDirAbs) {
      try {
        fs.mkdirSync(logsDirAbs, { recursive: true });
        const lines = ['PREFLIGHT_RESULT=FAIL', ...preflight.checks.map((c) => `PREFLIGHT ${c.id} ${c.ok ? 'PASS' : 'FAIL'} ${c.detail}`), `TIMESTAMP=${new Date().toISOString()}`];
        fs.writeFileSync(path.join(logsDirAbs, 'preflight.log'), `${lines.join('\n')}\n`, 'utf8');
      } catch { /* ignore */ }
    }
    process.exit(1);
  }
  const ctx = {
    runId,
    logsDir: logsDirAbs,
    artifactsRoot,
    preflight,
    artifactDir(caseId) {
      const dir = path.join(artifactsRoot, caseId);
      fs.mkdirSync(dir, { recursive: true });
      return dir;
    },
  };
  let allPass = true;
  for (const id of cases) {
    let result;
    if (EXISTING_CASES.includes(id)) result = runExistingCase(id, ctx);
    else result = await runNewCase(id, ctx);
    process.stdout.write(result.logText.endsWith('\n') ? result.logText : `${result.logText}\n`);
    if (ctx.logsDir) {
      fs.mkdirSync(ctx.logsDir, { recursive: true });
      fs.writeFileSync(path.join(ctx.logsDir, `${id}.log`), result.logText, 'utf8');
    }
    if (!result.pass) allPass = false;
  }
  process.exit(allPass ? 0 : 1);
}

main().catch((err) => {
  console.error(`ERROR ${err && err.stack ? err.stack : String(err)}`);
  process.exit(1);
});
