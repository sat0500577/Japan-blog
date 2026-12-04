// 티스토리 치환자를 예시 데이터로 채워 미리보기 HTML을 만든다.
// 완벽한 티스토리 재현이 목표가 아니라, 레이아웃을 업로드 전에 확인하는 용도.
// 사용: node preview/render.mjs  →  preview/out/*.html
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pages, globals } from './fixtures/data.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const outDir = path.join(here, 'out');
const fontDir = process.env.JL_FONT_DIR || '';

function lookup(scope, kind, name) {
  for (let s = scope; s; s = s.parent) {
    if (s[kind] && Object.prototype.hasOwnProperty.call(s[kind], name)) return s[kind][name];
  }
  return undefined;
}

function findClose(tpl, name, from) {
  const open = new RegExp(`<s_${name}(?=[\\s>])`, 'g');
  const close = `</s_${name}>`;
  let depth = 1;
  let i = from;
  while (depth > 0) {
    const c = tpl.indexOf(close, i);
    if (c < 0) throw new Error(`unclosed <s_${name}>`);
    open.lastIndex = i;
    let m;
    while ((m = open.exec(tpl)) && m.index < c) depth++;
    depth--;
    i = c + close.length;
    if (depth === 0) return c;
  }
  return -1;
}

export function render(tpl, scope) {
  let out = '';
  let i = 0;
  const openRe = /<s_([a-z0-9_]+)((?:\s[^>]*)?)>/g;
  for (;;) {
    openRe.lastIndex = i;
    const m = openRe.exec(tpl);
    if (!m) { out += tpl.slice(i); break; }
    out += tpl.slice(i, m.index);
    const name = m[1];
    const attrs = m[2] || '';
    const innerStart = m.index + m[0].length;
    const closeAt = findClose(tpl, name, innerStart);
    const inner = tpl.slice(innerStart, closeAt);
    i = closeAt + `</s_${name}>`.length;

    if (name.startsWith('if_var_') || name.startsWith('not_var_')) {
      const v = lookup(scope, 'v', 'var_' + name.replace(/^(if|not)_var_/, ''));
      const on = !!v && v !== 'false';
      if (name.startsWith('if_') === on) out += render(inner, scope);
      continue;
    }
    if (name === 'cover') {
      const want = (/name=['"]([^'"]+)['"]/.exec(attrs) || [])[1];
      if (want && want === lookup(scope, 'v', '__cover')) out += render(inner, scope);
      continue;
    }
    const g = lookup(scope, 'g', name);
    if (!g) continue;
    if (g === true) { out += render(inner, scope); continue; }
    if (Array.isArray(g)) {
      for (const item of g) out += render(inner, { v: item.v || item, g: item.g || {}, parent: scope });
    }
  }
  return out.replace(/\[##_([a-z0-9_]+)_##\]/g, (_, k) => {
    const v = lookup(scope, 'v', k);
    return v == null ? '' : String(v);
  });
}

const skin = fs.readFileSync(path.join(root, 'skin', 'skin.html'), 'utf8');
fs.mkdirSync(outDir, { recursive: true });

for (const [file, page] of Object.entries(pages)) {
  const scope = { v: { ...globals.v, ...page.v }, g: { ...globals.g, ...page.g }, parent: null };
  let html = render(skin, scope);
  html = html
    .replaceAll('./style.css', '../../skin/style.css')
    .replaceAll('./images/', '../../skin/images/')
    .replace(/https:\/\/i1\.daumcdn\.net\/thumb\/C\d+x\d+\/\?fname=/g, '');
  if (fontDir) {
    const fonts = `<style>@font-face{font-family:"Pretendard JP Variable";font-weight:45 920;src:url("file://${fontDir}/PretendardJPVariable.woff2") format("woff2-variations");font-display:swap}@font-face{font-family:"Archivo Black";src:url("file://${fontDir}/archivo.woff2") format("woff2")}</style>`;
    html = html
      .replace(/<link rel="stylesheet" href="https:\/\/(fonts\.googleapis\.com|cdn\.jsdelivr\.net)[^>]*>\n?/g, '')
      .replace('</head>', fonts + '\n</head>');
  }
  fs.writeFileSync(path.join(outDir, file), html);
  console.log('wrote preview/out/' + file);
}
