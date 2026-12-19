#!/usr/bin/env node
// study 스킬의 기록 스크립트. 날짜 계산, 시각 기록, 복습 일정, 재진술 베낌 확인을 맡는다.
// 사용법은 references/records.md, 인터페이스 정본은 docs/skill/study-contract.md 7절.
import { createHash, randomBytes } from 'node:crypto';
import {
  existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmdirSync, rmSync, statSync, unlinkSync,
  writeFileSync,
} from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';

const DEFAULT_INTERVALS = [1, 3, 7, 14];
const DEFAULT_DUE_LIMIT = 5;
const RETRO_DAYS = 7;
const SLUG_MAX = 60;
const LOG_TYPES = ['session_end', 'skip', 'hint', 'explain', 'restate', 'retro', 'retro_declined', 'note'];
const ATTEMPT_KINDS = ['pretest', 'attempt', 'restate'];
const WEB_VALUES = ['yes', 'no', 'unset'];
const REVIEW_STATES = ['learning', 'review_needed', 'stable'];
const WINDOWS_RESERVED = /^(con|prn|aux|nul|com[0-9¹²³]|lpt[0-9¹²³])$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const COPIED_WORDS = 8;

function fail(message) {
  throw new Error(message);
}

// ---------- 시각과 날짜 ----------

function currentTime() {
  const raw = process.env.STUDY_NOW;
  if (!raw) return new Date();
  const time = new Date(raw);
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(raw) || Number.isNaN(time.getTime())) {
    fail(`STUDY_NOW is not an ISO date-time: ${raw}`);
  }
  return time;
}

const pad = (n) => String(n).padStart(2, '0');
const localDate = (t) => `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`;
const localStamp = (t) =>
  `${localDate(t).replaceAll('-', '')}-${pad(t.getHours())}${pad(t.getMinutes())}${pad(t.getSeconds())}`;

function addDays(date, days) {
  const [y, m, d] = date.split('-').map(Number);
  return localDate(new Date(y, m - 1, d + days));
}

const diffDays = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);

// 주는 월요일부터 일요일까지다. 두 날짜의 월요일이 같으면 같은 주다.
function weekStart(date) {
  const [y, m, d] = date.split('-').map(Number);
  return addDays(date, -((new Date(y, m - 1, d).getDay() + 6) % 7));
}

// ---------- 파일 ----------

const studyHome = () => resolve(process.env.STUDY_HOME || join(homedir(), '.study'));

const sleep = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

// Windows 에서는 다른 프로세스가 파일을 읽는 순간의 rename/rmdir 이 잠깐 거부될 수 있다.
function retryBusy(action) {
  for (let attempt = 0; ; attempt += 1) {
    try {
      return action();
    } catch (error) {
      if (attempt >= 100 || !['EPERM', 'EACCES', 'EBUSY'].includes(error.code)) throw error;
      sleep(20);
    }
  }
}

function writeAtomic(path, content) {
  const tmp = `${path}.${process.pid}-${randomBytes(4).toString('hex')}.tmp`;
  try {
    writeFileSync(tmp, content, { encoding: 'utf8', flag: 'wx' });
    retryBusy(() => renameSync(tmp, path));
  } finally {
    rmSync(tmp, { force: true });
  }
}

const writeJson = (path, data) => writeAtomic(path, `${JSON.stringify(data, null, 2)}\n`);

// 잠금은 주인 파일(<pid>-<임의값>) 하나가 든 .lock 폴더다. 다 만든 폴더를 rename 으로 가져다 놓으므로
// 잡힌 잠금은 비어 있지 않고, 잠금마다 주인 파일 이름이 달라 죽은 잠금만 골라 지울 수 있다.
function isDead(lock, owner) {
  try {
    process.kill(Number(owner.split('-')[0]), 0);
  } catch (error) {
    if (error.code === 'ESRCH') return true;
  }
  // 살아 있어 보여도 PID 가 다시 쓰였을 수 있다. 30초 넘게 남은 잠금은 죽은 것으로 본다.
  return Date.now() - statSync(join(lock, owner)).mtimeMs > 30_000;
}

