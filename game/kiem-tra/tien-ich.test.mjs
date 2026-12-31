// Năng lượng, tốc độ 3x, lượt quảng cáo, đổi phiếu và dựng lại cổng
import test from 'node:test';
import assert from 'node:assert/strict';
let kho = new Map(); globalThis.localStorage = { getItem: k => kho.get(k) ?? null, setItem: (k, v) => kho.set(k, String(v)), removeItem: k => kho.delete(k) };
const { openSave, clean, CLOCK } = await import('../js/luu.js'); const { luat } = await import('./luat.mjs').catch(() => ({})); const T = await import('../js/tien-ich.js'), { ADS, ENERGY, SHOP } = await import('../js/so-lieu.js'), G0 = 1798400000000; let gio = G0; CLOCK.now = () => gio;
const PH = 60000, H1 = ENERGY.hoi * 1000;
test('năng lượng: hồi đúng nhịp, không vượt mức, vượt mức thì ngừng hồi, vặn lùi giờ không được thêm', () => {
  const ti = T.tiMoi(G0); assert.equal(ti.nl, ENERGY.max); assert.ok(T.tieuNl(ti, G0, 10)); assert.equal(T.hoiNl(ti, G0 + H1 * 3 + 5000), ENERGY.max - 7); assert.equal(T.hoiNl(ti, G0 + H1 * 4), ENERGY.max - 6, 'phần giây lẻ không bị mất'); assert.equal(T.hoiNl(ti, G0 + H1 * 500), ENERGY.max);
  ti.nl = 45; T.hoiNl(ti, G0 + H1 * 900); assert.equal(ti.nl, 45); assert.ok(T.tieuNl(ti, G0 + H1 * 900, 20)); assert.equal(T.hoiNl(ti, G0 + H1 * 901), 26); const n = ti.nl; T.hoiNl(ti, G0); assert.equal(ti.nl, n);
  ti.nl = 2; ti.at = G0; assert.equal(T.choNl(ti, G0 + 1000), 3 * ENERGY.hoi - 1); assert.equal(T.tieuNl(ti, G0, 5), false); assert.equal(ti.nl, 2);
});
test('mười màn đầu và tâm ma không tốn năng lượng', () => { for (let so = 1; so <= 30; so++) assert.equal(T.giaTran({ so }), so <= 10 ? 0 : 5); assert.equal(T.giaTran({ so: 25, tamMa: 1 }), 0); });
test('quảng cáo: mỗi chỗ đúng số lượt, cả ngày không quá mức chung, sang ngày thì có lại', () => {
  const ti = T.tiMoi(G0), cho = Object.keys(ADS).filter(k => ADS[k].luot); let n = 0; for (const k of cho) { let m = 0; while (T.tinhQC(ti, 100, k)) { m++; n++; } assert.ok(m <= ADS[k].luot, k); } assert.equal(n, Math.min(ADS.ngay, cho.reduce((a, k) => a + ADS[k].luot, 0))); for (const k of cho) assert.equal(T.conQC(ti, 100, k), 0); assert.equal(T.conQC(ti, 101, 'x2'), ADS.x2.luot);
});
test('giá năng lượng tăng dần trong ngày; đổi phiếu tối đa mỗi tuần, thứ hai có lại', () => { const ti = T.tiMoi(G0), gia = []; for (let g; (g = T.giaNl(ti, 100)); ti.ngay.mua++) gia.push(g); assert.deepEqual(gia, SHOP.nl.gia); assert.equal(T.giaNl(ti, 101), SHOP.nl.gia[0]); const hai = [...Array(7)].map((_, i) => 100 + i).find(d => T.tuanCua(d) !== T.tuanCua(d - 1)); T.lamMoiTi(ti, hai); ti.tuan.doi = SHOP.phieu.tuan; assert.equal(T.conDoi(ti, hai + 6), 0); assert.equal(T.conDoi(ti, hai + 7), SHOP.phieu.tuan); assert.equal(new Date(hai * 864e5).getUTCDay(), 1); });
test('phát năng lượng và phút 3x đi qua cửa thưởng, phát lại cùng mã không được thêm; bản lưu cũ và hỏng vẫn mở được', () => {
  const S = openSave(); assert.ok(S.give('a', { nl: 30, nhanh: 900 }, 't')); assert.equal(S.give('a', { nl: 30, nhanh: 900 }, 't'), false); assert.equal(S.s.ti.nl, 60); assert.equal(S.s.ti.nhanh, 900); assert.deepEqual(openSave().s.ti, S.s.ti);
  assert.deepEqual(clean({ v: 4, tu: {} }).ti, T.tiMoi(gio)); const h = clean({ v: 4, tu: {}, ti: { nl: 'x', at: 9e15, nhanh: -4, ngay: { so: 1, qc: { x2: 'a', la: 5 }, mua: null }, tuan: 7 } }).ti; assert.equal(h.nl, ENERGY.max); assert.equal(h.at, gio); assert.equal(h.nhanh, 0); assert.deepEqual(h.ngay.qc, {});
});
