// Bản lưu: không bao giờ mất đồ của người chơi. Bản cũ nào từng ra mắt cũng phải có một mẫu trong mau-luu/.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
let kho = new Map(), day = false; // kho lưu giả, `day` là bộ nhớ đã đầy
globalThis.localStorage = { getItem: k => kho.get(k) ?? null, setItem: (k, v) => { if (day) throw new Error('đầy bộ nhớ'); kho.set(k, String(v)); }, removeItem: k => kho.delete(k) };
const { openSave, clean, CLOCK } = await import('../js/luu.js'); await import('./luat.mjs'); const { LUAT, power, PAY, VIEC } = await import('../js/so-lieu.js');
CLOCK.now = () => 1798400000000; const O_0 = { o1: 0, o2: 0, o3: 0, o4: 0, phi: 0, bao: 0 }; // cấp ô đội có từ 0.15.0, ô pháp bảo từ 0.17.0
const KHOA = 'gw-luu', DU_PHONG = 'gw-luu-truoc', dir = new URL('mau-luu/', import.meta.url);
const mo = (o = {}) => { kho = new Map(Object.entries(o)); day = false; return openSave(); };
const mau = f => JSON.parse(fs.readFileSync(new URL(f, dir))).khoa, cu = mau('0.4.0-dang-choi.json');
const soMan = s => s.man?.mo ?? s.stage['cong-nui'].open; // bản lưu 2 đổi stage thành man

