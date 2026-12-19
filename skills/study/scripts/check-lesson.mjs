#!/usr/bin/env node
// study 시각 교재·문제 UI 검사기 (iw05)
// step/pause/explore 상태 변화, 조작, 접근성, 정답 미노출, 외부 요청 0을 실제 브라우저로 확인한다.
// npm 설치 없이 이미 존재하는 playwright-core(전역/로컬)와 chromium을 사용한다.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { renderLessonHtml, collectSpecIds, atomicWrite, stableStringify } from './render-lesson.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SKILL_ROOT = path.resolve(__dirname, '..');
const REPO_ROOT = path.resolve(__dirname, '..', '..', '..');
const SCRATCH_DIR = path.join(REPO_ROOT, '.opencode', 'state', 'verifier-team-study-visual-impl-r1', 'iw07a', 'check-lesson');

const LESSON_ID = 'iw05-check-lesson';
const TOPIC = 'iw05-check-lesson';

function buildFixtureSpec() {
  return {
    specVersion: '1.0',
    lessonId: LESSON_ID,
    topic: TOPIC,
    title: '소환 가능 조건 단계 실험',
    language: 'ko',
    structure: {
      type: 'state_transition',
      rationale: '필드 빈 자리와 덱 몬스터 수에 따라 소환 가능 결과가 즉시 바뀌는 상태 전이 구조다.',
    },
    sourceRefs: [
      {
        id: 's1',
        label: '룰 요약 원문',
        kind: 'textbook',
        location: 'sources/iw05-rules.md',
        verified: true,
        excerpt: '필드에 몬스터를 놓을 빈 자리가 있고 덱에 몬스터가 있어야 소환할 수 있다.',
      },
    ],
    objectives: [
      '필드 빈 자리와 덱 몬스터 수가 소환 가능 여부를 바꾸는 관계를 말할 수 있다.',
      '단계와 직접 조작으로 상태가 바뀌는 것을 확인할 수 있다.',
    ],
    audience: 'novice',
    concepts: [
      {
        id: 'c1',
        title: '소환 가능 조건',
        explanation: '필드에 빈 자리가 있고 덱에 몬스터가 있으면 소환이 가능하다.',
        sourceRefs: ['s1'],
        examplesMode: 'standard',
        examples: {
          good: [
            { text: '필드 빈 자리 1칸, 덱 몬스터 1마리이면 소환할 수 있다.', reason: '두 조건을 모두 만족한다.' },
            { text: '필드 빈 자리 2칸, 덱 몬스터 2마리이면 소환할 수 있다.', reason: '필요한 조건을 모두 만족한다.' },
          ],
          wrong: [
            { text: '필드가 가득 찼는데 소환할 수 있다.', reason: '빈 자리가 없으면 놓을 수 없다.' },
            { text: '덱이 비었는데 소환할 수 있다.', reason: '덱에 몬스터가 없으면 꺼낼 수 없다.' },
          ],
        },
      },
    ],
    stateModel: {
      variables: [
        { id: 'fieldSlots', label: '필드 빈 자리', type: 'number', initial: 0, min: 0, max: 2, step: 1, unit: '칸' },
        { id: 'deckMonsters', label: '덱 몬스터 수', type: 'number', initial: 0, min: 0, max: 3, step: 1, unit: '마리' },
      ],
      derived: [
        {
          id: 'summonable',
          label: '소환 가능 여부',
          rules: [
            {
              when: {
                op: 'all',
                args: [
                  { op: 'gte', var: 'fieldSlots', value: 1 },
                  { op: 'gte', var: 'deckMonsters', value: 1 },
                ],
              },
              outcome: { id: 'possible', label: '소환 가능', tone: 'ok', explain: '빈 자리와 덱 몬스터가 모두 있다.' },
            },
            {
              when: { op: 'always' },
              outcome: { id: 'blocked', label: '소환 불가능', tone: 'blocked', explain: '빈 자리나 덱 몬스터가 부족하다.' },
            },
          ],
        },
      ],
    },
    steps: [
      {
        id: 'st1',
        title: '빈 필드',
        narration: '필드 빈 자리가 0칸이고 덱 몬스터가 1마리입니다.',
        focus: ['fieldSlots', 'deckMonsters'],
        patch: [{ target: 'var:deckMonsters', value: 1 }],
      },
      {
        id: 'st2',
        title: '자리 확보',
        narration: '필드 빈 자리가 1칸이 되고 덱 몬스터는 1마리입니다. 소환할 수 있습니다.',
        focus: ['fieldSlots', 'summonable'],
        patch: [{ target: 'var:fieldSlots', value: 1 }],
      },
      {
        id: 'st3',
        title: '자리 부족',
        narration: '필드 빈 자리가 다시 0칸이 되면 소환할 수 없습니다.',
        focus: ['fieldSlots'],
        patch: [{ target: 'var:fieldSlots', value: 0 }],
      },
    ],
    widgets: [
      {
        id: 'board',
        type: 'state-board',
        region: 'scene',
        label: '소환 필드 상태',
        bind: { variables: ['fieldSlots', 'deckMonsters'], derived: ['summonable'] },
      },
      {
        id: 'controls',
        type: 'rule-controls',
        region: 'controls',
        label: '필드·덱 수 조절',
        bind: { variables: ['fieldSlots', 'deckMonsters'], derived: ['summonable'] },
      },
    ],
    questions: [
      {
        id: 'q1',
        unit: 'U1',
        type: 'choice',
        prompt: '필드 빈 자리 0칸, 덱 몬스터 1마리일 때 소환할 수 있을까요?',
        choices: [
          { id: 'a', label: '가능' },
          { id: 'b', label: '불가능' },
        ],
        allowDontKnow: true,
        hints: [{ id: 'h1', text: '필드에 몬스터를 놓을 자리가 있는지 먼저 보세요.' }],
        contextRefs: ['s1', 'c1'],
        stateSummary: { show: true, variables: ['fieldSlots', 'deckMonsters'] },
        reasonPrompt: '왜 그렇게 생각했나요?',
      },
      {
        id: 'q2',
        unit: 'U1',
        type: 'text',
        prompt: '필드 빈 자리가 1칸 늘면 결과가 어떻게 바뀌는지 한 줄로 쓰세요.',
        answerFormat: '한 줄',
        allowDontKnow: true,
        hints: [{ id: 'h2', text: '빈 자리가 생기면 두 조건을 모두 만족하는지 확인해 보세요.' }],
        contextRefs: ['s1'],
        stateSummary: { show: true, variables: ['fieldSlots', 'deckMonsters'] },
      },
    ],
    answerKeyFile: `${LESSON_ID}.key.json`,
    accessibility: { keyboard: true, reducedMotion: true },
    runtime: { autoplay: true },
  };
}

