// study.mjs 의 CLI 계약(docs/skill/study-contract.md 6·7절)을 검사한다.
// 모든 실행은 임시 STUDY_HOME 을 쓴다. 실제 ~/.study 는 건드리지 않는다.
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import {
  cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, utimesSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SCRIPT = resolve(dirname(fileURLToPath(import.meta.url)), '../../skills/study/scripts/study.mjs');
const DAY1 = '2026-12-13T10:00:00';

let root;
let home;

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'study-test-'));
  home = join(root, 'home');
});
afterEach(() => {
  rmSync(root, { recursive: true, force: true });
});

function envFor(now, extra = {}) {
  // USERPROFILE/HOME 도 임시로 돌려, STUDY_HOME 이 빠져도 실제 홈에 쓰지 않게 한다.
  return { ...process.env, STUDY_HOME: home, STUDY_NOW: now, USERPROFILE: root, HOME: root, ...extra };
}

function run(args, { now = DAY1, input, env } = {}) {
  const r = spawnSync(process.execPath, [SCRIPT, ...args], { env: envFor(now, env), input, encoding: 'utf8' });
  return { code: r.status, stdout: r.stdout, stderr: r.stderr };
}

function ok(args, opts) {
  const r = run(args, opts);
  assert.equal(r.code, 0, `exit ${r.code}: ${r.stderr}`);
  return JSON.parse(r.stdout);
}

function fails(args, pattern, opts) {
  const r = run(args, opts);
  assert.notEqual(r.code, 0, `expected failure, got: ${r.stdout}`);
  assert.equal(r.stdout, '');
  if (pattern) assert.match(r.stderr, pattern);
  return r;
}

function init(title = 'Kotlin', opts) {
  return ok(['topic-init', '--title', title], opts).slug;
}

const at = (date) => `${date}T10:00:00`;
const add = (slug, text, opts) => ok(['review-add', '--topic', slug, '--text', text], opts);
const grade = (slug, id, result, opts, extra = []) =>
  ok(['review-grade', '--topic', slug, '--id', id, '--result', result, ...extra], opts);
const session = (slug, opts) => ok(['session-start', '--topic', slug], opts).session;
const topicStatus = (slug, opts) => ok(['status', '--topic', slug], opts).topic;

// ---------- 복습 일정 ----------

test('new review item is stage 0 and due tomorrow', () => {
  const slug = init();
  assert.deepEqual(add(slug, 'val 과 var 의 차이는?'), { id: 'r1', nextDue: '2026-12-14', created: true });
  assert.equal(ok(['review-due', '--topic', slug]).totalDue, 0);
  const due = ok(['review-due', '--topic', slug], { now: at('2026-12-14') });
  assert.deepEqual(due, {
    items: [{ id: 'r1', text: 'val 과 var 의 차이는?', stage: 0, dueDate: '2026-12-14' }],
    totalDue: 1,
  });
});

test('pass climbs the 1,3,7,14 ladder, then stage 3 pass becomes stable', () => {
  const slug = init();
  add(slug, 'q');
  assert.deepEqual(grade(slug, 'r1', 'pass', { now: at('2026-12-14') }), {
    id: 'r1', stage: 1, nextDue: '2026-12-17', state: 'learning',
  });
  assert.deepEqual(grade(slug, 'r1', 'pass', { now: at('2026-12-17') }), {
    id: 'r1', stage: 2, nextDue: '2026-12-24', state: 'learning',
  });
  assert.deepEqual(grade(slug, 'r1', 'pass', { now: at('2026-12-24') }), {
    id: 'r1', stage: 3, nextDue: '2027-01-07', state: 'learning',
  });
  assert.deepEqual(grade(slug, 'r1', 'pass', { now: at('2027-01-07') }), {
    id: 'r1', stage: 3, nextDue: '2027-01-21', state: 'stable',
  });
});

test('fail resets to stage 0, tomorrow, review_needed; next pass is learning again', () => {
  const slug = init();
  add(slug, 'q');
  grade(slug, 'r1', 'pass');
  grade(slug, 'r1', 'pass');
  assert.deepEqual(grade(slug, 'r1', 'fail', { now: at('2026-12-20') }), {
    id: 'r1', stage: 0, nextDue: '2026-12-21', state: 'review_needed',
  });
  assert.deepEqual(grade(slug, 'r1', 'pass', { now: at('2026-12-21') }), {
    id: 'r1', stage: 1, nextDue: '2026-12-24', state: 'learning',
  });
});

