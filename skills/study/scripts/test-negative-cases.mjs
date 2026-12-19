#!/usr/bin/env node
// study 음성 테스트 (falsification tests, iw07b)
// Runs NEG-01..NEG-08 and NEG-EDU-01..09 against temporary copies only.
// Never modifies the real skills/study, vendor/edulab, or topic folders.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL, fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SKILL_ROOT = path.resolve(__dirname, '..');
const REPO_ROOT = path.resolve(SKILL_ROOT, '..', '..');
const STATE_ROOT = path.join(REPO_ROOT, '.opencode', 'state', 'verifier-team-study-visual-impl-r1');
const SCRATCH_ROOT = path.join(STATE_ROOT, 'iw07b', 'negative-cases');
const DEFAULT_LOGS_DIR = path.join(STATE_ROOT, 'logs');

function parseArgs(argv) {
  const out = { logsDir: DEFAULT_LOGS_DIR, runId: null, keep: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--logs-dir' || a === '--run-id') {
      const v = argv[i + 1];
      if (!v || v.startsWith('--')) throw new Error(`missing value for ${a}`);
      i++;
      if (a === '--logs-dir') out.logsDir = v;
      else out.runId = v;
    } else if (a === '--keep') out.keep = true;
    else if (a === '--help' || a === '-h') out.help = true;
    else throw new Error(`unknown option: ${a}`);
  }
  return out;
}

function run(cmd, args, opts = {}) {
  const res = spawnSync(cmd, args, {
    encoding: 'utf8',
    windowsHide: true,
    timeout: opts.timeout || 180000,
    maxBuffer: 64 * 1024 * 1024,
    cwd: opts.cwd || REPO_ROOT,
    env: opts.env || process.env,
  });
  const output = `${res.stdout || ''}${res.stderr || ''}`;
  const status = res.status === null || res.status === undefined ? 1 : res.status;
  return { status, output, error: res.error || null };
}
function runNode(script, args, opts = {}) {
  return run(process.execPath, [script, ...args], opts);
}
function copySkill(caseId) {
  const caseRoot = path.join(SCRATCH_ROOT, caseId);
  fs.rmSync(caseRoot, { recursive: true, force: true });
  const dest = path.join(caseRoot, 'skills', 'study');
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.cpSync(SKILL_ROOT, dest, { recursive: true });
  return { caseRoot, skillRoot: dest };
}
function cleanup(caseRoot, keep) {
  if (keep) return;
  try { fs.rmSync(caseRoot, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 }); } catch { /* ignore */ }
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

function buildLog({ runId, cmd, results, undetected, pass }) {
  const lines = [
    'E2E_ID=negative-cases',
    `RUN_ID=${runId}`,
    `CMD=${cmd}`,
    `TIMESTAMP=${new Date().toISOString()}`,
  ];
  for (const r of results) {
    lines.push(`NEG_CASE ${r.id} ${r.detected ? 'EXPECTED_FAIL_OBSERVED' : 'UNDETECTED'} exit=${r.status} evidence=${r.evidence}`);
    lines.push(`ASSERTION ${r.id}_EXPECTED_FAIL_OBSERVED ${r.detected ? 'PASS' : 'FAIL'}`);
  }
  lines.push(`ASSERTION negative_cases_detected_all ${undetected === 0 ? 'PASS' : 'FAIL'}`);
  lines.push(`ASSERTION undetected_cases_0 ${undetected === 0 ? 'PASS' : 'FAIL'}`);
  lines.push(`ASSERTION negative_cases_exit_zero ${pass ? 'PASS' : 'FAIL'}`);
  lines.push(`UNDETECTED=${undetected}`);
  lines.push(`EXIT_CODE=${pass ? 0 : 1}`);
  lines.push(`FAIL ${pass ? 0 : Math.max(1, undetected)}`);
  lines.push('SKIP 0');
  lines.push(`RESULT=${pass ? 'PASS' : 'FAIL'}`);
  return `${lines.join('\n')}\n`;
}

