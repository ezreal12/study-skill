#!/usr/bin/env node
// study 요구사항 커버리지 감사 (iw07b)
// Node built-in modules only. Validates R1-R15 mappings, raw logs, assertions,
// skip-as-pass, stale/unexecuted logs, and writes coverage-audit.log.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..', '..', '..');

const DEFAULT_RTM = path.join(REPO_ROOT, 'docs', 'design', 'study-visual-modules', 'requirements-traceability.json');
const DEFAULT_LOGS_DIR = path.join(REPO_ROOT, '.opencode', 'state', 'verifier-team-study-visual-impl-r1', 'logs');

function parseArgs(argv) {
  const out = { rtm: DEFAULT_RTM, logsDir: DEFAULT_LOGS_DIR, log: null, runId: null, plan: null, requirements: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (['--rtm', '--logs-dir', '--log', '--run-id', '--plan', '--requirements'].includes(a)) {
      const v = argv[i + 1];
      if (!v || v.startsWith('--')) throw new Error(`missing value for ${a}`);
      i++;
      if (a === '--rtm') out.rtm = v;
      else if (a === '--logs-dir') out.logsDir = v;
      else if (a === '--log') out.log = v;
      else if (a === '--run-id') out.runId = v;
      else if (a === '--plan') out.plan = v;
      else if (a === '--requirements') out.requirements = v;
    } else if (a === '--help' || a === '-h') out.help = true;
    else throw new Error(`unknown option: ${a}`);
  }
  return out;
}

const readText = (p) => fs.readFileSync(p, 'utf8');
const readJson = (p) => JSON.parse(readText(p));
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const normRel = (p) => String(p || '').replace(/\\/g, '/');
const replaceRunToken = (p, runReplacement) => (p ? String(p).replace(/<run>/g, runReplacement) : p);
const resolvePathMaybe = (p) => (p ? (path.isAbsolute(p) ? p : path.resolve(REPO_ROOT, p)) : p);

function parseRunIds(text) {
  const out = [];
  for (const line of text.split(/\r?\n/)) {
    const m = /^RUN_ID=(.+)$/.exec(line);
    if (m) out.push(m[1].trim());
  }
  return out;
}
function parseField(text, name) {
  const m = new RegExp(`^${escapeRe(name)}=(.*)$`, 'm').exec(text);
  return m ? m[1].trim() : null;
}
function hasAssertionPass(text, id) {
  const esc = escapeRe(id);
  const lines = text.split(/\r?\n/);
  const reAssert = new RegExp(`^ASSERTION\\s+${esc}\\s+PASS(?:\\s|$)`);
  const reEq = new RegExp(`^${esc}\\s*=\\s*PASS\\b`);
  const reColon = new RegExp(`^${esc}\\s*:\\s*PASS\\b`);
  const reWord = new RegExp(`^${esc}\\b.*\\bPASS\\b`);
  for (const line of lines) {
    if (reAssert.test(line) || reEq.test(line) || reColon.test(line) || reWord.test(line)) return true;
  }
  return false;
}
function hasSkipMarker(text) {
  for (const line of text.split(/\r?\n/)) {
    if (/^\s*SKIP\s+(?!0\b)\d+/i.test(line)) return `skip_count:${line.trim()}`;
    if (/^\s*SKIPPED\b/i.test(line)) return line.trim();
    if (/^\s*TIMEOUT\b/i.test(line)) return line.trim();
    if (/^\s*RESULT=.*SKIP/i.test(line)) return line.trim();
  }
  return null;
}
function extractPlanIds(text) {
  const ids = new Set();
  for (const line of text.split(/\r?\n/)) {
    const m = /^\|\s*(R\d+)\s*\|/.exec(line);
    if (m) ids.add(m[1]);
  }
  return [...ids];
}
function extractRequirementsDocIds(text) {
  const ids = new Set();
  for (const line of text.split(/\r?\n/)) {
    const m = /^###\s+(R\d+)\b/.exec(line);
    if (m) ids.add(m[1]);
  }
  return [...ids];
}

