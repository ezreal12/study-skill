#!/usr/bin/env node
// study 시각 코어 검사기 (iw04)
// --schema: 스키마·샘플 렌더·생성 HTML 사후검사·음성 자기검사
// --router: 8개 형식 라우팅·미지원 구조 오류·위젯 조합 검사
// 외부 패키지·네트워크 없음. Node 표준 모듈만 사용한다.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import {
  WIDGET_TYPES,
  FORMAT_DEFS,
  validateLessonSpec,
  routeLesson,
  validateLesson,
  renderLessonHtml,
  validateGeneratedHtml,
  atomicWrite,
  buildPublicProjection,
} from './render-lesson.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SKILL_ROOT = path.resolve(__dirname, '..');
const EXAMPLE_DIR = path.join(SKILL_ROOT, 'examples', 'visual');
const ASSET_DIR = path.join(SKILL_ROOT, 'assets');
const REF_DIR = path.join(SKILL_ROOT, 'references', 'visual');
const TEMPLATE_PATH = path.join(ASSET_DIR, 'lesson-template.html');
const WIDGET_DIR = path.join(ASSET_DIR, 'widgets');
const RENDER_SCRIPT = path.join(__dirname, 'render-lesson.mjs');
const REPO_ROOT = path.resolve(__dirname, '..', '..', '..');
const SCRATCH_DIR = path.join(REPO_ROOT, '.opencode', 'state', 'verifier-team-study-visual-impl-r1', 'iw07a', 'check-visual');

const FORMATS = Object.keys(FORMAT_DEFS);
const DOCS = ['lesson-schema.md', 'pedagogy.md', 'widgets.md', 'check.md'];

