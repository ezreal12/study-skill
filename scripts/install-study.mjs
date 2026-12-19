#!/usr/bin/env node
// skills/study 를 <home>/.claude/skills/study 로 복사한다. opencode 도 그 위치를 읽으므로 한 번만 설치한다.
// 사용법: node scripts/install-study.mjs [--target <study 폴더>] [--dry-run]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const MARKER = '.study-install.json';

const defaultSource = () => path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'skills', 'study');
export const defaultTarget = () => path.join(os.homedir(), '.claude', 'skills', 'study');

const lstat = (p) => fs.lstatSync(p, { throwIfNoEntry: false });

function isStudySkill(dir) {
  const file = path.join(dir, 'SKILL.md');
  if (!lstat(file)?.isFile()) return false;
  const front = /^﻿?---\r?\n([\s\S]*?)\r?\n---/.exec(fs.readFileSync(file, 'utf8'));
  return !!front && /^name:[ \t]*(["']?)study\1[ \t]*\r?$/m.test(front[1]);
}

function listSource(dir, prefix = '') {
  const out = [];
  for (const entry of fs.readdirSync(path.join(dir, prefix), { withFileTypes: true })) {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) out.push(...listSource(dir, rel));
    else if (!entry.isFile()) throw new Error(`원본에 일반 파일이 아닌 항목이 있습니다: ${rel}`);
    else if (rel !== MARKER) out.push(rel);
  }
  return out.sort();
}

// 링크를 따라간 실제 경로. 아직 없는 끝부분은 그대로 붙인다.
function realish(p) {
  const rest = [];
  let cur = path.resolve(p);
  while (!fs.existsSync(cur) && path.dirname(cur) !== cur) {
    rest.unshift(path.basename(cur));
    cur = path.dirname(cur);
  }
  return path.join(fs.realpathSync.native(cur), ...rest);
}

function isInside(parent, child) {
  const rel = path.relative(parent, child);
  return rel !== '..' && !rel.startsWith(`..${path.sep}`) && !path.isAbsolute(rel);
}

// 문자열이 달라도 같은 폴더일 수 있다(UNC 공유 등). p 와 그 위 폴더들의 실제 신원을 돌려준다.
function folderIds(p) {
  const ids = [];
  for (let cur = p; ; cur = path.dirname(cur)) {
    const s = fs.statSync(cur, { bigint: true, throwIfNoEntry: false });
    ids.push(s?.ino ? `${s.dev}:${s.ino}` : cur);
    if (path.dirname(cur) === cur) return ids;
  }
}

function overlaps(a, b) {
  if (isInside(a, b) || isInside(b, a)) return true;
  const [idsA, idsB] = [folderIds(a), folderIds(b)];
  return idsA.includes(idsB[0]) || idsB.includes(idsA[0]);
}

// 설치 기록의 경로는 믿지 않는다. 대상 폴더 안의 상대 경로만 받는다.
const isSafeRel = (rel) =>
  typeof rel === 'string' && rel.split('/').every((s) => s !== '' && s !== '.' && s !== '..' && !/[\\:]/.test(s));

// 대상 폴더 안의 rel 까지 가는 길에 링크가 있으면 거부한다. 마지막 항목의 lstat 을 돌려준다.
function walkNoLink(target, rel) {
  let cur = target;
  let stat;
  for (const part of rel.split('/')) {
    cur = path.join(cur, part);
    stat = lstat(cur);
    if (!stat) return undefined;
    if (stat.isSymbolicLink()) throw new Error(`대상 안에 링크가 있어 따라가지 않습니다: ${cur}`);
  }
  return stat;
}

function readMarker(target) {
  if (!walkNoLink(target, MARKER)) return null;
  try {
    const data = JSON.parse(fs.readFileSync(path.join(target, MARKER), 'utf8'));
    if (data?.skill === 'study' && Array.isArray(data.files)) return data;
    return { foreign: true };
  } catch {
    return { broken: true }; // 쓰다가 끊긴 기록
  }
}

// 지우고 새로 만든다. 하드 링크가 걸린 파일에 덮어쓰면 바깥 파일까지 바뀌기 때문이다.
function replaceFile(file, write) {
  fs.rmSync(file, { force: true });
  write(file);
}

const writeMarker = (target, files) =>
  replaceFile(path.join(target, MARKER), (file) =>
    fs.writeFileSync(file, `${JSON.stringify({ skill: 'study', files }, null, 2)}\n`, { flag: 'wx' }));

export function install({ source = defaultSource(), target = defaultTarget(), dryRun = false } = {}) {
  source = path.resolve(source);
  target = path.resolve(target);
  if (!isStudySkill(source)) throw new Error(`원본에 name: study 인 SKILL.md 가 없습니다: ${source}`);

  if (overlaps(realish(source), realish(target))) {
    throw new Error(`대상과 원본이 겹칩니다: ${target}`);
  }

  const files = listSource(source);
  const stat = lstat(target);
  let previous = [];
  let update = false;
  if (stat) {
    if (stat.isSymbolicLink()) throw new Error(`대상이 링크입니다. 확인 후 직접 정리해 주세요: ${target}`);
    if (!stat.isDirectory()) throw new Error(`대상이 폴더가 아닙니다: ${target}`);
    const entries = fs.readdirSync(target);
    if (entries.length > 0) {
      const marker = readMarker(target);
      // 깨진 기록은 그것만 남았거나(첫 설치가 끊김) name: study 일 때만 우리 것으로 본다.
      const ours = marker?.files
        || (!marker?.foreign && isStudySkill(target))
        || (marker?.broken && entries.length === 1);
      if (!ours) throw new Error(`study 스킬이 아닌 폴더라 덮어쓰지 않습니다: ${target}`);
      previous = marker?.files?.filter(isSafeRel) ?? [];
      update = true;
    }
  }

  // 바꾸기 전에 전부 검사한다.
  // 대소문자만 바뀐 이름도 지운 뒤 다시 복사하므로 정확히 비교한다.
  const remove = previous.filter((rel) => !files.includes(rel) && rel !== MARKER && walkNoLink(target, rel)?.isFile());
  for (const rel of files) {
    const parts = rel.split('/');
    for (let i = 1; i < parts.length; i++) {
      const dir = parts.slice(0, i).join('/');
      const s = walkNoLink(target, dir);
      if (s && !s.isDirectory() && !remove.includes(dir)) throw new Error(`폴더 자리에 파일이 있습니다: ${dir}`);
    }
    const blocked = remove.some((r) => rel.startsWith(`${r}/`));
    if (!blocked && walkNoLink(target, rel)?.isDirectory()) {
      // 이전 설치가 남긴 빈 폴더가 될 경우만 허용한다.
      const left = fs.readdirSync(path.join(target, rel), { recursive: true, withFileTypes: true })
        .filter((e) => !e.isDirectory())
        .map((e) => path.relative(target, path.join(e.parentPath, e.name)).split(path.sep).join('/'))
        .filter((p) => !remove.includes(p));
      if (left.length) throw new Error(`파일 자리에 폴더가 있습니다: ${rel}`);
    }
  }

  const listed = new Set([...files, ...remove, MARKER].map((f) => f.toLowerCase()));
  const kept = stat
    ? fs.readdirSync(target, { recursive: true, withFileTypes: true })
      .filter((e) => !e.isDirectory())
      .map((e) => path.relative(target, path.join(e.parentPath, e.name)).split(path.sep).join('/'))
      .filter((p) => !listed.has(p.toLowerCase()))
      .sort()
    : [];
  const result = { target, dryRun, action: update ? 'update' : 'create', copy: files, remove, kept };
  if (dryRun) return result;

  fs.mkdirSync(target, { recursive: true });
  // 중간에 실패해도 다음 실행이 알아볼 수 있게 먼저 기록한다.
  writeMarker(target, [...new Set([...previous, ...files])].sort());
  for (const rel of remove) fs.rmSync(path.join(target, rel));
  // 지운 파일 때문에 비게 된 폴더만 정리한다.
  const emptied = new Set(remove.flatMap((rel) => {
    const parts = rel.split('/');
    return parts.slice(0, -1).map((_, i) => parts.slice(0, i + 1).join('/'));
  }));
  for (const dir of [...emptied].sort((a, b) => b.length - a.length)) {
    const full = path.join(target, dir);
    if (lstat(full)?.isDirectory() && fs.readdirSync(full).length === 0) fs.rmdirSync(full);
  }
  for (const rel of files) {
    const to = path.join(target, rel);
    // 위 검사를 통과한 폴더 자리는 빈 폴더뿐이다.
    if (lstat(to)?.isDirectory()) fs.rmSync(to, { recursive: true });
    fs.mkdirSync(path.dirname(to), { recursive: true });
    replaceFile(to, (file) => fs.copyFileSync(path.join(source, rel), file, fs.constants.COPYFILE_EXCL));
  }
  writeMarker(target, files);
  return result;
}

function parseArgs(argv) {
  const opts = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--dry-run') opts.dryRun = true;
    else if (argv[i] === '--target' && argv[i + 1] && !argv[i + 1].startsWith('--')) opts.target = argv[++i];
    else throw new Error(`알 수 없는 옵션입니다: ${argv[i]}\n사용법: node scripts/install-study.mjs [--target <study 폴더>] [--dry-run]`);
  }
  return opts;
}

if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) {
  try {
    console.log(JSON.stringify(install(parseArgs(process.argv.slice(2))), null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
