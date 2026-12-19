// edulab adapter public entry point: listModules(), preflight(), render().
// Vendor files are read-only inputs; all study-side logic lives here.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import {
  DEFAULT_ROOT, MODULE_IDS, UPSTREAM_COMMIT, preflight as runPreflight, runPython,
} from './preflight.mjs';
import { normalizeHtml, EdulabError } from './offline.mjs';
import { buildPreviewHtml } from './lesson-preview/build.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../../..');

const MODULE_DESCRIPTORS = [
  {
    id: 'math-book',
    vendorPath: 'vendor/edulab/skills/edu-math-book',
    inputKinds: ['lesson.js'],
    requiredDeps: ['node>=18', 'python3', 'sympy'],
    offlineAssets: ['katex-0.16.11-css', 'katex-0.16.11-js'],
    excluded: ['assets/intro/**', '--intro'],
  },
  {
    id: 'solid-geometry',
    vendorPath: 'vendor/edulab/skills/edu-solid-geometry',
    inputKinds: ['preset', 'seed?'],
    presets: ['pyramid', 'cube', 'box', 'random'],
    requiredDeps: ['node>=18', 'python3', 'sympy'],
    offlineAssets: ['three-0.160.0-esm', 'three-0.160.0-addons', 'mathjax-3.2.2-svg'],
    excluded: [],
  },
  {
    id: 'analytic-geometry',
    vendorPath: 'vendor/edulab/skills/edu-analytic-geometry',
    inputKinds: ['preset'],
    presets: ['ellipse_dot_range', 'ellipse_chord_range', 'ellipse_area_max', 'ellipse_slopeprod_const', 'parabola_dot_const', 'hyperbola_ecc_range'],
    requiredDeps: ['node>=18', 'python3', 'sympy'],
    offlineAssets: ['tailwindcss-3.4.17-play', 'katex-0.16.8-css', 'katex-0.16.8-js', 'katex-0.16.8-autorender'],
    excluded: [],
  },
  {
    id: 'chem-reaction',
    vendorPath: 'vendor/edulab/skills/edu-chem-reaction',
    inputKinds: ['preset', 'seed?'],
    presets: ['combustion_ch4', 'combustion_h2', 'electrolysis_water', 'redox_na_cl2', 'esterification', 'glucose_combustion', 'random'],
    requiredDeps: ['node>=18', 'python3', 'sympy', 'rdkit?'],
    offlineAssets: ['tailwindcss-3.4.17-play', 'three-0.128.0-min', 'three-0.128.0-orbit', 'katex-0.16.8-css', 'katex-0.16.8-js', 'katex-0.16.8-autorender'],
    excluded: [],
  },
  {
    id: 'video-preview',
    vendorPath: 'vendor/edulab/skills/edu-math-video/lesson',
    inputKinds: ['lesson.json'],
    requiredDeps: ['node>=18'],
    offlineAssets: [],
    excluded: ['scripts/**', 'test/**', 'package.json', 'package-lock.json', 'measure2.mjs', 'reference/lesson-schema.md', 'engine/player.js', 'audio and subtitle outputs'],
  },
];

export function listModules() {
  return MODULE_DESCRIPTORS.map((m) => ({ ...m, presets: m.presets ? m.presets.slice() : undefined, offlineAssets: m.offlineAssets.slice(), excluded: m.excluded.slice() }));
}

export function preflight(options = {}) {
  return runPreflight(options);
}

function fail(code, message, exitCode, extra) {
  throw new EdulabError(code, message, exitCode, extra);
}

function assertWithinAllowedRoot(outPath, allowedRoot) {
  if (!allowedRoot || typeof allowedRoot !== 'string') fail('E_EDULAB_ARGS', 'allowedRoot is required', 2);
  if (!outPath || typeof outPath !== 'string') fail('E_EDULAB_ARGS', 'outPath is required', 2);
  const rootAbs = path.resolve(allowedRoot);
  const outAbs = path.resolve(outPath);
  try { fs.mkdirSync(rootAbs, { recursive: true }); } catch (e) { fail('E_EDULAB_OUT_PATH', `cannot create allowedRoot: ${e.message}`, 8); }
  const realRoot = fs.realpathSync(rootAbs);
  const rel = path.relative(rootAbs, outAbs);
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) {
    fail('E_EDULAB_OUT_PATH', `outPath escapes allowedRoot: ${outPath}`, 8);
  }
  // Resolve the deepest existing ancestor to catch symlink escapes.
  let probe = path.dirname(outAbs);
  while (probe && !fs.existsSync(probe)) {
    const parent = path.dirname(probe);
    if (parent === probe) break;
    probe = parent;
  }
  let realProbe = probe;
  try { realProbe = fs.realpathSync(probe); } catch { /* ignore */ }
  const relReal = path.relative(realRoot, realProbe);
  if (relReal.startsWith('..') || path.isAbsolute(relReal)) {
    fail('E_EDULAB_OUT_PATH', `outPath resolves outside allowedRoot through a link: ${outPath}`, 8);
  }
  // Reject an existing output path that is itself a symlink.
  if (fs.existsSync(outAbs)) {
    const st = fs.lstatSync(outAbs);
    if (st.isSymbolicLink()) fail('E_EDULAB_OUT_PATH', `outPath is a symbolic link: ${outPath}`, 8);
  }
  return outAbs;
}

