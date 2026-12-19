#!/usr/bin/env node
// study 답안 로컬 흐름 검사기 (iw05)
// study-ui.mjs 서버를 실제로 띄워 답안 JSON 생성·정답 미노출·피드백 분리·
// loopback/토큰/nonce/traversal/CSP/Origin/Host/idle timeout/once 보안을 확인한다.

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import net from 'node:net';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { renderLessonHtml, collectSpecIds, atomicWrite } from './render-lesson.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..', '..', '..');
const SCRIPT_DIR = __dirname;
const UI_SCRIPT = path.join(SCRIPT_DIR, 'study-ui.mjs');
const SCRATCH_DIR = path.join(REPO_ROOT, '.opencode', 'state', 'verifier-team-study-visual-impl-r1', 'iw07a', 'test-answer-flow');
const STUDY_HOME = path.join(SCRATCH_DIR, 'study-home');
const TOPIC = 'iw05-answer-flow';
const LESSON_ID = 'iw05-answer-flow';
const FIXED_NOW = '2026-12-16T10:30:00+09:00';

function pad(n) { return String(n).padStart(2, '0'); }
function localDate(t) { return `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`; }
function localStamp(t) {
  return `${localDate(t).replaceAll('-', '')}-${pad(t.getHours())}${pad(t.getMinutes())}${pad(t.getSeconds())}`;
}
function localIso(t) {
  const off = -t.getTimezoneOffset();
  const sign = off >= 0 ? '+' : '-';
  const abs = Math.abs(off);
  return `${localDate(t)}T${pad(t.getHours())}:${pad(t.getMinutes())}:${pad(t.getSeconds())}${sign}${pad(Math.floor(abs / 60))}:${pad(abs % 60)}`;
}

function buildSpec() {
  return {
    specVersion: '1.0',
    lessonId: LESSON_ID,
    topic: TOPIC,
    title: '소환 규칙 문제지',
    language: 'ko',
    structure: {
      type: 'state_transition',
      rationale: '필드 빈 자리와 덱 몬스터 수에 따라 소환 가능 결과가 바뀌는 상태 전이 구조다.',
    },
    sourceRefs: [
      { id: 's1', label: '룰 요약 원문', kind: 'textbook', location: 'sources/iw05-rules.md', verified: true, excerpt: '필드에 빈 자리가 있고 덱에 몬스터가 있으면 소환할 수 있다.' },
    ],
    objectives: ['필드와 덱 상태에 따라 소환 가능 여부가 바뀌는 것을 말할 수 있다.'],
    audience: 'novice',
    concepts: [
      {
        id: 'c1',
        title: '소환 가능 조건',
        explanation: '필드에 빈 자리가 있고 덱에 몬스터가 있으면 소환이 가능하다.',
        sourceRefs: ['s1'],
        examplesMode: 'standard',
        examples: {
          good: [
            { text: '필드 빈 자리 1칸, 덱 몬스터 1마리이면 소환할 수 있다.', reason: '두 조건을 모두 만족한다.' },
            { text: '필드 빈 자리 2칸, 덱 몬스터 2마리이면 소환할 수 있다.', reason: '필요한 조건을 모두 만족한다.' },
          ],
          wrong: [
            { text: '필드가 가득 찼는데 소환할 수 있다.', reason: '빈 자리가 없으면 놓을 수 없다.' },
            { text: '덱이 비었는데 소환할 수 있다.', reason: '덱에 몬스터가 없으면 꺼낼 수 없다.' },
          ],
        },
      },
    ],
    stateModel: {
      variables: [
        { id: 'fieldSlots', label: '필드 빈 자리', type: 'number', initial: 0, min: 0, max: 2, step: 1, unit: '칸' },
        { id: 'deckMonsters', label: '덱 몬스터 수', type: 'number', initial: 0, min: 0, max: 3, step: 1, unit: '마리' },
      ],
      derived: [
        {
          id: 'summonable',
          label: '소환 가능 여부',
          rules: [
            {
              when: { op: 'all', args: [{ op: 'gte', var: 'fieldSlots', value: 1 }, { op: 'gte', var: 'deckMonsters', value: 1 }] },
              outcome: { id: 'possible', label: '소환 가능', tone: 'ok', explain: '빈 자리와 덱 몬스터가 모두 있다.' },
            },
            { when: { op: 'always' }, outcome: { id: 'blocked', label: '소환 불가능', tone: 'blocked', explain: '빈 자리나 덱 몬스터가 부족하다.' } },
          ],
        },
      ],
    },
    steps: [
      { id: 'st1', title: '빈 필드', narration: '필드 빈 자리가 0칸이고 덱 몬스터가 1마리입니다.', focus: ['fieldSlots'], patch: [{ target: 'var:deckMonsters', value: 1 }] },
      { id: 'st2', title: '자리 확보', narration: '필드 빈 자리가 1칸이 되어 소환할 수 있습니다.', focus: ['fieldSlots'], patch: [{ target: 'var:fieldSlots', value: 1 }] },
    ],
    widgets: [
      { id: 'board', type: 'state-board', region: 'scene', label: '소환 필드 상태', bind: { variables: ['fieldSlots', 'deckMonsters'], derived: ['summonable'] } },
      { id: 'controls', type: 'rule-controls', region: 'controls', label: '필드·덱 수 조절', bind: { variables: ['fieldSlots', 'deckMonsters'], derived: ['summonable'] } },
    ],
    questions: [
      {
        id: 'q1',
        unit: 'U1',
        type: 'choice',
        prompt: '필드 빈 자리 0칸, 덱 몬스터 1마리일 때 소환할 수 있을까요?',
        choices: [{ id: 'a', label: '가능' }, { id: 'b', label: '불가능' }],
        allowOther: true,
        allowDontKnow: true,
        hints: [{ id: 'h1', text: '필드에 몬스터를 놓을 자리가 있는지 먼저 보세요.' }],
        contextRefs: ['s1'],
        stateSummary: { show: true, variables: ['fieldSlots', 'deckMonsters'] },
        reasonPrompt: '왜 그렇게 생각했나요?',
      },
      {
        id: 'q2',
        unit: 'U1',
        type: 'text',
        prompt: '필드 빈 자리가 1칸 늘면 결과가 어떻게 바뀌는지 한 줄로 쓰세요.',
        answerFormat: '한 줄',
        allowDontKnow: true,
        hints: [{ id: 'h2', text: '빈 자리가 생기면 두 조건을 모두 만족하는지 확인해 보세요.' }],
        contextRefs: ['s1'],
      },
    ],
    answerKeyFile: `${LESSON_ID}.key.json`,
    accessibility: { keyboard: true, reducedMotion: true },
  };
}