test('--intervals changes review-add and review-grade dates', () => {
  const slug = init();
  const added = ok(['review-add', '--topic', slug, '--text', 'q', '--intervals', '2,5']);
  assert.equal(added.nextDue, '2026-12-15');
  assert.deepEqual(grade(slug, 'r1', 'pass', {}, ['--intervals', '2,5']), {
    id: 'r1', stage: 1, nextDue: '2026-12-18', state: 'learning',
  });
  assert.deepEqual(grade(slug, 'r1', 'pass', {}, ['--intervals', '2,5']), {
    id: 'r1', stage: 1, nextDue: '2026-12-18', state: 'stable',
  });
});

test('a shorter --intervals list clamps an item that is already higher', () => {
  const slug = init();
  add(slug, 'q');
  grade(slug, 'r1', 'pass');
  grade(slug, 'r1', 'pass');
  grade(slug, 'r1', 'pass');
  assert.deepEqual(grade(slug, 'r1', 'pass', {}, ['--intervals', '1,2']), {
    id: 'r1', stage: 1, nextDue: '2026-12-15', state: 'stable',
  });
});

test('invalid --intervals and --result are rejected', () => {
  const slug = init();
  add(slug, 'q');
  for (const bad of ['', '0,3', '1,-2', '1.5', 'a,b', '1,,3']) {
    fails(['review-grade', '--topic', slug, '--id', 'r1', '--result', 'pass', '--intervals', bad], /intervals/);
  }
  fails(['review-grade', '--topic', slug, '--id', 'r1', '--result', 'maybe'], /result/);
  fails(['review-grade', '--topic', slug, '--id', 'r9', '--result', 'pass'], /r9/);
});

test('review-due sorts by date, limits to 5 by default and reports totalDue', () => {
  const slug = init();
  for (let i = 1; i <= 7; i += 1) add(slug, `q${i}`, { now: at(i === 7 ? '2026-12-10' : '2026-12-13') });
  const due = ok(['review-due', '--topic', slug], { now: at('2026-12-20') });
  assert.equal(due.totalDue, 7);
  assert.deepEqual(due.items.map((i) => i.id), ['r7', 'r1', 'r2', 'r3', 'r4']);
  assert.equal(ok(['review-due', '--topic', slug, '--limit', '2'], { now: at('2026-12-20') }).items.length, 2);
  fails(['review-due', '--topic', slug, '--limit', '0'], /limit/);
});

test('review-list shows every item; review-remove deletes one and ids are not reused', () => {
  const slug = init();
  add(slug, 'a');
  add(slug, 'b');
  assert.deepEqual(ok(['review-remove', '--topic', slug, '--id', 'r2']), { removed: 'r2' });
  assert.equal(add(slug, 'c').id, 'r3');
  const list = ok(['review-list', '--topic', slug]);
  assert.deepEqual(list.items.map((i) => [i.id, i.text, i.stage, i.state]), [
    ['r1', 'a', 0, 'learning'],
    ['r3', 'c', 0, 'learning'],
  ]);
  fails(['review-remove', '--topic', slug, '--id', 'r2'], /r2/);
});

test('review-add does not create a duplicate for the same text', () => {
  const slug = init();
  add(slug, 'what is a coroutine?');
  grade(slug, 'r1', 'pass');
  const again = add(slug, '  what is   a coroutine?\n');
  assert.deepEqual(again, { id: 'r1', nextDue: '2026-12-16', created: false });
  assert.equal(ok(['review-list', '--topic', slug]).items.length, 1);
});

test('empty text is rejected', () => {
  const slug = init();
  fails(['review-add', '--topic', slug, '--text', '   '], /text/);
  fails(['review-add', '--topic', slug, '--text', '-'], /text/, { input: '\n' });
});

test('parallel review-add calls do not lose items', async () => {
  const slug = init();
  const codes = await Promise.all(
    Array.from({ length: 8 }, (_, i) => new Promise((done) => {
      const child = spawn(process.execPath, [SCRIPT, 'review-add', '--topic', slug, '--text', `q${i}`], {
        env: envFor(DAY1),
        stdio: 'ignore',
      });
      child.on('close', done);
    })),
  );
  assert.deepEqual(codes, Array(8).fill(0));
  const items = ok(['review-list', '--topic', slug]).items;
  assert.equal(items.length, 8);
  assert.equal(new Set(items.map((i) => i.id)).size, 8);
  assert.deepEqual(readdirSync(join(home, slug)).sort(), ['reviews.json', 'topic.json']);
});

