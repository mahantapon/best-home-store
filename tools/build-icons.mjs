// สร้าง icon.svg (ไอคอนแท็บ แบบแบน) จาก logo.js — icon-*.png เป็นแบบ 3 มิติ สร้างจาก tools/logo3d-pack.py
// รัน: node tools/build-icons.mjs
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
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
console.log('ok');