function pythonFor(pf) {
  const py = pf.environment && pf.environment.python;
  if (!py) fail('E_EDULAB_DEP_MISSING', 'Python 3 runtime not found', 3);
  return py;
}

function runGenerator(pf, moduleDir, scriptRel, args) {
  const py = pythonFor(pf);
  const script = path.join(moduleDir, scriptRel);
  if (!fs.existsSync(script)) fail('E_EDULAB_VENDOR_INTEGRITY', `vendor generator missing: ${scriptRel}`, 4);
  const r = runPython(py, ['-B', script, ...args], { cwd: moduleDir });
  if (r.error || r.status !== 0) {
    const detail = (r.stderr || r.stdout || (r.error && r.error.message) || '').toString().trim().slice(0, 500);
    fail('E_EDULAB_UPSTREAM_FAILED', `upstream generator failed (${scriptRel}): ${detail}`, 5);
  }
}

function seedValid(seed) {
  return Number.isInteger(seed) && seed >= 0 && seed <= 2147483647;
}

function resolveInput(root, inputPath) {
  if (!inputPath || typeof inputPath !== 'string') return null;
  if (path.isAbsolute(inputPath)) return path.resolve(inputPath);
  const underRoot = path.resolve(root, inputPath);
  if (fs.existsSync(underRoot)) return underRoot;
  return path.resolve(inputPath);
}