// ---------- 날짜 ----------

test('due dates roll over month end, leap day and year end', () => {
  const slug = init();
  assert.equal(add(slug, 'a', { now: at('2027-01-31') }).nextDue, '2027-02-01');
  assert.equal(add(slug, 'b', { now: at('2028-02-28') }).nextDue, '2028-02-29');
  assert.equal(add(slug, 'c', { now: at('2027-02-28') }).nextDue, '2027-03-01');
  assert.equal(add(slug, 'd', { now: '2026-12-31T23:59:59' }).nextDue, '2027-01-01');
});

test('dates are local dates, not UTC dates', () => {
  const slug = init();
  const env = { TZ: 'Asia/Seoul' };
  // 2026-12-31T16:00Z 는 서울에서 2027-01-01 이다.
  assert.equal(add(slug, 'a', { now: '2026-12-31T16:00:00Z', env }).nextDue, '2027-01-02');
  const west = { TZ: 'America/Los_Angeles' };
  assert.equal(add(slug, 'b', { now: '2027-01-01T03:00:00Z', env: west }).nextDue, '2027-01-01');
});

test('an invalid STUDY_NOW fails instead of using the real clock', () => {
  for (const bad of ['tomorrow', '2026-12-13', '2026-13-40T00:00:00']) {
    fails(['topic-init', '--title', 't'], /STUDY_NOW/, { now: bad });
  }
});

// ---------- 주제와 slug ----------

test('status is empty before any topic and creates nothing', () => {
  assert.deepEqual(ok(['status']), { topics: [] });
  assert.equal(existsSync(home), false);
});

test('topic-init keeps Korean titles and is idempotent', () => {
  const first = ok(['topic-init', '--title', '안드로이드 코루틴 기초']);
  assert.deepEqual(first, {
    slug: '안드로이드-코루틴-기초', dir: join(home, '안드로이드-코루틴-기초'), created: true, existing: [],
  });
  const again = ok(['topic-init', '--title', '  안드로이드   코루틴 기초 ']);
  assert.deepEqual(again, { ...first, created: false });
  assert.equal(topicStatus(first.slug).title, '안드로이드 코루틴 기초');
});

function put(slug, path, content = 'x') {
  const full = join(home, slug, path);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, content);
}

test('topic-init reports study material left in a folder that has no topic.json yet', () => {
  put('kotlin', 'sources/2026-12-01-메모.md', '원문');
  put('kotlin', 'sources/pdf/a.pdf');
  put('kotlin', 'shelf.md', '# 서가');
  const made = ok(['topic-init', '--title', 'Kotlin']);
  assert.equal(made.created, true);
  assert.deepEqual(made.existing, ['shelf.md', 'sources/2026-12-01-메모.md', 'sources/pdf/a.pdf']);
  assert.equal(readFileSync(join(home, 'kotlin', 'shelf.md'), 'utf8'), '# 서가');
});

test('topic-init reports study material for an existing topic, by title and by --slug', () => {
  const slug = init();
  put(slug, 'shelf.md');
  put(slug, 'sources/a.md');
  const material = ['shelf.md', 'sources/a.md'];
  assert.deepEqual(ok(['topic-init', '--title', 'Kotlin']).existing, material);
  assert.deepEqual(ok(['topic-init', '--title', 'other', '--slug', slug]).existing, material);
});

test('topic-init lists only shelf.md and files under sources/', () => {
  const slug = init();
  put(slug, 'plan.md');
  put(slug, 'notes/cornell/a.md');
  mkdirSync(join(home, slug, 'sources', 'empty'), { recursive: true });
  assert.deepEqual(ok(['topic-init', '--title', 'Kotlin']).existing, []);
});

test('decomposed (NFD) Korean input finds the same topic', () => {
  const slug = init('한글');
  assert.equal(topicStatus(slug.normalize('NFD')).slug, slug);
  assert.equal(ok(['topic-init', '--title', '한글'.normalize('NFD')]).created, false);
});

test('different titles that reduce to the same slug get separate topics', () => {
  assert.equal(init('C++'), 'c');
  assert.equal(init('C#'), 'c-2');
  assert.equal(init('C++'), 'c');
  assert.equal(init('C#'), 'c-2');
});