function breakDeadLock(lock) {
  try {
    for (const owner of readdirSync(lock)) {
      if (isDead(lock, owner)) unlinkSync(join(lock, owner));
    }
    rmdirSync(lock); // 주인이 남아 있으면 거부된다.
  } catch {
    // 그사이 잠금이 풀렸거나 주인이 살아 있다. 다시 시도한다.
  }
}

// 읽고-고쳐-쓰는 동안 다른 study.mjs 가 끼어들면 기록이 사라지므로 폴더 단위로 잠근다.
function withLock(dir, action) {
  const lock = join(dir, '.lock');
  const owner = `${process.pid}-${randomBytes(4).toString('hex')}`;
  const staged = `${lock}.${owner}`;
  const deadline = Date.now() + 10_000;
  mkdirSync(staged);
  try {
    writeFileSync(join(staged, owner), '');
    for (;;) {
      try {
        renameSync(staged, lock);
        break;
      } catch (error) {
        if (!['EEXIST', 'ENOTEMPTY', 'ENOTDIR', 'EPERM', 'EACCES', 'EBUSY'].includes(error.code)) throw error;
        breakDeadLock(lock);
        if (Date.now() > deadline) fail(`could not lock ${dir}; delete ${lock} if no study.mjs is running`);
        sleep(10 + Math.random() * 30);
      }
    }
  } catch (error) {
    rmSync(staged, { recursive: true, force: true });
    throw error;
  }
  try {
    return action();
  } finally {
    retryBusy(() => rmSync(join(lock, owner), { force: true }));
    try {
      rmdirSync(lock);
    } catch {
      // 다음 차례가 빈 폴더를 이미 치웠다.
    }
  }
}

const corrupt = (path, why) => fail(`corrupt file, left untouched: ${path} (${why})`);

function parseJson(path, text) {
  try {
    return JSON.parse(text);
  } catch (error) {
    return corrupt(path, error.message);
  }
}

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

function readTopicFile(dir) {
  const path = join(dir, 'topic.json');
  const data = parseJson(path, readFileSync(path, 'utf8'));
  const valid = isObject(data)
    && typeof data.title === 'string'
    && DATE.test(data.createdDate)
    && WEB_VALUES.includes(data.webResearch);
  return valid ? data : corrupt(path, 'unexpected shape');
}

function readReviews(dir) {
  const path = join(dir, 'reviews.json');
  if (!existsSync(path)) return { nextId: 1, items: [] };
  const data = parseJson(path, readFileSync(path, 'utf8'));
  const valid = isObject(data)
    && Number.isInteger(data.nextId)
    && Array.isArray(data.items)
    && data.items.every((item) => isObject(item)
      && typeof item.id === 'string'
      && typeof item.text === 'string'
      && Number.isInteger(item.stage) && item.stage >= 0
      && REVIEW_STATES.includes(item.state)
      && DATE.test(item.dueDate));
  return valid ? data : corrupt(path, 'unexpected shape');
}

const writeReviews = (dir, data) => writeJson(join(dir, 'reviews.json'), data);

function readLog(dir) {
  const path = join(dir, 'log.jsonl');
  const raw = existsSync(path) ? readFileSync(path, 'utf8') : '';
  const entries = raw.split('\n').filter((line) => line.trim()).map((line) => {
    const entry = parseJson(path, line);
    return isObject(entry) && typeof entry.type === 'string' && DATE.test(entry.date)
      ? entry
      : corrupt(path, 'unexpected shape');
  });
  return { path, raw, entries };
}

function appendLog(dir, time, fields) {
  withLock(dir, () => {
    const { path, raw } = readLog(dir);
    const separator = raw && !raw.endsWith('\n') ? '\n' : '';
    const line = JSON.stringify({ ts: time.toISOString(), date: localDate(time), ...fields });
    writeAtomic(path, `${raw}${separator}${line}\n`);
  });
}

// ---------- 주제 ----------

const truncate = (text, length) => [...text].slice(0, length).join('').replace(/[-_]+$/, '');

// 글자·숫자·밑줄만 남기므로 경로 구분자, 점, 드라이브 문자가 slug 에 들어갈 수 없다.
function slugify(text) {
  const cleaned = text.toLowerCase().normalize('NFC')
    .replace(/[^\p{L}\p{M}\p{N}_]+/gu, '-')
    .replace(/^[-_]+/, '');
  const slug = truncate(cleaned, SLUG_MAX);
  return WINDOWS_RESERVED.test(slug) ? `${slug}-topic` : slug;
}

