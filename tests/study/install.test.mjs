// 모든 테스트는 임시 폴더만 쓴다. 실제 ~/.claude 는 건드리지 않는다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { install, MARKER } from '../../scripts/install-study.mjs';

const SKILL = '---\nname: study\ndescription: test\n---\nbody\n';
const script = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'scripts', 'install-study.mjs');

function write(root, rel, text) {
  const file = path.join(root, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
}
const read = (root, rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const exists = (root, rel) => fs.existsSync(path.join(root, rel));

function setup(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'study-install-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const source = path.join(root, 'repo', 'skills', 'study');
  write(source, 'SKILL.md', SKILL);
  write(source, 'references/a.md', 'a1');
  write(source, 'scripts/study.mjs', 'code');
  return { root, source, target: path.join(root, 'home', '.claude', 'skills', 'study') };
}

function link(t, to, at, type) {
  try {
    fs.symlinkSync(to, at, type);
    return true;
  } catch (error) {
    if (error.code !== 'EPERM') throw error;
    t.skip('링크를 만들 권한이 없음');
    return false;
  }
}

test('새 설치: 파일과 설치 기록을 만든다', (t) => {
  const { source, target } = setup(t);
  const result = install({ source, target });
  assert.equal(result.action, 'create');
  assert.equal(read(target, 'references/a.md'), 'a1');
  assert.deepEqual(JSON.parse(read(target, MARKER)).files, ['SKILL.md', 'references/a.md', 'scripts/study.mjs']);
});

test('dry-run 은 아무것도 바꾸지 않는다', (t) => {
  const { source, target } = setup(t);
  const result = install({ source, target, dryRun: true });
  assert.equal(result.copy.length, 3);
  assert.equal(fs.existsSync(target), false);

  install({ source, target });
  fs.rmSync(path.join(source, 'references/a.md'));
  write(source, 'SKILL.md', `${SKILL}new\n`);
  assert.deepEqual(install({ source, target, dryRun: true }).remove, ['references/a.md']);
  assert.equal(read(target, 'references/a.md'), 'a1');
  assert.equal(read(target, 'SKILL.md'), SKILL);
});

test('갱신: 원본에서 없어진 파일만 지우고, 사용자가 넣은 파일은 남긴다', (t) => {
  const { source, target } = setup(t);
  install({ source, target });
  write(target, 'mine.txt', 'user');
  fs.rmSync(path.join(source, 'references'), { recursive: true });
  write(source, 'scripts/study.mjs', 'code2');
  const result = install({ source, target });
  assert.equal(result.action, 'update');
  assert.deepEqual(result.remove, ['references/a.md']);
  assert.deepEqual(result.kept, ['mine.txt']);
  assert.equal(exists(target, 'references'), false);
  assert.equal(read(target, 'scripts/study.mjs'), 'code2');
  assert.equal(read(target, 'mine.txt'), 'user');
});

test('파일과 폴더가 서로 바뀌어도 갱신한다', (t) => {
  const { source, target } = setup(t);
  write(source, 'x', 'file');
  write(source, 'y/z', 'nested');
  install({ source, target });
  fs.rmSync(path.join(source, 'x'));
  fs.rmSync(path.join(source, 'y'), { recursive: true });
  write(source, 'x/inner', 'now dir');
  write(source, 'y', 'now file');
  install({ source, target });
  assert.equal(read(target, 'x/inner'), 'now dir');
  assert.equal(read(target, 'y'), 'now file');
});

test('대소문자만 바뀐 파일 이름은 새 이름으로 남는다', (t) => {
  const { source, target } = setup(t);
  install({ source, target });
  fs.renameSync(path.join(source, 'references/a.md'), path.join(source, 'references/A.md'));
  install({ source, target });
  assert.deepEqual(fs.readdirSync(path.join(target, 'references')), ['A.md']);
});

test('설치 기록이 없어도 name: study 면 갱신하고, 모르는 파일은 지우지 않는다', (t) => {
  const { source, target } = setup(t);
  write(target, 'SKILL.md', '﻿---\r\nname: "study"\r\n---\r\nold\r\n');
  write(target, 'old.md', 'old');
  const result = install({ source, target });
  assert.equal(result.action, 'update');
  assert.deepEqual(result.remove, []);
  assert.deepEqual(result.kept, ['old.md']);
  assert.equal(read(target, 'SKILL.md'), SKILL);
  assert.ok(exists(target, MARKER));
});

test('관계없는 폴더는 거부한다', (t) => {
  const { source, target } = setup(t);
  for (const [rel, text] of [
    ['notes.txt', 'x'],
    ['SKILL.md', '---\nname: other\n---\n'],
    ['SKILL.md', '# 제목\nname: study\n'],
    [MARKER, '{"skill":"other","files":[]}'],
  ]) {
    fs.rmSync(target, { recursive: true, force: true });
    write(target, rel, text);
    assert.throws(() => install({ source, target }), /덮어쓰지 않습니다/);
    assert.deepEqual(fs.readdirSync(target), [rel]);
    assert.equal(read(target, rel), text);
  }
});

test('빈 폴더에는 설치한다', (t) => {
  const { source, target } = setup(t);
  fs.mkdirSync(target, { recursive: true });
  install({ source, target });
  assert.ok(exists(target, 'SKILL.md'));
});

test('원본과 겹치는 대상, study 가 아닌 원본은 거부한다', (t) => {
  const { root, source, target } = setup(t);
  assert.throws(() => install({ source, target: source }), /겹칩니다/);
  assert.throws(() => install({ source, target: path.join(source, 'sub') }), /겹칩니다/);
  assert.throws(() => install({ source, target: path.join(root, 'repo') }), /겹칩니다/);
  assert.equal(read(source, 'SKILL.md'), SKILL);
  write(source, 'SKILL.md', '---\nname: other\n---\n');
  assert.throws(() => install({ source, target }), /SKILL\.md/);
});

test('설치 기록의 바깥 경로는 무시한다', (t) => {
  const { root, source, target } = setup(t);
  install({ source, target });
  write(root, 'home/.claude/skills/victim', 'keep');
  write(root, 'absolute-victim', 'keep');
  write(target, MARKER, JSON.stringify({
    skill: 'study',
    files: ['../victim', '..\\victim', path.join(root, 'absolute-victim')],
  }));
  assert.deepEqual(install({ source, target }).remove, []);
  assert.equal(read(root, 'home/.claude/skills/victim'), 'keep');
  assert.equal(read(root, 'absolute-victim'), 'keep');
});

test('대상 안의 폴더 링크를 따라 쓰거나 지우지 않는다', (t) => {
  const { root, source, target } = setup(t);
  install({ source, target });
  const outside = path.join(root, 'outside');
  write(outside, 'a.md', 'outside');
  fs.rmSync(path.join(target, 'references'), { recursive: true });
  if (!link(t, outside, path.join(target, 'references'), 'junction')) return;

  assert.throws(() => install({ source, target }), /링크/);
  fs.rmSync(path.join(source, 'references'), { recursive: true });
  assert.throws(() => install({ source, target }), /링크/);
  assert.equal(read(outside, 'a.md'), 'outside');
});

test('대상 자체가 링크면 거부한다', (t) => {
  const { root, source, target } = setup(t);
  const outside = path.join(root, 'outside');
  write(outside, 'SKILL.md', `${SKILL}outside\n`);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  if (!link(t, outside, target, 'junction')) return;
  assert.throws(() => install({ source, target }), /링크/);
  assert.equal(read(outside, 'SKILL.md'), `${SKILL}outside\n`);
});

test('하드 링크된 파일을 갱신해도 바깥 파일은 그대로다', (t) => {
  const { root, source, target } = setup(t);
  install({ source, target });
  write(root, 'outside.md', 'outside');
  fs.rmSync(path.join(target, 'references/a.md'));
  fs.linkSync(path.join(root, 'outside.md'), path.join(target, 'references/a.md'));
  install({ source, target });
  assert.equal(read(target, 'references/a.md'), 'a1');
  assert.equal(read(root, 'outside.md'), 'outside');
});

test('CLI: 기본 위치는 <home>/.claude/skills/study 하나뿐이고 오류는 0 아닌 코드다', (t) => {
  const { root } = setup(t);
  const copy = path.join(root, 'repo', 'scripts', 'install-study.mjs');
  fs.mkdirSync(path.dirname(copy), { recursive: true });
  fs.copyFileSync(script, copy);
  const home = path.join(root, 'fakehome');
  fs.mkdirSync(home);
  const run = (...args) => spawnSync(process.execPath, [copy, ...args], {
    encoding: 'utf8',
    env: { ...process.env, HOME: home, USERPROFILE: home },
    timeout: 30000,
  });
  const target = path.join(home, '.claude', 'skills', 'study');

  const dry = run('--dry-run');
  assert.equal(dry.status, 0, dry.stderr);
  assert.equal(JSON.parse(dry.stdout).target, target);
  assert.deepEqual(fs.readdirSync(home), []);

  const real = run();
  assert.equal(real.status, 0, real.stderr);
  assert.ok(exists(target, 'SKILL.md'));
  assert.deepEqual(fs.readdirSync(home), ['.claude']);

  const custom = path.join(root, 'custom');
  assert.equal(run('--target', custom).status, 0);
  assert.ok(exists(custom, 'SKILL.md'));

  for (const args of [['--nope'], ['--target'], ['--target', '--dry-run']]) {
    const bad = run(...args);
    assert.equal(bad.status, 1);
    assert.match(bad.stderr, /사용법/);
  }
});

test('기록을 쓰다 끊긴 설치는 다시 실행하면 이어서 된다', (t) => {
  const { source, target } = setup(t);
  for (const partial of ['', '{\n  "skill": "st']) {
    fs.rmSync(target, { recursive: true, force: true });
    write(target, MARKER, partial);
    assert.equal(install({ source, target }).action, 'update');
    assert.equal(read(target, 'SKILL.md'), SKILL);
  }
  write(target, MARKER, '');
  assert.equal(install({ source, target }).action, 'update');

  // 기록이 깨졌고 다른 파일도 있는데 study 스킬이 아니면 여전히 거부한다.
  fs.rmSync(target, { recursive: true, force: true });
  write(target, MARKER, '');
  write(target, 'notes.txt', 'x');
  assert.throws(() => install({ source, target }), /덮어쓰지 않습니다/);
  assert.equal(read(target, 'notes.txt'), 'x');
});

test('경로 글자가 달라도 원본과 같은 폴더면 거부한다(UNC 공유)', (t) => {
  const { source } = setup(t);
  const unc = (p) => `\\\\localhost\\${p[0]}$${p.slice(2)}`;
  if (process.platform !== 'win32' || !fs.existsSync(unc(source))) {
    t.skip('관리 공유에 접근할 수 없음');
    return;
  }
  for (const target of [unc(source), path.join(unc(source), 'sub'), unc(path.dirname(source))]) {
    assert.throws(() => install({ source, target }), /겹칩니다/);
  }
  assert.equal(read(source, 'SKILL.md'), SKILL);
});