test('Windows reserved names and symbol-only titles become safe slugs', () => {
  for (const title of ['CON', 'nul', 'com1', 'LPT9', 'aux']) {
    const slug = init(title);
    assert.equal(slug, `${title.toLowerCase()}-topic`);
    assert.equal(existsSync(join(home, slug, 'topic.json')), true);
  }
  assert.match(init('!!! ???'), /^topic-[0-9a-f]+$/);
  assert.equal(init('a/b\\c:d*e?f"g<h>i|j.'), 'a-b-c-d-e-f-g-h-i-j');
  assert.ok([...init('가'.repeat(300))].length <= 60);
});

test('--slug is used as given when it is safe', () => {
  assert.equal(ok(['topic-init', '--title', '선형대수', '--slug', 'linear-algebra']).slug, 'linear-algebra');
  assert.equal(ok(['topic-init', '--title', 'other', '--slug', 'linear-algebra']).created, false);
  assert.equal(topicStatus('linear-algebra').title, '선형대수');
});

test('path traversal is rejected everywhere a name becomes a path', () => {
  const slug = init();
  const bad = ['..', '.', '../x', '..\\x', 'a/b', 'a\\b', 'C:x', 'con', 'x.', 'x ', ''];
  for (const value of bad) {
    fails(['topic-init', '--title', 't', '--slug', value], /slug/);
    fails(['status', '--topic', value], /slug/);
    fails(['review-add', '--topic', value, '--text', 'q'], /slug/);
  }
  for (const value of ['../x', '..\\x', 'a/b', '..']) {
    fails(['attempt-save', '--topic', slug, '--session', value, '--kind', 'attempt', '--text', 'a'], /session/);
    fails(['log', '--topic', slug, '--type', 'note', '--session', value], /session/);
  }
  fails(['attempt-save', '--topic', slug, '--session', 's1', '--kind', '../../x', '--text', 'a'], /kind/);
  assert.deepEqual(readdirSync(root), ['home']);
  assert.deepEqual(readdirSync(home), [slug]);
});

test('commands on a missing topic fail and create nothing', () => {
  fails(['review-add', '--topic', 'nope', '--text', 'q'], /not found/);
  fails(['status', '--topic', 'nope'], /not found/);
  fails(['session-start', '--topic', 'nope'], /not found/);
  assert.equal(existsSync(home), false);
});

test('topic-set stores webResearch and rejects other keys and values', () => {
  const slug = init();
  assert.equal(topicStatus(slug).webResearch, 'unset');
  assert.deepEqual(ok(['topic-set', '--topic', slug, '--key', 'webResearch', '--value', 'no']), {
    slug, webResearch: 'no',
  });
  assert.equal(topicStatus(slug).webResearch, 'no');
  fails(['topic-set', '--topic', slug, '--key', 'title', '--value', 'x'], /key/);
  fails(['topic-set', '--topic', slug, '--key', 'webResearch', '--value', 'maybe'], /value/);
});

test('status reports per-topic fields and totals', () => {
  const a = init('a');
  const b = init('b');
  add(a, 'q1');
  add(a, 'q2');
  session(b, { now: at('2026-12-14') });
  const all = ok(['status'], { now: at('2026-12-14') });
  assert.deepEqual(all.topics, [
    {
      slug: 'b', title: 'b', dueCount: 0, lastStudied: '2026-12-14', studiedThisWeek: true,
      retroDue: false, webResearch: 'unset',
    },
    {
      slug: 'a', title: 'a', dueCount: 2, lastStudied: null, studiedThisWeek: false,
      retroDue: false, webResearch: 'unset',
    },
  ]);
  assert.deepEqual(topicStatus(a, { now: at('2026-12-14') }), {
    slug: 'a', title: 'a', dir: join(home, 'a'), webResearch: 'unset',
    dueCount: 2, nextDue: '2026-12-14', retroDue: false, items: 2,
  });
  assert.equal(topicStatus(b).nextDue, null);
});

const thisWeek = (date) => ok(['status'], { now: at(date) }).topics[0].studiedThisWeek;

test('studiedThisWeek is true from Monday to Sunday of the same week', () => {
  const slug = init();
  session(slug, { now: at('2026-12-07') }); // 월요일
  assert.equal(thisWeek('2026-12-07'), true, 'same day');
  assert.equal(thisWeek('2026-12-13'), true, 'Sunday of the same week');
  assert.equal(thisWeek('2026-12-14'), false, 'next Monday');
});