function checkSlug(value) {
  const slug = value.normalize('NFC');
  if (!slug || slugify(slug) !== slug) {
    const hint = slugify(slug);
    fail(`invalid slug: ${JSON.stringify(value)}${hint ? ` (safe form: ${hint})` : ''}`);
  }
  return slug;
}

function findTopic(value) {
  const slug = checkSlug(value);
  const dir = join(studyHome(), slug);
  if (!existsSync(join(dir, 'topic.json'))) fail(`topic not found: ${slug}`);
  return { slug, dir, data: readTopicFile(dir) };
}

function listTopics(home) {
  if (!existsSync(home)) return [];
  // 다른 명령이 받지 않는 이름(탐색기에서 복사한 폴더 등)은 뺀다. 링크된 주제 폴더는 따라간다.
  // 대소문자만 바뀐 폴더는 그 파일 시스템에서 소문자 slug 로 열릴 때만 남는다.
  return readdirSync(home)
    .map((name) => name.toLowerCase())
    .filter((slug) => slugify(slug) === slug && existsSync(join(home, slug, 'topic.json')))
    .map((slug) => {
      const dir = join(home, slug);
      return { slug, dir, data: readTopicFile(dir) };
    });
}

const filesUnder = (dir, prefix) => readdirSync(dir, { withFileTypes: true }).flatMap((entry) => (
  entry.isDirectory()
    ? filesUnder(join(dir, entry.name), `${prefix}${entry.name}/`)
    : [`${prefix}${entry.name}`]
));

// 주제 폴더에 남아 있는 학습 자료(shelf.md, sources/ 아래 파일). topic.json 이 없던 폴더에도 있을 수 있다.
function studyMaterial(dir) {
  const has = (name) => statSync(join(dir, name), { throwIfNoEntry: false });
  return [
    ...(has('shelf.md')?.isFile() ? ['shelf.md'] : []),
    ...(has('sources')?.isDirectory() ? filesUnder(join(dir, 'sources'), 'sources/').sort() : []),
  ];
}

function retroDue(topic, entries, today) {
  const last = entries.findLastIndex((e) => e.type === 'retro' || e.type === 'retro_declined');
  const since = last < 0 ? topic.createdDate : entries[last].date;
  return diffDays(since, today) >= RETRO_DAYS
    && entries.slice(last + 1).some((e) => e.type === 'session_start');
}

function summarize({ dir, data }, today) {
  const { items } = readReviews(dir);
  const { entries } = readLog(dir);
  return {
    items: items.length,
    dueCount: items.filter((item) => item.dueDate <= today).length,
    nextDue: items.map((item) => item.dueDate).sort()[0] ?? null,
    lastStudied: entries.findLast((e) => e.type === 'session_start')?.date ?? null,
    retroDue: retroDue(data, entries, today),
  };
}

// ---------- 입력값 ----------

async function readText(value) {
  let text = value;
  if (value === '-') {
    if (process.stdin.isTTY) fail('--text - needs text piped to stdin');
    const chunks = [];
    for await (const chunk of process.stdin) chunks.push(chunk);
    try {
      text = new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(chunks));
    } catch {
      fail('stdin is not valid UTF-8; nothing was saved');
    }
  }
  text = text.replace(/^﻿+/, '').replace(/\r\n/g, '\n').replace(/\n+$/, '');
  if (!text.trim()) fail('--text is empty');
  return text;
}

function checkChoice(name, value, choices) {
  if (!choices.includes(value)) fail(`--${name} must be one of: ${choices.join(', ')}`);
  return value;
}

function checkSession(value) {
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(value)) fail(`invalid session id: ${JSON.stringify(value)}`);
  return value;
}

function parseIntervals(value) {
  if (value === undefined) return DEFAULT_INTERVALS;
  const days = value.split(',').map((part) => (/^[1-9]\d{0,3}$/.test(part) ? Number(part) : null));
  if (days.includes(null)) fail('--intervals must be positive day counts separated by commas, e.g. "1,3,7,14"');
  return days;
}