function buildFixtureKey() {
  return {
    lessonId: LESSON_ID,
    questions: [
      {
        questionId: 'q1',
        answer: 'b',
        accepted: ['불가능'],
        explanation: '필드 빈 자리가 없으면 몬스터를 놓을 수 없습니다. LEAK_CHOICE_EXPLAIN_7c1f',
        feedbackDraft: 'LEAK_CHOICE_FEEDBACK_8a2b',
        examples: { good: ['GOOD_SENTINEL_11aa'], wrong: ['WRONG_SENTINEL_22bb'] },
      },
      {
        questionId: 'q2',
        answer: '소환이 가능해진다',
        accepted: ['가능해진다'],
        explanation: '빈 자리가 생기면 소환 조건을 만족합니다. LEAK_TEXT_EXPLAIN_9d4e',
        feedbackDraft: 'LEAK_TEXT_FEEDBACK_3e5f',
      },
    ],
  };
}

function loadChromium() {
  const reqFromFile = createRequire(import.meta.url);
  const reqFromCwd = createRequire(path.join(process.cwd(), 'package.json'));
  const candidates = [];
  if (process.env.PLAYWRIGHT_CORE_PATH) candidates.push(process.env.PLAYWRIGHT_CORE_PATH);
  candidates.push('playwright-core', 'playwright');
  candidates.push(path.join(process.cwd(), 'node_modules', 'playwright-core'));
  candidates.push(path.join(process.cwd(), 'node_modules', 'playwright'));
  const appData = process.env.APPDATA;
  if (appData) {
    const npmModules = path.join(appData, 'npm', 'node_modules');
    candidates.push(path.join(npmModules, '@playwright', 'mcp', 'node_modules', 'playwright-core'));
    candidates.push(path.join(npmModules, '@jinzcdev', 'markmap-mcp-server', 'node_modules', 'playwright-core'));
    candidates.push(path.join(npmModules, '@mobilenext', 'mobile-mcp', 'node_modules', 'playwright-core'));
    candidates.push(path.join(npmModules, 'rea-agents', 'node_modules', 'playwright-core'));
  }
  for (const candidate of candidates) {
    for (const req of [reqFromFile, reqFromCwd]) {
      try {
        const mod = req(candidate);
        if (mod && mod.chromium) return mod.chromium;
      } catch {
        // 다음 후보
      }
    }
  }
  throw new Error('playwright-core를 찾을 수 없습니다. npm 설치 없이 기존 브라우저 도구를 사용해야 합니다.');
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
    const shellDirs = names.filter((n) => n.startsWith('chromium_headless_shell-')).sort().reverse();
    const chromeDirs = names.filter((n) => /^chromium-\d+$/.test(n)).sort().reverse();
    for (const d of shellDirs) {
      const dir = path.join(base, d);
      for (const sub of ['chrome-headless-shell-win64', 'chrome-headless-shell-linux64', 'chrome-headless-shell-mac']) {
        for (const exeName of ['chrome-headless-shell.exe', 'chrome-headless-shell']) {
          const p = path.join(dir, sub, exeName);
          if (fs.existsSync(p)) exes.push(p);
        }
      }
      for (const exeName of ['chrome-headless-shell.exe', 'chrome-headless-shell', 'headless_shell']) {
        const p = path.join(dir, exeName);
        if (fs.existsSync(p)) exes.push(p);
      }
    }
    for (const d of chromeDirs) {
      const dir = path.join(base, d);
      for (const sub of ['chrome-win64', 'chrome-win', 'chrome-linux', 'chrome-mac']) {
        for (const exeName of ['chrome.exe', 'chrome']) {
          const p = path.join(dir, sub, exeName);
          if (fs.existsSync(p)) exes.push(p);
        }
      }
    }
  }
  return exes[0] || null;
}