test('studiedThisWeek turns over between Sunday and Monday', () => {
  const slug = init();
  session(slug, { now: '2026-12-13T23:59:59' }); // 일요일
  assert.equal(thisWeek('2026-12-14'), false, 'last Sunday seen from Monday');
  session(slug, { now: '2026-12-14T00:00:00' }); // 월요일
  assert.equal(thisWeek('2026-12-14'), true, 'this Monday');
  assert.equal(thisWeek('2026-12-20'), true, 'this Monday seen from Sunday');
});

test('studiedThisWeek keeps one week across the new year', () => {
  const slug = init();
  session(slug, { now: at('2026-12-31') }); // 목요일
  assert.equal(thisWeek('2027-01-03'), true, 'Sunday of the same week, next year');
  assert.equal(thisWeek('2027-01-04'), false, 'next Monday');
});

test('studiedThisWeek is false for a topic without a session', () => {
  init();
  assert.equal(thisWeek('2026-12-13'), false);
});

test('status ignores folders that are not topics', () => {
  const slug = init();
  mkdirSync(join(home, 'random-folder'));
  writeFileSync(join(home, 'stray.txt'), 'x');
  assert.deepEqual(ok(['status']).topics.map((t) => t.slug), [slug]);
});

test('STUDY_HOME unset falls back to ~/.study', () => {
  const r = run(['topic-init', '--title', 't'], { env: { STUDY_HOME: '' } });
  assert.equal(r.code, 0, r.stderr);
  assert.equal(JSON.parse(r.stdout).dir, join(root, '.study', 't'));
});

// ---------- 회고 ----------

test('retroDue needs 7 days and at least one session after the reference', () => {
  const slug = init();
  const due = (date) => topicStatus(slug, { now: at(date) }).retroDue;
  assert.equal(due('2027-01-30'), false, 'no session yet');
  session(slug, { now: at('2026-12-13') });
  assert.equal(due('2026-12-19'), false, '6 days');
  assert.equal(due('2026-12-20'), true, '7 days');
});

test('retro and retro_declined both restart the 7-day clock', () => {
  for (const [type, title] of [['retro', 'one'], ['retro_declined', 'two']]) {
    const slug = init(title);
    const due = (date) => topicStatus(slug, { now: at(date) }).retroDue;
    session(slug, { now: at('2026-12-13') });
    ok(['log', '--topic', slug, '--type', type], { now: at('2026-12-20') });
    assert.equal(due('2027-01-30'), false, `${type}: no session since`);
    session(slug, { now: at('2026-12-21') });
    assert.equal(due('2026-12-26'), false, `${type}: 6 days`);
    assert.equal(due('2026-12-27'), true, `${type}: 7 days`);
  }
});

// ---------- 세션, 로그, 시도 ----------

test('session ids are unique and log/count work per session', () => {
  const slug = init();
  const s1 = session(slug);
  const s2 = session(slug);
  assert.notEqual(s1, s2);
  assert.match(s1, /^[A-Za-z0-9_-]+$/);
  assert.deepEqual(ok(['log', '--topic', slug, '--type', 'hint', '--session', s1]), { ok: true });
  ok(['log', '--topic', slug, '--type', 'hint', '--session', s1, '--text', '둘째 힌트']);
  ok(['log', '--topic', slug, '--type', 'hint', '--session', s2]);
  ok(['log', '--topic', slug, '--type', 'session_end']);
  assert.deepEqual(ok(['count', '--topic', slug, '--session', s1, '--type', 'hint']), { count: 2 });
  assert.deepEqual(ok(['count', '--topic', slug, '--session', s1, '--type', 'skip']), { count: 0 });
  fails(['log', '--topic', slug, '--type', 'bogus'], /type/);
  fails(['count', '--topic', slug, '--session', s1, '--type', 'bogus'], /type/);
});

test('attempt-save never overwrites, even within the same second', () => {
  const slug = init();
  const s = session(slug);
  const save = (text, kind = 'attempt') =>
    ok(['attempt-save', '--topic', slug, '--session', s, '--kind', kind, '--text', text]).path;
  const paths = [save('first'), save('second'), save('third'), save('모르겠어', 'pretest'), save('r', 'restate')];
  assert.equal(new Set(paths).size, 5);
  for (const p of paths) assert.equal(dirname(p), join(home, slug, 'attempts'));
  assert.match(readFileSync(paths[0], 'utf8'), /first/);
  assert.match(readFileSync(paths[1], 'utf8'), /second/);
  assert.match(readFileSync(paths[3], 'utf8'), /모르겠어/);
  assert.equal(readdirSync(join(home, slug, 'attempts')).length, 5);
  fails(['attempt-save', '--topic', slug, '--session', s, '--kind', 'other', '--text', 'a'], /kind/);
});

