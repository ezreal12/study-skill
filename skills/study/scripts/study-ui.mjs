#!/usr/bin/env node
// study 답안 로컬 서버 (iw05)
// 127.0.0.1 전용 바인딩, 세션 토큰, 1회용 nonce, 경로 화이트리스트,
// CSP/nonce/보안 헤더, 답안 JSON 원자적 저장, idle timeout / --once 종료.
// 외부 패키지·외부 네트워크를 사용하지 않는다.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { validateLesson } from './render-lesson.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SAFE_LESSON_ID = /^[a-z0-9][a-z0-9_-]{0,48}$/;
const SAFE_QID = /^[a-z0-9][a-z0-9_-]{0,48}$/;
const SLUG_MAX = 60;
const WINDOWS_RESERVED = /^(con|prn|aux|nul|com[0-9¹²³]|lpt[0-9¹²³])$/;
const MAX_BODY_BYTES = 16 * 1024;
const DEFAULT_IDLE_TIMEOUT_MS = 600000;
const DEFAULT_MAX_SUBMISSIONS = 50;
const DEFAULT_MAX_PER_QUESTION = 20;

function fail(message) {
  throw new Error(message);
}

// study.mjs 와 같은 slug 규칙(안전한 토픽 폴더 이름만 허용).
function truncate(text, length) {
  return [...text].slice(0, length).join('').replace(/[-_]+$/, '');
}
function slugify(text) {
  const cleaned = text.toLowerCase().normalize('NFC')
    .replace(/[^\p{L}\p{M}\p{N}_]+/gu, '-')
    .replace(/^[-_]+/, '');
  const slug = truncate(cleaned, SLUG_MAX);
  return WINDOWS_RESERVED.test(slug) ? `${slug}-topic` : slug;
}
function checkSlug(value) {
  if (typeof value !== 'string') fail('invalid slug');
  const slug = value.normalize('NFC');
  if (!slug || slugify(slug) !== slug) fail(`invalid slug: ${value}`);
  return slug;
}

const studyHome = () => path.resolve(process.env.STUDY_HOME || path.join(os.homedir(), '.study'));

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
function localIsoWithOffset(t) {
  const off = -t.getTimezoneOffset();
  const sign = off >= 0 ? '+' : '-';
  const abs = Math.abs(off);
  return `${localDate(t)}T${pad(t.getHours())}:${pad(t.getMinutes())}:${pad(t.getSeconds())}${sign}${pad(Math.floor(abs / 60))}:${pad(abs % 60)}`;
}

function parseArgs(argv) {
  const out = {
    port: 0,
    idleTimeoutMs: DEFAULT_IDLE_TIMEOUT_MS,
    once: false,
    maxSubmissions: DEFAULT_MAX_SUBMISSIONS,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--topic' || a === '--lesson' || a === '--port' || a === '--idle-timeout-ms' || a === '--max-submissions') {
      const v = argv[i + 1];
      if (v === undefined) fail(`missing value for ${a}`);
      i++;
      if (a === '--topic') out.topic = v;
      else if (a === '--lesson') out.lesson = v;
      else if (a === '--port') out.port = Number(v);
      else if (a === '--idle-timeout-ms') out.idleTimeoutMs = Number(v);
      else if (a === '--max-submissions') out.maxSubmissions = Number(v);
    } else if (a === '--once') {
      out.once = true;
    } else if (a === '--help' || a === '-h') {
      out.help = true;
    } else {
      fail(`unknown argument: ${a}`);
    }
  }
  if (out.help) return out;
  if (!out.topic) fail('--topic is required');
  if (!out.lesson) fail('--lesson is required');
  if (!SAFE_LESSON_ID.test(out.lesson)) fail('invalid --lesson id');
  if (!Number.isInteger(out.port) || out.port < 0 || out.port > 65535) fail('invalid --port');
  if (!Number.isInteger(out.idleTimeoutMs) || out.idleTimeoutMs < 50) fail('invalid --idle-timeout-ms');
  if (!Number.isInteger(out.maxSubmissions) || out.maxSubmissions < 1) fail('invalid --max-submissions');
  return out;
}