function parseLimit(value) {
  if (value === undefined) return DEFAULT_DUE_LIMIT;
  if (!/^[1-9]\d*$/.test(value)) fail('--limit must be a positive integer');
  return Number(value);
}

const sameTextKey = (text) => text.normalize('NFC').trim().replace(/\s+/g, ' ');

// ---------- 저장하지 않는 계산 ----------

function dateAdd(opts, time) {
  if (!/^-?\d{1,4}$/.test(opts.days)) fail('--days must be a whole number of days, up to 4 digits');
  const from = opts.from ?? localDate(time);
  // 2026-02-30 처럼 없는 날짜는 다음 달로 넘어가므로, 0일을 더해 같은 글자가 나오는지 본다.
  if (!DATE.test(from) || addDays(from, 0) !== from) fail('--from must be an existing date as YYYY-MM-DD');
  const days = Number(opts.days);
  return { from, days, date: addDays(from, days) };
}

const normalize = (text) => text.normalize('NFC').toLowerCase();
const toWords = (text) => normalize(text).split(/\s+/)
  .map((word) => word.replace(/^[\p{P}\p{S}]+|[\p{P}\p{S}]+$/gu, ''))
  .filter(Boolean);
const squeeze = (text) => normalize(text).replace(/\s+/g, '');

// 두 어절 목록에서 끊기지 않고 똑같이 이어지는 가장 긴 구간의 길이.
function longestCommonRun(a, b) {
  let longest = 0;
  let previous = new Array(b.length + 1).fill(0);
  for (const word of a) {
    const current = [0];
    for (let j = 0; j < b.length; j += 1) {
      current.push(word === b[j] ? previous[j] + 1 : 0);
      longest = Math.max(longest, current[j + 1]);
    }
    previous = current;
  }
  return longest;
}

const isText = (value) => typeof value === 'string' && value.trim() !== '';

async function restateCheck(opts) {
  const raw = await readText(opts.text);
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    fail('restate-check input is not JSON');
  }
  const terms = isObject(data) && data.terms !== undefined ? data.terms : [];
  if (!isObject(data) || !isText(data.source) || !isText(data.answer) || !Array.isArray(terms) || !terms.every(isText)) {
    fail('restate-check needs {"source":"...","answer":"...","terms":["..."]} with non-empty strings');
  }
  const longestRun = longestCommonRun(toWords(data.source), toWords(data.answer));
  const answer = squeeze(data.answer);
  const found = (term) => answer.includes(squeeze(term));
  return {
    longestRun,
    copied: longestRun >= COPIED_WORDS,
    foundTerms: terms.filter(found),
    missingTerms: terms.filter((term) => !found(term)),
  };
}

// ---------- 명령 ----------

function status(opts, time) {
  const today = localDate(time);
  if (opts.topic !== undefined) {
    const topic = findTopic(opts.topic);
    const s = summarize(topic, today);
    return {
      topic: {
        slug: topic.slug,
        title: topic.data.title,
        dir: topic.dir,
        webResearch: topic.data.webResearch,
        dueCount: s.dueCount,
        nextDue: s.nextDue,
        retroDue: s.retroDue,
        items: s.items,
      },
    };
  }
  const topics = listTopics(studyHome()).map((topic) => {
    const s = summarize(topic, today);
    return {
      slug: topic.slug,
      title: topic.data.title,
      dueCount: s.dueCount,
      lastStudied: s.lastStudied,
      studiedThisWeek: s.lastStudied !== null && weekStart(s.lastStudied) === weekStart(today),
      retroDue: s.retroDue,
      webResearch: topic.data.webResearch,
    };
  });
  // 최근에 공부한 주제가 앞에 온다.
  topics.sort((a, b) => (b.lastStudied ?? '').localeCompare(a.lastStudied ?? '') || a.slug.localeCompare(b.slug));
  return { topics };
}

