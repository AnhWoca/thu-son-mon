// Soát dữ liệu kịch bản: node kiem-tra/kich-ban.mjs (chạy trong thư mục game).
// Không chạy trận. Chỉ kiểm dữ liệu có khớp nhau không và in bảng tóm tắt để xem đường độ khó.
import fs from 'fs';
const goc = new URL('../du-lieu/', import.meta.url), doc = f => JSON.parse(fs.readFileSync(new URL(f, goc)));
const quai = doc('quai.json'), luat = doc('luat-man.json'), chu = doc('chu-kich-ban.vi.json');
const HANH_VI = ['nhay', 'ban', 'an', 'donTho', 'boNhao', 'chich', 'che', 'bua', 'trum'], CHIEU = ['lao', 'vong', 'goi', 'mua', 'donTho'], VAI = ['thu', 'an', 'lao', 'huynh'];
const loi = [], sai = (dk, s) => { if (!dk) loi.push(s); }, coChu = k => sai(typeof chu[k] === 'string' && chu[k].trim(), `thiếu chữ: ${k}`);
for (const [k, q] of Object.entries(quai)) {
  coChu(`quai.${k}.ten`); coChu(`quai.${k}.ta`);
  sai(!q.tam?.hinh || quai[q.tam.hinh], `quái ${k}: mượn hình của loài không có`);
  if (q.hanhVi) { sai(HANH_VI.includes(q.hanhVi.ma), `quái ${k}: hành vi lạ ${q.hanhVi.ma}`); for (const [, c] of q.hanhVi.giaiDoan || []) for (const x of c) sai(CHIEU.includes(x), `quái ${k}: chiêu lạ ${x}`); if (q.hanhVi.goi) sai(quai[q.hanhVi.goi], `quái ${k}: gọi loại không có`); }
  sai(!!(q.boss || q.trumNho) === (q.hanhVi?.ma === 'trum'), `quái ${k}: trùm phải có hành vi "trum"`);
}
const dong = [], id = new Set();
for (const c of [1, 2, 3]) {
  const C = doc(`man/chuong-${c}.json`); coChu(C.ten); coChu(C.canhMo); coChu(C.canhKet); sai(C.man.length === 10, `chương ${c}: phải có 10 màn`);
  for (const m of C.man) {
    const n = `màn ${m.id}`; sai(!id.has(m.id), `${n}: trùng số`); id.add(m.id); coChu(m.ten); coChu(m.day);
    sai(m.chon >= 1 && m.chon <= 25, `${n}: "chon" phải từ 1 đến 25`); sai(m.dot.length === 20, `${n}: phải có 20 ải`); sai(m.thoai.length <= 4, `${n}: quá bốn câu thoại`);
    for (const [ai, k] of m.thoai) { sai(VAI.includes(ai), `${n}: vai lạ ${ai}`); coChu(k); coChu(`vai.${ai}`); }
    const loai = new Set(), ra = []; let mau = 0, exp = 0, soCon = 0, trum = null, cuoi = 0;
    m.dot.forEach(([t, nhom], i) => { sai(i === 0 || t > m.dot[i - 1][0], `${n}: đợt ${i + 1} không tăng giờ`); for (const [ma, so, gian, tre] of nhom) {
      const ta = ma.endsWith('+'), tm = ma.endsWith('*'), k = ta || tm ? ma.slice(0, -1) : ma, q = quai[k]; if (!q || tm && !luat.trumMan.chieu[k]) return sai(false, `${n}: không có quái ${ma}`); loai.add(k); if (tm) { trum = ma; if (i === m.dot.length - 1) coChu(`man.${m.id}.trum`); sai(i === m.dot.length - 1 || m.id % 10 === 0 && i === 9, `${n}: trùm phải ở ải cuối, hoặc ải 10 của màn cuối chương`); mau += luat.trumMan.hp * (m.mauTrum ?? 1); soCon += so; return; }
      if (q.boss || q.trumNho) { trum = k; sai(i === m.dot.length - 1, `${n}: trùm phải ở đợt cuối`); mau += q.hp * (m.mauTrum ?? 1); }
      else { const h = q.hp * m.mau * (1 + m.tang * i) * (ta ? luat.tinhAnh.hp : 1); mau += h * so; exp += q.exp * so * (ta ? luat.tinhAnh.exp : 1); }
      soCon += so; for (let j = 0; j < so; j++) ra.push([t + tre + j * gian, Math.min(14, 30 / q.spd + 3)]); cuoi = Math.max(cuoi, t + tre + (so - 1) * gian); } });
    sai(trum, `${n}: thiếu trùm`); sai(m.id < 2 || m.dot.some(d => d[1].some(g => g[0].endsWith('+'))), `${n}: thiếu quái tinh anh`); for (const g of Object.entries(luat.trumMan.chieu)) for (const [, c] of g[1]) for (const x of c) sai(CHIEU.includes(x), `trùm màn ${g[0]}: chiêu lạ ${x}`); sai((m.trum ?? null) === trum, `${n}: trường "trum" (${m.trum}) không khớp đợt quái (${trum})`);
    sai(loai.size <= luat.toiDaLoaiQuaiMoiMan, `${n}: ${loai.size} loại quái, quá ${luat.toiDaLoaiQuaiMoiMan}`);
    // ước lượng số quái cùng lúc: mỗi con sống bằng thời gian đi hết đường, tối đa 14 giây (không ai đánh)
    let dinh = 0; for (const [t] of ra) { let c2 = 0; for (const [a, s] of ra) if (a <= t && a + s > t) c2++; dinh = Math.max(dinh, c2); }
    sai(dinh <= 120, `${n}: ước lượng ${dinh} quái cùng lúc khi không ai đánh, quá dày`);
    dong.push({ man: m.id, loai: [...loai].join(' '), con: soCon, 'tổng máu': Math.round(mau), 'máu/giây': Math.round(mau / (cuoi + 15)), 'kinh nghiệm': exp, chon: m.chon, 'giây': Math.round(cuoi), 'đỉnh': dinh, trum: trum || '' });
  }
}
sai(id.size === 30, 'phải đủ 30 màn');
console.table(dong);
if (loi.length) { console.log('LỖI:\n' + loi.join('\n')); process.exit(1); } console.log('Dữ liệu kịch bản khớp: 30 màn, ' + Object.keys(quai).length + ' loại quái, ' + Object.keys(chu).length + ' dòng chữ.');
