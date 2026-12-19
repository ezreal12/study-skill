// Study-owned silent preview player for the video-preview adapter.
// Drives the upstream visual engine (SV.figure/SV.themes) with a deterministic
// timeline. It is not a copy or patch of any upstream player file.
(function (G) {
  const SV = (G.SV = G.SV || {});
  const STYLES = ['chalk', 'lab', 'whiteboard', 'notebook'];
  const S = {
    lesson: null, timeline: [], duration: 0, time: 0, playing: false,
    style: 'chalk', model: null, ops: null, raf: 0, last: 0, scenes: 0, beats: 0,
  };

  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  function fmtTime(t) {
    const s = Math.max(0, t);
    const whole = Math.floor(s);
    const tenth = Math.floor((s - whole) * 10);
    const mm = String(Math.floor(whole / 60)).padStart(2, '0');
    const ss = String(whole % 60).padStart(2, '0');
    return `${mm}:${ss}.${tenth}`;
  }

  function beatAt(t) {
    if (!S.timeline.length) return null;
    for (const b of S.timeline) if (t >= b.start && t < b.end) return b;
    return t >= S.timeline[S.timeline.length - 1].end ? S.timeline[S.timeline.length - 1] : S.timeline[0];
  }

  function themeFor(style) {
    return (SV.themes && SV.themes[style]) || (SV.themes && SV.themes.chalk) || { name: style, fig: {} };
  }

  function initModel() {
    const style = STYLES.includes(S.style) ? S.style : 'chalk';
    const theme = themeFor(style);
    S.model = SV.figure.create(S.lesson.figure || { type: 'solid3d', points: {} }, [], { sway: theme.sway || 0 });
    S.ops = S.model.intro ? S.model.intro(0.05) : [];
    if (S.model.fit) S.model.fit(1280, 720, S.duration, 60);
  }

  function drawNow() {
    const stage = document.getElementById('stage');
    if (!stage) return;
    const style = STYLES.includes(S.style) ? S.style : 'chalk';
    const theme = themeFor(style);
    stage.className = `stage th-${style}`;
    const b = beatAt(S.time) || { sceneTitle: '', goal: '', say: '', do: [], sceneIndex: 0, beatIndex: 0 };
    let svg = '';
    if (S.model && S.model.render) {
      try {
        const out = S.model.render(S.duration + 1, S.ops, theme.fig || {});
        svg = out && out.svg ? out.svg : '';
      } catch (e) { svg = ''; }
    }
    const page = S.lesson._timeline_page || {};
    const textColor = style === 'whiteboard' || style === 'notebook' ? '#1f2937' : '#f8fafc';
    const inner = `
      <div class="back"></div>
      <div class="surface"></div>
      <div class="fig" id="sv-fig" style="left:560px;top:80px;width:680px;height:560px">${svg}</div>
      <div class="page" id="sv-page" style="left:54px;top:60px;width:470px;color:${textColor}">
        <div style="font-size:15px;opacity:.75;letter-spacing:.08em">PART ${b.sceneIndex + 1} / ${S.scenes || 1} &middot; STEP ${b.beatIndex + 1} / ${b.sceneBeats || 1} &middot; ${esc(page.title || '')}</div>
        <div style="font-size:30px;font-weight:700;margin-top:10px;line-height:1.25">${esc(b.sceneTitle || '')}</div>
        <div style="font-size:17px;opacity:.85;margin-top:8px">${esc(b.goal || '')}</div>
        <div id="sv-say" style="font-size:20px;line-height:1.7;margin-top:26px;min-height:120px">${esc(b.say || '')}</div>
        <div style="font-size:12px;opacity:.65;margin-top:18px">silent board preview &middot; deterministic timeline</div>
      </div>
      <div class="front"></div>`;
    if (stage.getAttribute('data-built') !== '1') {
      stage.innerHTML = inner;
      stage.setAttribute('data-built', '1');
    } else {
      const fig = document.getElementById('sv-fig');
      if (fig) fig.innerHTML = svg;
      const pageEl = document.getElementById('sv-page');
      if (pageEl) pageEl.innerHTML = inner.match(/<div class="page"[^>]*>([\s\S]*?)<\/div>\s*<div class="front">/)[1].replace(/<div class="page"[^>]*>|<\/div>$/, '');
    }
    const fill = document.querySelector('#bar .fill');
    const knob = document.querySelector('#bar .knob');
    const tm = document.getElementById('tm');
    const pct = S.duration > 0 ? Math.min(100, (S.time / S.duration) * 100) : 0;
    if (fill) fill.style.width = pct + '%';
    if (knob) knob.style.left = pct + '%';
    if (tm) tm.textContent = `${fmtTime(S.time)} / ${fmtTime(S.duration)}`;
  }

  function updatePlayLabel() {
    const b = document.getElementById('play');
    if (b) b.textContent = S.playing ? '\u2759\u2759' : '\u25B6';
    const big = document.getElementById('bigplay');
    if (big) big.hidden = S.playing || S.time > 0.05;
  }

  function tick(now) {
    if (!S.playing) return;
    const dt = S.last ? Math.min(0.1, (now - S.last) / 1000) : 0;
    S.last = now;
    S.time = Math.min(S.duration, S.time + dt);
    drawNow();
    if (S.time >= S.duration) {
      S.playing = false;
      updatePlayLabel();
      S.raf = 0;
      return;
    }
    S.raf = G.requestAnimationFrame ? G.requestAnimationFrame(tick) : setTimeout(() => tick(now + 16), 16);
  }

  function play() {
    if (S.playing) return;
    if (S.time >= S.duration) S.time = 0;
    S.playing = true;
    S.last = 0;
    updatePlayLabel();
    S.raf = G.requestAnimationFrame ? G.requestAnimationFrame(tick) : setTimeout(() => tick(Date.now()), 16);
  }

  function pause() {
    S.playing = false;
    updatePlayLabel();
    if (S.raf && G.cancelAnimationFrame) G.cancelAnimationFrame(S.raf);
    S.raf = 0;
  }

  function seek(t) {
    S.time = Math.max(0, Math.min(S.duration, Number(t) || 0));
    drawNow();
    updatePlayLabel();
    return SV.state();
  }

  function setStyle(style) {
    if (!STYLES.includes(style)) return false;
    S.style = style;
    initModel();
    drawNow();
    const sel = document.getElementById('style');
    if (sel) sel.value = style;
    return true;
  }

  function bootFromLesson(lesson) {
    S.lesson = lesson || {};
    const tl = Array.isArray(S.lesson._timeline) ? S.lesson._timeline : [];
    S.timeline = tl;
    S.scenes = Array.isArray(S.lesson.scenes) ? S.lesson.scenes.length : 0;
    S.beats = tl.length;
    S.duration = tl.length ? tl[tl.length - 1].end : 1;
    S.time = 0;
    S.playing = false;
    S.style = (S.lesson.meta && STYLES.includes(S.lesson.meta.style)) ? S.lesson.meta.style : ((S.lesson.style && STYLES.includes(S.lesson.style)) ? S.lesson.style : 'chalk');
    initModel();
  }

  function ensureDefs() {
    if (SV.svgDefs && !document.getElementById('sv-defs')) {
      const d = document.createElement('div');
      d.id = 'sv-defs';
      d.innerHTML = SV.svgDefs;
      document.body.appendChild(d);
    }
  }

  function fillStyleSelect() {
    const sel = document.getElementById('style');
    if (!sel) return;
    sel.innerHTML = STYLES.map((s) => `<option value="${s}">${esc((themeFor(s).name || s))}</option>`).join('');
    sel.value = S.style;
  }

  SV.preview = function (lesson) {
    bootFromLesson(lesson);
    ensureDefs();
    if (document.body) document.body.classList.add('pv');
    fillStyleSelect();
    drawNow();
    updatePlayLabel();
    const btn = document.getElementById('play');
    if (btn) btn.onclick = () => (S.playing ? pause() : play());
    const big = document.getElementById('bigplay');
    if (big) big.onclick = () => play();
    const bar = document.getElementById('bar');
    if (bar) bar.onclick = (ev) => {
      const r = bar.getBoundingClientRect();
      const p = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width));
      seek(p * S.duration);
    };
    const sel = document.getElementById('style');
    if (sel) sel.onchange = () => setStyle(sel.value);
    const vp = document.getElementById('vp');
    if (vp) vp.onclick = (ev) => { if (ev.target === vp) (S.playing ? pause() : play()); };
    drawNow();
  };

  SV.boot = function (lesson) {
    bootFromLesson(lesson);
    ensureDefs();
    S.time = S.duration;
    drawNow();
    return SV.state();
  };

  SV.seek = function (t) { return seek(t); };

  SV.state = function () {
    const b = beatAt(S.time) || { sceneIndex: 0, beatIndex: 0, sceneTitle: '', say: '' };
    return {
      time: Number(S.time.toFixed(3)), duration: Number(S.duration.toFixed(3)),
      playing: S.playing, style: S.style, scene: b.sceneIndex, beat: b.beatIndex,
      title: S.lesson && S.lesson.meta ? S.lesson.meta.title : '', say: b.say || '',
    };
  };

  SV.report = function () {
    return {
      ok: !!(S.lesson && S.model && S.ops),
      kind: 'silent-board-preview',
      scenes: S.scenes, beats: S.beats, duration: Number(S.duration.toFixed(3)),
      style: S.style, styles: STYLES.slice(),
      controls: ['play', 'pause', 'seek', 'style'],
      silent: true,
    };
  };

  SV.preview.setStyle = setStyle;
})(globalThis);
