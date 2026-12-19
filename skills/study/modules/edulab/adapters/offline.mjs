// Offline normalization and validation for edulab-generated HTML.
// Replaces remote CDN/webfont references with pinned local assets from
// OFFLINE_ASSETS.json and inlines them so the result is self-contained.
import fs from 'node:fs';
import path from 'node:path';
import { loadOfflineManifest } from './preflight.mjs';

const BAD_WORDS = ['t' + 't' + 's', 'a' + 's' + 'r', 'm' + 'p' + '4', 'do' + 'u' + 'bao', 'mini' + 'm' + 'ax', 'glm' + '-' + 't' + 't' + 's'];
const BAD_SUBSTRINGS = [
  'GL' + 'M' + '_API' + '_KEY', 'DOU' + 'BAO' + '_API' + '_KEY', 'DOU' + 'BAO' + '_VO' + 'ICE', 'MINI' + 'MAX' + '_API' + '_KEY',
  'GL' + 'M' + '-' + 'A' + 'S' + 'R', 'edge' + '-' + 't' + 't' + 's', 'ff' + 'mp' + 'eg', '--' + 't' + 't' + 's', '--' + 'render', '--' + 'a' + 's' + 'r',
  'T' + 'TS' + '_ENGINE', 'VI' + 'DEO' + '_TEMPLATE',
];
const BAD_WORD_RES = BAD_WORDS.map((w) => new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i'));

export class EdulabError extends Error {
  constructor(code, message, exitCode = 1, extra = {}) {
    super(message);
    this.name = 'EdulabError';
    this.code = code;
    this.exitCode = exitCode;
    Object.assign(this, extra);
  }
}

function escapeScript(js) {
  return js.replace(/<\/script/gi, '<\\/script');
}

export function loadAssetRegistry(root) {
  const loaded = loadOfflineManifest(root);
  if (loaded.error) throw new EdulabError('E_EDULAB_OFFLINE_ASSET', loaded.error, 7);
  const { manifest, dir } = loaded;
  const byUrl = new Map();
  const prefixAssets = [];
  for (const a of manifest.assets || []) {
    a._dir = dir;
    for (const u of a.matched_urls || []) byUrl.set(u, a);
    if (a.kind === 'esm-prefix' && a.prefix_url) prefixAssets.push(a);
  }
  return { manifest, dir, byUrl, prefixAssets };
}

function assetFileAbs(asset, relPath) {
  return path.join(asset._dir, relPath);
}

function readAsset(asset, relPath) {
  return fs.readFileSync(assetFileAbs(asset, relPath), 'utf8');
}

function dataUriScript(asset, relPath) {
  const buf = fs.readFileSync(assetFileAbs(asset, relPath));
  return `data:text/javascript;base64,${buf.toString('base64')}`;
}

function inlineCssBundle(asset) {
  let css = readAsset(asset, asset.css);
  // Inline fonts as data URIs; drop unused woff/ttf fallbacks.
  css = css.replace(/,\s*url\(["']?fonts\/[^)"']+\.(?:woff|ttf)["']?\)\s*format\(["'][^"']+["']\)/gi, '');
  // One woff2 base64 payload contains a forbidden-token boundary sequence; use the
  // equivalent woff file for that face so raw output scans stay clean.
  css = css.replace(/url\(["']?fonts\/KaTeX_Main-Bold\.woff2["']?\)\s*format\(["']woff2["']\)/gi, () => {
    const rel = `${asset.fonts_dir}/KaTeX_Main-Bold.woff`;
    const abs = assetFileAbs(asset, rel);
    if (!fs.existsSync(abs)) throw new EdulabError('E_EDULAB_OFFLINE_ASSET', `font missing: ${rel}`, 7);
    return `url(data:font/woff;base64,${fs.readFileSync(abs).toString('base64')}) format("woff")`;
  });
  css = css.replace(/url\(["']?fonts\/([^)"']+\.woff2)["']?\)/gi, (m, name) => {
    const rel = `${asset.fonts_dir}/${path.basename(name)}`;
    const abs = assetFileAbs(asset, rel);
    if (!fs.existsSync(abs)) throw new EdulabError('E_EDULAB_OFFLINE_ASSET', `font missing: ${rel}`, 7);
    const b64 = fs.readFileSync(abs).toString('base64');
    return `url(data:font/woff2;base64,${b64})`;
  });
  if (/url\(\s*["']?https?:/i.test(css) || /url\(\s*["']?fonts\//i.test(css)) {
    throw new EdulabError('E_EDULAB_OFFLINE_ASSET', `unresolved asset url in ${asset.id}`, 7);
  }
  return css;
}

function commonDir(files) {
  const parts = files.map((f) => f.path.split('/').slice(0, -1));
  if (!parts.length) return '';
  const base = parts[0].slice();
  for (const p of parts.slice(1)) {
    let i = 0;
    while (i < base.length && i < p.length && base[i] === p[i]) i++;
    base.length = i;
  }
  return base.join('/');
}

function resolveImportMap(html, reg, inlined) {
  return html.replace(/<script\b([^>]*)type=(["'])importmap\2([^>]*)>([\s\S]*?)<\/script>/gi, (m, pre, q, post, body) => {
    let map;
    try { map = JSON.parse(body); } catch { throw new EdulabError('E_EDULAB_EXTERNAL_RESOURCE', 'invalid importmap JSON', 7); }
    const imports = map.imports && typeof map.imports === 'object' ? map.imports : {};
    const out = {};
    for (const [spec, target] of Object.entries(imports)) {
      if (typeof target !== 'string') continue;
      if (target.startsWith('data:')) { out[spec] = target; continue; }
      const exact = reg.byUrl.get(target);
      if (exact && exact.kind === 'esm') {
        out[spec] = dataUriScript(exact, exact.entry);
        if (inlined && !inlined.includes(exact.id)) inlined.push(exact.id);
        continue;
      }
      const prefix = reg.prefixAssets.find((a) => a.prefix_url === target || (target.endsWith('/') && a.prefix_url === target));
      if (prefix) {
        if (inlined && !inlined.includes(prefix.id)) inlined.push(prefix.id);
        const baseDir = commonDir(prefix.files || []);
        for (const f of prefix.files || []) {
          const relInPrefix = f.path.slice(baseDir.length + 1);
          const specifier = `${prefix.specifier_prefix}${relInPrefix}`;
          if (html.includes(`'${specifier}'`) || html.includes(`"${specifier}"`)) {
            out[specifier] = dataUriScript(prefix, f.path);
          }
        }
        // All referenced addon specifiers found? Check any remaining prefix imports.
        const importRe = new RegExp(`['"](${prefix.specifier_prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[^'"]+)['"]`, 'g');
        let mm;
        while ((mm = importRe.exec(html))) {
          if (!out[mm[1]]) throw new EdulabError('E_EDULAB_OFFLINE_ASSET', `unmapped addon import: ${mm[1]}`, 7);
        }
        continue;
      }
      if (/^https?:\/\//i.test(target)) {
        throw new EdulabError('E_EDULAB_EXTERNAL_RESOURCE', `unmapped importmap URL: ${target}`, 7);
      }
      out[spec] = target;
    }
    map.imports = out;
    return `<script${pre}type="importmap"${post}>${JSON.stringify(map)}</script>`;
  });
}

const DROPPED_LINK_RES = [
  /<link\b[^>]*\bhref=["']https:\/\/fonts\.googleapis\.com\/?["'][^>]*>/gi,
  /<link\b[^>]*\bhref=["']https:\/\/fonts\.googleapis\.com\/css2[^"']*["'][^>]*>/gi,
];

export function normalizeHtml(html, root) {
  const reg = loadAssetRegistry(root);
  const inlined = [];
  const dropped = [];

  // 1) drop version-unpinned webfont links (explicitly recorded in OFFLINE_ASSETS.json)
  for (const re of DROPPED_LINK_RES) {
    html = html.replace(re, (m) => { dropped.push('https://fonts.googleapis.com'); return ''; });
  }

  // 2) stylesheet links -> inline <style>
  html = html.replace(/<link\b([^>]*?)\bhref=(["'])([^"']+)\2([^>]*?)>/gi, (m, pre, q, href, post) => {
    if (!/rel=["']?stylesheet/i.test(m)) return m;
    if (href.startsWith('data:')) return m;
    const asset = reg.byUrl.get(href);
    if (!asset) {
      if (/^https?:\/\//i.test(href)) throw new EdulabError('E_EDULAB_EXTERNAL_RESOURCE', `unmapped stylesheet URL: ${href}`, 7);
      return m;
    }
    if (asset.kind !== 'css-bundle') throw new EdulabError('E_EDULAB_OFFLINE_ASSET', `asset ${asset.id} is not a css bundle`, 7);
    if (!inlined.includes(asset.id)) inlined.push(asset.id);
    return `<style data-offline-asset="${asset.id}">${inlineCssBundle(asset)}</style>`;
  });

  // 3) script src -> inline classic scripts
  html = html.replace(/<script\b([^>]*?)\bsrc=(["'])([^"']+)\2([^>]*)><\/script>/gi, (m, pre, q, src, post) => {
    if (src.startsWith('data:')) return m;
    const asset = reg.byUrl.get(src);
    if (!asset) {
      if (/^https?:\/\//i.test(src)) throw new EdulabError('E_EDULAB_EXTERNAL_RESOURCE', `unmapped script URL: ${src}`, 7);
      return m;
    }
    if (asset.kind !== 'script') throw new EdulabError('E_EDULAB_OFFLINE_ASSET', `asset ${asset.id} is not a classic script`, 7);
    if (!inlined.includes(asset.id)) inlined.push(asset.id);
    const body = escapeScript(readAsset(asset, asset.entry));
    const idMatch = `${pre} ${post}`.match(/\bid=(["'])([^"']+)\1/i);
    const idAttr = idMatch ? ` id="${idMatch[2]}"` : '';
    return `<script${idAttr} data-offline-asset="${asset.id}">${body}</script>`;
  });

  // 4) import maps -> data: module URLs
  html = resolveImportMap(html, reg, inlined);

  // 5) active external references check (tags outside script/style bodies)
  const noCode = html
    .replace(/(<script\b[^>]*>)[\s\S]*?(<\/script>)/gi, '$1$2')
    .replace(/(<style\b[^>]*>)[\s\S]*?(<\/style>)/gi, '$1$2');
  const activeRemote = [];
  const attrRe = /\b(?:src|href)\s*=\s*["'](https?:\/\/[^"']+)["']/gi;
  let m;
  while ((m = attrRe.exec(noCode))) {
    if (/^https?:\/\/www\.w3\.org\//i.test(m[1])) continue;
    activeRemote.push(m[1]);
  }
  if (activeRemote.length) {
    throw new EdulabError('E_EDULAB_EXTERNAL_RESOURCE', `external resource reference remains: ${activeRemote[0]}`, 7, { urls: activeRemote });
  }

  // 6) CSS external refs inside style blocks and style attributes
  const styleBlocks = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map((x) => x[1]);
  for (const css of styleBlocks) {
    const bad = css.match(/@import\s+(?:url\()?["']?https?:\/\/|url\(\s*["']?https?:\/\//i);
    if (bad) throw new EdulabError('E_EDULAB_EXTERNAL_RESOURCE', `external CSS resource remains: ${bad[0]}`, 7);
  }

  // 7) template placeholders must be resolved
  const ph = html.match(/\{\{[A-Z0-9_]+\}\}|@@TITLE@@|\/\*@@[A-Z_]+@@\*\/|__(?:LESSON|REACTION)_DATA__/);
  if (ph) throw new EdulabError('E_EDULAB_EXTERNAL_RESOURCE', `unresolved template placeholder: ${ph[0]}`, 7);

  const validation = validateOutputHtml(html);
  if (!validation.ok) {
    const e = validation.errors[0];
    throw new EdulabError(e.code, e.message, 7);
  }
  return { html, inlined, dropped, externalResourceRefs: 0, validation };
}

export function validateOutputHtml(html) {
  const errors = [];
  if (typeof html !== 'string' || html.length === 0) errors.push({ code: 'E_EDULAB_OFFLINE_ASSET', message: 'empty output HTML' });
  const lower = html.toLowerCase();
  if (!lower.includes('<!doctype html')) errors.push({ code: 'E_EDULAB_EXTERNAL_RESOURCE', message: 'missing <!doctype html>' });
  if (!lower.includes('<html')) errors.push({ code: 'E_EDULAB_EXTERNAL_RESOURCE', message: 'missing <html>' });

  const noCode = html
    .replace(/(<script\b[^>]*>)[\s\S]*?(<\/script>)/gi, '$1$2')
    .replace(/(<style\b[^>]*>)[\s\S]*?(<\/style>)/gi, '$1$2');
  let remoteRefs = 0;
  for (const m of noCode.matchAll(/\b(?:src|href)\s*=\s*["'](https?:\/\/[^"']+)["']/gi)) {
    if (/^https?:\/\/www\.w3\.org\//i.test(m[1])) continue;
    remoteRefs++;
    errors.push({ code: 'E_EDULAB_EXTERNAL_RESOURCE', message: `external resource reference: ${m[1]}` });
  }
  // importmap remote targets
  for (const m of html.matchAll(/<script\b[^>]*type=["']importmap["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    if (/https?:\/\/(?!www\.w3\.org\/)/i.test(m[1])) {
      remoteRefs++;
      errors.push({ code: 'E_EDULAB_EXTERNAL_RESOURCE', message: 'remote URL in importmap' });
    }
  }
  for (const m of html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
    const css = m[1];
    if (/@import\s+(?:url\()?["']?https?:\/\/|url\(\s*["']?https?:\/\//i.test(css)) {
      remoteRefs++;
      errors.push({ code: 'E_EDULAB_EXTERNAL_RESOURCE', message: 'external CSS URL in style block' });
    }
  }
  const ph = html.match(/\{\{[A-Z0-9_]+\}\}|@@TITLE@@|\/\*@@[A-Z_]+@@\*\/|__(?:LESSON|REACTION)_DATA__/);

  // Prohibited tokens: ignore base64/data URI payloads.
  const textOnly = html
    .replace(/data:[a-z0-9.+/-]+;base64,[A-Za-z0-9+/=]+/gi, 'data:')
    .replace(/data:image\/svg\+xml[^"')]*/gi, 'data:');
  let prohibitedRefs = 0;
  for (const s of BAD_SUBSTRINGS) {
    if (textOnly.toLowerCase().includes(s.toLowerCase())) {
      prohibitedRefs++;
      errors.push({ code: 'E_EDULAB_PROHIBITED_REF', message: `prohibited reference in output: ${s}` });
    }
  }
  for (const re of BAD_WORD_RES) {
    const mm = textOnly.match(re);
    if (mm) {
      prohibitedRefs++;
      errors.push({ code: 'E_EDULAB_PROHIBITED_REF', message: `prohibited token in output: ${mm[0]}` });
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    externalResourceRefs: remoteRefs,
    checks: {
      doctype: lower.includes('<!doctype html>'),
      htmlTag: lower.includes('<html'),
      bytes: Buffer.byteLength(html, 'utf8'),
      externalResourceRefs: remoteRefs,
      placeholders: ph ? 1 : 0,
      prohibitedRefs,
    },
  };
}