// ---------- 글 입력 ----------

test('--text - reads UTF-8 Korean with quotes and newlines from stdin', () => {
  const slug = init();
  const s = session(slug);
  const text = '한글 "큰따옴표" 와 \'작은따옴표\'\n$HOME `backtick` %PATH% & | 둘째 줄';
  const { path } = ok(['attempt-save', '--topic', slug, '--session', s, '--kind', 'attempt', '--text', '-'], {
    input: `${text}\n`,
  });
  assert.ok(readFileSync(path, 'utf8').endsWith(`\n\n${text}\n`));
});

test('a UTF-8 BOM and CRLF from a Windows pipe are removed', () => {
  const slug = init();
  ok(['review-add', '--topic', slug, '--text', '-'], { input: '﻿코루틴이란?\r\n' });
  assert.equal(ok(['review-list', '--topic', slug]).items[0].text, '코루틴이란?');
});

test('stdin that is not UTF-8 fails instead of saving broken text', () => {
  const slug = init();
  // "한글" 의 CP949 바이트.
  fails(['review-add', '--topic', slug, '--text', '-'], /UTF-8/, { input: Buffer.from([0xc7, 0xd1, 0xb1, 0xdb]) });
  assert.equal(ok(['review-list', '--topic', slug]).items.length, 0);
});

test('a text that starts with dashes is accepted', () => {
  const slug = init();
  add(slug, '--force 옵션은 무엇을 하는가?');
  assert.equal(ok(['review-list', '--topic', slug]).items[0].text, '--force 옵션은 무엇을 하는가?');
});

// ---------- 손상 파일 ----------

test('corrupt files fail loudly and are never overwritten', () => {
  const slug = init();
  const s = session(slug);
  add(slug, 'q');
  const cases = [
    ['reviews.json', '{"nextId": 2, "items": [', [
      ['review-add', '--topic', slug, '--text', 'new'],
      ['review-due', '--topic', slug],
      ['review-grade', '--topic', slug, '--id', 'r1', '--result', 'pass'],
      ['review-remove', '--topic', slug, '--id', 'r1'],
      ['status'],
      ['status', '--topic', slug],
    ]],
    ['reviews.json', '{"items": "oops"}', [['review-add', '--topic', slug, '--text', 'new']]],
    ['reviews.json', '', [['review-add', '--topic', slug, '--text', 'new']]],
    ['topic.json', 'not json', [
      ['status'],
      ['topic-init', '--title', 'Kotlin'],
      ['topic-set', '--topic', slug, '--key', 'webResearch', '--value', 'yes'],
    ]],
    ['topic.json', '{}', [['topic-set', '--topic', slug, '--key', 'webResearch', '--value', 'yes']]],
    ['log.jsonl', '{"type":"note"\n', [
      ['log', '--topic', slug, '--type', 'note'],
      ['session-start', '--topic', slug],
      ['count', '--topic', slug, '--session', s, '--type', 'note'],
      ['status', '--topic', slug],
    ]],
  ];
  for (const [file, content, commands] of cases) {
    const path = join(home, slug, file);
    const original = readFileSync(path, 'utf8');
    writeFileSync(path, content);
    for (const args of commands) {
      fails(args, new RegExp(file.replace('.', '\\.')));
      assert.equal(readFileSync(path, 'utf8'), content, `${args[0]} changed ${file}`);
    }
    writeFileSync(path, original);
  }
});

// ---------- 사용법 오류 ----------

test('unknown commands, unknown options and missing options fail', () => {
  const slug = init();
  fails([], /command/);
  fails(['nope'], /command/);
  fails(['status', '--bogus', 'x'], /bogus/);
  fails(['status', 'extra'], /extra/);
  fails(['review-add', '--topic', slug], /--text/);
  fails(['review-add', '--topic', slug, '--text'], /--text/);
  fails(['review-add', '--text', 'q'], /--topic/);
  fails(['review-add', '--topic', slug, '--topic', slug, '--text', 'q'], /--topic/);
});

// ---------- 죽은 프로세스의 잠금 ----------