test('bản 0.4.0 đang chơi: giữ nguyên tiền, tu luyện, khuôn mặt, tiến độ, sổ ghi', () => {
  const g = JSON.parse(cu[KHOA]), { s, first } = mo(cu); assert.equal(first, false); assert.equal(s.who, 'lan'); assert.deepEqual(s.wallet, { vang: g.wallet.vang, lt: g.wallet.lt + g.wallet.ltMua, ngoc: 0, phieu: 0 }); assert.deepEqual(s.faces.lan, g.faces.lan);
  assert.equal(s.tu.step, 7); assert.ok(Math.abs(s.tu.xp / LUAT.canTuVi(7) - 512.5 / Math.round(3 * 1.22 ** 7 * 20 * 3600)) < 1e-9, 'phần tu vi đang tích giữ theo tỷ lệ'); assert.equal(s.tu.cc, 0); assert.deepEqual(s.tu.up, { ...g.tu.up, ...O_0 }); assert.equal(soMan(s), 5); assert.deepEqual(s.so, g.so); for (const m of g.da) assert.ok(s.da.includes(m), `mất mã đã phát ${m}`); assert.deepEqual(s.dem, g.dem);
});
test('mọi mẫu bản lưu cũ đều mở được, mở lại lần nữa không đổi gì', () => { for (const f of fs.readdirSync(dir)) { const S = mo(mau(f)); S.keep(); const a = JSON.stringify(S.s); assert.equal(JSON.stringify(openSave().s), a, f); assert.equal(JSON.stringify(clean(JSON.parse(a))), a, f); } });
test('bản 0.8.0 đang ở Kết Đan: không tụt cảnh giới, không yếu đi, giữ nâng cấp', () => { const S = mo(mau('0.8.0-ket-dan.json')); assert.equal(LUAT.bac[S.s.tu.step].ma, 'ket-dan'); assert.deepEqual(S.s.tu.up, { tam: 12, kiem: 15, ho: 14, ...O_0 }); });
test('đổi 27 tầng cũ sang bậc mới: giữ cảnh giới, sức đánh không giảm, không ai được nhảy cảnh giới', () => { const ten = ['luyen-khi', 'ket-dan', 'nguyen-anh'], up = { tam: 0, kiem: 0, ho: 0 }; for (let c = 0; c < 27; c++) { const s = clean({ v: 2, tu: { step: c, xp: 0, up } }).tu.step; assert.equal(LUAT.bac[s].ma, ten[Math.floor(c / 9)], `tầng cũ ${c}`); const p = power({ step: s, up }); assert.ok(p.atk >= 1 + c * .06 - 1e-9 && p.gate >= 1 + c * .03 - 1e-9, `tầng cũ ${c} bị yếu đi`); } });
test('màn thử trước 0.4.0: linh thạch cũ đổi thành vàng, giữ nhân vật', () => { const { s, first } = mo(mau('truoc-0.4.0.json')); assert.equal(first, true); assert.equal(s.wallet.vang, 840); assert.equal(s.who, 'lan'); });
test('bản chính bị hỏng thì dùng bản dự phòng', () => { const { s } = mo({ ...cu, [KHOA]: cu[KHOA].slice(0, 200) }); assert.equal(s.tu.step, 7); assert.equal(s.wallet.vang, 3170); });
test('dữ liệu rác không làm văng game và không sinh ra số âm', () => {
  const rac = [null, 5, 'x', [], {}, { v: 1 }, { v: 1, tu: null, wallet: [], stage: 3, da: {}, so: 'x' }, { v: 1, tu: { step: 1e9, xp: -5, up: { kiem: -3 } }, wallet: { vang: -100, lt: 1e99, ltMua: 'nhiều' }, da: [1, null, 'a'] }];
  for (const r of rac) { const s = clean(r); assert.ok(s.tu.step >= 0 && s.tu.step < 100 && s.tu.xp >= 0, JSON.stringify(r)); for (const k in s.wallet) assert.ok(Number.isSafeInteger(s.wallet[k]) && s.wallet[k] >= 0, k); for (const k in s.tu.up) assert.ok(s.tu.up[k] >= 0); assert.ok(s.da.every(x => typeof x === 'string')); assert.ok(soMan(s) >= 1); }
});
test('phát thưởng hai lần cùng mã chỉ nhận một lần, có dòng sổ', () => { const S = mo(), a = S.s.wallet.vang, n = S.s.so.length; assert.equal(S.give('tran-1', { vang: 100 }, 'thử'), true); assert.equal(S.give('tran-1', { vang: 100 }, 'thử'), false); assert.equal(S.s.wallet.vang, a + 100); assert.equal(S.s.so.length, n + 1); assert.equal(S.s.so.at(-1)[3], 'thử'); assert.equal(openSave().give('tran-1', { vang: 100 }, 'mở lại game'), false); });
test('thưởng qua màn lần đầu không nhận lại được, dù đã đánh thêm nhiều trận', () => { const S = mo(), ma = 'lan-dau-cong-nui-1'; S.give(ma, { lt: 40 }, 'lần đầu'); for (let i = 0; i < 400; i++) S.give(`tran-${i}`, { vang: 1 }, 'trận'); assert.equal(S.give(ma, { lt: 40 }, 'lần đầu'), false, 'mã qua màn lần đầu bị đẩy khỏi danh sách sau 200 lần phát'); });
test('tiêu tiền: không âm, bản lưu cũ gộp hai ô linh thạch làm một', () => { const S = mo(), w = clean({ ...S.s, v: 3, wallet: { vang: 50, lt: 30, ltMua: 20 } }).wallet; assert.deepEqual(w, { vang: 50, lt: 50, ngoc: 0, phieu: 0 }); S.s.wallet = { ...w }; assert.equal(S.spend('vang', 51, 'x'), false); assert.equal(S.s.wallet.vang, 50); assert.equal(S.spend('lt', 40, 'x'), true); assert.equal(S.s.wallet.lt, 10); assert.equal(S.spend('lt', 11, 'x'), false); });
test('tiên ngọc không bao giờ được phát tặng', () => { const S = mo(); S.give('qua-1', { ngoc: 500, phieu: 2 }, 'x'); assert.equal(S.s.wallet.ngoc, 0); assert.equal(S.s.wallet.phieu, 2); });
test('giờ thoát game được giữ đúng, không thì mỗi lần mở lại được cộng đủ 8 giờ tu luyện', () => { const S = mo(cu); assert.equal(S.s.tu.at, JSON.parse(cu[KHOA]).tu.at); });
test('mã lưu: chép sang máy khác vẫn đủ đồ, mã sai không đụng tới tiến độ', () => { const S = mo(cu), ma = S.code(), a = JSON.stringify(S.s), M = mo(); assert.equal(M.load(`  ${ma}\n`), true); assert.equal(JSON.stringify(M.s), a); assert.equal(JSON.stringify(openSave().s), a); for (const x of ['', 'abc', btoa('{}'), btoa('null'), btoa('[1]'), ma.slice(0, -40)]) { assert.equal(M.load(x), false, x.slice(0, 20)); assert.equal(JSON.stringify(M.s), a); } });
test('mã lưu của bản 0.4.0 nhập được vào bản hiện tại', () => { const S = mo(); assert.equal(S.load(btoa(unescape(encodeURIComponent(cu[KHOA])))), true); assert.equal(S.s.wallet.vang, 3170); assert.equal(soMan(S.s), 5); });
test('bộ nhớ máy đầy thì game vẫn chạy tiếp', () => { const S = mo(cu); day = true; assert.doesNotThrow(() => { S.give('tran-day', { vang: 10 }, 'x'); S.keep(); }); assert.equal(S.s.wallet.vang, 3180); day = false; });
test('ghi hỏng rồi có chỗ trở lại thì tiến độ vẫn được lưu', () => { const S = mo(cu); day = true; S.give('tran-day', { vang: 10 }, 'x'); day = false; S.keep(); assert.equal(openSave().s.wallet.vang, 3180); });
test('tên và diện mạo: bản cũ để trống tên và giữ tiến độ, tên lạ được làm sạch, kiểu không có thì về mặc định', () => {
  const S = mo(mau('0.8.0-ket-dan.json')); assert.equal(S.s.ten, ''); assert.ok(S.s.tu.step > 0);
  const r = clean({ ...S.s, ten: '  Mây <b>\u0000  Trắng rất là dài ', dien: { van: { toc: 'xoa', mau: 'bac', ao: 'la' }, lan: { toc: 'constructor', mau: 'constructor' } } });
  assert.equal(r.ten, 'Mây b Trắng rấ'); assert.deepEqual(r.dien.van, { toc: 'xoa', mau: 'bac', ao: 'goc', da: 'goc', an: 'kiem-y', anMau: 'bich', tuoi: 'goc', rau: 'khong', bac: 'goc' }); assert.deepEqual(r.dien.lan, { toc: 'nua', mau: 'den', ao: 'goc', da: 'goc', an: 'lien-hoa', anMau: 'tu', tuoi: 'goc', rau: 'khong', bac: 'goc' }); assert.equal(clean({ ...S.s, dien: { lan: { rau: 'tien', tuoi: 'lao' } } }).dien.lan.rau, 'khong'); assert.equal(clean({ ...S.s, dien: { van: { rau: 'tien' } } }).dien.van.rau, 'tien');
  S.s.ten = 'Mộc'; S.keep(); assert.equal(openSave().s.ten, 'Mộc');
});
test('đội nhân vật: quà tân thủ chỉ nhận một lần, bản cũ không mất gì, mã lạ bị bỏ, mang theo nhiều nhất sáu người', () => {
  const S = mo(cu), v = S.s.wallet.vang; assert.deepEqual(S.s.nv, []); assert.equal(S.give('tang-dau', { nv: ['thu', 'bang', 'ngu', 'loi'] }, 'tang-dau'), true); assert.equal(S.give('tang-dau', { nv: ['sen'] }, 'tang-dau'), false);
  assert.deepEqual(S.s.nv, ['thu', 'bang', 'ngu', 'loi']); assert.equal(S.s.wallet.vang, v); assert.equal(openSave().s.nv.length, 4);
  assert.deepEqual(clean({ ...S.s, doi: ['sen', 'sen', 'constructor', 'thu', 'bang', 'ngu', 'loi'] }).doi, ['sen', 'thu', 'bang', 'ngu', 'loi']);
  assert.equal(S.nangSao('thu'), false); S.give('t-1', { manh: { thu: 12, constructor: 5 } }, 'tran-1'); assert.equal(S.s.manh.thu, 12); assert.ok(S.nangSao('thu')); assert.equal(S.s.sao.thu, 2); assert.equal(S.s.manh.thu, 2); assert.equal(S.nangSao('thu'), false);
  const c = clean({ ...S.s, sao: { thu: 99, x: 3 }, manh: { bang: -4, thu: 3 } }); assert.deepEqual(c.sao, { thu: 5 }); assert.deepEqual(c.manh, { thu: 3 }); assert.equal(openSave().s.sao.thu, 2);
});