function topicInit(opts, time) {
  const title = sameTextKey(opts.title);
  if (!title) fail('--title is empty');
  const requested = opts.slug === undefined ? null : checkSlug(opts.slug);
  const home = studyHome();
  mkdirSync(home, { recursive: true });

  const result = (slug, dir, created) => ({ slug, dir, created, existing: studyMaterial(dir) });

  return withLock(home, () => {
    let slug = requested;
    if (!slug) {
      const key = title.toLowerCase();
      const same = listTopics(home).find((t) => sameTextKey(t.data.title).toLowerCase() === key);
      if (same) return result(same.slug, same.dir, false);
      const base = slugify(title) || `topic-${createHash('sha256').update(key).digest('hex').slice(0, 8)}`;
      slug = base;
      // "C++" 와 "C#" 처럼 제목이 달라도 slug 가 겹치면 번호를 붙인다.
      for (let n = 2; existsSync(join(home, slug, 'topic.json')); n += 1) {
        slug = `${truncate(base, SLUG_MAX - `-${n}`.length)}-${n}`;
      }
    }
    const dir = join(home, slug);
    if (existsSync(join(dir, 'topic.json'))) {
      readTopicFile(dir);
      return result(slug, dir, false);
    }
    mkdirSync(dir, { recursive: true });
    writeJson(join(dir, 'topic.json'), {
      slug, title, createdAt: time.toISOString(), createdDate: localDate(time), webResearch: 'unset',
    });
    return result(slug, dir, true);
  });
}

function topicSet(opts) {
  checkChoice('key', opts.key, ['webResearch']);
  checkChoice('value', opts.value, WEB_VALUES);
  const { slug, dir } = findTopic(opts.topic);
  withLock(dir, () => {
    writeJson(join(dir, 'topic.json'), { ...readTopicFile(dir), webResearch: opts.value });
  });
  return { slug, webResearch: opts.value };
}

function sessionStart(opts, time) {
  const { dir } = findTopic(opts.topic);
  const session = `s-${localStamp(time)}-${randomBytes(3).toString('hex')}`;
  appendLog(dir, time, { type: 'session_start', session });
  return { session };
}

async function log(opts, time) {
  const type = checkChoice('type', opts.type, LOG_TYPES);
  const session = opts.session === undefined ? undefined : checkSession(opts.session);
  const { dir } = findTopic(opts.topic);
  const text = opts.text === undefined ? undefined : await readText(opts.text);
  appendLog(dir, time, { type, session, text });
  return { ok: true };
}

function count(opts) {
  const type = checkChoice('type', opts.type, LOG_TYPES);
  const session = checkSession(opts.session);
  const { dir } = findTopic(opts.topic);
  return { count: readLog(dir).entries.filter((e) => e.type === type && e.session === session).length };
}

async function attemptSave(opts, time) {
  const kind = checkChoice('kind', opts.kind, ATTEMPT_KINDS);
  const session = checkSession(opts.session);
  const { dir } = findTopic(opts.topic);
  const text = await readText(opts.text);
  const attempts = join(dir, 'attempts');
  mkdirSync(attempts, { recursive: true });

  return withLock(dir, () => {
    let path;
    let n = 0;
    do {
      n += 1;
      path = join(attempts, `${localStamp(time)}-${kind}-${pad(n)}.md`);
    } while (existsSync(path));
    writeAtomic(path, `---\nkind: ${kind}\nsession: ${session}\nsavedAt: ${time.toISOString()}\n---\n\n${text}\n`);
    return { path };
  });
}

async function reviewAdd(opts, time) {
  const intervals = parseIntervals(opts.intervals);
  const { dir } = findTopic(opts.topic);
  const text = (await readText(opts.text)).trim().normalize('NFC');

  return withLock(dir, () => {
    const data = readReviews(dir);
    const existing = data.items.find((item) => sameTextKey(item.text) === sameTextKey(text));
    if (existing) return { id: existing.id, nextDue: existing.dueDate, created: false };
    const item = {
      id: `r${data.nextId}`,
      text,
      stage: 0,
      state: 'learning',
      dueDate: addDays(localDate(time), intervals[0]),
      createdDate: localDate(time),
    };
    writeReviews(dir, { nextId: data.nextId + 1, items: [...data.items, item] });
    return { id: item.id, nextDue: item.dueDate, created: true };
  });
}

function reviewDue(opts, time) {
  const limit = parseLimit(opts.limit);
  const { dir } = findTopic(opts.topic);
  const today = localDate(time);
  const due = readReviews(dir).items
    .filter((item) => item.dueDate <= today)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate) || a.id.localeCompare(b.id, 'en', { numeric: true }));
  return {
    items: due.slice(0, limit).map(({ id, text, stage, dueDate }) => ({ id, text, stage, dueDate })),
    totalDue: due.length,
  };
}

