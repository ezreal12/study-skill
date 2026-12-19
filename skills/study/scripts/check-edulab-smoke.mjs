#!/usr/bin/env node
// edulab smoke check: preflight, generate 5 keyless samples, validate statically.
// Node built-in modules only. No package installation is attempted.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SCRIPT_ROOT = path.resolve(__dirname, '..');

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--out' || a === '--log' || a === '--root' || a === '--only') {
      const v = argv[i + 1];
      if (v === undefined || v.startsWith('--')) throw new Error(`missing value for ${a}`);
      out[a.slice(2)] = v;
      i++;
    } else if (a === '--help') out.help = true;
    else throw new Error(`unknown option: ${a}`);
  }
  return out;
}

function sha256(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function checkKernel(python, moduleDir, kernelRel) {
  if (!python) return { status: 'SKIPPED_NO_PYTHON', exitCode: null, tail: '' };
  const r = spawnSync(python, ['-B', kernelRel], { cwd: moduleDir, encoding: 'utf8', windowsHide: true, timeout: 120000, maxBuffer: 16 * 1024 * 1024 });
  const text = `${r.stdout || ''}\n${r.stderr || ''}`.trim();
  const tail = text.split(/\r?\n/).slice(-4).join('\n');
  return { status: r.status === 0 && !r.error ? 'PASS' : 'FAIL', exitCode: r.status, tail };
}

function browserCheck(root, htmlPath) {
  let pw = false;
  try {
    const req = createRequire(path.join(root, 'noop.cjs'));
    for (const name of ['playwright', 'playwright-core']) {
      try { req(name); pw = true; break; } catch { /* try next */ }
    }
  } catch { pw = false; }
  if (!pw) return { status: 'SKIPPED_NO_PLAYWRIGHT' };
  const checker = path.join(root, 'vendor/edulab/skills/edu-math-book/scripts/check.mjs');
  if (!fs.existsSync(checker)) return { status: 'SKIPPED_NO_CHECKER' };
  const r = spawnSync(process.execPath, [checker, htmlPath, '--out', path.join(path.dirname(htmlPath), '_check')], {
    encoding: 'utf8', windowsHide: true, timeout: 180000, maxBuffer: 16 * 1024 * 1024,
  });
  return { status: r.status === 0 && !r.error ? 'PASS' : 'FAIL', exitCode: r.status, tail: `${r.stdout || ''}\n${r.stderr || ''}`.trim().split(/\r?\n/).slice(-6).join('\n') };
}

async function main() {
  let args;
  try { args = parseArgs(process.argv.slice(2)); }
  catch (e) { process.stdout.write(JSON.stringify({ ok: false, error: { code: 'E_EDULAB_ARGS', message: e.message } }, null, 2) + '\n'); process.exit(2); }
  if (args.help) {
    process.stdout.write('usage: check-edulab-smoke.mjs [--out <dir>] [--log <path>] [--root <dir>] [--only <moduleId>]\n');
    process.exit(0);
  }
  const root = path.resolve(args.root || SCRIPT_ROOT);
  const adapterIndex = path.join(root, 'modules/edulab/adapters/index.mjs');
  const useRoot = fs.existsSync(adapterIndex) ? adapterIndex : path.join(SCRIPT_ROOT, 'modules/edulab/adapters/index.mjs');
  const mod = await import(pathToFileURL(useRoot).href);
  const { preflight, render } = mod;
  const offlineMod = await import(pathToFileURL(path.join(path.dirname(useRoot), 'offline.mjs')).href);
  const { validateOutputHtml } = offlineMod;

  const casesPath = path.join(root, 'examples/edulab/smoke-cases.json');
  if (!fs.existsSync(casesPath)) {
    process.stdout.write(JSON.stringify({ ok: false, error: { code: 'E_EDULAB_ARGS', message: 'examples/edulab/smoke-cases.json missing' } }, null, 2) + '\n');
    process.exit(2);
  }
  const smoke = JSON.parse(fs.readFileSync(casesPath, 'utf8'));
  let cases = smoke.cases || [];
  if (args.only) {
    if (!mod.listModules().some((m) => m.id === args.only)) {
      process.stdout.write(JSON.stringify({ ok: false, error: { code: 'E_EDULAB_ARGS', message: `unknown module for --only: ${args.only}` } }, null, 2) + '\n');
      process.exit(2);
    }
    cases = cases.filter((c) => c.moduleId === args.only);
  }

  const outDir = args.out ? path.resolve(args.out) : fs.mkdtempSync(path.join(os.tmpdir(), 'edulab-smoke-'));
  fs.mkdirSync(outDir, { recursive: true });

  const pf = preflight({ root });
  const summary = {
    schemaVersion: 1,
    generatedBy: 'check-edulab-smoke',
    root,
    outDir,
    preflight: {
      ok: pf.ok,
      checks: pf.checks,
      errors: pf.errors,
      counts: pf.counts,
      environment: { node: pf.environment.node, python: pf.environment.python, sympy: pf.environment.sympy, rdkit_available: pf.environment.rdkit_available },
    },
    cases: [],
    counts: { total: cases.length, pass: 0, fail: 0 },
    ok: false,
  };

  if (!pf.ok) {
    summary.counts.fail = cases.length;
    summary.error = { code: (pf.errors[0] && pf.errors[0].code) || 'E_EDULAB_DEP_MISSING', message: (pf.errors[0] && pf.errors[0].message) || 'preflight failed' };
    writeResult(summary, args.log);
    process.exit(1);
  }

  const python = pf.environment.python;
  for (const c of cases) {
    const outPath = path.join(outDir, c.output);
    const rec = {
      moduleId: c.moduleId,
      sample: c.sample,
      outputPath: outPath,
      sha256: null,
      checks: {},
      status: 'FAIL',
      error: null,
    };
    try {
      const req = { moduleId: c.moduleId, root, outPath, allowedRoot: outDir, ...(c.request || {}) };
      const res = await render(req);
      const buf = fs.readFileSync(outPath);
      const html = buf.toString('utf8');
      const v = validateOutputHtml(html);
      const rel = path.relative(path.resolve(outDir), path.resolve(outPath));
      const within = !!rel && !rel.startsWith('..') && !path.isAbsolute(rel);
      const lower = html.toLowerCase();
      rec.sha256 = sha256(buf);
      rec.bytes = buf.length;
      rec.inlined = res.offline && res.offline.inlined ? res.offline.inlined : [];
      rec.checks = {
        adapter_ok: res.ok === true,
        file_exists: fs.existsSync(outPath),
        bytes_gt_zero: buf.length > 0,
        doctype_html: lower.includes('<!doctype html') && lower.includes('<html'),
        prohibited_refs_zero: v.checks.prohibitedRefs === 0,
        external_resource_refs_zero: v.checks.externalResourceRefs === 0,
        placeholders_zero: v.checks.placeholders === 0,
        output_in_allowed_root: within,
        vendor_hashes: res.checks.vendorHashes,
        offline_assets: res.checks.offlineAssets,
        output_validator: v.ok ? 'PASS' : 'FAIL',
      };
      if (c.moduleId === 'solid-geometry') rec.kernel_self_check = checkKernel(python, path.join(root, 'vendor/edulab/skills/edu-solid-geometry'), 'lib/geometry_kernel.py');
      else if (c.moduleId === 'analytic-geometry') rec.kernel_self_check = checkKernel(python, path.join(root, 'vendor/edulab/skills/edu-analytic-geometry'), 'lib/analytic_kernel.py');
      else if (c.moduleId === 'chem-reaction') rec.kernel_self_check = checkKernel(python, path.join(root, 'vendor/edulab/skills/edu-chem-reaction'), 'lib/reaction_kernel.py');
      else if (c.moduleId === 'math-book') rec.browser_check = browserCheck(root, outPath);

      const kernelOk = !rec.kernel_self_check || rec.kernel_self_check.status === 'PASS';
      const browserOk = !rec.browser_check || !['FAIL'].includes(rec.browser_check.status);
      const checksOk = Object.entries(rec.checks).every(([k, val]) => {
        if (k === 'vendor_hashes' || k === 'offline_assets' || k === 'output_validator') return val === 'PASS';
        return val === true;
      });
      if (checksOk && v.ok && kernelOk && browserOk) {
        rec.status = 'PASS';
        summary.counts.pass++;
      } else {
        summary.counts.fail++;
        rec.error = { code: 'E_EDULAB_OUTPUT_VALIDATION', message: v.errors.map((e) => e.message).join('; ') || 'output validation failed' };
      }
    } catch (e) {
      summary.counts.fail++;
      rec.error = { code: e.code || 'E_EDULAB_ARGS', message: e.message || String(e) };
    }
    summary.cases.push(rec);
  }

  summary.ok = summary.counts.fail === 0 && summary.counts.pass === cases.length;
  summary.result = summary.ok ? 'PASS' : 'FAIL';
  writeResult(summary, args.log);
  process.exit(summary.ok ? 0 : 1);
}

function writeResult(summary, logPath) {
  const text = JSON.stringify(summary, null, 2) + '\n';
  if (logPath) {
    const abs = path.resolve(logPath);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, text, 'utf8');
  }
  process.stdout.write(text);
}

main().catch((e) => {
  process.stdout.write(JSON.stringify({ ok: false, error: { code: e.code || 'E_EDULAB_ARGS', message: e.message || String(e) } }, null, 2) + '\n');
  process.exit(1);
});