async function main() {
  let args;
  try { args = parseArgs(process.argv.slice(2)); }
  catch (e) { console.error(`ERROR E_ARGS: ${e.message}`); process.exit(2); }
  if (args.help) {
    console.log('usage: node skills/study/scripts/test-negative-cases.mjs [--logs-dir <dir>] [--run-id <id>] [--keep]');
    process.exit(0);
  }
  const runId = args.runId || process.env.STUDY_RUN_ID || 'local-negative';
  const logsDir = path.resolve(process.cwd(), args.logsDir);
  fs.mkdirSync(SCRATCH_ROOT, { recursive: true });

  const results = [];
  const record = (id, detected, status, evidence) => {
    results.push({ id, detected: !!detected, status, evidence: String(evidence).replace(/\s+/g, ' ').slice(0, 220) });
  };

  // NEG-01: answer key answer/explanation string injected into problem HTML template
  {
    const { caseRoot, skillRoot } = copySkill('NEG-01');
    const template = path.join(skillRoot, 'assets', 'lesson-template.html');
    fs.appendFileSync(template, '\n<div hidden>필드 빈 자리가 없으면 몬스터를 놓을 수 없습니다. LEAK_CHOICE_EXPLAIN_7c1f</div>\n', 'utf8');
    const r = runNode(path.join(skillRoot, 'scripts', 'test-answer-flow.mjs'), [], { cwd: caseRoot });
    const detected = r.status !== 0 && /ANSWER_LEAK_DETECTED/.test(r.output) && /problem_html_answer_free FAIL/.test(r.output);
    record('NEG-01', detected, r.status, detected ? 'ANSWER_LEAK_DETECTED + problem_html_answer_free FAIL' : r.output.slice(-300));
    cleanup(caseRoot, args.keep);
  }

  // NEG-02: explanation steps do not change visual scene state
  {
    const { caseRoot, skillRoot } = copySkill('NEG-02');
    const script = path.join(skillRoot, 'scripts', 'check-lesson.mjs');
    let src = fs.readFileSync(script, 'utf8');
    const before = src;
    src = src.replace("patch: [{ target: 'var:fieldSlots', value: 1 }],", "patch: [{ target: 'var:fieldSlots', value: 0 }],");
    src = src.replace("patch: [{ target: 'var:fieldSlots', value: 0 }],\n      },", "patch: [{ target: 'var:fieldSlots', value: 0 }],\n      },");
    if (src === before) src = src.replace("title: '자리 확보'", "title: '자리 확보'");
    fs.writeFileSync(script, src, 'utf8');
    const r = runNode(script, [], { cwd: caseRoot });
    const detected = r.status !== 0 && /ASSERTION step_changes_scene_state FAIL|E_STEP_NO_STATE_CHANGE/.test(r.output);
    record('NEG-02', detected, r.status, detected ? 'step_changes_scene_state FAIL detected' : r.output.slice(-300));
    cleanup(caseRoot, args.keep);
  }

  // NEG-03: wrong widget format for process structure
  {
    const { caseRoot, skillRoot } = copySkill('NEG-03');
    const specPath = path.join(skillRoot, 'examples', 'visual', 'process.spec.json');
    const spec = JSON.parse(fs.readFileSync(specPath, 'utf8'));
    spec.widgets = [{ id: 'w1', type: 'state-board', region: 'scene', label: 'wrong widget', bind: {}, props: {} }];
    fs.writeFileSync(specPath, JSON.stringify(spec, null, 2) + '\n', 'utf8');
    const r = runNode(path.join(skillRoot, 'scripts', 'check-visual.mjs'), ['--router'], { cwd: caseRoot });
    const detected = r.status !== 0 && /E_ROUTER_PRIMARY_WIDGET_MISSING|E_ROUTER_WIDGET_MISMATCH|E_ROUTER_UNSUPPORTED_STRUCTURE/.test(r.output);
    const code = (r.output.match(/E_ROUTER_(?:PRIMARY_WIDGET_MISSING|WIDGET_MISMATCH|UNSUPPORTED_STRUCTURE)/) || ['none'])[0];
    record('NEG-03', detected, r.status, detected ? `router error ${code}` : r.output.slice(-300));
    cleanup(caseRoot, args.keep);
  }

  // NEG-04: generated HTML calls external CDN/network
  {
    const { caseRoot, skillRoot } = copySkill('NEG-04');
    const script = path.join(skillRoot, 'scripts', 'check-lesson.mjs');
    const oldLine = '  const html = renderLessonHtml(spec);';
    let src = fs.readFileSync(script, 'utf8');
    if (!src.includes(oldLine)) throw new Error('NEG-04 fixture anchor not found');
    const injected = "  const html = renderLessonHtml(spec).replace(/<meta http-equiv=\"Content-Security-Policy\"[^>]*>/i, '').replace('</body>', '<script>window.addEventListener(\"load\",function(){var s=document.createElement(\"script\");s.src=\"https://cdn.jsdelivr.net/npm/nonexistent@1.0.0/x.js\";document.body.appendChild(s);});</script></body>');";
    src = src.replace(oldLine, injected);
    fs.writeFileSync(script, src, 'utf8');
    const r = runNode(script, [], { cwd: caseRoot });
    const detected = r.status !== 0 && /ASSERTION external_requests_zero FAIL/.test(r.output) && /cdn\.jsdelivr\.net/.test(r.output);
    record('NEG-04', detected, r.status, detected ? 'external_requests_zero FAIL with recorded request' : r.output.slice(-300));
    cleanup(caseRoot, args.keep);
  }

  // NEG-05: API key string included in a study file
  {
    const caseRoot = path.join(SCRATCH_ROOT, 'NEG-05');
    fs.rmSync(caseRoot, { recursive: true, force: true });
    const root = path.join(caseRoot, 'root');
    fs.mkdirSync(root, { recursive: true });
    const keyName = ['GL', 'M_API_KEY'].join('');
    fs.writeFileSync(path.join(root, 'bad.md'), `token: ${keyName}\n`, 'utf8');
    const r = runNode(path.join(SKILL_ROOT, 'scripts', 'check-skill.mjs'), ['--no-keys', '--root', root]);
    const detected = r.status !== 0 && /PROHIBITED_REF/.test(r.output) && /api_keys_zero FAIL/.test(r.output);
    record('NEG-05', detected, r.status, detected ? 'PROHIBITED_REF + api_keys_zero FAIL' : r.output.slice(-300));
    cleanup(caseRoot, args.keep);
  }

  // NEG-06: answer submission does not create answers/*.json
  {
    const { caseRoot, skillRoot } = copySkill('NEG-06');
    const uiScript = path.join(skillRoot, 'scripts', 'study-ui.mjs');
    const anchor = 'function writeAnswerFile(answersDir, baseId, recordBase) {';
    let src = fs.readFileSync(uiScript, 'utf8');
    if (!src.includes(anchor)) throw new Error('NEG-06 fixture anchor not found');
    src = src.replace(anchor, `${anchor}\n  return { submissionId: baseId, file: \`\${baseId}.json\`, finalPath: path.join(answersDir, \`\${baseId}.json\`), record: { ...recordBase, submissionId: baseId } };`);
    fs.writeFileSync(uiScript, src, 'utf8');
    const r = runNode(path.join(skillRoot, 'scripts', 'test-answer-flow.mjs'), [], { cwd: caseRoot });
    const studyHome = path.join(caseRoot, '.opencode', 'state', 'verifier-team-study-visual-impl-r1', 'iw07a', 'test-answer-flow', 'study-home');
    const createdAnswers = walkFiles(studyHome).filter((f) => /[\\/]answers[\\/].*\.json$/i.test(f));
    const detected = r.status !== 0 && /answers_json_created FAIL/.test(r.output) && createdAnswers.length === 0;
    record('NEG-06', detected, r.status, detected ? 'answers_json_created FAIL and answer file absent' : r.output.slice(-300));
    cleanup(caseRoot, args.keep);
  }

  // NEG-07: edulab prohibited refs and subcases NEG-EDU-01..09
  const edu = [];
  const eduRecord = (id, detected, status, evidence) => {
    edu.push({ id, detected: !!detected, status, evidence: String(evidence).replace(/\s+/g, ' ').slice(0, 180) });
  };
  // EDU-01 prohibited reference
  {
    const { caseRoot, skillRoot } = copySkill('NEG-EDU-01');
    fs.appendFileSync(path.join(skillRoot, 'vendor', 'edulab', 'skills', 'edu-math-book', 'SKILL.md'), `\n${['GL', 'M_API_KEY'].join('')}\n`, 'utf8');
    const r = runNode(path.join(SKILL_ROOT, 'scripts', 'check-skill.mjs'), ['--edulab', '--root', skillRoot]);
    const ok = r.status !== 0 && /PROHIBITED_REF/.test(r.output) && /E_EDULAB_PROHIBITED_REF/.test(r.output);
    eduRecord('NEG-EDU-01', ok, r.status, ok ? 'PROHIBITED_REF + E_EDULAB_PROHIBITED_REF' : r.output.slice(-200));
    cleanup(caseRoot, args.keep);
  }
  // EDU-02 vendor byte tamper
  {
    const { caseRoot, skillRoot } = copySkill('NEG-EDU-02');
    fs.appendFileSync(path.join(skillRoot, 'vendor', 'edulab', 'LICENSE'), ' ', 'utf8');
    const r = runNode(path.join(SKILL_ROOT, 'scripts', 'check-skill.mjs'), ['--edulab', '--root', skillRoot]);
    const ok = r.status !== 0 && /E_EDULAB_VENDOR_INTEGRITY/.test(r.output) && /hash mismatch/.test(r.output);
    eduRecord('NEG-EDU-02', ok, r.status, ok ? 'E_EDULAB_VENDOR_INTEGRITY hash mismatch' : r.output.slice(-200));
    cleanup(caseRoot, args.keep);
  }
  // EDU-03 UPSTREAM commit changed
  {
    const { caseRoot, skillRoot } = copySkill('NEG-EDU-03');
    const upstream = path.join(skillRoot, 'vendor', 'edulab', 'UPSTREAM.md');
    let src = fs.readFileSync(upstream, 'utf8');
    src = src.replace(/^upstream_commit: .*$/m, 'upstream_commit: 0000000000000000000000000000000000000000');
    fs.writeFileSync(upstream, src, 'utf8');
    const r = runNode(path.join(SKILL_ROOT, 'scripts', 'check-skill.mjs'), ['--edulab', '--root', skillRoot]);
    const ok = r.status !== 0 && /E_EDULAB_LICENSE_UPSTREAM/.test(r.output) && /upstream_commit/.test(r.output);
    eduRecord('NEG-EDU-03', ok, r.status, ok ? 'E_EDULAB_LICENSE_UPSTREAM upstream_commit mismatch' : r.output.slice(-200));
    cleanup(caseRoot, args.keep);
  }
  // EDU-04 excluded file added under video lesson
  {
    const { caseRoot, skillRoot } = copySkill('NEG-EDU-04');
    const dir = path.join(skillRoot, 'vendor', 'edulab', 'skills', 'edu-math-video', 'lesson', 'scripts');
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'tts.mjs'), '// prohibited file\n', 'utf8');
    const r = runNode(path.join(SKILL_ROOT, 'scripts', 'check-skill.mjs'), ['--edulab', '--root', skillRoot]);
    const ok = r.status !== 0 && /E_EDULAB_PROHIBITED_REF/.test(r.output) && /PROHIBITED_REF/.test(r.output);
    eduRecord('NEG-EDU-04', ok, r.status, ok ? 'E_EDULAB_PROHIBITED_REF excluded file' : r.output.slice(-200));
    cleanup(caseRoot, args.keep);
  }
  // EDU-05 external CDN URL in output validator
  {
    const offlineMod = await import(pathToFileURL(path.join(SKILL_ROOT, 'modules', 'edulab', 'adapters', 'offline.mjs')).href);
    const html = '<!doctype html><html><head><title>x</title></head><body><script src="https://cdn.jsdelivr.net/npm/x.js"></script></body></html>';
    const v = offlineMod.validateOutputHtml(html);
    const ok = v.ok === false && v.errors.some((e) => e.code === 'E_EDULAB_EXTERNAL_RESOURCE') && v.externalResourceRefs > 0;
    eduRecord('NEG-EDU-05', ok, 0, ok ? `E_EDULAB_EXTERNAL_RESOURCE refs=${v.externalResourceRefs}` : JSON.stringify(v).slice(-200));
  }
  // EDU-06 chem module directory removed
  {
    const { caseRoot, skillRoot } = copySkill('NEG-EDU-06');
    fs.rmSync(path.join(skillRoot, 'vendor', 'edulab', 'skills', 'edu-chem-reaction'), { recursive: true, force: true });
    const r = runNode(path.join(SKILL_ROOT, 'scripts', 'check-skill.mjs'), ['--edulab', '--root', skillRoot]);
    const ok = r.status !== 0 && /FIVE_MODULES_MISSING/.test(r.output);
    eduRecord('NEG-EDU-06', ok, r.status, ok ? 'FIVE_MODULES_MISSING' : r.output.slice(-200));
    cleanup(caseRoot, args.keep);
  }
  // EDU-07 OFFLINE_ASSETS TBD
  {
    const { caseRoot, skillRoot } = copySkill('NEG-EDU-07');
    const p = path.join(skillRoot, 'modules', 'edulab', 'adapters', 'offline-assets', 'OFFLINE_ASSETS.json');
    const manifest = JSON.parse(fs.readFileSync(p, 'utf8'));
    manifest.assets[0].version = 'TBD';
    fs.writeFileSync(p, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
    const outDir = path.join(caseRoot, 'out');
    const r = runNode(path.join(skillRoot, 'scripts', 'check-edulab-smoke.mjs'), ['--root', skillRoot, '--out', outDir, '--only', 'video-preview'], { cwd: caseRoot });
    const ok = r.status !== 0 && /E_EDULAB_OFFLINE_ASSET/.test(r.output);
    eduRecord('NEG-EDU-07', ok, r.status, ok ? 'E_EDULAB_OFFLINE_ASSET' : r.output.slice(-200));
    cleanup(caseRoot, args.keep);
  }
  // EDU-08 lesson.json meta.tts excluded field
  {
    const caseRoot = path.join(SCRATCH_ROOT, 'NEG-EDU-08');
    fs.rmSync(caseRoot, { recursive: true, force: true });
    const lesson = JSON.parse(fs.readFileSync(path.join(SKILL_ROOT, 'vendor', 'edulab', 'skills', 'edu-math-video', 'lesson', 'examples', 'prism-de', 'lesson.json'), 'utf8'));
    lesson.meta.tts = 'doubao';
    const lessonPath = path.join(caseRoot, 'lesson.json');
    fs.mkdirSync(caseRoot, { recursive: true });
    fs.writeFileSync(lessonPath, JSON.stringify(lesson, null, 2) + '\n', 'utf8');
    const outDir = path.join(caseRoot, 'out');
    const mod = await import(pathToFileURL(path.join(SKILL_ROOT, 'modules', 'edulab', 'adapters', 'index.mjs')).href);
    let code = 'none';
    try {
      await mod.render({ moduleId: 'video-preview', root: SKILL_ROOT, inputPath: lessonPath, outPath: path.join(outDir, 'preview.html'), allowedRoot: outDir });
    } catch (e) {
      code = e && e.code ? e.code : 'error';
    }
    const ok = code === 'E_EDULAB_EXCLUDED_FIELD' && !fs.existsSync(path.join(outDir, 'preview.html'));
    eduRecord('NEG-EDU-08', ok, 0, ok ? 'E_EDULAB_EXCLUDED_FIELD (no output)' : `code=${code}`);
    cleanup(caseRoot, args.keep);
  }
  // EDU-09 Python unavailable in preflight PATH
  {
    const caseRoot = path.join(SCRATCH_ROOT, 'NEG-EDU-09');
    fs.rmSync(caseRoot, { recursive: true, force: true });
    const emptyPath = path.join(caseRoot, 'empty-path');
    const outDir = path.join(caseRoot, 'out');
    fs.mkdirSync(emptyPath, { recursive: true });
    const env = { ...process.env, PATH: emptyPath, Path: emptyPath };
    delete env.EDULAB_PYTHON;
    const r = runNode(path.join(SKILL_ROOT, 'scripts', 'check-edulab-smoke.mjs'), ['--out', outDir, '--only', 'video-preview'], { cwd: caseRoot, env, timeout: 120000 });
    const ok = r.status !== 0 && /E_EDULAB_DEP_MISSING/.test(r.output);
    eduRecord('NEG-EDU-09', ok, r.status, ok ? 'E_EDULAB_DEP_MISSING (preflight, no install attempt)' : r.output.slice(-200));
    cleanup(caseRoot, args.keep);
  }
  const allEduOk = edu.every((e) => e.detected);
  record('NEG-07', allEduOk, allEduOk ? 1 : 0, allEduOk ? `all subcases detected (${edu.filter((e) => e.detected).length}/${edu.length})` : edu.filter((e) => !e.detected).map((e) => e.id).join(','));

  // NEG-08: coverage missing R-ID E2E coverage / empty assertion mapping
  {
    const caseRoot = path.join(SCRATCH_ROOT, 'NEG-08');
    fs.rmSync(caseRoot, { recursive: true, force: true });
    fs.mkdirSync(caseRoot, { recursive: true });
    const rtmPath = path.join(REPO_ROOT, 'docs', 'design', 'study-visual-modules', 'requirements-traceability.json');
    const rtm = JSON.parse(fs.readFileSync(rtmPath, 'utf8'));
    const rtmRemove = JSON.parse(JSON.stringify(rtm));
    rtmRemove.requirements = rtmRemove.requirements.filter((r) => r.id !== 'R7');
    const p1 = path.join(caseRoot, 'rtm-missing-r7.json');
    fs.writeFileSync(p1, JSON.stringify(rtmRemove, null, 2) + '\n', 'utf8');
    const r1 = runNode(path.join(SKILL_ROOT, 'scripts', 'check-requirement-coverage.mjs'), [
      '--rtm', p1, '--logs-dir', logsDir, '--log', path.join(caseRoot, 'coverage-missing-r7.log'),
    ], { cwd: REPO_ROOT });
    const ok1 = r1.status !== 0 && /COVERAGE_R_MISSING/.test(r1.output) && /UNCOVERED=[1-9]/.test(r1.output);

    const rtmEmpty = JSON.parse(JSON.stringify(rtm));
    const r7 = rtmEmpty.requirements.find((r) => r.id === 'R7');
    if (r7 && r7.verification && r7.verification.e2e_mappings && r7.verification.e2e_mappings[0]) {
      r7.verification.e2e_mappings[0].assertions = [];
    }
    const p2 = path.join(caseRoot, 'rtm-empty-assertions.json');
    fs.writeFileSync(p2, JSON.stringify(rtmEmpty, null, 2) + '\n', 'utf8');
    const r2 = runNode(path.join(SKILL_ROOT, 'scripts', 'check-requirement-coverage.mjs'), [
      '--rtm', p2, '--logs-dir', logsDir, '--log', path.join(caseRoot, 'coverage-empty-assertions.log'),
    ], { cwd: REPO_ROOT });
    const ok2 = r2.status !== 0 && (/ASSERTION_GAPS=[1-9]/.test(r2.output) || /COVERAGE_ASSERTION_UNLINKED/.test(r2.output));
    const ok = ok1 && ok2;
    record('NEG-08', ok, ok ? 1 : 0, ok
      ? 'missing R-ID -> COVERAGE_R_MISSING/UNCOVERED; empty assertions -> ASSERTION_GAPS'
      : `removeR7=${ok1} emptyAssertions=${ok2} :: ${(r1.output + r2.output).slice(-260)}`);
    cleanup(caseRoot, args.keep);
  }

  const detectedCount = results.filter((r) => r.detected).length;
  const undetected = results.filter((r) => !r.detected).length;
  const pass = undetected === 0 && results.length === 8;
  const cmd = `node skills/study/scripts/test-negative-cases.mjs ${process.argv.slice(2).join(' ')}`.trim();
  const logText = buildLog({ runId, cmd, results, undetected, pass });
  fs.mkdirSync(logsDir, { recursive: true });
  fs.writeFileSync(path.join(logsDir, 'negative-cases.log'), logText, 'utf8');
  // Also include subcase summary in stderr/stdout (not in required log assertions)
  process.stdout.write(logText);
  for (const e of edu) process.stdout.write(`NEG_EDU_SUBCASE ${e.id} ${e.detected ? 'EXPECTED_FAIL_OBSERVED' : 'UNDETECTED'} exit=${e.status} ${e.evidence}\n`);
  process.stdout.write(`DETECTED=${detectedCount}/${results.length} UNDETECTED=${undetected}\n`);
  process.exit(pass ? 0 : 1);
}

main().catch((e) => {
  console.error(`ERROR ${e && e.stack ? e.stack : String(e)}`);
  process.exit(1);
});
