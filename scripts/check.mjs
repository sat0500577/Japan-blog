// 티스토리 규정 검사. 사용: node scripts/check.mjs  (문제 있으면 exit 1)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const skin = path.join(root, 'skin');
const errors = [];
const ok = (m) => console.log('  ok  ' + m);
const fail = (m) => { errors.push(m); console.log('  XX  ' + m); };

const html = fs.readFileSync(path.join(skin, 'skin.html'), 'utf8');
const js = fs.readFileSync(path.join(skin, 'images', 'script.js'), 'utf8');
const css = fs.readFileSync(path.join(skin, 'style.css'), 'utf8');
const xml = fs.readFileSync(path.join(skin, 'index.xml'), 'utf8');

// 1. 필수 파일
for (const f of ['index.xml', 'skin.html', 'style.css', 'preview.gif', 'preview256.jpg', 'preview560.jpg', 'preview1600.jpg']) {
  fs.existsSync(path.join(skin, f)) ? ok('필수 파일 ' + f) : fail('필수 파일 없음: ' + f);
}

// 2. 필수 파일 외에는 images/ 아래에만
const allowedTop = new Set(['index.xml', 'skin.html', 'style.css', 'preview.gif', 'preview256.jpg', 'preview560.jpg', 'preview1600.jpg', 'images']);
for (const f of fs.readdirSync(skin)) if (!allowedTop.has(f)) fail('images/ 밖에 있는 파일: ' + f);

// 3. <s_t3>로 body 안쪽 감싸기
/<body[^>]*>\s*<s_t3>[\s\S]*<\/s_t3>\s*<\/body>/.test(html) ? ok('<s_t3>가 body 안쪽 전체를 감쌈') : fail('<s_t3>가 body 안쪽을 감싸지 않음');

// 4. SVG 파일 금지 (images/)
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const svgs = walk(path.join(skin, 'images')).filter((f) => /\.svg$/i.test(f));
svgs.length ? fail('SVG 파일: ' + svgs.join(', ')) : ok('images/에 SVG 없음');

// 5. 고정 광고·리다이렉트·팝업 패턴
const all = html + '\n' + js + '\n' + css;
const banned = [
  [/position\s*:\s*(fixed|sticky)/i, '화면 고정(fixed/sticky) 요소'],
  [/location\s*\.\s*(href|replace|assign)\s*=|location\.(replace|assign)\(|window\.location\s*=/, '다른 주소로 강제 이동'],
  [/http-equiv=["']?refresh/i, 'meta refresh 리다이렉트'],
  [/window\.open\(|\balert\(|\bconfirm\(/, '팝업·대화상자'],
  [/adsbygoogle|googlesyndication|enable_page_level_ads|overlays/i, '스킨에 직접 넣은 광고 코드'],
  [/\.innerHTML\s*=|insertAdjacentHTML|document\.write/, 'JS에서 HTML 문자열 삽입 (escape 누락 위험)'],
  [/autoplay/i, '자동 재생'],
];
for (const [re, name] of banned) re.test(all) ? fail(name + ' 발견') : ok(name + ' 없음');

// 6. 광고 치환자는 정해진 두 곳만, 제목·메뉴 영역 밖
const mastNav = html.slice(html.indexOf('<header class="jl-mast"'), html.indexOf('<main'));
/revenue/.test(mastNav) ? fail('제호·메뉴 영역에 광고 치환자') : ok('제호·메뉴 영역에 광고 없음');
const revs = html.match(/\[##_revenue_[a-z_]+_##\]/g) || [];
revs.every((r) => /revenue_list_(upper|lower)/.test(r)) ? ok('광고 치환자: ' + revs.join(' ')) : fail('허용되지 않은 광고 치환자: ' + revs.join(' '));

// 7. index.xml
/<contentWidth>720<\/contentWidth>/.test(xml) ? ok('contentWidth 720') : fail('contentWidth가 720이 아님');
for (const name of (html.match(/<s_cover name="([^"]+)"/g) || []).map((m) => m.split('"')[1])) {
  xml.includes(`<name>${name}</name>`) ? ok('커버 정의됨: ' + name) : fail('index.xml에 커버 정의 없음: ' + name);
}
for (const v of new Set((html.match(/\[##_var_([a-z0-9_]+)_##\]/g) || []).map((m) => m.slice(8, -4)))) {
  if (!xml.includes(`<name>${v}</name>`)) fail('index.xml에 스킨 옵션 없음: ' + v);
}
ok('스킨 옵션 이름 확인');

// 8. 미리보기 이미지 크기
const size = (f) => {
  const b = fs.readFileSync(path.join(skin, f));
  if (f.endsWith('.gif')) return [b.readUInt16LE(6), b.readUInt16LE(8)];
  for (let i = 2; i < b.length;) { // JPEG SOF
    const m = b[i + 1]; const len = b.readUInt16BE(i + 2);
    if (m >= 0xc0 && m <= 0xc3) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
    i += 2 + len;
  }
  return [0, 0];
};
for (const [f, w, h] of [['preview.gif', 112, 84], ['preview256.jpg', 256, 192], ['preview560.jpg', 560, 420], ['preview1600.jpg', 1600, 1200]]) {
  if (!fs.existsSync(path.join(skin, f))) continue;
  const [W, H] = size(f);
  W === w && H === h ? ok(`${f} ${W}x${H}`) : fail(`${f} 크기 ${W}x${H} (필요: ${w}x${h})`);
}

// 9. 13px 미만 글자
const small = [...css.matchAll(/font(?:-size)?\s*:[^;]*?(\d+(?:\.\d+)?)px/g)].map((m) => +m[1]).filter((n) => n < 13);
small.length ? fail('13px 미만 글자: ' + small.join(', ')) : ok('13px 미만 글자 없음');

console.log(errors.length ? `\n문제 ${errors.length}개` : '\n모두 통과');
process.exit(errors.length ? 1 : 0);
