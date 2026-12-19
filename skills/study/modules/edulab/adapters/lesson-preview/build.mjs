// lesson.json -> silent board preview HTML builder.
// Reads upstream engine files read-only and injects study-owned player + timeline.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { EdulabError } from '../offline.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ALLOWED_STYLES = ['chalk', 'lab', 'whiteboard', 'notebook'];
const TOP_KEYS = new Set(['meta', 'intro', 'figure', 'scenes', 'style']);
const META_KEYS = new Set(['title', 'grade', 'topic', 'style', 'problem', 'answer']);
const INTRO_KEYS = new Set(['show', 'say', 'speak']);
const SCENE_KEYS = new Set(['title', 'short', 'goal', 'beats']);
const BEAT_KEYS = new Set(['say', 'do', 'speak']);

function rejectField(label) {
  throw new EdulabError('E_EDULAB_EXCLUDED_FIELD', `excluded or unknown field in lesson.json: ${label}`, 6);
}

function checkKeys(obj, allowed, prefix) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) rejectField(prefix || 'root');
  for (const k of Object.keys(obj)) {
    if (!allowed.has(k)) rejectField(`${prefix}${k}`);
  }
}

export function validateLessonJson(lesson) {
  if (!lesson || typeof lesson !== 'object' || Array.isArray(lesson)) rejectField('root');
  checkKeys(lesson, TOP_KEYS, '');
  if (!lesson.meta || typeof lesson.meta !== 'object' || Array.isArray(lesson.meta)) rejectField('meta');
  checkKeys(lesson.meta, META_KEYS, 'meta.');
  if (lesson.meta.style !== undefined && !ALLOWED_STYLES.includes(lesson.meta.style)) {
    throw new EdulabError('E_EDULAB_ARGS', `invalid meta.style: ${lesson.meta.style}`, 2);
  }
  if (lesson.style !== undefined && !ALLOWED_STYLES.includes(lesson.style)) {
    throw new EdulabError('E_EDULAB_ARGS', `invalid style: ${lesson.style}`, 2);
  }
  if (lesson.intro !== undefined) {
    if (!Array.isArray(lesson.intro)) throw new EdulabError('E_EDULAB_ARGS', 'intro must be an array', 2);
    lesson.intro.forEach((it, i) => checkKeys(it, INTRO_KEYS, `intro[${i}].`));
  }
  if (!lesson.figure || typeof lesson.figure !== 'object' || Array.isArray(lesson.figure)) rejectField('figure');
  if (!Array.isArray(lesson.scenes) || lesson.scenes.length === 0) {
    throw new EdulabError('E_EDULAB_ARGS', 'scenes must be a non-empty array', 2);
  }
  lesson.scenes.forEach((sc, i) => {
    checkKeys(sc, SCENE_KEYS, `scenes[${i}].`);
    if (!Array.isArray(sc.beats)) throw new EdulabError('E_EDULAB_ARGS', `scenes[${i}].beats must be an array`, 2);
    sc.beats.forEach((b, j) => {
      checkKeys(b, BEAT_KEYS, `scenes[${i}].beats[${j}].`);
      if (b.do !== undefined && !Array.isArray(b.do)) {
        throw new EdulabError('E_EDULAB_ARGS', `scenes[${i}].beats[${j}].do must be an array`, 2);
      }
    });
  });
  return lesson;
}

export function buildTimeline(lesson) {
  const timeline = [];
  let cursor = 0;
  lesson.scenes.forEach((sc, si) => {
    sc.beats.forEach((b, bi) => {
      const say = typeof b.say === 'string' ? b.say : '';
      const dur = Math.round(Math.max(1.8, Math.min(10, 1.2 + say.length * 0.045)) * 1000) / 1000;
      const start = Math.round(cursor * 1000) / 1000;
      cursor += dur;
      const end = Math.round(cursor * 1000) / 1000;
      timeline.push({
        sceneIndex: si, beatIndex: bi, sceneBeats: sc.beats.length,
        sceneTitle: sc.title || '', goal: sc.goal || '', say,
        start, end, duration: dur,
      });
    });
  });
  return timeline;
}

function escapeHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function buildPreviewHtml({ lesson, root }) {
  validateLessonJson(lesson);
  const vendor = path.join(root, 'vendor/edulab/skills/edu-math-video/lesson');
  const engineDir = path.join(vendor, 'engine');
  for (const f of ['page.html', 'core.js', 'themes.js', 'themes.css', 'figure.js']) {
    if (!fs.existsSync(path.join(engineDir, f))) {
      throw new EdulabError('E_EDULAB_VENDOR_INTEGRITY', `vendor engine file missing: engine/${f}`, 4);
    }
  }
  const pageTpl = fs.readFileSync(path.join(engineDir, 'page.html'), 'utf8');
  const themeCss = fs.readFileSync(path.join(engineDir, 'themes.css'), 'utf8');
  const scripts = [
    { name: 'core.js', body: fs.readFileSync(path.join(engineDir, 'core.js'), 'utf8') },
    { name: 'themes.js', body: fs.readFileSync(path.join(engineDir, 'themes.js'), 'utf8') },
    { name: 'figure.js', body: fs.readFileSync(path.join(engineDir, 'figure.js'), 'utf8') },
    { name: 'player.js', body: fs.readFileSync(path.join(__dirname, 'player.js'), 'utf8') },
  ].map((s) => {
    if (/<\/script/i.test(s.body)) s.body = s.body.replace(/<\/script/gi, '<\\/script');
    return `<script data-preview-script="${s.name}">${s.body}</script>`;
  }).join('\n');

  const timeline = buildTimeline(lesson);
  const pageMeta = {
    title: (lesson.meta && lesson.meta.title) || 'Preview',
    grade: (lesson.meta && lesson.meta.grade) || '',
    topic: (lesson.meta && lesson.meta.topic) || '',
  };
  const data = {
    ...lesson,
    _timeline: timeline,
    _timeline_page: pageMeta,
  };
  const serialized = JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');

  let html = pageTpl;
  html = html.split('{{TITLE}}').join(escapeHtml(pageMeta.title));
  html = html.split('{{FONT_LINKS}}').join('');
  html = html.split('{{THEME_CSS}}').join(themeCss);
  html = html.split('{{AUDIO}}').join('');
  html = html.split('{{SCRIPTS}}').join(scripts);
  html = html.split('{{DATA}}').join(serialized);
  // Remove the upstream production-mode query branch dependency: keep page.html script as-is.
  const leftover = html.match(/\{\{[A-Z0-9_]+\}\}/);
  if (leftover) throw new EdulabError('E_EDULAB_ARGS', `unreplaced page template token: ${leftover[0]}`, 2);
  return { html, timeline };
}
