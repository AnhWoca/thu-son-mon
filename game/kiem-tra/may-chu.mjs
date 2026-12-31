// Dùng chung: mở máy chủ tệp cho thư mục game và tìm Playwright
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
export const GAME = path.resolve(fileURLToPath(new URL('../', import.meta.url)));
const LOAI = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
// them: { '/duong-dan': 'nội dung' } là các tệp tạo tại chỗ
export const moMayChu = (them = {}) => new Promise(xong => { const m = http.createServer((q, r) => {
  const u = decodeURIComponent(new URL(q.url, 'http://x').pathname), f = path.join(GAME, u === '/' ? 'index.html' : u), gui = (d, k) => { r.writeHead(200, { 'content-type': (LOAI[path.extname(k)] || 'application/octet-stream') + '; charset=utf-8' }); r.end(d); };
  if (them[u] !== undefined) return gui(them[u], u); if (!f.startsWith(GAME + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } gui(fs.readFileSync(f), f);
}).listen(0, '127.0.0.1', () => xong({ url: `http://127.0.0.1:${m.address().port}`, dong: () => m.close() })); });
export const playwright = () => { try { return createRequire(import.meta.url)('playwright'); } catch { console.error('Chưa có Playwright. Cài ngoài kho: npm i playwright && npx playwright install chromium'); process.exit(2); } };
