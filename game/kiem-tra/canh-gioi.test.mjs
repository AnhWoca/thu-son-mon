// Tốc độ lên cảnh giới: chủ dự án đặt sàn 7 ngày và 20 giờ chơi tới Hóa Thần cho người không nạp.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { taoLuat, chuyenBac } from '../js/canh-gioi.js';
const D = JSON.parse(fs.readFileSync(new URL('../du-lieu/canh-gioi.json', import.meta.url))), L = taoLuat(D), DICH = L.dau(D.san.toi);
// Người chơi nhanh nhất có thể: mở game và đánh trận suốt 24 giờ, Tâm pháp tối đa từ phút đầu, bấm vận công hết mức, bắt đầu sát nửa đêm.
const nhanhNhat = nap => {
  const tu = L.moi(); tu.up.tam = 999; let gio = 0, choi = 0, dan = 0; const B = 30;
  for (let t = 0; tu.step < DICH; t += B) {
    const ngay = Math.floor((t + 86400 - 60) / 86400), can = tu.cc < L.canCanCo(tu.step); L.tich(tu, B, nap); while (L.vanCong(tu, ngay) > 0);
    if (nap && tu.xp < L.canTuVi(tu.step) * .7) L.uongDanTuVi(tu, ngay); if (nap && can && dan <= 0) dan = L.uongDanCanCo(tu, ngay) || 0;
    if (can) { L.danh(tu, B, nap, dan > 0); dan -= B; choi += B; } L.dotPha(tu); gio = t / 3600; assert.ok(gio < 5000);
  } return { ngay: gio / 24, gioChoi: choi / 3600 };
};
test('bảng số đủ và đúng dáng', () => { for (const c of D.canh) for (const k of ['gio', 'phut', 'cong']) assert.equal(c[k].length, c.bac, `${c.ma}.${k}`); for (let s = 1; s < L.bac.length; s++) for (const k of ['gio', 'phut', 'cong']) assert.ok(L.bac[s][k] > L.bac[s - 1][k], `bậc ${s} ${k} phải lớn hơn bậc trước`); assert.ok(DICH > 0); });
test('không nạp: nhanh nhất cũng phải đủ 7 ngày và 20 giờ chơi mới tới Hóa Thần', () => { const r = nhanhNhat(false); assert.ok(r.ngay >= D.san.mienPhi.ngay && r.gioChoi >= D.san.mienPhi.gioChoi - 1e-6, JSON.stringify(r)); });
test('nạp hết mức: nhanh hơn người không nạp nhưng vẫn có sàn', () => { const a = nhanhNhat(false), r = nhanhNhat(true); assert.ok(r.ngay < a.ngay && r.gioChoi < a.gioChoi); assert.ok(a.ngay / r.ngay <= 2 && a.gioChoi / r.gioChoi <= 2 + 1e-6, `nhanh hơn gấp đôi: ${JSON.stringify([a, r])}`); assert.ok(r.ngay >= D.san.nap.ngay && r.gioChoi >= D.san.nap.gioChoi, JSON.stringify(r)); });
test('chỉ treo máy hoặc chỉ đánh trận thì không lên được', () => { const a = L.moi(); for (let i = 0; i < 100; i++) { L.veLai(a, 1e6); L.dotPha(a); } assert.equal(a.step, 0); const b = L.moi(); for (let i = 0; i < 100; i++) { L.danh(b, 1e6); L.dotPha(b); } assert.equal(b.step, 0); });
test('buổi đầu vẫn nhanh: 20 phút đánh trận có ít nhất 3 lần đột phá', () => { const tu = L.moi(); let n = 0; for (let t = 0; t < 1200; t++) { L.tich(tu, 1); L.danh(tu, 1); n += L.dotPha(tu); } assert.ok(n >= 3, `chỉ ${n} lần`); });
test('vận công và đan có trần mỗi ngày', () => { const tu = L.moi(); tu.step = 15; let g = 0; for (let i = 0; i < 5000; i++) g += L.vanCong(tu, 1); assert.ok(Math.abs(g - L.tocDo(15) * D.vanCong.phutMoiNgay * 60) < 1); assert.ok(L.vanCong(tu, 2) > 0); let n = 0; while (L.uongDanTuVi(tu, 2)) n++; assert.equal(n, D.nap.danTuVi.moiNgay); });
test('chuyển bản lưu cũ: giữ cảnh giới, không ai yếu đi', () => { const ten = ['luyen-khi', 'ket-dan', 'nguyen-anh']; for (let s = 0; s < 27; s++) { const m = chuyenBac(L, s, .5); assert.equal(L.bac[m.step].ma, ten[Math.floor(s / 9)]); assert.ok(L.bac[m.step].cong >= s * .06 - 1e-9, `tầng cũ ${s}`); assert.ok(m.xp > 0 && m.xp < L.canTuVi(m.step)); } });