globalThis.document ??= { querySelector: () => null, documentElement: { lang: 'vi' }, body: { dataset: {} } }; globalThis.addEventListener ??= () => {};
const { them, nhan, daLam, soCho, heSoVang, soKy } = await import('../js/viec.js');
test('nhiệm vụ: chỉ nhận khi đủ, nhận một lần, xong hết thì được phiếu, sang ngày đếm lại, tuần vẫn giữ', () => {
  const S = mo(), s = S.s, cu = CLOCK.now, ngay = d => { CLOCK.now = () => cu() + d * 864e5; }; try {
    assert.equal(nhan(S, 'ngay', 'tran', 500), null); assert.deepEqual(nhan(S, 'ngay', 'vao', 500), { lt: VIEC.ngay.vao.lt }); assert.equal(nhan(S, 'ngay', 'vao', 500), null);
    them(s, 'tran', 3); them(s, 'thang'); them(s, 'quai', 1900); assert.equal(daLam(s, 'ngay', 'du'), 4); assert.equal(nhan(S, 'ngay', 'du', 500), null); them(s, 'cuoi', 3); assert.equal(soCho(s), 5);
    for (const k of ['tran', 'thang', 'quai', 'cuoi', 'du']) assert.ok(nhan(S, 'ngay', k, 500), k); assert.deepEqual(s.wallet, { vang: 1500, lt: 30, ngoc: 0, phieu: 1 }); assert.equal(soCho(s), 0); assert.equal(daLam(s, 'tuan', 'du'), 1);
    s.viec.ngay.nhan = []; assert.equal(nhan(S, 'ngay', 'du', 500), null, 'mã đã phát chặn lần hai'); assert.equal(openSave().s.viec.tuan.dem.du, 1);
    ngay(1); assert.equal(daLam(s, 'ngay', 'tran'), 0); assert.equal(daLam(s, 'ngay', 'vao'), 1); assert.equal(s.viec.tuan.dem.quai, 1900);
  } finally { CLOCK.now = cu; }
});
test('sau số trận đủ vàng trong ngày thì vàng còn một nửa; tuần bắt đầu từ thứ hai', () => { const { s } = mo(); them(s, 'tran', PAY.tranDu - 1); assert.equal(heSoVang(s), 1); them(s, 'tran'); assert.equal(heSoVang(s), PAY.sauDo); const t2 = Date.UTC(2026, 11, 28) / 864e5; assert.equal(new Date(t2 * 864e5).getUTCDay(), 1); assert.equal(soKy('tuan', t2), soKy('tuan', t2 - 1) + 1); assert.equal(soKy('tuan', t2 + 6), soKy('tuan', t2)); });
test('bản lưu giữ cấp từng ô trong đội và tiến độ nhiệm vụ', () => { const S = mo(); Object.assign(S.s.tu.up, { o1: 3, phi: 2 }); them(S.s, 'quai', 50); S.keep(); const { s } = openSave(); assert.equal(s.tu.up.o1, 3); assert.equal(s.tu.up.phi, 2); assert.equal(s.tu.up.o4, 0); assert.equal(s.viec.ngay.dem.quai, 50); });

