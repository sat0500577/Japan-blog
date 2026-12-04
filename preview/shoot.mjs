// 미리보기 HTML을 폰(390px)·PC(1280px) 크기로 찍는다. 사용: node preview/shoot.mjs [페이지...]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(here, 'shots');
fs.mkdirSync(outDir, { recursive: true });
const files = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync(path.join(here, 'out')).filter((f) => f.endsWith('.html'));
const sizes = [['m', 390, 844], ['pc', 1280, 900]];

const browser = await chromium.launch();
for (const [tag, width, height] of sizes) {
  const page = await browser.newPage({ viewport: { width, height } });
  page.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
  for (const f of files) {
    await page.goto('file://' + path.join(here, 'out', f));
    await page.waitForTimeout(300);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (overflow > 0) console.log(`가로 스크롤 ${overflow}px: ${f} @${width}`);
    await page.screenshot({ path: path.join(outDir, `${f.replace('.html', '')}-${tag}.png`), fullPage: true });
  }
  await page.close();
}
await browser.close();
console.log('shots in preview/shots/');