function reviewList(opts) {
  const { dir } = findTopic(opts.topic);
  return { items: readReviews(dir).items };
}

function findItem(data, id) {
  return data.items.find((item) => item.id === id) ?? fail(`review item not found: ${id}`);
}

function reviewGrade(opts, time) {
  const result = checkChoice('result', opts.result, ['pass', 'fail']);
  const intervals = parseIntervals(opts.intervals);
  const { dir } = findTopic(opts.topic);

  return withLock(dir, () => {
    const data = readReviews(dir);
    const item = findItem(data, opts.id);
    const top = intervals.length - 1;
    const stage = Math.min(item.stage, top);
    if (result === 'pass') {
      item.stage = Math.min(stage + 1, top);
      item.state = stage === top ? 'stable' : 'learning';
    } else {
      item.stage = 0;
      item.state = 'review_needed';
    }
    item.dueDate = addDays(localDate(time), intervals[item.stage]);
    item.lastGradedDate = localDate(time);
    writeReviews(dir, data);
    return { id: item.id, stage: item.stage, nextDue: item.dueDate, state: item.state };
  });
}

function reviewRemove(opts) {
  const { dir } = findTopic(opts.topic);
  return withLock(dir, () => {
    const data = readReviews(dir);
    const item = findItem(data, opts.id);
    writeReviews(dir, { ...data, items: data.items.filter((other) => other !== item) });
    return { removed: item.id };
  });
}

// [실행 함수, 필수 옵션, 선택 옵션]
const COMMANDS = {
  'status': [status, [], ['topic']],
  'topic-init': [topicInit, ['title'], ['slug']],
  'topic-set': [topicSet, ['topic', 'key', 'value'], []],
  'session-start': [sessionStart, ['topic'], []],
  'log': [log, ['topic', 'type'], ['session', 'text']],
  'count': [count, ['topic', 'session', 'type'], []],
  'attempt-save': [attemptSave, ['topic', 'session', 'kind', 'text'], []],
  'review-add': [reviewAdd, ['topic', 'text'], ['intervals']],
  'review-due': [reviewDue, ['topic'], ['limit']],
  'review-list': [reviewList, ['topic'], []],
  'review-grade': [reviewGrade, ['topic', 'id', 'result'], ['intervals']],
  'review-remove': [reviewRemove, ['topic', 'id'], []],
  'date-add': [dateAdd, ['days'], ['from']],
  'restate-check': [restateCheck, ['text'], []],
};

function parseArgs([command, ...rest]) {
  if (!Object.hasOwn(COMMANDS, command ?? '')) {
    fail(`unknown command: ${command ?? '(none)'}; commands: ${Object.keys(COMMANDS).join(', ')}`);
  }
  const [handler, required, optional] = COMMANDS[command];
  const allowed = [...required, ...optional];
  const opts = {};
  for (let i = 0; i < rest.length; i += 2) {
    const flag = rest[i];
    const name = flag.slice(2);
    if (!flag.startsWith('--')) fail(`unexpected argument: ${flag}`);
    if (!allowed.includes(name)) fail(`unknown option for ${command}: ${flag}`);
    if (Object.hasOwn(opts, name)) fail(`option given twice: ${flag}`);
    const value = rest[i + 1];
    // 글은 "--" 로 시작할 수 있으므로, 이 명령의 옵션 이름과 같을 때만 값 누락으로 본다.
    if (value === undefined || allowed.some((other) => value === `--${other}`)) fail(`missing value for ${flag}`);
    opts[name] = value;
  }
  const missing = required.find((name) => !Object.hasOwn(opts, name));
  if (missing) fail(`${command} needs --${missing}`);
  return { handler, opts };
}

try {
  const { handler, opts } = parseArgs(process.argv.slice(2));
  const result = await handler(opts, currentTime());
  process.stdout.write(`${JSON.stringify(result)}\n`);
} catch (error) {
  process.stderr.write(`study: ${error.message}\n`);
  process.exitCode = 1;
}
