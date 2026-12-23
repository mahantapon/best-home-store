// สร้าง icon.svg และ icon-*.png จาก logo.js (ใช้ Chrome แบบไม่เปิดหน้าต่างแปลงเป็น PNG)
// รัน: node tools/build-icons.mjs
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const m = { exports: {} };
new Function('module', 'window', readFileSync(join(root, 'logo.js'), 'utf8'))(m, undefined);
const { mark, nut } = m.exports;
const art = (size, pad, rx) => {
  const s = (size - pad * 2) / 897;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}"><rect width="${size}" height="${size}" rx="${rx}" fill="#2C3E50"/><g transform="translate(${(size - 609 * s) / 2} ${pad}) scale(${s})">${mark()}${nut('#ffffff')}</g></svg>`;
};
writeFileSync(join(root, 'icon.svg'), art(64, 9, 15) + '\n');
const chrome = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const tmp = mkdtempSync(join(tmpdir(), 'bhicon-'));
for (const [name, px] of [['icon-180.png', 180], ['icon-512.png', 512]]) {
  const html = join(tmp, name + '.html');
  writeFileSync(html, `<style>*{margin:0}svg{display:block;width:${px}px;height:${px}px}</style>${art(512, 76, 0)}`);
  execFileSync(chrome, ['--headless', '--disable-gpu', '--hide-scrollbars', `--user-data-dir=${join(tmp, 'p')}`, `--window-size=${px},${px}`, `--screenshot=${join(root, name)}`, 'file://' + html], { stdio: 'ignore', timeout: 40000 });
}
rmSync(tmp, { recursive: true, force: true });
console.log('ok');