export async function render(request = {}) {
  if (!request || typeof request !== 'object') fail('E_EDULAB_ARGS', 'render request must be an object', 2);
  const moduleId = request.moduleId;
  if (!MODULE_IDS.includes(moduleId)) fail('E_EDULAB_ARGS', `unknown moduleId: ${moduleId}`, 2);
  if (request.intro !== undefined && request.intro !== false) {
    fail('E_EDULAB_ARGS', 'intro mode is excluded; adapter always runs without intro', 2);
  }
  const root = path.resolve(request.root || DEFAULT_ROOT || ROOT);
  const outAbs = assertWithinAllowedRoot(request.outPath, request.allowedRoot);

  const pf = preflight({ root, modules: [moduleId] });
  if (!pf.ok) {
    const err = pf.errors[0] || { code: 'E_EDULAB_DEP_MISSING', message: 'preflight failed' };
    const exitCode = err.code === 'E_EDULAB_DEP_MISSING' ? 3
      : (err.code === 'E_EDULAB_VENDOR_INTEGRITY' || err.code === 'E_EDULAB_LICENSE_UPSTREAM') ? 4
      : err.code === 'E_EDULAB_PROHIBITED_REF' ? 6 : 7;
    fail(err.code, err.message, exitCode, { errors: pf.errors });
  }

  const vendorRel = MODULE_DESCRIPTORS.find((m) => m.id === moduleId).vendorPath;
  const moduleDir = path.join(root, vendorRel);
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'edulab-render-'));
  const rawOut = path.join(tmpDir, 'raw.html');
  let tmpFinal = null;
  try {
    let rawHtml;
    if (moduleId === 'math-book') {
      if (!request.inputPath || typeof request.inputPath !== 'string') fail('E_EDULAB_ARGS', 'math-book requires inputPath', 2);
      const inAbs = resolveInput(root, request.inputPath);
      if (!fs.existsSync(inAbs) || !/\.js$/i.test(inAbs)) fail('E_EDULAB_ARGS', `math-book input must be an existing .js file: ${request.inputPath}`, 2);
      const src = fs.readFileSync(inAbs, 'utf8');
      if (/<\/script/i.test(src)) fail('E_EDULAB_ARGS', 'math-book lesson.js must not contain a closing script sequence', 2);
      if (!/\b(const|var|let)\s+LESSON\s*=/.test(src)) fail('E_EDULAB_ARGS', 'math-book lesson.js must define LESSON', 2);
      runGenerator(pf, moduleDir, 'scripts/generate.py', [inAbs, rawOut, '--no-intro']);
      rawHtml = fs.readFileSync(rawOut, 'utf8');
    } else if (moduleId === 'solid-geometry') {
      const preset = request.preset;
      if (!['pyramid', 'cube', 'box', 'random'].includes(preset)) fail('E_EDULAB_ARGS', `invalid solid-geometry preset: ${preset}`, 2);
      if (preset === 'random') {
        if (request.seed !== undefined && !seedValid(request.seed)) fail('E_EDULAB_ARGS', 'seed must be an integer 0..2147483647', 2);
      } else if (request.seed !== undefined) fail('E_EDULAB_ARGS', 'seed is only allowed with preset random', 2);
      const args = [preset];
      if (preset === 'random' && request.seed !== undefined) args.push(String(request.seed));
      args.push(rawOut);
      runGenerator(pf, moduleDir, 'scripts/generate.py', args);
      rawHtml = fs.readFileSync(rawOut, 'utf8');
    } else if (moduleId === 'analytic-geometry') {
      const preset = request.preset;
      const allowed = listModules().find((m) => m.id === 'analytic-geometry').presets;
      if (!allowed.includes(preset)) fail('E_EDULAB_ARGS', `invalid analytic-geometry preset: ${preset}`, 2);
      if (request.seed !== undefined) fail('E_EDULAB_ARGS', 'analytic-geometry does not accept seed', 2);
      runGenerator(pf, moduleDir, 'scripts/generate.py', [preset, rawOut]);
      rawHtml = fs.readFileSync(rawOut, 'utf8');
    } else if (moduleId === 'chem-reaction') {
      const preset = request.preset;
      const allowed = listModules().find((m) => m.id === 'chem-reaction').presets;
      if (!allowed.includes(preset)) fail('E_EDULAB_ARGS', `invalid chem-reaction preset: ${preset}`, 2);
      const args = [preset];
      if (preset === 'random') {
        if (request.seed !== undefined && !seedValid(request.seed)) fail('E_EDULAB_ARGS', 'seed must be an integer 0..2147483647', 2);
        args.push(String(request.seed !== undefined ? request.seed : 0));
      } else if (request.seed !== undefined) fail('E_EDULAB_ARGS', 'seed is only allowed with preset random', 2);
      args.push(rawOut);
      runGenerator(pf, moduleDir, 'scripts/generate.py', args);
      rawHtml = fs.readFileSync(rawOut, 'utf8');
    } else if (moduleId === 'video-preview') {
      if (!request.inputPath || typeof request.inputPath !== 'string') fail('E_EDULAB_ARGS', 'video-preview requires inputPath (lesson.json)', 2);
      const inAbs = resolveInput(root, request.inputPath);
      if (!fs.existsSync(inAbs) || path.basename(inAbs).toLowerCase() !== 'lesson.json') {
        fail('E_EDULAB_ARGS', `video-preview input must be an existing lesson.json: ${request.inputPath}`, 2);
      }
      let lesson;
      try { lesson = JSON.parse(fs.readFileSync(inAbs, 'utf8')); }
      catch (e) { fail('E_EDULAB_ARGS', `lesson.json parse error: ${e.message}`, 2); }
      const built = buildPreviewHtml({ lesson, root });
      rawHtml = built.html;
    }

    const normalized = normalizeHtml(rawHtml, root);
    fs.mkdirSync(path.dirname(outAbs), { recursive: true });
    tmpFinal = path.join(path.dirname(outAbs), `.${path.basename(outAbs)}.tmp-${process.pid}-${crypto.randomBytes(4).toString('hex')}`);
    fs.writeFileSync(tmpFinal, normalized.html, 'utf8');
    fs.renameSync(tmpFinal, outAbs);
    tmpFinal = null;
    const finalBytes = fs.readFileSync(outAbs);
    const sha256 = crypto.createHash('sha256').update(finalBytes).digest('hex');
    return {
      ok: true,
      moduleId,
      outputPath: outAbs,
      bytes: finalBytes.length,
      sha256,
      vendorCommit: UPSTREAM_COMMIT,
      offline: { inlined: normalized.inlined, externalResourceRefs: 0 },
      checks: {
        vendorHashes: 'PASS',
        prohibitedRefs: normalized.validation.checks.prohibitedRefs,
        offlineAssets: 'PASS',
        outputValidator: 'PASS',
      },
      warnings: moduleId === 'chem-reaction' && !(pf.environment && pf.environment.rdkit_available) ? ['rdkit_available=false (optional)'] : [],
    };
  } finally {
    if (tmpFinal && fs.existsSync(tmpFinal)) { try { fs.unlinkSync(tmpFinal); } catch { /* ignore */ } }
    try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch { /* ignore */ }
  }
}
