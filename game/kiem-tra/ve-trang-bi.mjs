// Vẽ lại ảnh phi kiếm và pháp bảo sau khi đổi mô hình: node kiem-tra/ve-trang-bi.mjs. Cần Playwright. Ảnh ghi vào tranh/trang-bi/.
import fs from 'node:fs'; import http from 'node:http'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright'), goc = new URL('../', import.meta.url), ra = new URL('tranh/trang-bi/', goc); fs.mkdirSync(ra, { recursive: true });
const may = http.createServer((q, r) => { const f = new URL('.' + q.url.split('?')[0], goc); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': q.url.endsWith('.html') ? 'text/html' : 'text/javascript' }); r.end(fs.readFileSync(f)); }).listen(0);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage(); p.on('pageerror', e => console.error(e.message)); await p.goto(`http://localhost:${may.address().port}/kiem-tra/ve-trang-bi.html`); await p.waitForFunction('window.ds', null, { timeout: 60000 });
for (const ma of await p.evaluate('ds')) { const d = Buffer.from((await p.evaluate(ma => ve(ma), ma)).split(',')[1], 'base64'); fs.writeFileSync(new URL(ma + '.webp', ra), d); console.log(ma, Math.round(d.length / 1024) + ' KB'); }
await b.close(); may.close();