test('ấn ký và số chỉnh mặt kiểu mới: giữ số đúng, bỏ số lạ, bản lưu cũ chưa có thì dùng mặc định', () => {
  const S = openSave(), r = clean({ ...S.s, dien: { van: { an: 'loi-an', anMau: 'kim' }, lan: { an: 'kiem-y', anMau: 'constructor' } }, mat: { van: { matTo: 70, matXa: 400, la: 5, hue: 'lam' } } });
  assert.deepEqual([r.dien.van.an, r.dien.van.anMau, r.dien.lan.an, r.dien.lan.anMau], ['loi-an', 'kim', 'lien-hoa', 'tu']); assert.deepEqual(r.mat.van, { matTo: 70, hue: 'lam' }); assert.deepEqual(r.mat.lan, {});
  const { mat, ...cu } = S.s, q = clean(cu); assert.deepEqual(q.mat, { van: {}, lan: {} });
});

test('khuôn mặt và dáng mắt chọn sẵn: bản cũ giữ mặt gốc, mã lạ bị bỏ', async () => {
  const { sachMat, MAT0, KHUON, KIEU_MAT, MAT_HOP } = await import('../js/ngoai-hinh.js');
  assert.equal(MAT0.khuon, 'goc'); assert.equal(MAT0.kieuMat, 'goc');
  assert.deepEqual(sachMat({ matTo: 60 }), { matTo: 60 });
  assert.deepEqual(sachMat({ khuon: 'vline', kieuMat: 'ho' }), { khuon: 'vline', kieuMat: 'ho' });
  assert.deepEqual(sachMat({ khuon: 'la', kieuMat: 7 }), {});
  for (const k of [...KHUON.van, ...KHUON.lan]) assert.ok(KIEU_MAT.includes(MAT_HOP[k]), k);
});