// 특정 fs 호출 직후에 처음 한 번 멈추게 해서, 겹치는 순간을 시험마다 똑같이 만든다.
const HOOK = `
import fs from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
const { HOOK_ON, HOOK_PATH, HOOK_MS, HOOK_SIGNAL } = process.env;
let done = false;
for (const name of HOOK_ON.split(',')) {
  const original = fs[name];
  fs[name] = (path, ...rest) => {
    const result = original(path, ...rest);
    if (!done && new RegExp(HOOK_PATH).test(String(path))) {
      done = true;
      if (HOOK_SIGNAL) fs.writeFileSync(HOOK_SIGNAL, '');
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, Number(HOOK_MS));
    }
    return result;
  };
}
syncBuiltinESMExports();
`;

function hooked(args, hookEnv) {
  const hook = join(root, 'hook.mjs');
  writeFileSync(hook, HOOK);
  const child = spawn(process.execPath, ['--import', pathToFileURL(hook).href, SCRIPT, ...args], {
    env: envFor(DAY1, hookEnv),
    stdio: 'ignore',
  });
  return { child, closed: new Promise((done) => child.on('close', done)) };
}

const pause = (ms) => new Promise((done) => setTimeout(done, ms));

// 잠금을 쥔 채 reviews.json 을 읽던 프로세스를 강제 종료한다.
async function killWhileLocked(slug) {
  const signal = join(root, 'locked');
  const holder = hooked(['review-add', '--topic', slug, '--text', 'killed'], {
    HOOK_ON: 'readFileSync', HOOK_PATH: 'reviews\\.json$', HOOK_MS: '30000', HOOK_SIGNAL: signal,
  });
  for (let i = 0; i < 500 && !existsSync(signal); i += 1) await pause(20);
  assert.ok(existsSync(signal), 'holder never took the lock');
  holder.child.kill('SIGKILL');
  await holder.closed;
  assert.ok(existsSync(join(home, slug, '.lock')), 'no leftover lock to test with');
}

test('a lock left by a killed process does not block the next command', async () => {
  const slug = init();
  add(slug, 'seed');
  await killWhileLocked(slug);
  const started = Date.now();
  assert.equal(add(slug, 'next').created, true);
  assert.ok(Date.now() - started < 5000, `waited ${Date.now() - started} ms`);
  assert.equal(existsSync(join(home, slug, '.lock')), false);
});

test('two processes that find the same dead lock do not both get in', async () => {
  const slug = init();
  add(slug, 'seed');
  await killWhileLocked(slug);
  const lock = join(home, slug, '.lock');
  const old = new Date(Date.now() - 60_000);
  for (const name of readdirSync(lock)) utimesSync(join(lock, name), old, old);
  utimesSync(lock, old, old);

  // a 는 잠금을 살펴본 직후 멈추고, b 는 그사이 잠금을 넘겨받아 안에서 오래 머문다.
  const a = hooked(['review-add', '--topic', slug, '--text', 'a'], {
    HOOK_ON: 'statSync,readdirSync', HOOK_PATH: '\\.lock$', HOOK_MS: '1500',
  });
  await pause(500);
  const b = hooked(['review-add', '--topic', slug, '--text', 'b'], {
    HOOK_ON: 'readFileSync', HOOK_PATH: 'reviews\\.json$', HOOK_MS: '3000',
  });
  const codes = await Promise.all([a.closed, b.closed]);
  const texts = ok(['review-list', '--topic', slug]).items.map((i) => i.text).sort();
  assert.deepEqual(texts, ['a', 'b', 'seed']);
  assert.deepEqual(codes, [0, 0]);
});

// ---------- 저장 폴더 안의 별난 폴더 ----------

test('a topic folder that is a junction is listed and not duplicated', () => {
  const slug = init('Beta');
  const elsewhere = join(root, 'synced');
  cpSync(join(home, slug), elsewhere, { recursive: true });
  rmSync(join(home, slug), { recursive: true });
  symlinkSync(elsewhere, join(home, slug), 'junction');
  assert.deepEqual(ok(['status']).topics.map((t) => t.slug), [slug]);
  assert.deepEqual(ok(['topic-init', '--title', 'Beta']), { slug, dir: join(home, slug), created: false, existing: [] });
});

test('status lists only slugs that other commands accept', () => {
  const slug = init('Alpha');
  // 탐색기에서 복사해 붙인 폴더.
  cpSync(join(home, slug), join(home, `${slug} - 복사본`), { recursive: true });
  const listed = ok(['status']).topics.map((t) => t.slug);
  assert.deepEqual(listed, [slug]);
  assert.equal(topicStatus(listed[0]).title, 'Alpha');
});

// ---------- date-add ----------

