// Lấy danh sách mọi màn và số liệu trận đúng như game dùng. Chỉ chạy trong Node.
import fs from 'node:fs';
import { dungMan, battleCfg, thuong } from '../js/man.js';
import { chiaVang, LUAT, MAN_THU } from '../js/so-lieu.js';
import './luat.mjs';
const goc = new URL('../du-lieu/', import.meta.url), doc = f => JSON.parse(fs.readFileSync(new URL(f, goc)));
export const TU_0 = { step: 0, xp: 0, up: { tam: 0, kiem: 0, ho: 0 } }; // người mới, chưa tu luyện gì
const D = dungMan(doc('quai.json'), fs.readdirSync(new URL('man/', goc)).filter(f => /^chuong-\d+\.json$/.test(f)).sort((a, b) => parseInt(a.slice(7)) - parseInt(b.slice(7))).map(f => doc('man/' + f)), doc('luat-man.json'));
export const quai = D.mobs;
export const docMan = () => D.man.map((L, i) => ({ ten: `màn ${L.so}`, trongChuong: i % 10 + 1, L, cfg: (tu, ids, sach, mac) => battleCfg(L, D.mobs, tu, ids, sach, mac) }));

// Sức người chơi khi tới màn thứ i (đếm từ 0), hai cách tính:
// mạnh thêm `pt` phần trăm sau mỗi màn
export const tuTheoMan = (i, pt) => { const k = (1 + pt / 100) ** i - 1; return { step: 0, xp: 0, up: { tam: 0, kiem: Math.round(k / .05), ho: Math.round(k / .08) } }; };
// theo ví thật: đánh mỗi màn 1,5 lần rồi chia vàng đều ba nhánh nâng cấp, cứ khoảng 4,5 màn lên một tầng. Giống người chơi "thuong" ở man.mjs
// Đang chơi thử vài màn thì tính như đã đánh các màn thử trước đó, mỗi màn 2,5 lần
const thu = i => MAN_THU.includes(i + 1);
export const tuTheoVi = i => { const truoc = thu(i) ? MAN_THU.filter(n => n <= i).map(n => D.man[n - 1]) : D.man.slice(0, i), step = thu(i) ? truoc.length : Math.min(LUAT.cuoi, Math.floor((i + 1) * .22)), up = { tam: 0, kiem: 0, ho: 0 }; let v = truoc.reduce((a, m) => a + thuong(m, true, 120).vang * (thu(i) ? 2.5 : 1.5), 0); chiaVang(v, step, up); return { step, xp: 0, up }; };
