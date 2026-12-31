// Số liệu: bí kíp đủ bậc và đủ chữ, màn hợp lệ, ghi đè từ xa không phá số gốc
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as SL from '../js/tran-so-lieu.js';
import { LUAT, UPS, upCost, power, VERSION } from '../js/so-lieu.js';
import { docMan, TU_0 } from './nguon-man.mjs';
const { SKILLS, BOONS, MAXLV, AWAKE } = SL, goc = new URL('../', import.meta.url), man = docMan();
const chuDir = new URL('js/chu/', goc), LANG = Object.fromEntries(await Promise.all(fs.readdirSync(chuDir).filter(f => /\.js$/.test(f) && f !== 'index.js').map(async f => [f.slice(0, -3), (await import(new URL(f, chuDir))).default])));

// nghi của Ngự Kiếm là khoảng [ít nhất, nhiều nhất], không phải số theo cấp
test('mọi bí kíp có đủ số cho từng cấp', () => { assert.equal(AWAKE, MAXLV + 1); for (const [k, s] of Object.entries(SKILLS)) { let mang = 0; for (const [f, v] of Object.entries(s)) if (Array.isArray(v) && f !== 'nghi') { mang++; assert.equal(v.length, AWAKE, `${k}.${f} có ${v.length} số, cần ${AWAKE}`); assert.ok(v.every(Number.isFinite), `${k}.${f}`); } assert.ok(mang, `${k} không có số nào theo cấp`); assert.match(s.c, /^#[0-9a-f]{6}$/i); assert.match(s.deep, /^#[0-9a-f]{6}$/i); } });

test('mọi bí kíp có tên, tên thức tỉnh và mô tả từng cấp', () => { const vi = LANG.vi; for (const k of Object.keys(SKILLS)) for (const c of [`${k}.name`, `${k}.6`, `${k}.d1`, `${k}.d6`]) assert.ok(vi[c]?.trim(), `thiếu chữ ${c}`); for (const k of Object.keys(SKILLS)) assert.ok(vi[`${k}.d`] || [2, 3, 4, 5].every(n => vi[`${k}.d${n}`]), `${k}: thiếu mô tả cấp 2 đến 5`); for (const k of Object.keys(BOONS)) assert.ok(vi[`${k}.name`], `thiếu tên ${k}`); });

test('các ngôn ngữ có đủ khoá và đủ chỗ điền như tiếng Việt', () => { const cho = s => [...String(s).matchAll(/\{\w+\}/g)].map(x => x[0]).sort().join(); for (const [ma, chu] of Object.entries(LANG)) for (const k in LANG.vi) { assert.ok(k in chu, `${ma} thiếu ${k}`); assert.equal(cho(chu[k]), cho(LANG.vi[k]), `${ma} ${k}: khác chỗ điền`); } });

test('mọi màn có đợt quái hợp lệ', () => {
  assert.ok(man.length >= 10); for (const m of man) { const c = m.cfg(TU_0); assert.ok(c.gate.hp > 0 && c.hero.atk > 0 && c.waves.length, m.ten);
    c.waves.forEach(([t, nhom], i) => { assert.ok(!i || t > c.waves[i - 1][0], `${m.ten}: đợt ${i + 1} không tăng giờ`); for (const [k, n, gian, tre] of nhom) { const q = c.mobs[k]; assert.ok(q, `${m.ten}: không có quái ${k}`); assert.ok(q.hp > 0 && q.spd >= 0 && q.r > 0 && n > 0 && gian >= 0 && tre >= 0, `${m.ten}: số lạ ở ${k}`); } });
    let truoc = 0; for (let n = 1; n < c.lenCap; n++) { const e = c.exp(n); assert.ok(e >= truoc && Number.isFinite(e) && e > 0, `${m.ten}: ngưỡng lên cấp ${n}`); truoc = e; } }
});

test('tu luyện càng cao càng mạnh, giá càng đắt', () => { for (let s = 0; s < LUAT.cuoi; s++) assert.ok(LUAT.canTuVi(s + 1) > LUAT.canTuVi(s) && LUAT.tocDo(s + 1) > LUAT.tocDo(s) && LUAT.sucManh(s + 1).cong > LUAT.sucManh(s).cong); for (let n = 0; n < 60; n++) assert.ok(upCost(n + 1) > upCost(n)); const a = power(TU_0), b = power({ step: 5, up: { tam: 0, kiem: 3, ho: 3 } }); assert.ok(b.atk > a.atk && b.gate > a.gate); assert.equal(UPS.length, 3); });

test('cấu hình từ xa đọc được, cùng phiên bản với game', () => { const c = JSON.parse(fs.readFileSync(new URL('cau-hinh.json', goc))); assert.ok(typeof c.co === 'object'); assert.equal(c.phienBan, VERSION, 'phienBan trong cau-hinh.json khác VERSION'); });

test('chỉnh số từ xa: đúng thì nhận, sai thì giữ nguyên số gốc', async () => {
  const { chinhSo } = await import('../js/chinh.js'), { CFG } = SL, truoc = JSON.stringify([CFG, SKILLS]), ten = Object.keys(SKILLS)[0];
  const xau = { 'CFG.hero.atk': '12', 'CFG.hero.khong': 5, 'CFG.gate': 3, [`SKILLS.${ten}.k`]: [1, 2], 'CFG.exp': 7, 'CFG.__proto__.x': 1, '__proto__.x': 1, 'constructor.prototype.x': 1, 'CFG.hero.rate': NaN, 'CFG.team.pads.9': 5, CFG: {}, '': 1 };
  const r = chinhSo(xau); assert.deepEqual(r.dung, []); assert.equal(r.sai.length, Object.keys(xau).length); assert.equal(JSON.stringify([CFG, SKILLS]), truoc); assert.equal({}.x, undefined);
  for (const x of [null, 5, 'a', []]) assert.deepEqual(chinhSo(x), { dung: [], sai: [] });
  const cu = CFG.hero.atk; assert.deepEqual(chinhSo({ 'CFG.hero.atk': cu + 1 }).dung, ['CFG.hero.atk']); assert.equal(CFG.hero.atk, cu + 1); CFG.hero.atk = cu;
});
test('chỉnh số từ xa không đổi được độ dài bảng số', async () => { const { chinhSo } = await import('../js/chinh.js'), a = SL.CFG.team.pads, cu = [...a]; try { assert.deepEqual(chinhSo({ 'CFG.team.pads.length': 0 }).dung, []); } finally { a.splice(0, a.length, ...cu); } });