function buildKey() {
  return {
    lessonId: LESSON_ID,
    questions: [
      {
        questionId: 'q1',
        answer: 'b',
        accepted: ['불가능'],
        explanation: '필드 빈 자리가 없으면 몬스터를 놓을 수 없습니다. LEAK_CHOICE_EXPLAIN_7c1f',
        feedbackDraft: 'LEAK_CHOICE_FEEDBACK_8a2b',
        examples: { good: ['GOOD_SENTINEL_11aa'], wrong: ['WRONG_SENTINEL_22bb'] },
      },
      {
        questionId: 'q2',
        answer: '소환이 가능해진다',
        accepted: ['가능해진다'],
        explanation: '빈 자리가 생기면 소환 조건을 만족합니다. LEAK_TEXT_EXPLAIN_9d4e',
        feedbackDraft: 'LEAK_TEXT_FEEDBACK_3e5f',
      },
    ],
  };
}

function loadChromium() {
  const reqFile = createRequire(import.meta.url);
  const reqCwd = createRequire(path.join(process.cwd(), 'package.json'));
  const candidates = [];
  if (process.env.PLAYWRIGHT_CORE_PATH) candidates.push(process.env.PLAYWRIGHT_CORE_PATH);
  candidates.push('playwright-core', 'playwright', path.join(process.cwd(), 'node_modules', 'playwright-core'));
  const appData = process.env.APPDATA;
  if (appData) {
    const nm = path.join(appData, 'npm', 'node_modules');
    candidates.push(path.join(nm, '@playwright', 'mcp', 'node_modules', 'playwright-core'));
    candidates.push(path.join(nm, '@jinzcdev', 'markmap-mcp-server', 'node_modules', 'playwright-core'));
    candidates.push(path.join(nm, '@mobilenext', 'mobile-mcp', 'node_modules', 'playwright-core'));
    candidates.push(path.join(nm, 'rea-agents', 'node_modules', 'playwright-core'));
  }
  for (const candidate of candidates) {
    for (const req of [reqFile, reqCwd]) {
      try {
        const mod = req(candidate);
        if (mod && mod.chromium) return mod.chromium;
      } catch {}
    }
  }
  throw new Error('playwright-core를 찾을 수 없습니다. npm 설치 없이 기존 브라우저 도구를 사용해야 합니다.');
}

function findChromiumExecutable() {
  const bases = [];
  if (process.env.PLAYWRIGHT_BROWSERS_PATH) bases.push(process.env.PLAYWRIGHT_BROWSERS_PATH);
  if (process.env.LOCALAPPDATA) bases.push(path.join(process.env.LOCALAPPDATA, 'ms-playwright'));
  for (const base of bases) {
    if (!fs.existsSync(base)) continue;
    let names = [];
    try { names = fs.readdirSync(base); } catch { continue; }
    for (const d of names.filter((n) => n.startsWith('chromium_headless_shell-')).sort().reverse()) {
      for (const rel of [
        ['chrome-headless-shell-win64', 'chrome-headless-shell.exe'],
        ['chrome-headless-shell-linux64', 'chrome-headless-shell'],
        ['chrome-headless-shell-mac', 'chrome-headless-shell'],
        ['', 'chrome-headless-shell.exe'],
        ['', 'chrome-headless-shell'],
      ]) {
        const p = path.join(base, d, ...rel);
        if (fs.existsSync(p)) return p;
      }
    }
    for (const d of names.filter((n) => /^chromium-\d+$/.test(n)).sort().reverse()) {
      for (const rel of [['chrome-win64', 'chrome.exe'], ['chrome-win', 'chrome.exe'], ['chrome-linux', 'chrome'], ['chrome-mac', 'chrome']]) {
        const p = path.join(base, d, ...rel);
        if (fs.existsSync(p)) return p;
      }
    }
  }
  return null;
}

function scanLeaks(html, key, spec) {
  const leaks = [];
  const strings = [];
  for (const kq of key.questions || []) {
    const q = (spec.questions || []).find((x) => x.id === kq.questionId) || {};
    for (const f of ['explanation', 'feedbackDraft']) if (typeof kq[f] === 'string' && kq[f].length >= 4) strings.push(kq[f]);
    if (kq.examples) for (const kind of ['good', 'wrong']) for (const ex of kq.examples[kind] || []) if (typeof ex === 'string' && ex.length >= 4) strings.push(ex);
    if (q.type === 'text') {
      if (typeof kq.answer === 'string' && kq.answer.length >= 2) strings.push(kq.answer);
      for (const a of kq.accepted || []) if (typeof a === 'string' && a.length >= 2) strings.push(a);
    } else {
      const visible = new Set();
      for (const ch of q.choices || []) { visible.add(String(ch.id)); visible.add(String(ch.label)); }
      for (const a of kq.accepted || []) if (typeof a === 'string' && a.length >= 2 && !visible.has(a)) strings.push(a);
    }
  }
  for (const s of strings) if (html.includes(s)) leaks.push(s);
  const attr = /\bdata-(?:correct|answer|verdict)\b/i.exec(html);
  if (attr) leaks.push(attr[0]);
  if (/(?:정답입니다|오답입니다|맞았어요|틀렸어요|정답은\s|오답은\s)/.test(html)) leaks.push('verdict_ui_token');
  return leaks;
}

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }
function isExternalUrl(url) {
  if (!/^https?:/i.test(url)) return false;
  try {
    const u = new URL(url);
    return !(u.hostname === '127.0.0.1' || u.hostname === 'localhost' || u.hostname === '::1');
  } catch { return true; }
}

