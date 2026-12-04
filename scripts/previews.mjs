// 홈 미리보기를 찍어 티스토리 미리보기 이미지 4종을 만든다. 사용: JL_FONT_DIR=... node preview/render.mjs && node scripts/previews.mjs
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const skin = path.join(root, 'skin');
const shot = path.join(root, 'preview', 'shots', '_preview-src.png');
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1280, height: 960 }, deviceScaleFactor: 1.25 });
await p.goto('file://' + path.join(root, 'preview', 'out', 'home.html'));
await p.waitForTimeout(400);
await p.screenshot({ path: shot });
await b.close();
for (const [f, w, h] of [['preview1600.jpg', 1600, 1200], ['preview560.jpg', 560, 420], ['preview256.jpg', 256, 192], ['preview.gif', 112, 84]]) {
  execFileSync('convert', [shot, '-resize', `${w}x${h}^`, '-gravity', 'north', '-extent', `${w}x${h}`, '-strip', ...(f.endsWith('jpg') ? ['-quality', '85'] : []), path.join(skin, f)]);
  console.log('skin/' + f);
}
