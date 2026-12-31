// NGUỒN SỐ LIỆU GIẢ. Công thức cố định, mở lúc nào cũng ra cùng kết quả.
//   tai(loc)       số liệu để xem. loc = { r: số ngày, nuoc, may }
//   trangThai()    trạng thái phần điều khiển
//   lam(viec, d)   làm một việc điều khiển, trả { ok, loi }. Mọi luật an toàn kiểm ở đây, máy chủ thật cũng phải tự kiểm lại.
//   veGoc()        đặt lại trang mẫu
export const N = 90, GIO = '20:15', TRAN = 500, THU = 'TS-00001';
const nz = i => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
const tuan = d => [0, .02, -.01, .03, .12, .24, .2][d % 7], tong = a => a.reduce((x, y) => x + y, 0);
export const NUOC = [['Việt Nam', 38, .97, .9], ['Thái Lan', 19, 1.02, .95], ['Nhật Bản', 13, 1.06, 1.5], ['Đài Loan', 11, 1.01, 1.25], ['Hàn Quốc', 8, .99, 1.3], ['Nước khác', 11, 1, .8]];
export const MAY = [['Android', 78, .99, .85], ['iPhone', 22, 1.04, 1.55]];

export async function tai({ r = 30, nuoc = '', may = '' } = {}) {
  const nn = NUOC.find(a => a[0] === nuoc), mm = MAY.find(a => a[0] === may), phan = (nn ? nn[1] / 100 : 1) * (mm ? mm[1] / 100 : 1), ben = (nn?.[2] ?? 1) * (mm?.[2] ?? 1), chi = (nn?.[3] ?? 1) * (mm?.[3] ?? 1), lech = Math.round((ben - 1) * 60);
  const moi = [], q1 = [];
  for (let d = 0; d < N; d++) { moi.push(Math.round((1250 + 900 * Math.exp(-d / 9) + d * 3.2) * (1 + tuan(d)) * (.95 + nz(d) * .1) * phan)); q1.push((d < 60 ? .268 : .302) * (.96 + nz(d + 200) * .08) * ben); }
  const giu = (c, k) => k ? q1[c] * k ** -.87 : 1;
  const choi = moi.map((_, d) => { let s = 0; for (let c = 0; c <= d; c++) s += moi[c] * giu(c, d - c); return Math.round(s); });
  const nap = choi.map((v, d) => Math.round(v * (.0125 + d * .00003) * (.86 + nz(d + 400) * .28) * chi)), tienNap = nap.map((v, d) => Math.round(v * (84 + nz(d + 500) * 22)) * 1000);
  const xemQC = choi.map((v, d) => Math.round(v * (2.7 + nz(d + 600) * .5))), tienQC = xemQC.map(v => v * 80);
  const xau = may === 'iPhone' ? .3 : 1, vang = choi.map((_, d) => +((d === 89 ? .98 : d === 88 ? .74 : d === 87 ? .62 : .44 + nz(d + 700) * .1) * xau).toFixed(2));
  const treo = choi.map((_, d) => +(.27 + nz(d + 800) * .06).toFixed(2)), phut = choi.map((_, d) => +(36 + nz(d + 900) * 5).toFixed(1)), phien = choi.map((_, d) => +(2.9 + nz(d + 950) * .5).toFixed(2));
  const quay = (k, lui = 0) => { const den = N - k - lui, tu = Math.max(0, den - r); let a = 0, b = 0; for (let c = tu; c < den; c++) { a += moi[c] * giu(c, k); b += moi[c]; } return b ? a / b * 100 : null; };
  let thang = 0; for (let c = 0; c < N; c++) thang += moi[c] * (c >= N - 30 ? 1 : Math.min(1, giu(c, N - 30 - c) * 2.6));
  const lua = [31, 41, 51, 61, 71, 81].map(d => { const a = d - 1, b = a + 10; return { tu: d, den: b, moi: tong(moi.slice(a, b)), q: [1, 3, 7, 14, 30].map(k => { if (b - 1 + k >= N) return null; let u = 0, m = 0; for (let c = a; c < b; c++) { u += moi[c] * giu(c, k); m += moi[c]; } return u / m * 100; }) }; });
  const w = [.35, .22, .13, .09, .08, .12, .3, .55, .7, .75, .85, 1.05, 1.4, 1.3, 1, .95, 1, 1.15, 1.35, 1.85, 2.3, 2.25, 1.75, .9], wm = tong(w) / 24, tb = choi[N - 1] * phut[N - 1] / 1440;
  const A = tong(choi.slice(N - r)), L = A * 14, V = A * 620, M = tong(moi.slice(N - r)), chi2 = v => Math.max(1, Math.min(99, v + lech));
  const MAN = [['Kiếm tự đánh, kéo để dời chỗ', 100, 99, 1.6, 1, 2], ['Lên cấp, chọn thẻ', 94, 97, 1.9, 3, 3], ['Chiêu cuối', 90, 94, 2.2, 3, 3], ['Quái bay', 85, 88, 2.4, 4, 4], ['Trùm nhỏ', 79, 61, 2.9, 5, 11], ['Quái tinh anh và rương', 62, 84, 2.8, 4, 4], ['Kết hợp bí kíp', 57, 82, 2.9, 5, 4], ['Quái trâu đi cùng quái nhanh', 53, 76, 3.1, 6, 5], ['Thử sức, đợt dài', 48, 73, 3.4, 7, 6], ['Trùm chương', 44, 58, 3.6, 8, 4]];
  for (let i = 10; i < 30; i++) MAN.push(['', Math.round(38 * .952 ** (i - 10)), i % 10 === 9 ? 56 : i % 10 === 4 ? 67 : Math.round(85 - i % 10 * 1.3 - nz(i) * 4), +(3 + i % 10 * .07 + nz(i + 50) * .3).toFixed(1), 4 + i % 10 % 5, 3 + Math.round(nz(i + 9) * 3)]);
  return {
    r, ngay: N, gio: GIO, thang: Math.round(thang), chuoi: { moi, choi, nap, tienNap, tienQC, xemQC, vang, treo, phut, phien }, online: w.map(v => Math.round(v / wm * tb)),
    quay: Object.fromEntries([1, 3, 7, 14, 30].map(k => [k, [quay(k), N - k - r > 0 ? quay(k, r) : null]])), lua,
    pheu: [['Mở game lần đầu', 100], ['Tải xong, thấy sảnh', 91], ['Tạo nhân vật', 84], ['Vào trận 1', 80], ['Thắng trận 1', 79], ['Chọn thẻ đầu tiên', 76], ['Nâng cấp lần đầu', 71], ['Xong màn 3', 68]],
    man: MAN.map(([ten, toi, thg, ph, dot, thoat], i) => { const t = chi2(thg), mat = toi - (MAN[i + 1]?.[1] ?? 13); return { ten, toi, thang: t, phut: ph, dot, thoat, mat, luot: Math.round(M * .8 * toi / 100 * 100 / t), thu: 100 / t }; }), quaHet: 38,
    kn: [['phan', 62, 81], ['lien', 49, 73], ['loi', 58, 74], ['suong', 41, 72], ['luan', 12, 58], ['chung', 55, 76], ['hoi', 38, 75], ['atk', 67, 75], ['rate', 52, 74], ['heal', 21, 64]].map(([k, c, t]) => ({ k, chon: c, thang: chi2(t) })), knChung: chi2(74),
    lt: { sinh: [['Qua màn lần đầu', L * .29], ['Nhiệm vụ và sự kiện', L * .3], ['Đền bù', L * .12], ['Đột phá cảnh giới', L * .29]], tieu: [['Gacha', L * .52], ['Mua năng lượng', L * .24], ['Trang phục', L * .13]] },
    vg: { sinh: [['Thưởng cuối màn', V * .66], ['Treo máy tu luyện', V * .22], ['Quảng cáo x2', V * .12]], tieu: [['Nâng Kiếm khí', V * .41], ['Nâng Tâm pháp', V * .3], ['Nâng Hộ thể', V * .22]] },
    soDu: [['Ngày 1', 60, 420], ['Ngày 7', 145, 3100], ['Ngày 30', 260, 21400], ['Ngày 60', 310, 58900]], giau: [['zzTop1zz', 52000, 1], ['Vô Trần', 1240], ['Thanh Phong', 1105], ['Lạc Thủy', 980], ['Mộc Miên', 870]],
    goi: [['Thẻ tháng', 79000, .34], ['Các mức tiên ngọc', 62000, .26], ['Nạp lần đầu', 25000, .22], ['Gỡ quảng cáo', 249000, .18]], napDau: [['Ngày 1', 31], ['Ngày 2 đến 3', 24], ['Ngày 4 đến 7', 22], ['Ngày 8 đến 30', 17], ['Sau ngày 30', 6]], hoan: .011, phi: .15,
    qc: [['Nhận x2 thưởng cuối màn', 46, 96], ['Thêm năng lượng', 22, 95], ['Mở tốc độ 3x', 14, 93], ['Hồi sinh khi thua', 9, 91], ['Lượt gacha miễn phí', 6, 94], ['Đổi ba thẻ bí kíp', 3, 78]],
    gacha: { luot: 48200, bh: 312, gia: 4870, bac: [['Thiên', 2, 948], ['Địa', 10, 4857], ['Linh', 28, 13441], ['Phàm', 60, 28954]] },
    sk: [['Lễ Hội Đèn Trời', 46, 11, 41200, 2.1, 9], ['Banner Hàn Đàm', 22, 3, 0, .4, 17], ['Tuần lễ khai sơn', 58, 34, 66800, 3.2, 12]],
    ban: [['1.3.1', 20, 2.9, 41], ['1.3.0', 78, .5, 49], ['1.2.x', 2, .5, 47]], dong: [['Máy yếu, RAM từ 4 GB', 31, 27, 18, 11.9, 2.31], ['Máy vừa, RAM 6 đến 8 GB', 49, 48, 36, 6.8, .42], ['Máy mạnh, RAM trên 8 GB', 20, 60, 55, 3.9, .29]],
    loi: [['Hết bộ nhớ khi vào sảnh', '1.3.1', 'Máy yếu', 61], ['Mất hình khi quay lại từ cuộc gọi', 'Mọi bản', 'Máy vừa', 18], ['Mạng yếu lúc nhận thưởng', 'Mọi bản', 'Mọi máy', 9]], may_: { song: 99.97, tre: 84, loi: .12 },
    nguon: [['Tự tìm trên cửa hàng', 58, 0, 1.15, 5.9], ['Quảng cáo video ngắn', 27, 6200, .72, 4.1], ['Bạn bè giới thiệu', 15, 0, .93, 6.6]],
    ht: { mo: 14, tre: 5.2, sao: 4.4, luot: 1206, loai: [['Văng game', 38], ['Nạp tiền', 21], ['Quên tài khoản', 16], ['Góp ý độ khó', 15], ['Tố cáo gian lận', 10]], cham: [['5 sao', 68], ['4 sao', 16], ['3 sao', 6], ['2 sao', 3], ['1 sao', 7]] },
    phiMC: [['Máy chủ và cơ sở dữ liệu', 980000], ['Lưu trữ và truyền tải', 410000], ['Dịch vụ thống kê, báo lỗi', 320000], ['Tin nhắn, email', 190000]], tranMC: 3000000
  };
}