test('date-add moves a date by days across month, leap day and year end', () => {
  const add3 = (from, days) => ok(['date-add', '--from', from, '--days', String(days)]);
  assert.deepEqual(add3('2026-12-13', 21), { from: '2026-12-13', days: 21, date: '2027-01-03' });
  assert.deepEqual(add3('2027-01-03', -14), { from: '2027-01-03', days: -14, date: '2026-12-20' });
  assert.deepEqual(add3('2026-12-13', 0), { from: '2026-12-13', days: 0, date: '2026-12-13' });
  assert.equal(add3('2028-02-28', 1).date, '2028-02-29');
  assert.equal(add3('2027-02-28', 1).date, '2027-03-01');
});

test('date-add without --from starts at the local date of STUDY_NOW and creates nothing', () => {
  const env = { TZ: 'Asia/Seoul' };
  assert.deepEqual(ok(['date-add', '--days', '1'], { now: '2026-12-31T16:00:00Z', env }), {
    from: '2027-01-01', days: 1, date: '2027-01-02',
  });
  assert.equal(existsSync(home), false);
});

test('date-add rejects bad day counts, bad or missing dates and --topic', () => {
  for (const bad of ['', '1.5', 'a', '+3', '10000', '1e2']) fails(['date-add', '--days', bad], /days/);
  for (const bad of ['', 'today', '2026-2-3', '2026-02-30', '2026-13-01', '2027-02-29']) {
    fails(['date-add', '--days', '1', '--from', bad], /from/);
  }
  fails(['date-add'], /--days/);
  fails(['date-add', '--days', '1', '--topic', 'x'], /--topic/);
});

// ---------- restate-check ----------

const check = (payload) => ok(['restate-check', '--text', '-'], { input: JSON.stringify(payload) });
const words = (n) => Array.from({ length: n }, (_, i) => `w${i + 1}`).join(' ');

test('restate-check reports the longest copied run and which terms appear', () => {
  const source = '코루틴은 중단 지점에서 스레드를 내어 주고 나중에 다시 재개될 수 있다';
  assert.deepEqual(check({ source, answer: `내 말로는, ${source}`, terms: ['재개', '블로킹', '중단지점'] }), {
    longestRun: 11, copied: true, foundTerms: ['재개', '중단지점'], missingTerms: ['블로킹'],
  });
  assert.equal(existsSync(home), false);
});

test('restate-check calls it copied from 8 consecutive words, not 7', () => {
  const answer = (n) => `앞말 ${words(n)} 뒷말`;
  assert.deepEqual(check({ source: words(12), answer: answer(7) }), {
    longestRun: 7, copied: false, foundTerms: [], missingTerms: [],
  });
  assert.deepEqual(check({ source: words(12), answer: answer(8) }), {
    longestRun: 8, copied: true, foundTerms: [], missingTerms: [],
  });
  // 끊어진 두 구간은 더하지 않는다.
  assert.equal(check({ source: words(12), answer: 'w1 w2 w3 w4 사이 w5 w6 w7 w8' }).longestRun, 4);
  assert.equal(check({ source: words(3), answer: '전혀 다른 말' }).longestRun, 0);
});

test('restate-check ignores case, surrounding punctuation, NFD and line breaks', () => {
  const result = check({
    source: '"Suspend" 함수는, 스레드를 (막지) 않는다.',
    answer: 'suspend 함수는\n스레드를   막지 - 않는다!'.normalize('NFD'),
    terms: ['SUSPEND함수', '스레드 를'],
  });
  assert.deepEqual(result, { longestRun: 5, copied: false, foundTerms: ['SUSPEND함수', '스레드 를'], missingTerms: [] });
});

test('restate-check rejects input that is not the expected JSON and takes no --topic', () => {
  const bad = [
    'not json', '[]', 'null', '"x"',
    '{"answer":"a"}', '{"source":"a"}', '{"source":" ","answer":"a"}', '{"source":"a","answer":""}',
    '{"source":1,"answer":"a"}', '{"source":"a","answer":"a","terms":"a"}',
    '{"source":"a","answer":"a","terms":[1]}', '{"source":"a","answer":"a","terms":[" "]}',
  ];
  for (const input of bad) fails(['restate-check', '--text', '-'], /restate-check/, { input });
  fails(['restate-check'], /--text/);
  fails(['restate-check', '--text', '-', '--topic', 'x'], /--topic/, { input: '{}' });
  assert.equal(existsSync(home), false);
});