function safeJsonForScript(obj) {
  return JSON.stringify(obj)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function escapeAttr(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function isContained(parentDir, targetPath) {
  const rel = path.relative(path.resolve(parentDir), path.resolve(targetPath));
  return rel !== '' && !rel.startsWith('..') && !path.isAbsolute(rel);
}

function safeTokenEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const ba = Buffer.from(a, 'utf8');
  const bb = Buffer.from(b, 'utf8');
  if (ba.length !== bb.length || ba.length === 0) return false;
  try {
    return crypto.timingSafeEqual(ba, bb);
  } catch {
    return false;
  }
}

function addSecurityHeaders(res, cspPolicy) {
  if (cspPolicy) res.setHeader('Content-Security-Policy', cspPolicy);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
}

function sendJson(res, status, body, cspPolicy) {
  const payload = JSON.stringify(body);
  addSecurityHeaders(res, cspPolicy);
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Content-Length', Buffer.byteLength(payload, 'utf8'));
  res.end(payload);
}

function buildServedHtml(html, cfg, cspPolicy) {
  let out = html;
  out = out.replace(/<meta\s+http-equiv="Content-Security-Policy"[^>]*>/i, `<meta http-equiv="Content-Security-Policy" content="${escapeAttr(cspPolicy)}">`);
  out = out.replace(/<style(\s[^>]*)?>/gi, (m, attrs) => {
    const a = attrs || '';
    if (/\bnonce\s*=/i.test(a)) return m;
    return `<style${a} nonce="${escapeAttr(cfg.cspNonce)}">`;
  });
  out = out.replace(/<script(\s[^>]*)?>/gi, (m, attrs) => {
    const a = attrs || '';
    if (/\bnonce\s*=/i.test(a)) return m;
    return `<script${a} nonce="${escapeAttr(cfg.cspNonce)}">`;
  });
  const configJson = safeJsonForScript({ token: cfg.token, nonce: cfg.nonce, lessonId: cfg.lessonId });
  const serverScript = `(function () {
  'use strict';
  var el = document.getElementById('study-ui-config');
  var cfg = {};
  try { cfg = JSON.parse((el && el.textContent) || '{}'); } catch (e) { cfg = {}; }
  window.StudySubmitAnswer = function (payload) {
    return fetch('/api/answer', {
      method: 'POST',
      credentials: 'omit',
      headers: {
        'Content-Type': 'application/json',
        'X-Study-Token': String(cfg.token || ''),
        'X-Study-Nonce': String(cfg.nonce || '')
      },
      body: JSON.stringify({
        questionId: String(payload.questionId || ''),
        value: String(payload.value || ''),
        reason: String(payload.reason || ''),
        hintViewed: !!payload.hintViewed
      })
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        if (res.ok && data && data.ok) {
          return { ok: true, submissionId: data.submissionId, savedAs: data.savedAs };
        }
        return { ok: false, status: res.status, error: (data && data.error) ? String(data.error) : 'save_failed' };
      });
    });
  };
})();`;
  const inject = `<script type="application/json" id="study-ui-config" nonce="${escapeAttr(cfg.cspNonce)}">${configJson}</script>\n<script nonce="${escapeAttr(cfg.cspNonce)}">\n${serverScript}\n</script>\n`;
  const idx = out.lastIndexOf('</body>');
  if (idx >= 0) out = out.slice(0, idx) + inject + out.slice(idx);
  else out += inject;
  return out;
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    let done = false;
    req.on('data', (chunk) => {
      if (done) return;
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        done = true;
        reject(Object.assign(new Error('too_large'), { code: 'TOO_LARGE' }));
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (done) return;
      done = true;
      resolve(Buffer.concat(chunks).toString('utf8'));
    });
    req.on('error', (err) => {
      if (done) return;
      done = true;
      reject(err);
    });
  });
}

function isValidPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value) &&
    (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);
}

function writeAnswerFile(answersDir, baseId, recordBase) {
  const stampId = baseId;
  for (let n = 1; n <= 1000; n++) {
    const submissionId = n === 1 ? stampId : `${stampId}-${n}`;
    const file = `${submissionId}.json`;
    const finalPath = path.join(answersDir, file);
    if (fs.existsSync(finalPath)) continue;
    const record = { ...recordBase, submissionId };
    const content = `${JSON.stringify(record, null, 2)}\n`;
    const tmp = path.join(answersDir, `.${file}.tmp-${process.pid}-${crypto.randomBytes(4).toString('hex')}`);
    fs.writeFileSync(tmp, content, { encoding: 'utf8', flag: 'wx' });
    try {
      if (fs.existsSync(finalPath)) {
        throw Object.assign(new Error('exists'), { code: 'EEXIST' });
      }
      fs.renameSync(tmp, finalPath);
    } catch (err) {
      try { fs.unlinkSync(tmp); } catch {}
      if (err && err.code === 'EEXIST') continue;
      throw err;
    }
    return { submissionId, file, finalPath, record };
  }
  throw new Error('too_many_collisions');
}

function verifySavedAnswer(filePath, expect) {
  let data;
  try {
    data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return false;
  }
  if (!isValidPlainObject(data) || data.schemaVersion !== 1) return false;
  if (data.topic !== expect.topic || data.unit !== expect.unit) return false;
  if (data.lessonId !== expect.lessonId || data.questionId !== expect.questionId) return false;
  if (data.type !== expect.type) return false;
  if (typeof data.value !== 'string' || typeof data.reason !== 'string') return false;
  if (typeof data.hintViewed !== 'boolean' || typeof data.dontKnow !== 'boolean') return false;
  if (typeof data.submittedAt !== 'string' || typeof data.submissionId !== 'string') return false;
  if (typeof data.token !== 'string' || !/^sha256:[0-9a-f]{64}$/.test(data.token)) return false;
  return true;
}

function buildServerContext(opts) {
  const slug = checkSlug(opts.topic);
  const home = studyHome();
  const topicDir = path.join(home, slug);
  if (!fs.existsSync(topicDir) || !fs.statSync(topicDir).isDirectory()) fail(`topic not found: ${slug}`);
  if (!fs.existsSync(path.join(topicDir, 'topic.json'))) fail(`topic.json not found: ${slug}`);
  const realTopicDir = fs.realpathSync(topicDir);
  const visualDir = path.join(topicDir, 'visual');
  if (!fs.existsSync(visualDir) || !fs.statSync(visualDir).isDirectory()) fail(`visual directory not found: ${slug}`);
  const realVisualDir = fs.realpathSync(visualDir);
  if (!isContained(realTopicDir, realVisualDir)) fail('visual directory escapes topic directory');

  const lessonId = opts.lesson;
  const htmlPath = path.join(visualDir, `${lessonId}.html`);
  const specPath = path.join(visualDir, `${lessonId}.spec.json`);
  if (!fs.existsSync(htmlPath)) fail(`lesson html not found: ${lessonId}`);
  if (!fs.existsSync(specPath)) fail(`lesson spec not found: ${lessonId}`);
  if (!isContained(visualDir, htmlPath) || !isContained(visualDir, specPath)) fail('lesson path escapes visual directory');
  const realHtmlPath = fs.realpathSync(htmlPath);
  const realSpecPath = fs.realpathSync(specPath);
  if (!isContained(realVisualDir, realHtmlPath)) fail('lesson html symlink escapes visual directory');
  if (!isContained(realVisualDir, realSpecPath)) fail('lesson spec symlink escapes visual directory');

  let spec;
  try {
    spec = JSON.parse(fs.readFileSync(realSpecPath, 'utf8'));
  } catch (e) {
    fail(`lesson spec is not valid JSON: ${e.message}`);
  }
  const { errors } = validateLesson(spec, { topic: slug });
  if (errors.length > 0) fail(`lesson spec invalid: ${errors[0].code} ${errors[0].path}`);
  if (spec.lessonId !== lessonId) fail('lesson spec id mismatch');
  if (spec.topic !== slug) fail('lesson spec topic mismatch');

  const html = fs.readFileSync(realHtmlPath, 'utf8');
  return { slug, home, topicDir, realTopicDir, visualDir, realVisualDir, lessonId, htmlPath: realHtmlPath, html, spec };
}