function makeHarness() {
  const results = new Map();
  return {
    assert(id, cond, detail) {
      const ok = !!cond;
      const prev = results.get(id);
      if (prev) {
        prev.ok = prev.ok && ok;
        if (!ok) prev.detail = (prev.detail ? prev.detail + '; ' : '') + (detail || '');
      } else {
        results.set(id, { id, ok, detail: detail || '' });
      }
    },
    has: (id) => results.has(id),
    report() {
      let failed = 0;
      for (const r of results.values()) {
        if (r.ok) console.log(`ASSERTION ${r.id} PASS`);
        else { failed++; console.log(`ASSERTION ${r.id} FAIL${r.detail ? `: ${r.detail}` : ''}`); }
      }
      return failed;
    },
  };
}

function rawHttp(port, method, rawPath, headers, body) {
  return new Promise((resolve, reject) => {
    const socket = net.connect(port, '127.0.0.1');
    let done = false;
    const chunks = [];
    const finish = (err, val) => { if (done) return; done = true; socket.destroy(); if (err) reject(err); else resolve(val); };
    socket.setTimeout(8000, () => finish(new Error('timeout')));
    socket.on('error', (err) => finish(err));
    socket.on('connect', () => {
      const h = { ...(headers || {}) };
      const host = Object.prototype.hasOwnProperty.call(h, 'Host') ? h.Host : `127.0.0.1:${port}`;
      delete h.Host;
      let reqText = `${method} ${rawPath} HTTP/1.1\r\nHost: ${host}\r\nConnection: close\r\n`;
      for (const [k, v] of Object.entries(h)) {
        if (v === undefined || v === null) continue;
        reqText += `${k}: ${v}\r\n`;
      }
      const bodyBuf = body === undefined || body === null ? null : Buffer.from(String(body), 'utf8');
      if (bodyBuf) reqText += `Content-Length: ${bodyBuf.length}\r\n`;
      reqText += '\r\n';
      socket.write(reqText, 'utf8');
      if (bodyBuf) socket.write(bodyBuf);
    });
    socket.on('data', (d) => chunks.push(d));
    socket.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8');
      const idx = raw.indexOf('\r\n\r\n');
      const head = idx >= 0 ? raw.slice(0, idx) : raw;
      const bodyText = idx >= 0 ? raw.slice(idx + 4) : '';
      const lines = head.split('\r\n');
      const m = /^HTTP\/\d\.\d\s+(\d+)/.exec(lines[0] || '');
      const hdrs = {};
      for (let i = 1; i < lines.length; i++) {
        const c = lines[i].indexOf(':');
        if (c > 0) hdrs[lines[i].slice(0, c).trim().toLowerCase()] = lines[i].slice(c + 1).trim();
      }
      finish(null, { status: m ? Number(m[1]) : 0, headers: hdrs, body: bodyText });
    });
  });
}

function spawnUi(args, extraEnv) {
  const child = spawn(process.execPath, [UI_SCRIPT, ...args], {
    cwd: REPO_ROOT,
    env: { ...process.env, STUDY_HOME, STUDY_NOW: FIXED_NOW, ...(extraEnv || {}) },
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
  });
  let stdout = '';
  let stderr = '';
  child.stdout.on('data', (d) => { stdout += d.toString('utf8'); });
  child.stderr.on('data', (d) => { stderr += d.toString('utf8'); });
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`server start timeout; stderr=${stderr}`)), 8000);
    const onData = () => {
      const line = stdout.split(/\r?\n/).find((l) => l.trim().length > 0);
      if (!line) return;
      try {
        const info = JSON.parse(line);
        if (!info || typeof info.url !== 'string') return;
        clearTimeout(timer);
        resolve({ child, info, getStderr: () => stderr, getStdout: () => stdout });
      } catch {}
    };
    child.stdout.on('data', onData);
    child.once('exit', (code, signal) => {
      if (!stdout.trim()) {
        clearTimeout(timer);
        reject(new Error(`server exited before ready code=${code} signal=${signal} stderr=${stderr}`));
      }
    });
  });
}

function waitExit(child, ms) {
  return new Promise((resolve) => {
    if (child.exitCode !== null) { resolve({ code: child.exitCode, signal: child.signalCode }); return; }
    let done = false;
    const timer = setTimeout(() => { if (!done) { done = true; resolve(null); } }, ms);
    child.once('exit', (code, signal) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      resolve({ code, signal });
    });
  });
}

async function portClosed(port) {
  return new Promise((resolve) => {
    const s = net.connect(port, '127.0.0.1');
    let done = false;
    const finish = (val) => { if (done) return; done = true; s.destroy(); resolve(val); };
    s.setTimeout(700, () => finish(true));
    s.on('connect', () => finish(false));
    s.on('error', () => finish(true));
  });
}

async function loopbackOnly(port) {
  const ifaces = os.networkInterfaces();
  let checked = false;
  for (const list of Object.values(ifaces)) {
    for (const addr of list || []) {
      if (addr.family !== 'IPv4' || addr.internal) continue;
      checked = true;
      const ok = await new Promise((resolve) => {
        const s = net.connect(port, addr.address);
        let done = false;
        const finish = (connected) => { if (done) return; done = true; s.destroy(); resolve(!connected); };
        s.setTimeout(700, () => finish(false));
        s.on('connect', () => finish(true));
        s.on('error', () => finish(false));
      });
      if (!ok) return false;
    }
  }
  void checked;
  return true;
}

async function getPage(port, token) {
  const res = await rawHttp(port, 'GET', `/lesson/${LESSON_ID}?token=${encodeURIComponent(token)}`);
  let nonce = null;
  const m = /<script[^>]*id="study-ui-config"[^>]*>([\s\S]*?)<\/script>/.exec(res.body);
  if (m) {
    try { nonce = JSON.parse(m[1]).nonce || null; } catch {}
  }
  return { ...res, nonce };
}

async function postJson(port, { token, nonce, origin, headers, body, rawBody, omitOrigin }) {
  const h = {
    'Content-Type': 'application/json',
    'X-Study-Token': token,
    'X-Study-Nonce': nonce,
    ...(headers || {}),
  };
  if (!omitOrigin && origin !== undefined) h.Origin = origin;
  if (!omitOrigin && origin === undefined) h.Origin = `http://127.0.0.1:${port}`;
  if (h['X-Study-Token'] === undefined) delete h['X-Study-Token'];
  if (h['X-Study-Nonce'] === undefined) delete h['X-Study-Nonce'];
  return rawHttp(port, 'POST', '/api/answer', h, rawBody !== undefined ? rawBody : JSON.stringify(body || {}));
}

