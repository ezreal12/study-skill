#!/usr/bin/env node
// CLI wrapper for the edulab adapter. JSON to stdout; errors use documented exit codes.
import { listModules, preflight, render } from './index.mjs';
import { EdulabError } from './offline.mjs';

function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      if (key === 'require-browser' || key === 'help' || key === 'intro') { out[key] = true; continue; }
      const val = argv[i + 1];
      if (val === undefined || val.startsWith('--')) throw new EdulabError('E_EDULAB_ARGS', `missing value for --${key}`, 2);
      i++;
      if (key === 'module') { out.module = val; if (!out.modules) out.modules = []; out.modules.push(val); } else out[key] = val;
    } else out._.push(a);
  }
  return out;
}

function emit(obj, code = 0) {
  process.stdout.write(JSON.stringify(obj, null, 2) + '\n');
  process.exit(code);
}

async function main() {
  let args;
  try { args = parseArgs(process.argv.slice(2)); }
  catch (e) { emit({ ok: false, error: { code: e.code || 'E_EDULAB_ARGS', message: e.message } }, e.exitCode || 2); return; }
  const cmd = args._[0] || 'help';
  if (cmd === 'help' || args.help) {
    emit({ ok: true, usage: 'cli.mjs <list|preflight|render> [options]', options: ['--root <dir>', '--module <id>', '--out <path>', '--allowed-root <dir>', '--input <path>', '--preset <name>', '--seed <int>', '--require-browser'] });
    return;
  }
  try {
    if (cmd === 'list') {
      const modules = listModules();
      emit({ ok: true, modules });
      return;
    }
    if (cmd === 'preflight') {
      const report = preflight({ root: args.root, modules: args.modules, requireBrowser: !!args['require-browser'] });
      emit(report, report.ok ? 0 : 1);
      return;
    }
    if (cmd === 'render') {
      const req = {
        moduleId: args.module || (args.modules && args.modules[0]),
        inputPath: args.input,
        preset: args.preset,
        seed: args.seed !== undefined ? Number(args.seed) : undefined,
        lessonId: args['lesson-id'],
        outPath: args.out,
        allowedRoot: args['allowed-root'],
        root: args.root,
      };
      if (args.intro) req.intro = true;
      const result = await render(req);
      emit(result);
      return;
    }
    throw new EdulabError('E_EDULAB_ARGS', `unknown command: ${cmd}`, 2);
  } catch (e) {
    if (e instanceof EdulabError) {
      emit({ ok: false, error: { code: e.code, message: e.message, ...(e.errors ? { errors: e.errors } : {}) } }, e.exitCode || 1);
    } else {
      emit({ ok: false, error: { code: 'E_EDULAB_ARGS', message: e && e.message ? e.message : String(e) } }, 1);
    }
  }
}

main();