function main() {
  let args;
  try { args = parseArgs(process.argv.slice(2)); }
  catch (e) { console.error(`ERROR E_ARGS: ${e.message}`); process.exit(2); }
  if (args.help) {
    console.log('usage: node skills/study/scripts/check-requirement-coverage.mjs --rtm <rtm.json> --logs-dir <logs-dir> [--log <coverage-audit.log>] [--run-id <id>] [--plan <plan.md>] [--requirements <00-requirements.md>]');
    process.exit(0);
  }

  const logsDir = path.resolve(process.cwd(), args.logsDir);
  const rtmPath = path.resolve(process.cwd(), args.rtm);
  const outLogPath = args.log ? path.resolve(process.cwd(), args.log) : path.join(logsDir, 'coverage-audit.log');
  // RTM log_path values look like `.opencode/state/<run>/logs/<id>.log`;
  // replace `<run>` with the run directory relative to `.opencode/state` (e.g. `verifier-team-...`),
  // never with a repo-relative path that would double-prefix `.opencode/state/`.
  const stateRoot = path.join(REPO_ROOT, '.opencode', 'state');
  const logsParent = path.dirname(logsDir);
  let runReplacement = normRel(path.relative(stateRoot, logsParent));
  if (!runReplacement || runReplacement.startsWith('..') || path.isAbsolute(runReplacement)) runReplacement = path.basename(logsParent);

  const failures = [];
  const addFailure = (code, detail) => failures.push({ code, detail });
  let assertionTotal = 0;
  let assertionPass = 0;
  let assertionGaps = 0;
  let skippedAsPass = 0;
  let staleLogs = 0;
  let uncovered = 0;

  let rtm = null;
  try { rtm = readJson(rtmPath); }
  catch (e) { addFailure('COVERAGE_R_MISSING', `RTM parse failed: ${e.message}`); }
  if (!rtm || !Array.isArray(rtm.requirements)) {
    if (!failures.some((f) => f.code === 'COVERAGE_R_MISSING')) addFailure('COVERAGE_R_MISSING', 'RTM requirements[] missing');
  }

  const planPath = resolvePathMaybe(args.plan || (rtm && rtm.source_plan) || 'docs/design/study-visual-modules/00-plan.md');
  const reqDocPath = resolvePathMaybe(args.requirements || (rtm && rtm.requirements_doc) || 'docs/design/study-visual-modules/00-requirements.md');
  let requiredIds = [];
  if (fs.existsSync(planPath)) requiredIds = extractPlanIds(readText(planPath));
  else addFailure('COVERAGE_ID_MISMATCH', `plan document missing: ${planPath}`);
  if (fs.existsSync(reqDocPath)) {
    const docIds = extractRequirementsDocIds(readText(reqDocPath));
    const a = [...requiredIds].sort().join(',');
    const b = [...docIds].sort().join(',');
    if (requiredIds.length > 0 && a !== b) addFailure('COVERAGE_ID_MISMATCH', `R-ID mismatch plan=[${a}] requirements_doc=[${b}]`);
  } else addFailure('COVERAGE_ID_MISMATCH', `requirements doc missing: ${reqDocPath}`);
  const expectedIdSet = new Set(requiredIds.length > 0 ? requiredIds : Array.from({ length: 15 }, (_, i) => `R${i + 1}`));

  const requirements = rtm && Array.isArray(rtm.requirements) ? rtm.requirements : [];
  const seenR = new Set();
  for (const req of requirements) {
    const id = req && req.id;
    if (!id) addFailure('COVERAGE_R_MISSING', 'requirement entry missing id');
    else if (seenR.has(id)) { addFailure('COVERAGE_R_MISSING', `duplicate R-ID in RTM: ${id}`); uncovered++; }
    else seenR.add(id);
  }
  for (const id of expectedIdSet) {
    if (!seenR.has(id)) { addFailure('COVERAGE_R_MISSING', `R-ID missing in RTM: ${id}`); uncovered++; }
  }
  for (const id of seenR) {
    if (!expectedIdSet.has(id)) addFailure('COVERAGE_ID_MISMATCH', `R-ID not in plan/requirements doc: ${id}`);
  }

  const catalog = new Map();
  for (const e of (rtm && Array.isArray(rtm.e2e_catalog) ? rtm.e2e_catalog : [])) if (e && e.id) catalog.set(e.id, e);
  const audits = new Map();
  for (const a of (rtm && Array.isArray(rtm.audit_checks) ? rtm.audit_checks : [])) if (a && a.id) audits.set(a.id, a);

  const logCache = new Map();
  const readLog = (abs) => {
    if (logCache.has(abs)) return logCache.get(abs);
    let entry;
    if (!fs.existsSync(abs)) entry = { exists: false, text: '', error: 'missing' };
    else {
      const st = fs.statSync(abs);
      if (!st.isFile() || st.size === 0) entry = { exists: true, text: '', error: 'empty' };
      else {
        try { entry = { exists: true, text: readText(abs), error: null, mtimeMs: st.mtimeMs }; }
        catch (e) { entry = { exists: true, text: '', error: `unreadable: ${e.message}` }; }
      }
    }
    logCache.set(abs, entry);
    return entry;
  };

  let runId = args.runId || null;
  if (!runId) {
    const seen = new Map();
    for (const e of catalog.values()) {
      const abs = resolvePathMaybe(replaceRunToken(e.log_path || `.opencode/state/<run>/logs/${e.id}.log`, runReplacement));
      const entry = readLog(abs);
      if (!entry.exists || entry.error) continue;
      for (const rid of parseRunIds(entry.text)) seen.set(rid, (seen.get(rid) || 0) + 1);
    }
    if (seen.size === 1) runId = [...seen.keys()][0];
    else if (seen.size > 1) {
      addFailure('COVERAGE_UNEXECUTED_PASS', `mixed RUN_ID values across logs: ${[...seen.keys()].join(',')}`);
      runId = [...seen.entries()].sort((a, b) => b[1] - a[1])[0][0];
    } else {
      addFailure('COVERAGE_UNEXECUTED_PASS', 'no RUN_ID found in E2E logs');
      runId = 'unknown';
    }
  }

  const validateLog = (id, abs, expectedKind) => {
    const entry = readLog(abs);
    const res = { ok: true, text: entry.text || '', missing: false };
    if (!entry.exists || entry.error) {
      addFailure('COVERAGE_LOG_MISSING', `${id}: log ${entry.error}: ${normRel(path.relative(REPO_ROOT, abs))}`);
      res.ok = false; res.missing = true; return res;
    }
    const text = entry.text;
    const e2eId = parseField(text, 'E2E_ID');
    if (e2eId !== id) { addFailure('COVERAGE_E2E_FAIL', `${id}: E2E_ID mismatch (got ${e2eId || 'missing'})`); res.ok = false; }
    const logRun = parseField(text, 'RUN_ID');
    if (!logRun) { addFailure('COVERAGE_UNEXECUTED_PASS', `${id}: RUN_ID missing`); staleLogs++; res.ok = false; }
    else if (logRun !== runId) { addFailure('COVERAGE_UNEXECUTED_PASS', `${id}: stale/mismatched RUN_ID=${logRun} expected ${runId}`); staleLogs++; res.ok = false; }
    if (!parseField(text, 'CMD')) { addFailure('COVERAGE_UNEXECUTED_PASS', `${id}: CMD missing`); res.ok = false; }
    if (!parseField(text, 'TIMESTAMP') && typeof entry.mtimeMs !== 'number') { addFailure('COVERAGE_UNEXECUTED_PASS', `${id}: timestamp missing`); res.ok = false; }
    const exitCode = parseField(text, 'EXIT_CODE');
    const failMatch = /^FAIL\s+(\d+)\s*$/m.exec(text);
    const result = parseField(text, 'RESULT');
    const skipCountMatch = /^SKIP\s+(\d+)\s*$/m.exec(text);
    if (exitCode !== '0' || !failMatch || Number(failMatch[1]) !== 0 || result !== 'PASS') {
      addFailure('COVERAGE_E2E_FAIL', `${id}: EXIT_CODE=${exitCode || 'missing'} FAIL=${failMatch ? failMatch[1] : 'missing'} RESULT=${result || 'missing'}`);
      res.ok = false;
    }
    if (skipCountMatch && Number(skipCountMatch[1]) > 0) {
      addFailure('COVERAGE_SKIP_AS_PASS', `${id}: SKIP ${skipCountMatch[1]}`);
      skippedAsPass++; res.ok = false;
    }
    const marker = hasSkipMarker(text);
    if (marker) { addFailure('COVERAGE_SKIP_AS_PASS', `${id}: ${marker}`); skippedAsPass++; res.ok = false; }
    const rawSummary = /결과:\s*PASS\s*(\d+),\s*FAIL\s*(\d+)/.exec(text);
    if (rawSummary && Number(rawSummary[2]) !== 0) { addFailure('COVERAGE_E2E_FAIL', `${id}: raw scenario FAIL ${rawSummary[2]}`); res.ok = false; }
    if (expectedKind === 'e2e' && rawSummary && !text.includes('ASSERTION existing_e2e_exit_zero PASS') && id !== 'new-topic') {
      addFailure('COVERAGE_ASSERTION_UNLINKED', `${id}: missing normalized ASSERTION existing_e2e_exit_zero PASS`);
      res.ok = false;
    }
    return res;
  };

  let all14Ok = catalog.size === 14;
  if (catalog.size !== 14) addFailure('COVERAGE_ID_MISMATCH', `e2e_catalog count must be 14 (got ${catalog.size})`);
  for (const e of catalog.values()) {
    const abs = resolvePathMaybe(replaceRunToken(e.log_path || `.opencode/state/<run>/logs/${e.id}.log`, runReplacement));
    if (!validateLog(e.id, abs, 'e2e').ok) all14Ok = false;
  }

  const independentAudit = { status: 'PENDING', ok: true, detail: 'I15-audit.md not present yet (vI15 owns it)' };
  const coveredRequirements = new Set();
  const selfMappings = [];

  for (const req of requirements) {
    if (!req || !req.id) continue;
    const rid = req.id;
    const v = req.verification || {};
    const mappings = Array.isArray(v.e2e_mappings) ? v.e2e_mappings : [];
    let covered = true;
    let hasAnyLog = false;
    if (mappings.length === 0) {
      addFailure('COVERAGE_NO_E2E', `${rid}: no e2e_mappings`);
      addFailure('COVERAGE_STATIC_NOT_IN_E2E', `${rid}: static tests only, no E2E mapping`);
      covered = false;
    }
    for (const m of mappings) {
      const mid = m && m.e2e_id;
      if (!mid) { addFailure('COVERAGE_ID_MISMATCH', `${rid}: mapping missing e2e_id`); covered = false; continue; }
      const cat = catalog.get(mid);
      const aud = audits.get(mid);
      if (!cat && !aud) { addFailure('COVERAGE_ID_MISMATCH', `${rid}: unknown e2e_id ${mid}`); covered = false; continue; }
      const kind = aud ? aud.kind : 'e2e';
      if (kind === 'coverage-audit') {
        hasAnyLog = true;
        selfMappings.push({ rid, mid, assertions: Array.isArray(m.assertions) ? m.assertions : [] });
        continue;
      }
      if (kind === 'independent-audit') {
        const abs = resolvePathMaybe(replaceRunToken(m.log_path || aud.log_path, runReplacement));
        if (!fs.existsSync(abs)) {
          reqResultsPending.push({ rid, mid });
          hasAnyLog = true;
          continue;
        }
        const text = readText(abs);
        const firstLine = text.split(/\r?\n/)[0] || '';
        let indOk = firstLine.trim() === 'E2E_RESULT_AUDIT=PASS';
        for (const aid of (Array.isArray(m.assertions) ? m.assertions : [])) {
          assertionTotal++;
          if (hasAssertionPass(text, aid)) assertionPass++;
          else { assertionGaps++; indOk = false; addFailure('COVERAGE_ASSERTION_MISSING_IN_LOG', `${rid}/${mid}: assertion ${aid} absent`); }
        }
        if (!indOk) { addFailure('COVERAGE_E2E_FAIL', `${rid}/${mid}: independent audit not PASS`); covered = false; }
        hasAnyLog = hasAnyLog || indOk;
        independentAudit.status = indOk ? 'PASS' : 'FAIL';
        independentAudit.ok = indOk;
        independentAudit.detail = `I15-audit.md validated (firstLine=${firstLine.trim() || 'missing'})`;
        continue;
      }
      const logPathDef = m.log_path || (cat && cat.log_path) || (aud && aud.log_path);
      if (!logPathDef) { addFailure('COVERAGE_LOG_MISSING', `${rid}/${mid}: log_path missing`); covered = false; continue; }
      const abs = resolvePathMaybe(replaceRunToken(logPathDef, runReplacement));
      const lr = validateLog(mid, abs, kind === 'negative-suite' ? 'audit' : 'e2e');
      if (!lr.ok) covered = false;
      else hasAnyLog = true;
      const assertions = Array.isArray(m.assertions) ? m.assertions : [];
      if (assertions.length === 0) {
        assertionGaps++;
        addFailure('COVERAGE_ASSERTION_UNLINKED', `${rid}/${mid}: empty assertion mapping`);
        covered = false;
        continue;
      }
      for (const aid of assertions) {
        assertionTotal++;
        if (lr.ok && hasAssertionPass(lr.text, aid)) assertionPass++;
        else { assertionGaps++; addFailure('COVERAGE_ASSERTION_MISSING_IN_LOG', `${rid}/${mid}: ASSERTION ${aid} PASS absent`); covered = false; }
      }
    }
    if (!hasAnyLog && mappings.length > 0) covered = false;
    if (!covered) uncovered++;
    else coveredRequirements.add(rid);
  }

  const buildFlags = (assumeSelfCovered) => ({
    'UNCOVERED=0': assumeSelfCovered && uncovered === 0,
    'ASSERTION_GAPS=0': assertionGaps === 0,
    'SKIPPED_AS_PASS=0': skippedAsPass === 0,
    all_14_e2e_logs_exit_zero: all14Ok,
    each_rid_has_test_log_result: assumeSelfCovered && uncovered === 0,
    skip_not_counted_as_pass: skippedAsPass === 0,
    all_assertions_observed_pass: assertionGaps === 0,
  });
  let flags = buildFlags(true);
  let selfFailed = false;
  for (const sm of selfMappings) {
    for (const aid of sm.assertions) {
      assertionTotal++;
      const val = Object.prototype.hasOwnProperty.call(flags, aid) ? flags[aid] : false;
      if (val) assertionPass++;
      else {
        selfFailed = true;
        assertionGaps++;
        addFailure('COVERAGE_ASSERTION_MISSING_IN_LOG', `${sm.rid}/${sm.mid}: assertion ${aid} not true in coverage audit itself`);
      }
    }
  }
  if (uncovered > 0 || selfFailed) {
    const r14 = requirements.find((r) => r && r.id === 'R14');
    if (r14 && coveredRequirements.has('R14')) { coveredRequirements.delete('R14'); uncovered++; }
    flags = buildFlags(uncovered === 0);
  }
  const finalFlags = buildFlags(uncovered === 0 && assertionGaps === 0);
  const auditAssertionIds = (audits.get('coverage-audit') && Array.isArray(audits.get('coverage-audit').assertions))
    ? audits.get('coverage-audit').assertions
    : ['UNCOVERED=0', 'ASSERTION_GAPS=0', 'SKIPPED_AS_PASS=0', 'all_14_e2e_logs_exit_zero', 'each_rid_has_test_log_result', 'skip_not_counted_as_pass', 'all_assertions_observed_pass'];
  const auditAssertionValues = {};
  for (const aid of auditAssertionIds) auditAssertionValues[aid] = Object.prototype.hasOwnProperty.call(finalFlags, aid) ? finalFlags[aid] : false;
  const requirementsTotal = Math.max(requirements.length, expectedIdSet.size);
  const requirementsCovered = Math.max(0, requirementsTotal - uncovered);
  const pass = failures.length === 0 && uncovered === 0 && assertionGaps === 0 && skippedAsPass === 0 && staleLogs === 0 && Object.values(auditAssertionValues).every(Boolean);

  const cmd = `node skills/study/scripts/check-requirement-coverage.mjs ${process.argv.slice(2).join(' ')}`.trim();
  const now = new Date().toISOString();
  const lines = [
    'E2E_ID=coverage-audit',
    `RUN_ID=${runId}`,
    `CMD=${cmd}`,
    `TIMESTAMP=${now}`,
    `COVERAGE_AUDIT=${pass ? 'PASS' : 'FAIL'}`,
    `REQUIREMENTS_TOTAL=${requirementsTotal}`,
    `REQUIREMENTS_COVERED=${requirementsCovered}`,
    `ASSERTIONS_TOTAL=${assertionTotal}`,
    `ASSERTIONS_PASS=${assertionPass}`,
    `ASSERTION_GAPS=${assertionGaps}`,
    `UNCOVERED=${uncovered}`,
    `SKIPPED_AS_PASS=${skippedAsPass}`,
    `STALE_LOGS=${staleLogs}`,
    `ALL_14_E2E_LOGS_EXIT_ZERO=${all14Ok ? 'PASS' : 'FAIL'}`,
    `INDEPENDENT_AUDIT=${independentAudit.status}`,
    `independent_audit_status=${independentAudit.status}`,
    ...failures.map((f) => `FAILURE ${f.code} ${f.detail}`),
  ];
  for (const aid of auditAssertionIds) lines.push(`ASSERTION ${aid} ${auditAssertionValues[aid] ? 'PASS' : 'FAIL'}`);
  lines.push(`EXIT_CODE=${pass ? 0 : 1}`);
  lines.push(`FAIL ${pass ? 0 : Math.max(1, failures.length)}`);
  lines.push('SKIP 0');
  lines.push(`RESULT=${pass ? 'PASS' : 'FAIL'}`);
  const logText = `${lines.join('\n')}\n`;
  try {
    fs.mkdirSync(path.dirname(outLogPath), { recursive: true });
    fs.writeFileSync(outLogPath, logText, 'utf8');
  } catch (e) { console.error(`ERROR E_LOG: ${e.message}`); }
  process.stdout.write(logText);
  process.exit(pass ? 0 : 1);
}

const reqResultsPending = [];
main();