function listAnswers() {
  const dir = path.join(STUDY_HOME, TOPIC, 'answers');
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort();
}

function readAnswer(fileName) {
  return JSON.parse(fs.readFileSync(path.join(STUDY_HOME, TOPIC, 'answers', fileName), 'utf8'));
}

async function main() {
  const h = makeHarness();
  const assert = h.assert;
  fs.rmSync(STUDY_HOME, { recursive: true, force: true });
  const topicDir = path.join(STUDY_HOME, TOPIC);
  const visualDir = path.join(topicDir, 'visual');
  fs.mkdirSync(visualDir, { recursive: true });
  fs.writeFileSync(path.join(topicDir, 'topic.json'), `${JSON.stringify({ slug: TOPIC, title: '답안 흐름 검사', createdAt: new Date(FIXED_NOW).toISOString() }, null, 2)}\n`, 'utf8');
  const spec = buildSpec();
  const key = buildKey();
  const html = renderLessonHtml(spec);
  atomicWrite(path.join(visualDir, `${LESSON_ID}.spec.json`), `${JSON.stringify(spec, null, 2)}\n`);
  atomicWrite(path.join(visualDir, `${LESSON_ID}.key.json`), `${JSON.stringify(key, null, 2)}\n`);
  atomicWrite(path.join(visualDir, `${LESSON_ID}.html`), html);

  const children = [];
  let browser = null;
  let q1Data = null;
  try {
    // ---------------- main server ----------------
    const serverA = await spawnUi(['--topic', TOPIC, '--lesson', LESSON_ID, '--port', '0', '--idle-timeout-ms', '60000']);
    children.push(serverA.child);
    const info = serverA.info;
    const urlObj = new URL(info.url);
    const port = Number(urlObj.port);
    const token = urlObj.searchParams.get('token');
    assert('loopback_bind_127_0_0_1', urlObj.hostname === '127.0.0.1' && port > 0 && (await loopbackOnly(port)) && typeof info.idleTimeoutMs === 'number', JSON.stringify({ url: info.url, idleTimeoutMs: info.idleTimeoutMs }));

    // token required GET/POST
    const noTok = await rawHttp(port, 'GET', `/lesson/${LESSON_ID}`);
    const badTok = await rawHttp(port, 'GET', `/lesson/${LESSON_ID}?token=deadbeef`);
    let tokenReqOk = [401, 403].includes(noTok.status) && [401, 403].includes(badTok.status) && !noTok.body.includes('<main') && !badTok.body.includes('<main');
    const page1 = await getPage(port, token);
    const nonce1 = page1.nonce;
    tokenReqOk = tokenReqOk && page1.status === 200 && !!nonce1;
    const postNoToken = await postJson(port, { nonce: nonce1, omitToken: true, body: { questionId: 'q1', value: 'b', reason: '', hintViewed: false } });
    // omitToken is not handled; pass headers deletion via token undefined.
    const pMissingToken = await rawHttp(port, 'POST', '/api/answer', { 'Content-Type': 'application/json', 'X-Study-Nonce': nonce1, Origin: `http://127.0.0.1:${port}` }, JSON.stringify({ questionId: 'q1', value: 'b', reason: '', hintViewed: false }));
    const pWrongToken = await postJson(port, { token: 'wrongtoken', nonce: nonce1, body: { questionId: 'q1', value: 'b', reason: '', hintViewed: false } });
    tokenReqOk = tokenReqOk && [401, 403].includes(pMissingToken.status) && [401, 403].includes(pWrongToken.status) && listAnswers().length === 0;
    assert('token_required_get_post', tokenReqOk, JSON.stringify({ noTok: noTok.status, badTok: badTok.status, missingPost: pMissingToken.status, wrongPost: pWrongToken.status }));
    void postNoToken;

    // CSP headers + structure
    const csp = String(page1.headers['content-security-policy'] || '');
    const cspOk = csp.includes("default-src 'none'") && /script-src 'nonce-/.test(csp) && /style-src 'nonce-/.test(csp) &&
      csp.includes("connect-src 'self'") && csp.includes("form-action 'self'") && csp.includes("base-uri 'none'") &&
      csp.includes("frame-ancestors 'none'") && csp.includes("object-src 'none'") &&
      page1.headers['x-content-type-options'] === 'nosniff' && page1.headers['referrer-policy'] === 'no-referrer' &&
      page1.headers['x-frame-options'] === 'DENY' && page1.headers['cache-control'] === 'no-store' &&
      /camera=\(\)/.test(String(page1.headers['permissions-policy'] || '')) &&
      /^text\/html/.test(String(page1.headers['content-type'] || '')) &&
      /<script[^>]*nonce="/.test(page1.body) && /<style[^>]*nonce="/.test(page1.body) && /script-src 'nonce-/.test(page1.body);
    assert('csp_headers_present', cspOk, JSON.stringify({ csp, headers: page1.headers }));
    const noFrames = !/<(?:iframe|object|embed)\b/i.test(page1.body) && csp.includes("frame-ancestors 'none'") && csp.includes("object-src 'none'");
    assert('csp_sandbox_present', noFrames);

    // Origin / Host
    const hostBad = await rawHttp(port, 'GET', `/lesson/${LESSON_ID}?token=${encodeURIComponent(token)}`, { Host: 'evil.example' });
    const hostBadPort = await rawHttp(port, 'GET', `/lesson/${LESSON_ID}?token=${encodeURIComponent(token)}`, { Host: `127.0.0.1:${port + 1}` });
    const originBad = await postJson(port, { token, nonce: nonce1, origin: 'http://evil.example', body: { questionId: 'q1', value: 'b', reason: '', hintViewed: false } });
    const originMissing = await postJson(port, { token, nonce: nonce1, omitOrigin: true, body: { questionId: 'q1', value: 'b', reason: '', hintViewed: false } });
    assert('origin_host_header_enforced', hostBad.status === 403 && hostBadPort.status === 403 && originBad.status === 403 && originMissing.status === 403 && listAnswers().length === 0,
      JSON.stringify({ hostBad: hostBad.status, hostBadPort: hostBadPort.status, originBad: originBad.status, originMissing: originMissing.status }));

    // path traversal + key/spec not served
    const traversalPaths = [
      `/lesson/../${LESSON_ID}?token=${token}`,
      `/lesson/%2e%2e/${LESSON_ID}?token=${token}`,
      `/lesson/${LESSON_ID}/..%2f..%2fanswers?token=${token}`,
      `/lesson/${LESSON_ID}%00?token=${token}`,
      `/lesson/${LESSON_ID}\\..\\answers?token=${token}`,
      `/lesson/${LESSON_ID}.key.json?token=${token}`,
      `/lesson/${LESSON_ID}.spec.json?token=${token}`,
      `/answers/x.json?token=${token}`,
      `/visual/${LESSON_ID}.html?token=${token}`,
      `/visual/feedback/x.html?token=${token}`,
      `/lesson/${LESSON_ID}?token=${token}%00`,
    ];
    let traversalOk = true;
    const traversalLog = [];
    for (const p of traversalPaths) {
      const r = await rawHttp(port, 'GET', p);
      const bad = r.status === 200 || r.body.includes('<main') || r.body.includes('LEAK_');
      if (bad) traversalOk = false;
      traversalLog.push([p.slice(0, 60), r.status]);
    }
    assert('path_traversal_blocked', traversalOk, JSON.stringify(traversalLog));
    const keyReq1 = await rawHttp(port, 'GET', `/lesson/${LESSON_ID}.key.json?token=${token}`);
    const keyReq2 = await rawHttp(port, 'GET', `/lesson/${LESSON_ID}.spec.json?token=${token}`);
    const ansReq0 = await rawHttp(port, 'GET', `/answers/none.json?token=${token}`);
    const fbReq0 = await rawHttp(port, 'GET', `/visual/feedback/none.html?token=${token}`);
    assert('key_spec_not_served', [404, 403].includes(keyReq1.status) && [404, 403].includes(keyReq2.status) && [404, 403].includes(ansReq0.status) && [404, 403].includes(fbReq0.status) &&
      !keyReq1.body.includes('LEAK_') && !keyReq2.body.includes('LEAK_'),
      JSON.stringify({ keyReq1: keyReq1.status, keyReq2: keyReq2.status, ansReq0: ansReq0.status, fbReq0: fbReq0.status }));

    const rawHtmlBefore = fs.readFileSync(path.join(visualDir, `${LESSON_ID}.html`), 'utf8');
    const beforeLeaksRaw = scanLeaks(rawHtmlBefore, key, spec);
    const beforeLeaksServed = scanLeaks(page1.body, key, spec);
    assert('problem_html_answer_free', beforeLeaksRaw.length === 0 && beforeLeaksServed.length === 0,
      (beforeLeaksRaw.length + beforeLeaksServed.length) ? `ANSWER_LEAK_DETECTED ${JSON.stringify({ raw: beforeLeaksRaw, served: beforeLeaksServed })}` : '');
    assert('answer_string_absent_before_submit', beforeLeaksRaw.length === 0 && beforeLeaksServed.length === 0 &&
      !/<input[^>]*checked/i.test(page1.body), beforeLeaksServed.length ? `ANSWER_LEAK_DETECTED ${JSON.stringify(beforeLeaksServed)}` : '');

    // feedback dir must not exist before submit
    const feedbackDir = path.join(visualDir, 'feedback');
    const preFeedbackFiles = fs.existsSync(feedbackDir) ? fs.readdirSync(feedbackDir) : [];

    // ---------------- browser UI test ----------------
    const consoleErrors = [];
    const externalRequests = [];
    let chromium = null;
    let launchErr = null;
    try {
      chromium = loadChromium();
      const launchOpts = { headless: true, args: ['--disable-background-networking'] };
      const exe = findChromiumExecutable();
      if (exe) launchOpts.executablePath = exe;
      browser = await chromium.launch(launchOpts);
    } catch (err) { launchErr = err.message; }

    const browserFlags = [];
    if (!browser) {
      for (const id of ['answer_ui_choice_text_present', 'a11y_fieldset_legend', 'a11y_error_text', 'a11y_keyboard_flow', 'hint_source_state_present', 'console_errors_zero', 'external_requests_zero']) {
        assert(id, false, `browser launch failed: ${launchErr || 'unknown'}`);
      }
    } else {
      const context = await browser.newContext({ viewport: { width: 1024, height: 900 } });
      const attach = (page) => {
        page.on('console', (msg) => {
          if (msg.type() === 'error' && !/Content Security Policy directive 'frame-ancestors' is ignored when delivered via a <meta> element/.test(msg.text())) consoleErrors.push(msg.text());
        });
        page.on('pageerror', (err) => consoleErrors.push(`pageerror: ${err.message}`));
        page.on('request', (req) => { if (isExternalUrl(req.url())) externalRequests.push(req.url()); });
      };
      const page = await context.newPage();
      attach(page);
      await page.goto(info.url, { waitUntil: 'load' });
      const ui = await page.evaluate(() => {
        const main = document.getElementById('main');
        const q1 = document.querySelector('article[data-question-id="q1"]');
        const q2 = document.querySelector('article[data-question-id="q2"]');
        return {
          submitMode: main.getAttribute('data-submit-mode'),
          submitDisabled: q1.querySelector('button[type="submit"]').disabled,
          serverNoteHidden: q1.querySelector('.server-note').hidden,
          q1Radios: q1.querySelectorAll('input[type="radio"]').length,
          q1Legend: q1.querySelector('fieldset legend') ? q1.querySelector('fieldset legend').textContent : null,
          q1Hints: q1.querySelectorAll('details.hint-details summary').length,
          q1Context: q1.querySelectorAll('[data-context-ref]').length,
          q1StateRows: q1.querySelectorAll('table.state-summary tbody tr').length,
          q2Textarea: !!q2.querySelector('textarea'),
          q2Label: q2.querySelector('textarea') ? (q2.querySelector(`label[for="${q2.querySelector('textarea').id}"]`) || {}).textContent : null,
          articles: document.querySelectorAll('#problem-root article[data-question-id]').length,
        };
      });
      assert('answer_ui_choice_text_present', ui.submitMode === 'server' && ui.submitDisabled === false && ui.serverNoteHidden === true &&
        ui.articles === 2 && ui.q1Radios >= 4 && ui.q2Textarea === true && !!ui.q2Label, JSON.stringify(ui));
      assert('a11y_fieldset_legend', ui.q1Legend === '선택지' && ui.q1Radios >= 2, JSON.stringify({ legend: ui.q1Legend, radios: ui.q1Radios }));
      assert('hint_source_state_present', ui.q1Hints >= 1 && ui.q1Context >= 1 && ui.q1StateRows === 2, JSON.stringify({ hints: ui.q1Hints, context: ui.q1Context, stateRows: ui.q1StateRows }));

      // empty submit -> error text + aria + focus
      await page.locator('article[data-question-id="q1"] button[type="submit"]').focus();
      await page.keyboard.press('Enter');
      await sleep(150);
      const errInfo = await page.evaluate(() => {
        const q1 = document.querySelector('article[data-question-id="q1"]');
        const err = q1.querySelector('.field-error');
        const fsEl = q1.querySelector('fieldset');
        const active = document.activeElement;
        return {
          errHidden: err.hidden,
          errText: err.textContent,
          errId: err.id,
          fsInvalid: fsEl.getAttribute('aria-invalid'),
          fsDescribedBy: fsEl.getAttribute('aria-describedby') || '',
          activeIsRadio: active && active.type === 'radio',
          activeDescribedBy: active ? (active.getAttribute('aria-describedby') || '') : '',
        };
      });
      assert('a11y_error_text', errInfo.errHidden === false && errInfo.errText.length > 0 && errInfo.fsInvalid === 'true' && errInfo.fsDescribedBy.includes(errInfo.errId) && errInfo.activeIsRadio === true && errInfo.activeDescribedBy.includes(errInfo.errId), JSON.stringify(errInfo));

      // keyboard-only fill q1 + open hint + submit
      let keyboardOk = false;
      let q1SubmittedText = '';
      try {
        await page.locator('#question-q1-choice-b').focus();
        await page.keyboard.press('Space');
        const checked = await page.locator('#question-q1-choice-b').isChecked();
        await page.locator('#question-q1-reason').focus();
        await page.keyboard.type('빈 자리가 없어서');
        const hintSummary = page.locator('article[data-question-id="q1"] details.hint-details summary').first();
        await hintSummary.focus();
        await page.keyboard.press('Enter');
        await page.waitForFunction(() => {
          const d = document.querySelector('article[data-question-id="q1"] details.hint-details');
          return d && d.open === true;
        }, null, { timeout: 3000 });
        await page.locator('article[data-question-id="q1"] button[type="submit"]').focus();
        await page.keyboard.press('Enter');
        await page.waitForFunction(() => {
          const a = document.querySelector('article[data-question-id="q1"]');
          return a && a.getAttribute('data-submitted') === 'true';
        }, null, { timeout: 8000 });
        const afterQ1 = await page.evaluate(() => {
          const q1 = document.querySelector('article[data-question-id="q1"]');
          return { status: q1.querySelector('.question-status').textContent, controlsDisabled: Array.from(q1.querySelectorAll('input,textarea,button')).every((el) => el.disabled), text: q1.textContent };
        });
        q1SubmittedText = afterQ1.status;
        keyboardOk = checked && afterQ1.status.includes('제출됨') && afterQ1.controlsDisabled &&
          !/(?:정답입니다|오답입니다|맞았어요|틀렸어요)/.test(afterQ1.text);
      } catch (err) {
        browserFlags.push(`q1 keyboard error: ${err.message}`);
      }
      assert('a11y_keyboard_flow', keyboardOk, JSON.stringify(browserFlags));

      // poll for q1 answer json
      let files = listAnswers();
      for (let i = 0; i < 40 && !files.some((f) => f.includes(`-${LESSON_ID}-q1`)); i++) {
        await sleep(100);
        files = listAnswers();
      }
      const q1Files = files.filter((f) => f.includes(`-${LESSON_ID}-q1`));
      assert('answers_json_created', q1Files.length >= 1, JSON.stringify(files));
      q1Data = null;
      if (q1Files.length >= 1) q1Data = readAnswer(q1Files[0]);
      const expectedStamp = localStamp(new Date(FIXED_NOW));
      const q1Name = q1Files[0] || '';
      const q1FileOk = new RegExp(`^${expectedStamp}-${LESSON_ID}-q1\\.json$`).test(q1Name);
      assert('answer_fields_complete', !!q1Data && q1Data.schemaVersion === 1 && q1Data.topic === TOPIC && q1Data.unit === 'U1' &&
        q1Data.lessonId === LESSON_ID && q1Data.questionId === 'q1' && q1Data.type === 'choice' && q1Data.value === 'b' &&
        q1Data.reason === '빈 자리가 없어서' && q1Data.hintViewed === true && q1Data.dontKnow === false &&
        q1Data.submittedAt === localIso(new Date(FIXED_NOW)) && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}[+-]\d{2}:\d{2}$/.test(q1Data.submittedAt) &&
        typeof q1Data.submissionId === 'string' && q1FileOk,
        JSON.stringify({ q1Name, q1Data }));
      const rawTokenInFile = q1Data ? JSON.stringify(q1Data).includes(token) : true;
      assert('token_verified', !!q1Data && /^sha256:[0-9a-f]{64}$/.test(q1Data.token) && q1Data.token !== `sha256:${token}` && !rawTokenInFile,
        JSON.stringify({ token: q1Data && q1Data.token }));
      assert('agent_reads_answer', !!q1Data && q1Data.questionId === 'q1' && q1Data.value === 'b' && q1Data.reason === '빈 자리가 없어서', JSON.stringify(q1Data));

      // feedback only after submit
      const postSubmitLeakRaw = scanLeaks(fs.readFileSync(path.join(visualDir, `${LESSON_ID}.html`), 'utf8'), key, spec);
      const feedbackHtml = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>피드백</title></head><body><main><h1>피드백</h1><p>해설: ${key.questions[0].explanation}</p></main></body></html>`;
      fs.mkdirSync(feedbackDir, { recursive: true });
      const fbName = `${LESSON_ID}-q1-${expectedStamp}.html`;
      fs.writeFileSync(path.join(feedbackDir, fbName), feedbackHtml, 'utf8');
      const fbRoute = await rawHttp(port, 'GET', `/visual/feedback/${fbName}?token=${token}`);
      const feedbackOk = preFeedbackFiles.length === 0 && q1Files.length >= 1 && fs.existsSync(path.join(feedbackDir, fbName)) &&
        fs.readFileSync(path.join(feedbackDir, fbName), 'utf8').includes('LEAK_CHOICE_EXPLAIN_7c1f') &&
        postSubmitLeakRaw.length === 0 && [403, 404].includes(fbRoute.status);
      assert('feedback_only_after_submit', feedbackOk, JSON.stringify({ preFeedbackFiles, fbRoute: fbRoute.status, postSubmitLeakRaw }));

      // reload: new nonce, keyboard submit q2 text
      await page.goto(info.url, { waitUntil: 'load' });
      let q2KeyboardOk = false;
      try {
        await page.locator('#question-q2-text').focus();
        await page.keyboard.type('소환이 가능해진다');
        await page.locator('#question-q2-reason').focus();
        await page.keyboard.type('빈 자리가 생기기 때문');
        await page.locator('article[data-question-id="q2"] button[type="submit"]').focus();
        await page.keyboard.press('Enter');
        await page.waitForFunction(() => {
          const a = document.querySelector('article[data-question-id="q2"]');
          return a && a.getAttribute('data-submitted') === 'true';
        }, null, { timeout: 8000 });
        const st = await page.evaluate(() => document.querySelector('article[data-question-id="q2"] .question-status').textContent);
        q2KeyboardOk = st.includes('제출됨');
      } catch (err) {
        browserFlags.push(`q2 keyboard error: ${err.message}`);
      }
      assert('a11y_keyboard_flow', keyboardOk && q2KeyboardOk, JSON.stringify(browserFlags));
      let files2 = listAnswers();
      for (let i = 0; i < 40 && !files2.some((f) => f.includes(`-${LESSON_ID}-q2`)); i++) {
        await sleep(100);
        files2 = listAnswers();
      }
      const q2Files = files2.filter((f) => f.includes(`-${LESSON_ID}-q2`));
      const q2Data = q2Files.length ? readAnswer(q2Files[0]) : null;
      assert('answers_json_created', q2Files.length >= 1, JSON.stringify(files2));
      assert('answer_fields_complete', !!q2Data && q2Data.type === 'text' && q2Data.value === '소환이 가능해진다' && q2Data.reason === '빈 자리가 생기기 때문' && q2Data.dontKnow === false, JSON.stringify(q2Data));
      assert('agent_reads_answer', !!q2Data && q2Data.value === '소환이 가능해진다', JSON.stringify(q2Data));
      await page.close();
      await context.close();
      await browser.close();
      browser = null;
    }

    assert('console_errors_zero', consoleErrors.length === 0, consoleErrors.slice(0, 5).join(' | '));
    assert('external_requests_zero', externalRequests.length === 0, externalRequests.slice(0, 5).join(' | '));

    // ---------------- direct API security / field derivation / no-overwrite / nonce ----------------
    const countBefore = listAnswers().length;
    // wrong content type & missing/wrong nonce
    const page2 = await getPage(port, token);
    const nonce2 = page2.nonce;
    const missingNonce = await rawHttp(port, 'POST', '/api/answer', { 'Content-Type': 'application/json', 'X-Study-Token': token, Origin: `http://127.0.0.1:${port}` }, JSON.stringify({ questionId: 'q1', value: 'a', reason: '', hintViewed: false }));
    const wrongNonce = await postJson(port, { token, nonce: 'ffff', body: { questionId: 'q1', value: 'a', reason: '', hintViewed: false } });
    const wrongCt = await postJson(port, { token, nonce: nonce2, body: { questionId: 'q1', value: 'a', reason: '', hintViewed: false }, headers: { 'Content-Type': 'text/plain' } });
    const afterBad = listAnswers().length;
    let verifyFlag = [401, 403].includes(missingNonce.status) && [401, 403].includes(wrongNonce.status) && wrongCt.status === 415 && afterBad === countBefore;

    // valid post with extra client-derived fields (should ignore them)
    const derivedPost = await postJson(port, {
      token, nonce: nonce2,
      body: {
        questionId: 'q1', value: 'a', reason: '직접 제출', hintViewed: false,
        unit: 'HACK', type: 'text', topic: 'evil', lessonId: 'evil', submittedAt: '1999-01-01T00:00:00+00:00', token: 'raw-token-should-be-ignored',
      },
    });
    verifyFlag = verifyFlag && derivedPost.status === 200 && JSON.parse(derivedPost.body || '{}').ok === true;
    const filesAfterDerived = listAnswers();
    const q1All = filesAfterDerived.filter((f) => f.includes(`-${LESSON_ID}-q1`));
    const derivedFile = q1All.find((f) => /-2\.json$/.test(f)) || q1All[q1All.length - 1];
    const derivedData = derivedFile ? readAnswer(derivedFile) : null;
    assert('submit_token_nonce_verified', verifyFlag && !!derivedData, JSON.stringify({ missingNonce: missingNonce.status, wrongNonce: wrongNonce.status, wrongCt: wrongCt.status, derivedPost: derivedPost.status }));
    assert('answer_fields_server_derived', !!derivedData && derivedData.topic === TOPIC && derivedData.unit === 'U1' && derivedData.type === 'choice' &&
      derivedData.lessonId === LESSON_ID && derivedData.submittedAt === localIso(new Date(FIXED_NOW)) && derivedData.value === 'a' && derivedData.reason === '직접 제출',
      JSON.stringify(derivedData));
    assert('answer_no_overwrite', q1All.length >= 2 && /-2\.json$/.test(derivedFile || '') && derivedData && derivedData.value === 'a' &&
      q1Data && readAnswer(q1All.find((f) => f !== derivedFile)).value === 'b', JSON.stringify({ q1All }));
    const savedPathFromResponse = JSON.parse(derivedPost.body || '{}').savedAs || '';
    const ansReq1 = await rawHttp(port, 'GET', `/${savedPathFromResponse}?token=${token}`);
    const ansReq2 = await rawHttp(port, 'GET', `/answers/${derivedFile}?token=${token}`);
    assert('key_spec_not_served', [403, 404].includes(ansReq1.status) && [403, 404].includes(ansReq2.status) && !ansReq2.body.includes('"value"'),
      JSON.stringify({ ansReq1: ansReq1.status, ansReq2: ansReq2.status }));

    // nonce one-time replay
    const page3 = await getPage(port, token);
    const nonce3 = page3.nonce;
    const countBeforeReplay = listAnswers().length;
    const replayBody = { questionId: 'q2', value: '모름', reason: '', hintViewed: false };
    const firstUse = await postJson(port, { token, nonce: nonce3, body: replayBody });
    const countAfterFirst = listAnswers().length;
    const replay = await postJson(port, { token, nonce: nonce3, body: { questionId: 'q2', value: '가능해진다', reason: '', hintViewed: false } });
    const countAfterReplay = listAnswers().length;
    const dontKnowFile = listAnswers().filter((f) => f.includes(`-${LESSON_ID}-q2`)).map(readAnswer).find((d) => d.value === '모름');
    assert('nonce_one_time', firstUse.status === 200 && countAfterFirst === countBeforeReplay + 1 && replay.status === 409 && countAfterReplay === countAfterFirst,
      JSON.stringify({ firstUse: firstUse.status, replay: replay.status, countBeforeReplay, countAfterFirst, countAfterReplay }));
    assert('answer_fields_complete', !!dontKnowFile && dontKnowFile.dontKnow === true && dontKnowFile.value === '모름' && dontKnowFile.type === 'text', JSON.stringify(dontKnowFile));

    // raw html still answer-free after all submissions
    const rawHtmlAfter = fs.readFileSync(path.join(visualDir, `${LESSON_ID}.html`), 'utf8');
    const afterLeaks = scanLeaks(rawHtmlAfter, key, spec);
    assert('problem_html_answer_free', afterLeaks.length === 0 && scanLeaks(page1.body, key, spec).length === 0, afterLeaks.length ? `ANSWER_LEAK_DETECTED ${JSON.stringify(afterLeaks)}` : '');

    // ---------------- idle timeout server ----------------
    const serverB = await spawnUi(['--topic', TOPIC, '--lesson', LESSON_ID, '--port', '0', '--idle-timeout-ms', '600']);
    children.push(serverB.child);
    const portB = Number(new URL(serverB.info.url).port);
    const tokenB = new URL(serverB.info.url).searchParams.get('token');
    const pageB = await getPage(portB, tokenB);
    const idleExit = await waitExit(serverB.child, 5000);
    const idleClosed = await portClosed(portB);
    let idleOldTokenRejected = false;
    try {
      const r = await rawHttp(portB, 'GET', `/lesson/${LESSON_ID}?token=${encodeURIComponent(tokenB)}`);
      idleOldTokenRejected = r.status !== 200;
    } catch { idleOldTokenRejected = true; }
    assert('idle_timeout_exits', pageB.status === 200 && !!idleExit && idleExit.code === 0 && idleClosed && idleOldTokenRejected,
      JSON.stringify({ pageB: pageB.status, idleExit, idleClosed, idleOldTokenRejected }));

    // ---------------- once server ----------------
    const serverC = await spawnUi(['--topic', TOPIC, '--lesson', LESSON_ID, '--port', '0', '--idle-timeout-ms', '10000', '--once']);
    children.push(serverC.child);
    const portC = Number(new URL(serverC.info.url).port);
    const tokenC = new URL(serverC.info.url).searchParams.get('token');
    const pageC = await getPage(portC, tokenC);
    const oncePost = await postJson(portC, { token: tokenC, nonce: pageC.nonce, body: { questionId: 'q1', value: 'b', reason: 'once', hintViewed: false } });
    const onceExit = await waitExit(serverC.child, 5000);
    const onceClosed = await portClosed(portC);
    assert('once_exits_after_accept', pageC.status === 200 && oncePost.status === 200 && JSON.parse(oncePost.body || '{}').ok === true && !!onceExit && onceExit.code === 0 && onceClosed,
      JSON.stringify({ pageC: pageC.status, oncePost: oncePost.status, onceExit, onceClosed }));

    // required assertion completeness
    const required = [
      'loopback_bind_127_0_0_1', 'token_required_get_post', 'csp_headers_present', 'csp_sandbox_present',
      'origin_host_header_enforced', 'path_traversal_blocked', 'key_spec_not_served',
      'problem_html_answer_free', 'answer_string_absent_before_submit', 'answer_ui_choice_text_present',
      'a11y_fieldset_legend', 'a11y_error_text', 'a11y_keyboard_flow', 'hint_source_state_present',
      'answers_json_created', 'answer_fields_complete', 'token_verified', 'agent_reads_answer',
      'feedback_only_after_submit', 'submit_token_nonce_verified', 'answer_fields_server_derived',
      'answer_no_overwrite', 'nonce_one_time', 'idle_timeout_exits', 'once_exits_after_accept',
      'console_errors_zero', 'external_requests_zero',
    ];
    for (const id of required) if (!h.has(id)) assert(id, false, 'assertion not executed');
  } finally {
    if (browser) { try { await browser.close(); } catch {} }
    for (const c of children) {
      if (c.exitCode === null) { try { c.kill(); } catch {} }
    }
  }

  const failed = h.report();
  console.log(`FAIL ${failed}`);
  console.log('SKIP 0');
  console.log(`RESULT: ${failed === 0 ? 'PASS' : 'FAIL'}`);
  console.log(`EXIT=${failed === 0 ? 0 : 1}`);
  process.exit(failed === 0 ? 0 : 1);
}

const isDirect = process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;
if (isDirect) {
  main().catch((err) => {
    console.log('FAIL 1');
    console.log('RESULT: FAIL');
    console.log(`ERROR ${err && err.message ? err.message : String(err)}`);
    process.exit(1);
  });
}
