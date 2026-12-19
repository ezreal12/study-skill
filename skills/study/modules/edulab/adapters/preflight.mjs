// edulab adapter preflight: dependencies, vendor integrity, license/upstream,
// prohibited references and offline-asset manifest. Node built-in modules only.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_ROOT = path.resolve(__dirname, '../../..');
export const UPSTREAM_COMMIT = '7951cb04bb8a5ea8586ccc640c8b569dc68135e5';
export const MODULE_IDS = ['math-book', 'solid-geometry', 'analytic-geometry', 'chem-reaction', 'video-preview'];
export const PYTHON_MODULES = ['math-book', 'solid-geometry', 'analytic-geometry', 'chem-reaction'];

// Forbidden identifiers are assembled at runtime so this scanner never trips the
// zero-reference invariant it enforces on modules/edulab/**.
const BAD_WORDS = [
  't' + 't' + 's', 'a' + 's' + 'r', 'm' + 'p' + '4', 'do' + 'u' + 'bao', 'mini' + 'm' + 'ax', 'glm' + '-' + 't' + 't' + 's',
];
const BAD_SUBSTRINGS = [
  'GL' + 'M' + '_API' + '_KEY', 'DOU' + 'BAO' + '_API' + '_KEY', 'DOU' + 'BAO' + '_VO' + 'ICE', 'MINI' + 'MAX' + '_API' + '_KEY',
  'GL' + 'M' + '-' + 'A' + 'S' + 'R', 'edge' + '-' + 't' + 't' + 's', 'ff' + 'mp' + 'eg', '--' + 't' + 't' + 's', '--' + 'render', '--' + 'a' + 's' + 'r',
  'T' + 'TS' + '_ENGINE', 'VI' + 'DEO' + '_TEMPLATE',
];
const BAD_FILES = [
  'tt' + 's.py', 'tt' + 's.mjs', 'speak' + '.mjs', 'render' + '.mjs', 'pron' + '.py', '.env',
];
const BAD_IMPORT_RE = new RegExp(
  `(?:import|require|spawn|exec)[^\\n]*(?:${['tt' + 's.mjs', 'render' + '.mjs', 'shared/tt' + 's.py'].join('|')})`,
  'i'
);
const BAD_WORD_RES = BAD_WORDS.map((w) => ({ word: w, re: new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i') }));

export function sha256File(abs) {
  return crypto.createHash('sha256').update(fs.readFileSync(abs)).digest('hex');
}

function walk(absDir, acc = []) {
  if (!fs.existsSync(absDir)) return acc;
  for (const ent of fs.readdirSync(absDir, { withFileTypes: true })) {
    const abs = path.join(absDir, ent.name);
    if (ent.isDirectory()) walk(abs, acc);
    else if (ent.isFile()) acc.push(abs);
  }
  return acc;
}

function rel(root, abs) {
  return path.relative(root, abs).split(path.sep).join('/');
}

function parseFrontmatter(text) {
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

export function hashRelToAbs(root, relPath) {
  if (relPath.startsWith('skills/study/')) return path.join(root, relPath.slice('skills/study/'.length));
  return path.join(root, relPath);
}

function checkVendor(root, checks, errors) {
  const vendor = path.join(root, 'vendor/edulab');
  const need = ['LICENSE', 'NOTICE', 'UPSTREAM.md', 'HASHES.json'];
  for (const f of need) {
    if (!fs.existsSync(path.join(vendor, f))) {
      checks.push({ id: 'vendor-files', status: 'FAIL', detail: `missing vendor/edulab/${f}` });
      errors.push({ code: 'E_EDULAB_VENDOR_INTEGRITY', message: `missing vendor/edulab/${f}`, path: `vendor/edulab/${f}` });
      return;
    }
  }
  let hashes;
  try { hashes = JSON.parse(fs.readFileSync(path.join(vendor, 'HASHES.json'), 'utf8')); }
  catch (e) {
    checks.push({ id: 'vendor-hashes', status: 'FAIL', detail: `HASHES.json parse error: ${e.message}` });
    errors.push({ code: 'E_EDULAB_VENDOR_INTEGRITY', message: `HASHES.json parse error: ${e.message}`, path: 'vendor/edulab/HASHES.json' });
    return;
  }
  let bad = 0;
  const manifestRel = new Set();
  for (const ent of hashes.files || []) {
    const norm = String(ent.path || '').replace(/^skills\/study\//, '');
    manifestRel.add(norm);
    const abs = hashRelToAbs(root, ent.path);
    if (!fs.existsSync(abs)) {
      bad++;
      errors.push({ code: 'E_EDULAB_VENDOR_INTEGRITY', message: `hash file missing: ${ent.path}`, path: ent.path });
      continue;
    }
    const actual = sha256File(abs);
    const bytes = fs.statSync(abs).size;
    if (actual !== ent.sha256 || bytes !== ent.bytes) {
      bad++;
      errors.push({ code: 'E_EDULAB_VENDOR_INTEGRITY', message: `hash mismatch: ${ent.path}`, path: ent.path });
    }
  }
  if (hashes.upstreamCommit !== UPSTREAM_COMMIT) {
    bad++;
    errors.push({ code: 'E_EDULAB_VENDOR_INTEGRITY', message: 'HASHES.json upstreamCommit mismatch', path: 'vendor/edulab/HASHES.json' });
  }
  // extra files in vendor tree (UPSTREAM.md and HASHES.json are excluded from hash list)
  const extras = [];
  for (const abs of walk(vendor)) {
    const r = rel(root, abs);
    if (r === 'vendor/edulab/UPSTREAM.md' || r === 'vendor/edulab/HASHES.json') continue;
    if (!manifestRel.has(r)) extras.push(r);
  }
  if (extras.length) {
    bad += extras.length;
    for (const r of extras) errors.push({ code: 'E_EDULAB_VENDOR_INTEGRITY', message: `unexpected vendor file: ${r}`, path: r });
  }
  for (const mod of ['edu-math-book', 'edu-solid-geometry', 'edu-analytic-geometry', 'edu-chem-reaction', 'edu-math-video/lesson']) {
    if (!fs.existsSync(path.join(vendor, 'skills', mod))) {
      bad++;
      errors.push({ code: 'E_EDULAB_VENDOR_INTEGRITY', message: `missing module directory: ${mod}`, path: `vendor/edulab/skills/${mod}` });
    }
  }
  checks.push({ id: 'vendor-hashes', status: bad === 0 ? 'PASS' : 'FAIL', detail: `files=${(hashes.files || []).length} mismatches=${bad} extras=${extras.length}` });

  // license / upstream fixed fields
  const upstreamText = fs.readFileSync(path.join(vendor, 'UPSTREAM.md'), 'utf8');
  const fm = parseFrontmatter(upstreamText);
  let licBad = 0;
  const addLic = (msg, p) => { licBad++; errors.push({ code: 'E_EDULAB_LICENSE_UPSTREAM', message: msg, path: p }); };
  if (fm.error) addLic(`UPSTREAM.md front matter: ${fm.error}`, 'vendor/edulab/UPSTREAM.md');
  else {
    const d = fm.data;
    const expect = {
      schema_version: '1', upstream_repo: 'https://github.com/wy51ai/edulab',
      upstream_default_branch: 'master', upstream_commit: UPSTREAM_COMMIT,
      upstream_package_version: '0.1.8', license_spdx: 'Apache-2.0',
      license_file: 'LICENSE', notice_file: 'NOTICE', hash_manifest: 'HASHES.json',
      vendor_mode: 'verbatim-subset', vendor_modified: 'false',
    };
    for (const [k, v] of Object.entries(expect)) if (String(d[k]) !== v) addLic(`UPSTREAM.md field ${k} mismatch`, 'vendor/edulab/UPSTREAM.md');
    const inc = Array.isArray(d.included_modules) ? d.included_modules.join(',') : '';
    if (inc !== 'edu-math-book,edu-solid-geometry,edu-analytic-geometry,edu-chem-reaction,edu-math-video/lesson') {
      addLic('UPSTREAM.md included_modules mismatch', 'vendor/edulab/UPSTREAM.md');
    }
  }
  const licText = fs.readFileSync(path.join(vendor, 'LICENSE'), 'utf8');
  if (!/Apache License\s*\n?\s*Version 2\.0/i.test(licText)) addLic('LICENSE is not Apache License 2.0', 'vendor/edulab/LICENSE');
  const noticeText = fs.readFileSync(path.join(vendor, 'NOTICE'), 'utf8');
  if (!noticeText.includes('Copyright 2026 WY (@akokoi1)')) addLic('NOTICE copyright line missing', 'vendor/edulab/NOTICE');
  if (!noticeText.includes('https://github.com/wy51ai/edulab')) addLic('NOTICE repository URL missing', 'vendor/edulab/NOTICE');
  checks.push({ id: 'vendor-license-upstream', status: licBad === 0 ? 'PASS' : 'FAIL', detail: `license=Apache-2.0 commit=${UPSTREAM_COMMIT} errors=${licBad}` });
  return hashes;
}

export function scanProhibited(root) {
  const hits = [];
  const targets = [
    'vendor/edulab', 'modules/edulab', 'references/edulab', 'examples/edulab',
  ];
  const files = [];
  for (const t of targets) files.push(...walk(path.join(root, t)));
  const smoke = path.join(root, 'scripts/check-edulab-smoke.mjs');
  if (fs.existsSync(smoke)) files.push(smoke);

  for (const abs of files) {
    const r = rel(root, abs);
    const base = path.basename(abs).toLowerCase();
    if (BAD_FILES.some((b) => base === b || base.endsWith(b)) || base.endsWith('.mp' + '4')) {
      hits.push({ path: r, line: 0, rule: 'forbidden-file' });
      continue;
    }
    if (r.startsWith('vendor/edulab/skills/edu-math-video/lesson/scripts/')
      || r.startsWith('vendor/edulab/skills/edu-math-video/lesson/test/')
      || r === 'vendor/edulab/skills/edu-math-video/lesson/engine/player.js'
      || r === 'vendor/edulab/skills/edu-math-video/lesson/reference/lesson-schema.md'
      || r === 'vendor/edulab/skills/edu-math-video/lesson/package.json'
      || r === 'vendor/edulab/skills/edu-math-video/lesson/package-lock.json'
      || r === 'vendor/edulab/skills/edu-math-video/lesson/measure2.mjs') {
      hits.push({ path: r, line: 0, rule: 'excluded-vendor-file' });
      continue;
    }
    const text = fs.readFileSync(abs, 'utf8');
    const lines = text.split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const lower = line.toLowerCase();
      for (const s of BAD_SUBSTRINGS) {
        if (lower.includes(s.toLowerCase())) { hits.push({ path: r, line: i + 1, rule: `forbidden-string:${s}` }); break; }
      }
      for (const { word, re } of BAD_WORD_RES) {
        if (re.test(line)) { hits.push({ path: r, line: i + 1, rule: `forbidden-token:${word}` }); break; }
      }
      if (BAD_IMPORT_RE.test(line)) hits.push({ path: r, line: i + 1, rule: 'forbidden-import' });
    }
  }
  return hits;
}

export function loadOfflineManifest(root) {
  const abs = path.join(root, 'modules/edulab/adapters/offline-assets/OFFLINE_ASSETS.json');
  if (!fs.existsSync(abs)) return { error: 'OFFLINE_ASSETS.json missing', path: abs };
  try {
    const json = JSON.parse(fs.readFileSync(abs, 'utf8'));
    return { manifest: json, path: abs, dir: path.dirname(abs) };
  } catch (e) {
    return { error: `OFFLINE_ASSETS.json parse error: ${e.message}`, path: abs };
  }
}

export function checkOfflineAssets(root, checks, errors) {
  const loaded = loadOfflineManifest(root);
  if (loaded.error) {
    checks.push({ id: 'offline-assets', status: 'FAIL', detail: loaded.error });
    errors.push({ code: 'E_EDULAB_OFFLINE_ASSET', message: loaded.error, path: rel(root, loaded.path) });
    return { assets: 0, files: 0 };
  }
  const { manifest, dir } = loaded;
  let bad = 0;
  let nFiles = 0;
  if (!Array.isArray(manifest.assets) || manifest.assets.length === 0) {
    bad++;
    errors.push({ code: 'E_EDULAB_OFFLINE_ASSET', message: 'OFFLINE_ASSETS.json has no assets', path: 'modules/edulab/adapters/offline-assets/OFFLINE_ASSETS.json' });
  }
  const tbdRe = /\bTBD\b|unresolved/i;
  for (const a of manifest.assets || []) {
    const tag = a.id || '(missing id)';
    for (const field of ['id', 'kind', 'version', 'license', 'license_file', 'source_url']) {
      if (typeof a[field] !== 'string' || !a[field].trim() || tbdRe.test(a[field])) {
        bad++;
        errors.push({ code: 'E_EDULAB_OFFLINE_ASSET', message: `asset ${tag}: invalid ${field}`, path: 'OFFLINE_ASSETS.json' });
      }
    }
    if (!Array.isArray(a.matched_urls) && !Array.isArray(a.matched_urls) && typeof a.prefix_url !== 'string') {
      bad++;
      errors.push({ code: 'E_EDULAB_OFFLINE_ASSET', message: `asset ${tag}: no matched_urls/prefix_url`, path: 'OFFLINE_ASSETS.json' });
    }
    const licAbs = path.join(dir, String(a.license_file || ''));
    if (!a.license_file || !fs.existsSync(licAbs)) {
      bad++;
      errors.push({ code: 'E_EDULAB_OFFLINE_ASSET', message: `asset ${tag}: license_file missing`, path: `modules/edulab/adapters/offline-assets/${a.license_file}` });
    } else if (a.license_sha256 && sha256File(licAbs) !== a.license_sha256) {
      bad++;
      errors.push({ code: 'E_EDULAB_OFFLINE_ASSET', message: `asset ${tag}: license hash mismatch`, path: `modules/edulab/adapters/offline-assets/${a.license_file}` });
    }
    if (!Array.isArray(a.files) || a.files.length === 0) {
      bad++;
      errors.push({ code: 'E_EDULAB_OFFLINE_ASSET', message: `asset ${tag}: no files`, path: 'OFFLINE_ASSETS.json' });
    }
    for (const f of a.files || []) {
      nFiles++;
      if (typeof f.sha256 !== 'string' || !/^[a-f0-9]{64}$/.test(f.sha256)) {
        bad++;
        errors.push({ code: 'E_EDULAB_OFFLINE_ASSET', message: `asset ${tag}: invalid sha256 for ${f.path}`, path: String(f.path) });
        continue;
      }
      const fAbs = path.join(dir, String(f.path || ''));
      if (!fs.existsSync(fAbs)) {
        bad++;
        errors.push({ code: 'E_EDULAB_OFFLINE_ASSET', message: `asset ${tag}: file missing ${f.path}`, path: String(f.path) });
        continue;
      }
      if (sha256File(fAbs) !== f.sha256 || fs.statSync(fAbs).size !== f.bytes) {
        bad++;
        errors.push({ code: 'E_EDULAB_OFFLINE_ASSET', message: `asset ${tag}: file hash/bytes mismatch ${f.path}`, path: String(f.path) });
      }
    }
  }
  checks.push({ id: 'offline-assets', status: bad === 0 ? 'PASS' : 'FAIL', detail: `assets=${(manifest.assets || []).length} files=${nFiles} errors=${bad}` });
  return { assets: (manifest.assets || []).length, files: nFiles };
}

function runProbe(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: 'utf8', windowsHide: true, timeout: 15000, ...opts });
  return { ok: r.status === 0 && !r.error, status: r.status, stdout: (r.stdout || '').trim(), stderr: (r.stderr || '').trim(), error: r.error };
}

export function findPython() {
  const envCandidates = [];
  if (process.env.EDULAB_PYTHON && process.env.EDULAB_PYTHON.trim()) envCandidates.push(process.env.EDULAB_PYTHON.trim());
  const candidates = [...envCandidates, 'python3', 'python'];
  for (const cmd of candidates) {
    const probe = runProbe(cmd, ['-c', 'import sys; print(sys.version_info[0])']);
    if (probe.ok && probe.stdout.split(/\r?\n/)[0] === '3') return { python: cmd, version: 3 };
    if (process.platform === 'win32' && probe.error && probe.error.code === 'ENOENT' && /\s/.test(cmd) === false) {
      // Windows .cmd shims are not executable without a shell; fixed argument only.
      try {
        const q = spawnSync(cmd, ['-c', 'import sys; print(sys.version_info[0])'], { encoding: 'utf8', shell: true, windowsHide: true, timeout: 15000 });
        if (q.status === 0 && (q.stdout || '').trim() === '3') return { python: cmd, version: 3 };
      } catch { /* ignore */ }
    }
  }
  return null;
}

export function runPython(python, args, opts = {}) {
  return spawnSync(python, args, { encoding: 'utf8', windowsHide: true, timeout: opts.timeout || 120000, maxBuffer: 32 * 1024 * 1024, ...opts });
}

export function preflight(options = {}) {
  const root = path.resolve(options.root || DEFAULT_ROOT);
  const modules = Array.isArray(options.modules) && options.modules.length ? options.modules : MODULE_IDS.slice();
  const requireSympy = options.requireSympy !== false;
  const requireBrowser = options.requireBrowser === true;
  const checks = [];
  const errors = [];

  for (const m of modules) {
    if (!MODULE_IDS.includes(m)) throw Object.assign(new Error(`unknown module: ${m}`), { code: 'E_EDULAB_ARGS', exitCode: 2 });
  }

  const nodeMajor = Number(String(process.versions.node).split('.')[0]);
  if (!(nodeMajor >= 18)) {
    checks.push({ id: 'node', status: 'FAIL', detail: `Node ${process.versions.node} < 18` });
    errors.push({ code: 'E_EDULAB_DEP_MISSING', message: `Node.js >= 18 is required (found ${process.versions.node})` });
  } else checks.push({ id: 'node', status: 'PASS', detail: `node=${process.versions.node}` });

  const hashes = checkVendor(root, checks, errors);
  const hits = scanProhibited(root);
  checks.push({ id: 'prohibited-refs', status: hits.length === 0 ? 'PASS' : 'FAIL', detail: `hits=${hits.length}` });
  for (const h of hits) {
    errors.push({ code: 'E_EDULAB_PROHIBITED_REF', message: `PROHIBITED_REF ${h.path}:${h.line} ${h.rule}`, path: h.path, line: h.line, rule: h.rule });
  }
  const offline = checkOfflineAssets(root, checks, errors);

  const manifestPath = path.join(root, 'modules/edulab/manifest.json');
  let manifest = null;
  if (!fs.existsSync(manifestPath)) {
    checks.push({ id: 'module-manifest', status: 'FAIL', detail: 'modules/edulab/manifest.json missing' });
    errors.push({ code: 'E_EDULAB_VENDOR_INTEGRITY', message: 'modules/edulab/manifest.json missing', path: 'modules/edulab/manifest.json' });
  } else {
    try { manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')); } catch (e) { checks.push({ id: 'module-manifest', status: 'FAIL', detail: e.message }); }
    if (manifest) {
      const ids = (manifest.modules || []).map((m) => m.id).sort().join(',');
      if (ids !== MODULE_IDS.slice().sort().join(',')) {
        checks.push({ id: 'module-manifest', status: 'FAIL', detail: `module ids mismatch: ${ids}` });
        errors.push({ code: 'E_EDULAB_VENDOR_INTEGRITY', message: `module ids mismatch: ${ids}` });
      } else checks.push({ id: 'module-manifest', status: 'PASS', detail: `modules=${ids}` });
    }
  }

  const needsPython = modules.some((m) => PYTHON_MODULES.includes(m));
  let python = null;
  let sympy = false;
  let rdkit = false;
  if (needsPython) {
    python = findPython();
    if (!python) {
      checks.push({ id: 'python', status: 'FAIL', detail: 'Python 3 not found (no auto-install)' });
      errors.push({ code: 'E_EDULAB_DEP_MISSING', message: 'Python 3 runtime not found; install Python 3 manually (no auto-install)' });
    } else {
      checks.push({ id: 'python', status: 'PASS', detail: `python=${python.python} major=3` });
      if (requireSympy) {
        const sp = runProbe(python.python, ['-c', 'import sympy; print(sympy.__version__)']);
        if (!sp.ok) {
          checks.push({ id: 'sympy', status: 'FAIL', detail: 'sympy import failed (no auto-install)' });
          errors.push({ code: 'E_EDULAB_DEP_MISSING', message: 'Python sympy package not available; install it manually (no auto-install)' });
        } else {
          sympy = true;
          checks.push({ id: 'sympy', status: 'PASS', detail: `sympy=${sp.stdout.split(/\r?\n/)[0]}` });
        }
      }
      if (modules.includes('chem-reaction')) {
        const rd = runProbe(python.python, ['-c', 'import rdkit']);
        rdkit = rd.ok;
        checks.push({ id: 'rdkit', status: rd.ok ? 'PASS' : 'WARN', detail: `rdkit_available=${rd.ok}` });
      }
    }
  } else {
    checks.push({ id: 'python', status: 'PASS', detail: 'not required for selected modules' });
  }

  let playwright = false;
  if (requireBrowser) {
    try {
      const req = createRequire(path.join(root, 'noop.cjs'));
      try { req('playwright'); playwright = true; } catch { req('playwright-core'); playwright = true; }
    } catch { playwright = false; }
    if (!playwright) {
      checks.push({ id: 'browser', status: 'FAIL', detail: 'playwright not available (required for this run)' });
      errors.push({ code: 'E_EDULAB_DEP_MISSING', message: 'playwright not available for browser check' });
    } else checks.push({ id: 'browser', status: 'PASS', detail: 'playwright available' });
  } else {
    checks.push({ id: 'browser', status: 'PASS', detail: 'not required (requireBrowser=false)' });
  }

  return {
    ok: errors.length === 0,
    root,
    modules,
    checks,
    errors,
    counts: {
      modules: modules.length,
      hashFiles: hashes ? (hashes.files || []).length : 0,
      prohibitedRefs: hits.length,
      offlineAssets: offline.assets,
      offlineFiles: offline.files,
    },
    environment: {
      node: process.versions.node,
      python: python ? python.python : null,
      sympy,
      rdkit_available: rdkit,
      playwright_available: playwright,
    },
  };
}