function startServer(opts, ctx) {
  const token = crypto.randomBytes(32).toString('hex');
  const tokenDigest = `sha256:${crypto.createHash('sha256').update(token).digest('hex')}`;
  const nonces = new Map(); // nonce -> { lessonId, expiresAt, used }
  const usedNonces = new Map(); // nonce -> expiresAt
  let submissions = 0;
  const perQuestion = new Map();
  let active = true;
  let actualPort = 0;
  let shutdownTimer = null;
  let idleTimer = null;
  let server;

  function cspPolicyFor(cspNonce) {
    return `default-src 'none'; script-src 'nonce-${cspNonce}'; style-src 'nonce-${cspNonce}'; img-src data:; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'; object-src 'none'`;
  }

  function pruneNonces() {
    const now = Date.now();
    for (const [key, val] of nonces) {
      if (val.used || val.expiresAt <= now) nonces.delete(key);
    }
    for (const [key, exp] of usedNonces) {
      if (exp <= now) usedNonces.delete(key);
    }
  }

  function stopIdleTimer() {
    if (idleTimer !== null) {
      clearTimeout(idleTimer);
      idleTimer = null;
    }
  }

  function armIdleTimer() {
    stopIdleTimer();
    if (!active) return;
    idleTimer = setTimeout(() => shutdown(0, 'idle'), opts.idleTimeoutMs);
  }

  function touch() {
    if (!active) return;
    armIdleTimer();
  }

  function shutdown(code, reason) {
    if (!active) return;
    active = false;
    stopIdleTimer();
    if (shutdownTimer !== null) clearTimeout(shutdownTimer);
    nonces.clear();
    usedNonces.clear();
    try {
      if (typeof server.closeAllConnections === 'function') server.closeAllConnections();
    } catch {}
    try {
      server.close(() => process.exit(code));
    } catch {
      process.exit(code);
    }
    // close 콜백이 늦어도 프로세스가 남지 않게 한다.
    setTimeout(() => process.exit(code), 500).unref();
    void reason;
  }

  function hostAllowed(req) {
    const host = req.headers.host;
    if (typeof host !== 'string') return false;
    return host === `127.0.0.1:${actualPort}`;
  }

  function remoteAllowed(req) {
    const ra = req.socket && req.socket.remoteAddress;
    return ra === '127.0.0.1' || ra === '::ffff:127.0.0.1';
  }

  function rawPathFromUrl(rawUrl) {
    if (typeof rawUrl !== 'string' || rawUrl.length === 0) return null;
    if (rawUrl.includes('\\') || rawUrl.includes('\u0000')) return null;
    if (rawUrl.includes('%') || rawUrl.includes('..')) return null;
    if (rawUrl.includes('//')) return null;
    const q = rawUrl.indexOf('?');
    return q === -1 ? rawUrl : rawUrl.slice(0, q);
  }

  function tokenFromGet(req, url) {
    const queryToken = url.searchParams.get('token');
    if (queryToken) return queryToken;
    const auth = req.headers.authorization;
    if (typeof auth === 'string' && auth.toLowerCase().startsWith('bearer ')) return auth.slice(7).trim();
    return null;
  }

  function handleGet(req, res, rawUrl) {
    const rawPath = rawPathFromUrl(rawUrl);
    if (rawPath === null) {
      sendJson(res, 400, { ok: false, error: 'bad_request' });
      return;
    }
    let url;
    try {
      url = new URL(rawUrl, 'http://127.0.0.1');
    } catch {
      sendJson(res, 400, { ok: false, error: 'bad_request' });
      return;
    }
    if (url.pathname !== '/lesson/' + ctx.lessonId) {
      sendJson(res, 404, { ok: false, error: 'not_found' });
      return;
    }
    const supplied = tokenFromGet(req, url);
    if (!safeTokenEqual(supplied || '', token)) {
      sendJson(res, 401, { ok: false, error: 'unauthorized' });
      return;
    }
    pruneNonces();
    const nonce = crypto.randomBytes(24).toString('hex');
    const cspNonce = crypto.randomBytes(16).toString('base64');
    nonces.set(nonce, { lessonId: ctx.lessonId, expiresAt: Date.now() + opts.idleTimeoutMs, used: false });
    if (nonces.size > 2000) {
      const first = nonces.keys().next();
      if (!first.done) nonces.delete(first.value);
    }
    const csp = cspPolicyFor(cspNonce);
    const html = buildServedHtml(ctx.html, { token, nonce, cspNonce, lessonId: ctx.lessonId }, csp);
    touch();
    addSecurityHeaders(res, csp);
    res.statusCode = 200;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Content-Length', Buffer.byteLength(html, 'utf8'));
    res.end(html);
  }

  function ignoreUnknownKeys(obj) {
    // 프로토타입 오염 방지를 위해 허용 키만 직접 읽는다.
    const out = {};
    for (const key of ['questionId', 'value', 'reason', 'hintViewed']) {
      if (Object.prototype.hasOwnProperty.call(obj, key)) out[key] = obj[key];
    }
    return out;
  }

  async function handlePost(req, res, rawUrl) {
    const rawPath = rawPathFromUrl(rawUrl);
    if (rawPath === null) {
      sendJson(res, 400, { ok: false, error: 'bad_request' });
      return;
    }
    if (rawPath !== '/api/answer') {
      sendJson(res, 404, { ok: false, error: 'not_found' });
      return;
    }
    const origin = req.headers.origin;
    if (origin !== `http://127.0.0.1:${actualPort}`) {
      sendJson(res, 403, { ok: false, error: 'origin_rejected' });
      return;
    }
    const suppliedToken = req.headers['x-study-token'];
    if (!safeTokenEqual(typeof suppliedToken === 'string' ? suppliedToken : '', token)) {
      sendJson(res, 401, { ok: false, error: 'unauthorized' });
      return;
    }
    const ct = String(req.headers['content-type'] || '').toLowerCase();
    if (!ct.startsWith('application/json')) {
      sendJson(res, 415, { ok: false, error: 'unsupported_media_type' });
      return;
    }
    const suppliedNonce = req.headers['x-study-nonce'];
    if (typeof suppliedNonce !== 'string' || suppliedNonce.length === 0) {
      sendJson(res, 403, { ok: false, error: 'nonce_rejected' });
      return;
    }
    pruneNonces();
    if (usedNonces.has(suppliedNonce)) {
      res.setHeader('Connection', 'close');
      sendJson(res, 409, { ok: false, error: 'nonce_reused' });
      return;
    }
    const entry = nonces.get(suppliedNonce);
    if (!entry || entry.used || entry.lessonId !== ctx.lessonId || entry.expiresAt <= Date.now()) {
      sendJson(res, 403, { ok: false, error: 'nonce_rejected' });
      return;
    }

    let bodyText;
    try {
      bodyText = await readBody(req);
    } catch (err) {
      if (err && err.code === 'TOO_LARGE') {
        res.setHeader('Connection', 'close');
        sendJson(res, 413, { ok: false, error: 'too_large' });
      } else {
        sendJson(res, 400, { ok: false, error: 'bad_request' });
      }
      return;
    }
    let parsed;
    try {
      parsed = JSON.parse(bodyText);
    } catch {
      sendJson(res, 400, { ok: false, error: 'bad_json' });
      return;
    }
    if (!isValidPlainObject(parsed)) {
      sendJson(res, 400, { ok: false, error: 'bad_json' });
      return;
    }
    const input = ignoreUnknownKeys(parsed);
    if (typeof input.questionId !== 'string' || !SAFE_QID.test(input.questionId)) {
      sendJson(res, 400, { ok: false, error: 'invalid_question' });
      return;
    }
    const q = (ctx.spec.questions || []).find((item) => item.id === input.questionId);
    if (!q) {
      sendJson(res, 400, { ok: false, error: 'unknown_question' });
      return;
    }
    if (typeof input.value !== 'string') {
      sendJson(res, 400, { ok: false, error: 'invalid_value' });
      return;
    }
    const value = input.value.trim();
    if (value.length === 0 || value.length > 4000) {
      sendJson(res, 400, { ok: false, error: 'invalid_value' });
      return;
    }
    let dontKnow = false;
    if (value === '모름' && q.allowDontKnow !== false) {
      dontKnow = true;
    } else if (q.type === 'choice') {
      const choiceMatch = (q.choices || []).some((c) => c.id === value);
      if (!choiceMatch && q.allowOther !== true) {
        sendJson(res, 400, { ok: false, error: 'invalid_choice' });
        return;
      }
    } else if (q.type !== 'text') {
      sendJson(res, 400, { ok: false, error: 'invalid_question_type' });
      return;
    }
    let reason = '';
    if (input.reason !== undefined) {
      if (typeof input.reason !== 'string') {
        sendJson(res, 400, { ok: false, error: 'invalid_reason' });
        return;
      }
      reason = input.reason.trim();
    }
    if (reason.length > 1000) {
      sendJson(res, 400, { ok: false, error: 'invalid_reason' });
      return;
    }
    let hintViewed = false;
    if (input.hintViewed !== undefined) {
      if (typeof input.hintViewed !== 'boolean') {
        sendJson(res, 400, { ok: false, error: 'invalid_hint_flag' });
        return;
      }
      hintViewed = input.hintViewed;
    }

    if (submissions >= opts.maxSubmissions) {
      sendJson(res, 429, { ok: false, error: 'submission_limit' });
      return;
    }
    const qCount = perQuestion.get(q.id) || 0;
    if (qCount >= DEFAULT_MAX_PER_QUESTION) {
      sendJson(res, 429, { ok: false, error: 'question_limit' });
      return;
    }

    const answersDir = path.join(ctx.topicDir, 'answers');
    try {
      fs.mkdirSync(answersDir, { recursive: true });
      const realAnswersDir = fs.realpathSync(answersDir);
      if (!isContained(ctx.realTopicDir, realAnswersDir)) {
        sendJson(res, 403, { ok: false, error: 'path_rejected' });
        return;
      }
    } catch {
      sendJson(res, 500, { ok: false, error: 'save_failed' });
      return;
    }

    const time = currentTime();
    const stamp = localStamp(time);
    const baseId = `${stamp}-${ctx.lessonId}-${q.id}`;
    const recordBase = {
      schemaVersion: 1,
      topic: ctx.slug,
      unit: q.unit,
      lessonId: ctx.lessonId,
      questionId: q.id,
      type: q.type,
      value,
      reason,
      hintViewed,
      submittedAt: localIsoWithOffset(time),
      token: tokenDigest,
      dontKnow,
    };
    let saved;
    try {
      saved = writeAnswerFile(answersDir, baseId, recordBase);
    } catch {
      sendJson(res, 500, { ok: false, error: 'save_failed' });
      return;
    }
    if (!verifySavedAnswer(saved.finalPath, recordBase)) {
      try { fs.unlinkSync(saved.finalPath); } catch {}
      sendJson(res, 500, { ok: false, error: 'save_verify_failed' });
      return;
    }

    entry.used = true;
    nonces.delete(suppliedNonce);
    usedNonces.set(suppliedNonce, Date.now() + opts.idleTimeoutMs);
    submissions += 1;
    perQuestion.set(q.id, qCount + 1);
    touch();

    const payload = JSON.stringify({ ok: true, submissionId: saved.submissionId, savedAs: `answers/${saved.file}` });
    addSecurityHeaders(res, cspPolicyFor(crypto.randomBytes(16).toString('base64')));
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Content-Length', Buffer.byteLength(payload, 'utf8'));
    if (opts.once) {
      res.on('finish', () => {
        setTimeout(() => shutdown(0, 'once'), 5);
      });
    }
    res.end(payload);
  }

  server = http.createServer((req, res) => {
    if (!active) {
      req.destroy();
      return;
    }
    if (!remoteAllowed(req)) {
      req.socket.destroy();
      return;
    }
    if (!hostAllowed(req)) {
      sendJson(res, 403, { ok: false, error: 'host_rejected' });
      return;
    }
    const rawUrl = req.url || '/';
    const rawPath = rawPathFromUrl(rawUrl);
    const method = req.method || 'GET';
    if (method === 'GET') {
      if (rawPath === '/lesson/' + ctx.lessonId || rawPath === '/api/answer') {
        if (rawPath === '/api/answer') {
          sendJson(res, 405, { ok: false, error: 'method_not_allowed' });
          return;
        }
        handleGet(req, res, rawUrl);
        return;
      }
      if (rawPath === null) {
        sendJson(res, 400, { ok: false, error: 'bad_request' });
        return;
      }
      sendJson(res, 404, { ok: false, error: 'not_found' });
      return;
    }
    if (method === 'POST') {
      if (rawPath === '/api/answer') {
        handlePost(req, res, rawUrl).catch(() => {
          try { sendJson(res, 500, { ok: false, error: 'server_error' }); } catch {}
        });
        return;
      }
      if (rawPath === '/lesson/' + ctx.lessonId) {
        sendJson(res, 405, { ok: false, error: 'method_not_allowed' });
        return;
      }
      if (rawPath === null) {
        sendJson(res, 400, { ok: false, error: 'bad_request' });
        return;
      }
      sendJson(res, 404, { ok: false, error: 'not_found' });
      return;
    }
    sendJson(res, 405, { ok: false, error: 'method_not_allowed' });
  });

  server.on('clientError', (err, socket) => {
    try { socket.end('HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n'); } catch {}
  });

  server.on('error', (err) => {
    process.stderr.write(`study-ui error: ${err.message}\n`);
    process.exit(1);
  });

  server.listen(opts.port, '127.0.0.1', () => {
    const addr = server.address();
    if (!addr || addr.address !== '127.0.0.1') {
      process.stderr.write('study-ui error: not bound to 127.0.0.1\n');
      process.exit(1);
      return;
    }
    actualPort = addr.port;
    const url = `http://127.0.0.1:${actualPort}/lesson/${ctx.lessonId}?token=${token}`;
    process.stdout.write(`${JSON.stringify({ url, idleTimeoutMs: opts.idleTimeoutMs })}\n`);
    armIdleTimer();
  });

  process.on('SIGINT', () => shutdown(0, 'sigint'));
  process.on('SIGTERM', () => shutdown(0, 'sigterm'));
  process.on('uncaughtException', () => {
    try { shutdown(1, 'uncaught'); } catch { process.exit(1); }
  });
}

function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (err) {
    process.stderr.write(`study-ui error: ${err.message}\n`);
    process.exit(2);
    return;
  }
  if (opts.help) {
    process.stdout.write('Usage: node study-ui.mjs --topic <slug> --lesson <lessonId> [--port 0] [--idle-timeout-ms 600000] [--once]\n');
    process.exit(0);
    return;
  }
  let ctx;
  try {
    ctx = buildServerContext(opts);
  } catch (err) {
    process.stderr.write(`study-ui error: ${err.message}\n`);
    process.exit(1);
    return;
  }
  startServer(opts, ctx);
}

const isDirect = process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;
if (isDirect) main();