function makeHarness() {
  const results = new Map();
  function assert(id, condition, detail) {
    const ok = !!condition;
    const prev = results.get(id);
    if (prev) {
      prev.ok = prev.ok && ok;
      if (!ok) prev.detail = (prev.detail ? prev.detail + '; ' : '') + (detail || '');
    } else {
      results.set(id, { id, ok, detail: detail || '' });
    }
  }
  function report() {
    let failed = 0;
    for (const r of results.values()) {
      if (r.ok) console.log(`ASSERTION ${r.id} PASS`);
      else {
        failed += 1;
        console.log(`ASSERTION ${r.id} FAIL${r.detail ? `: ${r.detail}` : ''}`);
      }
    }
    return failed;
  }
  return { assert, results, report, has: (id) => results.has(id) };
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
      for (const acc of kq.accepted || []) {
        if (typeof acc === 'string' && acc.length >= 2) out.push(acc);
      }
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
  for (const s of questionKeyStrings(key, spec)) {
    if (html.includes(s)) leaks.push(s);
  }
  const attrLeak = /\bdata-(?:correct|answer|verdict)\b/i.exec(html);
  if (attrLeak) leaks.push(attrLeak[0]);
  if (/(?:정답입니다|오답입니다|맞았어요|틀렸어요|정답은\s|오답은\s)/.test(html)) leaks.push('verdict_ui_token');
  return leaks;
}