const DAU = () => ({ v: 2,
  log: [['Ngày 90, 18:40', 'Hỗ trợ (Mai)', 'Trả lời yêu cầu của Trúc Lâm'], ['Ngày 90, 09:05', 'Vận hành (Khoa)', 'Phát bản 1.3.1: 10% thành 20% người chơi'], ['Ngày 88, 07:30', 'Chủ game', 'Bật sự kiện Lễ Hội Đèn Trời'], ['Ngày 87, 10:12', 'Chủ game', 'Tỷ lệ gacha bản 3: Thần phẩm 0,8% thành 1%']],
  ng: [
    { id: 'TS-10482', ten: 'Vô Trần', cg: 'Kết Đan tầng 6', man: 'Chương 3, màn 4', vg: 182400, lt: 1240, mua: 900, nap: 662000, ngay: 88, cuoi: 'Đang chơi', may: 'Máy mạnh, bản 1.3.0', nuoc: 'Việt Nam', khoa: 0, so: [['+50', 'Thẻ tháng, quà ngày'], ['-300', 'Mười lượt gacha'], ['+300', 'Mua linh thạch, đơn GP-7731'], ['+30', 'Qua màn lần đầu']], ghi: '' },
    { id: 'TS-20917', ten: 'Trúc Lâm', cg: 'Luyện Khí tầng 7', man: 'Chương 1, màn 7', vg: 9300, lt: 60, mua: 0, nap: 0, ngay: 9, cuoi: '2 giờ trước', may: 'Máy yếu, bản 1.3.1', nuoc: 'Việt Nam', khoa: 0, so: [['+30', 'Qua màn 6 lần đầu'], ['-50', 'Mua năng lượng'], ['+80', 'Nhiệm vụ tuần']], ghi: 'Hay bị văng game ở sảnh.' },
    { id: 'TS-18350', ten: 'Tiểu Hồ Ly', cg: 'Luyện Khí tầng 9', man: 'Chương 2, màn 1', vg: 41200, lt: 0, mua: 0, nap: 79000, ngay: 35, cuoi: '25 phút trước', may: 'Máy vừa, bản 1.3.0', nuoc: 'Đài Loan', khoa: 0, so: [['-120', 'Trang phục Sương Mai'], ['+20', 'Điểm danh']], ghi: '' },
    { id: 'TS-09111', ten: 'Mây Lười', cg: 'Kết Đan tầng 1', man: 'Chương 2, màn 8', vg: 77000, lt: 410, mua: 300, nap: 274000, ngay: 81, cuoi: 'Hôm qua', may: 'Máy vừa, bản 1.3.0', nuoc: 'Thái Lan', khoa: 0, so: [['+300', 'Mua linh thạch, đơn GP-7702'], ['-150', 'Năm lượt gacha']], ghi: '' },
    { id: 'TS-21666', ten: 'zzTop1zz', cg: 'Nguyên Anh tầng 9', man: 'Chương 3, màn 10', vg: 99999999, lt: 52000, mua: 0, nap: 0, ngay: 2, cuoi: 'Đang chơi', may: 'Máy giả lập, bản 1.2.0', nuoc: 'Nước khác', khoa: 0, so: [['+52000', 'Không có lý do trong sổ']], ghi: '' },
    { id: THU, ten: 'Tài khoản thử của bạn', cg: 'Luyện Khí tầng 9', man: 'Chương 1, màn 10', vg: 15000, lt: 500, mua: 0, nap: 0, ngay: 90, cuoi: 'Đang chơi', may: 'Máy thử, bản 1.3.1', nuoc: 'Việt Nam', khoa: 0, so: [['+500', 'Cấp để thử']], ghi: '' }],
  thu: [{ to: 'Tất cả', t: 'Quà mừng lễ hội', qua: '30 linh thạch', han: 7, nhan: 81 }], daThu: '',
  don: [{ id: 'GP-7748', ai: 'TS-18350', ten: 'Tiểu Hồ Ly', goi: 'Thẻ tháng', gia: 79000, tt: 'ket', luc: '19:52' }, { id: 'GP-7745', ai: 'TS-09111', ten: 'Mây Lười', goi: 'Nạp lần đầu', gia: 25000, tt: 'ket', luc: '18:31' }, { id: 'GP-7739', ten: 'An Nhiên', goi: '300 linh thạch', gia: 75000, tt: 'hoan', luc: '15:10' }, { id: 'GP-7731', ai: 'TS-10482', ten: 'Vô Trần', goi: '300 linh thạch', gia: 75000, tt: 'xong', luc: '12:46' }, { id: 'GP-7728', ten: 'Lạc Thủy', goi: 'Gỡ quảng cáo', gia: 249000, tt: 'xong', luc: '11:20' }],
  ma: [{ ma: 'CHAOTIENMON', qua: 50, luot: 5000, dung: 3218, han: 120, on: 1 }, { ma: 'TRUNGTHU', qua: 80, luot: 2000, dung: 2000, han: 60, on: 0 }],
  sk: [{ ten: 'Lễ Hội Đèn Trời', ta: 'Hạ quái nhặt đèn, đổi trang phục', tu: 88, den: 97, on: 1 }, { ten: 'Cuối tuần nhân đôi vàng', ta: 'Vàng cuối màn x2 trong hai ngày', tu: 94, den: 95, on: 0 }],
  cong: { cuaHang: 1, gacha: 1, quangCao: 1, nangLuong: 1, tocDo3: 1, xepHang: 1, suKien: 1 }, bt: null, batBuoc: '1.2.0',
  tb: [{ t: 'Sửa lỗi nhận thưởng', n: 'Lỗi chậm nhận thưởng đã sửa xong. Cảm ơn mọi người đã báo.', nn: 'Mọi ngôn ngữ', on: 1 }],
  day: [{ t: 'Đèn trời đã thắp, vào nhặt quà nhé', gio: '19:00', toi: 'Nghỉ từ 3 ngày', mo: 6.2 }],
  gc: { v: 3, tl: [2, 10, 28, 60], bh: 60, cu: [{ v: 2, tl: [1.5, 10, 28, 60.5], bh: 80 }], bang: [{ ten: 'Phi kiếm Hàn Đàm', tu: 85, den: 99, on: 1 }] },
  ab: [{ ten: 'Màn 5: máu trùm nhỏ giảm 12%', a: 'Giữ nguyên', b: 'Giảm máu', do: 'Quay lại hôm sau', ka: 30.1, kb: 33.4, na: 2140, nb: 2118, tt: 'chay' }, { ten: 'Nút x2 màu vàng hay màu ngọc', a: 'Vàng', b: 'Ngọc', do: 'Tỷ lệ bấm xem', ka: 41.2, kb: 41.9, na: 1804, nb: 1822, tt: 'chay' }],
  gl: [{ id: 'TS-21666', ten: 'zzTop1zz', ly: 'Có 52.000 linh thạch không ghi nguồn, lên Nguyên Anh sau 2 ngày', tt: '' }, { id: 'TS-17720', ten: 'Kiếm Khách', ly: 'Báo thắng trùm chương sau 9 giây, nhanh hơn mức có thể', tt: '' }, { id: 'TS-15038', ten: 'Hạ Vũ', ly: 'Tăng 400 bậc xếp hạng trong một ngày. Tính lại trận thì khớp', tt: '' }],
  ht: [{ ten: 'Đậu Phụ', loai: 'Văng game', n: 'Cứ vào sảnh là game thoát ra, máy em RAM 3 GB.', tl: '' }, { ten: 'Tiểu Hồ Ly', loai: 'Nạp tiền', n: 'Mình mua thẻ tháng rồi, tiền đã trừ mà chưa thấy quà.', tl: '' }, { ten: 'Lạc Thủy', loai: 'Góp ý độ khó', n: 'Màn 5 khó quá, đánh sáu lần chưa qua.', tl: '' }],
  dl: [{ id: 'TS-08214', viec: 'Xoá tài khoản', con: 26, tt: 0 }, { id: 'TS-11930', viec: 'Xuất dữ liệu', con: 12, tt: 0 }],
  quyen: [['Xem số liệu', 1, 1, 1, 1], ['Tra cứu người chơi', 1, 1, 1, 0], ['Trả lời hỗ trợ', 1, 1, 1, 0], ['Phát bù đơn kẹt', 1, 1, 1, 0], ['Tặng linh thạch', 1, 1, 0, 0], ['Khoá tài khoản', 1, 1, 0, 0], ['Sự kiện, thông báo', 1, 1, 0, 0], ['Chỉnh số, tỷ lệ gacha', 1, 0, 0, 0], ['Bảo trì, phát bản mới', 1, 1, 0, 0], ['Phân quyền', 1, 0, 0, 0]],
  pb: { pt: 20, dung: 0 }, ban: [] });
