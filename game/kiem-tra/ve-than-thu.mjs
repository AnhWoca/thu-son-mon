// Vẽ lại ảnh thần thú sau khi đổi mô hình: node kiem-tra/ve-than-thu.mjs [mã …]
// Cần Playwright. Ảnh ghi vào tranh/than-thu/: <mã>.webp nhìn trước mặt, <mã>-tran.webp là dải khung hình trong trận.
import fs from 'node:fs'; import http from 'node:http'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright'), goc = new URL('../', import.meta.url), ra = new URL('tranh/than-thu/', goc); fs.mkdirSync(ra, { recursive: true });
const may = http.createServer((q, r) => { const f = new URL('.' + q.url.split('?')[0], goc); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': q.url.endsWith('.html') ? 'text/html' : 'text/javascript' }); r.end(fs.readFileSync(f)); }).listen(0);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage(); p.on('pageerror', e => console.error(e.message)); await p.goto(`http://localhost:${may.address().port}/kiem-tra/ve-than-thu.html`); await p.waitForFunction('window.ds', null, { timeout: 60000 });
for (const id of process.argv.length > 2 ? process.argv.slice(2) : await p.evaluate('ds')) { const o = await p.evaluate(id => ve(id), id); console.log(id, 'chiêu dài', o.dai); for (const [k, ten] of [['anh', id], ['tran', id + '-tran']]) { const d = Buffer.from(o[k].split(',')[1], 'base64'); fs.writeFileSync(new URL(ten + '.webp', ra), d); console.log(ten, Math.round(d.length / 1024) + ' KB'); } }
await b.close(); may.close();