function scanStaticHtml(html, spec) {
  const problems = [];
  if (/<(?:script|link|img|iframe|object|embed)\b[^>]*(?:src|href)\s*=/i.test(html)) problems.push('external_resource_tag');
  if (/@import\b/i.test(html) || /\burl\s*\(/i.test(html)) problems.push('css_external_ref');
  if (/https?:\/\/(?!127\.0\.0\.1)/i.test(html)) problems.push('external_url');
  if (/<(?:img|svg|canvas)\b/i.test(html)) problems.push('decorative_tag');
  const markup = html.replace(/<script\b[\s\S]*?<\/script>/gi, '');
  const refs = [];
  const refRe = /data-ref="([^"]*)"/g;
  let m;
  while ((m = refRe.exec(markup)) !== null) refs.push(m[1]);
  const allowed = collectSpecIds(spec);
  for (const r of refs) if (!r || !allowed.has(r)) problems.push(`bad_data_ref:${r}`);
  const classViz = /<[a-z0-9-]+\b[^>]*class="[^"]*\bviz-[^"]*"[^>]*>/gi;
  while ((m = classViz.exec(markup)) !== null) {
    if (!/\bdata-ref=/.test(m[0])) problems.push('viz_without_data_ref');
  }
  if (!/<html\b[^>]*\blang="ko"/i.test(html)) problems.push('missing_lang');
  if (!/<title>[^<]+<\/title>/i.test(html)) problems.push('missing_title');
  if (!/<main\b/i.test(html) || !/<h1\b/i.test(html) || !/<h2\b/i.test(html)) problems.push('missing_landmarks');
  if (!/:focus-visible/i.test(html)) problems.push('missing_focus_visible');
  if (!/prefers-reduced-motion/i.test(html)) problems.push('missing_reduced_motion');
  if (!/http-equiv="Content-Security-Policy"/i.test(html)) problems.push('missing_csp_meta');
  return problems;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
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

async function main() {
  const harness = makeHarness();
  const assert = harness.assert;
  fs.mkdirSync(SCRATCH_DIR, { recursive: true });

  const spec = buildFixtureSpec();
  const key = buildFixtureKey();
  const specPath = path.join(SCRATCH_DIR, `${LESSON_ID}.spec.json`);
  const keyPath = path.join(SCRATCH_DIR, `${LESSON_ID}.key.json`);
  const htmlPath = path.join(SCRATCH_DIR, `${LESSON_ID}.html`);
  atomicWrite(specPath, `${JSON.stringify(spec, null, 2)}\n`);
  atomicWrite(keyPath, `${JSON.stringify(key, null, 2)}\n`);
  const html = renderLessonHtml(spec);
  atomicWrite(htmlPath, html);

  // ---------- static checks ----------
  const leakStatic = scanLeaks(html, key, spec);
  assert('problem_html_answer_free', leakStatic.length === 0, leakStatic.join(', '));
  assert('answer_string_absent_before_submit', leakStatic.length === 0, leakStatic.join(', '));
  const staticProblems = scanStaticHtml(html, spec);
  assert('decorative_graphics_absent', !staticProblems.some((p) => p === 'decorative_tag' || p.startsWith('bad_data_ref') || p === 'viz_without_data_ref'), staticProblems.join(', '));
  assert('a11y_structure', !staticProblems.some((p) => ['missing_lang', 'missing_title', 'missing_landmarks', 'missing_focus_visible', 'missing_reduced_motion'].includes(p)), staticProblems.join(', '));
  assert('external_static_zero', !staticProblems.some((p) => ['external_resource_tag', 'css_external_ref', 'external_url'].includes(p)), staticProblems.join(', '));

  let browser = null;
  let playwrightError = null;
  try {
    const chromium = loadChromium();
    const executablePath = findChromiumExecutable();
    const launchOpts = { headless: true, args: ['--disable-background-networking'] };
    if (executablePath) launchOpts.executablePath = executablePath;
    browser = await chromium.launch(launchOpts);
  } catch (err) {
    playwrightError = err.message;
  }

  const consoleErrors = [];
  const externalRequests = [];
  const seenAssertions = new Set();
  const setAssert = (id, cond, detail) => {
    seenAssertions.add(id);
    assert(id, cond, detail);
  };

  if (!browser) {
    for (const id of [
      'step_changes_scene_state', 'pause_stops_autoplay', 'explore_manual_control_works',
      'return_to_step_restores_state', 'scene_description_synced', 'a11y_keyboard_flow',
      'a11y_live_region', 'a11y_reduced_motion', 'hint_source_state_present',
      'answer_ui_choice_text_present', 'a11y_labels', 'a11y_fieldset_legend',
      'static_file_submit_disabled', 'decorative_graphics_absent',
      'console_errors_zero', 'external_requests_zero',
    ]) {
      setAssert(id, false, `browser launch failed: ${playwrightError || 'unknown'}`);
    }
  } else {
    const context = await browser.newContext({ viewport: { width: 1024, height: 900 } });
    const attach = (page) => {
      page.on('console', (msg) => {
        if (msg.type() === 'error' && !/Content Security Policy directive 'frame-ancestors' is ignored when delivered via a <meta> element/.test(msg.text())) consoleErrors.push(msg.text());
      });
      page.on('pageerror', (err) => consoleErrors.push(`pageerror: ${err.message}`));
      page.on('request', (req) => {
        if (isExternalUrl(req.url())) externalRequests.push(req.url());
      });
    };

    // ---------- main interaction page (autoplay true) ----------
    const page = await context.newPage();
    attach(page);
    await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'load' });

    const initial = await page.evaluate(() => {
      const main = document.getElementById('main');
      const progress = document.getElementById('lesson-progress');
      return {
        mode: main.getAttribute('data-mode'),
        stepIndex: Number(main.getAttribute('data-step-index')),
        stepId: main.getAttribute('data-step-id'),
        digest: main.getAttribute('data-state-digest'),
        derived: main.getAttribute('data-derived-outcome'),
        title: document.getElementById('step-title').textContent,
        narration: document.getElementById('step-narration').textContent,
        narrationLive: document.getElementById('step-narration').getAttribute('aria-live'),
        progress: progress ? progress.textContent : '',
        liveRole: document.getElementById('live-status') ? document.getElementById('live-status').getAttribute('role') : null,
        livePolite: document.getElementById('live-status') ? document.getElementById('live-status').getAttribute('aria-live') : null,
        problemArticles: document.querySelectorAll('#problem-root article[data-question-id]').length,
        submitDisabled: document.querySelector('[data-question-id="q1"] button[type="submit"]').disabled,
        q1Article: (() => {
          const a = document.querySelector('article[data-question-id="q1"]');
          if (!a) return null;
          return {
            hints: a.querySelectorAll('details.hint-details summary').length,
            contextRefs: a.querySelectorAll('[data-context-ref]').length,
            sourceText: a.textContent.includes('sources/iw05-rules.md'),
            stateSummary: a.querySelectorAll('table.state-summary tbody tr').length,
            stateValues: Array.from(a.querySelectorAll('table.state-summary [data-state-var]')).map((n) => n.textContent),
            choices: a.querySelectorAll('fieldset input[type="radio"]').length,
            legend: a.querySelector('fieldset legend') ? a.querySelector('fieldset legend').textContent : null,
            prompt: a.querySelector('.question-prompt') ? a.querySelector('.question-prompt').textContent : '',
            reasonLabel: a.querySelector('label[for="question-q1-reason"]') ? a.querySelector('label[for="question-q1-reason"]').textContent : '',
            serverNote: a.querySelector('.server-note') ? a.querySelector('.server-note').textContent : '',
            serverNoteHidden: a.querySelector('.server-note') ? a.querySelector('.server-note').hidden : null,
          };
        })(),
        q2Article: (() => {
          const a = document.querySelector('article[data-question-id="q2"]');
          if (!a) return null;
          const ta = a.querySelector('textarea');
          return {
            textarea: !!ta,
            textareaLabel: ta ? (a.querySelector(`label[for="${ta.id}"]`) || {}).textContent : null,
            formatText: a.querySelector('.answer-format') ? a.querySelector('.answer-format').textContent : '',
            hints: a.querySelectorAll('details.hint-details summary').length,
          };
        })(),
        labelsOk: (() => {
          const inputs = Array.from(document.querySelectorAll('#problem-root input, #problem-root textarea, #problem-root select'));
          for (const el of inputs) {
            const id = el.getAttribute('id');
            const hasFor = id && document.querySelector(`#problem-root label[for="${id}"]`);
            const aria = el.getAttribute('aria-label') || el.getAttribute('aria-labelledby');
            if (!hasFor && !aria) return false;
          }
          return inputs.length > 0;
        })(),
        decorative: (() => {
          const bad = [];
          if (document.querySelectorAll('img,svg,canvas').length > 0) bad.push('img_svg_canvas');
          const refs = Array.from(document.querySelectorAll('[data-ref]')).map((n) => n.getAttribute('data-ref'));
          const missing = Array.from(document.querySelectorAll('[class*="viz-"]')).filter((n) => !n.getAttribute('data-ref')).length;
          if (missing > 0) bad.push('viz_without_ref');
          return { bad, refs };
        })(),
      };
    });

    // initial state
    // initial state
    const initialSynced = initial.mode === 'step' && initial.stepIndex === 0 && initial.stepId === spec.steps[0].id &&
      initial.title === spec.steps[0].title && initial.narration === spec.steps[0].narration && initial.narrationLive === 'polite' &&
      initial.progress.includes('끝:') && initial.progress.includes('지금:') && initial.progress.includes('다음:');

    setAssert('hint_source_state_present', !!initial.q1Article && initial.q1Article.hints >= 1 && initial.q1Article.contextRefs >= 2 &&
      initial.q1Article.sourceText && initial.q1Article.stateSummary === 2 && initial.q1Article.choices === 3 &&
      initial.q1Article.legend === '선택지' && initial.q1Article.reasonLabel === '왜 그렇게 생각했나요?' &&
      !!initial.q2Article && initial.q2Article.textarea && /답 형식:/.test(initial.q2Article.formatText),
      JSON.stringify({ q1: initial.q1Article, q2: initial.q2Article }));
    setAssert('answer_ui_choice_text_present', initial.problemArticles === 2 && !!initial.q1Article && !!initial.q2Article &&
      initial.q1Article.choices >= 2 && initial.q2Article.textarea === true,
      JSON.stringify({ articles: initial.problemArticles }));
    setAssert('a11y_fieldset_legend', initial.q1Article && initial.q1Article.legend === '선택지' && initial.q1Article.choices >= 3);
    setAssert('a11y_labels', initial.labelsOk === true);
    setAssert('static_file_submit_disabled', initial.submitDisabled === true && /study-ui\.mjs/.test(initial.q1Article.serverNote) && initial.q1Article.serverNoteHidden === false,
      JSON.stringify({ disabled: initial.submitDisabled, note: initial.q1Article.serverNote }));

    // pause stops autoplay
    await page.click('[data-action="pause"]');
    const pausedState = await page.evaluate(() => {
      const main = document.getElementById('main');
      return { mode: main.getAttribute('data-mode'), stepIndex: main.getAttribute('data-step-index'), digest: main.getAttribute('data-state-digest'), live: document.getElementById('live-status').textContent };
    });
    await sleep(1800);
    const afterWait = await page.evaluate(() => {
      const main = document.getElementById('main');
      return { mode: main.getAttribute('data-mode'), stepIndex: main.getAttribute('data-step-index'), digest: main.getAttribute('data-state-digest') };
    });
    setAssert('pause_stops_autoplay', pausedState.mode === 'paused' && afterWait.mode === 'paused' && afterWait.stepIndex === pausedState.stepIndex && afterWait.digest === pausedState.digest,
      JSON.stringify({ pausedState, afterWait }));
    const liveTexts = [pausedState.live];
    setAssert('a11y_live_region', initial.liveRole === 'status' && initial.livePolite === 'polite' && pausedState.live.length > 0,
      JSON.stringify({ role: initial.liveRole, polite: initial.livePolite, live: pausedState.live }));

    // step changes scene state / scene description synced across steps
    const stepSamples = [];
    stepSamples.push({ index: 0, digest: initial.digest, derived: initial.derived, stepId: initial.stepId, title: initial.title, narration: initial.narration });
    await page.click('[data-action="next"]');
    const s1 = await page.evaluate(() => {
      const main = document.getElementById('main');
      return {
        index: Number(main.getAttribute('data-step-index')),
        stepId: main.getAttribute('data-step-id'),
        digest: main.getAttribute('data-state-digest'),
        derived: main.getAttribute('data-derived-outcome'),
        title: document.getElementById('step-title').textContent,
        narration: document.getElementById('step-narration').textContent,
        focusCount: document.querySelectorAll('[data-focus="true"]').length,
        progress: document.getElementById('lesson-progress').textContent,
      };
    });
    stepSamples.push(s1);
    await page.click('[data-action="next"]');
    const s2 = await page.evaluate(() => {
      const main = document.getElementById('main');
      return {
        index: Number(main.getAttribute('data-step-index')),
        stepId: main.getAttribute('data-step-id'),
        digest: main.getAttribute('data-state-digest'),
        derived: main.getAttribute('data-derived-outcome'),
        title: document.getElementById('step-title').textContent,
        narration: document.getElementById('step-narration').textContent,
        focusCount: document.querySelectorAll('[data-focus="true"]').length,
        progress: document.getElementById('lesson-progress').textContent,
      };
    });
    stepSamples.push(s2);
    let stepChangesOk = stepSamples[0].digest !== stepSamples[1].digest && stepSamples[1].digest !== stepSamples[2].digest;
    let sceneSynced = initialSynced;
    for (let i = 0; i < stepSamples.length; i++) {
      const sample = stepSamples[i];
      const expected = spec.steps[i];
      if (sample.index !== i || sample.stepId !== expected.id || sample.title !== expected.title || sample.narration !== expected.narration) sceneSynced = false;
      if (sample.progress && (!sample.progress.includes(expected.title))) sceneSynced = false;
      if (i > 0 && sample.focusCount === 0) sceneSynced = false;
    }
    if (stepSamples[1].derived === stepSamples[0].derived && stepSamples[2].derived === stepSamples[1].derived) stepChangesOk = false;
    // prev restores deterministic digest
    await page.click('[data-action="prev"]');
    const prevState = await page.evaluate(() => {
      const main = document.getElementById('main');
      return { stepIndex: Number(main.getAttribute('data-step-index')), digest: main.getAttribute('data-state-digest'), derived: main.getAttribute('data-derived-outcome') };
    });
    if (prevState.stepIndex !== 1 || prevState.digest !== stepSamples[1].digest || prevState.derived !== stepSamples[1].derived) stepChangesOk = false;
    // back to step 2 for explore test? choose step 1 where fieldSlots=1 possible, then explore minus -> blocked.
    await page.click('[data-action="next"]'); // step 2 (index 2, blocked fieldSlots=0). go prev to step 1 maybe easier: use explore on index 2? fieldSlots 0 cannot minus (disabled); plus -> 1 possible. That works.
    const beforeExplore = await page.evaluate(() => {
      const main = document.getElementById('main');
      return { stepIndex: Number(main.getAttribute('data-step-index')), digest: main.getAttribute('data-state-digest'), derived: main.getAttribute('data-derived-outcome') };
    });
    await page.click('[data-action="explore"]');
    const exploreMode = await page.evaluate(() => {
      const main = document.getElementById('main');
      return { mode: main.getAttribute('data-mode'), stepIndex: Number(main.getAttribute('data-step-index')), banner: document.getElementById('mode-banner').textContent, live: document.getElementById('live-status').textContent };
    });
    liveTexts.push(exploreMode.live);
    const plusBtn = page.locator('#widget-region-scene button[data-ref="fieldSlots"]').filter({ hasText: '+' }).first();
    let controlClicked = false;
    try {
      await plusBtn.click({ timeout: 2000 });
      controlClicked = true;
    } catch {
      try {
        await page.locator('#widget-region-scene button[data-ref="fieldSlots"]').last().click({ timeout: 2000 });
        controlClicked = true;
      } catch {}
    }
    const afterControl = await page.evaluate(() => {
      const main = document.getElementById('main');
      return { mode: main.getAttribute('data-mode'), stepIndex: Number(main.getAttribute('data-step-index')), digest: main.getAttribute('data-state-digest'), derived: main.getAttribute('data-derived-outcome') };
    });
    const exploreOk = exploreMode.mode === 'explore' && controlClicked && afterControl.mode === 'explore' &&
      afterControl.stepIndex === beforeExplore.stepIndex && afterControl.digest !== beforeExplore.digest && afterControl.derived !== beforeExplore.derived;
    await page.click('[data-action="return-to-step"]');
    const returned = await page.evaluate(() => {
      const main = document.getElementById('main');
      return { mode: main.getAttribute('data-mode'), stepIndex: Number(main.getAttribute('data-step-index')), digest: main.getAttribute('data-state-digest'), derived: main.getAttribute('data-derived-outcome'), live: document.getElementById('live-status').textContent };
    });
    liveTexts.push(returned.live);
    const returnOk = returned.mode === 'step' && returned.stepIndex === beforeExplore.stepIndex && returned.digest === beforeExplore.digest && returned.derived === beforeExplore.derived;

    setAssert('step_changes_scene_state', stepChangesOk, JSON.stringify(stepSamples.map((s) => ({ i: s.index, d: s.digest, o: s.derived }))));
    setAssert('scene_description_synced', sceneSynced, JSON.stringify(stepSamples.map((s) => ({ i: s.index, id: s.stepId, title: s.title }))));
    setAssert('explore_manual_control_works', exploreOk, JSON.stringify({ exploreMode, controlClicked, beforeExplore, afterControl }));
    setAssert('return_to_step_restores_state', returnOk, JSON.stringify({ returned, beforeExplore }));
    setAssert('a11y_live_region', liveTexts.length >= 3 && liveTexts.every((t) => typeof t === 'string' && t.length > 0), JSON.stringify(liveTexts));

    // runtime decorative check on main page
    const decoMain = await page.evaluate(() => {
      const bad = [];
      if (document.querySelectorAll('img,svg,canvas').length > 0) bad.push('img_svg_canvas');
      const missing = Array.from(document.querySelectorAll('[class*="viz-"]')).filter((n) => !n.getAttribute('data-ref')).length;
      if (missing > 0) bad.push('viz_without_ref');
      return { bad, refs: Array.from(document.querySelectorAll('[data-ref]')).map((n) => n.getAttribute('data-ref')) };
    });
    const allowed = collectSpecIds(spec);
    const badRefs = decoMain.refs.filter((r) => !allowed.has(r));
    setAssert('decorative_graphics_absent', decoMain.bad.length === 0 && badRefs.length === 0, JSON.stringify({ bad: decoMain.bad, badRefs }));
    await page.close();

    // ---------- reduced motion + keyboard page ----------
    const page2 = await context.newPage();
    attach(page2);
    await page2.emulateMedia({ reducedMotion: 'reduce' });
    await page2.goto(pathToFileURL(htmlPath).href, { waitUntil: 'load' });
    const rmInfo = await page2.evaluate(() => {
      const main = document.getElementById('main');
      const btn = document.querySelector('[data-action="next"]');
      const cs = getComputedStyle(btn);
      const widget = document.querySelector('.widget-root');
      const wcs = widget ? getComputedStyle(widget) : null;
      return {
        reduced: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        stepIndex: Number(main.getAttribute('data-step-index')),
        digest: main.getAttribute('data-state-digest'),
        btnAnimation: cs.animationName,
        btnTransition: cs.transitionDuration,
        widgetAnimation: wcs ? wcs.animationName : 'none',
        widgetTransition: wcs ? wcs.transitionDuration : '0s',
      };
    });
    await sleep(1800);
    const rmAfter = await page2.evaluate(() => {
      const main = document.getElementById('main');
      return { stepIndex: Number(main.getAttribute('data-step-index')), digest: main.getAttribute('data-state-digest') };
    });
    setAssert('a11y_reduced_motion', rmInfo.reduced && rmInfo.stepIndex === 0 && rmAfter.stepIndex === 0 && rmAfter.digest === rmInfo.digest &&
      rmInfo.btnAnimation === 'none' && rmInfo.widgetAnimation === 'none' && (rmInfo.btnTransition === '0s' || rmInfo.btnTransition === '0s, 0s'),
      JSON.stringify({ rmInfo, rmAfter }));

    async function activeInfo(p) {
      return p.evaluate(() => {
        const el = document.activeElement;
        if (!el) return { tag: null };
        return { tag: el.tagName, action: el.getAttribute('data-action'), id: el.id, text: (el.textContent || '').trim().slice(0, 30) };
      });
    }
    async function tabTo(p, predicate, maxTabs = 180) {
      for (let i = 0; i < maxTabs; i++) {
        const info = await activeInfo(p);
        if (predicate(info)) return info;
        await p.keyboard.press('Tab');
      }
      return await activeInfo(p);
    }
    const kLog = [];
    let keyboardOk = true;
    try {
      await page2.evaluate(() => { document.body.focus(); if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); });
      // Tab to pause and press Enter.
      let info = await tabTo(page2, (x) => x.action === 'pause');
      kLog.push(['pause-focus', info]);
      if (info.action !== 'pause') keyboardOk = false;
      if (keyboardOk) { await page2.keyboard.press('Enter'); }
      let mode = await page2.evaluate(() => document.getElementById('main').getAttribute('data-mode'));
      kLog.push(['mode-after-pause', mode]);
      if (mode !== 'paused') keyboardOk = false;

      info = await tabTo(page2, (x) => x.action === 'explore');
      kLog.push(['explore-focus', info]);
      if (info.action !== 'explore') keyboardOk = false;
      if (keyboardOk) await page2.keyboard.press('Enter');
      mode = await page2.evaluate(() => document.getElementById('main').getAttribute('data-mode'));
      kLog.push(['mode-after-explore', mode]);
      if (mode !== 'explore') keyboardOk = false;

      info = await tabTo(page2, (x) => x.action === 'return-to-step');
      kLog.push(['return-focus', info]);
      if (info.action !== 'return-to-step') keyboardOk = false;
      if (keyboardOk) await page2.keyboard.press('Enter');
      mode = await page2.evaluate(() => document.getElementById('main').getAttribute('data-mode'));
      kLog.push(['mode-after-return', mode]);
      if (mode !== 'step') keyboardOk = false;

      info = await tabTo(page2, (x) => x.action === 'next');
      kLog.push(['next-focus', info]);
      if (info.action !== 'next') keyboardOk = false;
      if (keyboardOk) await page2.keyboard.press('Enter');
      const idxAfterNext = await page2.evaluate(() => Number(document.getElementById('main').getAttribute('data-step-index')));
      kLog.push(['index-after-next', idxAfterNext]);
      if (idxAfterNext !== 1) keyboardOk = false;
    } catch (err) {
      keyboardOk = false;
      kLog.push(['error', err.message]);
    }
    setAssert('a11y_keyboard_flow', keyboardOk, JSON.stringify(kLog));
    await page2.close();
    await context.close();
    await browser.close();
  }

  setAssert('console_errors_zero', consoleErrors.length === 0, consoleErrors.slice(0, 5).join(' | '));
  setAssert('external_requests_zero', externalRequests.length === 0, externalRequests.slice(0, 5).join(' | '));

  // Ensure all required assertions were reported.
  const required = [
    'step_changes_scene_state', 'pause_stops_autoplay', 'explore_manual_control_works',
    'return_to_step_restores_state', 'scene_description_synced', 'a11y_keyboard_flow',
    'a11y_live_region', 'a11y_reduced_motion', 'hint_source_state_present',
    'answer_ui_choice_text_present', 'answer_string_absent_before_submit', 'problem_html_answer_free',
    'a11y_fieldset_legend', 'a11y_labels', 'a11y_structure', 'decorative_graphics_absent',
    'static_file_submit_disabled', 'console_errors_zero', 'external_requests_zero',
  ];
  for (const id of required) {
    if (!harness.has(id)) assert(id, false, 'assertion not executed');
  }

  const failed = harness.report();
  console.log(`FAIL ${failed}`);
  console.log('SKIP 0');
  console.log(`RESULT: ${failed === 0 ? 'PASS' : 'FAIL'}`);
  console.log(`EXIT=${failed === 0 ? 0 : 1}`);
  process.exit(failed === 0 ? 0 : 1);
}

// helper unused after Map-based consolidation

const isDirect = process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;
if (isDirect) {
  main().catch((err) => {
    console.log(`FAIL 1`);
    console.log(`RESULT: FAIL`);
    console.log(`ERROR ${err && err.message ? err.message : String(err)}`);
    process.exit(1);
  });
}