const KHO = 'gw-quan-ly'; let S = null;
const luu = () => { try { localStorage.setItem(KHO, JSON.stringify(S)); } catch { /* trình duyệt không cho lưu thì chỉ giữ tới khi đóng trang */ } };
export async function trangThai() { if (!S) { try { S = JSON.parse(localStorage.getItem(KHO)); } catch { S = null; } if (S?.v !== 2) S = DAU(); } return S; }
export async function veGoc() { S = DAU(); luu(); return S; }

const ghiLog = c => { const d = new Date(); S.log.unshift([`Ngày ${N}, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`, 'Chủ game', c]); };
const nguyen = (v, a, b) => Number.isInteger(v) && v >= a && v <= b, congVi = (p, n, ly) => { p.lt += n; p.so.unshift([(n > 0 ? '+' : '') + n, ly]); };
const VIEC = {
  guiThu({ to, ai, t, n, sl, han, go, chiThu }) {
    if (!t.trim() || !n.trim()) return 'Thư cần có tiêu đề và nội dung.';
    if (!nguyen(sl, 0, 100000)) return 'Số linh thạch phải là số nguyên từ 0 trở lên.';
    if (!nguyen(han, 1, 90)) return 'Hạn nhận từ 1 đến 90 ngày.';
    const dau = JSON.stringify([t, n, sl, han]), p = to === 'Một người' && S.ng.find(x => x.id === ai);
    if (chiThu) { S.daThu = dau; congVi(S.ng.find(x => x.id === THU), sl, `Thư thử: ${t}`); ghiLog(`Gửi thử thư "${t}" cho tài khoản thử`); return; }
    if (to === 'Một người' && !p) return 'Không có người chơi nào mang mã này.';
    if (to !== 'Một người' && S.daThu !== dau) return 'Phải gửi thử cho mình trước. Sửa thư sau khi thử thì phải thử lại.';
    if (sl > TRAN && go !== sl) return 'Vượt mức trần. Gõ lại đúng con số để xác nhận.';
    if (p) congVi(p, sl, `Thư: ${t}`);
    S.thu.unshift({ to: p ? p.ten : to, t, qua: sl ? `${sl} linh thạch` : 'Không kèm quà', han, nhan: 0 }); S.daThu = ''; ghiLog(`Gửi thư "${t}" cho ${p ? p.ten : to.toLowerCase()}, kèm ${sl} linh thạch`);
  },
  khoa({ id, ly }) { const p = S.ng.find(x => x.id === id); if (!p.khoa && !ly?.trim()) return 'Phải ghi lý do khoá.'; p.khoa = p.khoa ? 0 : 1; ghiLog(`${p.khoa ? 'Khoá' : 'Mở khoá'} tài khoản ${p.ten}${p.khoa ? `. Lý do: ${ly}` : ''}`); },
  ghiChu({ id, n }) { const p = S.ng.find(x => x.id === id); p.ghi = n; ghiLog(`Sửa ghi chú của ${p.ten}`); },
  phatBu({ id }) { const d = S.don.find(x => x.id === id); if (d.tt !== 'ket') return 'Đơn này đã phát rồi, không phát lần hai.'; d.tt = 'xong'; const p = S.ng.find(x => x.id === d.ai); if (p) congVi(p, 50, `Đền bù đơn ${d.id}`); ghiLog(`Phát bù đơn ${d.id} (${d.goi}) và tặng thêm 50 linh thạch`); },
  taoMa({ ma, qua, luot, han }) { ma = ma.trim().toUpperCase(); if (!/^[A-Z0-9]{5,16}$/.test(ma)) return 'Mã gồm 5 đến 16 chữ không dấu hoặc số.'; if (S.ma.some(m => m.ma === ma)) return 'Mã này đã có.'; if (!nguyen(qua, 1, TRAN)) return `Quà từ 1 đến ${TRAN} linh thạch.`; if (!nguyen(luot, 1, 1e6) || !nguyen(han, N, 999)) return `Kiểm lại số lượt và ngày hết hạn (từ ngày ${N}).`; S.ma.unshift({ ma, qua, luot, dung: 0, han, on: 1 }); ghiLog(`Tạo mã quà ${ma}: ${qua} linh thạch, ${luot} lượt`); },
  batMa({ ma }) { const m = S.ma.find(x => x.ma === ma); if (!m.on && (m.han < N || m.dung >= m.luot)) return 'Mã đã hết hạn hoặc hết lượt, hãy tạo mã mới.'; m.on = m.on ? 0 : 1; ghiLog(`${m.on ? 'Bật' : 'Tắt'} mã quà ${ma}`); },
  taoSk({ ten, ta, tu, den }) { if (!ten.trim()) return 'Đặt tên cho sự kiện.'; if (!nguyen(tu, N, 999) || !nguyen(den, tu, 999)) return `Ngày bắt đầu từ ${N}, ngày kết thúc không trước ngày bắt đầu.`; S.sk.unshift({ ten, ta, tu, den, on: 0 }); ghiLog(`Tạo sự kiện ${ten}, ngày ${tu} đến ${den}`); },
  batSk({ i }) { const e = S.sk[i]; e.on = e.on ? 0 : 1; ghiLog(`${e.on ? 'Bật' : 'Tắt'} sự kiện ${e.ten}`); },
  cong({ k, ten }) { S.cong[k] = S.cong[k] ? 0 : 1; ghiLog(`${S.cong[k] ? 'Mở' : 'Tắt'} tính năng ${ten}`); },
  batBuoc({ v }) { S.batBuoc = v; ghiLog(`Bắt cập nhật: tối thiểu bản ${v}`); },
  henBt({ luc, phut, ly, qua }) { if (!nguyen(phut, 10, 720)) return 'Thời gian bảo trì từ 10 đến 720 phút.'; if (!nguyen(qua, 0, TRAN)) return `Quà bù tối đa ${TRAN} linh thạch.`; if (!ly.trim()) return 'Ghi lý do ngắn để người chơi đọc.'; S.bt = { luc, phut, ly, qua, tt: 'hen' }; ghiLog(`Hẹn bảo trì ${luc}, ${phut} phút, bù ${qua} linh thạch`); },
  btTiep() { const b = S.bt; if (b.tt === 'hen') { b.tt = 'dang'; ghiLog('Bắt đầu bảo trì, đã khoá đăng nhập'); } else { S.thu.unshift({ to: 'Tất cả', t: 'Đền bù bảo trì', qua: `${b.qua} linh thạch`, han: 7, nhan: 0 }); ghiLog(`Mở cửa lại, gửi quà bù ${b.qua} linh thạch`); S.bt = null; } },
  btHuy() { S.bt = null; ghiLog('Huỷ lịch bảo trì'); },
  dangTb({ t, n, nn }) { if (!t.trim() || !n.trim()) return 'Cần tiêu đề và nội dung.'; S.tb.unshift({ t, n, nn, on: 1 }); ghiLog(`Đăng thông báo "${t}"`); },
  batTb({ i }) { const b = S.tb[i]; b.on = b.on ? 0 : 1; ghiLog(`${b.on ? 'Đăng lại' : 'Gỡ'} thông báo "${b.t}"`); },
  henDay({ t, gio, toi }) { if (!t.trim()) return 'Viết nội dung thông báo.'; if (S.day.some(d => d.mo == null)) return 'Đã có một tin đang hẹn. Mỗi ngày chỉ gửi một tin.'; S.day.unshift({ t, gio, toi, mo: null }); ghiLog(`Hẹn thông báo đẩy ${gio} cho nhóm ${toi.toLowerCase()}`); },
  huyDay({ i }) { S.day.splice(i, 1); ghiLog('Huỷ một thông báo đẩy đang hẹn'); },
  gacha({ tl, bh }) { if (!tl.every(v => Number.isFinite(v) && v > 0) || Math.abs(tong(tl) - 100) > 1e-6) return `Bốn tỷ lệ phải cộng lại đúng 100%. Hiện là ${+tong(tl).toFixed(2)}%.`; if (!nguyen(bh, 10, 200)) return 'Bảo hiểm từ 10 đến 200 lượt.'; const g = S.gc; g.cu.unshift({ v: g.v, tl: g.tl, bh: g.bh }); Object.assign(g, { v: g.v + 1, tl, bh }); ghiLog(`Tỷ lệ gacha bản ${g.v}: ${tl.join(' / ')}, bảo hiểm ${bh} lượt`); },
  ketAb({ i, chon }) { const a = S.ab[i]; a.tt = chon; ghiLog(`Kết thúc thử nghiệm "${a.ten}", dùng: ${chon === 'a' ? a.a : a.b}`); },
  xuLy({ id, tt }) { const g = S.gl.find(x => x.id === id), p = S.ng.find(x => x.id === id); g.tt = tt; if (p) p.khoa = tt === 'Đã khoá' ? 1 : 0; ghiLog(`${g.ten}: ${(tt || 'mở lại hồ sơ').toLowerCase()}`); },
  traLoi({ i, n }) { if (!n.trim()) return 'Viết câu trả lời trước khi gửi.'; S.ht[i].tl = n; ghiLog(`Trả lời yêu cầu của ${S.ht[i].ten}`); },
  duLieu({ i }) { S.dl[i].tt = 1; ghiLog(`${S.dl[i].viec} ${S.dl[i].id}: đã xong`); },
  quyen({ i, j }) { const q = S.quyen[i]; q[j] = q[j] ? 0 : 1; ghiLog(`Quyền "${q[0]}" của vai ${['', 'Chủ', 'Vận hành', 'Hỗ trợ', 'Chỉ xem'][j]}: ${q[j] ? 'cho phép' : 'bỏ'}`); },
  phatBan({ pt }) { const c = S.pb.pt; S.pb = { pt, dung: 0 }; ghiLog(`Phát bản 1.3.1: ${c}% thành ${pt}% người chơi`); },
  dungBan() { S.pb.dung = S.pb.dung ? 0 : 1; ghiLog(S.pb.dung ? 'Dừng phát bản 1.3.1' : 'Phát tiếp bản 1.3.1'); },
  luuBan({ ten, doi }) { S.ban.unshift({ ten, doi, luc: `Bản ${S.ban.length + 1}` }); ghiLog(`Lưu bộ số "${ten}", ${Object.keys(doi).length} chỗ sửa`); },
  xoaBan({ i }) { const [b] = S.ban.splice(i, 1); ghiLog(`Xoá bộ số "${b.ten}"`); }
};
export async function lam(viec, d = {}) { await trangThai(); const loi = VIEC[viec](d); luu(); return { ok: !loi, loi }; }
