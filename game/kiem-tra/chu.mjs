// Soát chữ: mọi khoá dùng trong code và trang đều có ở vi.js, và không còn chữ tiếng Việt viết thẳng trong code.
import fs from 'fs'; import vi from '../js/chu/vi.js';
const G = new URL('../', import.meta.url).pathname, js = fs.readdirSync(G + 'js').filter(f => f.endsWith('.js')).map(f => 'js/' + f), loi = [], co = /[À-ỹđĐ]/;
for (const f of [...js, 'index.html']) { const s = fs.readFileSync(G + f, 'utf8'); for (const m of s.matchAll(/(?:\bt|\bchu)\('([\w.-]+)'[,)]|data-t[ap]?="([\w.-]+)"/g)) { const k = m[1] || m[2]; if (!(k in vi)) loi.push(`${f}: thiếu khoá ${k}`); }
  if (f !== 'index.html') s.split('\n').forEach((l, i) => { const c = l.replace(/\/\/.*|\/\*.*?\*\//g, ''); if (co.test(c)) loi.push(`${f}:${i + 1}: còn chữ trong code`); }); }
console.log(loi.length ? loi.join('\n') : `Đủ chữ, ${Object.keys(vi).length} khoá`); process.exit(loi.length ? 1 : 0);
