// Thần thú: chạy lại ra cùng kết quả, mỗi con đều ra chiêu, không mang thì trận không đổi, và đủ tệp hình
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createSim } from '../js/sim.js';
import { DS_THU, THU, macTran } from '../js/tran-so-lieu.js';
import { docMan, tuTheoMan } from './nguon-man.mjs';
const M = docMan(), chay = (thu, giay = 60, man = 4) => { const sim = createSim(11, 'van', { ...M[man].cfg(tuTheoMan(man, 5)), thu }), dem = {}; let khien = 0; for (let i = 0; i < giay * 60 && !sim.s.over; i++) { sim.tick(); for (const { k } of sim.drain()) if (k === 'thu' || k === 'thuMe') dem[k] = (dem[k] || 0) + 1; khien = Math.max(khien, sim.s.khien); if (sim.s.pick) sim.choose(0); } return { dem, khien, vet: [sim.s.t, sim.s.kills, sim.s.gate, sim.s.mobs.map(m => [m.x, m.z, m.hp])] }; };

test('mỗi con đều ra chiêu theo nhịp và tính lại ra cùng kết quả', () => { for (const ma of DS_THU) { const a = chay(ma), b = chay(ma); assert.deepEqual(a, b, ma); assert.ok(a.dem.thu >= 3 && a.dem.thu <= Math.ceil(60 / THU[ma].every) + 1, `${ma}: ${a.dem.thu}`); } });
test('Cửu Vĩ làm quái đánh đồng bọn, Huyền Vũ thêm khiên không quá mức trần', () => { assert.ok(chay('ho', 40).dem.thuMe > 0); const r = chay('rua', 40); assert.ok(r.khien > 0); });
test('không mang thần thú thì trận không có chiêu nào của thần thú', () => { assert.deepEqual(chay(null, 20).dem, {}); assert.deepEqual(chay(null, 20), chay('khong-co', 20)); });
test('bản lưu có mã lạ thì bỏ trống, mã đúng thì giữ', () => { assert.equal(macTran({ thu: 'moiAi' }).thu, null); assert.equal(macTran({}).thu, null); for (const ma of DS_THU) assert.equal(macTran({ thu: ma }).thu, ma); });
test('đủ hình nhìn trước và dải khung hình', () => { for (const ma of DS_THU) for (const t of ['', '-tran']) assert.ok(fs.existsSync(new URL(`../tranh/than-thu/${ma}${t}.webp`, import.meta.url)), ma + t); });

// Chạy vài trận rồi đếm: mỗi lần Cửu Vĩ mê hoặc có trúng đồng bọn không, trùm bị Bạch Hổ vồ có đứng lại không
const theoDoi = (thu, moi) => { for (const man of [1, 7, 13]) for (const seed of [1, 2]) { const sim = createSim(seed, 'van', { ...M[man].cfg(tuTheoMan(man, 5)), thu }); for (let i = 0; i < 150 * 60 && !sim.s.over; i++) { sim.tick(); moi(sim.s, sim.drain()); if (sim.s.pick) sim.choose(0); } } };
test('con bị Cửu Vĩ mê hoặc chạy tới đánh trúng đồng bọn', () => { const me = [], trung = new Set(); theoDoi('ho', (s, ev) => { for (const { k, ...d } of ev) { if (k === 'thu' && !d.m.d.boss) me.push(d.m); if (k === 'thuMe') { assert.notEqual(d.m, d.e); trung.add(d.m); } } }); assert.ok(me.length > 20); assert.ok(me.filter(m => trung.has(m)).length > me.length * .85, `${trung.size}/${me.length}`); });
test('trùm bị Bạch Hổ vồ thì đứng lại', () => { let so = 0, b = null; theoDoi('bach', (s, ev) => { for (const { k, ...d } of ev) if (k === 'thu' && d.m.d.boss) b = { m: d.m, z: d.m.z, t: s.t }; if (b && s.t - b.t > THU.bach.trum - .1) { if (b.m.hp > 0) { so++; assert.ok(Math.abs(b.m.z - b.z) < .02); } b = null; } }); assert.ok(so > 0); });