const FORBIDDEN_API = [
  ['fetch(', /\bfetch\s*\(/],
  ['XMLHttpRequest', /\bXMLHttpRequest\b/],
  ['WebSocket', /\bWebSocket\b/],
  ['EventSource', /\bEventSource\b/],
  ['sendBeacon', /\bsendBeacon\b/],
  ['eval(', /\beval\s*\(/],
  ['new Function', /\bnew\s+Function\b/],
  ['document.write', /document\.write\b/],
  ['innerHTML', /innerHTML\b/],
];

function readText(p) {
  return fs.readFileSync(p, 'utf8');
}
function clone(v) {
  return JSON.parse(JSON.stringify(v));
}
function isObj(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}
function hasCode(errors, code) {
  return errors.some((e) => e.code === code);
}

function scanStaticAsset(label, content, fails) {
  for (const [name, re] of FORBIDDEN_API) {
    if (re.test(content)) fails.push(`${label}: 금지 API 발견: ${name}`);
  }
  const ext = [
    [/<(?:script|link|img|iframe|object|embed)\b[^>]*(?:src|href)\s*=/i, '외부 리소스 로드 태그'],
    [/@import\b/i, '@import'],
    [/\burl\s*\(/i, 'url()'],
    [/https?:\/\//i, 'http(s) URL'],
  ];
  for (const [re, desc] of ext) {
    if (re.test(content)) fails.push(`${label}: 외부/네트워크 참조 발견: ${desc}`);
  }
  if (/<(?:img|svg|canvas)\b/i.test(content)) {
    fails.push(`${label}: E_DECORATIVE_GRAPHIC 금지 태그(<img>/<svg>/<canvas>) 발견`);
  }
}

function checkRequiredAssets(fails, okLines) {
  for (const doc of DOCS) {
    const p = path.join(REF_DIR, doc);
    if (!fs.existsSync(p) || fs.statSync(p).size === 0) fails.push(`필수 문서 누락/빈 파일: references/visual/${doc}`);
  }
  if (fs.existsSync(path.join(REF_DIR, 'lesson-schema.md'))) {
    const c = readText(path.join(REF_DIR, 'lesson-schema.md'));
    for (const kw of ['specVersion', 'stateModel', 'E_DECORATIVE_GRAPHIC', 'answerKeyFile', 'E_SCHEMA_ANSWER_LEAK']) {
      if (!c.includes(kw)) fails.push(`lesson-schema.md: 필수 키워드 누락: ${kw}`);
    }
  }
  if (fs.existsSync(path.join(REF_DIR, 'pedagogy.md'))) {
    const c = readText(path.join(REF_DIR, 'pedagogy.md'));
    for (const kw of [...FORMATS, '장식', 'Mayer', '접근성', 'step', 'pause', 'explore']) {
      if (!c.includes(kw)) fails.push(`pedagogy.md: 필수 키워드 누락: ${kw}`);
    }
  }
  if (fs.existsSync(path.join(REF_DIR, 'widgets.md'))) {
    const c = readText(path.join(REF_DIR, 'widgets.md'));
    for (const kw of [...WIDGET_TYPES, 'fieldset', 'data-ref', 'innerHTML']) {
      if (!c.includes(kw)) fails.push(`widgets.md: 필수 키워드 누락: ${kw}`);
    }
  }
  if (fs.existsSync(path.join(REF_DIR, 'check.md'))) {
    const c = readText(path.join(REF_DIR, 'check.md'));
    for (const kw of ['--schema', '--router', 'E_ROUTER_UNSUPPORTED_STRUCTURE']) {
      if (!c.includes(kw)) fails.push(`check.md: 필수 키워드 누락: ${kw}`);
    }
  }
  if (!fs.existsSync(TEMPLATE_PATH)) fails.push('필수 파일 누락: assets/lesson-template.html');
  if (!fs.existsSync(RENDER_SCRIPT)) fails.push('필수 파일 누락: scripts/render-lesson.mjs');
  if (!fs.existsSync(__filename)) fails.push('필수 파일 누락: scripts/check-visual.mjs');

  let widgetCount = 0;
  for (const type of WIDGET_TYPES) {
    const wp = path.join(WIDGET_DIR, `${type}.js`);
    if (!fs.existsSync(wp) || fs.statSync(wp).size === 0) {
      fails.push(`필수 위젯 누락/빈 파일: assets/widgets/${type}.js`);
      continue;
    }
    widgetCount++;
    const content = readText(wp);
    scanStaticAsset(`assets/widgets/${type}.js`, content, fails);
    if (!content.includes('window.StudyWidgets')) fails.push(`widgets/${type}.js: window.StudyWidgets 등록 없음`);
    if (!content.includes(`'${type}'`)) fails.push(`widgets/${type}.js: 타입 키 '${type}' 등록 없음`);
    if (!content.includes('data-widget-id') || !content.includes('data-widget-type')) {
      fails.push(`widgets/${type}.js: data-widget-id/data-widget-type 계약 누락`);
    }
    if (!content.includes('data-ref')) fails.push(`widgets/${type}.js: data-ref 장식금지 계약 누락`);
  }
  if (widgetCount !== 10) fails.push(`위젯 수가 10종이 아닙니다: ${widgetCount}`);
  if (fails.length === 0) okLines.push(`OK schema: docs=4/4 template=1/1 widgets=${widgetCount}/10`);
  return widgetCount;
}

function checkTemplate(fails, okLines) {
  if (!fs.existsSync(TEMPLATE_PATH)) return;
  const content = readText(TEMPLATE_PATH);
  scanStaticAsset('assets/lesson-template.html', content, fails);
  const required = [
    [/<html\b[^>]*lang="\{\{LANG\}\}"/i, '<html lang="{{LANG}}">'],
    [/<meta\b[^>]*http-equiv="Content-Security-Policy"/i, 'CSP 메타'],
    [/default-src 'none'/i, "default-src 'none'"],
    [/style-src 'unsafe-inline'/i, "style-src 'unsafe-inline'"],
    [/script-src 'unsafe-inline'/i, "script-src 'unsafe-inline'"],
    [/connect-src 'none'/i, "connect-src 'none'"],
    [/form-action 'none'/i, "form-action 'none'"],
    [/base-uri 'none'/i, "base-uri 'none'"],
    [/frame-ancestors 'none'/i, "frame-ancestors 'none'"],
    [/object-src 'none'/i, "object-src 'none'"],
    [/aria-live="polite"/i, 'aria-live="polite"'],
    [/role="status"/i, 'role="status"'],
    [/:focus-visible/i, ':focus-visible'],
    [/prefers-reduced-motion/i, 'prefers-reduced-motion'],
    [/id="step-title"/, '#step-title'],
    [/id="step-narration"/, '#step-narration'],
    [/data-widget-region="scene"/, 'scene region'],
    [/data-widget-region="controls"/, 'controls region'],
    [/data-widget-region="panel"/, 'panel region'],
    [/id="lesson-spec-data"/, 'lesson-spec-data script'],
    [/\{\{LESSON_JSON\}\}/, '{{LESSON_JSON}} 토큰'],
    [/\{\{WIDGETS_JS\}\}/, '{{WIDGETS_JS}} 토큰'],
  ];
  for (const [re, label] of required) {
    if (!re.test(content)) fails.push(`lesson-template.html: 필수 요소 누락: ${label}`);
  }
  for (const action of ['prev', 'next', 'pause', 'resume', 'explore', 'return-to-step', 'reset']) {
    if (!content.includes(`data-action="${action}"`)) fails.push(`lesson-template.html: data-action="${action}" 버튼 누락`);
  }
  if (!fails.some((f) => f.startsWith('lesson-template.html'))) okLines.push('OK schema: template CSP/a11y/step actions present');
}

function loadSamples(fails) {
  const samples = new Map();
  for (const format of FORMATS) {
    const specPath = path.join(EXAMPLE_DIR, `${format}.spec.json`);
    if (!fs.existsSync(specPath)) {
      fails.push(`샘플 spec 누락: examples/visual/${format}.spec.json`);
      continue;
    }
    let spec;
    try {
      spec = JSON.parse(readText(specPath));
    } catch (e) {
      fails.push(`샘플 spec JSON 파싱 실패: ${format}: ${e.message}`);
      continue;
    }
    samples.set(format, { spec, specPath });
  }
  return samples;
}

function checkSamplesAndRender(fails, okLines) {
  const samples = loadSamples(fails);
  for (const format of FORMATS) {
    const sample = samples.get(format);
    if (!sample) continue;
    const spec = sample.spec;
    if (!isObj(spec.structure) || spec.structure.type !== format) {
      fails.push(`샘플 ${format}: structure.type이 ${format}이 아닙니다: ${JSON.stringify(spec.structure && spec.structure.type)}`);
    }
    const schemaErrors = validateLessonSpec(spec, {});
    if (schemaErrors.length > 0) {
      for (const e of schemaErrors) fails.push(`샘플 ${format}: ${e.code} ${e.path} ${e.message}`);
      continue;
    }
    const route = routeLesson(spec);
    if (route.errors.length > 0) {
      for (const e of route.errors) fails.push(`샘플 ${format}: ${e.code} ${e.path} ${e.message}`);
      continue;
    }
    if (route.format !== format) {
      fails.push(`샘플 ${format}: 라우팅 결과가 ${String(route.format)}입니다.`);
      continue;
    }
    let html;
    try {
      html = renderLessonHtml(spec);
    } catch (e) {
      fails.push(`샘플 ${format}: 렌더 실패: ${e.message}`);
      continue;
    }
    const post = validateGeneratedHtml(html, spec, format);
    if (post.length > 0) {
      for (const e of post) fails.push(`샘플 ${format} HTML: ${e.code} ${e.path} ${e.message}`);
      continue;
    }
    const outPath = path.join(EXAMPLE_DIR, `${format}.html`);
    atomicWrite(outPath, html);
    if (!fs.existsSync(outPath)) {
      fails.push(`샘플 HTML 생성 실패: examples/visual/${format}.html`);
      continue;
    }
    okLines.push(`OK schema: sample format=${format} spec=examples/visual/${format}.spec.json html=examples/visual/${format}.html`);
  }
  return samples;
}

function expectError(errors, code) {
  return hasCode(errors, code);
}

function minimalQuestion() {
  return {
    id: 'q1',
    unit: 'U1',
    type: 'text',
    prompt: '상태가 바뀌는지 설명해 보세요.',
    answerFormat: '한 줄',
  };
}

function runNegativeSelfTests(samples, fails, okLines) {
  const base = samples.get('state_transition') ? samples.get('state_transition').spec : null;
  if (!base) {
    fails.push('음성 자기검사 불가: state_transition 샘플이 없습니다.');
    return;
  }

  const cases = [];
  const add = (name, code, mutate, opts = {}) => {
    const spec = clone(base);
    mutate(spec);
    const errs = validateLessonSpec(spec, opts);
    if (!expectError(errs, code)) {
      fails.push(`음성 자기검사 실패: ${name} → ${code} 미검출 (got: ${errs.map((e) => e.code).join(',') || 'none'})`);
    } else {
      okLines.push(`OK negative: ${name} -> ${code}`);
    }
  };

  add('specVersion mismatch', 'E_SCHEMA_VERSION', (s) => { s.specVersion = '2.0'; });
  add('unsafe lessonId', 'E_SCHEMA_ID', (s) => { s.lessonId = '../bad'; });
  add('missing title', 'E_SCHEMA_REQUIRED', (s) => { delete s.title; });
  add('answer key leak in public spec', 'E_SCHEMA_ANSWER_LEAK', (s) => { s.steps[0].answer = 'x'; });
  add('examples minimum', 'E_EXAMPLES_MIN', (s) => { s.concepts[0].examples.good = s.concepts[0].examples.good.slice(0, 1); });
  add('topic mismatch', 'E_SCHEMA_TOPIC_MISMATCH', (s) => { s.topic = 'other-topic'; }, { topic: base.topic });
  add('question example leak', 'E_QUESTION_EXAMPLE_LEAK', (s) => {
    s.questions = [minimalQuestion()];
    s.questions[0].prompt = s.concepts[0].examples.good[0].text + ' 인가요?';
    s.answerKeyFile = `${s.lessonId}.key.json`;
  });
  add('external URL in props', 'E_EXTERNAL_URL', (s) => {
    s.widgets[0].props = Object.assign({}, s.widgets[0].props || {}, { boardTitle: 'https://cdn.example.com/x.js' });
  });
  add('accessibility disabled', 'E_A11Y_REQUIRED', (s) => { s.accessibility = { keyboard: false, reducedMotion: true }; });
  add('answerKeyFile path traversal', 'E_ANSWER_KEY_PATH', (s) => {
    s.questions = [minimalQuestion()];
    s.answerKeyFile = '../../evil.json';
  });
  add('state model no default outcome', 'E_STATE_MODEL_NO_OUTCOME', (s) => {
    const rules = s.stateModel.derived[0].rules;
    s.stateModel.derived[0].rules = rules.filter((r) => !(r.when && r.when.op === 'always'));
  });
  add('step without state change', 'E_STEP_NO_STATE_CHANGE', (s) => {
    s.steps[1].patch = clone(s.steps[0].patch);
  });
  add('widget binding unknown variable', 'E_WIDGET_BINDING', (s) => {
    s.widgets[0].bind.variables = (s.widgets[0].bind.variables || []).concat('missingVar');
  });
  add('question prompt with answerKeyFile missing', 'E_SCHEMA_REQUIRED', (s) => {
    s.questions = [minimalQuestion()];
  });

  // 생성 HTML 사후검사 음성 케이스
  let html = '';
  try {
    html = renderLessonHtml(base);
  } catch {
    html = '';
  }
  if (html) {
    const postCases = [
      ['decorative data-ref ghost', 'E_DECORATIVE_GRAPHIC', html + '<div class="viz-node" data-ref="ghost-id"></div>'],
      ['banned img tag', 'E_DECORATIVE_GRAPHIC', html + '<img alt="장식" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==">'],
      ['answer leak data attribute', 'E_SCHEMA_ANSWER_LEAK', html + '<div data-correct="a">x</div>'],
      ['external script tag', 'E_EXTERNAL_URL', html + '<script src="https://cdn.example.com/a.js"></script>'],
    ];
    for (const [name, code, badHtml] of postCases) {
      const errs = validateGeneratedHtml(badHtml, base, 'state_transition');
      if (!expectError(errs, code)) {
        fails.push(`HTML 음성 자기검사 실패: ${name} → ${code} 미검출 (got: ${errs.map((e) => e.code).join(',') || 'none'})`);
      } else {
        okLines.push(`OK negative-html: ${name} -> ${code}`);
      }
    }
  }
}

function runSchema() {
  const fails = [];
  const okLines = [];
  checkRequiredAssets(fails, okLines);
  checkTemplate(fails, okLines);
  const samples = checkSamplesAndRender(fails, okLines);
  if (samples.size === FORMATS.length) runNegativeSelfTests(samples, fails, okLines);
  else fails.push(`8개 형식 샘플이 모두 로드되지 않았습니다: ${samples.size}/${FORMATS.length}`);
  return { fails, okLines };
}

// ---------------------------------------------------------------------------
// --router
// ---------------------------------------------------------------------------

function runRouter() {
  const fails = [];
  const okLines = [];
  const samples = new Map();
  for (const format of FORMATS) {
    const specPath = path.join(EXAMPLE_DIR, `${format}.spec.json`);
    const htmlPath = path.join(EXAMPLE_DIR, `${format}.html`);
    if (!fs.existsSync(specPath)) {
      fails.push(`라우터: 샘플 spec 누락: examples/visual/${format}.spec.json`);
      continue;
    }
    let spec;
    try {
      spec = JSON.parse(readText(specPath));
    } catch (e) {
      fails.push(`라우터: 샘플 spec 파싱 실패: ${format}: ${e.message}`);
      continue;
    }
    samples.set(format, spec);
    const route = routeLesson(spec);
    if (route.errors.length > 0) {
      for (const e of route.errors) fails.push(`라우터 샘플 ${format}: ${e.code} ${e.path} ${e.message}`);
      continue;
    }
    const expected = FORMAT_DEFS[format];
    if (route.format !== format) fails.push(`라우터 샘플 ${format}: format 기대 ${format}, 실제 ${String(route.format)}`);
    if (route.primary.join('+') !== expected.primary.join('+')) fails.push(`라우터 샘플 ${format}: primary 기대 ${expected.primary.join('+')}, 실제 ${route.primary.join('+')}`);
    for (const req of expected.primary) {
      if (!(spec.widgets || []).some((w) => w && w.type === req)) fails.push(`라우터 샘플 ${format}: 필수 위젯 ${req} 없음`);
    }
    for (const w of spec.widgets || []) {
      if (!expected.allowed.includes(w.type)) fails.push(`라우터 샘플 ${format}: 허용 밖 위젯 ${String(w.type)}`);
    }
    if (!fs.existsSync(htmlPath)) {
      fails.push(`라우터: 샘플 HTML 누락: examples/visual/${format}.html`);
    } else {
      const html = readText(htmlPath);
      if (!new RegExp(`data-lesson-id="${spec.lessonId}"`).test(html)) fails.push(`라우터: 샘플 HTML에 data-lesson-id 누락: ${format}`);
      if (!html.includes(`data-step-id="${spec.steps[0].id}"`)) fails.push(`라우터: 샘플 HTML에 data-step-id 누락: ${format}`);
    }
    okLines.push(`OK router: format=${format} primary=${route.primary.join('+')} allowed=${route.allowed.join(',')}`);
  }

  // 8개 형식 라우팅 테이블 자체 점검
  for (const format of FORMATS) {
    const def = FORMAT_DEFS[format];
    const widgets = def.primary.map((t, i) => ({
      id: `w${i}`,
      type: t,
      region: i === 0 ? 'scene' : 'controls',
      label: `${t} 위젯`,
      bind: {},
      props: {},
    }));
    widgets.push({ id: 'pe', type: 'parameter-explorer', region: 'panel', label: '보조 탐색', bind: {}, props: {} });
    const r = routeLesson({ structure: { type: format, rationale: '라우터 표 점검' }, widgets });
    if (r.errors.length > 0 || r.format !== format) {
      fails.push(`라우터 표: ${format} 라우팅 실패: ${r.errors.map((e) => e.code).join(',') || r.format}`);
    }
    if (!r.allowed.includes('parameter-explorer')) fails.push(`라우터 표: ${format}에 parameter-explorer 허용 누락`);
  }
  okLines.push(`OK router: eight_formats_routed count=${FORMATS.length}`);

  // 음성 라우터 케이스
  const negCases = [];
  const addNeg = (name, spec, expectedCodes) => {
    const r = routeLesson(spec);
    const got = r.errors.map((e) => e.code);
    for (const code of expectedCodes) {
      if (!got.includes(code)) {
        fails.push(`라우터 음성 케이스 실패: ${name} → ${code} 미검출 (got: ${got.join(',') || 'none'})`);
      }
    }
    if (expectedCodes.every((c) => got.includes(c))) {
      okLines.push(`OK negative-router: ${name} -> ${expectedCodes.join('+')}`);
    }
  };
  addNeg('unsupported structure', {
    structure: { type: 'unknown_structure', rationale: '미지원 구조' },
    widgets: [{ id: 'w1', type: 'step-flow', region: 'scene', label: 'x', bind: {}, props: {} }],
  }, ['E_ROUTER_UNSUPPORTED_STRUCTURE']);
  addNeg('process with state-board only', {
    structure: { type: 'process', rationale: '잘못된 위젯' },
    widgets: [{ id: 'w1', type: 'state-board', region: 'scene', label: 'x', bind: {}, props: {} }],
  }, ['E_ROUTER_PRIMARY_WIDGET_MISSING', 'E_ROUTER_WIDGET_MISMATCH']);
  addNeg('format mismatch', {
    structure: { type: 'process', rationale: '형식 불일치' },
    format: 'timeline',
    widgets: [{ id: 'w1', type: 'step-flow', region: 'scene', label: 'x', bind: {}, props: {} }],
  }, ['E_ROUTER_FORMAT_MISMATCH']);
  addNeg('state_transition missing rule-controls', {
    structure: { type: 'state_transition', rationale: '필수 위젯 누락' },
    widgets: [{ id: 'w1', type: 'state-board', region: 'scene', label: 'x', bind: {}, props: {} }],
  }, ['E_ROUTER_PRIMARY_WIDGET_MISSING']);
  addNeg('cycle with step-flow only', {
    structure: { type: 'cycle', rationale: '위젯 불일치' },
    widgets: [{ id: 'w1', type: 'step-flow', region: 'scene', label: 'x', bind: {}, props: {} }],
  }, ['E_ROUTER_PRIMARY_WIDGET_MISSING', 'E_ROUTER_WIDGET_MISMATCH']);
  addNeg('parameter-explorer cannot replace primary', {
    structure: { type: 'process', rationale: '보조 위젯만 있음' },
    widgets: [{ id: 'w1', type: 'parameter-explorer', region: 'scene', label: 'x', bind: {}, props: {} }],
  }, ['E_ROUTER_PRIMARY_WIDGET_MISSING']);

  // 렌더러 CLI fail-closed 확인 (존재하지 않는 spec → 비영 exit, out 미생성)
  const neverOut = path.join(SCRATCH_DIR, 'cli-no-write-check.html');
  try {
    if (fs.existsSync(neverOut)) fs.unlinkSync(neverOut);
    const res = spawnSync(process.execPath, [RENDER_SCRIPT, '--spec', path.join(SCRATCH_DIR, 'does-not-exist.spec.json'), '--out', neverOut], {
      encoding: 'utf8',
      timeout: 15000,
    });
    if (res.status === 0) fails.push('렌더러 CLI fail-closed: 존재하지 않는 spec에서 exit 0을 반환했습니다.');
    else if (fs.existsSync(neverOut)) fails.push('렌더러 CLI fail-closed: 실패했는데 출력 HTML이 생성되었습니다.');
    else okLines.push(`OK router: render-lesson CLI fail-closed exit=${res.status} out_absent=true`);
  } catch (e) {
    fails.push(`렌더러 CLI fail-closed 확인 실패: ${e.message}`);
  }

  // 샘플 spec으로 렌더러 CLI 성공/실패 최소 점검 (출력은 스크래치에만)
  const stSample = samples.get('state_transition');
  if (stSample) {
    const specPath = path.join(EXAMPLE_DIR, 'state_transition.spec.json');
    const outPath = path.join(SCRATCH_DIR, 'cli-render-check.html');
    try {
      const res = spawnSync(process.execPath, [RENDER_SCRIPT, '--spec', specPath, '--out', outPath], {
        encoding: 'utf8',
        timeout: 15000,
      });
      if (res.status !== 0) fails.push(`렌더러 CLI 샘플 렌더 실패: exit=${res.status} ${String(res.stderr || '').trim()}`);
      else if (!fs.existsSync(outPath)) fails.push('렌더러 CLI 샘플 렌더: 출력 HTML이 없습니다.');
      else {
        const html = readText(outPath);
        if (!html.includes(`data-lesson-id="${stSample.lessonId}"`)) fails.push('렌더러 CLI 샘플 렌더: data-lesson-id 불일치');
        else okLines.push(`OK router: render-lesson CLI render format=state_transition bytes=${Buffer.byteLength(html, 'utf8')}`);
      }
    } catch (e) {
      fails.push(`렌더러 CLI 샘플 렌더 확인 실패: ${e.message}`);
    }
  }

  return { fails, okLines };
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

function main() {
  const argv = process.argv.slice(2);
  const wantSchema = argv.includes('--schema');
  const wantRouter = argv.includes('--router');
  if (argv.includes('--help') || argv.includes('-h')) {
    console.log('Usage: node check-visual.mjs --schema | --router | --schema --router');
    process.exit(0);
  }
  if (!wantSchema && !wantRouter) {
    console.error('ERROR: specify --schema and/or --router');
    process.exit(2);
  }
  let failed = false;
  if (wantSchema) {
    const r = runSchema();
    for (const line of r.okLines) console.log(line);
    for (const line of r.fails) console.log(`FAIL ${line}`);
    if (r.fails.length > 0) failed = true;
    else console.log('OK schema: checks passed');
  }
  if (wantRouter) {
    const r = runRouter();
    for (const line of r.okLines) console.log(line);
    for (const line of r.fails) console.log(`FAIL ${line}`);
    if (r.fails.length > 0) failed = true;
    else console.log('OK router: checks passed');
  }
  console.log(`CHECKS schema=${wantSchema ? 'on' : 'off'} router=${wantRouter ? 'on' : 'off'}`);
  if (failed) {
    console.log('RESULT: FAIL');
    console.log('EXIT=1');
    process.exit(1);
  }
  console.log('RESULT: PASS');
  console.log('EXIT=0');
  process.exit(0);
}

main();
