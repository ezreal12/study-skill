#!/usr/bin/env node
// Facade for the canonical installer at repo-root scripts/install-study.mjs.
// The study skill copy lives under skills/study, while the canonical installer and
// its marker/rollback logic are owned by the host repository. This facade only
// delegates and never duplicates install logic.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, '..', '..', '..');
const canonical = path.join(repoRoot, 'scripts', 'install-study.mjs');
const args = process.argv.slice(2);
const isDirect = process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;

if (isDirect) {
  if (!fs.existsSync(canonical)) {
    console.error('canonical installer not found: scripts/install-study.mjs (run from the repo root; installed skill copies do not install themselves)');
    process.exit(1);
  }
  const res = spawnSync(process.execPath, [canonical, ...args], {
    cwd: repoRoot,
    stdio: 'inherit',
    windowsHide: true,
  });
  process.exit(res.status === null || res.status === undefined ? 1 : res.status);
}