const { moTreo, giayTreo, quaTreo, nhanTreo, nhanRuong, ruongMo, coRuong } = await import('../js/ruong.js'); const { TREO, RUONG } = await import('../js/so-lieu.js');
test('hồ lô treo máy: tích khi vắng mặt, có mức đầy, nhận một lần, để dành giờ lẻ, chỉnh lùi giờ máy không lợi', () => {
  const S = mo(), s = S.s, T = CLOCK.now(), h = n => T + n * 36e5; s.treo.at = 0; s.man.sao = {}; moTreo(s, T); assert.equal(s.treo.at, 0); s.man.sao = { a: 1 }; moTreo(s, T); assert.equal(s.treo.at, T); s.doi = ['thu', 'bang']; const v0 = s.wallet.vang, m0 = { ...s.manh };
  assert.equal(nhanTreo(S, T + TREO.itNhat * 6e4 - 1, 1000), null); assert.equal(giayTreo(s, h(99)), TREO.toiDa * 3600); assert.equal(quaTreo(s, h(-5), 1000).vang, 0);
  const g = TREO.manhGio * 1.5, q = nhanTreo(S, h(g), 1000); assert.equal(q.vang, Math.floor(1000 * TREO.tranGio * g)); assert.equal(q.n, 1); assert.equal(s.wallet.vang, v0 + q.vang); assert.equal(s.manh.thu, (m0.thu || 0) + 1); assert.equal(nhanTreo(S, h(g), 1000), null);
  assert.equal(quaTreo(s, h(g + TREO.manhGio / 2), 1000).manh.bang, 1, 'giờ lẻ để dành, chia tới người kế'); s.doi = []; assert.equal(quaTreo(s, h(g + 12), 1000).n, 0);
  assert.equal(clean({ v: 4, treo: { at: T + 9e9, du: -1, n: 'x' } }).treo.at, T); assert.deepEqual(clean({ v: 4 }).treo, { at: 0, du: 0, n: 0 });
});
test('rương chương: đủ sao mới mở, mỗi rương một lần, chương khác không tính lẫn', () => {
  const S = mo(), man = [1, 2].flatMap(c => Array.from({ length: 10 }, (_, i) => ({ id: `r${c}-${i}`, chuong: c }))); S.s.man.sao = Object.fromEntries(man.filter(m => m.chuong === 1).map((m, i) => [m.id, i < 9 ? 1 : 0])); assert.equal(coRuong(S.s, man), false); assert.equal(nhanRuong(S, man, 1, 0, 100), null);
  S.s.man.sao['r1-9'] = 1; assert.ok(coRuong(S.s, man)); assert.deepEqual(nhanRuong(S, man, 1, 0, 100), { vang: RUONG.qua[0].tran * 100 }); assert.equal(nhanRuong(S, man, 1, 0, 100), null); assert.equal(coRuong(S.s, man), false); assert.equal(ruongMo(S.s, man, 2, 0), false);
});
